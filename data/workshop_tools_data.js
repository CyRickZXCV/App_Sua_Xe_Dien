(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Data = window.App.Data || {};

  // Dữ liệu cho Công cụ tính nhanh tại xưởng, Tìm nhanh toàn sổ tay & Checklist bàn giao xe.
  // Tuân thủ RULES.md: tách biệt hoàn toàn khỏi logic UI; mọi ngưỡng tham khảo đều ghi rõ confidence/appliesTo/source.
  window.App.Data.workshopTools = {
    quickSearchChips: [
      { label: 'Mất nguồn', query: 'mất nguồn' },
      { label: 'Không lên ga', query: 'không lên ga' },
      { label: 'Lỗi chữ P', query: 'chữ P' },
      { label: 'Đo mắt Hall', query: 'Hall' },
      { label: 'Sạc không vào', query: 'sạc' },
      { label: 'Lệch áp bình', query: 'lệch áp' }
    ],

    batteryBalance: {
      id: 'tool_battery_balance_rules',
      title: 'Soi lệch áp từng bình 12V',
      safetyWarning:
        'AN TOÀN TRƯỚC KHI ĐO: Tắt ổ khóa, vặn VOM sang thang DC 20V, que Đen cắm lỗ COM và que Đỏ cắm lỗ VΩmA (TUYỆT ĐỐI không cắm lỗ 10A). Giữ chắc đầu que, không để 2 mũi que chạm nhau trên cọc bình gây tia lửa.',
      confidence: 'unverified',
      appliesTo: 'Bộ 4–6 bình ắc quy chì-axit 12V đấu nối tiếp (48V / 60V / 72V)',
      source: 'Kiến thức chung xưởng xe điện — cần đo xác minh thêm tại tiệm Hồng Sơn',
      referenceNote:
        'Ngưỡng lệch áp 0.3V / 0.6V chỉ là mốc tham khảo khi đo không tải cùng thời điểm. Để kết luận chắc chắn bình nào chết, luôn đo thêm khi kéo ga có tải (Bài 7).',
      presets: [
        { count: 4, nominalV: 48, label: '4 bình (48V)', sample: [12.7, 12.6, 12.6, 11.4] },
        { count: 5, nominalV: 60, label: '5 bình (60V)', sample: [12.7, 12.7, 12.6, 12.5, 11.3] },
        { count: 6, nominalV: 72, label: '6 bình (72V)', sample: [12.7, 12.6, 12.6, 12.5, 12.5, 11.5] }
      ],
      thresholds: {
        spreadOkMax: 0.3,
        spreadWarnMax: 0.6,
        lowCellV: 11.8,
        criticalCellV: 10.8,
        highCellV: 14.8
      }
    },

    vomQuickReader: {
      id: 'tool_vom_quick_reader_rules',
      title: 'Đọc nhanh số VOM bộ bình',
      safetyWarning:
        'AN TOÀN TRƯỚC KHI ĐO: Bật thang DC 200V (vạch thẳng V⎓), kiểm tra que Đen ở COM và que Đỏ ở VΩmA trước khi chạm vào cọc bình hoặc dây nguồn tổng.',
      confidence: 'unverified',
      appliesTo: 'Bộ bình ắc quy chì-axit phổ thông 48V / 60V / 72V (đối chiếu bảng data/wiring_data.js)',
      source: 'Đối chiếu khoảng tham khảo từ data/wiring_data.js (batteryChargerSpecs) — cần đo xác minh tại tiệm',
      referenceNote:
        'Mốc điện áp thay đổi theo nhiệt độ, tuổi bình và thời gian nghỉ sau sạc. Riêng Pin Lithium/LFP có đường cong xả phẳng hơn ắc quy chì — không dùng bảng này cho Pin LFP.',
      packs: [
        {
          id: '48v',
          specId: 'batt_spec_48v_12ah',
          label: 'Hệ 48V (4 bình)',
          nominalV: 48,
          cutoffV: 42.0,
          restLowV: 47.2,
          restFullMinV: 50.8,
          restFullMaxV: 52.4,
          justChargedMaxV: 55.2,
          loadDropDangerV: 43.0,
          minSliderV: 30,
          maxSliderV: 62,
          defaultV: 51.2
        },
        {
          id: '60v',
          specId: 'batt_spec_60v_20ah',
          label: 'Hệ 60V (5 bình)',
          nominalV: 60,
          cutoffV: 52.5,
          restLowV: 59.0,
          restFullMinV: 63.5,
          restFullMaxV: 65.5,
          justChargedMaxV: 69.0,
          loadDropDangerV: 54.0,
          minSliderV: 40,
          maxSliderV: 76,
          defaultV: 64.0
        },
        {
          id: '72v',
          specId: 'batt_spec_72v_20ah',
          label: 'Hệ 72V (6 bình)',
          nominalV: 72,
          cutoffV: 63.0,
          restLowV: 70.8,
          restFullMinV: 76.2,
          restFullMaxV: 78.6,
          justChargedMaxV: 82.8,
          loadDropDangerV: 65.0,
          minSliderV: 50,
          maxSliderV: 90,
          defaultV: 77.0
        }
      ],
      states: [
        { id: 'rest', label: 'Đo nghỉ (không tải)' },
        { id: 'just_charged', label: 'Vừa rút sạc xong' },
        { id: 'under_load', label: 'Đang kéo ga có tải' }
      ]
    },

    deliveryChecklist: [
      { id: 'chk_axle_bolts', label: 'Đã siết chặt ốc trục bánh sau, long-đền chống xoay & đầu cốt nguồn/pha' },
      { id: 'chk_brake_cutoff', label: 'Đã bóp thử cả 2 tay phanh: ngắt ga hoàn toàn & đèn hậu sáng đúng' },
      { id: 'chk_heat_connectors', label: 'Đã chạy thử tải: sờ giắc nguồn tổng & hộp chia pha không nóng bất thường' },
      { id: 'chk_cb_battery_cover', label: 'Đã đi gọn dây chống cạ vỏ, đóng chặt nắp hộc bình & thử tắt/bật CB tổng' }
    ]
  };
})();
