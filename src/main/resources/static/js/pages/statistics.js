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
   statistics.js  –  Statistics Page
   ============================================================= */

var PageStatistics = {
  render: function() {
    // Navigation active state handled by router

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
};
