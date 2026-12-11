# Hướng dẫn mở rộng

| Tài liệu                                                     | Giai đoạn |
| ------------------------------------------------------------ | --------- |
| `adding-a-module.md` – thêm module nghiệp vụ theo mẫu `user` | 3         |
| `adding-an-adapter.md` – thêm nhà cung cấp cho một port      | 4         |

## Thêm một health indicator (đã dùng được)

1. Tạo class implement `HealthIndicator` trong `src/shared/infrastructure/health/`.
2. Khởi tạo trong `createInfrastructure` của `src/bootstrap/container.ts`, chỉ khi service đó được bật.
3. Đăng ký hàm giải phóng kết nối bằng `resources.add(...)`.
