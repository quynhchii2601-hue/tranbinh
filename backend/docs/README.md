# Backend Mangrove Guardian

[Danh mục tài liệu](../../docs/README.md) · [SRS](../../docs/SRS.md) · [Frontend](../../frontend/docs/README.md) · [API](API.md) · [OpenAPI](openapi.yaml)

Backend của bản mẫu dùng **Supabase Postgres và Data REST API (PostgREST)**. Trình duyệt gọi trực tiếp API bảng `public.mg_activity`. [backend/data/](../data/) chứa [supabase_v5.sql](../data/supabase_v5.sql), được tái sử dụng ở V6 cho chế độ trồng cây và hội thảo. Các hàng hoạt động được lưu trong Supabase sau khi cấu hình kết nối. Trình duyệt chạy chấm điểm, tạo mã phòng và tổng hợp bảng hội thảo. Chế độ Đua cứu rừng lưu cục bộ.

```mermaid
flowchart LR
    Player["Trình duyệt người chơi"] -->|"POST plant và finish"| API["Supabase Data REST API"]
    API --> DB[("public.mg_activity")]
    Host["Màn hình hội thảo"] -->|"GET theo event_code"| API
    Player --> Local["Bộ nhớ và hàng chờ cục bộ"]
    Arena["Đua cứu rừng"] --> ArenaLocal["Trạng thái đội trong trình duyệt"]
```

## Mô hình dữ liệu

| Thành phần | Vai trò |
| --- | --- |
| `id` và `created_at` | ID nội bộ do cơ sở dữ liệu cấp. Thời điểm mặc định là thời điểm ghi nếu request bỏ qua `created_at`. |
| `event_code`, `player_id`, `stage` | Khóa duy nhất của sự kiện. Mỗi lượt tạo tối đa một hàng `plant` và một hàng `finish` trong phòng. |
| `nickname`, `site`, `species`, `plant_date` | Thông tin người chơi và kịch bản đã chọn. Biệt danh là dữ liệu hiển thị công khai. |
| `health`, `score`, `correct`, `total`, `survived` | Số liệu trò chơi do trình duyệt tính. Kiểm tra kiểu, khoảng giá trị và một số quy tắc theo pha nằm trong SQL. |
| Chỉ mục `mg_activity_by_room` | Hỗ trợ đọc theo `event_code` và thứ tự thời gian giảm dần. |

Cột, ràng buộc và chính sách có hiệu lực theo [SQL](../data/supabase_v5.sql). Hình dạng JSON frontend sử dụng được đặc tả trong [API](API.md) và [OpenAPI](openapi.yaml).

## Thiết lập môi trường

1. Tạo hoặc chọn project Supabase có bật Data API và expose schema `public`. Chạy [backend/data/supabase_v5.sql](../data/supabase_v5.sql) bằng SQL Editor.
2. Lấy Project URL và **publishable key** để dùng ở trình duyệt. [Hướng dẫn khóa API của Supabase](https://supabase.com/docs/guides/getting-started/api-keys)
3. Điền cấu hình vào khối `window.MG_CONFIG` nhúng trong [frontend/index.html](../../frontend/index.html). Trường `supabaseAnonKey` là tên cũ của cấu hình và nhận publishable key.

   ```js
   window.MG_CONFIG = {
     supabaseUrl: "https://PROJECT_REF.supabase.co",
     supabaseAnonKey: "sb_publishable_PLACEHOLDER",
     publicSiteUrl: "",
     eventCode: "HP2026"
   };
   ```

4. Triển khai thư mục `frontend/` lên HTTPS. Mở `index.html?view=host&event=HP2026` trên màn hình hội thảo.
5. Thử trên hai trình duyệt hoặc thiết bị. Mở cùng mã, bắt đầu trồng, hoàn tất lượt và đối chiếu một cây trong phòng chuyển sang trạng thái kết quả.

## Quyền và giới hạn bản mẫu

SQL bật Row Level Security. Vai trò khách `anon` được đọc và thêm hàng. Chính sách đọc cho phép truy cập toàn bảng, còn cách chia phòng dựa trên truy vấn lọc của frontend. Mã phòng dùng để nhóm dữ liệu và chưa có phân quyền theo phòng. SQL kiểm tra định dạng và khoảng dữ liệu nhưng điểm, sức khỏe, thời gian của request và các kết quả khác do client cung cấp. Môi trường hiện tại chưa được cấu hình để xác nhận đồng bộ từ xa.

Nếu thay đổi schema hoặc hành vi API, cập nhật [SRS](../../docs/SRS.md), [hợp đồng API](API.md), [OpenAPI](openapi.yaml) và phần gọi API trong [frontend](../../frontend/docs/README.md#tích-hợp-màn-hình-hội-thảo).
