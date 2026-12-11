# 0002. Dùng TypeScript 6.0 thay vì 7.0

- Trạng thái: Chấp nhận
- Ngày: 2026-12-11

## Bối cảnh

Tại thời điểm khởi tạo, `typescript@latest` là 7.0.2 (compiler viết lại bằng Go). `typescript-eslint@8.75` (bản mới nhất) khai báo peer `typescript >=4.8.4 <6.1.0` vì lint có type information cần JS API của compiler, TS 7 chưa cung cấp API tương đương.

## Quyết định

Dùng TypeScript 6.0.3, bản stable mới nhất mà `typescript-eslint` hỗ trợ. Luật lint có type information (`strictTypeChecked`) quan trọng hơn tốc độ compile.

## Hệ quả

Khi `typescript-eslint` hỗ trợ TS 7: nâng `typescript`, chạy `pnpm typecheck && pnpm lint`, cập nhật ADR này.
