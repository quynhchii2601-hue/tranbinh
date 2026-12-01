# API hội thảo Mangrove Guardian

[Danh mục tài liệu](../../docs/README.md) · [SRS](../../docs/SRS.md) · [Frontend](../../frontend/docs/README.md) · [Backend](README.md) · [OpenAPI 1.0.0](openapi.yaml)

Hợp đồng này mô tả hai thao tác mà trang trồng cây V6 gọi trên Supabase. URL cơ sở là `https://<project_ref>.supabase.co/rest/v1`. Cả hai thao tác dùng đường dẫn `/mg_activity` và header `apikey: <publishable_key>`. Với khóa `anon` JWT cũ, client hiện gửi thêm `Authorization: Bearer <anon_jwt>`. [Tham chiếu khóa Supabase](https://supabase.com/docs/guides/getting-started/api-keys)

## Ghi sự kiện

```http
POST /rest/v1/mg_activity?on_conflict=event_code,player_id,stage
apikey: <publishable_key>
Content-Type: application/json
Prefer: resolution=ignore-duplicates,return=minimal
```

Gửi một đối tượng JSON cho mỗi sự kiện. Khi thử lại, giữ nguyên bộ `(event_code, player_id, stage)`. Bản ghi trùng được bỏ qua và bản cũ được giữ. PostgREST trả `201 Created` với thân rỗng cho cách ghi này. Frontend hiện cũng xử lý `204` như thành công không có thân. Sau phản hồi thành công, client xóa sự kiện khỏi hàng chờ. [Tham chiếu ghi dữ liệu của PostgREST](https://docs.postgrest.org/en/stable/references/api/tables_views.html#upsert)

Ví dụ bắt đầu trồng

```json
{
  "event_code": "HP2026",
  "player_id": "7a91d9ce-12c1-4b37-a764-2cf4c46f85ad",
  "stage": "plant",
  "nickname": "Mầm xanh",
  "site": "estuary",
  "species": "ban",
  "plant_date": "2026-12-01",
  "health": 87,
  "score": 0,
  "correct": 0,
  "total": 0,
  "survived": null,
  "created_at": "2026-12-01T02:15:00.000Z"
}
```

Ví dụ kết thúc cùng lượt

```json
{
  "event_code": "HP2026",
  "player_id": "7a91d9ce-12c1-4b37-a764-2cf4c46f85ad",
  "stage": "finish",
  "nickname": "Mầm xanh",
  "site": "estuary",
  "species": "ban",
  "plant_date": "2026-12-01",
  "health": 82,
  "score": 80,
  "correct": 4,
  "total": 5,
  "survived": true,
  "created_at": "2026-12-01T02:18:00.000Z"
}
```

## Đọc hoạt động theo phòng

```http
GET /rest/v1/mg_activity?event_code=eq.HP2026&select=created_at,event_code,player_id,stage,nickname,site,species,plant_date,health,score,correct,total,survived&order=created_at.desc&limit=1500
apikey: <publishable_key>
```

Truy vấn thành công trả một mảng JSON. Phòng trống trả `[]`. Từng phần tử có các trường như hai ví dụ trên. `created_at` luôn có trong tập trường này và có thể dùng độ lệch múi giờ như `+00:00`. Client yêu cầu tối đa 1.500 **hàng hoạt động**, chịu giới hạn trả về của cấu hình Data API. Màn hình gộp hàng theo UUID trong phòng, ưu tiên `finish`. Backend trả các hàng hoạt động, frontend chịu trách nhiệm tính số liệu hiển thị.

## Trường dữ liệu

| Trường | Kiểu | Quy tắc |
| --- | --- | --- |
| `event_code` | string | 4–16 ký tự ASCII hoa hoặc số, khớp `^[A-Z0-9]{4,16}$`. |
| `player_id` | UUID | Một UUID cho mỗi lượt, dùng lại ở hai pha. |
| `stage` | string | `plant` hoặc `finish`. |
| `nickname` | string | 1–28 ký tự. |
| `site` | string | `estuary` cửa sông, `sheltered` bãi kín sóng, `exposed` bãi ngoài. |
| `species` | string | `ban` Bần chua, `trang` Trang, `su` Sú. |
| `plant_date` | date | Ngày trồng theo `YYYY-MM-DD`. |
| `health` | integer | 0–100. |
| `score` | integer | 0–100. |
| `correct` | integer | 0–5. |
| `total` | integer | Số câu đã trả lời. `plant` gửi 0, `finish` gửi 1–5. |
| `survived` | boolean hoặc null | `plant` gửi null, `finish` gửi boolean theo điều kiện `health > 0` của frontend. |
| `created_at` | date-time | Frontend gửi thời điểm ISO 8601. POST có thể bỏ qua để dùng mặc định SQL. |

Client gửi `score = 20 × correct` và `correct ≤ total`. Đây là quy tắc của trò chơi. SQL kiểm tra từng khoảng giá trị, `total` và `survived` theo pha, cùng khóa duy nhất. Xem [schema SQL](../data/supabase_v5.sql).

## Xử lý lỗi và tích hợp

| Tình huống | Cách frontend xử lý |
| --- | --- |
| Thân POST rỗng khi thành công | Xác nhận đã gửi, không đọc thân như JSON. |
| Mạng gián đoạn hoặc POST lỗi | Giữ sự kiện trong hàng chờ cục bộ. Bản hiện tại dừng đợt gửi ở sự kiện lỗi đầu tiên và thử lại khi khởi động, khi ghi sự kiện mới hoặc khi có sự kiện trình duyệt báo mạng trở lại. |
| GET lỗi | Đọc dữ liệu cục bộ của phòng và báo trạng thái lỗi đồng bộ. |
| HTTP 400 | Kiểm tra query, JSON, kiểu và ràng buộc SQL. Sửa dữ liệu trước khi gửi lại. |
| HTTP 401 hoặc 403 | Kiểm tra URL, khóa và quyền của vai trò khách. |
| HTTP 404 | Kiểm tra Data API, project, schema được expose và bảng `mg_activity`. |
| HTTP 409 | Kiểm tra khóa và header xử lý trùng. Request đúng hợp đồng bỏ qua trùng theo khóa sự kiện. |

Lỗi HTTP có thể mang JSON của Supabase hoặc PostgREST với các trường như `message`, `code`, `details`, `hint`. Frontend hiện dùng mã HTTP và phần đầu thân phản hồi để ghi thông tin lỗi. Các mã ở trên dùng để chẩn đoán và có thể tùy theo lớp trả lỗi.

[OpenAPI](openapi.yaml) mô tả đúng phạm vi được frontend dùng. Tạo phòng, tính điểm và điều khiển Đua cứu rừng diễn ra trên trình duyệt. Xem [tích hợp frontend](../../frontend/docs/README.md#tích-hợp-màn-hình-hội-thảo) để biết gọi API ở bước nào.
# Tạo phòng bằng mã PIN

`POST /rest/v1/rpc/mg_create_room` nhận JSON `{"p_pin":"<mã 6 số>","p_code":"LOP10A"}` và dùng header `apikey` như API hoạt động. `p_code` là tùy chọn. Bỏ trống để tạo mã tự động. Mã tự chọn gồm 4–16 chữ cái hoặc chữ số và được lưu dưới dạng chữ hoa. Phản hồi `created` kèm `code`, hoặc `invalid`, `limited`, `unavailable`, `invalid_code` hay `code_taken`. Mã PIN được xác thực trong cơ sở dữ liệu và chỉ lưu dưới dạng băm trong schema riêng.

Áp dụng [migration tạo phòng](../data/supabase_room_creation.sql) sau schema hoạt động. Quản trị viên cấu hình bản ghi `mg_private.room_access` với `id = 1` và `pin_hash` tạo bằng `extensions.crypt(<PIN>, extensions.gen_salt('bf', 10))`. Migration đăng ký lại các mã đã có lượt chơi và mã mặc định `HP2026`. Lượt chơi mới chỉ đồng bộ với mã đã đăng ký.

Gửi thêm `"p_verify_only":true` để xác thực PIN và nhận trạng thái `verified` mà không tạo phòng. Khi tạo phòng, backend kiểm tra lại PIN.
