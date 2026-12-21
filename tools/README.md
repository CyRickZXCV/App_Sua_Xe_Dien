# Bộ công cụ kiểm thử tự động — Sổ Tay Thợ Xe Điện (`tools/`)

Toàn bộ script trong thư mục này chạy bằng **Node.js thuần** (không cần `npm install`, không phá nguyên tắc zero-build của `RULES.md`).

## Yêu cầu môi trường
- **Node.js ≥ 22** (có sẵn `fetch` và `WebSocket` toàn cục; kiểm tra bằng `node -v`).
- **Google Chrome** đã cài trên máy (chỉ cần cho các script chạy trình duyệt thật: `audit_touch.js`, `audit_axe.js`, `audit_sw.js`, `generate_icons.js`). Nếu cài Chrome ở đường dẫn khác mặc định, đặt biến môi trường `CHROME_PATH`.
- Riêng `audit_axe.js`: lần chạy đầu tiên cần có Internet để tự tải và lưu đệm `axe-core@4.10.2` vào thư mục tạm của hệ điều hành (hoặc truyền `--axe-path=<đường_dẫn_axe.min.js>` khi chạy offline).

---

## Danh sách công cụ và cách chạy

Chạy từ thư mục gốc của repo (`App_Sua_Xe_Dien/`):

### 1. Kiểm tra toàn vẹn dữ liệu & danh sách precache Service Worker
```bash
node tools/validate_data.js
```
Kiểm tra:
- Cú pháp và cấu trúc toàn bộ 7 file trong `data/*.js`.
- Mọi mục có số đo (`wiringData.wires`, `commonIssues.vomChecks`, `decisionTree` node hỏi, `lessons.vomBox`, `batteryChargerSpecs`, `dashboardErrorCodes`, `bikeHotspots`) đều có **`id` ổn định & duy nhất toàn cục** (không trùng lặp).
- Đủ trường `confidence`, `appliesTo`, `source` cho mọi mục số đo.
- Không có liên kết gãy: `yes`/`no`/node cô lập trong cây hỏi đáp, `decisionBranchId`, `lessonRef`, `relatedLessons`, `mediaIds`.
- Mọi câu hỏi trong `data/quiz_data.js` có **đúng 1 đáp án đúng**.
- Mọi file cục bộ được nạp qua `<script src>`, `<link href>` trong `index.html` và `icons` trong `manifest.webmanifest` đều có mặt trên đĩa và nằm trong `CORE_ASSETS` của `sw.js`.

### 2. Đo kích thước nút chạm (`≥ 48px`) & tràn ngang (`360px` / `390px` / `768px`)
```bash
node tools/audit_touch.js
```
Mở ứng dụng trên Chrome không giao diện (CDP), duyệt qua 4 tab + sub-tab + các modal ở 3 kích thước màn hình và kiểm tra:
- Không cuộn ngang (`scrollWidth <= innerWidth`).
- Mọi phần tử tương tác chuẩn đạt tối thiểu `48×48px`.
- Mọi thẻ thuật ngữ inline `<mark class="ev-term-mark">` tuân thủ đủ 3 điều kiện ngoại lệ trong `RULES.md` (có chip `≥ 48px` đi kèm, thao tác bàn phím `role="button"` + `tabindex="0"`, không lồng trong phần tử tương tác khác).

### 3. Kiểm tra khả năng tiếp cận WCAG 2.1 A/AA (`axe-core`)
```bash
node tools/audit_axe.js
```
Quét sâu ở khung `360×640` cho **cả Dark Mode lẫn Light Mode** trên toàn bộ trạng thái sâu:
- Toàn bộ 17 bài học chi tiết, 6 nhánh cây hỏi đáp (bao gồm Khóa an toàn VOM và kết quả cuối), 6 ca bệnh mẫu, Tab Sơ đồ dây, Quiz (chưa chọn / chọn đúng / chọn sai / bảng tổng kết), Nhật ký (form + số đo xác minh + modal xóa), modal Từ điển, modal AI, modal Chào mừng và Tour Driver.js.
- Mục tiêu: `0` lỗi mức `serious` / `critical`.

