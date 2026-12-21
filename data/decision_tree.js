(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Data = window.App.Data || {};

  window.App.Data.decisionTree = {
    branches: [
      // =====================================================================
      // NHÁNH A: MẤT NGUỒN TOÀN BỘ
      // =====================================================================
      {
        id: 'no_power',
        code: 'Nhánh A',
        title: 'Bật khóa không lên điện (Mất nguồn toàn bộ)',
        shortDesc: 'Màn hình tối om, không đèn, không còi, không báo pin.',
        requiresSafetyGate: true,
        startNodeId: 'a1_cb',
        nodes: {
          a1_cb: {
            id: 'dt_no_power_a1_cb',
            type: 'question',
            stepLabel: 'Bước 1 • Kiểm tra CB tổng',
            title: 'Gạt lại CB tổng (Aptomat) dưới yên / cốp xe',
            question: 'Gạt hẳn CB tổng về OFF rồi bật mạnh lên ON. Đồng hồ taplo có sáng đèn trở lại không?',
            hint: 'Xe đi qua ổ gà hoặc quá tải nhẹ rất hay làm nhảy CB. Kiểm tra luôn xem cần gạt CB có bị lỏng lơi hay kẹt không.',
            vomRange: 'Kiểm tra trực quan / Gạt tay',
            normalSpec: 'CB bật chắc tay, đồng hồ sáng đèn ngay',
            faultSpec: 'Đã bật ON nhưng đồng hồ vẫn tối om',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'a_end_cb_tripped',
            no: 'a2_battery_voltage'
          },
          a2_battery_voltage: {
            id: 'dt_no_power_a2_battery_voltage',
            type: 'question',
            stepLabel: 'Bước 2 • Đo áp tổng tại bình',
            title: 'Đo điện áp trực tiếp tại 2 cực tổng bộ bình / giắc pin',
            question: 'Đặt que Đỏ vào cực (+), que Đen vào cực (-) tổng của bộ bình. Điện áp có đạt ngưỡng chuẩn không?',
            hint: 'Dùng thang DC 200V. Nếu cọc bình có bột trắng (sùi muối) hoặc lỏng ốc, hãy vệ sinh và siết chặt trước khi đo lại.',
            vomRange: 'V⎓ DC 200V',
            normalSpec: 'Xe 48V: ≥ 46V | 60V: ≥ 58V | 72V: ≥ 70V',
            faultSpec: 'Dưới 42V (xe 48V), dưới 52V (xe 60V), hoặc 0V',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại bình (chì / Graphene / LFP) và thời điểm đo sau sạc',
            yes: 'a3_fuse_and_cb',
            no: 'a2b_single_battery'
          },
          a2b_single_battery: {
            id: 'dt_no_power_a2b_single_battery',
            type: 'question',
            stepLabel: 'Bước 2B • Đo từng bình lẻ / BMS',
            title: 'Kiểm tra từng bình 12V và dây cầu nối giữa các bình',
            question: 'Chuyển VOM về DC 20V đo từng bình lẻ: có thấy dây cầu nối bị đứt/cháy, hoặc có bình nào tụt dưới 10.5V (hoặc Pin Lithium đang ngắt BMS)?',
            hint: 'Chỉ cần 1 mối nối giữa 2 bình bị tuột hoặc cháy đứt là cả bộ mất điện hoàn toàn (0V). Với Pin Lithium, thử cắm sạc chính hãng 3–5 phút xem mạch BMS có mở lại không.',
            vomRange: 'V⎓ DC 20V',
            normalSpec: 'Mỗi bình đều áp (nghỉ vài giờ ~12.7–13.1V | vừa sạc xong ~13.3–13.8V), cầu nối chắc chắn',
            faultSpec: 'Đứt dây nối, cọc chảy chì, hoặc có bình < 10.5V / 0V',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (ắc quy chì / Graphene, tùy đời xe)',
            source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
            referenceNote: 'Tách rõ 2 trạng thái: vừa sạc xong (áp bề mặt cao hơn) vs nghỉ sau vài giờ (áp ổn định)',
            yes: 'a_end_battery_or_bridge',
            no: 'a_end_battery_deep_discharge'
          },
          a3_fuse_and_cb: {
            id: 'dt_no_power_a3_fuse_and_cb',
            type: 'question',
            stepLabel: 'Bước 3 • Cầu chì tổng & Đầu ra CB',
            title: 'Đo điện áp ở đầu RA của CB tổng và kiểm tra cầu chì',
            question: 'Giữ que Đen ở âm tổng (-), chấm que Đỏ vào cực ĐẦU RA của CB tổng (và sau cầu chì tổng nếu có). Có đủ 48V / 60V / 72V bằng áp bình không?',
            hint: 'Nhiều CB tổng gạt ON nhưng lá đồng bên trong đã cháy đen không dẫn điện. Nếu cần đo thông mạch cầu chì, nhớ rút giắc bình ra trước!',
            vomRange: 'V⎓ DC 200V',
            normalSpec: 'Đầu ra CB & sau cầu chì đạt đủ 48V / 60V / 72V',
            faultSpec: 'Đầu vào có điện nhưng đầu ra = 0V',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'a4_ignition_in',
            no: 'a_end_cb_or_fuse_dead'
          },
          a4_ignition_in: {
            id: 'dt_no_power_a4_ignition_in',
            type: 'question',
            stepLabel: 'Bước 4 • Dây nguồn lên ổ khóa',
            title: 'Đo dây dương nguồn TỚI ổ khóa điện (đầu xe)',
            question: 'Mở mặt nạ trước tìm giắc ổ khóa. Kẹp que Đen vào dây Âm chung (Đen), que Đỏ vào dây Đỏ cấp vào ổ khóa. Có đủ 48V / 60V / 72V không?',
            hint: 'Nếu không chắc dây Âm ở đầu xe còn thông không, hãy kéo tạm dây đo từ cực (-) bình lên làm điểm chuẩn.',
            vomRange: 'V⎓ DC 200V',
            normalSpec: 'Có đủ 48V / 60V / 72V tới chân vào ổ khóa',
            faultSpec: '0V — Mất nguồn từ cốp lên đầu xe',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'a5_ignition_out',
            no: 'a_end_main_wire_break'
          },
          a5_ignition_out: {
            id: 'dt_no_power_a5_ignition_out',
            type: 'question',
            stepLabel: 'Bước 5 • Đo dây SAU ổ khóa',
            title: 'Bật chìa khóa ON và đo dây đầu RA sau ổ khóa',
            question: 'Bật chìa khóa sang ON. Giữ que Đen ở Âm, đo dây đầu ra sau ổ khóa (thường màu Cam, Tím, Nâu hoặc Đỏ sọc). Điện áp có bằng dây vào không?',
            hint: 'Thử lắc nhẹ chìa khóa trong lúc nhìn số trên VOM: nếu số nhảy lúc có lúc không là tiếp điểm ổ khóa đã bị mô-ve hỏng.',
            vomRange: 'V⎓ DC 200V',
            normalSpec: 'Đủ 48V / 60V / 72V ổn định khi bật ON',
            faultSpec: '0V hoặc chập chờn khi lắc chìa khóa',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'a6_module_short',
            no: 'a_end_ignition_dead'
          },
          a6_module_short: {
            id: 'dt_no_power_a6_module_short',
            type: 'question',
            stepLabel: 'Bước 6 • Loại trừ IC / Đổi nguồn / Taplo',
            title: 'Rút thử giắc IC và bộ Đổi nguồn 12V (DC-DC)',
            question: 'Tắt khóa, rút giắc nguồn IC và giắc bộ Đổi nguồn 12V ra, rồi bật lại khóa điện. Màn hình taplo có sáng đèn lên không?',
            hint: 'Bước này giúp tìm xem có thiết bị nào bị chập bên trong đang kéo sập điện áp cả xe hay không.',
            vomRange: 'V⎓ DC 200V + Thao tác rút giắc',
            normalSpec: 'Rút cụm bị lỗi ra là màn hình sáng lại ngay',
            faultSpec: 'Vẫn tối om dù đã rút IC và bộ Đổi nguồn',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'a_end_ic_or_dcdc_short',
            no: 'a_end_dashboard_or_afterkey_break'
          },
          a_end_cb_tripped: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Nhảy CB tổng (Aptomat) tạm thời',
            summary: 'CB tổng vừa bị ngắt bảo vệ. Tuy xe đã lên điện lại nhưng KHÔNG nên giao xe ngay mà chưa tìm nguyên nhân gây nhảy CB.',
            actions: [
              'Dựng chân chống giữa, vặn ga mạnh vài lần xem CB có bị nhảy lại không.',
              'Kiểm tra xem ốc bắt 2 đầu dây vào CB có bị lỏng, nóng chảy nhựa không.',
              'Nếu bật lên bị nhảy "tách" ngay lập tức -> Dừng lại, rút giắc IC để kiểm tra chập MOSFET.'
            ],
            safetyNote: 'Tuyệt đối không dùng dây đồng nối tắt bỏ qua CB tổng vì dễ gây cháy toàn bộ dây xe khi có sự cố.'
          },
          a_end_battery_or_bridge: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Đứt cầu nối bình / Hỏng bình ắc quy / Pin Lithium ngắt BMS',
            summary: 'Nguồn ngay tại cụm bình đã không đủ áp để nuôi hệ thống.',
            actions: [
              'Kiểm tra kỹ toàn bộ dây nối giữa các bình và giắc cắm tổng (thay dây nối bị cháy/ô-xy hóa, bấm cốt chặt).',
              'Với ắc quy chì: đo tải từng bình 12V để lọc bình chết/tụt áp, tư vấn khách thay đồng bộ nếu bình đã quá cũ.',
              'Với Pin Lithium/LFP: cắm sạc chính hãng để đánh thức BMS; riêng xe VinFast còn bảo hành hoặc pin LFP có CAN-bus thì KHÔNG can thiệp BMS/CAN, chuyển trạm hãng! Tuyệt đối không chập cực thử tia lửa!'
            ],
            safetyNote: 'Khi siết cọc bình, bọc băng keo thân cờ-lê để tránh chạm khung sắt gây tia lửa nổ bình.'
          },
          a_end_battery_deep_discharge: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Bộ bình cạn kiệt sâu đều (Để lâu không sạc)',
            summary: 'Các bình không đứt cầu nối nhưng điện áp toàn bộ tụt quá thấp nên mạch không khởi động được.',
            actions: [
              'Cắm đúng bộ sạc theo điện áp xe (48V / 60V / 72V) và đo kiểm xem sạc có đang đẩy dòng không.',
              'Nếu sạc thông minh không nhận do bình quá cạn, kích mồi từng bình bằng sạc 12V chuẩn rồi mới sạc cả bộ.',
              'Sau khi sạc đầy, bắt buộc đo tải lại (xem Bài 7) để kiểm tra bình còn cầm điện không.'
            ],
            safetyNote: 'Theo dõi nhiệt độ bình trong 30 phút đầu khi sạc kích; nếu bình nóng bất thường phải rút sạc ngay.'
          },
          a_end_cb_or_fuse_dead: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Hỏng CB tổng hoặc Đứt cầu chì tổng',
            summary: 'Điện từ bình đã vào tới CB/cầu chì nhưng không đi qua được sang phía xe.',
            actions: [
              'TẮT CB và rút giắc bình. Chuyển VOM sang thang Thông mạch (còi bíp) đo 2 dây nguồn đi vào IC xem có bị chập thẳng nhau không.',
              'Nếu không bị chập phía IC -> Thay CB tổng loại DC mới đúng định mức theo công suất xe (xem Bài 14, KHÔNG dùng CB dân dụng AC) hoặc cầu chì đúng định mức.',
              'Nếu đo phía IC thấy kêu bíp liên tục (chập 0Ω) -> IC đã chết MOSFET, phải xử lý IC trước khi thay cầu chì/CB mới.'
            ],
            safetyNote: 'Cấm thay cầu chì xong bật nguồn ngay mà chưa đo chập phía IC, vì sẽ làm nổ cầu chì tiếp hoặc cháy dây.'
          },
          a_end_main_wire_break: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Đứt dây nguồn chính (từ bình lên ổ khóa) hoặc tuột giắc tổng',
            summary: 'Điện sau CB vẫn tốt nhưng không lên được đến ổ khóa trên đầu xe.',
            actions: [
              'Kiểm tra các giắc nối trung gian dưới sàn để chân và vùng cổ phốt (nơi hay bẻ lái nên dễ gãy ngầm dây).',
              'Tắt CB, dùng thang Thông mạch đo thông từng đoạn dây Đỏ to từ đầu ra CB lên chân ổ khóa.',
              'Khi nối lại dây chịu tải, phải hàn thiếc hoặc bấm đầu cốt chắc chắn và bọc ống gen co nhiệt kín nước.'
            ],
            safetyNote: 'Luôn tắt CB tổng trước khi tuốt vỏ nối dây dương nguồn.'
          },
          a_end_ignition_dead: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Hỏng ổ khóa điện (Cháy tiếp điểm hoặc lỏng giắc khóa)',
            summary: 'Nguồn đã tới chân vào ổ khóa nhưng bật chìa ON không dẫn điện ra dây sau khóa.',
            actions: [
              'Để xác nhận 100%, dùng 1 đoạn dây ngắn nối tắt tạm 2 chân giắc ổ khóa (dây Đỏ vào và dây Sau khóa ra): nếu đồng hồ sáng ngay là chắc chắn hỏng ổ khóa.',
              'Kiểm tra xem xe có bộ chống trộm cắt nguồn sau khóa không (nếu có, thử rút bỏ bộ chống trộm xem có thông lại không).',
              'Thay ổ khóa mới đúng chuẩn xe, quấn gọn giắc chống nước.'
            ],
            safetyNote: 'Không để 2 chân nối tắt chạm ra khung sườn sắt của cổ lái.'
          },
          a_end_ic_or_dcdc_short: {
            type: 'result',
            severity: 'high',
            diagnosis: 'IC điều tốc hoặc Bộ đổi nguồn 12V bị chập kéo sập áp',
            summary: 'Khi rút phụ tải ra màn hình sáng lại chứng tỏ 1 trong 2 cụm đang chập bên trong.',
            actions: [
              'Tắt khóa, cắm lại riêng Bộ đổi nguồn 12V rồi bật khóa: nếu sập nguồn -> Hỏng bộ Đổi nguồn 12V.',
              'Nếu cắm Đổi nguồn vẫn sáng, tiếp tục tắt khóa rồi cắm lại IC: nếu sập nguồn hoặc nẹt tia lửa mạnh -> Chập IC điều tốc.',
              'Thay đúng cụm bị chập và kiểm tra lại dây nguồn không bị chảy vỏ.'
            ],
            safetyNote: 'Luôn tắt CB trước khi cắm/rút giắc nguồn IC để tránh nẹt tia lửa lớn làm hỏng đầu cốt.'
          },
          a_end_dashboard_or_afterkey_break: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Đứt dây sau khóa về đồng hồ / Đứt dây Âm đầu xe / Hỏng mặt đồng hồ',
            summary: 'Ổ khóa đã cấp điện nhưng đồng hồ taplo vẫn không sáng dù đã cách ly IC và bộ đổi nguồn.',
            actions: [
              'Đo trực tiếp tại giắc cắm vào mặt đồng hồ taplo (thang DC 200V): kiểm tra dây dương sau khóa và dây Âm chung.',
              'Nếu giắc đồng hồ đã có đủ 48V/60V/72V mà màn hình vẫn tối om -> Hỏng mặt đồng hồ taplo.',
              'Nếu mất điện tại giắc đồng hồ -> Kiểm tra đứt dây ở cổ lái hoặc bộ chống trộm Smartkey đang khóa nguồn.'
            ],
            safetyNote: 'Kiểm tra giắc mặt đồng hồ cẩn thận, tránh để đầu que đo chọc chập 2 chân sát nhau.'
          }
        }
      },

      // =====================================================================
      // NHÁNH B: LÊN ĐIỆN NHƯNG KHÔNG LÊN GA
      // =====================================================================
      {
        id: 'power_no_throttle',
        code: 'Nhánh B',
        title: 'Lên điện nhưng vặn ga không chạy',
        shortDesc: 'Đồng hồ sáng, đèn còi có thể vẫn hoạt động, nhưng vặn ga bánh không quay.',
        requiresSafetyGate: false,
        startNodeId: 'b1_p_stand',
        nodes: {
          b1_p_stand: {
            id: 'dt_power_no_throttle_b1_p_stand',
            type: 'question',
            stepLabel: 'Bước 1 • Chữ P & Chân chống điện',
            title: 'Kiểm tra chế độ khóa P (Parking) và Chân chống cạnh',
            question: 'Trên màn hình có hiện chữ P (hoặc chưa hiện READY) không? Khi gạt hết chân chống cạnh lên và bấm nút P (hoặc bóp thả phanh 1 lần), chữ P có tắt và xe chạy được không?',
            hint: 'Dựng chân chống giữa cho bánh sau hổng đất trước khi thử ga! Rất nhiều xe YADEA, VinFast tự bật khóa P khi mở khóa hoặc quên gạt chân chống điện.',
            vomRange: 'Quan sát taplo & Công tắc',
            normalSpec: 'Chữ P tắt / hiện READY, vặn nhẹ ga bánh quay',
            faultSpec: 'Đã bấm nút P & gạt chống nhưng vẫn khóa P hoặc không có chữ P nhưng vẫn đứng im',
            confidence: 'unverified',
            appliesTo: 'YADEA, VinFast và xe máy điện đời mới (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại & từng đời xe YADEA / VinFast',
            yes: 'b_end_p_stand',
            no: 'b2_brake_cutoff'
          },
          b2_brake_cutoff: {
            id: 'dt_power_no_throttle_b2_brake_cutoff',
            type: 'question',
            stepLabel: 'Bước 2 • Công tắc ngắt phanh',
            title: 'Kiểm tra đèn hậu & Rút thử giắc ngắt phanh',
            question: 'Khi thả cả 2 tay phanh, đèn phanh sau có đang sáng liên tục không? Hoặc thử rút giắc dây ngắt phanh ở IC (hoặc 2 công tắc phanh) rồi vặn ga — xe có chạy ngay không?',
            hint: 'Chỉ cần 1 bên công tắc tay phanh bị kẹt hoặc chập nước là IC hiểu bạn đang bóp phanh nên khóa ga hoàn toàn.',
            vomRange: 'Quan sát đèn hậu / Rút giắc thử',
            normalSpec: 'Thả phanh thì đèn hậu tắt; rút giắc phanh xe vẫn không chạy (phanh tốt)',
            faultSpec: 'Đèn hậu sáng trưng dù không bóp phanh / Rút giắc phanh ra là xe chạy ngay',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'b_end_brake_cutoff',
            no: 'b3_throttle_5v'
          },
          b3_throttle_5v: {
            id: 'dt_power_no_throttle_b3_throttle_5v',
            type: 'question',
            stepLabel: 'Bước 3 • Đo nguồn 5V tay ga',
            title: 'Đo nguồn +5V cấp từ IC ra giắc 3 dây tay ga',
            question: 'Bật khóa ON, tìm giắc 3 dây tay ga (Đỏ - Đen - Xanh lá). Vặn VOM sang thang DC 20V, đặt que Đen vào dây Đen, que Đỏ vào dây Đỏ. Có đo được khoảng 4.3V – 5.0V không?',
            hint: 'Dùng đầu kim nhỏ hoặc kẹp nhẹ phía lưng giắc khi vẫn đang cắm để đo, tránh chập dây Đỏ sang dây Đen.',
            vomRange: 'V⎓ DC 20V',
            normalSpec: '4.3V – 5.0V ổn định',
            faultSpec: '0V hoặc tụt dưới 3.5V',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'b4_throttle_signal',
            no: 'b3b_ic_5v_unplugged'
          },
          b3b_ic_5v_unplugged: {
            id: 'dt_power_no_throttle_b3b_ic_5v_unplugged',
            type: 'question',
            stepLabel: 'Bước 3B • Tách chập nguồn 5V',
            title: 'Rút giắc Tay ga & Mắt Hall để kiểm tra nguồn 5V gốc của IC',
            question: 'Rút cả giắc 3 dây tay ga VÀ giắc 5 dây mắt Hall ra khỏi IC, rồi đo lại 2 dây Đỏ–Đen ở đầu giắc từ IC đi ra. Nguồn 5V có hồi lên lại 4.3V – 5.0V không?',
            hint: 'Mắt Hall động cơ và Tay ga dùng chung nguồn 5V từ IC. Một bên bị chập sẽ kéo mất 5V của bên kia.',
            vomRange: 'V⎓ DC 20V',
            normalSpec: 'Hồi lại 4.3V – 5.0V (IC còn sống, ngoại vi chập)',
            faultSpec: 'Vẫn 0V dù đã rút hết giắc ngoài',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'b_end_5v_short_peripheral',
            no: 'b_end_ic_no_5v'
          },
          b4_throttle_signal: {
            id: 'dt_power_no_throttle_b4_throttle_signal',
            type: 'question',
            stepLabel: 'Bước 4 • Đo tín hiệu tay ga',
            title: 'Đo dây tín hiệu tay ga (0.8V – 4.2V) khi vặn ga',
            question: 'Giữ que Đen ở dây Đen, chuyển que Đỏ sang dây Tín hiệu (thường Xanh lá hoặc Trắng). Khi thả ga đạt ~0.8V và vặn từ từ lên hết ga điện áp có tăng đều lên 3.6V – 4.2V không?',
            hint: 'Quan sát kỹ lúc vặn chậm: điện áp phải tăng mượt từng chút, không bị ngắt quãng về 0V hay đứng im một số.',
            vomRange: 'V⎓ DC 20V',
            normalSpec: 'Thả ga: 0.8V–1.0V → Hết ga: 3.6V–4.2V (tăng đều)',
            faultSpec: 'Đứng im 0V, đứng im 4.2V, hoặc nhảy số đứt quãng',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'b5_hall_sensor',
            no: 'b_end_throttle_dead'
          },
          b5_hall_sensor: {
            id: 'dt_power_no_throttle_b5_hall_sensor',
            type: 'question',
            stepLabel: 'Bước 5 • Đo 5 dây mắt Hall động cơ',
            title: 'Kiểm tra nguồn 5V và 3 dây tín hiệu Mắt Hall khi quay bánh',
            question: 'Bật khóa ON, giắc Hall đang cắm. Đo 3 dây tín hiệu Hall (Vàng, Xanh lá, Xanh dương) với dây Đen (DC 20V) và dùng tay quay THẬT CHẬM bánh sau: cả 3 dây có đều nhảy luân phiên 0V ↔ 4.5V–5V không?',
            hint: 'Quay thật chậm từng centimet bánh xe để kịp thấy số trên đồng hồ nhảy rõ từ ~0V lên ~4.8V và ngược lại ở từng dây.',
            vomRange: 'V⎓ DC 20V',
            normalSpec: 'Cả 3 dây đều nhảy dứt khoát 0V ↔ ~4.8V',
            faultSpec: 'Có ít nhất 1 dây đứng im 0V hoặc 5V mãi không đổi',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'b6_phase_check',
            no: 'b_end_hall_dead'
          },
          b6_phase_check: {
            id: 'dt_power_no_throttle_b6_phase_check',
            type: 'question',
            stepLabel: 'Bước 6 • Đo thông mạch 3 dây pha',
            title: 'Tắt khóa, rút 3 dây pha đo cuộn dây động cơ',
            question: 'Tắt CB/khóa điện, rút 3 dây pha to (Vàng, Xanh lá, Xanh dương) khỏi IC. Chập 2 đầu que VOM để lấy giá trị bù que đo rồi đo từng cặp dây pha phía động cơ: 3 cặp có thông đều, gần bằng nhau (chênh rất ít) và không chạm trực tiếp ra trục sắt không?',
            hint: 'Nhớ tắt CB và rút rời khỏi IC trước khi đo thang Ω! Điện trở cuộn pha rất nhỏ (giá trị tuyệt đối tùy động cơ) và que đo cũng có điện trở nên phải chập 2 que lấy giá trị bù. Lưu ý: thang thông mạch (bíp) không bắt được rò điện trở cao (nước vào cuộn dây) — muốn đo rò ẩm cần thang MΩ hoặc đồng hồ đo cách điện (Megohmmeter, cần dụng cụ riêng).',
            vomRange: 'Ω 200Ω / Thông mạch',
            normalSpec: '3 cặp pha thông đều và gần bằng nhau (chênh rất ít sau khi trừ điện trở que đo), không thông trực tiếp ra trục/vỏ',
            faultSpec: 'Đứt 1 cặp (OL), 1 cặp lệch hẳn hoặc thông trực tiếp ra trục sắt động cơ',
            confidence: 'typical',
            appliesTo: 'Động cơ không chổi than (BLDC) 3 pha 48V / 60V / 72V (giá trị tuyệt đối tùy từng loại động cơ)',
            source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
            referenceNote: 'Giá trị điện trở tuyệt đối tùy loại động cơ — luôn chập 2 que lấy giá trị bù; thang bíp không bắt được rò ẩm điện trở cao (cần thang MΩ / đồng hồ đo cách điện)',
            yes: 'b_end_ic_power_fault',
            no: 'b_end_motor_phase_fault'
          },
          b_end_p_stand: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Đang khóa chế độ P hoặc lỗi công tắc chân chống điện / nút P',
            summary: 'Hệ thống an toàn đang khóa lệnh ga, chưa phải hỏng IC hay động cơ.',
            actions: [
              'Hướng dẫn khách cách tắt chế độ P và gạt hết chân chống cạnh trước khi chạy.',
              'Nếu bấm nút P không phản hồi: đo thông mạch nút P trên cùm công tắc tay lái.',
              'Nếu gạt chống lên vẫn khóa: rút thử giắc công tắc chân chống cạnh (để kiểm tra loại trừ) và vệ sinh/thay công tắc chống mới.'
            ],
            safetyNote: 'Không cắt bỏ hẳn chân chống điện trên xe khách nếu khách cần giữ tính năng an toàn cho trẻ em.'
          },
          b_end_brake_cutoff: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Kẹt hoặc chập công tắc ngắt phanh (trái / phải)',
            summary: 'Tín hiệu ngắt phanh luôn kích hoạt nên IC tự động ngắt ga để bảo vệ.',
            actions: [
              'Cắm lại từng bên công tắc tay phanh (trái trước, rồi phải) để xác định đúng bên bị kẹt.',
              'Kiểm tra tay phanh có bị cong, kẹt dây phanh không nhả hết lẫy công tắc hay không.',
              'Thay công tắc tay phanh mới (hoặc kiểm tra dây ngắt phanh bị chập vào dây dương 12V dọc cổ lái).'
            ],
            safetyNote: 'Đảm bảo sau khi sửa, bóp phanh vẫn ngắt ga bình thường để khách đi lại an toàn.'
          },
          b_end_5v_short_peripheral: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Chập ngoại vi (Tay ga hoặc Mắt Hall) kéo sập nguồn 5V',
            summary: 'IC vẫn tạo ra nguồn 5V tốt, nhưng 1 bộ phận cắm vào nó bị chập làm tụt áp 5V.',
            actions: [
              'Giữ đồng hồ VOM đo nguồn 5V của IC, cắm lần lượt giắc Tay ga rồi giắc Mắt Hall.',
              'Cắm giắc nào vào mà điện áp 5V lập tức tụt xuống dưới 3V hoặc 0V thì đúng cụm đó bị chập.',
              'Thay cụm bị chập (kiểm tra kỹ đoạn dây bị kẹp đứt vỏ chập Đỏ với Đen trước khi thay mới).'
            ],
            safetyNote: 'Không cắm giữ lâu cụm bị chập kẻo làm nóng cháy luôn IC ổn áp 5V bên trong IC điều tốc.'
          },
          b_end_ic_no_5v: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Mất nguồn nuôi IC hoặc Chết mạch ổn áp 5V trong IC',
            summary: 'Dù đã rút hết ngoại vi, IC vẫn không xuất ra được nguồn 5V.',
            actions: [
              'Kiểm tra lại dây nguồn chính (Đỏ to–Đen to) VÀ dây sau khóa ngay tại giắc IC xem đã có đủ 48V/60V/72V chưa.',
              'Nếu cả nguồn chính và dây sau khóa tại IC đều đủ áp mà chân ra 5V vẫn = 0V → Chắc chắn hỏng IC điều tốc.',
              'Tiến hành thay IC mới tương thích (hoặc IC đa năng theo quy trình Bài 8).'
            ],
            safetyNote: 'Tắt CB tổng và xả tụ trước khi tháo dây nguồn IC.'
          },
          b_end_throttle_dead: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Hỏng cảm biến Tay ga hoặc đứt dây tín hiệu tay ga',
            summary: 'Nguồn 5V đã có nhưng dây tín hiệu không thay đổi đúng dải 0.8V – 4.2V khi vặn.',
            actions: [
              'Cắm thử 1 tay ga dự phòng trực tiếp vào giắc IC để loại trừ đứt dây từ đầu xe xuống.',
              'Nếu cắm tay ga thử vào IC mà bánh quay mượt → Kiểm tra dây cổ lái hoặc thay tay ga mới.',
              'Chú ý đúng thứ tự 3 dây Đỏ (+5V) - Đen (GND) - Xanh (Tín hiệu) trước khi cắm.'
            ],
            safetyNote: 'Cắm nhầm cực +5V và GND có thể làm chết cảm biến Hall trong tay ga mới.'
          },
          b_end_hall_dead: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Hỏng mắt Hall động cơ hoặc đứt dây bó Hall tại trục bánh',
            summary: 'Tay ga hoạt động tốt nhưng IC không nhận đủ 3 xung vị trí từ mắt Hall động cơ.',
            actions: [
              'Kiểm tra đoạn dây động cơ ngay sát trục bánh sau xem có bị xoắn, trầy đứt 1 trong 5 dây nhỏ không.',
              'Nếu dây bên ngoài nguyên vẹn, tháo nắp động cơ kiểm tra nước vào / rỉ sét và thay vỉ hoặc mắt Hall (thường mã 41F / 3144).',
              'PHẠM VI ÁP DỤNG: CHỈ áp dụng riêng cho IC đa năng có chế độ chạy không cảm biến (sensorless) mới rút giắc Hall chạy tạm được (đề-pa hơi rung). Với IC zin theo xe, rút giắc Hall có thể không chạy, giật mạnh hoặc ăn dòng cao — hãy thay mắt Hall chuẩn!'
            ],
            safetyNote: 'Khi tháo bánh sau nhớ giữ đúng vị trí long-đền chống xoay để không xoắn đứt dây động cơ (xem Bài 10).'
          },
          b_end_motor_phase_fault: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Đứt dây pha hoặc Cháy cuộn dây động cơ',
            summary: 'Cuộn dây động cơ không còn thông mạch đều 3 pha hoặc bị rò chạm vỏ.',
            actions: [
              'Soi kỹ đoạn dây pha chui vào lỗ trục bánh sau — rất nhiều ca chỉ bị đứt dây ngay cổ trục, có thể thay bộ dây pha mới.',
              'Mở nắp mô-tơ kiểm tra mùi khét / màu dây đồng: nếu cuộn đồng cháy đen cần quấn lại hoặc thay động cơ.',
              'Kiểm tra luôn IC xem có bị chập MOSFET theo động cơ hay không trước khi lắp lại.'
            ],
            safetyNote: 'Khi nối lại dây pha chịu tải cao, bắt buộc bấm đầu cốt hoặc hàn thiếc + gen co nhiệt.'
          },
          b_end_ic_power_fault: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Hỏng tầng công suất / Vi xử lý trong IC điều tốc',
            summary: 'Tất cả tín hiệu đầu vào (phanh, tay ga, mắt Hall) và cuộn dây động cơ đều tốt nhưng IC không cấp xung ra 3 dây pha.',
            actions: [
              'Kiểm tra lại hộp chia 3 dây pha và 2 dây nguồn tổng vào IC xem có bị mô-ve cháy đen đầu cốt không.',
              'Kiểm tra xem xe có bị khóa chống trộm (Smartkey/remote) hoặc báo lỗi giao tiếp (trên VinFast/YADEA) hay không.',
              'Nếu nguồn đủ, không bị khóa chống trộm → Thay IC mới đúng công suất và điện áp xe.'
            ],
            safetyNote: 'Nhớ tắt CB tổng trước khi tháo lắp dây nguồn IC; nếu thay IC đa năng cần làm đúng trình tự Bài 8.'
          }
        }
      },

      // =====================================================================
      // NHÁNH C: GIẬT CỤC, KÊU GỪ HOẶC ĐẨY XE NẶNG / KHỰNG BÁNH
      // =====================================================================
      {
        id: 'jerky_or_heavy',
        code: 'Nhánh C',
        title: 'Vặn ga giật cục, kêu gừ hoặc đẩy xe rất nặng / khựng bánh',
        shortDesc: 'Tắt khóa dắt xe nặng khựng từng nấc, hoặc vặn ga bánh rung giật kêu gừ gừ.',
        requiresSafetyGate: true,
        startNodeId: 'c1_wheel_heavy',
        nodes: {
          c1_wheel_heavy: {
            id: 'dt_jerky_or_heavy_c1_wheel_heavy',
            type: 'question',
            stepLabel: 'Bước 1 • Thử quay bánh khi đã tắt khóa',
            title: 'Kiểm tra độ nặng / khựng của bánh sau lúc tắt điện',
            question: 'Tắt chìa khóa & tắt CB tổng, dựng chân chống giữa rồi dùng tay quay bánh sau: bánh có bị NẶNG, khựng từng nấc hoặc bó cứng không?',
            hint: 'Phân biệt nhanh: nếu bánh quay nhẹ tênh lúc tắt khóa, chỉ rung giật kêu gừ lúc vặn ga thì chọn KHÔNG để đo pha & mắt Hall.',
            vomRange: 'Tắt CB + Quay tay kiểm tra',
            normalSpec: 'Bánh quay nhẹ trơn tru không khựng',
            faultSpec: 'Bánh nặng khựng từng nấc đều nhau hoặc bó rít',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'c2_unplug_3phase',
            no: 'c3_phase_continuity'
          },
          c2_unplug_3phase: {
            id: 'dt_jerky_or_heavy_c2_unplug_3phase',
            type: 'question',
            stepLabel: 'Bước 2 • Phép thử vàng rút 3 dây pha',
            title: 'Tháo rời 3 dây pha to (Vàng, Xanh lá, Xanh dương) khỏi IC',
            question: 'Sau khi tháo hẳn 3 dây pha ra khỏi IC/hộp chia (không để 3 đầu dây chạm nhau), quay lại bánh sau bằng tay: bánh có QUAY NHẸ TÊNH trở lại ngay không?',
            hint: 'Đây là phép thử mất 1 phút nhưng tách bạch 100% giữa chập IC và kẹt động cơ/phanh!',
            vomRange: 'Thao tác tách 3 dây pha',
            normalSpec: 'Rút 3 dây pha ra là bánh quay nhẹ lại ngay',
            faultSpec: 'Đã rút 3 dây pha nhưng bánh vẫn nặng hoặc khựng cứng',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'c_end_ic_mosfet_short',
            no: 'c2b_mech_or_motor_short'
          },
          c2b_mech_or_motor_short: {
            id: 'dt_jerky_or_heavy_c2b_mech_or_motor_short',
            type: 'question',
            stepLabel: 'Bước 2B • Tách kẹt cơ khí vs chập cuộn dây động cơ',
            title: 'Kiểm tra phanh cơ & đo chạm 3 dây pha phía động cơ',
            question: 'Thử nới lỏng phanh sau / tách má phanh đĩa và quan sát bó dây ở cổ trục bánh: khi tách phanh ra bánh có quay nhẹ và hết tiếng rít không?',
            hint: 'Nếu phanh không bó mà quay vẫn khựng từng nấc -> Đo thang Ω 200Ω xem 3 dây pha có chảy vỏ dính chập nhau ngay cổ trục bánh không. Lưu ý: thang thông mạch (bíp) chỉ bắt chạm vỏ trực tiếp, KHÔNG bắt được rò điện trở cao khi ẩm nước — nghi vào nước cần đo thang MΩ hoặc đồng hồ đo cách điện (cần dụng cụ riêng).',
            vomRange: 'Ω 200Ω + Kiểm tra má phanh',
            normalSpec: 'Tách phanh ra bánh trơn, 3 dây pha không chập nhau và không chạm vỏ trực tiếp (rò ẩm cần kiểm tra bằng thang MΩ / đồng hồ đo cách điện)',
            faultSpec: 'Phanh không bó nhưng bánh vẫn khựng hoặc kêu lạo xạo bên trong mô-tơ',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'c_end_brake_drag',
            no: 'c_end_motor_short_or_bearing'
          },
          c3_phase_continuity: {
            id: 'dt_jerky_or_heavy_c3_phase_continuity',
            type: 'question',
            stepLabel: 'Bước 3 • Đo thông mạch 3 dây pha & kiểm tra mô-ve',
            title: 'Đo 3 cặp dây pha động cơ và soi hộp chia pha (Đã tắt CB)',
            question: 'Tắt CB, tháo 3 dây pha khỏi IC. Kiểm tra đầu cốt hộp chia có chảy đen không, chập 2 que VOM lấy giá trị bù rồi đo thang 200Ω 3 cặp pha (Vàng–Lá, Lá–Dương, Vàng–Dương): cả 3 cặp có thông đều, gần bằng nhau và không chạm vỏ trực tiếp không?',
            hint: 'Chỉ cần lỏng 1 ốc hộp chia pha (mô-ve) là mất pha gây rung giật! Điện trở 3 pha rất nhỏ (giá trị tuyệt đối tùy động cơ) nên cần chập 2 que lấy giá trị bù trước khi đo. Lưu ý: thang bíp không bắt được rò ẩm điện trở cao — nghi nước vào cuộn dây cần thang MΩ hoặc đồng hồ đo cách điện (cần dụng cụ riêng).',
            vomRange: 'Ω 200Ω / Thông mạch',
            normalSpec: '3 cặp pha thông đều và gần bằng nhau (chênh rất ít sau khi trừ điện trở que đo), không chạm vỏ trực tiếp, đầu cốt sáng chắc',
            faultSpec: '1 cặp báo OL (đứt pha), 1 cặp lệch hẳn, chạm vỏ trực tiếp, hoặc đầu cốt chảy đen',
            confidence: 'typical',
            appliesTo: 'Động cơ không chổi than (BLDC) 3 pha 48V / 60V / 72V (giá trị tuyệt đối tùy từng loại động cơ)',
            source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
            referenceNote: 'Giá trị điện trở tuyệt đối tùy loại động cơ — luôn chập 2 que lấy giá trị bù; thang bíp không bắt được rò ẩm điện trở cao (cần thang MΩ / đồng hồ đo cách điện)',
            yes: 'c4_hall_voltage',
            no: 'c_end_phase_open_or_move'
          },
          c4_hall_voltage: {
            id: 'dt_jerky_or_heavy_c4_hall_voltage',
            type: 'question',
            stepLabel: 'Bước 4 • Đo 3 dây tín hiệu Mắt Hall khi quay bánh',
            title: 'Kiểm tra 5 dây Mắt Hall động cơ bằng VOM (Thang DC 20V)',
            question: 'Cắm lại dây pha và giắc Hall, bật khóa ON. Đặt que Đen ở dây Đen giắc Hall, đo lần lượt 3 dây Vàng / Xanh lá / Xanh dương khi quay thật chậm bánh sau: CẢ 3 DÂY có đều nhảy đều 0V ↔ ~4.8V không?',
            hint: 'Chết chỉ 1 trong 3 con mắt Hall là xe đề-pa giật cục kêu gừ, phải dùng chân đẩy lấy đà mới chạy được.',
            vomRange: 'V⎓ DC 20V',
            normalSpec: 'Cả 3 dây đều nhảy dứt khoát 0V ↔ ~4.8V',
            faultSpec: 'Ít nhất 1 dây đứng im 0V hoặc ~5V mãi khi quay bánh',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'c_end_ic_phase_mismatch',
            no: 'c_end_hall_sensor_bad'
          },
          c_end_ic_mosfet_short: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Chập MOSFET tầng công suất bên trong IC điều tốc',
            summary: 'MOSFET trong IC bị đánh thủng nối tắt 2 hoặc 3 dây pha với nhau tạo lực hãm từ khiến bánh sau nặng khựng từng nấc.',
            actions: [
              'Dùng VOM thang Diode đo giữa cực (+)/(−) của IC với 3 dây pha để xác nhận 100% nhánh MOSFET báo 0Ω kêu bíp.',
              'Thay IC mới đúng điện áp và công suất động cơ (nếu lắp IC đa năng làm đúng 6 bước ở Bài 8).',
              'Kiểm tra xem bó dây pha động cơ có bị trầy chạm nhau không trước khi lắp IC mới kẻo lại cháy tiếp!'
            ],
            safetyNote: 'Tuyệt đối không cố bật khóa vặn ga khi IC đang chập MOSFET vì sẽ làm bốc khói cháy bó dây pha.'
          },
          c_end_brake_drag: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Kẹt phanh đĩa / bó bố thắng cơ làm nặng bánh và ì xe',
            summary: 'Hệ thống điện không bị chập mà do phần cơ khí phanh đang ghì chặt bánh sau.',
            actions: [
              'Với phanh đĩa: vệ sinh piston heo dầu, kiểm tra cong đĩa phanh hoặc kẹt dây dầu/cáp phanh.',
              'Với phanh đùm cơ: kiểm tra lò xo hồi bố thắng, trục cam phanh khô mỡ hoặc dây phanh rỉ sét.',
              'Chỉnh lại độ rơ tay phanh chuẩn rồi quay bánh kiểm tra trơn nhẹ.'
            ],
            safetyNote: 'Sau khi chỉnh phanh phải bóp thử ăn chắc cả 2 bánh trước khi giao xe.'
          },
          c_end_motor_short_or_bearing: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Chập bó dây pha trong trục / Vào nước rỉ nam châm / Vỡ bạc đạn động cơ',
            summary: 'Dù đã tách rời IC và phanh cơ nhưng bánh sau vẫn khựng hoặc kêu lạo xạo.',
            actions: [
              'Kiểm tra ngay cổ trục bánh sau xem bó dây pha có bị xoắn rách vỏ dính chập các sợi đồng vào nhau không.',
              'Mở nắp động cơ kiểm tra nước đọng, nam châm rỉ sét/bong vỡ hoặc 2 vòng bi trục bánh bị rơ vỡ.',
              'Vệ sinh sấy khô cuộn dây, thay vòng bi mới hoặc thay dây pha/quấn lại mô-tơ nếu cuộn đồng cháy đen.'
            ],
            safetyNote: 'Khi lắp lại bánh sau bắt buộc đặt đúng long-đền chống xoay (xem Bài 10).'
          },
          c_end_phase_open_or_move: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Mất 1 pha do mô-ve chảy hộp chia pha hoặc đứt dây pha động cơ',
            summary: 'Động cơ chỉ còn chạy 2 pha nên vặn ga rung giật mạnh, kêu gừ và rất yếu.',
            actions: [
              'Cắt bỏ đoạn dây pha cháy đen ở hộp chia, bấm đầu cốt đồng mới hoặc hàn thiếc + bọc 2 lớp ống gen co nhiệt.',
              'Nếu đứt ngay cổ trục bánh sau, mở nắp mô-tơ thay bộ dây pha mới (chú ý bọc ống chống trầy qua lỗ trục).',
              'Đo lại 3 cặp pha thông đều trước khi cấp điện chạy thử.'
            ],
            safetyNote: 'Không xoắn tay sơ sài dây pha vì dòng cao 30–50A sẽ làm nóng chảy giắc lại rất nhanh.'
          },
          c_end_hall_sensor_bad: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Hỏng 1–3 con Mắt Hall động cơ hoặc ẩm/đứt giắc 5 dây Hall',
            summary: 'IC mất tín hiệu vị trí từ mắt Hall nên đóng mở pha lệch nhịp gây giật cục và kêu gừ.',
            actions: [
              'Rút giắc 5 dây Hall xì khô sạch nước (rất hay gặp sau khi đi mưa/rửa xe) và kiểm tra chân đồng có bị tụt không.',
              'Nếu giắc khô và dây liền -> Mở nắp động cơ thay vỉ/con mắt Hall bị chết (mã 41F/3144).',
              'Đo lại cả 3 dây Hall nhảy 0V ↔ 4.8V trước khi đóng nắp động cơ.'
            ],
            safetyNote: 'Tháo bánh sau nhớ rút hết giắc dây pha & Hall trước khi vặn ốc trục.'
          },
          c_end_ic_phase_mismatch: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Lệch góc pha IC – Động cơ hoặc Chết 1 nhánh lái MOSFET trong IC',
            summary: 'Cả 3 dây pha và 3 mắt Hall đều tốt nhưng IC xuất xung ra động cơ bị lệch nhịp.',
            actions: [
              'Nếu xe mới thay IC đa năng: dựng chống giữa, cắm lại cặp dây học lệnh (2 dây trắng) 3–5 giây cho IC học lại đúng góc pha rồi RÚT HẲN RA.',
              'Nếu xe dùng IC zin đang chạy bình thường tự nhiên bị: đo thang Diode kiểm tra 6 nhánh MOSFET trong IC.',
              'Nếu 1 nhánh MOSFET bị đứt hoặc lệch trị số -> Thay IC mới đúng dòng.'
            ],
            safetyNote: 'Nhớ rút hẳn 2 dây học lệnh sau khi bánh quay êm đúng chiều tiến!'
          }
        }
      },

      // =====================================================================
      // NHÁNH D: SẠC KHÔNG VÀO, SẠC MÃI KHÔNG ĐẦY HOẶC NHANH HẾT BÌNH
      // =====================================================================
      {
        id: 'charging_battery',
        code: 'Nhánh D',
        title: 'Sạc không vào điện, sạc mãi không đầy hoặc nhanh hết bình',
        shortDesc: 'Sạc luôn xanh không vào, sạc nóng đỏ mãi không ngắt, hoặc xe chạy nhanh hết pin.',
        requiresSafetyGate: true,
        startNodeId: 'd1_charger_out',
        nodes: {
          d1_charger_out: {
            id: 'dt_charging_battery_d1_charger_out',
            type: 'question',
            stepLabel: 'Bước 1 • Kiểm tra cục sạc ngoài xe',
            title: 'Cắm cục sạc vào ổ 220V và đo điện áp đầu ra (hoặc thử sạc sống)',
            question: 'Cắm cục sạc vào điện 220V: đèn nguồn trên sạc có sáng và đo đầu ra (DC 200V) có đạt đúng chuẩn (48V: 55–59V | 60V: 69–73.5V | 72V: 83–88V) không? (Nếu sạc thông minh tự ngắt không tải, thử cắm cục sạc dự phòng sống vào xe)',
            hint: 'Cẩn thận khi chọc que vào giắc 3 chấu — không để 2 đầu que chạm nhau! Lưu ý: quy ước màu đèn báo sạc (đỏ/xanh/nhấp nháy) khác nhau giữa các hãng sạc — KHÔNG kết luận chỉ từ màu đèn, luôn đo điện áp bằng VOM hoặc thử chéo sạc chuẩn.',
            vomRange: 'V⎓ DC 200V',
            normalSpec: '48V: 55–59V | 60V: 69–73.5V | 72V: 83–88V (đúng đời xe)',
            faultSpec: '0V, đèn tắt ngóm, hoặc áp vọt cao quá ngưỡng chuẩn',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại cục sạc (quy ước màu đèn và cơ chế khóa áp không tải khác nhau tùy hãng)',
            yes: 'd2_port_voltage',
            no: 'd_end_charger_fault'
          },
          d2_port_voltage: {
            id: 'dt_charging_battery_d2_port_voltage',
            type: 'question',
            stepLabel: 'Bước 2 • Đo điện áp bình tại cổng sạc trên xe',
            title: 'Rút sạc ra và đo 2 chân (+) / (−) ngay tại ổ cắm sạc trên thân xe',
            question: 'Bật CB tổng ON. Đo trực tiếp tại cổng sạc trên xe (thang DC 200V): có đo được điện áp của bộ bình (48V/60V/72V) hiện ra ở cổng sạc không?',
            hint: 'Lưu ý: một số ít xe có đi-ốt chống ngược ở cổng sạc -> nếu đo 0V hãy mở mặt sau ổ sạc đo dây nối về bình/cầu chì sạc.',
            vomRange: 'V⎓ DC 200V',
            normalSpec: 'Đo được đúng điện áp bộ bình tại cổng sạc',
            faultSpec: '0V (đứt dây từ cổng sạc về bình, đứt cầu chì sạc hoặc BMS ngắt)',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'd3_load_and_balance',
            no: 'd_end_charge_port_or_bms'
          },
          d3_load_and_balance: {
            id: 'dt_charging_battery_d3_load_and_balance',
            type: 'question',
            stepLabel: 'Bước 3 • Đo tải & kiểm tra lệch áp từng bình lẻ',
            title: 'Đo từng bình 12V (DC 20V) và thử kéo tải thực tế',
            question: 'Mở cốp kiểm tra từng bình: có bình nào bị PHỒNG/NÓNG, chênh áp quá 1V so với các bình còn lại, hoặc khi dựng chống giữa kéo ga + rà nhẹ phanh bị tụt dưới 10.0V (hoặc tổng tụt dưới 42V/52V) không?',
            hint: 'Chỉ cần 1 bình chết/chập cell trong bộ là sạc không bao giờ đạt ngưỡng đầy (đỏ mãi làm phồng cả bộ) và chạy 1km là tụt hết vạch!',
            vomRange: 'V⎓ DC 20V (từng bình) & DC 200V (tổng)',
            normalSpec: 'Các bình đều áp (nghỉ vài giờ ~12.7–13.1V | vừa sạc xong ~13.3–13.8V), kéo tải mỗi bình giữ ≥ 11.0V',
            faultSpec: 'Có bình phồng, lệch >1V hoặc kéo tải tụt thẳng < 10.0V',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (ắc quy chì / Graphene, tùy đời xe)',
            source: 'Kiến thức chung - cần đo xác minh (TODO_XAC_MINH.md)',
            referenceNote: 'Tách rõ áp vừa sạc xong vs nghỉ sau vài giờ; luôn so sánh các bình ở cùng một trạng thái',
            yes: 'd_end_battery_unbalanced',
            no: 'd4_hot_or_drag'
          },
          d4_hot_or_drag: {
            id: 'dt_charging_battery_d4_hot_or_drag',
            type: 'question',
            stepLabel: 'Bước 4 • Kiểm tra sạc quá áp & bó phanh cơ',
            title: 'Kiểm tra bánh quay tự do & mạch tự ngắt cục sạc',
            question: 'Bình vẫn cân áp và chịu tải tốt. Quay tay cả 2 bánh xe trước/sau: có bị bó phanh nặng làm xe tốn điện gấp đôi không?',
            hint: 'Nếu 2 bánh quay nhẹ mà sạc cắm qua đêm vẫn nóng ran và điện áp không hạ về ngưỡng duy trì -> mạch tự ngắt trên cục sạc cũ có thể bị trôi sai ngưỡng (KHÔNG kết luận chỉ từ màu đèn xanh/đỏ vì quy ước màu khác nhau giữa các hãng sạc).',
            vomRange: 'Quay tay 2 bánh + Theo dõi sạc',
            normalSpec: 'Cả 2 bánh quay nhẹ tênh, không rít phanh',
            faultSpec: 'Bánh trước hoặc bánh sau bị kẹt phanh đĩa/bố thắng rít nặng',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            referenceNote: 'Tham khảo, tùy loại cục sạc (quy ước màu đèn và cơ chế khóa áp không tải khác nhau tùy hãng)',
            yes: 'd_end_brake_drag_drain',
            no: 'd_end_charger_no_cutoff'
          },
          d_end_charger_fault: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Hỏng cục sạc / Sai điện áp cục sạc (hoặc đứt dây cắm 220V)',
            summary: 'Bộ sạc không xuất điện chuẩn hoặc xuất quá áp gây hại bình.',
            actions: [
              'Kiểm tra phích cắm 220V và đầu dây 3 chấu xem có bị đứt ngầm sát cổ phích không.',
              'Thử cắm cục sạc chuẩn khác đúng điện áp (48V/60V/72V) và đúng chủng loại (Chì vs Lithium) vào xe để xác nhận.',
              'Thay cục sạc mới chuẩn thông số (đối chiếu Bảng tra Ắc quy & Sạc ở Tab Sơ đồ dây).'
            ],
            safetyNote: 'Tuyệt đối không dùng sạc ắc quy chì sạc cho Pin Lithium hoặc lấy sạc 60V sạc cho bộ bình 48V!'
          },
          d_end_charge_port_or_bms: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Đứt dây / cháy cổng sạc 3 chấu, đứt cầu chì sạc hoặc Pin Lithium ngắt BMS',
            summary: 'Điện từ cục sạc không đi tới được bộ bình / khối pin.',
            actions: [
              'Mở nhựa soi mặt sau cổng sạc trên xe: rất hay tuột mối hàn, lỏng chốt đồng hoặc cháy đen chân sạc.',
              'Kiểm tra cầu chì nhánh sạc (thường nằm dọc dây Đỏ từ ổ sạc về cực dương bình) và đảm bảo CB tổng đang bật ON.',
              'Nếu là Pin Lithium/LFP: đo trực tiếp giắc pin; riêng xe VinFast còn bảo hành hoặc pin LFP có CAN-bus thì KHÔNG can thiệp BMS/CAN, chuyển trạm hãng! Với pin ngoài bảo hành, nếu BMS khóa quá xả cần kích sạc đúng chuẩn hoặc giao thợ chuyên pin.'
            ],
            safetyNote: 'Tắt CB và rút bình trước khi hàn lại chân cổng sạc 3 chấu.'
          },
          d_end_battery_unbalanced: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Chai bộ bình hoặc Lệch áp / chết 1 bình lẻ trong bộ 4–5 bình',
            summary: 'Bình chết làm tổng áp không đạt ngưỡng ngắt của sạc (sạc nóng mãi) và tụt áp ngay khi kéo tải (nhanh hết điện).',
            actions: [
              'Ghi lại thông số đo tải từng bình cho khách xem trực tiếp (bình tụt dưới 10V).',
              'Nếu bộ bình còn mới (<6 tháng) và chỉ hỏng 1 bình: cân áp và thay lẻ 1 bình cùng dung lượng/độ mới.',
              'Nếu bộ bình đã dùng >1.5–2 năm hoặc phồng nhiều bình: tư vấn khách thay đồng bộ cả bộ bình mới + kiểm tra lại điện áp cục sạc cũ!'
            ],
            safetyNote: 'Bình đang nóng bỏng/phồng rộp phải để nguội hẳn ở nơi thoáng khí rồi mới tháo ra khỏi xe.'
          },
          d_end_brake_drag_drain: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Kẹt phanh đĩa / bó bố thắng gây tiêu hao điện nhanh bất thường',
            summary: 'Bình và sạc đều tốt nhưng động cơ phải kéo thắng lực cản của phanh bị kẹt suốt quãng đường.',
            actions: [
              'Bảo dưỡng heo dầu phanh đĩa / vệ sinh chốt trượt hoặc chỉnh lại độ rơ tăng phanh cơ.',
              'Kiểm tra áp suất lốp (lốp quá non cũng làm xe ì và hao pin 20–30%).',
              'Quay kiểm tra cả 2 bánh trơn nhẹ trước khi giao xe.'
            ],
            safetyNote: 'Kiểm tra kỹ độ bám phanh khi chạy thử sau khi xả kẹt.'
          },
          d_end_charger_no_cutoff: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Hỏng mạch tự ngắt của cục sạc hoặc kẹt quạt tản nhiệt',
            summary: 'Bình vẫn tốt nhưng cục sạc bị lỗi mạch báo đầy / kẹt quạt làm nóng ran suốt đêm.',
            actions: [
              'Kiểm tra quạt tản nhiệt sau đít cục sạc có bị bụi tóc quấn kẹt cứng không.',
              'Đo dòng/áp sạc ở cuối chu kỳ (không kết luận chỉ từ màu đèn xanh/đỏ vì quy ước màu khác nhau theo hãng sạc): nếu áp vượt ngưỡng chuẩn hoặc bình nóng rát thì thay ngay cục sạc mới để bảo vệ bình.'
            ],
            safetyNote: 'Cục sạc hỏng tự ngắt để sạc qua đêm rất dễ làm phồng cháy cả bộ bình mới.'
          }
        }
      },

      // =====================================================================
      // NHÁNH E: MẤT ĐÈN, CÒI, XI NHAN NHƯNG XE VẪN CHẠY
      // =====================================================================
      {
        id: 'no_lights_horn',
        code: 'Nhánh E',
        title: 'Đèn, còi, xi nhan không hoạt động nhưng xe vẫn chạy',
        shortDesc: 'Vặn ga xe chạy bình thường nhưng bấm còi không kêu, bật đèn/xi nhan tối om.',
        requiresSafetyGate: false,
        startNodeId: 'e1_all_or_one',
        nodes: {
          e1_all_or_one: {
            id: 'dt_no_lights_horn_e1_all_or_one',
            type: 'question',
            stepLabel: 'Bước 1 • Khoanh vùng toàn hệ 12V hay lỗi đơn lẻ',
            title: 'Kiểm tra xem mất SẠCH cả Đèn + Còi + Xi nhan hay chỉ mất 1 món?',
            question: 'Bật khóa ON, thử bấm còi, bật đèn pha và gạt xi nhan: có phải TẤT CẢ đều mất hoàn toàn (không món 12V nào chạy) không?',
            hint: 'Nếu còi vẫn kêu to mà chỉ đèn pha không sáng (hoặc chỉ mất xi nhan) thì cục Đổi nguồn 12V vẫn còn sống — chọn KHÔNG!',
            vomRange: 'Bấm thử cùm công tắc',
            normalSpec: 'Chỉ mất 1 thiết bị riêng lẻ (đèn hoặc còi hoặc xi nhan)',
            faultSpec: 'Mất sạch đồng thời cả Đèn, Còi và Xi nhan',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'e2_dcdc_input',
            no: 'e_end_single_accessory'
          },
          e2_dcdc_input: {
            id: 'dt_no_lights_horn_e2_dcdc_input',
            type: 'question',
            stepLabel: 'Bước 2 • Đo nguồn VÀO cục Đổi nguồn 12V',
            title: 'Tìm cục Đổi nguồn hạ áp 12V (3 dây Đỏ – Đen – Vàng) và đo đầu vào',
            question: 'Bật khóa ON. Vặn VOM sang thang DC 200V, đặt Que Đen vào dây Đen, Que Đỏ vào dây Đỏ đi vào cục Đổi nguồn: có đủ 48V / 60V / 72V không?',
            hint: 'Cục Đổi nguồn thường là hộp nhôm nhỏ giấu dưới mặt nạ trước hoặc dưới cốp yên gần IC.',
            vomRange: 'V⎓ DC 200V',
            normalSpec: 'Có đủ 48V / 60V / 72V (bằng điện áp bình)',
            faultSpec: '0V — Mất nguồn sau khóa cấp vào cục đổi nguồn',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'e3_dcdc_output',
            no: 'e_end_dcdc_no_input'
          },
          e3_dcdc_output: {
            id: 'dt_no_lights_horn_e3_dcdc_output',
            type: 'question',
            stepLabel: 'Bước 3 • Đo nguồn RA 12V của cục Đổi nguồn',
            title: 'Chuyển VOM sang DC 20V đo dây đầu RA (màu Vàng)',
            question: 'Giữ Que Đen ở dây Đen, chấm Que Đỏ vào dây Vàng đầu ra của cục Đổi nguồn: điện áp có đạt chuẩn 11.8V – 12.6V không?',
            hint: 'Nếu đo ra 0V là chết cục Đổi nguồn; nếu vọt lên 48V–60V là chết thông thẳng cực nguy hiểm (rút giắc ngay!).',
            vomRange: 'V⎓ DC 20V',
            normalSpec: '11.8V – 12.6V ổn định',
            faultSpec: '0V, tụt dưới 9V, hoặc vọt thẳng 48V–60V',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'e_end_12v_fuse_or_harness',
            no: 'e_end_dcdc_dead'
          },
          e_end_single_accessory: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Hỏng thiết bị đơn lẻ (Rơ-le chớp xi nhan / Bóng đèn / Còi / Công tắc)',
            summary: 'Cục Đổi nguồn 12V vẫn tốt, lỗi chỉ nằm ở nhánh phụ tải bị mất.',
            actions: [
              'Chỉ mất Xi nhan: Kiểm tra cục chớp (rơ-le nháy 2 chân) — nối tắt thử 2 chân rơ-le xem đèn xi nhan có sáng đứng không; nếu sáng là chết cục chớp!',
              'Chỉ mất Đèn pha: Đo điện áp 12V tại đuôi đèn (DC 20V); nếu có 12V mà không sáng là cháy bóng/mạch LED pha.',
              'Chỉ mất Còi: Đo 2 chân còi khi bấm nút; nếu có 12V là hỏng còi, nếu 0V là hỏng nút bấm còi trên cùm tay lái.'
            ],
            safetyNote: 'Không thay bóng đèn công suất quá lớn vượt dòng chịu tải của cục Đổi nguồn 12V (thường tối đa 10A).'
          },
          e_end_dcdc_no_input: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Mất nguồn đầu vào cục Đổi nguồn 12V (Đứt dây sau khóa / Cầu chì nhánh)',
            summary: 'Dây dương sau khóa từ ổ khóa không truyền tới được chân Đỏ của cục đổi nguồn.',
            actions: [
              'Kiểm tra cầu chì nhánh (thường 10A–15A) nếu dòng xe có gắn riêng cho nhánh đổi nguồn.',
              'Kiểm tra giắc 3 chân của cục đổi nguồn xem có bị lỏng, rỉ xanh chân đồng hay đứt dây ở cổ phốt không.',
              'Tắt CB rồi đo thông mạch dây Đỏ từ sau ổ khóa về giắc cục đổi nguồn để tìm điểm đứt.'
            ],
            safetyNote: 'Tắt CB tổng trước khi nối dây nguồn 48V/60V vào cục đổi nguồn.'
          },
          e_end_dcdc_dead: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Hỏng cục Đổi nguồn hạ áp 12V (DC-DC Converter)',
            summary: 'Đầu vào đã đủ 48V–72V nhưng cục đổi nguồn không hạ ra được 12V chuẩn.',
            actions: [
              'Rút bỏ cục Đổi nguồn cũ; tắt khóa rồi dùng thang Thông mạch đo dây Vàng (12V trên xe) với dây Đen (Âm) xem có bị chập mát không trước khi gắn cục mới!',
              'Thay cục Đổi nguồn 12V-10A mới đúng dải áp xe (48V–72V), cắm đúng chân Đỏ–Đen–Vàng.',
              'Nếu cục cũ bị thông thẳng 48–60V ra dây Vàng: kiểm tra lại toàn bộ bóng đèn pha, còi và cục chớp xem có bị cháy kèm không.'
            ],
            safetyNote: 'Tuyệt đối kiểm tra chập mát trên dây Vàng 12V trước khi cắm cục đổi nguồn mới kẻo bật khóa cháy tiếp!'
          },
          e_end_12v_fuse_or_harness: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'Đứt cầu chì nhánh 12V hoặc Đứt dây dương 12V / dây Âm lên đầu xe',
            summary: 'Cục Đổi nguồn vẫn xuất đủ 12V nhưng điện không lên được tới cùm công tắc tay lái.',
            actions: [
              'Đo điện áp 12V tại giắc cùm công tắc bên trái/phải đầu xe (thang DC 20V).',
              'Kiểm tra cầu chì nhánh 12V sau cục đổi nguồn và đoạn bó dây hay bị gập gãy ở cổ lái.',
              'Hàn nối lại dây đứt và bọc ống gen co nhiệt kín nước.'
            ],
            safetyNote: 'Bẻ lái trái–phải kiểm tra bó dây cổ phốt không bị căng sau khi sửa xong.'
          }
        }
      },

      // =====================================================================
      // NHÁNH F: XE TỰ CHẠY KHÔNG VẶN GA HOẶC CHẠY 1 ĐOẠN TỰ NGẮT
      // =====================================================================
      {
        id: 'auto_run_or_cutoff',
        code: 'Nhánh F',
        title: 'Xe tự chạy không vặn ga hoặc chạy 1 đoạn ngắn tự ngắt',
        shortDesc: 'Vừa mở khóa bánh tự quay vọt nguy hiểm, hoặc chạy vài trăm mét là sập nguồn tắt máy.',
        requiresSafetyGate: true,
        startNodeId: 'f1_split_symptom',
        nodes: {
          f1_split_symptom: {
            id: 'dt_auto_run_or_cutoff_f1_split_symptom',
            type: 'question',
            stepLabel: 'Bước 1 • Phân nhánh triệu chứng (Dựng chống giữa!)',
            title: 'Xác định xe đang bị TỰ CHẠY hay CHẠY 1 ĐOẠN TỰ NGẮT?',
            question: 'Dựng chắc chân chống giữa! Xe đang bị lỗi VỪA BẬT KHÓA ĐÃ TỰ QUAY BÁNH (tự chạy không vặn ga) phải không? (Nếu bị chạy 1 đoạn rồi tự ngắt nguồn thì bấm KHÔNG)',
            hint: 'Cảnh báo an toàn: Nếu xe đang tự chạy, luôn để bánh sau hổng hẳn khỏi mặt đất trong suốt quá trình kiểm tra!',
            vomRange: 'An toàn chống giữa + Quan sát',
            normalSpec: 'Chọn CÓ nếu xe tự chạy khi bật khóa',
            faultSpec: 'Chọn KHÔNG nếu xe chạy 1 đoạn ngắn tự ngắt điện',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'f2_unplug_throttle_learn',
            no: 'f3_load_drop_test'
          },
          f2_unplug_throttle_learn: {
            id: 'dt_auto_run_or_cutoff_f2_unplug_throttle_learn',
            type: 'question',
            stepLabel: 'Bước 2 (Tự chạy) • Kiểm tra dây học lệnh & Rút giắc tay ga',
            title: 'Tách cặp dây học lệnh và rút giắc 3 dây tay ga khỏi IC',
            question: 'Tắt khóa, kiểm tra chắc chắn 2 dây học lệnh (2 dây trắng) KHÔNG cắm vào nhau, sau đó RÚT GIẮC 3 DÂY TAY GA ra rồi bật khóa lại: bánh sau có ĐỨNG IM hoàn toàn không?',
            hint: 'Nếu rút giắc tay ga ra mà hết tự chạy là lỗi nằm hoàn toàn ở cụm tay ga / bó dây tay ga bị đứt dây Đen hoặc ngấm nước.',
            vomRange: 'Rút giắc tay ga + V⎓ DC 20V',
            normalSpec: 'Rút giắc tay ga ra bánh đứng im ngay',
            faultSpec: 'Đã rút giắc tay ga & dây học lệnh nhưng bánh vẫn tự quay',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'f_end_throttle_short_or_gnd',
            no: 'f_end_ic_auto_run_fault'
          },
          f3_load_drop_test: {
            id: 'dt_auto_run_or_cutoff_f3_load_drop_test',
            type: 'question',
            stepLabel: 'Bước 2 (Tự ngắt) • Đo sụt áp CÓ TẢI bộ bình',
            title: 'Kẹp VOM đo áp tổng khi dựng chống giữa kéo ga + rà nhẹ phanh',
            question: 'Kẹp VOM thang DC 200V vào 2 cực tổng bình. Kéo hết ga kết hợp rà nhẹ phanh sau 3–5 giây: điện áp có TỤT THẲNG xuống dưới ngưỡng cắt của IC (48V < 42V | 60V < 52V | 72V < 63V) không?',
            hint: 'Bẫy hay gặp: đứng yên vẫn báo 50V/62V đầy vạch nhưng vừa tải là sập áp dưới ngưỡng cắt làm tắt ngỏm xe!',
            vomRange: 'V⎓ DC 200V (Đo có tải)',
            normalSpec: 'Áp chỉ sụt nhẹ 2V–4V và đứng vững',
            faultSpec: 'Áp tụt thảm dưới 42V (48V) / 52V (60V) / 63V (72V)',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'f_end_battery_sag_bms',
            no: 'f4_heat_cb_move'
          },
          f4_heat_cb_move: {
            id: 'dt_auto_run_or_cutoff_f4_heat_cb_move',
            type: 'question',
            stepLabel: 'Bước 3 (Tự ngắt) • Kiểm tra CB tổng, giắc nguồn mô-ve & quá nhiệt',
            title: 'Kiểm tra nhiệt độ giắc nguồn, CB tổng và độ trơn 2 bánh xe',
            question: 'Áp bình vẫn khỏe khi tải. Khi xe bị ngắt, CB tổng có bị nhảy OFF, hoặc sờ vào giắc nguồn tổng / cọc bình / ổ khóa có thấy NÓNG RÁT tay hoặc chảy nhựa không?',
            hint: 'Mô-ve lỏng giắc nguồn hoặc CB tổng lão hóa làm ngắt điện mỗi khi chạy nóng lên; nghỉ 5 phút nguội lại bật lên chạy tiếp được.',
            vomRange: 'Kiểm tra nhiệt + Sụt áp qua giắc',
            normalSpec: 'Giắc nguồn & CB mát, áp trước–sau giắc chênh < 0.3V',
            faultSpec: 'CB tự nhảy, giắc nóng rát/chảy nhựa hoặc ổ khóa chập chờn',
            confidence: 'unverified',
            appliesTo: 'Xe điện 48V / 60V / 72V (tùy đời xe)',
            source: 'Thông số tham khảo ban đầu — chờ đo xác minh tại tiệm (TODO_XAC_MINH.md)',
            yes: 'f_end_cb_or_move_overheat',
            no: 'f_end_ic_thermal_or_water'
          },
          f_end_throttle_short_or_gnd: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Hỏng tay ga / Đứt dây Đen (GND) tay ga / Nước vào chập tay ga',
            summary: 'Tín hiệu tay ga ở trạng thái thả bị vọt cao (>1.5V–4.5V) làm IC tưởng đang vặn ga.',
            actions: [
              'Đo VOM thang DC 20V dây tín hiệu tay ga lúc thả: nếu >1.2V hoặc vọt ~4.5V → Kiểm tra dây Đen (âm tay ga) có bị đứt ngầm ở cổ lái không!',
              'Kiểm tra nước mưa vào đầu giắc tay ga hoặc kẹt ống ga cơ khí không hồi về 0.',
              'Thay tay ga mới hoặc nối hàn lại dây Đen đứt; thử vặn ga mượt từ 0.8V–4.2V trước khi hạ chống giữa.'
            ],
            safetyNote: 'Không hạ chân chống giữa cho đến khi xác nhận bật khóa bánh đứng im hoàn toàn!'
          },
          f_end_ic_auto_run_fault: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Quên rút dây học lệnh / Kẹt chế độ Cruise Control / Lỗi vi xử lý IC',
            summary: 'Dù đã tách tay ga nhưng IC vẫn tự cấp điện quay bánh.',
            actions: [
              'Kiểm tra kỹ lại 2 dây trắng học lệnh (có bị dính chập vỏ vào nhau không) và dây ga tự động (Cruise Control).',
              'Đo xem chân tín hiệu ga trên bó dây đi từ IC có bị chạm chập vào dây +5V hay không.',
              'Nếu không chập dây ngoài -> Chết vi xử lý trong IC, bắt buộc thay IC mới.'
            ],
            safetyNote: 'Rất nguy hiểm nếu để khách chạy ra đường — bắt buộc xử lý dứt điểm trước khi bàn giao.'
          },
          f_end_battery_sag_bms: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Bộ bình ắc quy bị chai / chết bình lẻ (hoặc BMS Pin Lithium ngắt quá xả)',
            summary: 'Bình bị sụt áp dưới ngưỡng bảo vệ của IC/BMS ngay khi chịu dòng tải lớn.',
            actions: [
              'Dùng VOM thang DC 20V đo tải từng bình 12V lẻ để chỉ rõ những bình tụt dưới 10V.',
              'Tư vấn khách thay bình đồng bộ (và kiểm tra luôn điện áp bộ sạc cũ).',
              'Với Pin Lithium/LFP: lệch áp giữa các chuỗi cell làm BMS ngắt sớm -> Riêng xe VinFast còn bảo hành hoặc pin LFP có CAN-bus thì KHÔNG can thiệp BMS/CAN, chuyển trạm hãng; pin phổ thông chuyển cân bằng cell/kiểm tra BMS.'
            ],
            safetyNote: 'Không chạm chập cực Pin Lithium và không kích sạc sai chủng loại.'
          },
          f_end_cb_or_move_overheat: {
            type: 'result',
            severity: 'high',
            diagnosis: 'Mô-ve lỏng giắc nguồn / Cọc bình / Yếu CB tổng hoặc Ổ khóa chập chờn',
            summary: 'Điểm tiếp xúc kém sinh nhiệt lớn làm sập nguồn hoặc nhảy CB sau khi chạy 1 đoạn.',
            actions: [
              'Thay giắc nguồn bị nóng chảy bằng đầu cốt đồng bấm chặt hoặc giắc Anderson chịu dòng cao.',
              'Siết chặt toàn bộ ốc cầu nối bình và thay CB tổng loại DC mới đúng định mức theo công suất xe (xem Bài 14, KHÔNG dùng CB dân dụng AC) nếu CB cũ tự nhảy khi tải nhẹ.',
              'Kiểm tra lắc thử chìa ổ khóa xem có gây tắt điện chập chờn không.'
            ],
            safetyNote: 'Xử lý triệt để điểm mô-ve nóng chảy để phòng ngừa cháy xe.'
          },
          f_end_ic_thermal_or_water: {
            type: 'result',
            severity: 'medium',
            diagnosis: 'IC quá nhiệt tự bảo vệ / Ẩm nước giắc điện / Kẹt phanh cơ làm quá tải',
            summary: 'IC tự ngắt tạm thời do quá nóng, ẩm mạch sau khi đi mưa hoặc động cơ bị quá tải cơ khí.',
            actions: [
              'Kiểm tra xem bánh xe có bị bó phanh đĩa/bố thắng làm IC phải gồng dòng quá nóng không.',
              'Rút xì khô toàn bộ giắc IC, giắc Hall, giắc phanh nếu xe vừa đi mưa hoặc rửa xe.',
              'Sờ vỏ IC: nếu chạy nhẹ mà vỏ IC nóng bỏng tay nhanh bất thường -> IC sắp hỏng tầng công suất, nên thay IC mới.'
            ],
            safetyNote: 'Để nguội vỏ IC và tắt CB trước khi tháo kiểm tra bó dây.'
          }
        }
      }
    ]
  };

  // Structured 5-second VOM step metadata (blackProbe, redProbe, diagramType, safetyWarning)
  // Attached strictly inside data/decision_tree.js per RULES.md #2
  var NODE_VOM_META = {
    'no_power.a1_cb': {
      safetyWarning: 'Quan sát xem quanh CB và dây bình có mùi khét hay nhựa chảy không trước khi gạt ON.'
    },
    'no_power.a2_battery_voltage': {
      safetyWarning: 'Cẩn thận 2 đầu que kim loại không chạm vào nhau khi đo nguồn 48V–72V (rất dễ tóe lửa!).',
      blackProbe: 'Cực ÂM tổng (−) màu Đen của bộ bình / giắc pin.',
      redProbe: 'Cực DƯƠNG tổng (+) màu Đỏ của bộ bình / giắc pin.',
      diagramType: 'battery_pack'
    },
    'no_power.a2b_single_battery': {
      safetyWarning: 'Không đặt cờ-lê kim loại lên nóc bộ bình kẻo chạm chập 2 cọc gây nổ!',
      blackProbe: 'Cực ÂM (−) của từng bình 12V lẻ.',
      redProbe: 'Cực DƯƠNG (+) của chính bình 12V đó.',
      diagramType: 'single_battery'
    },
    'no_power.a3_fuse_and_cb': {
      safetyWarning: 'Đảm bảo VOM đang ở thang DC 200V (tuyệt đối không để thang Ohm đo khi CB đang ON).',
      blackProbe: 'Dây ÂM tổng (−) màu Đen của bộ bình.',
      redProbe: 'Đầu RA của CB tổng và đầu sau cầu chì tổng.',
      diagramType: 'fuse_cb'
    },
    'no_power.a4_ignition_in': {
      blackProbe: 'Dây ÂM chung (−) màu Đen (lấy tại giắc đầu xe hoặc cọc âm bình).',
      redProbe: 'Dây DƯƠNG nguồn vào ổ khóa (thường màu Đỏ to hoặc Đỏ sọc trắng).',
      diagramType: 'ignition_key'
    },
    'no_power.a5_ignition_out': {
      blackProbe: 'Dây ÂM chung (−) màu Đen.',
      redProbe: 'Dây SAU Ổ KHÓA (thường màu Cam / Tím / Nâu) khi chìa đã vặn ON.',
      diagramType: 'ignition_key'
    },
    'no_power.a6_module_short': {
      safetyWarning: 'BẮT BUỘC tắt CB tổng trước khi rút giắc IC và cục Đổi nguồn 12V, rút xong mới bật lại để đo!',
      blackProbe: 'Dây ÂM tổng (−) màu Đen.',
      redProbe: 'Dây sau khóa hoặc đầu ra CB sau khi đã rút giắc IC & cục 12V.',
      diagramType: 'fuse_cb'
    },
    'power_no_throttle.b2_brake_cutoff': {
      safetyWarning: 'Dựng chắc chân chống giữa trước khi rút giắc ngắt phanh để thử ga.'
    },
    'power_no_throttle.b3_throttle_5v': {
      safetyWarning: 'Dựng chân chống giữa, giữ đầu que đo tách nhau tránh chập dây Đỏ (+5V) sang dây Đen!',
      blackProbe: 'Dây ĐEN (Âm / GND) ngay trên giắc 3 dây tay ga.',
      redProbe: 'Dây ĐỎ (Nguồn +5V) trên giắc 3 dây tay ga (khi chìa khóa đang ON).',
      diagramType: 'throttle_3pin'
    },
    'power_no_throttle.b3b_ic_5v_unplugged': {
      safetyWarning: 'Tắt chìa khóa trước khi rút giắc Tay ga và giắc 5 dây Hall khỏi IC, sau đó mới bật khóa đo lại.',
      blackProbe: 'Chân dây ĐEN trên giắc tay ga (phía cục IC).',
      redProbe: 'Chân dây ĐỎ (+5V) trên giắc tay ga (phía cục IC).',
      diagramType: 'throttle_3pin'
    },
    'power_no_throttle.b4_throttle_signal': {
      safetyWarning: 'Dựng vững chân chống giữa cho bánh sau hổng đất trước khi vặn ga!',
      blackProbe: 'Dây ĐEN (Âm) trên giắc 3 dây tay ga (giữ nguyên giắc đang cắm).',
      redProbe: 'Dây TÍN HIỆU (Xanh lá / Trắng / Xám) ở giữa giắc tay ga, vặn ga từ 0% lên 100%.',
      diagramType: 'throttle_3pin'
    },
    'power_no_throttle.b5_hall_sensor': {
      safetyWarning: 'Giữ giắc 5 dây Hall đang cắm, bật khóa ON và nhờ tay còn lại xoay chậm bánh sau.',
      blackProbe: 'Dây ĐEN (Âm) trên giắc 5 dây Mắt Hall.',
      redProbe: 'Lần lượt chọc vào 3 dây tín hiệu Vàng, Xanh lá, Xanh dương trong khi xoay chậm bánh sau.',
      diagramType: 'hall_5pin'
    },
    'power_no_throttle.b6_phase_check': {
      safetyWarning: 'BẮT BUỘC tắt CB tổng + tháo rời 3 dây pha khỏi IC + chờ 30 giây xả tụ trước khi vặn VOM sang thang Ω!',
      blackProbe: '1 trong 3 dây pha phía động cơ (Vàng / Xanh lá / Xanh dương).',
      redProbe: 'Lần lượt đo 2 dây pha còn lại (đo đủ 3 cặp Vàng–Xanh lá, Xanh lá–Xanh dương, Vàng–Xanh dương).',
      diagramType: 'phase_3wire'
    },
    'jerky_or_heavy.c1_wheel_heavy': {
      safetyWarning: 'Gạt CB tổng về OFF trước khi dùng tay quay kiểm tra bánh sau.'
    },
    'jerky_or_heavy.c2_unplug_3phase': {
      safetyWarning: 'Tắt CB tổng và chờ 30 giây xả tụ IC trước khi tháo ốc hộp chia 3 dây pha.'
    },
    'jerky_or_heavy.c2b_mech_or_motor_short': {
      safetyWarning: 'Đảm bảo 3 dây pha đã tách hẳn khỏi IC và không còn điện trước khi đo thang Ω!',
      blackProbe: '1 dây pha phía động cơ (sau đó kẹp vào vỏ trục thép động cơ để kiểm tra rò vỏ).',
      redProbe: 'Lần lượt 2 dây pha còn lại phía động cơ.',
      diagramType: 'phase_3wire'
    },
    'jerky_or_heavy.c3_phase_continuity': {
      safetyWarning: 'BẮT BUỘC tắt CB tổng và tháo rời 3 dây pha khỏi IC trước khi đo thang Ω 200Ω!',
      blackProbe: '1 dây pha phía động cơ (Vàng / Xanh lá / Xanh dương).',
      redProbe: 'Lần lượt 2 dây pha còn lại để so sánh 3 cặp có đều nhau không.',
      diagramType: 'phase_3wire'
    },
    'jerky_or_heavy.c4_hall_voltage': {
      safetyWarning: 'Dựng chân chống giữa, giữ đầu que gọn gàng không chạm chập dây Đỏ (+5V) với dây Đen.',
      blackProbe: 'Dây ĐEN trên giắc 5 dây Mắt Hall (đang cắm vào IC, bật khóa ON).',
      redProbe: 'Lần lượt dây Vàng, Xanh lá, Xanh dương trong lúc quay chậm bánh sau bằng tay.',
      diagramType: 'hall_5pin'
    },
    'charging_battery.d1_charger_out': {
      safetyWarning: 'Đầu giắc sạc có điện áp 55V–88V DC — giữ 2 đầu que đo tách xa nhau, không để chạm chập!',
      blackProbe: 'Chân ÂM (−) trên đầu phích cắm của cục sạc (khi đã cắm điện 220V).',
      redProbe: 'Chân DƯƠNG (+) trên đầu phích cắm của cục sạc.',
      diagramType: 'charger_port'
    },
    'charging_battery.d2_port_voltage': {
      safetyWarning: 'Rút hẳn cục sạc ra trước! Giữ 2 mũi que không chạm vào nhau trong lỗ cổng sạc.',
      blackProbe: 'Chân ÂM (−) bên trong cổng cắm sạc trên thân xe.',
      redProbe: 'Chân DƯƠNG (+) bên trong cổng cắm sạc trên thân xe.',
      diagramType: 'charger_port'
    },
    'charging_battery.d3_load_and_balance': {
      safetyWarning: 'Dựng vững chân chống giữa trước khi kéo ga đo tải; chỉ rà phanh 3–5 giây tránh nóng động cơ.',
      blackProbe: 'Cực ÂM (−) từng bình 12V (DC 20V) hoặc cực ÂM tổng bộ bình (DC 200V).',
      redProbe: 'Cực DƯƠNG (+) tương ứng trong lúc kéo hết ga + rà nhẹ phanh sau 3–5 giây.',
      diagramType: 'single_battery'
    },
    'no_lights_horn.e2_dcdc_input': {
      safetyWarning: 'Đầu vào cục Đổi nguồn 12V là điện áp cao 48V–72V (dây Đỏ) — chọn đúng thang DC 200V!',
      blackProbe: 'Dây ĐEN (Âm chung) trên giắc 3 dây cục Đổi nguồn 12V.',
      redProbe: 'Dây ĐỎ (Đầu vào nguồn 48V–72V sau khóa) trên giắc cục Đổi nguồn.',
      diagramType: 'converter_12v'
    },
    'no_lights_horn.e3_dcdc_output': {
      safetyWarning: 'Nếu thấy điện áp vọt > 15V (thông thẳng 48–60V), rút giắc ngay để cứu dàn đèn LED!',
      blackProbe: 'Dây ĐEN (Âm chung) trên giắc 3 dây cục Đổi nguồn 12V.',
      redProbe: 'Dây VÀNG (Đầu ra 12V) trên giắc cục Đổi nguồn khi chìa khóa đang ON.',
      diagramType: 'converter_12v'
    },
    'auto_run_or_cutoff.f1_split_symptom': {
      safetyWarning: 'BẮT BUỘC dựng vững chân chống giữa cho bánh sau hổng đất hoàn toàn trước khi bật khóa kiểm tra xe tự chạy!'
    },
    'auto_run_or_cutoff.f2_unplug_throttle_learn': {
      safetyWarning: 'Bánh sau đang hổng trên chân chống giữa! Tắt khóa trước khi rút giắc 3 dây tay ga & kiểm tra 2 dây trắng học lệnh.',
      blackProbe: 'Dây ĐEN trên giắc tay ga (khi thử đo áp tín hiệu ở trạng thái THẢ GA).',
      redProbe: 'Dây TÍN HIỆU (Xanh lá / Trắng) trên giắc tay ga lúc không vặn tay ga.',
      diagramType: 'throttle_3pin'
    },
    'auto_run_or_cutoff.f3_load_drop_test': {
      safetyWarning: 'Dựng chắc chân chống giữa, giữ tay lái vững và chỉ rà phanh tạo tải 3–5 giây.',
      blackProbe: 'Cực ÂM tổng (−) bộ bình ắc quy / giắc pin.',
      redProbe: 'Cực DƯƠNG tổng (+) bộ bình, quan sát đồng hồ VOM khi vặn hết ga + rà phanh.',
      diagramType: 'battery_pack'
    },
    'auto_run_or_cutoff.f4_heat_cb_move': {
      safetyWarning: 'Cẩn thận bỏng tay khi kiểm tra giắc nguồn tổng và CB bị mô-ve nóng chảy!',
      blackProbe: 'Dây ÂM tổng (−) bộ bình.',
      redProbe: 'Đo so sánh điện áp phía TRƯỚC và phía SAU giắc nguồn tổng / CB khi kéo ga.',
      diagramType: 'fuse_cb'
    }
  };

  (window.App.Data.decisionTree.branches || []).forEach(function (branch) {
    if (!branch || !branch.nodes) return;
    Object.keys(branch.nodes).forEach(function (nid) {
      var meta = NODE_VOM_META[branch.id + '.' + nid];
      if (meta && branch.nodes[nid]) {
        Object.keys(meta).forEach(function (k) {
          branch.nodes[nid][k] = meta[k];
        });
      }
    });
  });
})();
