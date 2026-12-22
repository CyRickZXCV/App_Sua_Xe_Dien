(function () {
  'use strict';

  window.App = window.App || {};
  window.App.Modules = window.App.Modules || {};

  var STORAGE_KEY_API = 'ev_app_gemini_key';
  var STORAGE_KEY_MODEL = 'ev_app_gemini_model';
  var DIALOG_ID = 'ai-assistant-modal';
  var API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/';
  var REQUEST_TIMEOUT_MS = 60000;
  var MAX_IMAGE_DIM = 1024;
  var JPEG_QUALITY = 0.82;

  var DEFAULT_MODEL = 'gemini-4-hydrogen';
  var SUPPORTED_MODELS = [
    { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen (Mặc định • Nhanh & chính xác)' },
    { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Siêu nhanh • Tiết kiệm)' },
    { id: 'gemini-4-neon', label: 'Gemini 4 Neon (Phân tích chuyên sâu)' },
    { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Chuyên gia mạnh nhất)' }
  ];

  var QUICK_CHIPS = [
    {
      id: 'wires',
      label: 'Soi giắc & màu dây này',
      icon: 'git-branch',
      prompt: 'Hãy soi kỹ giắc cắm và màu dây trong ảnh này: nhận diện chức năng từng cụm dây/giắc, dấu hiệu cháy/mô-ve nếu có, và chỉ tôi cách dùng đồng hồ VOM đo kiểm xác nhận lại từng dây cho an toàn trước khi đấu nối.'
    },
    {
      id: 'vom',
      label: 'Đọc thông số đồng hồ VOM',
      icon: 'gauge',
      prompt: 'Hãy nhìn mặt đồng hồ VOM trong ảnh: kiểm tra xem tôi đã cắm đúng lỗ que Đen (COM) / que Đỏ và vặn đúng thang đo chưa, đọc giúp giá trị đang hiển thị và cho biết thông số đó là bình thường hay có lỗi.'
    },
    {
      id: 'mystery',
      label: 'Bắt bệnh lạ ngoài danh sách',
      icon: 'search',
      prompt: 'Xe đang bị bệnh lạ ngoài danh sách 22 ca mẫu. Hãy phân tích ảnh và mô tả triệu chứng bên dưới, chỉ rõ các bước đo VOM loại trừ từ dễ đến khó cho thợ mới.'
    }
  ];

  var SYSTEM_PROMPT =
    'Bạn là Thợ Cả sửa chữa xe đạp điện & xe máy điện (48V, 60V, 72V, YADEA, VinFast, Xmen, Vespa, 133S, pin Lithium/LFP và ắc quy chì) ' +
    'với hơn 15 năm kinh nghiệm tại xưởng Hồng Sơn & Xuân Nguyệt.\n' +
    'Người hỏi là thợ mới học nghề, chưa rành về điện, đang đứng trực tiếp tại bàn sửa xe.\n\n' +
    'QUY TẮC TRẢ LỜI BẮT BUỘC:\n' +
    '- Viết tiếng Việt bình dân, ngắn gọn, dễ hiểu, thực tế như cầm tay chỉ việc. Tránh lý thuyết hàn lâm.\n' +
    '- KHÔNG BAO GIỜ tin tuyệt đối vào màu dây điện vì mỗi hãng/IC có thể khác màu; luôn nhắc kiểm tra lại bằng đồng hồ VOM.\n' +
    '- Nếu ảnh mờ, thiếu sáng hoặc không nhìn rõ giắc/màn hình VOM, hãy nói thẳng điểm nào chưa rõ và hướng dẫn cách chụp lại hoặc đo kiểm thay thế, tuyệt đối không bịa thông số.\n' +
    '- Luôn ưu tiên an toàn điện: tắt CB tổng / rút giắc nguồn trước khi tháo lắp; chọn đúng thang DC V (200V/20V) khi đo điện áp và chỉ đo thang Ohm/Thông mạch khi đã cắt nguồn hoàn toàn.\n' +
    '- BẮT BUỘC trình bày câu trả lời thành ĐÚNG 4 MỤC theo đúng tiêu đề dưới đây (không bỏ sót mục nào):\n\n' +
    '### 1. Cảnh báo an toàn (CB & Thang đo VOM)\n' +
    '- Ghi rõ thao tác an toàn cần làm ngay (tắt/bật CB tổng, rút giắc nào, vặn đồng hồ VOM về đúng thang đo nào, tránh chập cháy).\n\n' +
    '### 2. Nhận diện linh kiện / dấu hiệu\n' +
    '- Mô tả ngắn gọn những gì nhìn thấy trong ảnh hoặc suy luận từ triệu chứng (tên linh kiện, cụm dây, thông số VOM đọc được, dấu hiệu cháy/mô-ve/phồng bình nếu có).\n\n' +
    '### 3. Các bước đo kiểm bằng VOM\n' +
    '- Liệt kê 2 đến 5 bước đo cụ thể theo thứ tự từ dễ đến khó: đặt thang đo gì, que Đen (COM) chọc vào đâu, que Đỏ chọc vào đâu, thông số CHUẨN là bao nhiêu và thông số LỖI là bao nhiêu.\n\n' +
    '### 4. Kết luận & Hướng xử lý\n' +
    '- Chốt nguyên nhân nghi ngờ cao nhất, linh kiện có thể cần sửa/thay, và lưu ý sau khi khắc phục.';

  var containerRef = null;
  var activeAbortController = null;
  var requestSeq = 0;
  var openEventBound = false;

  var state = {
    apiKey: '',
    keyDraft: '',
    model: DEFAULT_MODEL,
    showApiKey: false,
    settingsOpen: true,
    keyFeedback: null, // { type: 'success'|'error'|'info', text: string }
    vehicleFilter: 'all',
    activeChipId: '',
    symptomText: '',
    image: null, // { dataUrl, base64, mimeType, width, height, sizeKb, originalName }
    imageProcessing: false,
    loading: false,
    networkVerifiedOnline: false,
    errorMessage: '',
    result: null // { rawText, sections, model, timestamp, usedImage, symptomSnapshot }
  };

  function shouldShowOfflineHint() {
    if (state.networkVerifiedOnline) return false;
    return typeof navigator !== 'undefined' && navigator.onLine === false;
  }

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

  function announce(msg) {
    if (window.App.Utils && typeof window.App.Utils.announce === 'function') {
      window.App.Utils.announce(msg);
    }
  }

  function refreshIcons() {
    if (window.App.Utils && typeof window.App.Utils.refreshIcons === 'function') {
      window.App.Utils.refreshIcons();
    }
  }

  function isValidModelId(modelId) {
    for (var i = 0; i < SUPPORTED_MODELS.length; i++) {
      if (SUPPORTED_MODELS[i].id === modelId) return true;
    }
    return false;
  }

  function getModelLabel(modelId) {
    for (var i = 0; i < SUPPORTED_MODELS.length; i++) {
      if (SUPPORTED_MODELS[i].id === modelId) return SUPPORTED_MODELS[i].label;
    }
    return modelId || DEFAULT_MODEL;
  }

  function loadSettings() {
    var savedKey = '';
    var savedModel = DEFAULT_MODEL;
    try {
      savedKey = String(window.localStorage.getItem(STORAGE_KEY_API) || '').trim();
    } catch (e) {
      savedKey = '';
    }
    try {
      var rawModel = String(window.localStorage.getItem(STORAGE_KEY_MODEL) || '').trim();
      if (isValidModelId(rawModel)) {
        savedModel = rawModel;
      }
    } catch (e) {
      savedModel = DEFAULT_MODEL;
    }
    var prevSaved = state.apiKey;
    state.apiKey = savedKey;
    if (!state.keyDraft || state.keyDraft === prevSaved) {
      state.keyDraft = savedKey;
    }
    state.model = savedModel;
    state.settingsOpen = !savedKey;
  }

  function saveApiKeyToStorage(key, model) {
    try {
      window.localStorage.setItem(STORAGE_KEY_API, key);
      window.localStorage.setItem(STORAGE_KEY_MODEL, model);
      return true;
    } catch (e) {
      return false;
    }
  }

  function saveModelToStorage(model) {
    try {
      window.localStorage.setItem(STORAGE_KEY_MODEL, model);
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearApiKeyFromStorage() {
    try {
      window.localStorage.removeItem(STORAGE_KEY_API);
      return true;
    } catch (e) {
      return false;
    }
  }

  function maskKey(key) {
    if (!key) return '';
    if (key.length <= 8) return '••••••••';
    return key.slice(0, 4) + '••••' + key.slice(-4);
  }

  function getVehicleOptions() {
    var filters = (window.App.Data && window.App.Data.vehicleFilters) || [];
    if (filters.length > 0) {
      return filters.map(function (f) {
        return { id: f.id, label: f.id === 'all' ? 'Chưa rõ / Tất cả dòng xe' : f.label };
      });
    }
    return [
      { id: 'all', label: 'Chưa rõ / Tất cả dòng xe' },
      { id: 'ebike48', label: 'Xe đạp điện 48V' },
      { id: 'yadea', label: 'Xe máy điện YADEA' },
      { id: 'vinfast', label: 'Xe máy điện VinFast' }
    ];
  }

  function getVehicleLabel(filterId) {
    var opts = getVehicleOptions();
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].id === filterId) return opts[i].label;
    }
    return '';
  }

  function compressImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf('image/') !== 0) {
        reject(new Error('Vui lòng chọn đúng tệp ảnh (JPG, PNG, WebP...).'));
        return;
      }

      var finishFromSource = function (source, origW, origH, cleanup) {
        try {
          var width = origW || 1;
          var height = origH || 1;
          if (width > MAX_IMAGE_DIM || height > MAX_IMAGE_DIM) {
            if (width >= height) {
              height = Math.max(1, Math.round((height * MAX_IMAGE_DIM) / width));
              width = MAX_IMAGE_DIM;
            } else {
              width = Math.max(1, Math.round((width * MAX_IMAGE_DIM) / height));
              height = MAX_IMAGE_DIM;
            }
          }

          var canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          var ctx = canvas.getContext('2d');
          if (!ctx) {
            if (cleanup) cleanup();
            reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh Canvas.'));
            return;
          }

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(source, 0, 0, width, height);
          if (cleanup) cleanup();

          var dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
          var commaIdx = dataUrl.indexOf(',');
          if (commaIdx === -1) {
            reject(new Error('Không mã hóa được ảnh để gửi AI.'));
            return;
          }
          var base64 = dataUrl.slice(commaIdx + 1);
          var approxBytes = Math.round((base64.length * 3) / 4);

          resolve({
            dataUrl: dataUrl,
            base64: base64,
            mimeType: 'image/jpeg',
            width: width,
            height: height,
            sizeKb: Math.max(1, Math.round(approxBytes / 1024)),
            originalName: file.name || 'anh_linh_kien.jpg'
          });
        } catch (err) {
          if (cleanup) cleanup();
          reject(new Error('Không nén được ảnh này. Hãy thử chụp lại ảnh khác.'));
        }
      };

      function loadViaFileReader() {
        var reader = new FileReader();
        reader.onerror = function () {
          reject(new Error('Không đọc được file ảnh từ máy.'));
        };
        reader.onload = function () {
          var img = new Image();
          img.onerror = function () {
            reject(new Error('Định dạng ảnh không hỗ trợ hoặc ảnh bị lỗi.'));
          };
          img.onload = function () {
            finishFromSource(img, img.naturalWidth || img.width, img.naturalHeight || img.height, null);
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      }

      if (typeof window.createImageBitmap === 'function') {
        window.createImageBitmap(file)
          .then(function (bitmap) {
            finishFromSource(bitmap, bitmap.width, bitmap.height, function () {
              if (typeof bitmap.close === 'function') bitmap.close();
            });
          })
          .catch(function () {
            loadViaFileReader();
          });
      } else {
        loadViaFileReader();
      }
    });
  }

  function extractGenerateContentText(payload) {
    if (!payload || typeof payload !== 'object') return '';

    if (Array.isArray(payload.candidates) && payload.candidates.length > 0) {
      var cand = payload.candidates[0];
      var parts = cand && cand.content && Array.isArray(cand.content.parts) ? cand.content.parts : [];
      var textParts = [];
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i];
        if (!part || part.thought === true) continue;
        if (typeof part.text === 'string' && part.text.trim()) {
          textParts.push(part.text);
        }
      }
      if (textParts.length > 0) {
        return textParts.join('\n\n').trim();
      }
    }

    if (typeof payload.output_text === 'string' && payload.output_text.trim()) {
      return payload.output_text.trim();
    }

    return '';
  }

  function mapFriendlyApiError(status, payload, rawError) {
    var apiMsg = '';
    if (payload && payload.error && typeof payload.error.message === 'string') {
      apiMsg = payload.error.message;
    } else if (payload && Array.isArray(payload.errors) && payload.errors[0] && payload.errors[0].message) {
      apiMsg = payload.errors[0].message;
    } else if (rawError && rawError.message) {
      apiMsg = rawError.message;
    }

    if (rawError && rawError.name === 'AbortError') {
      return 'Đã hủy hoặc quá thời gian chờ mạng (60 giây). Kiểm tra sóng 4G/Wi-Fi rồi thử bấm lại nhé.';
    }

    if (!status && rawError) {
      return 'Không kết nối được tới máy chủ Gemini (thiết bị đang mất mạng 4G/Wi-Fi hoặc đường truyền bị chặn). Hãy kiểm tra lại sóng mạng rồi bấm "Phân tích ngay" lại nhé.';
    }

    if (status === 400) {
      if (/api.?key/i.test(apiMsg)) {
        return 'API Key không đúng định dạng hoặc bị sai. Hãy mở mục Cài đặt API Key để dán lại key từ Google AI Studio.';
      }
      return 'Yêu cầu gửi lên chưa hợp lệ (lỗi 400): ' + (apiMsg || 'Hãy thử rút gọn mô tả hoặc chụp lại ảnh rõ hơn.');
    }

    if (status === 401 || status === 403) {
      return 'API Key sai, hết hạn hoặc chưa được bật quyền gọi Gemini API (lỗi ' + status + '). Một số model (ví dụ gemini-4-carbon) có thể cần bật thanh toán trong Google AI Studio. Thử chọn gemini-4-hydrogen.';
    }

    if (status === 404) {
      return 'Model "' + state.model + '" hiện chưa khả dụng với API Key này (lỗi 404). Một số model (ví dụ gemini-4-carbon) có thể cần bật thanh toán trong Google AI Studio. Thử chọn gemini-4-hydrogen.';
    }

    if (status === 429) {
      return 'API Key đang chạm giới hạn lượt gọi miễn phí/phút (lỗi 429). Đợi khoảng 30–60 giây rồi thử lại. Một số model (ví dụ gemini-4-carbon) có thể cần bật thanh toán trong Google AI Studio. Thử chọn gemini-4-hydrogen.';
    }

    if (status >= 500) {
      return 'Máy chủ Gemini đang bận tạm thời (lỗi ' + status + '). Đợi vài giây rồi bấm "Phân tích ngay" lại nhé.';
    }

    return 'Không nhận được phân tích từ AI' + (status ? ' (HTTP ' + status + ')' : '') + (apiMsg ? ': ' + apiMsg : '.');
  }

  function parseFourSections(rawText) {
    var text = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!text) return null;

    var lines = text.split('\n');
    var buckets = { 1: [], 2: [], 3: [], 4: [] };
    var currentNum = 0;
    var matchedCount = 0;
    var headingRegex = /^\s*(?:#{1,4}\s*)?(?:\*\*\s*)?(?:mục\s*)?([1-4])\s*[\.\):\-]\s*(.+?)\s*$/i;

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var m = line.match(headingRegex);
      if (m) {
        var num = parseInt(m[1], 10);
        var restRaw = m[2].trim();
        var inlineBody = '';
        var titlePart = restRaw;

        var boldCloseIdx = restRaw.indexOf('**');
        if (/^\s*\*\*/.test(line) && boldCloseIdx !== -1) {
          titlePart = restRaw.slice(0, boldCloseIdx).replace(/[:\-–—]\s*$/, '').trim();
          inlineBody = restRaw.slice(boldCloseIdx + 2).replace(/^\s*[:\-–—]\s*/, '').trim();
        } else {
          titlePart = restRaw.replace(/\*\*/g, '').trim();
        }

        var looksLikeSection =
          (num === 1 && /an toàn|cảnh báo|cb|vom/i.test(titlePart)) ||
          (num === 2 && /nhận diện|linh kiện|dấu hiệu|quan sát/i.test(titlePart)) ||
          (num === 3 && /bước|đo kiểm|kiểm tra|vom/i.test(titlePart)) ||
          (num === 4 && /kết luận|xử lý|hướng|khắc phục/i.test(titlePart)) ||
          /^\s*#{1,4}\s/.test(line);

        if (looksLikeSection && num >= 1 && num <= 4 && buckets[num].length === 0) {
          currentNum = num;
          matchedCount++;
          if (inlineBody) {
            buckets[num].push(inlineBody);
          }
          continue;
        }
      }

      if (currentNum >= 1 && currentNum <= 4) {
        buckets[currentNum].push(line);
      }
    }

    if (matchedCount < 3) {
      return null;
    }

    return {
      safety: buckets[1].join('\n').trim(),
      identify: buckets[2].join('\n').trim(),
      vomSteps: buckets[3].join('\n').trim(),
      conclusion: buckets[4].join('\n').trim()
    };
  }

  function formatInlineSafe(escapedLine) {
    var html = escapedLine.replace(/\*\*([^*\n]+?)\*\*/g, '<strong class="font-bold text-slate-900 dark:text-white">$1</strong>');
    html = html.replace(/`([^`\n]+?)`/g, '<code class="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-black/40 font-mono text-xs font-semibold">$1</code>');
    return html;
  }

  function formatSafeMarkdown(rawText) {
    var safe = esc(String(rawText || '').replace(/\r\n/g, '\n').trim());
    if (!safe) return '<p class="text-sm opacity-80">Không có nội dung chi tiết.</p>';

    var lines = safe.split('\n');
    var html = '';
    var inList = false;

    for (var i = 0; i < lines.length; i++) {
      var trimmed = lines[i].trim();
      if (!trimmed) {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        continue;
      }

      var bulletMatch = trimmed.match(/^(?:[-*•])\s+(.+)$/);
      if (bulletMatch) {
        if (!inList) {
          html += '<ul class="list-disc pl-5 space-y-1.5">';
          inList = true;
        }
        html += '<li class="leading-relaxed">' + formatInlineSafe(bulletMatch[1]) + '</li>';
        continue;
      }

      if (inList) {
        html += '</ul>';
        inList = false;
      }

      var headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
      if (headingMatch) {
        html += '<p class="font-extrabold text-slate-900 dark:text-white pt-1">' + formatInlineSafe(headingMatch[1]) + '</p>';
      } else {
        html += '<p class="leading-relaxed">' + formatInlineSafe(trimmed) + '</p>';
      }
    }

    if (inList) {
      html += '</ul>';
    }
    return html;
  }

  function stripMarkdownPlain(text) {
    return String(text || '')
      .replace(/^#{1,4}\s+/gm, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/^\s*[-*•]\s+/gm, '• ')
      .replace(/\n{2,}/g, ' | ')
      .replace(/\n/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function truncate(str, maxLen) {
    var clean = String(str || '').trim();
    if (clean.length <= maxLen) return clean;
    return clean.slice(0, maxLen - 1).trim() + '…';
  }

  function callGeminiApi(apiKey, model, userPrompt, imageObj, signal) {
    var parts = [];
    if (userPrompt) {
      parts.push({ text: userPrompt });
    }
    if (imageObj && imageObj.base64) {
      parts.push({
        inline_data: {
          mime_type: imageObj.mimeType || 'image/jpeg',
          data: imageObj.base64
        }
      });
    }

    var endpoint =
      API_BASE +
      encodeURIComponent(model) +
      ':generateContent';

    var body = {
      system_instruction: {
        parts: [{ text: SYSTEM_PROMPT }]
      },
      contents: [
        {
          role: 'user',
          parts: parts
        }
      ]
    };

    return window.fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(body),
      signal: signal
    }).then(function (response) {
      state.networkVerifiedOnline = true;
      return response.text().then(function (rawBody) {
        var parsed = null;
        try {
          parsed = rawBody ? JSON.parse(rawBody) : null;
        } catch (e) {
          parsed = null;
        }

        if (!response.ok) {
          var err = new Error(mapFriendlyApiError(response.status, parsed, null));
          err.friendly = true;
          err.status = response.status;
          throw err;
        }

        if (parsed && parsed.promptFeedback && parsed.promptFeedback.blockReason) {
          var blockErr = new Error('Nội dung bị bộ lọc an toàn tạm chặn (' + parsed.promptFeedback.blockReason + '). Hãy chụp lại góc khác rõ linh kiện hơn.');
          blockErr.friendly = true;
          throw blockErr;
        }

        var text = extractGenerateContentText(parsed);
        if (!text) {
          var emptyErr = new Error('AI không trả về nội dung văn bản (có thể ảnh quá mờ hoặc bị bộ lọc an toàn chặn). Hãy thử chụp rõ hơn hoặc mô tả thêm triệu chứng.');
          emptyErr.friendly = true;
          throw emptyErr;
        }

        return text;
      });
    });
  }

  function renderHeaderButton() {
    if (!containerRef) return;
    var hasKey = Boolean(state.apiKey);

    containerRef.innerHTML =
      '<button type="button" data-action="open-ai-modal" ' +
      'aria-label="Mở Trợ lý AI soi ảnh linh kiện và đồng hồ VOM" ' +
      'class="relative min-h-[48px] px-3 rounded-xl border border-cyan-400/50 dark:border-cyan-500/35 ' +
      'bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-500/15 dark:hover:bg-cyan-500/25 ' +
      'text-sky-800 dark:text-cyan-300 font-bold text-sm flex items-center gap-1.5 ' +
      'transition-colors shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400">' +
      '<i data-lucide="sparkles" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '<span>AI</span>' +
      (hasKey
        ? '<span class="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.9)] shrink-0" title="Đã cài API Key" aria-hidden="true"></span>'
        : '') +
      '</button>';

    refreshIcons();
  }

  function renderResultSection(result) {
    if (!result) return '';

    var bodyHtml = '';
    if (result.sections) {
      var cards = [
        {
          num: '1',
          title: 'Cảnh báo an toàn (CB & Thang đo VOM)',
          icon: 'shield-alert',
          content: result.sections.safety,
          wrapClass: 'border-red-300 dark:border-red-800/80 bg-red-50/90 dark:bg-red-950/35',
          titleClass: 'text-red-800 dark:text-red-300',
          badgeClass: 'bg-red-600 text-white'
        },
        {
          num: '2',
          title: 'Nhận diện linh kiện / dấu hiệu',
          icon: 'scan-eye',
          content: result.sections.identify,
          wrapClass: 'border-sky-300 dark:border-sky-800/80 bg-sky-50/80 dark:bg-sky-950/30',
          titleClass: 'text-sky-900 dark:text-sky-300',
          badgeClass: 'bg-sky-700 text-white'
        },
        {
          num: '3',
          title: 'Các bước đo kiểm bằng VOM',
          icon: 'gauge',
          content: result.sections.vomSteps,
          wrapClass: 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/80 dark:bg-emerald-950/30',
          titleClass: 'text-emerald-900 dark:text-emerald-300',
          badgeClass: 'bg-emerald-700 text-white'
        },
        {
          num: '4',
          title: 'Kết luận & Hướng xử lý',
          icon: 'wrench',
          content: result.sections.conclusion,
          wrapClass: 'border-violet-300 dark:border-violet-800/80 bg-violet-50/80 dark:bg-violet-950/30',
          titleClass: 'text-violet-900 dark:text-violet-300',
          badgeClass: 'bg-violet-700 text-white'
        }
      ];

      bodyHtml = cards.map(function (c) {
        return (
          '<article class="rounded-xl border p-3.5 sm:p-4 space-y-2 ' + c.wrapClass + '">' +
          '  <div class="flex items-center gap-2">' +
          '    <span class="w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 ' + c.badgeClass + '">' + c.num + '</span>' +
          '    <i data-lucide="' + c.icon + '" aria-hidden="true" class="w-4 h-4 shrink-0 ' + c.titleClass + '"></i>' +
          '    <h3 class="text-base font-extrabold leading-snug ' + c.titleClass + '">' + esc(c.title) + '</h3>' +
          '  </div>' +
          '  <div class="text-base text-slate-900 dark:text-slate-100 space-y-1.5 leading-relaxed">' +
          formatSafeMarkdown(c.content) +
          '  </div>' +
          '</article>'
        );
      }).join('');
    } else {
      bodyHtml =
        '<div class="rounded-xl border border-amber-300 dark:border-amber-700/80 bg-amber-50 dark:bg-amber-950/35 p-3 text-sm font-semibold text-amber-950 dark:text-amber-100 flex items-start gap-2">' +
        '  <i data-lucide="shield-alert" aria-hidden="true" class="w-4 h-4 shrink-0 mt-0.5"></i>' +
        '  <span>Nhớ tắt CB tổng trước khi tháo lắp dây và luôn kiểm tra lại bằng VOM đúng thang DC V / Ohm.</span>' +
        '</div>' +
        '<article class="rounded-xl border border-slate-300 dark:border-cyan-500/20 bg-slate-50 dark:bg-[#0B1120] p-4 text-base text-slate-900 dark:text-slate-100 space-y-2 leading-relaxed">' +
        formatSafeMarkdown(result.rawText) +
        '</article>';
    }

    return (
      '<section id="ai-result-section" aria-label="Kết quả phân tích từ AI" class="space-y-3 pt-1">' +
      '  <div class="flex flex-wrap items-center justify-between gap-2">' +
      '    <div class="flex items-center gap-2">' +
      '      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">' +
      '        <i data-lucide="check-circle-2" aria-hidden="true" class="w-3.5 h-3.5"></i>' +
      '        <span>Kết quả từ Thợ Cả AI</span>' +
      '      </span>' +
      '      <span class="text-xs text-slate-600 dark:text-vscode-muted">' + esc(result.model) + ' • ' + esc(result.timestamp) + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="space-y-2.5">' + bodyHtml + '</div>' +
      '  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">' +
      '    <button type="button" data-action="save-ai-to-caselog" ' +
      '      class="min-h-[52px] px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors ' +
      '      focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500">' +
      '      <i data-lucide="clipboard-plus" aria-hidden="true" class="w-5 h-5 shrink-0"></i>' +
      '      <span>Lưu ca này sang Nhật ký</span>' +
      '    </button>' +
      '    <button type="button" data-action="reset-ai-case" ' +
      '      class="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 hover:bg-slate-200 dark:bg-[#182744] dark:hover:bg-slate-700 ' +
      '      text-slate-900 dark:text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors ' +
      '      focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500">' +
      '      <i data-lucide="rotate-ccw" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '      <span>Soi ca khác</span>' +
      '    </button>' +
      '  </div>' +
      '</section>'
    );
  }

  function renderDialogContent(dialog) {
    var hasKey = Boolean(state.apiKey);
    var vehicleOptions = getVehicleOptions();

    var modelOptionsHtml = SUPPORTED_MODELS.map(function (m) {
      return '<option value="' + esc(m.id) + '"' + (state.model === m.id ? ' selected' : '') + '>' + esc(m.label) + '</option>';
    }).join('');

    var vehicleOptionsHtml = vehicleOptions.map(function (v) {
      return '<option value="' + esc(v.id) + '"' + (state.vehicleFilter === v.id ? ' selected' : '') + '>' + esc(v.label) + '</option>';
    }).join('');

    var chipsHtml = QUICK_CHIPS.map(function (chip) {
      var active = state.activeChipId === chip.id;
      return (
        '<button type="button" data-action="apply-quick-chip" data-chip-id="' + esc(chip.id) + '" ' +
        'aria-pressed="' + (active ? 'true' : 'false') + '" ' +
        'class="min-h-[48px] px-3 py-2 rounded-xl border text-left text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors ' +
        (active
          ? 'border-sky-600 bg-sky-100 text-sky-950 dark:bg-sky-950/80 dark:text-sky-100 dark:border-sky-500'
          : 'border-slate-300 dark:border-cyan-500/25 bg-slate-50 hover:bg-slate-100 dark:bg-[#182744] dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100') +
        ' focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500">' +
        '<i data-lucide="' + esc(chip.icon) + '" aria-hidden="true" class="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400"></i>' +
        '<span class="leading-snug">' + esc(chip.label) + '</span>' +
        '</button>'
      );
    }).join('');

    var keyFeedbackHtml = '';
    if (state.keyFeedback) {
      var fbClass =
        state.keyFeedback.type === 'success'
          ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
          : state.keyFeedback.type === 'error'
            ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200'
            : 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200';
      keyFeedbackHtml =
        '<div role="status" aria-live="polite" class="rounded-xl border px-3 py-2 text-xs sm:text-sm font-semibold ' + fbClass + '">' +
        esc(state.keyFeedback.text) +
        '</div>';
    }

    var imagePreviewHtml = '';
    if (state.imageProcessing) {
      imagePreviewHtml =
        '<div class="rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/30 p-3 flex items-center gap-2.5 text-sm font-semibold text-sky-900 dark:text-sky-200">' +
        '  <i data-lucide="loader-2" aria-hidden="true" class="w-5 h-5 animate-spin shrink-0"></i>' +
        '  <span>Đang nén ảnh cho nhẹ mạng 4G...</span>' +
        '</div>';
    } else if (state.image) {
      imagePreviewHtml =
        '<div class="rounded-xl border border-slate-300 dark:border-vscode-border bg-slate-100 dark:bg-vscode-bg p-3 space-y-2.5">' +
        '  <div class="relative rounded-lg overflow-hidden bg-black/10 dark:bg-black/40 max-h-60 flex items-center justify-center">' +
        '    <img src="' + esc(state.image.dataUrl) + '" alt="Ảnh linh kiện hoặc đồng hồ VOM đã chụp" class="max-h-60 w-auto object-contain rounded-lg">' +
        '  </div>' +
        '  <div class="flex flex-wrap items-center justify-between gap-2">' +
        '    <span class="text-xs font-semibold text-slate-600 dark:text-vscode-muted flex items-center gap-1.5">' +
        '      <i data-lucide="check" aria-hidden="true" class="w-4 h-4 text-emerald-500 shrink-0"></i>' +
        '      <span>Đã nén: ' + esc(state.image.width) + '×' + esc(state.image.height) + 'px • ' + esc(state.image.sizeKb) + ' KB (nhẹ 4G)</span>' +
        '    </span>' +
        '    <button type="button" data-action="remove-ai-image" ' +
        '      class="min-h-[48px] px-3.5 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 ' +
        '      text-red-700 dark:text-red-300 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors">' +
        '      <i data-lucide="trash-2" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
        '      <span>Xóa ảnh</span>' +
        '    </button>' +
        '  </div>' +
        '</div>';
    }

    var errorHtml = '';
    if (state.errorMessage) {
      errorHtml =
        '<div role="alert" class="rounded-xl border border-red-400 dark:border-red-700 bg-red-50 dark:bg-red-950/50 p-3.5 text-sm text-red-900 dark:text-red-200 flex items-start gap-2.5">' +
        '  <i data-lucide="alert-triangle" aria-hidden="true" class="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5"></i>' +
        '  <div class="space-y-1">' +
        '    <p class="font-extrabold">Chưa phân tích được</p>' +
        '    <p class="leading-relaxed">' + esc(state.errorMessage) + '</p>' +
        '  </div>' +
        '</div>';
    }

    var showOfflineHint = shouldShowOfflineHint();
    var offlineBannerHtml =
      '<div id="ai-offline-banner"' + (showOfflineHint ? '' : ' hidden') + ' role="status" aria-live="polite" ' +
      '  class="' + (showOfflineHint ? 'inline-flex' : 'hidden') + ' items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">' +
      '  <i data-lucide="wifi-off" aria-hidden="true" class="w-3.5 h-3.5 shrink-0"></i>' +
      '  <span>Trình duyệt báo offline — vẫn có thể bấm gửi thử</span>' +
      '</div>';

    dialog.innerHTML =
      '<div class="flex flex-col max-h-[92dvh] bg-white dark:bg-vscode-surface text-slate-900 dark:text-slate-100">' +
      '  <!-- Sticky Modal Header -->' +
      '  <div class="sticky top-0 z-10 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-vscode-border bg-white/95 dark:bg-vscode-surface/95 backdrop-blur flex items-center justify-between gap-2">' +
      '    <div class="flex items-center gap-2.5 min-w-0">' +
      '      <div class="w-10 h-10 rounded-xl bg-sky-700 text-white flex items-center justify-center shrink-0 shadow-sm" aria-hidden="true">' +
      '        <i data-lucide="sparkles" class="w-5 h-5"></i>' +
      '      </div>' +
      '      <div class="min-w-0">' +
      '        <h2 id="ai-modal-heading" class="text-base sm:text-lg font-extrabold leading-tight">AI Soi Ảnh &amp; VOM</h2>' +
      '        <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">' +
      '          <span class="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ' +
      (hasKey
        ? 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950/80 dark:text-emerald-200'
        : 'bg-amber-100 text-amber-950 dark:bg-amber-950/80 dark:text-amber-200') + '">' +
      (hasKey ? 'Đã cài API Key' : 'Chưa có API Key') +
      '          </span>' +
      '          <span class="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">' + esc(state.model) + '</span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <button type="button" data-action="close-ai-modal" aria-label="Đóng cửa sổ Trợ lý AI" ' +
      '      class="min-h-[48px] min-w-[48px] rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 hover:bg-slate-200 dark:bg-[#182744] dark:hover:bg-slate-700 ' +
      '      text-slate-800 dark:text-slate-100 flex items-center justify-center shrink-0 transition-colors ' +
      '      focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500">' +
      '      <i data-lucide="x" aria-hidden="true" class="w-5 h-5"></i>' +
      '    </button>' +
      '  </div>' +

      '  <!-- Scrollable Modal Body -->' +
      '  <div id="ai-modal-scroll-body" class="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4">' +
      offlineBannerHtml +

      '    <!-- 1. Collapsible API Key & Model Settings -->' +
      '    <details id="ai-settings-details"' + (state.settingsOpen ? ' open' : '') + ' class="rounded-2xl border border-slate-300 dark:border-vscode-border bg-slate-50 dark:bg-vscode-elevated/80 overflow-hidden">' +
      '      <summary class="min-h-[52px] px-4 py-3 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-2 font-bold text-sm text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-vscode-elevated">' +
      '        <span class="flex items-center gap-2 min-w-0">' +
      '          <i data-lucide="key-round" aria-hidden="true" class="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0"></i>' +
      '          <span class="truncate">Cài đặt Gemini API Key' + (hasKey ? ' (' + esc(maskKey(state.apiKey)) + ')' : '') + '</span>' +
      '        </span>' +
      '        <span class="text-xs font-semibold text-sky-700 dark:text-sky-400 shrink-0">' + (state.settingsOpen ? 'Thu gọn' : 'Mở cài đặt') + '</span>' +
      '      </summary>' +
      '      <div class="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-vscode-border space-y-3">' +
      '        <div class="space-y-1.5">' +
      '          <label for="ai-api-key-input" class="block text-sm font-bold text-slate-800 dark:text-slate-200">Gemini API Key (Google AI Studio)</label>' +
      '          <div class="flex items-stretch gap-2">' +
      '            <input id="ai-api-key-input" name="geminiApiKey" type="' + (state.showApiKey ? 'text' : 'password') + '" ' +
      '              value="' + esc(state.keyDraft) + '" placeholder="Dán API Key dạng AIza..." ' +
      '              autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" ' +
      '              class="flex-1 min-w-0 min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-vscode-border bg-white dark:bg-vscode-bg ' +
      '              text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-400 ' +
      '              focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500">' +
      '            <button type="button" data-action="toggle-key-visibility" aria-pressed="' + (state.showApiKey ? 'true' : 'false') + '" ' +
      '              aria-label="' + (state.showApiKey ? 'Ẩn API Key' : 'Hiện API Key') + '" ' +
      '              class="min-h-[48px] min-w-[48px] px-3 rounded-xl border border-slate-300 dark:border-vscode-border bg-white hover:bg-slate-100 dark:bg-vscode-bg dark:hover:bg-vscode-elevated ' +
      '              text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 transition-colors">' +
      '              <i data-lucide="' + (state.showApiKey ? 'eye-off' : 'eye') + '" aria-hidden="true" class="w-5 h-5"></i>' +
      '            </button>' +
      '          </div>' +
      '          <p class="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">' +
      '            Key chỉ lưu trực tiếp trên máy này (<code class="font-mono">localStorage</code>). Chưa có Key? Bấm nút dưới để lấy miễn phí tại Google AI Studio (không cần Key vẫn dùng được toàn bộ 4 tab offline).' +
      '          </p>' +
      '          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" ' +
      '            class="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-xl border border-sky-400 dark:border-cyan-500/40 bg-sky-50 hover:bg-sky-100 dark:bg-cyan-950/50 dark:hover:bg-cyan-950/80 font-bold text-sm text-sky-900 dark:text-cyan-200 transition-colors">' +
      '            <i data-lucide="external-link" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '            <span>Mở Google AI Studio lấy API Key miễn phí</span>' +
      '          </a>' +
      '        </div>' +

      '        <div class="space-y-1.5">' +
      '          <label for="ai-model-select" class="block text-sm font-bold text-slate-800 dark:text-slate-200">Model Gemini</label>' +
      '          <select id="ai-model-select" name="geminiModel" ' +
      '            class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-vscode-border bg-white dark:bg-vscode-bg ' +
      '            text-base text-slate-900 dark:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500">' +
      modelOptionsHtml +
      '          </select>' +
      '          <p class="text-xs text-slate-600 dark:text-vscode-muted leading-relaxed">' +
      '            Mặc định dùng <strong class="text-slate-800 dark:text-slate-200">gemini-4-hydrogen</strong> (thay thế bản cũ gemini-2.5-flash đã ngừng hỗ trợ).' +
      '          </p>' +
      '        </div>' +

      keyFeedbackHtml +

      '        <div class="grid grid-cols-2 gap-2.5 pt-0.5">' +
      '          <button type="button" data-action="save-api-key" ' +
      '            class="min-h-[48px] px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-extrabold text-sm flex items-center justify-center gap-1.5 transition-colors ' +
      '            focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500">' +
      '            <i data-lucide="save" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '            <span>Lưu Key</span>' +
      '          </button>' +
      '          <button type="button" data-action="delete-api-key" ' +
      '            class="min-h-[48px] px-4 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-950/70 ' +
      '            text-red-700 dark:text-red-300 font-bold text-sm flex items-center justify-center gap-1.5 transition-colors">' +
      '            <i data-lucide="trash-2" aria-hidden="true" class="w-4 h-4 shrink-0"></i>' +
      '            <span>Xóa Key</span>' +
      '          </button>' +
      '        </div>' +
      '      </div>' +
      '    </details>' +

      '    <!-- 2. Main Inspection Form -->' +
      '    <form id="ai-analyze-form" aria-label="Gửi ảnh hoặc triệu chứng cho AI phân tích" class="space-y-4" novalidate>' +

      '      <!-- Vehicle selector for better context + case log prefill -->' +
      '      <div class="space-y-1.5">' +
      '        <label for="ai-vehicle-select" class="block text-sm font-bold text-slate-800 dark:text-slate-200">Dòng xe đang sửa (giúp AI đo chuẩn áp)</label>' +
      '        <select id="ai-vehicle-select" name="vehicleFilter" ' +
      '          class="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 dark:border-vscode-border bg-slate-50 dark:bg-vscode-bg ' +
      '          text-base text-slate-900 dark:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500">' +
      vehicleOptionsHtml +
      '        </select>' +
      '      </div>' +

      '      <!-- Camera / Photo Upload Area -->' +
      '      <div class="space-y-2">' +
      '        <span class="block text-sm font-bold text-slate-800 dark:text-slate-200">Chụp / Chọn ảnh linh kiện, bó dây hoặc mặt đồng hồ VOM</span>' +
      '        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
      '          <label for="ai-camera-input" ' +
      '            class="min-h-[52px] px-4 rounded-xl border-2 border-dashed border-sky-400 dark:border-sky-600 bg-sky-50/80 hover:bg-sky-100 dark:bg-sky-950/35 dark:hover:bg-sky-950/60 ' +
      '            text-sky-900 dark:text-sky-200 font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors">' +
      '            <i data-lucide="camera" aria-hidden="true" class="w-5 h-5 shrink-0"></i>' +
      '            <span>Chụp ảnh trực tiếp</span>' +
      '          </label>' +
      '          <input id="ai-camera-input" name="cameraPhoto" type="file" accept="image/*" capture="environment" class="sr-only">' +

      '          <label for="ai-gallery-input" ' +
      '            class="min-h-[52px] px-4 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 hover:bg-slate-200 dark:bg-[#182744] dark:hover:bg-slate-700 ' +
      '            text-slate-900 dark:text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors">' +
      '            <i data-lucide="image-plus" aria-hidden="true" class="w-5 h-5 shrink-0"></i>' +
      '            <span>Chọn ảnh có sẵn</span>' +
      '          </label>' +
      '          <input id="ai-gallery-input" name="galleryPhoto" type="file" accept="image/*" class="sr-only">' +
      '        </div>' +
      imagePreviewHtml +
      '      </div>' +

      '      <!-- 3 Quick Prompt Chips -->' +
      '      <div class="space-y-1.5">' +
      '        <span class="block text-sm font-bold text-slate-800 dark:text-slate-200">Gợi ý hỏi nhanh (chạm để điền mẫu)</span>' +
      '        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">' +
      chipsHtml +
      '        </div>' +
      '      </div>' +

      '      <!-- Symptom / Question Textarea -->' +
      '      <div class="space-y-1.5">' +
      '        <label for="ai-symptom-input" class="block text-sm font-bold text-slate-800 dark:text-slate-200">Mô tả triệu chứng / tình trạng xe</label>' +
      '        <textarea id="ai-symptom-input" name="symptom" rows="3" enterkeyhint="send" ' +
      '          placeholder="Ví dụ: Bật khóa có đèn đồng hồ, đo cọc bình 51V nhưng vặn ga bánh khựng rồi kêu tạch tạch, giắc 3 dây pha hơi chảy nhựa..." ' +
      '          class="w-full min-h-[96px] p-3.5 rounded-xl border border-slate-300 dark:border-vscode-border bg-white dark:bg-vscode-bg ' +
      '          text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-600 dark:placeholder:text-slate-400 resize-y ' +
      '          focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500">' + esc(state.symptomText) + '</textarea>' +
      '      </div>' +

      errorHtml +

      '      <!-- Primary Submit + Cancel (while loading) -->' +
      '      <div class="flex items-stretch gap-2">' +
      '        <button type="submit" ' + (state.loading || state.imageProcessing ? 'disabled ' : '') +
      '          class="flex-1 min-h-[52px] px-5 rounded-xl font-extrabold text-base flex items-center justify-center gap-2 shadow-sm transition-colors ' +
      (state.loading || state.imageProcessing
        ? 'bg-sky-700/75 text-white cursor-wait'
        : 'bg-sky-700 hover:bg-sky-800 text-white') +
      '          focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500">' +
      (state.loading
        ? '<i data-lucide="loader-2" aria-hidden="true" class="w-5 h-5 animate-spin shrink-0"></i><span>Đang gửi AI phân tích...</span>'
        : '<i data-lucide="sparkles" aria-hidden="true" class="w-5 h-5 shrink-0"></i><span>Phân tích ngay</span>') +
      '        </button>' +
      (state.loading
        ? '<button type="button" data-action="cancel-ai-request" ' +
          'class="min-h-[52px] px-4 rounded-xl border border-slate-300 dark:border-cyan-500/25 bg-slate-100 hover:bg-slate-200 dark:bg-[#182744] dark:hover:bg-slate-700 ' +
          'text-slate-900 dark:text-white font-bold text-sm shrink-0">Hủy</button>'
        : '') +
      '      </div>' +

      '    </form>' +

      '    <!-- 3. AI Result Area -->' +
      renderResultSection(state.result) +

      '  </div>' +
      '</div>';

    refreshIcons();
  }

  function handleSaveApiKey(dialog) {
    var input = dialog.querySelector('#ai-api-key-input');
    var modelSelect = dialog.querySelector('#ai-model-select');
    var keyVal = input ? String(input.value || '').trim() : '';
    var modelVal = modelSelect && isValidModelId(modelSelect.value) ? modelSelect.value : DEFAULT_MODEL;

    if (!keyVal) {
      state.keyFeedback = { type: 'error', text: 'Vui lòng dán Gemini API Key trước khi bấm Lưu.' };
      state.settingsOpen = true;
      renderDialogContent(dialog);
      var focusInput = dialog.querySelector('#ai-api-key-input');
      if (focusInput) focusInput.focus();
      announce(state.keyFeedback.text);
      return;
    }

    state.apiKey = keyVal;
    state.keyDraft = keyVal;
    state.model = modelVal;
    state.showApiKey = false;
    var ok = saveApiKeyToStorage(keyVal, modelVal);
    state.settingsOpen = false;
    state.errorMessage = '';
    state.keyFeedback = ok
      ? { type: 'success', text: 'Đã lưu API Key và model ' + modelVal + ' thành công!' }
      : { type: 'info', text: 'Đã áp dụng Key cho phiên này (trình duyệt đang chặn lưu localStorage).' };

    renderHeaderButton();
    renderDialogContent(dialog);
    announce('Đã lưu API Key thành công.');
  }

  function handleDeleteApiKey(dialog) {
    clearApiKeyFromStorage();
    state.apiKey = '';
    state.keyDraft = '';
    state.showApiKey = false;
    state.settingsOpen = true;
    state.keyFeedback = { type: 'info', text: 'Đã xóa API Key khỏi máy.' };
    renderHeaderButton();
    renderDialogContent(dialog);
    var input = dialog.querySelector('#ai-api-key-input');
    if (input) input.focus();
    announce('Đã xóa API Key.');
  }

  function handlePhotoSelected(dialog, file) {
    if (!file) return;
    state.imageProcessing = true;
    state.errorMessage = '';
    renderDialogContent(dialog);

    compressImageFile(file)
      .then(function (compressed) {
        state.image = compressed;
        state.imageProcessing = false;
        renderDialogContent(dialog);
        announce('Đã nén ảnh xong, dung lượng ' + compressed.sizeKb + ' KB.');
      })
      .catch(function (err) {
        state.imageProcessing = false;
        state.errorMessage = (err && err.message) ? err.message : 'Không xử lý được ảnh đã chọn.';
        renderDialogContent(dialog);
        announce(state.errorMessage);
      });
  }

  function handleAnalyzeSubmit(dialog) {
    if (state.loading || state.imageProcessing) return;

    var keyInput = dialog.querySelector('#ai-api-key-input');
    if (!state.apiKey && keyInput && keyInput.value.trim()) {
      state.apiKey = keyInput.value.trim();
      saveApiKeyToStorage(state.apiKey, state.model);
      renderHeaderButton();
    }

    if (!state.apiKey) {
      state.settingsOpen = true;
      state.errorMessage = 'Bạn chưa nhập Gemini API Key. Hãy dán Key từ Google AI Studio vào mục Cài đặt ở trên rồi bấm "Lưu Key".';
      renderDialogContent(dialog);
      var focusKey = dialog.querySelector('#ai-api-key-input');
      if (focusKey) focusKey.focus();
      announce(state.errorMessage);
      return;
    }

    var symptomText = String(state.symptomText || '').trim();
    if (!symptomText && !state.image) {
      state.errorMessage = 'Hãy chụp/chọn ít nhất 1 ảnh linh kiện hoặc nhập mô tả triệu chứng của xe trước khi phân tích.';
      renderDialogContent(dialog);
      var focusArea = dialog.querySelector('#ai-symptom-input');
      if (focusArea) focusArea.focus();
      announce(state.errorMessage);
      return;
    }

    var vehicleLabel = getVehicleLabel(state.vehicleFilter);
    var composedPrompt = '';
    if (state.vehicleFilter && state.vehicleFilter !== 'all' && vehicleLabel) {
      composedPrompt += 'Dòng xe: ' + vehicleLabel + '.\n';
    }
    if (symptomText) {
      composedPrompt += 'Mô tả / Yêu cầu của thợ: ' + symptomText;
    } else {
      composedPrompt += 'Mô tả / Yêu cầu của thợ: Hãy soi ảnh linh kiện / bó dây / đồng hồ VOM này và hướng dẫn đo kiểm an toàn theo đủ 4 mục.';
    }

    if (activeAbortController) {
      try { activeAbortController.abort(); } catch (e) {}
    }

    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    activeAbortController = controller;
    var mySeq = ++requestSeq;
    var timeoutId = null;

    if (controller) {
      timeoutId = window.setTimeout(function () {
        try { controller.abort(); } catch (e) {}
      }, REQUEST_TIMEOUT_MS);
    }

    state.loading = true;
    state.errorMessage = '';
    renderDialogContent(dialog);
    announce('Đang gửi dữ liệu tới Gemini AI...');

    var usedModel = state.model;
    var usedImage = Boolean(state.image);
    var symptomSnapshot = symptomText;

    callGeminiApi(state.apiKey, usedModel, composedPrompt, state.image, controller ? controller.signal : undefined)
      .then(function (rawText) {
        if (timeoutId) window.clearTimeout(timeoutId);
        if (mySeq !== requestSeq) return;
        activeAbortController = null;
        state.loading = false;

        var now = new Date();
        var pad = function (n) { return n < 10 ? '0' + n : String(n); };
        var timeStr = pad(now.getHours()) + ':' + pad(now.getMinutes());

        state.result = {
          rawText: rawText,
          sections: parseFourSections(rawText),
          model: usedModel,
          timestamp: timeStr,
          usedImage: usedImage,
          symptomSnapshot: symptomSnapshot
        };

        renderDialogContent(dialog);
        announce('AI đã phân tích xong. Kiểm tra mục Cảnh báo an toàn trước khi đo.');

        var resultEl = dialog.querySelector('#ai-result-section');
        if (resultEl && typeof resultEl.scrollIntoView === 'function') {
          resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      })
      .catch(function (err) {
        if (timeoutId) window.clearTimeout(timeoutId);
        if (mySeq !== requestSeq) return;
        activeAbortController = null;
        state.loading = false;
        if (!(err && err.status) && !(err && err.friendly) && !(err && err.name === 'AbortError')) {
          state.networkVerifiedOnline = false;
        }
        state.errorMessage = (err && err.friendly && err.message)
          ? err.message
          : mapFriendlyApiError(err && err.status, null, err);
        renderDialogContent(dialog);
        announce(state.errorMessage);
      });
  }

  function extractSuggestedParts(text) {
    var plain = stripMarkdownPlain(text);
    if (!plain) return '';
    var keywords = [
      'tay ga', 'mắt hall', 'cảm biến hall', 'ic đa năng', 'ic điều tốc', 'mosfet',
      'ắc quy', 'bộ bình', 'bộ sạc', 'pin lithium', 'mạch bms', 'cb tổng', 'aptomat',
      'cầu chì', 'ổ khóa', 'công tắc phanh', 'bộ đổi nguồn 12v', 'rơ-le xi nhan',
      'đầu cốt', 'giắc pha', 'dây pha', 'bạc đạn', 'bố thắng'
    ];
    var lower = plain.toLowerCase();
    var found = [];
    for (var i = 0; i < keywords.length; i++) {
      if (lower.indexOf(keywords[i]) !== -1 && found.indexOf(keywords[i]) === -1) {
        found.push(keywords[i]);
      }
      if (found.length >= 3) break;
    }
    if (found.length === 0) return '';
    return 'Cần kiểm tra/thay: ' + found.join(', ');
  }

  function handleSaveToCaseLog(dialog) {
    if (!state.result) return;

    var vehicleFilter = state.vehicleFilter || 'all';
    var vehicleLabel = vehicleFilter !== 'all' ? getVehicleLabel(vehicleFilter) : '';
    var symptomRaw = state.result.symptomSnapshot || state.symptomText || '';
    var safetyPlain = state.result.sections ? stripMarkdownPlain(state.result.sections.safety) : '';
    var identifyPlain = state.result.sections ? stripMarkdownPlain(state.result.sections.identify) : '';
    var vomPlain = state.result.sections ? stripMarkdownPlain(state.result.sections.vomSteps) : '';
    var conclusionPlain = state.result.sections ? stripMarkdownPlain(state.result.sections.conclusion) : stripMarkdownPlain(state.result.rawText);

    var prefillSymptom = symptomRaw
      ? '[AI] ' + truncate(symptomRaw, 160)
      : (state.result.usedImage
        ? '[AI soi ảnh] ' + truncate(identifyPlain || 'Kiểm tra linh kiện / VOM qua ảnh', 150)
        : '[AI] Ca bệnh phân tích bởi Trợ lý AI');

    var prefillCause = truncate(
      conclusionPlain || identifyPlain || stripMarkdownPlain(state.result.rawText),
      260
    );

    var prefillParts = extractSuggestedParts(conclusionPlain + ' ' + identifyPlain);

    var noteParts = [];
    if (vomPlain) noteParts.push('Đo VOM: ' + truncate(vomPlain, 220));
    if (safetyPlain) noteParts.push('An toàn: ' + truncate(safetyPlain, 140));
    noteParts.push('Nguồn: AI ' + (state.result.model || DEFAULT_MODEL) + ' (' + (state.result.timestamp || '') + ')');
    var prefillNotes = noteParts.join('\n');

    if (dialog && typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    }

    window.dispatchEvent(new CustomEvent('app:prefill-case', {
      detail: {
        vehicleFilter: vehicleFilter,
        vehicle: vehicleLabel,
        symptom: prefillSymptom,
        cause: prefillCause,
        parts: prefillParts,
        notes: prefillNotes
      }
    }));

    announce('Đã đẩy kết quả AI sang biểu mẫu Nhật ký ca bệnh.');
  }

  function ensureDialog() {
    var existing = document.getElementById(DIALOG_ID);
    if (existing) return existing;

    var dialog = document.createElement('dialog');
    dialog.id = DIALOG_ID;
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'ai-modal-heading');
    dialog.className =
      'w-[calc(100%-1rem)] sm:w-[calc(100%-2rem)] max-w-2xl max-h-[92dvh] rounded-2xl p-0 ' +
      'border border-slate-200/90 dark:border-cyan-500/25 bg-white dark:bg-[#111C33] ' +
      'text-slate-900 dark:text-slate-100 shadow-2xl overflow-hidden';

    document.body.appendChild(dialog);

    if (window.App.Utils && typeof window.App.Utils.enableDialogLightDismissFallback === 'function') {
      window.App.Utils.enableDialogLightDismissFallback(dialog);
    }

    bindDialogEvents(dialog);
    renderDialogContent(dialog);
    return dialog;
  }

  function bindDialogEvents(dialog) {
    if (dialog.dataset.aiDialogBound === '1') return;
    dialog.dataset.aiDialogBound = '1';

    dialog.addEventListener('close', function () {
      dialog.returnValue = '';
    });

    // Keep <details> open state synced with state.settingsOpen
    dialog.addEventListener('toggle', function (e) {
      if (e.target && e.target.id === 'ai-settings-details') {
        state.settingsOpen = Boolean(e.target.open);
        var labelSpan = e.target.querySelector('summary > span:last-child');
        if (labelSpan) {
          labelSpan.textContent = state.settingsOpen ? 'Thu gọn' : 'Mở cài đặt';
        }
      }
    }, true);

    dialog.addEventListener('input', function (e) {
      if (!e.target) return;
      if (e.target.id === 'ai-symptom-input') {
        state.symptomText = e.target.value;
        if (state.errorMessage) {
          state.errorMessage = '';
        }
        return;
      }
      if (e.target.id === 'ai-api-key-input') {
        state.keyDraft = e.target.value;
        if (state.keyFeedback && state.keyFeedback.type === 'error') {
          state.keyFeedback = null;
        }
      }
    });

    dialog.addEventListener('keydown', function (e) {
      if (e.target && e.target.id === 'ai-symptom-input' && e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.isComposing) {
        e.preventDefault();
        handleAnalyzeSubmit(dialog);
      }
    });

    dialog.addEventListener('change', function (e) {
      if (!e.target) return;
      if (e.target.id === 'ai-model-select') {
        if (isValidModelId(e.target.value)) {
          state.model = e.target.value;
          saveModelToStorage(state.model);
          var headerModelSpan = dialog.querySelector('#ai-modal-heading + div > span:last-child');
          if (headerModelSpan) headerModelSpan.textContent = state.model;
        }
        return;
      }
      if (e.target.id === 'ai-vehicle-select') {
        state.vehicleFilter = e.target.value || 'all';
        return;
      }
      if (e.target.id === 'ai-camera-input' || e.target.id === 'ai-gallery-input') {
        var file = e.target.files && e.target.files[0];
        if (file) {
          handlePhotoSelected(dialog, file);
        }
        e.target.value = '';
      }
    });

    dialog.addEventListener('submit', function (e) {
      if (!e.target || e.target.id !== 'ai-analyze-form') return;
      e.preventDefault();
      handleAnalyzeSubmit(dialog);
    });

    dialog.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');

      if (action === 'close-ai-modal') {
        if (typeof dialog.close === 'function') dialog.close();
        return;
      }

      if (action === 'toggle-key-visibility') {
        var keyInput = dialog.querySelector('#ai-api-key-input');
        if (keyInput) state.keyDraft = keyInput.value;
        state.showApiKey = !state.showApiKey;
        renderDialogContent(dialog);
        var nextInput = dialog.querySelector('#ai-api-key-input');
        if (nextInput) {
          nextInput.focus();
        }
        return;
      }

      if (action === 'save-api-key') {
        handleSaveApiKey(dialog);
        return;
      }

      if (action === 'delete-api-key') {
        handleDeleteApiKey(dialog);
        return;
      }

      if (action === 'remove-ai-image') {
        state.image = null;
        renderDialogContent(dialog);
        announce('Đã xóa ảnh khỏi khung soi.');
        return;
      }

      if (action === 'apply-quick-chip') {
        var chipId = btn.getAttribute('data-chip-id');
        var matched = null;
        for (var i = 0; i < QUICK_CHIPS.length; i++) {
          if (QUICK_CHIPS[i].id === chipId) {
            matched = QUICK_CHIPS[i];
            break;
          }
        }
        if (matched) {
          var currentText = String(state.symptomText || '').trim();
          var isExistingChipPrompt = QUICK_CHIPS.some(function (c) {
            return c.prompt === currentText;
          });
          state.activeChipId = matched.id;
          if (!currentText || isExistingChipPrompt) {
            state.symptomText = matched.prompt;
          } else if (currentText.indexOf(matched.prompt) === -1) {
            state.symptomText = matched.prompt + '\n\nGhi chú thêm: ' + currentText;
          }
          state.errorMessage = '';
          renderDialogContent(dialog);
          var textarea = dialog.querySelector('#ai-symptom-input');
          if (textarea) {
            textarea.focus();
            if (typeof textarea.setSelectionRange === 'function') {
              textarea.setSelectionRange(textarea.value.length, textarea.value.length);
            }
          }
        }
        return;
      }

      if (action === 'cancel-ai-request') {
        if (activeAbortController) {
          try { activeAbortController.abort(); } catch (err) {}
          activeAbortController = null;
        }
        requestSeq++;
        state.loading = false;
        state.errorMessage = 'Bạn đã hủy yêu cầu phân tích.';
        renderDialogContent(dialog);
        announce('Đã hủy yêu cầu phân tích AI.');
        return;
      }

      if (action === 'save-ai-to-caselog') {
        handleSaveToCaseLog(dialog);
        return;
      }

      if (action === 'reset-ai-case') {
        state.image = null;
        state.symptomText = '';
        state.activeChipId = '';
        state.result = null;
        state.errorMessage = '';
        renderDialogContent(dialog);
        var bodyScroll = dialog.querySelector('#ai-modal-scroll-body');
        if (bodyScroll) bodyScroll.scrollTop = 0;
        announce('Đã làm mới khung Trợ lý AI.');
      }
    });
  }

  window.App.Modules.aiAssistant = {
    render: function (containerId) {
      var el = document.getElementById(containerId);
      if (!el) return;
      containerRef = el;
      loadSettings();
      renderHeaderButton();
      ensureDialog();
    },

    init: function () {
      loadSettings();
      var dialog = ensureDialog();

      var openDialog = function () {
        if (dialog && typeof dialog.showModal === 'function') {
          loadSettings();
          renderHeaderButton();
          renderDialogContent(dialog);
          if (!dialog.open) {
            dialog.showModal();
          }
        }
      };

      var syncAiOfflineBanner = function () {
        var offlineEl = dialog ? dialog.querySelector('#ai-offline-banner') : null;
        if (!offlineEl) return;
        var show = shouldShowOfflineHint();
        offlineEl.hidden = !show;
        offlineEl.classList.toggle('hidden', !show);
        offlineEl.classList.toggle('inline-flex', show);
      };

      var handleNetworkEvent = function () {
        state.networkVerifiedOnline = false;
        syncAiOfflineBanner();
      };

      var handleVisibilityChange = function () {
        if (document.visibilityState !== 'visible') return;
        if (typeof navigator !== 'undefined' && navigator.onLine !== false) {
          state.networkVerifiedOnline = false;
        }
        syncAiOfflineBanner();
      };

      if (!openEventBound) {
        openEventBound = true;
        window.addEventListener('app:open-ai', openDialog);
        window.addEventListener('online', handleNetworkEvent);
        window.addEventListener('offline', handleNetworkEvent);
        document.addEventListener('visibilitychange', handleVisibilityChange);
      }

      if (!containerRef || containerRef.dataset.aiBound === '1') return;

      containerRef.dataset.aiBound = '1';
      containerRef.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-action="open-ai-modal"]');
        if (btn) {
          openDialog();
        }
      });
    }
  };
})();
