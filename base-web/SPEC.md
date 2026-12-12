# SPEC – Fullstack Base Code (Backend + Frontend)

> Tài liệu đặc tả cho Claude. Đọc toàn bộ file này trước khi viết code. Khi có mâu thuẫn giữa tài liệu này và thói quen mặc định, **tài liệu này thắng**. Khi gặp điểm chưa được nêu, chọn phương án nhất quán với các nguyên tắc ở mục 2 và ghi lại quyết định vào `docs/decisions/` (ADR).

---

## 1. Mục tiêu

Xây một **base code fullstack** dùng làm điểm khởi đầu cho nhiều dự án khác nhau:

- SaaS / web app
- Admin / app nội bộ
- E-commerce
- Backend API cho mobile (kèm web admin)

Cách tái sử dụng: **copy nguyên repo** thành dự án mới, rồi bật/tắt module bằng file `.env`. Không publish package, không cần CLI generator.

Người dùng và bảo trì: **team senior**, quen Clean Architecture. Tài liệu ngắn gọn, không cần giải thích khái niệm cơ bản.

---

## 2. Nguyên tắc cốt lõi

1. **Có sẵn nhiều, bật ít.** Code sẵn càng nhiều tính năng và tích hợp càng tốt, nhưng **mặc định tắt**. Bật bằng biến môi trường. Tắt một tính năng thì không có route, job, hay kết nối nào của nó chạy.
2. **Mọi dịch vụ bên thứ 3 nằm sau Port (interface).** Code nghiệp vụ không bao giờ import SDK của bên thứ 3. Đổi nhà cung cấp = đổi biến `.env`, không sửa code nghiệp vụ.
3. **Dễ đọc hơn khéo léo.** Hàm ngắn, tên rõ nghĩa, một file một trách nhiệm. Không viết abstraction khi chưa có ít nhất một chỗ dùng thật hoặc một điểm mở rộng đã được nêu trong tài liệu này.
4. **Không comment trong code.** Code phải tự giải thích qua tên biến, tên hàm, cấu trúc. Toàn bộ định danh bằng **tiếng Anh**. (Ngoại lệ duy nhất: directive bắt buộc của tool như `// eslint-disable-next-line` kèm lý do ngắn.)
5. **Type-safe từ đầu đến cuối.** TypeScript `strict`, cấm `any`. Validate mọi input ở biên (HTTP, queue, env, webhook) bằng Zod.
6. **Có thể test.** Mọi Port có adapter `fake`/`in-memory` dùng cho test và dev.
7. **Công nghệ mới nhất.** Dùng bản stable mới nhất của mọi thư viện tại thời điểm khởi tạo (kiểm tra trên npm, không dựa vào trí nhớ). Không dùng API đã deprecated.

---

## 3. Tech stack

| Hạng mục             | Lựa chọn                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| Runtime              | Node.js LTS mới nhất                                                                                     |
| Package manager      | pnpm                                                                                                     |
| Ngôn ngữ             | TypeScript (strict)                                                                                      |
| Backend framework    | **Express** (bản major mới nhất)                                                                         |
| Dependency Injection | **Manual DI** – tự khởi tạo tại composition root, không dùng thư viện DI                                 |
| Database             | PostgreSQL                                                                                               |
| ORM                  | Prisma                                                                                                   |
| Validation           | Zod                                                                                                      |
| Cache / rate limit   | Redis                                                                                                    |
| Message broker       | RabbitMQ                                                                                                 |
| API                  | REST + OpenAPI (sinh từ Zod schema)                                                                      |
| Frontend             | Next.js (App Router) + React                                                                             |
| UI                   | Tailwind CSS + shadcn/ui                                                                                 |
| State FE             | TanStack Query (server state) + Zustand (client state)                                                   |
| i18n                 | Tiếng Việt + Tiếng Anh (mặc định `vi`)                                                                   |
| Test                 | Vitest (unit, integration), Playwright (E2E), Testcontainers cho integration với Postgres/Redis/RabbitMQ |
| Lint / format        | ESLint + Prettier + Husky + lint-staged + commitlint (Conventional Commits)                              |
| Logging / giám sát   | Pino + OpenTelemetry + Sentry                                                                            |
| CI                   | GitHub Actions (lint, typecheck, test, build – **không deploy**)                                         |
| Container            | Docker + Docker Compose                                                                                  |

