# TODO XÁC MINH THỰC TẾ TẠI TIỆM (Hồng Sơn & Xuân Nguyệt)

File này tổng hợp toàn bộ các thông số kỹ thuật điện, quy ước màu dây/đèn và mô tả theo từng đời xe đang được gắn nhãn `confidence: 'unverified'` (**Chưa kiểm chứng — tham khảo, tùy loại**) trong ứng dụng.

> **Nguyên tắc:** Không tự suy đoán hay tự sửa thông số khi chưa đo kiểm trên xe thật tại tiệm. Thợ có thể ghi nhanh số đo trực tiếp trong app bằng nút **"Tôi đã đo thực tế"** (lưu cục bộ nhãn *"Đã đo (máy này, chờ duyệt)"*), rồi vào **Tab Nhật ký → Export số đo xác minh (JSON)** gửi chủ tiệm kiểm tra bằng `node tools/check_measurements.js <file.json>`. Sau khi chủ tiệm duyệt mới merge vào `data/*.js` (`confidence: 'measured'`, `source: 'đo tại Hồng Sơn <ngày>'`). Xem hướng dẫn chi tiết trong `tools/README.md`.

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

## 2. Điện trở 3 cặp dây pha động cơ & Đo rò cách điện ẩm (MΩ / Megohmmeter)
- **Vị trí trong code:** `data/wiring_data.js` (`three_phase` ở các nhóm xe & `hotspot_motor_hall`), `data/common_issues.js` (`issue_03_jerky_motor`, `issue_16_rain_wash_glitch`, `issue_18_melted_connector`, `issue_20_motor_grinding_noise`), `data/decision_tree.js` (`b6_phase_check`, `c2b_mech_or_motor_short`, `c3_phase_continuity`), `data/lessons.js` (`lesson_05_hall_phase`, `lesson_09_water_wiring_joint`).
- **Đã chỉnh ở Giai đoạn 7:** Đã bỏ con số tuyệt đối `~0.3–1.5Ω` / `~0.5–1.5Ω` / `~0.2–1.0Ω` / `~0.2–0.8Ω`, đổi sang phát biểu tương đối (*3 cặp pha gần bằng nhau sau khi chập 2 que VOM lấy giá trị bù*) và bổ sung cảnh báo thang thông mạch (bíp) không bắt được rò điện trở cao khi ẩm nước (cần thang `MΩ` hoặc đồng hồ đo cách điện).
- **Cần kiểm tra thực tế tại tiệm:**
  - [ ] Chập 2 đầu que đo VOM của tiệm ở thang `200Ω` để biết sai số que đo (Offset = `_____ Ω`).
  - [ ] Đo 3 cặp dây pha (Vàng–Lá, Lá–Dương, Vàng–Dương) sau khi rút khỏi IC trên:
    - Xe đạp điện 48V (350W–500W): `_____ Ω` (sau trừ offset)
    - Xe máy điện 60V (800W–1000W): `_____ Ω` (sau trừ offset)
    - Xe máy điện công suất lớn (1200W–1500W+): `_____ Ω` (sau trừ offset)
  - [ ] Xác nhận đồng hồ VOM tại tiệm có thang `20MΩ` / `200MΩ` hoặc có đồng hồ đo cách điện (Megohmmeter) để kiểm tra động cơ ngập nước hay không.

---

## 3. Điện áp "khi đầy", ngưỡng cắt thấp & điện áp đầu ra cục sạc chuẩn
- **Vị trí trong code:** `data/wiring_data.js` (`batteryChargerSpecs`), `data/common_issues.js` (`issue_01_no_power`, `issue_09_cutoff_running`, `issue_11_single_weak_battery`, `issue_17_full_bars_fast_drop`), `data/decision_tree.js` (`a2_battery_voltage`, `d1_charger_output`, `d3_individual_cells`), `data/lessons.js` (`lesson_03_battery`, `lesson_07_load_lithium`).
- **Lý do cần xác minh:** Điện áp "đầy" khác nhau rõ rệt giữa lúc **vừa rút sạc** (áp bề mặt cao hơn) và **sau khi nghỉ 1–2 giờ**, cũng khác giữa **ắc quy chì thường**, **ắc quy Graphene (TTFAR)** và **Pin Lithium / LFP**.
- **Cần đo thực tế tại tiệm (DC 200V & DC 20V — tách rõ 2 trạng thái "vừa sạc xong" và "nghỉ sau vài giờ"):**
  - [ ] Bộ **48V – 12Ah / 20Ah** (4 bình mới): Vừa rút sạc = `_____ V` | Nghỉ 2–4h = `_____ V` | Đầu ra cục sạc = `_____ V` | Tải kéo ga = `_____ V`.
  - [ ] Bộ **60V – 20Ah** (5 bình mới, chì vs Graphene): Vừa rút sạc = `_____ V` | Nghỉ 2–4h = `_____ V` | Đầu ra cục sạc = `_____ V` | Tải kéo ga = `_____ V`.
  - [ ] Bộ **72V – 20Ah** (6 bình mới): Vừa rút sạc = `_____ V` | Nghỉ 2–4h = `_____ V` | Đầu ra cục sạc = `_____ V` | Tải kéo ga = `_____ V`.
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

## 8. Danh sách 6 ảnh thực tế ưu tiên P1 cần chụp tại tiệm (`assets/photos/`)
*(Tổng cộng `data/media_manifest.js` khai báo **10 ảnh** gồm 6 ảnh ưu tiên P1 dưới đây + 4 ảnh P2 bổ sung cho Bài 1, 8, 9, 10; chi tiết ánh sáng & điểm chú thích SVG nằm trong `data/media_manifest.js` và `assets/photos/README.md`)*

