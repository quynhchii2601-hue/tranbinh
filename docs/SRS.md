# SRS — Mangrove Guardian V6 – Đua cứu rừng

| Thuộc tính | Giá trị |
| --- | --- |
| Phiên bản SRS | **1.0.2** |
| Phiên bản sản phẩm được mô tả | **V6 Prototype**, gồm chế độ trồng cây và hội thảo kế thừa từ V5.1 |
| Ngày thiết lập | 01/12/2026 |
| Đặc tả liên quan | [Frontend](../frontend/docs/README.md) · [Backend](../backend/docs/README.md) · [API](../backend/docs/API.md) · [OpenAPI](../backend/docs/openapi.yaml) |

## 1. Mục tiêu và người dùng

Mangrove Guardian là trò chơi web giáo dục về phục hồi rừng ngập mặn, lấy bối cảnh ven biển Hải Phòng. Người chơi tìm hiểu cách chọn loài và nơi trồng, so sánh điều kiện môi trường và xử lý tình huống theo từng loài. Bản mẫu phục vụ học tập cá nhân, lớp học, hội thảo và hoạt động truyền thông môi trường.

| Vai trò | Thao tác chính |
| --- | --- |
| Người chơi trồng cây | Chọn khu vực, loài và ngày trồng, thử điều kiện môi trường, trả lời câu hỏi và xem kết quả. |
| Người dẫn hội thảo | Mở hoặc đổi mã phòng, chiếu QR khi cấu hình đã sẵn sàng và theo dõi khu rừng chung. |
| Người dẫn Đua cứu rừng | Chọn loài, thiết lập đội và thời gian, nhập lựa chọn, công bố đáp án và kết quả. |
| Đội chơi | Thảo luận và báo A/B/C trực tiếp cho người dẫn. |

## 2. Phạm vi hiện tại

| Thành phần | Tình trạng trong bản V6 |
| --- | --- |
| Trồng cây | Chạy từ [frontend/index.html](../frontend/index.html) với JavaScript trên trình duyệt. |
| Hội thảo cùng thiết bị | Lưu và đọc dữ liệu cục bộ theo mã phòng. |
| Hội thảo nhiều thiết bị | Mã tích hợp có sẵn. Cần Supabase và website HTTPS công khai để bật trải nghiệm QR. Workspace hiện để trống URL và khóa Supabase. |
| Đua cứu rừng | Mã nguồn chế độ một máy có sẵn. Chạy `python frontend/tools/build_arena.py` từ thư mục gốc để tạo `frontend/dua-cuu-rung.html`, rồi mở trực tiếp. |

Mã phòng hội thảo là khóa nhóm dữ liệu. Bản mẫu dùng phiên khách công khai. Phòng kín, tài khoản, chấm điểm phía máy chủ, chống spam nâng cao và thi đội qua điện thoại nằm ngoài phạm vi hiện tại.

## 3. Yêu cầu chức năng và tiêu chí nghiệm thu

### Trồng cây và nội dung học tập

| Mã | Yêu cầu | Kiểm tra |
| --- | --- | --- |
| PL-01 | Chọn cửa sông, bãi kín sóng hoặc bãi ngoài, một trong ba loài và ngày trồng. Biệt danh tối đa 28 ký tự, có giá trị mặc định nếu để trống. | Đổi khu vực để xem hồ sơ mẫu khác. Đổi ngày sang tháng khác để xem mốc độ mặn tương ứng. |
| PL-02 | Thử độ mặn, nền đất và mức ngập. Phân tích địa điểm hiển thị điểm, lý do và so sánh ba loài trong cùng kịch bản. | Điều chỉnh điều kiện, bấm phân tích và kiểm tra cả ba kết quả. |
| PL-03 | Dùng bộ 5 câu chính của loài đã chọn. Mỗi câu nhận một đáp án, hiển thị lời giải và tài liệu tham khảo khi có. | Chọn từng loài và đối chiếu bộ câu hỏi. Trả lời đúng được 20 điểm và tăng sức khỏe, trả lời sai giảm sức khỏe. |
| PL-04 | Kết thúc sau câu thứ năm hoặc khi sức khỏe bằng 0. Hiển thị điểm kiến thức, tỷ lệ đúng, sức khỏe cuối và trạng thái cây. | Thử một lượt đúng đủ câu và một lượt đưa sức khỏe về 0. |
| PL-05 | Hỗ trợ tiếng Việt và tiếng Anh, ảnh tư liệu theo giai đoạn và nguồn ảnh khi có. | Đổi ngôn ngữ và kiểm tra nội dung hiển thị. Mở các giai đoạn ảnh và xem nguồn. |

