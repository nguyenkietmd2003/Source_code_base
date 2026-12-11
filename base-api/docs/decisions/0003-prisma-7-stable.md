# 0003. Prisma 7.10 (stable) thay vì tag `latest` 8.0.0-rc

- Trạng thái: Chấp nhận
- Ngày: 2026-12-11

## Bối cảnh

Tag `latest` của gói `prisma` đang trỏ tới `8.0.0-rc.43` (release candidate), còn `@prisma/client@latest` là 7.10.1. SPEC yêu cầu bản stable.

## Quyết định

Ghim `prisma` và `@prisma/client` ở `7.10.1`. Dùng generator `prisma-client` (ESM, sinh vào `src/generated/prisma`, không commit), driver adapter `@prisma/adapter-pg`, cấu hình kết nối ở `prisma.config.ts`.

## Hệ quả

Khi Prisma 8 ra bản stable: đọc migration guide, nâng cả hai gói cùng lúc.
