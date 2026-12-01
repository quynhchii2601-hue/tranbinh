# Mangrove Guardian V6 – Đua cứu rừng

Xem [tài liệu dự án](README.md) để mở SRS có lịch sử phiên bản, tài liệu frontend, backend và hợp đồng API.

Mangrove Guardian là trò chơi giáo dục trên web về phục hồi rừng ngập mặn, lấy bối cảnh ven biển Hải Phòng. Người chơi thử chọn loài cây và nơi trồng, xem độ mặn, nền đất và mức ngập ảnh hưởng thế nào đến đánh giá trong trò chơi, rồi giải quyết các tình huống theo từng loài. Bản mẫu có hai cách chơi phù hợp với lớp học, hội thảo và hoạt động truyền thông môi trường.

## Trồng cây mô phỏng

Người chơi chọn một trong ba khu vực giả định gồm **cửa sông, bãi kín sóng và bãi ngoài**, rồi chọn **Bần chua, Trang hoặc Sú**. Ngày trồng xác định tháng trên biểu đồ độ mặn mẫu. Người chơi có thể thay đổi độ mặn, nền đất và mức ngập để so sánh điểm phù hợp của ba loài trong cùng điều kiện.

Sau khi trồng, người chơi trả lời tối đa 5 câu hỏi theo loài đã chọn. Mỗi câu có lời giải thích. Câu đúng cộng 20 điểm kiến thức và tăng sức khỏe cây, còn câu sai làm giảm sức khỏe. Lượt chơi kết thúc sau câu thứ năm hoặc khi sức khỏe cây về 0. Màn hình kết quả hiển thị điểm, tỷ lệ trả lời đúng và trạng thái cây trong trò chơi. Chế độ này có giao diện tiếng Việt và tiếng Anh.

Chế độ trồng cây có **màn hình hội thảo** theo mã phòng. Khi cấu hình Supabase và đưa website lên HTTPS công khai, người tham dự có thể quét QR để vào cùng phòng trên điện thoại. Máy chiếu hiện cây lúc người chơi bắt đầu trồng và cập nhật điểm, trạng thái cây khi họ kết thúc. Màn hình lấy dữ liệu khoảng 4 giây một lần. Ở cấu hình hiện tại, hoạt động được lưu trong trình duyệt trên thiết bị đang chơi.

## Đua cứu rừng

Đây là phần đố vui tiếng Việt dành cho **3–5 đội cùng chơi trên một máy**. Người dẫn đặt tên đội, chọn một loài cây cho cả lượt và chiếu màn hình cho các đội cùng xem. Mỗi câu có 10 giây đọc và thảo luận, sau đó các đội có 15, 20 hoặc 30 giây để chọn A, B hoặc C. Các đội báo lựa chọn cho người dẫn nhập và xem đáp án, lời giải sau khi khóa lượt.

Mỗi câu đúng mang về **20 điểm và một cây biểu tượng** trên bảng rừng chung. Sau 5 câu, đội nhiều điểm nhất thắng. Các đội đồng hạng nhất có thể trả lời một câu phụ. Chế độ này có lượt mẫu, bảng xếp hạng, nút tạm dừng, âm thanh và chế độ toàn màn hình. Lượt chơi được lưu cục bộ. Tính năng QR thuộc chế độ trồng cây.

## Nội dung học tập

| Loài | Ví dụ nội dung câu hỏi |
| --- | --- |
| **Bần chua** (*Sonneratia caseolaris*) | Nhận biết quả và hạt, tách hạt để gieo, vận chuyển cây và bảo vệ rễ. |
| **Trang** (*Kandelia obovata*) | Nhận biết, chọn và bảo quản trụ mầm, giữ chồi ngọn và xác định chiều cắm. |
| **Sú** (*Aegiceras corniculatum*) | Nhận biết quả, chọn bãi trồng, diễn giải kết quả đo độ mặn và tính tỷ lệ sống từ số cây theo dõi. |

Hai chế độ dùng chung ngân hàng **15 câu chính và 3 câu phụ**, mỗi loài có 5 câu chính và 1 câu phụ. Độ mặn theo tháng và các tình huống là dữ liệu minh họa. Điểm phù hợp, sức khỏe và trạng thái cây là chỉ số trong trò chơi. Ảnh các giai đoạn là ảnh tư liệu từ nhiều cá thể và nguồn.

## Mở bản hiện tại

1. **Trồng cây** — mở [frontend/index.html](../frontend/index.html) bằng Chrome, Edge hoặc VS Code Live Server. Có thể mở màn hình hội thảo từ trang chủ hoặc dùng `index.html?view=host&event=HP2026` dưới URL web.
2. **Đua cứu rừng** — chạy lệnh dưới đây từ thư mục gốc dự án, rồi mở trực tiếp `frontend/dua-cuu-rung.html`.

   ```powershell
   python frontend/tools/build_arena.py
   ```

3. **Chơi trồng cây trên nhiều thiết bị** — dùng [supabase_v5.sql](../backend/data/supabase_v5.sql) để tạo bảng hoạt động, điền Project URL và publishable key vào khối `window.MG_CONFIG` nhúng trong [frontend/index.html](../frontend/index.html), rồi triển khai thư mục `frontend/` lên HTTPS. Tệp [frontend/config.js](../frontend/config.js) là mẫu cấu hình rời.

## Tệp chính

| Tệp hoặc thư mục | Vai trò |
| --- | --- |
| [frontend/index.html](../frontend/index.html) | Trang chạy chính, nhúng CSS, cấu hình và JavaScript của chế độ trồng cây. |
| [frontend/data/species-quiz.js](../frontend/data/species-quiz.js) | Ngân hàng câu hỏi tiếng Việt và tiếng Anh cho ba loài. |
| [frontend/src/](../frontend/src/) và [frontend/tools/build_arena.py](../frontend/tools/build_arena.py) | Giao diện, luật chơi, đồng hồ, tính điểm và công cụ tạo HTML chạy độc lập cho Đua cứu rừng. |
| [backend/data/supabase_v5.sql](../backend/data/supabase_v5.sql) | Cấu trúc bảng hoạt động cho màn hình hội thảo dùng chung. |
| [BO_CAU_HOI_THEO_LOAI.md](../frontend/docs/BO_CAU_HOI_THEO_LOAI.md), [SCIENCE_SOURCES.md](../frontend/docs/SCIENCE_SOURCES.md) và [MEDIA_SOURCES.md](../frontend/docs/MEDIA_SOURCES.md) | Nội dung câu hỏi, tài liệu khoa học và nguồn hình ảnh. |
