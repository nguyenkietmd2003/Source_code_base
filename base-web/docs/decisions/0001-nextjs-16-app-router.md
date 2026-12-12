# 0001. Next.js 16, React 19, React Compiler, `next/root-params`

- Trạng thái: Chấp nhận
- Ngày: 2026-12-12

## Quyết định

- Next.js 16 (Turbopack mặc định), React 19, `output: "standalone"` để image Docker nhỏ.
- Bật `reactCompiler`: không cần tự viết `useMemo`/`useCallback` để tối ưu render.
- Next 16 đổi `middleware.ts` thành `proxy.ts`; `src/proxy.ts` chỉ chạy middleware của next-intl (chuyển hướng `/` → `/vi` hoặc `/en` theo `Accept-Language`, mặc định `vi`).
- Root layout nằm trong `app/[locale]`, nên `locale` là root param. `i18n/request.ts` đọc locale bằng `next/root-params` thay cho `requestLocale` và `setRequestLocale` (đã deprecated trong next-intl 4). Trang không cần nhận `params` chỉ để set locale, và vẫn được prerender tĩnh (SSG) cho mọi locale.
- Không dùng `next/font/google` để build không phụ thuộc mạng; dùng font hệ thống của Tailwind.

## Hệ quả

`pnpm typecheck` chạy `next typegen` trước `tsc` để sinh type cho route và root params.
