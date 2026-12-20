# ĐẶC TẢ DỰ ÁN: Sổ Tay Thợ Xe Điện (V2.8 - Chuẩn Thợ Mới, Hình Chính Xác & Độ Tin Cậy Dữ Liệu)

## 1. Mục tiêu & Đối tượng sử dụng
- Web app mobile-first dành cho **thợ mới (chưa biết gì về điện)** tại cửa hàng **Hồng Sơn** và **Xuân Nguyệt**, sử dụng trực tiếp trên điện thoại màn hình nhỏ (`360px`+) tại bàn sửa xe trong điều kiện tay dính dầu mỡ và sóng mạng yếu.
- Phục vụ 2 mục đích:
  1. **Đào tạo nhập môn & luyện thực chiến:** Lộ trình 10 bài học theo 3 cấp độ + 11 mô phỏng SVG tương tác + Từ điển 20 thuật ngữ tự động giải thích + 20 tình huống Quiz thực tế.
  2. **Tra cứu & bắt bệnh nhanh tại xưởng:** 6 nhánh cây hỏi đáp Có/Không + 22 ca bệnh phổ biến theo mẫu đo VOM 5 giây + Sơ đồ 5 nhóm xe + Trợ lý AI soi ảnh/VOM + Nhật ký ca bệnh có Export/Import JSON.

## 2. Cấu trúc thư mục (Plug & Play)
```text
App_Sua_Xe_Dien/
├── index.html                 # Khung vỏ chính (Header, 4 Tab Dock, Glossary Tooltip, VOM 5s Card, Lightbox, SW)
├── manifest.webmanifest       # Cấu hình PWA để thêm ra màn hình chính điện thoại
├── sw.js                      # Service Worker cache offline cho xưởng mất mạng
├── RULES.md                   # Luật kiến trúc & chuẩn UI/UX bắt buộc
├── SPEC.md                    # Bản đặc tả dự án khớp thực tế
├── TODO_XAC_MINH.md           # Danh sách thông số chưa kiểm chứng & 6 ảnh cần chụp tại tiệm
├── assets/
│   ├── vendor/                # Thư viện đã ghim phiên bản (Tailwind 3.4.17, Lucide 1.94.0, Driver.js 1.14.0)
│   └── photos/                # Thư mục ảnh chụp thực tế tại xưởng (kèm README hướng dẫn chụp 6 ảnh ưu tiên)
├── data/                      # CHỈ CHỨA DỮ LIỆU (window.App.Data.*)
│   ├── decision_tree.js       # 6 nhánh cây hỏi đáp loại trừ (A–F) kèm cấu trúc que đo VOM
│   ├── common_issues.js       # 22 ca bệnh phổ biến kèm thông số đo VOM 5 giây & cờ Safety Gate
│   ├── wiring_data.js         # 5 nhóm xe/hệ thống + bảng thông số ắc quy/sạc + bảng mã lỗi đồng hồ
│   ├── lessons.js             # 10 bài học chia 3 Cấp độ kèm thông số đo VOM, widget SVG & mediaIds
│   ├── quiz_data.js           # 20 tình huống giả lập thực chiến (Cơ bản / Thực hành VOM / Bẫy thợ mới)
│   ├── glossary.js            # 20 thuật ngữ thợ xe điện giải thích bình dân + từ khóa tự nhận diện
│   └── media_manifest.js      # Kho mô tả ảnh thực tế (id, file, caption, vehicle, verified, annotations SVG)
└── modules/                   # CHỈ CHỨA LOGIC & GIAO DIỆN (window.App.Modules.*)
    ├── theme.js               # Quản lý giao diện Sáng / Tối (mặc định Dark Mode)
    ├── onboarding.js          # Modal "Bắt đầu từ đây" (3 lựa chọn lớn) + Tour hướng dẫn Driver.js
    ├── visuals.js             # 11 hình SVG tương tác + 10 sơ đồ mini vị trí que đo VOM
    ├── diagnoser.js           # Tab 1: Bắt bệnh (6 nhánh Cây hỏi đáp + 22 Ca bệnh + Khóa an toàn VOM)
    ├── wiring.js              # Tab 2: Bản đồ xe 5 điểm + Tra cứu 5 nhóm màu dây + 2 bảng tra cứu
    ├── learning.js            # Tab 3 (Bài học): Lộ trình 10 bài / 3 cấp độ + Từ điển thuật ngữ
    ├── quiz.js                # Tab 3 (Thử tay nghề): Chế độ 10 câu ngẫu nhiên / đủ 20 câu
    ├── case_log.js            # Tab 4: Nhật ký ca bệnh + Export/Import JSON + nhận prefill từ Tab 1 & AI
    └── ai_assistant.js        # Modal Trợ lý AI soi ảnh & VOM (Gemini REST API, nén ảnh 1024px)
```

