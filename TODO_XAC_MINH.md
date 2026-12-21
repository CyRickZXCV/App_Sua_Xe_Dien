# TODO XÁC MINH THỰC TẾ TẠI TIỆM (Hồng Sơn & Xuân Nguyệt)

File này tổng hợp toàn bộ các thông số kỹ thuật điện, quy ước màu dây/đèn và mô tả theo từng đời xe đang được gắn nhãn `confidence: 'unverified'` (**Chưa kiểm chứng — tham khảo, tùy loại**) trong ứng dụng.

> **Nguyên tắc:** Không tự suy đoán hay tự sửa thông số khi chưa đo kiểm trên xe thật tại tiệm. Sau khi đo thực tế, ghi lại số đo vào bảng dưới rồi cập nhật `confidence: 'measured'`, `appliesTo`, và `source: 'Đo thực tế tại tiệm Hồng Sơn/Xuân Nguyệt (dd/mm/yyyy)'` trong file `data/*.js` tương ứng.

---

## 1. Bảng số lần nháy đèn LED đỏ trên thân IC
- **Vị trí trong code:** `data/wiring_data.js` (`dashboardErrorCodes` mục `ĐÈN IC NHÁY`), `data/common_issues.js` (`issue_10_error_code_m_e`).
- **Thông số đang ghi tạm:** 1 nháy (quá dòng/chập pha), 2 nháy (quá áp/thấp áp bình), 3 nháy (mắt Hall), 4 nháy (tay ga), 5 nháy (ngắt phanh / MOSFET).
- **Cần kiểm tra thực tế tại tiệm:**
  - [ ] Kiểm tra trên 2–3 dòng IC phổ thông đang bán/thay nhiều nhất tại tiệm (IC đa năng, IC zin YADEA, IC 133S/Xmen): rút thử giắc tay ga / giắc Hall / bóp phanh xem đèn LED trên IC nháy bao nhiêu nhịp cho từng lỗi.
  - [ ] Ghi rõ tên hãng/mã IC và quy ước nhịp nháy thực tế vào cột kết quả:
    - Mã IC 1: `__________` → Tay ga: `___` nháy | Hall: `___` nháy | Phanh: `___` nháy | Khác: `__________`
    - Mã IC 2: `__________` → Tay ga: `___` nháy | Hall: `___` nháy | Phanh: `___` nháy | Khác: `__________`

---

## 2. Điện trở 3 cặp dây pha động cơ (`~0.3–1.5Ω` / `~0.5–1.5Ω`)
- **Vị trí trong code:** `data/wiring_data.js` (`three_phase` ở các nhóm xe), `data/common_issues.js` (`issue_03_jerky_motor`, `issue_04_heavy_wheel`), `data/decision_tree.js` (`c3_measure_3phase`), `data/lessons.js` (`lesson_05_hall_phase`).
- **Lý do cần xác minh:** Điện trở thực tế của cuộn dây pha động cơ đùm rất nhỏ (thường dưới `0.5Ω`), cộng thêm điện trở cặp que đo VOM số tại tiệm (~`0.2–0.6Ω`) nên số hiển thị trên màn hình VOM khác nhau tùy đồng hồ và công suất động cơ (350W vs 800W vs 1500W).
- **Cần kiểm tra thực tế tại tiệm:**
  - [ ] Chập 2 đầu que đo VOM của tiệm ở thang `200Ω` để biết sai số que đo (Offset = `_____ Ω`).
  - [ ] Đo 3 cặp dây pha (Vàng–Lá, Lá–Dương, Vàng–Dương) sau khi rút khỏi IC trên:
    - Xe đạp điện 48V (350W–500W): `_____ Ω`
    - Xe máy điện 60V (800W–1000W): `_____ Ω`
    - Xe máy điện công suất lớn (1200W–1500W+): `_____ Ω`

---

