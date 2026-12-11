# 0004. Dùng RustFS thay MinIO cho object storage ở môi trường dev

- Trạng thái: Chấp nhận
- Ngày: 2026-12-11

## Bối cảnh

SPEC yêu cầu MinIO trong `docker-compose.yml`. MinIO Community Edition đã ngừng phát hành image và repo đã bị archive; `minio/minio` không còn kéo được từ Docker Hub.

## Quyết định

Dùng `rustfs/rustfs` (S3-compatible, cổng 9000 cho API và 9001 cho console, giống MinIO). Service tên trung lập `object-storage` để đổi sang Garage, SeaweedFS hay S3 thật không ảnh hưởng tên biến.

## Hệ quả

Adapter S3 (giai đoạn 4) chỉ phụ thuộc giao thức S3 nên không cần biết đang chạy RustFS hay MinIO. Nếu cần MinIO, dùng image bên thứ ba có bảo trì và tự đánh giá rủi ro.
