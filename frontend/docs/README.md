# Frontend Mangrove Guardian

[Danh mục tài liệu](../../docs/README.md) · [SRS](../../docs/SRS.md) · [Backend](../../backend/docs/README.md) · [API](../../backend/docs/API.md)

Frontend dùng HTML, CSS và JavaScript thuần. Trình duyệt giữ trạng thái màn hình, nội dung câu hỏi, luật chơi và tính điểm. Backend hội thảo nhận sự kiện trồng và hoàn tất. Đua cứu rừng giữ tên đội, lựa chọn và kết quả trong trình duyệt.

## Điểm vào

| Điểm vào | Luồng |
| --- | --- |
| [frontend/index.html](../index.html) | Trang chủ → Chuẩn bị → Trả lời câu hỏi → Kết quả. |
| `index.html?event=HP2026` | Trang người chơi thuộc phòng `HP2026`. |
| `index.html?view=host&event=HP2026` | Màn hình hội thảo theo mã, trạng thái cục bộ hoặc đồng bộ, QR khi đủ điều kiện. |
| `dua-cuu-rung.html` | Thiết lập đội → Đọc → Chọn → Khóa → Công bố → Kết quả và câu phụ tùy chọn. |

## Chạy và cập nhật

1. Mở `frontend/index.html` bằng Chrome hoặc Edge, hoặc mở thư mục gốc dự án trong VS Code và chạy Live Server. Live Server phục vụ từ `frontend/`. Có thể dùng các tab cùng origin để thử hội thảo cục bộ.
2. Để mở Đua cứu rừng, chạy lệnh từ thư mục gốc dự án và mở tệp `frontend/dua-cuu-rung.html` vừa tạo.

   ```powershell
   python frontend/tools/build_arena.py
   ```

3. Để bật hội thảo nhiều thiết bị, thiết lập [backend](../../backend/docs/README.md#thiết-lập-môi-trường), đặt `window.MG_CONFIG` trong `frontend/index.html` và triển khai thư mục `frontend/` lên HTTPS. Có thể để `publicSiteUrl` trống để lấy địa chỉ trang hiện tại.

| Vị trí | Phần phụ trách |
| --- | --- |
| [frontend/index.html](../index.html) | Trang chạy hiện tại, có CSS và các khối JavaScript nhúng. |
| [frontend/js/](../js/), [frontend/css/](../css/) và [frontend/config.js](../config.js) | Xử lý màn hình, giao diện trồng cây và mẫu cấu hình. |
| [frontend/data/](../data/) | Dữ liệu khu vực, môi trường, tư liệu, bản dịch và [ngân hàng câu hỏi song ngữ](../data/species-quiz.js). |
| [frontend/src/](../src/) và [frontend/tools/build_arena.py](../tools/build_arena.py) | Bộ chuyển câu hỏi tiếng Việt, giao diện, điều khiển lượt và công cụ tạo tệp HTML tự chứa cho trò chơi đội. |
| [frontend/assets/](../assets/) | Ảnh nền, ảnh dự phòng và thư mục video. Xem [nguồn ảnh](MEDIA_SOURCES.md). |

Các thay đổi phục vụ chế độ trồng cây trong `frontend/js/`, `frontend/css/`, `frontend/data/` hoặc `frontend/config.js` cần được phản ánh vào khối tương ứng trong `frontend/index.html`. Công cụ `build_arena.py` đọc dữ liệu và mã nguồn rời để tạo trang Đua cứu rừng. Khi sửa ngân hàng dùng chung, cập nhật bản nhúng, tạo lại trang đội và đối chiếu [tài liệu câu hỏi](BO_CAU_HOI_THEO_LOAI.md).

## Tích hợp màn hình hội thảo

| Thao tác | Frontend | Backend |
| --- | --- | --- |
| Bắt đầu trồng | Tạo UUID cho lượt, tạo sự kiện `plant` và lưu cục bộ trước. | [POST mg_activity](../../backend/docs/API.md#ghi-sự-kiện) nếu có cấu hình. |
| Kết thúc | Giữ UUID và mã phòng, tạo sự kiện `finish` với kết quả đã tính. | [POST mg_activity](../../backend/docs/API.md#ghi-sự-kiện) với cùng khóa phòng và UUID. |
| Hiển thị rừng | Lọc theo mã phòng, trộn sự kiện đang chờ, gom theo UUID và ưu tiên `finish` hơn `plant`. | [GET mg_activity](../../backend/docs/API.md#đọc-hoạt-động-theo-phòng), gọi khi mở, làm mới và khoảng mỗi 4 giây. |
| Mở hoặc tạo phòng | Xác thực mã nhập và điều hướng URL. QR sử dụng URL người chơi với cùng mã. | Mã phòng là trường `event_code` của sự kiện. |
| Thiếu cấu hình hoặc lỗi đọc | Đọc cache cục bộ của mã phòng và hiển thị trạng thái tương ứng. | Hoạt động trên thiết bị khác chỉ xuất hiện khi đọc được từ Supabase. |

Trồng cây lưu sự kiện tại `mg_v5_<event>`, hàng chờ tại `mg_v5_pending_<event>` và lựa chọn ngôn ngữ tại `mg-lang-v5`. Hàng chờ được thử gửi lúc ghi sự kiện, khởi động hoặc khi mạng trở lại. Đua cứu rừng lưu trạng thái tại `mangrove-arena-local-v2-species`.

Tỷ lệ sống trên màn hình hội thảo đếm cây còn sống trong các lượt đã hoàn tất. Tỷ lệ đúng tổng hợp lấy tổng câu đúng chia tổng câu đã trả lời ở các lượt đã hoàn tất. Mã API, trường dữ liệu và ví dụ là một phần của [hợp đồng backend](../../backend/docs/API.md).

## Hướng dẫn và nguồn nội dung

- [Bắt đầu với Đua cứu rừng](BAT_DAU_TAI_DAY.md) và [hướng dẫn mở game nhanh](HUONG_DAN_MO_GAME.txt)
- [Bộ câu hỏi theo loài](BO_CAU_HOI_THEO_LOAI.md), [nguồn khoa học](SCIENCE_SOURCES.md) và [nguồn hình ảnh](MEDIA_SOURCES.md)
