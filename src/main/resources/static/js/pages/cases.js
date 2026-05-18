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
   cases.js  –  Cases Management Pages
   ============================================================= */

var PageCases = {
  // Render cases list
  render: function() {
    var cases = MockAPI.getCases();
    var html = '' +
      '<h2 class="page-title">📁 Quản Lý Vụ Việc</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<input type="text" id="search-case-input" placeholder="Tìm theo tên, mã số, loại vụ việc...">' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;gap:.5rem;">' +
            '<button id="btn-search-case" class="button">🔍 Tìm</button>' +
            '<a href="#add-case" class="button button-outline">➕ Thêm Mới</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="table-wrapper">' +
          '<table>' +
            '<thead><tr>' +
              '<th>Mã số</th><th>Tên vụ việc</th><th>Loại</th><th>Ngày tạo</th><th>Trạng thái</th><th>Hành động</th>' +
            '</tr></thead>' +
            '<tbody id="cases-tbody">';

    cases.forEach(function (c) {
      html += Utils.buildCaseRow(c);
    });

    html += '</tbody></table></div></div>';
    $('#main-content').html(html);

    // Search handler
    $('#btn-search-case').on('click', function () {
      var kw = $('#search-case-input').val();
      var filtered = MockAPI.getCases(kw);
      var rows = '';
      filtered.forEach(function (c) { rows += Utils.buildCaseRow(c); });
      $('#cases-tbody').html(rows);
      Utils.bindCaseButtons();
    });

    $('#search-case-input').on('keyup', function (e) {
      if (e.key === 'Enter') $('#btn-search-case').click();
    });

    Utils.bindCaseButtons();
  },

  // Render add case form  
  renderAdd: function() {
    var html = '' +
      '<h2 class="page-title">➕ Thêm Vụ Việc Mới</h2>' +
      '<div class="form-panel">' +
        '<div class="form-group">' +
          '<label>Tên vụ việc *</label>' +
          '<input type="text" id="f-ten" placeholder="Nhập tên vụ việc">' +
        '</div>' +
        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label>Loại vụ việc</label>' +
            '<select id="f-loai">' +
              '<option value="Dân sự">Dân sự</option>' +
              '<option value="Lao động">Lao động</option>' +
              '<option value="Hôn nhân & Gia đình">Hôn nhân & Gia đình</option>' +
              '<option value="Hình sự">Hình sự</option>' +
              '<option value="Hành chính">Hành chính</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label>Lĩnh vực</label>' +
            '<input type="text" id="f-linhvuc" placeholder="VD: Bất động sản">' +
          '</div>' +
        '</div>' +
        '<div class="form-group">' +
          '<label>Mô tả</label>' +
          '<textarea id="f-mota" placeholder="Mô tả chi tiết vụ việc..."></textarea>' +
        '</div>' +
        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label>Giá trị tranh chấp</label>' +
            '<input type="text" id="f-giatri" placeholder="VD: 500.000.000 VNĐ">' +
          '</div>' +
          '<div class="form-group">' +
            '<label>Loại hợp đồng</label>' +
            '<input type="text" id="f-hopdong" placeholder="VD: Mua bán">' +
          '</div>' +
        '</div>' +
        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label>Vi phạm</label>' +
            '<input type="text" id="f-vipham" placeholder="VD: Chậm bàn giao">' +
          '</div>' +
          '<div class="form-group">' +
            '<label>Yêu cầu bồi thường</label>' +
            '<select id="f-boithuong"><option value="true">Có</option><option value="false">Không</option></select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label>Có tài sản đảm bảo</label>' +
            '<select id="f-taisan"><option value="true">Có</option><option value="false">Không</option></select>' +
          '</div>' +
        '</div>' +
        '<hr>' +
        '<button id="btn-save-case" class="button">💾 Lưu Vụ Việc</button> ' +
        '<a href="#cases" class="button button-outline">← Quay lại</a>' +
      '</div>';
    $('#main-content').html(html);

    $('#btn-save-case').on('click', function () {
      var ten = $('#f-ten').val().trim();
      if (!ten) { alert('Vui lòng nhập tên vụ việc!'); return; }
      MockAPI.addCase({
        tenVuViec: ten,
        loaiVuViec: $('#f-loai').val(),
        moTa: $('#f-mota').val(),
        linhVuc: $('#f-linhvuc').val(),
        giaTriTranhChap: $('#f-giatri').val(),
        loaiHopDong: $('#f-hopdong').val(),
        viPham: $('#f-vipham').val(),
        boiThuong: $('#f-boithuong').val(),
        coTaiSanDamBao: $('#f-taisan').val()
      });
      alert('Đã thêm vụ việc thành công!');
      location.hash = '#cases';
    });
  },

  // Render view case detail page with tabs
  renderView: function(caseId) {
    // Navigation active state handled by router
    
    if (!caseId) {
      this.render();
      return;
    }

    var c = MockAPI.getCaseById(caseId);
    if (!c) {
      this.render();
      return;
    }
    
    var html = '' +
      '<h2 class="page-title">👁 Chi Tiết Vụ Việc: ' + c.tenVuViec + '</h2>' +
      '<a href="#cases" class="button button-outline mb-2">← Quay lại danh sách</a>' +
      
      // Tab navigation
      '<div class="case-detail-tabs">' +
        '<div class="tab-nav">' +
          '<button class="tab-btn active" data-tab="info">📊 Chi Tiết Vụ Việc</button>' +
          '<button class="tab-btn" data-tab="predict">🔮 Dự Đoán Kết Quả</button>' +
          '<button class="tab-btn" data-tab="strategy">💡 Chiến Lược Pháp Lý</button>' +
          '<button class="tab-btn" data-tab="documents">📝 Soạn Văn Bản</button>' +
          '<button class="tab-btn" data-tab="timeline">📅 Timeline</button>' +
          '<button class="tab-btn" data-tab="simulation">⚖️ Mô Phỏng Tòa</button>' +
        '</div>' +
        
        // Tab content areas
        '<div class="tab-content">' +
          '<div id="tab-info" class="tab-pane active"></div>' +
          '<div id="tab-predict" class="tab-pane"></div>' +
          '<div id="tab-strategy" class="tab-pane"></div>' +
          '<div id="tab-documents" class="tab-pane"></div>' +
          '<div id="tab-timeline" class="tab-pane"></div>' +
          '<div id="tab-simulation" class="tab-pane"></div>' +
        '</div>' +
      '</div>';
    
    $('#main-content').html(html);
    
    // Load initial tab content
    this.loadTabContent('info', caseId);
    this.bindTabEvents(caseId);
  },

  // Load content for specific tab
  loadTabContent: function(tabName, caseId) {
    var $tabPane = $('#tab-' + tabName);
    
    switch (tabName) {
      case 'info':
        this.loadInfoTab($tabPane, caseId);
        break;
      case 'predict':
        this.loadPredictTab($tabPane, caseId);
        break;
      case 'strategy':
        this.loadStrategyTab($tabPane, caseId);
        break;
      case 'documents':
        this.loadDocumentsTab($tabPane, caseId);
        break;
      case 'timeline':
        this.loadTimelineTab($tabPane, caseId);
        break;
      case 'simulation':
        this.loadSimulationTab($tabPane, caseId);
        break;
    }
  },

  // Load case info tab content (original detail view)
  loadInfoTab: function($container, caseId) {
    var c = MockAPI.getCaseById(caseId);
    
    // Build tags section
    var tagsHtml = '<h4>📌 Tags & Trọng Số</h4>';
    if (c.tags && c.tags.length > 0) {
      tagsHtml += '<div class="tags-facts-list">';
      c.tags.forEach(function (tag) {
        var relevanceColor = tag.relevance === 'high' ? '#ff6b6b' : (tag.relevance === 'low' ? '#adb5bd' : '#ffd93d');
        tagsHtml += '<div class="tag-item" style="background-color:' + relevanceColor + ';">' +
          tag.name + ' <span>(' + tag.relevance + ')</span>' +
          '<button class="btn-remove-tag" data-tag="' + tag.name + '">×</button>' +
        '</div>';
      });
      tagsHtml += '</div>';
    }
    
    // Add tag form
    tagsHtml += '<div style="margin-top:0.8rem;">' +
      '<input type="text" id="new-tag-input" placeholder="Nhập tag mới" style="width:50%;">' +
      '<select id="new-tag-relevance" style="width:30%;margin:0 0.3rem;">' +
        '<option value="high">Cao</option>' +
        '<option value="medium" selected>Trung bình</option>' +
        '<option value="low">Thấp</option>' +
      '</select>' +
      '<button id="btn-add-tag" class="button button-small">➕ Thêm Tag</button>' +
    '</div>';
    
    // Build facts section
    var factsHtml = '<h4 style="margin-top:1.5rem;">📋 Facts & Trọng Số</h4>';
    if (c.facts && c.facts.length > 0) {
      factsHtml += '<div class="facts-list">';
      c.facts.forEach(function (fact) {
        var importanceColor = fact.importance === 'high' ? '#ff6b6b' : (fact.importance === 'low' ? '#adb5bd' : '#ffd93d');
        var factLength = fact.description.length;
        var sizeClass = factLength > 80 ? 'long' : 'short';
        factsHtml += '<div class="fact-item ' + sizeClass + '" style="background-color:' + importanceColor + ';">' +
          '<div>' + fact.description + ' <span>(' + fact.importance + ')</span></div>' +
          '<button class="btn-remove-fact" data-fact="' + fact.description + '">Xóa</button>' +
        '</div>';
      });
      factsHtml += '</div>';
    }
    
    // Add fact form
    factsHtml += '<div style="margin-top:0.8rem;">' +
      '<textarea id="new-fact-input" placeholder="Nhập fact mới" style="width:70%;height:60px;"></textarea>' +
      '<select id="new-fact-importance" style="width:25%;margin-left:0.3rem;height:60px;">' +
        '<option value="high">Cao</option>' +
        '<option value="medium" selected>Trung bình</option>' +
        '<option value="low">Thấp</option>' +
      '</select>' +
      '<button id="btn-add-fact" class="button button-small" style="margin-top:0.3rem;display:block;">➕ Thêm Fact</button>' +
    '</div>';
    
    // Build reference cases section
    var referenceCasesHtml = '<h4 style="margin-top:1.5rem;">📚 Bản án tham khảo</h4>';
    if (c.banAnThamKhao && c.banAnThamKhao.length > 0) {
      referenceCasesHtml += '<div class="reference-cases-list">';
      c.banAnThamKhao.forEach(function(ref) {
        referenceCasesHtml += '<div class="reference-case-item" style="background:#f8f9fa;border:1px solid #dee2e6;border-radius:6px;padding:1rem;margin:0.5rem 0;">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;">' +
            '<div>' +
              '<strong>' + ref.maSo + '</strong><br>' +
              '<span style="font-size:0.9rem;">' + ref.tenVuViec + '</span><br>' +
              '<small class="text-muted">Ngày thêm: ' + ref.ngayThem + '</small>' +
            '</div>' +
            '<div style="text-align:right;">' +
              '<span class="match-badge ' + (ref.tyLeTuongDong >= 70 ? 'match-high' : (ref.tyLeTuongDong >= 40 ? 'match-medium' : 'match-low')) + '">' + ref.tyLeTuongDong + '% tương đồng</span><br>' +
              '<div style="margin-top:0.5rem;">' +
                '<a href="#compare/' + caseId + '-' + ref.id + '" class="button button-small button-primary" style="margin-right:0.3rem;">📊 So sánh chi tiết</a>' +
                '<button class="btn-remove-reference button button-small button-outline" data-ref-id="' + ref.id + '">❌ Xóa</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      });
      referenceCasesHtml += '</div>';
    } else {
      referenceCasesHtml += '<p class="text-muted">Chưa có bản án tham khảo nào. Sử dụng tính năng So sánh chi tiết để thêm bản án tham khảo.</p>';
    }

    // Build applied laws section  
    var lawsFromReferences = MockAPI.getLawsFromReferences(c.banAnThamKhao);
    var appliedLawsHtml = '<h4 style="margin-top:1.5rem;">⚖️ Điều Luật Áp Dụng</h4>' +
      '<div class="applied-laws-section">' +
        '<div class="law-input-methods">' +
          '<div class="method-toggle">' +
            '<button id="btn-toggle-manual" class="button button-small active" data-method="manual">📝 Nhập thủ công</button>' +
            '<button id="btn-toggle-reference" class="button button-small" data-method="reference">📚 Từ án lệ</button>' +
          '</div>' +
          
          '<div id="manual-law-input" class="law-input-panel">' +
            '<div style="margin: 1rem 0;">' +
              '<label for="manual-law-code"><strong>Mã điều luật:</strong></label>' +
              '<input type="text" id="manual-law-code" placeholder="VD: Điều 585 BLDS" style="width:40%; margin-right:1rem;">' +
              '<label for="manual-law-name"><strong>Tên điều luật:</strong></label>' +
              '<input type="text" id="manual-law-name" placeholder="VD: Nguyên tắc bồi thường thiệt hại" style="width:50%;">' +
            '</div>' +
            '<button id="btn-add-manual-law" class="button button-primary">➕ Thêm điều luật</button>' +
          '</div>' +
          
          '<div id="reference-law-input" class="law-input-panel" style="display:none;">';
    
    if (lawsFromReferences.length > 0) {
      appliedLawsHtml += '<p class="text-muted">Chọn từ các điều luật được sử dụng trong án lệ tham khảo:</p>' +
        '<div class="reference-laws-grid">';
      
      lawsFromReferences.forEach(function(law) {
        appliedLawsHtml += '<div class="reference-law-card" data-law-id="' + law.id + '">' +
          '<div class="law-code">' + law.code + '</div>' +
          '<div class="law-name">' + law.name + '</div>' +
          '<div class="law-usage">Sử dụng trong ' + law.usageCount + ' án lệ</div>' +
        '</div>';
      });
      
      appliedLawsHtml += '</div>';
    } else {
      appliedLawsHtml += '<p class="text-muted">Chưa có điều luật từ án lệ tham khảo. Hãy thêm án lệ tham khảo trước.</p>';
    }
    
    appliedLawsHtml += '</div>' +
        '</div>' +
        
        '<div class="current-applied-laws">' +
          '<h5 style="margin-top:1.5rem;">📋 Các điều luật đã áp dụng</h5>';
    
    if (c.appliedLaws && c.appliedLaws.length > 0) {
      appliedLawsHtml += '<div class="applied-laws-list">';
      c.appliedLaws.forEach(function(law) {
        appliedLawsHtml += '<div class="applied-law-item">' +
          '<div class="applied-law-content">' +
            '<div class="applied-law-code">' + law.code + '</div>' +
            '<div class="applied-law-name">' + law.name + '</div>' +
          '</div>' +
          '<button class="btn-remove-applied-law button button-small button-outline" data-law-code="' + law.code + '">❌ Xóa</button>' +
        '</div>';
      });
      appliedLawsHtml += '</div>';
    } else {
      appliedLawsHtml += '<p class="text-muted">Chưa có điều luật nào được áp dụng.</p>';
    }
    
    appliedLawsHtml += '</div>' +
      '</div>';
    
    var html = '' +
      '<div class="card">' +
        '<h3>Thông tin cơ bản</h3>' +
        '<div class="view-case-info">' +
          '<div class="info-row"><strong>Mã số:</strong> ' + c.maSo + '</div>' +
          '<div class="info-row"><strong>Loại:</strong> ' + c.loaiVuViec + '</div>' +
          '<div class="info-row"><strong>Ngày tạo:</strong> ' + c.ngayTao + '</div>' +
          '<div class="info-row"><strong>Trạng thái:</strong> ' + c.trangThai + '</div>' +
          '<div class="info-row"><strong>Mô tả:</strong> ' + c.moTa + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h4>Đặc tính vụ việc</h4>' +
        '<table>' +
          '<tr><td><strong>Lĩnh vực</strong></td><td>' + (c.dacTinh.linhVuc || '—') + '</td></tr>' +
          '<tr><td><strong>Giá trị tranh chấp</strong></td><td>' + (c.dacTinh.giaTriTranhChap || '—') + '</td></tr>' +
          '<tr><td><strong>Loại hợp đồng</strong></td><td>' + (c.dacTinh.loaiHopDong || '—') + '</td></tr>' +
          '<tr><td><strong>Vi phạm</strong></td><td>' + (c.dacTinh.viPham || '—') + '</td></tr>' +
          '<tr><td><strong>Bồi thường</strong></td><td>' + (c.dacTinh.boiThuong ? 'Có' : 'Không') + '</td></tr>' +
          '<tr><td><strong>Tài sản đảm bảo</strong></td><td>' + (c.dacTinh.coTaiSanDamBao ? 'Có' : 'Không') + '</td></tr>' +
        '</table>' +
      '</div>' +
      '<div class="card">' +
        tagsHtml +
      '</div>' +
      '<div class="card">' +
        factsHtml +
      '</div>' +
      '<div class="card">' +
        referenceCasesHtml +
      '</div>' +
      '<div class="card">' +
        appliedLawsHtml +
      '</div>' +
      (c.ketQua ? '<div class="card"><h4>Kết quả</h4><p>' + c.ketQua + '</p></div>' : '');
    
    $container.html(html);
    
    // Bind events for info tab
    this.bindInfoTabEvents(caseId);
  },

  // Load predict tab content
  loadPredictTab: function($container, caseId) {
    var html = $('<div>');
    html.html('<h3>🔮 Dự Đoán Kết Quả Vụ Việc</h3><div id="predict-content"></div>');
    $container.html(html.html());
    
    // Use PagePredict's doPredict method
    if (typeof PagePredict !== 'undefined' && PagePredict.doPredict) {
      PagePredict.doPredict(parseInt(caseId), '#predict-content');
    } else {
      $('#predict-content').html('<p>Đang tải dự đoán...</p>');
    }
  },

  // Load strategy tab content
  loadStrategyTab: function($container, caseId) {
    var html = $('<div>');
    html.html('<h3>💡 Gợi Ý Chiến Lược Pháp Lý</h3><div id="strategy-content"></div>');
    $container.html(html.html());
    
    // Use PageStrategy's doStrategy method
    if (typeof PageStrategy !== 'undefined' && PageStrategy.doStrategy) {
      PageStrategy.doStrategy(parseInt(caseId), '#strategy-content');
    } else {
      $('#strategy-content').html('<p>Đang tải chiến lược...</p>');
    }
  },

  // Load documents tab content  
  loadDocumentsTab: function($container, caseId) {
    var html = $('<div>');
    html.html('<h3>📝 Tự Động Soạn Văn Bản Pháp Lý</h3><div id="documents-content"></div>');
    $container.html(html.html());
    
    // Use PageDocuments's render method
    if (typeof PageDocuments !== 'undefined' && PageDocuments.renderForCase) {
      PageDocuments.renderForCase(parseInt(caseId), '#documents-content');
    } else {
      $('#documents-content').html('<p>Đang tải soạn văn bản...</p>');
    }
  },

  // Load timeline tab content
  loadTimelineTab: function($container, caseId) {
    var html = $('<div>');
    html.html('<h3>📅 Timeline Vụ Việc</h3><div id="timeline-content"></div>');
    $container.html(html.html());
    
    // Use PageTimeline's render method
    if (typeof PageTimeline !== 'undefined' && PageTimeline.renderForCase) {
      PageTimeline.renderForCase(parseInt(caseId), '#timeline-content');
    } else {
      $('#timeline-content').html('<p>Đang tải timeline...</p>');
    }
  },

  // Load simulation tab content
  loadSimulationTab: function($container, caseId) {
    var html = $('<div>');
    html.html('<h3>⚖️ Mô Phỏng Tòa Án</h3><div id="simulation-content"></div>');
    $container.html(html.html());
    
    // Use PageSimulation's render method
    if (typeof PageSimulation !== 'undefined' && PageSimulation.renderForCase) {
      PageSimulation.renderForCase(parseInt(caseId), '#simulation-content');
    } else {
      $('#simulation-content').html('<p>Đang tải mô phỏng tòa...</p>');
    }
  },

  // Bind tab navigation events
  bindTabEvents: function(caseId) {
    var self = this;
    
    $('.tab-btn').on('click', function() {
      var tabName = $(this).data('tab');
      
      // Update active tab button
      $('.tab-btn').removeClass('active');
      $(this).addClass('active');
      
      // Update active tab content
      $('.tab-pane').removeClass('active');
      $('#tab-' + tabName).addClass('active');
      
      // Load content if not already loaded
      if ($('#tab-' + tabName).is(':empty') || tabName !== 'info') {
        self.loadTabContent(tabName, caseId);
      }
    });
  },

  // Bind events for info tab (original case view events)
  bindInfoTabEvents: function(caseId) {
    var self = this;
    
    // Add tag event
    $('#btn-add-tag').on('click', function () {
      var tagName = $('#new-tag-input').val().trim();
      var relevance = $('#new-tag-relevance').val();
      
      if (!tagName) {
        alert('Vui lòng nhập tên tag');
        return;
      }
      
      var res = MockAPI.addTagToCase(caseId, tagName, relevance);
      if (res.success) {
        alert(res.message);
        self.loadTabContent('info', caseId); // Refresh info tab
      } else {
        alert('Lỗi: ' + res.message);
      }
    });
    
    // Remove tag event
    $('.btn-remove-tag').on('click', function () {
      var tagName = $(this).data('tag');
      if (confirm('Bạn chắc chắn muốn xóa tag "' + tagName + '"?')) {
        var res = MockAPI.removeTagFromCase(caseId, tagName);
        if (res.success) {
          alert(res.message);
          self.loadTabContent('info', caseId);
        } else {
          alert('Lỗi: ' + res.message);
        }
      }
    });
    
    // Add fact event
    $('#btn-add-fact').on('click', function () {
      var factDescription = $('#new-fact-input').val().trim();
      var importance = $('#new-fact-importance').val();
      
      if (!factDescription) {
        alert('Vui lòng nhập mô tả fact');
        return;
      }
      
      var res = MockAPI.addFactToCase(caseId, factDescription, importance);
      if (res.success) {
        alert(res.message);
        self.loadTabContent('info', caseId);
      } else {
        alert('Lỗi: ' + res.message);
      }
    });
    
    // Remove fact event
    $('.btn-remove-fact').on('click', function () {
      var factDescription = $(this).data('fact');
      if (confirm('Bạn chắc chắn muốn xóa fact này?')) {
        var res = MockAPI.removeFactFromCase(caseId, factDescription);
        if (res.success) {
          alert(res.message);
          self.loadTabContent('info', caseId);
        } else {
          alert('Lỗi: ' + res.message);
        }
      }
    });

    // Remove reference case event
    $('.btn-remove-reference').on('click', function () {
      var refId = $(this).data('ref-id');
      if (confirm('Bạn chắc chắn muốn xóa bản án tham khảo này?')) {
        var res = MockAPI.removeReferenceCase(caseId, refId);
        if (res.success) {
          alert(res.message);
          self.loadTabContent('info', caseId);
        } else {
          alert('Lỗi: ' + res.message);
        }
      }
    });

    // Applied Laws Events
    // Toggle between manual and reference input methods  
    $('.method-toggle button').on('click', function() {
      var method = $(this).data('method');
      $('.method-toggle button').removeClass('active');
      $(this).addClass('active');
      
      if (method === 'manual') {
        $('#manual-law-input').show();
        $('#reference-law-input').hide();
      } else {
        $('#manual-law-input').hide();
        $('#reference-law-input').show();
      }
    });

    // Add manual law
    $('#btn-add-manual-law').on('click', function() {
      var lawCode = $('#manual-law-code').val().trim();
      var lawName = $('#manual-law-name').val().trim();
      
      if (!lawCode || !lawName) {
        alert('Vui lòng nhập đầy đủ mã điều luật và tên điều luật');
        return;
      }
      
      var res = MockAPI.addAppliedLawToCase(caseId, {
        code: lawCode,
        name: lawName,
        source: 'manual'
      });
      
      if (res.success) {
        alert('Đã thêm điều luật thành công!');
        $('#manual-law-code').val('');
        $('#manual-law-name').val('');
        self.loadTabContent('info', caseId);
      } else {
        alert('Lỗi: ' + res.message);
      }
    });
    
    // Add law from reference
    $('.reference-law-card').on('click', function() {
      var lawId = $(this).data('law-id');
      var lawCode = $(this).find('.law-code').text();
      var lawName = $(this).find('.law-name').text();
      
      if (confirm('Bạn có muốn áp dụng điều luật "' + lawCode + '" vào vụ việc này?')) {
        var res = MockAPI.addAppliedLawToCase(caseId, {
          id: lawId,
          code: lawCode,
          name: lawName,
          source: 'reference'
        });
        
        if (res.success) {
          alert('Đã thêm điều luật thành công!');
          self.loadTabContent('info', caseId);
        } else {
          alert('Lỗi: ' + res.message);
        }
      }
    });
    
    // Remove applied law
    $('.btn-remove-applied-law').on('click', function() {
      var lawCode = $(this).data('law-code');
      
      if (confirm('Bạn chắc chắn muốn xóa điều luật "' + lawCode + '" khỏi vụ việc này?')) {
        var res = MockAPI.removeAppliedLawFromCase(caseId, lawCode);
        
        if (res.success) {
          alert('Đã xóa điều luật thành công!');
          self.loadTabContent('info', caseId);
        } else {
          alert('Lỗi: ' + res.message);
        }
      }
    });
  },

  // Keep the end of the PageCases object clean
};
