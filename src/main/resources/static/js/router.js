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
   router.js  –  SPA Routing System
   ============================================================= */

var Router = {
  // Navigate to a route
  navigate: function(hash) {
    // Handle empty hash or just '#'
    if (!hash || hash === '#') {
      hash = '#caserepo';
    }
    
    var parts = hash.replace('#', '').split('/');
    var page = parts[0] || 'home';
    var param = parts[1] || null;

    console.log('Navigating to:', page, 'with param:', param); // Debug log

    // Render page based on route
    this.renderPage(page, param);
  },

  // Render page based on route
  renderPage: function(page, param) {
    console.log('Rendering page:', page, 'with param:', param); // Debug log
    
    // Check if user is logged in before rendering
    if (!AppState.user) {
      console.log('User not logged in, skipping page render');
      return;
    }
    
    // Map certain routes to their parent navigation item
    var navPage = page;
    if (page === 'view-case' || page === 'add-case') {
      navPage = 'cases';
    } else if (page === 'compare') {
      navPage = 'search';
    }
    
    // Update navigation active state
    UI.updateNavActive(navPage);
    
    switch (page) {
      case 'home':       PageHome.render(); break;
      case 'cases':      PageCases.render(); break;
      case 'add-case':   PageCases.renderAdd(); break;
      case 'view-case':  PageCases.renderView(param); break;
      case 'search':     PageSearch.render(param); break;
      case 'compare':    PageComparison.render(param); break;
      case 'analysis':   PageAnalysis.render(param); break;
      case 'statistics': PageStatistics.render(); break;
      case 'caserepo':   PageCaseRepo.render(); break;
      case 'settings':   PageSettings.render(); break;
      default:           PageCaseRepo.render();
    }
  },

  // Initialize router
  init: function() {
    // Handle hash changes
    $(window).on('hashchange', function () { 
      Router.navigate(location.hash); 
    });
    
    // Handle navigation clicks
    $(document).on('click', 'a[href^="#"]', function(e) {
      e.preventDefault();
      var hash = $(this).attr('href');
      if (hash && hash !== '#') {
        location.hash = hash;
      }
    });
    
    // Handle initial page load - always navigate to ensure page renders
    var currentHash = location.hash || '#caserepo';
    Router.navigate(currentHash);
  }
};