### Màn hình hội thảo

| Mã | Yêu cầu | Kiểm tra |
| --- | --- | --- |
| HT-01 | Người dẫn có thể mở mã gồm 4–16 chữ cái hoặc chữ số, tạo mã mới và chia sẻ URL chơi. Khi đủ điều kiện cấu hình, màn hình hiện QR trỏ đến cùng mã. | Mở hai mã và đối chiếu dữ liệu. Kiểm tra URL từ QR ở chế độ đã cấu hình. |
| HT-02 | Ghi sự kiện `plant` khi bắt đầu và `finish` khi kết thúc, cùng UUID cho mỗi lượt. | Màn hình hiện một cây đang trồng, sau đó hiện kết quả trên cùng cây và giữ một lượt trong thống kê. |
| HT-03 | Hiện số lượt tham gia, số đang chơi, số cây còn sống trong game, tỷ lệ sống của lượt đã xong và hoạt động gần đây. Làm mới khoảng 4 giây/lần hoặc bằng nút làm mới. | Tạo các lượt khác nhau và đối chiếu thống kê với sự kiện nhận được. |
| HT-04 | Lưu cục bộ khi thiếu cấu hình hoặc gặp lỗi đồng bộ. Khi đã cấu hình, xếp hàng gửi sự kiện từ trình duyệt và bỏ qua bản ghi trùng theo khóa sự kiện. | Kiểm tra chế độ cục bộ. Ở môi trường đã cấu hình, ngắt mạng rồi khôi phục và đối chiếu số bản ghi. |

### Đua cứu rừng

| Mã | Yêu cầu | Kiểm tra |
| --- | --- | --- |
| AR-01 | Hỗ trợ 3–5 đội, tên đội chỉnh sửa được, một loài cho toàn lượt, 5 câu chính và một câu phụ tùy kết quả. | Thêm và xóa đội đến giới hạn. Đổi loài và đối chiếu bộ câu hỏi. |
| AR-02 | Dành 10 giây đọc và 15/20/30 giây chọn. Người dẫn ghi một lựa chọn A/B/C mỗi đội. Hết giờ khóa tự động. Người dẫn có thể mở trả lời hoặc khóa sớm và quyết định khi nào công bố lời giải. | Ghi thử hai đáp án cho một đội. Kiểm tra lựa chọn được ẩn khi các đội còn chốt và phần giải thích xuất hiện sau công bố. |
| AR-03 | Câu đúng được 20 điểm và một cây biểu tượng. Xếp hạng theo điểm, không tính tốc độ. Các đội dẫn đầu bằng điểm có thể chơi một câu phụ và tiếp tục đồng hạng nếu vẫn bằng điểm. | Đối chiếu điểm và số cây. Tạo kịch bản đồng điểm và chọn câu phụ. |
| AR-04 | Có lượt mẫu, tạm dừng, âm thanh, toàn màn hình và lưu lượt trên trình duyệt. Tải lại giữa pha có đồng hồ sẽ đưa pha về trạng thái tạm dừng nếu dữ liệu lưu còn hợp lệ. | Chạy một lượt mẫu đến kết quả và kiểm tra nhãn minh họa. Tải lại giữa pha đếm giờ. |

## 4. Dữ liệu và ràng buộc

