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
   config.js  –  Cấu hình chung cho ứng dụng
   ============================================================= */

var AppConfig = {
  // Base URL cho API backend
  API_BASE_URL: '',
  // API_BASE_URL: 'http://localhost:8080',

  // Base URL cho PDF server
  PDF_BASE_URL: '',

  // API endpoints
  API_RETRIEVE: '/app/v2/retrieve',
  API_SEARCH:   '/app/v1/search',
  API_EXTRACT:  '/app/v1/legal/extract',
  API_SETTING_RETRIEVAL: '/app/v1/setting/retrieval',
  API_CATEGORIES: '/app/v2/categories',
  API_EXTRACT_V2: '/app/v2/legal/extract',

  // Helper: tạo full API URL
  apiUrl: function (endpoint) {
    return this.API_BASE_URL + endpoint;
  },

  // Helper: tạo full PDF URL từ tên file (pattern: [domain]/nguonanle/[filename].pdf)
  pdfUrl: function (filename) {
    return this.PDF_BASE_URL + '/nguonanle/' + encodeURIComponent(filename) + '.pdf';
  }
};
