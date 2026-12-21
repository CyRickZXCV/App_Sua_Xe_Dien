# ĐẶC TẢ DỰ ÁN: Sổ Tay Thợ Xe Điện (V3.1 — Tìm Nhanh, Công Cụ Xưởng, CSS Tĩnh & Quy Trình Đo Tại Tiệm)

## 1. Mục tiêu & Đối tượng sử dụng
- Web app mobile-first dành cho **thợ mới (chưa biết gì về điện)** tại cửa hàng **Hồng Sơn** và **Xuân Nguyệt**, sử dụng trực tiếp trên điện thoại màn hình nhỏ (`360px`+) tại bàn sửa xe trong điều kiện tay dính dầu mỡ và sóng mạng yếu hoặc mất mạng hoàn toàn.
- Phục vụ 3 mục đích cốt lõi:
  1. **Đào tạo nhập môn & thực chiến xưởng:** Lộ trình **17 bài học** theo 3 cấp độ + **12 mô phỏng SVG tương tác** (11 trong bài học + 1 bản đồ xe 5 điểm ở Tab 2) + **Từ điển 23 thuật ngữ** tự động giải thích + **20 tình huống Quiz** thực tế.
  2. **Tra cứu & bắt bệnh nhanh tại xưởng:** **6 nhánh cây hỏi đáp Có/Không** + **22 ca bệnh phổ biến** theo mẫu đo VOM 5 giây + Sơ đồ **5 nhóm xe/hệ thống** + Trợ lý AI soi ảnh/VOM (Gemini REST API, header `x-goog-api-key`) + Nhật ký ca bệnh có Export/Import JSON.
  3. **Quy trình nâng chuẩn số liệu từ "Chưa kiểm chứng" thành "Đã đo tại tiệm":** 181 mục số đo đều có `id` ổn định + nút *"Tôi đã đo thực tế"* lưu cục bộ (`Đã đo (máy này, chờ duyệt)`) + Export JSON kiểm duyệt bằng `tools/check_measurements.js` trước khi chủ tiệm duyệt merge vào `data/*.js`.

