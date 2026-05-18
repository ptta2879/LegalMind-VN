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
   main.js  –  Application Initialization
   ============================================================= */

$(document).ready(function () {
  // Initialize retrieval settings from localStorage / mock API (chạy trước auth)
  PageSettings._initSettings();

  // Initialize UI first
  UI.initNavigation();
  UI.initUserDropdown();
  
  // Initialize authentication state
  AppState.user = Auth.getCurrentUser();
  AppState.selectedCaseId = null;

  // Show/hide UI based on login state
  if (AppState.user) {
    $('#login-screen').hide();
    $('#main-app').show();
    UI.showUserInfo();
    
    // Initialize router after showing main app
    Router.init();
  } else {
    $('#login-screen').show();
    $('#main-app').hide();
    // Store intended route for after login
    AppState.intendedRoute = location.hash || '#caserepo';
  }

  // Login form handler
  $('#btn-login').on('click', function () {
    var username = $('#username').val();
    var password = $('#password').val();
    
    console.log('Login attempt:', username); // Debug log
    
    if (Auth.login(username, password)) {
      AppState.user = Auth.getCurrentUser();
      console.log('Login successful, user:', AppState.user); // Debug log
      
      $('#login-screen').hide();
      $('#main-app').show();
      UI.showUserInfo();
      
      // Initialize router after login
      Router.init();
      
      console.log('About to navigate, current hash:', location.hash); // Debug log
      
      // Navigate to intended route or current hash or default to caserepo
      var targetRoute = AppState.intendedRoute || location.hash || '#caserepo';
      if (!targetRoute || targetRoute === '#') {
        targetRoute = '#caserepo';
      }
      
      Router.navigate(targetRoute);
      
      // Clear intended route
      AppState.intendedRoute = null;
    } else {
      alert('❌ Sai tài khoản hoặc mật khẩu!');
    }
  });

  // Logout handler
  $('#btn-logout').on('click', function () {
    $('#user-dropdown').addClass('hidden');
    if (confirm('Bạn có chắc muốn đăng xuất?')) {
      Auth.logout();
      AppState.user = null;
      $('#main-app').hide();
      $('#login-screen').show();
      location.hash = '#home';
    }
  });

  // Enter key login  
  $(document).on('keypress', '#username, #password', function (e) {
    if (e.which === 13) {
      $('#btn-login').click();
    }
  });
  lucide.createIcons();
});