| STT | Tên file lưu trong `assets/photos/` | Nội dung cần chụp | Góc chụp đề xuất |
|---:|---|---|---|
| 1 | `01_vom_com_voma.jpg` | Cách cắm que Đen (`COM`) và que Đỏ (`VΩmA`), lỗ `10A` bỏ trống, núm chỉ `DC 200V` | Chụp thẳng 90° từ trên xuống mặt đồng hồ VOM trên bàn |
| 2 | `02_giac_tay_ga_3day.jpg` | Giắc tay ga 3 dây đang cắm & vị trí chọc que Đen/Đỏ từ lưng giắc | Cận cảnh 15–20cm lưng giắc 3 dây tách gọn trên nền sáng |
| 3 | `03_giac_hall_5day.jpg` | Giắc 5 dây mắt Hall (Đỏ, Đen, Vàng, Xanh lá, Xanh dương) & ngàm khóa giắc | Cận cảnh chính diện lưng giắc 5 chân, lau sạch bùn để rõ màu dây |
| 4 | `04_hop_chia_3pha.jpg` | Hộp chia 3 dây pha đã mở nắp thấy rõ 3 ốc siết cốt (Vàng / Xanh lá / Xanh dương) | Chụp thẳng từ trên xuống hộp chia 3 cực đã mở nắp nhựa |
| 5 | `05_cuc_binh_cb_tong.jpg` | Cực dương (+), âm (−) tổng bộ bình, dây cầu nối tiếp và CB tổng (Aptomat) | Góc cao bao quát toàn bộ hộc bình và CB trong cùng 1 khung hình |
| 6 | `06_bo_day_doi_nguon_12v.jpg` | Thân cục nhôm đổi nguồn 12V (rõ tem thông số) và giắc 3 dây Đỏ – Đen – Vàng | Kéo cục đổi nguồn ra chỗ sáng, chụp cận cả thân tem và giắc 3 dây |

---

## 9. Tiết diện dây tải lớn, Cầu chì & CB loại DC theo công suất (Mới bổ sung Giai đoạn 7)
- **Vị trí trong code:** `data/lessons.js` (`lesson_14_wire_gauge_dc_cb`), `data/wiring_data.js` (`ebike48.main_power`, `scooter_common.main_power`), `data/common_issues.js` (`issue_18_melted_connector`).
- **Lý do cần xác minh:** Đã bỏ con số cố định `2.5–4mm²` / `4mm²` và chuyển sang nguyên tắc chọn theo công suất/dòng tải và lõi dây zin. Cần đo xác minh thực tế trên các nhóm xe đang làm tại tiệm để điền bảng chuẩn:
  - [ ] Nhóm **250W–500W (48V)**: Dòng giới hạn ghi trên tem IC = `_____ A` | Tiết diện lõi dây zin = `_____ mm²` | Định mức CB DC / cầu chì thực tế = `_____ A (DC)`.
  - [ ] Nhóm **800W–1200W (48V–60V)**: Dòng giới hạn trên tem IC = `_____ A` | Tiết diện lõi dây zin = `_____ mm²` | Định mức CB DC thực tế = `_____ A (DC)`.
  - [ ] Nhóm **≥ 1500W (60V–72V)**: Dòng giới hạn trên tem IC = `_____ A` | Tiết diện lõi dây zin = `_____ mm²` | Định mức CB DC thực tế = `_____ A (DC)`.

---

## 10. Các thông số thực chiến bổ sung ở Giai đoạn 7 (Bài 11 – Bài 16)
- **Vị trí trong code:** `data/lessons.js` (`lesson_11_phase_hall_order` → `lesson_16_dc_clamp_meter`).
- **Cần đo thực tế tạo mốc tham chiếu tại tiệm (hiện để mức tương đối / `unverified`):**
  - [ ] **Kìm đo dòng DC (Bài 11 & Bài 16):** Đo dòng chạy không tải (trên chân chống giữa) và dòng đỉnh khi kéo tải chuẩn của xe khỏe:
    - Xe đạp điện 48V (350W–500W): Không tải = `_____ A` | Kéo tải = `_____ A`.
    - Xe máy điện 60V (800W–1200W): Không tải = `_____ A` | Kéo tải = `_____ A`.
    - Xe công suất lớn 72V (≥1500W): Không tải = `_____ A` | Kéo tải = `_____ A`.
  - [ ] **Động cơ chổi than đời cũ (Bài 12):** Ghi lại điện trở 2 dây đo thực tế (trừ offset que đo) và chiều dài chổi than tối thiểu cần thay cho các mẫu xe cũ còn gặp tại tiệm.
  - [ ] **Nạp mồi chống tia lửa IC (Bài 15):** Thử thực tế điện trở công suất / bóng đèn sợi đốt nạp mồi (ví dụ 220V hoặc 48V–72V) tại tiệm và ghi lại thông số an toàn, thời gian nạp tụ.
  - [ ] **An toàn cháy Pin Lithium (Bài 7 & Bài 17):** Đã xác minh trực tiếp 3 nguồn chính thức ngày `21/12/2026` (HTTP 200):
    - NFPA: `https://www.nfpa.org/education-and-research/energy-transition/lithium-Ion-batteries`
    - USFA / FEMA: `https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/batteries/`
    - FDNY Smart: `https://www.fdnysmart.org/be-fdnysmart-when-using-any-devices-powered-by-lithium-ion-batteries/`