## 2. Cấu trúc thư mục (Plug & Play)
```text
App_Sua_Xe_Dien/
├── index.html                 # Khung vỏ chính V3.1 (Header, 4 Tab Dock, Glossary Tooltip, VOM 5s Card, Lightbox, SW Update Banner & EV_BANNER_PING)
├── manifest.webmanifest       # Cấu hình PWA V3.1 (scope "./", 4 icon PNG any/maskable 192 & 512)
├── sw.js                      # Service Worker ev-workshop-v3.1 (31 tài nguyên offline, Network-First 3s cho HTML, Cache-First cho static, tự thoát kẹt cho tab V2.8 cũ, không cache Gemini API)
├── RULES.md                   # Luật kiến trúc, chuẩn UI/UX >=48px, ngoại lệ có điều kiện & quy trình xác minh số đo
├── SPEC.md                    # Bản đặc tả dự án khớp thực tế V3.1
├── TODO_XAC_MINH.md           # Danh sách thông số chưa kiểm chứng (Mục 1–10), kiểm thử AI key thật & 6 ảnh ưu tiên P1 (trong 10 ảnh manifest)
├── assets/
│   ├── icons/                 # 4 icon PWA PNG (192/512 any & maskable sinh từ SVG tia sét)
│   ├── vendor/                # Tài nguyên ghim phiên bản (tailwind.generated.css tĩnh ~58KB, Lucide 1.94.0, Driver.js 1.14.0)
│   └── photos/                # Thư mục ảnh chụp thực tế tại xưởng (kèm README hướng dẫn chụp 6 ảnh ưu tiên)
├── data/                      # CHỈ CHỨA DỮ LIỆU (window.App.Data.*) — 181 ID số đo ổn định
│   ├── decision_tree.js       # 6 nhánh cây hỏi đáp loại trừ (A–F, 30 node hỏi, 36 kết luận)
│   ├── common_issues.js       # 22 ca bệnh phổ biến (49 bước đo VOM 5 giây & cờ Safety Gate)
│   ├── wiring_data.js         # 5 nhóm xe/hệ thống (73 dây) + 5 điểm bản đồ xe + 4 dòng áp/sạc + 6 mã lỗi đồng hồ/IC
│   ├── lessons.js             # 17 bài học chia 3 Cấp độ (14 hộp đo VOM, cảnh báo an toàn đầu mục, nguồn NFPA/USFA/FDNY)
│   ├── quiz_data.js           # 20 tình huống giả lập thực chiến (Cơ bản / Thực hành VOM / Bẫy thợ mới)
│   ├── glossary.js            # 23 thuật ngữ thợ xe điện giải thích bình dân + từ khóa tự nhận diện
│   ├── media_manifest.js      # Kho mô tả 10 ảnh thực tế (id, file, caption, vehicle, verified, annotations SVG)
│   └── workshop_tools_data.js # Dữ liệu công cụ soi lệch áp 4–6 bình, đọc nhanh VOM, chip tìm nhanh & checklist bàn giao 4 điểm
├── modules/                   # CHỈ CHỨA LOGIC & GIAO DIỆN (window.App.Modules.*)
│   ├── measurements.js        # Quy trình ghi số đo thực tế cục bộ ("Đã đo (máy này, chờ duyệt)") & Export JSON xác minh
│   ├── quick_search.js        # Modal Tìm nhanh toàn sổ tay (không dấu tiếng Việt, IME-safe, nhảy thẳng tới 5 nguồn dữ liệu)
│   ├── workshop_tools.js      # Modal Công cụ xưởng: Soi lệch áp từng bình 12V (4/5/6 bình) & Đọc nhanh số VOM 48V/60V/72V
│   ├── theme.js               # Quản lý giao diện Sáng / Tối (mặc định Dark Mode)
│   ├── onboarding.js          # Modal "Bắt đầu từ đây" (3 lựa chọn lớn) + Tour hướng dẫn Driver.js
│   ├── visuals.js             # 12 mô phỏng SVG tương tác + 11 sơ đồ mini vị trí que đo VOM + hiển thị ảnh thật kèm lớp SVG
│   ├── diagnoser.js           # Tab 1: Bắt bệnh (6 nhánh Cây hỏi đáp + 22 Ca bệnh + Khóa an toàn VOM)
│   ├── wiring.js              # Tab 2: Bản đồ xe 5 điểm + Tra cứu 5 nhóm màu dây + 2 bảng tra cứu
│   ├── learning.js            # Tab 3 (Bài học): Lộ trình 17 bài / 3 cấp độ + Từ điển 23 thuật ngữ
│   ├── quiz.js                # Tab 3 (Thử tay nghề): Chế độ 10 câu ngẫu nhiên / đủ 20 câu
│   ├── case_log.js            # Tab 4: Nhật ký ca bệnh + Export/Import JSON + Export số đo xác minh (JSON)
│   └── ai_assistant.js        # Modal Trợ lý AI soi ảnh & VOM (Gemini REST API, header x-goog-api-key, banner offline)
└── tools/                     # Bộ công cụ kiểm thử & kiểm duyệt Node.js thuần (không npm install)
    ├── README.md              # Hướng dẫn chạy công cụ, quy trình chủ tiệm duyệt JSON & chuẩn nén ảnh <300KB
    ├── validate_data.js       # Kiểm tra cú pháp data/*.js, 181 ID duy nhất, liên kết chéo, quiz 1 đáp án & precache SW
    ├── check_measurements.js  # Kiểm tra file JSON số đo export (cảnh báo ID không tồn tại trong data/*.js)
    ├── check_photos.js        # Đối chiếu data/media_manifest.js với assets/photos/ (thiếu/thừa/>300KB/WebP/SW cache)
    ├── audit_touch.js         # Đo nút chạm >=48px, ngoại lệ <mark>, không cuộn ngang ở 360/390/768px
    ├── audit_axe.js           # Kiểm tra WCAG 2.1 A/AA (axe-core) trên toàn bộ trạng thái sâu Dark + Light ở 360px
    ├── audit_sw.js            # Kiểm thử thật Offline reload, banner cập nhật SW, nâng cấp tab V2.8 cũ, chặn localStorage & CORS Gemini
    ├── audit_coverage.js      # Duyệt thật 171 trạng thái UI xác minh 181/181 nút số đo, 100% class CSS tĩnh, 0 lỗi JS & 0 lỗi 404
    ├── generate_icons.js      # Sinh 4 icon PWA PNG từ SVG tia sét gốc
    ├── tailwind.config.js     # Cấu hình màu/font dùng để sinh lại tailwind.generated.css khi thêm class mới
    └── tailwind.input.css     # File nguồn @tailwind base/components/utilities cho Tailwind CLI standalone
```

