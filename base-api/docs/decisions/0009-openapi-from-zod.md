# 0009. OpenAPI sinh từ Zod bằng `zod-openapi`, `openapi.json` được commit

- Trạng thái: Chấp nhận
- Ngày: 2026-12-12

## Bối cảnh

SPEC mục 4: frontend sinh client và type từ `openapi.json` của backend. Cần pipeline này ngay khi bắt đầu base-web, sớm hơn phần Swagger UI của giai đoạn 2.

## Quyết định

- Dùng `zod-openapi` 6: đọc metadata bằng `.meta()` có sẵn của Zod 4, không monkey-patch Zod.
- Mỗi nhóm route khai báo `ZodOpenApiPathsObject` cạnh schema của nó (ví dụ `shared/http/health.schemas.ts`). `bootstrap/openapi.ts` gom tất cả thành một document.
- Envelope dùng chung: `ErrorResponse` (component) và `successResponseSchema(data)`.
- `pnpm openapi:export` ghi `openapi.json` (đã format bằng Prettier) vào gốc dự án và file này được commit. CI chạy lại lệnh export và báo lỗi nếu file khác bản đã commit, nên frontend luôn sinh client từ hợp đồng đúng.

## Hệ quả

Swagger UI tại `/docs` và validate request bằng chính các schema này sẽ làm ở giai đoạn 2.
