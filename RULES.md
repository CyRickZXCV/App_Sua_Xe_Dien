# PROJECT RULES - App Sửa Chữa Xe Điện (BẮT BUỘC TUÂN THỦ)

1. **Kiến trúc Module thuần (`window.App`):**
   - KHÔNG dùng `import` / `export` (ES Modules), KHÔNG cài đặt npm/Vite/React.
   - Mọi dữ liệu đặt trong `data/*.js` và gắn vào `window.App.Data.<tên>`.
   - Mọi tính năng đặt trong `modules/*.js` và gắn vào `window.App.Modules.<tên>` với 2 hàm chuẩn `render(containerId)` và `init()`.

2. **Tách biệt Dữ liệu và Giao diện:**
   - KHÔNG viết cứng (hardcode) danh sách bệnh, màu dây, bài học hay câu hỏi Quiz vào trong file HTML hoặc file `modules/*.js`.
   - Khi người dùng yêu cầu thêm dòng xe, thêm ca bệnh hoặc thêm câu hỏi, CHỈ sửa file tương ứng trong `data/`.

3. **Nguyên tắc Cô lập khi nâng cấp (Plug & Play):**
   - Khi sửa hoặc nâng cấp 1 module (ví dụ nâng cấp `case_log.js` lên Supabase hoặc kích hoạt `ai_assistant.js`), TUYỆT ĐỐI không chỉnh sửa các module không liên quan và không phá vỡ cấu trúc điều hướng 4 tab trong `index.html`.

4. **Chuẩn UI/UX cho thợ tại xưởng:**
   - Mọi phần tử tương tác (nút bấm, ô tick, tab) phải có chiều cao tối thiểu `48px` (`min-h-[48px]`).
   - Hỗ trợ đầy đủ cả Dark Mode (mặc định) và Light Mode qua class `dark` của Tailwind CSS.
   - Giữ nguyên cơ chế Khóa an toàn VOM (Safety Gate) cho các bước đo nguồn tổng và IC.

5. **An toàn cú pháp:**
   - Kiểm tra kỹ không để lỗi thiếu ngoặc, lỗi trùng tên biến toàn cục hoặc lỗi thoát thẻ script. Mọi dữ liệu `localStorage` phải bọc trong `try/catch` để không làm treo app nếu dữ liệu cũ bị lỗi.