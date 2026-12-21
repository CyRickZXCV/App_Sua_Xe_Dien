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
- 6 nhánh cây hỏi đáp (bao gồm Khóa an toàn VOM và kết quả cuối), 6 ca bệnh mẫu, Tab Sơ đồ dây, toàn bộ 10 bài học chi tiết, Quiz (chưa chọn / chọn đúng / chọn sai / bảng tổng kết), Nhật ký (form + modal xóa), modal Từ điển, modal AI, modal Chào mừng và Tour Driver.js.
- Mục tiêu: `0` lỗi mức `serious` / `critical`.

### 4. Kiểm thử Service Worker, Offline thật, Cập nhật phiên bản, Private Mode & CORS Gemini
```bash
node tools/audit_sw.js
```
Kiểm chứng 4 kịch bản thực tế trên Chrome CDP:
1. Precache `sw.js` và tải lại khi **mất mạng hoàn toàn** (`Offline`): kiểm tra 4 tab, bài học, quiz, từ điển và banner mất mạng trong modal AI.
2. Giả lập **deploy bản cập nhật SW mới**: xác nhận banner *"Có bản cập nhật mới — bấm để tải lại"* hiện lên mà không tự reload, chỉ reload đúng 1 lần khi bấm nút và xóa sạch cache cũ.
3. Mô phỏng **chặn `localStorage`** (chế độ ẩn danh nghiêm ngặt): xác nhận app chạy bình thường với `0` lỗi uncaught.
4. Gọi thật từ trình duyệt tới Gemini REST API kèm header `x-goog-api-key` để xác minh CORS preflight không bị chặn.

### 5. Tạo lại bộ icon PWA PNG từ favicon SVG tia sét
```bash
node tools/generate_icons.js
```
Đọc trực tiếp SVG tia sét trong `index.html` và xuất 4 file PNG (`192×192` và `512×512`, bản `any` và `maskable`) vào `assets/icons/`.