## 3. Điện áp "khi đầy", ngưỡng cắt thấp & điện áp đầu ra cục sạc chuẩn
- **Vị trí trong code:** `data/wiring_data.js` (`batteryChargerSpecs`), `data/common_issues.js` (`issue_01_no_power`, `issue_09_cutoff_running`, `issue_11_single_weak_battery`, `issue_17_full_bars_fast_drop`), `data/decision_tree.js` (`a2_battery_voltage`, `d1_charger_output`, `d3_individual_cells`), `data/lessons.js` (`lesson_03_battery`, `lesson_07_load_lithium`).
- **Lý do cần xác minh:** Điện áp "đầy" khác nhau rõ rệt giữa lúc **vừa rút sạc** (áp bề mặt cao hơn) và **sau khi nghỉ 1–2 giờ**, cũng khác giữa **ắc quy chì thường**, **ắc quy Graphene (TTFAR)** và **Pin Lithium / LFP**.
- **Cần đo thực tế tại tiệm (DC 200V & DC 20V):**
  - [ ] Bộ **48V – 12Ah / 20Ah** (4 bình mới): Sau sạc đầy nghỉ 1h = `_____ V` | Đầu ra cục sạc (không tải) = `_____ V` | Tải kéo ga = `_____ V`.
  - [ ] Bộ **60V – 20Ah** (5 bình mới, chì vs Graphene): Sau sạc đầy nghỉ 1h = `_____ V` | Đầu ra cục sạc = `_____ V` | Tải kéo ga = `_____ V`.
  - [ ] Bộ **72V – 20Ah** (6 bình mới): Sau sạc đầy nghỉ 1h = `_____ V` | Đầu ra cục sạc = `_____ V` | Tải kéo ga = `_____ V`.
  - [ ] Ngưỡng điện áp IC tự cắt bảo vệ bình thực tế đo được trên xe tại tiệm: 48V = `_____ V` | 60V = `_____ V` | 72V = `_____ V`.

---

## 4. Quy ước màu đèn báo trên cục sạc (Đỏ / Xanh / Nhấp nháy)
- **Vị trí trong code:** `data/common_issues.js` (`issue_06_charger_always_green`, `issue_07_charger_hot_no_cutoff`, `issue_21_charger_red_cut_loop`), `data/decision_tree.js` (`d1_charger_output`), `data/lessons.js` (`lesson_03_battery`).
- **Lý do cần xác minh:** Nhiều cục sạc đời mới (đặc biệt sạc chống ngược cực, sạc YADEA, sạc pin Lithium VinFast) có cơ chế **khóa đầu ra `0V` khi chưa cắm vào xe** hoặc dùng màu đèn/nhịp nháy khác quy ước "đang sạc Đỏ – đầy Xanh".
- **Cần kiểm tra thực tế tại tiệm:**
  - [ ] Thử đo đầu ra không tải của từng loại cục sạc phổ biến ở tiệm (sạc thường vs sạc chống ngược cực vs sạc YADEA vs sạc VinFast): loại nào đo không tải ra `0V` (không phải hỏng!)?
  - [ ] Ghi rõ quy ước màu đèn (cắm điện lưới chưa nối xe / đang sạc / gần đầy / đầy / lỗi) cho từng loại sạc tại tiệm.

---

## 5. Mô tả kỹ thuật riêng từng đời xe **YADEA** & **VinFast**
- **Vị trí trong code:** `data/wiring_data.js` (nhóm `yadea` và `vinfast`, `dashboardErrorCodes`), `data/common_issues.js` (`issue_10_error_code_m_e`, `issue_19_key_nfc_smartkey`, `issue_22_yadea_vinfast_dash_icons`), `data/lessons.js` (`lesson_10_wheel_errors`).
- **Cần kiểm tra thực tế theo từng đời xe khách hay mang vào tiệm:**
  - [ ] **YADEA (G5, Xmen Neo, Odora, Vekoo, i8/i6...):**
    - Xác nhận đời G5 tại tiệm dùng Pin Lithium 60V hay ắc quy Graphene 60V/72V.
    - Xác nhận màu dây thực tế cho dây sau khóa, dây truyền đồng hồ (1 dây `SIF / YXT`), dây ngắt phanh (+12V) và thao tác thoát chế độ `P` (nút P / bóp phanh / chân chống cạnh).
    - Chụp & ghi lại các biểu tượng lỗi thật trên đồng hồ từng đời YADEA.
  - [ ] **VinFast (Evo200, Feliz, Feliz S, Klara A2, Klara S...):**
    - Tách rõ **Feliz ắc quy chì (72V – 6 bình)** vs **Feliz S / Evo200 dùng Pin LFP** (xác nhận số cell thực tế `22S` ~70.4V danh định / sạc đầy ~80.3V hay cấu hình khác tùy lô pin).
    - Xác nhận giắc giao tiếp `CAN` (CAN-H / CAN-L), điện áp đo thực tế trên cổng nguồn khi BMS ở trạng thái chờ vs khi bật khóa ON.
    - Ghi rõ bảng mã lỗi đồng hồ thực tế của VinFast (tránh gộp chung với mã lỗi YADEA/đồng hồ đa năng).

