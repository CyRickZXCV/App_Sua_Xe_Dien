# Thư mục ảnh chụp thực tế tại xưởng (`assets/photos/`)

**Quy tắc nghiêm:** Tuyệt đối KHÔNG dùng ảnh AI sinh ra để minh họa màu dây, chân giắc, vị trí que đo hay linh kiện thật. Chỉ lưu ảnh chụp thật từ xe tại cửa hàng **Hồng Sơn** và **Xuân Nguyệt**.

## Cách thêm ảnh thật vào app (không cần sửa code module)
1. Chụp ảnh thật rõ nét theo danh sách hướng dẫn trong `data/media_manifest.js`.
2. Đặt đúng tên file vào thư mục này (ví dụ: `01_vom_com_voma.jpg`).
3. Mở `data/media_manifest.js`, đổi `available: false` thành `available: true`, điền tên `photographer`, `date`, và đổi `verified: true` sau khi thợ cả kiểm tra đúng vị trí/chú thích.
4. App sẽ tự động hiện ảnh thật kèm nhãn **"Ảnh thực tế"**, lớp chú thích SVG và nút phóng to Lightbox.

## 6 ảnh ưu tiên cần chụp trước (P1)
1. `01_vom_com_voma.jpg` — Cách cắm que Đen (COM) và que Đỏ (VΩmA) trên đồng hồ VOM thật tại tiệm
2. `02_giac_tay_ga_3day.jpg` — Giắc tay ga 3 dây và vị trí chọc que đo VOM từ lưng giắc
3. `03_giac_hall_5day.jpg` — Giắc mắt Hall 5 dây động cơ và vị trí đặt que đo từng pha
4. `04_hop_chia_3pha.jpg` — Hộp chia 3 dây pha động cơ (3 ốc siết cốt Vàng / Xanh lá / Xanh dương)
5. `05_cuc_binh_cb_tong.jpg` — Cực dương (+), âm (-) tổng bộ bình ắc quy và CB tổng (Aptomat)
6. `06_bo_day_doi_nguon_12v.jpg` — Cục đổi nguồn hạ áp 12V và giắc 3 dây (Đỏ – Đen – Vàng)
