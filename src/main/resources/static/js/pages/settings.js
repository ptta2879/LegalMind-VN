/*
 * Copyright 2026 Pham Thai Thien An
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/* =============================================================
   settings.js  –  Settings Page
   ============================================================= */

var PageSettings = {
  render: function() {
    // Navigation active state handled by router

    var raw = MockAPI.getRawData();
    var html = '' +
      
      '<div class="card">' +
        '<div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">' +
          '<div class="space-y-2">' +
            '<h4 class="m-0 leading-tight text-slate-900">Cài đặt truy xuất kho bản án</h4>' +
            '<p class="m-0 max-w-[68rem] leading-relaxed text-slate-500">Đây là các cài đặt liên quan đến việc truy xuất và hiển thị dữ liệu từ kho bản án.</p>' +
          '</div>' +
          '<div class="flex items-center justify-end">' +
            '<span id="settings-save-status" class="inline-flex items-center gap-1.5 text-slate-400"></span>' +
          '</div>' +
        '</div>' +

        '<div class="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">' +
          '<label class="group grid min-h-[220px] cursor-pointer gap-5 rounded-[1.4rem] border border-sky-200/60 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.35),_transparent_45%),linear-gradient(180deg,_rgba(255,255,255,0.38),_rgba(240,249,255,0.2))] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_18px_38px_rgba(14,116,144,0.12)] transition duration-300 hover:-translate-y-0.5 hover:border-sky-300/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_22px_42px_rgba(14,116,144,0.16)]" for="settings-improve-accurency-toggle">' +
            '<div class="flex items-center justify-between gap-4">' +
              '<span class="font-bold uppercase tracking-[0.12em] text-sky-700">Cải thiện độ chính xác</span>' +
              '<span id="settings-improve-accurency" class="inline-flex min-w-[4.8rem] items-center justify-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1.5 font-bold text-sky-700">Bật</span>' +
            '</div>' +
            '<div>' +
              '<h5 class="m-0 mb-1.5 text-slate-900">Improve Accuracy</h5>' +
              '<p class="m-0 font-normal leading-relaxed text-slate-600">Khi bật tính năng này, hệ thống sẽ sử dụng các thuật toán nâng cao để cải thiện độ chính xác của dữ liệu truy xuất. Nhưng nó sẽ ảnh hưởng đến hiệu suất.</p>' +
            '</div>' +
            '<span class="relative inline-flex h-11 w-20">' +
              '<input id="settings-improve-accurency-toggle" class="peer sr-only" type="checkbox">' +
              '<span class="absolute inset-0 rounded-full bg-gradient-to-r from-sky-200 to-sky-400 shadow-[inset_0_1px_2px_rgba(255,255,255,0.55),0_8px_16px_rgba(2,132,199,0.2)] transition-all duration-200 peer-checked:from-sky-400 peer-checked:to-sky-600"></span>' +
              '<span class="pointer-events-none absolute top-1 left-1 h-9 w-9 rounded-full bg-white shadow-[0_4px_10px_rgba(14,116,144,0.25)] transition-transform duration-200 peer-checked:translate-x-9"></span>' +
            '</span>' +
          '</label>' +

          '<div class="grid min-h-[220px] gap-5 rounded-[1.4rem] border border-sky-200/60 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.35),_transparent_45%),linear-gradient(180deg,_rgba(255,255,255,0.38),_rgba(240,249,255,0.2))] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_18px_38px_rgba(14,116,144,0.12)] transition duration-300 hover:-translate-y-0.5 hover:border-sky-300/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_22px_42px_rgba(14,116,144,0.16)]">' +
            '<div class="flex items-center justify-between gap-4">' +
              '<span class="font-bold uppercase tracking-[0.12em] text-sky-700">Ngưỡng liên quan tối thiểu</span>' +
              '<span id="settings-threshold-vectordb-value" class="inline-flex min-w-[4.8rem] items-center justify-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1.5 font-bold text-sky-700">72%</span>' +
            '</div>' +
            '<div>' +
              '<h5 class="m-0 mb-1.5 text-slate-900">Result Threshold</h5>' +
              '<p class="m-0 font-normal leading-relaxed text-slate-600">Mức độ tương đồng khi tìm kiếm các bản án tương tự mức càn thấp kết quả sẽ được nhiều hơn.</p>' +
            '</div>' +
            '<div class="space-y-3">' +
              '<input id="settings-threshold-vectordb" class="m-0 h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-sky-100 via-sky-300 to-sky-500 accent-sky-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]" type="range" min="10" max="100" value="75">' +
              '<div class="flex items-center justify-between font-medium text-slate-500">' +
                '<span>10%</span>' +
                '<span>100%</span>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div id="settings-verification-card" class="grid min-h-[220px] gap-5 rounded-[1.4rem] border border-sky-200/60 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.35),_transparent_45%),linear-gradient(180deg,_rgba(255,255,255,0.38),_rgba(240,249,255,0.2))] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_18px_38px_rgba(14,116,144,0.12)] transition duration-300 hover:-translate-y-0.5 hover:border-sky-300/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_22px_42px_rgba(14,116,144,0.16)]">' +
            '<div class="flex items-center justify-between gap-4">' +
              '<span class="font-bold uppercase tracking-[0.12em] text-sky-700">Ngưỡng kiểm định</span>' +
              '<span id="settings-rescoring-minscore-value" class="inline-flex min-w-[4.8rem] items-center justify-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1.5 font-bold text-sky-700">58%</span>' +
            '</div>' +
            '<div>' +
              '<h5 class="m-0 mb-1.5 text-slate-900">Verification Threshold</h5>' +
              '<p class="m-0 font-normal leading-relaxed text-slate-600">Chỉ giữ lại những kết quả mà mô hình AI chắc chắn nhất sau khi đã kiểm tra lại. Đây là tính năng chỉ được sử dụng khi bật Improve Accuracy mode.</p>' +
            '</div>' +
            '<div class="space-y-3">' +
              '<input id="settings-rescoring-minscore" class="m-0 h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-sky-100 via-sky-300 to-sky-500 accent-sky-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]" type="range" min="10" max="100" value="75">' +
              '<div class="flex items-center justify-between font-medium text-slate-500">' +
                '<span>10%</span>' +
                '<span>100%</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    // raw.cases.forEach(function (c) {
    //   html += '<tr><td>' + c.maSo + '</td><td>' + c.tenVuViec + '</td><td>' + c.loaiVuViec + '</td><td>' + c.trangThai + '</td></tr>';
    // });

    // html += '</tbody></table></div></div>' +
    //   '<div class="card">' +
    //     '<h4 class="card-title">📚 Án lệ tham chiếu (' + raw.references.length + ')</h4>' +
    //     '<div class="table-wrapper"><table>' +
    //       '<thead><tr><th>Mã số</th><th>Tên</th><th>Loại</th><th>Năm</th><th>Kết quả</th></tr></thead><tbody>';

    // raw.references.forEach(function (r) {
    //   html += '<tr><td>' + r.maSo + '</td><td>' + r.tenVuViec + '</td><td>' + r.loaiVuViec + '</td><td>' + r.namXuLy + '</td><td>' + (r.ketQua || '—') + '</td></tr>';
    // });

    // html += '</tbody></table></div></div>' +
    //   '<div class="card">' +
    //     '<h4 class="card-title">👤 Tài khoản mẫu</h4>' +
    //     '<div class="table-wrapper"><table>' +
    //       '<thead><tr><th>Username</th><th>Password</th><th>Tên</th></tr></thead><tbody>';

    // raw.users.forEach(function (u) {
    //   html += '<tr><td>' + u.username + '</td><td>' + u.password + '</td><td>' + u.name + '</td></tr>';
    // });

    html += '</tbody></table></div></div>';

    $('#main-content').html(html);

    this._initSettings();
    this.bindEvents();
  },

  /* ── Constants ──────────────────────────────────────────── */
  LS_KEY: 'retrievalSettings',

  DEFAULT_SETTINGS: {
    improveAccuracy: false,
    thresholdVectordb: 75,
    rescoringMinscore: 75
  },

  /* ── Helpers ─────────────────────────────────────────────── */
  _syncRange: function (inputSel, outputSel) {
    $(outputSel).text($(inputSel).val() + '%');
  },

  _applySettings: function (s) {
    // Switch
    var $toggle = $('#settings-improve-accurency-toggle');
    $toggle.prop('checked', !!s.improveAccuracy);
    $('#settings-improve-accurency').text(s.improveAccuracy ? 'Bật' : 'Tắt');

    // Ranges
    $('#settings-threshold-vectordb').val(s.thresholdVectordb);
    this._syncRange('#settings-threshold-vectordb', '#settings-threshold-vectordb-value');

    $('#settings-rescoring-minscore').val(s.rescoringMinscore);
    this._syncRange('#settings-rescoring-minscore', '#settings-rescoring-minscore-value');

    // Card visibility
    this._toggleVerificationCard(!!s.improveAccuracy);
  },

  _toggleVerificationCard: function (show) {
    var $card = $('#settings-verification-card');
    var $input = $('#settings-rescoring-minscore');
    if (show) {
      $input.prop('disabled', false);
      $card.removeClass('opacity-60 pointer-events-none');
      $card.find('h5, p, span').removeClass('text-slate-400');
      $input.removeClass('cursor-not-allowed opacity-60');
    } else {
      $input.prop('disabled', true);
      $card.addClass('opacity-60 pointer-events-none');
      $card.find('h5, p, span').addClass('text-slate-400');
      $input.addClass('cursor-not-allowed opacity-60');
    }
  },

  _collectSettings: function () {
    return {
      improveAccuracy: $('#settings-improve-accurency-toggle').is(':checked'),
      thresholdVectordb: parseInt($('#settings-threshold-vectordb').val(), 10),
      rescoringMinscore: parseInt($('#settings-rescoring-minscore').val(), 10)
    };
  },

  _normalizeSettings: function (s) {
    var base = $.extend({}, this.DEFAULT_SETTINGS);
    var input = s;

    // Accept JSON string responses and wrapped payloads.
    if (typeof input === 'string') {
      try { input = JSON.parse(input); } catch (e) { input = {}; }
    }

    if (input && typeof input === 'object' && input.data && typeof input.data === 'object') {
      input = input.data;
    }

    if (!input || typeof input !== 'object') {
      input = {};
    }

    // Support alternative key style from some backends.
    var thresholdValue = input.thresholdVectordb != null ? input.thresholdVectordb : input.thresholdVectorDb;
    var rescoringValue = input.rescoringMinscore != null ? input.rescoringMinscore : input.rescoringMinScore;
    var thresholdNum = Number(thresholdValue);
    var rescoringNum = Number(rescoringValue);

    return {
      improveAccuracy: input.improveAccuracy === true,
      thresholdVectordb: Number.isFinite(thresholdNum) ? thresholdNum : base.thresholdVectordb,
      rescoringMinscore: Number.isFinite(rescoringNum) ? rescoringNum : base.rescoringMinscore
    };
  },

  _saveSettings: function (s) {
    var payload = this._normalizeSettings(s);
    localStorage.setItem(this.LS_KEY, JSON.stringify(payload));
    $.ajax({
      type: 'POST',
      url: AppConfig.apiUrl(AppConfig.API_SETTING_RETRIEVAL),
      contentType: 'application/json',
      data: JSON.stringify(payload)
    });
    return payload;
  },

  _persistSettings: function () {
    this._saveSettings(this._collectSettings());
  },

  /* ── Init settings from server / localStorage / default ─── */
  _initSettings: function () {
    var self = this;
    var finalSettings = null;

    // 1) Apply từ localStorage ngay lập tức (không chờ server)
    try {
      var stored = localStorage.getItem(self.LS_KEY);
      if (stored) {
        finalSettings = self._normalizeSettings(JSON.parse(stored));
      }
    } catch (e) { /* ignore */ }

    if (!finalSettings) {
      finalSettings = self._normalizeSettings(self.DEFAULT_SETTINGS);
    }

    self._applySettings(finalSettings);
    localStorage.setItem(self.LS_KEY, JSON.stringify(finalSettings));

    // 2) Debounced fetch từ server để lấy dữ liệu mới nhất (override localStorage nếu thành công)
    self._debouncedFetchSettingsFromServer(700);
  },

  /* ── Debounced auto-save (localStorage immediate, API after idle) ── */
  _saveTimer: null,
  _fetchSettingsTimer: null,

  _fetchSettingsFromServer: function () {
    var self = this;
    $.ajax({
      type: 'GET',
      url: AppConfig.apiUrl(AppConfig.API_SETTING_RETRIEVAL),
      data: { screenName: 'RetrievalSettingScreen' },
      success: function (res) {
        var payload = res;

        if (payload && typeof payload === 'object' && payload.data !== undefined) {
          payload = payload.data;
        }

        if (typeof payload === 'string') {
          try {
            payload = JSON.parse(payload);
          } catch (e) {
            console.warn('Invalid retrieval settings JSON string from server:', e);
            return;
          }
        }
        if (!payload || typeof payload !== 'object') {
          return;
        }
        var s = self._normalizeSettings(payload);
        self._applySettings(s);
        localStorage.setItem(self.LS_KEY, JSON.stringify(s));
      }
    });
  },

  _debouncedFetchSettingsFromServer: function (delayMs) {
    var self = this;
    var wait = typeof delayMs === 'number' ? delayMs : 700;
    clearTimeout(self._fetchSettingsTimer);
    self._fetchSettingsTimer = setTimeout(function () {
      self._fetchSettingsFromServer();
    }, wait);
  },

  _debouncedSave: function () {
    var self = this;
    var s = self._collectSettings();
    // Always write to localStorage immediately so navigation doesn't lose data
    localStorage.setItem(self.LS_KEY, JSON.stringify(self._normalizeSettings(s)));
    // Show saving indicator
    $('#settings-save-status').html('<i data-lucide="loader-2" class="h-3.5 w-3.5 animate-spin"></i><span>Đang lưu…</span>');
    if (window.lucide) lucide.createIcons();
    // Debounce the API call: send to server 1.2s after last change
    clearTimeout(self._saveTimer);
    self._saveTimer = setTimeout(function () {
      self._saveSettings(s);
      $('#settings-save-status').html('<i data-lucide="check" class="h-3.5 w-3.5 text-emerald-500"></i><span class="text-emerald-600">Đã lưu</span>');
      if (window.lucide) lucide.createIcons();
      setTimeout(function () { $('#settings-save-status').html(''); }, 2500);
    }, 1200);
  },

  bindEvents: function() {
    var self = this;

    // Switch – Improve Accuracy
    $('#settings-improve-accurency-toggle').on('change', function () {
      var on = this.checked;
      $('#settings-improve-accurency').text(on ? 'Bật' : 'Tắt');
      self._toggleVerificationCard(on);
      self._debouncedSave();
    });

    // Range – Threshold
    $('#settings-threshold-vectordb').on('input change', function () {
      self._syncRange('#settings-threshold-vectordb', '#settings-threshold-vectordb-value');
      self._debouncedSave();
    });

    // Range – Rescoring Min Score
    $('#settings-rescoring-minscore').on('input change', function () {
      self._syncRange('#settings-rescoring-minscore', '#settings-rescoring-minscore-value');
      self._debouncedSave();
    });
  }
};
