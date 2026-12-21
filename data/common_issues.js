(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Data = window.App.Data || {};

  window.App.Data.vehicleFilters = [
    {
      id: 'all',
      label: 'Tất cả',
      voltageHint: 'Hiển thị đủ 22 ca bệnh thực chiến phổ biến nhất cho mọi dòng xe đạp điện & xe máy điện.'
    },
    {
      id: 'ebike48',
      label: 'Xe đạp điện 48V',
      voltageHint: 'Hệ 4 bình 12V = 48V (vừa sạc xong ~54–55V | nghỉ vài giờ ~51–52.4V | cắt áp ~42V). Chú ý đứt dây cổ lái, cọc bình lỏng, phanh mức thấp.'
    },
    {
      id: 'yadea',
      label: 'Xe máy điện YADEA',
      voltageHint: 'Hệ 60V/72V (tham khảo tùy đời xe — cần xác minh). Kiểm tra chữ P, chân chống điện, hộp chống trộm NFC và giắc Hall chống nước dưới gầm.'
    },
    {
      id: 'vinfast',
      label: 'Xe máy điện VinFast',
      voltageHint: 'Hệ 48V–72V (tùy đời xe: ắc quy hoặc pin LFP). VinFast còn bảo hành / pin LFP có CAN-bus: KHÔNG can thiệp BMS/CAN, chuyển trạm hãng!'
    }
  ];

  window.App.Data.safetyGateChecklist = {
    title: 'KHÓA XÁC NHẬN AN TOÀN BẮT BUỘC (VOM & NGUỒN TỔNG)',
    subtitle: 'Ca bệnh này liên quan trực tiếp đến nguồn áp cao 48V–72V hoặc IC công suất. Tích đủ cả 2 mục dưới đây để mở khóa các bước đo:',
    items: [
      {
        id: 'cb_off',
        text: 'Đã tắt CB tổng / Rút giắc nguồn (nếu tháo lắp)'
      },
      {
        id: 'vom_dc',
        text: 'Đã gạt đồng hồ VOM đúng thang DC V (không để thang Ohm đo nguồn)'
      }
    ],
    unlockButtonLabel: 'Mở khóa hướng dẫn đo VOM'
  };

  window.App.Data.commonIssues = [
    {
      id: 'issue_01_no_power',
      number: 1,
      title: 'Mất nguồn toàn bộ',
      shortSymptom: 'Bật khóa điện không lên màn hình, không đèn, không còi, không báo pin.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'no_power',
      keywords: ['mat nguon', 'khong len dien', 'toi om', 'cb', 'cau chi', 'o khoa', 'binh', 'bms'],
      quickCauses: [
        'Nhảy CB tổng (Aptomat) hoặc cháy tiếp điểm bên trong CB.',
        'Đứt cầu chì tổng, lỏng/ô-xy hóa cọc bình hoặc đứt dây cầu nối giữa các bình.',
        'Hỏng ổ khóa điện, đứt dây nguồn chính ở cổ lái hoặc Pin Lithium ngắt BMS.',
        'IC điều tốc hoặc bộ Đổi nguồn 12V bị chập kéo sụt nguồn.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_01_no_power_do_dien_ap_tong_tai_2_coc_bo',
          stepTitle: 'Đo điện áp tổng tại 2 cọc bộ bình / giắc pin',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Que Đỏ vào cực (+) tổng, Que Đen vào cực (-) tổng.',
          normalSpec: '48V: nghỉ ~51–52.4V / vừa sạc ~54–55V | 60V: nghỉ ~63.5–65.5V / vừa sạc ~67.5–69V | 72V: nghỉ ~76.2–78.6V / vừa sạc ~81–82.8V',
          faultSpec: '0V hoặc tụt sâu (< 40V ở xe 48V)',
          confidence: 'unverified',
          appliesTo: 'Ắc quy chì / Graphene 48V–72V (Pin LFP có ngưỡng riêng theo từng đời xe)',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Tách rõ áp vừa rút sạc (áp bề mặt cao hơn) và áp sau khi nghỉ vài giờ; tùy loại bình chì / Graphene / LFP',
          action: 'Nếu 0V: kiểm tra đứt cầu nối từng bình, đo từng bình ở thang DC 20V, hoặc kiểm tra BMS trên Pin Lithium.'
        },
        {
          id: 'chk_issue_01_no_power_do_dien_ap_dau_ra_cua_cb_ton',
          stepTitle: 'Đo điện áp đầu RA của CB tổng và sau cầu chì',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Que Đen giữ ở âm bình (-), Que Đỏ chấm lần lượt đầu vào và đầu ra CB.',
          normalSpec: 'Đầu ra CB bằng đúng áp bình',
          faultSpec: 'Đầu vào đủ áp nhưng đầu ra = 0V',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại bình (chì / Graphene / LFP) và thời điểm đo sau sạc',
          action: 'Tắt CB, rút nguồn đo thông mạch chập phía IC trước; nếu không chập thì thay CB/cầu chì mới.'
        },
        {
          id: 'chk_issue_01_no_power_do_day_vao_va_day_sau_o_khoa',
          stepTitle: 'Đo dây VÀO và dây SAU ổ khóa điện',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Bật chìa ON. Que Đen vào Âm chung, Que Đỏ đo chân vào (Đỏ) rồi chân ra (Cam/Tím/Nâu).',
          normalSpec: 'Cả chân vào và chân ra đều đủ áp bình',
          faultSpec: 'Chân vào có điện nhưng chân ra 0V',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Nối tắt thử 2 chân ổ khóa: nếu xe lên điện ngay thì thay ổ khóa mới.'
        }
      ],
      workshopTip: 'Với VinFast dùng pin LFP có CAN-bus hoặc xe còn bảo hành: kiểm tra cầu chì, CB và thử sạc zin trước; nếu vẫn mất nguồn TUYỆT ĐỐI KHÔNG can thiệp BMS/CAN — chuyển trạm hãng!'
    },
    {
      id: 'issue_02_no_throttle',
      number: 2,
      title: 'Lên điện nhưng không lên ga',
      shortSymptom: 'Đồng hồ sáng bình thường, còi đèn vẫn có nhưng vặn ga bánh sau đứng im.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: false,
      severity: 'medium',
      decisionBranchId: 'power_no_throttle',
      keywords: ['khong len ga', 'van ga khong chay', 'chu p', 'chan chong', 'ngat phanh', 'tay ga', 'hall'],
      quickCauses: [
        'Xe đang ở chế độ khóa P (Parking) hoặc chưa gạt hết chân chống cạnh.',
        'Kẹt công tắc ngắt phanh (đèn hậu phía sau sáng trưng dù không bóp phanh).',
        'Hỏng tay ga (mất dải tín hiệu 0.8V–4.2V) hoặc đứt dây tay ga chỗ cổ lái.',
        'Chết mắt Hall động cơ hoặc IC mất nguồn ổn áp 5V.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_02_no_throttle_kiem_tra_chu_p_chan_chong_di',
          stepTitle: 'Kiểm tra chữ P, chân chống điện & rút thử giắc ngắt phanh',
          vomRange: 'Quan sát + Rút giắc',
          probeSetup: 'Dựng chân chống giữa, kiểm tra taplo có chữ P không, xem đèn phanh sau có sáng liên tục không.',
          normalSpec: 'Mất chữ P, đèn phanh tắt khi thả tay phanh',
          faultSpec: 'Chữ P sáng mãi hoặc rút giắc phanh ra là xe chạy ngay',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Vệ sinh/thay công tắc chân chống hoặc công tắc tay phanh bên bị kẹt.'
        },
        {
          id: 'chk_issue_02_no_throttle_do_nguon_5v_va_day_tin_hieu',
          stepTitle: 'Đo nguồn +5V và dây tín hiệu Tay ga',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Bật khóa ON. Que Đen vào dây Đen tay ga; Que Đỏ đo dây Đỏ (+5V) rồi sang dây Xanh lá (tín hiệu) vừa đo vừa vặn ga.',
          normalSpec: 'Nguồn: 4.3V–5.0V | Tín hiệu: 0.8V (thả) → 3.8V–4.2V (hết ga)',
          faultSpec: 'Mất 5V hoặc tín hiệu đứng im 0V / 4.2V',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Nếu 5V đủ mà tín hiệu không lên -> Thay tay ga. Nếu mất 5V -> Rút giắc ga & Hall xem IC còn xuất 5V không.'
        },
        {
          id: 'chk_issue_02_no_throttle_do_3_day_tin_hieu_mat_hall_d',
          stepTitle: 'Đo 3 dây tín hiệu Mắt Hall động cơ',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Que Đen vào dây Đen giắc 5 dây Hall; Que Đỏ đo lần lượt Vàng, Xanh lá, Xanh dương và quay thật chậm bánh sau.',
          normalSpec: 'Cả 3 dây đều nhảy dứt khoát 0V ↔ ~4.8V',
          faultSpec: 'Có dây đứng im 0V hoặc ~5V mãi khi quay bánh',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Kiểm tra dây Hall chỗ trục bánh, nếu dây liền thì mở động cơ thay mắt Hall.'
        }
      ],
      workshopTip: 'Luôn dựng chân chống giữa cho bánh sau hổng đất trước khi rút giắc phanh hoặc cắm thử tay ga để tránh xe vọt bất ngờ trong tiệm.'
    },
    {
      id: 'issue_03_jerky_motor',
      number: 3,
      title: 'Vặn ga giật cục / kêu gừ gừ',
      shortSymptom: 'Vặn ga bánh rung giật mạnh, phát tiếng kêu "gừ gừ" hoặc phải lấy đà chân đẩy mới chạy được.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'jerky_or_heavy',
      keywords: ['giat cuc', 'keu gu', 'rung banh', 'mat pha', 'hall', 'ic', 'lay da'],
      quickCauses: [
        'Hỏng 1 trong 3 con mắt Hall trong động cơ hoặc lỏng/ô-xy hóa giắc 5 dây Hall.',
        'Lỏng, cháy mô-ve 1 trong 3 dây pha (mất 1 pha động cơ).',
        'Chết 1 nhánh MOSFET trong IC điều tốc.',
        'Đấu sai thứ tự pha / Hall sau khi thay IC mới mà chưa học lệnh lại.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_03_jerky_motor_kiem_tra_giac_hop_chia_3_day',
          stepTitle: 'Kiểm tra giắc hộp chia 3 dây pha & đo thông mạch cuộn dây',
          vomRange: 'Ω 200Ω / Thông mạch',
          probeSetup: 'Tắt CB, rút 3 dây pha khỏi IC. Chập 2 que VOM lấy giá trị bù que đo rồi kiểm tra đầu cốt và đo từng cặp 3 dây pha phía động cơ (lưu ý: thang bíp không bắt được rò vỏ ẩm điện trở cao, nghi ẩm nước cần thang MΩ / đồng hồ đo cách điện).',
          normalSpec: '3 cặp pha thông đều, điện trở rất nhỏ và gần bằng nhau (chênh rất ít sau khi trừ giá trị bù que đo), cốt đồng sáng chắc',
          faultSpec: '1 cặp không thông (OL), 1 cặp lệch hẳn, chạm vỏ trực tiếp hoặc đầu cốt chảy nhựa mô-ve',
          confidence: 'typical',
          appliesTo: 'Động cơ BLDC 3 pha (giá trị tuyệt đối tùy từng loại động cơ)',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Giá trị điện trở tuyệt đối tùy loại động cơ — luôn chập 2 que lấy giá trị bù trước khi đọc; rò ẩm điện trở cao cần thang MΩ / đồng hồ đo cách điện (cần dụng cụ riêng)',
          action: 'Cắt bỏ đầu cốt cháy, bấm cốt mới / hàn thiếc chắc chắn. Nếu đứt pha trong trục -> Kiểm tra bó dây trục bánh.'
        },
        {
          id: 'chk_issue_03_jerky_motor_do_3_day_tin_hieu_mat_hall_k',
          stepTitle: 'Đo 3 dây tín hiệu Mắt Hall khi quay chậm bánh sau',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Bật khóa ON. Que Đen vào dây Đen giắc Hall; Que Đỏ lần lượt chạm Vàng / Xanh lá / Xanh dương và xoay chậm bánh.',
          normalSpec: 'Cả 3 dây đều nhảy đều 0V ↔ 4.5V–5.0V',
          faultSpec: '1 hoặc 2 dây chết đứng ở 0V hoặc 5V',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Vệ sinh giắc 5 chân trước; nếu vẫn chết thì tháo động cơ thay mắt Hall hỏng.'
        },
        {
          id: 'chk_issue_03_jerky_motor_do_kiem_mosfet_tang_cong_sua',
          stepTitle: 'Đo kiểm MOSFET tầng công suất IC (khi đã rút nguồn)',
          vomRange: 'Ω Diode / Thông mạch',
          probeSetup: 'Tắt CB, rút hết dây IC. Que Đỏ vào Âm nguồn IC, Que Đen lần lượt chạm 3 dây pha; sau đó Que Đen vào Dương nguồn IC, Que Đỏ chạm 3 dây pha.',
          normalSpec: 'Cả 3 pha lên chỉ số đi-ốt đều nhau (~0.400–0.600V), không kêu bíp 0Ω',
          faultSpec: '1 pha lệch hẳn trị số, 0Ω kêu bíp hoặc đứt mạch (OL)',
          confidence: 'unverified',
          appliesTo: 'IC điều tốc động cơ 3 pha BLDC (tùy loại MOSFET)',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo: điện áp rơi đi-ốt nội MOSFET giữa 3 pha phải đều nhau (chỉ số tuyệt đối thay đổi tùy mã MOSFET & nhiệt độ)',
          action: 'Chắc chắn hỏng IC điều tốc -> Thay IC mới đúng dòng.'
        }
      ],
      workshopTip: 'PHẠM VI ÁP DỤNG: Mẹo rút giắc 5 dây Hall rồi vặn nhẹ ga (trên chân chống giữa) CHỈ áp dụng cho IC đa năng có chế độ chạy không cảm biến (sensorless). Với IC zin theo xe, rút Hall có thể làm xe KHÔNG chạy, giật mạnh hoặc ăn dòng cao — KHÔNG dùng mẹo này cho IC zin mà hãy đo VOM 3 dây Hall!'
    },
    {
      id: 'issue_04_heavy_wheel',
      number: 4,
      title: 'Đẩy xe nặng / khựng bánh',
      shortSymptom: 'Tắt chìa khóa rồi nhưng dắt xe rất nặng tay, quay bánh sau thấy khựng đều từng nấc như bị hãm từ.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'jerky_or_heavy',
      keywords: ['day nang', 'khung banh', 'bo banh', 'chap ic', 'mosfet', 'chap pha', 'vo vong bi'],
      quickCauses: [
        'Chập MOSFET trong IC điều tốc làm dính 2 hoặc 3 dây pha với nhau (nguyên nhân phổ biến nhất!).',
        'Dây pha bị nóng chảy dính chập vỏ vào nhau ở bó dây hoặc cổ trục bánh.',
        'Động cơ vào nước rỉ sét nam châm, vỡ vòng bi hoặc bó má phanh cơ.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_04_heavy_wheel_phep_thu_loai_tru_vang_rut_r',
          stepTitle: 'Phép thử loại trừ vàng: Rút rời 3 dây pha khỏi IC',
          vomRange: 'Thao tác tách dây + Quay tay',
          probeSetup: 'Tắt CB tổng. Tháo hẳn 3 dây pha (Vàng, Xanh lá, Xanh dương) khỏi hộp chia / IC rồi quay bánh sau bằng tay.',
          normalSpec: 'Bánh quay nhẹ tênh trở lại ngay → Động cơ TỐT, lỗi do chập IC!',
          faultSpec: 'Đã rút 3 dây pha nhưng bánh vẫn nặng khựng từng nấc',
          confidence: 'typical',
          appliesTo: 'Động cơ đùm BLDC 3 pha (tắt CB & rút rời 3 dây pha khỏi IC)',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Phép thử cơ-điện loại trừ nhanh chập MOSFET IC trước khi mở động cơ',
          action: 'Nếu quay nhẹ lại: đo MOSFET IC xác nhận rồi thay IC. Nếu vẫn khựng: kiểm tra chập bó dây pha vào trục hoặc mở động cơ kiểm tra rỉ/vòng bi/phanh.'
        },
        {
          id: 'chk_issue_04_heavy_wheel_do_chap_3_day_pha_voi_day_ng',
          stepTitle: 'Đo chập 3 dây pha với dây nguồn trên IC',
          vomRange: 'Ω Thông mạch / Diode',
          probeSetup: 'Khi đã rút sạch dây khỏi IC, đo giữa cực Dương (+)/Âm (-) của IC với từng dây pha.',
          normalSpec: 'Không kêu bíp ngắn mạch (0Ω), trị số đi-ốt 3 pha đều nhau',
          faultSpec: 'Kêu bíp thông thẳng (0Ω) giữa nguồn và 1 hoặc nhiều dây pha',
          confidence: 'typical',
          appliesTo: 'IC điều tốc 3 pha đã ngắt hoàn toàn nguồn và xả tụ',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Chỉ số đi-ốt 3 nhánh MOSFET phải gần bằng nhau; báo 0Ω kêu bíp là chập MOSFET',
          action: 'MOSFET trong IC đã chết chập -> Bắt buộc thay IC mới (không cố bật khóa vặn ga kẻo cháy dây!).'
        }
      ],
      workshopTip: 'CẢNH BÁO: Khi thấy bánh bị khựng từng nấc mà chưa rút dây pha ra kiểm tra, tuyệt đối không bật khóa vặn ga mạnh — dòng ngắn mạch sẽ làm cháy nổ bó dây động cơ ngay!'
    },
    {
      id: 'issue_05_auto_run',
      number: 5,
      title: 'Xe tự chạy dù không vặn ga',
      shortSymptom: 'Vừa bật chìa khóa điện lên (chưa đụng tay ga) bánh sau đã tự quay vù vù rất nguy hiểm.',
      vehicles: ['ebike48', 'yadea'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'auto_run_or_cutoff',
      keywords: ['tu chay', 'khong van ga', 'tay ga ket', 'hoc lenh', 'nuoc vao tay ga', 'nguy hiem'],
      quickCauses: [
        'Quên rút cặp dây học lệnh (2 dây trắng) sau khi vừa thay IC đa năng.',
        'Tay ga bị nước mưa vào chập dây Đỏ (+5V) sang dây Tín hiệu (Xanh lá), hoặc đứt dây Đen (GND) của tay ga.',
        'Kẹt cơ khí ống tay ga không hồi về vị trí 0, hoặc dây tín hiệu tay ga bị rò điện.',
        'Lỗi vi xử lý IC hoặc tính năng Cruise Control (ga tự động) bị kẹt nút.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_05_auto_run_dung_chan_chong_giua_kiem_tr',
          stepTitle: 'Dựng chân chống giữa & Kiểm tra dây học lệnh + Rút giắc tay ga',
          vomRange: 'An toàn cơ bản + Rút giắc',
          probeSetup: 'Dựng chắc chân chống giữa, tắt khóa. Kiểm tra xem 2 dây học lệnh có đang cắm nhau không, sau đó rút giắc 3 dây tay ga rồi bật khóa thử.',
          normalSpec: 'Rút giắc tay ga ra bánh đứng im hoàn toàn → Lỗi ở cụm Tay ga / dây tay ga',
          faultSpec: 'Đã rút giắc tay ga & dây học lệnh mà bánh vẫn tự quay',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Nếu rút tay ga mà hết tự chạy: đo tay ga bên dưới. Nếu vẫn tự quay: kiểm tra dây tín hiệu ga có bị chập dương không, nếu không -> Hỏng IC.'
        },
        {
          id: 'chk_issue_05_auto_run_do_dien_ap_day_tin_hieu_tay',
          stepTitle: 'Đo điện áp dây tín hiệu tay ga ở trạng thái THẢ GA',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Cắm giắc tay ga (bánh sau đang hổng đất!), bật khóa ON. Que Đen vào dây Đen, Que Đỏ vào dây Tín hiệu tay ga (không vặn ga).',
          normalSpec: 'Thả ga chuẩn phải là 0.8V – 1.0V',
          faultSpec: 'Thả ga mà điện áp đã nhảy sẵn lên 1.8V – 4.5V',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Thay tay ga mới và kiểm tra dây Đen (âm tay ga) có bị đứt ngầm làm áp tín hiệu vọt lên gần 5V không.'
        }
      ],
      workshopTip: 'Đứt dây ĐEN (Âm 5V) trên tay ga là bẫy rất phổ biến: khi dây Đen đứt, chân tín hiệu bị kéo vọt lên ~4.5V giống hệt đang vặn hết ga! Luôn dựng chống giữa trước khi bật khóa kiểm tra ca này.'
    },
    {
      id: 'issue_06_charger_always_green',
      number: 6,
      title: 'Sạc báo xanh (hoặc không chuyển trạng thái), không vào điện',
      shortSymptom: 'Cắm sạc vào xe nhưng đèn báo giữ nguyên như lúc chưa sạc, quạt không quay và bình không tăng điện (Lưu ý: quy ước màu đèn xanh/đỏ khác nhau giữa các hãng sạc — luôn đo VOM để xác nhận).',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'medium',
      decisionBranchId: 'charging_battery',
      keywords: ['sac xanh', 'khong vao dien', 'cuc sac', 'cong sac', 'dut day sac', 'cau chi sac'],
      quickCauses: [
        'Lỏng, gãy chân hoặc cháy ô-xy hóa cổng sạc 3 chấu trên xe / đầu cắm sạc.',
        'Đứt dây từ cổng sạc về bộ bình hoặc đứt cầu chì nhánh sạc (nhiều xe có cầu chì riêng cho đường sạc).',
        'CB tổng đang tắt (trên một số dòng xe đường sạc đi qua CB).',
        'Hỏng cục sạc (không xuất áp hoặc hỏng mạch nhận tải) hoặc Pin Lithium ngắt mạch bảo vệ sạc trong BMS.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_06_charger_always_green_do_dien_ap_dau_ra_cua_cuc_sa',
          stepTitle: 'Đo điện áp đầu ra của cục sạc (chưa cắm vào xe)',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Cắm cục sạc vào ổ điện 220V. Đặt que Đỏ vào chân (+) và que Đen vào chân (-) đầu giắc sạc (chú ý sơ đồ chân cổng 3 chấu).',
          normalSpec: 'Sạc 48V: ~55–59V | 60V: ~69–73.5V | 72V: ~83–88V',
          faultSpec: '0V hoặc áp quá thấp (Lưu ý: 1 số sạc thông minh VinFast/YADEA cần nhận áp bình mới mở đầu ra)',
          confidence: 'unverified',
          appliesTo: 'Các dòng cục sạc 48V / 60V / 72V (tùy hãng & loại pin/bình)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại cục sạc (quy ước màu đèn & cơ chế khóa áp không tải khác nhau tùy hãng)',
          action: 'Thử cắm một cục sạc sống đúng điện áp vào xe để đối chiếu nhanh ngay tại bàn.'
        },
        {
          id: 'chk_issue_06_charger_always_green_do_nguoc_dien_ap_binh_tai_co',
          stepTitle: 'Đo ngược điện áp bình tại cổng sạc trên thân xe',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Rút sạc ra. Đo trực tiếp 2 chân (+) và (-) ngay tại lỗ cắm sạc trên xe.',
          normalSpec: 'Có điện áp bằng đúng áp bộ bình (48V / 60V / 72V) — trừ xe có đi-ốt chống ngược',
          faultSpec: '0V (đứt dây từ cổng sạc về bình, đứt cầu chì sạc, hoặc tụt giắc sau ổ sạc)',
          confidence: 'unverified',
          appliesTo: 'Xe đạp điện & xe máy điện có cổng sạc 3 chấu (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại xe (một số đời có đi-ốt/BMS chống ngược sẽ đo ra 0V ở cổng sạc)',
          action: 'Mở nhựa kiểm tra mặt sau lỗ sạc (rất hay tuột mối hàn hoặc cháy đen), kiểm tra cầu chì đường sạc.'
        }
      ],
      workshopTip: 'KHÔNG kết luận sạc hỏng hay bình đầy chỉ từ màu đèn xanh/đỏ vì quy ước màu đèn khác nhau giữa các hãng sạc — luôn đo VOM đầu ra sạc và áp tại cổng sạc/cọc bình! Cẩn thận không để 2 đầu que trượt chạm nhau trong cổng sạc 3 chấu!'
    },
    {
      id: 'issue_07_charger_hot_no_cutoff',
      number: 7,
      title: 'Sạc rất nóng, sạc mãi không tự ngắt',
      shortSymptom: 'Cắm sạc qua đêm 10–12 tiếng sạc vẫn nóng và không ngắt, bình ắc quy nóng ran, có mùi khét/chua nhẹ (không chỉ nhìn màu đèn vì quy ước màu khác nhau theo hãng sạc).',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'charging_battery',
      keywords: ['sac nong', 'khong ngat', 'phong binh', 'sôi binh', 'den do mai', 'chay no'],
      quickCauses: [
        '1 hoặc nhiều bình ắc quy bị chai/chập ngăn (cell) nên điện áp tổng không bao giờ chạm ngưỡng đầy để sạc tự ngắt -> Sạc cứ bơm dòng mãi làm phồng hết các bình còn lại!',
        'Cục sạc hỏng mạch tự ngắt hoặc bị tăng điện áp đầu ra vượt chuẩn (ví dụ sạc 48V vọt lên 63V).',
        'Khách cắm nhầm cục sạc áp cao hơn (lấy sạc 60V sạc cho xe 48V).',
        'Quạt tản nhiệt trong cục sạc bị kẹt bụi không quay.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_07_charger_hot_no_cutoff_do_dien_ap_dau_ra_thuc_te_cu',
          stepTitle: 'Đo điện áp đầu ra thực tế của cục sạc',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Rút sạc khỏi xe, cắm vào nguồn 220V và đo điện áp đầu ra không tải của cục sạc.',
          normalSpec: '48V: 55–59V | 60V: 69–73.5V | 72V: 83–88V',
          faultSpec: 'Vượt ngưỡng (vd sạc 48V lên >60V) hoặc sạc ghi sai số V so với xe',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại cục sạc (quy ước màu đèn & điện áp đầu ra khác nhau tùy hãng)',
          action: 'Nếu áp sạc vượt chuẩn -> Bắt buộc thay cục sạc mới ngay để tránh làm phồng hỏng cả bộ bình mới.'
        },
        {
          id: 'chk_issue_07_charger_hot_no_cutoff_kiem_tra_tung_binh_ac_quy_nh',
          stepTitle: 'Kiểm tra từng bình ắc quy (nhiệt độ, độ phồng & điện áp riêng)',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Rút sạc, để nguội bớt rồi mở cốp sờ tay kiểm tra độ phồng và đo áp từng bình 12V.',
          normalSpec: 'Vỏ bình phẳng, các bình cân áp đều nhau (vừa rút sạc ~13.3–13.8V | sau khi nghỉ vài giờ ~12.7–13.1V)',
          faultSpec: 'Bình phồng rộp, nóng bỏng tay, hoặc có bình tụt dưới 11.5V trong khi bình khác >13.5V',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại cục sạc (quy ước màu đèn & điện áp đầu ra khác nhau tùy hãng)',
          action: 'Bình đã bị lệch áp / chập ngăn -> Đo tải toàn bộ và tư vấn khách thay bộ bình + kiểm tra lại sạc.'
        }
      ],
      workshopTip: 'NGUY CƠ CHÁY NỔ CAO: Khi khách mang xe đang nóng bỏng bình vào tiệm, lập tức rút sạc, mở cốp cho thoáng khí và để nguội hẳn trước khi tháo lắp. Nếu thay bộ bình mới mà không đo kiểm lại cục sạc cũ thì chỉ vài tuần là phồng tiếp!'
    },
    {
      id: 'issue_08_no_lights_horn',
      number: 8,
      title: 'Mất đèn / còi / xi nhan nhưng xe vẫn chạy',
      shortSymptom: 'Vặn ga xe vẫn chạy vèo vèo bình thường, nhưng bấm còi không kêu, bật đèn pha và xi nhan tối om.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: false,
      severity: 'medium',
      decisionBranchId: 'no_lights_horn',
      keywords: ['mat den', 'mat coi', 'xi nhan', 'doi nguon', '12v', 'dc-dc', 'cuc ha ap'],
      quickCauses: [
        'Hỏng cục Đổi nguồn hạ áp 12V (DC-DC từ 48V/60V/72V xuống 12V) — nguyên nhân chiếm tới 80%!',
        'Đứt cầu chì nhánh 12V hoặc tuột giắc 3 dây của cục Đổi nguồn.',
        'Đứt dây dương 12V (thường màu Vàng) hoặc dây Âm chung lên cụm công tắc tay lái.',
        'Cháy đồng thời bóng đèn (hiếm khi mất cả còi và xi nhan cùng lúc).'
      ],
      vomChecks: [
        {
          id: 'chk_issue_08_no_lights_horn_do_dien_ap_dau_vao_cuc_doi_n',
          stepTitle: 'Đo điện áp đầu VÀO cục Đổi nguồn 12V (DC-DC)',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Bật khóa ON. Que Đen vào dây Đen (Âm chung), Que Đỏ vào dây Đỏ đầu vào cục Đổi nguồn.',
          normalSpec: 'Có đủ 48V / 60V / 72V (theo điện áp xe)',
          faultSpec: '0V (mất nguồn sau khóa cấp vào cục đổi nguồn)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Nếu mất đầu vào: kiểm tra dây sau khóa từ ổ khóa xuống cục đổi nguồn.'
        },
        {
          id: 'chk_issue_08_no_lights_horn_do_dien_ap_dau_ra_12v_cua_cu',
          stepTitle: 'Đo điện áp đầu RA 12V của cục Đổi nguồn',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Giữ que Đen ở dây Đen, chuyển que Đỏ sang dây đầu RA 12V (thường màu Vàng).',
          normalSpec: '11.8V – 12.6V ổn định',
          faultSpec: '0V, tụt dưới 9V, hoặc vọt lên 48V–60V (thông thẳng gây cháy sạch bóng đèn!)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Nếu đầu vào đủ mà đầu ra sai áp -> Thay cục Đổi nguồn 12V mới (chọn đúng dải áp 48V–72V, dòng 10A).'
        },
        {
          id: 'chk_issue_08_no_lights_horn_kiem_tra_cau_chi_12v_do_ap_t',
          stepTitle: 'Kiểm tra cầu chì 12V & đo áp tại cùm công tắc đầu xe',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Nếu đầu ra cục đổi nguồn vẫn đủ 12V, đo tiếp dây 12V tại giắc cùm công tắc còi/đèn ở đầu xe.',
          normalSpec: 'Có đủ ~12V tới cụm công tắc',
          faultSpec: '0V tại đầu xe (đứt dây 12V dọc cổ phốt)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Kiểm tra dây gãy ở cổ lái hoặc đo thông mạch cục chớp xi nhan / nút còi.'
        }
      ],
      workshopTip: 'CẨN THẬN: Trước khi cắm cục Đổi nguồn 12V mới, kiểm tra sơ bộ xem dây 12V trên xe có bị chạm mát (chập ra khung/âm) không, kẻo vừa bật khóa lại cháy ngay cục mới.'
    },
    {
      id: 'issue_09_power_cut_riding',
      number: 9,
      title: 'Chạy 1 đoạn ngắt điện / hụt hơi',
      shortSymptom: 'Đứng yên bật khóa vẫn đầy vạch pin, nhưng kéo ga chở nặng hoặc chạy 500m–2km là tụt hết vạch, tắt phụt nguồn; nghỉ 1 lúc lại bật lên được.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'auto_run_or_cutoff',
      keywords: ['ngat dien', 'tut pin', 'hut hoi', 'chai binh', 'do tai', 'sut ap', 'cb nong', 'bms'],
      quickCauses: [
        'Bộ bình ắc quy đã chai/hỏng 1–2 bình: đo đứng yên đủ áp ảo, nhưng có tải tụt thảm dưới ngưỡng bảo vệ áp thấp của IC (~42V với xe 48V, ~52.5V với xe 60V).',
        'Cọc bình, giắc nguồn tổng hoặc tiếp điểm CB tổng bị lỏng/mô-ve -> chạy dòng cao bị nóng và sụt áp mạnh.',
        'CB tổng bị yếu (lão hóa thanh lưỡng kim) tự nhảy khi kéo ga lên dốc.',
        'Pin Lithium/LFP bị lệch cell nặng khiến BMS ngắt bảo vệ quá xả hoặc quá nhiệt.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_09_power_cut_riding_do_sut_ap_co_tai_bo_binh_cho',
          stepTitle: 'Đo sụt áp CÓ TẢI bộ bình (Chống bẫy đo không tải!)',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Dựng chân chống giữa, kẹp VOM vào 2 cực tổng bộ bình. Kéo hết ga kết hợp rà nhẹ phanh sau 3–5 giây (hoặc dùng máy đo tải chuyên dụng) và quan sát độ tụt áp.',
          normalSpec: 'Áp chỉ sụt nhẹ 2V–4V so với lúc đứng yên và đứng vững',
          faultSpec: 'Áp tụt thẳng xuống dưới 42V (xe 48V) / dưới 52V (xe 60V) / dưới 63V (xe 72V)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Chắc chắn có bình chai! Chuyển VOM về DC 20V đo tải từng bình lẻ để chỉ cho khách thấy đúng bình tụt dưới 10V.'
        },
        {
          id: 'chk_issue_09_power_cut_riding_kiem_tra_nhiet_do_giac_nguon',
          stepTitle: 'Kiểm tra nhiệt độ giắc nguồn, cầu nối bình và CB tổng',
          vomRange: 'Kiểm tra sụt áp + Cảm nhận nhiệt',
          probeSetup: 'Sờ kiểm tra giắc tổng, các đầu cốt bình và CB tổng sau khi chạy thử tải; đo áp trước và sau giắc nguồn khi kéo ga.',
          normalSpec: 'Các mối nối mát, áp trước & sau giắc chênh nhau < 0.3V',
          faultSpec: 'Giắc/cọc bình nóng rát, nhựa đổi màu, chênh áp > 1V',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Thay giắc chịu tải mới (giắc Anderson / cốt đồng bấm chặt), siết chặt ốc cọc bình, thay CB tổng mới nếu bị yếu.'
        }
      ],
      workshopTip: 'Đừng bao giờ phán bình tốt chỉ bằng cách đo đứng yên thấy 50V! Luôn kẹp VOM đo lúc CÓ TẢI (xem kỹ Bài 7) trước khi kết luận cho khách.'
    },
    {
      id: 'issue_10_error_code_m_e',
      number: 10,
      title: 'Báo lỗi M / E nhấp nháy trên đồng hồ',
      shortSymptom: 'Màn hình taplo nhấp nháy ký hiệu chữ M, cờ lê, hình tay ga, hình động cơ, hoặc mã lỗi E1/E2/E3/E4... và xe không chạy (hoặc chạy cực yếu).',
      vehicles: ['yadea', 'vinfast'],
      requiresSafetyGate: false,
      severity: 'medium',
      keywords: ['bao loi', 'chu m', 'ma loi', 'e1', 'e2', 'e3', 'nhap nhay', 'taplo', 'yadea', 'vinfast'],
      quickCauses: [
        'Ký hiệu chữ M (Motor) / Hình động cơ: Lỗi cảm biến mắt Hall động cơ hoặc lỏng/đứt giắc 5 dây Hall.',
        'Ký hiệu hình Tay ga / E1–E2 (tùy hãng): Lỗi cảm biến tay ga (tín hiệu >1.2V ngay khi bật khóa hoặc đứt dây 5V).',
        'Ký hiệu chữ ECU / IC / Chấm than: Lỗi IC điều tốc, mất giao tiếp dây dữ liệu 1 dây (YXT/SIF) hoặc lỗi CAN-bus (VinFast/YADEA).',
        'Ký hiệu vòng tròn phanh / (!) : Đang kẹt công tắc ngắt phanh.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_10_error_code_m_e_doc_dung_bieu_tuong_loi_tren',
          stepTitle: 'Đọc đúng biểu tượng lỗi trên màn hình trước khi tháo xe',
          vomRange: 'Quan sát taplo',
          probeSetup: 'Bật khóa ON, ghi lại chính xác ký hiệu đang sáng/nhấp nháy (Chữ M, hình Tay ga, hình IC/ECU, dấu (!), hay số mã lỗi).',
          normalSpec: 'Không có đèn báo lỗi, hiện READY hoặc 00 km/h',
          faultSpec: 'Hiện M (Motor/Hall) | Hình Tay ga | Hình ECU | Dấu (!) Phanh',
          confidence: 'unverified',
          appliesTo: 'YADEA, VinFast hoặc IC có LED báo lỗi (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại IC & từng đời xe YADEA / VinFast',
          action: 'Khoanh vùng đúng cụm theo biểu tượng — không tháo tràn lan cả xe!'
        },
        {
          id: 'chk_issue_10_error_code_m_e_kiem_tra_cum_loi_pho_bien_nh',
          stepTitle: 'Kiểm tra cụm lỗi phổ biến nhất: Mắt Hall (Lỗi M) hoặc Tay ga',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Lỗi M: đo 5 dây Hall (Đỏ-Đen ~4.8V; 3 dây pha Hall nhảy 0V↔4.8V khi quay bánh). Lỗi Tay ga: đo tín hiệu thả ga ~0.8V, vặn lên 4.2V.',
          normalSpec: 'Hall nhảy đủ 3 pha; Tay ga thả 0.8V → kéo 4.2V',
          faultSpec: 'Hall đứng im 1 dây / giắc lỏng nước vào; Tay ga lệch áp khi thả',
          confidence: 'unverified',
          appliesTo: 'YADEA, VinFast và xe máy điện đời mới (tùy từng đời xe)',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, dải áp tay ga & tín hiệu Hall có thể hơi khác tùy đời xe YADEA / VinFast',
          action: 'Xì khô vệ sinh giắc chống nước (hay bị mưa bắn vào gầm xe YADEA/VinFast), sau đó thay mắt Hall hoặc tay ga nếu đo hỏng.'
        },
        {
          id: 'chk_issue_10_error_code_m_e_kiem_tra_day_truyen_du_lieu',
          stepTitle: 'Kiểm tra dây truyền dữ liệu đồng hồ & nguồn ắc quy (VinFast / YADEA)',
          vomRange: 'V⎓ DC 200V / Kiểm tra giắc',
          probeSetup: 'Kiểm tra giắc truyền tín hiệu từ IC lên mặt đồng hồ (1 dây SIF hoặc 2 dây CAN) xem có bị ô-xy hóa chân giắc không.',
          normalSpec: 'Chân giắc sạch khô, không gãy chốt, điện áp bình đủ chuẩn',
          faultSpec: 'Chân giắc xanh rỉ, tuột dây hoặc bình quá yếu gây báo lỗi ECU',
          confidence: 'unverified',
          appliesTo: 'YADEA, VinFast hoặc IC có LED báo lỗi (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại IC & từng đời xe YADEA / VinFast',
          action: 'Vệ sinh giắc bằng dung dịch tiếp xúc RP7/xịt mạch, sạc đủ bình rồi tắt/mở lại CB để reset lỗi.'
        }
      ],
      workshopTip: 'Trên xe YADEA và VinFast đời mới, rửa xe xịt áp lực cao vào gầm/cổ lái rất dễ làm ẩm giắc Hall/Tay ga gây báo lỗi M — luôn xì khô giắc trước! Riêng VinFast còn bảo hành hoặc pin LFP có CAN-bus: KHÔNG can thiệp BMS/CAN, chuyển trạm hãng!'
    },
    {
      id: 'issue_11_unbalanced_cell',
      number: 11,
      title: 'Lệch áp / chết 1 bình lẻ trong bộ 4–5 bình',
      shortSymptom: 'Xe mới thay bình chưa lâu nhưng quãng đường đi tụt hẳn một nửa, sạc nóng bất thường ở một góc hộc bình.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'charging_battery',
      keywords: ['lech ap', 'chet 1 binh', 'binh le', 'do tai', 'phong 1 binh', 'ac quy'],
      quickCauses: [
        '1 bình trong bộ bị lỗi sản xuất, chập ngăn (cell) hoặc tụt nội trở sớm hơn các bình còn lại.',
        'Lắp lẫn 1 bình cũ với 3–4 bình mới làm bộ bình mất cân bằng nạp/xả.',
        'Cọc bình của 1 bình bị lỏng ốc mô-ve khiến bình đó không được sạc đầy đều.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_11_unbalanced_cell_do_dien_ap_khong_tai_tung_bi',
          stepTitle: 'Đo điện áp không tải từng bình 12V trong bộ',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Mở hộc bình, đo lần lượt từng bình 12V từ Bình 1 đến Bình 4/5 và ghi số ra giấy.',
          normalSpec: 'Các bình đều nhau ở cùng trạng thái (nghỉ vài giờ ~12.7–13.1V | vừa sạc xong ~13.3–13.8V), chênh lệch giữa các bình < 0.3V',
          faultSpec: 'Có 1 bình tụt hẳn dưới 11.5V (chập 1 ngăn 2V) trong khi các bình khác > 13V',
          confidence: 'unverified',
          appliesTo: 'Bộ bình ắc quy chì / Graphene 48V–72V (tùy đời xe)',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Luôn so sánh các bình ở cùng trạng thái (cùng vừa sạc xong hoặc cùng đã nghỉ vài giờ)',
          action: 'Khoanh tròn đúng bình lệch áp và chuyển sang bước đo tải xác nhận.'
        },
        {
          id: 'chk_issue_11_unbalanced_cell_do_tai_tung_binh_keo_ga_ra_p',
          stepTitle: 'Đo tải từng bình (kéo ga + rà phanh 3–5 giây hoặc kẹp máy phóng tải)',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Kẹp que đo trực tiếp vào 2 cực của từng bình khi dựng chống giữa kéo tải.',
          normalSpec: 'Mỗi bình khỏe giữ vững ≥ 11.0V khi tải',
          faultSpec: 'Bình hỏng tụt thẳng xuống 6V–9V (thậm chí đảo cực) chỉ sau 2 giây tải',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Nếu bộ bình còn mới (< 6 tháng): thay 1 bình cùng loại & sạc cân bằng; nếu đã cũ > 1.5 năm: tư vấn thay trọn bộ.'
        }
      ],
      workshopTip: 'Đừng bao giờ chỉ thay 1 bình mới tinh vào 3 bình đã dùng 2 năm — 3 bình cũ sẽ nhanh chóng phá hỏng luôn bình mới trong vài tháng!'
    },
    {
      id: 'issue_12_alarm_lock',
      number: 12,
      title: 'Lỗi chống trộm tự khóa bánh hoặc kêu liên tục',
      shortSymptom: 'Chưa bấm khóa nhưng xe tự kêu còi báo động inh ỏi, bật chìa khóa không chạy hoặc bánh sau bị ghì cứng kèm tiếng "tít tít".',
      vehicles: ['ebike48', 'yadea'],
      requiresSafetyGate: false,
      severity: 'medium',
      keywords: ['chong trom', 'khoa banh', 'keu lien tuc', 'remote', 'smartkey', 'bao dong'],
      quickCauses: [
        'Remote điều khiển bị cấn nút trong túi quần, kẹt phím hoặc sắp hết pin.',
        'Hộp chống trộm (cục nhựa đen gần IC) bị nước mưa vào chập mạch bên trong.',
        'Đứt/lỏng giắc 5 dây nối giữa bộ chống trộm và IC điều tốc.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_12_alarm_lock_thu_mo_khoa_bang_remote_kiem',
          stepTitle: 'Thử mở khóa bằng Remote & kiểm tra pin Remote',
          vomRange: 'Thao tác Remote',
          probeSetup: 'Bấm nút Mở khóa (hình ổ khóa mở) trên remote 2 lần; quan sát đèn LED đỏ trên remote có sáng mạnh không.',
          normalSpec: 'Xe kêu 2 tiếng "tít tít", mở khóa bánh và bật chìa chạy bình thường',
          faultSpec: 'Bấm không phản hồi, đèn remote mờ hoặc xe vẫn hú liên tục',
          confidence: 'unverified',
          appliesTo: 'Xe có bộ chống trộm Remote (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Thay thử pin remote (pin CR2032/27A) hoặc chuyển sang bước rút cách ly hộp chống trộm.'
        },
        {
          id: 'chk_issue_12_alarm_lock_rut_han_giac_bo_chong_trom_r',
          stepTitle: 'Rút hẳn giắc bộ chống trộm ra khỏi IC để loại trừ',
          vomRange: 'Thao tác rút giắc',
          probeSetup: 'Tắt CB, tìm cục chống trộm (thường cắm vào 2 giắc: giắc 2 dây nguồn + giắc 3 dây tín hiệu trên IC), rút cả 2 giắc ra rồi bật khóa cơ thử.',
          normalSpec: 'Rút chống trộm ra hết hú, bánh hết khóa và vặn ga chạy bình thường',
          faultSpec: 'Rút ra nhưng xe mất luôn nguồn lên taplo (xe loại chống trộm cắt nguồn sau khóa)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Nếu hết hú chạy được -> Hỏng hộp chống trộm, thay hộp mới. Nếu mất nguồn taplo -> Nối lại dây sau khóa trực tiếp từ ổ khóa.'
        }
      ],
      workshopTip: 'Trên nhiều xe YADEA/Xmen, khi đang chạy mà gặp ổ gà bị rung là bộ chống trộm ẩm nước tự khóa bánh rất nguy hiểm — rút giắc loại trừ là cách xử lý nhanh và an toàn nhất!'
    },
    {
      id: 'issue_13_reverse_3speed',
      number: 13,
      title: 'Hỏng nút số lùi / chế độ 3 tốc độ không chuyển',
      shortSymptom: 'Bấm nút số lùi (R) xe không lùi, hoặc gạt công tắc 1–2–3 / Eco–Sport tốc độ vẫn y nguyên không đổi.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: false,
      severity: 'medium',
      keywords: ['so lui', '3 toc do', 'eco', 'sport', 'cong tac', 'khong chuyen', 'cham'],
      quickCauses: [
        'Công tắc 3 tốc độ / nút R trên cùm tay lái bị ô-xy hóa tiếp điểm do nước mưa.',
        'Đứt dây tín hiệu 3 tốc độ / số lùi tại đoạn gập cổ lái.',
        'Tuột giắc nối 3 tốc độ ở cụm IC (hoặc IC mới thay chưa đấu lại dây 3 tốc độ / số lùi).'
      ],
      vomChecks: [
        {
          id: 'chk_issue_13_reverse_3speed_do_thong_mach_cong_tac_3_toc',
          stepTitle: 'Đo thông mạch công tắc 3 tốc độ / nút R (khi tắt khóa)',
          vomRange: 'Ω Thông mạch',
          probeSetup: 'Tắt khóa, rút giắc 3 dây công tắc tốc độ (hoặc 2 dây nút R). Đo thông mạch giữa dây giữa (GND) và 2 dây hai bên khi bấm/gạt công tắc.',
          normalSpec: 'Gạt nấc nào thì kêu BÍP thông mạch cặp dây nấc đó (~0Ω)',
          faultSpec: 'Bấm/gạt nhưng không kêu bíp (OL) hoặc thông chập liên tục',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Xịt vệ sinh tiếp điểm vào cùm công tắc hoặc thay công tắc mới.'
        },
        {
          id: 'chk_issue_13_reverse_3speed_thu_chap_tat_truc_tiep_chan',
          stepTitle: 'Thử chập tắt trực tiếp chân 3 tốc độ / số lùi tại giắc IC',
          vomRange: 'Thử trực tiếp tại IC (Chống giữa!)',
          probeSetup: 'Dựng chân chống giữa, bật khóa ON. Chạm nhẹ dây tín hiệu số lùi (hoặc tốc độ cao) với dây Đen (GND) ngay tại giắc IC rồi vặn nhẹ ga.',
          normalSpec: 'Bánh quay lùi (hoặc tăng tốc rõ rệt) → IC tốt, lỗi do đứt dây lên đầu xe!',
          faultSpec: 'Không thay đổi gì ngay tại IC → Hỏng cổng nhận lệnh của IC hoặc sai cặp dây',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Kiểm tra nối lại dây cổ phốt; lưu ý 1 số xe YADEA dùng nút bấm nhấn nhả (loại xung) thay vì công tắc gạt 3 nấc giữ cố định.'
        }
      ],
      workshopTip: 'Phân biệt 2 kiểu 3 tốc độ: Công tắc GẠT 3 nấc giữ vị trí (Xmen, 133S) và Nút NHẤN NHẢ đổi số tuần hoàn 1→2→3 (YADEA, xe đời mới). Hai loại này không thay lẫn cho nhau được!'
    },
    {
      id: 'issue_14_brake_light_switch',
      number: 14,
      title: 'Bóp phanh không sáng đèn hậu hoặc kẹt công tắc phanh mất ga',
      shortSymptom: 'Bóp phanh đèn hậu sau không sáng (rất nguy hiểm đi tối), hoặc ngược lại đèn hậu sáng trưng liên tục khiến vặn ga xe đứng im.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: false,
      severity: 'medium',
      decisionBranchId: 'power_no_throttle',
      keywords: ['den hau', 'den phanh', 'ket cong tac phanh', 'mat ga', 'tay phanh'],
      quickCauses: [
        'Công tắc hành trình nhỏ dưới cùm tay phanh bị kẹt lẫy nhựa, rỉ lò xo hoặc gãy chốt.',
        'Tay phanh bị cong/khô dầu không hồi hết về vị trí ban đầu sau khi té ngã.',
        'Cháy bóng đèn phanh sau (chỉ mất đèn nhưng bóp phanh vẫn ngắt ga bình thường).'
      ],
      vomChecks: [
        {
          id: 'chk_issue_14_brake_light_switch_do_thong_mach_cong_tac_tay_p',
          stepTitle: 'Đo thông mạch công tắc tay phanh trái và phải',
          vomRange: 'Ω Thông mạch',
          probeSetup: 'Tắt khóa, rút giắc 2 dây ngay dưới mỗi cùm tay phanh, đặt 2 que VOM vào 2 chân công tắc rồi bóp–thả tay phanh.',
          normalSpec: 'Thả phanh: không thông (OL) | Bóp phanh: kêu BÍP (~0Ω)',
          faultSpec: 'Thả phanh vẫn kêu bíp suốt (kẹt dính) hoặc bóp phanh vẫn OL (chết công tắc)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Tháo ốc thay công tắc phanh mới (giá rất rẻ, thay nhanh trong 5 phút) hoặc nắn lại tay phanh cong.'
        },
        {
          id: 'chk_issue_14_brake_light_switch_kiem_tra_dien_ap_12v_toi_duo',
          stepTitle: 'Kiểm tra điện áp +12V tới đuôi đèn hậu khi bóp phanh',
          vomRange: 'V⎓ DC 20V',
          probeSetup: 'Bật khóa ON, bóp tay phanh và đo 2 dây vào đèn phanh sau.',
          normalSpec: 'Bóp phanh có ~12V (nếu có 12V mà đèn không sáng -> Cháy bóng/mạch LED hậu)',
          faultSpec: '0V khi bóp phanh dù công tắc tốt -> Đứt dây từ đầu xe xuống đuôi đèn',
          confidence: 'unverified',
          appliesTo: 'Xe điện dùng hệ thống đèn hậu 12V (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Thay bóng LED đèn hậu 12V hoặc kiểm tra dây dọc sườn sau.'
        }
      ],
      workshopTip: 'Mỗi xe có tới 2 công tắc phanh (trái & phải) đấu song song nhau! Khi gặp lỗi đèn phanh sáng trưng mất ga, hãy rút từng bên một để biết chính xác bên nào đang kẹt.'
    },
    {
      id: 'issue_15_brake_drag_drain',
      number: 15,
      title: 'Kẹt phanh đĩa / bố thắng làm xe ì và nhanh hết điện',
      shortSymptom: 'Khách than xe dạo này chạy yếu, ì máy, thả ga xe khựng lại ngay không trớn, mới sạc đầy mà đi được nửa đường đã hết pin.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: false,
      severity: 'medium',
      keywords: ['ket phanh dia', 'bo thang', 'xe i', 'nhanh het dien', 'nong dia phanh', 'heo dau'],
      quickCauses: [
        'Piston heo dầu phanh đĩa bám bùn đất bị kẹt không hồi về, ép má phanh cọ liên tục vào đĩa.',
        'Đĩa phanh bị cong vênh do va chạm hoặc quên mở khóa đĩa.',
        'Trục cam phanh đùm cơ bị khô mỡ / rỉ sét nước mưa, hoặc ốc tăng phanh vặn quá căng.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_15_brake_drag_drain_kiem_tra_do_quay_tu_do_cua_c',
          stepTitle: 'Kiểm tra độ quay tự do của cả bánh trước và bánh sau',
          vomRange: 'Quay tay & Kiểm tra nhiệt đĩa',
          probeSetup: 'Dựng chân chống giữa, quay mạnh lần lượt bánh trước và bánh sau, lắng nghe tiếng rít má phanh và sờ nhẹ đĩa phanh sau khi chạy thử.',
          normalSpec: 'Bánh quay trơn mượt nhiều vòng tự do, không tiếng cọ rít, đĩa phanh mát',
          faultSpec: 'Bánh quay nặng dừng ngay sau 1 vòng, nghe tiếng xẹt xẹt, đĩa phanh nóng bỏng!',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Xác định đúng bánh bị bó để vệ sinh heo dầu/má phanh — ĐỪNG vội báo khách thay bình ắc quy oan!'
        },
        {
          id: 'chk_issue_15_brake_drag_drain_kiem_tra_lai_do_an_phanh_don',
          stepTitle: 'Kiểm tra lại độ ăn phanh & dòng không tải sau khi xả kẹt',
          vomRange: 'V⎓ DC 200V (Đo sụt áp thử)',
          probeSetup: 'Sau khi vệ sinh piston/trục cam phanh và bơm đủ hơi lốp, kéo ga không tải trên chống giữa xem áp bình có ổn định và bánh quay nhẹ không.',
          normalSpec: 'Bánh quay nhẹ, xe lướt êm, áp bình không sụt bất thường',
          faultSpec: 'Xả phanh rồi mà bánh sau vẫn khựng từng nấc -> Kiểm tra chập MOSFET IC (Bệnh #4)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Thay dầu phanh DOT3/DOT4 mới nếu dầu cũ đặc đen, tra mỡ chịu nhiệt vào chốt trượt heo dầu.'
        }
      ],
      workshopTip: 'Rất nhiều xe khách tưởng bị chai bình nhưng thực ra chỉ bị kẹt phanh đĩa trước! Luôn quay thử cả 2 bánh bằng tay ngay khi nhận xe vào tiệm.'
    },
    {
      id: 'issue_16_rain_wash_glitch',
      number: 16,
      title: 'Xe đi mưa / rửa xe bị chập chờn ga hoặc báo lỗi',
      shortSymptom: 'Vừa đi qua vũng nước ngập hoặc rửa xe xong thì vặn ga lúc được lúc không, đồng hồ nhấp nháy lỗi chữ M/tay ga, hoặc bật khóa tối om.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'auto_run_or_cutoff',
      keywords: ['di mua', 'rua xe', 'ngap nuoc', 'am giac', 'chap chon', 'bao loi'],
      quickCauses: [
        'Nước xịt áp lực cao chui vào giắc 5 dây Hall dưới gầm, giắc 3 dây tay ga hoặc công tắc phanh/chân chống điện.',
        'Nước lọt vào cụm tay ga ở tay lái làm rò điện từ dây +5V sang dây tín hiệu.',
        'Nước tràn vào cốp yên làm ẩm giắc IC hoặc tràn vào trục động cơ bánh sau.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_16_rain_wash_glitch_tat_cb_ngay_xi_kho_toan_bo_g',
          stepTitle: 'Tắt CB ngay & Xì khô toàn bộ giắc nhạy cảm (Hall, Tay ga, Chân chống, Phanh)',
          vomRange: 'Tắt CB + Súng hơi xì khô',
          probeSetup: 'Gạt OFF CB tổng. Rút lần lượt giắc 5 dây Hall, giắc tay ga, giắc công tắc chân chống và giắc IC; soi nước đọng bên trong rồi xì hơi thật khô.',
          normalSpec: 'Các chân đồng sạch sáng, khô hoàn toàn, không đóng rỉ xanh',
          faultSpec: 'Có nước đọng trong gioăng giắc hoặc chân đồng sùi xanh ô-xy hóa',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Xịt dung dịch vệ sinh tiếp xúc điện (RP7/xịt mạch khô nhanh) rồi cắm chắc lại từng giắc.'
        },
        {
          id: 'chk_issue_16_rain_wash_glitch_do_kiem_ro_vo_dong_co_tin_hi',
          stepTitle: 'Đo kiểm rò vỏ động cơ & tín hiệu 5V sau khi xì khô',
          vomRange: 'Ω 200Ω / MΩ & V⎓ DC 20V',
          probeSetup: 'Trước khi bật điện: đo 3 dây pha với trục bánh (phải OL). LƯU Ý: thang thông mạch bíp chỉ bắt chạm vỏ trực tiếp, KHÔNG bắt được rò điện trở cao khi nước ngấm cuộn dây — muốn đo rò ẩm cần thang MΩ trên VOM hoặc đồng hồ đo cách điện (Megohmmeter, cần dụng cụ riêng). Sau khi sấy khô mới bật điện đo tay ga & Hall.',
          normalSpec: 'Động cơ không rò vỏ; tay ga & Hall hoạt động mượt, hết báo lỗi trên taplo',
          faultSpec: 'Động cơ chạm vỏ trực tiếp, rò cách điện ở thang MΩ hoặc nghe tiếng nước óc ách trong mâm bánh sau',
          confidence: 'typical',
          appliesTo: 'Động cơ BLDC & hệ thống điện xe sau khi đi mưa/ngập nước',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Thang thông mạch (bíp) không phát hiện được rò điện trở cao do nước ẩm trong cuộn dây — cần thang MΩ hoặc đồng hồ đo cách điện chuyên dụng (cần dụng cụ riêng)',
          action: 'Bắt buộc tháo nắp động cơ xả nước, sấy khô cuộn dây và tra mỡ 2 vòng bi ngay trong ngày tránh rỉ cứng nam châm!'
        }
      ],
      workshopTip: 'Nhắc khách hàng: khi rửa xe tuyệt đối không xịt vòi áp lực thẳng vào mặt đồng hồ, cùm tay ga, trục bánh sau và gầm cốp chứa IC!'
    },
    {
      id: 'issue_17_full_bars_instant_drop',
      number: 17,
      title: 'Đồng hồ báo đầy vạch nhưng chạy vài trăm mét tụt sạch',
      shortSymptom: 'Bật khóa lên thấy full 4–5 vạch pin xanh lét, nhưng vừa vặn ga lên dốc hoặc chạy 300m–500m là tụt thẳng xuống vạch đỏ rồi tắt máy.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'charging_battery',
      keywords: ['day vach', 'tut sach', 'vai tram met', 'ao pin', 'chai binh', 'sut ap'],
      quickCauses: [
        'Bộ bình ắc quy bị chai nặng (điện áp ảo lúc đứng yên vẫn cao khiến đồng hồ báo đầy 100%).',
        'Giắc nguồn tổng từ bình lên xe bị ô-xy hóa/cháy sém gây sụt áp lớn ngay khi kéo ga.',
        'Khách lắp sai đồng hồ (ví dụ lắp mặt đồng hồ 48V lên xe 60V nên lúc nào cũng báo đầy 100% dù bình đã gần cạn!).'
      ],
      vomChecks: [
        {
          id: 'chk_issue_17_full_bars_instant_drop_so_sanh_dien_ap_vom_khong_ta',
          stepTitle: 'So sánh điện áp VOM không tải vs có tải (Dựng chống giữa)',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Đo áp tổng khi đứng yên, sau đó giữ que đo và vặn hết ga + rà nhẹ phanh 4 giây.',
          normalSpec: 'Đứng yên ~51V/63V → Kéo tải giữ vững ≥ 46V (48V) hoặc ≥ 58V (60V)',
          faultSpec: 'Đứng yên 50V nhưng kéo tải tụt ngay xuống 38V–41V (đồng hồ tụt hết vạch!)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại bình (chì / Graphene / LFP) và thời điểm đo sau sạc',
          action: 'Đo tải từng bình 12V (DC 20V) để chỉ rõ các bình chai và tư vấn thay bộ bình mới.'
        },
        {
          id: 'chk_issue_17_full_bars_instant_drop_kiem_tra_sut_ap_tren_day_ngu',
          stepTitle: 'Kiểm tra sụt áp trên dây nguồn chính (Cọc bình → IC)',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Đo áp tại cọc bình và đo áp ngay tại 2 dây nguồn vào IC trong lúc đang kéo tải.',
          normalSpec: 'Áp tại IC và áp tại cọc bình gần bằng nhau (chênh < 0.5V)',
          faultSpec: 'Tại bình vẫn 48V nhưng tới IC chỉ còn 41V (sụt 7V trên đường dây!)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Kiểm tra ngay cọc bình, giắc nguồn tổng, CB tổng bị mô-ve nóng lỏng -> Bấm lại đầu cốt mới.'
        }
      ],
      workshopTip: 'Phép so sánh áp tại bình vs áp tại IC khi kéo tải cực kỳ lợi hại: giúp bạn không bao giờ thay nhầm bộ bình khi xe chỉ bị lỏng giắc tổng hoặc cháy tiếp điểm CB!'
    },
    {
      id: 'issue_18_melted_connector',
      number: 18,
      title: 'Nóng chảy giắc nguồn tổng / giắc pha động cơ do mô-ve',
      shortSymptom: 'Có mùi khét nhựa ở cốp yên, xe chạy chập chờn lúc có điện lúc mất hoặc rung giật, mở ra thấy giắc nhựa trắng chảy biến dạng đen kịt.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'jerky_or_heavy',
      keywords: ['nong chay', 'chay giac', 'mo ve', 'mui khet', 'hop chia pha', 'chay day'],
      quickCauses: [
        'Đầu cốt bấm lỏng hoặc chân giắc lâu ngày mất độ đàn hồi gây mô-ve tiếp xúc kém.',
        'Thợ trước nối dây pha/dây nguồn bằng cách xoắn tay sơ sài rồi quấn băng keo mỏng.',
        'Khách thường xuyên chở quá nặng leo dốc dài làm dòng qua giắc vượt ngưỡng chịu tải.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_18_melted_connector_tat_cb_cat_bo_hoan_toan_doan',
          stepTitle: 'Tắt CB, cắt bỏ hoàn toàn đoạn dây & nhựa đã bị cháy giòn',
          vomRange: 'Tắt CB + Kiểm tra lõi đồng',
          probeSetup: 'Tắt CB tổng và rút nguồn bình. Cắt lùi vào phía trong cho tới khi thấy lõi đồng sáng bóng (không còn đen xỉn/giòn gãy).',
          normalSpec: 'Lõi dây đồng sáng màu, mềm dẻo',
          faultSpec: 'Lõi đồng đen xỉn, cứng giòn (nếu hàn hay bấm cốt trên lõi đồng cháy sẽ nhanh mô-ve lại!)',
          confidence: 'unverified',
          appliesTo: 'Dây nguồn chính & dây pha chịu tải cao (chọn tiết diện theo công suất động cơ)',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Tiết diện dây tải lớn phụ thuộc công suất động cơ và dòng thực tế — chưa kiểm chứng bảng chuẩn tại tiệm (xem Bài 14 & TODO_XAC_MINH.md)',
          action: 'Cắt bỏ sạch đoạn đồng cháy xỉn; nếu dây quá ngắn phải nối thêm dây đồng mềm có tiết diện bằng hoặc lớn hơn dây zin, chọn theo công suất động cơ (cần xác minh theo công suất — xem Bài 14).'
        },
        {
          id: 'chk_issue_18_melted_connector_do_chap_3_day_pha_2_day_nguo',
          stepTitle: 'Đo chập 3 dây pha & 2 dây nguồn sau khi làm lại mối nối',
          vomRange: 'Ω Thông mạch / 200Ω',
          probeSetup: 'Trước khi bật lại CB, chập 2 que VOM lấy giá trị bù rồi đo chắc chắn 2 dây nguồn không chập nhau và 3 dây pha thông đều gần bằng nhau, không chạm vỏ.',
          normalSpec: 'Không chập nguồn; 3 cặp dây pha gần bằng nhau (chênh rất ít sau khi trừ điện trở que đo), cách điện kín hoàn toàn',
          faultSpec: 'Báo chập 0Ω (vỏ nhựa chảy làm dính chập sâu bên trong bó dây hoặc chết theo IC)',
          confidence: 'typical',
          appliesTo: 'Dây nguồn chính & 3 dây pha động cơ sau khi sửa mối nối',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Giá trị điện trở 3 pha tuyệt đối tùy động cơ — luôn chập 2 que lấy giá trị bù trước khi đo; đo rò ẩm cần thang MΩ / đồng hồ đo cách điện',
          action: 'Bấm đầu cốt đồng mới + lắp hộp chia pha sứ/nhựa chịu nhiệt hoặc hàn thiếc ngấu + bọc 2 lớp ống gen co nhiệt.'
        }
      ],
      workshopTip: 'Xử lý triệt để ca cháy giắc: luôn thay sang giắc chịu dòng cao (như giắc Anderson 50A cho dây nguồn, hộp chia sứ siết ốc cho 3 dây pha) để khách chạy bền nhiều năm không bị lại.'
    },
    {
      id: 'issue_19_ignition_nfc_glitch',
      number: 19,
      title: 'Ổ khóa cơ chập chờn hoặc mất tín hiệu thẻ NFC / Smartkey',
      shortSymptom: 'Bật chìa khóa phải lắc qua lắc lại mới lên đèn (hoặc đi qua ổ gà tắt phụt xe), hoặc quẹt thẻ từ NFC / bấm Smartkey không mở được điện.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'medium',
      decisionBranchId: 'no_power',
      keywords: ['o khoa', 'chap chon', 'the nfc', 'smartkey', 'quet the', 'tat xe', 'chia khoa'],
      quickCauses: [
        'Lá đồng tiếp điểm bên trong ổ khóa cơ bị mòn, đánh lửa đen hoặc nước mưa làm rỉ sét.',
        'Dây nguồn lên ổ khóa bị gãy ngầm 1 phần lõi ở vị trí cổ lái.',
        'Thẻ NFC hỏng chip, quẹt sai vùng anten trên mặt đồng hồ, hoặc lỗi mạch nhận thẻ NFC trong đồng hồ/hộp điều khiển YADEA.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_19_ignition_nfc_glitch_do_ap_day_vao_day_sau_o_khoa',
          stepTitle: 'Đo áp dây vào & dây sau ổ khóa khi lắc nhẹ chìa khóa',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Bật chìa ON, kẹp que Đen vào âm chung, que Đỏ vào dây SAU ổ khóa rồi lắc nhẹ chìa khóa và bẻ cổ lái trái–phải.',
          normalSpec: 'Điện áp giữ cứng 48V/60V/72V không nhấp nháy',
          faultSpec: 'Số nhảy loạn về 0V rồi lên lại khi lắc chìa hoặc bẻ cổ lái',
          confidence: 'unverified',
          appliesTo: 'YADEA, VinFast hoặc IC có LED báo lỗi (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại IC & từng đời xe YADEA / VinFast',
          action: 'Nếu lắc chìa bị mất áp -> Thay ổ khóa cơ mới. Nếu bẻ cổ lái bị mất áp -> Tìm dây gãy ngầm dọc cổ phốt.'
        },
        {
          id: 'chk_issue_19_ignition_nfc_glitch_kiem_tra_nguon_cho_48v_60v_c',
          stepTitle: 'Kiểm tra nguồn chờ 48V/60V cấp vào đầu đọc NFC / Smartkey',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Với xe mở khóa thẻ NFC (YADEA...): đo dây dương thường trực cấp tới mặt đồng hồ/hộp NFC và thử quẹt cả 2 thẻ zin (thẻ chính + thẻ phụ).',
          normalSpec: 'Nguồn chờ đủ áp bình; quẹt thẻ phụ mở lên ngay → Hỏng thẻ chính (sao chép lại thẻ)',
          faultSpec: 'Mất nguồn chờ (kiểm tra CB/cầu chì) hoặc đủ nguồn nhưng cả 2 thẻ đều không nhận',
          confidence: 'unverified',
          appliesTo: 'YADEA, VinFast hoặc IC có LED báo lỗi (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại IC & từng đời xe YADEA / VinFast',
          action: 'Tắt CB tổng 30 giây rồi bật lại để reset mạch NFC; nếu vẫn liệt cả 2 thẻ cần kiểm tra mặt đồng hồ/cụm nhận NFC.'
        }
      ],
      workshopTip: 'Với ổ khóa cơ bị chập chờn do đi mưa, đừng chỉ xịt RP7 tạm vì dầu bôi trơn kết hợp tia lửa điện 48–60V rất nhanh bám muội đen trở lại — thay ổ khóa mới cho khách sẽ bền và an toàn hơn hẳn.'
    },
    {
      id: 'issue_20_motor_grinding_noise',
      number: 20,
      title: 'Động cơ phát tiếng kêu lạch cạch / rào rào (Bạc đạn / Nam châm)',
      shortSymptom: 'Chạy xe hoặc dắt bánh sau nghe tiếng kêu lạch cạch, rào rào bên trong mâm bánh, lắc ngang bánh sau thấy bị rơ lắc.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'jerky_or_heavy',
      keywords: ['keu lach cach', 'rao rao', 'bac dan', 'vong bi', 'be nam cham', 'ro banh', 'dong co'],
      quickCauses: [
        'Hư, rỉ vỡ 1 hoặc 2 vòng bi (bạc đạn) trục bánh sau do nước vào lâu ngày (phổ biến nhất!).',
        'Rỉ sét bong keo rơi viên nam châm vĩnh cửu bên trong vành rô-to cạ vào lõi thép stato.',
        'Lỏng ốc trục bánh sau hoặc vỡ phốt chắn nước trục động cơ.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_20_motor_grinding_noise_kiem_tra_do_ro_ngang_truc_ba',
          stepTitle: 'Kiểm tra độ rơ ngang trục bánh & phân biệt tiếng kêu cơ khí vs điện',
          vomRange: 'Kiểm tra cơ khí (Tắt CB)',
          probeSetup: 'Dựng chống giữa, tắt CB. Nắm 2 mép lốp bánh sau lắc ngang trái–phải xem trục có độ rơ không, rồi quay bánh nghe tiếng rào rào/lạch cạch.',
          normalSpec: 'Bánh chắc chắn không rơ ngang, quay êm ru không tiếng sột soạt kim loại',
          faultSpec: 'Bánh rơ lắc cộc cộc (vỡ bạc đạn) hoặc tiếng gõ lạch cạch theo vòng quay (bong nam châm!)',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          action: 'Rút hết giắc dây pha & Hall, tháo bánh sau mở nắp động cơ kiểm tra bên trong ngay — để chạy tiếp sẽ cạ rách cuộn dây đồng!'
        },
        {
          id: 'chk_issue_20_motor_grinding_noise_do_cach_dien_thong_mach_3_ph',
          stepTitle: 'Đo cách điện & thông mạch 3 pha sau khi mở nắp động cơ',
          vomRange: 'Ω 200Ω / MΩ (Đo cách điện)',
          probeSetup: 'Kiểm tra lõi cuộn đồng xem có bị nam châm cào xước không; chập 2 que lấy giá trị bù rồi đo 3 cặp pha gần bằng nhau và đo với vỏ trục. Lưu ý: thang thông mạch (bíp) không bắt được rò điện trở cao khi ẩm nước — muốn đo rò ẩm cần thang MΩ hoặc đồng hồ đo cách điện (cần dụng cụ riêng).',
          normalSpec: 'Cuộn đồng còn nguyên lớp men cách điện, 3 cặp pha gần bằng nhau, không chạm vỏ trực tiếp (và không rò ở thang MΩ nếu ẩm)',
          faultSpec: 'Cuộn đồng bị cào trầy chạm vỏ, rò cách điện hoặc đứt sợi đồng',
          confidence: 'typical',
          appliesTo: 'Động cơ đùm BLDC sau khi mở nắp kiểm tra',
          source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
          referenceNote: 'Luôn chập 2 que lấy giá trị bù khi đo 3 cặp pha; thang bíp không phát hiện rò điện trở cao do nước/ẩm (cần thang MΩ hoặc Megohmmeter)',
          action: 'Thay cặp vòng bi tốt (SKF/NSK đúng mã 6202/6203/6004...), thay phốt chắn nước mới, dán lại nam châm bằng keo AB/epoxy chịu nhiệt nếu bong.'
        }
      ],
      workshopTip: 'CẢNH BÁO KHI MỞ ĐỘNG CƠ: Lực hút nam châm rất mạnh! Khi rút nắp hoặc lắp rô-to lại vào lõi đồng, đặt tay tránh mép kẹp để không bị nam châm giật kẹp dập ngón tay!'
    },
    {
      id: 'issue_21_charger_blinking_bms',
      number: 21,
      title: 'Sạc báo đỏ rồi tắt ngắt liên tục (Lỗi bảo vệ / Pin Lithium tụt sâu)',
      shortSymptom: 'Cắm sạc vào thấy đèn nháy đỏ–xanh liên tục, quạt quay 2 giây rồi tắt, lặp đi lặp lại không chịu sạc ổn định.',
      vehicles: ['ebike48', 'yadea', 'vinfast'],
      requiresSafetyGate: true,
      severity: 'high',
      decisionBranchId: 'charging_battery',
      keywords: ['nhay do xanh', 'ngat lien tuc', 'pin lithium', 'bms', 'tut ap sau', 'kich pin', 'sac'],
      quickCauses: [
        'Khối Pin Lithium / LFP bị cạn kiệt sâu dưới ngưỡng cho phép khiến mạch BMS đóng–ngắt bảo vệ liên tục.',
        '1 chuỗi cell trong pin bị lệch áp cao chạm ngưỡng ngắt sạc (OVP) ngay khi dòng sạc vừa vào.',
        'Cục sạc bị lỗi mạch nguồn sơ cấp/tụ lọc yếu (tải lên là sập nguồn khởi động lại liên tục), hoặc giắc sạc tiếp xúc chập chờn.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_21_charger_blinking_bms_thu_doi_chieu_bang_1_cuc_sac',
          stepTitle: 'Thử đối chiếu bằng 1 cục sạc chuẩn khác (đúng loại Chì / Lithium)',
          vomRange: 'V⎓ DC 200V + Thử chéo sạc',
          probeSetup: 'Đo áp đầu ra cục sạc cũ và cắm thử 1 cục sạc sống đúng chuẩn vào xe/pin xem còn hiện tượng nháy ngắt liên tục không.',
          normalSpec: 'Cắm sạc chuẩn mới vào chạy ổn định, quạt quay đều và đo thấy điện áp bình/pin tăng dần (KHÔNG kết luận chỉ từ màu đèn xanh/đỏ vì quy ước màu khác nhau theo hãng sạc) → Hỏng cục sạc cũ!',
          faultSpec: 'Cắm sạc chuẩn mới vào vẫn nháy ngắt liên tục → Lỗi nằm ở khối Pin / mạch BMS / bộ bình!',
          confidence: 'unverified',
          appliesTo: 'Các dòng xe áp dụng của ca bệnh này (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại cục sạc (quy ước màu đèn & điện áp đầu ra khác nhau tùy hãng)',
          action: 'Nếu hỏng sạc -> Thay sạc chuẩn đúng chủng loại. Nếu lỗi ở pin -> Chuyển sang bước đo áp khối pin.'
        },
        {
          id: 'chk_issue_21_charger_blinking_bms_do_dien_ap_thuc_te_tai_giac',
          stepTitle: 'Đo điện áp thực tế tại giắc Pin Lithium / LFP',
          vomRange: 'V⎓ DC 200V',
          probeSetup: 'Rút sạc, đo điện áp tại 2 cực giắc nguồn của khối Pin Lithium / LFP.',
          normalSpec: 'Pin 48V: 44–54.6V | Pin 60V: 55–67.2V | Pin LFP VinFast: 60–73V',
          faultSpec: '0V hoặc áp ảo rất thấp (< 35V) do BMS ngắt bảo vệ quá xả / lỗi lệch cell',
          confidence: 'unverified',
          appliesTo: 'YADEA, VinFast hoặc IC có LED báo lỗi (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại IC & từng đời xe YADEA / VinFast',
          action: 'Tuyệt đối không dùng sạc ắc quy chì kích bừa! Riêng xe VinFast còn bảo hành hoặc pin LFP có CAN-bus: KHÔNG can thiệp BMS/CAN, chuyển trạm hãng! Pin phổ thông bàn giao thợ chuyên pin kiểm tra cân bằng cell & BMS.'
        }
      ],
      workshopTip: 'Với Pin Lithium để bỏ không 2–3 tháng bị tụt sâu: kích sạc sai dòng hoặc cắm sạc ắc quy chì có thể gây phồng nổ pin ngay lập tức — luôn kiểm tra đúng loại sạc trước khi cắm!'
    },
    {
      id: 'issue_22_yadea_vinfast_dash_icons',
      number: 22,
      title: 'Lỗi báo biểu tượng Tay ga / Động cơ / IC trên đồng hồ YADEA & VinFast',
      shortSymptom: 'Mặt đồng hồ điện tử sáng lên 1 trong các biểu tượng cảnh báo: Hình Tay ga, Hình Động cơ / M, Hình Cờ lê / ECU hoặc Đèn phanh (!) và xe không cho vặn ga.',
      vehicles: ['yadea', 'vinfast'],
      requiresSafetyGate: false,
      severity: 'medium',
      keywords: ['bieu tuong', 'tay ga', 'dong co', 'co le', 'ecu', 'yadea', 'vinfast', 'ma loi', 'can bus'],
      quickCauses: [
        'Khách vô tình vặn giữ tay ga trong lúc bật chìa khóa (IC tự khóa an toàn báo lỗi Tay ga).',
        'Ẩm nước giắc 5 dây Hall hoặc giắc tay ga làm sai lệch tín hiệu 5V.',
        'Lỏng giắc truyền dữ liệu 1 dây (SIF) trên YADEA hoặc giắc mạng CAN trên VinFast.',
        'Bình/Pin quá yếu khiến ECU/MCU không đủ áp khởi động.'
      ],
      vomChecks: [
        {
          id: 'chk_issue_22_yadea_vinfast_dash_icons_khoi_dong_lai_chuan_doi_chie',
          stepTitle: 'Khởi động lại chuẩn & đối chiếu biểu tượng theo Bảng tra mã lỗi',
          vomRange: 'Quan sát taplo + Reset CB',
          probeSetup: 'Thả hoàn toàn tay ga và 2 tay phanh, gạt hết chân chống cạnh. Tắt khóa + tắt CB tổng 20 giây rồi bật lại, ghi chính xác biểu tượng vẫn sáng.',
          normalSpec: 'Biểu tượng lỗi biến mất, hiện READY (hoặc hết chữ P) và xe chạy mượt',
          faultSpec: 'Biểu tượng vẫn sáng cố định sau khi reset CB',
          confidence: 'unverified',
          appliesTo: 'YADEA, VinFast hoặc IC có LED báo lỗi (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại IC & từng đời xe YADEA / VinFast',
          action: 'Tra nhanh ý nghĩa từng biểu tượng ở Bảng mã lỗi (Tab Sơ đồ dây) để khoanh đúng cụm cần đo.'
        },
        {
          id: 'chk_issue_22_yadea_vinfast_dash_icons_do_kiem_truc_tiep_cum_linh_k',
          stepTitle: 'Đo kiểm trực tiếp cụm linh kiện tương ứng biểu tượng báo lỗi',
          vomRange: 'V⎓ DC 20V & DC 200V',
          probeSetup: '• Báo Tay ga: đo 3 dây tay ga (thả 0.8V → kéo 4.2V).\n• Báo Động cơ/M: xì khô giắc Hall & đo 3 dây Hall nhảy 0V↔4.8V.\n• Báo Cờ lê/ECU: đo áp tải bình + vệ sinh giắc SIF/CAN.',
          normalSpec: 'Tìm đúng cụm sai thông số chuẩn (tay ga / Hall / giắc giao tiếp / áp bình)',
          faultSpec: 'Tất cả cảm biến và dây giao tiếp đều tốt nhưng vẫn báo lỗi ECU',
          confidence: 'unverified',
          appliesTo: 'YADEA, VinFast hoặc IC có LED báo lỗi (tùy đời xe)',
          source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
          referenceNote: 'Tham khảo, tùy loại IC & từng đời xe YADEA / VinFast',
          action: 'Với xe VinFast còn bảo hành hoặc dùng Pin LFP có CAN-bus: KHÔNG can thiệp BMS/CAN, chuyển trạm hãng! (Ký hiệu lỗi và cách thoát nút P thay đổi tùy từng đời xe YADEA / VinFast — luôn đo VOM kiểm chứng).'
        }
      ],
      workshopTip: 'Mẹo nhanh: 50% ca báo lỗi Hình Tay ga trên YADEA/VinFast là do tay ga bị kẹt không hồi hết về vị trí 0 (áp thả > 1.1V) hoặc nước mưa chui vào công tắc tay ga!'
    }
  ];

  // Structured 5-second VOM step metadata (blackProbe, redProbe, diagramType, safetyWarning)
  // Attached strictly inside data/common_issues.js per RULES.md #2
  var ISSUE_VOM_META = {
    'issue_01_no_power': [
      { safetyWarning: 'Chuyển đúng thang DC 200V, giữ 2 đầu que đo tách nhau tránh chạm chập cực bình 48V–72V.', blackProbe: 'Cực ÂM tổng (−) màu Đen của bộ bình / giắc pin.', redProbe: 'Cực DƯƠNG tổng (+) màu Đỏ của bộ bình / giắc pin.', diagramType: 'battery_pack' },
      { blackProbe: 'Dây ÂM tổng (−) màu Đen.', redProbe: 'Đầu RA của CB tổng (đang gạt ON) và đầu sau cầu chì tổng.', diagramType: 'fuse_cb' },
      { blackProbe: 'Dây ÂM chung (−) ở đầu xe hoặc cọc âm bình.', redProbe: 'Đo dây VÀO ổ khóa (Đỏ), sau đó bật chìa ON đo dây SAU khóa (Cam/Tím).', diagramType: 'ignition_key' }
    ],
    'issue_02_no_throttle': [
      { safetyWarning: 'Dựng chắc chân chống giữa trước khi thử rút giắc ngắt phanh.' },
      { safetyWarning: 'Dựng chân chống giữa, cẩn thận không chập dây Đỏ (+5V) với dây Đen khi chọc que đo.', blackProbe: 'Dây ĐEN trên giắc 3 dây tay ga.', redProbe: 'Đo dây ĐỎ (+5V) trước, sau đó chuyển sang dây TÍN HIỆU (Xanh lá/Trắng) và vặn ga từ 0% lên 100%.', diagramType: 'throttle_3pin' },
      { blackProbe: 'Dây ĐEN trên giắc 5 dây Mắt Hall.', redProbe: 'Lần lượt chọc vào 3 dây Vàng, Xanh lá, Xanh dương khi quay chậm bánh sau.', diagramType: 'hall_5pin' }
    ],
    'issue_03_jerky_motor': [
      { safetyWarning: 'BẮT BUỘC tắt CB tổng + tháo rời 3 dây pha khỏi IC + chờ 30 giây xả tụ trước khi đo thang Ω!', blackProbe: '1 dây pha phía động cơ (Vàng / Xanh lá / Xanh dương).', redProbe: 'Lần lượt 2 dây pha còn lại phía động cơ để kiểm tra 3 cặp có đều nhau không.', diagramType: 'phase_3wire' },
      { blackProbe: 'Dây ĐEN trên giắc 5 dây Mắt Hall (đang cắm IC, bật khóa ON).', redProbe: 'Lần lượt dây Vàng, Xanh lá, Xanh dương trong khi xoay chậm bánh sau.', diagramType: 'hall_5pin' },
      { safetyWarning: 'Tắt CB và rút HẲN nguồn bình ra khỏi IC, chờ 30 giây xả tụ trước khi đo thang Diode/Ω!', blackProbe: 'Dây ĐỎ to (Dương nguồn IC) hoặc dây ĐEN to (Âm nguồn IC).', redProbe: 'Lần lượt chọc vào 3 dây pha (Vàng, Xanh lá, Xanh dương) phía cục IC.', diagramType: 'phase_3wire' }
    ],
    'issue_04_heavy_wheel': [
      { safetyWarning: 'Gạt CB tổng OFF và chờ 30 giây xả tụ trước khi mở ốc tách 3 dây pha khỏi IC!' },
      { safetyWarning: 'Đảm bảo IC đã ngắt nguồn hoàn toàn trước khi vặn VOM sang thang Thông mạch / Diode!', blackProbe: 'Dây nguồn to ĐỎ (+) hoặc ĐEN (−) của cục IC.', redProbe: 'Lần lượt 3 dây pha (Vàng, Xanh lá, Xanh dương) trên cục IC.', diagramType: 'phase_3wire' }
    ],
    'issue_05_auto_run': [
      { safetyWarning: 'BẮT BUỘC dựng vững chân chống giữa cho bánh sau hổng đất trước khi bật khóa kiểm tra!' },
      { safetyWarning: 'Giữ xe trên chân chống giữa, không chạm vào tay ga khi đo.', blackProbe: 'Dây ĐEN trên giắc 3 dây tay ga.', redProbe: 'Dây TÍN HIỆU (Xanh lá / Trắng) ở trạng thái THẢ HẾT GA.', diagramType: 'throttle_3pin' }
    ],
    'issue_06_charger_always_green': [
      { safetyWarning: 'Đầu sạc có điện áp 55V–88V DC — giữ 2 mũi que đo tách xa nhau, không để chạm nhau!', blackProbe: 'Chân ÂM (−) trên đầu phích cắm của cục sạc (đang cắm ổ 220V).', redProbe: 'Chân DƯƠNG (+) trên đầu phích cắm của cục sạc.', diagramType: 'charger_port' },
      { safetyWarning: 'Rút hẳn cục sạc ra trước khi đo cổng sạc trên xe.', blackProbe: 'Chân ÂM (−) bên trong cổng sạc trên thân xe.', redProbe: 'Chân DƯƠNG (+) bên trong cổng sạc trên thân xe.', diagramType: 'charger_port' }
    ],
    'issue_07_charger_hot_no_cutoff': [
      { safetyWarning: 'Rút cục sạc khỏi xe ngay nếu thấy bình nóng rát hoặc có mùi lưu huỳnh (trứng thối)!', blackProbe: 'Chân ÂM (−) đầu cắm cục sạc.', redProbe: 'Chân DƯƠNG (+) đầu cắm cục sạc để kiểm tra xem sạc có vọt quá áp không.', diagramType: 'charger_port' },
      { blackProbe: 'Cực ÂM (−) của từng bình ắc quy 12V lẻ.', redProbe: 'Cực DƯƠNG (+) của từng bình 12V lẻ để tìm bình chết/lệch áp.', diagramType: 'single_battery' }
    ],
    'issue_08_no_lights_horn': [
      { safetyWarning: 'Đầu vào cục Đổi nguồn là điện áp cao 48V–72V — chọn đúng thang DC 200V!', blackProbe: 'Dây ĐEN (Âm chung) trên giắc 3 dây cục Đổi nguồn 12V.', redProbe: 'Dây ĐỎ (Đầu vào 48V–72V sau khóa) trên giắc cục Đổi nguồn.', diagramType: 'converter_12v' },
      { safetyWarning: 'Nếu thấy áp ra > 15V (thông thẳng nguồn cao), rút giắc ngay tránh cháy dàn đèn LED!', blackProbe: 'Dây ĐEN (Âm chung) trên giắc cục Đổi nguồn 12V.', redProbe: 'Dây VÀNG (Đầu ra 12V) trên giắc cục Đổi nguồn khi chìa khóa ON.', diagramType: 'converter_12v' },
      { blackProbe: 'Dây ÂM chung (−) ở cụm đầu đèn.', redProbe: 'Dây nguồn +12V (Vàng/Nâu) sau cầu chì 12V tới cùm công tắc đèn/còi.', diagramType: 'converter_12v' }
    ],
    'issue_09_power_cut_riding': [
      { safetyWarning: 'Dựng vững chân chống giữa; chỉ kéo ga + rà nhẹ phanh sau 3–5 giây tránh nóng động cơ.', blackProbe: 'Cực ÂM tổng (−) bộ bình ắc quy.', redProbe: 'Cực DƯƠNG tổng (+) bộ bình, nhìn số V tụt xuống bao nhiêu lúc kéo ga.', diagramType: 'battery_pack' },
      { safetyWarning: 'Cẩn thận bỏng tay nếu giắc nguồn tổng hoặc CB đang nóng chảy!', blackProbe: 'Cực ÂM tổng (−) bộ bình.', redProbe: 'Đo áp trước và sau giắc nguồn / CB khi kéo ga để kiểm tra sụt áp mô-ve.', diagramType: 'fuse_cb' }
    ],
    'issue_10_error_code_m_e': [
      {},
      { blackProbe: 'Dây ĐEN trên giắc 5 dây Hall (lỗi M) hoặc giắc 3 dây tay ga (lỗi tay ga).', redProbe: '3 dây tín hiệu Hall (khi xoay bánh) hoặc dây tín hiệu tay ga (0.8V→4.2V).', diagramType: 'hall_5pin' },
      { blackProbe: 'Dây ÂM tổng (−).', redProbe: 'Đo kiểm nguồn cấp đồng hồ & vệ sinh giắc 1 dây SIF / mạng CAN.', diagramType: 'ignition_key' }
    ],
    'issue_11_unbalanced_cell': [
      { blackProbe: 'Cực ÂM (−) từng bình 12V lẻ trong bộ.', redProbe: 'Cực DƯƠNG (+) từng bình 12V lẻ (lúc xe đứng yên, chưa tải).', diagramType: 'single_battery' },
      { safetyWarning: 'Dựng chắc chân chống giữa trước khi kéo ga đo tải từng bình lẻ!', blackProbe: 'Cực ÂM (−) từng bình 12V lẻ.', redProbe: 'Cực DƯƠNG (+) từng bình đó trong lúc kéo ga + rà nhẹ phanh 3–5 giây.', diagramType: 'single_battery' }
    ],
    'issue_12_alarm_lock': [
      {},
      { safetyWarning: 'Tắt CB tổng trước khi rút giắc hộp chống trộm ra khỏi IC.' }
    ],
    'issue_13_reverse_3speed': [
      { safetyWarning: 'BẮT BUỘC tắt chìa khóa OFF trước khi vặn VOM sang thang Ω Thông mạch!', blackProbe: 'Dây chung (thường màu Đen) của cụm nút 3 tốc độ / nút R.', redProbe: 'Từng dây tín hiệu số 1 / số 3 / số lùi R khi bấm giữ nút.', diagramType: 'brake_switch' },
      { safetyWarning: 'Dựng vững chân chống giữa cho bánh sau hổng đất trước khi kích thử chân số lùi tại IC!' }
    ],
    'issue_14_brake_light_switch': [
      { safetyWarning: 'Tắt chìa khóa OFF và rút giắc công tắc tay phanh trước khi đo thang Ω Thông mạch!', blackProbe: '1 trong 2 chân của công tắc tay phanh (trái / phải).', redProbe: 'Chân còn lại của công tắc, bóp và nhả tay phanh để nghe còi BÍP đóng/ngắt.', diagramType: 'brake_switch' },
      { blackProbe: 'Dây ÂM chung (−) tại đuôi đèn hậu.', redProbe: 'Dây dương đèn phanh hậu khi bóp tay phanh (chìa khóa ON).', diagramType: 'brake_switch' }
    ],
    'issue_15_brake_drag_drain': [
      { safetyWarning: 'Cẩn thận bỏng tay nếu đĩa phanh vừa bị bó kẹt lâu!' },
      { blackProbe: 'Cực ÂM tổng (−) bộ bình.', redProbe: 'Cực DƯƠNG tổng (+) bộ bình để kiểm tra áp ổn định sau khi xả kẹt phanh.', diagramType: 'battery_pack' }
    ],
    'issue_16_rain_wash_glitch': [
      { safetyWarning: 'TẮT CB TỔNG NGAY! Không cố vặn ga khi xe vừa ngập nước kẻo chập chết IC!' },
      { safetyWarning: 'Chỉ đo thang Ω 200Ω khi đã tắt CB và rút rời 3 dây pha khỏi IC!', blackProbe: 'Vỏ nhôm / trục thép động cơ (đo rò vỏ) hoặc dây ĐEN giắc Hall/tay ga (đo 5V).', redProbe: 'Lần lượt 3 dây pha (thang Ω) hoặc dây +5V/tín hiệu (thang DC 20V sau khi xì khô).', diagramType: 'phase_3wire' }
    ],
    'issue_17_full_bars_instant_drop': [
      { safetyWarning: 'Dựng chắc chân chống giữa trước khi kéo ga đo sụt áp tải!', blackProbe: 'Cực ÂM tổng (−) bộ bình.', redProbe: 'Cực DƯƠNG tổng (+) bộ bình — so số V lúc đứng yên với lúc kéo ga.', diagramType: 'battery_pack' },
      { blackProbe: 'Dây ÂM tổng (−) ngay trên giắc nguồn IC.', redProbe: 'Dây DƯƠNG tổng (+) ngay trên giắc nguồn IC (so với áp đo trực tiếp tại cọc bình).', diagramType: 'fuse_cb' }
    ],
    'issue_18_melted_connector': [
      { safetyWarning: 'BẮT BUỘC tắt CB tổng + rút giắc nguồn bình + xả tụ 30 giây trước khi cắt dây bị cháy!' },
      { safetyWarning: 'Giữ nguyên trạng thái TẮT CB trước khi đo kiểm thông mạch bằng thang Ω!', blackProbe: '1 dây pha (hoặc dây ÂM nguồn IC).', redProbe: 'Các dây còn lại để chắc chắn không còn chập trước khi bật lại CB tổng.', diagramType: 'phase_3wire' }
    ],
    'issue_19_ignition_nfc_glitch': [
      { blackProbe: 'Dây ÂM chung (−) ở đầu xe.', redProbe: 'Dây SAU Ổ KHÓA khi bật ON và lắc nhẹ chìa khóa xem áp có chập chờn không.', diagramType: 'ignition_key' },
      { blackProbe: 'Dây ÂM chung (−) tại giắc đầu đọc NFC / Smartkey.', redProbe: 'Dây DƯƠNG nguồn chờ 48V/60V cấp vào đầu đọc NFC.', diagramType: 'ignition_key' }
    ],
    'issue_20_motor_grinding_noise': [
      { safetyWarning: 'Gạt CB tổng về OFF trước khi kiểm tra độ rơ trục bánh sau.' },
      { safetyWarning: 'Ngắt nguồn hoàn toàn và rút rời 3 dây pha trước khi đo thang Ω!', blackProbe: 'Trục thép / vỏ động cơ (kiểm tra rò vỏ) và từng dây pha.', redProbe: 'Lần lượt 3 dây pha động cơ sau khi mở nắp kiểm tra bạc đạn & nam châm.', diagramType: 'phase_3wire' }
    ],
    'issue_21_charger_blinking_bms': [
      { safetyWarning: 'TUYỆT ĐỐI không cắm nhầm sạc ắc quy chì sang Pin Lithium/LFP!', blackProbe: 'Chân ÂM (−) đầu cắm sạc chuẩn.', redProbe: 'Chân DƯƠNG (+) đầu cắm sạc chuẩn để đối chiếu điện áp.', diagramType: 'charger_port' },
      { safetyWarning: 'Không chạm chập 2 cực giắc Pin Lithium/LFP (dòng ngắn mạch cực lớn!).', blackProbe: 'Cực ÂM (−) trên giắc ngõ ra Pin Lithium / LFP.', redProbe: 'Cực DƯƠNG (+) trên giắc ngõ ra Pin Lithium / LFP.', diagramType: 'battery_pack' }
    ],
    'issue_22_yadea_vinfast_dash_icons': [
      { safetyWarning: 'Thả hoàn toàn tay ga và 2 tay phanh trước khi bật lại CB tổng.' },
      { blackProbe: 'Dây ĐEN trên giắc cụm báo lỗi (Tay ga / Mắt Hall / Cọc âm bình).', redProbe: 'Dây tín hiệu tương ứng (Tay ga 0.8–4.2V / Hall nhảy 0–5V / Áp bình).', diagramType: 'hall_5pin' }
    ]
  };

  (window.App.Data.commonIssues || []).forEach(function (issue) {
    var list = ISSUE_VOM_META[issue.id];
    if (!list || !Array.isArray(issue.vomChecks)) return;
    issue.vomChecks.forEach(function (chk, idx) {
      var meta = list[idx];
      if (!meta) return;
      Object.keys(meta).forEach(function (k) {
        chk[k] = meta[k];
      });
    });
  });
})();
