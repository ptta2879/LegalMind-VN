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
   mockApi.js  –  Mock Data & Fake API layer
   ============================================================= */

var MockAPI = (function () {

  // ── Seed Data ─────────────────────────────────────────────
  var _nextId = 100;

  // ── Legal Laws Database ───────────────────────────────────
  var _lawsDB = [
    { id: 'BLDS-584', code: 'Điều 584 BLDS', name: 'Căn cứ phát sinh trách nhiệm bồi thường thiệt hại', category: 'Bồi thường', keywords: ['bồi thường', 'thiệt hại', 'trách nhiệm'] },
    { id: 'BLDS-585', code: 'Điều 585 BLDS', name: 'Nguyên tắc bồi thường thiệt hại', category: 'Bồi thường', keywords: ['nguyên tắc', 'bồi thường'] },
    { id: 'BLDS-586', code: 'Điều 586 BLDS', name: 'Năng lực chịu trách nhiệm bồi thường thiệt hại', category: 'Bồi thường', keywords: ['năng lực', 'bồi thường'] },
    { id: 'BLDS-430', code: 'Điều 430 BLDS', name: 'Hợp đồng mua bán tài sản', category: 'Hợp đồng', keywords: ['hợp đồng', 'mua bán', 'tài sản'] },
    { id: 'BLDS-472', code: 'Điều 472 BLDS', name: 'Hợp đồng thuê tài sản', category: 'Hợp đồng', keywords: ['hợp đồng', 'thuê'] },
    { id: 'BLDS-423', code: 'Điều 423 BLDS', name: 'Hủy bỏ hợp đồng do vi phạm nghiêm trọng', category: 'Hợp đồng', keywords: ['hủy bỏ', 'vi phạm', 'hợp đồng'] },
    { id: 'BLLD-36', code: 'Điều 36 BLLĐ', name: 'Đơn phương chấm dứt hợp đồng lao động của người sử dụng lao động', category: 'Lao động', keywords: ['sa thải', 'chấm dứt', 'lao động'] },
    { id: 'BLLD-95', code: 'Điều 95 BLLĐ', name: 'Tiền lương', category: 'Lao động', keywords: ['lương', 'tiền lương'] },
    { id: 'BLLD-168', code: 'Điều 168 BLLĐ', name: 'Bảo hiểm xã hội', category: 'Lao động', keywords: ['bhxh', 'bảo hiểm'] },
    { id: 'LHNGD-51', code: 'Điều 51 LHNGĐ', name: 'Quyền nuôi con sau ly hôn', category: 'Hôn nhân', keywords: ['nuôi con', 'ly hôn', 'quyền nuôi'] },
    { id: 'LHNGD-59', code: 'Điều 59 LHNGĐ', name: 'Chia tài sản chung của vợ chồng', category: 'Hôn nhân', keywords: ['chia tài sản', 'vợ chồng', 'ly hôn'] }
  ];

  // ── Án lệ Database ────────────────────────────────────────
  var _anLeDB = [
    { id: 'AL-11-2017', code: 'Án lệ số 11/2017/AL', name: 'Về việc xác định quan hệ dân sự về quyền sử dụng đất', category: 'Đất đai', keywords: ['đất đai', 'quyền sử dụng đất'] },
    { id: 'AL-14-2017', code: 'Án lệ số 14/2017/AL', name: 'Về trách nhiệm bồi thường thiệt hại do xâm phạm quyền lợi', category: 'Bồi thường', keywords: ['bồi thường', 'thiệt hại'] },
    { id: 'AL-26-2019', code: 'Án lệ số 26/2019/AL', name: 'Về tranh chấp hợp đồng mua bán', category: 'Hợp đồng', keywords: ['hợp đồng', 'mua bán'] },
    { id: 'AL-42-2021', code: 'Án lệ số 42/2021/AL', name: 'Về quyền nuôi con sau khi ly hôn', category: 'Hôn nhân', keywords: ['ly hôn', 'nuôi con'] }
  ];

  // ── Court Statistics Database ─────────────────────────────
  var _courtStatsDB = [
    { courtId: 'TAND-Q1', name: 'TAND Quận 1', winRatePlaintiff: 62, winRateDefendant: 38, totalCases: 245, avgDuration: 4.5 },
    { courtId: 'TAND-Q3', name: 'TAND Quận 3', winRatePlaintiff: 58, winRateDefendant: 42, totalCases: 189, avgDuration: 5.2 },
    { courtId: 'TAND-Q7', name: 'TAND Quận 7', winRatePlaintiff: 55, winRateDefendant: 45, totalCases: 156, avgDuration: 3.8 },
    { courtId: 'TAND-TPHCM', name: 'TAND TP.HCM', winRatePlaintiff: 51, winRateDefendant: 49, totalCases: 1250, avgDuration: 6.1 },
    { courtId: 'TAND-HN', name: 'TAND Hà Nội', winRatePlaintiff: 54, winRateDefendant: 46, totalCases: 1180, avgDuration: 5.8 }
  ];

  // ── Judge Database ────────────────────────────────────────
  var _judgeStatsDB = [
    { judgeId: 'J001', name: 'Thẩm phán Nguyễn Văn A', court: 'TAND Quận 1', followPrecedent: 80, totalCases: 120, specialty: 'Dân sự' },
    { judgeId: 'J002', name: 'Thẩm phán Trần Thị B', court: 'TAND Quận 3', followPrecedent: 75, totalCases: 95, specialty: 'Lao động' },
    { judgeId: 'J003', name: 'Thẩm phán Lê Văn C', court: 'TAND TP.HCM', followPrecedent: 85, totalCases: 210, specialty: 'Hôn nhân gia đình' }
  ];

  // ── Strongest Arguments Database ─────────────────────────
  var _strongArgumentsDB = {
    'Dân sự': [
      { argument: 'Không có thiệt hại thực tế xảy ra', winRate: 78, usageCount: 45 },
      { argument: 'Lỗi thuộc về bên nguyên đơn', winRate: 72, usageCount: 38 },
      { argument: 'Hợp đồng vô hiệu do vi phạm hình thức', winRate: 68, usageCount: 29 },
      { argument: 'Đã hết thời hiệu khởi kiện', winRate: 85, usageCount: 22 },
      { argument: 'Không đủ căn cứ chứng minh quan hệ hợp đồng', winRate: 65, usageCount: 34 }
    ],
    'Lao động': [
      { argument: 'Vi phạm thủ tục sa thải theo quy định', winRate: 82, usageCount: 56 },
      { argument: 'Không có bằng chứng về hành vi vi phạm', winRate: 76, usageCount: 41 },
      { argument: 'Hợp đồng lao động hợp lệ và đang có hiệu lực', winRate: 71, usageCount: 33 }
    ],
    'Hôn nhân & Gia đình': [
      { argument: 'Quyền lợi tốt nhất cho trẻ em', winRate: 88, usageCount: 67 },
      { argument: 'Điều kiện nuôi dưỡng tốt hơn', winRate: 75, usageCount: 45 },
      { argument: 'Tài sản là tài sản riêng trước hôn nhân', winRate: 80, usageCount: 28 }
    ]
  };

  // ── Strategy Templates ────────────────────────────────────
  var _strategyTemplatesDB = {
    'Bất động sản': [
      { strategy: 'Khởi kiện dân sự yêu cầu thực hiện hợp đồng', description: 'Yêu cầu tòa buộc bên bán thực hiện nghĩa vụ giao nhà theo hợp đồng', pros: ['Bảo vệ quyền lợi hợp pháp', 'Có thể yêu cầu bồi thường thêm'], cons: ['Thời gian xử lý lâu', 'Chi phí tố tụng'] },
      { strategy: 'Thương lượng hòa giải', description: 'Đàm phán với bên vi phạm để đạt được thỏa thuận', pros: ['Nhanh chóng', 'Tiết kiệm chi phí', 'Bảo mật'], cons: ['Có thể không đạt được kết quả mong muốn'] },
      { strategy: 'Khiếu nại hành chính', description: 'Gửi đơn khiếu nại đến cơ quan quản lý nhà nước về nhà ở', pros: ['Miễn phí', 'Có sự can thiệp của cơ quan nhà nước'], cons: ['Hiệu lực pháp lý hạn chế'] }
    ],
    'Lao động': [
      { strategy: 'Kiện đòi bồi thường và phục hồi việc làm', description: 'Yêu cầu tòa buộc công ty nhận lại và bồi thường', pros: ['Bảo vệ toàn diện quyền lợi NLĐ'], cons: ['Quan hệ lao động có thể bị ảnh hưởng'] },
      { strategy: 'Kiện đòi bồi thường tiền lương', description: 'Chỉ yêu cầu bồi thường thiệt hại vật chất', pros: ['Đơn giản', 'Dễ chứng minh'], cons: ['Không khôi phục việc làm'] },
      { strategy: 'Hòa giải tại Phòng Lao động', description: 'Yêu cầu hòa giải viên lao động can thiệp', pros: ['Miễn phí', 'Nhanh chóng'], cons: ['Không có tính ràng buộc cao'] }
    ],
    'default': [
      { strategy: 'Khởi kiện dân sự', description: 'Giải quyết tranh chấp thông qua tòa án', pros: ['Có hiệu lực pháp lý cao'], cons: ['Thời gian và chi phí'] },
      { strategy: 'Thương lượng', description: 'Đàm phán trực tiếp với bên kia', pros: ['Nhanh', 'Tiết kiệm'], cons: ['Phụ thuộc thiện chí đối phương'] }
    ]
  };

  // ── Evidence Templates ────────────────────────────────────
  var _evidenceTemplatesDB = {
    'Bất động sản': ['Hợp đồng mua bán/thuê', 'Biên bản giao nhận', 'Hóa đơn thanh toán', 'Giấy chứng nhận quyền sử dụng đất', 'Tin nhắn/Email trao đổi', 'Biên bản làm việc'],
    'Lao động': ['Hợp đồng lao động', 'Bảng lương/Phiếu lương', 'Sổ BHXH', 'Quyết định sa thải', 'Nội quy lao động', 'Bảng chấm công'],
    'Hôn nhân gia đình': ['Giấy đăng ký kết hôn', 'Giấy khai sinh con', 'Sổ đỏ/Giấy tờ tài sản', 'Chứng từ tài chính', 'Bằng chứng đóng góp tài sản'],
    'Bồi thường thiệt hại': ['Biên bản tai nạn', 'Hồ sơ y tế/Bệnh án', 'Hóa đơn chi phí điều trị', 'Giấy nghỉ việc', 'Bằng chứng thu nhập trước tai nạn']
  };

  var _casesDB = [
    {
      id: 1,
      maSo: 'VV-2024-001',
      tenVuViec: 'Tranh chấp hợp đồng mua bán bất động sản',
      loaiVuViec: 'Dân sự',
      ngayTao: '2024-01-15',
      trangThai: 'Đang xử lý',
      moTa: 'Bên mua khởi kiện bên bán vì không bàn giao nhà đúng hạn theo hợp đồng đã ký.',
      dacTinh: {
        linhVuc: 'Bất động sản',
        giaTriTranhChap: '2.500.000.000 VNĐ',
        loaiHopDong: 'Mua bán',
        viPham: 'Chậm bàn giao',
        boiThuong: true,
        coTaiSanDamBao: true
      },
      tags: [
        { name: 'Bất động sản', relevance: 'high' },
        { name: 'Hợp đồng mua bán', relevance: 'high' },
        { name: 'Chậm bàn giao', relevance: 'medium' },
        { name: 'Bồi thường', relevance: 'medium' },
        { name: 'Tranh chấp dân sự', relevance: 'low' }
      ],
      facts: [
        { description: 'Hợp đồng đã được ký kết hợp lệ', importance: 'high' },
        { description: 'Bên bán không bàn giao đúng hạn', importance: 'high' },
        { description: 'Giá trị hợp đồng 2.5 tỷ VNĐ', importance: 'medium' },
        { description: 'Có yêu cầu bồi thường', importance: 'medium' },
        { description: 'Có tài sản đảm bảo', importance: 'low' }
      ],
      banAnThamKhao: [  // Danh sách án lệ tham khảo (quan hệ 1-n)
        { id: 1001, maSo: 'BA-2020-112', tenVuViec: 'Tranh chấp mua bán căn hộ chung cư Sunrise', ngayThem: '2024-01-20', tyLeTuongDong: 85 },
        { id: 1002, maSo: 'BA-2021-034', tenVuViec: 'Chậm giao nhà dự án Green Valley', ngayThem: '2024-01-25', tyLeTuongDong: 78 }
      ],
      ketQua: null
    },
    {
      id: 2,
      maSo: 'VV-2024-002',
      tenVuViec: 'Tranh chấp lao động về tiền lương',
      loaiVuViec: 'Lao động',
      ngayTao: '2024-02-20',
      trangThai: 'Đã xử lý',
      moTa: 'Người lao động kiện công ty vì nợ lương 6 tháng và không đóng BHXH.',
      dacTinh: {
        linhVuc: 'Lao động',
        giaTriTranhChap: '180.000.000 VNĐ',
        loaiHopDong: 'Lao động',
        viPham: 'Nợ lương & BHXH',
        boiThuong: true,
        coTaiSanDamBao: false
      },
      tags: [
        { name: 'Lao động', relevance: 'high' },
        { name: 'Nợ lương', relevance: 'high' },
        { name: 'BHXH', relevance: 'medium' },
        { name: 'Tranh chấp công ty', relevance: 'medium' },
        { name: 'Quyền lợi NLĐ', relevance: 'low' }
      ],
      facts: [
        { description: 'Nợ lương 6 tháng liên tục', importance: 'high' },
        { description: 'Không đóng BHXH theo quy định', importance: 'high' },
        { description: 'Có hợp đồng lao động hợp lệ', importance: 'medium' },
        { description: 'Giá trị tranh chấp 180 triệu VNĐ', importance: 'low' }
      ],
      banAnThamKhao: [  // Thêm các án lệ tham khảo cho case lao động
        { id: 1005, maSo: 'BA-2021-089', tenVuViec: 'Tranh chấp nợ lương và BHXH', ngayThem: '2024-02-25', tyLeTuongDong: 88 },
        { id: 1008, maSo: 'BA-2022-099', tenVuViec: 'Kiện công ty sa thải trái pháp luật', ngayThem: '2024-02-28', tyLeTuongDong: 72 }
      ],
      ketQua: 'Tòa tuyên buộc công ty thanh toán toàn bộ lương và BHXH còn nợ.'
    },
    {
      id: 3,
      maSo: 'VV-2024-003',
      tenVuViec: 'Ly hôn và tranh chấp tài sản chung',
      loaiVuViec: 'Hôn nhân & Gia đình',
      ngayTao: '2024-03-10',
      trangThai: 'Đang xử lý',
      moTa: 'Vợ chồng ly hôn, tranh chấp phân chia căn hộ và quyền nuôi con.',
      dacTinh: {
        linhVuc: 'Hôn nhân gia đình',
        giaTriTranhChap: '3.000.000.000 VNĐ',
        loaiHopDong: 'Không',
        viPham: 'Không',
        boiThuong: false,
        coTaiSanDamBao: true
      },
      tags: [
        { name: 'Ly hôn', relevance: 'high' },
        { name: 'Chia tài sản', relevance: 'high' },
        { name: 'Quyền nuôi con', relevance: 'medium' },
        { name: 'Hôn nhân gia đình', relevance: 'medium' },
        { name: 'Tranh chấp dân sự', relevance: 'low' }
      ],
      facts: [
        { description: 'Vợ chồng có căn hộ chung 3 tỷ VNĐ', importance: 'high' },
        { description: 'Có con nhỏ cần quyết định nuôi dưỡng', importance: 'high' },
        { description: 'Ly hôn do bất đồng quan điểm', importance: 'medium' },
        { description: 'Tài sản có đăng ký chung', importance: 'medium' }
      ],
      banAnThamKhao: [],  // Danh sách án lệ tham khảo (quan hệ 1-n)
      ketQua: null
    },
    {
      id: 4,
      maSo: 'VV-2023-045',
      tenVuViec: 'Tranh chấp hợp đồng thuê mặt bằng',
      loaiVuViec: 'Dân sự',
      ngayTao: '2023-11-05',
      trangThai: 'Đã xử lý',
      moTa: 'Bên thuê kiện bên cho thuê đơn phương chấm dứt hợp đồng trước hạn.',
      dacTinh: {
        linhVuc: 'Bất động sản',
        giaTriTranhChap: '800.000.000 VNĐ',
        loaiHopDong: 'Thuê',
        viPham: 'Đơn phương chấm dứt',
        boiThuong: true,
        coTaiSanDamBao: false
      },
      tags: [
        { name: 'Thuê mặt bằng', relevance: 'high' },
        { name: 'Đơn phương chấm dứt', relevance: 'high' },
        { name: 'Bất động sản', relevance: 'medium' },
        { name: 'Hợp đồng thuê', relevance: 'medium' },
        { name: 'Bồi thường', relevance: 'low' }
      ],
      facts: [
        { description: 'Bên cho thuê chấm dứt HĐ trước hạn', importance: 'high' },
        { description: 'Hợp đồng thuê có thời hạn rõ ràng', importance: 'high' },
        { description: 'Giá trị tranh chấp 800 triệu VNĐ', importance: 'medium' },
        { description: 'Không có tài sản đảm bảo', importance: 'low' }
      ],
      banAnThamKhao: [],  // Danh sách án lệ tham khảo (quan hệ 1-n)
      ketQua: 'Tòa tuyên bên cho thuê bồi thường 6 tháng tiền thuê.'
    },
    {
      id: 5,
      maSo: 'VV-2024-010',
      tenVuViec: 'Kiện đòi bồi thường thiệt hại do tai nạn giao thông',
      loaiVuViec: 'Dân sự',
      ngayTao: '2024-04-18',
      trangThai: 'Đang xử lý',
      moTa: 'Nạn nhân tai nạn giao thông kiện đòi bồi thường chi phí điều trị và tổn thất tinh thần.',
      dacTinh: {
        linhVuc: 'Bồi thường thiệt hại',
        giaTriTranhChap: '500.000.000 VNĐ',
        loaiHopDong: 'Không',
        viPham: 'Gây tai nạn',
        boiThuong: true,
        coTaiSanDamBao: false
      },
      tags: [
        { name: 'Tai nạn giao thông', relevance: 'high' },
        { name: 'Bồi thường thiệt hại', relevance: 'high' },
        { name: 'Tổn thất tinh thần', relevance: 'medium' },
        { name: 'Chi phí y tế', relevance: 'medium' },
        { name: 'Trách nhiệm dân sự', relevance: 'low' }
      ],
      facts: [
        { description: 'Tai nạn giao thông có người bị thương', importance: 'high' },
        { description: 'Chi phí điều trị y tế cao', importance: 'high' },
        { description: 'Có yêu cầu bồi thường tổn thất tinh thần', importance: 'medium' },
        { description: 'Giá trị yêu cầu 500 triệu VNĐ', importance: 'medium' }
      ],
      banAnThamKhao: [],  // Danh sách án lệ tham khảo (quan hệ 1-n)
      ketQua: null
    }
  ];

  var _referenceDB = [
    {
      id: 1001,
      maSo: 'BA-2020-112',
      tenVuViec: 'Tranh chấp mua bán căn hộ chung cư Sunrise',
      loaiVuViec: 'Dân sự',
      dacTinh: {
        linhVuc: 'Bất động sản',
        giaTriTranhChap: '3.200.000.000 VNĐ',
        loaiHopDong: 'Mua bán',
        viPham: 'Chậm bàn giao',
        boiThuong: true,
        coTaiSanDamBao: true
      },
      tags: [
        { name: 'Bất động sản', relevance: 'high' },
        { name: 'Hợp đồng mua bán', relevance: 'high' },
        { name: 'Chậm bàn giao', relevance: 'medium' },
        { name: 'Chung cư', relevance: 'medium' },
        { name: 'Bồi thường', relevance: 'low' }
      ],
      facts: [
        { description: 'Hợp đồng mua bán hợp lệ', importance: 'high' },
        { description: 'Bên bán chậm bàn giao 3 tháng', importance: 'high' },
        { description: 'Giá trị hợp đồng 3.2 tỷ VNĐ', importance: 'medium' },
        { description: 'Có tài sản đảm bảo', importance: 'low' }
      ],
      nhanDinhCuaToa: 'Tòa án nhận định rằng bên bán đã vi phạm nghĩa vụ bàn giao tài sản theo thỏa thuận hợp đồng. Việc chậm bàn giao 3 tháng không có lý do chính đáng và gây thiệt hại cho bên mua. Căn cứ Điều 427 và 423 BLDS 2015, bên bán phải chịu trách nhiệm bồi thường.',
      ketLuanCuaToa: 'Bên bán phải bồi thường 8% giá trị hợp đồng và bàn giao trong 30 ngày.',
      ketQua: 'Bên bán phải bồi thường 8% giá trị hợp đồng và bàn giao trong 30 ngày.',
      namXuLy: 2020,
      dieuLuatApDung: [
        {
          id: 'law_1001_1',
          dieuKhoan: 'Điều 427',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Các bên có nghĩa vụ thực hiện hợp đồng đúng thỏa thuận, nghiêm chỉnh, đầy đủ.'
        },
        {
          id: 'law_1001_2', 
          dieuKhoan: 'Điều 423',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Bên vi phạm hợp đồng phải bồi thường thiệt hại cho bên bị vi phạm.'
        },
        {
          id: 'law_1001_3',
          dieuKhoan: 'Điều 706',
          vanBan: 'Bộ luật Dân sự 2015', 
          noiDung: 'Bên bán có nghĩa vụ giao tài sản đúng thời hạn, địa điểm đã thỏa thuận.'
        }
      ]
    },
    {
      id: 1002,
      maSo: 'BA-2021-045',
      tenVuViec: 'Tranh chấp hợp đồng mua bán đất nền dự án',
      loaiVuViec: 'Dân sự',
      dacTinh: {
        linhVuc: 'Bất động sản',
        giaTriTranhChap: '1.800.000.000 VNĐ',
        loaiHopDong: 'Mua bán',
        viPham: 'Không giao sổ đỏ',
        boiThuong: true,
        coTaiSanDamBao: true
      },
      tags: [
        { name: 'Bất động sản', relevance: 'high' },
        { name: 'Đất nền', relevance: 'high' },
        { name: 'Sổ đỏ', relevance: 'medium' },
        { name: 'Dự án', relevance: 'medium' },
        { name: 'Hợp đồng mua bán', relevance: 'low' }
      ],
      facts: [
        { description: 'Bên bán không giao sổ đỏ theo hẹn', importance: 'high' },
        { description: 'Mua đất nền dự án phát triển', importance: 'high' },
        { description: 'Khách hàng đã thanh toán toàn bộ', importance: 'medium' },
        { description: 'Giá trị 1.8 tỷ VNĐ', importance: 'low' }
      ],
      nhanDinhCuaToa: 'Tòa án xác định bên bán đã không thực hiện đúng nghĩa vụ giao sổ đỏ theo hợp đồng. Việc không giao sổ đỏ khiến bên mua không thể hoàn tất thủ tục pháp lý và sử dụng tài sản một cách hợp pháp. Đây là vi phạm cơ bản của hợp đồng mua bán bất động sản.',
      ketLuanCuaToa: 'Tòa buộc bên bán hoàn trả toàn bộ tiền và bồi thường lãi suất.',
      ketQua: 'Tòa buộc bên bán hoàn trả toàn bộ tiền và bồi thường lãi suất.',
      namXuLy: 2021,
      dieuLuatApDung: [
        {
          id: 'law_1002_1',
          dieuKhoan: 'Điều 709',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Bên bán phải giao giấy chứng nhận quyền sử dụng đất cho bên mua.'
        },
        {
          id: 'law_1002_2',
          dieuKhoan: 'Điều 423', 
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Bên vi phạm hợp đồng phải bồi thường thiệt hại cho bên bị vi phạm.'
        },
        {
          id: 'law_1002_3',
          dieuKhoan: 'Điều 162',
          vanBan: 'Luật Đất đai 2013',
          noiDung: 'Giấy chứng nhận quyền sử dụng đất phải được cấp đúng quy định.'
        }
      ]
    },
    {
      id: 1003,
      maSo: 'BA-2019-078',
      tenVuViec: 'Tranh chấp lao động – Nợ lương công nhân',
      loaiVuViec: 'Lao động',
      dacTinh: {
        linhVuc: 'Lao động',
        giaTriTranhChap: '250.000.000 VNĐ',
        loaiHopDong: 'Lao động',
        viPham: 'Nợ lương',
        boiThuong: true,
        coTaiSanDamBao: false
      },
      tags: [
        { name: 'Lao động', relevance: 'high' },
        { name: 'Nợ lương', relevance: 'high' },
        { name: 'Công nhân', relevance: 'medium' },
        { name: 'Quyền lợi NLĐ', relevance: 'medium' },
        { name: 'Bồi thường', relevance: 'low' }
      ],
      facts: [
        { description: 'Công ty nợ lương 8 tháng', importance: 'high' },
        { description: 'Công nhân làm việc đầy đủ', importance: 'high' },
        { description: 'Giá trị nợ 250 triệu VNĐ', importance: 'medium' },
        { description: 'Không có tài sản đảm bảo', importance: 'low' }
      ],
      nhanDinhCuaToa: 'Tòa án nhận định công ty đã vi phạm nghìa vụ trả lương đầy đủ, đúng hạn cho người lao động. Việc nợ lương 8 tháng là vi phạm nghiêm trọng quyền lợi cơ bản của người lao động và các quy định của pháp luật lao động.',
      ketLuanCuaToa: 'Công ty phải thanh toán toàn bộ lương nợ kèm lãi chậm trả.',
      ketQua: 'Công ty phải thanh toán toàn bộ lương nợ kèm lãi chậm trả.',
      namXuLy: 2019,
      dieuLuatApDung: [
        {
          id: 'law_1003_1',
          dieuKhoan: 'Điều 90',
          vanBan: 'Bộ luật Lao động 2019',
          noiDung: 'Người sử dụng lao động phải trả tiền lương đầy đủ, đúng hạn cho người lao động.'
        },
        {
          id: 'law_1003_2',
          dieuKhoan: 'Điều 98',
          vanBan: 'Bộ luật Lao động 2019', 
          noiDung: 'Tiền lương phải được thanh toán bằng đồng Việt Nam, định kỳ ít nhất một tháng một lần.'
        },
        {
          id: 'law_1003_3',
          dieuKhoan: 'Điều 11',
          vanBan: 'Nghị định 05/2015/NĐ-CP',
          noiDung: 'Lãi suất chậm trả tiền lương bằng 150% lãi suất cơ bản của Ngân hàng Nhà nước.'
        }
      ]
    },
    {
      id: 1004,
      maSo: 'BA-2022-034',
      tenVuViec: 'Ly hôn tranh chấp quyền nuôi con',
      loaiVuViec: 'Hôn nhân & Gia đình',
      dacTinh: {
        linhVuc: 'Hôn nhân gia đình',
        giaTriTranhChap: '1.500.000.000 VNĐ',
        loaiHopDong: 'Không',
        viPham: 'Không',
        boiThuong: false,
        coTaiSanDamBao: true
      },
      tags: [
        { name: 'Ly hôn', relevance: 'high' },
        { name: 'Quyền nuôi con', relevance: 'high' },
        { name: 'Hôn nhân gia đình', relevance: 'medium' },
        { name: 'Chia tài sản', relevance: 'medium' },
        { name: 'Con cái', relevance: 'low' }
      ],
      facts: [
        { description: 'Vợ chồng ly hôn thương lượng', importance: 'high' },
        { description: 'Có con dưới 36 tháng tuổi', importance: 'high' },
        { description: 'Tài sản chung 1.5 tỷ VNĐ', importance: 'medium' },
        { description: 'Cả hai bên đều muốn nuôi con', importance: 'medium' }
      ],
      dieuLuatApDung: [
        {
          id: 'law_1004_1',
          dieuKhoan: 'Điều 142',
          vanBan: 'Bộ luật Hôn nhân và Gia đình 2014',
          noiDung: 'Cha mẹ có quyền và nghĩa vụ nuôi dưỡng, chăm sóc, giáo dục con chưa thành niên.'
        },
        {
          id: 'law_1004_2',
          dieuKhoan: 'Điều 82, 83',
          vanBan: 'Bộ luật Hôn nhân và Gia đình 2014',
          noiDung: 'Tài sản chung của vợ chồng được chia đều khi ly hôn, trừ trường hợp có thỏa thuận khác.'
        },
        {
          id: 'law_1004_3',
          dieuKhoan: 'Điều 57',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Quyền tài sản của cá nhân được bảo hộ theo quy định của pháp luật.'
        },
        {
          id: 'law_1004_4',
          dieuKhoan: 'Nghị định 59/2015/NĐ-CP',
          vanBan: 'Nghị định về thi hành Bộ luật Hôn nhân và Gia đình',
          noiDung: 'Hướng dẫn chi tiết việc giải quyết tranh chấp hôn nhân và gia đình.'
        }
      ],
      nhanDinhCuaToa: 'Tòa án xét thấy các yếu tố quan trọng nhất là lợi ích của trẻ và khả năng chăm sóc của từng bên. Với trẻ dưới 36 tháng tuổi, mẹ có lợi thế tự nhiên trong việc chăm sóc và nuôi dưỡng. Tài sản chung được chia theo nguyên tắc công bằng.',
      ketLuanCuaToa: 'Tài sản chia đều, mẹ nuôi con dưới 36 tháng tuổi.',
      ketQua: 'Tài sản chia đều, mẹ nuôi con dưới 36 tháng tuổi.',
      namXuLy: 2022
    },
    {
      id: 1005,
      maSo: 'BA-2021-089',
      tenVuViec: 'Bồi thường tai nạn giao thông trên quốc lộ 1A',
      loaiVuViec: 'Dân sự',
      dacTinh: {
        linhVuc: 'Bồi thường thiệt hại',
        giaTriTranhChap: '750.000.000 VNĐ',
        loaiHopDong: 'Không',
        viPham: 'Gây tai nạn',
        boiThuong: true,
        coTaiSanDamBao: false
      },
      tags: [
        { name: 'Tai nạn giao thông', relevance: 'high' },
        { name: 'Bồi thường thiệt hại', relevance: 'high' },
        { name: 'Quốc lộ', relevance: 'medium' },
        { name: 'Chi phí y tế', relevance: 'medium' },
        { name: 'Tổn thất tinh thần', relevance: 'low' }
      ],
      facts: [
        { description: 'Tai nạn gây thương tật nặng', importance: 'high' },
        { description: 'Chi phí điều trị cao', importance: 'high' },
        { description: 'Xảy ra trên quốc lộ 1A', importance: 'medium' },
        { description: 'Yêu cầu 750 triệu VNĐ', importance: 'low' }
      ],
      nhanDinhCuaToa: 'Tòa án xác định tai nạn gây thương tật nghiêm trọng và tạo ra nhiều thiệt hại về vật chất và tinh thần cho nạn nhân. Chi phí điều trị y tế, thu nhập bị mất và tổn thất tinh thần đều cần được bồi thường đầy đủ theo quy định của pháp luật.',
      ketLuanCuaToa: 'Bồi thường toàn bộ chi phí y tế, thu nhập bị mất và tổn thất tinh thần.',
      ketQua: 'Bồi thường toàn bộ chi phí y tế, thu nhập bị mất và tổn thất tinh thần.',
      namXuLy: 2021,
      dieuLuatApDung: [
        {
          id: 'law_1005_1',
          dieuKhoan: 'Điều 584',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Người gây thiệt hại phải bồi thường theo quy định của luật.'
        },
        {
          id: 'law_1005_2',
          dieuKhoan: 'Điều 590', 
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Bồi thường chi phí điều trị, thu nhập bị mất và hỗ trợ tinh thần.'
        },
        {
          id: 'law_1005_3',
          dieuKhoan: 'Điều 605',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Xác định mức bồi thường dựa trên mức độ thiệt hại thực tế.'
        }
      ]
    },
    {
      id: 1006,
      maSo: 'BA-2023-011',
      tenVuViec: 'Tranh chấp thuê văn phòng quận 1',
      loaiVuViec: 'Dân sự',
      dacTinh: {
        linhVuc: 'Bất động sản',
        giaTriTranhChap: '600.000.000 VNĐ',
        loaiHopDong: 'Thuê',
        viPham: 'Đơn phương chấm dứt',
        boiThuong: true,
        coTaiSanDamBao: false
      },
      tags: [
        { name: 'Thuê văn phòng', relevance: 'high' },
        { name: 'Đơn phương chấm dứt', relevance: 'high' },
        { name: 'Quận 1', relevance: 'medium' },
        { name: 'Hợp đồng thuê', relevance: 'medium' },
        { name: 'Bồi thường', relevance: 'low' }
      ],
      facts: [
        { description: 'Chủ nhà chấm dứt hợp đồng đơn phương', importance: 'high' },
        { description: 'Thuê văn phòng ở quận trung tâm', importance: 'high' },
        { description: 'Giá trị tranh chấp 600 triệu', importance: 'medium' },
        { description: 'Không có tài sản đảm bảo', importance: 'low' }
      ],
      ketQua: 'Bên cho thuê bồi thường tiền đặt cọc và 3 tháng tiền thuê.',
      namXuLy: 2023,
      dieuLuatApDung: [
        {
          id: 'law_1006_1',
          dieuKhoan: 'Điều 472',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Hợp đồng thuê tài sản phải tuân thủ đúng thời hạn thỏa thuận.'
        },
        {
          id: 'law_1006_2',
          dieuKhoan: 'Điều 423',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Vi phạm hợp đồng phải bồi thường thiệt hại cho bên kia.'
        }
      ]
    },
    {
      id: 1007,
      maSo: 'BA-2020-066',
      tenVuViec: 'Tranh chấp hợp đồng vay tín chấp',
      loaiVuViec: 'Dân sự',
      dacTinh: {
        linhVuc: 'Tài chính',
        giaTriTranhChap: '400.000.000 VNĐ',
        loaiHopDong: 'Vay',
        viPham: 'Không trả nợ',
        boiThuong: true,
        coTaiSanDamBao: false
      },
      tags: [
        { name: 'Vay tín chấp', relevance: 'high' },
        { name: 'Không trả nợ', relevance: 'high' },
        { name: 'Tài chính', relevance: 'medium' },
        { name: 'Hợp đồng vay', relevance: 'medium' },
        { name: 'Lãi suất', relevance: 'low' }
      ],
      facts: [
        { description: 'Bên vay không trả nợ đúng hạn', importance: 'high' },
        { description: 'Vay tín chấp không có đảm bảo', importance: 'high' },
        { description: 'Số tiền vay 400 triệu VNĐ', importance: 'medium' },
        { description: 'Có hợp đồng vay rõ ràng', importance: 'low' }
      ],
      ketQua: 'Bên vay phải trả gốc, lãi trong hạn và lãi phạt chậm trả.',
      namXuLy: 2020,
      dieuLuatApDung: [
        {
          id: 'law_1007_1',
          dieuKhoan: 'Điều 468',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Bên vay có nghĩa vụ trả đủ số tiền vay và lãi theo đúng thỏa thuận.'
        },
        {
          id: 'law_1007_2',
          dieuKhoan: 'Điều 469',
          vanBan: 'Bộ luật Dân sự 2015',
          noiDung: 'Trả chậm phải chịu lãi suất chậm trả theo quy định.'
        }
      ]
    },
    {
      id: 1008,
      maSo: 'BA-2022-099',
      tenVuViec: 'Kiện công ty sa thải trái pháp luật',
      loaiVuViec: 'Lao động',
      dacTinh: {
        linhVuc: 'Lao động',
        giaTriTranhChap: '120.000.000 VNĐ',
        loaiHopDong: 'Lao động',
        viPham: 'Sa thải trái luật',
        boiThuong: true,
        coTaiSanDamBao: false
      },
      tags: [
        { name: 'Sa thải trái luật', relevance: 'high' },
        { name: 'Lao động', relevance: 'high' },
        { name: 'Kiện công ty', relevance: 'medium' },
        { name: 'Quyền lợi NLĐ', relevance: 'medium' },
        { name: 'Bồi thường', relevance: 'low' }
      ],
      facts: [
        { description: 'Công ty sa thải NLĐ không đúng quy định', importance: 'high' },
        { description: 'NLĐ không vi phạm quy định lao động', importance: 'high' },
        { description: 'Yêu cầu bồi thường 120 triệu', importance: 'medium' },
        { description: 'Không có tài sản đảm bảo', importance: 'low' }
      ],
      ketQua: 'Công ty phải nhận lại NLĐ và bồi thường tiền lương thời gian nghỉ.',
      namXuLy: 2022,
      dieuLuatApDung: [
        {
          id: 'law_1008_1',
          dieuKhoan: 'Điều 36',
          vanBan: 'Bộ luật Lao động 2019',
          noiDung: 'Người sử dụng lao động không được đơn phương chấm dứt hợp đồng lao động trái pháp luật.'
        },
        {
          id: 'law_1008_2',
          dieuKhoan: 'Điều 42',
          vanBan: 'Bộ luật Lao động 2019',
          noiDung: 'Sa thải trái luật phải bồi thường và nhận lại người lao động.'
        },
        {
          id: 'law_1008_3',
          dieuKhoan: 'Điều 95',
          vanBan: 'Bộ luật Lao động 2019',
          noiDung: 'Quyền được trả lương đầy đủ theo thỏa thuận và pháp luật.'
        }
      ]
    }
  ];

  // ── Users ─────────────────────────────────────────────────
  var _users = [
    { username: 'admin', password: '123456', name: 'Nguyễn Văn Admin' },
    { username: 'user', password: '123456', name: 'Trần Thị User' }
  ];

  // ── Helpers ───────────────────────────────────────────────
  function _delay(data) {
    // Simulate async – but return immediately (no real async needed for mock)
    return data;
  }

  function _generateId() {
    return ++_nextId;
  }

  /**
   * Computes similarity percentage between two dacTinh objects.
   * Returns { overall, details: { field: pct, ... } }
   */
  function _compareDacTinh(a, b) {
    if (!a || !b) return { overall: 0, details: {} };
    var fields = ['linhVuc', 'loaiHopDong', 'viPham', 'boiThuong', 'coTaiSanDamBao'];
    var details = {};
    var matched = 0;
    fields.forEach(function (f) {
      var valA = (a[f] || '').toString().toLowerCase().trim();
      var valB = (b[f] || '').toString().toLowerCase().trim();
      if (valA === valB) {
        details[f] = 100;
        matched++;
      } else if (valA.indexOf(valB) !== -1 || valB.indexOf(valA) !== -1) {
        details[f] = 60;
        matched += 0.6;
      } else {
        details[f] = 0;
      }
    });
    var overall = Math.round((matched / fields.length) * 100);
    return { overall: overall, details: details };
  }

  /**
   * Calculates weighted similarity between two cases including tags and facts
   */
  function _calculateWeightedSimilarity(srcCase, refCase, weights) {
    // Traditional field comparison
    var dacTinhSimilarity = _compareDacTinh(srcCase.dacTinh, refCase.dacTinh);
    
    // Tags similarity
    var tagsSimilarity = _compareTagsWeighted(srcCase.tags, refCase.tags, weights.tags);
    
    // Facts similarity  
    var factsSimilarity = _compareFactsWeighted(srcCase.facts, refCase.facts, weights.facts);
    
    // Weighted average (you can adjust these base weights)
    var baseWeights = { dacTinh: 0.4, tags: 0.35, facts: 0.25 };
    
    var overall = Math.round(
      dacTinhSimilarity.overall * baseWeights.dacTinh +
      tagsSimilarity.overall * baseWeights.tags +
      factsSimilarity.overall * baseWeights.facts
    );
    
    return {
      overall: overall,
      details: dacTinhSimilarity.details,
      tags: tagsSimilarity,
      facts: factsSimilarity
    };
  }

  /**
   * Compare tags with weights
   */
  function _compareTagsWeighted(srcTags, refTags, tagWeights) {
    if (!srcTags || !refTags) return { overall: 0, matches: [] };
    
    var totalWeight = 0;
    var weightedScore = 0;
    var matches = [];
    
    srcTags.forEach(function (srcTag) {
      var weight = tagWeights[srcTag.name] || 50; // default weight 50%
      totalWeight += weight;
      
      var found = refTags.find(function (refTag) {
        return refTag.name.toLowerCase() === srcTag.name.toLowerCase();
      });
      
      if (found) {
        weightedScore += weight;
        matches.push({ tag: srcTag.name, weight: weight, score: 100 });
      } else {
        // Partial match check
        var partialMatch = refTags.find(function (refTag) {
          return refTag.name.toLowerCase().indexOf(srcTag.name.toLowerCase()) !== -1 ||
                 srcTag.name.toLowerCase().indexOf(refTag.name.toLowerCase()) !== -1;
        });
        if (partialMatch) {
          weightedScore += weight * 0.6;
          matches.push({ tag: srcTag.name, weight: weight, score: 60 });
        }
      }
    });
    
    var overall = totalWeight > 0 ? Math.round((weightedScore / totalWeight) * 100) : 0;
    return { overall: overall, matches: matches };
  }

  /**
   * Compare facts with weights
   */
  function _compareFactsWeighted(srcFacts, refFacts, factWeights) {
    if (!srcFacts || !refFacts) return { overall: 0, matches: [] };
    
    var totalWeight = 0;
    var weightedScore = 0;
    var matches = [];
    
    srcFacts.forEach(function (srcFact) {
      var weight = factWeights[srcFact.description] || 50; // default weight 50%
      totalWeight += weight;
      
      var found = refFacts.find(function (refFact) {
        return refFact.description.toLowerCase() === srcFact.description.toLowerCase();
      });
      
      if (found) {
        weightedScore += weight;
        matches.push({ fact: srcFact.description, weight: weight, score: 100 });
      } else {
        // Check for keyword similarity
        var keywords = srcFact.description.toLowerCase().split(' ').filter(function(w) { return w.length > 3; });
        var bestMatch = 0;
        
        refFacts.forEach(function (refFact) {
          var refText = refFact.description.toLowerCase();
          var matchCount = keywords.filter(function(keyword) {
            return refText.indexOf(keyword) !== -1;
          }).length;
          
          if (matchCount > 0) {
            var similarity = (matchCount / keywords.length) * 100;
            if (similarity > bestMatch) {
              bestMatch = similarity;
            }
          }
        });
        
        if (bestMatch > 30) { // threshold for partial match
          weightedScore += weight * (bestMatch / 100);
          matches.push({ fact: srcFact.description, weight: weight, score: Math.round(bestMatch) });
        }
      }
    });
    
    var overall = totalWeight > 0 ? Math.round((weightedScore / totalWeight) * 100) : 0;
    return { overall: overall, matches: matches };
  }

  // ── Public API ────────────────────────────────────────────
  return {

    /* AUTH */
    login: function (username, password) {
      var found = _users.filter(function (u) { return u.username === username && u.password === password; });
      if (found.length) return { success: true, user: found[0] };
      return { success: false };
    },

    /* CASES CRUD */
    getCases: function (keyword) {
      if (!keyword) return _casesDB.slice();
      var kw = keyword.toLowerCase();
      return _casesDB.filter(function (c) {
        return c.tenVuViec.toLowerCase().indexOf(kw) !== -1 ||
               c.maSo.toLowerCase().indexOf(kw) !== -1 ||
               c.loaiVuViec.toLowerCase().indexOf(kw) !== -1;
      });
    },

    getCaseById: function (id) {
      id = parseInt(id);
      var found = _casesDB.filter(function (c) { return c.id === id; });
      return found.length ? found[0] : null;
    },

    getReferenceById: function (id) {
      id = parseInt(id);
      var found = _referenceDB.filter(function (r) { return r.id === id; });
      return found.length ? found[0] : null;
    },

    addCase: function (data) {
      var newCase = {
        id: _generateId(),
        maSo: 'VV-' + new Date().getFullYear() + '-' + String(_nextId).padStart(3, '0'),
        tenVuViec: data.tenVuViec,
        loaiVuViec: data.loaiVuViec,
        ngayTao: new Date().toISOString().slice(0, 10),
        trangThai: 'Đang xử lý',
        moTa: data.moTa || '',
        dacTinh: {
          linhVuc: data.linhVuc || '',
          giaTriTranhChap: data.giaTriTranhChap || '',
          loaiHopDong: data.loaiHopDong || '',
          viPham: data.viPham || '',
          boiThuong: data.boiThuong === true || data.boiThuong === 'true',
          coTaiSanDamBao: data.coTaiSanDamBao === true || data.coTaiSanDamBao === 'true'
        },
        tags: data.tags || [
          { name: data.loaiVuViec, relevance: 'high' },
          { name: data.linhVuc || 'Khác', relevance: 'medium' }
        ],
        facts: data.facts || [
          { description: data.moTa || 'Không có mô tả chi tiết', importance: 'medium' }
        ],
        banAnThamKhao: [],  // Danh sách án lệ tham khảo (quan hệ 1-n)
        ketQua: null
      };
      _casesDB.push(newCase);
      return newCase;
    },

    /* SEARCH & COMPARE */
    searchSimilar: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return [];
      var results = [];
      _referenceDB.forEach(function (ref) {
        var cmp = _compareDacTinh(src.dacTinh, ref.dacTinh);
        if (cmp.overall > 0) {
          results.push({ refCase: ref, similarity: cmp });
        }
      });
      results.sort(function (a, b) { return b.similarity.overall - a.similarity.overall; });
      return results;
    },

    /* WEIGHTED SEARCH */
    searchSimilarWeighted: function (caseId, weights) {
      var src = this.getCaseById(caseId);
      if (!src) return [];
      
      weights = weights || { tags: {}, facts: {} };
      
      var results = [];
      _referenceDB.forEach(function (ref) {
        var similarity = _calculateWeightedSimilarity(src, ref, weights);
        if (similarity.overall > 0) {
          results.push({ refCase: ref, similarity: similarity });
        }
      });
      
      results.sort(function (a, b) { return b.similarity.overall - a.similarity.overall; });
      return results;
    },

    /* GET UNIQUE TAGS AND FACTS */
    getAllTags: function () {
      var tagMap = {};
      _casesDB.concat(_referenceDB).forEach(function (item) {
        if (item.tags) {
          item.tags.forEach(function (tag) {
            tagMap[tag.name] = true;
          });
        }
      });
      return Object.keys(tagMap).sort();
    },

    getAllFacts: function () {
      var factMap = {};
      _casesDB.concat(_referenceDB).forEach(function (item) {
        if (item.facts) {
          item.facts.forEach(function (fact) {
            factMap[fact.description] = true;
          });
        }
      });
      return Object.keys(factMap).sort();
    },

    compareDetail: function (caseId, refId) {
      var src = this.getCaseById(caseId);
      var ref = null;
      _referenceDB.forEach(function (r) { if (r.id === refId) ref = r; });
      if (!src || !ref) return null;
      return {
        source: src,
        reference: ref,
        comparison: _compareDacTinh(src.dacTinh, ref.dacTinh)
      };
    },

    /* PREDICTION (simplified mock) */
    predict: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return null;
      var results = this.searchSimilar(caseId);
      var wonCount = 0;
      var total = results.length || 1;
      results.forEach(function (r) {
        if (r.refCase.ketQua && r.refCase.ketQua.toLowerCase().indexOf('bồi thường') !== -1) {
          wonCount++;
        }
      });
      var winPct = Math.round((wonCount / total) * 100);
      var factors = [];
      if (src.dacTinh.boiThuong) factors.push('Yêu cầu bồi thường – thường được chấp nhận nếu có bằng chứng');
      if (src.dacTinh.coTaiSanDamBao) factors.push('Có tài sản đảm bảo – tăng khả năng thi hành án');
      if (results.length > 2) factors.push(results.length + ' vụ việc tương tự đã được xử lý trước đó');
      factors.push('Tỷ lệ thắng kiện dựa trên ' + total + ' án lệ tham chiếu');

      return {
        caseInfo: src,
        winRate: winPct,
        similarCount: results.length,
        factors: factors,
        suggestedOutcome: winPct >= 60 ? 'Khả năng cao nguyên đơn thắng kiện' : (winPct >= 30 ? 'Chưa rõ ràng – cần thêm bằng chứng' : 'Khả năng thua kiện cao')
      };
    },

    /* SETTINGS – reset / get raw data */
    getRawData: function () {
      return { cases: _casesDB, references: _referenceDB, users: _users };
    },

    resetData: function () {
      // Reload page to reset in-memory data
      location.reload();
    },

    getStats: function () {
      return {
        totalCases: _casesDB.length,
        processing: _casesDB.filter(function (c) { return c.trangThai === 'Đang xử lý'; }).length,
        resolved: _casesDB.filter(function (c) { return c.trangThai === 'Đã xử lý'; }).length,
        references: _referenceDB.length
      };
    },

    /* TAGS & FACTS MANAGEMENT */
    addTagToCase: function (caseId, tagName, relevance) {
      var c = this.getCaseById(caseId);
      if (!c) return { success: false, message: 'Không tìm thấy vụ việc' };
      
      // Check if tag already exists
      if (c.tags.some(function (t) { return t.name.toLowerCase() === tagName.toLowerCase(); })) {
        return { success: false, message: 'Tag đã tồn tại' };
      }
      
      c.tags.push({ name: tagName, relevance: relevance || 'medium' });
      return { success: true, message: 'Thêm tag thành công', tags: c.tags };
    },

    removeTagFromCase: function (caseId, tagName) {
      var c = this.getCaseById(caseId);
      if (!c) return { success: false, message: 'Không tìm thấy vụ việc' };
      
      var originalLength = c.tags.length;
      c.tags = c.tags.filter(function (t) { return t.name.toLowerCase() !== tagName.toLowerCase(); });
      
      if (c.tags.length === originalLength) {
        return { success: false, message: 'Không tìm thấy tag cần xóa' };
      }
      
      return { success: true, message: 'Xóa tag thành công', tags: c.tags };
    },

    updateTagRelevance: function (caseId, tagName, relevance) {
      var c = this.getCaseById(caseId);
      if (!c) return { success: false, message: 'Không tìm thấy vụ việc' };
      
      var tag = c.tags.find(function (t) { return t.name.toLowerCase() === tagName.toLowerCase(); });
      if (!tag) return { success: false, message: 'Không tìm thấy tag' };
      
      tag.relevance = relevance;
      return { success: true, message: 'Cập nhật trọng số tag thành công', tags: c.tags };
    },

    getTagsForCase: function (caseId) {
      var c = this.getCaseById(caseId);
      if (!c) return { success: false, tags: [] };
      return { success: true, tags: c.tags };
    },

    addFactToCase: function (caseId, factDescription, importance) {
      var c = this.getCaseById(caseId);
      if (!c) return { success: false, message: 'Không tìm thấy vụ việc' };
      
      // Check if fact already exists
      if (c.facts.some(function (f) { return f.description.toLowerCase() === factDescription.toLowerCase(); })) {
        return { success: false, message: 'Fact đã tồn tại' };
      }
      
      c.facts.push({ description: factDescription, importance: importance || 'medium' });
      return { success: true, message: 'Thêm fact thành công', facts: c.facts };
    },

    removeFactFromCase: function (caseId, factDescription) {
      var c = this.getCaseById(caseId);
      if (!c) return { success: false, message: 'Không tìm thấy vụ việc' };
      
      var originalLength = c.facts.length;
      c.facts = c.facts.filter(function (f) { return f.description.toLowerCase() !== factDescription.toLowerCase(); });
      
      if (c.facts.length === originalLength) {
        return { success: false, message: 'Không tìm thấy fact cần xóa' };
      }
      
      return { success: true, message: 'Xóa fact thành công', facts: c.facts };
    },

    updateFactImportance: function (caseId, factDescription, importance) {
      var c = this.getCaseById(caseId);
      if (!c) return { success: false, message: 'Không tìm thấy vụ việc' };
      
      var fact = c.facts.find(function (f) { return f.description.toLowerCase() === factDescription.toLowerCase(); });
      if (!fact) return { success: false, message: 'Không tìm thấy fact' };
      
      fact.importance = importance;
      return { success: true, message: 'Cập nhật trọng số fact thành công', facts: c.facts };
    },

    getFactsForCase: function (caseId) {
      var c = this.getCaseById(caseId);
      if (!c) return { success: false, facts: [] };
      return { success: true, facts: c.facts };
    },

    // ═══════════════════════════════════════════════════════════
    // NEW FEATURES FROM GPT-ADVICE.MD
    // ═══════════════════════════════════════════════════════════

    /* 1️⃣ CASE ANALYSIS - Phân tích bản án tương tự */
    analyzeCaseComparison: function (caseId, refId) {
      var src = this.getCaseById(caseId);
      var ref = null;
      _referenceDB.forEach(function (r) { if (r.id === refId) ref = r; });
      if (!src || !ref) return null;

      var cmp = _compareDacTinh(src.dacTinh, ref.dacTinh);
      var tagCmp = _compareTagsWeighted(src.tags, ref.tags, {});
      var factCmp = _compareFactsWeighted(src.facts, ref.facts, {});

      return {
        source: src,
        reference: ref,
        similarity: {
          overall: Math.round((cmp.overall * 0.4 + tagCmp.overall * 0.35 + factCmp.overall * 0.25)),
          facts: factCmp.overall,
          legalIssues: cmp.overall,
          tags: tagCmp.overall
        },
        comparison: {
          facts: factCmp,
          legalIssues: cmp,
          tags: tagCmp
        },
        appliedLaws: ref.appliedLaws || ['Điều 584 BLDS', 'Điều 585 BLDS'],
        courtReasoning: ref.courtReasoning || 'Tòa xét thấy bên bị đơn đã vi phạm nghĩa vụ hợp đồng, gây thiệt hại thực tế cho nguyên đơn. Căn cứ các điều luật liên quan, tòa tuyên buộc bồi thường.',
        verdict: ref.ketQua
      };
    },

    /* 2️⃣ ENHANCED PREDICTION - Dự đoán kết quả chi tiết */
    predictEnhanced: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return null;
      
      var results = this.searchSimilar(caseId);
      var wonCount = 0;
      var compensationAmounts = [];
      var total = results.length || 1;
      
      results.forEach(function (r) {
        if (r.refCase.ketQua) {
          if (r.refCase.ketQua.toLowerCase().indexOf('bồi thường') !== -1) {
            wonCount++;
          }
          // Extract compensation amounts from similar cases
          var match = r.refCase.dacTinh.giaTriTranhChap.match(/[\d.,]+/);
          if (match) {
            compensationAmounts.push(parseFloat(match[0].replace(/\./g, '').replace(',', '')));
          }
        }
      });

      var winPct = Math.round((wonCount / total) * 100);
      var avgCompensation = compensationAmounts.length > 0 
        ? compensationAmounts.reduce(function(a,b) { return a+b; }, 0) / compensationAmounts.length 
        : 0;

      return {
        caseInfo: src,
        winRate: winPct,
        loseRate: 100 - winPct,
        similarCount: results.length,
        compensation: {
          min: Math.round(avgCompensation * 0.6),
          max: Math.round(avgCompensation * 1.4),
          average: Math.round(avgCompensation),
          unit: 'VNĐ'
        },
        suggestedOutcome: winPct >= 60 ? 'Khả năng cao nguyên đơn thắng kiện' : (winPct >= 30 ? 'Chưa rõ ràng – cần thêm bằng chứng' : 'Khả năng thua kiện cao'),
        factors: this._generatePredictionFactors(src, results),
        riskLevel: winPct >= 70 ? 'Thấp' : (winPct >= 40 ? 'Trung bình' : 'Cao'),
        timeline: {
          estimated: '4-8 tháng',
          phases: [
            { name: 'Thụ lý đơn', duration: '1-2 tuần' },
            { name: 'Hòa giải', duration: '1-2 tháng' },
            { name: 'Xét xử sơ thẩm', duration: '2-4 tháng' },
            { name: 'Phúc thẩm (nếu có)', duration: '2-3 tháng' }
          ]
        }
      };
    },

    _generatePredictionFactors: function (src, results) {
      var factors = [];
      if (src.dacTinh.boiThuong) factors.push({ text: 'Yêu cầu bồi thường – thường được chấp nhận nếu có bằng chứng', impact: 'positive' });
      if (src.dacTinh.coTaiSanDamBao) factors.push({ text: 'Có tài sản đảm bảo – tăng khả năng thi hành án', impact: 'positive' });
      if (results.length > 2) factors.push({ text: results.length + ' vụ việc tương tự đã được xử lý trước đó', impact: 'neutral' });
      factors.push({ text: 'Mức độ tương đồng với án lệ cao', impact: 'positive' });
      factors.push({ text: 'Cần bổ sung thêm chứng cứ để củng cố hồ sơ', impact: 'warning' });
      return factors;
    },

    /* 3️⃣ LEGAL STRATEGY - Gợi ý chiến lược pháp lý */
    suggestStrategy: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return null;

      var linhVuc = src.dacTinh.linhVuc || 'default';
      var strategies = _strategyTemplatesDB[linhVuc] || _strategyTemplatesDB['default'];
      
      var relatedLaws = this.findRelatedLaws(caseId);
      var strongArgs = _strongArgumentsDB[src.loaiVuViec] || _strongArgumentsDB['Dân sự'];

      return {
        caseInfo: src,
        recommendedStrategy: strategies[0],
        allStrategies: strategies,
        strongestArguments: strongArgs.slice(0, 5),
        relatedLaws: relatedLaws.laws,
        relatedPrecedents: relatedLaws.precedents,
        suggestedActions: [
          'Chứng minh thiệt hại thực tế đã xảy ra',
          'Thu thập đầy đủ chứng cứ văn bản',
          'Xác định rõ mối quan hệ pháp lý giữa các bên',
          'Chuẩn bị luận cứ dựa trên án lệ tương tự'
        ]
      };
    },

    /* 4️⃣ FIND RELATED LAWS - Tìm điều luật liên quan */
    findRelatedLaws: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return { laws: [], precedents: [] };

      var keywords = [];
      // Extract keywords from case
      if (src.dacTinh.linhVuc) keywords.push(src.dacTinh.linhVuc.toLowerCase());
      if (src.dacTinh.viPham) keywords.push(src.dacTinh.viPham.toLowerCase());
      if (src.dacTinh.boiThuong) keywords.push('bồi thường');
      if (src.tags) {
        src.tags.forEach(function(t) { keywords.push(t.name.toLowerCase()); });
      }

      // Find matching laws
      var matchedLaws = _lawsDB.filter(function(law) {
        return law.keywords.some(function(kw) {
          return keywords.some(function(caseKw) {
            return caseKw.indexOf(kw) !== -1 || kw.indexOf(caseKw) !== -1;
          });
        });
      });

      // Find matching precedents
      var matchedPrecedents = _anLeDB.filter(function(al) {
        return al.keywords.some(function(kw) {
          return keywords.some(function(caseKw) {
            return caseKw.indexOf(kw) !== -1 || kw.indexOf(caseKw) !== -1;
          });
        });
      });

      return {
        laws: matchedLaws.slice(0, 5),
        precedents: matchedPrecedents.slice(0, 3)
      };
    },

    /* 5️⃣ DOCUMENT GENERATION - Tự động soạn văn bản */
    generateDocument: function (caseId, docType) {
      var src = this.getCaseById(caseId);
      if (!src) return null;

      var templates = {
        'don-khoi-kien': {
          title: 'ĐƠN KHỞI KIỆN',
          content: this._generatePetitionContent(src)
        },
        'ban-luan-cu': {
          title: 'BẢN LUẬN CỨ',
          content: this._generateLegalBriefContent(src)
        },
        'y-kien-phap-ly': {
          title: 'Ý KIẾN PHÁP LÝ',
          content: this._generateLegalOpinionContent(src)
        },
        'case-comparison': {
          title: 'BẢN SO SÁNH ÁN LỆ',
          content: this._generateCaseComparisonContent(src)
        }
      };

      return templates[docType] || null;
    },

    _generatePetitionContent: function (src) {
      return `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
═══════════════════════════

ĐƠN KHỞI KIỆN
(V/v: ${src.tenVuViec})

Kính gửi: Tòa án nhân dân có thẩm quyền

I. NGUYÊN ĐƠN:
Họ và tên: [Điền thông tin]
Địa chỉ: [Điền thông tin]
Số điện thoại: [Điền thông tin]

II. BỊ ĐƠN:
Họ và tên/Tên tổ chức: [Điền thông tin]
Địa chỉ: [Điền thông tin]

III. NỘI DUNG KHỞI KIỆN:
${src.moTa}

IV. YÊU CẦU TOÀ ÁN:
1. Buộc bị đơn thực hiện nghĩa vụ theo hợp đồng
2. Buộc bị đơn bồi thường thiệt hại: ${src.dacTinh.giaTriTranhChap}
3. Bị đơn chịu án phí theo quy định

V. TÀI LIỆU, CHỨNG CỨ KÈM THEO:
${this._generateEvidenceList(src)}

                                        [Địa điểm], ngày ... tháng ... năm ...
                                                    NGUYÊN ĐƠN
                                                   (Ký và ghi rõ họ tên)`;
    },

    _generateLegalBriefContent: function (src) {
      var relatedLaws = this.findRelatedLaws(src.id);
      return `BẢN LUẬN CỨ
═══════════════════════════

Vụ việc: ${src.tenVuViec}
Mã số: ${src.maSo}
Loại: ${src.loaiVuViec}

I. TÓM TẮT VỤ VIỆC:
${src.moTa}

II. CƠ SỞ PHÁP LÝ:
${relatedLaws.laws.map(function(l) { return '• ' + l.code + ' - ' + l.name; }).join('\n')}

III. ÁN LỆ THAM CHIẾU:
${relatedLaws.precedents.map(function(p) { return '• ' + p.code + ' - ' + p.name; }).join('\n')}

IV. PHÂN TÍCH VÀ LẬP LUẬN:
1. Về tính hợp pháp của yêu cầu khởi kiện:
   - Nguyên đơn có quyền và lợi ích hợp pháp bị xâm phạm
   - Yêu cầu khởi kiện phù hợp với quy định pháp luật

2. Về căn cứ bồi thường thiệt hại:
   - Có hành vi vi phạm của bị đơn
   - Có thiệt hại thực tế xảy ra
   - Có mối quan hệ nhân quả giữa hành vi và thiệt hại

V. ĐỀ XUẤT:
- Chấp nhận yêu cầu của nguyên đơn
- Buộc bị đơn bồi thường toàn bộ thiệt hại

                                                    LUẬT SƯ
                                               (Ký và ghi rõ họ tên)`;
    },

    _generateLegalOpinionContent: function (src) {
      return `Ý KIẾN PHÁP LÝ
═══════════════════════════

Ngày: ${new Date().toLocaleDateString('vi-VN')}
Vụ việc: ${src.maSo} - ${src.tenVuViec}

I. VẤN ĐỀ ĐƯỢC YÊU CẦU TƯ VẤN:
${src.moTa}

II. TÓM TẮT Ý KIẾN PHÁP LÝ:
Căn cứ vào các quy định pháp luật hiện hành và phân tích hồ sơ vụ việc, chúng tôi nhận thấy khách hàng có cơ sở pháp lý vững chắc để khởi kiện.

III. PHÂN TÍCH CHI TIẾT:

A. Về quyền khởi kiện:
- Khách hàng là chủ thể có quyền và lợi ích hợp pháp bị xâm phạm
- Thời hiệu khởi kiện còn hiệu lực

B. Về khả năng thắng kiện:
- Dựa trên các án lệ tương tự, khả năng thắng kiện được đánh giá ở mức khá cao
- Cần bổ sung thêm chứng cứ để củng cố hồ sơ

IV. KHUYẾN NGHỊ:
1. Thu thập đầy đủ chứng cứ theo danh sách đề xuất
2. Cân nhắc thương lượng trước khi khởi kiện
3. Nếu khởi kiện, nên yêu cầu áp dụng biện pháp khẩn cấp tạm thời

V. KẾT LUẬN:
Vụ việc có nhiều yếu tố thuận lợi cho khách hàng. Tuy nhiên, cần chuẩn bị kỹ lưỡng về chứng cứ và luận cứ pháp lý.

                                                    TƯ VẤN PHÁP LÝ
                                               (Ký và ghi rõ họ tên)`;
    },

    _generateCaseComparisonContent: function (src) {
      var results = this.searchSimilar(src.id);
      var content = `BÁO CÁO SO SÁNH ÁN LỆ
═══════════════════════════

Vụ việc hiện tại: ${src.maSo} - ${src.tenVuViec}
Ngày lập: ${new Date().toLocaleDateString('vi-VN')}

I. TỔNG QUAN:
Số án lệ tương tự tìm được: ${results.length}

II. CHI TIẾT SO SÁNH:
`;
      results.slice(0, 5).forEach(function(r, idx) {
        content += `
${idx + 1}. ${r.refCase.maSo} - ${r.refCase.tenVuViec}
   - Độ tương đồng: ${r.similarity.overall}%
   - Năm xử lý: ${r.refCase.namXuLy}
   - Kết quả: ${r.refCase.ketQua}
`;
      });

      content += `
III. KẾT LUẬN:
Dựa trên phân tích các án lệ tương tự, xu hướng phán quyết của tòa án nghiêng về phía nguyên đơn trong các vụ việc có tính chất tương đồng.`;
      
      return content;
    },

    _generateEvidenceList: function (src) {
      var linhVuc = src.dacTinh.linhVuc || 'default';
      var evidences = _evidenceTemplatesDB[linhVuc] || _evidenceTemplatesDB['Bồi thường thiệt hại'];
      return evidences.map(function(e, i) { return (i+1) + '. ' + e; }).join('\n');
    },

    /* 6️⃣ CASE TIMELINE - Timeline vụ việc */
    generateTimeline: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return null;

      var events = [
        { date: src.ngayTao, event: 'Tiếp nhận vụ việc', status: 'completed', type: 'milestone' },
        { date: this._addDays(src.ngayTao, 3), event: 'Phân tích hồ sơ ban đầu', status: 'completed', type: 'task' },
        { date: this._addDays(src.ngayTao, 7), event: 'Thu thập chứng cứ', status: 'in-progress', type: 'task' },
        { date: this._addDays(src.ngayTao, 14), event: 'Hoàn thiện đơn khởi kiện', status: 'pending', type: 'task' },
        { date: this._addDays(src.ngayTao, 21), event: 'Nộp đơn tại tòa án', status: 'pending', type: 'milestone' },
        { date: this._addDays(src.ngayTao, 35), event: 'Tòa thụ lý (dự kiến)', status: 'pending', type: 'milestone' },
        { date: this._addDays(src.ngayTao, 60), event: 'Phiên hòa giải (dự kiến)', status: 'pending', type: 'hearing' },
        { date: this._addDays(src.ngayTao, 120), event: 'Phiên xét xử sơ thẩm (dự kiến)', status: 'pending', type: 'hearing' }
      ];

      var missingEvidence = this.suggestEvidence(caseId);

      return {
        caseInfo: src,
        timeline: events,
        missingEvidence: missingEvidence.missing,
        nextDeadline: events.find(function(e) { return e.status === 'pending'; }),
        progress: Math.round((events.filter(function(e) { return e.status === 'completed'; }).length / events.length) * 100)
      };
    },

    _addDays: function (dateStr, days) {
      var date = new Date(dateStr);
      date.setDate(date.getDate() + days);
      return date.toISOString().slice(0, 10);
    },

    /* 7️⃣ EVIDENCE SUGGESTIONS - Gợi ý chứng cứ */
    suggestEvidence: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return { required: [], missing: [], optional: [] };

      var linhVuc = src.dacTinh.linhVuc || 'default';
      var requiredEvidence = _evidenceTemplatesDB[linhVuc] || _evidenceTemplatesDB['Bồi thường thiệt hại'];
      
      // Simulate what evidence might be missing
      var collected = requiredEvidence.slice(0, 2); // Assume first 2 are collected
      var missing = requiredEvidence.slice(2);

      return {
        required: requiredEvidence,
        collected: collected,
        missing: missing,
        optional: ['Nhân chứng', 'Hình ảnh/Video', 'Báo cáo giám định', 'Biên bản công chứng'],
        priority: missing.slice(0, 3).map(function(e) { return { evidence: e, urgency: 'high' }; })
      };
    },

    /* 8️⃣ STRONGEST ARGUMENTS - Tìm arguments mạnh nhất */
    findStrongestArguments: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return [];

      var loaiVuViec = src.loaiVuViec || 'Dân sự';
      return _strongArgumentsDB[loaiVuViec] || _strongArgumentsDB['Dân sự'];
    },

    /* 9️⃣ COURT SIMULATION - Mô phỏng phiên tòa */
    simulateTrial: function (caseId, userArgument) {
      var src = this.getCaseById(caseId);
      if (!src) return null;

      var judgeResponses = [
        { 
          type: 'question', 
          speaker: 'Thẩm phán',
          content: 'Xin luật sư cho biết căn cứ pháp lý nào chứng minh bị đơn có nghĩa vụ bồi thường trong trường hợp này?'
        },
        {
          type: 'challenge',
          speaker: 'Luật sư đối phương',
          content: 'Chúng tôi phản đối! Nguyên đơn chưa chứng minh được mối quan hệ nhân quả giữa hành vi của bị đơn và thiệt hại được yêu cầu.'
        },
        {
          type: 'question',
          speaker: 'Thẩm phán',
          content: 'Nguyên đơn có chứng cứ gì chứng minh thiệt hại thực tế đã xảy ra không?'
        }
      ];

      var aiCounterArguments = [
        'Theo điều 584 BLDS, trách nhiệm bồi thường phát sinh khi có hành vi vi phạm và thiệt hại thực tế.',
        'Bị đơn cần chứng minh mình không có lỗi hoặc thiệt hại không phải do hành vi của mình gây ra.',
        'Án lệ 14/2017/AL đã xác lập nguyên tắc về xác định thiệt hại trong trường hợp tương tự.'
      ];

      return {
        caseInfo: src,
        scenario: 'Phiên tòa sơ thẩm - Tranh luận',
        judgeResponses: judgeResponses,
        suggestedResponses: aiCounterArguments,
        tips: [
          'Luôn trích dẫn điều luật cụ thể khi trả lời',
          'Chuẩn bị sẵn chứng cứ để trình khi được yêu cầu',
          'Giữ bình tĩnh khi bị phản đối'
        ]
      };
    },

    /* 🔟 COURT STATISTICS - Thống kê tòa án */
    getCourtStatistics: function (courtId) {
      if (courtId) {
        return _courtStatsDB.find(function(c) { return c.courtId === courtId; });
      }
      return _courtStatsDB;
    },

    getJudgeStatistics: function (judgeId) {
      if (judgeId) {
        return _judgeStatsDB.find(function(j) { return j.judgeId === judgeId; });
      }
      return _judgeStatsDB;
    },

    /* 1️⃣1️⃣ CASE MANAGEMENT - Quản lý vụ việc */
    getCaseManagementData: function (caseId) {
      var src = this.getCaseById(caseId);
      if (!src) return null;

      return {
        caseInfo: src,
        documents: [
          { id: 1, name: 'Hợp đồng gốc', type: 'contract', uploadDate: src.ngayTao, status: 'verified' },
          { id: 2, name: 'Đơn khởi kiện', type: 'petition', uploadDate: this._addDays(src.ngayTao, 7), status: 'draft' },
          { id: 3, name: 'Chứng cứ #1', type: 'evidence', uploadDate: this._addDays(src.ngayTao, 5), status: 'pending' }
        ],
        deadlines: [
          { id: 1, title: 'Hạn nộp đơn khởi kiện', date: this._addDays(src.ngayTao, 30), status: 'upcoming', priority: 'high' },
          { id: 2, title: 'Hạn bổ sung chứng cứ', date: this._addDays(src.ngayTao, 45), status: 'upcoming', priority: 'medium' },
          { id: 3, title: 'Phiên hòa giải', date: this._addDays(src.ngayTao, 60), status: 'scheduled', priority: 'high' }
        ],
        courtSchedule: [
          { date: this._addDays(src.ngayTao, 60), event: 'Phiên hòa giải', court: 'TAND Quận 1', room: 'Phòng 3' },
          { date: this._addDays(src.ngayTao, 120), event: 'Phiên xét xử sơ thẩm', court: 'TAND Quận 1', room: 'Phòng 5' }
        ],
        team: [
          { name: 'Nguyễn Văn A', role: 'Luật sư chính', email: 'a@lawfirm.vn' },
          { name: 'Trần Thị B', role: 'Trợ lý pháp lý', email: 'b@lawfirm.vn' }
        ],
        notes: [
          { date: src.ngayTao, author: 'Admin', content: 'Tiếp nhận vụ việc' },
          { date: this._addDays(src.ngayTao, 3), author: 'Admin', content: 'Đã gặp khách hàng, thu thập thông tin ban đầu' }
        ]
      };
    },

    /* REFERENCE CASES MANAGEMENT */
    // Thêm án lệ vào danh sách tham khảo của vụ việc
    addReferenceCase: function(caseId, referenceId) {
      var c = this.getCaseById(caseId);
      var ref = this.getReferenceById(referenceId);
      
      if (!c || !ref) {
        return { success: false, message: 'Không tìm thấy vụ việc hoặc án lệ' };
      }

      // Kiểm tra xem án lệ đã có trong danh sách chưa
      var exists = c.banAnThamKhao.find(function(item) { return item.id === referenceId; });
      if (exists) {
        return { success: false, message: 'Án lệ này đã có trong danh sách tham khảo' };
      }

      // Thêm vao danh sách
      c.banAnThamKhao.push({
        id: referenceId,
        maSo: ref.maSo,
        tenVuViec: ref.tenVuViec,
        ngayThem: new Date().toISOString().split('T')[0],
        tyLeTuongDong: this.compareDetail(caseId, referenceId)?.comparison?.overall || 0
      });
      
      return { success: true, message: 'Đã thêm án lệ vào danh sách tham khảo' };
    },

    // Xóa án lệ khỏi danh sách tham khảo
    removeReferenceCase: function(caseId, referenceId) {
      var c = this.getCaseById(caseId);
      if (!c) {
        return { success: false, message: 'Không tìm thấy vụ việc' };
      }

      var index = c.banAnThamKhao.findIndex(function(item) { return item.id === referenceId; });
      if (index === -1) {
        return { success: false, message: 'Án lệ không có trong danh sách tham khảo' };
      }

      c.banAnThamKhao.splice(index, 1);
      return { success: true, message: 'Đã xóa án lệ khỏi danh sách tham khảo' };
    },

    // Lấy danh sách án lệ tham khảo của một vụ việc  
    getReferenceCases: function(caseId) {
      var c = this.getCaseById(caseId);
      return c ? c.banAnThamKhao : [];
    },

    /* 🔸 APPLIED LAWS MANAGEMENT - Quản lý điều luật áp dụng */
    
    // Lấy danh sách điều luật từ các án lệ tham khảo
    getLawsFromReferences: function(banAnThamKhao) {
      if (!banAnThamKhao || !banAnThamKhao.length) {
        return [];
      }

      var allLaws = [];
      var lawUsageCount = {};
      
      for (var i = 0; i < banAnThamKhao.length; i++) {
        var refCase = this.getReferenceById(banAnThamKhao[i].id);
        if (refCase && refCase.dieuLuatApDung && refCase.dieuLuatApDung.length) {
          for (var j = 0; j < refCase.dieuLuatApDung.length; j++) {
            var law = refCase.dieuLuatApDung[j];
            var lawKey, formattedLaw;
            
            // Support both string and object format
            if (typeof law === 'string') {
              // Parse string format: "Điều 142 - Bộ luật Hôn nhân và Gia đình 2014"
              var parts = law.split(' - ');
              formattedLaw = {
                id: 'law_' + refCase.id + '_' + j,
                dieuKhoan: parts[0] || law,
                vanBan: parts[1] || 'Văn bản pháp luật',
                noiDung: law // Use the full string as content for simple format
              };
              lawKey = formattedLaw.dieuKhoan + '_' + formattedLaw.vanBan;
            } else {
              // Object format
              formattedLaw = law;
              lawKey = law.dieuKhoan + '_' + law.vanBan;
            }
            
            // Count usage
            if (lawUsageCount[lawKey]) {
              lawUsageCount[lawKey].count++;
              lawUsageCount[lawKey].cases.push(refCase.maSo);
            } else {
              lawUsageCount[lawKey] = {
                law: formattedLaw,
                count: 1,
                cases: [refCase.maSo]
              };
            }
          }
        }
      }
      
      // Convert to format expected by UI
      for (var key in lawUsageCount) {
        var item = lawUsageCount[key];
        allLaws.push({
          id: item.law.id,
          code: item.law.dieuKhoan,
          name: item.law.noiDung,
          category: item.law.vanBan,
          usageCount: item.count,
          sourceCases: item.cases.join(', ')
        });
      }
      
      return allLaws;
    },

    // Thêm điều luật áp dụng vào vụ việc
    addAppliedLawToCase: function(caseId, law) {
      var c = this.getCaseById(caseId);
      if (!c) {
        return { success: false, message: 'Không tìm thấy vụ việc' };
      }

      // Khởi tạo mảng dieuLuatApDung nếu chưa có
      if (!c.dieuLuatApDung) {
        c.dieuLuatApDung = [];
      }

      // Kiểm tra xem điều luật đã có chưa (tránh trùng lặp)
      var exists = false;
      for (var i = 0; i < c.dieuLuatApDung.length; i++) {
        if (c.dieuLuatApDung[i].dieuKhoan === law.dieuKhoan && 
            c.dieuLuatApDung[i].vanBan === law.vanBan) {
          exists = true;
          break;
        }
      }

      if (exists) {
        return { success: false, message: 'Điều luật này đã có trong danh sách áp dụng' };
      }

      // Thêm điều luật mới
      var newLaw = {
        id: law.id || (Date.now() + Math.random().toString(36).substr(2, 5)),
        dieuKhoan: law.dieuKhoan,
        vanBan: law.vanBan,
        noiDung: law.noiDung,
        source: law.source || 'manual',
        caseSource: law.caseSource || null,
        ngayThem: new Date().toISOString().split('T')[0]
      };

      c.dieuLuatApDung.push(newLaw);
      return { success: true, message: 'Đã thêm điều luật áp dụng', law: newLaw };
    },

    // Xóa điều luật khỏi danh sách áp dụng
    removeAppliedLawFromCase: function(caseId, lawId) {
      var c = this.getCaseById(caseId);
      if (!c) {
        return { success: false, message: 'Không tìm thấy vụ việc' };
      }

      if (!c.dieuLuatApDung || !c.dieuLuatApDung.length) {
        return { success: false, message: 'Chưa có điều luật nào được áp dụng' };
      }

      var index = -1;
      for (var i = 0; i < c.dieuLuatApDung.length; i++) {
        if (c.dieuLuatApDung[i].id === lawId) {
          index = i;
          break;
        }
      }

      if (index === -1) {
        return { success: false, message: 'Không tìm thấy điều luật trong danh sách áp dụng' };
      }

      c.dieuLuatApDung.splice(index, 1);
      return { success: true, message: 'Đã xóa điều luật khỏi danh sách áp dụng' };
    },

    // Lấy danh sách điều luật đã áp dụng cho vụ việc
    getAppliedLaws: function(caseId) {
      var c = this.getCaseById(caseId);
      return c && c.dieuLuatApDung ? c.dieuLuatApDung : [];
    },

    /* RETRIEVAL SETTINGS – stubs (logic đã chuyển sang caserepo.js và settings.js) */
    getRetrievalSettings: function () { return null; },

    saveRetrievalSettings: function (settings) { return null; }
  };
})();
