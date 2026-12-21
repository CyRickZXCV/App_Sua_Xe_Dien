# PROJECT RULES - Sổ Tay Thợ Xe Điện (BẮT BUỘC TUÂN THỦ)

1. **Kiến trúc Module thuần (`window.App`):**
   - KHÔNG dùng `import` / `export` (ES Modules), KHÔNG có bước build khi chạy (không `package.json`/`node_modules`/Vite/React/Webpack trong repo); cho phép sinh CSS tĩnh một lần bằng Tailwind CLI standalone (`assets/vendor/tailwind.generated.css`) và commit kết quả vào repo để app chạy trực tiếp qua `index.html` hoặc máy chủ tĩnh mà không lỗi CORS.
   - Mọi dữ liệu đặt trong `data/*.js` và gắn vào `window.App.Data.<tên>`.
   - Mọi tính năng đặt trong `modules/*.js` và gắn vào `window.App.Modules.<tên>` với 2 hàm chuẩn `render(containerId)` và `init()`.
   - Thư viện giao diện (`tailwind.generated.css` sinh từ Tailwind `3.4.17`, `lucide`, `driver.js`) được ghim phiên bản tại `assets/vendor/` để app chạy nhanh trên điện thoại yếu và hoạt động ổn định 100% khi mất mạng ở xưởng (kèm `sw.js`).

2. **Tách biệt Dữ liệu và Giao diện:**
   - KHÔNG viết cứng (hardcode) danh sách bệnh, màu dây, thuật ngữ, bài học, câu hỏi Quiz hay dữ liệu ảnh vào trong `index.html` hoặc `modules/*.js`.
   - Tooltip thuật ngữ phải đọc tự động từ `data/glossary.js`.
   - Khi thêm dòng xe, thêm ca bệnh, thêm câu hỏi hoặc cập nhật ảnh/thông số đo, CHỈ sửa file tương ứng trong `data/`.

3. **Nguyên tắc Cô lập khi nâng cấp (Plug & Play):**
   - Khi sửa hoặc nâng cấp 1 module, KHÔNG chỉnh sửa các module không liên quan và KHÔNG phá vỡ cấu trúc điều hướng 4 Tab trong `index.html` (`Bắt bệnh` | `Sơ đồ dây` | `Học & Luyện` | `Nhật ký`).
   - Liên kết giữa các module dùng `CustomEvent` chuẩn trên `window` (ví dụ `app:prefill-case`, `app:open-roadmap`, `app:open-ai`, `app:open-quick-search`, `app:open-workshop-tools`, `app:quick-jump`, `app:measurements-updated`).

