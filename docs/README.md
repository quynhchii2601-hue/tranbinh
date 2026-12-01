# Tài liệu Mangrove Guardian

Mã chạy nằm trong [frontend/](../frontend/) và [backend/](../backend/). [frontend/data/](../frontend/data/) chứa nội dung và dữ liệu mô phỏng. [backend/data/](../backend/data/) chứa SQL thiết lập dữ liệu hội thảo trên Supabase.

Thư mục `docs/` chứa tài liệu chung. Tài liệu từng phần nằm cạnh mã nguồn tại [frontend/docs/](../frontend/docs/) và [backend/docs/](../backend/docs/).

| Tài liệu | Dùng khi cần |
| --- | --- |
| [SRS](SRS.md) | Phạm vi sản phẩm, yêu cầu, tiêu chí kiểm tra và lịch sử phiên bản. |
| [Frontend](../frontend/docs/README.md) | Màn hình, mã nguồn, cách chạy và cách nối dữ liệu hội thảo. |
| [Backend](../backend/docs/README.md) | Kiến trúc Supabase, mô hình dữ liệu và cách thiết lập. |
| [Hợp đồng API](../backend/docs/API.md) | Request, response, quy tắc gửi lại và xử lý lỗi. |
| [OpenAPI](../backend/docs/openapi.yaml) | Đặc tả có thể nhập vào công cụ đọc OpenAPI. |

## Tài liệu dự án đã có

- [Mô tả dự án](MO_TA_DU_AN.md) là bản giới thiệu ngắn.
- [Hướng dẫn bắt đầu](../frontend/docs/BAT_DAU_TAI_DAY.md), [README tiếng Việt](README_VI.md) và [hướng dẫn mở game](../frontend/docs/HUONG_DAN_MO_GAME.txt) lưu lại hướng dẫn và phạm vi các bản trước. Dùng [hướng dẫn frontend hiện tại](../frontend/docs/README.md) để mở đúng bản trong thư mục này.
- [Bộ câu hỏi theo loài](../frontend/docs/BO_CAU_HOI_THEO_LOAI.md), [nguồn khoa học](../frontend/docs/SCIENCE_SOURCES.md) và [nguồn hình ảnh](../frontend/docs/MEDIA_SOURCES.md) lưu nội dung và tài liệu tham chiếu.

Khi thay đổi hành vi người dùng, cập nhật [SRS](SRS.md) và tài liệu thành phần liên quan. Khi thay đổi dữ liệu trao đổi, cập nhật đồng thời [API](../backend/docs/API.md), [OpenAPI](../backend/docs/openapi.yaml) và phần tích hợp trong [frontend](../frontend/docs/README.md).
