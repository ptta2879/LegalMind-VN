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
   analysis.js  –  Case Analysis Page
   ============================================================= */

var PageAnalysis = {
  render: function(caseIdParam) {
    // Navigation active state handled by router

    var cases = MockAPI.getCases();
    var options = '';
    cases.forEach(function (c) {
      var sel = (caseIdParam && parseInt(caseIdParam) === c.id) ? ' selected' : '';
      options += '<option value="' + c.id + '"' + sel + '>' + c.maSo + ' – ' + c.tenVuViec + '</option>';
    });

    var html = '' +
      '<h2 class="page-title">📊 Phân Tích Bản Án Tương Tự</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<label>Chọn vụ việc cần phân tích</label>' +
            '<select id="analysis-case-select">' +
              '<option value="">-- Chọn vụ việc --</option>' +
              options +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;">' +
            '<button id="btn-do-analysis" class="button">📊 Phân tích</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="analysis-results"></div>';
    
    $('#main-content').html(html);

    if (caseIdParam) {
      this.doAnalysis(parseInt(caseIdParam));
    }

    // Bind events
    this.bindEvents();
  },

  bindEvents: function() {
    var self = this;
    $('#btn-do-analysis').on('click', function () {
      var id = parseInt($('#analysis-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      self.doAnalysis(id);
    });
  },

  doAnalysis: function(caseId) {
    var results = MockAPI.searchSimilar(caseId);
    var src = MockAPI.getCaseById(caseId);
    
    if (!results.length) {
      $('#analysis-results').html('<div class="card text-center"><p>Không tìm thấy án lệ tương tự để phân tích.</p></div>');
      return;
    }

    var topRef = results[0];
    var analysis = MockAPI.analyzeCaseComparison(caseId, topRef.refCase.id);
    var relatedLaws = MockAPI.findRelatedLaws(caseId);

    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">📁 Vụ việc hiện tại: ' + src.tenVuViec + '</h4>' +
        '<p class="text-muted">' + src.maSo + ' | ' + src.loaiVuViec + '</p>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">📈 Điểm Tương Đồng Tổng Hợp</h4>' +
        '<div class="similarity-overview">' +
          '<div class="similarity-score-big">' + analysis.similarity.overall + '%</div>' +
          '<div class="similarity-breakdown">' +
            '<div class="breakdown-item"><span>Facts:</span> <strong>' + analysis.similarity.facts + '%</strong></div>' +
            '<div class="breakdown-item"><span>Legal Issues:</span> <strong>' + analysis.similarity.legalIssues + '%</strong></div>' +
            '<div class="breakdown-item"><span>Tags:</span> <strong>' + analysis.similarity.tags + '%</strong></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">📋 So Sánh Chi Tiết Với Án Lệ Tương Tự Nhất</h4>' +
        '<table class="comparison-table">' +
          '<thead><tr><th>Yếu tố</th><th>Vụ việc hiện tại</th><th>Án lệ tương tự</th></tr></thead>' +
          '<tbody>' +
            '<tr><td><strong>Hành vi vi phạm</strong></td><td>' + (src.dacTinh.viPham || '—') + '</td><td>' + (analysis.reference.dacTinh.viPham || '—') + '</td></tr>' +
            '<tr><td><strong>Lĩnh vực</strong></td><td>' + (src.dacTinh.linhVuc || '—') + '</td><td>' + (analysis.reference.dacTinh.linhVuc || '—') + '</td></tr>' +
            '<tr><td><strong>Giá trị tranh chấp</strong></td><td>' + (src.dacTinh.giaTriTranhChap || '—') + '</td><td>' + (analysis.reference.dacTinh.giaTriTranhChap || '—') + '</td></tr>' +
            '<tr><td><strong>Yêu cầu bồi thường</strong></td><td>' + (src.dacTinh.boiThuong ? 'Có' : 'Không') + '</td><td>' + (analysis.reference.dacTinh.boiThuong ? 'Có' : 'Không') + '</td></tr>' +
            '<tr><td><strong>Kết quả</strong></td><td><em>Chưa có</em></td><td>' + (analysis.verdict || '—') + '</td></tr>' +
          '</tbody>' +
        '</table>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">⚖️ Điều Luật Áp Dụng</h4>' +
        '<div class="laws-list">';
    
    relatedLaws.laws.forEach(function(law) {
      html += '<div class="law-item"><span class="law-code">' + law.code + '</span> ' + law.name + '</div>';
    });
    
    html += '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">📚 Án Lệ Tham Chiếu</h4>' +
        '<div class="laws-list">';
    
    relatedLaws.precedents.forEach(function(p) {
      html += '<div class="law-item"><span class="law-code">' + p.code + '</span> ' + p.name + '</div>';
    });
    
    html += '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">🎯 Lập Luận Của Tòa (Án lệ tham chiếu)</h4>' +
        '<div class="court-reasoning">' + analysis.courtReasoning + '</div>' +
      '</div>' +
      '<div class="button-group mt-2">' +
        '<a href="#strategy/' + caseId + '" class="button">💡 Xem chiến lược</a> ' +
        '<a href="#predict/' + caseId + '" class="button button-outline">🔮 Dự đoán kết quả</a> ' +
        '<a href="#documents/' + caseId + '" class="button button-outline">📝 Soạn văn bản</a>' +
      '</div>';

    $('#analysis-results').html(html);
  }
};
