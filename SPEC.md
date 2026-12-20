# ĐẶC TẢ DỰ ÁN: App Học & Chẩn Đoán Sửa Chữa Xe Điện (V2.1 - Full Module MVP)

## 1. Mục tiêu & Đối tượng sử dụng
- Web app mobile-first dành cho **thợ mới (chưa biết gì về điện)** tại cửa hàng **Hồng Sơn** và **Xuân Nguyệt**.
- Phục vụ 2 mục đích: (1) Đào tạo lý thuyết nền + luyện bắt bệnh giả lập để tránh làm hỏng xe khách; (2) Tra cứu bắt bệnh, đo VOM, màu dây và ghi nhật ký trực tiếp tại bàn sửa xe.

## 2. Cấu trúc thư mục (Plug & Play)
App_Sua_Xe_Dien/
├── index.html                 # Khung vỏ chính (Header, 4 Tab điều hướng, nạp script)
├── RULES.md                   # Luật kiến trúc bắt buộc cho AI khi sửa/nâng cấp
├── SPEC.md                    # Bản đặc tả dự án
├── assets/                    # Thư mục chờ chứa ảnh chụp linh kiện thực tế (Giai đoạn 2)
├── data/                      # CHỈ CHỨA DỮ LIỆU (Cập nhật bệnh/xe mới tại đây)
│   ├── decision_tree.js       # Cây hỏi đáp loại trừ từng bước
│   ├── common_issues.js       # 10 ca bệnh phổ biến & checklist đo VOM
│   ├── wiring_data.js         # Sơ đồ màu dây & chân giắc các hãng xe
│   ├── lessons.js             # 6 bài học nhập môn & thực chiến tại xưởng
│   └── quiz_data.js           # 5 tình huống giả lập thử tay nghề cho thợ mới
└── modules/                   # CHỈ CHỨA LOGIC & GIAO DIỆN TỪNG MODULE
    ├── theme.js               # Quản lý giao diện Sáng / Tối
    ├── diagnoser.js           # Tab 1: Bắt bệnh, Cây quyết định & Khóa an toàn VOM
    ├── wiring.js              # Tab 2: Tra cứu sơ đồ dây & cách đo VOM
    ├── learning.js            # Tab 3 (nhánh Bài học): 6 bài học + lưu tiến độ
    ├── quiz.js                # Tab 3 (nhánh Thử tay nghề): Luyện bắt bệnh giả lập
    ├── case_log.js            # Tab 4: Nhật ký ca bệnh + Export/Import JSON
    └── ai_assistant.js        # Module chờ cho Giai đoạn 2 (Gemini API soi ảnh)

## 3. Chuẩn giao diện thực tế tại xưởng (Workshop-Friendly UI)
- **Công nghệ:** HTML5 + Tailwind CSS (CDN) + Vanilla JS thuần gắn vào `window.App` (không dùng ES Modules `import/export` để mở trực tiếp `index.html` không lỗi CORS).
- **Theme:** Mặc định Dark Mode dịu mắt (tông VS Code `#1e1e1e` / `#252526`), có nút đổi Sáng/Tối ở góc trên (lưu `localStorage`).
- **Thao tác tay dính dầu mỡ:** Mọi nút bấm, thẻ chọn, tab điều hướng tối thiểu cao `48px` (`min-h-[48px]`), khoảng cách rộng, chữ dễ đọc.
- **Thanh điều hướng cố định dưới đáy (`fixed bottom-0`):** 4 Tab: `Bắt bệnh` | `Sơ đồ dây` | `Học & Luyện` | `Nhật ký`.
- **Hiển thị đo VOM trực quan:** Mỗi bước đo có huy hiệu (badge) thang đo nổi bật (ví dụ: `V⎓ DC 200V`, `Ω Thông mạch`), tô **Xanh lá** cho thông số chuẩn, **Đỏ/Cam** cho thông số lỗi.

## 4. Chi tiết các Module chức năng