---

## 4. Repository

Hai repo riêng:

| Repo       | Nội dung         |
| ---------- | ---------------- |
| `base-api` | Backend Express  |
| `base-web` | Frontend Next.js |

Chia sẻ type giữa 2 repo: backend xuất file `openapi.json`; frontend sinh API client và type từ file đó (dùng `openapi-typescript` + `openapi-fetch` hoặc công cụ tương đương mới nhất). Không copy type bằng tay.

Mỗi repo có:

- `CLAUDE.md` – quy tắc code cho repo đó
- `SPEC.md` – bản sao file này
- `README.md` – cách chạy (tiếng Việt)
- `docs/decisions/` – ADR
- `docs/modules/` – hướng dẫn thêm module, thêm adapter (tiếng Việt, ngắn gọn)
- `.env.example` – liệt kê **mọi** biến, có giá trị mặc định an toàn

---

## 5. Kiến trúc backend

### 5.1. Clean / Hexagonal Architecture

```
src/
  main.ts                     # điểm khởi động, gọi bootstrap
  bootstrap/
    container.ts              # composition root: khởi tạo & nối mọi dependency
    http-server.ts
    workers.ts                # consumer RabbitMQ, scheduled job
  config/
    env.schema.ts             # Zod schema cho toàn bộ env
    features.ts               # cờ bật/tắt tính năng, suy ra từ env
  shared/
    domain/                   # Entity, ValueObject, DomainEvent, Result, DomainError
    application/              # CommandBus, QueryBus, EventBus interfaces, Pagination
    infrastructure/           # Prisma client, Redis, RabbitMQ, logger, OTel
    http/                     # middleware, error handler, response envelope, validation
    i18n/
    tenancy/
  ports/                      # interface của MỌI dịch vụ bên thứ 3 (mục 8)
  adapters/                   # implementation cụ thể, nhóm theo port
    storage/{local,s3,cloudinary,fake}/
    mail/{smtp,resend,ses,fake}/
    ...
  modules/
    auth/
    user/
    rbac/
    file/
    notification/
    audit/
    tenant/
```

Mỗi module:

```
modules/user/
  domain/            # entity, value object, domain event, repository interface
  application/
    commands/        # CreateUserCommand + CreateUserHandler
    queries/         # GetUserByIdQuery + GetUserByIdHandler
    event-handlers/
    dto/
  infrastructure/
    persistence/     # PrismaUserRepository, mapper
  http/
    user.routes.ts
    user.controller.ts
    user.schemas.ts  # Zod schema request/response, cũng dùng sinh OpenAPI
  user.module.ts     # hàm createUserModule(deps) trả về routes + handlers
```

### 5.2. Quy tắc phụ thuộc

- `domain` không import gì ngoài `shared/domain`.
- `application` chỉ import `domain`, `ports`, `shared/application`.
- `infrastructure`, `http`, `adapters` được import mọi thứ bên trong, nhưng **không ai import ngược lại vào chúng** (trừ composition root).
- Module không import trực tiếp vào `domain`/`infrastructure` của module khác. Giao tiếp qua **query bus** hoặc **domain event**.
- Ép buộc bằng ESLint (`eslint-plugin-boundaries` hoặc `import/no-restricted-paths`).

### 5.3. Manual DI

- Mọi class nhận dependency qua constructor, chỉ phụ thuộc interface.
- `bootstrap/container.ts` là nơi **duy nhất** gọi `new` cho service/adapter/repository và chọn adapter theo config.
- Mỗi module export một factory `createXModule(deps)`; container gọi lần lượt và nối vào app.
- Test thay dependency bằng cách truyền fake vào factory, không cần mock module system.

### 5.4. Design pattern bắt buộc

