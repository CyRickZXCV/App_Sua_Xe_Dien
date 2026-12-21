(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  // =========================================================================
  // STATIC VISUAL CONFIGS (Offline-first, Dark/Light adaptive)
  // =========================================================================
  var FALLBACK_HOTSPOTS = [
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
      quickSpec: 'Nguồn tay ga: 4.3V–5.0V | Tín hiệu thả ga ~0.8V → hết ga 3.8V–4.2V | Bóp phanh ngắt IC (0V hoặc +12V).'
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
      quickSpec: 'Dây Đỏ vào ổ khóa luôn đủ áp bình (48V/60V/72V); bật ON dây Sau khóa (Cam/Tím) phải lên bằng đúng áp bình.'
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
      quickSpec: '4 bình đầy ~53–54V (ngắt ở ~42V). Đo từng bình (DC 20V): ≥12.5V đứng yên và ≥11.0V khi kéo tải!'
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
      quickSpec: 'IC nhận nguồn tổng + dây sau khóa đủ áp bình và xuất +5V nuôi ga/Hall; Đổi nguồn 12V ra dây Vàng chuẩn 11.8V–12.6V.'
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
      quickSpec: 'Tắt điện đo 3 cặp pha thông đều ~0.3–1.5Ω, không chạm trục; Bật điện quay chậm bánh 3 dây Hall nhảy đều 0V ↔ ~4.8V.'
    }
  ];

  var TOOLKIT_ITEMS = [
    {
      id: 'vom',
      num: 1,
      name: 'Đồng hồ VOM số',
      shortName: 'Đồng hồ VOM',
      role: 'Đo điện áp bình 48V–72V, đo nguồn 5V tay ga/Hall, đo thông mạch dây đứt & kiểm tra MOSFET IC.',
      tip: 'Luôn cắm que Đen ở COM, que Đỏ ở VΩmA và kiểm tra thang đo trước khi chạm que!'
    },
    {
      id: 'crimper',
      num: 2,
      name: 'Kìm tuốt dây & bấm đầu cốt',
      shortName: 'Kìm bấm cốt',
      role: 'Tuốt vỏ gọn không đứt lõi đồng; ép chặt đầu cốt đồng cho dây bình ắc quy và 3 dây pha chịu tải cao.',
      tip: 'Mối bấm cốt chắc tay không bao giờ bị mô-ve nóng chảy giắc khi xe leo dốc.'
    },
    {
      id: 'solder',
      num: 3,
      name: 'Mỏ hàn thiếc + Gen co nhiệt',
      shortName: 'Mỏ hàn & Gen nhiệt',
      role: 'Hàn ngấu các mối nối thẳng chịu tải cao, hàn lại chân cổng sạc 3 chấu hoặc thay mắt Hall trong động cơ.',
      tip: 'Nhớ lồng sẵn 2 lớp ống gen co nhiệt vào dây TRƯỚC khi hàn thiếc rồi khò kín chống nước.'
    },
    {
      id: 'wrench',
      num: 4,
      name: 'Bộ T-vặn ốc & Cờ-lê bọc cách điện',
      shortName: 'T-vặn & Cờ-lê',
      role: 'T8–T10 mở nhựa/cọc bình; Cờ-lê 17–19–21 mở ốc trục bánh sau và giảm xóc.',
      tip: 'Bọc băng keo cách điện dọc thân T8/T10 chuyên siết cọc bình để tránh quẹt chập 2 cực gây tia lửa!'
    },
    {
      id: 'spare_throttle',
      num: 5,
      name: 'Tay ga sống dự phòng (Đồ thử nhanh)',
      shortName: 'Tay ga thử nhanh',
      role: 'Cắm thẳng vào giắc 3 dây tay ga trên IC để kiểm tra loại trừ hỏng tay ga hay đứt dây cổ lái chỉ trong 15 giây.',
      tip: 'Đánh dấu sẵn màu Đỏ (+5V) – Đen (GND) – Xanh (Tín hiệu) để cắm thử không nhầm cực.'
    },
    {
      id: 'tape_ties',
      num: 6,
      name: 'Băng keo điện tốt & Dây rút nhựa',
      shortName: 'Băng keo & Dây rút',
      role: 'Bọc cách điện kín nước ngoài lớp gen nhiệt và cố định bó dây gọn gàng dọc khung/càng sau.',
      tip: 'Không dùng băng keo quá mỏng thay cho đầu cốt trên dây tải lớn; bó dây cổ lái nhớ chừa độ rơ khi bẻ lái.'
    }
  ];

  var VOM_MODES = {
    dc200: {
      id: 'dc200',
      buttonLabel: 'Thang DC 200V đo nguồn',
      dialAngle: -63,
      lcdValue: '51.4',
      lcdUnit: 'V DC',
      lcdSub: 'THANG DC 200V',
      statusBadge: '✓ AN TOÀN ĐO BÌNH / NGUỒN',
      headline: 'Núm vặn chỉ thẳng vào V⎓ 200V (Điện một chiều)',
      socketGuide: 'Que ĐEN cắm cố định lỗ COM • Que ĐỎ cắm lỗ VΩmA (TRÁNH XA lỗ 10A!)',
      usage: 'Dùng để đo bộ 4 bình 48V (~48–54V), 5 bình 60V (~60–67V), dây sau ổ khóa và điện áp đầu ra cục sạc.',
      warning: 'Mẹo: Nếu đo từng bình lẻ 12V hoặc nguồn 5V tay ga/Hall, gạt xuống 1 nấc về V⎓ 20V để xem số chi tiết hơn.'
    },
    ohm: {
      id: 'ohm',
      buttonLabel: 'Thang Ω đo thông mạch',
      dialAngle: 118,
      lcdValue: '00.2',
      lcdUnit: 'Ω ♪',
      lcdSub: 'THÔNG MẠCH / 200Ω',
      statusBadge: '⚠ CHỈ ĐO KHI ĐÃ TẮT CB / RÚT ĐIỆN!',
      headline: 'Núm vặn chỉ vào biểu tượng Còi bíp (♪) / Ohm 200Ω',
      socketGuide: 'Vẫn giữ nguyên 2 lỗ: Que ĐEN ở COM • Que ĐỎ ở VΩmA (sáng đèn trên hình).',
      usage: 'Dùng để kiểm tra dây điện có đứt ngầm không, cầu chì còn sống không, công tắc có đóng không và đo 3 dây pha động cơ.',
      warning: 'CẤM KỴ: Không bao giờ để thang này chọc vào bình ắc quy hay dây đang có điện — sẽ NỔ CẦU CHÌ / CHÁY VOM ngay lập tức!'
    }
  };

  // Real 6-step Hall sensor commutation sequence (Y, G, B)
  var HALL_STEPS = [
    { angle: 0,   y: 1, g: 0, b: 1 },
    { angle: 60,  y: 1, g: 0, b: 0 },
    { angle: 120, y: 1, g: 1, b: 0 },
    { angle: 180, y: 0, g: 1, b: 0 },
    { angle: 240, y: 0, g: 1, b: 1 },
    { angle: 300, y: 0, g: 0, b: 1 }
  ];

  var IC_STEPS = [
    {
      step: 1,
      short: 'Nguồn chính',
      title: 'Bước 1: Đấu 2 dây Nguồn chính (Đỏ to + / Đen to −)',
      wireGroup: 'power',
      detail: 'Tắt CB tổng trước! Nối Đỏ to vào Dương (+) và Đen to vào Âm (−). Đo lại bằng VOM trước khi vặn ốc — đấu ngược cực là nổ tụ cháy IC trong 1 giây!',
      danger: 'CẤM đấu ngược cực Đỏ/Đen!'
    },
    {
      step: 2,
      short: 'Sau khóa',
      title: 'Bước 2: Đấu dây Sau ổ khóa (Đỏ nhỏ / Cam)',
      wireGroup: 'ignition',
      detail: 'Nối dây Đỏ nhỏ đi cặp với dây nguồn IC vào dây dương sau ổ khóa (48V/60V/72V khi bật chìa ON). Không nối dây này IC sẽ không thức dậy.',
      danger: ''
    },
    {
      step: 3,
      short: '3 dây Pha',
      title: 'Bước 3: Đấu 3 dây pha to (Vàng – Xanh lá – Xanh dương)',
      wireGroup: 'phase',
      detail: 'Dựng chân chống giữa lên! Nối 3 dây pha to từ IC vào 3 dây pha động cơ qua hộp chia pha, siết ốc thật chặt tránh mô-ve nóng chảy.',
      danger: 'Nhớ dựng chân chống giữa cho bánh sau hổng hẳn khỏi đất!'
    },
    {
      step: 4,
      short: 'Tay ga 3 dây',
      title: 'Bước 4: Cắm giắc 3 dây Tay ga (Đỏ +5V, Đen −, Xanh tín hiệu)',
      wireGroup: 'throttle',
      detail: 'Kiểm tra đúng vị trí 3 chân Đỏ–Đen–Xanh lá rồi cắm giắc tay ga vào IC để sẵn sàng thử ga sau khi học lệnh.',
      danger: ''
    },
    {
      step: 5,
      short: 'Học lệnh',
      title: 'Bước 5: Bật khóa ON & Cắm 2 dây Học lệnh (2 dây trắng)',
      wireGroup: 'learning',
      detail: 'Cắm 2 dây trắng đơn vào nhau 3–5 giây: bánh quay ĐÚNG chiều tiến thì RÚT NGAY RA. Nếu quay NGƯỢC chiều lùi → rút ra cắm lại 1 lần cho đảo sang tiến rồi BẮT BUỘC RÚT HẲN RA!',
      danger: 'QUÊN RÚT DÂY HỌC LỆNH = XE TỰ QUAY BÁNH GÂY TAI NẠN & CHÁY IC!'
    },
    {
      step: 6,
      short: 'Hall & Phụ kiện',
      title: 'Bước 6: Tắt khóa, cắm 5 dây Mắt Hall & Phụ kiện sau cùng',
      wireGroup: 'hall',
      detail: 'Tắt khóa rồi cắm giắc 5 dây Mắt Hall (chạy êm, đề-pa mạnh) cùng dây Ngắt phanh, Công-tơ-mét, 3 tốc độ, Chống trộm. Bật khóa vặn ga & bóp phanh kiểm tra lần cuối!',
      danger: ''
    }
  ];

  var DASH_ERROR_CODES = [
    {
      id: 'err_p',
      symbol: 'P',
      label: 'Chữ P (Parking)',
      color: 'amber',
      meaning: 'Xe đang ở chế độ khóa ga đỗ an toàn — KHÔNG phải hỏng IC hay động cơ!',
      action: 'Gạt hết chân chống cạnh lên và bấm nút P (hoặc bóp thả tay phanh 1 lần) để chuyển sang READY.'
    },
    {
      id: 'err_throttle',
      symbol: 'GA',
      label: 'Hình Tay ga',
      color: 'orange',
      meaning: 'Lỗi tín hiệu tay ga (áp thả ga > 1.2V, đứt dây Đen/Đỏ tay ga, hoặc đang giữ tay ga lúc bật khóa).',
      action: 'Thả hẳn tay ga rồi tắt/bật lại khóa. Nếu vẫn báo, đo VOM 3 dây tay ga (0.8V–4.2V) hoặc cắm thử tay ga dự phòng.'
    },
    {
      id: 'err_motor',
      symbol: 'M',
      label: 'Chữ M / Động cơ',
      color: 'red',
      meaning: 'Lỗi cảm biến Mắt Hall động cơ hoặc nước mưa bắn làm ẩm/ô-xy hóa giắc 5 chân Hall dưới gầm.',
      action: 'Rút giắc 5 dây Hall xì khô vệ sinh trước; sau đó đo VOM DC 20V quay chậm bánh xem 3 dây Hall có nhảy 0V↔4.8V không.'
    },
    {
      id: 'err_ecu',
      symbol: 'ECU',
      label: 'Cờ lê / IC / ECU',
      color: 'rose',
      meaning: 'Lỗi IC điều tốc, lỏng dây truyền dữ liệu đồng hồ (SIF/CAN), hoặc nguồn bình/pin tụt quá yếu.',
      action: 'Đo tải bộ bình trước, vệ sinh giắc giao tiếp đồng hồ–IC, kiểm tra chập MOSFET IC bằng cách rút 3 dây pha.'
    }
  ];

  function esc(str) {
    if (window.App.Utils && typeof window.App.Utils.escapeHtml === 'function') {
      return window.App.Utils.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function refreshIcons() {
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  function getHotspots() {
    if (window.App.Data && Array.isArray(window.App.Data.bikeHotspots) && window.App.Data.bikeHotspots.length > 0) {
      return window.App.Data.bikeHotspots;
    }
    return FALLBACK_HOTSPOTS;
  }

  // =========================================================================
  // DATA-DRIVEN LOOKUPS (Read colors & specs strictly from data/*.js!)
  // =========================================================================
  function getWiringCluster(groupId, clusterId) {
    var wd = window.App.Data && window.App.Data.wiringData;
    var groups = (wd && Array.isArray(wd.groups)) ? wd.groups : [];
    var grp = groups.find(function (g) { return g.id === groupId; }) || groups[0];
    if (!grp || !Array.isArray(grp.clusters)) return null;
    return grp.clusters.find(function (c) { return c.id === clusterId; }) || null;
  }

  function getWireFromCluster(groupId, clusterId, index, fallback) {
    var cl = getWiringCluster(groupId, clusterId);
    var w = cl && Array.isArray(cl.wires) && cl.wires[index];
    if (!w) return fallback;
    return {
      colorName: w.colorName || fallback.colorName,
      hex: w.hex || fallback.hex,
      vomRange: w.vomRange || fallback.vomRange,
      normalSpec: w.normalSpec || fallback.normalSpec,
      faultSpec: w.faultSpec || fallback.faultSpec
    };
  }

  function getBatterySpecFromData(packCount) {
    var wd = window.App.Data && window.App.Data.wiringData;
    var list = (wd && Array.isArray(wd.batteryChargerSpecs)) ? wd.batteryChargerSpecs : [];
    var prefix = packCount === 5 ? '60V' : '48V';
    var match = list.find(function (r) { return r && String(r.type || '').indexOf(prefix) === 0; });
    if (match) return match;
    return packCount === 5
      ? { type: '60V – 20Ah', fullVoltage: '66.0V – 68.0V', cutoffVoltage: '~52.5V', chargerOutput: '69.5V – 73.8V' }
      : { type: '48V – 12Ah', fullVoltage: '52.8V – 54.4V', cutoffVoltage: '~42.0V', chargerOutput: '55.5V – 59.0V' };
  }

  function getDashErrorsFromData() {
    var wd = window.App.Data && window.App.Data.wiringData;
    var codes = (wd && Array.isArray(wd.dashboardErrorCodes)) ? wd.dashboardErrorCodes : [];
    if (codes.length >= 4) {
      return codes.slice(0, 4).map(function (c, i) {
        return {
          id: 'dash_err_' + i,
          symbol: c.symbol,
          label: c.name,
          meaning: c.meaning,
          action: c.firstCheck
        };
      });
    }
    return DASH_ERROR_CODES;
  }

  function renderSchematicBadge() {
    return (
      '<div class="flex flex-wrap items-center gap-1.5">' +
      '  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold ' +
      '    bg-sky-100 text-sky-900 border border-sky-300 dark:bg-cyan-500/15 dark:text-cyan-200 dark:border-cyan-500/35">' +
      '    <i data-lucide="compass" aria-hidden="true" class="w-3.5 h-3.5 shrink-0"></i>' +
      '    <span>Sơ đồ minh họa (màu dây có thể khác tùy đời xe)</span>' +
      '  </span>' +
      '</div>'
    );
  }

  function getMediaItemById(mediaId) {
    var list = (window.App.Data && Array.isArray(window.App.Data.media)) ? window.App.Data.media : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === mediaId) return list[i];
    }
    return null;
  }

  function buildMediaAnnotationOverlay(annotations) {
    if (!Array.isArray(annotations) || annotations.length === 0) return '';
    var itemsSvg = annotations.map(function (a) {
      var col = esc(a.color || '#0284c7');
      var x = Number(a.x) || 200;
      var y = Number(a.y) || 200;
      var tx = Number(a.targetX) || 500;
      var ty = Number(a.targetY) || 300;
      return (
        '<line x1="' + x + '" y1="' + y + '" x2="' + tx + '" y2="' + ty + '" stroke="#ffffff" stroke-width="8" stroke-linecap="round"></line>' +
        '<line x1="' + x + '" y1="' + y + '" x2="' + tx + '" y2="' + ty + '" stroke="' + col + '" stroke-width="4" stroke-linecap="round"></line>' +
        '<circle cx="' + tx + '" cy="' + ty + '" r="10" fill="' + col + '" stroke="#ffffff" stroke-width="3"></circle>' +
        '<circle cx="' + x + '" cy="' + y + '" r="24" fill="' + col + '" stroke="#ffffff" stroke-width="4"></circle>' +
        '<text x="' + x + '" y="' + (y + 8) + '" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="24" font-family="system-ui, sans-serif">' + esc(a.num) + '</text>'
      );
    }).join('');

    return (
      '<svg viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true" ' +
      'class="pointer-events-none absolute inset-0 w-full h-full">' +
      itemsSvg +
      '</svg>'
    );
  }

  function renderMediaCardHtml(mediaId) {
    var item = getMediaItemById(mediaId);
    if (!item) return '';

    var annotations = Array.isArray(item.annotations) ? item.annotations : [];
    var legendHtml = annotations.length > 0
      ? '<ol class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">' +
        annotations.map(function (a) {
          return (
            '<li class="flex items-start gap-2 text-sm text-slate-800 dark:text-slate-200">' +
            '  <span class="w-6 h-6 rounded-full text-xs font-extrabold text-white flex items-center justify-center shrink-0 mt-0.5" style="background:' + esc(a.color || '#0369a1') + '">' + esc(a.num) + '</span>' +
            '  <span class="leading-snug">' + esc(a.label) + '</span>' +
            '</li>'
          );
        }).join('') +
        '</ol>'
      : '';

    if (item.available === true && item.file) {
      var verifiedBadge = item.verified
        ? '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-emerald-700 text-white"><i data-lucide="badge-check" aria-hidden="true" class="w-3.5 h-3.5"></i>Ảnh thực tế • Đã kiểm chứng</span>'
        : '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-amber-700 text-white"><i data-lucide="camera" aria-hidden="true" class="w-3.5 h-3.5"></i>Ảnh thực tế • Chưa kiểm chứng</span>';

      var metaLine = [
        item.vehicle ? 'Xe: ' + item.vehicle : '',
        item.photographer ? 'Người chụp: ' + item.photographer : '',
        item.date ? 'Ngày: ' + item.date : ''
      ].filter(Boolean).join(' • ');

      return (
        '<figure class="rounded-2xl border-2 border-emerald-400 dark:border-emerald-600/60 bg-white dark:bg-[#111C33]/90 p-4 shadow-sm space-y-3">' +
        '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
        '    <div class="space-y-1 min-w-0">' +
        '      <div class="flex flex-wrap items-center gap-1.5">' + verifiedBadge + '</div>' +
        '      <h3 class="text-base font-extrabold text-slate-900 dark:text-white leading-snug">' + esc(item.title) + '</h3>' +
        '    </div>' +
        '    <button type="button" data-lightbox-src="' + esc(item.file) + '" data-lightbox-caption="' + esc(item.title + ' — ' + item.caption) + '" ' +
        '      class="min-h-[48px] px-3.5 rounded-xl border border-emerald-500/50 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 font-bold text-sm flex items-center gap-1.5 shrink-0">' +
        '      <i data-lucide="maximize-2" aria-hidden="true" class="w-4 h-4"></i><span>Phóng to</span>' +
        '    </button>' +
        '  </div>' +
        '  <div class="relative rounded-xl overflow-hidden border border-slate-200 dark:border-cyan-500/25 bg-slate-100 dark:bg-[#080E1A]">' +
        '    <img src="' + esc(item.file) + '" alt="' + esc(item.alt || item.title) + '" loading="lazy" ' +
        '      data-lightbox-src="' + esc(item.file) + '" data-lightbox-caption="' + esc(item.title + ' — ' + item.caption) + '" ' +
        '      class="w-full h-auto max-h-96 object-contain cursor-zoom-in block mx-auto">' +
        buildMediaAnnotationOverlay(annotations) +
        '  </div>' +
        '  <figcaption class="space-y-2">' +
        '    <p class="text-base text-slate-800 dark:text-slate-200 leading-relaxed">' + esc(item.caption) + '</p>' +
        legendHtml +
        (metaLine ? '<p class="text-xs font-semibold text-slate-600 dark:text-slate-400">' + esc(metaLine) + '</p>' : '') +
        '  </figcaption>' +
        '</figure>'
      );
    }

    // Purposeful placeholder when real workshop photo is not yet shot (ZERO 404 requests!)
    var guide = item.shootGuide || {};
    var checklistHtml = Array.isArray(guide.checklist) && guide.checklist.length > 0
      ? '<ul class="list-disc pl-5 space-y-1 text-sm text-slate-800 dark:text-slate-200">' +
        guide.checklist.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') +
        '</ul>'
      : '';

    return (
      '<figure class="rounded-2xl border-2 border-dashed border-amber-400 dark:border-amber-500/60 bg-amber-50/60 dark:bg-[#111C33]/90 p-4 shadow-sm space-y-3">' +
      '  <div class="flex items-start justify-between gap-2 flex-wrap">' +
      '    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold bg-amber-700 text-white">' +
      '      <i data-lucide="camera" aria-hidden="true" class="w-3.5 h-3.5 shrink-0"></i>' +
      '      <span>Chờ ảnh thực tế — chụp theo hướng dẫn</span>' +
      '    </span>' +
      '    <span class="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-[#182744] text-slate-800 dark:text-cyan-200 border border-slate-300 dark:border-cyan-500/25">' +
      esc(item.file) +
      '    </span>' +
      '  </div>' +
      '  <div>' +
      '    <h3 class="text-base font-extrabold text-slate-900 dark:text-white leading-snug">' + esc(item.title) + '</h3>' +
      '    <p class="text-sm text-slate-700 dark:text-slate-300 mt-0.5">Áp dụng: <strong>' + esc(item.vehicle) + '</strong></p>' +
      '  </div>' +
      '  <div class="rounded-xl border border-amber-300 dark:border-amber-500/35 bg-white/90 dark:bg-[#0B1120] p-3.5 space-y-2">' +
      (guide.angle ? '<p class="text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed"><strong class="text-amber-800 dark:text-amber-300">Góc chụp đề xuất: </strong>' + esc(guide.angle) + '</p>' : '') +
      (guide.lighting ? '<p class="text-sm text-slate-700 dark:text-slate-300"><strong class="text-slate-900 dark:text-slate-200">Ánh sáng &amp; khung hình: </strong>' + esc(guide.lighting) + '</p>' : '') +
      checklistHtml +
      '  </div>' +
      (legendHtml
        ? '<div class="space-y-1.5">' +
          '  <p class="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400">Các điểm chú thích SVG sẽ tự hiện khi có ảnh thật:</p>' +
          legendHtml +
          '</div>'
        : '') +
      '  <figcaption class="text-xs font-medium text-slate-600 dark:text-slate-400">Không dùng ảnh AI bịa màu dây hay vị trí giắc. Khi chụp xong, lưu ảnh vào <code class="font-mono">' + esc(item.file) + '</code> và bật <code class="font-mono">available: true</code> trong <code class="font-mono">data/media_manifest.js</code>.</figcaption>' +
      '</figure>'
    );
  }

  function renderMediaGalleryHtml(mediaIds, opts) {
    if (!Array.isArray(mediaIds) || mediaIds.length === 0) return '';
    var cols = opts && opts.columns === 2 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1';
    var cards = mediaIds.map(renderMediaCardHtml).filter(Boolean).join('');
    if (!cards) return '';
    return '<div class="grid ' + cols + ' gap-3.5">' + cards + '</div>';
  }

  // =========================================================================
  // 0) INTERACTIVE BIKE MAP (Tab 2: Sơ đồ dây)
  // =========================================================================
  function buildBikeMapHtml(hotspots, activeId) {
    var active = hotspots.find(function (h) { return h.id === activeId; }) || hotspots[0];

    var svgHotspots = hotspots
      .map(function (h) {
        var isSel = h.id === active.id;
        return (
          '<g class="cursor-pointer" ' +
          'data-action="select-bike-hotspot" data-hotspot-id="' + esc(h.id) + '">' +
          '  <circle cx="' + h.x + '" cy="' + h.y + '" r="28" fill="transparent"></circle>' +
          '  <circle cx="' + h.x + '" cy="' + h.y + '" r="' + (isSel ? '22' : '17') + '" ' +
          '    class="' + (isSel ? 'fill-emerald-400/35 dark:fill-emerald-400/30 animate-ping' : 'fill-sky-400/25 dark:fill-sky-400/25') + '" ' +
          '    style="transform-box: fill-box; transform-origin: center; animation-duration: 2.2s;"></circle>' +
          '  <circle cx="' + h.x + '" cy="' + h.y + '" r="' + (isSel ? '17' : '14') + '" ' +
          '    class="' + (isSel ? 'fill-emerald-500 stroke-white dark:stroke-slate-900' : 'fill-sky-600 stroke-white dark:stroke-slate-900') + '" stroke-width="3"></circle>' +
          '  <text x="' + h.x + '" y="' + (h.y + 5) + '" text-anchor="middle" ' +
          '    class="fill-white font-extrabold select-none" font-size="14" font-family="system-ui, sans-serif">' + esc(h.number) + '</text>' +
          '</g>'
        );
      })
      .join('');

    var pillButtons = hotspots
      .map(function (h) {
        var isSel = h.id === active.id;
        return (
          '<button type="button" data-action="select-bike-hotspot" data-hotspot-id="' + esc(h.id) + '" ' +
          'aria-pressed="' + (isSel ? 'true' : 'false') + '" ' +
          'class="min-h-[48px] px-3.5 py-2.5 rounded-xl border text-sm sm:text-base font-bold flex items-center gap-2.5 text-left transition-colors ' +
          (isSel
            ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
            : 'bg-slate-50 dark:bg-vscode-bg text-slate-800 dark:text-slate-100 border-slate-300 dark:border-vscode-border hover:border-sky-600') +
          '">' +
          '  <span class="w-7 h-7 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ' +
          (isSel ? 'bg-white text-emerald-800' : 'bg-sky-700 text-white') +
          '">' + esc(h.number) + '</span>' +
          '  <span class="leading-snug">' + esc(h.shortLabel) + '</span>' +
          '</button>'
        );
      })
      .join('');

    return (
      '<section aria-labelledby="bike-map-heading" class="rounded-2xl border border-slate-200/80 dark:border-cyan-500/20 bg-white dark:bg-[#111C33]/90 dark:backdrop-blur-md p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2">' +
      '    <span class="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="map-pin" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h2 id="bike-map-heading" class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">Bản đồ vị trí linh kiện trên xe điện</h2>' +
      '      <p class="text-sm text-slate-600 dark:text-slate-300">Chạm vào 5 nút số bên dưới (hoặc chấm trên hình xe) để xem vị trí và cách đo</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 330" class="w-full h-auto block" aria-hidden="true">' +
      '      <line x1="40" y1="304" x2="600" y2="304" class="stroke-slate-300 dark:stroke-slate-700" stroke-width="3" stroke-linecap="round"></line>' +
      '      <circle cx="136" cy="248" r="54" class="fill-none stroke-slate-700 dark:stroke-slate-300" stroke-width="11"></circle>' +
      '      <circle cx="136" cy="248" r="34" class="fill-slate-200 dark:fill-slate-800 stroke-slate-500 dark:stroke-slate-400" stroke-width="3"></circle>' +
      '      <circle cx="136" cy="248" r="18" class="fill-amber-500/25 stroke-amber-600 dark:stroke-amber-400" stroke-width="2"></circle>' +
      '      <path d="M 86 218 Q 130 170 195 196" fill="none" class="stroke-slate-600 dark:stroke-slate-400" stroke-width="7" stroke-linecap="round"></path>' +
      '      <circle cx="512" cy="248" r="54" class="fill-none stroke-slate-700 dark:stroke-slate-300" stroke-width="11"></circle>' +
      '      <circle cx="512" cy="248" r="36" class="fill-none stroke-slate-400 dark:stroke-slate-500" stroke-width="2" stroke-dasharray="6 6"></circle>' +
      '      <circle cx="512" cy="248" r="10" class="fill-slate-500 dark:fill-slate-400"></circle>' +
      '      <path d="M 468 205 Q 515 176 558 206" fill="none" class="stroke-slate-600 dark:stroke-slate-400" stroke-width="7" stroke-linecap="round"></path>' +
      '      <line x1="136" y1="248" x2="262" y2="246" class="stroke-slate-600 dark:stroke-slate-400" stroke-width="9" stroke-linecap="round"></line>' +
      '      <line x1="158" y1="240" x2="196" y2="178" class="stroke-rose-500 dark:stroke-rose-400" stroke-width="5" stroke-linecap="round" stroke-dasharray="5 3"></line>' +
      '      <rect x="266" y="214" width="150" height="44" rx="10" class="fill-sky-100 dark:fill-sky-950/60 stroke-sky-600 dark:stroke-sky-400" stroke-width="2.5"></rect>' +
      '      <line x1="303" y1="216" x2="303" y2="256" class="stroke-sky-400/70 dark:stroke-sky-600/70" stroke-width="1.5"></line>' +
      '      <line x1="341" y1="216" x2="341" y2="256" class="stroke-sky-400/70 dark:stroke-sky-600/70" stroke-width="1.5"></line>' +
      '      <line x1="379" y1="216" x2="379" y2="256" class="stroke-sky-400/70 dark:stroke-sky-600/70" stroke-width="1.5"></line>' +
      '      <text x="341" y="274" text-anchor="middle" class="fill-slate-500 dark:fill-slate-400 font-bold" font-size="11">Hộc 4 bình ắc quy / Sàn để chân</text>' +
      '      <path d="M 150 156 L 274 156 L 266 226 L 178 206 Z" class="fill-slate-200/90 dark:fill-vscode-elevated stroke-slate-500 dark:stroke-slate-400" stroke-width="2.5" stroke-linejoin="round"></path>' +
      '      <rect x="196" y="168" width="52" height="28" rx="5" class="fill-amber-100 dark:fill-amber-950/70 stroke-amber-600 dark:stroke-amber-400" stroke-width="2"></rect>' +
      '      <text x="222" y="186" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 font-bold" font-size="10">IC + 12V</text>' +
      '      <path d="M 134 150 Q 190 128 286 144 Q 294 156 276 160 L 142 158 Q 126 156 134 150 Z" class="fill-slate-800 dark:fill-slate-600 stroke-slate-900 dark:stroke-slate-300" stroke-width="2"></path>' +
      '      <rect x="128" y="160" width="14" height="16" rx="4" class="fill-red-500"></rect>' +
      '      <line x1="444" y1="104" x2="512" y2="248" class="stroke-slate-600 dark:stroke-slate-400" stroke-width="9" stroke-linecap="round"></line>' +
      '      <path d="M 416 238 L 456 120 L 484 126 L 456 232 Z" class="fill-slate-200/90 dark:fill-vscode-elevated stroke-slate-500 dark:stroke-slate-400" stroke-width="2.5" stroke-linejoin="round"></path>' +
      '      <path d="M 476 116 L 502 122 Q 510 134 498 144 L 472 140 Z" class="fill-amber-300 dark:fill-amber-400 stroke-slate-700 dark:stroke-slate-200" stroke-width="2"></path>' +
      '      <path d="M 432 98 L 474 92 L 494 96" fill="none" class="stroke-slate-800 dark:stroke-slate-200" stroke-width="8" stroke-linecap="round"></path>' +
      '      <rect x="444" y="80" width="28" height="14" rx="4" class="fill-sky-500/80 stroke-slate-800 dark:stroke-white" stroke-width="1.8"></rect>' +
      '      <path d="M 290 218 L 248 186" fill="none" class="stroke-red-500" stroke-width="3" stroke-dasharray="5 3"></path>' +
      '      <path d="M 200 190 L 146 238" fill="none" class="stroke-amber-500" stroke-width="3" stroke-dasharray="5 3"></path>' +
      '      <path d="M 380 218 L 444 150 L 468 100" fill="none" class="stroke-sky-500" stroke-width="2.5" stroke-dasharray="4 4"></path>' +
      svgHotspots +
      '    </svg>' +
      '  </div>' +
      '  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">' + pillButtons + '</div>' +
      '  <article aria-live="polite" class="rounded-xl border-2 border-emerald-500 dark:border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/35 p-4 space-y-2.5">' +
      '    <div class="flex items-start justify-between gap-2 flex-wrap">' +
      '      <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">' + esc(active.title) + '</h3>' +
      '      <div class="flex items-center gap-2 flex-wrap">' +
      '        <span class="px-2.5 py-1 rounded-lg text-xs font-mono font-bold border bg-sky-100 text-sky-900 border-sky-300 dark:bg-sky-950/80 dark:text-sky-200 dark:border-sky-700 shrink-0">' + esc(active.vomRange) + '</span>' +
      (window.App.Utils && typeof window.App.Utils.renderConfidenceBadge === 'function'
        ? window.App.Utils.renderConfidenceBadge({
            title: 'Thông số đo nhanh — ' + active.shortLabel,
            confidence: active.confidence,
            appliesTo: active.appliesTo,
            source: active.source,
            referenceNote: active.referenceNote
          })
        : '') +
      '      </div>' +
      '    </div>' +
      '    <dl class="space-y-2 text-base leading-relaxed">' +
      '      <div><dt class="inline font-bold text-slate-900 dark:text-white">Hình dạng nhận biết: </dt><dd class="inline text-slate-800 dark:text-slate-200">' + esc(active.shape) + '</dd></div>' +
      '      <div><dt class="inline font-bold text-amber-900 dark:text-amber-300">Vị trí hay giấu trên xe: </dt><dd class="inline text-slate-800 dark:text-slate-200">' + esc(active.location) + '</dd></div>' +
      '      <div class="p-3 rounded-lg bg-white dark:bg-[#0B1120] border border-emerald-400 dark:border-emerald-600"><dt class="inline font-bold text-emerald-800 dark:text-emerald-300">Thông số đo nhanh: </dt><dd class="inline text-slate-900 dark:text-slate-100">' + esc(active.quickSpec) + '</dd></div>' +
      '    </dl>' +
      ((active.id && window.App.Modules && window.App.Modules.measurements && typeof window.App.Modules.measurements.renderActionBar === 'function')
        ? window.App.Modules.measurements.renderActionBar(active.id)
        : '') +
      '  </article>' +
      '</section>'
    );
  }

  // =========================================================================
  // BÀI 1) INTERACTIVE TOOLKIT SVG (6 món đồ nghề cơ bản)
  // =========================================================================
  function buildToolkitHtml(activeId) {
    var active = TOOLKIT_ITEMS.find(function (t) { return t.id === activeId; }) || TOOLKIT_ITEMS[0];

    var cellCoords = [
      { id: 'vom', x: 16, y: 16 },
      { id: 'crimper', x: 222, y: 16 },
      { id: 'solder', x: 428, y: 16 },
      { id: 'wrench', x: 16, y: 166 },
      { id: 'spare_throttle', x: 222, y: 166 },
      { id: 'tape_ties', x: 428, y: 166 }
    ];

    var svgCards = cellCoords
      .map(function (c, idx) {
        var item = TOOLKIT_ITEMS[idx];
        var isSel = item.id === active.id;
        var art = '';
        if (item.id === 'vom') {
          art =
            '<rect x="70" y="18" width="54" height="72" rx="10" class="fill-amber-400 stroke-amber-600" stroke-width="2.5"></rect>' +
            '<rect x="78" y="26" width="38" height="20" rx="4" class="fill-emerald-200 dark:fill-emerald-950 stroke-slate-800" stroke-width="1.5"></rect>' +
            '<circle cx="97" cy="64" r="13" class="fill-slate-800 stroke-slate-300" stroke-width="1.8"></circle>' +
            '<line x1="97" y1="64" x2="88" y2="56" stroke="#34d399" stroke-width="3" stroke-linecap="round"></line>';
        } else if (item.id === 'crimper') {
          art =
            '<path d="M 62 76 L 96 46 L 128 32" fill="none" class="stroke-sky-600 dark:stroke-sky-400" stroke-width="8" stroke-linecap="round"></path>' +
            '<path d="M 68 86 L 100 54 L 132 62" fill="none" class="stroke-rose-500" stroke-width="8" stroke-linecap="round"></path>' +
            '<circle cx="98" cy="50" r="6" class="fill-slate-200 stroke-slate-700" stroke-width="2"></circle>';
        } else if (item.id === 'solder') {
          art =
            '<line x1="56" y1="80" x2="104" y2="44" class="stroke-sky-600 dark:stroke-sky-400" stroke-width="10" stroke-linecap="round"></line>' +
            '<line x1="104" y1="44" x2="136" y2="22" class="stroke-slate-400" stroke-width="5" stroke-linecap="round"></line>' +
            '<circle cx="138" cy="20" r="5" class="fill-amber-400"></circle>' +
            '<rect x="54" y="24" width="32" height="12" rx="4" class="fill-slate-900 dark:fill-slate-300"></rect>';
        } else if (item.id === 'wrench') {
          art =
            '<line x1="60" y1="78" x2="128" y2="32" class="stroke-slate-500 dark:stroke-slate-300" stroke-width="10" stroke-linecap="round"></line>' +
            '<line x1="76" y1="67" x2="110" y2="44" class="stroke-amber-500" stroke-width="11"></line>' +
            '<circle cx="132" cy="29" r="11" class="fill-none stroke-slate-500 dark:stroke-slate-300" stroke-width="5"></circle>';
        } else if (item.id === 'spare_throttle') {
          art =
            '<rect x="58" y="34" width="66" height="26" rx="8" class="fill-slate-800 dark:fill-slate-600 stroke-slate-400" stroke-width="2"></rect>' +
            '<path d="M 124 44 L 146 44" stroke="#ef4444" stroke-width="3"></path>' +
            '<path d="M 124 50 L 146 50" class="stroke-slate-900 dark:stroke-slate-200" stroke-width="3"></path>' +
            '<path d="M 124 56 L 146 56" stroke="#22c55e" stroke-width="3"></path>' +
            '<rect x="64" y="64" width="54" height="14" rx="4" class="fill-emerald-600"></rect>' +
            '<text x="91" y="75" text-anchor="middle" class="fill-white font-bold" font-size="9">0.8–4.2V</text>';
        } else {
          art =
            '<circle cx="84" cy="54" r="24" class="fill-slate-900 dark:fill-slate-700 stroke-slate-400" stroke-width="3"></circle>' +
            '<circle cx="84" cy="54" r="10" class="fill-slate-100 dark:fill-[#18181b]"></circle>' +
            '<line x1="118" y1="30" x2="136" y2="78" class="stroke-sky-500" stroke-width="4" stroke-linecap="round"></line>' +
            '<line x1="126" y1="30" x2="144" y2="78" class="stroke-emerald-500" stroke-width="4" stroke-linecap="round"></line>';
        }

        return (
          '<g transform="translate(' + c.x + ',' + c.y + ')" class="cursor-pointer" ' +
          'data-action="select-toolkit-item" data-tool-id="' + esc(item.id) + '">' +
          '  <rect x="0" y="0" width="194" height="134" rx="14" class="' +
          (isSel
            ? 'fill-sky-50 dark:fill-sky-950/60 stroke-sky-500'
            : 'fill-white dark:fill-vscode-surface stroke-slate-300 dark:stroke-vscode-border') +
          '" stroke-width="' + (isSel ? '3.5' : '2') + '"></rect>' +
          '  <circle cx="24" cy="24" r="13" class="' + (isSel ? 'fill-sky-600' : 'fill-slate-500 dark:fill-slate-600') + '"></circle>' +
          '  <text x="24" y="29" text-anchor="middle" class="fill-white font-extrabold" font-size="13">' + item.num + '</text>' +
          art +
          '  <text x="97" y="118" text-anchor="middle" class="fill-slate-800 dark:fill-slate-100 font-extrabold" font-size="13">' + esc(item.shortName) + '</text>' +
          '</g>'
        );
      })
      .join('');

    var buttonsHtml = TOOLKIT_ITEMS.map(function (item) {
      var isSel = item.id === active.id;
      return (
        '<button type="button" data-action="select-toolkit-item" data-tool-id="' + esc(item.id) + '" ' +
        'aria-pressed="' + (isSel ? 'true' : 'false') + '" ' +
        'class="min-h-[48px] px-2.5 py-1.5 rounded-xl border text-xs font-bold text-left flex items-center gap-2 transition-colors ' +
        (isSel
          ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
          : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border hover:border-sky-500') +
        '">' +
        '  <span class="w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ' +
        (isSel ? 'bg-white text-sky-700' : 'bg-slate-200 dark:bg-vscode-elevated text-slate-700 dark:text-slate-300') +
        '">' + item.num + '</span>' +
        '  <span class="truncate">' + esc(item.shortName) + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<section aria-labelledby="toolkit-svg-heading" class="rounded-2xl border-2 border-sky-400 dark:border-sky-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="briefcase" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="toolkit-svg-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Bộ 6 món đồ nghề cơ bản tại xưởng</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Chạm trực tiếp vào từng món trên hình (hoặc nút bên dưới) để xem công dụng</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 638 316" class="w-full h-auto block" aria-hidden="true">' +
      svgCards +
      '    </svg>' +
      '  </div>' +
      '  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">' + buttonsHtml + '</div>' +
      '  <div aria-live="polite" class="rounded-xl border-2 border-sky-400 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/35 p-3.5 space-y-1.5">' +
      '    <p class="text-base font-extrabold text-slate-900 dark:text-white">' + active.num + '. ' + esc(active.name) + '</p>' +
      '    <p class="text-xs sm:text-sm text-slate-700 dark:text-slate-200"><strong class="text-sky-700 dark:text-sky-400">Công dụng: </strong>' + esc(active.role) + '</p>' +
      '    <p class="text-xs sm:text-sm text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 rounded-lg p-2.5"><strong class="font-bold">Mẹo an toàn: </strong>' + esc(active.tip) + '</p>' +
      '  </div>' +
      '</section>'
    );
  }

  // =========================================================================
  // BÀI 2) INTERACTIVE VOM SIMULATOR
  // =========================================================================
  function buildVomInfoInnerHtml(mode) {
    var isDc = mode.id === 'dc200';
    return (
      '<span class="inline-block px-3 py-1 rounded-lg text-xs font-extrabold border ' +
      (isDc
        ? 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700'
        : 'bg-red-100 text-red-900 border-red-300 dark:bg-red-950/70 dark:text-red-300 dark:border-red-700') +
      '">' + esc(mode.statusBadge) + '</span>' +
      '<p class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">' + esc(mode.headline) + '</p>' +
      '<p class="text-xs sm:text-sm font-semibold text-sky-900 dark:text-sky-200 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/70 rounded-xl p-3">' + esc(mode.socketGuide) + '</p>' +
      '<p class="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"><strong class="text-slate-900 dark:text-slate-100">Ứng dụng: </strong>' + esc(mode.usage) + '</p>' +
      '<p class="text-xs sm:text-sm rounded-xl p-3 border ' +
      (isDc
        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-200'
        : 'bg-red-50 dark:bg-red-950/50 border-red-400 dark:border-red-700 text-red-950 dark:text-red-200 font-bold') +
      '">' + esc(mode.warning) + '</p>'
    );
  }

  function buildVomSimulatorHtml(modeId) {
    var mode = VOM_MODES[modeId] || VOM_MODES.dc200;
    var isDc = mode.id === 'dc200';

    return (
      '<section aria-labelledby="vom-sim-heading" class="rounded-2xl border-2 border-sky-400 dark:border-sky-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-4">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="gauge" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="vom-sim-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Thực hành vặn đồng hồ VOM ảo</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Bấm 2 nút bên dưới để xem mũi tên núm vặn tự xoay &amp; 2 lỗ cắm phát sáng</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
      '    <button type="button" data-action="switch-vom-mode" data-vom-mode="dc200" aria-pressed="' + (isDc ? 'true' : 'false') + '" ' +
      '      class="min-h-[52px] px-4 rounded-xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors ' +
      (isDc
        ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
        : 'bg-slate-50 dark:bg-vscode-bg text-slate-800 dark:text-slate-200 border-slate-300 dark:border-vscode-border hover:border-emerald-500') +
      '">' +
      '      <i data-lucide="zap" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '      <span>' + esc(VOM_MODES.dc200.buttonLabel) + '</span>' +
      '    </button>' +
      '    <button type="button" data-action="switch-vom-mode" data-vom-mode="ohm" aria-pressed="' + (!isDc ? 'true' : 'false') + '" ' +
      '      class="min-h-[52px] px-4 rounded-xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors ' +
      (!isDc
        ? 'bg-amber-700 text-white border-amber-700 shadow-sm'
        : 'bg-slate-50 dark:bg-vscode-bg text-slate-800 dark:text-slate-200 border-slate-300 dark:border-vscode-border hover:border-amber-500') +
      '">' +
      '      <i data-lucide="activity" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '      <span>' + esc(VOM_MODES.ohm.buttonLabel) + '</span>' +
      '    </button>' +
      '  </div>' +
      '  <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">' +
      '    <div class="sm:col-span-6 flex justify-center">' +
      '      <svg viewBox="0 0 320 390" class="w-full max-w-[270px] h-auto block" role="img" aria-label="Hình minh họa đồng hồ VOM số với núm vặn thang đo và 3 lỗ cắm que đo">' +
      '        <title>Đồng hồ VOM mô phỏng thang ' + esc(mode.lcdSub) + '</title>' +
      '        <rect x="26" y="12" width="268" height="366" rx="30" class="fill-amber-400 dark:fill-amber-500/90 stroke-amber-600 dark:stroke-amber-400" stroke-width="4"></rect>' +
      '        <rect x="42" y="28" width="236" height="334" rx="20" class="fill-slate-800 dark:fill-[#1f242c] stroke-slate-900" stroke-width="2"></rect>' +
      '        <rect x="58" y="46" width="204" height="74" rx="10" class="fill-[#cbe4c2] dark:fill-[#1b2e26] stroke-slate-900" stroke-width="3"></rect>' +
      '        <text data-vom-lcd-sub x="68" y="64" class="fill-slate-700 dark:fill-emerald-400/80 font-mono font-bold" font-size="11">' + esc(mode.lcdSub) + '</text>' +
      '        <text x="252" y="106" text-anchor="end" class="fill-slate-900 dark:fill-emerald-300 font-mono font-extrabold" font-size="34"><tspan data-vom-lcd-val>' + esc(mode.lcdValue) + '</tspan> <tspan data-vom-lcd-unit font-size="16">' + esc(mode.lcdUnit) + '</tspan></text>' +
      '        <text x="160" y="143" text-anchor="middle" class="fill-slate-300 font-bold" font-size="11">OFF</text>' +
      '        <rect data-vom-scale-dc x="52" y="160" width="54" height="22" rx="6" class="' + (isDc ? 'fill-emerald-500' : 'fill-slate-700') + '"></rect>' +
      '        <text x="79" y="175" text-anchor="middle" class="fill-white font-mono font-extrabold" font-size="11">V⎓ 200</text>' +
      '        <text x="72" y="216" text-anchor="middle" class="fill-slate-300 font-mono font-bold" font-size="11">V⎓ 20</text>' +
      '        <text x="248" y="175" text-anchor="middle" class="fill-slate-400 font-mono font-bold" font-size="11">V~ 200</text>' +
      '        <rect data-vom-scale-ohm x="208" y="242" width="60" height="24" rx="6" class="' + (!isDc ? 'fill-amber-500' : 'fill-slate-700') + '"></rect>' +
      '        <text x="238" y="258" text-anchor="middle" class="fill-white font-mono font-extrabold" font-size="11">Ω / ♪</text>' +
      '        <text x="82" y="258" text-anchor="middle" class="fill-slate-400 font-mono font-bold" font-size="10">2000Ω</text>' +
      '        <circle cx="160" cy="212" r="46" class="fill-slate-700 stroke-slate-500" stroke-width="3"></circle>' +
      '        <circle cx="160" cy="212" r="36" class="fill-slate-900 stroke-slate-600" stroke-width="2"></circle>' +
      '        <g data-vom-pointer style="transform-origin: 160px 212px; transform: rotate(' + mode.dialAngle + 'deg); transition: transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);">' +
      '          <rect x="152" y="170" width="16" height="84" rx="7" class="fill-slate-600 stroke-slate-300" stroke-width="2"></rect>' +
      '          <polygon data-vom-pointer-tip points="160,162 150,180 170,180" class="' + (isDc ? 'fill-emerald-400' : 'fill-amber-400') + '"></polygon>' +
      '          <circle cx="160" cy="212" r="6" class="fill-white"></circle>' +
      '        </g>' +
      '        <circle cx="86" cy="316" r="16" class="fill-slate-950 stroke-red-900" stroke-width="3"></circle>' +
      '        <text x="86" y="321" text-anchor="middle" class="fill-red-500 font-extrabold" font-size="14">✕</text>' +
      '        <text x="86" y="346" text-anchor="middle" class="fill-red-400 font-bold" font-size="10">10A (Cấm)</text>' +
      '        <circle cx="160" cy="316" r="22" class="fill-red-500/35 animate-ping" style="transform-box: fill-box; transform-origin: center; animation-duration: 1.8s;"></circle>' +
      '        <circle cx="160" cy="316" r="17" class="fill-red-600 stroke-red-200" stroke-width="3.5"></circle>' +
      '        <circle cx="160" cy="316" r="7" class="fill-red-950"></circle>' +
      '        <text x="160" y="346" text-anchor="middle" class="fill-red-300 font-extrabold" font-size="11">VΩmA (Đỏ)</text>' +
      '        <circle cx="234" cy="316" r="22" class="fill-sky-400/35 animate-ping" style="transform-box: fill-box; transform-origin: center; animation-duration: 1.8s;"></circle>' +
      '        <circle cx="234" cy="316" r="17" class="fill-black stroke-sky-300" stroke-width="3.5"></circle>' +
      '        <circle cx="234" cy="316" r="7" class="fill-slate-700"></circle>' +
      '        <text x="234" y="346" text-anchor="middle" class="fill-sky-300 font-extrabold" font-size="11">COM (Đen)</text>' +
      '      </svg>' +
      '    </div>' +
      '    <div data-vom-info-panel class="sm:col-span-6 space-y-2.5" aria-live="polite">' +
      buildVomInfoInnerHtml(mode) +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  function updateVomSimulatorInPlace(el, modeId) {
    var mode = VOM_MODES[modeId] || VOM_MODES.dc200;
    var isDc = mode.id === 'dc200';
    var pointer = el.querySelector('[data-vom-pointer]');
    if (pointer) pointer.style.transform = 'rotate(' + mode.dialAngle + 'deg)';
    var tip = el.querySelector('[data-vom-pointer-tip]');
    if (tip) tip.setAttribute('class', isDc ? 'fill-emerald-400' : 'fill-amber-400');
    var scaleDc = el.querySelector('[data-vom-scale-dc]');
    if (scaleDc) scaleDc.setAttribute('class', isDc ? 'fill-emerald-500' : 'fill-slate-700');
    var scaleOhm = el.querySelector('[data-vom-scale-ohm]');
    if (scaleOhm) scaleOhm.setAttribute('class', !isDc ? 'fill-amber-500' : 'fill-slate-700');
    var lcdSub = el.querySelector('[data-vom-lcd-sub]');
    if (lcdSub) lcdSub.textContent = mode.lcdSub;
    var lcdVal = el.querySelector('[data-vom-lcd-val]');
    if (lcdVal) lcdVal.textContent = mode.lcdValue;
    var lcdUnit = el.querySelector('[data-vom-lcd-unit]');
    if (lcdUnit) lcdUnit.textContent = mode.lcdUnit;
    var infoPanel = el.querySelector('[data-vom-info-panel]');
    if (infoPanel) infoPanel.innerHTML = buildVomInfoInnerHtml(mode);

    var btns = el.querySelectorAll('[data-action="switch-vom-mode"]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var m = b.getAttribute('data-vom-mode');
      var active = m === mode.id;
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      b.className =
        'min-h-[52px] px-4 rounded-xl border-2 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors ' +
        (active
          ? (m === 'dc200' ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm' : 'bg-amber-700 text-white border-amber-700 shadow-sm')
          : (m === 'dc200'
            ? 'bg-slate-50 dark:bg-vscode-bg text-slate-800 dark:text-slate-100 border-slate-300 dark:border-vscode-border hover:border-emerald-500'
            : 'bg-slate-50 dark:bg-vscode-bg text-slate-800 dark:text-slate-100 border-slate-300 dark:border-vscode-border hover:border-amber-500'));
    }
  }

  // =========================================================================
  // BÀI 3) BATTERY SERIES WIRING SVG (Toggle 4 bình 48V ↔ 5 bình 60V!)
  // =========================================================================
  function buildBatteryWiringHtml(cfg) {
    var count = cfg.count === 5 ? 5 : 4;
    var mode = cfg.highlight || 'all';
    var totalV = count * 12;
    var packSpec = getBatterySpecFromData(count);
    var fullRange = packSpec.fullVoltage || (count === 5 ? '66.0V – 68.0V' : '52.8V – 54.4V');
    var cutoffV = packSpec.cutoffVoltage || (count === 5 ? '~52.5V' : '~42.0V');
    var redPower = getWireFromCluster('ebike48', 'main_power', 0, { colorName: 'Đỏ to', hex: '#ef4444' });
    var jumperCount = count - 1;
    var dimJumpers = mode === 'outputs' ? 'opacity-25' : 'opacity-100';
    var dimOutputs = mode === 'jumpers' ? 'opacity-25' : 'opacity-100';

    // Dynamic layout inside viewBox 0 0 640 315
    var marginX = 24;
    var gap = count === 5 ? 14 : 26;
    var boxW = Math.floor((640 - marginX * 2 - gap * (count - 1)) / count);
    var boxY = 138;
    var boxH = 108;

    var boxesSvg = '';
    var jumpersSvg = '';
    var firstNegX = 0;
    var lastPosX = 0;

    for (var i = 0; i < count; i++) {
      var x = marginX + i * (boxW + gap);
      var cx = x + Math.round(boxW / 2);
      var negX = x + Math.round(boxW * 0.24);
      var posX = x + Math.round(boxW * 0.76);
      if (i === 0) firstNegX = negX;
      if (i === count - 1) lastPosX = posX;
      var cumV = (i + 1) * 12;

      boxesSvg +=
        '<rect x="' + x + '" y="' + boxY + '" width="' + boxW + '" height="' + boxH + '" rx="11" class="fill-white dark:fill-vscode-surface stroke-slate-500 dark:stroke-slate-400" stroke-width="2.5"></rect>' +
        '<text x="' + cx + '" y="' + (boxY + 42) + '" text-anchor="middle" class="fill-slate-800 dark:fill-slate-100 font-extrabold" font-size="' + (count === 5 ? '14' : '16') + '">BÌNH ' + (i + 1) + '</text>' +
        '<text x="' + cx + '" y="' + (boxY + 66) + '" text-anchor="middle" class="fill-sky-600 dark:fill-sky-400 font-mono font-bold" font-size="14">12V</text>' +
        '<text x="' + cx + '" y="' + (boxY + 92) + '" text-anchor="middle" class="' + (i === count - 1 ? 'fill-emerald-600 dark:fill-emerald-400 font-extrabold' : 'fill-slate-500 dark:fill-slate-400 font-bold') + ' font-mono" font-size="12">' + (i === count - 1 ? 'Đạt: ' + cumV + 'V!' : 'Cộng: ' + cumV + 'V') + '</text>' +
        '<rect x="' + (negX - 11) + '" y="' + (boxY - 18) + '" width="22" height="18" rx="4" class="fill-slate-800 dark:fill-slate-600"></rect>' +
        '<text x="' + negX + '" y="' + (boxY - 4) + '" text-anchor="middle" class="fill-white font-extrabold" font-size="15">−</text>' +
        '<rect x="' + (posX - 11) + '" y="' + (boxY - 18) + '" width="22" height="18" rx="4" class="fill-red-600"></rect>' +
        '<text x="' + posX + '" y="' + (boxY - 4) + '" text-anchor="middle" class="fill-white font-extrabold" font-size="15">+</text>';

      if (i < count - 1) {
        var nextNegX = (marginX + (i + 1) * (boxW + gap)) + Math.round(boxW * 0.24);
        var midX = Math.round((posX + nextNegX) / 2);
        jumpersSvg +=
          '<path d="M ' + posX + ' ' + (boxY - 18) + ' L ' + posX + ' 90 L ' + nextNegX + ' 90 L ' + nextNegX + ' ' + (boxY - 22) + '" fill="none" stroke="#f59e0b" stroke-width="5" stroke-linejoin="round" marker-end="url(#arr-amber-b)"></path>' +
          '<text x="' + midX + '" y="81" text-anchor="middle" class="fill-amber-700 dark:fill-amber-400 font-extrabold" font-size="' + (count === 5 ? '10' : '12') + '">Cầu ' + (i + 1) + '</text>';
      }
    }

    return (
      '<section aria-labelledby="batt-svg-heading" class="rounded-2xl border-2 border-emerald-400 dark:border-emerald-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="battery-charging" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="batt-svg-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Sơ đồ đấu nối tiếp ' + count + ' bình 12V → ' + totalV + 'V</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Chuyển đổi nhanh giữa bộ 4 bình (48V) và 5 bình (60V)</p>' +
      '    </div>' +
      '  </div>' +

      // Primary 48V vs 60V toggle
      '  <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-200/80 dark:bg-vscode-bg border border-slate-300 dark:border-vscode-border">' +
      '    <button type="button" data-action="switch-batt-count" data-batt-count="4" aria-pressed="' + (count === 4 ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-lg font-extrabold text-sm transition-colors ' +
      (count === 4 ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-vscode-elevated') +
      '">4 Bình — 48V (Xe đạp điện)</button>' +
      '    <button type="button" data-action="switch-batt-count" data-batt-count="5" aria-pressed="' + (count === 5 ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-lg font-extrabold text-sm transition-colors ' +
      (count === 5 ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-vscode-elevated') +
      '">5 Bình — 60V (Xe máy điện)</button>' +
      '  </div>' +

      '  <div class="grid grid-cols-3 gap-2">' +
      '    <button type="button" data-action="switch-batt-highlight" data-batt-mode="all" aria-pressed="' + (mode === 'all' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-2 rounded-xl border text-xs font-bold transition-colors ' +
      (mode === 'all' ? 'bg-sky-700 text-white border-sky-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">Cả bộ ' + totalV + 'V</button>' +
      '    <button type="button" data-action="switch-batt-highlight" data-batt-mode="jumpers" aria-pressed="' + (mode === 'jumpers' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-2 rounded-xl border text-xs font-bold transition-colors ' +
      (mode === 'jumpers' ? 'bg-amber-700 text-white border-amber-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">' + jumperCount + ' dây cầu (+ nối −)</button>' +
      '    <button type="button" data-action="switch-batt-highlight" data-batt-mode="outputs" aria-pressed="' + (mode === 'outputs' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-2 rounded-xl border text-xs font-bold transition-colors ' +
      (mode === 'outputs' ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">2 đầu tổng ' + totalV + 'V</button>' +
      '  </div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 310" class="w-full h-auto block" role="img" aria-label="Sơ đồ đấu nối tiếp ' + count + ' bình 12V ra ' + totalV + 'V">' +
      '      <title>Sơ đồ đấu nối tiếp ' + count + ' bình 12V ra ' + totalV + 'V</title>' +
      '      <defs>' +
      '        <marker id="arr-amber-b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b"></path></marker>' +
      '        <marker id="arr-red-b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444"></path></marker>' +
      '        <marker id="arr-sky-b" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"></path></marker>' +
      '      </defs>' +
      boxesSvg +
      '      <g class="transition-opacity duration-200 ' + dimJumpers + '">' + jumpersSvg + '</g>' +
      '      <g class="transition-opacity duration-200 ' + dimOutputs + '">' +
      '        <path d="M ' + firstNegX + ' ' + (boxY - 18) + ' L ' + firstNegX + ' 42 L 245 42" fill="none" class="stroke-slate-900 dark:stroke-slate-200" stroke-width="6" stroke-linejoin="round" marker-end="url(#arr-sky-b)"></path>' +
      '        <rect x="64" y="16" width="166" height="24" rx="6" class="fill-slate-900 dark:fill-slate-700"></rect>' +
      '        <text x="147" y="32" text-anchor="middle" class="fill-white font-extrabold" font-size="12">DÂY ĐEN: Âm tổng (−)</text>' +
      '        <path d="M ' + lastPosX + ' ' + (boxY - 18) + ' L ' + lastPosX + ' 42 L 495 42" fill="none" stroke="' + esc(redPower.hex) + '" stroke-width="6" stroke-linejoin="round"></path>' +
      '        <rect x="424" y="26" width="72" height="32" rx="7" class="fill-red-600 stroke-white" stroke-width="2"></rect>' +
      '        <text x="460" y="46" text-anchor="middle" class="fill-white font-extrabold" font-size="11">CB TỔNG</text>' +
      '        <path d="M 424 42 L 368 42" fill="none" stroke="' + esc(redPower.hex) + '" stroke-width="6" marker-end="url(#arr-red-b)"></path>' +
      '        <rect x="252" y="20" width="110" height="44" rx="10" class="fill-emerald-700 stroke-emerald-300" stroke-width="2"></rect>' +
      '        <text x="307" y="39" text-anchor="middle" class="fill-white font-mono font-extrabold" font-size="14">' + totalV + 'V TỔNG</text>' +
      '        <text x="307" y="55" text-anchor="middle" class="fill-emerald-100 font-bold" font-size="10">Ra IC &amp; Ổ khóa</text>' +
      '      </g>' +
      '      <text x="320" y="290" text-anchor="middle" class="fill-slate-700 dark:fill-slate-300 font-bold" font-size="12">' + count + ' bình = ' + totalV + 'V (Đầy: ' + esc(fullRange) + ' | Cắt thấp: ' + esc(cutoffV) + ' | ' + jumperCount + ' cầu nối)</text>' +
      '    </svg>' +
      '  </div>' +
      '</section>'
    );
  }

  // =========================================================================
  // BÀI 4) INTERACTIVE THROTTLE 3-WIRE SIMULATOR (Slider 0% -> 100%, 0.8V -> 4.2V)
  // =========================================================================
  function calcThrottleReading(st) {
    if (st.fault === 'open_gnd') {
      return {
        voltage: '4.65',
        status: 'danger',
        badge: '⚠ LỖI: ĐỨT DÂY ĐEN (ÂM TAY GA)!',
        desc: 'Mất dây Đen làm áp tín hiệu vọt thẳng lên ~4.65V dù chưa vặn ga → Xe có thể TỰ VỌT CHẠY ngay khi bật khóa!'
      };
    }
    if (st.fault === 'open_sig') {
      return {
        voltage: '0.00',
        status: 'danger',
        badge: '✕ LỖI: ĐỨT DÂY TÍN HIỆU / CHẾT HALL TAY GA!',
        desc: 'Vặn ga lên ' + st.percent + '% nhưng VOM đứng im 0.00V → Kiểm tra đứt dây Xanh ở cổ lái hoặc thay tay ga mới.'
      };
    }
    var v = (0.8 + (st.percent / 100) * 3.4).toFixed(2);
    return {
      voltage: v,
      status: 'ok',
      badge: st.percent === 0 ? '✓ THẢ GA CHUẨN (~0.80V)' : '✓ TAY GA TỐT — ĐANG VẶN ' + st.percent + '%',
      desc: 'Tín hiệu dây Xanh lá tăng mượt tuyến tính từ 0.80V (0%) lên 4.20V (100%) so với dây Đen (thang DC 20V).'
    };
  }

  function buildThrottleSimHtml(st) {
    var reading = calcThrottleReading(st);
    var isOk = reading.status === 'ok';
    var barWidth = isOk ? Math.round((st.percent / 100) * 180) : st.fault === 'open_gnd' ? 180 : 0;

    return (
      '<section aria-labelledby="throttle-sim-heading" class="rounded-2xl border-2 border-amber-400 dark:border-amber-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="sliders" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="throttle-sim-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Mô phỏng đo VOM Tay ga 3 dây (0.8V → 4.2V)</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Kéo thanh trượt vặn ga từ 0% đến 100% để xem số VOM thay đổi trực tiếp</p>' +
      '    </div>' +
      '  </div>' +

      '  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
      '    <button type="button" data-action="set-throttle-fault" data-fault="none" aria-pressed="' + (st.fault === 'none' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs font-bold transition-colors ' +
      (st.fault === 'none' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">✓ Tay ga chuẩn</button>' +
      '    <button type="button" data-action="set-throttle-fault" data-fault="open_gnd" aria-pressed="' + (st.fault === 'open_gnd' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs font-bold transition-colors ' +
      (st.fault === 'open_gnd' ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">⚠ Giả lập đứt dây Đen</button>' +
      '    <button type="button" data-action="set-throttle-fault" data-fault="open_sig" aria-pressed="' + (st.fault === 'open_sig' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs font-bold transition-colors ' +
      (st.fault === 'open_sig' ? 'bg-orange-700 text-white border-orange-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">✕ Giả lập chết tay ga</button>' +
      '  </div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 235" class="w-full h-auto block" role="img" aria-label="Sơ đồ tay ga 3 dây nối với đồng hồ VOM thang DC 20V">' +
      '      <title>Mô phỏng đo tay ga 3 dây</title>' +
      // Left: Handlebar Throttle grip
      '      <rect x="26" y="72" width="146" height="58" rx="14" class="fill-slate-800 dark:fill-slate-700 stroke-slate-500" stroke-width="3"></rect>' +
      '      <line x1="56" y1="74" x2="56" y2="128" class="stroke-slate-600" stroke-width="3"></line>' +
      '      <line x1="80" y1="74" x2="80" y2="128" class="stroke-slate-600" stroke-width="3"></line>' +
      '      <line x1="104" y1="74" x2="104" y2="128" class="stroke-slate-600" stroke-width="3"></line>' +
      '      <line x1="128" y1="74" x2="128" y2="128" class="stroke-slate-600" stroke-width="3"></line>' +
      '      <text x="99" y="58" text-anchor="middle" class="fill-slate-800 dark:fill-slate-100 font-extrabold" font-size="14">TAY GA (<tspan data-th-pct>' + st.percent + '</tspan>%)</text>' +
      // 3 wires going out to connector & VOM
      // Red +5V
      '      <path d="M 172 84 L 385 84" fill="none" stroke="#ef4444" stroke-width="5"></path>' +
      '      <text x="278" y="76" text-anchor="middle" class="fill-red-600 dark:fill-red-400 font-bold" font-size="12">Đỏ: Nguồn +5V (4.8V)</text>' +
      // Black GND
      '      <path d="M 172 102 L 385 102" fill="none" class="' + (st.fault === 'open_gnd' ? 'stroke-red-500' : 'stroke-slate-900 dark:stroke-slate-200') + '" stroke-width="5" ' + (st.fault === 'open_gnd' ? 'stroke-dasharray="10 10"' : '') + '></path>' +
      '      <text x="278" y="118" text-anchor="middle" class="' + (st.fault === 'open_gnd' ? 'fill-red-600 dark:fill-red-400 font-extrabold' : 'fill-slate-700 dark:fill-slate-300 font-bold') + '" font-size="12">' + (st.fault === 'open_gnd' ? '✕ ĐỨT DÂY ĐEN (MẤT ÂM!)' : 'Đen: Âm GND (Que Đen VOM)') + '</text>' +
      // Green Signal
      '      <path d="M 172 122 L 385 122" fill="none" stroke="#22c55e" stroke-width="5" ' + (st.fault === 'open_sig' ? 'stroke-dasharray="8 10"' : '') + '></path>' +
      '      <text x="278" y="142" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-400 font-bold" font-size="12">' + (st.fault === 'open_sig' ? '✕ ĐỨT DÂY TÍN HIỆU (0V)' : 'Xanh lá: Tín hiệu (Que Đỏ VOM)') + '</text>' +

      // Right: Live VOM Readout Box
      '      <rect x="390" y="34" width="224" height="168" rx="16" class="fill-slate-800 dark:fill-[#222730] stroke-amber-400" stroke-width="3.5"></rect>' +
      '      <text x="502" y="56" text-anchor="middle" class="fill-amber-300 font-mono font-extrabold" font-size="12">VOM • THANG DC 20V</text>' +
      '      <rect x="408" y="66" width="188" height="72" rx="10" class="' + (isOk ? 'fill-[#cbe4c2] dark:fill-[#162d24]' : 'fill-red-100 dark:fill-red-950') + ' stroke-slate-900" stroke-width="2.5"></rect>' +
      '      <text data-th-lcd x="582" y="116" text-anchor="end" class="' + (isOk ? 'fill-slate-900 dark:fill-emerald-300' : 'fill-red-700 dark:fill-red-300') + ' font-mono font-extrabold" font-size="38">' + reading.voltage + ' V</text>' +
      // Voltage Progress Bar inside VOM
      '      <rect x="412" y="152" width="180" height="14" rx="7" class="fill-slate-700"></rect>' +
      '      <rect data-th-bar x="412" y="152" width="' + barWidth + '" height="14" rx="7" class="' + (isOk ? 'fill-emerald-400' : 'fill-red-500') + '"></rect>' +
      '      <text x="412" y="184" class="fill-slate-300 font-mono" font-size="11">0.8V</text>' +
      '      <text x="592" y="184" text-anchor="end" class="fill-slate-300 font-mono" font-size="11">4.2V</text>' +
      '    </svg>' +
      '  </div>' +

      '  <div class="space-y-1.5">' +
      '    <div class="flex items-center justify-between text-xs sm:text-sm font-bold">' +
      '      <label for="throttle-range-slider" class="text-slate-800 dark:text-slate-100">Kéo để vặn tay ga ảo:</label>' +
      '      <span data-th-label class="font-mono text-sky-700 dark:text-sky-400">' + st.percent + '% (' + reading.voltage + 'V)</span>' +
      '    </div>' +
      '    <input id="throttle-range-slider" type="range" min="0" max="100" step="1" value="' + st.percent + '" data-action="slide-throttle" ' +
      '      class="w-full min-h-[48px] accent-emerald-600 cursor-pointer">' +
      '  </div>' +

      '  <div data-th-status aria-live="polite" class="p-3.5 rounded-xl border-2 text-xs sm:text-sm space-y-1 ' +
      (isOk
        ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
        : 'border-red-500 bg-red-50 dark:bg-red-950/50 text-red-950 dark:text-red-100') +
      '">' +
      '    <p class="font-extrabold">' + esc(reading.badge) + '</p>' +
      '    <p>' + esc(reading.desc) + '</p>' +
      '  </div>' +
      '</section>'
    );
  }

  function updateThrottleInPlace(el, st) {
    var reading = calcThrottleReading(st);
    var isOk = reading.status === 'ok';
    var barWidth = isOk ? Math.round((st.percent / 100) * 180) : st.fault === 'open_gnd' ? 180 : 0;

    var pctSpan = el.querySelector('[data-th-pct]');
    if (pctSpan) pctSpan.textContent = String(st.percent);
    var lcd = el.querySelector('[data-th-lcd]');
    if (lcd) lcd.textContent = reading.voltage + ' V';
    var bar = el.querySelector('[data-th-bar]');
    if (bar) bar.setAttribute('width', String(barWidth));
    var lbl = el.querySelector('[data-th-label]');
    if (lbl) lbl.textContent = st.percent + '% (' + reading.voltage + 'V)';
    var statusBox = el.querySelector('[data-th-status]');
    if (statusBox) {
      statusBox.innerHTML = '<p class="font-extrabold">' + esc(reading.badge) + '</p><p>' + esc(reading.desc) + '</p>';
    }
  }

  // =========================================================================
  // BÀI 5) INTERACTIVE HALL SENSOR 5-WIRE SIMULATOR (Quay bánh xe -> 0V ↔ 5V)
  // =========================================================================
  function buildHallSimHtml(st) {
    var stepData = HALL_STEPS[st.stepIdx % HALL_STEPS.length];
    var yVal = st.deadYellow ? 0 : stepData.y;
    var gVal = stepData.g;
    var bVal = stepData.b;

    var wireBadge = function (label, hexBg, val, isDead) {
      var high = val === 1;
      return (
        '<div class="p-2.5 rounded-xl border-2 text-center space-y-1 ' +
        (isDead
          ? 'border-red-500 bg-red-50 dark:bg-red-950/50'
          : high
          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
          : 'border-slate-300 dark:border-vscode-border bg-slate-50 dark:bg-vscode-bg') +
        '">' +
        '  <div class="flex items-center justify-center gap-1.5">' +
        '    <span class="w-3.5 h-3.5 rounded-full border border-slate-500 shrink-0" style="background:' + hexBg + '"></span>' +
        '    <span class="text-xs font-extrabold text-slate-800 dark:text-slate-100">' + label + '</span>' +
        '  </div>' +
        '  <p class="font-mono text-base font-extrabold ' +
        (isDead ? 'text-red-700 dark:text-red-400' : high ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-400') +
        '">' + (high ? '4.8V' : '0.0V') + '</p>' +
        '  <p class="text-[11px] font-bold ' + (isDead ? 'text-red-700 dark:text-red-400' : 'text-slate-600 dark:text-slate-400') + '">' +
        (isDead ? 'CHẾT ĐỨNG 0V!' : high ? 'Mức CAO (5V)' : 'Mức THẤP (0V)') +
        '</p>' +
        '</div>'
      );
    };

    return (
      '<section aria-labelledby="hall-sim-heading" class="rounded-2xl border-2 border-amber-400 dark:border-amber-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="rotate-cw" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="hall-sim-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Mô phỏng quay bánh đo 5 dây Mắt Hall</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Bấm "Quay bánh xe" để thấy 3 dây tín hiệu (Vàng, Xanh lá, Xanh dương) nhảy luân phiên 0V ↔ 4.8V</p>' +
      '    </div>' +
      '  </div>' +

      '  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
      '    <button type="button" data-action="spin-hall-step" ' +
      '      class="min-h-[52px] px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm">' +
      '      <i data-lucide="rotate-cw" aria-hidden="true" class="w-4 h-4"></i><span>Quay bánh xe (+60°)</span>' +
      '    </button>' +
      '    <button type="button" data-action="toggle-hall-auto" aria-pressed="' + (st.autoSpin ? 'true' : 'false') + '" ' +
      '      class="min-h-[52px] px-4 rounded-xl border-2 font-extrabold text-sm flex items-center justify-center gap-2 ' +
      (st.autoSpin ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-800 dark:text-slate-100 border-slate-300 dark:border-vscode-border') +
      '">' +
      '      <i data-lucide="' + (st.autoSpin ? 'pause' : 'play') + '" aria-hidden="true" class="w-4 h-4"></i><span>' + (st.autoSpin ? 'Dừng xoay' : 'Tự quay chậm') + '</span>' +
      '    </button>' +
      '    <button type="button" data-action="toggle-hall-dead" aria-pressed="' + (st.deadYellow ? 'true' : 'false') + '" ' +
      '      class="min-h-[52px] px-3 rounded-xl border-2 font-bold text-xs sm:text-sm ' +
      (st.deadYellow ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">' + (st.deadYellow ? '✕ Đang hỏng Hall Vàng' : 'Thử chết 1 mắt Hall') + '</button>' +
      '  </div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 245" class="w-full h-auto block" role="img" aria-label="Sơ đồ trục động cơ bánh sau và 5 dây mắt Hall">' +
      '      <title>Mô phỏng trục động cơ và 5 dây mắt Hall</title>' +
      // Rotating Hub Wheel
      '      <g style="transform-origin: 135px 124px; transform: rotate(' + (st.totalAngle) + 'deg); transition: transform 0.35s ease-out;">' +
      '        <circle cx="135" cy="124" r="96" class="fill-none stroke-slate-700 dark:stroke-slate-300" stroke-width="14"></circle>' +
      '        <circle cx="135" cy="124" r="76" class="fill-slate-200 dark:fill-slate-800 stroke-amber-500" stroke-width="4" stroke-dasharray="28 12"></circle>' +
      '        <line x1="135" y1="48" x2="135" y2="200" class="stroke-slate-400 dark:stroke-slate-600" stroke-width="3"></line>' +
      '        <line x1="59" y1="124" x2="211" y2="124" class="stroke-slate-400 dark:stroke-slate-600" stroke-width="3"></line>' +
      '        <circle cx="135" cy="58" r="7" class="fill-red-500"></circle>' +
      '        <circle cx="135" cy="190" r="7" class="fill-sky-500"></circle>' +
      '      </g>' +
      // Static center stator & 3 Hall sensors
      '      <circle cx="135" cy="124" r="34" class="fill-white dark:fill-vscode-surface stroke-slate-500" stroke-width="3"></circle>' +
      '      <text x="135" y="128" text-anchor="middle" class="fill-slate-800 dark:fill-slate-100 font-extrabold" font-size="11">TRỤC</text>' +
      // 3 Hall sensor dots
      '      <circle cx="155" cy="100" r="8" fill="#eab308" stroke="#ffffff" stroke-width="2"></circle>' +
      '      <circle cx="166" cy="124" r="8" fill="#22c55e" stroke="#ffffff" stroke-width="2"></circle>' +
      '      <circle cx="155" cy="148" r="8" fill="#3b82f6" stroke="#ffffff" stroke-width="2"></circle>' +

      // 5 wires harness going right to 5-pin connector
      '      <line x1="210" y1="54" x2="430" y2="54" stroke="#ef4444" stroke-width="4"></line>' +
      '      <text x="320" y="46" text-anchor="middle" class="fill-red-600 dark:fill-red-400 font-bold" font-size="12">1. Đỏ: Nguồn +5V (Luôn 4.8V)</text>' +

      '      <line x1="210" y1="88" x2="430" y2="88" class="stroke-slate-900 dark:stroke-slate-200" stroke-width="4"></line>' +
      '      <text x="320" y="80" text-anchor="middle" class="fill-slate-700 dark:fill-slate-300 font-bold" font-size="12">2. Đen: Âm GND (Kẹp Que Đen VOM)</text>' +

      '      <line x1="210" y1="124" x2="430" y2="124" stroke="#eab308" stroke-width="5"></line>' +
      '      <text x="320" y="116" text-anchor="middle" class="fill-amber-700 dark:fill-amber-400 font-extrabold" font-size="12">3. Vàng (Hall A): ' + (yVal ? '4.8V ●' : '0.0V ○') + '</text>' +

      '      <line x1="210" y1="160" x2="430" y2="160" stroke="#22c55e" stroke-width="5"></line>' +
      '      <text x="320" y="152" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-400 font-extrabold" font-size="12">4. Xanh lá (Hall B): ' + (gVal ? '4.8V ●' : '0.0V ○') + '</text>' +

      '      <line x1="210" y1="196" x2="430" y2="196" stroke="#3b82f6" stroke-width="5"></line>' +
      '      <text x="320" y="188" text-anchor="middle" class="fill-sky-700 dark:fill-sky-400 font-extrabold" font-size="12">5. Xanh dương (Hall C): ' + (bVal ? '4.8V ●' : '0.0V ○') + '</text>' +

      // Right 5-pin plug & LED status
      '      <rect x="430" y="34" width="184" height="180" rx="14" class="fill-white dark:fill-vscode-surface stroke-slate-400 dark:stroke-vscode-border" stroke-width="2.5"></rect>' +
      '      <text x="522" y="58" text-anchor="middle" class="fill-slate-800 dark:fill-slate-100 font-extrabold" font-size="13">GIẮC 5 DÂY HALL</text>' +
      '      <text x="522" y="76" text-anchor="middle" class="fill-sky-600 dark:fill-sky-400 font-mono font-bold" font-size="11">Góc quay: ' + (st.totalAngle % 360) + '°</text>' +
      '      <circle cx="468" cy="124" r="14" fill="' + (yVal ? '#eab308' : '#334155') + '" stroke="#eab308" stroke-width="3"></circle>' +
      '      <text x="468" y="152" text-anchor="middle" class="fill-slate-700 dark:fill-slate-200 font-mono font-bold" font-size="11">' + (yVal ? '5V' : '0V') + '</text>' +
      '      <circle cx="522" cy="124" r="14" fill="' + (gVal ? '#22c55e' : '#334155') + '" stroke="#22c55e" stroke-width="3"></circle>' +
      '      <text x="522" y="152" text-anchor="middle" class="fill-slate-700 dark:fill-slate-200 font-mono font-bold" font-size="11">' + (gVal ? '5V' : '0V') + '</text>' +
      '      <circle cx="576" cy="124" r="14" fill="' + (bVal ? '#3b82f6' : '#334155') + '" stroke="#3b82f6" stroke-width="3"></circle>' +
      '      <text x="576" y="152" text-anchor="middle" class="fill-slate-700 dark:fill-slate-200 font-mono font-bold" font-size="11">' + (bVal ? '5V' : '0V') + '</text>' +
      '      <text x="522" y="192" text-anchor="middle" class="' + (st.deadYellow ? 'fill-red-600 dark:fill-red-400' : 'fill-emerald-600 dark:fill-emerald-400') + ' font-extrabold" font-size="11">' + (st.deadYellow ? '⚠ HỎNG HALL VÀNG → GIẬT CỤC!' : '✓ 3 PHA HALL NHẢY ĐỀU') + '</text>' +
      '    </svg>' +
      '  </div>' +

      '  <div class="grid grid-cols-3 gap-2">' +
      wireBadge('Vàng', '#eab308', yVal, st.deadYellow) +
      wireBadge('Xanh lá', '#22c55e', gVal, false) +
      wireBadge('Xanh dương', '#3b82f6', bVal, false) +
      '  </div>' +
      '</section>'
    );
  }

  // =========================================================================
  // BÀI 6) 12V DC-DC CONVERTER POWER FLOW SVG (48V/60V -> 12V -> Đèn, Còi, Xi nhan)
  // =========================================================================
  function buildConverter12vHtml(mode) {
    var m = mode || 'ok'; // 'ok' | 'dead' | 'short_high'
    var outText = m === 'ok' ? '12.2V (Chuẩn)' : m === 'dead' ? '0.0V (Mất điện!)' : '52.0V (CHÁY ĐÈN!)';
    var outColor = m === 'ok' ? '#22c55e' : m === 'dead' ? '#64748b' : '#ef4444';
    var loadFill = m === 'ok'
      ? 'fill-emerald-100 dark:fill-emerald-950/60 stroke-emerald-500'
      : m === 'dead'
      ? 'fill-slate-200 dark:fill-vscode-elevated stroke-slate-400 opacity-60'
      : 'fill-red-100 dark:fill-red-950/70 stroke-red-500';
    var loadStatus = m === 'ok' ? 'Sáng / Kêu tốt' : m === 'dead' ? 'Tắt ngóm' : '⚠ Cháy bóng!';

    var dcRed = getWireFromCluster('ebike48', 'converter_12v', 0, { colorName: 'Đỏ', hex: '#ef4444' });
    var dcYellow = getWireFromCluster('ebike48', 'converter_12v', 2, { colorName: 'Vàng', hex: '#eab308', normalSpec: '11.8V – 12.6V' });

    return (
      '<section aria-labelledby="dcdc-svg-heading" class="rounded-2xl border-2 border-amber-400 dark:border-amber-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="lightbulb" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="dcdc-svg-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Sơ đồ Bộ đổi nguồn hạ áp 12V (Đèn • Còi • Xi nhan)</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Bấm chọn trạng thái để xem luồng điện từ bình 48V/60V xuống 12V</p>' +
      '    </div>' +
      '  </div>' +

      '  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
      '    <button type="button" data-action="set-dcdc-mode" data-dcdc-mode="ok" aria-pressed="' + (m === 'ok' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs font-bold ' +
      (m === 'ok' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">✓ Đổi nguồn Tốt (12V)</button>' +
      '    <button type="button" data-action="set-dcdc-mode" data-dcdc-mode="dead" aria-pressed="' + (m === 'dead' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs font-bold ' +
      (m === 'dead' ? 'bg-slate-700 text-white border-slate-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">✕ Hỏng ra 0V (Mất đèn còi)</button>' +
      '    <button type="button" data-action="set-dcdc-mode" data-dcdc-mode="short_high" aria-pressed="' + (m === 'short_high' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs font-bold ' +
      (m === 'short_high' ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">⚠ Thông thẳng 52V</button>' +
      '  </div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 245" class="w-full h-auto block" role="img" aria-label="Sơ đồ điện từ bình 48V/60V qua bộ đổi nguồn 12V ra đèn, còi và xi nhan">' +
      '      <title>Sơ đồ hệ thống hạ áp 12V</title>' +
      '      <defs>' +
      '        <marker id="arr-dcdc-in" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444"></path></marker>' +
      '        <marker id="arr-dcdc-out" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="' + outColor + '"></path></marker>' +
      '      </defs>' +

      // Left: Battery + Key
      '      <rect x="20" y="64" width="128" height="114" rx="14" class="fill-white dark:fill-vscode-surface stroke-red-500" stroke-width="3"></rect>' +
      '      <text x="84" y="102" text-anchor="middle" class="fill-slate-800 dark:fill-white font-extrabold" font-size="14">BỘ BÌNH</text>' +
      '      <text x="84" y="126" text-anchor="middle" class="fill-red-600 dark:fill-red-400 font-mono font-extrabold" font-size="16">48V / 60V</text>' +
      '      <text x="84" y="154" text-anchor="middle" class="fill-slate-500 dark:fill-slate-400 font-bold" font-size="11">(Sau ổ khóa ON)</text>' +

      // Input wire (Red 48-60V + Black GND)
      '      <line x1="148" y1="98" x2="226" y2="98" stroke="' + esc(dcRed.hex) + '" stroke-width="5" marker-end="url(#arr-dcdc-in)"></line>' +
      '      <text x="188" y="88" text-anchor="middle" class="fill-red-600 dark:fill-red-400 font-bold" font-size="11">Dây Đỏ</text>' +
      '      <line x1="148" y1="148" x2="232" y2="148" class="stroke-slate-900 dark:stroke-slate-200" stroke-width="4"></line>' +
      '      <text x="188" y="166" text-anchor="middle" class="fill-slate-700 dark:fill-slate-300 font-bold" font-size="11">Dây Đen (−)</text>' +

      // Center: DC-DC Converter Box
      '      <rect x="232" y="54" width="166" height="134" rx="16" class="fill-amber-100 dark:fill-amber-950/60 stroke-amber-500" stroke-width="3.5"></rect>' +
      '      <text x="315" y="88" text-anchor="middle" class="fill-amber-900 dark:fill-amber-200 font-extrabold" font-size="14">BỘ ĐỔI NGUỒN</text>' +
      '      <text x="315" y="108" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 font-mono font-bold" font-size="12">DC-DC (3 DÂY)</text>' +
      '      <rect x="248" y="124" width="134" height="44" rx="8" class="fill-white dark:fill-vscode-surface stroke-slate-300 dark:stroke-vscode-border" stroke-width="1.5"></rect>' +
      '      <text x="315" y="143" text-anchor="middle" class="fill-slate-600 dark:fill-slate-300 font-bold" font-size="10">Ra dây Vàng (' + esc(dcYellow.normalSpec) + '):</text>' +
      '      <text x="315" y="160" text-anchor="middle" fill="' + outColor + '" class="font-mono font-extrabold" font-size="13">' + outText + '</text>' +

      // Output wire branching to Lights, Horn, Signals
      '      <path d="M 398 120 L 444 120 L 444 48 L 486 48" fill="none" stroke="' + outColor + '" stroke-width="5" marker-end="url(#arr-dcdc-out)"></path>' +
      '      <path d="M 398 120 L 486 120" fill="none" stroke="' + outColor + '" stroke-width="5" marker-end="url(#arr-dcdc-out)"></path>' +
      '      <path d="M 444 120 L 444 192 L 486 192" fill="none" stroke="' + outColor + '" stroke-width="5" marker-end="url(#arr-dcdc-out)"></path>' +
      '      <text x="424" y="110" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 font-extrabold" font-size="11">Vàng</text>' +

      // Right 3 loads
      '      <rect x="492" y="22" width="128" height="52" rx="11" class="' + loadFill + '" stroke-width="2.5"></rect>' +
      '      <text x="556" y="45" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">ĐÈN PHA / HẬU</text>' +
      '      <text x="556" y="63" text-anchor="middle" class="fill-slate-600 dark:fill-slate-300 font-bold" font-size="11">' + loadStatus + '</text>' +

      '      <rect x="492" y="94" width="128" height="52" rx="11" class="' + loadFill + '" stroke-width="2.5"></rect>' +
      '      <text x="556" y="117" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">CÒI XE (12V)</text>' +
      '      <text x="556" y="135" text-anchor="middle" class="fill-slate-600 dark:fill-slate-300 font-bold" font-size="11">' + loadStatus + '</text>' +

      '      <rect x="492" y="166" width="128" height="52" rx="11" class="' + loadFill + '" stroke-width="2.5"></rect>' +
      '      <text x="556" y="189" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">XI NHAN + CHỚP</text>' +
      '      <text x="556" y="207" text-anchor="middle" class="fill-slate-600 dark:fill-slate-300 font-bold" font-size="11">' + loadStatus + '</text>' +
      '    </svg>' +
      '  </div>' +
      '</section>'
    );
  }

  // =========================================================================
  // BÀI 7) BATTERY LOAD TEST SVG (50V Green No-Load vs 39V Red Under Load + Lithium BMS)
  // =========================================================================
  function buildLoadTestHtml(underLoad) {
    var cells = underLoad
      ? [
          { name: 'Bình 1', v: '11.4V', pct: 80, bad: false },
          { name: 'Bình 2', v: '11.2V', pct: 76, bad: false },
          { name: 'Bình 3', v: '7.4V',  pct: 22, bad: true  },
          { name: 'Bình 4', v: '9.0V',  pct: 42, bad: true  }
        ]
      : [
          { name: 'Bình 1', v: '12.6V', pct: 92, bad: false },
          { name: 'Bình 2', v: '12.6V', pct: 92, bad: false },
          { name: 'Bình 3', v: '12.4V', pct: 88, bad: false },
          { name: 'Bình 4', v: '12.6V', pct: 92, bad: false }
        ];

    var totalV = underLoad ? '39.0 V' : '50.2 V';

    var barsSvg = cells
      .map(function (c, i) {
        var x = 28 + i * 90;
        var h = Math.round((c.pct / 100) * 84);
        var y = 166 - h;
        return (
          '<rect x="' + x + '" y="76" width="74" height="96" rx="10" class="fill-white dark:fill-vscode-surface stroke-slate-400 dark:stroke-vscode-border" stroke-width="2"></rect>' +
          '<rect x="' + (x + 8) + '" y="' + y + '" width="58" height="' + h + '" rx="6" class="' + (c.bad ? 'fill-red-500' : 'fill-emerald-500') + '"></rect>' +
          '<text x="' + (x + 37) + '" y="68" text-anchor="middle" class="fill-slate-700 dark:fill-slate-200 font-bold" font-size="12">' + c.name + '</text>' +
          '<text x="' + (x + 37) + '" y="192" text-anchor="middle" class="' + (c.bad ? 'fill-red-600 dark:fill-red-400 font-extrabold' : 'fill-emerald-700 dark:fill-emerald-400 font-bold') + ' font-mono" font-size="14">' + c.v + '</text>' +
          (c.bad ? '<text x="' + (x + 37) + '" y="210" text-anchor="middle" class="fill-red-600 dark:fill-red-400 font-extrabold" font-size="11">CHAI!</text>' : '')
        );
      })
      .join('');

    return (
      '<section aria-labelledby="load-svg-heading" class="rounded-2xl border-2 border-red-400 dark:border-red-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="battery-warning" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="load-svg-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Mô phỏng bẫy đo không tải vs Đo có tải thực tế</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Bấm nút "Thử kéo ga tải nặng" để thấy bộ bình 50V sập áp lộ bình chai ngay lập tức!</p>' +
      '    </div>' +
      '  </div>' +

      '  <div role="alert" class="rounded-xl border-2 border-amber-500 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/50 p-3.5 text-base text-amber-950 dark:text-amber-100 space-y-1 leading-relaxed">' +
      '    <p class="font-extrabold text-amber-900 dark:text-amber-300">⚠ Cảnh báo an toàn trước khi đo Pin Lithium / LFP &amp; Mạch BMS:</p>' +
      '    <p><strong>1.</strong> Không chạm chập 2 cực (dòng xả rất lớn) • <strong>2.</strong> Cấm cắm sạc ắc quy chì cho Pin Lithium • <strong>3.</strong> Đo ngoài giắc ra 0V có thể do BMS đang khóa bảo vệ — không vội phán chết cell!</p>' +
      '  </div>' +

      '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
      '    <button type="button" data-action="set-load-state" data-under-load="0" aria-pressed="' + (!underLoad ? 'true' : 'false') + '" ' +
      '      class="min-h-[52px] px-4 rounded-xl border-2 font-extrabold text-sm transition-colors ' +
      (!underLoad ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">Đo đứng yên (Không tải • 50.2V)</button>' +
      '    <button type="button" data-action="set-load-state" data-under-load="1" aria-pressed="' + (underLoad ? 'true' : 'false') + '" ' +
      '      class="min-h-[52px] px-4 rounded-xl border-2 font-extrabold text-sm transition-colors ' +
      (underLoad ? 'bg-red-600 text-white border-red-600 shadow-sm' : 'bg-slate-50 dark:bg-vscode-bg text-slate-800 dark:text-slate-100 border-red-400 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-950/30') +
      '">⚡ Thử kéo ga tải nặng!</button>' +
      '  </div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 230" class="w-full h-auto block" role="img" aria-label="So sánh đo ắc quy không tải 50V và có tải tụt xuống 39V">' +
      '      <title>Mô phỏng đo tải ắc quy 48V</title>' +
      '      <text x="200" y="34" text-anchor="middle" class="fill-slate-800 dark:fill-slate-100 font-extrabold" font-size="14">' + (underLoad ? 'ĐANG KÉO GA + RÀ PHANH (ĂN DÒNG 20A)' : 'XE ĐỨNG YÊN (CHƯA KÉO TẢI — DỄ BỊ LỪA!)') + '</text>' +
      barsSvg +
      // Right VOM box
      '      <rect x="404" y="34" width="212" height="168" rx="16" class="fill-slate-800 dark:fill-[#222730] stroke-' + (underLoad ? 'red-500' : 'emerald-500') + '" stroke-width="4"></rect>' +
      '      <text x="510" y="58" text-anchor="middle" class="fill-slate-300 font-mono font-bold" font-size="12">VOM TỔNG (DC 200V)</text>' +
      '      <rect x="422" y="70" width="176" height="68" rx="10" class="' + (underLoad ? 'fill-red-100 dark:fill-red-950' : 'fill-emerald-100 dark:fill-emerald-950') + '"></rect>' +
      '      <text x="510" y="118" text-anchor="middle" class="' + (underLoad ? 'fill-red-700 dark:fill-red-300' : 'fill-emerald-800 dark:fill-emerald-300') + ' font-mono font-extrabold" font-size="36">' + totalV + '</text>' +
      '      <text x="510" y="162" text-anchor="middle" class="' + (underLoad ? 'fill-red-400' : 'fill-emerald-400') + ' font-extrabold" font-size="13">' + (underLoad ? '✕ TỤT DƯỚI 42V → TẮT XE!' : '✓ NHÌN TƯỞNG KHỎE (ÁP ẢO)') + '</text>' +
      '      <text x="510" y="182" text-anchor="middle" class="fill-slate-300 font-semibold" font-size="11">' + (underLoad ? 'Lộ rõ Bình 3 & 4 bị chai!' : 'Bấm nút kéo ga để thử tải!') + '</text>' +
      '    </svg>' +
      '  </div>' +
      '</section>'
    );
  }

  // =========================================================================
  // BÀI 8) INTERACTIVE 6-STEP UNIVERSAL IC WIRING SVG
  // =========================================================================
  function buildIcStepsHtml(stepNum) {
    var cur = IC_STEPS.find(function (s) { return s.step === stepNum; }) || IC_STEPS[0];
    var hl = function (group) {
      return cur.wireGroup === group ? 'opacity-100' : 'opacity-20';
    };
    var sw = function (group) {
      return cur.wireGroup === group ? '6' : '3';
    };

    var stepBtns = IC_STEPS.map(function (s) {
      var active = s.step === cur.step;
      return (
        '<button type="button" data-action="select-ic-step" data-ic-step="' + s.step + '" aria-pressed="' + (active ? 'true' : 'false') + '" ' +
        'class="min-h-[48px] px-2.5 py-1.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ' +
        (active
          ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
          : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border hover:border-sky-500') +
        '"><span>B' + s.step + ': ' + esc(s.short) + '</span></button>'
      );
    }).join('');

    return (
      '<section aria-labelledby="ic-steps-heading" class="rounded-2xl border-2 border-emerald-400 dark:border-emerald-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="cpu" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="ic-steps-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Sơ đồ 6 bước đấu IC đa năng an toàn</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Bấm lần lượt từ B1 đến B6 để làm nổi bật đúng cụm dây cần cắm theo thứ tự</p>' +
      '    </div>' +
      '  </div>' +

      '  <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">' + stepBtns + '</div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 275" class="w-full h-auto block" role="img" aria-label="Hình cục IC đa năng với 6 cụm dây theo thứ tự lắp đặt">' +
      '      <title>Thứ tự 6 bước đấu dây IC đa năng</title>' +
      // Center Aluminum IC Body
      '      <rect x="220" y="64" width="200" height="148" rx="16" class="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-300" stroke-width="3"></rect>' +
      '      <line x1="234" y1="84" x2="406" y2="84" class="stroke-slate-400 dark:stroke-slate-600" stroke-width="3"></line>' +
      '      <line x1="234" y1="192" x2="406" y2="192" class="stroke-slate-400 dark:stroke-slate-600" stroke-width="3"></line>' +
      '      <text x="320" y="132" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="18">IC ĐA NĂNG</text>' +
      '      <text x="320" y="156" text-anchor="middle" class="fill-sky-700 dark:fill-sky-300 font-mono font-bold" font-size="13">Bước đang chọn: #' + cur.step + '</text>' +

      // 1) Main Power (Top-Left)
      '      <g class="transition-opacity duration-200 ' + hl('power') + '">' +
      '        <path d="M 220 88 L 46 88" fill="none" stroke="#ef4444" stroke-width="' + sw('power') + '"></path>' +
      '        <path d="M 220 104 L 46 104" fill="none" class="stroke-slate-900 dark:stroke-slate-100" stroke-width="' + sw('power') + '"></path>' +
      '        <rect x="14" y="42" width="174" height="34" rx="8" class="fill-red-600"></rect>' +
      '        <text x="101" y="64" text-anchor="middle" class="fill-white font-extrabold" font-size="12">1. NGUỒN ĐỎ(+) / ĐEN(−)</text>' +
      '      </g>' +

      // 2) Ignition (Mid-Left)
      '      <g class="transition-opacity duration-200 ' + hl('ignition') + '">' +
      '        <path d="M 220 144 L 46 144" fill="none" stroke="#f97316" stroke-width="' + sw('ignition') + '"></path>' +
      '        <rect x="14" y="152" width="174" height="32" rx="8" class="fill-orange-600"></rect>' +
      '        <text x="101" y="173" text-anchor="middle" class="fill-white font-extrabold" font-size="12">2. DÂY SAU KHÓA</text>' +
      '      </g>' +

      // 3) 3-Phase (Bottom-Left)
      '      <g class="transition-opacity duration-200 ' + hl('phase') + '">' +
      '        <path d="M 220 190 L 130 222 L 46 222" fill="none" stroke="#eab308" stroke-width="' + sw('phase') + '"></path>' +
      '        <path d="M 220 198 L 130 234 L 46 234" fill="none" stroke="#22c55e" stroke-width="' + sw('phase') + '"></path>' +
      '        <path d="M 220 206 L 130 246 L 46 246" fill="none" stroke="#3b82f6" stroke-width="' + sw('phase') + '"></path>' +
      '        <rect x="14" y="200" width="144" height="32" rx="8" class="fill-amber-600"></rect>' +
      '        <text x="86" y="220" text-anchor="middle" class="fill-white font-extrabold" font-size="12">3. 3 DÂY PHA TO</text>' +
      '      </g>' +

      // 4) Throttle (Top-Right)
      '      <g class="transition-opacity duration-200 ' + hl('throttle') + '">' +
      '        <path d="M 420 84 L 594 84" fill="none" stroke="#ef4444" stroke-width="3"></path>' +
      '        <path d="M 420 94 L 594 94" fill="none" class="stroke-slate-900 dark:stroke-slate-100" stroke-width="3"></path>' +
      '        <path d="M 420 104 L 594 104" fill="none" stroke="#22c55e" stroke-width="' + sw('throttle') + '"></path>' +
      '        <rect x="452" y="40" width="174" height="34" rx="8" class="fill-emerald-600"></rect>' +
      '        <text x="539" y="62" text-anchor="middle" class="fill-white font-extrabold" font-size="12">4. TAY GA 3 DÂY</text>' +
      '      </g>' +

      // 5) Self-Learning (Mid-Right)
      '      <g class="transition-opacity duration-200 ' + hl('learning') + '">' +
      '        <path d="M 420 138 L 548 138 Q 574 138 574 148 Q 574 158 548 158 L 420 158" fill="none" class="stroke-sky-500 dark:stroke-white" stroke-width="' + sw('learning') + '" stroke-dasharray="8 4"></path>' +
      '        <rect x="452" y="164" width="174" height="34" rx="8" class="fill-sky-600"></rect>' +
      '        <text x="539" y="186" text-anchor="middle" class="fill-white font-extrabold" font-size="11">5. 2 DÂY TRẮNG HỌC LỆNH</text>' +
      '      </g>' +

      // 6) Hall & Accessories (Bottom-Right)
      '      <g class="transition-opacity duration-200 ' + hl('hall') + '">' +
      '        <path d="M 420 198 L 510 232 L 594 232" fill="none" stroke="#a855f7" stroke-width="' + sw('hall') + '"></path>' +
      '        <rect x="444" y="214" width="182" height="36" rx="8" class="fill-violet-600"></rect>' +
      '        <text x="535" y="236" text-anchor="middle" class="fill-white font-extrabold" font-size="11">6. 5 DÂY HALL &amp; PHỤ KIỆN</text>' +
      '      </g>' +
      '    </svg>' +
      '  </div>' +

      '  <div aria-live="polite" class="rounded-xl border-2 border-sky-400 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/35 p-4 space-y-2.5">' +
      (cur.danger
        ? '<p role="alert" class="text-base font-extrabold text-red-900 dark:text-red-200 bg-red-100 dark:bg-red-950/60 border-2 border-red-500 dark:border-red-600 rounded-xl p-3">⚠ Cảnh báo trước khi làm: ' + esc(cur.danger) + '</p>'
        : '') +
      '    <p class="text-base font-extrabold text-slate-900 dark:text-white">' + esc(cur.title) + '</p>' +
      '    <p class="text-base text-slate-800 dark:text-slate-100 leading-relaxed">' + esc(cur.detail) + '</p>' +
      '  </div>' +
      '</section>'
    );
  }

  // =========================================================================
  // BÀI 9) WIRE JOINT COMPARISON SVG (Xoắn tay lỏng lẻo vs Bấm cốt / Hàn thiếc)
  // =========================================================================
  function buildWireJointHtml(goodMethod) {
    var method = goodMethod === 'crimp' ? 'crimp' : 'solder';

    return (
      '<section aria-labelledby="joint-svg-heading" class="rounded-2xl border-2 border-emerald-400 dark:border-emerald-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="flame" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="joint-svg-heading" class="text-base font-extrabold text-slate-900 dark:text-white">So sánh nối dây chịu tải cao (Chống mô-ve cháy giắc)</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Xem sự khác biệt giữa cách làm ẩu gây cháy xe và cách làm chuẩn xưởng</p>' +
      '    </div>' +
      '  </div>' +

      '  <div class="grid grid-cols-2 gap-2">' +
      '    <button type="button" data-action="set-joint-method" data-joint-method="solder" aria-pressed="' + (method === 'solder' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs sm:text-sm font-bold ' +
      (method === 'solder' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">✓ Chuẩn: Hàn thiếc + Gen nhiệt</button>' +
      '    <button type="button" data-action="set-joint-method" data-joint-method="crimp" aria-pressed="' + (method === 'crimp' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs sm:text-sm font-bold ' +
      (method === 'crimp' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">✓ Chuẩn: Bấm đầu cốt đồng</button>' +
      '  </div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 270" class="w-full h-auto block" role="img" aria-label="So sánh nối dây xoắn tay gây cháy mô-ve và nối dây hàn thiếc hoặc bấm đầu cốt chuẩn xưởng">' +
      '      <title>So sánh kỹ thuật nối dây chịu tải cao</title>' +
      // TOP PANEL: WRONG (Loose Hand Twist)
      '      <rect x="16" y="14" width="608" height="114" rx="14" class="fill-red-50 dark:fill-red-950/35 stroke-red-500" stroke-width="2.5"></rect>' +
      '      <text x="34" y="40" class="fill-red-700 dark:fill-red-300 font-extrabold" font-size="14">✕ SAI (CẤM): Xoắn tay lỏng lẻo + quấn băng keo mỏng</text>' +
      // Left & right thick wire insulation
      '      <rect x="44" y="64" width="166" height="24" rx="6" class="fill-red-600"></rect>' +
      '      <rect x="430" y="64" width="166" height="24" rx="6" class="fill-red-600"></rect>' +
      // Loose messy copper strands with heat glow
      '      <ellipse cx="320" cy="76" rx="76" ry="26" class="fill-orange-500/35"></ellipse>' +
      '      <path d="M 210 72 Q 250 56 290 80 Q 330 58 370 82 Q 400 64 430 74" fill="none" stroke="#d97706" stroke-width="4"></path>' +
      '      <path d="M 210 80 Q 260 92 310 66 Q 360 90 430 80" fill="none" stroke="#b45309" stroke-width="3.5"></path>' +
      '      <polygon points="318,46 310,64 322,64 314,82 332,60 320,60" class="fill-amber-400 stroke-red-600" stroke-width="1.2"></polygon>' +
      '      <text x="320" y="114" text-anchor="middle" class="fill-red-700 dark:fill-red-300 font-bold" font-size="12">Lỏng tiếp xúc (Mô-ve) → Nóng đỏ khi leo dốc → Chảy nhựa chập cháy xe!</text>' +

      // BOTTOM PANEL: RIGHT (Solder + Heat Shrink OR Copper Crimp)
      '      <rect x="16" y="142" width="608" height="114" rx="14" class="fill-emerald-50 dark:fill-emerald-950/35 stroke-emerald-500" stroke-width="2.5"></rect>' +
      '      <text x="34" y="168" class="fill-emerald-800 dark:fill-emerald-300 font-extrabold" font-size="14">' +
      (method === 'solder'
        ? '✓ CHUẨN XƯỞNG: Xoắn chặt 1.5cm + Hàn thiếc ngấu + 2 lớp Gen co nhiệt'
        : '✓ CHUẨN XƯỞNG: Ép đầu cốt đồng bằng kìm bấm cốt + Siết hộp chia pha') +
      '</text>' +
      '      <rect x="44" y="192" width="166" height="24" rx="6" class="fill-red-600"></rect>' +
      '      <rect x="430" y="192" width="166" height="24" rx="6" class="fill-red-600"></rect>' +
      (method === 'solder'
        ? // Soldered smooth silver core + translucent heat-shrink tube overlay
          '<rect x="210" y="194" width="220" height="20" rx="4" class="fill-slate-300 dark:fill-slate-400 stroke-slate-600" stroke-width="2"></rect>' +
          '<rect x="190" y="186" width="260" height="36" rx="10" class="fill-emerald-600/30 stroke-emerald-600 dark:stroke-emerald-400" stroke-width="3" stroke-dasharray="8 4"></rect>' +
          '<text x="320" y="209" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="12">HÀN THIẾC NGẤU + GEN CO NHIỆT KÍN NƯỚC</text>'
        : // Copper lug crimp barrel + bolt
          '<rect x="210" y="190" width="90" height="28" rx="5" class="fill-amber-500 stroke-amber-800" stroke-width="2"></rect>' +
          '<rect x="340" y="190" width="90" height="28" rx="5" class="fill-amber-500 stroke-amber-800" stroke-width="2"></rect>' +
          '<circle cx="320" cy="204" r="18" class="fill-slate-300 dark:fill-slate-500 stroke-slate-800" stroke-width="3"></circle>' +
          '<circle cx="320" cy="204" r="7" class="fill-slate-700"></circle>' +
          '<text x="320" y="242" text-anchor="middle" class="fill-emerald-800 dark:fill-emerald-300 font-bold" font-size="12">Cốt đồng bấm chặt + Ốc siết cứng trong hộp chia sứ chịu nhiệt!</text>') +
      (method === 'solder'
        ? '<text x="320" y="242" text-anchor="middle" class="fill-emerald-800 dark:fill-emerald-300 font-bold" font-size="12">Điện trở tiếp xúc ~0Ω • Mát rượi ở dòng 40A • Chống nước mưa tuyệt đối!</text>'
        : '') +
      '    </svg>' +
      '  </div>' +
      '</section>'
    );
  }

  // =========================================================================
  // BÀI 10) REAR WHEEL AXLE SAFETY SVG + 4 COMMON ERROR SYMBOLS TABLE
  // =========================================================================
  function buildRearWheelHtml(st) {
    var safeMode = st.installOk !== false;
    var dashErrors = getDashErrorsFromData();
    var activeErr = dashErrors.find(function (e) { return e.id === st.errId; }) || dashErrors[0];

    var errButtons = dashErrors.map(function (err) {
      var isSel = err.id === activeErr.id;
      return (
        '<button type="button" data-action="select-dash-err" data-err-id="' + esc(err.id) + '" aria-pressed="' + (isSel ? 'true' : 'false') + '" ' +
        'class="min-h-[52px] p-2.5 rounded-xl border-2 text-left flex items-center gap-2.5 transition-colors ' +
        (isSel
          ? 'bg-sky-700 text-white border-sky-700 shadow-sm'
          : 'bg-slate-50 dark:bg-vscode-bg text-slate-800 dark:text-slate-100 border-slate-300 dark:border-vscode-border hover:border-sky-500') +
        '">' +
        '  <span class="w-9 h-9 rounded-lg font-mono font-extrabold text-xs flex items-center justify-center shrink-0 ' +
        (isSel ? 'bg-white text-sky-700' : 'bg-slate-800 text-amber-300') +
        '">' + esc(err.symbol) + '</span>' +
        '  <span class="text-xs font-bold leading-tight">' + esc(err.label) + '</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<section aria-labelledby="rear-wheel-heading" class="rounded-2xl border-2 border-emerald-400 dark:border-emerald-700 bg-white dark:bg-vscode-surface p-4 shadow-sm space-y-4">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-400 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="alert-octagon" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="rear-wheel-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Điểm nguy hiểm dễ đứt dây pha ở trục bánh sau</h3>' +
      '      <p class="text-xs text-slate-600 dark:text-slate-400">Quan sát vị trí mũi tên đỏ, long-đền chống xoay và chiều dây thoát nước</p>' +
      '    </div>' +
      '  </div>' +

      '  <div class="grid grid-cols-2 gap-2">' +
      '    <button type="button" data-action="set-axle-mode" data-axle-ok="1" aria-pressed="' + (safeMode ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs sm:text-sm font-bold ' +
      (safeMode ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">✓ Lắp chuẩn (Đủ long-đền)</button>' +
      '    <button type="button" data-action="set-axle-mode" data-axle-ok="0" aria-pressed="' + (!safeMode ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs sm:text-sm font-bold ' +
      (!safeMode ? 'bg-red-600 text-white border-red-600' : 'bg-slate-50 dark:bg-vscode-bg text-slate-700 dark:text-slate-200 border-slate-300 dark:border-vscode-border') +
      '">✕ Thiếu long-đền chống xoay</button>' +
      '  </div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-vscode-border bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 250" class="w-full h-auto block" role="img" aria-label="Sơ đồ trục bánh sau chỉ mũi tên đỏ vào vị trí dây pha đi ra khỏi cốt trục">' +
      '      <title>An toàn trục bánh sau và dây pha</title>' +
      '      <defs>' +
      '        <marker id="arr-red-axle" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444"></path></marker>' +
      '      </defs>' +

      // Rear Wheel Hub background
      '      <circle cx="195" cy="126" r="102" class="fill-none stroke-slate-500/40 dark:stroke-slate-600" stroke-width="18"></circle>' +
      '      <circle cx="195" cy="126" r="68" class="fill-slate-200 dark:fill-slate-800 stroke-slate-500" stroke-width="3"></circle>' +

      // Rear Fork Swingarm dropout slot
      '      <path d="M 160 102 L 420 96 L 420 144 L 160 150 Q 138 126 160 102 Z" class="fill-slate-300 dark:fill-slate-700 stroke-slate-600 dark:stroke-slate-400" stroke-width="2.5"></path>' +
      // Anti-rotation Torque Washer (highlighted green when safe, dashed missing red when unsafe)
      (safeMode
        ? '<rect x="172" y="103" width="46" height="46" rx="8" class="fill-emerald-500/80 stroke-white" stroke-width="2.5"></rect>' +
          '<rect x="214" y="119" width="16" height="14" rx="3" class="fill-emerald-600 stroke-white" stroke-width="1.5"></rect>' +
          '<text x="315" y="72" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-400 font-extrabold" font-size="12">✓ Mấu long-đền gài khít rãnh càng</text>' +
          '<line x1="280" y1="80" x2="224" y2="116" stroke="#10b981" stroke-width="2.5"></line>'
        : '<rect x="172" y="103" width="46" height="46" rx="8" class="fill-red-500/25 stroke-red-500" stroke-width="2.5" stroke-dasharray="5 4"></rect>' +
          '<text x="335" y="72" text-anchor="middle" class="fill-red-600 dark:fill-red-400 font-extrabold" font-size="12">✕ THIẾU LONG-ĐỀN → TRỤC TỰ XOAY NGƯỢC!</text>') +

      // Axle Nut & Center Shaft
      '      <circle cx="195" cy="126" r="17" class="fill-slate-800 dark:fill-slate-200 stroke-slate-500" stroke-width="3"></circle>' +
      '      <circle cx="195" cy="126" r="7" class="fill-red-600"></circle>' +

      // Motor Phase Cable coming OUT of axle center
      (safeMode
        ? '<path d="M 195 126 C 215 190, 290 210, 355 170 C 405 140, 480 144, 600 144" fill="none" class="stroke-slate-900 dark:stroke-amber-400" stroke-width="8" stroke-linecap="round"></path>' +
          '<text x="305" y="218" text-anchor="middle" class="fill-sky-700 dark:fill-sky-300 font-bold" font-size="12">✓ Dây chúi xuống tạo cổ ngỗng thoát nước mưa</text>'
        : '<path d="M 195 126 C 228 112, 232 152, 184 156 C 154 152, 224 180, 274 166" fill="none" stroke="#ef4444" stroke-width="7" stroke-linecap="round" stroke-dasharray="10 6"></path>' +
          '<text x="348" y="218" text-anchor="middle" class="fill-red-600 dark:fill-red-400 font-extrabold" font-size="13">💥 XOẮN ĐỨT NÁT 8 SỢI DÂY SÁT CỔ TRỤC!</text>') +

      // BIG RED DANGER ARROW pointing right at the axle cable exit!
      '      <line x1="88" y1="42" x2="180" y2="114" stroke="#ef4444" stroke-width="5" marker-end="url(#arr-red-axle)"></line>' +
      '      <rect x="16" y="14" width="218" height="32" rx="8" class="fill-red-600"></rect>' +
      '      <text x="125" y="34" text-anchor="middle" class="fill-white font-extrabold" font-size="11">CỔ TRỤC RA DÂY PHA (DỄ ĐỨT!)</text>' +
      '    </svg>' +
      '  </div>' +

      // 4 Common Dashboard Error Symbols Table
      '  <div class="space-y-2.5 pt-2 border-t border-slate-200 dark:border-vscode-border">' +
      '    <h3 class="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">Bảng 4 ký hiệu lỗi hay gặp trên đồng hồ YADEA / VinFast (Bấm để xem):</h3>' +
      '    <div class="grid grid-cols-2 gap-2">' + errButtons + '</div>' +
      '    <div aria-live="polite" class="rounded-xl border border-slate-300 dark:border-vscode-border bg-slate-50 dark:bg-vscode-bg p-3.5 text-xs sm:text-sm space-y-1.5">' +
      '      <p class="font-extrabold text-slate-900 dark:text-white">[' + esc(activeErr.symbol) + '] ' + esc(activeErr.label) + '</p>' +
      '      <p class="text-slate-700 dark:text-slate-300"><strong class="text-amber-700 dark:text-amber-400">Ý nghĩa: </strong>' + esc(activeErr.meaning) + '</p>' +
      '      <p class="text-slate-800 dark:text-slate-200"><strong class="text-emerald-700 dark:text-emerald-400">Kiểm tra đầu tiên: </strong>' + esc(activeErr.action) + '</p>' +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  // =========================================================================
  // INTERACTIVE STATE & EVENT BINDERS
  // =========================================================================
  var bikeStates = {};
  var toolkitStates = {};
  var vomStates = {};
  var battStates = {};
  var throttleStates = {};
  var hallStates = {};
  var dcdcStates = {};
  var loadStates = {};
  var icStepStates = {};
  var jointStates = {};
  var wheelStates = {};

  function bindBikeMap(el, id) {
    if (el.dataset.bikeMapBound === '1') return;
    el.dataset.bikeMapBound = '1';
    var pick = function (hid) {
      if (!hid) return;
      bikeStates[id] = hid;
      el.innerHTML = buildBikeMapHtml(getHotspots(), hid);
      refreshIcons();
    };
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action="select-bike-hotspot"]');
      if (t) pick(t.getAttribute('data-hotspot-id'));
    });
    el.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target.closest('[data-action="select-bike-hotspot"]');
      if (t) { e.preventDefault(); pick(t.getAttribute('data-hotspot-id')); }
    });
  }

  function bindToolkit(el, id) {
    if (el.dataset.toolkitBound === '1') return;
    el.dataset.toolkitBound = '1';
    var pick = function (tid) {
      if (!tid) return;
      toolkitStates[id] = tid;
      el.innerHTML = buildToolkitHtml(tid);
      refreshIcons();
    };
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action="select-toolkit-item"]');
      if (t) pick(t.getAttribute('data-tool-id'));
    });
    el.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target.closest('[data-action="select-toolkit-item"]');
      if (t) { e.preventDefault(); pick(t.getAttribute('data-tool-id')); }
    });
  }

  function bindVomSimulator(el, id) {
    if (el.dataset.vomSimBound === '1') return;
    el.dataset.vomSimBound = '1';
    el.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action="switch-vom-mode"]');
      if (!btn) return;
      var nextMode = btn.getAttribute('data-vom-mode');
      if (!VOM_MODES[nextMode]) return;
      vomStates[id] = nextMode;
      updateVomSimulatorInPlace(el, nextMode);
    });
  }

  function bindBatteryWiring(el, id) {
    if (el.dataset.battSvgBound === '1') return;
    el.dataset.battSvgBound = '1';
    el.addEventListener('click', function (e) {
      var cntBtn = e.target.closest('[data-action="switch-batt-count"]');
      if (cntBtn) {
        battStates[id].count = parseInt(cntBtn.getAttribute('data-batt-count'), 10) === 5 ? 5 : 4;
        el.innerHTML = buildBatteryWiringHtml(battStates[id]);
        refreshIcons();
        return;
      }
      var hlBtn = e.target.closest('[data-action="switch-batt-highlight"]');
      if (hlBtn) {
        battStates[id].highlight = hlBtn.getAttribute('data-batt-mode') || 'all';
        el.innerHTML = buildBatteryWiringHtml(battStates[id]);
        refreshIcons();
      }
    });
  }

  function bindThrottleSim(el, id) {
    if (el.dataset.throttleSimBound === '1') return;
    el.dataset.throttleSimBound = '1';
    el.addEventListener('input', function (e) {
      if (e.target && e.target.getAttribute('data-action') === 'slide-throttle') {
        throttleStates[id].percent = parseInt(e.target.value, 10) || 0;
        updateThrottleInPlace(el, throttleStates[id]);
      }
    });
    el.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action="set-throttle-fault"]');
      if (!btn) return;
      throttleStates[id].fault = btn.getAttribute('data-fault') || 'none';
      el.innerHTML = buildThrottleSimHtml(throttleStates[id]);
      refreshIcons();
    });
  }

  function stopHallTimer(st) {
    if (st && st.timerId) {
      window.clearInterval(st.timerId);
      st.timerId = null;
    }
  }

  function bindHallSim(el, id) {
    if (el.dataset.hallSimBound === '1') return;
    el.dataset.hallSimBound = '1';
    el.addEventListener('click', function (e) {
      var st = hallStates[id];
      if (!st) return;

      if (e.target.closest('[data-action="spin-hall-step"]')) {
        st.stepIdx = (st.stepIdx + 1) % HALL_STEPS.length;
        st.totalAngle += 60;
        el.innerHTML = buildHallSimHtml(st);
        refreshIcons();
        return;
      }

      if (e.target.closest('[data-action="toggle-hall-auto"]')) {
        st.autoSpin = !st.autoSpin;
        stopHallTimer(st);
        if (st.autoSpin) {
          st.timerId = window.setInterval(function () {
            if (!document.body.contains(el)) {
              stopHallTimer(st);
              st.autoSpin = false;
              return;
            }
            st.stepIdx = (st.stepIdx + 1) % HALL_STEPS.length;
            st.totalAngle += 60;
            el.innerHTML = buildHallSimHtml(st);
            refreshIcons();
          }, 700);
        }
        el.innerHTML = buildHallSimHtml(st);
        refreshIcons();
        return;
      }

      if (e.target.closest('[data-action="toggle-hall-dead"]')) {
        st.deadYellow = !st.deadYellow;
        el.innerHTML = buildHallSimHtml(st);
        refreshIcons();
      }
    });
  }

  function bindConverter12v(el, id) {
    if (el.dataset.dcdcBound === '1') return;
    el.dataset.dcdcBound = '1';
    el.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action="set-dcdc-mode"]');
      if (!btn) return;
      dcdcStates[id] = btn.getAttribute('data-dcdc-mode') || 'ok';
      el.innerHTML = buildConverter12vHtml(dcdcStates[id]);
      refreshIcons();
    });
  }

  function bindLoadTest(el, id) {
    if (el.dataset.loadTestBound === '1') return;
    el.dataset.loadTestBound = '1';
    el.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action="set-load-state"]');
      if (!btn) return;
      loadStates[id] = btn.getAttribute('data-under-load') === '1';
      el.innerHTML = buildLoadTestHtml(loadStates[id]);
      refreshIcons();
    });
  }

  function bindIcSteps(el, id) {
    if (el.dataset.icStepsBound === '1') return;
    el.dataset.icStepsBound = '1';
    el.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action="select-ic-step"]');
      if (!btn) return;
      icStepStates[id] = parseInt(btn.getAttribute('data-ic-step'), 10) || 1;
      el.innerHTML = buildIcStepsHtml(icStepStates[id]);
      refreshIcons();
    });
  }

  function bindWireJoint(el, id) {
    if (el.dataset.jointBound === '1') return;
    el.dataset.jointBound = '1';
    el.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action="set-joint-method"]');
      if (!btn) return;
      jointStates[id] = btn.getAttribute('data-joint-method') || 'solder';
      el.innerHTML = buildWireJointHtml(jointStates[id]);
      refreshIcons();
    });
  }

  function bindRearWheel(el, id) {
    if (el.dataset.wheelBound === '1') return;
    el.dataset.wheelBound = '1';
    el.addEventListener('click', function (e) {
      var axleBtn = e.target.closest('[data-action="set-axle-mode"]');
      if (axleBtn) {
        wheelStates[id].installOk = axleBtn.getAttribute('data-axle-ok') === '1';
        el.innerHTML = buildRearWheelHtml(wheelStates[id]);
        refreshIcons();
        return;
      }
      var errBtn = e.target.closest('[data-action="select-dash-err"]');
      if (errBtn) {
        wheelStates[id].errId = errBtn.getAttribute('data-err-id') || 'err_p';
        el.innerHTML = buildRearWheelHtml(wheelStates[id]);
        refreshIcons();
      }
    });
  }

  // =========================================================================
  // PRIORITY (d): INTERACTIVE 3-PHASE JUNCTION BOX SVG (Data-driven from wiring_data.js)
  // =========================================================================
  var phaseBoxStates = {};

  function buildPhaseBoxHtml(mode) {
    var m = mode || 'unplug'; // 'unplug' | 'ohm_pairs' | 'ground_short'
    var pA = getWireFromCluster('ebike48', 'three_phase', 0, { colorName: 'Vàng to', hex: '#eab308', normalSpec: 'Thông đều với 2 pha còn lại (~0.5–1.5Ω)' });
    var pB = getWireFromCluster('ebike48', 'three_phase', 1, { colorName: 'Xanh lá to', hex: '#22c55e' });
    var pC = getWireFromCluster('ebike48', 'three_phase', 2, { colorName: 'Xanh dương to', hex: '#3b82f6' });

    var explain = m === 'unplug'
      ? {
          title: 'Bước 1 — Tách rời 3 dây pha phía IC (để thử bệnh đẩy nặng / khựng bánh)',
          text: 'Nới 3 ốc trên hộp chia, rút rời 3 đầu dây từ IC ra rồi quay tay bánh sau: nếu bánh quay NHẸ HẲN = chập MOSFET trong IC; nếu vẫn NẶNG KHỰNG = chập cuộn dây hoặc bó phanh bánh sau.'
        }
      : m === 'ohm_pairs'
      ? {
          title: 'Bước 2 — Đo 3 cặp dây pha đi xuống bánh sau (Thang Ω 200Ω)',
          text: 'Đo từng cặp (Vàng–Lá, Lá–Dương, Vàng–Dương) ở phía dây xuống bánh sau. Chuẩn: ' + pA.normalSpec + '. Nếu 1 cặp báo OL (đứt) là đứt dây pha.'
        }
      : {
          title: 'Bước 3 — Kiểm tra chạm vỏ trục bánh sau (Thang Ω 200Ω / Thông mạch)',
          text: 'Đặt Que Đen vào cốt trục sắt bánh sau, Que Đỏ chạm lần lượt 3 đầu dây pha. Chuẩn: OL / Không thông (cách điện tốt). Nếu kêu BÍP / 0Ω là cuộn dây đã cháy chạm vỏ!'
        };

    var icDetached = m !== 'ohm_pairs' ? true : true;
    var probeSvg = m === 'unplug'
      ? '<line x1="56" y1="68" x2="176" y2="68" stroke="' + esc(pA.hex) + '" stroke-width="7" stroke-dasharray="10 6" opacity="0.45"></line>' +
        '<line x1="56" y1="118" x2="176" y2="118" stroke="' + esc(pB.hex) + '" stroke-width="7" stroke-dasharray="10 6" opacity="0.45"></line>' +
        '<line x1="56" y1="168" x2="176" y2="168" stroke="' + esc(pC.hex) + '" stroke-width="7" stroke-dasharray="10 6" opacity="0.45"></line>' +
        '<rect x="148" y="34" width="84" height="162" rx="10" class="fill-red-600/15 stroke-red-500" stroke-width="2.5" stroke-dasharray="6 4"></rect>' +
        '<text x="190" y="24" text-anchor="middle" class="fill-red-600 dark:fill-red-400 font-extrabold" font-size="12">RÚT RỜI PHÍA IC!</text>'
      : m === 'ohm_pairs'
      ? '<circle cx="425" cy="68" r="10" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"></circle>' +
        '<text x="425" y="48" text-anchor="middle" class="fill-red-700 dark:fill-red-300 font-extrabold" font-size="12">Que ĐỎ</text>' +
        '<circle cx="425" cy="118" r="10" fill="#0f172a" stroke="#94a3b8" stroke-width="2.5"></circle>' +
        '<text x="425" y="144" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-extrabold" font-size="12">Que ĐEN</text>' +
        '<rect x="466" y="46" width="150" height="84" rx="12" class="fill-slate-800 stroke-amber-400" stroke-width="3"></rect>' +
        '<text x="541" y="76" text-anchor="middle" fill="#fbbf24" font-weight="800" font-size="13">Ω 200Ω</text>' +
        '<text x="541" y="100" text-anchor="middle" fill="#34d399" font-weight="800" font-size="14">3 cặp đều nhau</text>' +
        '<text x="541" y="120" text-anchor="middle" fill="#cbd5e1" font-weight="700" font-size="11">(Đo 3 cặp xuống bánh)</text>'
      : '<circle cx="425" cy="68" r="10" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"></circle>' +
        '<text x="425" y="48" text-anchor="middle" class="fill-red-700 dark:fill-red-300 font-extrabold" font-size="12">Que ĐỎ (Pha)</text>' +
        '<rect x="466" y="138" width="150" height="58" rx="10" class="fill-slate-300 dark:fill-slate-700 stroke-slate-500" stroke-width="2.5"></rect>' +
        '<text x="541" y="164" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">TRỤC SẮT BÁNH</text>' +
        '<text x="541" y="184" text-anchor="middle" class="fill-slate-700 dark:fill-slate-200 font-bold" font-size="11">Đặt Que ĐEN (COM)</text>' +
        '<rect x="466" y="42" width="150" height="74" rx="12" class="fill-slate-800 stroke-emerald-400" stroke-width="3"></rect>' +
        '<text x="541" y="70" text-anchor="middle" fill="#34d399" font-weight="800" font-size="14">Chuẩn: OL</text>' +
        '<text x="541" y="94" text-anchor="middle" fill="#e2e8f0" font-weight="700" font-size="11">Không thông ra vỏ!</text>';

    return (
      '<section aria-labelledby="phase-box-heading" class="rounded-2xl border-2 border-amber-400 dark:border-amber-600 bg-white dark:bg-[#111C33]/90 p-4 shadow-sm space-y-3.5">' +
      renderSchematicBadge() +
      '  <div class="flex items-center gap-2.5">' +
      '    <span class="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">' +
      '      <i data-lucide="boxes" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </span>' +
      '    <div>' +
      '      <h3 id="phase-box-heading" class="text-base font-extrabold text-slate-900 dark:text-white">Sơ đồ Hộp chia 3 dây pha động cơ (3 ốc siết cốt)</h3>' +
      '      <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300">Màu dây &amp; thông số đọc trực tiếp từ <code class="font-mono">wiring_data.js</code></p>' +
      '    </div>' +
      '  </div>' +

      '  <div role="alert" class="rounded-xl border-2 border-red-500 dark:border-red-600 bg-red-50 dark:bg-red-950/50 p-3.5 text-base font-bold text-red-950 dark:text-red-100 leading-relaxed">' +
      '    ⚠ An toàn bắt buộc: TẮT CB tổng (OFF) trước khi mở nắp hộp chia pha hoặc vặn đồng hồ sang thang Ω!' +
      '  </div>' +

      '  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
      '    <button type="button" data-action="set-phasebox-mode" data-pb-mode="unplug" aria-pressed="' + (m === 'unplug' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs sm:text-sm font-bold ' +
      (m === 'unplug' ? 'bg-sky-700 text-white border-sky-700' : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25') +
      '">1. Tách pha thử IC</button>' +
      '    <button type="button" data-action="set-phasebox-mode" data-pb-mode="ohm_pairs" aria-pressed="' + (m === 'ohm_pairs' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs sm:text-sm font-bold ' +
      (m === 'ohm_pairs' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25') +
      '">2. Đo 3 cặp pha (Ω)</button>' +
      '    <button type="button" data-action="set-phasebox-mode" data-pb-mode="ground_short" aria-pressed="' + (m === 'ground_short' ? 'true' : 'false') + '" ' +
      '      class="min-h-[48px] px-3 rounded-xl border text-xs sm:text-sm font-bold ' +
      (m === 'ground_short' ? 'bg-amber-700 text-white border-amber-700' : 'bg-slate-50 dark:bg-[#0B1120] text-slate-800 dark:text-slate-100 border-slate-300 dark:border-cyan-500/25') +
      '">3. Đo chạm vỏ trục</button>' +
      '  </div>' +

      '  <div class="rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-slate-100 dark:bg-[#080E1A] p-2 overflow-hidden">' +
      '    <svg viewBox="0 0 640 225" class="w-full h-auto block" role="img" aria-label="Sơ đồ hộp chia 3 dây pha Vàng, Xanh lá, Xanh dương với 3 ốc siết đầu cốt">' +
      '      <title>Hộp chia 3 dây pha động cơ</title>' +
      // Left: IC box
      '      <rect x="16" y="42" width="96" height="150" rx="12" class="fill-slate-200 dark:fill-slate-800 stroke-slate-500" stroke-width="2.5"></rect>' +
      '      <text x="64" y="114" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="14">IC ĐIỀU TỐC</text>' +
      '      <text x="64" y="136" text-anchor="middle" class="fill-slate-600 dark:fill-slate-300 font-bold" font-size="11">(3 dây pha)</text>' +
      // Center: 3-Terminal Ceramic/Plastic Phase Junction Box
      '      <rect x="242" y="34" width="118" height="168" rx="14" class="fill-amber-100 dark:fill-amber-950/60 stroke-amber-600" stroke-width="3"></rect>' +
      '      <text x="301" y="24" text-anchor="middle" class="fill-amber-800 dark:fill-amber-300 font-extrabold" font-size="12">HỘP CHIA 3 PHA</text>' +
      // 3 screw terminals + dividers
      '      <line x1="252" y1="92" x2="350" y2="92" class="stroke-amber-500/60" stroke-width="2"></line>' +
      '      <line x1="252" y1="142" x2="350" y2="142" class="stroke-amber-500/60" stroke-width="2"></line>' +
      '      <circle cx="301" cy="68" r="13" fill="' + esc(pA.hex) + '" stroke="#0f172a" stroke-width="2.5"></circle>' +
      '      <circle cx="301" cy="118" r="13" fill="' + esc(pB.hex) + '" stroke="#0f172a" stroke-width="2.5"></circle>' +
      '      <circle cx="301" cy="168" r="13" fill="' + esc(pC.hex) + '" stroke="#0f172a" stroke-width="2.5"></circle>' +
      '      <text x="301" y="72" text-anchor="middle" fill="#0f172a" font-weight="800" font-size="11">A</text>' +
      '      <text x="301" y="122" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="11">B</text>' +
      '      <text x="301" y="172" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="11">C</text>' +
      // Motor wires going right from junction box
      '      <line x1="314" y1="68" x2="452" y2="68" stroke="' + esc(pA.hex) + '" stroke-width="7"></line>' +
      '      <line x1="314" y1="118" x2="452" y2="118" stroke="' + esc(pB.hex) + '" stroke-width="7"></line>' +
      '      <line x1="314" y1="168" x2="452" y2="168" stroke="' + esc(pC.hex) + '" stroke-width="7"></line>' +
      '      <text x="394" y="206" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-extrabold" font-size="12">3 dây to xuống bánh sau →</text>' +
      // Right: Mode-specific overlay
      (icDetached ? probeSvg : '') +
      '    </svg>' +
      '  </div>' +

      '  <div aria-live="polite" class="rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-50 dark:bg-[#0B1120] p-3.5 space-y-1.5">' +
      '    <p class="text-base font-extrabold text-slate-900 dark:text-white">' + esc(explain.title) + '</p>' +
      '    <p class="text-base text-slate-800 dark:text-slate-200 leading-relaxed">' + esc(explain.text) + '</p>' +
      '  </div>' +
      '</section>'
    );
  }

  function bindPhaseBox(el, id) {
    if (el.dataset.pbBound === '1') return;
    el.dataset.pbBound = '1';
    el.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action="set-phasebox-mode"]');
      if (!btn) return;
      phaseBoxStates[id] = btn.getAttribute('data-pb-mode') || 'unplug';
      el.innerHTML = buildPhaseBoxHtml(phaseBoxStates[id]);
      refreshIcons();
    });
  }

  // =========================================================================
  // MINI PROBE PLACEMENT DIAGRAMS (5-Second VOM Step Cards — Data-driven)
  // =========================================================================
  function compactVomLabel(vomRange) {
    var raw = String(vomRange || 'VOM').trim();
    if (raw.length <= 14) return raw;
    if (/DC\s*200V/i.test(raw) && /DC\s*20V/i.test(raw)) return 'DC 200V / 20V';
    if (/DC\s*200V/i.test(raw)) return 'V⎓ DC 200V';
    if (/DC\s*20V/i.test(raw)) return 'V⎓ DC 20V';
    if (/thông mạch/i.test(raw)) return 'Ω Thông mạch';
    if (/200\s*Ω|ohm/i.test(raw)) return 'Ω 200Ω';
    return raw.slice(0, 14);
  }

  function buildProbeMiniSvg(diagramType, vomRange) {
    var rangeText = esc(compactVomLabel(vomRange));
    var pRed = esc(getWireFromCluster('ebike48', 'main_power', 0, { hex: '#ef4444' }).hex);
    var pY = esc(getWireFromCluster('ebike48', 'three_phase', 0, { hex: '#eab308' }).hex);
    var pG = esc(getWireFromCluster('ebike48', 'three_phase', 1, { hex: '#22c55e' }).hex);
    var pB = esc(getWireFromCluster('ebike48', 'three_phase', 2, { hex: '#3b82f6' }).hex);
    var thSig = esc(getWireFromCluster('ebike48', 'throttle_3', 2, { hex: '#22c55e' }).hex);
    var dcOut = esc(getWireFromCluster('ebike48', 'converter_12v', 2, { hex: '#eab308' }).hex);

    var diagrams = {
      vom_sockets: {
        title: 'Sơ đồ cắm que Đen (COM) & que Đỏ (VΩmA) trên đồng hồ VOM',
        body:
          '<rect x="24" y="16" width="312" height="88" rx="12" class="fill-slate-800 stroke-sky-400" stroke-width="2.5"></rect>' +
          '<text x="180" y="38" text-anchor="middle" fill="#e2e8f0" font-weight="800" font-size="12">3 LỖ CẮM QUE ĐO DƯỚI ĐÁY ĐỒNG HỒ VOM</text>' +
          '<circle cx="88" cy="72" r="14" fill="#1e293b" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="4 3"></circle>' +
          '<text x="88" y="76" text-anchor="middle" fill="#fca5a5" font-weight="800" font-size="11">10A</text>' +
          '<text x="88" y="98" text-anchor="middle" fill="#fca5a5" font-weight="700" font-size="10">CẤM ĐO ÁP!</text>' +
          '<circle cx="180" cy="72" r="14" fill="#dc2626" stroke="#ffffff" stroke-width="2.5"></circle>' +
          '<text x="180" y="76" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="10">VΩmA</text>' +
          '<text x="180" y="98" text-anchor="middle" fill="#fecaca" font-weight="800" font-size="10">QUE ĐỎ</text>' +
          '<circle cx="272" cy="72" r="14" fill="#0f172a" stroke="#cbd5e1" stroke-width="2.5"></circle>' +
          '<text x="272" y="76" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="10">COM</text>' +
          '<text x="272" y="98" text-anchor="middle" fill="#cbd5e1" font-weight="800" font-size="10">QUE ĐEN</text>'
      },
      battery_pack: {
        title: 'Đặt que đo 2 cực tổng bộ bình & CB',
        body:
          '<rect x="24" y="34" width="130" height="62" rx="10" class="fill-slate-200 dark:fill-[#182744] stroke-slate-500 dark:stroke-cyan-400/60" stroke-width="2.5"></rect>' +
          '<text x="89" y="70" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="14">BỘ BÌNH / PIN</text>' +
          '<circle cx="48" cy="34" r="10" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="48" y="39" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="14">−</text>' +
          '<circle cx="130" cy="34" r="10" fill="' + pRed + '" stroke="#fca5a5" stroke-width="2"></circle>' +
          '<text x="130" y="39" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="14">+</text>' +
          '<path d="M 48 24 C 48 10, 215 10, 240 44" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round"></path>' +
          '<path d="M 130 24 C 130 14, 245 16, 274 44" fill="none" stroke="' + pRed + '" stroke-width="4" stroke-linecap="round"></path>' +
          '<rect x="218" y="42" width="122" height="58" rx="10" class="fill-slate-800 stroke-sky-400" stroke-width="2.5"></rect>' +
          '<text x="279" y="64" text-anchor="middle" fill="#38bdf8" font-weight="800" font-size="12">' + rangeText + '</text>' +
          '<text x="246" y="88" text-anchor="middle" fill="#cbd5e1" font-weight="700" font-size="11">COM (Đen)</text>' +
          '<text x="312" y="88" text-anchor="middle" fill="#fca5a5" font-weight="700" font-size="11">VΩ (Đỏ)</text>'
      },
      single_battery: {
        title: 'Đặt que đo từng bình 12V lẻ',
        body:
          '<rect x="28" y="36" width="118" height="60" rx="10" class="fill-slate-200 dark:fill-[#182744] stroke-emerald-500" stroke-width="2.5"></rect>' +
          '<text x="87" y="72" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="14">1 BÌNH 12V</text>' +
          '<circle cx="54" cy="36" r="10" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="54" y="41" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="14">−</text>' +
          '<circle cx="120" cy="36" r="10" fill="' + pRed + '" stroke="#fca5a5" stroke-width="2"></circle>' +
          '<text x="120" y="41" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="14">+</text>' +
          '<path d="M 54 26 L 244 44" fill="none" stroke="#334155" stroke-width="4" stroke-linecap="round"></path>' +
          '<path d="M 120 26 L 284 44" fill="none" stroke="' + pRed + '" stroke-width="4" stroke-linecap="round"></path>' +
          '<rect x="218" y="42" width="122" height="58" rx="10" class="fill-slate-800 stroke-emerald-400" stroke-width="2.5"></rect>' +
          '<text x="279" y="64" text-anchor="middle" fill="#34d399" font-weight="800" font-size="12">V⎓ DC 20V</text>' +
          '<text x="279" y="86" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="13">12.6V – 13.2V</text>'
      },
      fuse_cb: {
        title: 'Đo đầu ra CB tổng / Cầu chì',
        body:
          '<rect x="20" y="36" width="66" height="56" rx="8" class="fill-slate-200 dark:fill-[#182744] stroke-slate-500" stroke-width="2"></rect>' +
          '<text x="53" y="68" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">BÌNH</text>' +
          '<line x1="86" y1="48" x2="124" y2="48" stroke="' + pRed + '" stroke-width="4"></line>' +
          '<rect x="124" y="34" width="64" height="32" rx="6" fill="#0369a1"></rect>' +
          '<text x="156" y="55" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="12">CB / CHÌ</text>' +
          '<line x1="188" y1="48" x2="230" y2="48" stroke="' + pRed + '" stroke-width="4"></line>' +
          '<circle cx="220" cy="48" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"></circle>' +
          '<text x="220" y="30" text-anchor="middle" class="fill-red-700 dark:fill-red-300 font-extrabold" font-size="12">Que ĐỎ</text>' +
          '<line x1="86" y1="82" x2="220" y2="82" stroke="#334155" stroke-width="4"></line>' +
          '<circle cx="156" cy="82" r="7" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="156" y="102" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-extrabold" font-size="12">Que ĐEN (Âm)</text>' +
          '<rect x="242" y="34" width="102" height="58" rx="10" class="fill-slate-800 stroke-sky-400" stroke-width="2.5"></rect>' +
          '<text x="293" y="60" text-anchor="middle" fill="#38bdf8" font-weight="800" font-size="12">DC 200V</text>' +
          '<text x="293" y="80" text-anchor="middle" fill="#e2e8f0" font-weight="700" font-size="11">Đủ 48–72V</text>'
      },
      ignition_key: {
        title: 'Đo dây vào & dây sau ổ khóa',
        body:
          '<rect x="22" y="32" width="100" height="58" rx="10" class="fill-slate-200 dark:fill-[#182744] stroke-amber-500" stroke-width="2.5"></rect>' +
          '<text x="72" y="58" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">Ổ KHÓA</text>' +
          '<text x="72" y="76" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 font-bold" font-size="11">Bật ON</text>' +
          '<line x1="122" y1="46" x2="226" y2="46" stroke="#f97316" stroke-width="4"></line>' +
          '<circle cx="192" cy="46" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"></circle>' +
          '<text x="192" y="30" text-anchor="middle" class="fill-red-700 dark:fill-red-300 font-extrabold" font-size="12">Que ĐỎ (Sau khóa)</text>' +
          '<line x1="122" y1="78" x2="226" y2="78" stroke="#334155" stroke-width="4"></line>' +
          '<circle cx="192" cy="78" r="7" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="192" y="99" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-extrabold" font-size="12">Que ĐEN (Âm)</text>' +
          '<rect x="238" y="32" width="106" height="58" rx="10" class="fill-slate-800 stroke-sky-400" stroke-width="2.5"></rect>' +
          '<text x="291" y="58" text-anchor="middle" fill="#38bdf8" font-weight="800" font-size="12">DC 200V</text>' +
          '<text x="291" y="78" text-anchor="middle" fill="#34d399" font-weight="700" font-size="11">Bằng áp bình</text>'
      },
      throttle_3pin: {
        title: 'Đặt que trên giắc Tay ga 3 dây',
        body:
          '<rect x="18" y="22" width="94" height="78" rx="10" class="fill-slate-200 dark:fill-[#182744] stroke-cyan-500" stroke-width="2.5"></rect>' +
          '<text x="65" y="57" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">GIẮC GA</text>' +
          '<text x="65" y="75" text-anchor="middle" class="fill-slate-600 dark:fill-slate-300 font-bold" font-size="11">3 DÂY</text>' +
          '<line x1="112" y1="36" x2="228" y2="36" stroke="' + pRed + '" stroke-width="4"></line>' +
          '<text x="168" y="29" text-anchor="middle" class="fill-red-700 dark:fill-red-300 font-bold" font-size="11">Đỏ: +5V</text>' +
          '<line x1="112" y1="61" x2="228" y2="61" stroke="' + thSig + '" stroke-width="4"></line>' +
          '<circle cx="204" cy="61" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"></circle>' +
          '<text x="158" y="55" text-anchor="middle" class="fill-emerald-700 dark:fill-emerald-300 font-extrabold" font-size="11">Xanh: Que ĐỎ</text>' +
          '<line x1="112" y1="86" x2="228" y2="86" stroke="#334155" stroke-width="4"></line>' +
          '<circle cx="204" cy="86" r="7" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="158" y="102" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-extrabold" font-size="11">Đen: Que ĐEN</text>' +
          '<rect x="238" y="28" width="106" height="66" rx="10" class="fill-slate-800 stroke-emerald-400" stroke-width="2.5"></rect>' +
          '<text x="291" y="52" text-anchor="middle" fill="#34d399" font-weight="800" font-size="12">DC 20V</text>' +
          '<text x="291" y="76" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="13">0.8V → 4.2V</text>'
      },
      hall_5pin: {
        title: 'Đặt que trên giắc 5 dây Mắt Hall',
        body:
          '<rect x="16" y="18" width="84" height="86" rx="10" class="fill-slate-200 dark:fill-[#182744] stroke-violet-500" stroke-width="2.5"></rect>' +
          '<text x="58" y="57" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">GIẮC</text>' +
          '<text x="58" y="75" text-anchor="middle" class="fill-violet-700 dark:fill-violet-300 font-extrabold" font-size="12">5 HALL</text>' +
          '<line x1="100" y1="28" x2="222" y2="28" stroke="' + pRed + '" stroke-width="3"></line>' +
          '<line x1="100" y1="45" x2="222" y2="45" stroke="' + pY + '" stroke-width="3.5"></line>' +
          '<line x1="100" y1="62" x2="222" y2="62" stroke="' + pG + '" stroke-width="3.5"></line>' +
          '<line x1="100" y1="79" x2="222" y2="79" stroke="' + pB + '" stroke-width="3.5"></line>' +
          '<line x1="100" y1="96" x2="222" y2="96" stroke="#334155" stroke-width="4"></line>' +
          '<circle cx="206" cy="62" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"></circle>' +
          '<circle cx="206" cy="96" r="7" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="155" y="40" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 font-bold" font-size="11">Vàng/Lá/Dương: Que ĐỎ</text>' +
          '<text x="155" y="111" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-bold" font-size="11">Đen: Que ĐEN (COM)</text>' +
          '<rect x="234" y="26" width="110" height="68" rx="10" class="fill-slate-800 stroke-violet-400" stroke-width="2.5"></rect>' +
          '<text x="289" y="50" text-anchor="middle" fill="#c4b5fd" font-weight="800" font-size="12">DC 20V</text>' +
          '<text x="289" y="74" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="13">Nhảy 0V ↔ 5V</text>'
      },
      phase_3wire: {
        title: 'Hộp chia 3 dây pha (TẮT CB & rút khỏi IC)',
        body:
          '<rect x="18" y="20" width="90" height="80" rx="10" class="fill-amber-100 dark:fill-amber-950/60 stroke-amber-500" stroke-width="2.5"></rect>' +
          '<text x="63" y="54" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="12">HỘP 3 PHA</text>' +
          '<text x="63" y="74" text-anchor="middle" class="fill-red-700 dark:fill-red-300 font-extrabold" font-size="11">ĐÃ TẮT CB</text>' +
          '<line x1="108" y1="36" x2="218" y2="36" stroke="' + pY + '" stroke-width="5"></line>' +
          '<line x1="108" y1="60" x2="218" y2="60" stroke="' + pG + '" stroke-width="5"></line>' +
          '<line x1="108" y1="84" x2="218" y2="84" stroke="' + pB + '" stroke-width="5"></line>' +
          '<circle cx="198" cy="36" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"></circle>' +
          '<circle cx="198" cy="60" r="7" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="155" y="106" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-bold" font-size="11">Đo 3 cặp đầu cốt</text>' +
          '<rect x="234" y="26" width="110" height="68" rx="10" class="fill-slate-800 stroke-amber-400" stroke-width="2.5"></rect>' +
          '<text x="289" y="50" text-anchor="middle" fill="#fbbf24" font-weight="800" font-size="12">Ω 200Ω / BÍP</text>' +
          '<text x="289" y="74" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="12">3 cặp đều nhau</text>'
      },
      converter_12v: {
        title: 'Bó dây cục Đổi nguồn 12V (Đỏ – Đen – Vàng)',
        body:
          '<rect x="18" y="22" width="96" height="76" rx="10" class="fill-slate-200 dark:fill-[#182744] stroke-sky-500" stroke-width="2.5"></rect>' +
          '<text x="66" y="57" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">ĐỔI 12V</text>' +
          '<text x="66" y="75" text-anchor="middle" class="fill-sky-700 dark:fill-cyan-300 font-bold" font-size="11">DC-DC</text>' +
          '<line x1="114" y1="36" x2="222" y2="36" stroke="' + pRed + '" stroke-width="4"></line>' +
          '<text x="166" y="29" text-anchor="middle" class="fill-red-700 dark:fill-red-300 font-bold" font-size="11">Đỏ: Vào 48–72V</text>' +
          '<line x1="114" y1="60" x2="222" y2="60" stroke="' + dcOut + '" stroke-width="4"></line>' +
          '<circle cx="204" cy="60" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"></circle>' +
          '<text x="158" y="54" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 font-extrabold" font-size="11">Vàng: Ra 12V</text>' +
          '<line x1="114" y1="84" x2="222" y2="84" stroke="#334155" stroke-width="4"></line>' +
          '<circle cx="204" cy="84" r="7" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="158" y="102" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-extrabold" font-size="11">Đen: Que ĐEN</text>' +
          '<rect x="234" y="26" width="110" height="68" rx="10" class="fill-slate-800 stroke-sky-400" stroke-width="2.5"></rect>' +
          '<text x="289" y="50" text-anchor="middle" fill="#38bdf8" font-weight="800" font-size="12">' + rangeText + '</text>' +
          '<text x="289" y="74" text-anchor="middle" fill="#34d399" font-weight="800" font-size="12">Ra ~12V chuẩn</text>'
      },
      charger_port: {
        title: 'Sơ đồ đo đầu cục sạc / cổng sạc (Minh họa)',
        body:
          '<circle cx="80" cy="60" r="36" class="fill-slate-200 dark:fill-[#182744] stroke-emerald-500" stroke-width="3"></circle>' +
          '<circle cx="64" cy="54" r="8" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<text x="64" y="58" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="12">−</text>' +
          '<circle cx="96" cy="54" r="8" fill="#dc2626" stroke="#fca5a5" stroke-width="2"></circle>' +
          '<text x="96" y="58" text-anchor="middle" fill="#ffffff" font-weight="800" font-size="12">+</text>' +
          '<text x="80" y="82" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-bold" font-size="11">Đầu / Cổng sạc</text>' +
          '<path d="M 64 46 C 64 16, 175 16, 224 44" fill="none" stroke="#334155" stroke-width="3.5"></path>' +
          '<path d="M 96 46 C 96 22, 200 22, 256 44" fill="none" stroke="#ef4444" stroke-width="3.5"></path>' +
          '<rect x="216" y="34" width="128" height="58" rx="10" class="fill-slate-800 stroke-emerald-400" stroke-width="2.5"></rect>' +
          '<text x="280" y="58" text-anchor="middle" fill="#34d399" font-weight="800" font-size="12">V⎓ DC 200V</text>' +
          '<text x="280" y="78" text-anchor="middle" fill="#ffffff" font-weight="700" font-size="11">Không chạm 2 que!</text>'
      },
      brake_switch: {
        title: 'Sơ đồ đo công tắc tay phanh / nút bấm (Minh họa)',
        body:
          '<rect x="24" y="32" width="106" height="58" rx="10" class="fill-slate-200 dark:fill-[#182744] stroke-amber-500" stroke-width="2.5"></rect>' +
          '<text x="77" y="57" text-anchor="middle" class="fill-slate-900 dark:fill-white font-extrabold" font-size="13">CÔNG TẮC</text>' +
          '<text x="77" y="75" text-anchor="middle" class="fill-amber-700 dark:fill-amber-300 font-bold" font-size="11">Bóp / Nhả</text>' +
          '<line x1="130" y1="48" x2="218" y2="48" stroke="#ef4444" stroke-width="4"></line>' +
          '<circle cx="196" cy="48" r="7" fill="#dc2626" stroke="#ffffff" stroke-width="2"></circle>' +
          '<line x1="130" y1="74" x2="218" y2="74" stroke="#334155" stroke-width="4"></line>' +
          '<circle cx="196" cy="74" r="7" fill="#0f172a" stroke="#94a3b8" stroke-width="2"></circle>' +
          '<rect x="230" y="30" width="114" height="62" rx="10" class="fill-slate-800 stroke-amber-400" stroke-width="2.5"></rect>' +
          '<text x="287" y="54" text-anchor="middle" fill="#fbbf24" font-weight="800" font-size="12">' + rangeText + '</text>' +
          '<text x="287" y="76" text-anchor="middle" fill="#ffffff" font-weight="700" font-size="11">Bóp kêu BÍP</text>'
      }
    };

    var d = diagrams[diagramType];
    if (!d) return '';

    return (
      '<figure class="rounded-xl border border-slate-200 dark:border-cyan-500/25 bg-slate-100 dark:bg-[#080E1A] p-2.5 space-y-1.5">' +
      '  <div class="flex justify-center">' +
      '    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-sky-100 text-sky-900 dark:bg-cyan-500/15 dark:text-cyan-200 border border-sky-300 dark:border-cyan-500/30">Sơ đồ minh họa (màu dây có thể khác tùy đời xe)</span>' +
      '  </div>' +
      '  <svg viewBox="0 0 360 120" class="w-full max-w-md mx-auto h-auto block" role="img" aria-label="Sơ đồ minh họa: ' + esc(d.title) + '">' +
      '    <title>' + esc(d.title) + '</title>' +
      d.body +
      '  </svg>' +
      '  <figcaption class="text-xs font-semibold text-center text-slate-600 dark:text-slate-300">' + esc(d.title) + '</figcaption>' +
      '</figure>'
    );
  }

  // =========================================================================
  // PUBLIC API (window.App.Modules.visuals)
  // =========================================================================
  window.App.Modules.visuals = {
    render: function (containerId) {
      if (containerId) this.renderBikeMap(containerId);
    },

    init: function () {},

    renderProbeMiniSvg: function (diagramType, vomRange) {
      return buildProbeMiniSvg(diagramType, vomRange);
    },

    renderMediaCard: function (mediaId) {
      return renderMediaCardHtml(mediaId);
    },

    renderMediaGallery: function (mediaIds, opts) {
      return renderMediaGalleryHtml(mediaIds, opts);
    },

    renderPhaseBoxSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      phaseBoxStates[containerId] = phaseBoxStates[containerId] || 'unplug';
      el.innerHTML = buildPhaseBoxHtml(phaseBoxStates[containerId]);
      bindPhaseBox(el, containerId);
      refreshIcons();
    },

    renderBikeMap: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      var hotspots = getHotspots();
      bikeStates[containerId] = bikeStates[containerId] || (hotspots[0] && hotspots[0].id);
      el.innerHTML = buildBikeMapHtml(hotspots, bikeStates[containerId]);
      bindBikeMap(el, containerId);
      refreshIcons();
    },

    renderToolkitSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      toolkitStates[containerId] = toolkitStates[containerId] || TOOLKIT_ITEMS[0].id;
      el.innerHTML = buildToolkitHtml(toolkitStates[containerId]);
      bindToolkit(el, containerId);
      refreshIcons();
    },

    renderVomSimulator: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      vomStates[containerId] = vomStates[containerId] || 'dc200';
      el.innerHTML = buildVomSimulatorHtml(vomStates[containerId]);
      bindVomSimulator(el, containerId);
      refreshIcons();
    },

    renderBatteryWiringSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      if (!battStates[containerId]) battStates[containerId] = { count: 4, highlight: 'all' };
      el.innerHTML = buildBatteryWiringHtml(battStates[containerId]);
      bindBatteryWiring(el, containerId);
      refreshIcons();
    },

    renderThrottleSimSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      if (!throttleStates[containerId]) throttleStates[containerId] = { percent: 0, fault: 'none' };
      el.innerHTML = buildThrottleSimHtml(throttleStates[containerId]);
      bindThrottleSim(el, containerId);
      refreshIcons();
    },

    renderHallSimSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      if (hallStates[containerId]) stopHallTimer(hallStates[containerId]);
      hallStates[containerId] = { stepIdx: 0, totalAngle: 0, autoSpin: false, deadYellow: false, timerId: null };
      el.innerHTML = buildHallSimHtml(hallStates[containerId]);
      bindHallSim(el, containerId);
      refreshIcons();
    },

    renderConverter12vSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      dcdcStates[containerId] = dcdcStates[containerId] || 'ok';
      el.innerHTML = buildConverter12vHtml(dcdcStates[containerId]);
      bindConverter12v(el, containerId);
      refreshIcons();
    },

    renderLoadTestSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      if (typeof loadStates[containerId] !== 'boolean') loadStates[containerId] = false;
      el.innerHTML = buildLoadTestHtml(loadStates[containerId]);
      bindLoadTest(el, containerId);
      refreshIcons();
    },

    renderIcStepsSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      icStepStates[containerId] = icStepStates[containerId] || 1;
      el.innerHTML = buildIcStepsHtml(icStepStates[containerId]);
      bindIcSteps(el, containerId);
      refreshIcons();
    },

    renderWireJointSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      jointStates[containerId] = jointStates[containerId] || 'solder';
      el.innerHTML = buildWireJointHtml(jointStates[containerId]);
      bindWireJoint(el, containerId);
      refreshIcons();
    },

    renderRearWheelSvg: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      if (!wheelStates[containerId]) wheelStates[containerId] = { installOk: true, errId: 'err_p' };
      el.innerHTML = buildRearWheelHtml(wheelStates[containerId]);
      bindRearWheel(el, containerId);
      refreshIcons();
    }
  };
})();
