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
      simpleExplain: 'Là các "công tắc điện tử siêu tốc" (thường 6, 9, 12 hoặc 15 con gắn trên thanh nhôm tản nhiệt bên trong IC) làm nhiệm vụ đóng/mở dòng điện lớn từ ắc quy xuống 3 dây pha động cơ.',
      workshopExample: 'Khi 1 con MOSFET bị chập (đánh thủng), nó dính thẳng 2 dây pha lại với nhau -> Tắt khóa rồi mà đẩy xe vẫn nặng khựng từng nấc!',
      watchOut: 'Không bao giờ vặn ga ép chạy khi nghi chập MOSFET kẻo bốc khói cháy luôn dây pha.'
    },
    {
      id: 'gl_hall',
      term: 'Mắt Hall',
      shortAlias: 'Cảm biến từ tính (41F / 3144)',
      category: 'Động cơ & Tay ga',
      simpleExplain: 'Là linh kiện điện tử bé xíu 3 chân nhận biết từ trường nam châm. Trên xe điện có 2 chỗ dùng mắt Hall: (1) 1 con trong tay ga để biết bạn vặn mạnh hay nhẹ, và (2) 3 con trong động cơ bánh sau để báo vị trí bánh xe cho IC.',
      workshopExample: 'Chết 1 con mắt Hall trong bánh sau là vặn ga xe giật cục, kêu gừ gừ hoặc hiện lỗi chữ M trên màn hình.',
      watchOut: 'Mắt Hall dùng nguồn +5V rất nhạy — tuyệt đối không chập dây Đỏ (+5V) vào nguồn 48V/60V.'
    },
    {
      id: 'gl_voltage_drop',
      term: 'Sụt áp',
      shortAlias: 'Tụt điện áp khi kéo tải',
      category: 'Ắc quy & Pin',
      simpleExplain: 'Là hiện tượng điện áp bình ắc quy giảm mạnh khi vặn ga cho động cơ chạy. Bình khỏe chỉ sụt nhẹ 2–4V rồi đứng vững; bình chai sẽ sụt thảm xuống dưới ngưỡng cắt làm tắt xe.',
      workshopExample: 'Bộ 4 bình đứng yên đo được 50V, nhưng vừa kéo ga tải nặng liền sụt tụt xuống 39V → IC ngắt nguồn bảo vệ ngay!',
      watchOut: 'Cọc bình lỏng hoặc dây nguồn mô-ve cũng gây sụt áp giả giống hệt bình chai.'
    },
    {
      id: 'gl_load_test',
      term: 'Đo không tải vs Đo có tải',
      shortAlias: 'Phép đo chống bẫy bình chai',
      category: 'Đo VOM',
      simpleExplain: 'Đo KHÔNG TẢI là kẹp VOM lúc xe đứng yên (dễ bị đánh lừa bởi điện áp ảo). Đo CÓ TẢI là kẹp VOM theo dõi điện áp lúc động cơ đang kéo nặng (kéo ga + rà nhẹ phanh hoặc bấm máy phóng tải) để lộ rõ bình thật sự còn khỏe hay đã chai.',
      workshopExample: 'Khách kêu đi 1km hết điện: đo không tải 50.2V tưởng ngon, nhưng đo có tải thấy Bình số 3 tụt còn 7.4V → Chốt đúng bệnh 100%!',
      watchOut: 'Khi đo tải trên chân chống giữa nhớ dựng vững xe và chỉ rà phanh 3–5 giây tránh nóng động cơ.'
    },
    {
      id: 'gl_move',
      term: 'Mô-ve',
      shortAlias: 'Tiếp xúc điện lỏng gây nóng chảy',
      category: 'An toàn đấu dây',
      simpleExplain: 'Là tình trạng mối nối dây điện, đầu giắc hoặc ốc cọc bình bị lỏng, rỉ sét, tiếp xúc chập chờn. Dòng điện lớn chạy qua điểm tiếp xúc hẹp sẽ sinh nhiệt rất cao giống thanh đốt bếp điện.',
      workshopExample: 'Thợ xoắn tay sơ sài 3 dây pha -> Khách chở nặng lên dốc 1 tuần là hộp chia pha nóng chảy đen xì, thậm chí chập cháy xe!',
      watchOut: 'Mọi mối nối dây nguồn tổng & 3 dây pha bắt buộc phải bấm cốt chắc hoặc hàn thiếc + gen co nhiệt.'
    },
    {
      id: 'gl_crimp_lug',
      term: 'Đầu cốt (Đầu cos)',
      shortAlias: 'Đầu đồng bấm ép dây điện',
      category: 'Đồ nghề & Đấu dây',
      simpleExplain: 'Là chi tiết bằng đồng (dạng vòng tròn O, chữ Y hoặc chân cắm dẹt) dùng kìm bấm cốt ép chặt vào lõi dây đồng để bắt ốc hoặc cắm giắc cực kỳ chắc chắn và dẫn điện tối đa.',
      workshopExample: 'Nối 2 dây bình vào CB tổng hoặc 3 dây pha vào hộp chia sứ đều phải bấm đầu cốt tròn/chữ Y rồi siết ốc chặt tay.',
      watchOut: 'Chọn đúng cỡ đầu cốt vừa khít ruột dây và ép bằng kìm bấm cốt chuyên dụng (không bóp sơ sài bằng kìm thường).'
    },
    {
      id: 'gl_bms',
      term: 'BMS',
      shortAlias: 'Mạch bảo vệ Pin Lithium / LFP',
      category: 'Ắc quy & Pin',
      simpleExplain: 'Viết tắt của Battery Management System — là bo mạch "bảo vệ thông minh" gắn bên trong khối Pin Lithium/LFP. Nó canh từng viên pin: quá đầy thì ngắt sạc, quá cạn/quá nóng/chập tải thì tự khóa ngõ ra để chống cháy nổ.',
      workshopExample: 'Xe VinFast để lâu không sạc, đo ngoài giắc pin ra 0V -> Thường do BMS đang tự khóa bảo vệ chứ chưa chắc chết hết cell pin!',
      watchOut: 'Tuyệt đối không câu tắt bỏ qua mạch BMS và không dùng sạc ắc quy chì sạc cho pin có BMS.'
    },
    {
      id: 'gl_cb',
      term: 'CB / Aptomat',
      shortAlias: 'Cầu dao tổng chống chập',
      category: 'An toàn điện',
      simpleExplain: 'Là công tắc gạt ON/OFF chịu dòng lớn (thường 32A–63A DC) gắn ngay trong cốp yên. Khi xe bị chập điện hoặc quá tải quá nặng, CB sẽ tự nhảy "tách" về OFF để cắt nguồn cứu cả xe khỏi cháy dây.',
      workshopExample: 'Bước đầu tiên trước khi tháo IC hoặc đấu bình luôn là: Gạt CB tổng về OFF!',
      watchOut: 'CB dùng lâu có thể cháy tiếp điểm bên trong (gạt ON nhưng đầu ra vẫn 0V) — luôn đo đầu vào & đầu ra bằng VOM.'
    },
    {
      id: 'gl_ic_types',
      term: 'IC đúc vs IC đa năng',
      shortAlias: 'Hai loại hộp điều tốc (Controller)',
      category: 'IC & Mạch điện',
      simpleExplain: 'IC đúc (IC zin theo hãng) có giắc cắm chuẩn đúng đời xe, chạy cực êm, giữ đủ tính năng zin (đồng hồ, nút P, CAN-bus) nhưng khó thay chéo hãng khác. IC đa năng có cặp dây học lệnh (2 dây trắng) tự nhận góc pha, lắp thay thế linh hoạt cho nhiều xe phổ thông (chạy được cả khi hỏng mắt Hall).',
      workshopExample: 'Xe đạp điện 133S, Nijia hỏng IC có thể thay IC đa năng rất nhanh; còn VinFast pin LFP cần IC zin đúng chuẩn CAN-bus.',
      watchOut: 'Thay IC đa năng xong BẮT BUỘC rút hẳn 2 dây học lệnh ra trước khi giao xe.'
    },
    {
      id: 'gl_phase_wire',
      term: 'Dây pha',
      shortAlias: '3 dây to từ IC xuống động cơ',
      category: 'Động cơ & Tay ga',
      simpleExplain: 'Là 3 sợi dây đồng lớn nhất (thường màu Vàng, Xanh lá, Xanh dương) chạy từ IC chui vào lỗ giữa trục bánh sau để cấp điện quay động cơ không chổi than (BLDC).',
      workshopExample: 'Khi tắt khóa đẩy xe nặng khựng, rút rời 3 dây pha khỏi IC là biết ngay do chập IC hay kẹt động cơ.',
      watchOut: 'Tắt CB và rút rời 3 dây pha khỏi IC trước khi đo thông mạch bằng thang Ω 200Ω.'
    },
    {
      id: 'gl_ignition_wire',
      term: 'Dây sau khóa (ACC)',
      shortAlias: 'Dây kích mở nguồn IC',
      category: 'Hệ thống nguồn',
      simpleExplain: 'Là sợi dây nhỏ (thường màu Cam, Đỏ nhỏ, Tím hoặc Nâu) đi từ đầu ra ổ khóa điện về IC và đồng hồ. Dù 2 dây nguồn to lúc nào cũng có điện bình 48V/60V, nhưng phải có điện trên dây sau khóa thì IC mới "thức dậy" cho xe chạy.',
      workshopExample: 'Đo dây nguồn to vào IC có 52V nhưng bật chìa ON đo dây sau khóa = 0V -> Hỏng ổ khóa hoặc đứt dây cổ lái!',
      watchOut: 'Dây sau khóa mang đúng điện áp tổng 48V–72V (không phải 12V), luôn đo bằng thang DC 200V.'
    },
    {
      id: 'gl_brake_levels',
      term: 'Phanh âm vs Phanh dương',
      shortAlias: 'Ngắt phanh mức thấp (0V) & mức cao (+12V)',
      category: 'Điều khiển & An toàn',
      simpleExplain: 'Công tắc tay phanh gửi lệnh báo về IC cắt ga khi bóp phanh theo 2 kiểu: Phanh ÂM (mức thấp — xe đạp điện 48V) nối dây tín hiệu xuống Âm (0V) để ngắt; Phanh DƯƠNG (mức cao — xe máy điện) đẩy điện +12V từ đèn hậu về IC để ngắt.',
      workshopExample: 'Thấy đèn hậu sáng trưng dù không bóp phanh và xe không lên ga -> Đang bị kẹt công tắc phanh dương +12V!',
      watchOut: 'Khi thay IC đa năng phải đấu đúng chân Phanh mức thấp hoặc mức cao tương ứng với xe.'
    },
    {
      id: 'gl_dcdc',
      term: 'Bộ đổi nguồn 12V',
      shortAlias: 'Cục hạ áp DC-DC (3 dây)',
      category: 'Hệ thống 12V',
      simpleExplain: 'Là hộp nhôm nhỏ chuyển đổi điện áp cao của bộ bình (48V/60V/72V vào dây Đỏ) xuống đúng 12V ổn định (ra dây Vàng) để nuôi toàn bộ đèn pha, còi, xi nhan và đèn hậu.',
      workshopExample: 'Xe vẫn chạy vèo vèo nhưng mất sạch cả đèn, còi, xi nhan -> 80% chết cục Đổi nguồn 12V!',
      watchOut: 'Nếu cục đổi nguồn hỏng kiểu thông thẳng 48–60V ra dây Vàng sẽ làm cháy sạch toàn bộ đèn LED và còi.'
    },
    {
      id: 'gl_self_learning',
      term: 'Dây học lệnh',
      shortAlias: 'Cặp 2 dây trắng đơn trên IC đa năng',
      category: 'IC & Mạch điện',
      simpleExplain: 'Là 2 sợi dây đơn màu trắng có giắc đực–cái đi ra từ IC đa năng. Khi cắm 2 dây này vào nhau và bật khóa, IC sẽ tự dò góc pha động cơ và quay thử bánh xe để tự ghi nhớ chiều tiến.',
      workshopExample: 'Bánh quay ngược chiều -> Rút 2 dây trắng ra rồi cắm lại 1 lần cho quay xuôi chiều tiến, sau đó RÚT HẲN RA và quấn băng keo gọn lại.',
      watchOut: 'Tuyệt đối KHÔNG để 2 dây học lệnh cắm dính vào nhau khi giao xe cho khách!'
    },
    {
      id: 'gl_can_bus',
      term: 'Mạng CAN (CAN-bus)',
      shortAlias: 'Đường truyền dữ liệu thông minh',
      category: 'Xe đời mới (VinFast / YADEA)',
      simpleExplain: 'Là cặp dây truyền tín hiệu số (CAN-H và CAN-L) giúp Pin (BMS), IC điều tốc (MCU) và Đồng hồ (HMI) "nói chuyện" liên tục với nhau để báo % pin chính xác và hiển thị mã lỗi.',
      workshopExample: 'Xe VinFast Evo200, Feliz S dùng Pin LFP có mạng CAN: nếu tháo bỏ IC zin độ IC đa năng không có bộ giải mã CAN thì Pin sẽ tự ngắt điện không cho chạy!',
      watchOut: 'Không cắt nối tùy tiện cặp dây xoắn CAN-bus và luôn vệ sinh sạch giắc chống nước khi báo lỗi giao tiếp.'
    }
  ];
})();