| Pattern                  | Dùng ở đâu                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Repository               | Mọi truy cập DB đi qua repository interface trong `domain`                                                                 |
| Port / Adapter           | Mọi dịch vụ bên thứ 3 và hạ tầng (mục 8)                                                                                   |
| Strategy                 | Chọn nhà cung cấp, chọn cơ chế auth, chọn thuật toán (VD: hash)                                                            |
| Factory                  | `createStorageAdapter(config)`… trả về đúng adapter theo env                                                               |
| CQRS                     | Mỗi use case là một Command hoặc Query, có handler riêng, đi qua `CommandBus`/`QueryBus`                                   |
| Domain Events / Observer | Entity ghi nhận event; sau khi transaction commit, `EventBus` phát cho handler (VD: `UserRegistered` → gửi email xác thực) |
| Result / Error object    | Lỗi nghiệp vụ trả về kiểu `DomainError` có `code`, không throw string                                                      |

CQRS ở mức **logic**: cùng một database, không cần read model riêng. Query handler được phép đọc trực tiếp bằng Prisma để tối ưu, command handler phải đi qua repository.

Domain events:

- Mặc định xử lý **in-process**.
- Event cần xử lý bất đồng bộ / bền vững → ghi vào bảng **outbox** trong cùng transaction, worker đẩy sang RabbitMQ (Transactional Outbox). Bật bằng `EVENTS_OUTBOX_ENABLED`.

### 5.5. Quy ước API

- Prefix: `/api/v1`.
- Response thành công: `{ "data": ..., "meta": { ... } }`.
- Response lỗi: `{ "error": { "code": "USER_NOT_FOUND", "message": "<theo ngôn ngữ request>", "details": [...], "requestId": "..." } }`.
- Mã lỗi là hằng số `UPPER_SNAKE_CASE`, định nghĩa tập trung theo module; message dịch qua i18n.
- Phân trang: hỗ trợ cả `page/limit` và cursor; `meta` trả `total`, `page`, `limit` hoặc `nextCursor`.
- Lọc/sắp xếp: `?filter[field]=value&sort=-createdAt`.
- Idempotency: header `Idempotency-Key` cho các endpoint tạo thanh toán/đơn hàng (lưu Redis).
- OpenAPI sinh tự động từ Zod schema, phục vụ Swagger UI tại `/docs` (chỉ bật ngoài production hoặc khi `API_DOCS_ENABLED=true`), và script `pnpm openapi:export` ghi `openapi.json`.
- Health: `/health/live`, `/health/ready` (kiểm tra DB, Redis, RabbitMQ nếu bật).

---

## 6. Tính năng nghiệp vụ có sẵn

Chỉ các module sau (đủ làm mẫu cho module sau này làm theo):

| Module         | Nội dung                                                                                              |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| `auth`         | Đăng ký, đăng nhập, đăng xuất, refresh token, quên/đặt lại mật khẩu, xác thực email, OAuth login, 2FA |
| `user`         | CRUD user, hồ sơ, đổi mật khẩu, avatar (qua `file`)                                                   |
| `rbac`         | Vai trò, quyền, gán vai trò cho user                                                                  |
| `file`         | Upload/tải/xóa file qua `StoragePort`, presigned URL, giới hạn loại & dung lượng                      |
| `notification` | Gửi email/SMS/push/in-app qua các port, template theo ngôn ngữ, chạy nền qua queue                    |
| `audit`        | Ghi nhật ký hành động                                                                                 |
| `tenant`       | Quản lý tổ chức (khi bật multi-tenant)                                                                |

Module `user` là **module mẫu chuẩn**: thể hiện đầy đủ entity, value object, command, query, domain event, repository, mapper, controller, schema, test các tầng.

### 6.1. Xác thực (auth) – Strategy

Code sẵn **3 strategy**, chọn bằng `AUTH_STRATEGY`:

| Giá trị    | Mô tả                                                                                      | Trạng thái              |
| ---------- | ------------------------------------------------------------------------------------------ | ----------------------- |
| `jwt`      | Access token ngắn hạn + refresh token (lưu DB dạng hash, xoay vòng, phát hiện tái sử dụng) | **Mặc định, dùng thật** |
| `session`  | Session lưu Redis + cookie httpOnly, có CSRF protection                                    | Code sẵn, có test       |
| `external` | Xác thực qua nhà cung cấp ngoài (adapter: Keycloak/OIDC chung, Clerk, Supabase Auth)       | Code sẵn, có test       |