## 3. Chuẩn giao diện thực tế tại xưởng (Workshop-Friendly UI)
- **Kiến trúc không có bước build khi chạy:** HTML5 + CSS tĩnh `assets/vendor/tailwind.generated.css` (~58KB sinh một lần bằng Tailwind CLI `3.4.17` và commit sẵn vào repo, bỏ runtime JIT 407KB) + Lucide Icons (`1.94.0`) + Driver.js (`1.14.0`) + Vanilla JS thuần trên `window.App`. Hoạt động 100% offline qua Service Worker `sw.js` (HTML: Network-First timeout 3 giây → fallback cache; Static: Cache-First; thông báo cập nhật chỉ tải lại khi thợ bấm nút).
- **Theme & Độ tương phản:** Mặc định Dark Mode (`#0B1120` / `#111C33`) và Light Mode (`#F1F5F9` / `#FFFFFF`), đạt tương phản WCAG 2.1 AA (0 lỗi `serious`/`critical` trên `axe-core`, Lighthouse Accessibility ≥ 90).
- **Chuẩn thao tác trên điện thoại nhỏ (`360px`):**
  - Mọi nút bấm, ô tick, tab, link tối thiểu `48px` (`min-h-[48px]`). Ngoại lệ có điều kiện cho `<mark class="ev-term-mark">` và chấm vị trí SVG được ghi rõ trong `RULES.md`.
  - Nội dung chính cỡ chữ `≥ 16px` (`text-base`), không tràn/cuộn ngang ở `360px`.
  - Thanh điều hướng Floating Dock 4 Tab dưới đáy: `Bắt bệnh` | `Sơ đồ dây` | `Học & Luyện` | `Nhật ký`.
- **Trải nghiệm cho người chưa biết điện:**
  - **Màn hình "Bắt đầu từ đây":** 3 lựa chọn lớn (*Xe hư cần bắt bệnh* / *Học từ đầu* / *Tra màu dây*).
  - **Tooltip thuật ngữ tự động:** Tự nhận diện **23 thuật ngữ** từ `data/glossary.js` kèm hàng chip `≥ 48px` bên dưới mỗi đoạn.
  - **Mẫu đo VOM 5 giây:** Cảnh báo an toàn đỏ đặt **ở trên** → `[Thang đo]` → sơ đồ mini vị trí que đo → `[Que Đen COM]` → `[Que Đỏ VΩmA]` → `[✓ CHUẨN]` / `[✕ LỖI]` → nút *"Tôi đã đo thực tế"*.
- **Giảm nhiễu huy hiệu độ tin cậy & Quy trình xác minh:**
  - Mỗi thẻ/nhóm chỉ hiện **tối đa 1 huy hiệu độ tin cậy tổng hợp** (mức thấp nhất trong thẻ: `Đã đo` xanh / `Phổ biến` vàng / `Tham khảo` xám trung tính; bấm vào mở hộp thoại xem `appliesTo`, `source`, `referenceNote`) kèm 1 dòng chú giải cố định đầu Tab 1 & Tab 2.
  - Khi thợ nhập số đo thực tế qua nút **"Tôi đã đo thực tế"**, chỉ hiển thị nhãn **`Đã đo (máy này, chờ duyệt)`** trên máy đó; huy hiệu gốc không bị tự đổi thành `'measured'` cho tới khi chủ tiệm kiểm tra bằng `tools/check_measurements.js` và duyệt merge vào `data/*.js`.
- **Quy tắc hình minh họa chính xác:** Không dùng ảnh AI sinh ra để minh họa màu dây, chân giắc, vị trí que đo hay linh kiện thật. Quản lý ảnh chụp thật trong `data/media_manifest.js` (`assets/photos/`) và đối chiếu bằng `tools/check_photos.js`.

## 4. Chi tiết các Module chức năng

### Module 1: `modules/diagnoser.js` (Tab Bắt bệnh)
1. **Cây hỏi đáp loại trừ (`data/decision_tree.js` — 6 nhánh A–F, 30 bước đo có `id` ổn định):** Mất nguồn toàn bộ; Lên điện không lên ga; Giật cục/kêu gừ/nặng bánh; Sạc không vào/nóng/nhanh hết; Mất đèn còi xi nhan; Tự chạy hoặc chạy ngắn tự ngắt.
2. **Tra cứu 22 ca bệnh phổ biến (`data/common_issues.js`, 49 bước đo có `id` ổn định):** Bộ lọc dòng xe + ô tìm kiếm nhanh + nút đẩy sang Nhật ký (`app:prefill-case`).
3. **Khóa an toàn VOM (Safety Gate):** Giữ nguyên bắt buộc tick 2 xác nhận an toàn trước khi mở hướng dẫn đo nguồn cao/IC.

