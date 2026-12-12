# 0005. Git hook dùng chung khi hai dự án cùng một repository

- Trạng thái: Chấp nhận
- Ngày: 2026-12-12

## Bối cảnh

Git chỉ có một `core.hooksPath`. Khi `base-api` và `base-web` cùng nằm trong một repo, dự án nào chạy `pnpm install` sau sẽ ghi đè hook của dự án kia.

## Quyết định

Hook `pre-commit` của cả hai dự án giống hệt nhau: chạy `lint-staged` từ gốc Git. `lint-staged` tự tìm `.lintstagedrc.json` gần nhất cho từng file được stage và chạy lệnh trong thư mục của config đó, nên file của `base-web` được lint bằng ESLint của `base-web`, file của `base-api` bằng ESLint của `base-api`, bất kể hook đang trỏ tới dự án nào.

## Hệ quả

Tách thành repo riêng không cần sửa hook.
