(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Data = window.App.Data || {};

  window.App.Data.quizData = {
    title: 'Thử tay nghề bắt bệnh thực chiến (20 tình huống)',
    subtitle: '20 tình huống thực tế tại tiệm Hồng Sơn & Xuân Nguyệt chia 3 mức (Cơ bản • Thực hành VOM • Bẫy thợ mới). Chọn chuẩn để tránh làm hỏng xe khách!',
    levels: ['Cơ bản', 'Thực hành VOM', 'Bẫy thợ mới'],
    ranks: [
      {
        minPercent: 90,
        title: 'Thợ cứng an toàn — Sẵn sàng đứng bàn sửa độc lập!',
        badge: 'Xuất sắc',
        color: 'emerald',
        advice: 'Bạn đã xử lý rất chuẩn xác các quy tắc an toàn VOM, đo tải và bẫy thực tế tại xưởng. Hãy giữ vững kỷ luật an toàn trên mọi chiếc xe khách!'
      },
      {
        minPercent: 70,
        title: 'Khá tốt — Ôn kỹ lại những tình huống vừa chọn sai',
        badge: 'Đạt yêu cầu',
        color: 'amber',
        advice: 'Bạn đã nắm được tư duy loại trừ cơ bản nhưng vẫn còn vài bẫy nhỏ dễ gặp ở tiệm. Hãy bấm "Luyện nhanh 10 câu ngẫu nhiên" thêm vài lượt cho thật nhuần nhuyễn!'
      },
      {
        minPercent: 0,
        title: 'Chưa an toàn — Cần học kỹ lại Lộ trình bài học trước khi đụng xe khách!',
        badge: 'Cần ôn lại',
        color: 'red',
        advice: 'Đừng vội tháo xe khách ngay! Hãy quay lại tab "Bài học" thực hành VOM ảo, tay ga ảo và đo tải rồi vào thử lại nhé.'
      }
    ],
    questions: [
      // =====================================================================
      // MỨC 1: CƠ BẢN (Câu 1 - Câu 7)
      // =====================================================================
      {
        id: 'quiz_01_vom_trap',
        number: 1,
        level: 'Cơ bản',
        tag: 'Bẫy đồng hồ VOM',
        vehicle: 'Xe đạp điện 48V',
        scenario: 'Khách dắt xe đạp điện 48V vào nhờ kiểm tra bộ bình ắc quy còn điện hay không. Bạn cầm đồng hồ VOM lên (que Đen ở COM, que Đỏ ở VΩmA). Bạn phải vặn núm xoay về thang nào trước khi đặt que đo vào 2 cực bình?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Vặn về thang Ω (Thông mạch / Ohm 200Ω) để nghe tiếng bíp xem bình còn thông mạch không.',
            isCorrect: false,
            consequence: 'NỔ CẦU CHÌ & CHÁY ĐỒNG HỒ VOM NGAY LẬP TỨC! Thang Ohm / Thông mạch chỉ được dùng khi mạch ĐÃ TẮT ĐIỆN HOÀN TOÀN. Chọc thang Ohm vào bình 48V gây sốc áp cháy mạch đo.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Vặn về thang V⎓ DC 200V (điện áp một chiều, ngưỡng lớn hơn 48V).',
            isCorrect: true,
            explanation: 'Chính xác! Bộ 4 bình 48V khi sạc đầy đạt khoảng ~54V–55V lúc vừa rút sạc (và ổn định khoảng ~51V–52.4V sau khi nghỉ vài giờ, điện một chiều DC), nên bắt buộc chọn thang DC 200V để đọc chính xác và bảo vệ an toàn cho đồng hồ VOM.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Vặn về thang V⎓ DC 20V để màn hình hiện nhiều số lẻ hơn.',
            isCorrect: false,
            consequence: 'QUÁ TẢI ĐỒNG HỒ! Áp bộ bình 48V (nghỉ ~51–52.4V, vừa sạc xong ~54–55V) lớn hơn gấp đôi ngưỡng 20V khiến màn hình báo quá tải ("1" hoặc "OL") và dễ làm hỏng mạch bảo vệ của VOM giá rẻ.'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Vặn về thang V~ AC 200V (điện xoay chiều giống ổ cắm điện nhà).',
            isCorrect: false,
            consequence: 'CHẨN ĐOÁN SAI HOÀN TOÀN! Bình ắc quy là điện một chiều (DC), để nhầm thang xoay chiều (AC) sẽ khiến đồng hồ báo 0V hoặc sai số, báo nhầm bình chết oan cho khách.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 2: Dùng đồng hồ VOM cơ bản'
      },
      {
        id: 'quiz_02_yadea_p_mode',
        number: 2,
        level: 'Cơ bản',
        tag: 'Nút P / Ngắt phanh',
        vehicle: 'Xe máy điện YADEA',
        scenario: 'Khách chạy xe máy điện YADEA vào tiệm báo: "Bật khóa màn hình sáng bình thường, còi đèn xi nhan đủ hết nhưng vặn ga xe đứng im không chạy!". Quan sát màn hình bạn thấy chữ P đang sáng. Bạn làm gì ĐẦU TIÊN?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Tháo cốp yên, cắt dây IC zin ra để độ thay IC đa năng mới.',
            isCorrect: false,
            consequence: 'PHÁ HỎNG HỆ THỐNG ĐIỆN ZIN CỦA XE KHÁCH! Xe chỉ đang ở chế độ khóa ga an toàn P. Cắt phá dây zin vừa mất thời gian vừa gây thiệt hại lớn phải đền khách.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Kiểm tra nút P (bấm thả để tắt khóa P), gạt hết chân chống cạnh lên và kiểm tra công tắc tay phanh (xem đèn phanh sau có đang kẹt sáng không) trước khi tháo bất kỳ bộ phận nào.',
            isCorrect: true,
            explanation: 'Chính xác tuyệt đối! Luôn kiểm tra từ ngoài vào trong, từ đơn giản đến phức tạp: Nút P → Chân chống điện → Công tắc ngắt phanh trước khi đụng ốc vít.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Tháo ngay tay ga ra thay tay ga mới vì vặn không thấy chạy.',
            isCorrect: false,
            consequence: 'TỐN CÔNG & KHÔNG HẾT LỖI! Khi chữ P đang kích hoạt, IC khóa hoàn toàn lệnh ga nên thay tay ga mới xe vẫn đứng im.'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Bật tắt CB tổng liên tục nhiều lần để xóa chữ P trên màn hình.',
            isCorrect: false,
            consequence: 'KHÔNG TẮT ĐƯỢC CHẾ ĐỘ P & HẠI CB! Chữ P trên nhiều đời xe YADEA tự bật lại khi mở khóa (tùy đời xe), bật tắt CB liên tục còn dễ nẹt tia lửa hỏng tiếp điểm CB.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Tab Bắt bệnh → Nhánh B & Bài 10'
      },
      {
        id: 'quiz_03_series_5_batteries',
        number: 3,
        level: 'Cơ bản',
        tag: 'Đấu bình 60V',
        vehicle: 'Xe máy điện Xmen / Vespa 60V',
        scenario: 'Bạn đang lắp bộ 5 bình ắc quy 12V mới cho xe máy điện 60V. Phải đấu nối các bình như thế nào và cần bao nhiêu dây cầu nối ngắn ở giữa?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Đấu song song toàn bộ cực (+) nối chung (+) và (−) nối chung (−) cho khỏe dòng.',
            isCorrect: false,
            consequence: 'XE KHÔNG LÊN ĐIỆN! Đấu song song 5 bình chỉ ra đúng 12V (không đủ áp khởi động xe 60V), nếu cắm nhầm cục sạc 60V vào bộ 12V sẽ gây NỔ BÌNH cực kỳ nguy hiểm!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Đấu nối tiếp cực (+) bình này sang (−) bình kế bên bằng 4 dây cầu nối ngắn, chừa 1 cực (+) tổng ra dây Đỏ qua CB và 1 cực (−) tổng ra dây Đen.',
            isCorrect: true,
            explanation: 'Chuẩn bài! 5 bình 12V nối tiếp (+ nối −) cần đúng 4 dây cầu nối ở giữa để cộng dồn thành 60V (vừa sạc xong ~67.5–69V, nghỉ sau vài giờ ~63.5–65.5V), và dây Đỏ tổng luôn đi qua CB tổng loại DC.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Đấu nối tiếp 4 bình trước, bình thứ 5 đấu ngược cực (+) nối (+) để chống quá áp.',
            isCorrect: false,
            consequence: 'TRIỆT TIÊU ĐIỆN ÁP & PHÁ HỎNG BÌNH THỨ 5! Đấu ngược 1 bình làm bộ 5 bình tụt còn 36V và khi sạc dòng ngược sẽ làm sôi axit, phồng nát bình đấu ngược!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Nối thẳng 2 đầu dây Đỏ/Đen từ 2 đầu bộ bình rồi dùng 5 dây cầu nối khép kín thành vòng tròn.',
            isCorrect: false,
            consequence: 'CHẬP NỔ NGẮN MẠCH 60V TỨC THÌ! Khép vòng tròn các bình nối tiếp sẽ phóng tia lửa hàn cực mạnh, làm chảy đỏ dây và có thể gây nổ ắc quy ngay trên tay!'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 3: Đấu bộ 4–5 bình ắc quy (48V/60V)'
      },
      {
        id: 'quiz_04_no_lights_12v',
        number: 4,
        level: 'Cơ bản',
        tag: 'Hệ thống đèn còi 12V',
        vehicle: 'Xe đạp điện / Xe máy điện',
        scenario: 'Khách mang xe vào than: "Xe vẫn vặn ga chạy bình thường rất khỏe, nhưng tự nhiên mất sạch cả đèn pha, còi và xi nhan cùng lúc!". Bộ phận nào bạn nghi ngờ và kiểm tra đầu tiên?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Chắc chắn hỏng IC điều tốc — tháo IC ra thay mới ngay.',
            isCorrect: false,
            consequence: 'THAY OAN IC ĐẮT TIỀN & KHÔNG HẾT BỆNH! IC điều tốc chỉ điều khiển động cơ chạy (mà xe vẫn chạy bình thường!). Đèn, còi, xi nhan chạy riêng qua hệ 12V.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Kiểm tra Bộ đổi nguồn hạ áp 12V (DC-DC 3 dây Đỏ–Đen–Vàng) và cầu chì nhánh 12V.',
            isCorrect: true,
            explanation: 'Chính xác! Khi xe vẫn chạy bình thường nhưng mất đồng thời toàn bộ đèn, còi, xi nhan thì 80% do hỏng cục Đổi nguồn hạ áp 12V hoặc mất nguồn cấp cho nó.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Thay mới đồng loạt cả bóng đèn pha, còi và 4 bóng xi nhan.',
            isCorrect: false,
            consequence: 'TỐN TIỀN OAN CHO KHÁCH! Rất hiếm khi cả đèn, còi, xi nhan cháy cùng 1 giây trừ khi cục Đổi nguồn 12V bị chập thông thẳng 48V–60V ra trước — vẫn phải đo cục đổi nguồn đầu tiên!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Thay bộ bình ắc quy mới vì bình yếu không nuôi nổi đèn còi.',
            isCorrect: false,
            consequence: 'BÁO SAI BỆNH NGHIÊM TRỌNG! Bình đủ khỏe kéo động cơ chạy vèo vèo thì thừa sức nuôi đèn còi 12V.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 6: Hệ thống Đèn, Còi, Xi nhan & Đổi nguồn 12V'
      },
      {
        id: 'quiz_05_no_power_first_step',
        number: 5,
        level: 'Cơ bản',
        tag: 'Mất nguồn toàn bộ',
        vehicle: 'Xe máy điện / Xe đạp điện',
        scenario: 'Xe khách bật chìa khóa điện lên tối om hoàn toàn (không màn hình, không đèn, không còi). Theo quy trình loại trừ chuẩn (Nhánh A), thứ tự kiểm tra ĐÚNG từ dễ đến khó là gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Mở cốp thay IC mới trước, nếu vẫn tối thì thay mặt đồng hồ.',
            isCorrect: false,
            consequence: 'LÃNG PHÍ CÔNG SỨC & PHÁ LINH KIỆN! Nhiều xe chỉ bị nhảy CB tổng hoặc đứt cầu chì 5.000đ mà tháo thay IC vừa mất thời gian vừa dễ chập thêm.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Kiểm tra/gạt lại CB tổng → Đo điện áp bộ bình (DC 200V) → Kiểm tra cầu chì/đầu ra CB → Đo dây vào & sau ổ khóa.',
            isCorrect: true,
            explanation: 'Chuẩn 100%! Đi xuôi theo dòng điện từ nguồn gốc (CB tổng → Bình → Cầu chì → Ổ khóa → Phụ tải) giúp tìm chính xác điểm đứt nguồn chỉ trong 3–5 phút.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Lấy một đoạn dây đồng to nối tắt bỏ qua CB tổng và cầu chì để ép xe lên điện.',
            isCorrect: false,
            consequence: 'CHÁY TOÀN BỘ BÓ DÂY XE! Nếu xe nhảy CB là vì IC đang chập MOSFET mà bạn nối tắt bỏ CB/cầu chì sẽ làm bốc khói cháy rụi dây điện trong vài giây!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Cắm cục sạc vào rồi bật khóa vặn ga xem có chạy không.',
            isCorrect: false,
            consequence: 'CHÁY CỤC SẠC! Cục sạc chỉ có dòng nhỏ (2A–3A), bật khóa kéo ga khi bình mất kết nối sẽ làm quá tải nổ cục sạc ngay.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Tab Bắt bệnh → Nhánh A'
      },
      {
        id: 'quiz_06_wrench_insulation',
        number: 6,
        level: 'Cơ bản',
        tag: 'An toàn đồ nghề',
        vehicle: 'Bộ bình 48V / 60V',
        scenario: 'Khi dùng cờ-lê hoặc T-vặn ốc để siết cọc bình ắc quy trong hộc xe chật hẹp, tại sao thợ có kinh nghiệm luôn quấn băng keo cách điện dọc thân cờ-lê (chỉ chừa đầu chụp ốc)?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Chỉ để cầm cho đỡ trơn tay và phân biệt đồ nghề của từng thợ.',
            isCorrect: false,
            consequence: 'CHƯA HIỂU RỦI RO ĐIỆN! Bỏ qua bước bọc cách điện dễ dẫn đến chủ quan, chỉ một cú trượt tay quẹt vào cực bên cạnh là phóng tia lửa hàn ngay.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Để tránh thân cờ-lê kim loại vô tình quẹt chạm cùng lúc cực (+) và cực (−) hoặc khung sườn sắt gây phóng tia lửa mạnh, chảy cọc chì hoặc nổ bình.',
            isCorrect: true,
            explanation: 'Quá chuẩn! Thân cờ-lê bọc cách điện là thói quen bảo vệ bản thân và cọc bình cực kỳ hiệu quả mà thợ chuyên nghiệp luôn áp dụng.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Để tránh bị điện giật 12V chết người khi chạm vào 1 cực bình.',
            isCorrect: false,
            consequence: 'HIỂU NHẦM BẢN CHẤT RỦI RO! Điện áp 12V–48V một chiều không dễ giật qua da khô, nhưng DÒNG NGẮN MẠCH hàng trăm Ampe khi chập 2 cực mới là thứ gây bỏng, tóe lửa và nổ bình!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Không cần bọc cách điện, chỉ cần tắt chìa khóa điện trên đầu xe là cọc bình hết điện.',
            isCorrect: false,
            consequence: 'CỰC KỲ NGUY HIỂM! Tắt chìa khóa và tắt CB chỉ ngắt điện lên xe, còn bản thân 2 cọc trên bình ắc quy LUÔN CÓ ĐIỆN 24/24 giờ!'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 1 & Bài 3'
      },
      {
        id: 'quiz_07_flooded_bike',
        number: 7,
        level: 'Cơ bản',
        tag: 'Xe ngập nước',
        vehicle: 'Xe đạp điện / Xe máy điện',
        scenario: 'Khách vừa dắt một chiếc xe điện đi qua đường ngập sâu ngang trục bánh sau vào tiệm. Hành động ĐẦU TIÊN bắt buộc bạn phải làm là gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Bật ngay chìa khóa và vặn hết ga mạnh để "văng hết nước" ra khỏi động cơ.',
            isCorrect: false,
            consequence: 'NỔ IC & CHÁY VỈ MẮT HALL NGAY TỨC KHẮC! Khi nước đang đọng trong giắc và cuộn dây mà cấp điện vặn ga sẽ gây ngắn mạch làm chết IC, chập vỉ Hall và rò điện!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Lập tức tắt chìa khóa, gạt OFF CB tổng và rút giắc nguồn bình/pin; sau đó mới xì khô toàn bộ giắc cắm và kiểm tra xả nước trong động cơ.',
            isCorrect: true,
            explanation: 'Chuẩn quy trình cấp cứu xe ngập nước! Cắt nguồn ngay lập tức cứu được 90% IC và Pin; xì khô giắc & sấy động cơ/tra mỡ vòng bi kịp thời sẽ tránh rỉ cứng mô-tơ.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Cắm cục sạc vào sạc ngay cho nóng bình để tự bốc hơi nước.',
            isCorrect: false,
            consequence: 'CHÁY CỤC SẠC & CHẬP ĐIỆN 220V RẤT NGUY HIỂM! Cắm sạc khi xe còn ướt nước có thể gây rò điện giật người và nổ mạch sạc/BMS!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Dựng xe để ngoài nắng 1 tiếng rồi giao lại cho khách chạy bình thường, không cần mở bánh sau.',
            isCorrect: false,
            consequence: 'RỈ CỨNG NAM CHÂM & VỠ BẠC ĐẠN SAU 2 NGÀY! Nước đã lọt vào bên trong mâm động cơ kín không thể tự bay hơi ngoài nắng; chỉ vài ngày là rỉ sét bó cứng cả bánh sau!'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 9: Xử lý xe điện ngập nước'
      },

      // =====================================================================
      // MỨC 2: THỰC HÀNH VOM (Câu 8 - Câu 14)
      // =====================================================================
      {
        id: 'quiz_08_heavy_wheel',
        number: 8,
        level: 'Thực hành VOM',
        tag: 'Đẩy xe nặng / khựng bánh',
        vehicle: 'Xe đạp điện / Xe máy điện',
        scenario: 'Khách dắt xe vào tiệm báo: "Tắt chìa khóa rồi mà dắt xe nặng như kéo cày, quay bánh sau cứ thấy khựng đều từng nấc!". Bước kiểm tra đầu tiên chuẩn xác và nhanh nhất là gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Tháo ngay bánh sau ra khỏi càng xe và bổ tung động cơ để kiểm tra vòng bi.',
            isCorrect: false,
            consequence: 'MẤT CÔNG & RỦI RO ĐỨT DÂY TRỤC! Khoảng 80% ca bánh sau khựng đều từng nấc khi tắt khóa là do chập IC chứ không phải vỡ vòng bi.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Tắt CB tổng, rút rời 3 dây pha (Vàng, Xanh lá, Xanh dương) khỏi IC rồi quay lại bánh sau bằng tay.',
            isCorrect: true,
            explanation: 'Chuẩn bài thợ cứng! Rút 3 dây pha mất 1 phút để loại trừ 100%: bánh quay nhẹ tênh lại → Chắc chắn chập MOSFET trong IC; vẫn khựng → Chập dây pha/động cơ hoặc kẹt cơ khí.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Bật chìa khóa lên rồi vặn hết ga mạnh vài cái để "ép" bánh quay cho hết kẹt.',
            isCorrect: false,
            consequence: 'CHÁY BÓ DÂY PHA & NỔ IC! Khi IC đang chập MOSFET mà cố vặn ga sẽ tạo dòng ngắn mạch cực lớn gây bốc khói cháy dây và nổ tụ IC.'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Nới hết ốc tăng phanh sau ra vì chắc chắn do bó má phanh.',
            isCorrect: false,
            consequence: 'LẠC HƯỚNG BỆNH & LỆCH PHANH KHÁCH! Bó má phanh gây rít đều liên tục, không tạo cảm giác "khựng từng nấc đều nhau" kiểu lực hãm từ.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 5 & Tab Bắt bệnh → Nhánh C'
      },
      {
        id: 'quiz_09_throttle_vom_spec',
        number: 9,
        level: 'Thực hành VOM',
        tag: 'Đo tay ga 3 dây',
        vehicle: 'Xe đạp điện / Xe máy điện',
        scenario: 'Bạn bật khóa ON (đã dựng chống giữa), vặn VOM sang thang DC 20V, kẹp que Đen vào dây Đen tay ga, que Đỏ vào dây Tín hiệu tay ga (Xanh lá). Thông số hiển thị như thế nào chứng tỏ Tay ga hoạt động CHUẨN?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Thả tay ga báo 0.0V, vặn hết ga nhảy đột ngột lên 48V.',
            isCorrect: false,
            consequence: 'NHẦM LẪN NGHIÊM TRỌNG VỀ ĐIỆN ÁP! Nếu đo dây tín hiệu tay ga thấy 48V là đang bị chập nguồn tổng vào đường 5V — sẽ CHẾT SẠCH tay ga, mắt Hall và IC!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Thả tay ga đạt khoảng 0.8V–1.0V, vặn ga từ từ lên hết cỡ điện áp tăng đều mượt lên khoảng 3.6V–4.2V.',
            isCorrect: true,
            explanation: 'Tuyệt vời! Dải tín hiệu tuyến tính 0.8V → 4.2V là chuẩn chung của hầu hết tay ga cảm biến Hall trên xe đạp điện và xe máy điện.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Thả tay ga báo sẵn 4.5V và khi vặn hết ga giảm xuống 0.8V.',
            isCorrect: false,
            consequence: 'BẮT SAI BỆNH! Điện áp thả ga nằm sẵn ở ~4.5V là dấu hiệu ĐỨT DÂY ĐEN (GND) tay ga hoặc chập nước — cực dễ gây vọt ga hoặc báo lỗi tay ga!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Dù vặn ga hay thả ga đồng hồ luôn giữ yên 5.0V ổn định.',
            isCorrect: false,
            consequence: 'ĐO NHẦM DÂY NGUỒN! Dây luôn giữ ~4.8V–5.0V bất kể vặn ga là dây Đỏ (+5V cấp nguồn), không phải dây Tín hiệu tay ga.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 4: Đo kiểm Tay ga 3 dây'
      },
      {
        id: 'quiz_10_missing_5v_isolation',
        number: 10,
        level: 'Thực hành VOM',
        tag: 'Tách chập nguồn 5V',
        vehicle: 'Xe đạp điện / Xe máy điện',
        scenario: 'Khi đo giắc 3 dây tay ga (đang cắm vào IC) bằng thang DC 20V, bạn thấy dây Đỏ (+5V) chỉ đo được 0.0V (trong khi dây nguồn tổng & dây sau khóa vào IC vẫn đủ 52V). Bước tiếp theo chuẩn nhất để tránh thay oan IC là gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Chắc chắn 100% IC đã chết mạch nguồn 5V → Tháo IC thay cục mới ngay.',
            isCorrect: false,
            consequence: 'THAY OAN IC & CÓ THỂ CHÁY LUÔN IC MỚI! Nếu nguyên nhân là mắt Hall động cơ hoặc tay ga bị chập kéo sập 5V thì cắm IC mới vào vẫn báo 0V và dễ hỏng thêm IC mới!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Rút cả giắc 3 dây Tay ga VÀ giắc 5 dây Mắt Hall ra khỏi IC, rồi đo lại dây Đỏ–Đen trực tiếp ở đầu giắc từ IC xem 5V có hồi lên lại không.',
            isCorrect: true,
            explanation: 'Chuẩn bài loại trừ! Tay ga & mắt Hall dùng chung nguồn 5V từ IC. Nếu rút cả 2 ra mà 5V hồi lại ~4.8V thì IC còn sống — cắm lại từng giắc để tóm đúng cụm bị chập!'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Lấy dây câu nguồn 12V từ cục Đổi nguồn cấp tạm vào dây Đỏ tay ga thay cho 5V.',
            isCorrect: false,
            consequence: 'CHÁY NỔ CẢM BIẾN TAY GA, MẮT HALL & HỎNG VI XỬ LÝ IC! Mạch cảm biến chỉ chịu tối đa 5V, bơm 12V vào sẽ đánh chết ngay lập tức toàn bộ đường 5V!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Vặn VOM sang thang Thông mạch chọc thẳng vào 2 chân Đỏ–Đen đang bật khóa.',
            isCorrect: false,
            consequence: 'SAI QUY TẮC VOM! Không bao giờ để thang Thông mạch đo trên mạch đang bật khóa điện.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Tab Bắt bệnh → Nhánh B (Bước 3B)'
      },
      {
        id: 'quiz_11_hall_vom_check',
        number: 11,
        level: 'Thực hành VOM',
        tag: 'Đo 5 dây mắt Hall',
        vehicle: 'Xe máy điện YADEA / 133S',
        scenario: 'Xe vặn ga bị giật cục kêu gừ gừ. Bạn bật khóa ON, để VOM thang DC 20V đo giắc 5 dây Mắt Hall (que Đen ở dây Đen) và quay thật chậm bánh sau. Kết quả: Vàng nhảy 0V↔4.8V, Xanh dương nhảy 0V↔4.8V, nhưng dây Xanh lá đứng im 0.0V mãi. Kết luận?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Mắt Hall vẫn tốt vì đã có tới 2 dây nhảy bình thường.',
            isCorrect: false,
            consequence: 'CHẨN ĐOÁN SAI! Động cơ 3 pha cần đủ cả 3 tín hiệu Hall hoạt động đồng bộ. Chỉ cần chết 1 con mắt Hall (dây Xanh lá đứng im) là xe giật cục kêu gừ ngay!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Chết mắt Hall pha Xanh lá (hoặc đứt/lỏng chân dây Xanh lá tại giắc/trục bánh) → Kiểm tra giắc & dây ngoài trước, nếu dây liền thì mở động cơ thay mắt Hall.',
            isCorrect: true,
            explanation: 'Chính xác tuyệt đối! Một dây Hall đứng im 0V (hoặc 5V) mãi khi quay bánh chứng tỏ hỏng đúng nhánh mắt Hall đó hoặc đứt ngầm sợi dây tín hiệu tương ứng.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Cắt nối chung dây Xanh lá sang dây Vàng để lấy ké xung 4.8V.',
            isCorrect: false,
            consequence: 'CHẬP XUNG & KẸT PHANH TỪ HỎNG IC! Hai pha Hall lệch góc nhau 120°; nối chập 2 dây tín hiệu làm IC xuất sai lệnh pha, gây giật mạnh và cháy MOSFET!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Hỏng cục Đổi nguồn 12V nên thiếu điện cấp cho dây Xanh lá.',
            isCorrect: false,
            consequence: 'NHẦM HỆ THỐNG! Mắt Hall dùng nguồn +5V từ IC, hoàn toàn không liên quan tới cục Đổi nguồn 12V.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 5: Đo 5 dây cảm biến Mắt Hall'
      },
      {
        id: 'quiz_12_phase_ohm_check',
        number: 12,
        level: 'Thực hành VOM',
        tag: 'Đo 3 dây pha động cơ',
        vehicle: 'Động cơ bánh sau BLDC',
        scenario: 'Bạn muốn dùng thang Ohm (Ω 200Ω / Thông mạch) để kiểm tra cuộn dây động cơ có bị đứt pha hay chạm vỏ trục không. Điều kiện BẮT BUỘC và kết quả CHUẨN là gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Bật khóa ON, giữ nguyên 3 dây pha cắm vào IC rồi đo 3 cặp dây pha.',
            isCorrect: false,
            consequence: 'NỔ CẦU CHÌ VOM & ĐO SAI HOÀN TOÀN! Để điện và dính vào IC khi đo thang Ohm vừa làm sai số (đo nhầm vào mạch IC) vừa có nguy cơ cháy đồng hồ VOM.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Tắt CB, tháo rời 3 dây pha khỏi IC, chập 2 que VOM lấy giá trị bù trước: đo 3 cặp dây pha phải thông đều và gần bằng nhau (điện trở rất nhỏ, tùy động cơ), và đo từng dây pha với phần sắt trục bánh phải KHÔNG thông trực tiếp (OL).',
            isCorrect: true,
            explanation: 'Chuẩn kỹ thuật! Điện trở 3 cặp pha rất nhỏ và tùy động cơ nên cần chập 2 que lấy giá trị bù rồi kiểm tra 3 cặp gần bằng nhau (chênh rất ít) và không thông trực tiếp ra trục (OL). Lưu ý: thang thông mạch (bíp) không bắt được rò điện trở cao khi ẩm nước — muốn đo rò ẩm cần thang MΩ hoặc đồng hồ đo cách điện.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Tắt CB, tháo rời 3 dây pha: cả 3 cặp dây pha phải KHÔNG thông (OL) và thông thẳng ra trục bánh xe.',
            isCorrect: false,
            consequence: 'NGƯỢC HOÀN TOÀN! Nếu 3 pha không thông nhau là đứt cuộn dây, còn thông ra trục bánh xe là động cơ đã bị cháy men chạm vỏ!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Chạm 2 dây pha vào 2 cực bình ắc quy 48V xem có tóe lửa không cho nhanh.',
            isCorrect: false,
            consequence: 'CHÁY CUỘN DÂY ĐỒNG & BỎNG TAY! Cấp thẳng điện 1 chiều 48V vào cuộn dây pha điện trở <1Ω tạo dòng ngắn mạch cực lớn làm bốc khói hỏng động cơ!'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 5: Đo 3 dây pha động cơ'
      },
      {
        id: 'quiz_13_dcdc_overvoltage',
        number: 13,
        level: 'Thực hành VOM',
        tag: 'Cục Đổi nguồn 12V thông thẳng',
        vehicle: 'Xe máy điện / Xe đạp điện',
        scenario: 'Khách vào bảo vừa bật đèn pha nghe tiếng "tách" rồi tắt ngóm cả đèn, còi, xi nhan. Bạn bật khóa đo đầu ra dây Vàng của cục Đổi nguồn 12V (thang DC 200V) thấy vọt lên tới 52V! Bạn xử lý thế nào?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: '52V là điện rất khỏe, cứ giữ nguyên cục Đổi nguồn cũ và chỉ cần mua bóng đèn pha mới gắn vào.',
            isCorrect: false,
            consequence: 'CHÁY LUÔN BÓNG ĐÈN MỚI TRONG 1 GIÂY! Cục Đổi nguồn đã chết kiểu thông thẳng 52V ra đường 12V — lắp bao nhiêu bóng đèn 12V, còi, cục chớp mới vào cũng cháy sạch bấy nhiêu!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Lập tức tắt khóa, rút bỏ cục Đổi nguồn 12V bị hỏng, thay cục Đổi nguồn mới (đo lại dây Vàng đúng 12.0V–12.5V), rồi mới kiểm tra thay các bóng đèn/còi bị cháy.',
            isCorrect: true,
            explanation: 'Xử lý chuẩn thợ chuyên nghiệp! Luôn thay cục đổi nguồn và đo xác nhận đầu ra chuẩn ~12V TRƯỚC khi cắm bất kỳ bóng LED, còi hay cục chớp mới nào.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Đấu thêm 1 con điện trở nhỏ vào dây Vàng để dùng tạm cục Đổi nguồn cũ.',
            isCorrect: false,
            consequence: 'KHÔNG ỔN ĐỊNH ÁP & DỄ CHÁY NÓNG! Điện trở không thể thay mạch hạ áp xung DC-DC, bật/tắt tải sẽ làm áp nhảy vọt đốt cháy hết thiết bị 12V.'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Thay ngay ổ khóa điện vì ổ khóa xả điện quá mạnh xuống cục Đổi nguồn.',
            isCorrect: false,
            consequence: 'SAI NGUYÊN NHÂN! Ổ khóa vốn luôn cấp đúng áp tổng 48V–60V xuống cục đổi nguồn; nhiệm vụ hạ áp xuống 12V là của cục Đổi nguồn.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 6: Hệ thống Đèn, Còi, Xi nhan & Đổi nguồn 12V'
      },
      {
        id: 'quiz_14_unbalanced_battery_hot_charge',
        number: 14,
        level: 'Thực hành VOM',
        tag: 'Sạc nóng & Lệch áp bình',
        vehicle: 'Bộ 4 bình ắc quy 48V',
        scenario: 'Khách phản ánh cắm sạc 12 tiếng bình rất nóng, sạc không ngắt và mở cốp có mùi hơi chua (lưu ý: không chỉ nhìn màu đèn xanh/đỏ vì quy ước màu khác nhau theo hãng sạc). Bạn đo trực tiếp bằng VOM: cục sạc vẫn chuẩn ~58V, đo từng bình (DC 20V) ngay sau khi rút sạc thấy: Bình 1 = 13.8V, Bình 2 = 13.7V, Bình 3 = 10.6V, Bình 4 = 13.8V. Nguyên nhân gốc là gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Cục sạc bị yếu nên không sạc đầy được Bình 3 → Thay cục sạc công suất lớn hơn.',
            isCorrect: false,
            consequence: 'LÀM PHỒNG NỔ CẢ 3 BÌNH CÒN LẠI! Bình 3 đang bị chập ngăn (chỉ lên được 10.6V) làm tổng 4 bình mới đạt 51.9V (thấp hơn ngưỡng ngắt 58V) nên sạc cứ ép dòng làm 3 bình kia bị sạc quá áp nóng phồng!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Bình số 3 bị chập 1 ngăn (lệch áp chỉ còn 10.6V) khiến tổng áp không bao giờ chạm ngưỡng ngắt của sạc, kéo theo 3 bình còn lại bị quá áp nóng rực -> Cần đo tải & thay bình hỏng (hoặc thay cả bộ nếu đã cũ).',
            isCorrect: true,
            explanation: 'Phân tích quá sắc bén! Mỗi ngăn ắc quy chì là ~2V; tụt từ ~13.2V xuống ~10.6V là dấu hiệu kinh điển của bình chập 1 ngăn, khiến sạc đỏ mãi không ngắt và làm phù cả bộ!'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Bình 1, 2 và 4 bị hư vì điện áp cao quá 12V, chỉ có Bình 3 là còn tốt.',
            isCorrect: false,
            consequence: 'HIỂU NGƯỢC THÔNG SỐ ẮC QUY! Bình 12V lúc vừa sạc xong thường đạt khoảng ~13.3V–13.8V (và sau khi nghỉ vài giờ ổn định khoảng ~12.7V–13.1V); bình tụt xuống 10.6V mới chính là bình chết chập ngăn!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Rút Bình 3 ra bỏ đi, nối tắt chạy tạm bằng 3 bình còn lại cho mát.',
            isCorrect: false,
            consequence: 'XE KHÔNG CHẠY & NỔ SẠC! 3 bình chỉ còn 36V (dưới ngưỡng cắt 42V của IC 48V), và nếu cắm sạc 48V vào 3 bình sẽ làm nổ ngay 3 bình đó!'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bệnh #7, Bệnh #11 & Bảng tra Ắc quy'
      },

      // =====================================================================
      // MỨC 3: BẪY THỢ MỚI (Câu 15 - Câu 20)
      // =====================================================================
      {
        id: 'quiz_15_load_trap',
        number: 15,
        level: 'Bẫy thợ mới',
        tag: 'Bẫy đo không tải',
        vehicle: 'Xe đạp điện 48V (4 bình)',
        scenario: 'Bạn kẹp VOM (DC 200V) đo bộ 4 bình ắc quy xe đạp điện lúc xe đứng yên thấy đạt 50.2V, nhưng khách phản ánh cứ chạy ra đường được tầm 1km là tụt hết sạch vạch pin rồi tắt nguồn. Bạn kết luận và kiểm tra tiếp như thế nào?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Bộ bình 50.2V là còn rất khỏe -> Kết luận hỏng IC điều tốc và báo khách thay IC mới.',
            isCorrect: false,
            consequence: 'THAY OAN LINH KIỆN & MẤT UY TÍN TIỆM! Thay IC mới xong khách chạy 1km xe vẫn tụt vạch tắt ngỏm y nguyên vì nguyên nhân nằm ở bình sụt áp khi tải.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Nghi ngờ bình đã chai / có điện áp ảo -> Tiến hành ĐO TẢI (dùng máy đo tải hoặc kẹp VOM theo dõi độ sụt áp tổng và từng bình khi dựng chống giữa kéo ga tạo tải).',
            isCorrect: true,
            explanation: 'Rất chính xác! Bình chai vẫn báo áp ảo >50V lúc đứng yên. Chỉ khi kéo tải mới thấy điện áp sập xuống dưới 42V (và lộ rõ bình tụt dưới 10V) khiến IC ngắt bảo vệ áp thấp.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Kết luận mặt đồng hồ báo vạch pin bị lỗi ảo, chỉ cần thay mặt đồng hồ mới.',
            isCorrect: false,
            consequence: 'KHÔNG HẾT BỆNH! Xe bị tắt phụt nguồn chứng tỏ điện áp thực sự đã sập xuống ngưỡng cắt của IC, không phải do đồng hồ hiển thị sai.'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Lấy cục sạc 60V cắm kích vào bộ 4 bình 48V để ép bình khỏe trở lại.',
            isCorrect: false,
            consequence: 'SÔI AXIT, PHỒNG NÁT BÌNH & NGUY CƠ CHÁY NỔ! Cắm sai điện áp sạc (60V cho bộ 48V) làm bình nóng bỏng, phù vỏ và có thể gây cháy tại cửa hàng.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 7: Đo tải ắc quy (tránh bẫy đo không tải)'
      },
      {
        id: 'quiz_16_self_learning',
        number: 16,
        level: 'Bẫy thợ mới',
        tag: 'Dây học lệnh IC đa năng',
        vehicle: 'Xe đạp điện (Thay IC đa năng)',
        scenario: 'Bạn vừa đấu xong cục IC đa năng cho xe đạp điện (đã dựng chân chống giữa). Khi bật khóa và cắm 2 dây học lệnh (2 dây trắng đơn) vào nhau thì thấy bánh sau tự quay NGƯỢC chiều tiến. Bước tiếp theo bạn PHẢI làm gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Đảo ngược 2 dây nguồn tổng Đỏ (+) và Đen (−) của ắc quy để ép mô-tơ quay xuôi lại.',
            isCorrect: false,
            consequence: 'NỔ TỤ & CHÁY ĐEN IC MỚI TRONG 1 GIÂY! Nguồn điện một chiều của IC tuyệt đối không bao giờ được đấu ngược cực Đỏ/Đen.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Rút 2 dây học lệnh ra rồi cắm lại 1 lần nữa để đảo sang chiều quay tiến; khi bánh đã quay đúng chiều tiến thì BẮT BUỘC RÚT HẲN 2 dây học lệnh ra.',
            isCorrect: true,
            explanation: 'Chuẩn quy trình 100%! Cặp dây học lệnh giúp IC đa năng tự nhận góc pha và đảo chiều quay. Sau khi bánh quay đúng chiều tiến 3–5 giây, rút hẳn 2 dây ra là IC tự lưu nhớ.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Giữ nguyên 2 dây học lệnh cắm dính luôn như vậy rồi quấn băng keo giao xe cho khách.',
            isCorrect: false,
            consequence: 'TAI NẠN NGHIÊM TRỌNG & CHÁY IC! Xe sẽ chạy giật lùi và mỗi lần bật khóa bánh tự quay vù vù dù không vặn ga!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Lấy tay giữ ghì thật chặt lốp bánh xe lại để ép động cơ tự đảo chiều ngược lại.',
            isCorrect: false,
            consequence: 'CHẤN THƯƠNG TAY & QUÁ DÒNG HẠI IC! Lực xoắn động cơ có thể kẹp tay vào càng xe và làm nóng cháy MOSFET của cục IC mới.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 8: Quy trình thay IC đa năng chuẩn 6 bước'
      },
      {
        id: 'quiz_17_auto_run_gnd_trap',
        number: 17,
        level: 'Bẫy thợ mới',
        tag: 'Bẫy đứt dây Đen tay ga',
        vehicle: 'Xe đạp điện 133S / Nijia',
        scenario: 'Khách vừa mang xe vào bảo: "Cứ bật chìa khóa lên là bánh sau tự quay vọt đi dù không đụng vào tay ga!". Sau khi dựng chắc chân chống giữa, bạn rút giắc 3 dây tay ga khỏi IC thì bánh đứng im hoàn toàn. Nguyên nhân rất hay bị bỏ sót là gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Chết IC điều tốc — phải thay IC ngay dù rút tay ga ra bánh đã đứng im.',
            isCorrect: false,
            consequence: 'THAY OAN IC & LỖI VẪN CÒN NGUYÊN! Cắm giắc tay ga cũ vào IC mới xe vẫn sẽ tự chạy vù vù như cũ vì lỗi nằm ở cụm tay ga / bó dây tay ga.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Đứt ngầm dây ĐEN (Âm GND) của tay ga ở cổ lái (hoặc nước mưa vào chập Đỏ +5V sang dây tín hiệu) khiến áp tín hiệu tay ga lúc thả vọt lên ~4.5V!',
            isCorrect: true,
            explanation: 'Chuẩn bẫy thợ mới! Rất ít người mới biết rằng đứt dây Đen (mát 5V) trên tay ga sẽ kéo điện áp dây tín hiệu lên gần 5V, làm IC tưởng khách đang vặn hết ga!'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Hỏng công tắc ngắt phanh nên xe không chịu đứng im.',
            isCorrect: false,
            consequence: 'SAI NGUYÊN NHÂN! Công tắc phanh hỏng chỉ làm mất chức năng ngắt khi bóp phanh chứ không thể tự tạo điện áp kéo ga khi đang thả tay ga.'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Do bộ bình vừa sạc xong đạt ~54–55V làm IC bị thừa điện tự chạy.',
            isCorrect: false,
            consequence: 'KHÔNG ĐÚNG! Bộ 4 bình 48V vừa sạc xong đạt ~54–55V (và ổn định ~51–52.4V sau khi nghỉ vài giờ) là hoàn toàn bình thường, không bao giờ làm xe tự chạy.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 4 & Tab Bắt bệnh → Nhánh F'
      },
      {
        id: 'quiz_18_brake_drag_trap',
        number: 18,
        level: 'Bẫy thợ mới',
        tag: 'Bẫy kẹt phanh đĩa tưởng chai bình',
        vehicle: 'Xe máy điện Xmen / Vespa / YADEA',
        scenario: 'Khách vào tiệm than: "Mới thay bình được 5 tháng mà dạo này xe chạy ì lắm, mới đi có nửa quãng đường bình thường đã hết sạch điện, chắc bình mới bị lỗi rồi!". Bạn kiểm tra gì NGAY TRƯỚC KHI báo lỗi bình?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Tháo ngay bộ bình gửi bảo hành hãng mà không cần kiểm tra phần cơ khí xe.',
            isCorrect: false,
            consequence: 'MẤT THỜI GIAN & BỊ HÃNG TRẢ VỀ! Nếu bình hoàn toàn khỏe mà xe chỉ bị kẹt phanh đĩa trước thì tháo bình gửi bảo hành vừa mất xe khách mấy ngày vừa không hết bệnh.'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Dựng chống giữa quay thử cả bánh trước & bánh sau xem có bị kẹt phanh đĩa / bó bố thắng, kiểm tra áp suất lốp, sau đó mới đo tải bộ bình.',
            isCorrect: true,
            explanation: 'Kinh nghiệm vàng ở xưởng! Rất nhiều xe mới đi nửa đường hết điện là do piston heo dầu phanh đĩa bám bùn kẹt cứng (đĩa phanh nóng bỏng tay) làm động cơ gồng dòng gấp đôi!'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Độ thay IC công suất lớn hơn (1500W) để xe kéo mạnh hết ì.',
            isCorrect: false,
            consequence: 'CHÁY MÁ PHANH & CÀNG HAO PIN HƠN! Lắp IC lớn hơn trên chiếc xe đang bị bó phanh sẽ làm cháy bố thắng, cong đĩa phanh và sập bình nhanh gấp đôi!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Đấu thêm 1 bình ắc quy nữa thành 72V cho xe chạy bốc lại.',
            isCorrect: false,
            consequence: 'NỔ IC, CHÁY CỤC ĐỔI NGUỒN & MẶT ĐỒNG HỒ! Nâng áp vượt thiết kế xe (60V lên 72V) sẽ đốt cháy toàn bộ hệ thống điện của khách.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bệnh #15: Kẹt phanh đĩa / bó bố thắng'
      },
      {
        id: 'quiz_19_lithium_bms_trap',
        number: 19,
        level: 'Bẫy thợ mới',
        tag: 'An toàn Pin Lithium / BMS',
        vehicle: 'VinFast Evo200 / Xe chạy Pin Lithium',
        scenario: 'Khách mang khối Pin Lithium 48V (hoặc VinFast Pin LFP) bị bỏ quên 2 tháng không sạc vào tiệm. Đo VOM ngoài 2 cực giắc pin thấy báo 0.0V. Cách xử lý AN TOÀN và ĐÚNG nhất là gì?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Lấy sạc ắc quy chì 60V cắm kích mạnh vào 2 cực pin để "đập" cho pin sống lại.',
            isCorrect: false,
            consequence: 'PHỒNG CELL & NGUY CƠ CHÁY NỔ PIN LITHIUM CỰC CAO! Tuyệt đối CẤM dùng sạc ắc quy chì hoặc sạc sai áp kích cho Pin Lithium/LFP!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Lấy kìm quẹt thử 2 cực pin xem có tóe lửa không để biết còn điện bên trong không.',
            isCorrect: false,
            consequence: 'TIA LỬA DỮ DỘI, BỎNG TAY & CHÁY CHẾT MẠCH BMS! Pin Lithium có dòng xả tức thời hàng trăm Ampe — tuyệt đối không bao giờ quẹt chập cực thử lửa!'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Hiểu rằng 0V ở giắc ngoài rất có thể do mạch BMS đang ngắt bảo vệ quá xả -> Thử cắm sạc Lithium/LFP chính hãng đúng chuẩn; riêng xe VinFast còn bảo hành hoặc pin LFP có CAN-bus thì KHÔNG can thiệp BMS/CAN mà chuyển trạm hãng, tuyệt đối không câu tắt bỏ qua BMS.',
            isCorrect: true,
            explanation: 'An toàn tuyệt đối! Mạch BMS khóa ngõ ra để bảo vệ khối pin khỏi hư hại/cháy nổ khi điện áp quá thấp. Tôn trọng BMS, dùng đúng sạc chuyên dụng và chuyển trạm hãng với VinFast còn bảo hành / pin LFP có CAN-bus là nguyên tắc sống còn.'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Tháo vỏ pin, cắt bỏ mạch BMS ra và nối thẳng 2 dây từ cell pin ra xe cho khỏi bị ngắt nữa.',
            isCorrect: false,
            consequence: 'BOM NỔ CHẬM TRONG XE KHÁCH! Bỏ qua BMS khiến pin không còn bảo vệ quá sạc, quá xả và chống chập — cực kỳ dễ bốc cháy dữ dội khi khách cắm sạc qua đêm!'
          }
        ],
        correctOptionId: 'c',
        lessonRef: 'Ôn thêm ở Bài 7 & Tab Sơ đồ dây → Nhóm Pin Lithium/BMS'
      },
      {
        id: 'quiz_20_axle_washer_joint_trap',
        number: 20,
        level: 'Bẫy thợ mới',
        tag: 'Tháo bánh sau & Nối dây tải cao',
        vehicle: 'Mọi dòng xe điện',
        scenario: 'Sau khi vá săm/thay vòng bi bánh sau và phải nối lại 1 đoạn dây pha động cơ bị trầy, bạn cần tuân thủ ĐỒNG THỜI 2 quy tắc vàng nào trước khi giao xe cho khách?',
        options: [
          {
            id: 'a',
            label: 'A',
            text: 'Xoắn tay nhanh dây pha rồi quấn 1 vòng băng keo đen; long-đền chống xoay ở trục bánh có thể bỏ bớt cho dễ lùa bánh vào càng.',
            isCorrect: false,
            consequence: 'THẢM HỌA KÉP! Thiếu long-đền chống xoay sẽ làm trục mô-tơ tự xoay ngược XOẮN ĐỨT SẠCH 8 SỢI DÂY ngay phát vặn ga đầu tiên; xoắn tay lỏng lẻo gây mô-ve nóng chảy cháy xe!'
          },
          {
            id: 'b',
            label: 'B',
            text: 'Nối dây pha bằng bấm đầu cốt đồng chắc chắn (hoặc hàn thiếc ngấu + 2 lớp gen co nhiệt), và lắp bánh sau BẮT BUỘC đặt đúng mấu long-đền chống xoay khít vào rãnh càng + hướng cổ dây chúi nhẹ xuống tránh nước.',
            isCorrect: true,
            explanation: 'Tuyệt đỉnh thợ chuẩn! Làm đủ 2 quy tắc này giúp mối nối mát rượi khi chạy dòng tải lớn, trục bánh khóa cứng an toàn và không bao giờ bị nước mưa chảy theo dây vào động cơ.'
          },
          {
            id: 'c',
            label: 'C',
            text: 'Hàn thiếc nối dây pha thật chắc nhưng quay lỗ dây ở trục bánh hướng thẳng LÊN TRỜI cho gọn đẹp.',
            isCorrect: false,
            consequence: 'NƯỚC MƯA CHẢY THẲNG VÀO RUỘT ĐỘNG CƠ! Hướng lỗ dây lên trên tạo thành máng hứng nước mưa chảy dọc vỏ dây chui thẳng vào làm rỉ sét nam châm và chết mắt Hall!'
          },
          {
            id: 'd',
            label: 'D',
            text: 'Lắp đúng long-đền chống xoay nhưng không cần rút giắc dây pha trước khi mở ốc bánh để đỡ quên vị trí cắm.',
            isCorrect: false,
            consequence: 'GIẬT ĐỨT CỔ DÂY KHI HẠ BÁNH! Quên rút giắc dây pha & Hall trước khi rút bánh ra khỏi càng rất dễ làm căng giật đứt ngầm bó dây sát trục mô-tơ.'
          }
        ],
        correctOptionId: 'b',
        lessonRef: 'Ôn thêm ở Bài 9 & Bài 10'
      }
    ]
  };
})();