Cả 3 cùng implement `AuthStrategy` interface; middleware `authenticate` không biết strategy nào đang chạy. Mobile dùng `jwt` (token trong header), web dùng `jwt` với refresh token trong cookie httpOnly.

### 6.2. Phân quyền – RBAC + permission

- Permission dạng `resource:action` (VD: `user:create`, `user:read:own`).
- Role chứa danh sách permission, lưu DB, tạo/sửa role không cần sửa code.
- Danh sách permission khai báo trong code theo từng module, seed vào DB.
- Middleware `authorize('user:create')`; kiểm tra "own" qua policy function của module.
- Role hệ thống mặc định: `super_admin`, `admin`, `user`.

### 6.3. Multi-tenant (bật/tắt)

- `MULTI_TENANCY_ENABLED=false` mặc định.
- Mô hình: **shared database, cột `tenantId`** trên các bảng thuộc tenant.
- Xác định tenant theo thứ tự cấu hình được: header `X-Tenant-Id`, subdomain, hoặc claim trong token.
- Lưu tenant hiện tại bằng `AsyncLocalStorage`; Prisma client extension tự thêm điều kiện `tenantId` vào query và tự gán khi tạo.
- Khi tắt: dùng một tenant mặc định cố định, code nghiệp vụ không cần `if`.
- Có thể bật thêm Row-Level Security của Postgres (`TENANCY_RLS_ENABLED`).

### 6.4. Đa ngôn ngữ

- Backend: message lỗi, email template, notification theo `Accept-Language` hoặc ngôn ngữ của user. File dịch `locales/{vi,en}/*.json`.
- Frontend: route có prefix ngôn ngữ (`/vi/...`, `/en/...`), dùng thư viện i18n tốt nhất cho Next.js App Router tại thời điểm khởi tạo (ví dụ `next-intl`).
- Thêm ngôn ngữ mới = thêm thư mục locale, không sửa code.

---

## 7. Bảo mật

Code sẵn tất cả, **mặc định tắt** những gì không phải nền tảng. Mỗi mục có cờ `SECURITY_*` riêng.

**Luôn bật (nền tảng):**

- Hash mật khẩu bằng Argon2id
- Helmet / security headers, CORS whitelist theo env
- Validate mọi input bằng Zod; giới hạn kích thước body
- Refresh token rotation + reuse detection
- Không log dữ liệu nhạy cảm (Pino redact: password, token, authorization, cookie…)
- Env validate khi khởi động; thiếu biến bắt buộc → app không chạy

**Có sẵn, bật bằng cờ:**

- Rate limiting (Redis): toàn cục, theo route, theo user/IP
- Khóa tài khoản tạm thời sau N lần đăng nhập sai
- 2FA: TOTP (Authenticator app), OTP qua email/SMS, mã dự phòng
- Quản lý phiên: danh sách thiết bị đang đăng nhập, đăng xuất từ xa, đăng xuất mọi nơi
- Audit log (ai, làm gì, lúc nào, IP, user agent, trước/sau)
- CAPTCHA (qua `CaptchaPort`) cho đăng ký/đăng nhập/quên mật khẩu
- Chính sách mật khẩu cấu hình được + kiểm tra mật khẩu bị lộ (Have I Been Pwned, k-anonymity)
- Cảnh báo đăng nhập từ thiết bị/vị trí mới
- API key cho machine-to-machine (lưu hash, có scope, có hạn)
- IP allowlist / denylist
- Mã hóa cấp trường (field-level encryption) cho dữ liệu nhạy cảm, khóa từ env, hỗ trợ xoay khóa
- Xác minh chữ ký webhook đến (HMAC) và ký webhook gửi đi
- Idempotency key
- CSRF token (khi dùng strategy `session`)

---

## 8. Dịch vụ bên thứ 3 – Ports & Adapters

