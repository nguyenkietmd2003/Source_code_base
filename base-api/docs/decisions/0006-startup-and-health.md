# 0006. Khởi động fail-fast, readiness kiểm tra hạ tầng đang bật

- Trạng thái: Chấp nhận
- Ngày: 2026-12-11

## Quyết định

- Env sai hoặc thiếu → in danh sách lỗi và thoát mã 1 trước khi mở bất kỳ kết nối nào.
- Redis và RabbitMQ được kết nối lúc khởi động; không kết nối được → app không chạy (orchestrator sẽ restart). Prisma kết nối lười.
- `CACHE_DRIVER=redis|memory` và `MESSAGE_BUS_DRIVER=rabbitmq|memory` được khai báo từ giai đoạn 1: chọn `memory` thì không mở kết nối và readiness không kiểm tra service đó. Port và adapter tương ứng làm ở giai đoạn 2.
- `/health/live` luôn 200 nếu process còn chạy. `/health/ready` chạy song song các `HealthIndicator`, mỗi cái có timeout (`HEALTH_CHECK_TIMEOUT_MS`); có cái hỏng → 503 với envelope lỗi `HEALTH_CHECK_FAILED`, `details` liệt kê dependency hỏng.
- Tắt máy: SIGINT/SIGTERM → ngừng nhận request → giải phóng tài nguyên theo thứ tự ngược lúc tạo (`ResourceRegistry`) → thoát. Quá `SHUTDOWN_TIMEOUT_MS` thì thoát cưỡng bức.
