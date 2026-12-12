# 0004. API client sinh từ `openapi.json`, gọi qua TanStack Query

- Trạng thái: Chấp nhận
- Ngày: 2026-12-12

## Quyết định

- `pnpm api:generate` dùng `openapi-typescript` đọc `../base-api/openapi.json` (đổi nguồn bằng biến `OPENAPI_SOURCE`, chấp nhận cả URL) và ghi `src/shared/lib/api/schema.d.ts`. File này được commit; CI sinh lại và báo lỗi nếu khác, nên FE không bao giờ lệch hợp đồng với BE.
- Client runtime là `openapi-fetch` (`src/shared/lib/api/client.ts`, gửi cookie bằng `credentials: "include"` cho refresh token httpOnly sau này).
- Mỗi feature bọc lời gọi API thành hook TanStack Query trong `features/<feature>/api`, query key tập trung trong `<feature>-keys.ts`. Không dùng `openapi-react-query` vì nó tự sinh key, trái quy ước key tập trung.
- Lỗi nghiệp vụ (ví dụ 503 của readiness) là dữ liệu hợp lệ trả về từ query; chỉ lỗi mạng mới vào trạng thái `isError`.

## Hệ quả

Khi BE thêm endpoint: BE chạy `pnpm openapi:export`, FE chạy `pnpm api:generate`, rồi viết hook trong feature.