Mỗi port: interface trong `src/ports/`, các adapter trong `src/adapters/<port>/`, factory chọn adapter theo biến `<PORT>_DRIVER`. **Mỗi port luôn có adapter `fake`** (in-memory hoặc ghi log) dùng cho test và dev.

| Port                    | Adapter cần code sẵn                                                                   | Mặc định dev            |
| ----------------------- | -------------------------------------------------------------------------------------- | ----------------------- |
| `StoragePort`           | local disk, S3-compatible (AWS S3, MinIO, Cloudflare R2), Cloudinary                   | local                   |
| `MailPort`              | SMTP, Resend, AWS SES                                                                  | SMTP → Mailpit (Docker) |
| `SmsPort`               | Twilio, eSMS (VN), SpeedSMS (VN)                                                       | fake                    |
| `PushNotificationPort`  | Firebase Cloud Messaging, OneSignal                                                    | fake                    |
| `PaymentPort`           | VNPay, MoMo, ZaloPay, Stripe (thanh toán, webhook/IPN, hoàn tiền, truy vấn trạng thái) | fake                    |
| `OAuthProviderPort`     | Google, Facebook, GitHub, Apple                                                        | tắt                     |
| `AiPort`                | Anthropic Claude, OpenAI (chat, stream, embedding)                                     | fake                    |
| `ShippingPort`          | GHN, GHTK (tính phí, tạo đơn, tra cứu)                                                 | fake                    |
| `MapsPort`              | Google Maps, OpenStreetMap/Nominatim (geocode, khoảng cách)                            | fake                    |
| `SearchPort`            | PostgreSQL full-text, Meilisearch, Elasticsearch                                       | postgres                |
| `AnalyticsPort`         | PostHog, Google Analytics (Measurement Protocol)                                       | noop                    |
| `EInvoicePort`          | interface + fake (hóa đơn điện tử VN, nhà cung cấp cụ thể thêm sau)                    | fake                    |
| `CaptchaPort`           | Cloudflare Turnstile, Google reCAPTCHA                                                 | tắt                     |
| `WebhookDispatcherPort` | gửi webhook ra ngoài có ký HMAC, retry, lưu lịch sử                                    | tắt                     |
| `CachePort`             | in-memory, Redis                                                                       | Redis                   |
| `MessageBusPort`        | in-memory, RabbitMQ                                                                    | RabbitMQ                |
| `ErrorTrackerPort`      | Sentry, noop                                                                           | noop                    |
| `FeatureFlagPort`       | env-based, (mở rộng: Unleash/PostHog)                                                  | env                     |

Quy tắc khi viết adapter:

- Adapter chỉ dịch giữa port và SDK/API của nhà cung cấp; không chứa logic nghiệp vụ.
- Lỗi của nhà cung cấp được chuyển thành lỗi chuẩn của port (VD: `PaymentDeclinedError`), không để lộ lỗi SDK ra ngoài.
- Có timeout, retry có giới hạn (exponential backoff) cho lỗi tạm thời.
- Config của adapter có Zod schema riêng, chỉ validate khi adapter đó được chọn.
- Mỗi adapter có **contract test** dùng chung cho port (cùng bộ test chạy cho mọi adapter) với HTTP được mock (MSW hoặc nock). Không cần key thật để chạy test.
- Thêm nhà cung cấp mới = thêm 1 thư mục adapter + 1 dòng trong factory + biến trong `.env.example`. Ghi hướng dẫn trong `docs/modules/adding-an-adapter.md`.

---

## 9. Kiến trúc frontend

```
src/
  app/[locale]/
    (public)/          # landing, login, register…
    (dashboard)/       # khu vực đã đăng nhập, layout admin
  features/
    auth/{components,hooks,api,schemas,stores}/
    users/
    roles/
    files/
    notifications/
  shared/
    ui/                # shadcn/ui components
    components/        # component dùng chung (DataTable, Form fields, Layout…)
    lib/               # api client (sinh từ OpenAPI), query client, utils
    hooks/
    i18n/
    config/            # env (validate bằng Zod), feature flags
  messages/{vi,en}.json
```