---

## 6. Một số thông số phổ thông khác cần đối chiếu thêm
- **Tay ga 3 dây:** Kiểm tra trên xe đời mới (YADEA/VinFast) xem dải áp thả ga → hết ga là `0.8V – 4.2V` hay `~1.0V – 3.7V`.
- **Bộ đổi nguồn 12V (DC-DC):** Kiểm tra điện áp ra chuẩn trên xe đang hoạt động tốt (`11.8V – 12.6V` hay có loại `12.0V – 13.0V`).
- **Mắt Hall động cơ:** Kiểm tra mức điện áp cao thực tế trên dây tín hiệu Hall (`~4.5V – 5.0V`).

---

## 7. Kiểm thử AI Soi Ảnh bằng API Key thật của chủ tiệm (`modules/ai_assistant.js`)
- **Thay đổi ở V2.8.1:** Đã chuyển cách truyền API Key từ URL query `?key=` sang HTTP Header `'x-goog-api-key'` (đã kiểm thử CORS preflight `OPTIONS` từ trình duyệt qua `generativelanguage.googleapis.com` trả về `200 OK` với `access-control-allow-headers: content-type, x-goog-api-key`).
- **Cần chủ tiệm xác minh thực tế bằng API Key thật từ Google AI Studio:**
  - [ ] Dán API Key thật vào modal **AI Soi Ảnh & VOM**, bấm Lưu Key và gửi 1 ảnh linh kiện hoặc mô tả triệu chứng với model mặc định **`gemini-4-hydrogen`**.
  - [ ] Thử gọi với **`gemini-3.5-flash-lite`** và **`gemini-4-carbon`** (lưu ý: một số model như `gemini-4-carbon` có thể yêu cầu bật thanh toán trong Google AI Studio; nếu gặp lỗi 403/404/429 chọn lại `gemini-4-hydrogen`).
  - [ ] Xác nhận nút **"Lưu ca này sang Nhật ký"** đổ đủ dữ liệu sang Tab 4.

---

## 8. Danh sách 6 ảnh thực tế ưu tiên cần chụp tại tiệm (`assets/photos/`)
*(Chi tiết hướng dẫn ánh sáng & điểm chú thích SVG nằm trong `data/media_manifest.js`)*

| STT | Tên file lưu trong `assets/photos/` | Nội dung cần chụp | Góc chụp đề xuất |
|---:|---|---|---|
| 1 | `01_vom_com_voma.jpg` | Cách cắm que Đen (`COM`) và que Đỏ (`VΩmA`), lỗ `10A` bỏ trống, núm chỉ `DC 200V` | Chụp thẳng 90° từ trên xuống mặt đồng hồ VOM trên bàn |
| 2 | `02_giac_tay_ga_3day.jpg` | Giắc tay ga 3 dây đang cắm & vị trí chọc que Đen/Đỏ từ lưng giắc | Cận cảnh 15–20cm lưng giắc 3 dây tách gọn trên nền sáng |
| 3 | `03_giac_hall_5day.jpg` | Giắc 5 dây mắt Hall (Đỏ, Đen, Vàng, Xanh lá, Xanh dương) & ngàm khóa giắc | Cận cảnh chính diện lưng giắc 5 chân, lau sạch bùn để rõ màu dây |
| 4 | `04_hop_chia_3pha.jpg` | Hộp chia 3 dây pha đã mở nắp thấy rõ 3 ốc siết cốt (Vàng / Xanh lá / Xanh dương) | Chụp thẳng từ trên xuống hộp chia 3 cực đã mở nắp nhựa |
| 5 | `05_cuc_binh_cb_tong.jpg` | Cực dương (+), âm (−) tổng bộ bình, dây cầu nối tiếp và CB tổng (Aptomat) | Góc cao bao quát toàn bộ hộc bình và CB trong cùng 1 khung hình |
| 6 | `06_bo_day_doi_nguon_12v.jpg` | Thân cục nhôm đổi nguồn 12V (rõ tem thông số) và giắc 3 dây Đỏ – Đen – Vàng | Kéo cục đổi nguồn ra chỗ sáng, chụp cận cả thân tem và giắc 3 dây |
