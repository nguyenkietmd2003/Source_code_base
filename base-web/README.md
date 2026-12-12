# base-web

Frontend base: Next.js 16 (App Router, React 19, React Compiler) · TypeScript strict · Tailwind CSS 4 + shadcn/ui · next-intl (`vi`, `en`) · TanStack Query · API client có kiểu sinh từ OpenAPI · Vitest + Testing Library + MSW · Playwright.

Đặc tả: [`SPEC.md`](./SPEC.md). Quy tắc code: [`CLAUDE.md`](./CLAUDE.md). Quyết định kiến trúc: [`docs/decisions/`](./docs/decisions/). Thêm feature: [`docs/modules/adding-a-feature.md`](./docs/modules/adding-a-feature.md).

## Yêu cầu

- Node.js 26 (`.nvmrc`), pnpm 12
- base-api chạy ở `http://localhost:3000` (xem `../base-api/README.md`)

## Chạy

```bash
pnpm install
cp .env.example .env
pnpm dev
```

Mở http://localhost:3001 → tự chuyển sang `/vi` (hoặc `/en` theo ngôn ngữ trình duyệt). Trang `/vi/dashboard` hiển thị trạng thái hệ thống lấy từ `GET /health/ready` của base-api.

Cổng 3001 khớp với `WEB_URL` mặc định của base-api nên CORS chạy được ngay.

## Lệnh

| Lệnh                                                 | Việc                                                                                                              |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                                           | Dev server (Turbopack) ở cổng 3001                                                                                |
| `pnpm build` / `pnpm start`                          | Build production / chạy bản build                                                                                 |
| `pnpm api:generate`                                  | Sinh `src/shared/lib/api/schema.d.ts` từ `../base-api/openapi.json` (đổi nguồn: `OPENAPI_SOURCE=<path hoặc URL>`) |
| `pnpm lint` / `pnpm format:check` / `pnpm typecheck` | Kiểm tra chất lượng                                                                                               |
| `pnpm test` / `pnpm test:coverage`                   | Unit/component test                                                                                               |
| `pnpm test:e2e`                                      | Playwright (tự build và chạy app; lần đầu chạy `pnpm exec playwright install chromium`)                           |

Trước khi báo xong: `pnpm lint && pnpm typecheck && pnpm test`.

## Cấu trúc

```
src/
  proxy.ts                     next-intl: chuyển hướng theo locale
  app/[locale]/
    layout.tsx                 html, providers, metadata theo ngôn ngữ
    (public)/                  landing
    (dashboard)/dashboard/     khu vực quản trị
  features/
    system-status/             feature mẫu: api (hook + key) + components + test
  shared/
    ui/                        component shadcn/ui
    components/                layout, menu, đổi ngôn ngữ, dark mode, providers
    lib/api/                   openapi-fetch client + type sinh từ OpenAPI
    lib/                       query client, cn()
    i18n/                      routing, navigation, request config
    config/env.ts              biến môi trường (Zod)
  messages/{vi,en}.json
tests/
  support/                     MSW server, handler, render helper
  e2e/                         Playwright
```

## Docker

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=https://api.example.com -t base-web .
```

`NEXT_PUBLIC_*` được nhúng lúc build, nên truyền qua `--build-arg`.

## Tiến độ theo SPEC (giai đoạn 7–8)

- [x] Khung Next.js, shadcn/ui, i18n, dark mode, layout dashboard, API client sinh từ OpenAPI, CI, Docker
- [x] Feature mẫu `system-status` gọi API thật, test component + E2E
- [ ] Đăng nhập/đăng ký/2FA, quản lý user/role/phiên, `<Can>`, DataTable, cờ tính năng từ `/api/v1/config/public` (cần base-api giai đoạn 2–3)
- [ ] E2E luồng chính với backend thật (giai đoạn 8)