### 4. Kiểm thử Service Worker, Offline thật, Cập nhật phiên bản, Nâng cấp từ bản cũ, Private Mode & CORS Gemini
```bash
node tools/audit_sw.js
```
Kiểm chứng 5 kịch bản thực tế trên Chrome CDP:
1. Precache `sw.js` và tải lại khi **mất mạng hoàn toàn** (`Offline`): kiểm tra 4 tab, bài học, quiz, từ điển và banner mất mạng trong modal AI.
2. Giả lập **deploy bản cập nhật SW mới** trên tab hiện tại: xác nhận banner *"Có bản cập nhật mới — bấm để tải lại"* hiện lên mà không tự reload, chỉ reload đúng 1 lần khi bấm nút và xóa sạch cache cũ.
3. Giả lập **tab bản cũ (V2.8 chưa có banner cập nhật)** nhận `sw.js` mới: xác nhận cơ chế `EV_BANNER_PING` tự gọi `skipWaiting()` để máy cũ không bị kẹt vĩnh viễn ở trạng thái `waiting`, tự xóa cache cũ.
4. Mô phỏng **chặn `localStorage`** (chế độ ẩn danh nghiêm ngặt): xác nhận app chạy bình thường với `0` lỗi uncaught.
5. Gọi thật từ trình duyệt tới Gemini REST API kèm header `x-goog-api-key` để xác minh CORS preflight không bị chặn.

### 4B. Kiểm tra phủ giao diện thực tế (`tools/audit_coverage.js`)
```bash
node tools/audit_coverage.js
```
Duyệt thật trên Chrome CDP toàn bộ 6 nhánh Cây hỏi đáp (DFS đủ 30 node hỏi & 36 kết luận, qua tất cả Khóa an toàn VOM), đủ 22 ca bệnh, đủ 17 bài học, đủ 5 nhóm dây & 5 điểm bản đồ xe, Quiz, Nhật ký và các modal (~171 trạng thái) để xác nhận:
- **181 / 181** `id` số đo trong `data/*.js` đều có nút `"Tôi đã đo thực tế"` hiển thị thực tế trên UI.
- **100%** class xuất hiện trên DOM thật đều có mặt trong `assets/vendor/tailwind.generated.css`.
- `0` lỗi JavaScript và `0` request `404`.

### 5. Tạo lại bộ icon PWA PNG từ favicon SVG tia sét
```bash
node tools/generate_icons.js
```
Đọc trực tiếp SVG tia sét trong `index.html` và xuất 4 file PNG (`192×192` và `512×512`, bản `any` và `maskable`) vào `assets/icons/`.

---

### 6. Quy trình biến "Chưa kiểm chứng" thành "Đã đo tại tiệm" (`tools/check_measurements.js`)

> **Nguyên tắc an toàn dữ liệu:** Số đo do thợ mới bấm **"Tôi đã đo thực tế"** trên điện thoại CHỈ lưu vào `localStorage` máy đó với nhãn **`Đã đo (máy này, chờ duyệt)`**, TUYỆT ĐỐI không tự ghi đè vào `data/*.js` để tránh đo sai làm hỏng số chuẩn toàn app.

**4 bước dành cho chủ tiệm (Hồng Sơn & Xuân Nguyệt):**

1. **Thợ ghi số đo tại bàn sửa xe:**
   - Khi đo VOM thực tế trên xe khỏe hoặc ca bệnh chuẩn, bấm nút **"Tôi đã đo thực tế"** ngay dưới thẻ số đo (có sẵn trên tất cả 181 mục số đo ở Tab Bắt bệnh, Sơ đồ dây và Bài học).
   - Điền **Giá trị đo được**, **Dòng xe / đời xe**, **Ngày đo** (tự điền hôm nay), **Tên thợ đo** và bấm **Lưu số đo (chờ duyệt)**.
2. **Xuất file JSON gửi chủ tiệm:**
   - Vào **Tab 4 (Nhật ký)** → mục **Số đo xác minh tại tiệm** → bấm **"Export số đo xác minh (JSON)"** để tải file `so_do_xac_minh_YYYY-MM-DD.json` và gửi cho chủ tiệm (Zalo/Drive/USB).
3. **Chủ tiệm kiểm tra tự động file JSON trước khi duyệt:**
   ```bash
   node tools/check_measurements.js duong_dan/so_do_xac_minh_YYYY-MM-DD.json
   ```
   - Script tự động đối chiếu từng `id` trong file JSON với toàn bộ 181 `id` ổn định của `data/*.js`.
   - **Tự động cảnh báo & báo lỗi (exit code 1)** nếu file JSON có `id` không tồn tại trong `data/*.js`, trùng lặp, hoặc thiếu giá trị/dòng xe/tên thợ/ngày đo.
   - In ra bảng đối chiếu giữa số tham khảo cũ (`unverified`) và số đo mới để chủ tiệm đọc duyệt kỹ thuật.