- Ngân hàng dùng chung có **15 câu chính và 3 câu phụ**, với nội dung tiếng Việt và tiếng Anh. Trồng cây dùng câu chính, Đua cứu rừng dùng bản tiếng Việt và có thể mở câu phụ. Xem [bộ câu hỏi theo loài](../frontend/docs/BO_CAU_HOI_THEO_LOAI.md).
- **Bần chua** (*Sonneratia caseolaris*) có nội dung về quả, hạt, gieo, vận chuyển và bảo vệ rễ. **Trang** (*Kandelia obovata*) tập trung vào nhận biết, chọn, bảo quản và cắm trụ mầm. **Sú** (*Aegiceras corniculatum*) có nội dung về quả, bãi trồng, độ mặn và tỷ lệ sống từ số cây theo dõi.
- Hồ sơ độ mặn 12 tháng và các khu vực là tình huống minh họa. Điểm phù hợp, sức khỏe, trạng thái và số cây thưởng là chỉ số trò chơi. Ảnh các giai đoạn lấy từ nhiều cá thể và nguồn. Xem [nguồn khoa học](../frontend/docs/SCIENCE_SOURCES.md) và [nguồn hình ảnh](../frontend/docs/MEDIA_SOURCES.md).
- Trình duyệt chạy luật chơi. Backend lưu biệt danh, UUID lượt chơi, mã phòng, khu vực, loài, ngày trồng và các chỉ số tổng hợp. [Hợp đồng API](../backend/docs/API.md) quy định các trường trao đổi.
- [Dữ liệu frontend](../frontend/data/) gồm ngân hàng câu hỏi, bản dịch, dữ liệu minh họa và thông tin tư liệu. [Dữ liệu backend](../backend/data/) gồm lược đồ và chính sách truy cập cho dữ liệu hội thảo lưu trên Supabase.

## 5. Yêu cầu môi trường và vận hành

| Mã | Ràng buộc | Tham chiếu |
| --- | --- | --- |
| NF-01 | Trang trồng cây chạy trên trình duyệt hiện đại với JavaScript. Đua cứu rừng chạy bằng HTML tự chứa sau khi tạo tệp. Một số ảnh tư liệu và font của trang trồng cây phụ thuộc mạng. | [Frontend](../frontend/docs/README.md) |
| NF-02 | Đồng bộ hội thảo dùng HTTP polling. POST phải có thể gửi lại cùng khóa sự kiện để xử lý trường hợp chưa nhận phản hồi. | [API](../backend/docs/API.md) |
| NF-03 | Chế độ khách được đọc và thêm hoạt động theo chính sách hiện tại. Frontend dùng publishable key. Dữ liệu công khai chỉ phục vụ trò chơi. | [Backend](../backend/docs/README.md) |

Các tiêu chí trong SRS là kịch bản kiểm tra. Bản chạy cục bộ đã được thử với luồng trồng cây, màn hình hội thảo cục bộ và lượt Đua cứu rừng mẫu. Đồng bộ Supabase, QR trên điện thoại và giới hạn hạ tầng cần được kiểm tra trên môi trường đã cấu hình.

## 6. Lịch sử và cập nhật phiên bản

| Phiên bản SRS | Bản sản phẩm | Ngày | Nội dung |
| --- | --- | --- | --- |
| 1.0.0 | V6 Prototype | 01/12/2026 | Thiết lập SRS dựa trên mã hiện tại, liên kết frontend, backend và hợp đồng API. |
| 1.0.1 | V6 Prototype | 01/12/2026 | Cập nhật cấu trúc repo theo `frontend/`, `backend/` và thư mục dữ liệu tương ứng. |
| 1.0.2 | V6 Prototype | 01/12/2026 | Chuyển tài liệu thành phần vào `frontend/docs/` và `backend/docs/`, cập nhật liên kết tới hướng dẫn, nguồn và API. |

Giữ `docs/SRS.md` là bản mới nhất và ghi thêm một dòng lịch sử mỗi lần cập nhật. Hai số phiên bản SRS và sản phẩm được theo dõi riêng. Có thể dùng bản vá cho chỉnh sửa câu chữ, bản phụ cho yêu cầu bổ sung tương thích, bản chính cho thay đổi phạm vi lớn. Giữ mã yêu cầu cũ để truy vết. Khi cần lưu mốc độc lập, lưu bản chốt theo tên `docs/versions/SRS-vX.Y.Z.md` và gắn liên kết trong bảng lịch sử.

[Quay về danh mục tài liệu](README.md)
