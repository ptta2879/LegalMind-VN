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
   search.js  –  Search & Comparison Pages
   ============================================================= */

var PageSearch = {
  render: function(caseIdParam) {
    // Navigation active state handled by router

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
            '<button id="btn-clear-results" class="button button-outline">🗑️ Xóa kết quả</button>' +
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
      '<div id="search-results"></div>' +
      '<div id="pdf-overview-modal" class="modal" style="display:none;">' +
        '<div class="modal-overlay"></div>' +
        '<div class="modal-content" style="max-width:1000px;width:95%;height:80vh;display:flex;flex-direction:column;">' +
          '<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">' +
            '<h4 id="pdf-overview-title" class="card-title" style="margin:0;">Overview PDF</h4>' +
            '<button id="btn-close-pdf-overview" class="button button-small button-outline">✖ Đóng</button>' +
          '</div>' +
          '<div style="flex:1;min-height:0;">' +
            '<iframe id="pdf-overview-iframe" title="Overview PDF" style="width:100%;height:100%;border:1px solid #e5e5e5;border-radius:6px;background:#fff;"></iframe>' +
          '</div>' +
        '</div>' +
      '</div>';
    
    $('#main-content').html(html);

    // Auto-search if param provided  
    if (caseIdParam) {
      AppState.selectedCaseId = parseInt(caseIdParam);
      this.doSearch(AppState.selectedCaseId);
    } else {
      // Restore previous search results if any
      this.restoreSearchState();
    }

    // Bind events
    this.bindEvents();
  },

  saveSearchState: function(caseId, results, type, weights) {
    var state = {
      caseId: caseId,
      results: results,
      type: type, // 'basic' or 'weighted'
      weights: weights || null,
      timestamp: Date.now()
    };
    localStorage.setItem('lawapp_search_state', JSON.stringify(state));
  },

  restoreSearchState: function() {
    try {
      var stateData = localStorage.getItem('lawapp_search_state');
      if (!stateData) return;
      
      var state = JSON.parse(stateData);
      
      // Check if state is not too old (1 hour)
      if (Date.now() - state.timestamp > 3600000) {
        localStorage.removeItem('lawapp_search_state');
        return;
      }
      
      // Restore case selection
      if (state.caseId) {
        $('#search-case-select').val(state.caseId);
        AppState.selectedCaseId = state.caseId;
      }
      
      // Restore search results
      if (state.results && state.results.length > 0) {
        if (state.type === 'weighted' && state.weights) {
          this.renderWeightedResults(state.caseId, state.results, state.weights);
          $('#weighted-controls').show();
          this.buildWeightControlsFromCase(state.caseId);
          // Apply weights after a short delay to ensure controls are built
          var self = this;
          setTimeout(function() {
            self.applyWeights(state.weights);
          }, 100);
        } else {
          this.renderBasicResults(state.caseId, state.results);
        }
      }
    } catch (e) {
      console.error('Error restoring search state:', e);
    }
  },

  applyWeights: function(weights) {
    if (weights && weights.tags) {
      weights.tags.forEach(function(weight, index) {
        $('.weight-slider[data-type="tag"][data-index="' + index + '"]').val(weight);
      });
    }
    if (weights && weights.facts) {
      weights.facts.forEach(function(weight, index) {
        $('.weight-slider[data-type="fact"][data-index="' + index + '"]').val(weight);
      });
    }
  },

  bindEvents: function() {
    var self = this;
    
    // Clear search state when case selection changes
    $('#search-case-select').on('change', function() {
      $('#search-results').empty();
      $('#weighted-controls').hide();
      localStorage.removeItem('lawapp_search_state');
    });
    
    $('#btn-do-search').on('click', function () {
      var id = parseInt($('#search-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      AppState.selectedCaseId = id;
      self.doSearch(id);
    });

    $('#btn-do-weighted-search').on('click', function () {
      var id = parseInt($('#search-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      AppState.selectedCaseId = id;
      $('#weighted-controls').show();
      self.buildWeightControlsFromCase(id);
    });

    $('#btn-apply-weights').on('click', function () {
      var id = parseInt($('#search-case-select').val());
      if (!id) { alert('Vui lòng chọn vụ việc!'); return; }
      var weights = self.collectWeights();
      self.doWeightedSearch(id, weights);
    });

    $('#btn-reset-weights').on('click', function () {
      var id = AppState.selectedCaseId;
      if (id) {
        self.buildWeightControlsFromCase(id);
      }
    });

    $('#btn-clear-results').on('click', function () {
      $('#search-results').empty();
      $('#weighted-controls').hide();
      $('#search-case-select').val('');
      AppState.selectedCaseId = null;
      localStorage.removeItem('lawapp_search_state');
    });

    // Delegate because result rows are re-rendered after each search
    $('#search-results').on('click', '.link-open-overview-pdf', function (e) {
      e.preventDefault();
      var pdfUrl = $(this).attr('data-pdf-url');
      var title = $(this).attr('data-title') || 'Overview PDF';
      self.openOverviewPdfModal(pdfUrl, title);
    });

    $('#btn-close-pdf-overview, #pdf-overview-modal .modal-overlay').on('click', function() {
      self.closeOverviewPdfModal();
    });
  },

  resolvePdfUrl: function(refCase) {
    if (!refCase) return '';

    var candidates = [
      refCase.pdfUrl,
      refCase.pdfURL,
      refCase.fileUrl,
      refCase.fileURL,
      refCase.documentUrl,
      refCase.documentURL,
      refCase.resultPdfUrl,
      refCase.result && refCase.result.pdfUrl
    ];

    for (var i = 0; i < candidates.length; i++) {
      if (typeof candidates[i] === 'string' && candidates[i].trim()) {
        return candidates[i].trim();
      }
    }

    return '';
  },

  buildPdfActions: function(caseId, refCase) {
    var compareAction = '<a href="#compare/' + caseId + '-' + refCase.id + '" class="button button-small">📊 So sánh chi tiết</a>';
    // var pdfUrl = this.resolvePdfUrl(refCase);
    var pdfUrl = refCase.pdfUrl
    if (!pdfUrl) {
      return '' +
        '<div class="result-actions-stack">' +
          '<div class="result-actions-top">' + compareAction + '</div>' +
          '<div class="result-actions-bottom">' +
            '<span class="result-action-link is-disabled" title="Chưa có file PDF">Chi tiết bản án</span>' +
          '</div>' +
        '</div>';
    }

    return '' +
      '<div class="result-actions-stack">' +
        '<div class="result-actions-top">' + compareAction + '</div>' +
        '<div class="result-actions-bottom">' +
          '<a href="' + pdfUrl + '" target="_blank" rel="noopener noreferrer" class="result-action-link">Chi tiết bản án</a>' +
        '</div>' +
      '</div>';
  },

  renderResultsTableComponent: function(caseId, results, scoreHeaderText) {
    var self = this;
    var html = '' +
      '<div class="table-wrapper"><table>' +
        '<thead><tr><th>Mã bản án</th><th>Tên</th><th>Loại</th><th>Năm</th><th>' + scoreHeaderText + '</th><th>Hành động</th></tr></thead>' +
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
        '<td class="search-actions-cell">' + self.buildPdfActions(caseId, r.refCase) + '</td>' +
      '</tr>';
    });

    html += '</tbody></table></div>';
    return html;
  },

  openOverviewPdfModal: function(pdfUrl, title) {
    if (!pdfUrl) return;
    $('#pdf-overview-title').text(title || 'Overview PDF');
    $('#pdf-overview-iframe').attr('src', pdfUrl);
    $('#pdf-overview-modal').show();
  },

  closeOverviewPdfModal: function() {
    $('#pdf-overview-modal').hide();
    $('#pdf-overview-iframe').attr('src', 'about:blank');
  },

  openPdfInBrowser: function(pdfUrl) {
    if (!pdfUrl) return;
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  },
  apiSearchUrl: AppConfig.apiUrl(AppConfig.API_SEARCH),

  searchFromApi: function(caseId, weights, onSuccess, onError) {
  $.ajax({
    url: this.apiSearchUrl,
    method: 'POST',
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify({
      textSearch: caseId,
      weights: weights || null
    }),
    success: function(res) {
      // Map API response to expected format
      if (res) {
        let mappedResult = [];
        res.forEach(item =>{
          mappedResult.push({
          refCase: {
            id: item.judmentId,
            maSo: item.judmentId,
            tenVuViec: item.judmentName,
            loaiVuViec: item.type,
            namXuLy: item.judmentYear,
            pdfUrl: item.urlFile
          },
          similarity: {
            overall: parseInt(item.sameRate) || 0
          }
        });
        })
      
        // Wrap single result in array for consistency
        onSuccess(mappedResult);
      } else {
        onSuccess([]);
      }
    },
    error: function(xhr, status, err) {
      console.error('Search API error:', status, err, xhr && xhr.responseText);
      if (onError) onError(xhr, status, err);
    }
  });
  },

  doSearch: function(caseId) {
    var results = MockAPI.searchSimilar(caseId);
    var src = MockAPI.getCaseById(caseId);
    if (!results.length) {
      $('#search-results').html('<div class="card text-center"><p>Không tìm thấy vụ việc tương tự.</p></div>');
      // Clear saved state when no results
      localStorage.removeItem('lawapp_search_state');
      return;
    }
    var self = this;
    this.searchFromApi(
    caseId,
    null,
    function(results) {
      if (!results.length) {
        $('#search-results').html('<div class="card text-center"><p>Không tìm thấy vụ việc tương tự.</p></div>');
        localStorage.removeItem('lawapp_search_state');
        return;
      }
      self.renderBasicResults(caseId, results);
      self.saveSearchState(caseId, results, 'basic');
    },
    function() {
      // fallback to mock if API fails
      var fallback = MockAPI.searchSimilar(caseId);
      if (!fallback.length) {
        $('#search-results').html('<div class="card text-center"><p>Không tìm thấy vụ việc tương tự.</p></div>');
        localStorage.removeItem('lawapp_search_state');
        return;
      }
      self.renderBasicResults(caseId, fallback);
      self.saveSearchState(caseId, fallback, 'basic');
    }
  );

    // this.renderBasicResults(caseId, results);
    
    // // Save search state
    // this.saveSearchState(caseId, results, 'basic');
  },

  renderBasicResults: function(caseId, results) {
    var src = MockAPI.getCaseById(caseId);
    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">Vụ việc đang tra cứu: <strong>' + src.tenVuViec + '</strong></h4>' +
        '<p class="text-muted">' + src.maSo + ' | ' + src.loaiVuViec + '</p>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">Kết quả: ' + results.length + ' án lệ tương tự</h4>' +
        this.renderResultsTableComponent(caseId, results, 'Độ tương đồng') +
      '</div>';
    $('#search-results').html(html);
  },

  buildWeightControlsFromCase: function(caseId) {
    var caseData = MockAPI.getCaseById(caseId);
    if (!caseData) {
      $('#case-info-text').text('Không tìm thấy vụ việc');
      return;
    }
    
    $('#case-info-text').text('Đang thiết lập trọng số cho: ' + caseData.tenVuViec + ' (' + caseData.maSo + ')');
    
    // Build tags weights
    var tagsHtml = '';
    var hasValidTags = false;
    if (caseData.tags && caseData.tags.length) {
      caseData.tags.forEach(function(tag, index) {
        var tagName = tag.name || tag;
        var defaultWeight = tag.relevance === 'high' ? 10 : (tag.relevance === 'medium' ? 7 : 5);
        hasValidTags = true;
        tagsHtml += '<div class="weight-item">' +
          '<label class="weight-label">' + tagName + '</label>' +
          '<input type="range" class="weight-slider" data-type="tag" data-index="' + index + '" ' +
          'min="0" max="10" value="' + defaultWeight + '">' +
          '<span class="weight-value">' + defaultWeight + '</span>' +
        '</div>';
      });
    }
    
    if (hasValidTags) {
      $('#tags-weights').html(tagsHtml);
      $('#no-tags-msg').hide();
    } else {
      $('#tags-weights').empty();
      $('#no-tags-msg').show();
    }
    
    // Build facts weights  
    var factsHtml = '';
    var hasValidFacts = false;
    if (caseData.facts && caseData.facts.length) {
      caseData.facts.forEach(function(fact, index) {
        var factText = fact.description || fact;
        var defaultWeight = fact.importance === 'high' ? 10 : (fact.importance === 'medium' ? 7 : 5);
        hasValidFacts = true;
        factsHtml += '<div class="weight-item">' +
          '<label class="weight-label">' + (factText.length > 50 ? factText.substring(0, 50) + '...' : factText) + '</label>' +
          '<input type="range" class="weight-slider" data-type="fact" data-index="' + index + '" ' +
          'min="0" max="10" value="' + defaultWeight + '">' +
          '<span class="weight-value">' + defaultWeight + '</span>' +
        '</div>';
      });
    }
    
    if (hasValidFacts) {
      $('#facts-weights').html(factsHtml);
      $('#no-facts-msg').hide();
    } else {
      $('#facts-weights').empty();
      $('#no-facts-msg').show();
    }
    
    // Bind slider events
    $('.weight-slider').on('input', function() {
      $(this).siblings('.weight-value').text($(this).val());
    });
  },

  collectWeights: function() {
    var weights = {
      tags: [],
      facts: []
    };
    
    // Collect tag weights
    $('.weight-slider[data-type="tag"]').each(function() {
      var index = parseInt($(this).data('index'));
      var value = parseInt($(this).val());
      weights.tags[index] = value;
    });
    
    // Collect fact weights
    $('.weight-slider[data-type="fact"]').each(function() {
      var index = parseInt($(this).data('index'));
      var value = parseInt($(this).val());
      weights.facts[index] = value;
    });
    
    return weights;
  },

  doWeightedSearch: function(caseId, weights) {
    var results = MockAPI.searchSimilarWeighted(caseId, weights);
    var src = MockAPI.getCaseById(caseId);
    
    if (!results.length) {
      $('#search-results').html('<div class="card text-center"><p>Không tìm thấy vụ việc tương tự với trọng số này.</p></div>');
      // Clear saved state when no results
      localStorage.removeItem('lawapp_search_state');
      return;
    }

    this.renderWeightedResults(caseId, results, weights);
    
    // Save search state
    this.saveSearchState(caseId, results, 'weighted', weights);
  },

  renderWeightedResults: function(caseId, results, weights) {
    var src = MockAPI.getCaseById(caseId);
    var html = '' +
      '<div class="card">' +
        '<h4 class="card-title">Vụ việc đang tra cứu (có trọng số): <strong>' + src.tenVuViec + '</strong></h4>' +
        '<p class="text-muted">' + src.maSo + ' | ' + src.loaiVuViec + '</p>' +
        '<div class="weights-summary">' +
          '<span class="weight-info">🏷️ Tags: ' + weights.tags.filter(function(w) { return w > 0; }).length + ' active</span> ' +
          '<span class="weight-info">📋 Facts: ' + weights.facts.filter(function(w) { return w > 0; }).length + ' active</span>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h4 class="card-title">Kết quả tìm kiếm có trọng số: ' + results.length + ' án lệ</h4>' +
        this.renderResultsTableComponent(caseId, results, 'Điểm (có trọng số)') +
      '</div>';
    $('#search-results').html(html);
  }
};