## 3. Chuẩn giao diện thực tế tại xưởng (Workshop-Friendly UI)
- **Kiến trúc không cần build:** HTML5 + Tailwind CSS (local pinned `assets/vendor/tailwindcss-3.4.17.js`) + Lucide Icons (`1.94.0`) + Driver.js (`1.14.0`) + Vanilla JS thuần trên `window.App`. Hoạt động tốt cả offline qua Service Worker.
- **Theme & Độ tương phản:** Mặc định Dark Mode (`#0B1120` / `#111C33`) và Light Mode (`#F1F5F9` / `#FFFFFF`), đạt tương phản WCAG AA trên các nút chính và bảng cảnh báo.
- **Chuẩn thao tác trên điện thoại nhỏ (`360px`):**
  - Mọi nút bấm, ô tick, tab, link tối thiểu `48px` (`min-h-[48px]`).
  - Nội dung chính cỡ chữ `≥ 16px` (`text-base`), không bảng nhiều cột bị tràn trên mobile (chuyển sang thẻ dọc).
  - Thanh điều hướng Floating Dock 4 Tab dưới đáy: `Bắt bệnh` | `Sơ đồ dây` | `Học & Luyện` | `Nhật ký`.
- **Trải nghiệm cho người chưa biết điện:**
  - **Màn hình "Bắt đầu từ đây":** Khi mở lần đầu chỉ có 3 lựa chọn lớn: (1) *Xe hư cần bắt bệnh*, (2) *Học từ đầu*, (3) *Tra màu dây*.
  - **Tooltip thuật ngữ tự động:** Tự nhận diện 20 thuật ngữ từ `data/glossary.js` ngay trong phần Bắt bệnh, Sơ đồ dây, Bài học, Quiz; chạm vào mở modal giải thích bình dân (`≥16px`, nút đóng `≥48px`).
  - **Mẫu đo VOM 5 giây:** Mọi bước đo hiển thị cố định: Cảnh báo an toàn (nếu có) đặt **ở trên** → `[Thang đo]` → sơ đồ nhỏ vị trí que đo → `[Que Đen COM]` → `[Que Đỏ VΩmA]` → `[✓ CHUẨN]` / `[✕ LỖI]`.
- **Quy tắc hình minh họa chính xác (không ảnh AI bịa kỹ thuật):**
  - Chỉ dùng 2 nguồn: (1) Ảnh chụp thực tế tại xưởng khai báo trong `data/media_manifest.js` (`assets/photos/`) kèm lớp chú thích SVG từ data & Lightbox phóng to; (2) Sơ đồ SVG đọc trực tiếp màu dây & thông số từ `data/wiring_data.js`.
  - Thiếu ảnh thật → hiện khung placeholder *"Chờ ảnh thực tế — chụp theo hướng dẫn"* kèm góc chụp cụ thể (0 lỗi 404).
  - Mọi hình đều có huy hiệu phân loại rõ: *"Ảnh thực tế"* hoặc *"Sơ đồ minh họa (màu dây có thể khác tùy đời xe)"*.
- **Độ tin cậy dữ liệu kỹ thuật (`confidence`):**
  - Mọi mục có số đo trong `data/*.js` đều có `confidence` (`'measured' | 'typical' | 'unverified'`, mặc định `'unverified'`), `appliesTo`, `source` và ghi chú `referenceNote` (*"Tham khảo, tùy loại"*) cho các thông số cần đo xác minh (số nháy đèn IC, điện trở 3 pha, điện áp đầy bình, quy ước đèn sạc, đời xe YADEA/VinFast).
  - Giao diện hiển thị huy hiệu nhỏ rõ ràng: **Đã đo tại tiệm** / **Giá trị phổ biến** / **Chưa kiểm chứng**.
  - Các mục chưa xác minh thực tế được tập hợp trong `TODO_XAC_MINH.md` để đo kiểm trực tiếp tại tiệm.

## 4. Chi tiết các Module chức năng

### Module 1: `modules/diagnoser.js` (Tab Bắt bệnh)
1. **Chế độ Cây hỏi đáp loại trừ (`data/decision_tree.js` — 6 nhánh):**
   - *Nhánh A:* Bật khóa không lên điện (Mất nguồn toàn bộ).
   - *Nhánh B:* Lên điện nhưng vặn ga không chạy.
   - *Nhánh C:* Vặn ga giật cục, kêu gừ hoặc đẩy xe nặng/khựng bánh.
   - *Nhánh D:* Sạc không vào, sạc mãi không đầy hoặc nhanh hết bình.
   - *Nhánh E:* Mất đèn, còi, xi nhan nhưng xe vẫn chạy.
   - *Nhánh F:* Xe tự chạy dù không vặn ga hoặc chạy đoạn ngắn tự ngắt.
