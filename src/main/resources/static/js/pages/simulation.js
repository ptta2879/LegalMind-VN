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
   simulation.js  –  Court Simulation Page
   ============================================================= */

var PageSimulation = {
  render: function(caseIdParam) {
    // Navigation active state handled by router

    var cases = MockAPI.getCases();
    var options = '';
    cases.forEach(function (c) {
      var sel = (caseIdParam && parseInt(caseIdParam) === c.id) ? ' selected' : '';
      options += '<option value="' + c.id + '"' + sel + '>' + c.maSo + ' – ' + c.tenVuViec + '</option>';
    });

    var html = '' +
      '<h2 class="page-title">⚖️ Mô Phỏng Phiên Tòa</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<label>Chọn vụ việc</label>' +
            '<select id="sim-case-select">' +
              '<option value="">-- Chọn vụ việc --</option>' +
              options +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;">' +
            '<button id="btn-start-sim" class="button">⚖️ Bắt đầu mô phỏng</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="sim-results"></div>';
    
    $('#main-content').html(html);

    if (caseIdParam) {
      this.startSimulation(parseInt(caseIdParam));
    }

    this.bindEvents();
  },

  bindEvents: function() {
    var self = this;
    $('#btn-start-sim').on('click', function () {
      var id = parseInt($('#sim-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      self.startSimulation(id);
    });
  },

  startSimulation: function(caseId, targetContainer) {
    var container = targetContainer || '#sim-results';
    var sim = MockAPI.simulateTrial(caseId);
    if (!sim) {
      $(container).html('<div class="card text-center"><p>Không có dữ liệu.</p></div>');
      return;
    }

    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">📁 ' + sim.caseInfo.tenVuViec + '</h4>' +
        '<p class="text-muted">' + sim.scenario + '</p>' +
      '</div>' +
      '<div class="card simulation-area">' +
        '<h4 class="card-title">🎭 Phiên Tranh Luận Giả Lập</h4>' +
        '<div class="court-scene">';
    
    sim.judgeResponses.forEach(function(response) {
      var speakerClass = response.speaker === 'Thẩm phán' ? 'judge' : 'opponent';
      var icon = response.speaker === 'Thẩm phán' ? '👨‍⚖️' : '👤';
      html += '<div class="court-dialogue ' + speakerClass + '">' +
        '<div class="speaker"><span class="speaker-icon">' + icon + '</span> ' + response.speaker + '</div>' +
        '<div class="dialogue-content">' + response.content + '</div>' +
      '</div>';
    });
    
    html += '</div>' +
      '<div class="response-area">' +
        '<h5>💬 Nhập phản hồi của bạn:</h5>' +
        '<textarea id="user-response-tab" placeholder="Nhập câu trả lời/luận điểm của bạn..."></textarea>' +
        '<button id="btn-submit-response-tab" class="button">📤 Gửi phản hồi</button>' +
      '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">💡 Gợi Ý Phản Hồi</h4>' +
        '<div class="suggested-responses">';
    
    sim.suggestedResponses.forEach(function(resp, idx) {
      html += '<div class="suggested-response-tab" data-response="' + resp.replace(/"/g, '&quot;') + '">' +
        '<span class="resp-num">' + (idx + 1) + '</span> ' + resp +
      '</div>';
    });
    
    html += '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">📋 Mẹo Tranh Luận</h4>' +
        '<ul class="tips-list">';
    
    sim.tips.forEach(function(tip) {
      html += '<li>✔ ' + tip + '</li>';
    });
    
    html += '</ul></div>';

    $(container).html(html);

    // Event handlers with unique IDs for tab mode
    $('.suggested-response-tab').on('click', function () {
      var response = $(this).data('response');
      $('#user-response-tab').val(response);
    });

    $('#btn-submit-response-tab').on('click', function () {
      var response = $('#user-response-tab').val();
      if (!response.trim()) { alert('Vui lòng nhập phản hồi!'); return; }
      
      // Simulate AI feedback
      var feedbackHtml = '<div class="card ai-feedback">' +
        '<h4 class="card-title">🤖 Phản Hồi Từ AI</h4>' +
        '<div class="feedback-content">' +
          '<p><strong>Phản hồi của bạn:</strong> ' + response + '</p>' +
          '<hr>' +
          '<p><strong>Đánh giá:</strong> Luận điểm của bạn có cơ sở pháp lý tốt. Tuy nhiên, bạn nên bổ sung thêm:</p>' +
          '<ul>' +
            '<li>Trích dẫn điều luật cụ thể hơn</li>' +
            '<li>Nêu rõ chứng cứ hỗ trợ luận điểm</li>' +
            '<li>Liên kết với án lệ tương tự</li>' +
          '</ul>' +
        '</div>' +
      '</div>';
      
      $(container).append(feedbackHtml);
      $('#user-response-tab').val('');
    });
  },

  // Render content for case tab
  renderForCase: function(caseId, targetContainer) {
    this.startSimulation(caseId, targetContainer);
  }
};
