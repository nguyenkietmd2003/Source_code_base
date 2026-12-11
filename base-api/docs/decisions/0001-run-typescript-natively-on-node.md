# 0001. Chạy TypeScript trực tiếp bằng Node, không có bước transpile

- Trạng thái: Chấp nhận
- Ngày: 2026-12-11

## Bối cảnh

Node.js 26 LTS hỗ trợ type stripping ổn định: `node src/main.ts` chạy thẳng file `.ts`. Các lựa chọn thường gặp (tsx, ts-node, tsup, tsc emit) đều thêm một lớp công cụ, source map và cấu hình path alias phải giữ đồng bộ.

## Quyết định

- Dev: `node --watch --env-file-if-exists=.env src/main.ts`. Production: `node src/main.ts`.
- `tsc` chỉ dùng để typecheck (`noEmit`). `pnpm build` = `prisma generate` + typecheck code production.
- Import ghi rõ đuôi `.ts`; alias dùng Node subpath imports: `#/*` → `src/*`, `#tests/*` → `tests/*` (khai báo trong `package.json`, Node, TypeScript, Vitest và ESLint đều hiểu, không cần plugin).
- Bật `erasableSyntaxOnly`: cấm `enum`, `namespace`, parameter properties (`constructor(private readonly x)`). Khai báo field tường minh.

## Hệ quả

- Ít công cụ hơn, stack trace trỏ đúng file nguồn, không cần source map.
- Docker image chứa `src/` thay vì `dist/`.
- Không dùng được cú pháp TS cần transform. Prisma Client được sinh với `importFileExtension = "ts"` và chạy được bằng type stripping.
