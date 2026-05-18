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
   predict.js  –  Case Prediction Page
   ============================================================= */

var PagePredict = {
  render: function(caseIdParam) {
    // Navigation active state handled by router

    var cases = MockAPI.getCases();
    var options = '';
    cases.forEach(function (c) {
      var sel = (caseIdParam && parseInt(caseIdParam) === c.id) ? ' selected' : '';
      options += '<option value="' + c.id + '"' + sel + '>' + c.maSo + ' – ' + c.tenVuViec + '</option>';
    });

    var html = '' +
      '<h2 class="page-title">🔮 Dự Đoán Kết Quả Vụ Việc</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<label>Chọn vụ việc để dự đoán</label>' +
            '<select id="predict-case-select">' +
              '<option value="">-- Chọn vụ việc --</option>' +
              options +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;">' +
            '<button id="btn-do-predict" class="button">🔮 Dự đoán</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="predict-results"></div>';
    
    $('#main-content').html(html);

    if (caseIdParam) {
      this.doPredict(parseInt(caseIdParam));
    }

    // Bind events  
    this.bindEvents();
  },

  bindEvents: function() {
    var self = this;
    $('#btn-do-predict').on('click', function () {
      var id = parseInt($('#predict-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      self.doPredict(id);
    });
  },

  doPredict: function(caseId, targetContainer) {
    var container = targetContainer || '#predict-results';
    var result = MockAPI.predictEnhanced(caseId);
    if (!result) {
      $(container).html('<div class="card text-center"><p>Không có dữ liệu.</p></div>');
      return;
    }

    var color = result.winRate >= 60 ? '#27ae60' : (result.winRate >= 30 ? '#f39c12' : '#e74c3c');

    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">Vụ việc: ' + result.caseInfo.tenVuViec + '</h4>' +
        '<p class="text-muted">' + result.caseInfo.maSo + ' | ' + result.caseInfo.loaiVuViec + '</p>' +
      '</div>' +
      '<div class="card prediction-result">' +
        '<div class="prediction-percent" style="color:' + color + '">' + result.winRate + '%</div>' +
        '<div class="prediction-label">Tỷ lệ thắng kiện dự đoán</div>' +
        '<div class="mt-2">' +
          '<div class="progress-bar-wrapper" style="max-width:400px;margin:0 auto;">' +
            '<div class="progress-bar-fill" style="width:' + result.winRate + '%;background:' + color + ';"></div>' +
          '</div>' +
        '</div>' +
        '<h4 class="mt-2">' + result.suggestedOutcome + '</h4>' +
        '<p class="text-muted">Dựa trên ' + result.similarCount + ' vụ việc tương tự trong cơ sở dữ liệu</p>' +
      '</div>' +
      '<div class="prediction-details">' +
        '<div class="card">' +
          '<h4 class="card-title">💰 Dự Đoán Mức Bồi Thường</h4>' +
          '<div class="compensation-range">' +
            '<div class="comp-item"><span class="comp-label">Thấp nhất:</span> <span class="comp-value">' + this.formatCurrency(result.compensation.min) + '</span></div>' +
            '<div class="comp-item"><span class="comp-label">Trung bình:</span> <span class="comp-value highlight">' + this.formatCurrency(result.compensation.average) + '</span></div>' +
            '<div class="comp-item"><span class="comp-label">Cao nhất:</span> <span class="comp-value">' + this.formatCurrency(result.compensation.max) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="card">' +
          '<h4 class="card-title">⚠️ Mức Độ Rủi Ro</h4>' +
          '<div class="risk-level risk-' + result.riskLevel.toLowerCase() + '">' +
            '<span class="risk-icon">' + (result.riskLevel === 'Thấp' ? '🟢' : (result.riskLevel === 'Trung bình' ? '🟡' : '🔴')) + '</span>' +
            '<span class="risk-text">' + result.riskLevel + '</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">⏱️ Timeline Dự Kiến</h4>' +
        '<p class="timeline-estimate">Thời gian xử lý dự kiến: <strong>' + result.timeline.estimated + '</strong></p>' +
        '<div class="timeline-phases">';
    
    result.timeline.phases.forEach(function(phase) {
      html += '<div class="phase-item"><span class="phase-name">' + phase.name + '</span><span class="phase-duration">' + phase.duration + '</span></div>';
    });
    
    html += '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">📋 Các yếu tố phân tích</h4>' +
        '<ul class="prediction-factors">';

    result.factors.forEach(function (f) {
      var icon = f.impact === 'positive' ? '✅' : (f.impact === 'warning' ? '⚠️' : 'ℹ️');
      html += '<li>' + icon + ' ' + f.text + '</li>';
    });

    html += '</ul></div>';

    // Only show navigation buttons if not in tab mode
    if (!targetContainer) {
      html += '<div class="button-group mt-2">' +
        '<a href="#analysis/' + caseId + '" class="button">📊 Phân tích chi tiết</a> ' +
        '<a href="#strategy/' + caseId + '" class="button button-outline">💡 Xem chiến lược</a> ' +
        '<a href="#search/' + caseId + '" class="button button-outline">🔍 Xem án lệ tương tự</a>' +
      '</div>';
    }

    $(container).html(html);
  },

  formatCurrency: function(amount) {
    if (!amount || amount === 0) return 'Chưa xác định';
    return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
  }
};