- Server Components mặc định; chỉ dùng Client Component khi cần tương tác.
- Gọi API qua client sinh từ `openapi.json`; bọc bằng hook TanStack Query trong `features/*/api`.
- Form: React Hook Form + Zod.
- Auth: refresh token trong cookie httpOnly; middleware Next.js bảo vệ route; ẩn/hiện UI theo permission (`<Can permission="user:create">`).
- Bật/tắt tính năng FE theo cùng các cờ với backend (lấy từ endpoint `/api/v1/config/public`).
- Có sẵn: layout dashboard, đăng nhập/đăng ký/quên mật khẩu/2FA, trang quản lý user, role, phiên đăng nhập, đổi ngôn ngữ, dark mode, DataTable có phân trang/lọc/sắp xếp phía server.

---

## 10. Test

| Loại        | Công cụ                 | Phạm vi                                                                      |
| ----------- | ----------------------- | ---------------------------------------------------------------------------- |
| Unit        | Vitest                  | domain, application handler (dùng fake adapter)                              |
| Integration | Vitest + Testcontainers | repository, HTTP route, consumer queue với Postgres/Redis/RabbitMQ thật      |
| Contract    | Vitest + MSW            | mọi adapter bên thứ 3                                                        |
| E2E         | Playwright              | luồng chính: đăng ký → xác thực email → đăng nhập → quản lý user → đăng xuất |

- Mục tiêu coverage ≥ 80% cho `domain` và `application`.
- Test đặt cạnh file (`*.test.ts`) với unit; integration/E2E trong `tests/`.
- Có test data builder/factory, không hardcode dữ liệu lặp lại.

---

## 11. Logging, giám sát và môi trường dev

- Pino log JSON, mỗi request có `requestId` (và `tenantId`, `userId` nếu có), truyền tiếp qua queue.
- OpenTelemetry: trace HTTP, Prisma, Redis, RabbitMQ, HTTP gọi ra ngoài; metrics cơ bản.
- Sentry qua `ErrorTrackerPort`.
- `docker-compose.yml` cho dev gồm: PostgreSQL, Redis, RabbitMQ (có management UI), Mailpit, MinIO.
- `docker-compose.observability.yml` (chạy khi cần): Grafana, Prometheus, Loki, Tempo hoặc Jaeger, OTel Collector, có dashboard dựng sẵn (request rate, latency, error rate, queue).
- Một lệnh chạy toàn bộ: `pnpm dev:up`.

---

## 12. CI/CD

- GitHub Actions cho mỗi repo, chạy khi push và pull request: install → lint → typecheck → unit test → integration test → build → (web) E2E.
- Upload báo cáo coverage làm artifact.
- **Chưa có bước deploy.**
- Có `Dockerfile` multi-stage, sẵn sàng deploy sau này. Định hướng deploy về sau: ưu tiên các gói miễn phí (VD: Vercel cho web; Render cho API; Neon/Supabase cho Postgres; Upstash cho Redis; CloudAMQP cho RabbitMQ). Kiểm tra lại điều khoản gói free khi đến lúc deploy.

---

## 13. Biến môi trường (nhóm chính)

```
NODE_ENV, PORT, APP_URL, WEB_URL, DEFAULT_LOCALE
DATABASE_URL, REDIS_URL, RABBITMQ_URL
AUTH_STRATEGY=jwt|session|external
JWT_ACCESS_SECRET, JWT_ACCESS_TTL, JWT_REFRESH_TTL
MULTI_TENANCY_ENABLED, TENANT_RESOLVER=header|subdomain|token, TENANCY_RLS_ENABLED
EVENTS_OUTBOX_ENABLED
SECURITY_RATE_LIMIT_ENABLED, SECURITY_2FA_ENABLED, SECURITY_AUDIT_LOG_ENABLED,
SECURITY_SESSION_MANAGEMENT_ENABLED, SECURITY_ACCOUNT_LOCKOUT_ENABLED,
SECURITY_CAPTCHA_ENABLED, SECURITY_PWNED_PASSWORD_CHECK_ENABLED,
SECURITY_API_KEYS_ENABLED, SECURITY_IP_FILTER_ENABLED, SECURITY_FIELD_ENCRYPTION_ENABLED
STORAGE_DRIVER, MAIL_DRIVER, SMS_DRIVER, PUSH_DRIVER, PAYMENT_DRIVERS (danh sách),
OAUTH_PROVIDERS (danh sách), AI_DRIVER, SHIPPING_DRIVER, MAPS_DRIVER, SEARCH_DRIVER,
ANALYTICS_DRIVER, EINVOICE_DRIVER, CAPTCHA_DRIVER, ERROR_TRACKER_DRIVER
OTEL_ENABLED, OTEL_EXPORTER_OTLP_ENDPOINT, SENTRY_DSN, LOG_LEVEL
API_DOCS_ENABLED
```

