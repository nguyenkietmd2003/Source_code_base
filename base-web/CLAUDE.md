# CLAUDE.md – base-web (Frontend)

Đọc `SPEC.md` trước khi làm bất cứ việc gì. File này là bộ quy tắc rút gọn phải tuân theo trong mọi lần sửa code.

## Stack
Next.js (App Router) · React · TypeScript strict · Tailwind CSS + shadcn/ui · TanStack Query · Zustand · React Hook Form + Zod · i18n `vi`/`en` · Vitest + Testing Library · Playwright · pnpm.
Luôn cài bản stable mới nhất (kiểm tra npm), không dùng API deprecated.

## Lệnh
```
pnpm dev
pnpm api:generate      # sinh client + type từ openapi.json của base-api
pnpm lint / pnpm typecheck / pnpm test / pnpm test:e2e
```
Chạy `pnpm lint && pnpm typecheck && pnpm test` trước khi báo xong.

## Quy tắc code
- **Không viết comment.** Định danh tiếng Anh.
- Cấm `any`. Không sửa tay file sinh ra từ OpenAPI.
- Component `PascalCase.tsx`, file khác `kebab-case.ts`, hook bắt đầu bằng `use`.
- Named export (trừ file đặc biệt của Next.js như `page.tsx`, `layout.tsx`).
- Không đọc `process.env` ngoài `src/shared/config/`.

## Cấu trúc
- Theo feature: `src/features/<feature>/{components,hooks,api,schemas,stores}`.
- Feature không import nội bộ của feature khác; dùng chung thì đưa vào `src/shared/`.
- `src/shared/ui` chỉ chứa component shadcn/ui và biến thể của chúng, không chứa logic nghiệp vụ.
- `src/app` chỉ ghép trang từ feature, không chứa logic.

## Dữ liệu & state
- Server Component mặc định; `"use client"` chỉ khi cần tương tác.
- Gọi API **chỉ** qua client sinh từ OpenAPI trong `src/shared/lib/api`, bọc thành hook TanStack Query trong `features/*/api`.
- Query key tập trung theo feature (`userKeys.list(filters)`).
- Zustand chỉ cho state UI phía client; không lưu dữ liệu server vào Zustand.
- Form: React Hook Form + Zod; message lỗi qua i18n.

## Auth & phân quyền
- Refresh token trong cookie httpOnly do backend đặt; không lưu token trong `localStorage`.
- Bảo vệ route bằng middleware Next.js.
- Ẩn/hiện UI theo permission bằng `<Can permission="...">` / `useCan()`; backend vẫn là nơi kiểm tra cuối cùng.

## Tính năng bật/tắt
- Lấy cờ từ `/api/v1/config/public`; tính năng tắt thì không render route/menu tương ứng.

## i18n
- Không hardcode chuỗi hiển thị. Mọi chuỗi nằm trong `messages/vi.json` và `messages/en.json`, có đủ cả 2.

## UI
- Dùng component shadcn/ui; style bằng Tailwind, không viết CSS riêng trừ khi bắt buộc.
- Hỗ trợ dark mode, responsive, đạt chuẩn accessibility cơ bản (label, focus, aria).
- DataTable dùng chung, phân trang/lọc/sắp xếp phía server.

## Test
- Unit/component: Vitest + Testing Library, đặt cạnh file.
- API mock bằng MSW.
- E2E: Playwright trong `tests/e2e/`, chạy với backend thật qua Docker Compose.

## Cách làm việc
- Làm theo giai đoạn 7–8 ở `SPEC.md`. Hết giai đoạn: chạy toàn bộ kiểm tra, cập nhật docs, tóm tắt và **dừng chờ review**.
- Quyết định chưa có trong SPEC → ghi ADR vào `docs/decisions/`.
- Commit theo Conventional Commits.
- Feature `users` là chuẩn mẫu: feature mới phải có cùng cấu trúc.