### Module 1: `modules/diagnoser.js` (Tab Bắt bệnh)
1. **Bộ lọc dòng xe:** `Tất cả` | `Xe đạp điện 48V` | `Xe máy điện YADEA` | `Xe máy điện VinFast`.
2. **Chế độ Cây hỏi đáp loại trừ (`data/decision_tree.js`):**
   - Hiển thị 1 câu hỏi lớn mỗi bước với nút bấm to `[Có]` / `[Không]` và nút Quay lại.
   - 2 nhánh bắt buộc hoàn chỉnh:
     - *Nhánh A - Bật khóa không lên điện (Mất nguồn toàn bộ):* Kiểm tra CB -> Đo áp cọc bình -> Kiểm tra cầu chì tổng -> Đo dây sau ổ khóa -> Chốt nguyên nhân.
     - *Nhánh B - Lên điện nhưng vặn ga không chạy:* Kiểm tra chữ P / Chân chống điện -> Kiểm tra ngắt phanh -> Đo điện áp tay ga (0.8V - 4.2V) -> Đo nguồn 5V mắt Hall -> Chốt nguyên nhân.
3. **Chế độ Tra cứu 10 ca bệnh phổ biến (`data/common_issues.js`):**
   - Có ô tìm kiếm nhanh cho 10 bệnh: (1) Mất nguồn toàn bộ, (2) Lên điện không lên ga, (3) Vặn ga giật cục/kêu gừ, (4) Đẩy xe nặng/khựng bánh, (5) Xe tự chạy không vặn ga, (6) Sạc luôn xanh không vào, (7) Sạc nóng không ngắt, (8) Mất đèn/còi/xi nhan nhưng xe vẫn chạy, (9) Chạy 1 đoạn ngắt điện, (10) Báo lỗi M/E nhấp nháy.
4. **Khóa xác nhận an toàn bắt buộc (Safety Gate):**
   - Với các ca bệnh đụng tới nguồn tổng 48V/60V/72V hoặc IC, hiện khung cảnh báo đỏ kèm 2 ô tick bắt buộc trước khi mở khóa các bước đo:
     - `[ ] Đã tắt CB tổng / Rút giắc nguồn (nếu tháo lắp)`
     - `[ ] Đã gạt đồng hồ VOM đúng thang DC V (không để thang Ohm đo nguồn)`

### Module 2: `modules/wiring.js` (Tab Sơ đồ dây & VOM)
- Ghim quy tắc vàng trên cùng: *"Không tin tuyệt đối vào màu dây - Luôn kiểm tra bằng đồng hồ VOM trước khi đấu nối"*.
- Bộ lọc 3 nhóm xe (`data/wiring_data.js`): Xe đạp điện phổ thông (Asama, Hitasa, Martin 107, Nijia, 133S), Xe máy điện YADEA, Xe máy điện VinFast.
- Hiển thị từng cụm dây (Nguồn chính, Sau khóa, 3 dây pha, 5 dây mắt Hall, 3 dây tay ga, Ngắt phanh, Dây học lệnh IC đa năng) kèm **chấm tròn đúng màu dây** + thông số đo VOM chuẩn.

### Module 3A: `modules/learning.js` (Tab Học & Luyện -> Sub-tab "Bài học")
- Nạp 6 bài học nhập môn & thực chiến từ `data/lessons.js`, có nút đánh dấu *"Đã nắm vững"* (lưu `localStorage`, hiện thanh % tiến độ):
  1. **Bài 1 - Dùng đồng hồ VOM cơ bản:** Tập trung 2 thang `DC V` và `Thông mạch/Ohm`, cách cắm que Đen (COM) / Đỏ (VΩ), lỗi cấm kỵ gây nổ cầu chì.
  2. **Bài 2 - Đấu nối bộ 4-5 bình ắc quy & kiểm tra sạc:** Cách nối tiếp cực (+ nối -) để đạt 48V/60V, đo điện áp đầu ra bộ sạc.
  3. **Bài 3 - Phân biệt hỏng Tay ga, Mắt Hall hay IC/MOSFET:** Dấu hiệu nhận biết nhanh và phép đo loại trừ 3 cụm hay hỏng nhất.
  4. **Bài 4 - Đo tải ắc quy & An toàn Pin Lithium:** Cảnh báo bẫy "đo không tải vẫn đủ 48V/60V" (hướng dẫn kẹp VOM theo dõi độ sụt áp khi dựng chân chống giữa và kéo ga, hoặc dùng máy đo tải); quy tắc an toàn riêng cho Pin Lithium/LFP (tuyệt đối không chạm chập, không dùng sạc ắc quy chì sạc cho pin, chú ý mạch BMS ngắt bảo vệ).
  5. **Bài 5 - Quy trình độ/thay IC đa năng chuẩn:** Trình tự đấu an toàn (Nguồn chính -> Dây sau khóa -> 3 dây pha -> Tay ga -> Cắm dây học lệnh cho bánh quay đúng chiều rồi RÚT RA -> Cắm 5 dây Hall và phụ kiện sau cùng).
  6. **Bài 6 - Thao tác tháo lắp an toàn tại xưởng:** Quy tắc tháo bánh sau không để xoắn đứt dây pha ngay trục động cơ; kỹ thuật nối dây điện chịu tải cao (phải bấm đầu cốt hoặc hàn thiếc + bọc ống gen co nhiệt, không xoắn tay sơ sài gây mô-ve nóng chảy giắc).

