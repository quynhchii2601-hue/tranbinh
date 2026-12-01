# Bản thiết kế mới: Đua cứu rừng

Xem [SRS, tài liệu frontend, backend và API](README.md) để biết phạm vi và cách chạy bản hiện tại. Cấu hình Supabase của trang đang chạy nằm trong `frontend/index.html`.

Từ thư mục gốc, chạy `python frontend/tools/build_arena.py` rồi mở `frontend/dua-cuu-rung.html`. Chọn Bần chua, Trang hoặc Sú để thử trò chơi thi đua cho 3–5 đội trên một máy. Mỗi loài có bộ câu hỏi riêng và chế độ trồng cây gốc cũng tự chọn bộ câu hỏi theo cây đã chọn. Xem [hướng dẫn bắt đầu](../frontend/docs/BAT_DAU_TAI_DAY.md) để biết cách chơi và phạm vi bản thử.

Phần bên dưới là hướng dẫn chế độ trồng cây V5.1 có sẵn trong dự án.

---

# Mangrove Guardian V5.1 – Bản hội thảo nhiều người

## Những gì mới
- Đồng bộ font **Be Vietnam Pro** giữa tiếng Việt và tiếng Anh.
- Viết lại chú thích ngắn, tự nhiên hơn. Ghi chú khoa học và ảnh mở bằng mục xem thêm.
- **Phòng chơi theo mã**: mỗi người quét cùng QR và chơi trên điện thoại riêng.
- **Khi bắt đầu trồng**: một cây xuất hiện trên màn hình hội thảo.
- **Khi hoàn thành**: cây được cập nhật sống/chết và điểm số.
- Màn hình lớn tự lấy dữ liệu mới khoảng **4 giây/lần** (polling, không phải websocket). Không cần cài thư viện hay biên dịch.

## Chạy thử trong VS Code (một máy)
1. Giải nén ZIP rồi mở thư mục gốc dự án trong VS Code.
2. Nếu thấy `Restricted Mode`, chỉ chọn Trust nếu tin tưởng thư mục mã nguồn.
3. Mở `frontend/index.html` bằng Live Server (Go Live).
4. Khi chưa có Supabase, chỉ thử được trên **máy đó** (dữ liệu lưu cục bộ).

## Bật nhiều người chơi thực sự
**Cần cả database lẫn website công khai. Chạy trên localhost không đủ cho điện thoại ở nơi khác.**

1. Vào https://supabase.com tạo project; mở `SQL Editor`.
2. Copy toàn bộ file `backend/data/supabase_v5.sql` vào SQL Editor rồi nhấn **Run**.
3. Tại Supabase > Connect hoặc Settings > API Keys lấy **Project URL** và **Publishable key** (`sb_publishable_...`). **Không dùng secret key / service_role.**
4. Tìm khối `window.MG_CONFIG` trong `frontend/index.html` và điền cấu hình.

   ```js
   window.MG_CONFIG = {
     supabaseUrl: "https://YOURPROJECT.supabase.co",
     supabaseAnonKey: "sb_publishable_YOUR_KEY",
     publicSiteUrl: "", // có thể để trống: tự dùng địa chỉ trang hiện tại
     eventCode: "HP2026"
   };
   ```

5. Vào https://app.netlify.com/drop/ rồi kéo thư mục **`frontend/`** vào. Nếu để trống `publicSiteUrl`, web tự dùng địa chỉ Netlify hiện tại.
6. Mở link `https://YOURGAME.netlify.app/?view=host&event=HP2026` trên máy chiếu. Màn hình này sẽ có QR. Người khác quét vào điện thoại và chọn chơi.
7. Kiểm tra: mở cùng link bằng **hai trình duyệt riêng** hoặc hai điện thoại, bắt đầu trồng và xem số người chơi tăng trên màn hình hội thảo. Khi trả lời xong 5 câu hỏi, trạng thái cây đổi.

## Phòng mới
- Trên màn hình hội thảo chọn **Tạo phòng mới** để phát sinh mã mới.
- Hoặc nhập mã 4–16 chữ/số vào **Mã phòng** và chọn **Mở phòng**.
- Mỗi mã phòng hiển thị khu rừng riêng, nhưng đây **không phải phòng kín có mật khẩu**.

## Lưu ý khoa học và dữ liệu
- Độ mặn 12 tháng là **dữ liệu minh họa**, không phải quan trắc tại Hải Phòng.
- Điểm môi trường không phải xác suất sống hay mô hình dự báo.
- Bộ ảnh cây được lấy từ ảnh tư liệu nhiều nguồn; chưa có time-lapse cùng cá thể ở mọi giai đoạn.
- V5 **không yêu cầu thông tin thật**, chỉ biệt danh và kết quả game.
- Đây là phòng hội thảo công khai. RLS chỉ cho khách `SELECT` và `INSERT`, không `UPDATE`/`DELETE`. Không có xác thực cá nhân hoặc chống spam nâng cao. Khi dùng quy mô lớn cần bổ sung server-side moderation và rate limits.

**Chỗ cần sửa nhanh:**
- `frontend/data/i18n.js` – lời dẫn và nội dung hai ngôn ngữ
- `frontend/data/env.js` – dữ liệu mẫu, thông tin môi trường
- `frontend/data/media.js` – ảnh cây và nguồn
- `frontend/css/styles.css` – font, layout, kích thước
- `frontend/index.html` – trang web đang chạy, có cấu hình máy chủ và bản nhúng nội dung
- `frontend/config.js` – mẫu cấu hình rời
- `backend/data/supabase_v5.sql` – bảng dùng chung

## Cách kiểm tra lỗi
- F12 > Console trong Chrome.
- Nếu QR không hiện: mở link HTTPS và kiểm tra `publicSiteUrl`.
- Nếu màn hình host báo chỉ thiết bị này, kiểm tra cấu hình nhúng trong `frontend/index.html` và `backend/data/supabase_v5.sql`.
- Nếu Supabase báo HTTP 404 (table not found): chưa chạy SQL hoặc dự án sai URL.
- Nếu báo 401 / 403: key không đúng hoặc RLS chưa được tạo.
- Nếu ảnh tải chậm: mạng ảnh tham khảo bên ngoài chưa ổn định.

## V5.1 - Bo sung du lieu loai Su (Aegiceras corniculatum)
- Khoang do man tham khao: **10-25 phan nghin**, TCVN 8761-3:2020, Phu luc A, Bang 2.
- Lap dia tham khao: **bun chat/set chat**, **trieu thap den trung binh**, cao do tren muc nuoc bien trung binh.
- Da bo N/A cua Su va them lua chon nen dat **Bun chat / Set chat**.
- Diem 0-100 van la diem gameplay tham khao, KHONG phai ty le song va chua duoc hieu chuan thuc dia.
- Nguon PDF: https://phapcheonline.vn/wp-content/uploads/2021/08/tieu-chuan-quoc-gia-tcvn-8761-3-2020-khao-nghiem-gia-tri-canh-tac-va-gia-tri-su-dung-cay-ngap-man.pdf#page=8
