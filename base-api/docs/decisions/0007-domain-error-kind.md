# 0007. `DomainError` mang `kind`, tầng HTTP map `kind` sang status

- Trạng thái: Chấp nhận
- Ngày: 2026-12-11

## Bối cảnh

Lỗi nghiệp vụ cần `code` ổn định cho client. Status HTTP là chi tiết của tầng HTTP, domain không được biết.

## Quyết định

`DomainError(code, kind, message, { details, cause })`. `kind` là tập đóng (`validation`, `not_found`, `conflict`, `unauthorized`, `forbidden`, `business_rule`, `too_many_requests`, `unavailable`). `shared/http/domain-error-status.ts` là nơi duy nhất map `kind` → status.

## Hệ quả

Thêm mã lỗi mới không cần sửa error handler. Message hiện là tiếng Anh; giai đoạn 2 thêm i18n sẽ dịch theo `code`.
