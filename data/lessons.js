(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Data = window.App.Data || {};

  window.App.Data.lessonLevels = [
    {
      id: 'level_1',
      code: 'Cấp 1',
      title: 'Cấp 1: Nhập môn',
      subtitle: 'Làm quen đồ nghề, đồng hồ VOM và hệ thống bình ắc quy cơ bản.',
      badgeColor: 'sky',
      icon: 'compass'
    },
    {
      id: 'level_2',
      code: 'Cấp 2',
      title: 'Cấp 2: Điện cốt lõi',
      subtitle: 'Nắm chắc cách đo 3 cụm hay hỏng nhất: Tay ga, Mắt Hall/Pha và Đèn còi 12V.',
      badgeColor: 'amber',
      icon: 'cpu'
    },
    {
      id: 'level_3',
      code: 'Cấp 3',
      title: 'Cấp 3: Thực chiến xưởng',
      subtitle: 'Đo tải chống bẫy bình chai, Pin Lithium, độ IC đa năng, xe ngập nước & tháo bánh an toàn.',
      badgeColor: 'emerald',
      icon: 'wrench'
    }
  ];

  window.App.Data.lessons = [
    // =========================================================================
    // CẤP 1: NHẬP MÔN (Bài 1 - Bài 3)
    // =========================================================================
    {
      id: 'lesson_01_toolkit',
      number: 1,
      levelId: 'level_1',
      level: 'Cấp 1: Nhập môn',
      title: 'Làm quen bộ đồ nghề sửa xe điện cơ bản',
      duration: '4 phút đọc',
      visualWidget: 'renderToolkitSvg',
      visualLabel: 'Sơ đồ 6 món đồ nghề cơ bản',
      mediaIds: ['photo_toolkit'],
      summary: 'Nhận biết 6 món đồ nghề không thể thiếu trên bàn sửa xe điện tại tiệm Hồng Sơn & Xuân Nguyệt và quy tắc cầm nắm an toàn khi đụng điện.',
      objectives: [
        'Gọi đúng tên và công dụng của 6 món đồ nghề cốt lõi.',
        'Biết cách bọc cách điện cờ-lê/T-vặn ốc khi thao tác gần cọc bình ắc quy.',
        'Phân biệt khi nào dùng kìm bấm cốt và khi nào cần mỏ hàn thiếc.'
      ],
      sections: [
        {
          heading: '1. Nhóm đo kiểm & kiểm tra điện',
          points: [
            'Đồng hồ vạn năng VOM số: "Đôi mắt" của thợ điện xe — dùng đo điện áp bình 48V/60V/72V, nguồn 5V tay ga/Hall và đo thông mạch dây đứt.',
            'Tay ga sống dự phòng (đồ thử nhanh): Để sẵn 1 tay ga còn tốt trên bàn để cắm thử trực tiếp vào giắc IC, chốt bệnh tay ga chỉ trong 15 giây.'
          ]
        },
        {
          heading: '2. Nhóm đấu nối dây điện chịu tải an toàn',
          points: [
            'Kìm tuốt dây & bấm đầu cốt: Tuốt vỏ nhựa gọn không cắt đứt lõi đồng, ép chặt đầu cốt đồng cho dây bình và 3 dây pha tránh mô-ve nóng chảy.',
            'Mỏ hàn thiếc (60W–100W) + nhựa thông + ống gen co nhiệt: Dùng hàn ngấu các mối nối thẳng chịu tải cao hoặc thay mắt Hall trong động cơ.',
            'Băng keo điện cách điện loại tốt (dai, bám dính cao): Bọc hoàn thiện bên ngoài ống gen co nhiệt và cố định bó dây.'
          ]
        },
        {
          heading: '3. Nhóm tháo lắp cơ khí trên xe điện',
          points: [
            'Bộ tua-vít 4 cạnh & bộ T-vặn ốc (T8, T10, T12, T14) + Cờ-lê 17–19–21 (mở ốc trục bánh sau).',
            'Mẹo an toàn xưởng: Quấn 2 lớp băng keo cách điện dọc thân cờ-lê T8/T10 chuyên vặn ốc cọc bình để không bao giờ bị quẹt chạm 2 cực bình gây tia lửa!'
          ],
          dangerBox: 'Tuyệt đối không dùng kìm cắt gọt bừa bãi làm đứt lõi dây đồng nhỏ hoặc dùng cờ-lê trần đặt ngang lên nóc bộ bình ắc quy!'
        }
      ],
      keyTakeaway: 'Đồ nghề gọn gàng, cờ-lê cọc bình bọc cách điện, đo bằng VOM trước khi tháo — đó là thói quen đầu tiên của thợ xe điện giỏi.'
    },
    {
      id: 'lesson_02_vom',
      number: 2,
      levelId: 'level_1',
      level: 'Cấp 1: Nhập môn',
      title: 'Dùng đồng hồ VOM cơ bản cho thợ mới',
      duration: '5 phút đọc',
      visualWidget: 'renderVomSimulator',
      visualLabel: 'Sơ đồ VOM lỗ COM / VΩmA tự xoay núm',
      mediaIds: ['photo_vom_sockets'],
      summary: 'Làm chủ 2 thang đo dùng tới 95% thời gian ở tiệm (DC V và Thông mạch/Ohm), cách cắm que đo chuẩn và lỗi cấm kỵ làm nổ cầu chì VOM.',
      objectives: [
        'Cắm đúng lỗ que Đen (COM) và que Đỏ (VΩmA) ngay từ lần đầu.',
        'Chọn đúng thang DC 200V cho nguồn tổng và DC 20V cho bình lẻ / 5V.',
        'Tránh tuyệt đối lỗi đo nguồn bằng thang Ohm gây cháy nổ đồng hồ.'
      ],
      sections: [
        {
          heading: '1. Cắm 2 que đo đúng lỗ (Làm 1 lần, nhớ suốt đời)',
          points: [
            'Que ĐEN luôn cắm cố định vào lỗ ghi chữ COM (âm chung).',
            'Que ĐỎ cắm vào lỗ ghi ký hiệu VΩmA (đo điện áp và đo thông mạch/điện trở).',
            'KHÔNG cắm que Đỏ sang lỗ 10A khi đo điện áp! Cắm nhầm lỗ 10A mà chọc vào bình ắc quy giống như làm chập thẳng 2 cực bình -> Tóe lửa nổ cầu chì ngay lập tức!'
          ]
        },
        {
          heading: '2. Hai thang đo quan trọng nhất tại bàn sửa xe điện',
          points: [
            'Thang DC V (ký hiệu V⎓ — chữ V có vạch thẳng và dấu chấm): Dùng đo điện áp một chiều trên xe điện.',
            '• Gạt về DC 200V: Khi đo bộ bình 48V / 60V / 72V, dây sau khóa, đầu ra bộ sạc.',
            '• Gạt về DC 20V: Khi đo từng bình lẻ 12V, nguồn 12V đèn/còi, nguồn +5V và tín hiệu tay ga / mắt Hall.',
            'Thang Thông mạch (ký hiệu hình cái loa / sóng âm + đi-ốt) & Ohm 200Ω: Dùng kiểm tra dây có đứt ngầm không, cầu chì còn sống không, công tắc có đóng không và đo 3 dây pha động cơ.'
          ],
          vomBox: {
            id: 'lvom_lesson_02_vom_2_hai_thang_do_quan_trong_nh',
            range: 'V⎓ DC 200V & DC 20V | Ω Thông mạch',
            normal: 'Đo áp bộ 4 bình (DC 200V): ~48V–54V | Đo dây liền (Thông mạch): kêu BÍP & báo ~0.0Ω',
            fault: 'Màn hình hiện số 1 hoặc OL khi đo áp: chọn thang quá nhỏ (vd để 20V đo bình 48V) -> Chuyển ngay lên 200V!',
            confidence: 'unverified',
            appliesTo: 'Xe đạp điện 48V / Xe máy điện phổ thông (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại động cơ và sai số que đo VOM (~0.3–1.5Ω cần xác minh)'
          }
        },
        {
          heading: '3. Điều CẤM KỴ SỐ 1 khi cầm đồng hồ VOM',
          points: [
            'TUYỆT ĐỐI KHÔNG để thang Ohm (Ω) hoặc Thông mạch (còi bíp) chọc vào bình ắc quy, đầu sạc hay bất kỳ dây nào đang có điện!',
            'Muốn đo thông mạch dây điện / cầu chì / 3 dây pha: BẮT BUỘC tắt CB tổng và rút giắc nguồn trước.',
            'Dùng xong luôn gạt núm về OFF (hoặc để sẵn ở thang DC 200V) để vừa đỡ hết pin đồng hồ vừa an toàn cho lần đo sau.'
          ],
          dangerBox: 'Để nhầm thang Ohm (Ω) đo vào bình 48V/60V sẽ làm nổ cầu chì trong VOM hoặc cháy đen mạch đồng hồ ngay tức khắc!'
        }
      ],
      keyTakeaway: 'Quy tắc 3 giây trước khi đặt que đo: Nhìn lỗ cắm (COM & VΩmA) → Nhìn thang đo (đo điện thì DC V, đo đứt dây thì tắt điện rồi mới để Thông mạch) → Mới chạm que!'
    },
    {
      id: 'lesson_03_battery_charger',
      number: 3,
      levelId: 'level_1',
      level: 'Cấp 1: Nhập môn',
      title: 'Đấu bộ 4–5 bình ắc quy (48V/60V) & kiểm tra bộ sạc',
      duration: '6 phút đọc',
      visualWidget: 'renderBatteryWiringSvg',
      visualLabel: 'Sơ đồ cực bình 48V ↔ 60V & CB tổng',
      mediaIds: ['photo_battery_cb'],
      summary: 'Cách đấu nối tiếp 4 bình (48V) hoặc 5 bình (60V) theo quy tắc (+ nối -) không bị chập nổ, và cách dùng VOM kiểm tra bộ sạc.',
      objectives: [
        'Hiểu cách nối tiếp cực (+ nối -) để tạo ra 48V (4 bình) hoặc 60V (5 bình).',
        'Thao tác siết ốc cọc bình an toàn, không chạm cờ-lê gây tia lửa.',
        'Đọc đúng điện áp đầu ra chuẩn của bộ sạc 48V, 60V và 72V.'
      ],
      sections: [
        {
          heading: '1. Nguyên tắc đấu nối tiếp (+ nối -) bộ bình ắc quy',
          points: [
            'Mỗi bình ắc quy xe điện có điện áp danh định 12V (sạc đầy thực tế khoảng 13.0V–13.4V).',
            'Để tăng điện áp, ta đấu nối tiếp các bình như nắm tay xếp hàng: Cực DƯƠNG (+) bình 1 nối sang cực ÂM (-) bình 2; DƯƠNG (+) bình 2 nối sang ÂM (-) bình 3... cho đến bình cuối cùng.',
            'Cuối cùng luôn dư đúng 2 cực tự do ở 2 đầu: 1 cực DƯƠNG TỔNG (+ nối vào dây Đỏ qua CB tổng) và 1 cực ÂM TỔNG (- nối vào dây Đen tổng).',
            '• 4 bình nối tiếp = 48V (cần 3 dây cầu nối, đầy ~53–54V).\n• 5 bình nối tiếp = 60V (cần 4 dây cầu nối, đầy ~66–67V).\n• 6 bình nối tiếp = 72V (cần 5 dây cầu nối, đầy ~79–81V).'
          ]
        },
        {
          heading: '2. Mẹo siết ốc cọc bình an toàn tại xưởng',
          points: [
            'Quấn băng keo cách điện dọc thân cờ-lê/T-vặn ốc, chỉ chừa đúng đầu chụp ốc.',
            'Xếp cố định bình gọn gàng trong hộc, lắp hết dây cầu nối xong xuôi, đo thử VOM đủ 48V/60V rồi mới đấu 2 dây tổng ra xe sau cùng.',
            'Cầu chì tổng / CB tổng phải đặt trên đường dây DƯƠNG tổng (+).'
          ],
          dangerBox: 'Nếu cờ-lê trần chạm đồng thời cực (+) và cực (-) của bình sẽ phóng tia lửa hàn cực mạnh, làm chảy cọc chì hoặc nổ bình!'
        },
        {
          heading: '3. Cách đo kiểm tra bộ sạc bằng đồng hồ VOM',
          points: [
            'Điện áp đầu ra của bộ sạc LUÔN cao hơn áp danh định bộ bình 15–20% để đẩy điện vào bình.',
            'Vặn VOM về DC 200V, cắm sạc vào ổ 220V và đo 2 chân (+) và (-) đầu giắc sạc (cẩn thận không để 2 đầu que chạm nhau!).',
            'Lưu ý sạc thông minh đời mới (VinFast, YADEA đời cao): có rơ-le bảo vệ chống chập nên đo không tải sẽ ra 0V, chỉ mở điện khi cắm vào xe có áp bình ngược.'
          ],
          vomBox: {
            id: 'lvom_lesson_03_battery_charger_3_cach_do_kiem_tra_bo_sac_ba',
            range: 'V⎓ DC 200V',
            normal: 'Sạc 48V: ~55–59V | Sạc 60V: ~69–73.5V | Sạc 72V: ~83–88V',
            fault: 'Áp vọt quá cao (làm phồng bình) hoặc 0V trên sạc phổ thông (cháy sạc)',
            confidence: 'unverified',
            appliesTo: 'Xe đạp điện 48V / Xe máy điện phổ thông (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại bình (chì / Graphene / LFP) và từng loại cục sạc (quy ước đèn & áp đầy có thể khác)'
          }
        }
      ],
      keyTakeaway: 'Nối tiếp là "+ nối -": 4 bình = 48V (3 cầu nối), 5 bình = 60V (4 cầu nối). Thay bình mới luôn đo kiểm lại điện áp cục sạc cũ!'
    },

    // =========================================================================
    // CẤP 2: ĐIỆN CỐT LÕI (Bài 4 - Bài 6)
    // =========================================================================
    {
      id: 'lesson_04_throttle',
      number: 4,
      levelId: 'level_2',
      level: 'Cấp 2: Điện cốt lõi',
      title: 'Nguyên lý & cách đo kiểm Tay ga 3 dây (0.8V – 4.2V)',
      duration: '5 phút đọc',
      visualWidget: 'renderThrottleSimSvg',
      visualLabel: 'Sơ đồ giắc tay ga 3 dây & thanh trượt VOM',
      mediaIds: ['photo_throttle_3pin'],
      summary: 'Hiểu bên trong tay ga xe điện hoạt động như thế nào, cách đo chuẩn 3 dây Đỏ–Đen–Xanh bằng VOM và cách nhận biết bệnh đứt dây âm làm xe tự vọt.',
      objectives: [
        'Nhận diện chức năng 3 dây tay ga: Đỏ (+5V), Đen (GND), Xanh lá/Trắng (Tín hiệu).',
        'Biết cách kẹp VOM thang DC 20V kiểm tra dải áp tăng mượt từ 0.8V lên 4.2V.',
        'Nhận ra dấu hiệu nguy hiểm khi đứt dây Đen (âm tay ga) hoặc nước vào chập tay ga.'
      ],
      sections: [
        {
          heading: '1. Bên trong tay ga có gì? (Cảm biến Hall + Nam châm)',
          points: [
            'Khác với xe máy xăng kéo dây cáp, tay ga xe điện là một cảm biến từ tính (mắt Hall tuyến tính) kết hợp với viên nam châm hình bán nguyệt.',
            'IC điều tốc cấp nguồn +5V (dây Đỏ) và Âm 0V (dây Đen) lên tay ga. Khi bạn xoay tay ga, nam châm di chuyển làm cảm biến xuất điện áp tăng dần trên dây Tín hiệu (Xanh lá/Trắng) gửi ngược về IC.'
          ]
        },
        {
          heading: '2. Quy trình 2 phép đo kiểm Tay ga bằng VOM (Thang DC 20V)',
          points: [
            'Bước chuẩn bị: Dựng chân chống giữa cho bánh sau hổng đất, bật khóa điện ON, giữ nguyên giắc 3 dây tay ga đang cắm vào IC và chọc nhẹ que đo từ mặt sau lưng giắc.',
            'Phép đo 1 (Kiểm tra nguồn 5V): Que Đen vào dây Đen, Que Đỏ vào dây Đỏ -> Chuẩn đạt 4.3V – 5.0V. (Nếu 0V: rút giắc ga & giắc Hall ra đo lại chân từ IC để xem IC chết 5V hay tay ga/Hall chập).',
            'Phép đo 2 (Kiểm tra tín hiệu vặn ga): Giữ Que Đen ở dây Đen, chuyển Que Đỏ sang dây Tín hiệu (Xanh lá). Vừa nhìn màn hình VOM vừa vặn ga từ từ từ 0% đến 100%.'
          ],
          vomBox: {
            id: 'lvom_lesson_04_throttle_2_quy_trinh_2_phep_do_kiem_t',
            range: 'V⎓ DC 20V',
            normal: 'Thả ga: 0.8V–1.0V → Vặn hết ga: 3.6V–4.2V (tăng đều mượt)',
            fault: 'Đứng im 0V (chết cảm biến/đứt dây) | Đứng sẵn ~4.5V (đứt dây Đen hoặc chập nước)',
            confidence: 'unverified',
            appliesTo: 'Xe đạp điện 48V / Xe máy điện phổ thông (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)'
          }
        },
        {
          heading: '3. Hai lỗi kinh điển của tay ga thợ mới hay gặp',
          points: [
            'Đứt dây ĐEN (Âm 5V) ở cổ lái: Mất đường về âm khiến điện áp dây tín hiệu vọt thẳng lên ~4.5V dù chưa vặn -> Xe tự vọt chạy ngay khi bật khóa (trên xe phổ thông) hoặc báo lỗi tay ga (trên YADEA/VinFast)!',
            'Tay ga vào nước mưa / rỉ sét lò xo hồi: Dây tín hiệu không về được dưới 1.1V -> IC khóa ga chống vọt (hoặc xe chạy giật).',
            'Mẹo thử nhanh: Rút giắc tay ga cũ và cắm 1 tay ga sống dự phòng trực tiếp vào IC là chốt 100% trong 15 giây!'
          ],
          dangerBox: 'Luôn dựng chắc chân chống giữa trước khi bật khóa đo tay ga! Tuyệt đối không để que đo chọc chập dây Đỏ (+5V) sang dây Đen.'
        }
      ],
      keyTakeaway: 'Tay ga chuẩn: Nguồn Đỏ–Đen ~4.8V; Dây tín hiệu thả ~0.8V và vặn tăng mượt lên ~4.2V. Thả ga mà áp vọt >1.5V là hỏng tay ga hoặc đứt dây Đen!'
    },
    {
      id: 'lesson_05_hall_phase',
      number: 5,
      levelId: 'level_2',
      level: 'Cấp 2: Điện cốt lõi',
      title: 'Cách đo 5 dây cảm biến Mắt Hall & 3 dây pha động cơ',
      duration: '7 phút đọc',
      visualWidget: 'renderHallSimSvg',
      extraVisualWidget: 'renderPhaseBoxSvg',
      visualLabel: 'Sơ đồ giắc Hall 5 dây & Hộp chia 3 pha',
      mediaIds: ['photo_hall_5pin', 'photo_phase_box'],
      summary: 'Cách phân biệt nhanh hỏng Mắt Hall, cháy cuộn dây động cơ hay chập MOSFET trong IC chỉ với 2 phép đo chuẩn tại bàn sửa.',
      objectives: [
        'Hiểu chức năng 3 dây pha to (tạo lực quay) và 5 dây mắt Hall nhỏ (báo vị trí rô-to).',
        'Biết cách đo thông mạch 3 dây pha (khi đã tắt điện) và kiểm tra chạm vỏ trục.',
        'Thực hành đo 3 dây tín hiệu Hall nhảy luân phiên 0V ↔ 4.8V khi quay chậm bánh sau.'
      ],
      sections: [
        {
          heading: '1. Phân biệt 2 bó dây đi ra từ trục bánh sau',
          points: [
            '3 Dây pha to (Vàng – Xanh lá – Xanh dương): Chịu dòng rất lớn từ IC cấp vào 3 cuộn dây đồng bên trong mô-tơ.',
            '5 Dây mắt Hall nhỏ (Đỏ +5V, Đen GND, và 3 dây tín hiệu Vàng – Xanh lá – Xanh dương): Báo chính xác vị trí nam châm để IC đóng mở pha đúng nhịp, giúp xe đề-pa êm và không bị rung giật.'
          ]
        },
        {
          heading: '2. Phép đo 1: Kiểm tra 3 dây pha & loại trừ chập IC (TẮT ĐIỆN!)',
          points: [
            'Tắt CB tổng và tháo rời 3 dây pha to khỏi IC. Quay thử bánh sau bằng tay trước: nếu trước đó xe đẩy nặng khựng từng nấc mà rút 3 dây pha ra bánh bỗng quay nhẹ tênh → Chắc chắn chập MOSFET trong IC!',
            'Chuyển VOM sang thang Ω 200Ω / Thông mạch đo 3 cặp dây pha phía động cơ (Vàng–Xanh lá, Xanh lá–Xanh dương, Vàng–Xanh dương): cả 3 cặp phải thông mạch đều nhau (~0.3Ω–1.5Ω).',
            'Đo cách điện vỏ: Đặt 1 que vào từng dây pha, que kia chọc vào phần sắt sạch của trục bánh xe -> Phải hoàn toàn KHÔNG thông mạch (OL). Nếu kêu bíp là cuộn dây bị chạm vỏ!'
          ],
          vomBox: {
            id: 'lvom_lesson_05_hall_phase_2_phep_do_1_kiem_tra_3_day_p',
            range: 'Ω 200Ω / Thông mạch (ĐÃ TẮT CB)',
            normal: '3 cặp pha thông đều (~0.3–1.5Ω) | Đo ra trục sắt = OL (không chạm vỏ)',
            fault: '1 cặp báo OL (đứt dây pha) hoặc thông ra trục sắt (cháy/rò cuộn dây)',
            confidence: 'unverified',
            appliesTo: 'Xe đạp điện 48V / Xe máy điện phổ thông (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại động cơ và sai số que đo VOM (~0.3–1.5Ω cần xác minh)'
          }
        },
        {
          heading: '3. Phép đo 2: Kiểm tra 5 dây Mắt Hall động cơ (BẬT KHÓA ON)',
          points: [
            'Cắm lại giắc 5 dây Hall vào IC, dựng chân chống giữa, bật khóa điện ON. Chuyển VOM về thang DC 20V.',
            'Đặt Que Đen vào dây Đen giắc Hall, đo dây Đỏ phải đạt 4.3V–5.0V.',
            'Giữ Que Đen ở dây Đen, lần lượt chạm Que Đỏ vào dây Vàng → Xanh lá → Xanh dương, đồng thời dùng tay quay THẬT CHẬM bánh sau từng centimet.',
            'Mắt Hall tốt: Khi quay bánh chậm, điện áp trên CẢ 3 dây đều phải nhảy dứt khoát liên tục giữa ~0V và ~4.8V (mức thấp ↔ mức cao). Chỉ cần 1 dây đứng im mãi ở 0V hoặc 5V là chết con mắt Hall pha đó (gây bệnh giật cục kêu gừ hoặc báo lỗi chữ M)!'
          ],
          vomBox: {
            id: 'lvom_lesson_05_hall_phase_3_phep_do_2_kiem_tra_5_day_m',
            range: 'V⎓ DC 20V (BẬT KHÓA ON)',
            normal: 'Nguồn Đỏ–Đen: ~4.8V | Cả 3 dây Vàng/Lá/Dương đều nhảy đều 0V ↔ ~4.8V',
            fault: 'Có ít nhất 1 dây đứng im 0V hoặc 5V mãi khi xoay bánh -> Hỏng mắt Hall / đứt dây',
            confidence: 'unverified',
            appliesTo: 'Xe đạp điện 48V / Xe máy điện phổ thông (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)'
          }
        }
      ],
      keyTakeaway: 'Tắt điện đo 3 dây pha thông đều & không chạm trục; Bật điện quay chậm bánh đo 3 dây Hall đều phải nhảy 0V ↔ 4.8V!'
    },
    {
      id: 'lesson_06_converter_12v',
      number: 6,
      levelId: 'level_2',
      level: 'Cấp 2: Điện cốt lõi',
      title: 'Hệ thống Đèn, Còi, Xi nhan & Bộ đổi nguồn hạ áp 12V',
      duration: '5 phút đọc',
      visualWidget: 'renderConverter12vSvg',
      visualLabel: 'Sơ đồ bó dây cục đổi nguồn 12V',
      mediaIds: ['photo_converter_12v'],
      summary: 'Tại sao xe vẫn chạy bình thường nhưng mất sạch đèn, còi, xi nhan? Cách đo nhanh 3 dây của cục Đổi nguồn hạ áp 12V (DC-DC).',
      objectives: [
        'Hiểu vai trò của cục Đổi nguồn hạ áp (DC-DC) đổi 48V/60V/72V xuống 12V.',
        'Nhận diện đúng 3 dây trên cục Đổi nguồn: Đỏ (vào 48-72V), Đen (âm chung), Vàng (ra 12V).',
        'Đo kiểm nhanh phân biệt hỏng cục Đổi nguồn vs đứt dây / hỏng công tắc đèn còi.'
      ],
      sections: [
        {
          heading: '1. Tại sao xe điện cần Bộ đổi nguồn hạ áp 12V?',
          points: [
            'Bộ bình xe điện có áp rất cao (48V, 60V hoặc 72V) để kéo động cơ khỏe, nhưng bóng đèn pha, còi, đèn xi nhan, đèn hậu và cục chớp xi nhan đều dùng điện 12V giống xe máy xăng.',
            'Vì vậy mọi xe điện đều có 1 cục nhôm nhỏ hình chữ nhật gọi là Bộ đổi nguồn (DC-DC Converter), nhận nguồn 48V–72V sau ổ khóa và hạ xuống đúng 12V ổn định.'
          ]
        },
        {
          heading: '2. Sơ đồ 3 dây chuẩn & Cách đo nhanh bằng VOM',
          points: [
            'Cục đổi nguồn phổ thông có đúng 1 giắc 3 dây: Dây ĐỎ (nguồn dương sau khóa 48V/60V/72V đi vào), Dây ĐEN (Âm chung GND), Dây VÀNG (nguồn dương +12V đi ra cấp cho công tắc đèn, còi, xi nhan).',
            'Phép đo 1 (Thang DC 200V): Bật khóa ON, đo Đỏ với Đen -> Phải đủ 48V/60V/72V. Nếu 0V là đứt dây từ sau ổ khóa tới cục đổi nguồn.',
            'Phép đo 2 (Thang DC 20V): Giữ Que Đen ở dây Đen, đo dây VÀNG -> Chuẩn phải đạt 11.8V – 12.6V.'
          ],
          vomBox: {
            id: 'lvom_lesson_06_converter_12v_2_so_do_3_day_chuan_cach_do',
            range: 'DC 200V (Đầu vào) | DC 20V (Đầu ra 12V)',
            blackProbe: 'Dây Đen (Mass chung) của cục đổi nguồn 12V',
            redProbe: 'Dây Đỏ (đo nguồn vào 48V–72V) rồi chuyển sang dây Vàng (đo đầu ra 12V)',
            diagramType: 'converter_12v',
            normal: 'Đầu vào (Đỏ–Đen): 48V/60V/72V | Đầu ra (Vàng–Đen): 11.8V – 12.6V',
            fault: 'Đầu ra 0V (chết đổi nguồn) hoặc vọt lên 48V–60V (chết thông thẳng làm cháy sạch đèn còi!)',
            confidence: 'unverified',
            appliesTo: 'Xe đạp điện 48V / Xe máy điện phổ thông (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại bình (chì / Graphene / LFP) và từng loại cục sạc (quy ước đèn & áp đầy có thể khác)'
          }
        },
        {
          heading: '3. Mẹo khoanh vùng khi khách báo mất 1 phần hay mất toàn bộ',
          points: [
            'Mất SẠCH cả đèn pha, còi VÀ xi nhan cùng lúc (trong khi xe vẫn chạy bình thường): 80% là hỏng cục Đổi nguồn 12V hoặc đứt cầu chì nhánh 12V.',
            'Còi vẫn kêu, đèn pha vẫn sáng nhưng CHỈ mất xi nhan: Cục Đổi nguồn 12V vẫn tốt! Hãy kiểm tra cục chớp (rơ-le nháy xi nhan 2 chân) và công tắc xi nhan.',
            'Cảnh báo: Trước khi thay cục Đổi nguồn 12V mới, nhớ kiểm tra xem dây Vàng 12V có đang bị chập xuống khung/âm không kẻo bật khóa lên là cháy ngay cục mới!'
          ],
          dangerBox: 'Nếu đo đầu ra dây Vàng thấy vọt lên tới 48V–60V, lập tức rút giắc cục Đổi nguồn ra ngay — để lâu sẽ cháy sạch đèn LED, còi và mạch taplo!'
        }
      ],
      keyTakeaway: 'Mất sạch Đèn + Còi + Xi nhan mà xe vẫn chạy → Đo ngay cục Đổi nguồn 3 dây: Đỏ vào đủ 48–72V, Vàng ra phải đúng 12V!'
    },

    // =========================================================================
    // CẤP 3: THỰC CHIẾN XƯỞNG (Bài 7 - Bài 10)
    // =========================================================================
    {
      id: 'lesson_07_load_test_lithium',
      number: 7,
      levelId: 'level_3',
      level: 'Cấp 3: Thực chiến xưởng',
      title: 'Đo tải ắc quy (tránh bẫy không tải) & An toàn Pin Lithium / BMS',
      duration: '8 phút đọc',
      visualWidget: 'renderLoadTestSvg',
      visualLabel: 'Sơ đồ đo tải ắc quy 50V tụt còn 39V',
      mediaIds: ['photo_battery_cb'],
      summary: 'Phá giải cái bẫy "đo đứng yên vẫn đủ 50V" mà thợ mới hay mắc phải, kèm 4 nguyên tắc an toàn sống còn khi làm việc với Pin Lithium / LFP.',
      objectives: [
        'Hiểu tại sao đo ắc quy lúc xe đứng yên dễ bị đánh lừa bởi điện áp ảo.',
        'Thực hành kẹp VOM đo độ sụt áp khi kéo tải thực tế hoặc dùng máy đo tải.',
        'Tuân thủ 4 nguyên tắc an toàn tuyệt đối với Pin Lithium / LFP và mạch BMS.'
      ],
      sections: [
        {
          heading: '1. Cái bẫy kinh điển: "Đo không tải vẫn đủ 50V / 63V!"',
          points: [
            'Rất nhiều thợ mới kẹp VOM vào bộ 4 bình thấy hiện 50.2V liền phán "bình còn khỏe lắm", nhưng khách chạy ra khỏi tiệm chưa đầy 1km là tụt sạch vạch pin rồi tắt ngỏm!',
            'Lý do: Bình ắc quy đã chai (sunfat hóa, nội trở tăng cao) vẫn giữ được điện áp "ảo" khi không phải gánh dòng điện. Hễ vặn ga cho động cơ ăn dòng 15A–25A, điện áp bình chai lập tức sập mạnh xuống dưới 42V (thậm chí 38–39V) khiến IC tự ngắt bảo vệ!'
          ]
        },
        {
          heading: '2. Cách đo tải chuẩn xác tại tiệm Hồng Sơn & Xuân Nguyệt',
          points: [
            'Cách 1 (Kẹp VOM khi kéo tải thực tế): Dựng chân chống giữa chắc chắn, kẹp VOM (DC 200V) vào 2 cực tổng bộ bình. Một tay vặn hết ga, tay kia rà nhẹ phanh sau 3–5 giây tạo lực cản cho động cơ ăn dòng nặng, mắt nhìn màn hình VOM.',
            'Cách 2 (Lọc từng bình chết): Chuyển VOM về DC 20V đo từng bình 12V trong lúc kéo tải, hoặc dùng máy phóng tải ắc quy (bấm giữ 5 giây).',
            'Đánh giá: Bình khỏe giữ áp ≥11.0V khi có tải; bình chai sẽ tụt thảm xuống dưới 10.0V (thậm chí 7V–8V). Chỉ cần 1 bình chết trong bộ là kéo sập cả xe!'
          ],
          vomBox: {
            id: 'lvom_lesson_07_load_test_lithium_2_cach_do_tai_chuan_xac_tai',
            range: 'V⎓ DC 200V (Cả bộ) | DC 20V (Từng bình)',
            normal: 'Có tải: Bộ 48V giữ ≥ 45V | Từng bình 12V giữ ≥ 11.0V',
            fault: 'Có tải tụt dưới 42V (bộ 48V) hoặc có bình lẻ tụt < 10.0V -> Bình chai!',
            confidence: 'unverified',
            appliesTo: 'Xe đạp điện 48V / Xe máy điện phổ thông (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại bình và tải thực tế trên xe'
          }
        },
        {
          heading: '3. Quy tắc an toàn bắt buộc với Pin Lithium / LFP (VinFast, xe pin rời)',
          points: [
            'TUYỆT ĐỐI KHÔNG CHẠM CHẬP: Pin Lithium/LFP có dòng xả tức thời hàng trăm Ampe. Chạm nhầm 2 cực phát tia lửa dữ dội, gây bỏng nặng và dễ kích hoạt thoát nhiệt (thermal runaway).',
            'KHÔNG DÙNG SẠC ẮC QUY CHÌ SẠC CHO PIN LITHIUM: Sai điện áp ngắt và sai thuật toán sạc sẽ làm hỏng BMS, phồng cell và gây cháy nổ.',
            'HIỂU MẠCH BMS NGẮT BẢO VỆ: Bên trong khối pin có mạch BMS quản lý. Khi pin cạn sâu, lệch cell hoặc chập tải, BMS tự khóa ngõ ra (đo ngoài giắc ra 0V hoặc áp ảo rất thấp) -> Không vội kết luận chết pin, cần cắm sạc zin đánh thức BMS hoặc báo thợ chính kiểm tra.',
            'Giữ pin xa tia lửa máy hàn/máy mài, không tự ý chọc mở vỏ pin, và nếu thấy pin phồng, rít xì, nóng bất thường hay bốc khói phải rút sạc (nếu an toàn) rồi sơ tán ra xa ngay.'
          ],
          dangerBox: 'AN TOÀN KHI PIN LITHIUM BỐC KHÓI / CHÁY: Nếu pin đã ngắt khỏi điện lưới 220V và còn ở giai đoạn đầu, dùng NHIỀU NƯỚC phun liên tục từ xa để hạ nhiệt khối pin (ngăn cháy lan sang các cell kế cận). TUYỆT ĐỐI đứng xa, KHÔNG đứng xuôi chiều gió hít khói độc từ pin; nếu có khói dày, tiếng nổ hoặc cháy lan, sơ tán ngay và GỌI CỨU HỎA 114 (cảnh giác pin có thể bùng cháy lại sau khi dập). Nguồn: NFPA (National Fire Protection Association) & U.S. Fire Administration / FDNY.'
        }
      ],
      keyTakeaway: 'Muốn biết bình còn ngon hay đã chai, BẮT BUỘC đo lúc CÓ TẢI. Gặp Pin Lithium/LFP: Không chạm chập — Không cắm nhầm sạc chì — Tôn trọng mạch BMS!'
    },
    {
      id: 'lesson_08_universal_ic',
      number: 8,
      levelId: 'level_3',
      level: 'Cấp 3: Thực chiến xưởng',
      title: 'Quy trình thay / độ IC đa năng chuẩn 6 bước (gồm dây học lệnh)',
      duration: '7 phút đọc',
      visualWidget: 'renderIcStepsSvg',
      visualLabel: 'Sơ đồ 6 bước đấu cụm dây IC đa năng',
      mediaIds: ['photo_ic_universal'],
      summary: 'Trình tự 6 bước đấu IC đa năng an toàn, không cháy nổ, đảo chiều quay động cơ đúng bằng dây học lệnh và lưu ý sống còn để không quên rút dây học lệnh.',
      objectives: [
        'Thuộc lòng thứ tự đấu dây 6 bước từ Nguồn → Sau khóa → 3 Pha → Tay ga → Học lệnh → Hall & phụ kiện.',
        'Biết cách dùng cặp dây học lệnh (2 dây trắng) đảo chiều quay bánh sau.',
        'Hiểu hậu quả nghiêm trọng nếu đấu ngược cực nguồn hoặc quên rút dây học lệnh.'
      ],
      sections: [
        {
          heading: '1. Chuẩn bị an toàn trước khi đụng dây',
          points: [
            'Tắt CB tổng và rút giắc nguồn bình ắc quy.',
            'Dựng chắc chân chống giữa để bánh sau hổng hẳn lên khỏi mặt đất.',
            'Kiểm tra tem trên IC đa năng mới: dải điện áp (48V/60V/72V) và công suất (350W/500W/800W/1000W) phải khớp với xe.'
          ]
        },
        {
          heading: '2. Trình tự 6 bước đấu nối chuẩn xưởng (Đừng làm tắt!)',
          points: [
            'Bước 1 — Đấu 2 dây Nguồn chính: Đỏ to vào Dương (+), Đen to vào Âm (-). Đo VOM xác nhận lại cực trước khi siết ốc — ĐẤU NGƯỢC CỰC LÀ CHÁY IC TRONG 1 GIÂY!',
            'Bước 2 — Đấu dây Sau khóa: Nối dây Đỏ nhỏ (đi cùng cặp dây nguồn IC) vào dây sau ổ khóa của xe.',
            'Bước 3 — Đấu 3 dây pha động cơ: Nối 3 dây Vàng, Xanh lá, Xanh dương từ IC vào 3 dây pha động cơ (ưu tiên nối đúng màu để dễ sửa sau này).',
            'Bước 4 — Đấu 3 dây tay ga: Đo đúng Đỏ (+5V), Đen (-), Xanh lá (Tín hiệu) rồi cắm giắc tay ga.',
            'Bước 5 — Bật CB, bật khóa ON & Cắm 2 dây học lệnh (2 dây trắng đơn): Chờ 3–5 giây bánh tự quay chậm.\n  • Bánh quay ĐÚNG chiều tiến → RÚT NGAY 2 dây học lệnh ra!\n  • Bánh quay NGƯỢC chiều lùi → Rút ra rồi CẮM LẠI 1 lần nữa để đảo sang chiều tiến, quay ổn định 3 giây thì BẮT BUỘC RÚT HẲN RA!',
            'Bước 6 — Tắt khóa điện, cắm 5 dây mắt Hall (giúp đề-pa êm và mạnh) rồi mới nối các dây phụ kiện sau cùng: Ngắt phanh, Công-tơ-mét, 3 tốc độ, Chống trộm.'
          ],
          vomBox: {
            id: 'lvom_lesson_08_universal_ic_2_trinh_tu_6_buoc_dau_noi_ch',
            range: 'V⎓ DC 200V (Xác nhận cực nguồn)',
            blackProbe: 'Dây âm (-) tổng từ bộ bình lên',
            redProbe: 'Dây dương (+) tổng từ CB xuống trước khi cắm vào dây Đỏ to của IC',
            diagramType: 'battery_pack',
            normal: 'Đỏ vào (+) | Đen vào (-) (VOM hiện số dương +48V/+60V) | Học lệnh xong rút rời hẳn 2 dây trắng',
            fault: 'Đấu ngược cực (VOM hiện dấu trừ -) = Nổ tụ cháy IC ngay | Quên rút dây học lệnh = Xe tự quay bánh!',
            confidence: 'unverified',
            appliesTo: 'Xe đạp điện 48V / Xe máy điện phổ thông (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)'
          }
        },
        {
          heading: '3. Kiểm tra hoàn thiện trước khi lắp vỏ nhựa',
          points: [
            'Quấn băng keo cách điện kín riêng từng đầu 2 dây học lệnh (để rời nhau).',
            'Thử vặn ga mượt, thử bóp cả 2 tay phanh xem có ngắt ga lập tức không.',
            'Bắt cố định IC chắc chắn ở vị trí khô ráo, tránh nước bắn từ bánh sau.'
          ],
          dangerBox: 'TUYỆT ĐỐI KHÔNG QUÊN RÚT 2 DÂY HỌC LỆNH! Nếu để dính nhau giao xe, mỗi lần bật khóa xe sẽ tự động quay bánh gây tai nạn và nóng cháy IC.'
        }
      ],
      keyTakeaway: 'Thứ tự 6 bước vàng: Nguồn chính → Sau khóa → 3 pha → Tay ga → Học lệnh đúng chiều rồi RÚT HẲN RA → 5 dây Hall & phụ kiện!'
    },
    {
      id: 'lesson_09_water_wiring_joint',
      number: 9,
      levelId: 'level_3',
      level: 'Cấp 3: Thực chiến xưởng',
      title: 'Xử lý xe điện ngập nước & Kỹ thuật bấm cốt / hàn thiếc chống cháy giắc',
      duration: '6 phút đọc',
      visualWidget: 'renderWireJointSvg',
      visualLabel: 'Sơ đồ Xoắn tay vs Bấm cốt / Hàn thiếc',
      mediaIds: ['photo_wire_joint', 'photo_phase_box'],
      summary: 'Quy trình cấp cứu xe điện lội nước ngập bánh tránh chết IC/động cơ, và kỹ thuật nối dây chịu tải chuẩn xưởng loại bỏ nguy cơ mô-ve cháy xe.',
      objectives: [
        'Nắm đúng 4 bước sơ cứu xe điện bị ngập nước (tuyệt đối không vội bật khóa vặn ga!).',
        'Hiểu tại sao xoắn tay sơ sài dây pha / dây bình gây nóng chảy cháy giắc.',
        'Thực hiện đúng kỹ thuật bấm đầu cốt đồng hoặc hàn thiếc + bọc 2 lớp ống gen co nhiệt.'
      ],
      sections: [
        {
          heading: '1. Quy trình 4 bước cấp cứu xe điện ngập nước',
          points: [
            'Bước 1 (TẮT NGUỒN NGAY): Lập tức tắt chìa khóa, gạt OFF CB tổng và rút giắc nguồn bình/pin ra khỏi xe. TUYỆT ĐỐI không bật khóa hay cố vặn ga thử khi xe còn ướt (rất dễ chập nổ IC và mạch BMS!).',
            'Bước 2 (Xì khô & vệ sinh giắc): Tháo yên/sàn, rút hết giắc IC, giắc 5 dây Hall, giắc tay ga, giắc phanh; dùng súng hơi xì thật khô nước đọng trong lỗ giắc và hộp nhựa.',
            'Bước 3 (Kiểm tra nước trong động cơ & hộc bình): Nếu xe ngập quá trục bánh sau, PHẢI mở nắp động cơ đổ nước ra, sấy khô cuộn dây đồng & vỉ mắt Hall, tra mỡ lại 2 vòng bi trục bánh (để qua đêm là rỉ cứng nam châm ngay!).',
            'Bước 4 (Đo kiểm an toàn trước khi cấp điện lại): Dùng VOM đo không chạm vỏ động cơ, kiểm tra bình không bị ngấm nước chập cực, rồi mới cắm từng cụm và bật CB thử.'
          ],
          dangerBox: 'Xe ngập nước mà vẫn bật khóa vặn ga hoặc đem đi cắm sạc ngay là nguyên nhân số 1 gây nổ IC, hỏng vỉ Hall và cháy bộ sạc!'
        },
        {
          heading: '2. Kỹ thuật nối dây chịu tải cao chống mô-ve cháy giắc',
          points: [
            'Dây ắc quy và 3 dây pha động cơ gánh dòng tải 15A–50A. Nếu chỉ tuốt vỏ xoắn tay lỏng lẻo rồi quấn băng keo đen mỏng sẽ sinh điện trở tiếp xúc (MÔ-VE): chỗ nối nóng rực khi lên dốc -> chảy nhựa -> dính chập 2 dây gây cháy xe!',
            'Cách chuẩn 1 (Tại đầu giắc / hộp chia pha): Dùng đầu cốt đồng đúng cỡ dây + kìm bấm cốt ép thật chặt + siết ốc chắc tay trong hộp chia sứ/nhựa chịu nhiệt.',
            'Cách chuẩn 2 (Nối thẳng dây): Lồng sẵn ống gen co nhiệt trước -> Xoắn chéo lõi đồng chặt dài tối thiểu 1.5cm -> Hàn thiếc ngấu đều vào lõi đồng -> Kéo 2 lớp gen co nhiệt khò kín nước rồi quấn thêm băng keo điện.'
          ]
        }
      ],
      keyTakeaway: 'Xe ngập nước: Tắt CB ngay, xì khô giắc & sấy động cơ trước khi bật điện. Dây tải lớn: Bắt buộc bấm cốt hoặc hàn thiếc + gen co nhiệt, nói KHÔNG với xoắn tay sơ sài!'
    },
    {
      id: 'lesson_10_rear_wheel_codes',
      number: 10,
      levelId: 'level_3',
      level: 'Cấp 3: Thực chiến xưởng',
      title: 'An toàn tháo lắp bánh sau & Đọc ký hiệu lỗi cơ bản YADEA / VinFast',
      duration: '6 phút đọc',
      visualWidget: 'renderRearWheelSvg',
      visualLabel: 'Sơ đồ cổ trục bánh sau & 4 mã lỗi taplo',
      mediaIds: ['photo_rear_wheel_axle'],
      summary: 'Kỹ thuật tháo lắp bánh sau không bao giờ làm xoắn đứt bó dây động cơ ngay cốt trục, kèm bảng tra nhanh 4 biểu tượng lỗi thường gặp nhất trên mặt đồng hồ.',
      objectives: [
        'Biết rõ vị trí dây pha đi ra từ lỗ trục bánh sau và vai trò sống còn của long-đền chống xoay.',
        'Đặt đúng chiều dây chúi xuống tránh nước mưa chảy vào ruột động cơ.',
        'Đọc đúng 4 biểu tượng phổ biến trên taplo YADEA/VinFast: Chữ P, Tay ga, Chữ M/Động cơ và Cờ lê/IC.'
      ],
      sections: [
        {
          heading: '1. Quy tắc tháo lắp bánh sau tránh xoắn đứt dây pha',
          points: [
            'Trước khi vặn ốc trục bánh sau: Tắt CB tổng, rút rời 3 dây pha & 5 dây Hall khỏi IC, cắt hết dây rút giữ dây dọc càng sau để bó dây tự do hoàn toàn.',
            'LONG-ĐỀN CHỐNG XOAY (vòng đệm thép có mấu gài vào rãnh càng sau): Đây là chi tiết quan trọng nhất! Khi lắp bánh lại, BẮT BUỘC đặt đúng mấu long-đền ăn khít vào khe càng sau rồi siết chặt ốc trục.',
            'Đặt chiều lỗ dây điện ở trục bánh HƯỚNG CHÚI NHẸ XUỐNG DƯỚI (tạo cổ ngỗng thoát nước) để nước mưa không chảy ngược theo vỏ dây chui vào ruột mô-tơ.',
            'Khi hạ bánh xuống đất vá lốp/thay má phanh, luôn ngửa mặt có bó dây điện hướng LÊN TRÊN — không để trọng lượng bánh đè gập gãy cổ dây sát trục.'
          ],
          dangerBox: 'Lắp thiếu hoặc lệch long-đền chống xoay: ngay phát vặn ga đầu tiên trục động cơ sẽ tự xoay ngược, xoắn đứt nát toàn bộ 8 sợi dây ngay sát cổ trục!'
        },
        {
          heading: '2. Đọc nhanh 4 biểu tượng lỗi hay gặp trên đồng hồ YADEA / VinFast',
          points: [
            'Biểu tượng chữ P (Parking): Xe đang ở chế độ khóa ga an toàn — KHÔNG phải hỏng xe! Hãy gạt hết chân chống cạnh lên và bấm nút P (hoặc bóp thả phanh 1 lần) cho hiện READY.',
            'Biểu tượng Hình tay ga: Lỗi cảm biến tay ga (áp thả ga bị lệch >1.2V, đứt dây Đen/Đỏ tay ga, hoặc khách đang giữ ga sẵn lúc bật khóa).',
            'Biểu tượng Chữ M / Hình động cơ: Lỗi cảm biến mắt Hall trong động cơ hoặc nước bắn vào làm ẩm giắc 5 chân Hall dưới gầm xe -> Xì khô giắc trước khi báo thay Hall!',
            'Biểu tượng Hình cờ lê / IC / ECU: Lỗi IC điều tốc, mất tín hiệu dây giao tiếp đồng hồ (SIF/CAN), hoặc điện áp bình/pin tụt quá yếu.'
          ]
        }
      ],
      keyTakeaway: 'Tháo bánh nhớ rút dây trước & lắp chuẩn long-đền chống xoay. Gặp xe báo lỗi trên đồng hồ: đọc đúng biểu tượng P / Tay ga / M / Cờ lê rồi mới khoanh vùng đo VOM!'
    }
  ];

  // Attach structured blackProbe / redProbe / diagramType to lesson vomBoxes (RULES.md #2)
  var LESSON_VOM_META = {
    'lesson_02_vom': {
      blackProbe: 'Cắm que ĐEN vào lỗ COM, chạm cực ÂM (−) bộ bình (hoặc 1 đầu dây khi đo thông mạch đã tắt CB).',
      redProbe: 'Cắm que ĐỎ vào lỗ VΩmA, chạm cực DƯƠNG (+) bộ bình (hoặc đầu dây còn lại khi đo thông mạch).',
      diagramType: 'battery_pack'
    },
    'lesson_03_battery_charger': {
      blackProbe: 'Chân ÂM (−) trên đầu phích cắm của cục sạc (hoặc cực ÂM tổng bộ bình).',
      redProbe: 'Chân DƯƠNG (+) trên đầu phích cắm của cục sạc (giữ 2 mũi que tách nhau).',
      diagramType: 'charger_port'
    },
    'lesson_04_throttle': {
      blackProbe: 'Dây ĐEN (Âm) trên giắc 3 dây tay ga (đang cắm IC, bật chìa ON).',
      redProbe: 'Dây ĐỎ (+5V) để đo nguồn, sau đó chuyển sang dây TÍN HIỆU (Xanh lá/Trắng) và vặn ga từ 0% → 100%.',
      diagramType: 'throttle_3pin'
    },
    'lesson_05_hall_phase': {
      blackProbe: 'Dây ĐEN giắc 5 dây Hall (đo DC 20V) hoặc 1 dây pha động cơ (đo Ω 200Ω khi đã tắt CB & rút dây).',
      redProbe: 'Lần lượt 3 dây Vàng, Xanh lá, Xanh dương (xoay bánh xem nhảy 0V↔4.8V hoặc đo 3 cặp dây pha).',
      diagramType: 'hall_5pin'
    },
    'lesson_06_lights_12v': {
      blackProbe: 'Dây ĐEN (Âm chung) trên giắc 3 dây cục Đổi nguồn 12V.',
      redProbe: 'Dây ĐỎ (đầu vào 48–72V, thang DC 200V) và dây VÀNG (đầu ra 12V, thang DC 20V).',
      diagramType: 'converter_12v'
    },
    'lesson_07_load_test_lithium': {
      blackProbe: 'Cực ÂM tổng (−) bộ bình (DC 200V) hoặc cực ÂM (−) từng bình 12V lẻ (DC 20V).',
      redProbe: 'Cực DƯƠNG (+) tương ứng trong lúc kéo hết ga + rà nhẹ phanh sau 3–5 giây trên chống giữa.',
      diagramType: 'battery_pack'
    }
  };

  window.App.Data.lessons.forEach(function (lesson) {
    var meta = LESSON_VOM_META[lesson.id];
    if (!meta || !Array.isArray(lesson.sections)) return;
    lesson.sections.forEach(function (sec) {
      if (sec && sec.vomBox) {
        if (!sec.vomBox.blackProbe) sec.vomBox.blackProbe = meta.blackProbe;
        if (!sec.vomBox.redProbe) sec.vomBox.redProbe = meta.redProbe;
        if (!sec.vomBox.diagramType) sec.vomBox.diagramType = meta.diagramType;
      }
    });
  });
})();
