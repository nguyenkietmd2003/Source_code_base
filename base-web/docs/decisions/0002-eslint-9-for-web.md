# 0002. ESLint 9 cho base-web (base-api dùng ESLint 10)

- Trạng thái: Chấp nhận
- Ngày: 2026-12-12

## Bối cảnh

`eslint-config-next@16` kéo theo `eslint-plugin-react`, `eslint-plugin-import`, `eslint-plugin-jsx-a11y`; các plugin này chưa khai báo hỗ trợ ESLint 10. `eslint-plugin-unicorn` từ bản 66 yêu cầu ESLint ≥ 10.4.

## Quyết định

base-web dùng ESLint 9.39 (bản 9 mới nhất) và `eslint-plugin-unicorn@65`. TypeScript giữ 6.0 như base-api (ADR 0002 của base-api).

## Hệ quả

Khi các plugin của Next hỗ trợ ESLint 10: nâng `eslint`, `@eslint/js`, `eslint-plugin-unicorn`, chạy `pnpm lint`.
