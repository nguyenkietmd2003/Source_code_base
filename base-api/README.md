# base-api

Backend base cho các dự án mới: Express 5 · TypeScript (strict, chạy native trên Node 26) · Prisma 7 + PostgreSQL 18 · Redis 8 · RabbitMQ 4 · Zod 4 · Pino · Vitest + Testcontainers.

Đặc tả: [`SPEC.md`](./SPEC.md). Quy tắc code: [`CLAUDE.md`](./CLAUDE.md). Quyết định kiến trúc: [`docs/decisions/`](./docs/decisions/).

## Yêu cầu

- Node.js 26 LTS (`.nvmrc`)
- pnpm 12 (`npm i -g pnpm@12`)
- Docker Desktop (hoặc Docker Engine + Compose v2)

## Chạy lần đầu

```bash
pnpm install
pnpm dev:up
```

`dev:up` sẽ: tạo `.env` từ `.env.example` nếu chưa có → `docker compose up -d --wait` → `prisma migrate deploy` → chạy server ở chế độ watch.

Kiểm tra:

```bash
curl http://localhost:3000/health/live
curl http://localhost:3000/health/ready
```

| Dịch vụ dev                               | Địa chỉ                                                                 |
| ----------------------------------------- | ----------------------------------------------------------------------- |
| API                                       | http://localhost:3000                                                   |
| PostgreSQL                                | `localhost:5432` (app/app)                                              |
| Redis                                     | `localhost:6379`                                                        |
| RabbitMQ / UI                             | `localhost:5672` / http://localhost:15672 (guest/guest)                 |
| Mailpit SMTP / UI                         | `localhost:1025` / http://localhost:8025                                |
| Object storage (RustFS, S3) / console     | http://localhost:9000 / http://localhost:9001 (rustfsadmin/rustfsadmin) |
| Elasticsearch / Kibana (profile `search`) | http://localhost:9200 / http://localhost:5601                           |

### Bật Elasticsearch

Trong `.env`: đặt `COMPOSE_PROFILES=search` và `SEARCH_DRIVER=elasticsearch`, rồi chạy lại `pnpm dev:up`. `/health/ready` sẽ kiểm tra thêm `elasticsearch`. Tắt: trả hai biến về rỗng và `postgres`, rồi `docker compose --profile search down`.

## Lệnh

| Lệnh                                | Việc                                                                |
| ----------------------------------- | ------------------------------------------------------------------- |
| `pnpm dev`                          | Chạy server (watch), đọc `.env`                                     |
| `pnpm dev:up` / `pnpm dev:down`     | Bật / tắt toàn bộ hạ tầng dev                                       |
| `pnpm lint` / `pnpm lint:fix`       | ESLint (gồm luật kiến trúc)                                         |
| `pnpm format` / `pnpm format:check` | Prettier                                                            |
| `pnpm typecheck`                    | `tsc --noEmit`                                                      |
| `pnpm test` / `pnpm test:coverage`  | Unit test (Vitest)                                                  |
| `pnpm test:integration`             | Integration test với Testcontainers (cần Docker)                    |
| `pnpm build`                        | Sinh Prisma Client + typecheck code production                      |
| `pnpm openapi:export`               | Ghi `openapi.json` từ Zod schema (frontend sinh client từ file này) |
| `pnpm db:migrate`                   | Tạo và áp dụng migration (dev)                                      |
| `pnpm db:migrate:deploy`            | Áp dụng migration (CI/production)                                   |
| `pnpm db:studio`                    | Prisma Studio                                                       |

Trước khi báo xong một thay đổi: `pnpm lint && pnpm typecheck && pnpm test`.

## Cấu trúc

```
src/
  main.ts                      đọc env → startApplication
  bootstrap/                   composition root, HTTP server, giải phóng tài nguyên
  config/                      Zod schema cho env, AppConfig (nơi duy nhất đọc process.env)
  generated/prisma/            Prisma Client (sinh tự động, không commit)
  shared/
    domain/                    DomainError
    application/               Logger interface
    infrastructure/            logger, request context, Prisma, Redis, RabbitMQ, health
    http/                      app Express, middleware, response envelope, health routes
tests/
  support/                     builder, fake dùng chung cho test
  integration/                 test với Postgres/Redis/RabbitMQ thật
```

Luật phụ thuộc giữa các tầng (SPEC mục 5.2) được ép bằng `eslint-plugin-boundaries` trong `eslint.config.ts`. Domain, application và ports không được import package bên ngoài.

## Quy ước HTTP

- Prefix API: `/api/v1`.
- Thành công: `{ "data": ..., "meta": { ... } }`.
- Lỗi: `{ "error": { "code", "message", "details", "requestId" } }`.
- Mỗi response có header `x-request-id` (nhận từ client nếu hợp lệ, không thì sinh mới); mọi dòng log trong request đều có `requestId`.

## Docker

```bash
docker build -t base-api .
docker build --target migrate -t base-api-migrate .
```

Image `runtime` chạy `node src/main.ts` với user `node`, chỉ có dependency production. Target `migrate` dùng để chạy `prisma migrate deploy` trước khi deploy.

## Biến môi trường

Xem `.env.example` (đủ mọi biến, giá trị an toàn cho dev) và `src/config/env.schema.ts`. Thiếu hoặc sai biến bắt buộc thì app không khởi động và in danh sách lỗi.

## Tiến độ theo SPEC

- [x] Giai đoạn 1: khung dự án
- [ ] Giai đoạn 2: CommandBus/QueryBus, EventBus + outbox, worker RabbitMQ, cache, i18n, tenancy, OpenAPI
- [ ] Giai đoạn 3: module `user`, `rbac`, `auth` (jwt)
- [ ] Giai đoạn 4: Ports & Adapters
- [ ] Giai đoạn 5: Bảo mật, strategy `session`/`external`, `file`, `notification`, `audit`
- [ ] Giai đoạn 6: Observability