4. **Duyệt & nhờ AI / Antigravity merge vào `data/*.js`:**
   - Sau khi chủ tiệm xác nhận các số đo là chính xác, mở Antigravity trong repo và gửi file JSON kèm yêu cầu mẫu:
     > *"Merge các mục đã duyệt trong file `so_do_xac_minh_YYYY-MM-DD.json` vào đúng `id` trong `data/*.js`: cập nhật số đo, đổi `confidence` thành `'measured'`, cập nhật `appliesTo`, ghi `source: 'đo tại Hồng Sơn <ngày>'`, đánh dấu `[x]` vào `TODO_XAC_MINH.md`, tăng `CACHE_NAME` trong `sw.js`, rồi chạy `node tools/validate_data.js` xác nhận 0 lỗi."*

---

### 7. Đối chiếu ảnh chụp thật, nén ảnh & thêm vào cache offline (`tools/check_photos.js`)

```bash
node tools/check_photos.js
```

Kiểm tra tự động giữa `data/media_manifest.js`, thư mục `assets/photos/` và `sw.js`:
- **Ảnh thiếu:** ảnh khai báo trong `data/media_manifest.js` nhưng chưa có file (báo lỗi ngay nếu lỡ đặt `available: true` mà thiếu file).
- **Ảnh thừa:** file có trong `assets/photos/` nhưng chưa khai báo trong `data/media_manifest.js`.
- **Dung lượng & định dạng:** cảnh báo mọi ảnh vượt **`300KB`** và gợi ý cặp `.webp` + `.jpg`.
- **Cache offline:** cảnh báo nếu ảnh đã đặt `available: true` nhưng chưa được thêm vào `CORE_ASSETS` trong `sw.js`.

**Chuẩn nén & đưa ảnh thực tế vào app:**
1. Chụp theo hướng dẫn góc chụp trong `assets/photos/README.md` và `TODO_XAC_MINH.md` (6 ảnh ưu tiên đầu tiên).
2. **Nén ảnh trước khi đưa vào repo:**
   - **Cạnh dài tối đa:** `1600px`.
   - **Dung lượng mục tiêu:** `< 300KB` mỗi ảnh (dùng Squoosh, Sharp hoặc ffmpeg chất lượng ~78–82%).
   - **Định dạng:** ưu tiên lưu bản **`.webp`** kèm bản **`.jpg`** dự phòng cùng tên (ví dụ `01_vom_com_voma.webp` và `01_vom_com_voma.jpg`).
3. Chép ảnh vào `assets/photos/` đúng tên file khai báo trong `data/media_manifest.js`.
4. Trong `data/media_manifest.js`, cập nhật mục tương ứng: `available: true`, `verified: true`, `photographer: '<Tên người chụp>'`, `date: 'YYYY-MM-DD'`.
5. Trong `sw.js`: thêm `'./assets/photos/<ten_file>'` vào mảng `CORE_ASSETS` và tăng `CACHE_NAME` (ví dụ `ev-workshop-v3.0.1`) để điện thoại ở xưởng tải cache offline cho ảnh mới.
6. Chạy lại `node tools/check_photos.js` và `node tools/validate_data.js` xác nhận đều `ok: true`.

---

### 8. Sinh lại file CSS Tailwind tĩnh khi thêm class giao diện mới
Repo không chứa `package.json` hay `node_modules/` và không có bước build khi chạy. Nếu bạn thêm class Tailwind mới trong `index.html`, `modules/*.js` hoặc `data/*.js`, chạy 1 lệnh sau từ thư mục gốc để cập nhật `assets/vendor/tailwind.generated.css` (dùng Tailwind CLI v3.4.17 bản standalone hoặc `npx`):

```bash
# Cách 1: Dùng Tailwind CLI standalone (tải 1 file tailwindcss-windows-x64.exe v3.4.17)
tailwindcss -c tools/tailwind.config.js -i tools/tailwind.input.css -o assets/vendor/tailwind.generated.css --minify

# Cách 2: Dùng npx tạm thời (không tạo package.json hay node_modules trong repo)
npx -y tailwindcss@3.4.17 -c tools/tailwind.config.js -i tools/tailwind.input.css -o assets/vendor/tailwind.generated.css --minify
```

Sau khi sinh lại CSS, tăng `CACHE_NAME` trong `sw.js` và chạy lại `node tools/audit_touch.js` + `node tools/audit_axe.js` để xác nhận không thiếu class nào.