### Module 2: `modules/wiring.js` (Tab Sơ đồ dây & VOM)
- Quy tắc vàng + dòng chú giải độ tin cậy + **Bản đồ xe điện 5 điểm tương tác** (`hotspot_*`).
- Bộ lọc **5 nhóm xe / hệ thống** (73 dây có `id` ổn định): Xe đạp điện 48V, Xe máy điện phổ thông, YADEA, VinFast (kèm quy tắc chuyển trạm hãng với xe bảo hành / pin LFP CAN-bus), và Hệ thống Pin Lithium/LFP & BMS.
- 2 bảng tra cứu nhanh: **Thông số Ắc quy & Bộ sạc** (tách rõ 2 trạng thái *vừa sạc xong* và *nghỉ vài giờ*) và **Mã lỗi đồng hồ & số nháy đèn IC** (tham khảo tùy hãng IC).

### Module 3A: `modules/learning.js` (Tab Học & Luyện → Sub-tab "Bài học (17)")
- Nút mở nhanh **Từ điển thuật ngữ (23)** + thanh tổng tiến độ % và **17 bài học** chia 3 Cấp độ (`data/lessons.js`):
  - **Cấp 1 (Nhập môn — Bài 1–3):** Đồ nghề cơ bản, Dùng đồng hồ VOM, Đấu bộ 4–5 bình ắc quy & kiểm tra bộ sạc.
  - **Cấp 2 (Điện cốt lõi — Bài 4–6):** Tay ga 3 dây, 5 dây Hall & 3 dây pha (kèm giá trị bù que đo & giới hạn thang bíp cần `MΩ`/Megohmmeter), Hệ thống 12V.
  - **Cấp 3 (Thực chiến xưởng — Bài 7–17):** Đo tải ắc quy & An toàn cháy Pin Lithium (xác minh NFPA/USFA/FDNY), Thay IC đa năng 6 bước, Xử lý xe ngập nước & bấm cốt/hàn thiếc, Tháo bánh sau an toàn & mã lỗi taplo, Tổ hợp pha–Hall (Bài 11), Động cơ chổi than & đùm có/không hộp số (Bài 12), Xe đời cũ lấy 12V từ 1 bình (Bài 13), Chọn dây/cầu chì/CB loại DC (Bài 14), Tia lửa cắm nguồn IC & xả tụ/nạp mồi (Bài 15), Đo dòng bằng kìm đo dòng DC (Bài 16), Sơ cứu & An toàn xưởng (Bài 17).

### Module 3B: `modules/quiz.js` (Tab Học & Luyện → Sub-tab "Thử tay nghề")
- **20 tình huống thực chiến** (`data/quiz_data.js`, mỗi câu đúng 1 đáp án) chia 3 mức, hỗ trợ **10 câu ngẫu nhiên** và **đủ 20 câu**, đồng bộ 100% nội dung kỹ thuật và an toàn mới nhất.

### Module 4: `modules/case_log.js`, `modules/measurements.js`, `modules/quick_search.js` & `modules/workshop_tools.js`
- **Nhật ký ca bệnh:** Form thêm ca (nhận tự động điền `app:prefill-case`) kèm **Checklist 4 điểm an toàn bàn giao xe**, nút **Copy gửi Zalo** trên từng ca bệnh, tìm kiếm, xóa có `<dialog>`, Export/Import JSON chống trùng lặp.
- **Số đo xác minh tại tiệm:** Hiển thị số lượng & danh sách số đo thợ đã ghi (`Đã đo (máy này, chờ duyệt)`), nút **Export số đo xác minh (JSON)** xuất file chứa `id`, `value`/`measuredValue`, `appliesTo`, `technician`, `measuredDate`, `note` để chủ tiệm kiểm tra bằng `tools/check_measurements.js`.
- **Tìm nhanh toàn sổ tay (`modules/quick_search.js`):** Tìm 1 chạm (hỗ trợ không dấu, phím tắt `/` và `Ctrl+K`) ra đủ 6 nhánh bắt bệnh, 22 ca bệnh, 73 dây/6 mã lỗi, 17 bài học và 23 thuật ngữ.
- **Công cụ đo nhanh tại xưởng (`modules/workshop_tools.js`):** Nhập áp từng bình 12V (4/5/6 bình) để tính ngay Tổng áp, Thấp nhất, Độ lệch ΔV, đẩy sang Nhật ký hoặc Copy gửi Zalo; kèm bộ đọc nhanh chỉ số VOM 48V/60V/72V theo 3 trạng thái nghỉ / vừa sạc / kéo tải.

### Module 5: `modules/ai_assistant.js` (Trợ lý AI Soi Ảnh & VOM)
- Hỗ trợ chụp ảnh trực tiếp bằng camera điện thoại, nén Canvas tối đa `1024px`, gọi Gemini REST API bằng HTTP Header `x-goog-api-key` (đã xác minh CORS preflight không bị chặn), banner báo mất mạng tự động, gợi ý fallback model khi gặp 403/404/429, trả về chuẩn 4 mục kèm nút đẩy sang Nhật ký.
