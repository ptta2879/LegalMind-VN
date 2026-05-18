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
   home.js  –  Home Page
   ============================================================= */

var PageHome = {
  render: function() {
// Navigation active state handled by router
    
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
          '<a href="#search" class="button button-outline">🔍 Tra Cứu & So Sánh</a> ' +
          '<a href="/admin.html" class="button button-outline" style="background:rgba(102,126,234,0.12);border-color:#667eea;color:#4f46e5;">🛡️ Admin</a>' +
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
};
