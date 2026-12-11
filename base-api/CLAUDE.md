# CLAUDE.md – base-api (Backend)

Đọc `SPEC.md` trước khi làm bất cứ việc gì. File này là bộ quy tắc rút gọn phải tuân theo trong mọi lần sửa code.

## Stack
Node.js LTS · TypeScript strict · Express · Prisma + PostgreSQL · Redis · RabbitMQ · Zod · Vitest + Testcontainers · Pino + OpenTelemetry + Sentry · pnpm.
Luôn cài bản stable mới nhất (kiểm tra npm), không dùng API deprecated.

## Lệnh
```
pnpm dev:up            # docker compose + migrate + seed + dev server
pnpm dev               # chỉ chạy server
pnpm lint / pnpm typecheck / pnpm test / pnpm test:integration
pnpm openapi:export    # ghi openapi.json
pnpm prisma migrate dev
```
Chạy `pnpm lint && pnpm typecheck && pnpm test` trước khi báo xong.

## Quy tắc code
- **Không viết comment.** Đặt tên đủ rõ để không cần comment. Toàn bộ định danh tiếng Anh.
- Cấm `any`, cấm `as` ép kiểu tùy tiện, cấm `!` non-null assertion trừ khi đã chứng minh được.
- Một file một trách nhiệm. Hàm dài > ~30 dòng → tách.
- Tên file `kebab-case`, class `PascalCase`, hàm/biến `camelCase`, hằng số và mã lỗi `UPPER_SNAKE_CASE`.
- Named export, không default export.
- Không đọc `process.env` ngoài `src/config/`.
- Không `console.log`; dùng logger được inject.

## Kiến trúc (bắt buộc)
- Hexagonal: `domain` ← `application` ← `infrastructure` / `http` / `adapters`. Chiều import chỉ hướng vào trong.
- `domain` không import Express, Prisma, Zod hay bất kỳ thư viện hạ tầng nào.
- Module khác nhau chỉ nói chuyện qua QueryBus hoặc domain event.
- Mỗi use case = 1 Command hoặc 1 Query + 1 Handler. Controller chỉ: parse input → gửi lên bus → map response.
- Command handler dùng repository; query handler được đọc thẳng Prisma.
- Domain event phát **sau** khi transaction commit. Việc chạy nền/bền vững đi qua outbox → RabbitMQ.
- **Manual DI:** chỉ `src/bootstrap/container.ts` được `new` service/adapter/repository. Class nhận dependency qua constructor, kiểu là interface.

## Bên thứ 3
- Code nghiệp vụ **không bao giờ** import SDK bên thứ 3. Luôn qua port trong `src/ports/`.
- Thêm nhà cung cấp: thư mục mới trong `src/adapters/<port>/` + đăng ký trong factory + biến trong `env.schema.ts` và `.env.example` + chạy contract test của port.
- Mỗi port phải có adapter `fake`.
- Adapter chuyển lỗi SDK thành lỗi chuẩn của port; có timeout và retry có giới hạn.

## Tính năng bật/tắt
- Tính năng không phải nền tảng → có cờ trong `src/config/features.ts`, mặc định `false`.
- Cờ tắt → không đăng ký route, không chạy job, không mở kết nối.
- Viết test cho cả trạng thái bật và tắt.

## HTTP
- Validate input bằng Zod schema trong `*.schemas.ts`; cùng schema đó sinh OpenAPI.
- Thành công: `{ data, meta? }`. Lỗi: `{ error: { code, message, details?, requestId } }`.
- Lỗi nghiệp vụ dùng `DomainError` có `code`; error handler map sang HTTP status. Message dịch qua i18n (`vi`, `en`).
- Bảo vệ route bằng `authenticate` + `authorize('<resource>:<action>')`.

## Database
- Mọi thay đổi schema qua Prisma migration, không sửa DB tay.
- Bảng thuộc tenant có cột `tenantId`; không tự viết điều kiện tenant, Prisma extension lo việc đó.
- Có `createdAt`, `updatedAt`; soft delete (`deletedAt`) cho dữ liệu nghiệp vụ.
- ID: UUID v7.

## Test
- Unit test cạnh file (`*.test.ts`), dùng fake adapter, không mock bằng `vi.mock` khi có thể truyền fake qua constructor.
- Integration test trong `tests/integration/` với Testcontainers.
- Adapter: contract test dùng chung cho port, HTTP mock bằng MSW.
- Coverage `domain` + `application` ≥ 80%.

## Bảo mật
- Không log password, token, cookie, header authorization, dữ liệu đã đánh dấu nhạy cảm.
- Không đưa secret vào code hay test fixture thật; dùng biến môi trường.
- Mật khẩu: Argon2id. Token lưu DB dạng hash.

## Cách làm việc
- Làm theo giai đoạn ở mục 14 của `SPEC.md`. Hết giai đoạn: chạy toàn bộ kiểm tra, cập nhật docs, tóm tắt và **dừng chờ review**.
- Quyết định kiến trúc chưa có trong SPEC → ghi ADR vào `docs/decisions/NNNN-<title>.md`.
- Commit theo Conventional Commits (`feat(user): ...`, `fix(auth): ...`).
- Module `user` là chuẩn mẫu: module mới phải có cùng cấu trúc.
