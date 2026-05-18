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
   common.js  –  Common utilities and state management
   ============================================================= */

// ── Global State ────────────────────────────────────────────
var AppState = {
  user: null,           // Use 'user' consistently 
  selectedCaseId: null, // for search / predict context
  intendedRoute: null   // route to navigate after login
};

// ── Common Utilities ────────────────────────────────────────
var Utils = {
  // Hàm tính toán độ tương đồng giữa hai facts
  calculateFactSimilarity: function(fact1, fact2) {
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
    return Math.round(Math.min(similarity * 100, 100)); // Return percentage, max 100
  },

  // Hàm tính toán độ tương đồng toàn diện giữa hai case
  calculateDetailSimilarity: function(case1, case2) {
    if (!case1 || !case2) return { overall: 0, facts: 0, tags: 0 };
    
    // Calculate facts similarity
    var factsSimilarity = 0;
    if (case1.facts && case1.facts.length && case2.facts && case2.facts.length) {
      var totalFactsSim = 0;
      var comparisons = 0;
      case1.facts.forEach(function(fact1) {
        case2.facts.forEach(function(fact2) {
          var fact1Text = fact1.description || fact1; // Handle both object and string format
          var fact2Text = fact2.description || fact2; // Handle both object and string format
          totalFactsSim += this.calculateFactSimilarity(fact1Text, fact2Text);
          comparisons++;
        }, this);
      }, this);
      factsSimilarity = comparisons > 0 ? totalFactsSim / comparisons : 0;
    }
    
    // Calculate tags similarity
    var tagsSimilarity = 0;
    if (case1.tags && case1.tags.length && case2.tags && case2.tags.length) {
      var commonTags = 0;
      case1.tags.forEach(function(tag1) {
        var tag1Name = tag1.name || tag1; // Handle both object and string format
        case2.tags.forEach(function(tag2) {
          var tag2Name = tag2.name || tag2; // Handle both object and string format
          if (tag1Name === tag2Name) {
            commonTags++;
          }
        });
      });
      tagsSimilarity = (commonTags * 100) / Math.max(case1.tags.length, case2.tags.length);
    }
    
    // Calculate overall similarity (weighted average)
    var overall = Math.round((factsSimilarity * 0.7) + (tagsSimilarity * 0.3));
    
    return {
      overall: overall,
      facts: Math.round(factsSimilarity),
      tags: Math.round(tagsSimilarity)
    };
  },

  // Show case detail (redirect to view-case page)
  showCaseDetail: function(id) {
    location.hash = '#view-case/' + id;
  },

  // Build case row for table display
  buildCaseRow: function(c) {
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
  },

  // Bind common case buttons (no longer needed since we use links)
  bindCaseButtons: function() {
    // Không cần bind vì đã chuyển thành link điều hướng
  }
};

// ── Authentication ──────────────────────────────────────────
var Auth = {
  // Get current logged in user from localStorage
  getCurrentUser: function() {
    if (!AppState.user) {
      try {
        var userData = localStorage.getItem('lawapp_user');
        if (userData) {
          AppState.user = JSON.parse(userData);
        }
      } catch (e) {
        console.error('Error reading user data:', e);
      }
    }
    return AppState.user;
  },

  // Login with username/password
  login: function(username, password) {
    var result = MockAPI.login(username, password);
    if (result.success) {
      AppState.user = result.user;
      // Save to localStorage for persistence
      localStorage.setItem('lawapp_user', JSON.stringify(result.user));
      return true;
    }
    return false;
  },

  // Logout current user
  logout: function() {
    AppState.user = null;
    localStorage.removeItem('lawapp_user');
    return true;
  },

  // Check if user is logged in
  isLoggedIn: function() {
    return this.getCurrentUser() !== null;
  }
};

// ── UI Helpers ──────────────────────────────────────────────
var UI = {
  // Toggle navigation
  initNavigation: function() {
    function openNavUnlockModal() {
      var $modal = $('#nav-unlock-modal');
      $('#nav-unlock-input').val('');
      $('#nav-unlock-error').addClass('hidden');
      $modal.removeClass('invisible opacity-0').css('pointer-events', 'auto');
      setTimeout(function() { $('#nav-unlock-input').focus(); }, 50);
    }
    function closeNavUnlockModal() {
      var $modal = $('#nav-unlock-modal');
      $modal.addClass('invisible opacity-0').css('pointer-events', 'none');
    }
    function confirmNavUnlock() {
      var val = $('#nav-unlock-input').val();
      if (val === 'admin') {
        $('#left-nav').removeClass('collapsed');
        closeNavUnlockModal();
      } else {
        $('#nav-unlock-error').removeClass('hidden');
        $('#nav-unlock-input').val('').focus();
      }
    }

    $('#toggle-nav').on('click', function () {
      if ($('#left-nav').hasClass('collapsed')) {
        openNavUnlockModal();
      } else {
        $('#left-nav').addClass('collapsed');
      }
    });

    $(document).on('click', '#btn-nav-unlock-cancel, #btn-nav-unlock-cancel2', closeNavUnlockModal);
    $(document).on('click', '#nav-unlock-overlay', closeNavUnlockModal);
    $(document).on('click', '#btn-nav-unlock-confirm', confirmNavUnlock);
    $(document).on('keydown', '#nav-unlock-input', function(e) {
      if (e.which === 13) confirmNavUnlock();
    });
  },

  // Update navigation active state
  updateNavActive: function(page) {
    $('.nav-link').removeClass('active');
    $('.nav-link[data-page="' + page + '"]').addClass('active');
  },

  // Show user info in topbar
  showUserInfo: function() {
    if (AppState.user) {
      var name = AppState.user.name || AppState.user.username || '';
      $('#user-display').text(name);
      var initials = name ? name.charAt(0).toUpperCase() : 'U';
      $('#user-avatar-initials').text(initials);
      $('#dropdown-user-name').text(name);
    }
  },

  // Init user avatar dropdown toggle
  initUserDropdown: function() {
    $(document).on('click', '#btn-user-avatar', function(e) {
      e.stopPropagation();
      var $dropdown = $('#user-dropdown');
      var $chevron = $('#avatar-chevron');
      $dropdown.toggleClass('hidden');
      var isOpen = !$dropdown.hasClass('hidden');
      $('#btn-user-avatar').attr('aria-expanded', isOpen ? 'true' : 'false');
      if (isOpen) {
        $chevron.css('transform', 'rotate(180deg)').css('transition', 'transform 0.2s');
      } else {
        $chevron.css('transform', 'rotate(0deg)').css('transition', 'transform 0.2s');
      }
    });
    $(document).on('click', function(e) {
      if (!$(e.target).closest('#user-avatar-wrapper').length) {
        $('#user-dropdown').addClass('hidden');
        $('#btn-user-avatar').attr('aria-expanded', 'false');
        $('#avatar-chevron').css('transform', 'rotate(0deg)');
      }
    });
  }
};
