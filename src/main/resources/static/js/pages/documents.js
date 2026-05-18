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
   documents.js  –  Document Generation Page
   ============================================================= */

var PageDocuments = {
  render: function(caseIdParam) {
    // Navigation active state handled by router

    var cases = MockAPI.getCases();
    var options = '';
    cases.forEach(function (c) {
      var sel = (caseIdParam && parseInt(caseIdParam) === c.id) ? ' selected' : '';
      options += '<option value="' + c.id + '"' + sel + '>' + c.maSo + ' – ' + c.tenVuViec + '</option>';
    });

    var html = '' +
      '<h2 class="page-title">📝 Tự Động Soạn Văn Bản Pháp Lý</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:2">' +
            '<label>Chọn vụ việc</label>' +
            '<select id="doc-case-select">' +
              '<option value="">-- Chọn vụ việc --</option>' +
              options +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:2">' +
            '<label>Loại văn bản</label>' +
            '<select id="doc-type-select">' +
              '<option value="don-khoi-kien">📄 Đơn khởi kiện</option>' +
              '<option value="ban-luan-cu">📋 Bản luận cứ</option>' +
              '<option value="y-kien-phap-ly">📑 Ý kiến pháp lý</option>' +
              '<option value="case-comparison">📊 Báo cáo so sánh án lệ</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;">' +
            '<button id="btn-generate-doc" class="button">📝 Tạo văn bản</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="doc-results"></div>';
    
    $('#main-content').html(html);

    if (caseIdParam) {
      $('#doc-case-select').val(caseIdParam);
    }

    // Bind events
    this.bindEvents();
  },

  bindEvents: function() {
    var self = this;
    $('#btn-generate-doc').on('click', function () {
      var caseId = parseInt($('#doc-case-select').val());
      var docType = $('#doc-type-select').val();
      if (!caseId) { alert('Vui lòng chọn vụ việc!'); return; }
      self.generateDocument(caseId, docType);
    });
  },

  generateDocument: function(caseId, docType, targetContainer) {
    var container = targetContainer || '#doc-results';
    var doc = MockAPI.generateDocument(caseId, docType);
    if (!doc) {
      $(container).html('<div class="card text-center"><p>Không thể tạo văn bản.</p></div>');
      return;
    }

    var html = '' +
      '<div class="card">' +
        '<div class="doc-header">' +
          '<h4 class="card-title">' + doc.title + '</h4>' +
          '<div class="doc-actions">' +
            '<button id="btn-copy-doc" class="button button-small button-outline">📋 Copy</button> ' +
            '<button id="btn-download-doc" class="button button-small">⬇️ Tải về</button>' +
          '</div>' +
        '</div>' +
        '<pre class="doc-content">' + doc.content + '</pre>' +
      '</div>';

    $(container).html(html);

    $('#btn-copy-doc').on('click', function () {
      navigator.clipboard.writeText(doc.content).then(function () {
        alert('Đã copy nội dung!');
      });
    });

    $('#btn-download-doc').on('click', function () {
      var blob = new Blob([doc.content], { type: 'text/plain;charset=utf-8' });
      var link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = doc.title.replace(/\s+/g, '_') + '.txt';
      link.click();
    });
  },

  // Render content for case tab
  renderForCase: function(caseId, targetContainer) {
    var container = targetContainer || '#main-content';
    
    var html = '' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<label>Loại văn bản</label>' +
            '<select id="doc-type-select-tab">' +
              '<option value="don-khoi-kien">📄 Đơn khởi kiện</option>' +
              '<option value="ban-luan-cu">📋 Bản luận cứ</option>' +
              '<option value="y-kien-phap-ly">📑 Ý kiến pháp lý</option>' +
              '<option value="case-comparison">📊 Báo cáo so sánh án lệ</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;">' +
            '<button id="btn-generate-doc-tab" class="button">📝 Tạo văn bản</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="doc-results-tab"></div>';
    
    $(container).html(html);
    
    var self = this;
    $('#btn-generate-doc-tab').on('click', function () {
      var docType = $('#doc-type-select-tab').val();
      self.generateDocument(caseId, docType, '#doc-results-tab');
    });
  }
};
