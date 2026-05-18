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
   strategy.js  –  Legal Strategy Page
   ============================================================= */

var PageStrategy = {
  render: function(caseIdParam) {
    // Navigation active state handled by router

    var cases = MockAPI.getCases();
    var options = '';
    cases.forEach(function (c) {
      var sel = (caseIdParam && parseInt(caseIdParam) === c.id) ? ' selected' : '';
      options += '<option value="' + c.id + '"' + sel + '>' + c.maSo + ' – ' + c.tenVuViec + '</option>';
    });

    var html = '' +
      '<h2 class="page-title">💡 Gợi Ý Chiến Lược Pháp Lý</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<label>Chọn vụ việc</label>' +
            '<select id="strategy-case-select">' +
              '<option value="">-- Chọn vụ việc --</option>' +
              options +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;">' +
            '<button id="btn-do-strategy" class="button">💡 Xem chiến lược</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="strategy-results"></div>';
    
    $('#main-content').html(html);

    if (caseIdParam) {
      this.doStrategy(parseInt(caseIdParam));
    }

    // Bind events
    this.bindEvents();
  },

  bindEvents: function() {
    var self = this;
    $('#btn-do-strategy').on('click', function () {
      var id = parseInt($('#strategy-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      self.doStrategy(id);
    });
  },

  doStrategy: function(caseId, targetContainer) {
    var container = targetContainer || '#strategy-results';
    var strategy = MockAPI.suggestStrategy(caseId);
    if (!strategy) {
      $(container).html('<div class="card text-center"><p>Không có dữ liệu.</p></div>');
      return;
    }

    var caseData = MockAPI.getCaseById(caseId);
    var referenceHtml = '';
    
    // Build reference cases section
    if (caseData && caseData.banAnThamKhao && caseData.banAnThamKhao.length > 0) {
      referenceHtml = '<div class="card reference-cases-section">' +
        '<h4 class="card-title">📚 Án Lệ Tham Khảo (Đã Đính Kèm)</h4>' +
        '<p class="text-muted">Dò các án lệ liên quan để học kinh nghiệm và đề xuất chiến lược tiếp theo</p>' +
        '<div class="reference-cases-grid">';
      
      caseData.banAnThamKhao.forEach(function(ref) {
        referenceHtml += '<div class="reference-case-card clickable" data-ref-id="' + ref.id + '">' +
          '<div class="ref-header">' +
            '<div class="ref-code">' + ref.maSo + '</div>' +
            '<div class="ref-similarity">🎯 ' + ref.tyLeTuongDong + '% tương đồng</div>' +
          '</div>' +
          '<div class="ref-title">' + ref.tenVuViec + '</div>' +
          '<div class="ref-action">👉 Xem chiến lược</div>' +
        '</div>';
      });
      
      referenceHtml += '</div></div>';
    }

    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">📁 Vụ việc: ' + strategy.caseInfo.tenVuViec + '</h4>' +
        '<p class="text-muted">' + strategy.caseInfo.maSo + ' | ' + strategy.caseInfo.loaiVuViec + '</p>' +
      '</div>' +
      referenceHtml +
      '<div class="card strategy-recommended">' +
        '<h4 class="card-title">⭐ Chiến Lược Đề Xuất (Vụ Hiện Tại)</h4>' +
        '<div class="strategy-main">' +
          '<h3>' + strategy.recommendedStrategy.strategy + '</h3>' +
          '<p>' + strategy.recommendedStrategy.description + '</p>' +
          '<div class="pros-cons">' +
            '<div class="pros"><h5>✅ Ưu điểm</h5><ul>';
    
    strategy.recommendedStrategy.pros.forEach(function(p) {
      html += '<li>' + p + '</li>';
    });
    
    html += '</ul></div><div class="cons"><h5>⚠️ Nhược điểm</h5><ul>';
    
    strategy.recommendedStrategy.cons.forEach(function(c) {
      html += '<li>' + c + '</li>';
    });
    
    html += '</ul></div></div></div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">📋 Các Chiến Lược Khác</h4>' +
        '<div class="strategy-options">';
    
    strategy.allStrategies.slice(1).forEach(function(s, idx) {
      html += '<div class="strategy-option">' +
        '<h5>Option ' + (idx + 2) + ': ' + s.strategy + '</h5>' +
        '<p>' + s.description + '</p>' +
      '</div>';
    });
    
    html += '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">💪 Arguments Mạnh Nhất (từ các vụ thắng)</h4>' +
        '<div class="arguments-list">';
    
    strategy.strongestArguments.forEach(function(arg, idx) {
      html += '<div class="argument-item">' +
        '<span class="arg-rank">#' + (idx + 1) + '</span>' +
        '<span class="arg-text">' + arg.argument + '</span>' +
        '<span class="arg-stats">Tỷ lệ thắng: <strong>' + arg.winRate + '%</strong> | Số lần sử dụng: ' + arg.usageCount + '</span>' +
      '</div>';
    });
    
    html += '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">📝 Các Bước Tiếp Theo</h4>' +
        '<ol class="action-steps">';
    
    strategy.suggestedActions.forEach(function(action) {
      html += '<li>' + action + '</li>';
    });
    
    html += '</ol></div>' +
      '<div class="card">' +
        '<h4 class="card-title">⚖️ Điều Luật Liên Quan</h4>' +
        '<div class="laws-grid">';
    
    strategy.relatedLaws.forEach(function(law) {
      html += '<div class="law-card"><span class="law-code">' + law.code + '</span><span class="law-name">' + law.name + '</span></div>';
    });
    
    html += '</div></div>';

    $(container).html(html);
    
    // Only bind reference case events if not in tab mode (to prevent conflicts)
    if (!targetContainer) {
      var self = this;
      $('.reference-case-card.clickable').on('click', function() {
        var refId = parseInt($(this).data('ref-id'));
        self.showReferenceStrategy(refId, caseId);
      });
    }
  },
  
  // Show strategy from reference case and suggest next steps
  showReferenceStrategy: function(refCaseId, currentCaseId) {
    var refCase = MockAPI.getReferenceById(refCaseId);
    if (!refCase) {
      alert('Không tìm thấy án lệ');
      return;
    }

    var refStrategy = MockAPI.suggestStrategy(refCaseId);
    if (!refStrategy) {
      alert('Không có dữ liệu chiến lược');
      return;
    }

    var currentStrategy = MockAPI.suggestStrategy(currentCaseId);
    var nextStrategyAdvice = this.suggestNextStrategy(currentStrategy, refStrategy);

    var html = '' +
      '<div class="card ref-strategy-header">' +
        '<h4 class="card-title">📖 Chiến Lược từ Án Lệ Tham Khảo</h4>' +
        '<p><strong>' + refCase.maSo + '</strong> - ' + refCase.tenVuViec + '</p>' +
        '<p class="text-muted">Kết quả: ' + (refCase.ketQua ? refCase.ketQua : 'Chưa có kết quả') + '</p>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">⭐ Chiến Lược Sử Dụng Trong Án Lệ Này</h4>' +
        '<div class="strategy-main">' +
          '<h3>' + refStrategy.recommendedStrategy.strategy + '</h3>' +
          '<p>' + refStrategy.recommendedStrategy.description + '</p>' +
          '<div class="pros-cons">' +
            '<div class="pros"><h5>✅ Ưu điểm</h5><ul>';

    refStrategy.recommendedStrategy.pros.forEach(function(p) {
      html += '<li>' + p + '</li>';
    });

    html += '</ul></div><div class="cons"><h5>⚠️ Nhược điểm</h5><ul>';

    refStrategy.recommendedStrategy.cons.forEach(function(c) {
      html += '<li>' + c + '</li>';
    });

    html += '</ul></div></div></div></div>' +
      '<div class="card next-strategy-card">' +
        '<h4 class="card-title">💡 Gợi Ý Chiến Lược Tiếp Theo (Dựa trên Án Lệ)</h4>' +
        '<div class="next-strategy-content">' +
          '<h5 style="color: #9b59b6; margin-bottom: 1rem;">' + nextStrategyAdvice.strategy + '</h5>' +
          '<p>' + nextStrategyAdvice.reasoning + '</p>' +
          '<div class="benefits-list">' +
            '<h6>✨ Lợi ích của chiến lược này:</h6>' +
            '<ul>';

    nextStrategyAdvice.benefits.forEach(function(benefit) {
      html += '<li>' + benefit + '</li>';
    });

    html += '</ul></div>' +
        '<div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #e9ecef;">' +
          '<p class="text-muted"><strong>Lưu ý:</strong> ' + nextStrategyAdvice.warning + '</p>' +
        '</div>' +
      '</div></div>' +
      '<div style="text-align:center; margin-top: 2rem;">' +
        '<button class="button button-outline" onclick="window.history.back()">⬅️ Quay lại</button>' +
      '</div>';

    $('#strategy-results').html(html);
  },
  
  // Suggest next strategy based on reference case success
  suggestNextStrategy: function(currentStrategy, refStrategy) {
    return {
      strategy: 'Kết Hợp Chiến Lược: ' + refStrategy.recommendedStrategy.strategy + ' + ' + currentStrategy.recommendedStrategy.strategy,
      reasoning: 'Dựa trên thành công của án lệ này, bạn nên kết hợp cforte của cả hai chiến lược. Chiến lược của án lệ đã chứng minh hiệu quả cao với độ tương đồng cao, nên có thể áp dụng các phần chính của nó cho vụ hiện tại.',
      benefits: [
        'Tận dụng kinh nghiệm thử thách từ các vụ tương tự đã thắng',
        'Giảm rủi ro khi sử dụng chiến lược đã được kiểm chứng',
        'Tăng cơ hội thắng bằng cách học từ những trường hợp thất bại',
        'Có thể điều chỉnh các chi tiết nhỏ cho phù hợp với tình huống hiện tại',
        'Xác định những arguments nào hoạt động tốt nhất'
      ],
      warning: 'Mỗi vụ việc có những điểm khác biệt riêng. Hãy cân nhắc carefully những khác biệt giữa án lệ và vụ việc hiện tại trước khi quyết định chiến lược cuối cùng.'
    };
  }
};
