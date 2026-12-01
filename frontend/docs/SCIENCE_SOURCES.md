# Mangrove Guardian V5.1 — Quy tắc khoa học và nguồn

**Các giá trị độ mặn theo 12 tháng cho 3 ô đất hoàn toàn là DỮ LIỆU GIẢ ĐỊNH DO GAME TẠO**, KHÔNG phải số liệu đo tại Hải Phòng. Mục tiêu: minh họa tình huống ra quyết định.

## Tài liệu nguồn

1. AFoCO, *Project Rehabilitation and Development of Mangrove Forest Ecosystem – Plantation guideline* (2020): nêu độ mặn tham khảo khi trồng Bần chua (*Sonneratia caseolaris*) 5–20‰, điều kiện bãi và ngập. https://media.afocosec.org/2020/07/AFoCO-3.-Plantation-guideline-EN.pdf
2. AFoCO, *Nursery guideline*: mô tả môi trường của Trang (*Kandelia obovata*) với độ mặn khoảng 20–34‰. https://media.afocosec.org/2020/07/AFoCO-1.-Nursery-guideline-EN.pdf
3. Viện Khoa học Lâm nghiệp Việt Nam, Lê Văn Thành và cộng sự (2022), đánh giá điều kiện lập địa trồng Bần chua và Trang khu vực ven biển Bắc Bộ. Tác giả ghi nhận điều kiện chịu mặn khác nhau tùy lập địa; không có ngưỡng duy nhất đủ dự báo cây sống. https://vafs.gov.vn/vn/wp-content/uploads/sites/2/2022/10/Bai-10.-Le-Van-Thanh.pdf
4. PLOS ONE, *Hydrological Classification, a Practical Tool for Mangrove Restoration* (2016), lưu ý ngập triều/độ sâu/thời gian ngập là yếu tố quyết định. https://pmc.ncbi.nlm.nih.gov/articles/PMC4805295/
5. WWF, *Climate Smart Mangroves Tool – Guidance Manual*: kiểm tra thủy văn, môi trường và loài trước khi trồng; https://assets.worldwildlife.org/www-prd/documents/82g6aq6l9m_The_Climate_Smart_Mangroves_Tool_Guidance_Manual.pdf

## Cách diễn giải an toàn
- Khoảng 5–20‰ và 20–34‰ trong game là **tham khảo theo hướng dẫn trồng**, không phải mức sinh lý toàn cầu hay điểm chuyển sống/chết.
- Chỉ số điểm 0–100 dùng heuristic minh họa nội bộ để phản hồi game: không đại diện % sống, không phải mô hình phù hợp sinh cảnh được hiệu chuẩn.
- Các ảnh loài là ảnh tư liệu từ nhiều cá thể. Xem [nguồn hình ảnh](MEDIA_SOURCES.md).
- Nếu có dữ liệu quan trắc thực, cần xác minh hệ đơn vị và phân biệt độ mặn của **nước mặt** với độ mặn của **nước lỗ rỗng đất/nền bùn**.

## Bo sung V5.1: Su / Aegiceras corniculatum
- **TCVN 8761-3:2020, Phu luc A, Bang 2, trang in 8**: tham khao lap dia phu hop Su, Su cong co do man **10-25 phan nghin**, bun chat/set chat, trieu thap den trung binh, cao do tren muc nuoc bien trung binh.
- Nguon: https://phapcheonline.vn/wp-content/uploads/2021/08/tieu-chuan-quoc-gia-tcvn-8761-3-2020-khao-nghiem-gia-tri-canh-tac-va-gia-tri-su-dung-cay-ngap-man.pdf#page=8
- **Ye et al. (2005), Aquatic Botany 83(3), 193-205**: thi nghiem cho thay o do man tren 25 phan nghin, kha nang thiet lap cay con giam trong dieu kien thi nghiem; KHONG dien dich thanh nguong chet ngoai thuc dia. DOI: https://doi.org/10.1016/j.aquabot.2005.06.006
- Game dung diem 0-100 chi nhu heuristic giao duc, khong phai mo hinh khoa hoc da hieu chuan. So lieu man 12 thang la gia dinh.

## Bộ quiz theo loài (bổ sung)

- Bộ câu hỏi chính, câu phụ, nguồn và ghi chú áp dụng nằm trong `BO_CAU_HOI_THEO_LOAI.md` và `frontend/data/species-quiz.js`.
- Câu hỏi về hạt/quả của Bần chua, trụ mầm Trang và quả cong của Sú phân biệt vật liệu giống; không dùng ảnh cây cùng loài để suy tuổi cây.
- Bảo vệ rễ thở của Bần chua là lựa chọn ít gây hại suy luận từ cấu tạo rễ; không phải một công thức dự đoán tỷ lệ sống.
- Số liệu 36/40 trong câu Sú là giả định, chỉ dùng cho bài tập tính tỷ lệ sống trong một ô ở một thời điểm.
- Các khoảng mặn phải đọc theo bối cảnh: phần giới thiệu Trang của AFoCO nêu 20–34‰, phần lập địa trồng nêu 10–30‰. Không biến một khoảng tham khảo thành ngưỡng chết chung.
