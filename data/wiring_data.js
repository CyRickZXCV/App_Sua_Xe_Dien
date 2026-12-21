(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Data = window.App.Data || {};

  window.App.Data.bikeHotspots = [
    {
      id: 'hotspot_throttle_brake',
      number: 1,
      shortLabel: 'Tay ga & Phanh',
      title: '1. Tay ga & Công tắc ngắt phanh',
      x: 472,
      y: 94,
      shape: 'Ống tay ga bên phải có bó 3 dây nhỏ đi ra; 2 công tắc ngắt phanh gắn sát khớp bóp tay phanh trái/phải.',
      location: 'Nằm ngay trên cụm tay lái; giắc nối thường giấu trong đầu đèn/mặt nạ trước hoặc đi thẳng xuống cốp IC.',
      vomRange: 'V⎓ DC 20V',
      quickSpec: 'Nguồn tay ga: 4.3V–5.0V | Tín hiệu thả ga ~0.8V → hết ga 3.8V–4.2V | Bóp phanh ngắt IC (0V hoặc +12V).',
      confidence: 'unverified',
      appliesTo: 'Xe đạp điện 48V và xe máy điện phổ thông (dải áp tay ga & kiểu phanh có thể khác tùy đời)',
      source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
      referenceNote: 'Tham khảo, cần đo VOM xác nhận kiểu phanh âm/dương và dải áp thực tế trên từng xe'
    },
    {
      id: 'hotspot_key_dash',
      number: 2,
      shortLabel: 'Ổ khóa & Đồng hồ',
      title: '2. Ổ khóa điện & Màn hình đồng hồ',
      x: 448,
      y: 146,
      shape: 'Ổ khóa cơ 2–3 dây (hoặc đầu đọc thẻ NFC/Smartkey) và mặt đồng hồ điện tử báo vạch pin, tốc độ, chữ P.',
      location: 'Nằm ở cổ lái và đầu đèn; bó dây đi qua cổ phốt hay bị gập gãy ngầm khi bẻ lái nhiều năm.',
      vomRange: 'V⎓ DC 200V',
      quickSpec: 'Dây Đỏ vào ổ khóa luôn đủ áp bình (48V/60V/72V); bật ON dây Sau khóa (Cam/Tím) phải lên bằng đúng áp bình.',
      confidence: 'unverified',
      appliesTo: 'Xe đạp điện & xe máy điện dùng ổ khóa cơ hoặc Smartkey/NFC',
      source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
      referenceNote: 'Tham khảo, màu dây sau khóa khác nhau theo hãng — luôn đo VOM để xác định'
    },
    {
      id: 'hotspot_battery_cb',
      number: 3,
      shortLabel: '4 Bình & CB tổng',
      title: '3. Bộ 4 bình ắc quy & CB tổng (Aptomat)',
      x: 342,
      y: 236,
      shape: '4–6 bình hộp chữ nhật đấu nối tiếp (+ nối -) thành 48V/60V/72V; CB tổng là công tắc gạt ON/OFF màu đen/trắng.',
      location: 'Hay giấu dưới sàn để chân (xe đạp điện 48V, 133S) hoặc hộc đáy cốp dưới yên (YADEA, VinFast); CB tổng nằm ngay trong cốp yên.',
      vomRange: 'V⎓ DC 200V',
      quickSpec: '4 bình 48V: vừa sạc xong ~54–55V | nghỉ vài giờ ~51–52.4V (ngắt ở ~42V). Đo từng bình (DC 20V): nghỉ đầy ~12.7–13.1V, kéo tải giữ ≥11.0V!',
      confidence: 'unverified',
      appliesTo: 'Bộ 4 bình ắc quy chì 48V (12Ah/20Ah); loại 60V/72V và pin Lithium có ngưỡng khác',
      source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
      referenceNote: 'Tách rõ 2 trạng thái vừa sạc xong (áp bề mặt cao hơn) vs nghỉ sau vài giờ; tùy loại bình chì / Graphene / LFP'
    },
    {
      id: 'hotspot_ic_dcdc',
      number: 4,
      shortLabel: 'IC & Đổi nguồn 12V',
      title: '4. IC điều tốc & Bộ đổi nguồn 12V (DC-DC)',
      x: 222,
      y: 162,
      shape: 'IC là hộp nhôm chữ nhật có rãnh tản nhiệt kèm rất nhiều bó dây; Bộ đổi nguồn 12V là cục nhôm nhỏ có đúng 3 dây (Đỏ-Đen-Vàng).',
      location: 'Giấu kín dưới yên sau, đáy cốp chứa đồ, hoặc trong ốp nhựa hông sườn sau (tránh nước mưa).',
      vomRange: 'V⎓ DC 200V & 20V',
      quickSpec: 'IC nhận nguồn tổng + dây sau khóa đủ áp bình và xuất +5V nuôi ga/Hall; Đổi nguồn 12V ra dây Vàng chuẩn 11.8V–12.6V.',
      confidence: 'unverified',
      appliesTo: 'Xe điện dùng IC điều tốc và bộ đổi nguồn DC-DC 3 dây phổ thông',
      source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
      referenceNote: 'Tham khảo, một số xe đời cũ không dùng cục đổi nguồn 12V riêng mà lấy trực tiếp 1 bình'
    },
    {
      id: 'hotspot_motor_hall',
      number: 5,
      shortLabel: 'Động cơ & Hall',
      title: '5. Động cơ bánh sau & 5 dây Mắt Hall',
      x: 136,
      y: 248,
      shape: 'Động cơ đùm tròn nằm kín giữa mâm bánh sau; 1 bó dây đen dày (3 dây pha to + 5 dây Hall nhỏ) chui ra từ lỗ giữa trục bánh.',
      location: 'Nằm trong bánh sau; hộp chia 3 dây pha và giắc 5 chân Hall thường đặt ở đáy cốp yên hoặc dọc càng sau.',
      vomRange: 'Ω 200Ω & DC 20V',
      quickSpec: 'Tắt điện, chập 2 que VOM lấy giá trị bù rồi đo 3 cặp pha phải gần bằng nhau (chênh rất ít) và không chạm vỏ trực tiếp (rò ẩm cần thang MΩ / đồng hồ đo cách điện); Bật điện quay chậm bánh 3 dây Hall nhảy đều 0V ↔ ~4.8V.',
      confidence: 'unverified',
      appliesTo: 'Động cơ không chổi than (BLDC) 3 pha có 5 dây cảm biến Hall',
      source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
      referenceNote: 'Giá trị điện trở pha tuyệt đối tùy động cơ — luôn chập 2 que lấy giá trị bù; thang bíp không bắt được rò ẩm điện trở cao (cần thang MΩ / Megohmmeter)'
    }
  ];

  window.App.Data.wiringData = {
    goldenRule: 'Không tin tuyệt đối vào màu dây - Luôn kiểm tra bằng đồng hồ VOM trước khi đấu nối',
    goldenRuleSub: 'Xe qua nhiều đời hoặc đã từng sửa chữa có thể bị đổi màu dây. Luôn đo kiểm điện áp / thông mạch bằng đồng hồ VOM trước khi cắm giắc hay bật CB.',
    groups: [
      {
        id: 'ebike48',
        name: 'Xe đạp điện 48V',
        subtitle: 'Asama, Hitasa, Martin 107, Nijia, 133S (4 bình 12V = 48V)',
        systemVoltage: '48V DC (Vừa sạc xong ~54–55V | Nghỉ vài giờ ~51–52.4V | Cắt áp thấp ~42V)',
        generalNote: 'Đa số dùng IC phổ thông 350W–500W, bố trí dây khá chuẩn theo quy ước Trung Quốc. Hay gãy ngầm dây ở vùng cổ lái và trục bánh sau.',
        confidence: 'unverified',
        appliesTo: 'Xe đạp điện 48V phổ thông',
        source: 'Sổ tay tổng hợp xưởng (chờ đo xác minh — xem TODO_XAC_MINH.md)',
        clusters: [
          {
            id: 'main_power',
            title: '1. Cụm Nguồn chính (2 dây to nhất vào IC)',
            desc: 'Cấp dòng tải chính từ bộ 4 bình ắc quy (qua CB tổng) vào IC điều tốc.',
            wires: [
              {
                id: 'wire_ebike48_main_power_do_to',
                colorName: 'Đỏ to',
                hex: '#ef4444',
                function: 'Dương nguồn tổng (+48V)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: '+48V đến +54V (so với dây Đen to)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                referenceNote: 'Tham khảo, tùy loại bình (chì thường / Graphene / LFP) và thời điểm đo sau sạc',
                faultSpec: '0V hoặc < 42V',
                note: 'Dây tiết diện lớn nhất trên xe — chọn tiết diện dây đồng tương đương hoặc lớn hơn dây zin theo công suất động cơ (cần xác minh theo công suất — xem Bài 14). Tắt CB trước khi tháo lắp!'
              },
              {
                id: 'wire_ebike48_main_power_den_to',
                colorName: 'Đen to',
                hex: '#18181b',
                function: 'Âm nguồn tổng (GND / 0V)',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông mạch trực tiếp về cực (-) bình ắc quy',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Không thông / mô-ve nóng chảy giắc',
                note: 'Làm điểm đặt Que Đen chuẩn khi đo tất cả các nguồn khác.'
              }
            ]
          },
          {
            id: 'ignition',
            title: '2. Dây Sau ổ khóa (Dây kích mở IC)',
            desc: 'Nhỏ hơn dây nguồn chính, cấp điện 48V khi bật chìa khóa để đánh thức IC.',
            wires: [
              {
                id: 'wire_ebike48_ignition_do_nho_cam',
                colorName: 'Đỏ nhỏ / Cam',
                hex: '#f97316',
                function: 'Dương sau ổ khóa (ACC / Lock)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: 'Tắt khóa: 0V | Bật ON: 48V–54V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                referenceNote: 'Tham khảo, tùy loại bình (chì thường / Graphene / LFP) và thời điểm đo sau sạc',
                faultSpec: 'Bật khóa vẫn 0V (hỏng ổ khóa hoặc đứt dây)',
                note: 'Trên IC đa năng thường là dây Đỏ nhỏ đi cặp cùng 2 dây nguồn to.'
              }
            ]
          },
          {
            id: 'three_phase',
            title: '3. Cụm 3 Dây pha động cơ (3 dây to ra bánh sau)',
            desc: 'Dẫn dòng 3 pha xoay chiều từ IC xuống cuộn dây mô-tơ bánh sau.',
            wires: [
              {
                id: 'wire_ebike48_three_phase_vang_to',
                colorName: 'Vàng to',
                hex: '#eab308',
                function: 'Pha A động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: '3 cặp pha thông đều và gần bằng nhau (điện trở rất nhỏ — chập 2 que VOM lấy giá trị bù trước khi đo)',
                confidence: 'typical',
                appliesTo: 'Xe đạp điện 48V (giá trị điện trở tuyệt đối tùy từng động cơ)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ — chập 2 que lấy giá trị bù; đo rò ẩm điện trở cao cần thang MΩ / đồng hồ đo cách điện (cần dụng cụ riêng)',
                faultSpec: 'Đứt mạch (OL), lệch hẳn 1 cặp, hoặc chạm vỏ trực tiếp (rò ẩm không kêu bíp — cần thang MΩ / Megohmmeter)',
                note: 'Nối qua hộp chia pha 3 ốc; siết chặt tránh mô-ve nóng chảy.'
              },
              {
                id: 'wire_ebike48_three_phase_xanh_la_to',
                colorName: 'Xanh lá to',
                hex: '#22c55e',
                function: 'Pha B động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: 'Thông đều và gần bằng 2 pha còn lại (chênh rất ít sau khi trừ giá trị bù que đo)',
                confidence: 'typical',
                appliesTo: 'Xe đạp điện 48V (giá trị điện trở tuyệt đối tùy từng động cơ)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ — chập 2 que lấy giá trị bù; đo rò ẩm điện trở cao cần thang MΩ / đồng hồ đo cách điện',
                faultSpec: 'Đứt mạch (OL) hoặc chạm vỏ trực tiếp (rò ẩm cần kiểm tra bằng thang MΩ / đồng hồ đo cách điện)',
                note: 'Rút cả 3 dây khỏi IC rồi quay bánh để thử chập IC.'
              },
              {
                id: 'wire_ebike48_three_phase_xanh_duong_to',
                colorName: 'Xanh dương to',
                hex: '#3b82f6',
                function: 'Pha C động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: 'Thông đều và gần bằng 2 pha còn lại (chênh rất ít sau khi trừ giá trị bù que đo)',
                confidence: 'typical',
                appliesTo: 'Xe đạp điện 48V (giá trị điện trở tuyệt đối tùy từng động cơ)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ — chập 2 que lấy giá trị bù; đo rò ẩm điện trở cao cần thang MΩ / đồng hồ đo cách điện',
                faultSpec: 'Đứt mạch (OL) hoặc chạm vỏ trực tiếp (rò ẩm cần kiểm tra bằng thang MΩ / đồng hồ đo cách điện)',
                note: 'Không phân biệt màu khi chạy dây học lệnh trên IC đa năng.'
              }
            ]
          },
          {
            id: 'hall_5',
            title: '4. Cụm 5 Dây mắt Hall động cơ (Giắc 5 chân)',
            desc: 'Báo vị trí rô-to bánh xe về cho IC để đóng mở pha êm ái.',
            wires: [
              {
                id: 'wire_ebike48_hall_5_do_nho',
                colorName: 'Đỏ nhỏ',
                hex: '#ef4444',
                function: 'Nguồn nuôi mắt Hall (+5V)',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '4.3V – 5.0V (đo với dây Đen Hall)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V hoặc < 3.5V (chập Hall hoặc mất 5V IC)',
                note: 'Dùng chung mạch 5V với tay ga.'
              },
              {
                id: 'wire_ebike48_hall_5_den_nho',
                colorName: 'Đen nhỏ',
                hex: '#18181b',
                function: 'Âm nguồn mắt Hall (GND 5V)',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông về âm tổng (khi tắt điện)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt dây mát làm cả 3 tín hiệu treo cao',
                note: 'Đặt que Đen VOM tại đây khi kiểm tra 3 dây tín hiệu.'
              },
              {
                id: 'wire_ebike48_hall_5_vang_nho',
                colorName: 'Vàng nhỏ',
                hex: '#eab308',
                function: 'Tín hiệu mắt Hall pha A',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Quay chậm bánh nhảy đều 0V ↔ ~4.8V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứng im 0V hoặc 5V mãi',
                note: 'Thường chết 1 con cũng làm xe giật cục kêu gừ.'
              },
              {
                id: 'wire_ebike48_hall_5_xanh_la_nho',
                colorName: 'Xanh lá nhỏ',
                hex: '#22c55e',
                function: 'Tín hiệu mắt Hall pha B',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Quay chậm bánh nhảy đều 0V ↔ ~4.8V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứng im 0V hoặc 5V mãi',
                note: 'Kiểm tra kỹ đầu giắc xem có bị tụt chân đồng ra ngoài.'
              },
              {
                id: 'wire_ebike48_hall_5_xanh_duong_nho',
                colorName: 'Xanh dương nhỏ',
                hex: '#3b82f6',
                function: 'Tín hiệu mắt Hall pha C',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Quay chậm bánh nhảy đều 0V ↔ ~4.8V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứng im 0V hoặc 5V mãi',
                note: 'Đo đủ cả 3 dây trước khi kết luận mô-tơ tốt.'
              }
            ]
          },
          {
            id: 'throttle_3',
            title: '5. Cụm 3 Dây tay ga (Giắc 3 chân)',
            desc: 'Gửi mức điện áp tuyến tính từ tay ga về IC để điều chỉnh tốc độ.',
            wires: [
              {
                id: 'wire_ebike48_throttle_3_do_nho',
                colorName: 'Đỏ nhỏ',
                hex: '#ef4444',
                function: 'Nguồn +5V cho tay ga',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '4.3V – 5.0V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V (mất nguồn 5V hoặc chập)',
                note: 'Tuyệt đối không để chạm dây Đỏ với Đen khi bật khóa.'
              },
              {
                id: 'wire_ebike48_throttle_3_den_nho',
                colorName: 'Đen nhỏ',
                hex: '#18181b',
                function: 'Âm (GND) tay ga',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông về âm nguồn',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt dây Đen sẽ làm xe tự vọt ga nguy hiểm!',
                note: 'Kiểm tra đầu tiên nếu gặp bệnh xe tự chạy.'
              },
              {
                id: 'wire_ebike48_throttle_3_xanh_la_hoac_trang_xanh',
                colorName: 'Xanh lá (hoặc Trắng/Xanh dương)',
                hex: '#22c55e',
                function: 'Tín hiệu tay ga về IC',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả ga: 0.8V–1.0V | Hết ga: 3.6V–4.2V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứng im 0V hoặc vọt sẵn >1.5V khi chưa vặn',
                note: 'Một số xe Nijia/133S dùng màu Trắng hoặc Xám — nhớ đo VOM xác nhận.'
              }
            ]
          },
          {
            id: 'brake_cutoff',
            title: '6. Cụm Ngắt phanh (Mức thấp & Mức cao)',
            desc: 'Báo về IC ngắt động cơ ngay khi người lái bóp tay phanh.',
            wires: [
              {
                id: 'wire_ebike48_brake_cutoff_trang_vang_soc_den_phanh',
                colorName: 'Trắng / Vàng sọc đen (Phanh mức thấp)',
                hex: '#f8fafc',
                stripeHex: '#18181b',
                function: 'Ngắt phanh mức thấp (nối xuống Âm để ngắt)',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả phanh: ~4.5–5V | Bóp phanh: tụt về 0V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Thả phanh vẫn 0V (kẹt công tắc phanh)',
                note: 'Phổ biến nhất trên xe đạp điện 48V (giắc 2 dây: Tín hiệu + Đen).'
              },
              {
                id: 'wire_ebike48_brake_cutoff_tim_vang_phanh_muc_cao_1',
                colorName: 'Tím / Vàng (Phanh mức cao 12V)',
                hex: '#a855f7',
                function: 'Ngắt phanh mức cao (cấp +12V đèn hậu để ngắt)',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả phanh: 0V | Bóp phanh: lên +12V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Luôn có 12V (đèn hậu sáng trưng, kẹt công tắc)',
                note: 'Thường đi chung đường đèn phanh sau (133S, xe có đèn hậu 12V).'
              }
            ]
          },
          {
            id: 'converter_12v',
            title: '7. Bó dây Cục đổi nguồn hạ áp 12V (DC-DC 3 dây)',
            desc: 'Hạ áp từ nguồn bộ bình (48V/60V/72V) xuống đúng +12V để nuôi Đèn, Còi, Xi nhan.',
            wires: [
              {
                id: 'wire_ebike48_converter_12v_do_nguon_vao_doi_nguon',
                colorName: 'Đỏ (Nguồn vào đổi nguồn)',
                hex: '#ef4444',
                function: 'Dương sau khóa cấp vào cục đổi nguồn (48V–72V)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: 'Bật khóa ON: bằng đúng áp bộ bình (48V–72V)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V khi đã bật khóa (đứt dây sau khóa hoặc cháy cầu chì nhánh)',
                note: 'Đo so với dây Đen (Mass chung) của cục đổi nguồn.'
              },
              {
                id: 'wire_ebike48_converter_12v_den_mass_chung_0v',
                colorName: 'Đen (Mass chung 0V)',
                hex: '#18181b',
                function: 'Âm chung cho cả đầu vào và đầu ra 12V',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông mạch về cực âm (-) tổng của bộ bình (khi tắt điện)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt/lỏng dây Đen làm mất sạch đèn, còi, xi nhan',
                note: 'Đặt cố định Que Đen (COM) vào dây này khi đo đầu vào lẫn đầu ra.'
              },
              {
                id: 'wire_ebike48_converter_12v_vang_dau_ra_12v',
                colorName: 'Vàng (Đầu ra +12V)',
                hex: '#eab308',
                function: 'Nguồn +12V nuôi Đèn pha, Còi, Xi nhan, Đèn hậu',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '11.8V – 12.6V ổn định',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V (chết đổi nguồn) hoặc vọt lên 48V–60V (chết thông thẳng làm cháy sạch đèn còi!)',
                note: 'Cảnh báo: Nếu đo thấy >15V, tắt khóa ngay lập tức kẻo cháy bóng đèn và còi!'
              }
            ]
          },
          {
            id: 'self_learning',
            title: '7. Dây học lệnh IC đa năng (Cặp dây đơn)',
            desc: 'Chỉ có trên IC đa năng thay thế — giúp IC tự học góc pha và đảo chiều tiến/lùi.',
            wires: [
              {
                id: 'wire_ebike48_self_learning_trang_don_1_cap_duc_cai',
                colorName: 'Trắng đơn (1 cặp đực – cái)',
                hex: '#f1f5f9',
                function: 'Kích chế độ học lệnh tự động của IC đa năng',
                vomRange: 'Thao tác cắm / rút',
                normalSpec: 'Cắm 3–5 giây cho bánh quay đúng chiều tiến → RÚT HẲN RA',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Quên rút ra: xe tự quay bánh khi bật khóa, dễ cháy IC',
                note: 'Nếu quay ngược: rút ra cắm lại 1 lần để đảo chiều, rồi rút dứt điểm.'
              }
            ]
          }
        ]
      },
      {
        id: 'yadea',
        name: 'Xe máy điện YADEA',
        subtitle: 'Xmen Neo, G5, Ulike, BuyE, Odora, Orla (60V / 72V TTFAR)',
        systemVoltage: '60V (5 bình) hoặc 72V (6 bình) — TTFAR Graphene',
        generalNote: 'THAM KHẢO THEO ĐỜI XE (chưa kiểm chứng đủ các đời): Loại động cơ, cấu hình 60V/72V, hành vi nút P (Parking), chân chống điện và màn hình truyền dữ liệu 1 dây (SIF/YXT) thay đổi theo năm sản xuất YADEA. Luôn kiểm tra chữ P & đo VOM xác minh trước khi tháo IC!',
        confidence: 'unverified',
        appliesTo: 'YADEA (tùy từng đời xe: G5, Xmen Neo, Odora, Vekoo...)',
        source: 'Sổ tay tổng hợp xưởng (chờ đo xác minh — xem TODO_XAC_MINH.md)',
        referenceNote: 'Tham khảo, tùy loại / từng đời xe YADEA & VinFast (cấu hình bình/pin và màu dây khác nhau theo năm sản xuất)',
        clusters: [
          {
            id: 'main_power',
            title: '1. Cụm Nguồn chính (60V / 72V)',
            desc: 'Dây chịu dòng lớn (IC 800W–1500W TTFAR) đi qua Aptomat cốp yên.',
            wires: [
              {
                id: 'wire_yadea_main_power_do_to_cot_vong_bat_oc',
                colorName: 'Đỏ to (cốt vòng bắt ốc)',
                hex: '#dc2626',
                function: 'Dương nguồn tổng (+60V / +72V)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: '60V: 58–67V | 72V: 70–81V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                referenceNote: 'Tham khảo, tùy loại bình (chì thường / Graphene / LFP) và thời điểm đo sau sạc',
                faultSpec: 'Dưới 52V (60V) / dưới 63V (72V) hoặc 0V',
                note: 'Đầu cốt bắt ốc thẳng lên thanh đồng IC — siết chắc tay nhưng tránh chờn ren.'
              },
              {
                id: 'wire_yadea_main_power_den_to_hoac_xanh_la_dam',
                colorName: 'Đen to (hoặc Xanh lá đậm trên vài đời)',
                hex: '#18181b',
                function: 'Âm nguồn tổng (GND)',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông về cực (-) tổng bộ bình',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Lỏng ốc gây nóng chảy hộp chia nguồn',
                note: 'Xả tụ IC qua bóng đèn trước khi tháo nếu vừa bật khóa.'
              }
            ]
          },
          {
            id: 'ignition',
            title: '2. Dây Sau ổ khóa (Khóa cơ hoặc Smartkey NFC)',
            desc: 'Kích hoạt IC và màn hình taplo; một số dòng YADEA qua hộp chống trộm / NFC.',
            wires: [
              {
                id: 'wire_yadea_ignition_cam_hoac_do_soc_trang',
                colorName: 'Cam (hoặc Đỏ sọc trắng)',
                hex: '#f97316',
                stripeHex: '#ffffff',
                function: 'Dương sau khóa (+60V / +72V)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: 'Tắt khóa: 0V | Bật ON/Quẹt thẻ: đủ 60V hoặc 72V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V khi đã mở khóa (lỗi ổ khóa hoặc hộp chống trộm/NFC)',
                note: 'Xe có mở khóa NFC / Remote: kiểm tra cả giắc hộp chống trộm gần IC.'
              }
            ]
          },
          {
            id: 'three_phase',
            title: '3. Cụm 3 Dây pha động cơ TTFAR',
            desc: 'Dây đồng to chịu tải cao, có chức năng thu hồi điện năng khi nhả ga/phanh.',
            wires: [
              {
                id: 'wire_yadea_three_phase_vang_to',
                colorName: 'Vàng to',
                hex: '#eab308',
                function: 'Pha A động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: '3 cặp pha thông đều, gần bằng nhau (điện trở rất nhỏ — chập 2 que VOM lấy giá trị bù trước khi đo), không chạm vỏ trực tiếp',
                confidence: 'unverified',
                appliesTo: 'YADEA (tùy từng đời động cơ — chưa kiểm chứng đủ các đời)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ (chập 2 que lấy giá trị bù); thang bíp không bắt được rò ẩm điện trở cao (cần thang MΩ / đồng hồ đo cách điện)',
                faultSpec: 'Đứt pha (OL), lệch hẳn 1 cặp, hoặc chạm vỏ trực tiếp (rò ẩm cần thang MΩ / Megohmmeter)',
                note: 'Động cơ công suất lớn nên điện trở pha rất nhỏ (giá trị tuyệt đối tùy từng đời động cơ).'
              },
              {
                id: 'wire_yadea_three_phase_xanh_la_to',
                colorName: 'Xanh lá to',
                hex: '#22c55e',
                function: 'Pha B động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: 'Thông đều và gần bằng 2 pha còn lại (chênh rất ít sau khi trừ giá trị bù que đo)',
                confidence: 'unverified',
                appliesTo: 'YADEA (tùy từng đời động cơ — chưa kiểm chứng đủ các đời)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ (chập 2 que lấy giá trị bù); rò ẩm cần thang MΩ / đồng hồ đo cách điện',
                faultSpec: 'Đứt pha (OL) hoặc chạm vỏ trực tiếp (rò ẩm cần thang MΩ)',
                note: 'Bắt buộc siết đúng cực có chụp cao su cách điện kín nước.'
              },
              {
                id: 'wire_yadea_three_phase_xanh_duong_to',
                colorName: 'Xanh dương to',
                hex: '#2563eb',
                function: 'Pha C động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: 'Thông đều và gần bằng 2 pha còn lại (chênh rất ít sau khi trừ giá trị bù que đo)',
                confidence: 'unverified',
                appliesTo: 'YADEA (tùy từng đời động cơ — chưa kiểm chứng đủ các đời)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ (chập 2 que lấy giá trị bù); rò ẩm cần thang MΩ / đồng hồ đo cách điện',
                faultSpec: 'Đứt pha (OL) hoặc chạm vỏ trực tiếp (rò ẩm cần thang MΩ)',
                note: 'Khi thay IC zin YADEA phải đấu ĐÚNG màu 3 dây pha.'
              }
            ]
          },
          {
            id: 'hall_5',
            title: '4. Cụm 5 Dây mắt Hall (Giắc chống nước DJ7051)',
            desc: 'Giắc nhựa kín có gioăng cao su vàng/đỏ chống nước dưới gầm cốp.',
            wires: [
              {
                id: 'wire_yadea_hall_5_do_nho',
                colorName: 'Đỏ nhỏ',
                hex: '#ef4444',
                function: 'Nguồn +5V mắt Hall',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '4.5V – 5.0V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V hoặc < 3.5V',
                note: 'Nước đọng trong giắc chống nước rất hay gây báo lỗi M.'
              },
              {
                id: 'wire_yadea_hall_5_den_nho',
                colorName: 'Đen nhỏ',
                hex: '#18181b',
                function: 'Âm (GND) mắt Hall',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông về âm IC',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt / ô-xy hóa chân giắc',
                note: 'Dùng kim nhỏ đo mặt sau gioăng, không chọc làm toét chân cái.'
              },
              {
                id: 'wire_yadea_hall_5_vang_xanh_la_xanh_duong',
                colorName: 'Vàng / Xanh lá / Xanh dương nhỏ',
                hex: '#10b981',
                stripeHex: '#eab308',
                function: '3 dây tín hiệu Hall pha A – B – C',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Cả 3 dây nhảy 0V ↔ ~4.8V khi quay chậm bánh sau',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '1 dây chết im → Taplo báo lỗi chữ M / biểu tượng mô-tơ',
                note: 'Màu tương ứng 3 dây pha; kiểm tra cả 3 dây đều phải nhảy.'
              }
            ]
          },
          {
            id: 'throttle_3',
            title: '5. Cụm 3 Dây tay ga (kèm dây nút P / Chế độ lái)',
            desc: 'Giắc tay ga chuẩn 3 dây, thường đi gần bó dây nút P và công tắc Eco/Sport.',
            wires: [
              {
                id: 'wire_yadea_throttle_3_do_hoac_nau_do',
                colorName: 'Đỏ (hoặc Nâu đỏ)',
                hex: '#ef4444',
                function: 'Nguồn +5V tay ga',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '4.5V – 5.0V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V (mất nguồn 5V)',
                note: 'Một số dòng YADEA tắt 5V tay ga khi có lỗi nghiêm trọng.'
              },
              {
                id: 'wire_yadea_throttle_3_den_hoac_xanh_la_soc_den',
                colorName: 'Đen (hoặc Xanh lá sọc đen)',
                hex: '#18181b',
                function: 'Âm (GND) tay ga',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông âm nguồn',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt dây âm → Báo lỗi tay ga trên đồng hồ',
                note: 'IC zin YADEA có bảo vệ chống vọt ga khi đứt âm/lệch áp.'
              },
              {
                id: 'wire_yadea_throttle_3_xanh_la_hoac_trang_soc_x',
                colorName: 'Xanh lá (hoặc Trắng sọc xanh)',
                hex: '#22c55e',
                stripeHex: '#ffffff',
                function: 'Tín hiệu tay ga về IC',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả: 0.8V–0.9V | Hết ga: 3.6V–4.2V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứng im 0V hoặc >1.2V khi chưa vặn ga',
                note: 'Bật khóa mà tay ga bị kẹt >1.2V, IC YADEA sẽ khóa ga chống vọt.'
              }
            ]
          },
          {
            id: 'brake_cutoff',
            title: '6. Ngắt phanh & Nút P / Chân chống điện',
            desc: 'YADEA dùng kết hợp ngắt phanh mức cao (+12V đèn hậu) và nút P / chân chống mức thấp.',
            wires: [
              {
                id: 'wire_yadea_brake_cutoff_vang_soc_xanh_tim_ngat_p',
                colorName: 'Vàng sọc xanh / Tím (Ngắt phanh 12V)',
                hex: '#a855f7',
                stripeHex: '#eab308',
                function: 'Ngắt phanh mức cao (+12V từ công tắc phanh)',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả phanh: 0V | Bóp phanh: +12V (đèn hậu sáng)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Luôn 12V dù không bóp phanh -> Xe không chạy',
                note: 'Bóp thả phanh 1 lần trên nhiều đời YADEA cũng dùng để thoát chế độ P.'
              },
              {
                id: 'wire_yadea_brake_cutoff_xam_nau_nut_p_chan_chong',
                colorName: 'Xám / Nâu (Nút P & Chân chống cạnh)',
                hex: '#6b7280',
                function: 'Tín hiệu kích thoát P / Công tắc chân chống (mức thấp GND)',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Chờ: ~4.5–5V | Bấm P hoặc hạ chống: kéo về 0V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Công tắc chống kẹt 0V mãi -> Taplo hiện chữ P suốt',
                note: 'Kiểm tra nút P & gạt chân chống đầu tiên khi xe lên điện không chạy.'
              }
            ]
          },
          {
            id: 'self_learning',
            title: '7. Dây học lệnh (Khi thay IC đa năng cho YADEA)',
            desc: 'IC zin YADEA KHÔNG có dây học lệnh; mục này áp dụng khi khách đồng ý độ/thay IC đa năng.',
            wires: [
              {
                id: 'wire_yadea_self_learning_trang_don_tren_ic_da_nan',
                colorName: 'Trắng đơn (trên IC đa năng thay thế)',
                hex: '#f1f5f9',
                function: 'Học lệnh chiều quay động cơ TTFAR',
                vomRange: 'Thao tác cắm / rút',
                normalSpec: 'Cắm 3–5 giây quay đúng chiều tiến → RÚT HẲN RA',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Quên rút → Tự quay bánh; Lưu ý mất màn hình báo tốc độ nếu IC không có dây SIF',
                note: 'Lưu ý: Thay IC đa năng cho YADEA cần chọn loại có dây tốc độ 1 dây (YXT/SIF) để đồng hồ vẫn báo km/h và vạch pin.'
              }
            ]
          }
        ]
      },
      {
        id: 'vinfast',
        name: 'Xe máy điện VinFast',
        subtitle: 'Klara S, Feliz S, Evo200, Vento S, Ludo / Impes (48V–72V LFP/Ắc quy)',
        systemVoltage: '48V (Ludo/Impes) | 60V–72V (Klara/Feliz/Evo200 — LFP hoặc Ắc quy)',
        generalNote: 'QUY TẮC BẮT BUỘC: Với xe VinFast còn bảo hành hoặc dùng Pin LFP có CAN-bus — KHÔNG can thiệp BMS/CAN, chuyển trạm hãng! (Thông số loại động cơ, điện áp từng đời và hành vi nút P mang tính tham khảo, chưa kiểm chứng đủ các đời xe VinFast).',
        confidence: 'unverified',
        appliesTo: 'VinFast (tùy từng đời xe: Feliz ắc quy vs Feliz S / Evo200 / Klara pin LFP)',
        source: 'Sổ tay tổng hợp xưởng (chờ đo xác minh — xem TODO_XAC_MINH.md)',
        referenceNote: 'Tham khảo, tùy loại / từng đời xe YADEA & VinFast (cấu hình bình/pin và màu dây khác nhau theo năm sản xuất)',
        clusters: [
          {
            id: 'main_power',
            title: '1. Cụm Nguồn chính (Ắc quy chì hoặc Pin LFP/Lithium)',
            desc: 'Giắc nguồn chịu dòng cao (chống nước / chống tia lửa), đi qua Aptomat cốp.',
            wires: [
              {
                id: 'wire_vinfast_main_power_do_to_boc_ong_chong_chay',
                colorName: 'Đỏ to (Bọc ống chống cháy cam/đỏ)',
                hex: '#dc2626',
                function: 'Dương nguồn chính (+48V / +60V / +72V)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: 'Klara/Feliz ắc quy: 60–67V | LFP Evo/Feliz S: 64–73V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V (CB tắt, đứt cầu chì, hoặc BMS pin LFP đang khóa)',
                note: 'Pin LFP dòng xả cực lớn: CẤM tuyệt đối làm chạm chập 2 cực!'
              },
              {
                id: 'wire_vinfast_main_power_den_to',
                colorName: 'Đen to',
                hex: '#18181b',
                function: 'Âm nguồn chính (GND)',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông về âm tổng hệ thống',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Cháy đầu giắc nguồn (lỗi hay gặp khi tiếp xúc lỏng)',
                note: 'Kiểm tra chân giắc pin xem có bị đen cháy do lỏng chốt không.'
              }
            ]
          },
          {
            id: 'ignition',
            title: '2. Dây Sau ổ khóa / Kích nguồn ECU',
            desc: 'Đánh thức MCU (IC), màn hình HMI và gửi tín hiệu kích mở BMS (trên xe pin LFP).',
            wires: [
              {
                id: 'wire_vinfast_ignition_cam_do_soc_vang_tuy_doi',
                colorName: 'Cam / Đỏ sọc vàng (tùy đời xe)',
                hex: '#f97316',
                stripeHex: '#eab308',
                function: 'Dương sau khóa (KL15 / Ignition)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: 'Tắt khóa: 0V | Bật ON: bằng điện áp pin/bình',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V khi bật khóa (hỏng ổ khóa hoặc đứt cầu chì điều khiển)',
                note: 'Kiểm tra cầu chì nhánh điều khiển nhỏ (10A–15A) nếu ổ khóa vẫn tốt.'
              }
            ]
          },
          {
            id: 'three_phase',
            title: '3. Cụm 3 Dây pha động cơ (Bosch / Inhub VinFast)',
            desc: 'Động cơ chất lượng cao (Bosch trên Klara/Ludo hoặc Inhub VinFast), bọc ống cách nhiệt dày.',
            wires: [
              {
                id: 'wire_vinfast_three_phase_vang_to_pha_u',
                colorName: 'Vàng to (Pha U)',
                hex: '#eab308',
                function: 'Pha U động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: '3 cặp pha thông đều, gần bằng nhau (điện trở rất nhỏ — chập 2 que VOM lấy giá trị bù trước khi đo), không chạm vỏ trực tiếp',
                confidence: 'unverified',
                appliesTo: 'VinFast (tùy từng đời động cơ — chưa kiểm chứng đủ các đời)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ (chập 2 que lấy giá trị bù); thang bíp không bắt được rò ẩm điện trở cao (cần thang MΩ / đồng hồ đo cách điện)',
                faultSpec: 'Đứt mạch (OL) hoặc chạm vỏ trực tiếp (rò ẩm cần thang MΩ / Megohmmeter)',
                note: 'Giữ nguyên thứ tự U–V–W khi tháo lắp với IC zin.'
              },
              {
                id: 'wire_vinfast_three_phase_xanh_la_to_pha_v',
                colorName: 'Xanh lá to (Pha V)',
                hex: '#22c55e',
                function: 'Pha V động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: 'Thông đều và gần bằng 2 pha còn lại (chênh rất ít sau khi trừ giá trị bù que đo)',
                confidence: 'unverified',
                appliesTo: 'VinFast (tùy từng đời động cơ — chưa kiểm chứng đủ các đời)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ (chập 2 que lấy giá trị bù); rò ẩm cần thang MΩ / đồng hồ đo cách điện',
                faultSpec: 'Đứt mạch (OL) hoặc chạm vỏ trực tiếp (rò ẩm cần thang MΩ)',
                note: 'Kiểm tra long-đền chống xoay trước khi tháo bánh sau!'
              },
              {
                id: 'wire_vinfast_three_phase_xanh_duong_to_pha_w',
                colorName: 'Xanh dương to (Pha W)',
                hex: '#2563eb',
                function: 'Pha W động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: 'Thông đều và gần bằng 2 pha còn lại (chênh rất ít sau khi trừ giá trị bù que đo)',
                confidence: 'unverified',
                appliesTo: 'VinFast (tùy từng đời động cơ — chưa kiểm chứng đủ các đời)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ (chập 2 que lấy giá trị bù); rò ẩm cần thang MΩ / đồng hồ đo cách điện',
                faultSpec: 'Đứt mạch (OL) hoặc chạm vỏ trực tiếp (rò ẩm cần thang MΩ)',
                note: 'Tuyệt đối không xoắn dây tay; dùng cốt bắt ốc chuẩn hãng.'
              }
            ]
          },
          {
            id: 'hall_5',
            title: '4. Cụm 5 Dây mắt Hall (Giắc kín nước 6 lỗ / dùng 5–6 dây)',
            desc: 'Một số động cơ VinFast có thêm dây thứ 6 (Trắng) là cảm biến nhiệt độ mô-tơ.',
            wires: [
              {
                id: 'wire_vinfast_hall_5_do_nho',
                colorName: 'Đỏ nhỏ',
                hex: '#ef4444',
                function: 'Nguồn +5V Hall',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '4.8V – 5.0V chuẩn',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V hoặc sụt áp',
                note: 'Không chọc kim làm rách gioăng chống nước IP67.'
              },
              {
                id: 'wire_vinfast_hall_5_den_nho',
                colorName: 'Đen nhỏ',
                hex: '#18181b',
                function: 'Âm (GND) Hall',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông âm nguồn',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt dây mát',
                note: 'Điểm đo chuẩn cho 3 dây tín hiệu Hall.'
              },
              {
                id: 'wire_vinfast_hall_5_vang_xanh_la_xanh_duong',
                colorName: 'Vàng / Xanh lá / Xanh dương nhỏ',
                hex: '#3b82f6',
                stripeHex: '#22c55e',
                function: '3 tín hiệu Hall pha U – V – W',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Quay chậm bánh nhảy đều 0V ↔ ~4.8V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Mất xung 1 dây → Báo lỗi động cơ / không chạy',
                note: 'Nếu có thêm dây Trắng (cảm biến nhiệt NTC): đừng đấu nhầm vào dây pha Hall.'
              }
            ]
          },
          {
            id: 'throttle_3',
            title: '5. Cụm 3 Dây tay ga (Cảm biến Hall độ chính xác cao)',
            desc: 'MCU VinFast kiểm tra dải áp tay ga rất chặt để chống vọt ga.',
            wires: [
              {
                id: 'wire_vinfast_throttle_3_do_hoac_hong_do',
                colorName: 'Đỏ (hoặc Hồng/Đỏ)',
                hex: '#f43f5e',
                function: 'Nguồn +5V tay ga',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '4.8V – 5.0V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V hoặc < 4.2V',
                note: 'Đo tại giắc tay lái hoặc giắc cụm MCU.'
              },
              {
                id: 'wire_vinfast_throttle_3_den_hoac_nau_den',
                colorName: 'Đen (hoặc Nâu đen)',
                hex: '#18181b',
                function: 'Âm (GND) tay ga',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông âm nguồn',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt dây âm → Báo lỗi tay ga ngay trên đồng hồ',
                note: 'Kiểm tra đứt ngầm vùng bẻ cổ lái.'
              },
              {
                id: 'wire_vinfast_throttle_3_xanh_la_hoac_trang_xam',
                colorName: 'Xanh lá (hoặc Trắng/Xám)',
                hex: '#22c55e',
                function: 'Tín hiệu tay ga về MCU',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả: 0.8V–0.9V | Hết ga: 3.6V–4.2V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Ngoài dải chuẩn (0V hoặc >4.5V) → Khóa ga báo lỗi',
                note: 'Bật khóa mà lỡ tay vặn ga sẵn xe sẽ báo lỗi tạm -> Thả ga, tắt mở lại khóa.'
              }
            ]
          },
          {
            id: 'brake_cutoff',
            title: '6. Ngắt phanh, Nút P & Chân chống điện',
            desc: 'VinFast bắt buộc gạt chân chống cạnh + bấm nút P (màn hình hiện READY) mới cho vặn ga.',
            wires: [
              {
                id: 'wire_vinfast_brake_cutoff_vang_soc_xanh_nau_ngat_p',
                colorName: 'Vàng sọc xanh / Nâu (Ngắt phanh 12V)',
                hex: '#eab308',
                stripeHex: '#22c55e',
                function: 'Tín hiệu bóp phanh (+12V đèn hậu)',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả phanh: 0V | Bóp phanh: +12V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Kẹt +12V liên tục → Đèn phanh sáng suốt, không chạy',
                note: 'Kiểm tra cả 2 công tắc phanh trái và phải.'
              },
              {
                id: 'wire_vinfast_brake_cutoff_xanh_duong_soc_trang_xam',
                colorName: 'Xanh dương sọc trắng / Xám (Chân chống & Nút P)',
                hex: '#3b82f6',
                stripeHex: '#ffffff',
                function: 'Tín hiệu chân chống cạnh & Nút P',
                vomRange: 'V⎓ DC 20V / Thông mạch',
                normalSpec: 'Gạt hết chân chống và bấm P → Taplo sáng READY',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Lỗi công tắc chống (hay dính bùn nước gầm xe) → Không vào READY',
                note: 'Vệ sinh bùn đất ở công tắc chân chống cạnh trước khi thay mới.'
              }
            ]
          },
          {
            id: 'self_learning',
            title: '7. Lưu ý IC zin (CAN-bus) & Dây học lệnh IC đa năng',
            desc: 'Khác biệt quan trọng giữa xe VinFast chạy ắc quy chì và xe dùng Pin LFP/Lithium.',
            wires: [
              {
                id: 'wire_vinfast_self_learning_trang_don_chi_co_khi_do',
                colorName: 'Trắng đơn (CHỈ có khi độ IC đa năng trên xe ắc quy)',
                hex: '#f1f5f9',
                function: 'Học lệnh chiều quay (chỉ áp dụng xe VinFast chạy ắc quy chì đã độ IC đa năng)',
                vomRange: 'Thao tác cắm / rút',
                normalSpec: 'Đảo đúng chiều tiến → RÚT HẲN RA',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'KHÔNG độ IC đa năng bừa bãi lên xe Pin LFP có CAN-bus!',
                note: 'CẢNH BÁO: Với xe VinFast còn bảo hành hoặc dùng Pin LFP có CAN-bus (Evo200, Feliz S, Klara S...): KHÔNG can thiệp BMS/CAN, chuyển trạm hãng! Tháo IC zin không có giao tiếp CAN pin sẽ tự ngắt nguồn.'
              }
            ]
          }
        ]
      },
      {
        id: 'scooter_common',
        name: 'Xe máy điện phổ thông',
        subtitle: 'Xmen, Vespa, Dibao, 133S (4–5 bình 20Ah: 48V / 60V)',
        systemVoltage: '48V (4 bình 20Ah) hoặc 60V (5 bình 20Ah) — IC 800W–1200W',
        generalNote: 'Dòng xe phổ biến nhất tại xưởng: hay dùng ngắt phanh mức cao (+12V chung đèn hậu), có nút 3 tốc độ (1–2–3), nút số lùi (R) và bộ chống trộm 5 dây. Dễ thay IC đa năng nếu chọn đúng công suất.',
        confidence: 'unverified',
        appliesTo: 'Xe máy điện phổ thông (Xmen, Vespa, Dibao, 133S)',
        source: 'Sổ tay tổng hợp xưởng (chờ đo xác minh — xem TODO_XAC_MINH.md)',
        clusters: [
          {
            id: 'main_power',
            title: '1. Cụm Nguồn chính (48V / 60V — Cốt vòng bắt ốc)',
            desc: 'Dây đồng tải lớn từ 4–5 bình 20Ah qua CB tổng loại DC xuống IC (tiết diện dây & định mức CB cần chọn/xác minh theo công suất động cơ — xem Bài 14).',
            wires: [
              {
                id: 'wire_scooter_common_main_power_do_to',
                colorName: 'Đỏ to',
                hex: '#dc2626',
                function: 'Dương nguồn tổng (+48V / +60V)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: '48V: 46–54V | 60V: 58–67V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                referenceNote: 'Tham khảo, tùy loại bình (chì thường / Graphene / LFP) và thời điểm đo sau sạc',
                faultSpec: '0V hoặc sụt dưới 42V (48V) / 52V (60V) khi tải',
                note: 'Rất hay bị nóng chảy ở đầu CB tổng nếu ốc siết lỏng.'
              },
              {
                id: 'wire_scooter_common_main_power_den_to',
                colorName: 'Đen to',
                hex: '#18181b',
                function: 'Âm nguồn tổng (GND)',
                vomRange: 'Ω Thông mạch',
                normalSpec: 'Thông mạch trực tiếp về cực (−) bộ bình',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Lỏng cốt gây sụt áp giả trên toàn xe',
                note: 'Nơi kẹp que Đen chuẩn khi đo tất cả các dây còn lại.'
              }
            ]
          },
          {
            id: 'ignition',
            title: '2. Dây Sau ổ khóa (Khóa cơ + Chống trộm remote)',
            desc: 'Đi từ ổ khóa cơ (hoặc từ bộ chống trộm khi bấm mở khóa không cần chìa) về IC.',
            wires: [
              {
                id: 'wire_scooter_common_ignition_cam_do_nho',
                colorName: 'Cam / Đỏ nhỏ',
                hex: '#f97316',
                function: 'Dương sau khóa (+48V / +60V)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: 'Tắt khóa: 0V | Bật ON: đủ áp bình',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V khi bật ON (hỏng ổ khóa cơ hoặc đứt cổ phốt)',
                note: 'Nếu mở bằng remote được nhưng chìa cơ không lên → Hỏng ổ khóa cơ.'
              }
            ]
          },
          {
            id: 'three_phase',
            title: '3. Cụm 3 Dây pha động cơ (Hộp chia sứ 3 ốc)',
            desc: 'Chịu dòng cao 35A–50A (động cơ 800W–1200W), rất dễ mô-ve nếu không bấm cốt chuẩn.',
            wires: [
              {
                id: 'wire_scooter_common_three_phase_vang_to',
                colorName: 'Vàng to',
                hex: '#eab308',
                function: 'Pha A động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: '3 cặp pha thông đều và gần bằng nhau (điện trở rất nhỏ — chập 2 que VOM lấy giá trị bù trước khi đo), không chạm vỏ trực tiếp',
                confidence: 'typical',
                appliesTo: 'Xe máy điện phổ thông (giá trị điện trở tuyệt đối tùy từng động cơ)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ — chập 2 que lấy giá trị bù; thang bíp không bắt được rò ẩm điện trở cao (cần thang MΩ / đồng hồ đo cách điện)',
                faultSpec: 'Đứt pha (OL), lệch hẳn 1 cặp, hoặc chảy đen đầu cốt hộp chia',
                note: 'Luôn dùng hộp chia sứ/nhựa chịu nhiệt có ốc siết chặt.'
              },
              {
                id: 'wire_scooter_common_three_phase_xanh_la_to',
                colorName: 'Xanh lá to',
                hex: '#22c55e',
                function: 'Pha B động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: 'Thông đều và gần bằng 2 pha còn lại (chênh rất ít sau khi trừ giá trị bù que đo)',
                confidence: 'typical',
                appliesTo: 'Xe máy điện phổ thông (giá trị điện trở tuyệt đối tùy từng động cơ)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ — chập 2 que lấy giá trị bù; đo rò ẩm cần thang MΩ / đồng hồ đo cách điện',
                faultSpec: 'Chập thẳng với nguồn IC (0Ω) → Chết MOSFET IC',
                note: 'Rút rời 3 dây pha khỏi hộp chia để kiểm tra bánh khựng.'
              },
              {
                id: 'wire_scooter_common_three_phase_xanh_duong_to',
                colorName: 'Xanh dương to',
                hex: '#2563eb',
                function: 'Pha C động cơ',
                vomRange: 'Ω 200Ω',
                normalSpec: 'Thông đều và gần bằng 2 pha còn lại (chênh rất ít sau khi trừ giá trị bù que đo)',
                confidence: 'typical',
                appliesTo: 'Xe máy điện phổ thông (giá trị điện trở tuyệt đối tùy từng động cơ)',
                source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
                referenceNote: 'Giá trị tuyệt đối tùy động cơ — chập 2 que lấy giá trị bù; đo rò ẩm cần thang MΩ / đồng hồ đo cách điện',
                faultSpec: 'Đứt ngay cổ trục bánh sau do thiếu long-đền chống xoay',
                note: 'Cắt bỏ đoạn đồng cháy xỉn trước khi bấm đầu cốt mới.'
              }
            ]
          },
          {
            id: 'hall_5',
            title: '4. Cụm 5 Dây mắt Hall (Giắc nhựa 5 hoặc 6 lỗ)',
            desc: 'Cấp tín hiệu đồng bộ cho động cơ 800W–1200W đề-pa khỏe không kêu rào.',
            wires: [
              {
                id: 'wire_scooter_common_hall_5_do_nho_den_nho',
                colorName: 'Đỏ nhỏ & Đen nhỏ',
                hex: '#ef4444',
                stripeHex: '#18181b',
                function: 'Nguồn nuôi +5V và Âm (GND) mắt Hall',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '4.3V – 5.0V ổn định',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: '0V hoặc tụt < 3.5V (chập Hall kéo mất 5V)',
                note: 'Dùng chung mạch 5V với tay ga.'
              },
              {
                id: 'wire_scooter_common_hall_5_vang_xanh_la_xanh_duong',
                colorName: 'Vàng / Xanh lá / Xanh dương nhỏ',
                hex: '#eab308',
                stripeHex: '#3b82f6',
                function: '3 dây tín hiệu Hall pha A – B – C',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Quay chậm bánh sau cả 3 dây nhảy đều 0V ↔ ~4.8V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Có dây đứng im 0V hoặc 5V mãi → Giật cục kêu gừ',
                note: 'Chỉ IC đa năng có chế độ không cảm biến (sensorless) mới chạy tạm được khi rút Hall; IC zin rút Hall có thể không chạy, giật mạnh hoặc ăn dòng cao — nên thay mắt Hall chuẩn.'
              }
            ]
          },
          {
            id: 'throttle_3',
            title: '5. Cụm 3 Dây tay ga (kèm bó dây 3 tốc độ & số lùi)',
            desc: 'Giắc tay ga chuẩn 3 dây; cùm phải thường đi kèm dây 3 tốc độ (1–2–3) và nút số lùi (R).',
            wires: [
              {
                id: 'wire_scooter_common_throttle_3_do_5v_den_gnd',
                colorName: 'Đỏ (+5V) & Đen (GND)',
                hex: '#ef4444',
                stripeHex: '#18181b',
                function: 'Nguồn nuôi cảm biến tay ga',
                vomRange: 'V⎓ DC 20V',
                normalSpec: '4.3V – 5.0V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt dây Đen làm áp tín hiệu vọt ~4.5V → Xe tự chạy!',
                note: 'Kiểm tra đứt dây Đen đầu tiên khi gặp xe tự quay bánh.'
              },
              {
                id: 'wire_scooter_common_throttle_3_xanh_la_tin_hieu_tay_ga',
                colorName: 'Xanh lá (Tín hiệu tay ga)',
                hex: '#22c55e',
                function: 'Tín hiệu ga 0.8V → 4.2V về IC',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả: 0.8V–1.0V | Hết ga: 3.6V–4.2V (tăng mượt)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứng im 0V hoặc nhảy đứt quãng khi vặn',
                note: 'Thử cắm tay ga sống dự phòng trực tiếp vào IC để chốt nhanh.'
              }
            ]
          },
          {
            id: 'brake_speed_reverse',
            title: '6. Ngắt phanh mức cao (+12V), 3 Tốc độ & Số lùi (R)',
            desc: 'Xmen, Vespa, Dibao hầu hết dùng phanh dương +12V đi chung dây đèn phanh sau.',
            wires: [
              {
                id: 'wire_scooter_common_brake_speed_reverse_tim_vang_soc_xanh_ngat_p',
                colorName: 'Tím / Vàng sọc xanh (Ngắt phanh +12V)',
                hex: '#a855f7',
                stripeHex: '#eab308',
                function: 'Tín hiệu ngắt phanh mức cao (+12V đèn hậu)',
                vomRange: 'V⎓ DC 20V',
                normalSpec: 'Thả phanh: 0V | Bóp phanh: +12V (đèn hậu sáng)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Luôn có +12V (kẹt công tắc phanh) → Xe mất ga hoàn toàn',
                note: 'Kiểm tra cả 2 công tắc tay phanh trái và phải.'
              },
              {
                id: 'wire_scooter_common_brake_speed_reverse_xam_xanh_duong_nau_3_toc',
                colorName: 'Xám / Xanh dương / Nâu (3 tốc độ & Số lùi R)',
                hex: '#6b7280',
                stripeHex: '#3b82f6',
                function: 'Kích mức thấp (nối xuống Âm GND) để đổi tốc độ 1–2–3 hoặc chạy lùi',
                vomRange: 'Ω Thông mạch (khi tắt khóa)',
                normalSpec: 'Gạt công tắc thông mạch về dây Đen (GND)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Công tắc ô-xy hóa không thông → Không chuyển tốc độ / không lùi',
                note: 'Dựng chân chống giữa khi thử số lùi và tốc độ cao.'
              }
            ]
          },
          {
            id: 'self_learning_alarm',
            title: '7. Dây học lệnh IC đa năng & Giắc chống trộm (2 + 3 dây)',
            desc: 'Cặp dây học lệnh trên IC thay thế và 2 giắc chống trộm rời cực hay gặp trên Xmen/Vespa.',
            wires: [
              {
                id: 'wire_scooter_common_self_learning_alarm_trang_don_hoc_lenh_ic_da',
                colorName: 'Trắng đơn (Học lệnh IC đa năng)',
                hex: '#f1f5f9',
                function: 'Đảo chiều quay và học góc pha khi thay IC đa năng',
                vomRange: 'Thao tác cắm / rút',
                normalSpec: 'Quay đúng chiều tiến 3–5 giây → BẮT BUỘC RÚT HẲN RA',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Quên rút → Tự quay bánh gây tai nạn',
                note: 'Quấn băng keo riêng từng đầu sau khi rút.'
              },
              {
                id: 'wire_scooter_common_self_learning_alarm_giac_chong_trom_do_den_n',
                colorName: 'Giắc chống trộm (Đỏ/Đen nguồn + Cam/Xanh/Xám tín hiệu)',
                hex: '#f97316',
                stripeHex: '#6b7280',
                function: 'Khóa bánh, báo động rung và mở khóa không chìa',
                vomRange: 'Rút giắc loại trừ',
                normalSpec: 'Rút hẳn giắc ra khỏi IC xe vẫn chạy bằng chìa cơ bình thường',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Chống trộm ẩm nước tự khóa cứng bánh hoặc hú còi liên tục',
                note: 'Cách xử lý nhanh nhất khi lỗi chống trộm: rút 2 giắc bộ chống trộm.'
              }
            ]
          }
        ]
      },
      {
        id: 'lithium_bms',
        name: 'Pin Lithium / LFP (BMS)',
        subtitle: 'Khối Pin Lithium-ion (3.7V/cell) & LFP (3.2V/cell) có mạch bảo vệ BMS',
        systemVoltage: '48V (13S Li-ion / 15–16S LFP) | 60V (16–17S Li-ion / 20S LFP) | 72V (20S Li-ion / 24S LFP)',
        generalNote: 'AN TOÀN SỐ 1: Pin Lithium/LFP xả dòng tức thời hàng trăm Ampe! TUYỆT ĐỐI không chạm chập cực, không dùng sạc ắc quy chì, và hiểu rõ vai trò mạch BMS trước khi kết luận hỏng pin.',
        confidence: 'unverified',
        appliesTo: 'Hệ thống Pin Lithium / LFP có mạch BMS',
        source: 'Sổ tay tổng hợp xưởng (chờ đo xác minh — xem TODO_XAC_MINH.md)',
        clusters: [
          {
            id: 'bms_main_discharge',
            title: '1. Cực Xả chính (B+ / P−) ra xe (Giắc Anderson / XT90 / Chống nước)',
            desc: 'Dương tổng (B+) đi trực tiếp từ đầu dương chuỗi cell; Âm tổng (P−) đi QUA mạch bảo vệ BMS.',
            wires: [
              {
                id: 'wire_lithium_bms_bms_main_discharge_do_to_b_duong_tong_khoi',
                colorName: 'Đỏ to (B+ Dương tổng khối pin)',
                hex: '#dc2626',
                function: 'Cực Dương xả chính cấp ra CB/xe',
                vomRange: 'V⎓ DC 200V',
                normalSpec: '48V: 44–54.6V | 60V: 55–67.2V | LFP 60V: 56–73V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                referenceNote: 'Tham khảo, tùy loại bình (chì thường / Graphene / LFP) và thời điểm đo sau sạc',
                faultSpec: 'Đo giữa B+ và P− ra 0V hoặc áp ảo rất thấp → BMS đang NGẮT BẢO VỆ!',
                note: 'B+ nối thẳng cực dương chuỗi cell nên luôn có điện áp cao — CẤM chạm vỏ sắt!'
              },
              {
                id: 'wire_lithium_bms_bms_main_discharge_den_xanh_duong_to_p_am_x',
                colorName: 'Đen / Xanh dương to (P− Âm xả sau BMS)',
                hex: '#18181b',
                stripeHex: '#2563eb',
                function: 'Cực Âm tổng đã qua dàn MOSFET ngắt bảo vệ của BMS',
                vomRange: 'V⎓ DC 200V',
                normalSpec: 'Áp (B+ tới P−) bằng đúng áp (B+ tới B−) khi BMS đang mở bình thường',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Áp (B+ tới B−) vẫn đủ 52V nhưng (B+ tới P−) = 0V → Mạch BMS đang khóa ngõ ra!',
                note: 'Phép so sánh B− (trước BMS) và P− (sau BMS) giúp tách bạch ngay chết cell hay khóa BMS.'
              }
            ]
          },
          {
            id: 'bms_charge_port',
            title: '2. Đường Sạc Pin (Cổng chung P− hoặc Cổng riêng C−)',
            desc: 'BMS cổng chung dùng chung dây P− cho sạc & xả; BMS cổng riêng có dây C− riêng (nhỏ hơn) cho đường sạc.',
            wires: [
              {
                id: 'wire_lithium_bms_bms_charge_port_do_sac_den_vang_c_am_sac',
                colorName: 'Đỏ sạc (+) & Đen/Vàng (C− Âm sạc BMS)',
                hex: '#ef4444',
                stripeHex: '#eab308',
                function: 'Đường nhận dòng nạp từ Sạc Lithium / LFP chuyên dụng',
                vomRange: 'V⎓ DC 200V',
                normalSpec: 'Sạc đúng chuẩn điện áp ngắt: Li-ion 48V(13S)=54.6V | 60V(16S)=67.2V | LFP 20S=73V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                referenceNote: 'Tham khảo, tùy loại bình (chì thường / Graphene / LFP) và thời điểm đo sau sạc',
                faultSpec: 'Cắm nhầm sạc ắc quy chì (áp đẩy cao/khử sunfat) → Hỏng BMS, phồng nổ cell!',
                note: 'Luôn đọc đúng nhãn điện áp sạc (vd 54.6V / 67.2V / 73V) in trên vỏ pin và cục sạc.'
              }
            ]
          },
          {
            id: 'bms_balance_wires',
            title: '3. Bó dây cân bằng cell (Giắc trắng nhỏ B0 → Bn)',
            desc: 'Gồm 1 dây Đen (B0) nối cực âm đầu tiên và lần lượt các dây Đỏ/Trắng (B1, B2... Bn) nối vào từng mối nối giữa các chuỗi cell để BMS đo áp từng hàng.',
            wires: [
              {
                id: 'wire_lithium_bms_bms_balance_wires_den_b0_bo_day_do_trang_b',
                colorName: 'Đen (B0) + Bó dây Đỏ/Trắng (B1 → Bn)',
                hex: '#f8fafc',
                stripeHex: '#ef4444',
                function: 'Đo giám sát điện áp từng chuỗi cell & cân bằng áp giữa các hàng pin',
                vomRange: 'V⎓ DC 20V (Đo từng cặp chân kề nhau)',
                normalSpec: 'Li-ion: mỗi chuỗi 3.5V–4.2V | LFP: mỗi chuỗi 3.0V–3.65V (chênh giữa các chuỗi < 0.05V)',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Có 1 chuỗi tụt < 2.5V hoặc lệch > 0.3V → BMS lập tức khóa sạc/xả bảo vệ!',
                note: 'Khi thay BMS mới PHẢI rút giắc cân bằng ra trước, đo thứ tự tăng dần từ B0→Bn đúng rồi mới cắm vào bo BMS!'
              }
            ]
          },
          {
            id: 'bms_ntc_temp',
            title: '4. Dây cảm biến nhiệt độ (NTC — thường 2 dây Đen mảnh)',
            desc: 'Đầu dò nhiệt dán trực tiếp lên thân khối cell giúp BMS tự cắt khi pin quá nóng (>60°C).',
            wires: [
              {
                id: 'wire_lithium_bms_bms_ntc_temp_cap_day_den_manh_co_dau',
                colorName: 'Cặp dây Đen mảnh có đầu cảm biến giọt nước',
                hex: '#334155',
                function: 'Báo nhiệt độ khối pin về mạch BMS',
                vomRange: 'Ω 20kΩ (thường NTC 10kΩ ở 25°C)',
                normalSpec: 'Ở nhiệt độ phòng (~25°C) đo được khoảng 8kΩ – 12kΩ',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Đứt dây (OL) hoặc chập (0Ω) → BMS báo lỗi quá nhiệt và khóa pin không cho chạy/sạc',
                note: 'Kiểm tra kỹ đầu cảm biến NTC nếu pin nguội lạnh mà BMS vẫn báo lỗi nhiệt độ.'
              }
            ]
          },
          {
            id: 'bms_can_wake',
            title: '5. Giắc giao tiếp CAN / RS485 & Dây kích mở nguồn (VinFast / Pin thông minh)',
            desc: 'Truyền % pin chính xác lên màn hình và nhận lệnh mở nguồn từ ổ khóa/MCU.',
            wires: [
              {
                id: 'wire_lithium_bms_bms_can_wake_xanh_duong_trang_cap_day',
                colorName: 'Xanh dương / Trắng (Cặp dây xoắn CAN-H / CAN-L)',
                hex: '#3b82f6',
                stripeHex: '#ffffff',
                function: 'Giao tiếp dữ liệu giữa Pin (BMS) – IC (MCU) – Đồng hồ (HMI)',
                vomRange: 'V⎓ DC 20V / Kiểm tra giắc sạch khô',
                normalSpec: 'Chân giắc sạch không ô-xy hóa; điện áp trung bình ~2.0V–3.0V khi bật khóa',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Lỏng/ẩm chân CAN → Xe báo lỗi ECU/Pin, không báo % pin hoặc khóa ga không chạy',
                note: 'Với xe VinFast còn bảo hành hoặc pin LFP có CAN-bus: KHÔNG can thiệp BMS/CAN, chuyển trạm hãng! Không cắt nối tùy tiện cặp dây xoắn CAN.'
              }
            ]
          },
          {
            id: 'bms_chemistry',
            title: '6. Phân biệt nhanh 2 hệ Pin phổ biến (Li-ion 3.7V vs LFP 3.2V)',
            desc: 'Sai hệ pin sẽ dẫn đến chọn sai sạc và sai mạch BMS bảo vệ.',
            wires: [
              {
                id: 'wire_lithium_bms_bms_chemistry_he_li_ion_nmc_danh_dinh',
                colorName: 'Hệ Li-ion / NMC (Danh định 3.7V • Đầy 4.2V • Cắt 2.8V)',
                hex: '#f59e0b',
                function: 'Nhẹ, gọn (hay gặp trên pin độ, xe đạp điện pin rời, Klara đời đầu)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: '48V (13S): đầy 54.6V | 60V (16S): đầy 67.2V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                referenceNote: 'Tham khảo, tùy loại bình (chì thường / Graphene / LFP) và thời điểm đo sau sạc',
                faultSpec: 'Quá áp >4.25V/cell cực dễ gây phồng cháy nổ!',
                note: 'Bắt buộc dùng đúng mạch BMS hệ 3.7V và sạc đúng số S.'
              },
              {
                id: 'wire_lithium_bms_bms_chemistry_he_lfp_lifepo4_danh_dinh',
                colorName: 'Hệ LFP / LiFePO4 (Danh định 3.2V • Đầy 3.65V • Cắt 2.5V)',
                hex: '#10b981',
                function: 'Siêu bền & an toàn cháy nổ cao (VinFast Evo200, Feliz S, Klara S 2022+)',
                vomRange: 'V⎓ DC 200V',
                normalSpec: '48V (15–16S): đầy ~54.8–58.4V | 60–64V (20S): đầy 73.0V',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                referenceNote: 'Tham khảo, tùy loại bình (chì thường / Graphene / LFP) và thời điểm đo sau sạc',
                faultSpec: 'Không dùng chung BMS hay cục sạc của hệ Li-ion 3.7V!',
                note: 'Độ bền 2000+ chu kỳ sạc nhưng rất nhạy với lệch áp nếu không có cân bằng chủ động.'
              }
            ]
          },
          {
            id: 'bms_safety_rules',
            title: '7. Quy tắc an toàn bắt buộc khi thao tác Pin Lithium tại xưởng',
            desc: '4 nguyên tắc bảo vệ bản thân và cửa hàng khỏi sự cố cháy nổ pin.',
            wires: [
              {
                id: 'wire_lithium_bms_bms_safety_rules_canh_bao_do_khong_cham_c',
                colorName: 'Cảnh báo Đỏ — Không chạm chập / Không câu tắt BMS',
                hex: '#ef4444',
                function: 'Phòng chống tia lửa dòng cao & cháy nổ nhiệt (Thermal Runaway)',
                vomRange: 'Kiểm tra an toàn trước khi đụng tay',
                normalSpec: 'Bàn thao tác khô ráo, dụng cụ bọc cách điện, để xa máy hàn/máy mài',
                confidence: 'unverified',
                appliesTo: 'Theo nhóm xe đang chọn (màu dây có thể khác tùy đời xe)',
                source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
                faultSpec: 'Chập cực bằng cờ-lê, chọc vật nhọn vào cell, hoặc cắm sạc ắc quy chì',
                note: 'Nếu phát hiện khối pin phồng to, nóng rát hoặc có mùi ngọt/khét lạ: lập tức ngắt sạc và đưa ra khu vực thông thoáng, cách ly vật dễ cháy!'
              }
            ]
          }
        ]
      }
    ],

    // =========================================================================
    // BẢNG TRA NHANH 1: THÔNG SỐ ẮC QUY & BỘ SẠC CHUẨN (48V / 60V / 72V)
    // =========================================================================
    batteryChargerSpecs: [
      {
        id: 'batt_spec_48v_12ah',
        type: '48V – 12Ah',
        vehicles: 'Xe đạp điện (Asama, Nijia, Hitasa, Martin 107)',
        batteryCount: '4 bình (12V-12Ah)',
        fullVoltage: 'Vừa sạc xong: ~54.0–55.2V | Nghỉ vài giờ: ~50.8–52.4V',
        cutoffVoltage: '~42.0V',
        chargerOutput: '55.5V – 59.0V (1.8A–2A)',
        confidence: 'unverified',
        appliesTo: 'Ắc quy chì kín khí / Graphene (không áp dụng cho Pin Lithium/LFP)',
        source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
        referenceNote: 'Tách rõ 2 trạng thái: vừa sạc xong (áp bề mặt cao hơn) vs nghỉ sau vài giờ (áp ổn định). Quy ước màu đèn sạc khác nhau giữa các hãng — không kết luận chỉ từ màu đèn.'
      },
      {
        id: 'batt_spec_48v_20ah',
        type: '48V – 20Ah',
        vehicles: 'Xe đạp điện lớn (133S, Giant, M133)',
        batteryCount: '4 bình (12V-20Ah)',
        fullVoltage: 'Vừa sạc xong: ~54.0–55.2V | Nghỉ vài giờ: ~50.8–52.4V',
        cutoffVoltage: '~42.0V',
        chargerOutput: '55.5V – 59.2V (2.5A–3A)',
        confidence: 'unverified',
        appliesTo: 'Ắc quy chì kín khí / Graphene (không áp dụng cho Pin Lithium/LFP)',
        source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
        referenceNote: 'Tách rõ 2 trạng thái: vừa sạc xong (áp bề mặt cao hơn) vs nghỉ sau vài giờ (áp ổn định). Quy ước màu đèn sạc khác nhau giữa các hãng — không kết luận chỉ từ màu đèn.'
      },
      {
        id: 'batt_spec_60v_20ah',
        type: '60V – 20Ah',
        vehicles: 'Xe máy điện (Xmen, Vespa, Dibao, YADEA 5 bình, Klara ắc quy)',
        batteryCount: '5 bình (12V-20Ah)',
        fullVoltage: 'Vừa sạc xong: ~67.5–69.0V | Nghỉ vài giờ: ~63.5–65.5V',
        cutoffVoltage: '~52.5V',
        chargerOutput: '69.5V – 73.8V (2.5A–3A)',
        confidence: 'unverified',
        appliesTo: 'Ắc quy chì kín khí / Graphene (không áp dụng cho Pin Lithium/LFP)',
        source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
        referenceNote: 'Tách rõ 2 trạng thái: vừa sạc xong (áp bề mặt cao hơn) vs nghỉ sau vài giờ (áp ổn định). Quy ước màu đèn sạc khác nhau giữa các hãng — không kết luận chỉ từ màu đèn.'
      },
      {
        id: 'batt_spec_72v_20ah',
        type: '72V – 20Ah',
        vehicles: 'Xe máy điện công suất lớn (YADEA 6 bình, Xmen độ 72V)',
        batteryCount: '6 bình (12V-20Ah)',
        fullVoltage: 'Vừa sạc xong: ~81.0–82.8V | Nghỉ vài giờ: ~76.2–78.6V',
        cutoffVoltage: '~63.0V',
        chargerOutput: '83.5V – 88.5V (2.5A–3A)',
        confidence: 'unverified',
        appliesTo: 'Ắc quy chì kín khí / Graphene (không áp dụng cho Pin Lithium/LFP)',
        source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
        referenceNote: 'Tách rõ 2 trạng thái: vừa sạc xong (áp bề mặt cao hơn) vs nghỉ sau vài giờ (áp ổn định). Quy ước màu đèn sạc khác nhau giữa các hãng — không kết luận chỉ từ màu đèn.'
      }
    ],

    // =========================================================================
    // BẢNG TRA NHANH 2: MÃ LỖI, BIỂU TƯỢNG ĐỒNG HỒ & SỐ NHÁY ĐÈN IC
    // =========================================================================
    dashboardErrorCodes: [
      {
        id: 'err_code_p',
        symbol: 'P',
        name: 'Chữ P (Parking) trên đồng hồ',
        appliesTo: 'YADEA, VinFast, xe máy điện đời mới',
        meaning: 'Chế độ khóa ga an toàn khi đỗ xe (KHÔNG phải hỏng xe!).',
        firstCheck: 'Gạt hết chân chống cạnh lên + bấm nút P (hoặc bóp thả tay phanh 1 lần) cho hiện READY.',
        confidence: 'unverified',
        source: 'Tổng hợp tham khảo ban đầu — chờ xác minh tại tiệm (TODO_XAC_MINH.md)',
        referenceNote: 'Tham khảo, tùy loại đồng hồ & từng đời xe YADEA / VinFast'
      },
      {
        id: 'err_code_tay_ga',
        symbol: 'TAY GA',
        name: 'Biểu tượng Hình Tay ga',
        appliesTo: 'YADEA, VinFast, đồng hồ điện tử',
        meaning: 'Tín hiệu tay ga bất thường (thả ga >1.2V, đứt dây Đen/Đỏ tay ga, hoặc đang vặn ga lúc bật khóa).',
        firstCheck: 'Thả hẳn tay ga rồi tắt mở lại khóa; đo VOM DC 20V giắc 3 dây tay ga (0.8V → 4.2V).',
        confidence: 'unverified',
        source: 'Tổng hợp tham khảo ban đầu — chờ xác minh tại tiệm (TODO_XAC_MINH.md)',
        referenceNote: 'Tham khảo, tùy loại đồng hồ & từng đời xe YADEA / VinFast'
      },
      {
        id: 'err_code_m_dong_co',
        symbol: 'M / ĐỘNG CƠ',
        name: 'Chữ M hoặc Hình Mô-tơ / Động cơ',
        appliesTo: 'YADEA, VinFast, đồng hồ điện tử',
        meaning: 'Lỗi cảm biến Mắt Hall trong bánh sau hoặc nước mưa làm ẩm giắc 5 dây Hall dưới gầm.',
        firstCheck: 'Rút xì khô giắc 5 dây Hall trước; đo DC 20V quay chậm bánh xem cả 3 dây Vàng/Lá/Dương có nhảy 0V↔4.8V không.',
        confidence: 'unverified',
        source: 'Tổng hợp tham khảo ban đầu — chờ xác minh tại tiệm (TODO_XAC_MINH.md)',
        referenceNote: 'Tham khảo, tùy loại đồng hồ & từng đời xe YADEA / VinFast'
      },
      {
        id: 'err_code_co_le_ecu',
        symbol: 'CỜ LÊ / ECU',
        name: 'Hình Cờ lê, Chữ ECU hoặc Biểu tượng IC',
        appliesTo: 'YADEA, VinFast, xe dùng IC giao tiếp',
        meaning: 'Lỗi IC điều tốc (MCU), mất tín hiệu dây truyền đồng hồ (SIF/CAN), hoặc chập MOSFET.',
        firstCheck: 'Tắt CB 20 giây reset, vệ sinh giắc SIF/CAN, rút 3 dây pha kiểm tra chập IC. Riêng VinFast còn bảo hành / pin LFP có CAN-bus: KHÔNG can thiệp BMS/CAN, chuyển trạm hãng!',
        confidence: 'unverified',
        source: 'Tổng hợp tham khảo ban đầu — chờ xác minh tại tiệm (TODO_XAC_MINH.md)',
        referenceNote: 'Tham khảo, tùy loại đồng hồ & từng đời xe YADEA / VinFast'
      },
      {
        id: 'err_code_binh_nhay',
        symbol: 'BÌNH NHÁY',
        name: 'Biểu tượng Bình ắc quy / Pin nhấp nháy đỏ',
        appliesTo: 'Mọi xe đồng hồ điện tử',
        meaning: 'Điện áp bộ bình/pin tụt chạm ngưỡng cắt thấp (42V/52.5V/63V) hoặc pin quá nóng/BMS cảnh báo.',
        firstCheck: 'Đo tải bộ bình (DC 200V) xem có bình chai sụt áp hay cọc bình lỏng mô-ve không.',
        confidence: 'unverified',
        source: 'Tổng hợp tham khảo ban đầu — chờ xác minh tại tiệm (TODO_XAC_MINH.md)',
        referenceNote: 'Tham khảo, tùy loại đồng hồ & từng đời xe YADEA / VinFast'
      },
      {
        id: 'err_code_den_ic_nhay',
        symbol: 'ĐÈN IC NHÁY',
        name: 'Số lần nháy đèn LED đỏ trên thân IC (CHỈ THAM KHẢO — tùy hãng IC)',
        appliesTo: 'IC có đèn LED báo lỗi (mã nháy khác nhau theo hãng IC)',
        meaning: 'MÃ NHÁY KHÁC NHAU THEO HÃNG IC, chỉ tham khảo khi đúng loại IC có tài liệu! Ví dụ 1 quy ước phổ thông: 1 nháy: Quá dòng/chập pha • 2 nháy: Quá áp/thấp áp bình • 3 nháy: Mắt Hall • 4 nháy: Tay ga • 5 nháy: Ngắt phanh / MOSFET.',
        firstCheck: 'Đếm số nhịp nháy lặp lại giữa các khoảng nghỉ dài, đối chiếu tài liệu đúng mã IC đó rồi đo VOM xác minh từng cụm (không thay linh kiện chỉ theo số nháy).',
        confidence: 'unverified',
        source: 'Kiến thức chung - cần đo xác minh theo từng hãng IC tại tiệm (TODO_XAC_MINH.md)',
        referenceNote: 'Mã nháy khác nhau theo hãng IC, chỉ tham khảo khi đúng loại IC có tài liệu (chưa kiểm chứng tại tiệm)'
      }
    ]
  };
})();
