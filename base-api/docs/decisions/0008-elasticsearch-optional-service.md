# 0008. Elasticsearch là dịch vụ tuỳ chọn trong môi trường dev

- Trạng thái: Chấp nhận
- Ngày: 2026-12-11

## Bối cảnh

SPEC mục 8: `SearchPort` mặc định dùng PostgreSQL full-text, Elasticsearch là một adapter. Elasticsearch tốn khoảng 1 GB RAM, không nên chạy cho mọi dự án.

## Quyết định

- `elasticsearch` và `kibana` nằm trong Compose profile `search`. Bật bằng `COMPOSE_PROFILES=search` trong `.env` (Docker Compose tự đọc file này), nên `pnpm dev:up` không cần đổi.
- `SEARCH_DRIVER=postgres|elasticsearch`, mặc định `postgres`. Chọn `elasticsearch` thì `ELASTICSEARCH_URL` bắt buộc, `ELASTICSEARCH_API_KEY` tuỳ chọn (dùng cho Elastic Cloud).
- Readiness có thêm `ElasticsearchHealthIndicator` khi driver là `elasticsearch`: gọi `GET /_cluster/health`, `green`/`yellow` là sống, `red` hoặc HTTP lỗi là chết. Dùng `fetch` có sẵn của Node, chưa thêm SDK; client `@elastic/elasticsearch` sẽ vào cùng adapter ở giai đoạn 4.
- Image `elasticsearch:9.5.7` / `kibana:9.5.7` (bản mới nhất có trên Docker Hub lúc khởi tạo). Dev tắt `xpack.security`; production bắt buộc bật và dùng API key.

## Hệ quả

Biến env được viết sẵn từ giờ nên adapter Elasticsearch ở giai đoạn 4 chỉ cần thêm code, không đổi cấu hình. Giá trị rỗng trong `.env` (ví dụ `ELASTICSEARCH_API_KEY=`) được coi là chưa đặt.
