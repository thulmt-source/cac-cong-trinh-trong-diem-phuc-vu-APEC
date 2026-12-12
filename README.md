# Bản đồ tương tác – 11 công trình trọng điểm APEC 2027 tại Phú Quốc

Ứng dụng bản đồ tương tác được xây dựng trực tiếp trên nền bản đồ vector Phú Quốc gốc (`index.html`), tích hợp đầy đủ **11 công trình trọng điểm phục vụ APEC 2027** theo tài liệu tổng hợp.

## Tính năng chính
- **Bản đồ gốc toàn màn hình**: Giữ nguyên toàn bộ hình học đảo Phú Quốc, Hòn Thơm, mạng lưới giao thông, đường băng sân bay, hành lang ĐT.975, tuyến tàu điện nhẹ LRT (6 ga + tàu chạy minh họa), Đại lộ APEC và khu đô thị Bãi Đất Đỏ.
- **11 ghim tương tác đánh số (1–11)** phân màu theo 5 nhóm chức năng: Hàng không & Phụ trợ, Hạ tầng giao thông, Tâm điểm APEC, Đô thị & Nghỉ dưỡng, Hạ tầng số & Nguồn nước.
- **Khám phá mượt mà**: Kéo bản đồ (pan), phóng to/thu nhỏ bằng con lăn chuột hoặc chạm 2 ngón (pinch-to-zoom), tự động bay camera (fly-to) khi chọn ghim hoặc danh mục.
- **Tìm kiếm & lọc nhóm**: Lọc nhanh theo nhóm hoặc tìm kiếm tiếng Việt không dấu.
- **Bảng thông tin chi tiết & Tour 11 công trình**: Xem tổng quan, vai trò với APEC 2027, các thông số chính và chế độ đi tour lần lượt 11 công trình.

## Cấu trúc dữ liệu
- `data/projects.json`: Danh sách 11 công trình và 5 nhóm chức năng.
- `data/projects.geojson`: Ranh giới/tuyến gốc cho 6 dự án có sẵn trên bản đồ và tọa độ ghim tương đối cho 5 công trình bổ sung.
