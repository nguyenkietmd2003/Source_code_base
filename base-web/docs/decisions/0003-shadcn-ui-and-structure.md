# 0003. shadcn/ui và quy ước thư mục

- Trạng thái: Chấp nhận
- Ngày: 2026-12-12

## Quyết định

- Component shadcn/ui (style `new-york`, Tailwind 4, `radix-ui`) nằm trong `src/shared/ui`, giữ tên file kebab-case như CLI của shadcn sinh ra. `components.json` đã trỏ alias về `@/shared/...` nên `pnpm dlx shadcn add <component>` ghi đúng chỗ.
- Các file trong `shared/ui` là code bên thứ ba được copy vào: ESLint nới vài luật kiểu (`consistent-type-assertions`, `no-unnecessary-condition`) chỉ cho thư mục này.
- Component tự viết dùng PascalCase (`SystemStatusCard.tsx`), file khác kebab-case. ESLint ép quy ước này.
- Ranh giới được ép bằng `eslint-plugin-boundaries`: `app` → `features`, `shared`; một feature chỉ import chính nó và `shared`; `shared` không import `features`.
- Mỗi feature công khai qua `index.ts`; `app` chỉ ghép trang.

## Hệ quả

Feature mới theo mẫu `features/system-status` (xem `docs/modules/adding-a-feature.md`).