4. **Chuẩn UI/UX cho thợ mới tại xưởng (tay dính dầu mỡ, điện thoại nhỏ 360px):**
   - Mọi phần tử tương tác (nút bấm, ô tick, tab, link bấm được) phải có chiều cao tối thiểu `48px` (`min-h-[48px]`).
     - *Ngoại lệ 1 — Chấm vị trí trên sơ đồ SVG (Bản đồ xe Tab 2 & Bộ đồ nghề Bài 1):* Thẻ `<svg>` đặt `aria-hidden="true"`, các điểm chấm trên hình bỏ `role="button"`/`tabindex` (chỉ giữ bấm chuột/cảm ứng bổ trợ). Không ép chấm SVG lên `48px` vì các linh kiện nằm sát nhau trên hình xe sẽ chồng lấn; đường truy cập chính cho cảm ứng, bàn phím và trình đọc màn hình là hàng nút pill `≥ 48px` ngay bên dưới sơ đồ.
     - *Ngoại lệ 2 có điều kiện — Thuật ngữ inline `<mark class="ev-term-mark">` trong đoạn văn:* Được miễn chuẩn `48px` **CHỈ KHI** đáp ứng đủ 3 điều kiện: (a) có chip/nút `≥ 48px` tương đương ngay trong cùng bài/thẻ, (b) thao tác được bằng bàn phím (`role="button"`, `tabindex="0"`, nhấn `Enter`/`Space` mở hộp giải thích), và (c) không nằm lồng bên trong phần tử tương tác khác (`<button>`, `<a>`, `<summary>`, `<label>`).
   - Hỗ trợ đầy đủ cả Dark Mode (mặc định) và Light Mode qua class `dark` của Tailwind CSS; đảm bảo tương phản WCAG AA trên cả 2 chế độ. Quy ước màu chữ trên nền sáng: chữ phụ dùng từ `text-slate-600` trở lên (không dùng `text-slate-500`), chữ nhấn xanh dùng từ `text-emerald-700` trở lên (không dùng `text-emerald-600`).
   - Cỡ chữ nội dung chính tối thiểu `16px` (`text-base`), không để tràn/cuộn ngang ở màn hình `360px`.
   - **An toàn đặt lên trên:** Mọi cảnh báo an toàn điện phải đặt ở **TRÊN** bước đo hoặc thao tác, không giấu ở cuối.
   - Giữ nguyên cơ chế **Khóa an toàn VOM (Safety Gate)** cho các bước đo nguồn tổng và IC.
   - Mỗi bước đo VOM trình bày theo mẫu 5 giây: `[Thang đo]` → `[Que Đen]` → `[Que Đỏ]` → `[Kết quả CHUẨN / LỖI]` kèm sơ đồ nhỏ vị trí que đo.

5. **An toàn cú pháp, dữ liệu & hình ảnh:**
   - Kiểm tra kỹ không để lỗi thiếu ngoặc, lỗi trùng tên biến toàn cục hoặc lỗi thoát thẻ script.
   - Mọi truy cập `localStorage` phải bọc trong `try/catch` để không làm treo app nếu dữ liệu cũ lỗi hoặc trình duyệt chặn bộ nhớ.
   - **Độ tin cậy số liệu kỹ thuật & Quy trình xác minh tại tiệm:** Không tự bịa hoặc tự sửa thông số điện khi chưa có căn cứ đo thực tế. Mọi mục có số đo trong `data/*.js` phải khai báo `id` ổn định & duy nhất toàn cục, cùng `confidence` (`'measured' | 'typical' | 'unverified'`, mặc định `'unverified'`), `appliesTo`, `source`; mọi điểm chưa chắc chắn phải ghi vào `TODO_XAC_MINH.md`. Trên mỗi thẻ/nhóm chỉ hiển thị tối đa **1 huy hiệu độ tin cậy tổng hợp** (bấm vào xem chi tiết; màu `measured` xanh, `typical` vàng, `unverified` xám trung tính). Số đo do thợ nhập qua nút *"Tôi đã đo thực tế"* chỉ lưu cục bộ `localStorage` (`try/catch`) với nhãn **`Đã đo (máy này, chờ duyệt)`**, KHÔNG tự đổi thành `'measured'` toàn app; chủ tiệm xuất file JSON kiểm tra bằng `tools/check_measurements.js` rồi mới duyệt merge vào `data/*.js`.
   - **Quy tắc hình minh họa kỹ thuật:** Tuyệt đối KHÔNG dùng ảnh AI sinh ra để minh họa màu dây, chân giắc, vị trí que đo hay linh kiện thật. Chỉ dùng (1) ảnh chụp thật tại xưởng quản lý trong `data/media_manifest.js` (`assets/photos/`) kèm lớp chú thích SVG từ data, hoặc (2) sơ đồ SVG đọc màu dây & thông số trực tiếp từ `data/*.js`. Khi thiếu ảnh thật, hiện khung *"Chờ ảnh thực tế — chụp theo hướng dẫn"* (không để lỗi 404). Mọi hình phải gắn huy hiệu *"Ảnh thực tế"* hoặc *"Sơ đồ minh họa (màu dây có thể khác tùy đời xe)"*.
