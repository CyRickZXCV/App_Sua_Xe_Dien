(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Data = window.App.Data || {};

  // ===========================================================================
  // MEDIA MANIFEST — KHO ẢNH CHỤP THỰC TẾ TẠI XƯỞNG (Hồng Sơn & Xuân Nguyệt)
  // Quy tắc:
  // - KHÔNG dùng ảnh AI để minh họa màu dây, chân giắc, vị trí que đo.
  // - Khi chưa có ảnh thật (available: false), UI hiển thị khung placeholder
  //   "Chờ ảnh thực tế — chụp theo hướng dẫn" (0 lỗi 404).
  // - Lớp chú thích SVG (annotations) dùng tọa độ chuẩn trên khung 1000x600
  //   để tách hoàn toàn khỏi code trong modules/*.js.
  // ===========================================================================
  window.App.Data.media = [
    {
      id: 'photo_vom_sockets',
      priority: 'P1',
      order: 1,
      file: 'assets/photos/01_vom_com_voma.jpg',
      available: false,
      title: 'Cách cắm que VOM đúng lỗ COM & VΩmA',
      caption: 'Đồng hồ VOM số tại tiệm: que Đen luôn cắm lỗ COM, que Đỏ cắm lỗ VΩmA; tuyệt đối không cắm nhầm lỗ 10A khi đo điện áp bình.',
      alt: 'Ảnh thực tế đồng hồ VOM cắm đúng que Đen vào lỗ COM và que Đỏ vào lỗ VΩmA, vặn thang DC 200V',
      vehicle: 'Dùng chung mọi dòng xe điện (48V / 60V / 72V)',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_02_vom'],
      relatedDiagrams: ['vom_sockets'],
      shootGuide: {
        angle: 'Chụp thẳng góc 90° từ trên xuống mặt đồng hồ VOM đang đặt trên bàn sửa xe.',
        lighting: 'Ánh sáng rõ, tránh chói màn hình LCD; chụp ngang (tỉ lệ 4:3 hoặc 16:9).',
        checklist: [
          'Nhìn rõ cả 3 lỗ cắm dưới đáy đồng hồ: 10A, VΩmA và COM',
          'Que Đen đã cắm vào lỗ COM, que Đỏ đã cắm vào lỗ VΩmA (lỗ 10A để trống)',
          'Núm vặn đang chỉ đúng vạch DC 200V (V⎓)'
        ]
      },
      annotations: [
        { num: 1, x: 240, y: 120, targetX: 430, targetY: 255, label: 'Núm vặn chỉ đúng thang DC 200V (V⎓)', color: '#0284c7' },
        { num: 2, x: 200, y: 470, targetX: 380, targetY: 490, label: 'Lỗ 10A — BỎ TRỐNG (Cấm cắm khi đo áp bình!)', color: '#dc2626' },
        { num: 3, x: 520, y: 530, targetX: 500, targetY: 490, label: 'Lỗ VΩmA — Cắm QUE ĐỎ', color: '#dc2626' },
        { num: 4, x: 760, y: 500, targetX: 620, targetY: 490, label: 'Lỗ COM — Cắm QUE ĐEN cố định', color: '#334155' }
      ]
    },
    {
      id: 'photo_throttle_3pin',
      priority: 'P1',
      order: 2,
      file: 'assets/photos/02_giac_tay_ga_3day.jpg',
      available: false,
      title: 'Vị trí đặt que đo trên giắc tay ga 3 dây',
      caption: 'Đo từ mặt lưng giắc tay ga 3 dây khi đang cắm liền mạch: que Đen đặt vào chân dây Đen (Mass), que Đỏ chọc vào chân dây tín hiệu (thường Xanh lá/Trắng) để theo dõi áp 0.8V → 4.2V.',
      alt: 'Ảnh thực tế giắc tay ga 3 dây và vị trí chọc que Đen, que Đỏ VOM từ lưng giắc',
      vehicle: 'Xe đạp điện 48V (133S, Nijia, Asama) / Xe máy điện phổ thông',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_04_throttle'],
      relatedDiagrams: ['throttle_3pin'],
      shootGuide: {
        angle: 'Chụp cận cảnh (cách 15–20cm) từ phía lưng giắc 3 dây tay ga đang cắm vào bó dây sườn.',
        lighting: 'Đủ sáng để phân biệt rõ 3 màu dây (Đỏ, Đen, Xanh lá/Trắng) đi vào lưng giắc.',
        checklist: [
          'Tách gọn giắc 3 dây tay ga ra nền sáng hoặc khăn sạch để không lẫn bó dây khác',
          'Đặt sẵn đầu que Đen chạm lưng chân dây Đen, đầu que Đỏ chạm lưng chân dây Tín hiệu',
          'Lộ rõ cả 3 màu dây trên giắc đực và giắc cái'
        ]
      },
      annotations: [
        { num: 1, x: 220, y: 120, targetX: 420, targetY: 220, label: 'Dây Đỏ (+5V nuôi tay ga)', color: '#dc2626' },
        { num: 2, x: 220, y: 300, targetX: 420, targetY: 300, label: 'Dây Đen (Mass) — Đặt QUE ĐEN cố định', color: '#334155' },
        { num: 3, x: 220, y: 470, targetX: 420, targetY: 380, label: 'Dây Tín hiệu — Chọc QUE ĐỎ đọc 0.8V → 4.2V', color: '#15803d' }
      ]
    },
    {
      id: 'photo_hall_5pin',
      priority: 'P1',
      order: 3,
      file: 'assets/photos/03_giac_hall_5day.jpg',
      available: false,
      title: 'Giắc cảm biến mắt Hall 5 dây động cơ',
      caption: 'Giắc nhựa trắng 5 chân nối từ động cơ bánh sau lên IC gồm 2 dây nguồn (+5V Đỏ, Mass Đen) và 3 dây tín hiệu Hall (Vàng, Xanh lá, Xanh dương).',
      alt: 'Ảnh thực tế giắc cảm biến mắt Hall 5 dây nối từ bánh sau lên IC xe điện',
      vehicle: 'Xe đạp điện 48V / Xe máy điện phổ thông (Xmen, Vespa, 133S)',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_05_hall_phase'],
      relatedDiagrams: ['hall_5pin'],
      shootGuide: {
        angle: 'Chụp cận cảnh chính diện lưng giắc 5 dây trắng để thấy thứ tự cả 5 sợi nhỏ.',
        lighting: 'Chụp nơi sáng rõ, lau sạch bụi bùn bám trên vỏ dây để phân biệt Vàng / Xanh lá / Xanh dương.',
        checklist: [
          'Nhìn rõ đủ 5 sợi dây nhỏ đi vào cùng 1 giắc 5 chân (Đỏ, Đen, Vàng, Xanh lá, Xanh dương)',
          'Giắc vẫn đang cắm liền mạch (trạng thái đo nguồn +5V và đo xung khi quay bánh)',
          'Thấy rõ ngàm khóa giắc để thợ mới biết cách bóp mở không giật đứt dây'
        ]
      },
      annotations: [
        { num: 1, x: 200, y: 120, targetX: 430, targetY: 200, label: 'Dây Đỏ (+5V) & Đen (Mass) nuôi 3 mắt Hall', color: '#dc2626' },
        { num: 2, x: 760, y: 180, targetX: 560, targetY: 300, label: '3 dây tín hiệu Vàng / Xanh lá / Xanh dương (0V ↔ 4.8V)', color: '#0284c7' },
        { num: 3, x: 500, y: 500, targetX: 500, targetY: 390, label: 'Chọc que đo từ mặt lưng giắc (không tách rộng lỗ chân đồng)', color: '#d97706' }
      ]
    },
    {
      id: 'photo_phase_box',
      priority: 'P1',
      order: 4,
      file: 'assets/photos/04_hop_chia_3pha.jpg',
      available: false,
      title: 'Hộp chia 3 dây pha động cơ (3 ốc siết cốt)',
      caption: 'Hộp nối 3 dây pha to từ IC xuống động cơ bánh sau (Vàng – Xanh lá – Xanh dương). Tắt CB tổng trước khi nới 3 ốc này để thử chập IC hoặc đo điện trở 3 pha.',
      alt: 'Ảnh thực tế hộp chia 3 dây pha động cơ xe điện với 3 ốc siết đầu cốt Vàng, Xanh lá, Xanh dương',
      vehicle: 'Xe đạp điện 48V / Xe máy điện YADEA, Xmen, Vespa, 133S',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_05_hall_phase', 'lesson_09_water_wiring_joint'],
      relatedDiagrams: ['phase_3wire'],
      shootGuide: {
        angle: 'Mở nắp nhựa hộp chia pha, chụp thẳng từ trên xuống thấy rõ cả 3 cọc ốc đồng và 3 đầu cốt dây to.',
        lighting: 'Bật đèn bàn/flash nhẹ để nhìn rõ màu ống bọc và tình trạng ốc có bị cháy đen mô-ve hay không.',
        checklist: [
          'Đã mở nắp nhựa che hộp chia pha 3 cực',
          'Thấy rõ 3 dây to từ IC vào và 3 dây to đi xuống bánh sau (Vàng, Xanh lá, Xanh dương)',
          'Nhìn rõ 3 con ốc siết cốt và vách ngăn nhựa giữa các pha'
        ]
      },
      annotations: [
        { num: 1, x: 240, y: 130, targetX: 350, targetY: 280, label: 'Cọc pha Vàng (Pha A) — Siết chặt chống mô-ve', color: '#ca8a04' },
        { num: 2, x: 500, y: 110, targetX: 500, targetY: 280, label: 'Cọc pha Xanh lá (Pha B)', color: '#15803d' },
        { num: 3, x: 760, y: 130, targetX: 650, targetY: 280, label: 'Cọc pha Xanh dương (Pha C)', color: '#1d4ed8' },
        { num: 4, x: 500, y: 500, targetX: 500, targetY: 380, label: 'Tháo rời 3 đầu dây phía IC khi thử đẩy nặng bánh', color: '#dc2626' }
      ]
    },
    {
      id: 'photo_battery_cb',
      priority: 'P1',
      order: 5,
      file: 'assets/photos/05_cuc_binh_cb_tong.jpg',
      available: false,
      title: 'Cực dương (+), âm (-) tổng bộ bình và CB tổng',
      caption: 'Toàn cảnh bộ bình ắc quy nối tiếp (4–5 bình 12V) chỉ rõ dây Đỏ dương tổng đi qua CB tổng (Aptomat) và dây Đen âm tổng.',
      alt: 'Ảnh thực tế bộ bình ắc quy xe điện nối tiếp chỉ rõ cực dương tổng, cực âm tổng và CB Aptomat',
      vehicle: 'Xe đạp điện 48V (4 bình) / Xe máy điện 60V (5 bình)',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_03_battery_charger', 'lesson_07_load_test_lithium'],
      relatedDiagrams: ['battery_pack', 'fuse_cb'],
      shootGuide: {
        angle: 'Mở nắp hộc bình dưới sàn hoặc cốp yên, chụp góc cao bao quát toàn bộ các bình + CB tổng trong cùng 1 khung hình.',
        lighting: 'Ánh sáng đều, đảm bảo thấy rõ dấu (+) đỏ / (-) đen trên vỏ bình và ký hiệu ON/OFF trên CB tổng.',
        checklist: [
          'Nhìn rõ toàn bộ các dây cầu nối tiếp từ (+) bình này sang (-) bình kia',
          'Thấy rõ 2 dây tổng đi lên xe: dây Đỏ dương tổng đi qua CB tổng, dây Đen âm tổng',
          'Nhìn rõ công tắc gạt CB tổng (Aptomat) ở vị trí dễ nhận diện'
        ]
      },
      annotations: [
        { num: 1, x: 220, y: 120, targetX: 300, targetY: 230, label: 'Cực DƯƠNG (+) tổng (Dây Đỏ to) đi lên CB', color: '#dc2626' },
        { num: 2, x: 500, y: 110, targetX: 500, targetY: 220, label: 'CB tổng (Aptomat) — Luôn gạt OFF trước khi tháo dây', color: '#0284c7' },
        { num: 3, x: 780, y: 130, targetX: 700, targetY: 240, label: 'Cực ÂM (−) tổng (Dây Đen to)', color: '#334155' },
        { num: 4, x: 500, y: 500, targetX: 500, targetY: 360, label: 'Các dây cầu nối tiếp (+ nối −) giữa các bình', color: '#d97706' }
      ]
    },
    {
      id: 'photo_converter_12v',
      priority: 'P1',
      order: 6,
      file: 'assets/photos/06_bo_day_doi_nguon_12v.jpg',
      available: false,
      title: 'Bó dây cục đổi nguồn hạ áp 12V (DC-DC)',
      caption: 'Cục nhôm đổi nguồn hạ áp từ 48V/60V/72V xuống 12V nuôi đèn, còi, xi nhan với đúng 3 dây chuẩn: Đỏ (vào 48V–72V), Đen (Mass chung), Vàng (ra +12V).',
      alt: 'Ảnh thực tế cục đổi nguồn hạ áp 12V xe điện với giắc 3 dây Đỏ, Đen, Vàng',
      vehicle: 'Xe đạp điện 48V / Xe máy điện YADEA, Xmen, Vespa, 133S',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_06_converter_12v'],
      relatedDiagrams: ['converter_12v'],
      shootGuide: {
        angle: 'Tháo nhẹ hoặc kéo cục đổi nguồn nhôm 3 dây ra vị trí thoáng, chụp cận cảnh cả thân cục nhôm có in tem thông số và giắc 3 dây Đỏ–Đen–Vàng.',
        lighting: 'Ánh sáng rõ, tránh chói tem dán trên thân cục đổi nguồn.',
        checklist: [
          'Nhìn rõ vỏ nhôm chữ nhật nhỏ và tem ghi điện áp vào/ra (ví dụ: 36V–72V → 12V 10A)',
          'Nhìn rõ đủ 3 sợi dây ra khỏi cục đổi nguồn: Đỏ, Đen và Vàng (hoặc Cam)',
          'Thấy rõ giắc cắm 3 chân nối vào bó dây sườn để thợ mới biết điểm chọc que đo'
        ]
      },
      annotations: [
        { num: 1, x: 240, y: 130, targetX: 350, targetY: 260, label: 'Thân cục đổi nguồn nhôm (hạ áp xuống 12V)', color: '#0284c7' },
        { num: 2, x: 740, y: 160, targetX: 580, targetY: 230, label: 'Dây Đỏ: Nguồn vào 48V–72V (đo thang DC 200V)', color: '#dc2626' },
        { num: 3, x: 740, y: 310, targetX: 580, targetY: 300, label: 'Dây Đen: Mass chung — Đặt QUE ĐEN cố định', color: '#334155' },
        { num: 4, x: 740, y: 460, targetX: 580, targetY: 370, label: 'Dây Vàng: Đầu ra +12V nuôi đèn/còi (đo DC 20V)', color: '#ca8a04' }
      ]
    },
    {
      id: 'photo_toolkit',
      priority: 'P2',
      order: 7,
      file: 'assets/photos/07_bo_do_nghe_co_ban.jpg',
      available: false,
      title: 'Bộ đồ nghề điện cơ bản trên bàn sửa xe',
      caption: 'Các món tối thiểu cho thợ mới: đồng hồ VOM số, kìm bấm cốt, cờ-lê tháo ốc trục bánh sau, mỏ hàn thiếc, băng keo điện & ống gen co nhiệt.',
      alt: 'Ảnh thực tế bộ đồ nghề sửa xe điện cơ bản xếp gọn trên bàn tại xưởng',
      vehicle: 'Dùng chung toàn xưởng',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_01_toolkit'],
      relatedDiagrams: [],
      shootGuide: {
        angle: 'Xếp 6–8 món đồ nghề cơ bản ngay ngắn trên bàn phẳng, chụp thẳng từ trên xuống.',
        lighting: 'Ánh sáng đều, phông bàn gọn sạch.',
        checklist: [
          'Có đồng hồ VOM số + cặp que đo',
          'Có kìm tuốt/bấm cốt, tua-vít, cờ-lê 17–21mm, băng keo điện & ống gen co nhiệt'
        ]
      },
      annotations: []
    },
    {
      id: 'photo_ic_universal',
      priority: 'P2',
      order: 8,
      file: 'assets/photos/08_ic_da_nang_cac_cum_day.jpg',
      available: false,
      title: 'Các bó dây thực tế trên IC đa năng trước khi đấu',
      caption: 'Trải rộng các bó dây trên 1 cục IC đa năng mới: nguồn chính 2 dây to, dây sau khóa, 3 dây pha, tay ga 3 dây, 2 dây trắng học lệnh và giắc 5 dây Hall.',
      alt: 'Ảnh thực tế cục IC đa năng xe điện trải tách rõ từng bó dây trên bàn',
      vehicle: 'IC đa năng 48V–60V (350W–1000W)',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_08_universal_ic'],
      relatedDiagrams: [],
      shootGuide: {
        angle: 'Đặt cục IC đa năng mới trên nền trắng/sáng, tách rời từng bó dây theo hình nan quạt rồi chụp thẳng từ trên xuống.',
        lighting: 'Rõ màu toàn bộ giắc và chữ in trên nhãn giấy dán từng bó dây (nếu có).',
        checklist: [
          'Tách rõ 6 nhóm dây: Nguồn to, Dây sau khóa, 3 dây pha, Tay ga 3 dây, 2 dây trắng học lệnh, Hall 5 dây'
        ]
      },
      annotations: []
    },
    {
      id: 'photo_wire_joint',
      priority: 'P2',
      order: 9,
      file: 'assets/photos/09_moi_noi_bam_cot_gen_nhiet.jpg',
      available: false,
      title: 'Mối nối dây tải lớn bấm cốt / hàn thiếc bọc gen co nhiệt',
      caption: 'So sánh mối nối chuẩn (bấm cốt chắc hoặc hàn thiếc + bọc ống gen co nhiệt kín nước) với giắc cũ bị cháy đen mô-ve.',
      alt: 'Ảnh thực tế mối nối dây điện xe điện được bấm đầu cốt và bọc gen co nhiệt chuẩn xưởng',
      vehicle: 'Dây nguồn bình & 3 dây pha động cơ',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_09_water_wiring_joint'],
      relatedDiagrams: [],
      shootGuide: {
        angle: 'Chụp cận cảnh mối bấm cốt/hàn thiếc đạt chuẩn đặt cạnh 1 giắc bị cháy mô-ve (nếu có ở tiệm).',
        lighting: 'Ánh sáng rõ, lấy nét sát vào đầu cốt đồng và lớp ống gen co nhiệt.',
        checklist: [
          'Thấy rõ đầu cốt được ép chắc vào lõi đồng',
          'Thấy rõ ống gen co nhiệt bọc kín phần đồng hở'
        ]
      },
      annotations: []
    },
    {
      id: 'photo_rear_wheel_axle',
      priority: 'P2',
      order: 10,
      file: 'assets/photos/10_truc_banh_sau_long_den_day_pha.jpg',
      available: false,
      title: 'Cổ trục bánh sau, long-đền chống xoay & chiều dây pha',
      caption: 'Góc cận cảnh cốt trục động cơ bánh sau lắp đúng long-đền chống xoay gài khít rãnh càng và hướng dây pha chúi xuống tạo cổ ngỗng thoát nước.',
      alt: 'Ảnh thực tế cổ trục bánh sau xe điện có long-đền chống xoay và dây pha chúi xuống thoát nước',
      vehicle: 'Xe đạp điện & Xe máy điện động cơ đùm bánh sau',
      verified: false,
      photographer: '',
      date: '',
      relatedLessons: ['lesson_10_rear_wheel_codes'],
      relatedDiagrams: [],
      shootGuide: {
        angle: 'Chụp ngang cận cảnh bên phía có bó dây động cơ đi ra từ giữa trục bánh sau (khi đã tháo ốp nhựa che càng).',
        lighting: 'Đủ sáng để thấy rõ vấu gài của long-đền chống xoay nằm trong rãnh càng sau.',
        checklist: [
          'Nhìn rõ lỗ cổ trục nơi bó dây đen đi ra',
          'Thấy rõ long-đền chống xoay (long-đền có mấu) gài đúng rãnh càng',
          'Thấy đoạn dây pha uốn cong chúi xuống dưới trước khi vòng lên khung'
        ]
      },
      annotations: []
    }
  ];
})();