Tên chính xác do Claude chốt trong `env.schema.ts`, nhưng phải giữ đúng các nhóm trên và ghi đủ vào `.env.example`.

---

## 14. Lộ trình theo giai đoạn

Làm **từng giai đoạn**. Kết thúc mỗi giai đoạn: mọi lệnh lint/typecheck/test phải pass, cập nhật README/docs, tóm tắt thay đổi và **dừng lại chờ review** trước khi sang giai đoạn sau.

| #   | Repo | Nội dung                                                                                                                                                                                                      | Tiêu chí hoàn thành                                                               |
| --- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | api  | Khung dự án: TS strict, ESLint (kèm luật boundary), Prettier, Husky, commitlint, Vitest, env schema, logger, error handler, response envelope, composition root, Prisma, Docker Compose dev, health check, CI | `pnpm dev:up` chạy được, `/health/ready` OK, CI xanh                              |
| 2   | api  | Nền tảng: CommandBus/QueryBus, EventBus + outbox, RabbitMQ worker, Redis cache, i18n, tenancy (bật/tắt), OpenAPI + Swagger                                                                                    | Có test cho bus, outbox, tenancy bật và tắt                                       |
| 3   | api  | Module mẫu `user` + `rbac` + `auth` (strategy `jwt`), email xác thực qua `MailPort`                                                                                                                           | Luồng đăng ký → xác thực → đăng nhập → refresh → đăng xuất chạy, test đủ các tầng |
| 4   | api  | Toàn bộ Ports & Adapters ở mục 8, kèm contract test và `docs/modules/adding-an-adapter.md`                                                                                                                    | Mọi adapter có contract test pass không cần key thật                              |
| 5   | api  | Bảo mật mục 7 + strategy `session` và `external` + module `file`, `notification`, `audit`                                                                                                                     | Mỗi cờ bật/tắt có test cho cả 2 trạng thái                                        |
| 6   | api  | Observability: OTel, Sentry adapter, stack Grafana local và dashboard                                                                                                                                         | Xem được trace/log/metrics của 1 request trên Grafana                             |
| 7   | web  | Khung Next.js, shadcn/ui, i18n, API client sinh từ OpenAPI, auth, dashboard layout, quản lý user/role/phiên, CI                                                                                               | Đăng nhập và quản lý user được trên UI                                            |
| 8   | web  | Playwright E2E cho luồng chính, hoàn thiện tài liệu                                                                                                                                                           | E2E pass trong CI                                                                 |

---

## 15. Definition of Done (mọi thay đổi)

- [ ] Lint, typecheck, test pass; không còn `any`, không còn `TODO` không có lý do
- [ ] Không có comment trong code; định danh tiếng Anh
- [ ] Không có import vi phạm luật phụ thuộc (mục 5.2)
- [ ] Code nghiệp vụ không import SDK bên thứ 3
- [ ] Biến môi trường mới đã có trong `env.schema.ts` và `.env.example`
- [ ] Tính năng mới có cờ bật/tắt nếu không phải nền tảng, test cả 2 trạng thái
- [ ] Endpoint mới có Zod schema, xuất hiện đúng trong OpenAPI
- [ ] Message hiển thị cho người dùng có đủ bản `vi` và `en`
- [ ] Tài liệu liên quan đã cập nhật