### Module 3B: `modules/quiz.js` (Tab Học & Luyện -> Sub-tab "Thử tay nghề")
- Giao diện trắc nghiệm tình huống thực tế nạp từ `data/quiz_data.js`.
- Hiển thị từng câu hỏi (tình huống xe khách mang vào tiệm) + 3-4 phương án xử lý dạng nút bấm to (`min-h-[48px]`).
- Khi chọn đáp án:
  - **Nếu ĐÚNG:** Hiện khung xanh lá khen ngợi + giải thích ngắn gọn tại sao đúng.
  - **Nếu SAI:** Hiện khung đỏ cảnh báo **Hậu quả thực tế nếu làm vậy trên xe thật** (ví dụ: nổ cầu chì VOM, chập cháy IC) + chỉ ra cách làm đúng.
- Kết thúc 5 câu hiện tổng điểm, xếp loại tay nghề và nút *"Luyện lại"*.
- **5 tình huống mẫu bắt buộc nạp sẵn trong `data/quiz_data.js`:**
  1. *Tình huống 1 (Bẫy đồng hồ VOM):* Muốn đo bình ắc quy xe đạp điện 48V còn điện không, vặn đồng hồ VOM về thang nào? (Nhấn mạnh hậu quả khi để nhầm thang Ohm).
  2. *Tình huống 2 (Đẩy xe nặng/khựng bánh):* Khách dắt xe vào báo tắt khóa rồi nhưng đẩy bánh sau vẫn rất nặng, khựng từng nấc. Bước kiểm tra đầu tiên là gì? (Đáp án đúng: Rút 3 dây pha khỏi IC rồi quay lại bánh để phân biệt chập IC hay kẹt/chập động cơ).
  3. *Tình huống 3 (Bẫy đo không tải):* Đo bộ 4 bình ắc quy lúc xe đứng yên được 50V, nhưng khách chạy 1km là tụt hết vạch pin rồi tắt nguồn. Kết luận và cách kiểm tra đúng? (Đáp án đúng: Bình đã chai/sụt áp khi có tải, cần đo tải hoặc theo dõi áp khi kéo ga).
  4. *Tình huống 4 (Nút P / Ngắt phanh):* Xe máy điện YADEA bật khóa màn hình sáng bình thường, còi đèn có đủ nhưng vặn ga không chạy, trên màn hình hiện chữ P. Làm gì đầu tiên? (Đáp án đúng: Kiểm tra nút P, gạt chân chống điện và công tắc tay phanh trước khi tháo IC).
  5. *Tình huống 5 (Dây học lệnh IC đa năng):* Thay IC đa năng xong, cắm 2 dây học lệnh vào thấy bánh quay ngược chiều kim đồng hồ. Bước tiếp theo phải làm gì? (Đáp án đúng: Rút dây học lệnh ra rồi cắm lại 1 lần nữa để đảo chiều tiến, sau khi quay đúng chiều bắt buộc rút hẳn dây học lệnh ra).

### Module 4: `modules/case_log.js` (Tab Nhật ký ca bệnh)
- Form thêm ca bệnh thực tế tại tiệm (Dòng xe, Triệu chứng, Nguyên nhân thật, Linh kiện đã thay, Ghi chú, tự gắn ngày giờ).
- Danh sách ca bệnh có tìm kiếm và nút xóa có xác nhận.
- Lưu `localStorage` kèm 2 nút hoạt động thật: **Export JSON** (tải file `nhat_ky_xe_dien.json`) và **Import JSON** (đọc file `.json` để khôi phục/gộp dữ liệu).

### Module 5: `modules/ai_assistant.js` (Module chờ Giai đoạn 2)
- Nút nhỏ trên Header mở modal thông báo *"Tính năng AI soi ảnh dây điện & đồng hồ VOM (Gemini API) sẽ được kích hoạt ở Giai đoạn 2"*.