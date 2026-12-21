(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Data = window.App.Data || {};

  window.App.Data.glossary = [
    {
      id: 'gl_mosfet',
      term: 'MOSFET',
      shortAlias: 'Sò công suất trong IC',
      category: 'IC & Mạch điện',
      matchTerms: ['MOSFET', 'sò công suất'],
      simpleExplain: 'Là các "công tắc điện tử siêu tốc" (thường 6, 9, 12 hoặc 15 con gắn trên thanh nhôm tản nhiệt bên trong IC) làm nhiệm vụ đóng/mở dòng điện lớn từ ắc quy xuống 3 dây pha động cơ.',
      workshopExample: 'Khi 1 con MOSFET bị chập (đánh thủng), nó dính thẳng 2 dây pha lại với nhau -> Tắt khóa rồi mà đẩy xe vẫn nặng khựng từng nấc!',
      watchOut: 'Không bao giờ vặn ga ép chạy khi nghi chập MOSFET kẻo bốc khói cháy luôn dây pha.'
    },
    {
      id: 'gl_hall',
      term: 'Mắt Hall',
      shortAlias: 'Cảm biến từ tính (41F / 3144)',
      category: 'Động cơ & Tay ga',
      matchTerms: ['mắt Hall', 'cảm biến Hall', 'Hall'],
      simpleExplain: 'Là linh kiện điện tử bé xíu 3 chân nhận biết từ trường nam châm. Trên xe điện có 2 chỗ dùng mắt Hall: (1) 1 con trong tay ga để biết bạn vặn mạnh hay nhẹ, và (2) 3 con trong động cơ bánh sau để báo vị trí bánh xe cho IC.',
      workshopExample: 'Chết 1 con mắt Hall trong bánh sau là vặn ga xe giật cục, kêu gừ gừ hoặc hiện lỗi chữ M trên màn hình.',
      watchOut: 'Mắt Hall dùng nguồn +5V rất nhạy — tuyệt đối không chập dây Đỏ (+5V) vào nguồn 48V/60V.'
    },
    {
      id: 'gl_voltage_drop',
      term: 'Sụt áp',
      shortAlias: 'Tụt điện áp khi kéo tải',
      category: 'Ắc quy & Pin',
      matchTerms: ['sụt áp', 'tụt áp'],
      simpleExplain: 'Là hiện tượng điện áp bình ắc quy giảm mạnh khi vặn ga cho động cơ chạy. Bình khỏe chỉ sụt nhẹ 2–4V rồi đứng vững; bình chai sẽ sụt thảm xuống dưới ngưỡng cắt làm tắt xe.',
      workshopExample: 'Bộ 4 bình đứng yên đo được 50V, nhưng vừa kéo ga tải nặng liền sụt tụt xuống 39V → IC ngắt nguồn bảo vệ ngay!',
      watchOut: 'Cọc bình lỏng hoặc dây nguồn mô-ve cũng gây sụt áp giả giống hệt bình chai.'
    },
    {
      id: 'gl_load_test',
      term: 'Đo tải (Có tải vs Không tải)',
      shortAlias: 'Phép đo chống bẫy bình chai',
      category: 'Đo VOM',
      matchTerms: ['đo không tải', 'đo có tải', 'đo tải', 'kéo tải'],
      simpleExplain: 'Đo KHÔNG TẢI là kẹp VOM lúc xe đứng yên (dễ bị đánh lừa bởi điện áp ảo). Đo CÓ TẢI là kẹp VOM theo dõi điện áp lúc động cơ đang kéo nặng (kéo ga + rà nhẹ phanh hoặc bấm máy phóng tải) để lộ rõ bình thật sự còn khỏe hay đã chai.',
      workshopExample: 'Khách kêu đi 1km hết điện: đo không tải 50.2V tưởng ngon, nhưng đo có tải thấy Bình số 3 tụt còn 7.4V → Chốt đúng bệnh 100%!',
      watchOut: 'Khi đo tải trên chân chống giữa nhớ dựng vững xe và chỉ rà phanh 3–5 giây tránh nóng động cơ.'
    },
    {
      id: 'gl_move',
      term: 'Mô-ve',
      shortAlias: 'Tiếp xúc điện lỏng gây nóng chảy',
      category: 'An toàn đấu dây',
      matchTerms: ['mô-ve', 'mo-ve'],
      simpleExplain: 'Là tình trạng mối nối dây điện, đầu giắc hoặc ốc cọc bình bị lỏng, rỉ sét, tiếp xúc chập chờn. Dòng điện lớn chạy qua điểm tiếp xúc hẹp sẽ sinh nhiệt rất cao giống thanh đốt bếp điện.',
      workshopExample: 'Thợ xoắn tay sơ sài 3 dây pha -> Khách chở nặng lên dốc 1 tuần là hộp chia pha nóng chảy đen xì, thậm chí chập cháy xe!',
      watchOut: 'Mọi mối nối dây nguồn tổng & 3 dây pha bắt buộc phải bấm cốt chắc hoặc hàn thiếc + gen co nhiệt.'
    },
    {
      id: 'gl_crimp_lug',
      term: 'Đầu cốt (Đầu cos)',
      shortAlias: 'Đầu đồng bấm ép dây điện',
      category: 'Đồ nghề & Đấu dây',
      matchTerms: ['đầu cốt', 'đầu cos', 'bấm cốt'],
      simpleExplain: 'Là chi tiết bằng đồng (dạng vòng tròn O, chữ Y hoặc chân cắm dẹt) dùng kìm bấm cốt ép chặt vào lõi dây đồng để bắt ốc hoặc cắm giắc cực kỳ chắc chắn và dẫn điện tối đa.',
      workshopExample: 'Nối 2 dây bình vào CB tổng hoặc 3 dây pha vào hộp chia sứ đều phải bấm đầu cốt tròn/chữ Y rồi siết ốc chặt tay.',
      watchOut: 'Chọn đúng cỡ đầu cốt vừa khít ruột dây và ép bằng kìm bấm cốt chuyên dụng (không bóp sơ sài bằng kìm thường).'
    },
    {
      id: 'gl_bms',
      term: 'BMS',
      shortAlias: 'Mạch bảo vệ Pin Lithium / LFP',
      category: 'Ắc quy & Pin',
      matchTerms: ['mạch BMS', 'BMS'],
      simpleExplain: 'Viết tắt của Battery Management System — là bo mạch "bảo vệ thông minh" gắn bên trong khối Pin Lithium/LFP. Nó canh từng viên pin: quá đầy thì ngắt sạc, quá cạn/quá nóng/chập tải thì tự khóa ngõ ra để chống cháy nổ.',
      workshopExample: 'Xe VinFast để lâu không sạc, đo ngoài giắc pin ra 0V -> Thường do BMS đang tự khóa bảo vệ chứ chưa chắc chết hết cell pin!',
      watchOut: 'Tuyệt đối không câu tắt bỏ qua mạch BMS và không dùng sạc ắc quy chì sạc cho pin có BMS.'
    },
    {
      id: 'gl_cb',
      term: 'CB / Aptomat',
      shortAlias: 'Cầu dao tổng chống chập',
      category: 'An toàn điện',
      matchTerms: ['CB tổng', 'Aptomat', 'CB'],
      simpleExplain: 'Là công tắc gạt ON/OFF chịu dòng lớn (BẮT BUỘC dùng CB loại DC — một chiều, không dùng CB dân dụng AC) gắn ngay trong cốp yên. Khi xe bị chập điện hoặc quá tải quá nặng, CB sẽ tự nhảy "tách" về OFF để cắt nguồn cứu cả xe khỏi cháy dây.',
      workshopExample: 'Bước đầu tiên trước khi tháo IC hoặc đấu bình luôn là: Gạt CB tổng về OFF! Khi thay CB mới, kiểm tra rõ nhãn DC và cực tính (+)/(−) trên thân CB.',
      watchOut: 'CB dân dụng AC không dập được hồ quang điện 1 chiều DC dễ cháy nổ! Ngoài ra CB dùng lâu có thể cháy tiếp điểm bên trong (gạt ON nhưng đầu ra vẫn 0V) — luôn đo bằng VOM.'
    },
    {
      id: 'gl_ic_types',
      term: 'IC đúc vs IC đa năng',
      shortAlias: 'Hai loại hộp điều tốc (Controller)',
      category: 'IC & Mạch điện',
      matchTerms: ['IC đa năng', 'IC đúc', 'IC điều tốc'],
      simpleExplain: 'IC đúc (IC zin theo hãng) có giắc cắm chuẩn đúng đời xe, chạy cực êm, giữ đủ tính năng zin (đồng hồ, nút P, CAN-bus) nhưng khó thay chéo hãng khác. IC đa năng có cặp dây học lệnh (2 dây trắng) tự nhận góc pha, lắp thay thế linh hoạt cho nhiều xe phổ thông.',
      workshopExample: 'Xe đạp điện 133S, Nijia hỏng IC có thể thay IC đa năng rất nhanh; còn VinFast pin LFP cần IC zin đúng chuẩn CAN-bus.',
      watchOut: 'Thay IC đa năng xong BẮT BUỘC rút hẳn 2 dây học lệnh ra trước khi giao xe.'
    },
    {
      id: 'gl_phase_wire',
      term: 'Dây pha',
      shortAlias: '3 dây to từ IC xuống động cơ',
      category: 'Động cơ & Tay ga',
      matchTerms: ['3 dây pha', 'dây pha', 'hộp chia pha'],
      simpleExplain: 'Là 3 sợi dây đồng lớn nhất (thường màu Vàng, Xanh lá, Xanh dương) chạy từ IC chui vào lỗ giữa trục bánh sau để cấp điện quay động cơ không chổi than.',
      workshopExample: 'Khi tắt khóa đẩy xe nặng khựng, rút rời 3 dây pha khỏi IC là biết ngay do chập IC hay kẹt động cơ.',
      watchOut: 'Tắt CB và rút rời 3 dây pha khỏi IC trước khi đo thông mạch bằng thang Ω 200Ω.'
    },
    {
      id: 'gl_ignition_wire',
      term: 'Dây sau khóa (ACC)',
      shortAlias: 'Dây kích mở nguồn IC',
      category: 'Hệ thống nguồn',
      matchTerms: ['dây sau khóa', 'sau ổ khóa', 'ACC', 'KL15'],
      simpleExplain: 'Là sợi dây nhỏ (thường màu Cam, Đỏ nhỏ, Tím hoặc Nâu) đi từ đầu ra ổ khóa điện về IC và đồng hồ. Dù 2 dây nguồn to lúc nào cũng có điện bình 48V/60V, nhưng phải có điện trên dây sau khóa thì IC mới "thức dậy" cho xe chạy.',
      workshopExample: 'Đo dây nguồn to vào IC có 52V nhưng bật chìa ON đo dây sau khóa = 0V -> Hỏng ổ khóa hoặc đứt dây cổ lái!',
      watchOut: 'Dây sau khóa mang đúng điện áp tổng 48V–72V (không phải 12V), luôn đo bằng thang DC 200V.'
    },
    {
      id: 'gl_brake_levels',
      term: 'Phanh âm vs Phanh dương',
      shortAlias: 'Ngắt phanh mức thấp (0V) & mức cao (+12V)',
      category: 'Điều khiển & An toàn',
      matchTerms: ['phanh âm', 'phanh dương', 'ngắt phanh', 'mức thấp', 'mức cao'],
      simpleExplain: 'Công tắc tay phanh gửi lệnh báo về IC cắt ga khi bóp phanh theo 2 kiểu: Phanh ÂM (mức thấp — xe đạp điện 48V) nối dây tín hiệu xuống Âm (0V) để ngắt; Phanh DƯƠNG (mức cao — xe máy điện) đẩy điện +12V từ đèn hậu về IC để ngắt.',
      workshopExample: 'Thấy đèn hậu sáng trưng dù không bóp phanh và xe không lên ga -> Đang bị kẹt công tắc phanh dương +12V!',
      watchOut: 'Khi thay IC đa năng phải đấu đúng chân Phanh mức thấp hoặc mức cao tương ứng với xe.'
    },
    {
      id: 'gl_dcdc',
      term: 'Bộ đổi nguồn 12V',
      shortAlias: 'Cục hạ áp DC-DC (3 dây)',
      category: 'Hệ thống 12V',
      matchTerms: ['bộ đổi nguồn 12V', 'đổi nguồn 12V', 'cục đổi nguồn', 'DC-DC'],
      simpleExplain: 'Là hộp nhôm nhỏ chuyển đổi điện áp cao của bộ bình (48V/60V/72V vào dây Đỏ) xuống đúng 12V ổn định (ra dây Vàng) để nuôi toàn bộ đèn pha, còi, xi nhan và đèn hậu.',
      workshopExample: 'Xe vẫn chạy vèo vèo nhưng mất sạch cả đèn, còi, xi nhan -> 80% chết cục Đổi nguồn 12V!',
      watchOut: 'Nếu cục đổi nguồn hỏng kiểu thông thẳng 48–60V ra dây Vàng sẽ làm cháy sạch toàn bộ đèn LED và còi.'
    },
    {
      id: 'gl_self_learning',
      term: 'Dây học lệnh',
      shortAlias: 'Cặp 2 dây trắng đơn trên IC đa năng',
      category: 'IC & Mạch điện',
      matchTerms: ['dây học lệnh', 'học lệnh'],
      simpleExplain: 'Là 2 sợi dây đơn màu trắng có giắc đực–cái đi ra từ IC đa năng. Khi cắm 2 dây này vào nhau và bật khóa, IC sẽ tự dò góc pha động cơ và quay thử bánh xe để tự ghi nhớ chiều tiến.',
      workshopExample: 'Bánh quay ngược chiều -> Rút 2 dây trắng ra rồi cắm lại 1 lần cho quay xuôi chiều tiến, sau đó RÚT HẲN RA và quấn băng keo gọn lại.',
      watchOut: 'Tuyệt đối KHÔNG để 2 dây học lệnh cắm dính vào nhau khi giao xe cho khách!'
    },
    {
      id: 'gl_can_bus',
      term: 'Mạng CAN (CAN-bus)',
      shortAlias: 'Đường truyền dữ liệu thông minh',
      category: 'Xe đời mới (VinFast / YADEA)',
      matchTerms: ['CAN-bus', 'mạng CAN', 'CAN'],
      simpleExplain: 'Là cặp dây truyền tín hiệu số (CAN-H và CAN-L) giúp Pin (BMS), IC điều tốc và Đồng hồ "nói chuyện" liên tục với nhau để báo % pin chính xác và hiển thị mã lỗi.',
      workshopExample: 'Xe VinFast Evo200, Feliz S dùng Pin LFP có mạng CAN: nếu tháo bỏ IC zin độ IC đa năng không có bộ giải mã CAN thì Pin sẽ tự ngắt điện không cho chạy!',
      watchOut: 'Không cắt nối tùy tiện cặp dây xoắn CAN-bus và luôn vệ sinh sạch giắc chống nước khi báo lỗi giao tiếp.'
    },
    {
      id: 'gl_sif_yxt',
      term: 'Dây tín hiệu 1 dây (SIF / YXT)',
      shortAlias: 'Dây báo tốc độ & mã lỗi lên đồng hồ',
      category: 'Xe đời mới (VinFast / YADEA)',
      matchTerms: ['YXT', 'SIF'],
      simpleExplain: 'Là 1 sợi dây nhỏ chạy từ IC lên đồng hồ điện tử (thường gặp trên xe YADEA, Xmen, Vespa đời mới) truyền dữ liệu tốc độ, mức số và mã lỗi (như chữ M, tay ga, IC) bằng xung điện 1 dây.',
      workshopExample: 'Thay IC đa năng cho xe có đồng hồ SIF/YXT thường bị mất báo công-tơ-mét hoặc hiện lỗi ảo nếu không nối đúng dây tốc độ.',
      watchOut: 'Không đấu nhầm dây SIF/YXT vào dây +12V hay 48V kẻo cháy chip đồng hồ.'
    },
    {
      id: 'gl_ntc',
      term: 'Cảm biến nhiệt (NTC)',
      shortAlias: 'Dây trắng thứ 6 trong giắc Hall / Pin',
      category: 'Động cơ & Pin',
      matchTerms: ['NTC'],
      simpleExplain: 'Là con điện trở đổi giá trị theo nhiệt độ gắn trong cuộn dây động cơ hoặc khối Pin. Khi động cơ/pin quá nóng, cảm biến báo về IC hoặc BMS để giảm công suất hoặc ngắt bảo vệ chống cháy.',
      workshopExample: 'Động cơ xe VinFast thường có giắc Hall 6 dây (5 dây Hall + 1 dây trắng NTC đo nhiệt độ cuộn dây).',
      watchOut: 'Nếu đứt dây NTC trên xe đời mới, đồng hồ có thể báo lỗi quá nhiệt dù động cơ đang nguội.'
    },
    {
      id: 'gl_torque_washer',
      term: 'Long-đền chống xoay',
      shortAlias: 'Vòng đệm có mấu gài trục bánh sau',
      category: 'Tháo lắp cơ khí',
      matchTerms: ['long-đền chống xoay', 'long-đền'],
      simpleExplain: 'Là miếng thép dẹt có lỗ khuyết 2 cạnh và 1 mấu gài móc vào khe gắp sau. Nó khóa cứng trục động cơ không cho trục xoay theo bánh xe, bảo vệ bó dây pha đi qua tâm trục không bị xoắn đứt.',
      workshopExample: 'Lắp bánh sau quên gắn long-đền chống xoay → Khách vừa vặn ga mạnh là trục xoay cái rụp, xoắn đứt sạch 3 dây pha và 5 dây Hall!',
      watchOut: 'Luôn kiểm tra đủ 2 miếng long-đền chống xoay ở cả 2 bên trục trước khi siết ốc bánh sau.'
    },
    {
      id: 'gl_cap_discharge',
      term: 'Xả tụ IC',
      shortAlias: 'Xả hết điện còn tích trong tụ IC',
      category: 'An toàn điện',
      matchTerms: ['xả tụ'],
      simpleExplain: 'Bên trong IC có các tụ điện lớn giữ điện 48V–72V ngay cả khi bạn vừa tắt CB tổng. Chờ 15–30 giây (hoặc bật chìa khóa 2 giây sau khi tắt CB để đèn/đồng hồ hút hết điện dư) giúp tháo lắp không bị nổ tạch.',
      workshopExample: 'Vừa tắt CB mà chọc tua-vít ngay vào 2 cực nguồn IC vẫn có thể nổ tia lửa do tụ chưa xả hết!',
      watchOut: 'Sau khi tắt CB, luôn bật công tắc khóa ON vài giây hoặc chờ 30 giây rồi mới đo thang Ohm / tháo dây.'
    },
    {
      id: 'gl_internal_resistance',
      term: 'Nội trở ắc quy',
      shortAlias: 'Độ "nghẽn" bên trong bình ắc quy',
      category: 'Ắc quy & Pin',
      matchTerms: ['nội trở', 'sunfat hóa', 'sunfat'],
      simpleExplain: 'Hiểu đơn giản như đường ống nước bị đóng cặn: bình mới nội trở rất nhỏ nên dòng điện chảy ra mạnh; bình cũ bị sunfat hóa (đóng cặn chì) làm nội trở tăng cao → đứng yên vẫn đủ 12.6V nhưng kéo ga là tụt áp ngay.',
      workshopExample: 'Bình có nội trở cao thường sạc rất mau đầy (mới cắm 30 phút đã báo xanh) nhưng chạy vài trăm mét là tụt sạch.',
      watchOut: 'Đồng hồ VOM thường không đo trực tiếp được nội trở — hãy kiểm tra bằng phép đo tải!'
    },
    {
      id: 'gl_dc_clamp_meter',
      term: 'Kìm đo dòng DC',
      shortAlias: 'Ampe kìm một chiều (DCA / A⎓)',
      category: 'Đo VOM',
      matchTerms: ['kìm đo dòng DC', 'kìm dòng DC', 'ampe kìm'],
      simpleExplain: 'Là đồng hồ dạng hàm kẹp đo được cường độ dòng điện một chiều (Ampe — ký hiệu A⎓) mà không cần cắt dây điện. Rất mạnh khi dùng cùng VOM để tách kẹt phanh, chập pha hay bình chai.',
      workshopExample: 'Kẹp kìm đo dòng DC vào duy nhất 1 dây Đỏ tổng (nhớ bấm ZERO trước): nếu áp sụt thảm mà dòng thấp là bình chai; dòng không tải cao là kẹt phanh hoặc lỗi động cơ/pha–Hall.',
      watchOut: 'Kìm chỉ đo dòng AC (xoay chiều) KHÔNG đo được dòng điện bình xe điện; không bao giờ kẹp cả 2 dây Đỏ và Đen cùng lúc.'
    },
    {
      id: 'gl_brushed_commutator',
      term: 'Chổi than & Vành góp',
      shortAlias: 'Bộ tiếp điện trong động cơ 2 dây đời cũ',
      category: 'Động cơ & Tay ga',
      matchTerms: ['chổi than', 'vành góp', 'cổ góp'],
      simpleExplain: 'Trong động cơ chổi than đời cũ (chỉ 2 dây, không có mắt Hall), cặp viên than ép sát vào vành góp bằng đồng đang quay để dẫn điện vào cuộn dây. Sau thời gian dài viên than bị mòn ngắn đi và bụi than bám khe đồng làm mô-tơ yếu hoặc chập chờn.',
      workshopExample: 'Xe đạp điện đời cũ vặn ga lúc chạy lúc không, gõ nhẹ vào vỏ mô-tơ lại quay → rất hay bị mòn hết chổi than hoặc kẹt lò xo ép than.',
      watchOut: 'Tắt CB và rút nguồn trước khi mở nắp động cơ; đeo khẩu trang tránh hít bụi than.'
    },
    {
      id: 'gl_megohmmeter',
      term: 'Đồng hồ đo cách điện (Megohmmeter)',
      shortAlias: 'Dụng cụ đo rò ẩm điện trở cao (MΩ)',
      category: 'Đo VOM',
      matchTerms: ['đồng hồ đo cách điện', 'Megohmmeter', 'thang MΩ'],
      simpleExplain: 'Là dụng cụ đo điện trở cách điện rất lớn (đơn vị MΩ — triệu Ohm) để phát hiện tình trạng cuộn dây động cơ bị ẩm nước hoặc suy giảm lớp men cách điện mà thang thông mạch (còi bíp) thông thường không bắt được.',
      workshopExample: 'Xe ngập nước đo thang thông mạch không kêu bíp nhưng vẫn hay giật/rò điện → cần sấy thật khô cuộn dây và kiểm tra lại bằng thang MΩ hoặc đồng hồ đo cách điện chuyên dụng.',
      watchOut: 'BẮT BUỘC tháo rời hoàn toàn bó dây động cơ khỏi IC và ngắt điện trước khi đo cách điện.'
    }
  ];
})();