2. **Chế độ Tra cứu 22 ca bệnh phổ biến (`data/common_issues.js`):**
   - Bộ lọc theo dòng xe (`Tất cả`, `Xe đạp điện 48V`, `YADEA`, `VinFast`) chỉ hiển thị trong chế độ Danh sách ca bệnh, kèm ô tìm kiếm nhanh.
   - Mỗi ca có triệu chứng, lưu ý an toàn (đặt trên bước đo), checklist đo VOM theo mẫu 5 giây, nguyên nhân thường gặp và nút đẩy thẳng sang Nhật ký (`app:prefill-case`).
3. **Khóa xác nhận an toàn bắt buộc (Safety Gate):**
   - Với các nhánh/ca bệnh đụng nguồn tổng 48V–72V hoặc IC, bắt buộc tick 2 ô xác nhận trước khi mở khóa hướng dẫn đo.

### Module 2: `modules/wiring.js` (Tab Sơ đồ dây & VOM)
- Ghim **Quy tắc vàng** ở trên cùng: không tin tuyệt đối màu dây, luôn kiểm tra bằng VOM.
- Nhúng **Bản đồ xe điện 5 điểm tương tác** (`renderBikeMap`).
- Bộ lọc **5 nhóm xe / hệ thống** (`data/wiring_data.js`): Xe đạp điện 48V, Xe máy điện phổ thông (Xmen/Vespa/Dibao/133S), YADEA, VinFast, và Hệ thống Pin Lithium/LFP & BMS.
- 2 bảng tra cứu nhanh bên dưới: **Thông số Ắc quy & Bộ sạc chuẩn** (thẻ dọc trên mobile, bảng trên desktop) và **Mã lỗi đồng hồ & số lần nháy đèn IC**.

### Module 3A: `modules/learning.js` (Tab Học & Luyện → Sub-tab "Bài học (10)")
- Nút mở nhanh **Từ điển thuật ngữ (20)** + thanh tổng tiến độ % và 3 Cấp độ rõ ràng (`data/lessons.js`):
  - **Cấp 1 (Nhập môn — Bài 1–3):** Đồ nghề cơ bản, Dùng đồng hồ VOM, Đấu bộ 4–5 bình ắc quy & kiểm tra sạc.
  - **Cấp 2 (Điện cốt lõi — Bài 4–6):** Tay ga 3 dây (0.8V–4.2V), 5 dây Hall & 3 dây pha, Hệ thống 12V (Đèn/Còi/Xi nhan).
  - **Cấp 3 (Thực chiến xưởng — Bài 7–10):** Đo tải ắc quy & Pin Lithium/BMS, Thay IC đa năng 6 bước, Xử lý xe ngập nước & nối dây chống cháy giắc, Tháo bánh sau an toàn & đọc ký hiệu lỗi.
- Mỗi bài có hình SVG mô phỏng tương tác riêng (`modules/visuals.js`), cảnh báo an toàn đặt trên cùng và lưu tiến độ vào `localStorage`.

### Module 3B: `modules/quiz.js` (Tab Học & Luyện → Sub-tab "Thử tay nghề")
- Kho **20 tình huống thực chiến** (`data/quiz_data.js`) chia 3 mức (`Cơ bản`, `Thực hành VOM`, `Bẫy thợ mới`), hỗ trợ 2 chế độ: **Luyện nhanh 10 câu ngẫu nhiên** và **Làm đủ 20 câu**.
- Chấm điểm tức thì, chỉ rõ **hậu quả thực tế trên xe thật** khi chọn sai, lưu kỷ lục điểm cao nhất vào `localStorage`.

### Module 4: `modules/case_log.js` (Tab Nhật ký ca bệnh)
- Form thêm ca bệnh thực tế tại tiệm (nhận tự động điền từ Tab Bắt bệnh và Trợ lý AI qua `app:prefill-case`).
- Tìm kiếm nhanh, xóa có hộp thoại xác nhận `<dialog>`, lưu `localStorage`, hỗ trợ **Export JSON** (`nhat_ky_xe_dien.json`) và **Import JSON** chống trùng lặp.

### Module 5: `modules/ai_assistant.js` (Trợ lý AI Soi Ảnh & VOM)
- Mở bằng nút **AI** trên Header; cài đặt API Key Google AI Studio lưu cục bộ trên máy (`ev_app_gemini_key`).
- Hỗ trợ chụp ảnh trực tiếp bằng camera điện thoại, nén ảnh Canvas tối đa `1024px` cho nhẹ 4G, 3 nút hỏi nhanh, gọi Gemini REST API và trả về chuẩn 4 mục (Cảnh báo an toàn → Nhận diện → Các bước đo VOM → Kết luận) kèm nút đẩy sang Nhật ký.
