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
   timeline.js  –  Timeline Page
   ============================================================= */

var PageTimeline = {
  render: function(caseIdParam) {
    // Navigation active state handled by router

    var cases = MockAPI.getCases();
    var options = '';
    cases.forEach(function (c) {
      var sel = (caseIdParam && parseInt(caseIdParam) === c.id) ? ' selected' : '';
      options += '<option value="' + c.id + '"' + sel + '>' + c.maSo + ' – ' + c.tenVuViec + '</option>';
    });

    var html = '' +
      '<h2 class="page-title">📅 Timeline Vụ Việc</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<label>Chọn vụ việc</label>' +
            '<select id="timeline-case-select">' +
              '<option value="">-- Chọn vụ việc --</option>' +
              options +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;">' +
            '<button id="btn-show-timeline" class="button">📅 Xem Timeline</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="timeline-results"></div>';
    
    $('#main-content').html(html);

    if (caseIdParam) {
      this.showTimeline(parseInt(caseIdParam));
    }

    this.bindEvents();
  },

  bindEvents: function() {
    var self = this;
    $('#btn-show-timeline').on('click', function () {
      var id = parseInt($('#timeline-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      self.showTimeline(id);
    });
  },

  showTimeline: function(caseId, targetContainer) {
    var container = targetContainer || '#timeline-results';
    var data = MockAPI.generateTimeline(caseId);
    if (!data) {
      $(container).html('<div class="card text-center"><p>Không có dữ liệu.</p></div>');
      return;
    }

    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">📁 ' + data.caseInfo.tenVuViec + '</h4>' +
        '<p class="text-muted">' + data.caseInfo.maSo + '</p>' +
        '<div class="progress-overview">' +
          '<div class="progress-bar-wrapper" style="max-width:100%;">' +
            '<div class="progress-bar-fill progress-green" style="width:' + data.progress + '%"></div>' +
          '</div>' +
          '<span class="progress-text">Tiến độ: ' + data.progress + '%</span>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">📅 Timeline</h4>' +
        '<div class="timeline-container">';
    
    data.timeline.forEach(function(event) {
      var statusClass = event.status === 'completed' ? 'completed' : (event.status === 'in-progress' ? 'in-progress' : 'pending');
      var typeIcon = event.type === 'milestone' ? '🏁' : (event.type === 'hearing' ? '⚖️' : '📋');
      html += '<div class="timeline-item ' + statusClass + '">' +
        '<div class="timeline-date">' + event.date + '</div>' +
        '<div class="timeline-content">' +
          '<span class="timeline-icon">' + typeIcon + '</span>' +
          '<span class="timeline-event">' + event.event + '</span>' +
          '<span class="timeline-status">' + event.status + '</span>' +
        '</div>' +
      '</div>';
    });
    
    html += '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">⚠️ Chứng Cứ Cần Bổ Sung</h4>' +
        '<div class="evidence-missing">';
    
    data.missingEvidence.forEach(function(e) {
      html += '<div class="evidence-item missing"><span class="evidence-icon">❌</span> ' + e + '</div>';
    });
    
    html += '</div>';

    // Only show navigation button if not in tab mode
    if (!targetContainer) {
      html += '<div class="mt-1">' +
        '<a href="#documents/' + caseId + '" class="button button-small button-outline">📝 Soạn văn bản</a>' +
      '</div>';
    }
    
    html += '</div>';

    if (data.nextDeadline) {
      html += '<div class="card deadline-card">' +
        '<h4 class="card-title">⏰ Deadline Tiếp Theo</h4>' +
        '<div class="deadline-info">' +
          '<span class="deadline-date">' + data.nextDeadline.date + '</span>' +
          '<span class="deadline-event">' + data.nextDeadline.event + '</span>' +
        '</div>' +
      '</div>';
    }

    $(container).html(html);
  },

  // Render content for case tab
  renderForCase: function(caseId, targetContainer) {
    this.showTimeline(caseId, targetContainer);
  }
};
