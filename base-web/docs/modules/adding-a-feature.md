# Thêm một feature

Mẫu: `src/features/system-status`.

```
src/features/<feature>/
  api/
    <feature>-keys.ts      query key tập trung
    fetch-<thing>.ts       gọi apiClient, trả kiểu domain của FE
    use-<thing>.ts         hook TanStack Query
  components/
    <Thing>Card.tsx        component (PascalCase), "use client" chỉ khi cần
    <Thing>Card.test.tsx   test bằng Testing Library + MSW
  schemas/                 Zod schema cho form (khi có)
  stores/                  Zustand store cho state UI (khi có)
  index.ts                 những gì app được phép import
```

1. BE có endpoint mới → chạy `pnpm api:generate`.
2. Viết `fetch-*` dùng `apiClient` và hook trong `api/`.
3. Thêm chuỗi hiển thị vào cả `src/messages/vi.json` và `en.json` (test `messages.test.ts` kiểm tra hai file có cùng key).
4. Ghép vào trang trong `src/app/[locale]/...`; thêm mục menu ở `src/shared/components/navigation-items.ts` nếu cần.
5. Mock API trong test bằng handler MSW ở `tests/support/api-handlers.ts`.

## Thêm component shadcn/ui

```bash
pnpm dlx shadcn add dialog
```

File sẽ được ghi vào `src/shared/ui/`.

## Thêm ngôn ngữ

Thêm `src/messages/<locale>.json` và thêm mã vào `LOCALES` trong `src/shared/i18n/routing.ts`.
