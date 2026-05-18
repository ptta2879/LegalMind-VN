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
   comparison.js  –  Case Comparison Page
   ============================================================= */

var PageComparison = {
  render: function(params) {
    console.log('Comparison params:', params); // Debug log
    
    if (!params || !params.includes('-')) {
      $('#main-content').html('<div class="card text-center"><p>Tham số không hợp lệ. Cần format: caseId-refCaseId</p></div>');
      return;
    }
    
    var parts = params.split('-');
    var caseId = parseInt(parts[0]);
    var refCaseId = parseInt(parts[1]);
    
    console.log('Case IDs:', caseId, refCaseId); // Debug log
    
    // Navigation active state handled by router

    var case1 = MockAPI.getCaseById(caseId);
    var case2 = MockAPI.getReferenceById(refCaseId);  // Fixed: Use getReferenceById for reference cases
    
    console.log('Cases found:', case1, case2); // Debug log
    
    if (!case1 || !case2) {
      $('#main-content').html('<div class="card text-center"><p>Không tìm thấy vụ việc để so sánh. (ID: ' + caseId + ', ' + refCaseId + ')</p></div>');
      return;
    }

    // Calculate similarity
    var similarity = Utils.calculateDetailSimilarity(case1, case2);

    var html = '' +
      '<div class="compare-header">' +
        '<h2 class="page-title">📊 So Sánh Chi Tiết</h2>' +
        '<div class="compare-overview">' +
          '<div class="case-card">' +
            '<h3 class="case-title primary">Vụ việc hiện tại</h3>' +
            '<h4>' + case1.tenVuViec + '</h4>' +
            '<p class="text-muted">' + case1.maSo + ' | ' + case1.loaiVuViec + ' (' + case1.namXuLy + ')</p>' +
          '</div>' +
          '<div class="similarity-meter">' +
            '<div class="circle-progress" data-percent="' + similarity.overall + '">' +
              '<span class="percentage">' + similarity.overall + '%</span>' +
              '<span class="label">Độ tương đồng</span>' +
            '</div>' +
          '</div>' +
          '<div class="case-card">' +
            '<h3 class="case-title secondary">Án lệ tham chiếu</h3>' +
            '<h4>' + case2.tenVuViec + '</h4>' +
            '<p class="text-muted">' + case2.maSo + ' | ' + case2.loaiVuViec + ' (' + case2.namXuLy + ')</p>' +
            '<div class="ref-actions">' +
              '<button id="btn-accept-reference" class="button button-primary" data-case-id="' + caseId + '" data-ref-id="' + refCaseId + '">' +
                '✅ Chấp nhận án lệ' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="compare-sections">' +
        // Facts comparison section
        '<div class="compare-section">' +
          '<h4 class="section-title">📝 So sánh Facts</h4>' +
          '<div class="similarity-bar">' +
            '<div class="bar-fill" style="width:' + similarity.facts + '%"></div>' +
            '<span class="bar-label">' + similarity.facts + '% tương đồng</span>' +
          '</div>' +
          '<div class="facts-comparison">' +
            this.renderFactsComparison(case1, case2) +
          '</div>' +
        '</div>' +

        // Tags comparison section  
        '<div class="compare-section">' +
          '<h4 class="section-title">🏷️ So sánh Tags</h4>' +
          '<div class="similarity-bar">' +
            '<div class="bar-fill" style="width:' + similarity.tags + '%"></div>' +
            '<span class="bar-label">' + similarity.tags + '% tương đồng</span>' +
          '</div>' +
          '<div class="tags-comparison">' +
            this.renderTagsComparison(case1, case2) +
          '</div>' +
        '</div>' +

        // Basic info comparison
        '<div class="compare-section">' +
          '<h4 class="section-title">ℹ️ Thông tin cơ bản</h4>' +
          '<div class="info-grid">' +
            '<div class="info-row">' +
              '<div class="info-label">Loại vụ việc:</div>' +
              '<div class="info-values">' +
                '<span class="value ' + (case1.loaiVuViec === case2.loaiVuViec ? 'match' : 'different') + '">' + case1.loaiVuViec + '</span>' +
                '<span class="vs">vs</span>' +
                '<span class="value ' + (case1.loaiVuViec === case2.loaiVuViec ? 'match' : 'different') + '">' + case2.loaiVuViec + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="info-row">' +
              '<div class="info-label">Năm xử lý:</div>' +
              '<div class="info-values">' +
                '<span class="value">' + case1.namXuLy + '</span>' +
                '<span class="vs">vs</span>' +
                '<span class="value">' + case2.namXuLy + '</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        // Court Assessment reference
        '<div class="compare-section">' +
          '<h4 class="section-title">⚖️ Nhận Định Của Tòa (Tham khảo từ án lệ)</h4>' +
          '<div class="court-assessment-comparison">' +
            this.renderCourtAssessmentReference(case2) +
          '</div>' +
        '</div>' +

        // Court Conclusion reference  
        '<div class="compare-section">' +
          '<h4 class="section-title">🏛️ Kết Luận Của Tòa (Tham khảo từ án lệ)</h4>' +
          '<div class="court-conclusion-comparison">' +
            this.renderCourtConclusionReference(case2) +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="compare-actions">' +
        '<a href="#search/' + caseId + '" class="button button-outline">⬅️ Quay lại kết quả</a>' +
        '<button id="btn-export-comparison" class="button button-outline">📄 Xuất báo cáo</button>' +
      '</div>';

    $('#main-content').html(html);

    // Initialize circle progress animation
    setTimeout(function() {
      $('.circle-progress').each(function() {
        var percent = $(this).data('percent');
        $(this).css('--percent', percent / 100);
      });
    }, 100);

    // Bind events
    this.bindEvents();
  },

  renderFactsComparison: function(case1, case2) {
    if (!case1.facts || !case1.facts.length) {
      return '<p class="text-muted">Vụ việc hiện tại không có facts</p>';
    }
    if (!case2.facts || !case2.facts.length) {
      return '<p class="text-muted">Án lệ tham chiếu không có facts</p>';
    }

    var html = '<div class="facts-grid">';
    
    case1.facts.forEach(function(fact1, index) {
      var fact1Text = fact1.description || fact1; // Handle both object and string format
      html += '<div class="fact-comparison-row">';
      html += '<div class="fact-current">';
      html += '<div class="fact-header">Fact ' + (index + 1) + ' (hiện tại)</div>';
      html += '<div class="fact-content">' + fact1Text + '</div>';
      html += '</div>';
      
      // Find best matching facts from case2
      var matches = [];
      case2.facts.forEach(function(fact2, refIndex) {
        var fact2Text = fact2.description || fact2; // Handle both object and string format
        var similarity = Utils.calculateFactSimilarity(fact1Text, fact2Text);
        if (similarity >= 30) { // Only show facts with 30%+ similarity
          matches.push({
            fact: fact2Text,
            similarity: similarity,
            index: refIndex
          });
        }
      });
      
      // Sort by similarity
      matches.sort(function(a, b) { return b.similarity - a.similarity; });
      
      html += '<div class="fact-matches">';
      if (matches.length > 0) {
        matches.slice(0, 3).forEach(function(match) { // Show top 3 matches
          var badgeClass = match.similarity >= 70 ? 'match-high' : 
                          (match.similarity >= 50 ? 'match-medium' : 'match-low');
          html += '<div class="fact-match">';
          html += '<div class="fact-header">';
          html += 'Fact ' + (match.index + 1) + ' (tham chiếu) ';
          html += '<span class="match-badge ' + badgeClass + '">' + match.similarity + '%</span>';
          html += '</div>';
          html += '<div class="fact-content">' + match.fact + '</div>';
          html += '</div>';
        });
      } else {
        html += '<div class="fact-no-match">Không có fact tương tự</div>';
      }
      html += '</div>';
      
      html += '</div>';
    });
    
    html += '</div>';
    return html;
  },

  renderTagsComparison: function(case1, case2) {
    var allTags = new Set();
    if (case1.tags) {
      case1.tags.forEach(function(tag) { 
        var tagName = tag.name || tag; // Handle both object and string format
        allTags.add(tagName); 
      });
    }
    if (case2.tags) {
      case2.tags.forEach(function(tag) { 
        var tagName = tag.name || tag; // Handle both object and string format
        allTags.add(tagName); 
      });
    }

    if (allTags.size === 0) {
      return '<p class="text-muted">Cả hai vụ việc đều không có tags</p>';
    }

    var html = '<div class="tags-comparison-grid">';
    
    allTags.forEach(function(tag) {
      var inCase1 = false;
      var inCase2 = false;
      
      if (case1.tags) {
        inCase1 = case1.tags.some(function(t) { return (t.name || t) === tag; });
      }
      if (case2.tags) {
        inCase2 = case2.tags.some(function(t) { return (t.name || t) === tag; });
      }
      
      var status = '';
      var statusText = '';
      
      if (inCase1 && inCase2) {
        status = 'match';
        statusText = '✓ Có ở cả hai';
      } else if (inCase1) {
        status = 'only-current';
        statusText = '→ Chỉ vụ việc hiện tại';
      } else {
        status = 'only-ref';
        statusText = '← Chỉ án lệ tham chiếu';
      }
      
      html += '<div class="tag-comparison ' + status + '">';
      html += '<span class="tag-name">' + tag + '</span>';
      html += '<span class="tag-status">' + statusText + '</span>';
      html += '</div>';
    });
    
    html += '</div>';
    return html;
  },

  renderCourtAssessmentReference: function(case2) {
    var html = '<div class="reference-only-section">';
    
    // Only reference case assessment for user reference
    if (case2.nhanDinhCuaToa) {
      html += '<div class="reference-content">';
      html += '<p><strong>Nhận định của Tòa trong án lệ tham chiếu:</strong></p>';
      html += '<div class="court-text-display">' + case2.nhanDinhCuaToa + '</div>';
      html += '</div>';
    } else {
      html += '<div class="no-data">';
      html += '<p class="text-muted">Án lệ tham chiếu không có thông tin về nhận định của tòa.</p>';
      html += '</div>';
    }
    
    html += '</div>';
    return html;
  },

  renderCourtAssessmentComparison: function(case1, case2) {
    var html = '<div class="court-assessment-grid">';
    
    // Current case assessment
    html += '<div class="assessment-section">';
    html += '<div class="assessment-header">Vụ việc hiện tại</div>';
    html += '<div class="assessment-content">';
    if (case1.nhanDinhCuaToa) {
      html += '<textarea class="court-text-area" readonly>' + case1.nhanDinhCuaToa + '</textarea>';
    } else {
      html += '<textarea class="court-text-area empty" placeholder="Chưa có nhận định của tòa cho vụ việc hiện tại...">' + '</textarea>';
    }
    html += '</div>';
    html += '</div>';
    
    // Reference case assessment
    html += '<div class="assessment-section">';
    html += '<div class="assessment-header">Án lệ tham chiếu</div>';
    html += '<div class="assessment-content">';
    if (case2.nhanDinhCuaToa) {
      html += '<textarea class="court-text-area" readonly>' + case2.nhanDinhCuaToa + '</textarea>';
    } else {
      html += '<textarea class="court-text-area empty" placeholder="Không có nhận định của tòa...">' + '</textarea>';
    }
    html += '</div>';
    html += '</div>';
    
    html += '</div>';
    return html;
  },

  renderCourtConclusionReference: function(case2) {
    var html = '<div class="reference-only-section">';
    
    // Only reference case conclusion for user reference
    if (case2.ketLuanCuaToa) {
      html += '<div class="reference-content">';
      html += '<p><strong>Kết luận của Tòa trong án lệ tham chiếu:</strong></p>';
      html += '<div class="court-text-display">' + case2.ketLuanCuaToa + '</div>';
      html += '</div>';
    } else {
      html += '<div class="no-data">';
      html += '<p class="text-muted">Án lệ tham chiếu không có thông tin về kết luận của tòa.</p>';
      html += '</div>';
    }
    
    html += '</div>';
    return html;
  },

  renderCourtConclusionComparison: function(case1, case2) {
    var html = '<div class="court-conclusion-grid">';
    
    // Current case conclusion
    html += '<div class="conclusion-section">';
    html += '<div class="conclusion-header">Vụ việc hiện tại</div>';
    html += '<div class="conclusion-content">';
    if (case1.ketLuanCuaToa) {
      html += '<textarea class="court-text-area" readonly>' + case1.ketLuanCuaToa + '</textarea>';
    } else {
      html += '<textarea class="court-text-area empty" placeholder="Chưa có kết luận của tòa cho vụ việc hiện tại...">' + '</textarea>';
    }
    html += '</div>';
    html += '</div>';
    
    // Reference case conclusion
    html += '<div class="conclusion-section">';
    html += '<div class="conclusion-header">Án lệ tham chiếu</div>';
    html += '<div class="conclusion-content">';
    if (case2.ketLuanCuaToa) {
      html += '<textarea class="court-text-area" readonly>' + case2.ketLuanCuaToa + '</textarea>';
    } else {
      html += '<textarea class="court-text-area empty" placeholder="Không có kết luận của tòa...">' + '</textarea>';
    }
    html += '</div>';
    html += '</div>';
    
    html += '</div>';
    return html;
  },

  bindEvents: function() {
    $('#btn-accept-reference').on('click', function() {
      var caseId = parseInt($(this).data('case-id'));
      var refId = parseInt($(this).data('ref-id'));
      
      if (confirm('Bạn có chắc muốn thêm án lệ này vào danh sách tham chiếu?')) {
        var success = MockAPI.addReferenceCase(caseId, refId);
        if (success) {
          alert('✅ Đã thêm án lệ tham chiếu thành công!');
          $(this).prop('disabled', true).text('✓ Đã chấp nhận');
        } else {
          alert('❌ Có lỗi xảy ra hoặc án lệ đã tồn tại.');
        }
      }
    });

    $('#btn-export-comparison').on('click', function() {
      alert('Tính năng xuất báo cáo đang được phát triển');
    });
  }
};
