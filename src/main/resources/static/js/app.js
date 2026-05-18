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
   app.js  –  SPA Router & Page Controllers
   ============================================================= */

// Hàm tính toán độ tương đồng giữa hai facts
function calculateFactSimilarity(fact1, fact2) {
  if (!fact1 || !fact2) return 0;
  
  var words1 = fact1.toLowerCase().split(/\s+/);
  var words2 = fact2.toLowerCase().split(/\s+/);
  
  var commonWords = 0;
  words1.forEach(function(word) {
    if (words2.includes(word)) {
      commonWords++;
    }
  });
  
  // Tính điểm tương đồng dựa trên tỉ lệ từ chung
  var similarity = (commonWords * 2) / (words1.length + words2.length);
  return Math.min(similarity, 1); // Đảm bảo không vượt quá 1
}

$(function () {

  // ── State ────────────────────────────────────────────────
  var currentUser = null;
  var selectedCaseId = null;   // for search / predict context

  // ── Login ────────────────────────────────────────────────
  $('#login-form').on('submit', function (e) {
    e.preventDefault();
    var u = $('#login-user').val().trim();
    var p = $('#login-pass').val().trim();
    var res = MockAPI.login(u, p);
    if (res.success) {
      currentUser = res.user;
      $('#login-screen').hide();
      $('#app-wrapper').show();
      $('#user-display').text('👤 ' + currentUser.name);
      navigate(location.hash || '#home');
    } else {
      $('#login-error').show();
    }
  });

  $('#btn-logout').on('click', function () {
    currentUser = null;
    $('#app-wrapper').hide();
    $('#login-screen').show();
    location.hash = '';
  });

  // ── Toggle Nav ───────────────────────────────────────────
  $('#toggle-nav').on('click', function () {
    $('#left-nav').toggleClass('collapsed');
  });

  // ── Hash Router ──────────────────────────────────────────
  function navigate(hash) {
    var parts = hash.replace('#', '').split('/');
    var page = parts[0] || 'home';
    var param = parts[1] || null;

    // Update nav active state
    $('.nav-link').removeClass('active');
    $('.nav-link[data-page="' + page + '"]').addClass('active');

    // Render page
    switch (page) {
      case 'home':       renderHome(); break;
      case 'cases':      renderCases(); break;
      case 'add-case':   renderAddCase(); break;
      case 'view-case':  renderViewCase(param); break;
      case 'search':     renderSearch(param); break;
      case 'compare':    renderCompareDetail(param); break;
      case 'predict':    renderPredict(param); break;
      case 'analysis':   renderAnalysis(param); break;
      case 'strategy':   renderStrategy(param); break;
      case 'documents':  renderDocuments(param); break;
      case 'timeline':   renderTimeline(param); break;
      case 'simulation': renderSimulation(param); break;
      case 'statistics': renderStatistics(); break;
      case 'settings':   renderSettings(); break;
      default:           renderHome();
    }
  }

  $(window).on('hashchange', function () { navigate(location.hash); });

  // ── PAGE: Home ───────────────────────────────────────────
  function renderHome() {
    var stats = MockAPI.getStats();
    var html = '' +
      '<h2 class="page-title">🏠 Trang Chủ</h2>' +
      '<div class="stat-grid">' +
        '<div class="stat-card"><div class="stat-number">' + stats.totalCases + '</div><div class="stat-label">Tổng vụ việc</div></div>' +
        '<div class="stat-card"><div class="stat-number">' + stats.processing + '</div><div class="stat-label">Đang xử lý</div></div>' +
        '<div class="stat-card"><div class="stat-number">' + stats.resolved + '</div><div class="stat-label">Đã xử lý</div></div>' +
        '<div class="stat-card"><div class="stat-number">' + stats.references + '</div><div class="stat-label">Án lệ tham chiếu</div></div>' +
      '</div>' +
      '<div class="card mt-2">' +
        '<h4 class="card-title">Chào mừng đến Hệ Thống Phân Tích Pháp Luật AI</h4>' +
        '<p>Hệ thống giúp bạn quản lý vụ việc, tra cứu án lệ tương tự, phân tích chi tiết, dự đoán kết quả, và hỗ trợ soạn thảo văn bản pháp lý.</p>' +
        '<div class="mt-1">' +
          '<a href="#cases" class="button">📁 Quản Lý Vụ Việc</a> ' +
          '<a href="#search" class="button button-outline">🔍 Tra Cứu & So Sánh</a>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">🚀 Tính Năng Nổi Bật</h4>' +
        '<div class="feature-grid">' +
          '<div class="feature-item"><a href="#analysis"><span class="feature-icon">📊</span><span class="feature-name">Phân Tích Bản Án</span><span class="feature-desc">So sánh chi tiết với án lệ</span></a></div>' +
          '<div class="feature-item"><a href="#predict"><span class="feature-icon">🔮</span><span class="feature-name">Dự Đoán Kết Quả</span><span class="feature-desc">Tỷ lệ thắng & mức bồi thường</span></a></div>' +
          '<div class="feature-item"><a href="#strategy"><span class="feature-icon">💡</span><span class="feature-name">Chiến Lược Pháp Lý</span><span class="feature-desc">Gợi ý chiến lược tối ưu</span></a></div>' +
          '<div class="feature-item"><a href="#documents"><span class="feature-icon">📝</span><span class="feature-name">Soạn Văn Bản</span><span class="feature-desc">Tự động tạo đơn, luận cứ</span></a></div>' +
          '<div class="feature-item"><a href="#timeline"><span class="feature-icon">📅</span><span class="feature-name">Timeline</span><span class="feature-desc">Theo dõi tiến độ vụ việc</span></a></div>' +
          '<div class="feature-item"><a href="#simulation"><span class="feature-icon">⚖️</span><span class="feature-name">Mô Phỏng Tòa</span><span class="feature-desc">Luyện tập tranh luận</span></a></div>' +
          '<div class="feature-item"><a href="#statistics"><span class="feature-icon">📈</span><span class="feature-name">Thống Kê</span><span class="feature-desc">Phân tích tòa án & thẩm phán</span></a></div>' +
          '<div class="feature-item"><a href="#settings"><span class="feature-icon">⚙️</span><span class="feature-name">Cài Đặt</span><span class="feature-desc">Xem dữ liệu hệ thống</span></a></div>' +
        '</div>' +
      '</div>';
    $('#main-content').html(html);
  }

  // ── PAGE: Cases ──────────────────────────────────────────
  function renderCases() {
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
      html += buildCaseRow(c);
    });

    html += '</tbody></table></div></div>';
    $('#main-content').html(html);

    // Search handler
    $('#btn-search-case').on('click', function () {
      var kw = $('#search-case-input').val();
      var filtered = MockAPI.getCases(kw);
      var rows = '';
      filtered.forEach(function (c) { rows += buildCaseRow(c); });
      $('#cases-tbody').html(rows);
      bindCaseButtons();
    });

    $('#search-case-input').on('keyup', function (e) {
      if (e.key === 'Enter') $('#btn-search-case').click();
    });

    bindCaseButtons();
  }

  function buildCaseRow(c) {
    var statusClass = c.trangThai === 'Đã xử lý' ? 'tag-purple' : '';
    return '<tr>' +
      '<td>' + c.maSo + '</td>' +
      '<td>' + c.tenVuViec + '</td>' +
      '<td><span class="tag">' + c.loaiVuViec + '</span></td>' +
      '<td>' + c.ngayTao + '</td>' +
      '<td><span class="tag ' + statusClass + '">' + c.trangThai + '</span></td>' +
      '<td class="action-cell">' +
        '<a href="#view-case/' + c.id + '" class="button button-small button-outline">👁 Xem</a> ' +
        '<a href="#search/' + c.id + '" class="button button-small">🔍 Tra cứu</a> ' +
        '<a href="#analysis/' + c.id + '" class="button button-small button-outline">📊</a> ' +
        '<a href="#predict/' + c.id + '" class="button button-small button-outline">🔮</a> ' +
        '<a href="#strategy/' + c.id + '" class="button button-small button-outline">💡</a>' +
      '</td>' +
    '</tr>';
  }

  function bindCaseButtons() {
    // Không cần bind vì đã chuyển thành link điều hướng
  }

  function showCaseDetail(id) {
    // Redirect to view-case page instead of showing modal
    location.hash = '#view-case/' + id;
  }

  // ── PAGE: View Case ──────────────────────────────────────
  function renderViewCase(caseId) {
    // Highlight nav for cases since this is part of case management
    $('.nav-link').removeClass('active');
    $('.nav-link[data-page="cases"]').addClass('active');
    
    if (!caseId) {
      renderCases();
      return;
    }

    var c = MockAPI.getCaseById(caseId);
    if (!c) {
      renderCases();
      return;
    }
    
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
              '<button class="btn-remove-reference button button-small button-outline" data-ref-id="' + ref.id + '" style="margin-top:0.5rem;">❌ Xóa</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      });
      referenceCasesHtml += '</div>';
    } else {
      referenceCasesHtml += '<p class="text-muted">Chưa có bản án tham khảo nào. Sử dụng tính năng So sánh chi tiết để thêm bản án tham khảo.</p>';
    }
    
    var html = '' +
      '<h2 class="page-title">👁 Chi Tiết Vụ Việc</h2>' +
      '<a href="#cases" class="button button-outline mb-2">← Quay lại danh sách</a>' +
      '<div class="card">' +
        '<h3>' + c.tenVuViec + '</h3>' +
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
      (c.ketQua ? '<div class="card"><h4>Kết quả</h4><p>' + c.ketQua + '</p></div>' : '');
    
    $('#main-content').html(html);
    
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
        renderViewCase(caseId); // Refresh page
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
          renderViewCase(caseId);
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
        renderViewCase(caseId);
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
          renderViewCase(caseId);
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
          renderViewCase(caseId);
        } else {
          alert('Lỗi: ' + res.message);
        }
      }
    });
  }

  // ── PAGE: Add Case ───────────────────────────────────────
  function renderAddCase() {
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
  }

  // ── PAGE: Search & Compare ───────────────────────────────
  function renderSearch(caseIdParam) {
    // Highlight nav
    $('.nav-link').removeClass('active');
    $('.nav-link[data-page="search"]').addClass('active');

    var cases = MockAPI.getCases();
    var options = '';
    cases.forEach(function (c) {
      var sel = (caseIdParam && parseInt(caseIdParam) === c.id) ? ' selected' : '';
      options += '<option value="' + c.id + '"' + sel + '>' + c.maSo + ' – ' + c.tenVuViec + '</option>';
    });

    var html = '' +
      '<h2 class="page-title">🔍 Tra Cứu & So Sánh</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<label>Chọn vụ việc cần tra cứu</label>' +
            '<select id="search-case-select">' +
              '<option value="">-- Chọn vụ việc --</option>' +
              options +
            '</select>' +
          '</div>' +
          '<div class="form-group" style="flex:1;display:flex;align-items:flex-end;gap:.5rem;">' +
            '<button id="btn-do-search" class="button">🔍 Tra cứu cơ bản</button>' +
            '<button id="btn-do-weighted-search" class="button button-outline">⚖️ Tra cứu có trọng số</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div id="weighted-controls" class="card" style="display:none;">' +
        '<h4 class="card-title">⚖️ Điều chỉnh trọng số tìm kiếm</h4>' +
        '<p class="text-muted" id="case-info-text"></p>' +
        '<div class="weight-section">' +
          '<h5>🏷️ Trọng số Tags:</h5>' +
          '<div id="tags-weights" class="weights-grid"></div>' +
          '<p class="text-muted" id="no-tags-msg" style="display:none;">Vụ việc này không có tags</p>' +
        '</div>' +
        '<div class="weight-section mt-2">' +
          '<h5>📋 Trọng số Facts:</h5>' +
          '<div id="facts-weights" class="weights-grid"></div>' +
          '<p class="text-muted" id="no-facts-msg" style="display:none;">Vụ việc này không có facts</p>' +
        '</div>' +
        '<div class="mt-2 text-center">' +
          '<button id="btn-apply-weights" class="button">🔍 Áp dụng tìm kiếm có trọng số</button>' +
          '<button id="btn-reset-weights" class="button button-outline">↩️ Đặt lại</button>' +
        '</div>' +
      '</div>' +
      '<div id="search-results"></div>';
    
    $('#main-content').html(html);

    // Auto-search if param provided  
    if (caseIdParam) {
      selectedCaseId = parseInt(caseIdParam);
      doSearch(selectedCaseId);
    }

    $('#btn-do-search').on('click', function () {
      var id = parseInt($('#search-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      selectedCaseId = id;
      doSearch(id);
    });

    $('#btn-do-weighted-search').on('click', function () {
      var id = parseInt($('#search-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      selectedCaseId = id;
      $('#weighted-controls').show();
      buildWeightControlsFromCase(id);
    });

    $('#btn-apply-weights').on('click', function () {
      var id = parseInt($('#search-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      var weights = collectWeights();
      doWeightedSearch(id, weights);
    });

    $('#btn-reset-weights').on('click', function () {
      var id = selectedCaseId;
      if (id) {
        buildWeightControlsFromCase(id);
      }
    });
  }

  function doSearch(caseId) {
    var results = MockAPI.searchSimilar(caseId);
    var src = MockAPI.getCaseById(caseId);
    if (!results.length) {
      $('#search-results').html('<div class="card text-center"><p>Không tìm thấy vụ việc tương tự.</p></div>');
      return;
    }

    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">Vụ việc đang tra cứu: <strong>' + src.tenVuViec + '</strong></h4>' +
        '<p class="text-muted">' + src.maSo + ' | ' + src.loaiVuViec + '</p>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">Kết quả: ' + results.length + ' án lệ tương tự</h4>' +
        '<div class="table-wrapper"><table>' +
          '<thead><tr><th>Mã bản án</th><th>Tên</th><th>Loại</th><th>Năm</th><th>Độ tương đồng</th><th>Hành động</th></tr></thead>' +
          '<tbody>';

    results.forEach(function (r) {
      var pct = r.similarity.overall;
      var badgeClass = pct >= 70 ? 'match-high' : (pct >= 40 ? 'match-medium' : 'match-low');
      html += '<tr>' +
        '<td>' + r.refCase.maSo + '</td>' +
        '<td>' + r.refCase.tenVuViec + '</td>' +
        '<td><span class="tag">' + r.refCase.loaiVuViec + '</span></td>' +
        '<td>' + r.refCase.namXuLy + '</td>' +
        '<td><span class="match-badge ' + badgeClass + '">' + pct + '%</span></td>' +
        '<td><a href="#compare/' + caseId + '-' + r.refCase.id + '" class="button button-small">📊 So sánh chi tiết</a></td>' +
      '</tr>';
    });

    html += '</tbody></table></div></div>';
    $('#search-results').html(html);
  }

  // ── PAGE: Compare Detail ─────────────────────────────────
  function renderCompareDetail(param) {
    // Highlight nav
    $('.nav-link').removeClass('active');
    $('.nav-link[data-page="search"]').addClass('active');

    if (!param) { renderSearch(); return; }
    var ids = param.split('-');
    var caseId = parseInt(ids[0]);
    var refId = parseInt(ids[1]);
    var detail = MockAPI.compareDetail(caseId, refId);
    if (!detail) { renderSearch(); return; }

    var src = detail.source;
    var ref = detail.reference;
    var cmp = detail.comparison;

    var fieldLabels = {
      linhVuc: 'Lĩnh vực',
      loaiHopDong: 'Loại hợp đồng',
      viPham: 'Vi phạm',
      boiThuong: 'Bồi thường',
      coTaiSanDamBao: 'Tài sản đảm bảo'
    };

    var html = '' +
      '<h2 class="page-title">📊 So Sánh Chi Tiết</h2>' +
      '<a href="#search/' + caseId + '" class="button button-outline button-small mb-2">← Quay lại kết quả</a>' +
      '<div class="card">' +
        '<h4 class="card-title">Tổng quan</h4>' +
        '<div class="comparison-grid">' +
          '<div class="comparison-item"><h5>📁 Vụ việc hiện tại</h5><div class="value"><strong>' + src.tenVuViec + '</strong><br><span class="text-muted">' + src.maSo + '</span></div></div>' +
          '<div class="comparison-item"><h5>📚 Án lệ tham chiếu</h5><div class="value"><strong>' + ref.tenVuViec + '</strong><br><span class="text-muted">' + ref.maSo + ' (' + ref.namXuLy + ')</span></div></div>' +
        '</div>' +
        '<div class="mt-2 text-center">' +
          '<span class="stat-number">' + cmp.overall + '%</span>' +
          '<p>Độ tương đồng tổng thể</p>' +
          '<div class="progress-bar-wrapper" style="max-width:400px;margin:0 auto;">' +
            '<div class="progress-bar-fill ' + (cmp.overall >= 70 ? 'progress-green' : (cmp.overall >= 40 ? 'progress-orange' : 'progress-red')) + '" style="width:' + cmp.overall + '%"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">So sánh từng đặc tính</h4>' +
        '<table>' +
          '<thead><tr><th>Đặc tính</th><th>Vụ việc hiện tại</th><th>Án lệ</th><th>Khớp</th></tr></thead>' +
          '<tbody>';

    Object.keys(fieldLabels).forEach(function (f) {
      var srcVal = src.dacTinh[f];
      var refVal = ref.dacTinh[f];
      if (typeof srcVal === 'boolean') srcVal = srcVal ? 'Có' : 'Không';
      if (typeof refVal === 'boolean') refVal = refVal ? 'Có' : 'Không';
      var pct = cmp.details[f] || 0;
      var badgeClass = pct >= 70 ? 'match-high' : (pct >= 40 ? 'match-medium' : 'match-low');
      html += '<tr>' +
        '<td><strong>' + fieldLabels[f] + '</strong></td>' +
        '<td>' + (srcVal || '—') + '</td>' +
        '<td>' + (refVal || '—') + '</td>' +
        '<td><span class="match-badge ' + badgeClass + '">' + pct + '%</span>' +
          '<div class="progress-bar-wrapper"><div class="progress-bar-fill ' + (pct >= 70 ? 'progress-green' : (pct >= 40 ? 'progress-orange' : 'progress-red')) + '" style="width:' + pct + '%"></div></div>' +
        '</td>' +
      '</tr>';
    });

    html += '</tbody></table></div>';

    // So sánh Facts chi tiết
    html += '<div class="card">' +
      '<h4 class="card-title">📋 So sánh Facts chi tiết</h4>';
    
    if (src.facts && src.facts.length > 0) {
      html += '<table>' +
        '<thead><tr><th>Facts vụ việc hiện tại</th><th>Facts án lệ tương ứng</th><th>% Tương đồng</th></tr></thead>' +
        '<tbody>';
      
      src.facts.forEach(function(srcFact, index) {
        var bestMatch = null;
        var bestScore = 0;
        
        // Tìm fact tương ứng nhất trong án lệ
        if (ref.facts && ref.facts.length > 0) {
          ref.facts.forEach(function(refFact) {
            var score = calculateFactSimilarity(srcFact.description, refFact.description);
            if (score > bestScore) {
              bestScore = score;
              bestMatch = refFact;
            }
          });
        }
        
        var scorePercent = Math.round(bestScore * 100);
        var badgeClass = scorePercent >= 70 ? 'match-high' : (scorePercent >= 40 ? 'match-medium' : 'match-low');
        var progressColor = scorePercent >= 70 ? 'progress-green' : (scorePercent >= 40 ? 'progress-orange' : 'progress-red');
        
        html += '<tr>' +
          '<td>' + 
            '<div class="fact-importance-' + srcFact.importance + '">' + srcFact.description + '</div>' +
            '<small class="text-muted">Mức độ quan trọng: ' + (srcFact.importance === 'high' ? 'Cao' : (srcFact.importance === 'medium' ? 'Trung bình' : 'Thấp')) + '</small>' +
          '</td>' +
          '<td>' + 
            (bestMatch ? 
              '<div class="fact-importance-' + bestMatch.importance + '">' + bestMatch.description + '</div>' +
              '<small class="text-muted">Mức độ quan trọng: ' + (bestMatch.importance === 'high' ? 'Cao' : (bestMatch.importance === 'medium' ? 'Trung bình' : 'Thấp')) + '</small>' 
              : '<span class="text-muted">Không tìm thấy fact tương ứng</span>'
            ) +
          '</td>' +
          '<td>' +
            '<span class="match-badge ' + badgeClass + '">' + scorePercent + '%</span>' +
            '<div class="progress-bar-wrapper"><div class="progress-bar-fill ' + progressColor + '" style="width:' + scorePercent + '%"></div></div>' +
          '</td>' +
        '</tr>';
      });
      
      html += '</tbody></table>';
    } else {
      html += '<p class="text-muted">Không có facts để so sánh</p>';
    }
    
    html += '</div>';

    if (ref.ketQua) {
      html += '<div class="card"><h4 class="card-title">📋 Kết quả án lệ tham chiếu</h4><p>' + ref.ketQua + '</p></div>';
    }

    // Nút chấp nhận án lệ
    html += '<div class="card">' +
      '<h4 class="card-title">🎯 Chấp nhận án lệ tham khảo</h4>' +
      '<p>Nếu bạn thấy án lệ này hữu ích cho vụ việc hiện tại, hãy thêm vào danh sách án lệ tham khảo.</p>' +
      '<button id="btn-accept-reference" class="button" data-case-id="' + caseId + '" data-reference-id="' + refId + '">' +
        '✅ Chấp nhận án lệ này làm tham khảo' +
      '</button>' +
      '<p class="text-muted mt-1"><small>Án lệ sẽ được thêm vào danh sách tham khảo với tỷ lệ tương đồng ' + cmp.overall + '%</small></p>' +
    '</div>';

    $('#main-content').html(html);

    // Event handler cho nút chấp nhận án lệ
    $('#btn-accept-reference').on('click', function() {
      var caseId = $(this).data('case-id');
      var referenceId = $(this).data('reference-id');
      
      var result = MockAPI.addReferenceCase(caseId, referenceId);
      if (result.success) {
        alert('✅ ' + result.message);
        $(this).prop('disabled', true).text('✅ Đã thêm vào danh sách tham khảo');
      } else {
        alert('❌ ' + result.message);
      }
    });
  }

  // ── PAGE: Predict ────────────────────────────────────────
  function renderPredict(caseIdParam) {
    var cases = MockAPI.getCases();
    var options = '';
    cases.forEach(function (c) {
      var sel = (caseIdParam && parseInt(caseIdParam) === c.id) ? ' selected' : '';
      options += '<option value="' + c.id + '"' + sel + '>' + c.maSo + ' – ' + c.tenVuViec + '</option>';
    });

    var html = '' +
      '<h2 class="page-title">🔮 Dự Đoán Kết Quả</h2>' +
      '<div class="form-panel">' +
        '<div class="form-row">' +
          '<div class="form-group" style="flex:3">' +
            '<label>Chọn vụ việc cần dự đoán</label>' +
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
      doPredict(parseInt(caseIdParam));
    }

    $('#btn-do-predict').on('click', function () {
      var id = parseInt($('#predict-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      doPredict(id);
    });
  }

  function doPredict(caseId) {
    var result = MockAPI.predictEnhanced(caseId);
    if (!result) {
      $('#predict-results').html('<div class="card text-center"><p>Không có dữ liệu.</p></div>');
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
            '<div class="comp-item"><span class="comp-label">Thấp nhất:</span> <span class="comp-value">' + formatCurrency(result.compensation.min) + '</span></div>' +
            '<div class="comp-item"><span class="comp-label">Trung bình:</span> <span class="comp-value highlight">' + formatCurrency(result.compensation.average) + '</span></div>' +
            '<div class="comp-item"><span class="comp-label">Cao nhất:</span> <span class="comp-value">' + formatCurrency(result.compensation.max) + '</span></div>' +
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

    html += '</ul></div>' +
      '<div class="button-group mt-2">' +
        '<a href="#analysis/' + caseId + '" class="button">📊 Phân tích chi tiết</a> ' +
        '<a href="#strategy/' + caseId + '" class="button button-outline">💡 Xem chiến lược</a> ' +
        '<a href="#search/' + caseId + '" class="button button-outline">🔍 Xem án lệ tương tự</a>' +
      '</div>';

    $('#predict-results').html(html);
  }

  function formatCurrency(amount) {
    if (!amount || amount === 0) return 'Chưa xác định';
    return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
  }

  // ═══════════════════════════════════════════════════════════
  // NEW FEATURES FROM GPT-ADVICE.MD
  // ═══════════════════════════════════════════════════════════

  // ── PAGE: Analysis (Phân tích bản án) ────────────────────
  function renderAnalysis(caseIdParam) {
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
      doAnalysis(parseInt(caseIdParam));
    }

    $('#btn-do-analysis').on('click', function () {
      var id = parseInt($('#analysis-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      doAnalysis(id);
    });
  }

  function doAnalysis(caseId) {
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

  // ── PAGE: Strategy (Chiến lược pháp lý) ──────────────────
  function renderStrategy(caseIdParam) {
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
      doStrategy(parseInt(caseIdParam));
    }

    $('#btn-do-strategy').on('click', function () {
      var id = parseInt($('#strategy-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      doStrategy(id);
    });
  }

  function doStrategy(caseId) {
    var strategy = MockAPI.suggestStrategy(caseId);
    if (!strategy) {
      $('#strategy-results').html('<div class="card text-center"><p>Không có dữ liệu.</p></div>');
      return;
    }

    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">📁 Vụ việc: ' + strategy.caseInfo.tenVuViec + '</h4>' +
        '<p class="text-muted">' + strategy.caseInfo.maSo + ' | ' + strategy.caseInfo.loaiVuViec + '</p>' +
      '</div>' +
      '<div class="card strategy-recommended">' +
        '<h4 class="card-title">⭐ Chiến Lược Đề Xuất</h4>' +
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

    $('#strategy-results').html(html);
  }

  // ── PAGE: Documents (Soạn văn bản) ───────────────────────
  function renderDocuments(caseIdParam) {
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

    $('#btn-generate-doc').on('click', function () {
      var caseId = parseInt($('#doc-case-select').val());
      var docType = $('#doc-type-select').val();
      if (!caseId) { alert('Vui lòng chọn vụ việc!'); return; }
      generateDocument(caseId, docType);
    });
  }

  function generateDocument(caseId, docType) {
    var doc = MockAPI.generateDocument(caseId, docType);
    if (!doc) {
      $('#doc-results').html('<div class="card text-center"><p>Không thể tạo văn bản.</p></div>');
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

    $('#doc-results').html(html);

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
  }

  // ── PAGE: Timeline ───────────────────────────────────────
  function renderTimeline(caseIdParam) {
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
      showTimeline(parseInt(caseIdParam));
    }

    $('#btn-show-timeline').on('click', function () {
      var id = parseInt($('#timeline-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      showTimeline(id);
    });
  }

  function showTimeline(caseId) {
    var data = MockAPI.generateTimeline(caseId);
    if (!data) {
      $('#timeline-results').html('<div class="card text-center"><p>Không có dữ liệu.</p></div>');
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
    
    html += '</div>' +
      '<div class="mt-1">' +
        '<a href="#documents/' + caseId + '" class="button button-small button-outline">📝 Soạn văn bản</a>' +
      '</div>' +
    '</div>';

    if (data.nextDeadline) {
      html += '<div class="card deadline-card">' +
        '<h4 class="card-title">⏰ Deadline Tiếp Theo</h4>' +
        '<div class="deadline-info">' +
          '<span class="deadline-date">' + data.nextDeadline.date + '</span>' +
          '<span class="deadline-event">' + data.nextDeadline.event + '</span>' +
        '</div>' +
      '</div>';
    }

    $('#timeline-results').html(html);
  }

  // ── PAGE: Simulation (Mô phỏng phiên tòa) ────────────────
  function renderSimulation(caseIdParam) {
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
      startSimulation(parseInt(caseIdParam));
    }

    $('#btn-start-sim').on('click', function () {
      var id = parseInt($('#sim-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      startSimulation(id);
    });
  }

  function startSimulation(caseId) {
    var sim = MockAPI.simulateTrial(caseId);
    if (!sim) {
      $('#sim-results').html('<div class="card text-center"><p>Không có dữ liệu.</p></div>');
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
        '<textarea id="user-response" placeholder="Nhập câu trả lời/luận điểm của bạn..."></textarea>' +
        '<button id="btn-submit-response" class="button">📤 Gửi phản hồi</button>' +
      '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">💡 Gợi Ý Phản Hồi</h4>' +
        '<div class="suggested-responses">';
    
    sim.suggestedResponses.forEach(function(resp, idx) {
      html += '<div class="suggested-response" data-response="' + resp.replace(/"/g, '&quot;') + '">' +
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

    $('#sim-results').html(html);

    // Event handlers
    $('.suggested-response').on('click', function () {
      var response = $(this).data('response');
      $('#user-response').val(response);
    });

    $('#btn-submit-response').on('click', function () {
      var response = $('#user-response').val();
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
      
      $('#sim-results').append(feedbackHtml);
      $('#user-response').val('');
    });
  }

  // ── PAGE: Statistics (Thống kê tòa án) ───────────────────
  function renderStatistics() {
    var courtStats = MockAPI.getCourtStatistics();
    var judgeStats = MockAPI.getJudgeStatistics();

    var html = '' +
      '<h2 class="page-title">📈 Thống Kê Tòa Án & Thẩm Phán</h2>' +
      '<div class="card">' +
        '<h4 class="card-title">🏛️ Thống Kê Theo Tòa Án</h4>' +
        '<div class="table-wrapper"><table>' +
          '<thead><tr><th>Tòa án</th><th>Thắng Nguyên đơn</th><th>Thắng Bị đơn</th><th>Tổng vụ</th><th>Thời gian TB</th></tr></thead>' +
          '<tbody>';
    
    courtStats.forEach(function(court) {
      html += '<tr>' +
        '<td><strong>' + court.name + '</strong></td>' +
        '<td><span class="stat-positive">' + court.winRatePlaintiff + '%</span></td>' +
        '<td><span class="stat-negative">' + court.winRateDefendant + '%</span></td>' +
        '<td>' + court.totalCases + ' vụ</td>' +
        '<td>' + court.avgDuration + ' tháng</td>' +
      '</tr>';
    });
    
    html += '</tbody></table></div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">👨‍⚖️ Thống Kê Theo Thẩm Phán</h4>' +
        '<div class="judge-cards">';
    
    judgeStats.forEach(function(judge) {
      html += '<div class="judge-card">' +
        '<h5>' + judge.name + '</h5>' +
        '<p class="judge-court">' + judge.court + '</p>' +
        '<div class="judge-stats">' +
          '<div class="judge-stat"><span class="stat-label">Theo án lệ:</span> <span class="stat-value">' + judge.followPrecedent + '%</span></div>' +
          '<div class="judge-stat"><span class="stat-label">Tổng vụ:</span> <span class="stat-value">' + judge.totalCases + '</span></div>' +
          '<div class="judge-stat"><span class="stat-label">Chuyên môn:</span> <span class="stat-value">' + judge.specialty + '</span></div>' +
        '</div>' +
      '</div>';
    });
    
    html += '</div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">📊 Biểu Đồ Tổng Quan</h4>' +
        '<div class="chart-placeholder">' +
          '<p class="text-muted text-center">📈 Biểu đồ phân tích xu hướng phán quyết theo thời gian</p>' +
          '<div class="mock-chart">';
    
    // Simple bar chart mockup
    courtStats.forEach(function(court) {
      html += '<div class="chart-bar-container">' +
        '<span class="chart-label">' + court.name.replace('TAND ', '') + '</span>' +
        '<div class="chart-bar" style="width:' + court.winRatePlaintiff + '%;background:#27ae60;">' + court.winRatePlaintiff + '%</div>' +
      '</div>';
    });
    
    html += '</div></div></div>';

    $('#main-content').html(html);
  }

  // ── WEIGHTED SEARCH FUNCTIONS ────────────────────────────
  function buildWeightControlsFromCase(caseId) {
    var caseData = MockAPI.getCaseById(caseId);
    if (!caseData) return;

    // Update case info text
    $('#case-info-text').text('Đang tìm kiếm dựa trên: ' + caseData.maSo + ' – ' + caseData.tenVuViec);

    // Build tags weight controls from case's own tags
    var tagsHtml = '';
    if (caseData.tags && caseData.tags.length > 0) {
      caseData.tags.forEach(function(tag) {
        var defaultWeight = tag.relevance === 'high' ? 80 : (tag.relevance === 'medium' ? 60 : 40);
        tagsHtml += '<div class="weight-item">' +
          '<label class="weight-label">' + tag.name + ' <span class="relevance-label">(' + tag.relevance + ')</span></label>' +
          '<input type="range" class="weight-slider" data-type="tag" data-name="' + tag.name + '" min="0" max="100" value="' + defaultWeight + '">' +
          '<span class="weight-value">' + defaultWeight + '%</span>' +
        '</div>';
      });
      $('#tags-weights').html(tagsHtml);
      $('#no-tags-msg').hide();
    } else {
      $('#tags-weights').html('');
      $('#no-tags-msg').show();
    }

    // Build facts weight controls from case's own facts
    var factsHtml = '';
    if (caseData.facts && caseData.facts.length > 0) {
      caseData.facts.forEach(function(fact) {
        var defaultWeight = fact.importance === 'high' ? 80 : (fact.importance === 'medium' ? 60 : 40);
        var shortFact = fact.description.length > 50 ? fact.description.substring(0, 50) + '...' : fact.description;
        factsHtml += '<div class="weight-item">' +
          '<label class="weight-label" title="' + fact.description + '">' + shortFact + ' <span class="relevance-label">(' + fact.importance + ')</span></label>' +
          '<input type="range" class="weight-slider" data-type="fact" data-name="' + fact.description + '" min="0" max="100" value="' + defaultWeight + '">' +
          '<span class="weight-value">' + defaultWeight + '%</span>' +
        '</div>';
      });
      $('#facts-weights').html(factsHtml);
      $('#no-facts-msg').hide();
    } else {
      $('#facts-weights').html('');
      $('#no-facts-msg').show();
    }

    // Add slider event handlers
    $('.weight-slider').off('input').on('input', function() {
      var $this = $(this);
      var value = $this.val();
      $this.siblings('.weight-value').text(value + '%');
    });
  }

  function collectWeights() {
    var weights = { tags: {}, facts: {} };
    
    $('.weight-slider[data-type="tag"]').each(function() {
      var $this = $(this);
      weights.tags[$this.data('name')] = parseInt($this.val());
    });
    
    $('.weight-slider[data-type="fact"]').each(function() {
      var $this = $(this);
      weights.facts[$this.data('name')] = parseInt($this.val());
    });
    
    return weights;
  }

  function resetWeights() {
    $('.weight-slider').val(50).trigger('input');
  }

  function doWeightedSearch(caseId, weights) {
    var results = MockAPI.searchSimilarWeighted(caseId, weights);
    var src = MockAPI.getCaseById(caseId);
    
    if (!results.length) {
      $('#search-results').html('<div class="card text-center"><p>Không tìm thấy vụ việc tương tự với trọng số đã chọn.</p></div>');
      return;
    }

    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">Vụ việc đang tra cứu: <strong>' + src.tenVuViec + '</strong></h4>' +
        '<p class="text-muted">' + src.maSo + ' | ' + src.loaiVuViec + '</p>' +
        '<p class="text-info">🔍 <strong>Tìm kiếm có trọng số</strong> - Kết quả được tính theo trọng số bạn đã đặt cho các tags và facts</p>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">Kết quả: ' + results.length + ' án lệ tương tự (có trọng số)</h4>' +
        '<div class="table-wrapper"><table>' +
          '<thead><tr><th>Mã bản án</th><th>Tên</th><th>Loại</th><th>Năm</th><th>Tương đồng chung</th><th>Tags</th><th>Facts</th><th>Hành động</th></tr></thead>' +
          '<tbody>';

    results.forEach(function (r) {
      var pct = r.similarity.overall;
      var badgeClass = pct >= 70 ? 'match-high' : (pct >= 40 ? 'match-medium' : 'match-low');
      var tagsPct = r.similarity.tags ? r.similarity.tags.overall : 0;
      var factsPct = r.similarity.facts ? r.similarity.facts.overall : 0;
      
      html += '<tr>' +
        '<td>' + r.refCase.maSo + '</td>' +
        '<td>' + r.refCase.tenVuViec + '</td>' +
        '<td><span class="tag">' + r.refCase.loaiVuViec + '</span></td>' +
        '<td>' + r.refCase.namXuLy + '</td>' +
        '<td><span class="match-badge ' + badgeClass + '">' + pct + '%</span></td>' +
        '<td><span class="mini-badge">' + tagsPct + '%</span></td>' +
        '<td><span class="mini-badge">' + factsPct + '%</span></td>' +
        '<td><a href="#compare/' + caseId + '-' + r.refCase.id + '" class="button button-small">📊 So sánh chi tiết</a></td>' +
      '</tr>';
    });

    html += '</tbody></table></div>';
    
    // Add legend for understanding the match scores
    html += '<div class="card" style="background-color:#f9f9f9;margin-top:1rem;">' +
      '<h5>📊 Hướng dẫn đọc kết quả:</h5>' +
      '<ul style="margin:0.5rem 0;padding-left:1.5rem;">' +
        '<li><strong>Tương đồng chung:</strong> Điểm tương đồng tổng thể dựa trên 3 yếu tố: đặc tính pháp luật (40%), tags (35%), facts (25%)</li>' +
        '<li><strong>Tags:</strong> % khớp giữa tags của vụ việc hiện tại và bản án</li>' +
        '<li><strong>Facts:</strong> % khớp giữa facts của vụ việc hiện tại và bản án</li>' +
      '</ul>' +
    '</div>';

    $('#search-results').html(html);
  }

  // ── PAGE: Settings ───────────────────────────────────────
  function renderSettings() {
    var raw = MockAPI.getRawData();
    var html = '' +
      '<h2 class="page-title">⚙️ Settings</h2>' +
      '<div class="card">' +
        '<h4 class="card-title">Dữ liệu mẫu hệ thống</h4>' +
        '<p>Hệ thống đang sử dụng dữ liệu mock-up. Dưới đây là toàn bộ dữ liệu mẫu hiện có.</p>' +
        '<button id="btn-reset-data" class="button button-outline">🔄 Reset dữ liệu về mặc định</button>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">📁 Vụ việc (' + raw.cases.length + ')</h4>' +
        '<div class="table-wrapper"><table>' +
          '<thead><tr><th>Mã số</th><th>Tên</th><th>Loại</th><th>Trạng thái</th></tr></thead><tbody>';

    raw.cases.forEach(function (c) {
      html += '<tr><td>' + c.maSo + '</td><td>' + c.tenVuViec + '</td><td>' + c.loaiVuViec + '</td><td>' + c.trangThai + '</td></tr>';
    });

    html += '</tbody></table></div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">📚 Án lệ tham chiếu (' + raw.references.length + ')</h4>' +
        '<div class="table-wrapper"><table>' +
          '<thead><tr><th>Mã số</th><th>Tên</th><th>Loại</th><th>Năm</th><th>Kết quả</th></tr></thead><tbody>';

    raw.references.forEach(function (r) {
      html += '<tr><td>' + r.maSo + '</td><td>' + r.tenVuViec + '</td><td>' + r.loaiVuViec + '</td><td>' + r.namXuLy + '</td><td>' + (r.ketQua || '—') + '</td></tr>';
    });

    html += '</tbody></table></div></div>' +
      '<div class="card">' +
        '<h4 class="card-title">👤 Tài khoản mẫu</h4>' +
        '<div class="table-wrapper"><table>' +
          '<thead><tr><th>Username</th><th>Password</th><th>Tên</th></tr></thead><tbody>';

    raw.users.forEach(function (u) {
      html += '<tr><td>' + u.username + '</td><td>' + u.password + '</td><td>' + u.name + '</td></tr>';
    });

    html += '</tbody></table></div></div>';

    $('#main-content').html(html);

    $('#btn-reset-data').on('click', function () {
      if (confirm('Bạn có chắc muốn reset toàn bộ dữ liệu?')) {
        MockAPI.resetData();
      }
    });
  }

  // ── Init ─────────────────────────────────────────────────
  // If hash exists and user logged in, navigate
  if (location.hash && location.hash !== '#') {
    // wait for login
  }
});
