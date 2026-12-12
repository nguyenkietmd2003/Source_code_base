# 0005. Hai dự án nằm trong cùng một Git repository

- Trạng thái: Chấp nhận
- Ngày: 2026-12-11

## Bối cảnh

SPEC mô tả `base-api` và `base-web` là hai repo riêng. Repository hiện tại chứa cả hai thư mục ở gốc. GitHub chỉ đọc workflow ở `.github/workflows` của gốc repo, và Git chỉ có một `core.hooksPath`.

## Quyết định

- Mỗi thư mục là một dự án độc lập: `package.json`, lockfile, `.husky`, Docker, docs riêng. Không dùng pnpm workspace chung.
- CI của API ở `/.github/workflows/base-api-ci.yml`, `working-directory: base-api`, chỉ chạy khi `base-api/**` thay đổi.
- `scripts/install-git-hooks.ts` tự tìm gốc Git và trỏ `core.hooksPath` tới `.husky` của dự án, nên chạy được cả khi `base-api` là repo riêng lẫn thư mục con.

## Hệ quả

- Tách `base-api` thành repo riêng: copy thư mục, chuyển workflow vào `.github/workflows/` của repo mới, bỏ `working-directory` và `paths`.
- Đã chốt khi thêm `base-web`: hook `pre-commit` của hai dự án giống nhau và chạy `lint-staged` từ gốc Git; `lint-staged` dùng config gần nhất của từng file, nên dự án nào giữ `core.hooksPath` cũng lint đúng cả hai (xem ADR 0005 của base-web).
