# Đua cứu rừng — bản thiết kế chơi thử

Để mở đúng bản trong thư mục hiện tại, xem [hướng dẫn chạy frontend](README.md#chạy-và-cập-nhật). Tài liệu [SRS và API](../../docs/README.md) mô tả phạm vi và cách các thành phần kết nối.

## Mở nhanh

Chạy `python frontend/tools/build_arena.py` từ thư mục gốc rồi mở `frontend/dua-cuu-rung.html` bằng Chrome hoặc Edge. Tệp tự chứa toàn bộ giao diện và mã trò chơi, có thể chơi cục bộ.

## Thử trong một phút

1. Chọn **Bần chua / Trang / Sú**, rồi bấm **Xem một lượt mẫu**.
2. Bấm **Công bố đáp án** để xem lựa chọn, lời giải, điểm và cây thưởng.
3. Bấm **Thử thách tiếp theo** rồi **Điền đáp án mẫu** để xem tiếp.
4. Sau câu thứ năm, bấm **Xem kết quả**. Điểm có sử dụng đáp án mẫu được ghi rõ là minh họa.

## Tổ chức chơi thật trên một máy

- Chọn một loài cây cho cả lượt: **Bần chua / Trang / Sú**. Mỗi loài có 5 câu riêng và một câu phụ; các đội cùng trả lời một bộ. Tên đội chỉ để phân biệt, không quyết định loài cây.
- Chia 3–5 đội, sửa tên đội ở màn hình đầu. Chiếu máy tính lên màn hình lớn.
- Mỗi câu có 10 giây đọc đề, tiếp theo là 15/20/30 giây chọn theo cài đặt.
- Các đội thảo luận, báo A/B/C; người dẫn bấm lựa chọn tương ứng trong bảng **Ghi lựa chọn của đội**.
- Mỗi đội chốt một lần. Lựa chọn được ẩn đến khi khóa đáp án.
- Hết giờ, đáp án khóa tự động. Người dẫn bấm **Công bố đáp án**, giải thích ngắn, rồi chuyển câu.
- Đúng được 20 điểm và một cây biểu tượng. Không cộng điểm theo tốc độ, không loại đội giữa chừng.
- Sau 5 câu, đội cao điểm nhất thắng. Các đội dẫn đầu hòa điểm có thể chơi một câu phụ; nếu tiếp tục hòa thì đồng hạng.
- Dùng nút **Tạm dừng**, **Âm thanh** hoặc **Toàn màn hình** khi cần. Có thể nhấn Space để tạm dừng khi con trỏ không ở nút/ô nhập.

## Phạm vi của bản thử

**Đua cứu rừng hiện là chế độ một máy.** Kết nối nhiều điện thoại, mở phòng và điều khiển câu hỏi qua máy chủ cần được phát triển thêm. Phần QR/Supabase của chế độ trồng cây dùng cấu hình nhúng trong `frontend/index.html`.

Trình duyệt cố gắng lưu lượt chơi trên thiết bị. Mở lại giữa vòng sẽ tạm dừng đồng hồ. Không nên coi lưu cục bộ là bản sao lưu lâu dài; một số chế độ riêng tư có thể chặn tính năng này.

Các cây nhận thưởng và điểm là biểu tượng trong trò chơi, không phải số cây trồng thật hoặc dự báo tỷ lệ sống.

## Nội dung và mã nguồn

- `frontend/dua-cuu-rung.html`: bản chạy tự chứa, có thể mở trực tiếp hoặc triển khai cùng frontend.
- `frontend/data/species-quiz.js`: ngân hàng câu hỏi dùng chung, 15 câu chính và 3 câu phụ theo loài, có tiếng Việt/Anh và nguồn tham khảo.
- `BO_CAU_HOI_THEO_LOAI.md`: toàn bộ câu hỏi, lựa chọn, đáp án và giải thích để đọc duyệt.
- `frontend/src/arena_questions.js`: chuyển bộ câu hỏi dùng chung thành định dạng cho Đua cứu rừng.
- `frontend/src/arena_logic.js`: lượt chơi, đồng hồ, lựa chọn và tính điểm.
- `frontend/src/arena_styles.css`, `frontend/src/arena_layout.css`: giao diện.
- Sau khi sửa các tệp nguồn, chạy `python frontend/tools/build_arena.py` từ thư mục gốc để tạo lại HTML.

Bản thử dùng minh họa SVG cục bộ. Chế độ mới không gọi dịch vụ bên ngoài, không gửi đáp án và tên đội ra mạng.

Các tệp của chế độ trồng cây V5.1 nằm trong `frontend/`. Bản `frontend/index.html` hiện mở chế độ trồng cây và màn hình hội thảo. Đua cứu rừng mở bằng tệp riêng vừa tạo.

## Chế độ trồng cây gốc

Mở `frontend/index.html`, chọn loài cây ở màn hình chuẩn bị. Quiz tự động đổi theo loài đã chọn, có đủ câu hỏi tiếng Việt và tiếng Anh. Các tình huống học tập độc lập, không mô tả một cá thể từ hạt thành cây trưởng thành trong 30 ngày.
