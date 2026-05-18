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
   caserepo.js  –  Truy Xuất Kho Bản Án
   ============================================================= */

var PageCaseRepo = {

  // ── Shared retrieval settings ───────────────────────────────
  _settingsStorageKey: 'retrievalSettings',
  _currentSettings: null,
  _settingsFetchTimer: null,
  _settingsSaveTimer: null,
  _lastRenderResults: [],
  _categories: null,
  _categoryTypeLabels: null,

  // ── Feature flags ───────────────────────────────────────────
  // TODO: fetch from API – replace hardcoded value once endpoint is ready
  _highlightEnabled: true,

  // ── Mock data for Extract (keys match category slugs) ─────
  _mockExtracted: {
    summary: 'Tranh chấp hợp đồng mua bán căn hộ chung cư giữa nguyên đơn là cá nhân và bị đơn là công ty bất động sản. Nguyên đơn đã thanh toán đầy đủ nhưng bị đơn không bàn giao căn hộ đúng hạn, vi phạm điều khoản hợp đồng. Tòa sơ thẩm buộc bị đơn bàn giao và bồi thường thiệt hại.',
    facts: [
      'Nguyên đơn ký hợp đồng mua bán căn hộ số A-205 tại dự án XYZ vào ngày 15/03/2021',
      'Nguyên đơn đã thanh toán 95% giá trị hợp đồng (1.235.000.000 đồng)',
      'Hợp đồng quy định bàn giao căn hộ trước ngày 30/06/2023',
      'Bị đơn không bàn giao căn hộ đúng thời hạn, chậm trễ 14 tháng',
      'Bị đơn không thông báo nguyên nhân chậm trễ theo quy định hợp đồng'
    ],
    issue: [
      'Quan hệ hợp đồng mua bán bất động sản (hình thành trên cơ sở Hợp đồng ngày 15/03/2021)',
      'Quan hệ bồi thường thiệt hại hợp đồng do vi phạm nghĩa vụ bàn giao'
    ],
    rule: [
      'Điều 430 BLDS 2015 – Hợp đồng mua bán tài sản',
      'Điều 437 BLDS 2015 – Nghĩa vụ bàn giao tài sản',
      'Điều 360 BLDS 2015 – Trách nhiệm bồi thường thiệt hại',
      'Điều 122 Luật Nhà ở 2014 – Mua bán nhà ở hình thành trong tương lai'
    ],
    analysis: [
      'Bị đơn vi phạm nghĩa vụ bàn giao theo Điều 437 BLDS',
      'Nguyên đơn có quyền yêu cầu bồi thường theo Điều 360 BLDS'
    ],
    conclusion: 'Nguyên đơn khởi kiện yêu cầu bị đơn bàn giao căn hộ A-205 theo đúng hợp đồng, đồng thời yêu cầu bồi thường thiệt hại do chậm bàn giao bao gồm tiền phạt vi phạm 8% giá trị hợp đồng và khoản tiền thuê nhà trong thời gian chờ đợi.'
  },

  // ── Mock search results ────────────────────────────────────
  _mockPdfUrl: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/PDF1.pdf',

  _mockSearchResults: [
    {
      id: 'BAN-AN-2021-001',
      tenBanAn: 'Bản án số 45/2021/DS-ST',
      toaAn: 'TAND Quận 7, TP.HCM',
      nam: 2021,
      loai: 'Tranh chấp hợp đồng mua bán bất động sản',
      tongHop: 92,
      chiTiet: {
        tomTat: 95,
        facts: 90,
        quanHe: 88,
        dieuLuat: 95,
        liDo: 92
      },
      factsMatch: [
        { nguon: 'Nguyên đơn đã thanh toán 95% giá trị hợp đồng', dich: 'Nguyên đơn thanh toán đủ 95% theo tiến độ', phanTram: 97 },
        { nguon: 'Bị đơn không bàn giao đúng hạn, chậm trễ 14 tháng', dich: 'Bên bán chậm bàn giao 16 tháng so với hợp đồng', phanTram: 88 },
        { nguon: 'Nguyên đơn ký hợp đồng mua căn hộ số A-205', dich: 'Nguyên đơn ký hợp đồng mua căn hộ Block B dự án ABC', phanTram: 82 }
      ]
    },
    {
      id: 'BAN-AN-2022-015',
      tenBanAn: 'Bản án số 123/2022/DS-PT',
      toaAn: 'TAND Cấp cao tại TP.HCM',
      nam: 2022,
      loai: 'Tranh chấp hợp đồng mua bán bất động sản',
      tongHop: 78,
      chiTiet: {
        tomTat: 80,
        facts: 75,
        quanHe: 85,
        dieuLuat: 78,
        liDo: 72
      },
      factsMatch: [
        { nguon: 'Bị đơn không thông báo nguyên nhân chậm trễ', dich: 'Chủ đầu tư không thông báo nguyên nhân chậm bàn giao', phanTram: 91 },
        { nguon: 'Nguyên đơn đã thanh toán 95% giá trị hợp đồng', dich: 'Người mua đã hoàn tất 90% giá trị hợp đồng', phanTram: 76 },
        { nguon: 'Quan hệ bồi thường thiệt hại hợp đồng', dich: 'Yêu cầu bồi thường do vi phạm hợp đồng mua bán nhà', phanTram: 84 }
      ]
    },
    {
      id: 'BAN-AN-2020-088',
      tenBanAn: 'Bản án số 88/2020/DS-ST',
      toaAn: 'TAND Quận Bình Thạnh, TP.HCM',
      nam: 2020,
      loai: 'Tranh chấp hợp đồng mua bán nhà ở',
      tongHop: 64,
      chiTiet: {
        tomTat: 65,
        facts: 60,
        quanHe: 70,
        dieuLuat: 68,
        liDo: 58
      },
      factsMatch: [
        { nguon: 'Quan hệ hợp đồng mua bán bất động sản', dich: 'Hợp đồng mua bán nhà ở riêng lẻ', phanTram: 72 },
        { nguon: 'Bị đơn không bàn giao đúng hạn', dich: 'Bên bán trì hoãn bàn giao nhà', phanTram: 69 }
      ]
    }
  ],

  // ── Mock JSON input for quick testing ────────────────────
  _mockInputJsons: [
    {
      "id": "mock-json-1",
      "title": "Mock JSON 1",
      "payload": {
        "metadata": { "source": "demo", "version": 1 },
        "data": {
          "content": "TÒA ÁN NHÂN DÂN TỈNH AN GIANG\nBẢN ÁN 140/2019/DS-PT NGÀY 31/07/2019 VỀ TRANH CHẤP THỪA KẾ TÀI SẢN, ĐÒI QUYỀN SỬ DỤNG ĐẤT, HỢP ĐỒNG CHUYỂN NHƯỢNG QUYỀN SỬ DỤNG ĐẤT, YÊU CẦU HỦY GIẤY CHỨNG NHẬN QUYỀN SỬ DỤNG ĐẤT, BỒI THƯỜNG THIỆT HẠI TÀI SẢN\nNgày 31 tháng 7 năm 2019 tại trụ sở Tòa án nhân dân tỉnh An Giang xét xử phúc thẩm công khai vụ án dân sự thụ lý số: 118/2019/TLPT-DS ngày 03 tháng 6 năm 2019 về việc tranh chấp “thừa kế tài sản, đòi quyền sử dụng đất, hợp đồng chuyển nhượng quyền sử dụng đất, hủy giấy chứng nhận quyền sử dụng đất và bồi thường thiệt hại về tài sản”.\nDo Bản án dân sự sơ thẩm số 51/2019/DS-ST ngày 16/04/2019 và Quyết định sửa chữa bổ sung Bản án sơ thẩm số 20/2019/QĐ-SCBSBA ngày 20/5/2019 của Tòa án nhân dân huyện CP, tỉnh An Giang bị kháng cáo.\nTheo Quyết định đưa vụ án ra xét xử phúc thẩm số: 139/2019/QĐPT-DS ngày 03 tháng 6 năm 2019 giữa các đương sự:\n1. Nguyên đơn:\nQuảng cáo\n1.1 Ông Huỳnh Phước L, sinh năm 1978 (Có mặt).\n1.2 Bà Huỳnh Thị Ngọc M, sinh năm 1988.\nCùng cư trú: Tổ 16, ấp CT, xã CĐ, huyện CT, tỉnh An Giang.\n1.3 Bà Huỳnh Thị D, sinh năm 1966.\nNơi cư trú: Ấp C Hư, xã B L, huyện C Ph, tỉnh An Giang.\n1.4 Bà Huỳnh Kim L1, sinh năm 1982.\nNơi cư trú: Ấp Hòa Thạnh, xã BT 1, huyện CT, tỉnh An Giang.\nNgười đại diện hợp pháp của bà M, bà D và bà L1: Ông Phạm Thái B1, sinh năm 1971, nơi cư trú: Tổ 18, ấp Hòa Long 4, thị trấn An Châu, huyện CT, tỉnh An Giang là người đại diện theo ủy quyền theo Giấy ủy quyền ngày 29/3/2018 và ngày 09/4/2018 (Có mặt).\n2. Bị đơn:\n2.1 Bà Bùi Thị S, sinh năm 1973.\n2.2 Ông Huỳnh Phước Th (chết ngày 15/04/2014).\nNgười kế thừa quyền và nghĩa vụ tố tụng của ông Th gồm:\n2.2.1 Bà Bùi Thị S, sinh năm 1973.\n2.2.2 Cháu Huỳnh Thị Như H, sinh ngày 10/01/2004.\n2.2.3 Cháu Huỳnh Thị Kim Th1 (N), sinh ngày 22/09/2010.\nHai cháu H và Th1 do bà Bùi Thị S là người đại diện theo pháp luật.\nCùng cư trú: Ấp TL, thị trấn B C, huyện T T, tỉnh An Giang (Có mặt).\n3. Người có quyền lợi, nghĩa vụ liên quan:\n3.1 Ông Huỳnh Thanh T2 (Phước T2), sinh năm 1965 (Nguyễn Văn Tâm, sinh năm 1958) (Có mặt).\nNơi cư trú: Tổ 16, ấp B D, xã T M T, huyện C Ph, tỉnh An Giang.\n3.2 Ông Huỳnh Phước Đ, sinh năm 1973 (Có mặt).\n3.3 Bà Nguyễn Thị Th2, sinh năm 1977 (Có mặt).\nCùng cư trú: Tổ 16, ấp CT, xã CĐ, huyện CT, tỉnh An Giang.\n3.4 Ông Huỳnh Văn L2, sinh năm 1960 (Có mặt).\n3.5 Bà Trần Thị N1, sinh năm 1966 (Có mặt).\nCùng cư trú: Ấp V H, xã V Ha, huyện CT, tỉnh An Giang.\n3.6 Bà Võ Thị S1, sinh năm 1958 (Vắng mặt).\nNơi cư trú: Khóm TL, thị trấn B C, huyện T T, tỉnh An Giang.\n3.7 Ông Nguyễn Văn N2, 64 tuổi (Vắng mặt).\n3.8 Bà Nguyễn Thị H1, 62 tuổi (Vắng mặt).\nCùng cư trú: Ấp B Ph, xã B Ch, huyện C Ph, tỉnh An Giang.\n3.9 Ủy ban nhân dân huyện C Ph, tỉnh An Giang, có trụ sở tại ấp Vĩnh Th, thị trấn C D, huyện C Ph, tỉnh An Giang (Xin vắng mặt).\n3.10 Ủy ban nhân dân huyện T T, tỉnh An Giang có trụ sở tại số 152, đường Trần Hưng Đạo, thị trấn T T, huyện T T, tỉnh An Giang (Vắng mặt).\n3. Người kháng cáo: Ông Huỳnh Phước L, bà Huỳnh Thị Ngọc M, bà Huỳnh Thị D và bà Huỳnh Kim L1 là nguyên đơn trong vụ án.\nNỘI DUNG VỤ ÁN\nNguyên đơn là ông Huỳnh Phước L và bà Huỳnh Thị Ngọc M, bà Huỳnh Thị D, bà Huỳnh Kim L1 ủy quyền cho ông Phạm Thái B1 trình bày:\nCha mẹ là cụ Huỳnh Văn tr, chết năm 2001 và cụ Nguyễn Thị Ph, chết năm 2012 không lập di chúc và có 08 người con gồm: Ông Huỳnh Thanh T2 (Tâm); bà Huỳnh Thị D; ông Huỳnh Phước D (chết năm 2003 không vợ con); ông Huỳnh Phước Đ; ông Huỳnh Phước Th (chết năm 2014) có vợ con là bà Bùi Thị S, cháu Huỳnh Thị Như H, cháu Huỳnh Thị Kim Th1; ông Huỳnh Phước L; bà Huỳnh Kim L1; bà Huỳnh Thị Ngọc M. Cha, mẹ tạo lập được tài sản gồm:\n- Đất nông nghiệp diện tích 15.984m2 (đo thực tế là 17.013m2), tọa lạc tại xã B Ch, huyện C Ph theo Giấy chứng nhận quyền sử dụng đất số 00231QSDĐ/eF do Ủy ban nhân dân huyện C Ph cấp ngày 26/6/1991 cho ông tr nhưng ông Th làm giả thủ tục chuyển quyền và được Ủy ban nhân dân huyện C Ph cấp Giấy chứng nhận quyền sử dụng đất.\nĐến năm 2004, ông Th đã chuyển nhượng cho ông Huỳnh Văn L2, bà Trần Thị N1 phần đất diện tích 12.096m2 (đo đạc thực tế là 13.070m2), còn lại diện tích 3.888m2 (đo đạc thực tế là 3.943m2) ông Th làm giả thủ tục chuyển quyền và được UBND huyện C Ph cấp Giấy chứng nhận quyền sử dụng đất số CH02587 ngày 04/11/2011 cho ông Th, bà S nhưng đất do ông L, bà Th2 canh tác từ năm 2003 đến nay.\n- Diện tích 2.559,8m2 đất vườn tạp, tọa lạc thị trấn B C, huyện T T, tỉnh An Giang được UBND huyện T T cấp Giấy chứng nhận quyền sử dụng đất số 03518QSDĐ/mI ngày 08/02/2002 cho ông tr. Đến ngày 03/8/2010 ông Th tiếp tục làm giả thủ tục chuyển quyền và được UBND huyện T T cấp Giấy chứng nhận quyền sử dụng đất số CH01432 ngày 03/10/2010 cho ông Th và bà S, đất do bà S đang quản lý, sử dụng.\nCác diện tích đất trên là di sản thừa kế của cha mẹ để lại. Sau khi cha chết, chưa có sự đồng ý của tất cả anh em thì ông Th, bà S tự ý làm thủ tục S tên quyền sử dụng đất và chuyển nhượng cho người khác là không đúng quy định pháp luật.\nÔng L, bà D, bà M và bà L1 yêu cầu hủy hợp đồng chuyển nhượng quyền sử dụng đất giữa ông L2, bà N1 với ông Th, bà S; hủy Giấy chứng nhận quyền sử dụng đất số CH02977 ngày 23/7/2013 cấp cho ông L2 và bà N1 diện tích 12.096m2; hủy Giấy chứng nhận quyền sử dụng đất số CH02587 ngày 04/11/2011 cấp cho ông Th, bà S diện tích 3.888m2; hủy Giấy chứng nhận quyền sử dụng đất số CH01432mI ngày 03/8/2010 cấp cho ông Th, bà S diện tích 2.559,8m2.\nCác ông bà yêu cầu được chia làm 08 (tám) phần bằng nhau, ông L yêu cầu được hưởng thêm phần của ông D, vì có công thờ cúng. Nếu được chia, ông xin nhận đất để sử dụng, các phần hưởng của bà D, bà L1 và bà M cũng giao cho ông L thụ hưởng.\nNgoài ra bà M, bà D và bà L1 yêu cầu ông Th, bà S trả tiền hoa lợi phát sinh trên đất từ năm 2005 đến năm 2018 cho mỗi người là 2.127m2 x 4.500.000đ/năm x 14 năm = 134.000.000đ và giao cho ông L thụ hưởng.\nKhông đồng ý yêu cầu phản tố của bà S, vì sau khi ông Th chết, bà S đã gian dối, làm giả Tờ tự thuận ngày 30/10/2002 và lấy Giấy chứng nhận quyền sử dụng đất số 00231QSDĐ/eF ngày 26/6/1991 cấp cho ông tr để đứng tên là 15.984m2 (đo thực tế là 17.013m2), trong đó có phần diện tích 3.943m2.\nBị đơn là bà Bùi Thị S và người kế thừa quyền và nghĩa vụ tố tụng của ông Huỳnh Phước Th (Đã chết) là bà Bùi Thị S và cháu Huỳnh Thị Như H, cháu Huỳnh Thị Kim Th1 (do bà S là người Đ diện theo pháp luật) trình bày:\nMẹ con bà thống nhất về hàng thừa kế và tài sản thừa kế của cha mẹ để lại, không lập di chúc. Năm 2004 do nợ nần, cha bệnh nhiều năm cho đến chết nên ông Th đã chuyển nhượng cho ông L2, bà N1 diện tích 12.096m2 để trả nợ. Việc chuyển nhượng đất lúc mẹ còn sống và các anh, chị em đều biết.\nPhần đất nông nghiệp còn lại 3.888m2 và đất vườn tạp 2.559,8m2 thì mẹ và các anh, chị em đồng ý làm thủ tục để ông, bà đứng tên và đã được UBND huyện C Ph và T T cấp giấy chứng nhận quyền sử dụng đất. Đất nông nghiệp tại C Ph thì ông L và bà Th2 canh tác từ năm 2003 đến nay, đất vườn tạp tại T T do mẹ con bà quản lý.\nMặc dù, cha mẹ không để lại di chúc nhưng khi còn sống đều có nguyện vọng để lại các diện tích đất trên cho vợ chồng bà. Sau này, việc thực hiện các thủ tục S tên đều được anh, chị em thống nhất. Do đó, không đồng ý với yêu cầu của các nguyên đơn.\nNgoài ra, bà có yêu cầu phản tố, buộc ông L và bà Th2 phải giao trả lại diện tích đất nông nghiệp là 3.888m2 (đo thực tế 3.943m2), tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang.\nNgười có quyền lợi, nghĩa vụ liên quan:\nÔng Huỳnh Phước Đ và ông Huỳnh Thanh T2 trình bày: Các anh em trước đây đều được cha mẹ chia tài sản là đất nông nghiệp tọa lạc tại huyện CT, tỉnh An Giang xong. Đối với các diện tích đất đang tranh chấp là phần còn lại chưa chia nhưng do thiếu nợ lúc cha bệnh cho đến chết nên mẹ quyết định giao cho ông Th và bà S bán để trả nợ. Việc sang tên cho ông Th, bà S các diện tích đất này các ông có biết.\nViệc tranh chấp thừa kế, các ông không yêu cầu Tòa án phân chia nhưng nếu được phân chia thì phần hưởng của các ông sẽ giao lại cho bà S và các con ông Th thụ hưởng.\nBà Nguyễn Thị Thanh trình bày: Bà thống nhất theo ý kiến của chồng là ông Huỳnh Phước L đã trình bày nêu trên.\nÔng Huỳnh Văn L2 và bà Trần Thị N1 trình bày: Vào năm 2004 ông, bà mua của ông Th và bà S diện tích đất nông nghiệp là 12.096m2 (đo đạc thực tế 13.070m2) và đã nhận đất canh tác, trả đủ tiền và được cấp Giấy chứng nhận quyền sử dụng đất. Ông bà không đồng ý theo yêu cầu của các nguyên đơn.\nĐối với phần đất thừa là do quá trình sử dụng ông, bà đã san lấp phần đất lung đìa trong phạm vi đất mua, yêu cầu được tiếp tục sử dụng. Toàn bộ diện tích đất bị tranh chấp, ông bà đã cầm cố cho ông Nguyễn Văn N2 và bà Nguyễn Thị H1 nhưng không tranh chấp về hợp đồng này.\nBà Võ Thị S1 trình bày: Bà đang sử dụng một phần diện tích đất tranh chấp để bán quán (bà có tự xây cất 05 chòi lá). Nếu sau này phải di dời thì bà tự nguyện, không yêu cầu hỗ trợ hoặc bồi thường. Do điều kiện gia đình khó khăn, bà yêu cầu được vắng mặt.\nBà Nguyễn Thị H1 và ông Nguyễn Văn N2 trình bày: Ông, bà đang sử dụng phần diện tích đất nông nghiệp, tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang là do cầm cố từ ông L2 và bà N1. Do bận việc làm ăn nên ông bà yêu cầu được vắng mặt.\nỦy ban nhân dân huyện C Ph trình bày: Giấy chứng nhận quyền sử dụng đất số 00231QSDĐ/eF ngày 26/6/1991 diện tích 15.984m2 cấp cho ông tr. Sau đó chuyển nhượng lại cho ông Th là cấp đúng đối tượng, đúng trình tự, thủ tục do pháp luật quy định.\nỦy ban nhân dân huyện T T trình bày: Ngày 07/10/2010 Văn phòng Đăng ký quyền sử dụng đất chi nhánh T T tiếp nhận hồ sơ xin đăng ký thừa kế quyền sử dụng đất của ông Huỳnh Phước Th từ ông Huỳnh Văn tr, loại đất Lnk, diện tích 2.559,8m2, tờ bản đồ số 09, thửa số 13, Giấy chứng nhận quyền sử dụng đất số 03581/mI cấp ngày 08/8/2002, tọa lạc tại thị trấn B C, huyện T T.\nHồ sơ đã được chứng thực của UBND thị trấn B C nên Phòng Tài nguyên và Môi trường huyện đã trình và UBND huyện T T đã cấp Giấy chứng nhận quyền sử dụng đất số CH1432/mI ngày 03/8/2010 cho ông Th. Văn bản phân chia thừa kế kê khai thiếu người thừa kế là trách nhiệm dân sự của người được hưởng tài sản thừa kế.\nTại bản án dân sự sơ thẩm số 51/2019/DS-ST ngày 16 tháng 4 năm 2019 của Tòa án nhân dân huyện C Ph, tỉnh An Giang đã tuyên xử:\n- Chấp nhận một phần yêu cầu khởi kiện của ông Huỳnh Phước L, bà Huỳnh Thị D, Huỳnh Kim L1 và Huỳnh Thị Ngọc M về chia thừa kế quyền sử dụng đất nông nghiệp diện tích 3.888m2 (đo đạc thực tế là 3.943m2) tọa lạc tại xã B Ch, huyện C Ph và đất Lnk diện tích 2.559,8m2, tọa lạc tại thị trấn B C, huyện T T do ông Huỳnh Văn tr để lại.\nĐất nông nghiệp, mỗi kỹ phần của ông tr được chia 216m2 nhưng chia bằng giá trị, tương đương số tiền 12.528.000đ. Ông L được nhận 04 kỷ phần (ông L, bà D, L1 và M) tương đương số tiền 50.112.000đ (12.528.000đ x 04); Cháu Huỳnh Thị Như H và cháu Huỳnh Thị Kim Như (bà Bùi Thị S đại diện nhận) 04 kỷ phần (bà Ph, ông Th, Đ và T2) tương đương số tiền 50.112.000đ (12.528.000đ x 04).\nÔng L chịu trách nhiệm hoàn trả cho cháu Huỳnh Thị Như H và cháu Huỳnh Thị Kim Như (bà Bùi Thị S đại diện nhận) số tiền 50.112.000đ (Năm chục triệu một trăm mười hai ngàn đồng).\nÔng L phải hoàn trả cho bà Bùi Thị S số tiền 112.752.000đ (Một trăm mười hai triệu bảy trăm năm mươi hai ngàn đồng).\nGiao toàn bộ diện tích 3.943m2 đất nông nghiệp tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang thể hiện ở các điểm 1, 2, 3, 9 và 10 theo Bản đồ hiện trạng khu đất do Văn phòng Đăng ký quyền sử dụng đất huyện C Ph ký ngày 24/7/2014 cho ông L và bà Th2 tiếp tục sử dụng.\nĐất Lnk, mỗi kỹ phần của ông tr được chia 160m2 nhưng chia bằng giá trị, tương đương số tiền 12.800.000đ và giá trị các cây là 713.000đ, cộng chung là 13.513.000đ. Ông L được nhận 04 kỹ phần (ông L, bà D, L1 và M) tương đương số tiền 54.052.000đ (13.513.000đ x 4); cháu Huỳnh Thị Như H và H Thị Kim Như (bà Bùi Thị S đại diện nhận) 04 kỹ phần (bà Ph, ông Th, Đ, T2) tương đương số tiền 54.052.000đ (13.513.000đ x 4).\nCháu H Thị Như H và H Thị Kim Như (bà Bùi Thị S đại diện) phải hoàn trả cho ông L số tiền 54.052.000. (Năm mươi bốn triệu không trăm năm mươi hai nghìn đồng).\nGiao toàn bộ diện tích 2.559,8m2 đất Lnk tọa lạc tại thị trấn B C, huyện T T, tỉnh An Giang thể hiện ở các điểm số 1, 2, 3 và 4 theo Bản đồ hiện trạng khu đất do Văn phòng Đăng ký quyền sử dụng đất huyện T T ký ngày 06/6/2014 cho bà Bùi Thị S, cháu H Thị Như H và H Thị Kim Như (bà Bùi Thị S đại diện) tiếp tục sử dụng.\n- Không chấp nhận yêu cầu phản tố của bà S về đòi lại diện tích đất nông nghiệp 3.888m2 (đo đạc thực tế là 3.949m2) tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang.\n- Không chấp nhận yêu cầu của ông L, bà D, L1 và M đòi hủy Hợp đồng chuyển nhượng quyền sử dụng đất ký ngày 13/11/2013 giữa ông L2 và ông Th đối với diện tích đất nông nghiệp 12.096m2 (đo thực tế 13.070m2), tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang thể hiện ở các điểm số 3, 4, 6, 7, 8 và 9 theo Bản đồ hiện trạng khu đất do Văn phòng Đăng ký quyền sử dụng đất huyện CT ký ngày 24/7/2014.\nKhông chấp nhận yêu cầu đòi chia thừa kế của ông L, bà D, L1 và M đối với diện tích đất nông nghiệp 12.096m2 (đo thực tế 13.070m2), tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang thể hiện ở các điểm số 3, 4, 6, 7, 8 và 9 theo Bản đồ hiện trạng khu đất do Văn phòng Đăng ký quyền sử dụng đất huyện CT ký ngày 24/7/2014.\nGiao toàn bộ diện tích đất nông nghiệp 13.070m2 nêu trên cho ông L2 và bà N1 tiếp tục sử dụng.\nKhông chấp nhận yêu cầu khởi kiện của bà D, L1 và M đòi ông Th, bà S bồi thường mỗi người 134.000.000đ (Một trăm ba mươi bốn triệu đồng).\nKhông chấp nhận yêu cầu khởi kiện của ông L, bà D, L1 và M đòi hủy Giấy chứng nhận quyền sử dụng đất số CH 01432/mI ngày 03/8/2010 và Giấy chứng nhận quyền sử dụng đất số CH0415/eF ngày 27/7/2004 do Ủy ban nhân dân huyện T T và C Ph cấp cho ông Th, bà S và ông L2, bà N1.\nChấp nhận yêu cầu khởi kiện của ông L, bà D, L1 và M về hủy Giấy chứng nhận quyền sử dụng đất số CH 02587 ngày 04/11/2011 do Ủy ban nhân dân huyện C Ph cấp cho ông Th, bà S.\nVề chi phí giám định: Bà S phải chịu số tiền 4.050.000đ và phải hoàn trả lại cho bà D.\nVề chi phí đo đạc, định giá, xem xét thẩm định tại chỗ: Số tiền 10.482.000đ; ông L, bà D, L1, M phải chịu 5.214.000đ; bà S phải chịu 5.214.000đ và phải hoàn trả lại cho ông L.\nVề án phí dân sự sơ thẩm:\nÔng L phải chịu 1.900.000đ, khấu trừ số tiền 1.300.000đ tạm ứng án phí do ông L nộp theo Biên lai thu số 0481 ngày 18/12/2013 của Chi cục Thi hành án dân sự huyện C Ph, ông L còn phải nộp 600.000đ.\nBà L1 phải chịu 8.600.000đ, khấu trừ số tiền 1.300.000đ tạm ứng án phí nộp theo Biên lai thu số 0482 ngày 18/12/2013 và số tiền 3.350.000đ tạm ứng án phí nộp theo Biên lai thu số 00002218 ngày 10/5/2018 của Chi cục Thi hành án dân sự huyện C Ph, bà L1 còn phải nộp 3.950.000đ.\nBà D phải chịu 8.600.000đ, khấu trừ số tiền 1.300.000đ tạm ứng án phí nộp theo Biên lai thu số 0483 ngày 18/12/2013 và số tiền 1.700.000đ tạm ứng án phí nộp theo Biên lai thu số 00002218 ngày 10/5/2018 của Chi cục Thi hành án dân sự huyện C Ph, bà D còn phải nộp 5.600.000đ.\nBà M phải chịu 8.600.000đ, khấu trừ số tiền 1.300.000đ tạm ứng án phí nộp theo Biên lai thu số 0480 ngày 18/12/2013 và số tiền 1.700.000đ tạm ứng án phí nộp theo Biên lai thu số 00002219 ngày 10/5/2018 của Chi cục Thi hành án dân sự huyện C Ph, bà M còn phải nộp 5.600.000đ.\nBà S và cháu Như H, Kim Như được miễn án phí. Bà S được nhận lại 5.800.000đ tạm ứng án phí nộp theo Biên lai thu số 0010465 ngày 07/01/2019 của Chi cục Thi hành án dân sự huyện C Ph.\nNgoài ra, án sơ thẩm còn tuyên quyền kháng cáo và thi hành án.\nSau khi xét xử sơ thẩm, ngày 24 tháng 4 năm 2019 ông H Phước L và bà H Thị Ngọc M, bà H Thị D, bà H Kim L1 ủy quyền cho ông Phạm Thái B1 nộp Đơn kháng cáo toàn bộ Bản án dân sự sơ thẩm số 51/2019/DS-ST ngày 16/4/2019 của Tòa án nhân dân huyện C Ph.\nCác đương sự khác trong vụ án không kháng cáo và Viện kiểm sát không kháng nghị.\nĐại diện Viện Kiểm sát nhân dân tỉnh An Giang tham gia phiên tòa và phát biểu ý kiến: Tại giai đoạn phúc thẩm những người tiến hành tố tụng và tham gia tố tụng đã thực hiện đúng các quy định của Bộ luật Tố tụng dân sự và tuân thủ đúng pháp luật trong quá trình giải quyết vụ án. Tại phiên tòa, Hội đồng xét xử đã thực hiện đúng các quy định về phiên tòa phúc thẩm, đảm bảo đúng nguyên tắc xét xử, thành phần HĐXX, thư ký phiên tòa và thủ tục phiên tòa theo quy định của Bộ luật Tố tụng dân sự.\nĐề nghị Hội đồng xét xử phúc thẩm căn cứ khoản 2 Điều 308 Bộ luật tố tụng dân sự năm 2015, phúc xử: Không chấp nhận kháng cáo của ông H Phước L, ông Phạm Thái B1 (đại diện theo ủy quyền của bà H Thị D, H Kim L1, H Thị Ngọc M). Sửa một phần Bản án dân sự sơ thẩm số 51/2019/DS-ST ngày 16/4/2019 Tòa án nhân dân huyện C Ph về giá trị kỷ phần thừa kế và án phí dân sự sơ thẩm. Các phần còn lại của án sơ thẩm giữ nguyên.\nNHẬN ĐỊNH CỦA TÒA ÁN\n[1] Về thủ tục tố tụng: Ông H Phước L và bà H Thị Ngọc M, bà H Thị D, bà H Kim L1 ủy quyền cho ông Phạm Thái B1 kháng cáo và nộp tiền tạm ứng án phí phúc thẩm trong hạn luật định nên đủ cơ sở pháp lý để xem xét yêu cầu kháng cáo của các ông bà theo trình tự phúc thẩm.\nỦy ban nhân dân huyện T T đã được Tòa án triệu tập hợp lệ lần thứ hai mà vẫn vắng mặt không có lý do. Bà Võ Thị S1, ông Nguyễn Văn N2, bà Nguyễn Thị H1, Ủy ban nhân dân huyện C Ph có yêu cầu được vắng mặt tại phiên tòa. Căn cứ khoản 3 Điều 296 Bộ luật tố tụng năm 2015, Tòa án tiến hành xét xử vụ án vắng mặt đối với các đương sự.\n[2] Tại phiên tòa phúc thẩm, ông H Phước L và bà H Thị Ngọc M, bà H Thị D, bà H Kim L1 ủy quyền cho ông Phạm Thái B1 là nguyên đơn giữ nguyên yêu cầu khởi kiện và yêu cầu kháng cáo để kháng cáo toàn bộ Bản án dân sự sơ thẩm số 51/2019/DS-ST ngày 16 tháng 4 năm 2019 của Tòa án nhân dân huyện C Ph yêu cầu Tòa án cấp phúc thẩm xem xét đối với phần đất diện tích 15.984m2 và phần đất diện tích 2.559,8m2 là di sản thừa kế của cụ tr và cụ Ph. Xét kháng cáo của ông L, bà M, bà D và bà L1, Hội đồng xét xử cấp phúc thẩm nhận định từng vấn đề cụ thể như sau:\n[3] Về hàng thừa kế thứ nhất của cụ H Văn tr, chết năm 2001 và cụ Nguyễn Thị Ph, chết năm 2012 có 08 người con gồm: Ông H Thanh T2 (Tâm), bà Huỳnh Thị D, ông H Phước Đ, ông H Phước Th (chết 2014 có vợ con là bà Bùi Thị S, cháu Huỳnh Thị Như H, cháu Huỳnh Thị Kim Th1), ông Huỳnh Phước L, bà Huỳnh Kim L1, bà Hhuỳnh Thị Ngọc M và ông Huỳnh Phước D (chết 2003 không có vợ con). Cụ tr và cụ Ph không để lại di chúc nên di sản thừa kế được chia theo pháp luật.\n[4] Về thời hiệu khởi kiện, cụ H Văn tr, chết năm 2001 và cụ Nguyễn Thị Ph, chết năm 2012 nhưng ông L, bà M, bà D và bà L1 nộp Đơn khởi kiện ngày 16/9/2013. Căn cứ vào Điều 623 Bộ luật dân sự năm 2015 thì thời hiệu khởi kiện vẫn còn.\n[5] Về nguồn gốc phần đất diện tích 15.984m2 (đo thực tế là 17.013m2), tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang là của cụ tr và cụ Ph để lại theo Giấy chứng nhận quyền sử dụng đất số 00231 QSDĐ/eF ngày 26/6/1991 cấp cho cụ tr. Sau khi cụ tr chết, cụ Ph và các con lập Tờ thuận phân ngày 30/10/2002 có xác nhận của UBND xã B Ch ngày 01/11/2002 giao cho ông Th phần đất diện tích 15.984m2 và đã được UBND huyện C Ph cấp Giấy chứng nhận quyền sử dụng đất số 00231 QSDĐ/eF ngày 10/12/2002. Đến ngày 13/11/2003 ông Th chuyển nhượng cho ông L2, bà N1 phần đất diện tích 12.096m2 (đo đạc thực tế là 13.070m2) hai bên đã giao nhận đủ tiền, giao đất ông L2, bà N1 canh tác và đã được Ủy ban nhân dân huyện C Ph cấp Giấy chứng nhận quyền sử dụng đất số 04150 QSDĐ/eF ngày 27/7/2004 và xin cấp đổi theo Giấy chứng nhận quyền sử dụng đất quyền sở hữu nhà ở và tài sản khác gắn liền với đất số CH02977 ngày 23/7/2013. Tại Tờ trình khiếu nại ngày 08/12/2013 ông L xác định cụ Ph, ông Th sẽ chuyển nhượng đất cho người khác và ông chỉ xin nhận lại 05 công cho ông và ông D, thời điểm chuyển nhượng đất cho ông L2, bà N1 cha mẹ đã nợ Ngân hàng nông nghiệp và phát triển nông thôn chi nhánh C Ph số tiền 15.000.000đ, ông L là người sống cùng với cha mẹ và nuôi dưỡng cha mẹ nhưng lời khai của bà D, bà M và bà L1 ngày 23/7/2014 lại khẳng định cha mẹ sống với ông Th. Ông T2, ông Đ trình bày cha mẹ sống với ông Th và cụ Ph, ông Th chuyển nhượng phần đất này để lấy tiền trả nợ và lo điều trị bệnh cho cụ tr. Như vậy, có cơ sở để xác định cụ Ph và các con cụ Ph đều đồng ý để ông Th chuyển nhượng phần đất diện tích 12.096m2 cho ông L2, bà N1 và khi chuyển nhượng các con của cụ Ph đều biết nhưng không có ý kiến phản đối gì, số tiền chuyển nhượng đất dùng để trả nợ do cụ tr, cụ Phận thiếu và điều trị bệnh cho cụ tr. Do đó, Tòa án cấp sơ thẩm đã không chấp nhận yêu cầu khởi kiện của ông L, bà D, bà M và bà L1 yêu cầu được chia di sản thừa kế phần đất diện tích 12.096m2 (đo đạc thực tế là 13.070m2). Không chấp nhận yêu cầu hủy Hợp đồng chuyển nhượng quyền sử dụng đất ngày 13/11/2003 giữa ông L2 với ông Th và hủy Giấy chứng nhận quyền sử dụng đất đã cấp cho ông L2, bà N1 là có căn cứ, phù hợp với Án lệ số 16/2017/AL được Hội đồng Thẩm phán Tòa án nhân dân tối cao thông qua ngày 14/12/2017.\n[6] Đối với phần đất còn lại diện tích 3.888m2 cụ Ph đã giao cho ông Th, bà S và đã được UBND huyện C Ph cấp Giấy chứng nhận quyền sử dụng đất quyền sở hữu nhà ở và tài sản khác gắn liền với đất số CH02587 ngày 04/11/2011 nhưng đất do ông L, bà Th2 canh tác từ năm 2003 đến nay. Ông L, bà M, bà D và bà L1 yêu cầu được chia di sản thừa kế theo quy định của pháp luật. Xét thấy, phần đất diện tích 3.888m2 là tài sản chung của cụ tr và cụ Ph mỗi người ½ diện tích 1.944m2 trị giá 58.000đ/m2 bằng 112.752.000đ. Phần của cụ Ph đã được định đoạt giao cho ông Th, bà S trước khi chết nên di sản của cụ Ph không còn. Phần di sản của cụ tr trị giá 112.752.000đ được chia theo pháp luật cho 9 người gồm bà Ph, bà L1, bà M, bà D, ông Th, ông T2, ông L, ông Đ, ông D mỗi người một kỷ phần trị giá 12.528.000đ là đúng quy định của pháp luật. Tuy nhiên, phần của ông D (Đã chết không có vợ con) cấp sơ thẩm đã nhận định chia cho 8 người đồng hàng thừa kế nhưng lại không chia là chưa chính xác, do đó giá trị mỗi kỹ phần các đồng thừa kế được hưởng cũng chưa chính xác. Như vậy, di sản thừa kế của cụ tr được chia cho bà Ph, bà L1, bà M, bà D, ông Th, ông T2, ông L, ông Đ mỗi người được chia một kỷ phần có giá trị 14.094.000đ. Hiện nay ông L đang quản lý, sử dụng đất nên giao cho ông L được tiếp tục quản lý, sử dụng và hủy Giấy chứng nhận quyền sử dụng đất số CH02587 ngày 04/11/2011 cấp cho ông Th, bà S. Ông L được chia 04 suất thừa kế (Gồm ông L, bà D, bà L1, bà M) trị giá 56.376.000đ. Ông L có nghĩa vụ giao lại cho cháu H, cháu Th1 (Do bà S đại diện nhận) 04 suất thừa kế (Gồm cụ Ph, ông Th, ông Đ, ông T2) trị giá 56.376.000đ và ông L phải giao phần của cụ Ph cho bà S, cháu H, cháu Th1 trước khi chết trị giá 112.752.000đ, tổng cộng: 169.128.000đ.\nĐối với phần đất diện tích 3.888m2 nhưng đo đạc thực tế có diện 3.943m2 là thừa 55m2, quá trình sử dụng đất ông L đã có công tu bổ, cải tạo làm tăng giá trị và diện tích nên giao cho ông L tiếp tục sử dụng là phù hợp với các quy định của pháp luật.\n[7] Đối với phần đất diện tích 2.559,8m2 thì trên đất có cất mái trại bán quán và có trồng một số cây tạp, thửa đất số 15, tờ bản đồ số 9, mục đích sử dụng đất trồng cây lâu năm, tọa lạc thị trấn B C, huyện T T, tỉnh An Giang đã được cấp Giấy chứng nhận quyền sử dụng đất số 03518 QSDĐ/mI ngày 08/02/2002 cho cụ tr. Sau khi cụ tr chết, cụ Ph đã giao đất cho ông Th, bà S sử dụng và đã được UBND huyện T T cấp Giấy chứng nhận quyền sử dụng đất quyền sở hữu nhà ở và tài sản khác gắn liền với đất số CH01432mI ngày 03/8/2010. Xét thấy, phần đất này là tài sản chung của cụ tr và cụ Ph mỗi người ½ diện tích 1.279,9m2 trị giá 80.000đ/m2 bằng 102.392.000đ. Phần của cụ Ph đã được định đoạt giao cho ông Th, bà S trước khi chết nên di sản của cụ Ph không còn. Phần di sản của cụ tr trị giá (đất 102.392.000đ và cây trồng 5.700.000đ) 108.092.000đ được chia theo pháp luật cho 08 người gồm cụ Ph, bà L1, bà M, bà D, ông Th, ông T2, ông L, ông Đ mỗi người một kỷ phần có giá trị 13.511.500đ. Ông L yêu cầu được nhận đất sử dụng và hoàn giá trị cho các thừa kế khác nhưng hiện nay đất do bà S cùng các con đã sử dụng ổn định nên cần giao cho bà S, cháu H, cháu Th1 tiếp tục quản lý sử dụng đất và các cây trồng trên đất. Bà S, cháu H, cháu Th1 được nhận ½ giá trị của cụ Ph cho trước khi chết và cháu H, cháu Như được nhận 04 kỷ phần (Gồm cụ Ph, ông Th, ông T2, ông Đ) trị giá 54.046.000đ. Bà S, cháu H, cháu Th1 phải giao lại cho ông L 04 kỷ phần (Gồm ông L, bà L1, bà M và bà D) trị giá 54.046.000đ.\n[8] Về yêu cầu bồi thường thiệt hại của bà M, bà D, bà L1 yêu cầu bà S và ông Th (Đã chết) có người kế thừa quyền và nghĩa vụ tố tụng là bà S, cháu H, cháu Th1 trả tiền hoa lợi phát sinh trên phần đất diện tích 2.127m2 từ năm 2005 đến năm 2018 là 14 năm cho mỗi người trị giá 134.000.000đ nhưng bà S không đồng ý và các ông bà không cung cấp được chứng cứ mới để chứng minh cho yêu cầu kháng cáo của mình nên không có cơ sở để chấp nhận yêu cầu kháng cáo của bà M, bà D, bà L1.\nCác phần khác của bản án không có kháng cáo, kháng nghị nên được giữ nguyên.\nTừ những nhận định trên, Hội đồng xét xử cấp phúc thẩm không chấp nhận yêu cầu kháng cáo của ông L, bà M, bà D và bà L1. Sửa Bản án dân sự sơ thẩm số 51/2019/DS-ST ngày 16 tháng 4 năm 2019 của Tòa án nhân dân huyện C Ph như đã nhận định trên và ý kiến đề xuất của đại diện Viện kiểm sát nhân dân tỉnh An Giang tại phiên tòa.\n[9] Về án phí: Do sửa bản án sơ thẩm nên ông L, bà M, bà D và bà L1 không phải nộp án phí dân sự phúc thẩm, các ông bà được nhận lại tiền tạm ứng án phí đã nộp.\nÁn sơ thẩm buộc ông L phải nộp 1.900.000đ và bà L1, bà D, bà M mỗi người phải nộp 8.600.000đ án phí dân sư sơ thẩm và không buộc các đương sự phải nộp án phí đối với yêu cầu hủy Hợp đồng chuyển nhượng quyền sử dụng đất giữa ông Th, bà S với ông L2, bà N1 là chưa chính xác. Tuy nhiên các đương sự có Đơn xin miễn giảm án phí có xác nhận của chính quyền địa phương hoàn cảnh khó khăn nên Hội đồng xét xử thống nhất miễn án phí cho các đương sự về yêu cầu không được chấp nhận nên cần sửa bản án về án phí như sau:\nÔng L phải nộp (110.422.000đ x 5%) 5.521.000đ án phí dân sự sơ thẩm. Án phí được khấu trừ vào số tiền 1.600.000đ tiền tạm ứng án phí đã nộp theo các Biên lai thu tạm ứng án phí, lệ phí tòa án số: 0481 ngày 18/12/2013 và số 0001388 ngày 24/4/2019 của Chi cục Thi hành án dân sự huyện C Ph nên ông L phải nộp thêm số tiền 3.921.000đ.\nBà D được nhận lại 3.300.000đ tiền tạm ứng án phí đã nộp theo các Biên lai thu tạm ứng án phí, lệ phí tòa án số: 0483 ngày 18/12/2013, số: 00002218 ngày 10/5/2018 và số: 001389 ngày 24/4/2019 của Chi cục Thi hành án dân sự huyện C Ph.\nBà L1 được nhận lại 4.950.000đ tiền tạm ứng án phí nộp theo các Biên lai thu tạm ứng án phí, lệ phí tòa án số: 0482 ngày 18/12/2013, số: 00002218 ngày 10/5/2018 và số: 0001391 ngày 24/4/2019 của Chi cục Thi hành án dân sự huyện C Ph.\nBà M được nhận lại 3.300.000đ tạm ứng án phí nộp theo các Biên lai thu tạm ứng án phí, lệ phí tòa án số: 0480 ngày 18/12/2013, số: 00002219 ngày 10/5/2018 và số: 0001390 ngày 24/4/2019 của Chi cục Thi hành án dân sự huyện C Ph.\nVì các lẽ trên,\nQUYẾT ĐỊNH\n1. Căn cứ vào khoản 2 Điều 308 Bộ luật Tố tụng dân sự năm 2015; Điều 674, Điều 675, Điều 676, Điều 677 Bộ luật Dân sự năm 2005; Điều 166, Điều 203 Luật đất đai năm 2013; khoản 4, 5, 7 Điều 27, khoản 2 Điều 30 Pháp lệnh số 10/2009/PL-UBTVQH12 ngày 27/02/2009 của Ủy ban Thường vụ Quốc hội về án phí, lệ phí Tòa án.\n2. Không chấp nhận yêu cầu kháng cáo của ông H Phước L, bà H Thị Ngọc M, bà H Thị D và H Kim L1. Sửa Bản án dân sự sơ thẩm số 51/2019/DS- ST ngày 16 tháng 4 năm 2017 của Tòa án nhân dân huyện C Ph, tỉnh An Giang.\n3. Về hàng thừa kế thứ nhất của cụ H Văn tr, chết năm 2001 và cụ Nguyễn Thị Ph, chết năm 2012 có 08 người con gồm: Ông H Thanh T2 (Tâm), bà H Thị D, ông H Phước D (chết năm 2003 không có vợ con), ông H Phước Đ, ông H Phước Th (chết năm 2014 có vợ con là bà Bùi Thị S, cháu H Thị Như H và cháu H Thị Kim Th1), ông H Phước L, bà H Kim L1 và bà H Thị Ngọc M.\n4. Di sản thừa kế của cụ Huỳnh Văn tr, chết năm 2001 để lại gồm có ½ phần đất diện tích 3.888m2, thửa đất số 1086, tờ bản đồ số 3, mục đích sử dụng đất chuyên trồng lúa nước, tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang và phần đất diện tích 2.559,8m2, thửa đất số 15, tờ bản đồ số 9, mục đích sử dụng đất trồng cây lâu năm khác, tọa lạc tại thị trấn B C, huyện T T, tỉnh An Giang cùng các cây trồng trên đất.\n5. Ông H Phước L được tiếp tục quản lý, sử dụng phần đất diện tích 3.888m2 (đo đạc thực tế là 3.943m2), thửa đất số 1086, tờ bản đồ số 3, mục đích sử dụng đất chuyên trồng lúa nước, tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang.\n6. Ông H Phước L phải có nghĩa vụ liên hệ đến các cơ quan có thẩm quyền để đăng ký cấp Giấy chứng nhận quyền sử dụng đất theo quy định của pháp luật.\n5. Ông H Phước L được tiếp tục sở hữu 04 suất thừa kế (Gồm ông H Phước L, bà H Thị D, bà H Kim L1 và bà H Thị Ngọc M) trị giá 56.376.000đ (Năm mươi sáu triệu ba trăm bảy mươi sáu nghìn đồng).\n7. Ông Huỳnh Phước L có nghĩa vụ giao lại cho cháu Huỳnh Thị Như H và cháu Huỳnh Thị Kim Th1 (Do bà Bùi Thị S đại diện nhận) 04 suất thừa kế (Gồm cụ Nguyễn Thị Ph, ông Huỳnh Phước Th, ông Huỳnh Phước Đ, ông Huỳnh Thanh T2) trị giá 56.376.000đ (Năm mươi sáu triệu ba trăm bảy mươi sáu nghìn đồng).\n8. Ông Huỳnh Phước L có nghĩa vụ giao lại cho bà Bùi Thị S và cháu Huỳnh Thị Như H, cháu Huỳnh Thị Kim Th1 (do bà Bùi Thị S đại diện nhận) số tiền 112.752.000đ (Một trăm mười hai triệu bảy trăm năm mươi hai nghìn đồng).\n9. Bà Bùi Thị S, cháu Huỳnh Thị Như H, cháu Huỳnh Thị Kim Th1 được tiếp tục quản lý, sử dụng phần đất diện tích 2.559,8m2, thửa đất số 15, tờ bản đồ số 9, mục đích sử dụng đất trồng cây lâu năm khác, tọa lạc tại thị trấn B C, huyện T T, tỉnh An Giang và các cây trồng trên đất. Đất đã được UBND huyện T T cấp Giấy chứng nhận quyền sử dụng đất quyền sở hữu nhà ở và tài sản khác gắn liền với đất số CH1432/mI ngày 03/8/2010 cho ông H Phước Th và bà Bùi Thị S.\n10. Cháu Huỳnh Thị Như H và cháu Huỳnh Thị Kim Th1 (do bà Bùi Thị S đại diện) được tiếp tục sở hữu 04 kỷ phần (Gồm cụ Nguyễn Thị Ph, ông H Phước Th, ông H Phước Đ, ông Huỳnh Thanh T2) trị giá 54.046.000đ (Năm mươi bốn triệu không trăm bốn mươi sáu nghìn đồng).\n11. Bà Bùi Thị S, cháu Huỳnh Thị Như H, cháu Huỳnh Thị Kim Th1 (Do bà Bùi Thị S đại diện) phải giao lại cho ông Huỳnh Phước L 04 kỷ phần (Gồm ông Huỳnh Phước L, bà Huỳnh Thị D, bà Huỳnh Kim L1 và bà Huỳnh Thị Ngọc M) trị giá 54.046.000đ (Năm mươi bốn triệu không trăm bốn mươi sáu nghìn đồng).\n12. Không chấp nhận yêu cầu khởi kiện của ông Huỳnh Phước L, bà Huỳnh Thị D, bà Huỳnh Kim L1 và bà Huỳnh Thị Ngọc M yêu cầu được chia di sản thừa kế đối với phần đất diện tích 12.096m2 (đo thực tế 13.070m2), tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang.\n13. Không chấp nhận yêu cầu phản tố của bà Bùi Thị S yêu cầu ông Huỳnh Phước L và bà Nguyễn Thị Th2 phải trả lại phần đất diện tích 3.888m2 (đo đạc thực tế là 3.949m2), tọa lạc tại xã B Ch, huyện C Ph, tỉnh An Giang.\n14. Không chấp nhận yêu cầu khởi kiện của bà H Thị D, bà H Kim L1 và bà H Thị Ngọc M yêu cầu bà Bùi Thị S, cháu H Thị Như H, cháu H Thị Kim Th1 (Do bà Bùi Thị S đại diện) bồi thường thiệt hại cho mỗi người số tiền 134.000.000đ (Một trăm ba mươi bốn triệu đồng).\n15. Không chấp nhận yêu cầu của ông H Phước L, bà H Thị D, bà H Kim L1 và bà H Thị Ngọc M yêu cầu hủy Hợp đồng chuyển nhượng quyền sử dụng đất ngày 13/11/2013 giữa ông H Phước Th và ông H Văn L2.\n16. Không chấp nhận yêu cầu khởi kiện của ông H Phước L, bà H Thị D, bà H Kim L1 và bà H Thị Ngọc M yêu cầu hủy Giấy chứng nhận quyền sử dụng đất quyền sở hữu nhà ở và tài sản khác gắn liền với đất số CH 01432/mI ngày 03/8/2010 cấp cho ông H Phước Th, bà Bùi Thị S và Giấy chứng nhận quyền sử dụng đất quyền sở hữu nhà ở và tài sản khác gắn liền với đất số CH02977 ngày 23/7/2013 cấp ông H Văn L2, bà Trần Thị N1.\n17. Chấp nhận yêu cầu khởi kiện của ông H Phước L, bà H Thị D, bà H Kim L1 và bà H Thị Ngọc M. Hủy Giấy chứng nhận quyền sử dụng đất quyền sở hữu nhà ở và tài sản khác gắn liền với đất số CH02587 ngày 04/11/2011 cấp cho ông H Phước Th, bà Bùi Thị S.\n18. Về chi phí tố tụng:\n18.1. Bà Bùi Thị S phải trả lại cho bà H Thị D số tiền 4.050.000đ (Bốn triệu không trăm năm mươi nghìn đồng) chi phí giám định.\n18.2. Ông H Phước L, bà H Kim L1, bà H Thị Ngọc M, bà H Thị D phải nộp 5.214.000đ chi phí đo đạc, định giá, thẩm định tại chỗ được khấu trừ vào tiền tạm ứng đã nộp.\n18.3. Bà H Thị S phải giao lại cho ông H Phước L số tiền 5.214.000đ (Năm triệu hai trăm mười bốn nghìn đồng) chi phí đo đạc, định giá, thẩm định tại chỗ.\n19. Về án phí:\n19.1 Ông H Phước L phải nộp 5.521.000đ án phí dân sự sơ thẩm. Án phí được khấu trừ vào số tiền 1.600.000đ tiền tạm ứng án phí đã nộp theo các Biên lai thu tạm ứng án phí, lệ phí tòa án số: 0481 ngày 18/12/2013 và số 0001388 ngày 24/4/2019 của Chi cục Thi hành án dân sự huyện C Ph nên ông L phải nộp thêm số tiền 3.921.000đ (Ba triệu chín trăm hai mươi một nghìn đồng).\n19.2 Bà Huỳnh Thị D được nhận lại 3.300.000đ (Ba triệu ba trăm nghìn đồng) tiền tạm ứng án phí đã nộp theo các Biên lai thu tạm ứng án phí, lệ phí tòa án số: 0483 ngày 18/12/2013, số: 00002218 ngày 10/5/2018 và số: 001389 ngày 24/4/2019 của Chi cục Thi hành án dân sự huyện C Ph.\n19.3 Bà Huỳnh Kim L1 được nhận lại 4.950.000đ (Bốn triệu chín trăm năm mươi nghìn đồng) tiền tạm ứng án phí nộp theo các Biên lai thu tạm ứng án phí, lệ phí tòa án số: 0482 ngày 18/12/2013, số: 00002218 ngày 10/5/2018 và số: 0001391 ngày 24/4/2019 của Chi cục Thi hành án dân sự huyện C Ph.\n19.4 Bà Huỳnh Thị Ngọc M được nhận lại 3.300.000đ (Ba triệu ba trăm nghìn đồng) tiền tạm ứng án phí đã nộp theo các Biên lai thu tạm ứng án phí, lệ phí tòa án số: 0480 ngày 18/12/2013, số: 00002219 ngày 10/5/2018 và số: 0001390 ngày 24/4/2019 của Chi cục Thi hành án dân sự huyện C Ph.\n19.5 Bà Huỳnh Thị S, cháu Huỳnh Thị Như H, cháu Huỳnh Thị Kim Th1 được miễn án phí dân sự sơ thẩm. Bà H Thị S được nhận lại 5.800.000đ (Năm triệu tám trăm nghìn đồng) tiền tạm ứng án phí đã nộp theo Biên lai thu tạm ứng án phí, lệ phí tòa án số 0010465 ngày 07/01/2019 của Chi cục Thi hành án dân sự huyện C Ph.\nKể từ ngày bên được thi hành án có đơn yêu cầu thi hành án, nếu bên phải thi hành án không thi hành đầy đủ khoản tiền nêu trên thì còn phải chịu lãi phát sinh do chậm thực hiện nghĩa vụ theo lãi suất quy định tại khoản 2 Điều 468 Bộ luật Dân sự năm 2015 tương ứng với số tiền và thời gian chưa thi hành án.\nTrường hợp bản án được thi hành theo quy định tại Điều 2 Luật Thi hành án dân sự thì người được thi hành án dân sự, người phải thi hành án dân sự có quyền thỏa thuận thi hành án, quyền yêu cầu thi hành án, tự nguyện thi hành án hoặc bị cưỡng chế thi hành án theo quy định tại các Điều 6, 7 và 9 Luật Thi hành án dân sự; thời hiệu thi hành án được thực hiện theo quy định tại Điều 30 Luật Thi hành án dân sự.\nBản án phúc thẩm có hiệu lực pháp luật kể từ ngày tuyên án."
        }
      }
    },
    {
      "id": "mock-json-2",
      "title": "Mock JSON 2",
      "payload": {
        "metadata": { "source": "demo", "version": 1 },
        "data": {
          "content": "Bản án số 24/2019/HNGĐ-PT ngày 15/10/2019 của Tòa án nhân\ndân tỉnh Bình Phước\nTÒA ÁN NHÂN DÂN TỈNH BÌNH PHƯỚC\nBẢN ÁN 24/2019/HNGĐ-PT NGÀY 15/10/2019 VỀ LY HÔN, TRANH CHẤP NUÔI CON VÀ CHIA TÀI SẢN KHI LY HÔN\nNgày 15 tháng 10 năm 2019, tại Phòng xét xử C - Tòa án nhân dân tỉnh Bình Phước mở phiên tòa xét xử phúc thẩm công khai vụ án hôn nhân gia đình thụ lý 20/2019/TLPT-HNGĐ ngày 18 tháng 6 năm 2019 về “Ly hôn, tranh chấp về nuôi con và chia tài sản khi ly hôn”. Do Bản án số 11/2019/HNGĐ-ST ngày 18/04/2019 của Tòa án nhân dân huyện Đ bị kháng cáo.\nTheo Quyết định đưa vụ án ra xét xử phúc thẩm số 25/2019/QĐ-PT ngày 05/7/2019, giữa các đương sự:\n* Nguyên đơn: Bà Nguyễn Thị Minh T, sinh năm 1976 (có mặt)\n* Bị đơn: Ông Hoàng Phước T, sinh năm 1974, địa chỉ: tổ 37, Kp B, thị trấn T, huyện Đ, tỉnh Bình Phước (có mặt).\nQuảng cáo\n* Người có quyền lợi, nghĩa vụ liên quan:\n1. Bà Nguyễn Thị N, sinh năm 1942, địa chỉ: tổ 37, Kp B, thị trấn T, huyện Đ, tỉnh Bình Phước (có mặt).\nĐại diện theo uỷ quyền của bà N tại cấp sơ thẩm: Bà Lê Thị L, sinh năm 1960, trú tại: khu phố P, phường H, TX.B, tỉnh Bình Phước.\n2. Phòng giao dịch Ngân hàng chính sách - Xã hội huyện Đ\nNgười đại diện theo ủy quyền: Bà Nguyễn Thị Thu S - Giám đốc (Theo văn bản ủy quyền số 203/NHCS-UQ ngày 10/4/2019, xin vắng)\n3. Ông Nguyễn X, sinh năm 1953, địa chỉ: Khu phố T 2, P.T, thành phố Đ, tỉnh Bình Phước (xin vắng).\n4. Chị Bùi Thị Kim C, sinh năm 1973, địa chỉ: Kp T, thị trấn T, huyện Đ, tỉnh Bình Phước (xin vắng).\n5. Ông Nguyễn Viết T, sinh năm 1979, địa chỉ: Kp T 2, phường T, thị xã Đ, tỉnh Bình Phước (xin vắng).\n6. Ông Hoàng Phước A, sinh năm 1971, địa chỉ: số 81, đường ĐT 741, khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước (xin vắng).\n7. Ông Hoàng Phước V, sinh năm 1967, địa chỉ: khu Đ, thị trấn Đ, huyện B, tỉnh Bình Phước (xin vắng).\n8. Chị Nguyễn Thị Diễm C, sinh năm 1983, địa chỉ: số nhà 51, phố Chợ H, phường H, Quận D, thành phố Hải Phòng (xin vắng).\n* Người kháng cáo: Bị đơn ông T và người liên quan bà N.\n* Người kháng nghị: Viện trưởng Viện kiểm sát nhân dân huyện Đ.\nNỘI DUNG VỤ ÁN\nTheo đơn khởi kiện và các tài liệu có trong hồ sơ vụ án, nguyên đơn bà Nguyễn Thị Minh T trình bày:\nBà Nguyễn Thị Minh T và ông Hoàng Phước T trước đây là vợ chồng nhưng đã ly hôn theo nội dung Bản án số 52/2017/HNGĐ-ST ngày 16/11/2017 của Tòa án nhân dân huyện Đ, tỉnh Bình Phước. Do bản án sơ thẩm bị hủy về phần tài sản và các đương sự không tự thỏa thuận được việc phân chia tài sản nên nay bà Nguyễn Thị Minh T xác định tài sản chung và các khoản nợ chung trong thời kỳ hôn nhân giữa bà và ông Hoàng Phước T, gồm:\n- Mảnh đất thứ nhất có diện tích 15.749m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước; đất có giấy chứng nhận quyền sử dụng đất mang tên Nguyễn Thị Minh T và Hoàng Phước T số cấp giấy chứng nhận quyền sử dụng đất 464/1265/QĐUB cấp ngày 02/6/2006 nguồn gốc đất do vợ chồng tự khai phá, trên đất có trồng cao su từ năm 2011 và vào năm 2013.\n- Mảnh đất thứ hai có diện tích là 15.340m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước đất đã được cấp giấy CNQSDĐ số 462/QSDĐ/1265/QĐUB cấp ngày 02/6/2006 đứng tên hai vợ chồng trên đất có trồng điều từ năm 2001. Nguồn gốc đất là do vợ chồng tự khai phá.\n- Mảnh đất thứ ba có diện tích 2.570,6m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước đã có giấy CNQSDĐ số 463/QSDĐ/1265/QĐUB do ủy ban nhân dân huyện Đ cấp ngày 02/6/2006 mang tên cả hai vợ chồng nguồng gốc đất do hai vợ chồng tự khai phá trên đất có cây cao su trồng từ năm 2012\n- Mảnh đất thứ tư có diện tích 7.140,6m2 tọa lạc tại ấp Q, xã T, huyện Đ, tỉnh Bình Phước đã được cấp giấy chứng nhận quyền sử dụng đất số 465/QĐUB do Ủy ban nhân dân huyện Đ cấp ngày 02/6/2006 đất do vợ chồng khai phá đứng tên hai vợ chồng. Trên đất có trồng điều 16 năm tuổi.\n- Mảnh đất thứ năm có diện tích 8.997m2 tọa lạc tại khu phố B thị trấn T, huyện Đ, tỉnh Bình Phước đất đã được cấp giấy chứng nhận quyền sử dụng đất số (CH000533/Tân Phú do UBND huyện Đ cấp ngày 09/3/2011) trên đất có trồng cây cao su 10 năm tuổi đứng tên ông Hoàng Phước T nguồn gốc đất do ông T nhận thừa kế của ông Hoàng Phước Tr.\n- Mảnh đất thứ sáu có diện tích 267m2 tọa lạc tại khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước đất có giấy CNQSDĐ/Ch000618/Tân Phú do ủy ban nhân dân huyện Đ cấp từ ngày 30/5/2011 mang tên hai vợ chồng trên đất có xây dựng một căn nhà cấp 4 và công trình phụ xây từ năm 1999.\n- 01 chiếc xe máy hiệu Air Blade và một chiếc xe máy hiệu sistan, 01 bộ salon và một số vật dụng trong nhà.\nQuá trình chung sống, vợ chồng có nợ một số người như sau:\nNợ bà Nguyễn Thị Diễm C 15.000.000đồng\nNợ ông Hoàng Phước V 30.000.000 đồng\nNợ ông Nguyễn X số tiền 15.000.000đồng\nNợ ngân hàng chính sách xã hội huyện Đ 30.000.000đồng\nNợ ông Hoàng Phước A 20.000.000đồng\nNợ quỹ họ Hoàng 5.000.000đồng\nNợ Đại lý mủ Phúc C (bà Bùi Thị Kim C) 23.500.000đồng\nNgười những nợ vợ chồng: Ông Nguyễn Viết T nợ tiền mua bộ salon giá 10.000.000đồng.\nTại phiên tòa sơ thẩm, bà Nguyễn Thị Minh T đồng ý hoàn trả lại cho bà Nguyễn Thị N phần đất có diện tích 7.140,6m2 tọa lạc tại ấp Q, xã T, huyện Đ, tỉnh Bình Phước để bà N có tài sản đảm bảo ổn định cuộc sống khi về già. Các tài sản còn lại, bà Nguyễn Thị Minh T yêu cầu giải quyết chia tài sản chung và các khoản nợ chung trên thành hai phần, mỗi người được hưởng ½ tài sản và chịu trách nhiệm trả ½ các khoản nợ trên.\nBị đơn ông Hoàng Phước T trình bày:\nVề tài sản chung: Ông Hoàng Phước T thống nhất về mối quan hệ hôn nhân và trong thời kỳ hôn nhân, vợ chồng có sử dụng chung, đứng tên chung các tài sản là quyền sử dụng đất, tài sản gắn liền với quyền sử dụng đất như bà Nguyễn Thị Minh T trình bày. Tuy nhiên, tài sản chung chỉ là thửa đất thứ sáu có diện tích 267 m2 tọa lạc tại khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước đất đã được UBND huyện Đ cấp giấy CNQSDĐ số CH000618/Tân Phú ngày 30/5/2011 mang tên hai vợ chồng, trên đất có xây dựng một căn nhà cấp 4 và công trình phụ xây từ năm 1999; và giá trị tài sản trên 04 thửa đất (từ thứ nhất đến thứ tư theo lời trình bày của bà Nguyễn Thị Minh T) là tài sản chung của vợ chồng.\nĐối với quyền sử dụng 04 mảnh đất đất (từ thứ nhất đến thứ tư theo lời trình bày của bà Nguyễn Thị Minh T) trước đây ông Hoàng Phước T xác định là tài sản chung do đứng tên hai vợ chồng nhưng nay ông Hoàng Phước T khẳng định chỉ mượn của mẹ ruột là bà Nguyễn Thị N để sinh sống, nay bà Nguyễn Thị Minh T có yêu cầu phân chia tài sản, bà Nguyễn Thị N có đơn yêu cầu đòi lại tài sản thì ông Hoàng Phước T đồng ý trả lại 04 thửa đất nói trên cho bà Nguyễn Thị N.\nĐối với mảnh đất có diện tích 8.997m2 tọa lạc tại Khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước, đã được UBND huyện Đ cấp giấy chứng nhận quyền sử dụng đất số CH000533/Tân Phú cấp ngày 09/3/20211 đứng tên Hoàng Phước T, trên đất có trồng cây cao su 10 năm tuổi; nguồn gốc đất do ông Hoàng Phước T nhận thừa kế của ông Hoàng Phước Tr, đây là tài sản riêng của ông Hoàng Phước T.\nNợ chung: Vợ chồng có mắc nợ một số người như sau:\n- Nợ ngân hàng chính sách huyện Đ 30.000.000đồng\n- Nợ ông Hoàng Phước V 30.000.000đồng\n- Nợ quỹ họ Hoàng 5.000.000đồng.\n- Nợ ông Nguyễn X 15.000.000đồng.\nÔng Hoàng Phước T đề nghị Tòa án giải quyết tài sản chung và các khoản nợ chung đã kê khai theo quy định của pháp luật.\nNgười có quyền lợi và nghĩa vụ liên quan:\n* Bà Nguyễn Thị N và bà Lê Thị L là người đại diện theo ủy quyền của bà Nguyễn Thị N (tại cấp sơ thẩm) trình bày:\nBà Nguyễn Thị Minh T và ông Hoàng Phước T là con dâu và con ruột của bà Nguyễn Thị N. Vào năm 2001, do ông Hoàng Phước Tr (chồng bà N) bị bệnh phải điều trị lâu dài tại bệnh viện nên để ông Hoàng Phước T là con trai đứng tên kê khai và được cấp Giấy chứng nhận quyền sử dụng đất đối với các thửa đất do ông Tr bà N khai phá và nhận chuyển nhượng mà có, gồm:\n- Mảnh đất thứ nhất có diện tích 15.749m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước.\n- Mảnh đất thứ hai có diện tích là 15.340m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước.\n- Mảnh đất thứ ba có diện tích 2.570,6m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước.\n- Mảnh đất thứ tư có diện tích 7.140,6m2 tọa lạc tại ấp Q, xã T, huyện Đ, tỉnh Bình Phước.\nNăm 2006, ông Hoàng Minh T tự mình tách hộ khẩu và đứng tên kê khai đề nghị cấp đổi Giấy chứng nhận quyền sử dụng đất từ sổ cấp theo số liệu đo độc lập thành chính quy. Đồng thời, ông Hoàng Phước T đưa bà Nguyễn Thị Minh T vào đứng tên trong Giấy chứng nhận quyền sử dụng đất. Quá trình sử dụng đất, ông T bà T tự mình chuyển đổi cơ cấu cây trồng trên đất mà không có sự đồng ý của bà Nguyễn Thị N. Nay bà Nguyễn Thị Minh T có yêu cầu Tòa án chia tài sản chung trong đó có 04 thửa đất nêu trên là cố tình chiếm đoạt tài sản hợp pháp của bà Nường nên bà N có đơn yêu cầu độc lập, đề nghị Tòa án buộc bà T ông T phải trả lại cho bà N 04 thửa đất nói trên.\nĐối với tài sản gắn liền với quyền sử dụng đất trên bốn thửa đất nêu trên bà Nguyễn Thị N đồng ý hoàn trả lại cho bà T ông T theo giá trị đã được Hội đồng định giá xác định để chia tài sản chung theo quy định của pháp luật.\nTrong thời gian tạm ngừng phiên tòa và tại phiên tòa, bà Nguyễn Thị N bổ sung yêu cầu khởi kiện, đề nghị Tòa án tuyên hủy 04 Giấy chứng nhận quyền sử dụng đất số 462, 463, 464, 465/1265/QĐUB do UBND huyện Đ cấp cho hộ ông Hoàng Phước T, bà Nguyễn Thị Minh T cùng ngày 02/6/2006.\n* Người đại diện theo ủy quyền Phòng giao dịch Ngân hàng chính sách xã hội huyện Đ là bà Nguyễn Thị Thanh P trình bày:\nNgày 18/5/2016, Ngân hàng chính sách xã hội huyện Đ có cho vợ chồng bà T, ông T vay số tiền 30.000.000đồng, hạn thanh toán là ngày 18/5/2019. Nay bà Nguyễn Thị Minh T, ông Hoàng Phước T ly hôn, chia tài sản chung thì Ngân hàng chính sách xã hội huyện Đ đề nghị ông T và bà T phải trả lại cho Ngân hàng số tiền 30.000.000đồng đã vay và lãi suất phát sinh theo quy định. Trường hợp Tòa án giải quyết chia tài sản chung của vợ chồng thì người nào được quyền thụ hưởng mảnh đất có căn nhà thì người đó có nghĩa vụ trả tiền cho Ngân hàng khi đến hạn. Ngoài ra, đại diện Ngân hàng chính sách xã hội huyện Đ có đề nghị được vắng mặt trong giải quyết vụ án.\n* Ông Nguyễn X trình bày:\nVào năm 2010 ông có cho vợ chồng bà T, ông T vay số tiền 15.000.000đồng để làm nhà vòm. Hai bên có làm giấy tờ, thỏa thuận khi nào có sẽ trả. Nay bà Nguyễn Thị Minh T, ông Hoàng Phước T ly hôn, chia tài sản chung thì ông Nguyễn X đề nghị ông T và bà T phải có nghĩa vụ hoàn trả lại toàn bộ số tiền trên cho ông. Ngoài ra, ông Nguyễn X có đơn xin giải quyết vắng mặt trong suốt quá trình Tòa án giải quyết vụ án.\n* Bà Bùi Thị Kim C trình bày:\nVào năm 2016 bà Bùi Thị Kim C có cho bà Nguyễn Thị Minh T vay số tiền 23.500.000đồng mục đích vay trả tiền mua phân bón điều, khi vay 2 bên không lập giấy tờ, đến nay bà Trang vẫn chưa trả. Nay bà Nguyễn Thị Minh T, ông Hoàng Phước T ly hôn, chia tài sản chung, bà C yêu cầu bà T có nghĩa vụ phải trả cho bà C số tiền 23.500.000đồng đã vay. Ngoài ra, bà C có đơn xin giải quyết vắng mặt trong suốt quá trình Tòa án giải quyết vụ án.\n* Ông Hoàng Phước A trình bày:\nÔng Hoàng Phước A có cho bà T vay số tiền 20.000.000đồng, đến nay chưa trả. Nay bà Nguyễn Thị Minh T, ông Hoàng Phước T ly hôn, chia tài sản chung thì ông Hoàng Phước A có yêu cầu đề nghị bà T có nghĩa vụ hoàn trả lại lại cho ông A số tiền 20.000.000đồng và 600.000đồng tiền lãi suất. Tổng cộng là 20.600.000đồng.\n* Ông Hoàng Phước V trình bày:\nVào tháng 7/2004, ông Hoàng Phước V có cho vợ chồng bà T, ông T vay số tiền 30.000.000đồng. Nay bà T, ông T ly hôn, chia tài sản chung ông Hoàng Phước V không có yêu cầu giải quyết và xin xét xử vắng mặt.\n* Ông Nguyễn Viết T trình bày:\nVào năm 2015, ông Nguyễn Viết T có mua của gia đình ông T, bà T 01 bộ salong cũ với giá 10.000.000đồng hẹn đến cuối năm 2015 sẽ trả tiền; đến tháng 7/2016 ông Nguyễn Viết T đã trả số tiền trên cho bà T nên không có liên quan gì trong vụ án, có đơn xin xét xử vắng mặt.\n* Chị Nguyễn Thị Diễm C trình bày:\nVào năm 2016, chị Nguyễn Thị Diễm C có cho bà T vay số tiền 15.000.000 đồng để lo việc gia đình. Sau đó bà T đã trả đủ số tiền trên nên chị C không có yêu cầu và có đơn xin vắng mặt.\nTại Bản án hôn nhân gia đình sơ thẩm số 11/2019/HNGĐ-ST ngày 18-4-2019, Tòa án nhân dân huyện Đ đã tuyên xử:\n1. Chấp nhận yêu cầu khởi kiện của bà Nguyễn Thị Minh T về yêu cầu chia tài sản chung, các khoản nợ chung của vợ chồng sau khi ly hôn. Tài sản chung và các khoản nợ chung của bà Nguyễn Thị Minh T, ông Hoàng Phước T được chia như sau:\nGiao cho bà Nguyễn Thị Minh T được quyền quản lý, sử dụng và sở hữu các tài sản là:\n- Mảnh đất có diện tích 15.749m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước; đất đã được UBND huyện Đ cấp Giấy chứng nhận quyền sử dụng đất số 464/1265/QĐUB ngày 02/6/2006 mang tên Nguyễn Thị Minh T và Hoàng Phước T; trên đất có 600 cây cao su trồng từ năm 2011 và 300 cây cao su trồng vào năm 2013.\n- Mảnh đất có diện tích là 15.340,2m2 tọa lạc ở ấp Q xã T, huyện Đ, tỉnh Bình Phước đất đã được UBND huyện Đ cấp Giấy chứng nhận quyền sử dụng đất số 462/QSDĐ/1265/QĐUB ngày 02/6/2006 đứng tên Nguyễn Thị Minh T và Hoàng Phước T; trên đất có 136 cây điều trồng từ năm 2001.\nGiao cho ông Hoàng Phước T được quyền quản lý, sử dụng và sở hữu các tài sản là:\n- Mảnh đất có diện tích 267m2 tọa lạc tại khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước đất đã được UBND huyện Đ cấp Giấy chứng nhận quyền sử dụng đất số CH000618/Tân Phú ngày 30/5/2011 đứng tên Nguyễn Thị Minh T và Hoàng Phước T. Trên đất có xây dựng một căn nhà cấp 4, các công trình phụ (mái vòm trước, vòm sau, nhà bếp) xây từ năm 1999, 01 bộ bàn ghế gỗ Cẩm lai...\n- Mảnh đất có diện tích 2.570,6m2 tọa lạc ở ấp Q xã T, huyện Đ, tỉnh Bình Phước đất đã được UBND huyện Đ cấp Giấy chứng nhận quyền sử dụng đất số 463/QSDĐ/1265/QĐUB ngày 02/6/2006 đứng tên Nguyễn Thị Minh T và Hoàng Phước T; trên đất có 160 cây cao su trồng từ năm 2012.\n- Ông Hoàng Phước T được quyền quản lý, sở hữu toàn bộ tài sản là 420 cây cao su tọa lạc trên phần đất có tích 8.997m2 (là tài sản riêng của ông Hoàng Phước T) tọa lạc tại Khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước, đã được UBND huyện Đ cấp giấy chứng nhận quyền sử dụng đất số CH000533/Tân Phú cấp ngày 09/3/20211 đứng tên Hoàng Phước T Buộc bà Nguyễn Thị Minh T hoàn lại cho ông Hoàng Phước T số tiền 108.352.378đồng chênh lệch khi chia tài sản.\nChấp nhận yêu cầu của bà Nguyễn Thị Minh T về giải quyết nợ chung.\nBuộc bà Nguyễn Thị Minh T, ông Hoàng Phước T có nghĩa vụ liên đới trả cho Ngân hàng chính sách xã hội huyện Đ số tiền 30.000.000 đồng và tiền lãi phát sinh khi đến hạn thanh toán.\n2. Bác một phần yêu cầu độc lập của bà Nguyễn Thị N về việc đòi buộc ông Hoàng Phước T, bà Nguyễn Thị Minh T phải trả lại cho bà Nguyễn Thị N 03 mảnh đất tọa lạc tại ấp Q, xã T, huyện Đ, tỉnh Bình Phước gồm: Mảnh đất thứ nhất có diện tích 15.749m2; Mảnh đất thứ hai có diện tích là 15.340m2; Mảnh đất thứ ba có diện tích 2.570,6m2;\nGhi nhận sự tự nguyện của bà Nguyễn Thị Minh T, ông Hoàng Phước T. Giao cho bà Nguyễn Thị N được quyền sử dụng, sở hữu tài sản là quyền sử dụng đất và các tài sản gắn liền với quyền sử dụng đất trên mảnh đất có diện tích 7.140,6m2 tọa lạc tại ấp Q, xã T, huyện Đ, tỉnh Bình Phước, đã được cấp giấy chứng nhận quyền sử dụng đất số 465/QĐUB do Ủy ban nhân dân huyện Đ cấp ngày 02/6/2006 đứng tên ông Hoàng Phước T, bà Nguyễn Thị Minh T.\n3. Chấp nhận yêu cầu độc lập của ông Nguyễn X, bà Nguyễn Thị Diễm C, ông Nguyễn Phước A.\nBuộc bà Nguyễn Thị Minh T tự mình trả cho ông Nguyễn X số tiền 15.000.000đồng, trả cho bà Bùi Thị Kim C là 23.500.000đồng, trả cho ông Hoàng Phước A 20.600.000đồng.\nNgoài ra, bản án còn tuyên nghĩa vụ chịu án phí, quyền kháng cáo theo quy định của pháp luật.\nNgày 02-5-2019:\n- Viện trưởng Viện kiểm sát nhân dân huyện Đ ban hành Quyết định kháng nghị số 01/QĐKNPT-VKS-DS cho rằng do bà N có yêu cầu hủy các quyết định cá biệt là các GCNQSDĐ đã cấp cho bà T, ông T nên vụ án thuộc thẩm quyền giải quyết sơ thẩm của Tòa án nhân dân tỉnh Bình Phước và việc Tòa án cấp sơ thẩm áp dụng án lệ số 03/2016/AL là chưa chính xác.\n- Bị đơn ông T kháng cáo cho rằng toàn bộ tài sản chung của vợ chồng là các diện tích đất đều có nguồn gốc do cha mẹ ông khai phá và nhận chuyển nhượng từ người khác mà có. Do ông tự ý đi kê khai cấp đổi lại các GCNQSDĐ đứng tên vợ chồng nhưng Tòa án cấp sơ thẩm lại cho bà T được hưởng 45% trị giá tài sản, ông được hưởng 55% trị giá tài sản là không công bằng; Ông đề nghị Tòa án cấp phúc thẩm sửa án theo hướng chia cho ông được nhận các tài sản là các diện tích đất 267m2, 15.749m2, 2.570,6m2 cùng tài sản trên đất và 01 bộ bàn ghế bằng gỗ cẩm lai, ông T có nghĩa vụ thanh toán cho bà T giá trị chênh lệch chia tài sản theo quy định của pháp luật.\n- Người liên quan bà N kháng cáo đề nghị Tòa phúc thẩm chấp nhận đơn yêu cầu độc lập của bà, buộc bà T, ông T tiếp tục trả lại cho bà 03 thửa đất còn lại là các thửa 15.749m2, 15.340,2m2 và 2.570,6m2 đồng thời hủy các GCNQSDĐ số 462, 463, 464 và 465 ngày 02/6/2006 của UBND huyện Đ đã cấp cho bà T, ông T đối với các thửa đất có diện tích 15.749m2, 15.340,2m2, 2.570,6m2 và 7.140,6m2.\nTại phiên tòa phúc thẩm:\n- Ông T giữ nguyên nội dung kháng cáo.\n- Bà N giữ nguyên kháng cáo nhưng cho rằng nếu bà T đồng ý thì trả lại cho bà diện tích đất 15.749m2, bà cũng đồng ý đổi trả lại diện tích 7.104,6m2 mà Tòa sơ thẩm tuyên cho bà được hưởng, các diện tích đất khác bà không yêu cầu lấy lại nữa.\n- Đại diện Viện kiểm sát rút một phần kháng nghị về nội dung cho rằng do bà N có yêu cầu hủy các quyết định cá biệt là các GCNQSDĐ đã cấp cho bà T, ông T nên vụ án thuộc thẩm quyền giải quyết sơ thẩm của Tòa án nhân dân tỉnh Bình Phước và giữ nguyên kháng nghị cho rằng việc Tòa án cấp sơ thẩm áp dụng án lệ số 03/2016/AL là chưa chính xác. Đồng thời, đề nghị Tòa cấp phúc thẩm xem xét lại phần án phí mà cấp sơ thẩm đã tuyên đối với các đương sự.\nNHẬN ĐỊNH CỦA TÒA ÁN\nCăn cứ vào các tài liệu, chứng cứ đã được xem xét tại phiên tòa và kết quả tranh tụng tại phiên tòa, ý kiến của kiểm sát viên Hội đồng xét xử nhận định:\nVề tố tụng:\n[1] Tại Đơn xin ly hôn đề ngày 25/10/2016, nguyên đơn bà T yêu cầu Tòa án giải quyết cho bà được ly hôn với ông T, yêu cầu được nuôi con chung của bà T và ông T là cháu Hoàng Phước Đ, yêu cầu Tòa án chia tài sản chung và giải quyết nợ chung của vợ chồng. Như vậy, quan hệ pháp luật trong vụ án này là “Ly hôn, tranh chấp về nuôi con và chia tài sản khi ly hôn” theo quy định tại khoản 1 Điều 28 Bộ luật Tố tụng dân sự. Tuy nhiên, bản án sơ thẩm lần đầu bị cấp phúc thẩm hủy về phần tài sản, việc giải quyết lại phần tài sản vẫn là việc giải quyết một phần tranh chấp trong toàn bộ vụ án “Ly hôn, tranh chấp về nuôi con và chia tài sản khi ly hôn”. Nhưng sau khi bị hủy phần tài sản để giải quyết sơ thẩm lại, Tòa án cấp sơ thẩm lại xác định quan hệ pháp luật của vụ án là “Chia tài sản chung của vợ chồng sau khi ly hôn” là không chính xác. Mặc dù, việc xác định lại quan hệ pháp luật trên không làm thay đổi bản chất vụ án và không ảnh hưởng đến quyền và lợi ích hợp pháp của các đương sự nhưng cấp phúc thẩm thấy cần điều chỉnh lại cho phù hợp và nêu ra để cấp sơ thẩm rút kinh nghiệm nhằm áp dụng thống nhất chung.\nVề nội dung tranh chấp:\n[2] Xét kháng cáo của bà Nguyễn Thị N, Hội đồng xét xử xét thấy:\n- Về kháng cáo yêu cầu ông T, bà T phải tiếp tục trả lại cho bà N 03 thửa đất có diện tích 15.749m2, 15.340,2m2 và 2.570,6m2: Bà N, ông T cho rằng nguồn gốc các thửa đất 15.749m2, 15.340,2m2, 7.104,6m2 và 2.570,6m2 là do vợ chồng bà khai phá và nhận chuyển nhượng, sau đó vợ chồng bà nhờ ông T đứng tên đăng ký quyền sử dụng đất, sau này ông T cưới bà T thì vợ chồng bà N chỉ giao cho ông T, bà T quản lý, canh tác chứ không cho hẳn nhưng ông T, bà T đã tự ý chuyển quyền sử dụng đất sang tên cho vợ chồng đứng tên. Còn bà T thì cho rằng bà N - ông Tr đã cho bà T, ông T. Hội đồng xét xử thấy rằng, mặc dù các bên trình bày mâu thuẫn về việc bà N- ông Tr đã tặng cho bà T, ông T đất hay chưa nhưng các bên đều trình bày thống nhất cho rằng nguồn gốc của các thửa đất đang tranh chấp là của ông Tr, bà N tạo dựng.\nXét việc bà N cho rằng vợ chồng bà chỉ giao cho ông T, bà T sử dụng chứ chưa tặng cho hẳn là không phù hợp. Bởi lẽ, ông T và bà T được vợ chồng bà N giao đất cho quản lý, sử dụng trong suốt thời gian dài từ năm 1998 đến nay. Quá trình sử dụng, ông T đã thực hiện đăng ký kê khai và được chính quyền cấp Giấy chứng nhận quyền sử dụng đất cho ông và bà T, ông T, bà T còn tiến hành thay đổi cơ cấu cây trồng (trồng cây lâu năm) nhưng không ai trong gia đình có ý kiến phản đối, chỉ khi ông T, bà T ly hôn thì bà N mới yêu cầu lấy lại. Bên cạnh đó, tại phiên tòa sơ thẩm và phúc thẩm lần thứ nhất (bút lục 79 và 253), ông T cũng xác định sau khi ông T, bà T cưới thì bố mẹ cho để làm ăn, sinh sống; Tại phiên tòa phúc thẩm lần thứ nhất (bút lục 255), chính bà N cũng xác định bà giao cho ông T, bà T quản lý và sử dụng 05 thửa đất nêu trên, trong trường hợp bà Tg ông T không ly hôn thì bà không đòi lại và mục đích bà chỉ muốn đòi lại thửa đất 15.340,2m2. Vì vậy, có cơ sở xác định bà N, ông Tr đã tặng cho ông T, bà T các diện tích đất trên như bà T trình bày. Do đó, việc bà N yêu cầu ông T, bà T trả lại cho bà toàn bộ 04 diện tích như bà trình bày trên là không có căn cứ. Tuy nhiên, do tại cấp sơ thẩm, ông T, bà T đã tự nguyện thỏa thuận giao lại cho bà N quyền sử dụng diện tích đất 7.140,6 m2 cùng toàn bộ tài sản có trên đất là để bà N có tài sản dưỡng già. Sau khi xét xử sơ thẩm không ai kháng cáo về nội dung này nên cấp phúc thẩm giữ nguyên quyết định của bản án sơ thẩm về phần này.\nVề việc tại phiên tòa phúc thẩm bà N đề nghị được hoán đổi đất, theo đó bà đề nghị được nhận diện tích 15.749m2 còn diện tích 7.104,6m2 bà trả lại cho bà T, ông T. Tuy nhiên, đề nghị này của bà N không được bà T đồng ý nên Hội đồng xét xử không có căn cứ chấp nhận.\n- Về kháng cáo yêu cầu Tòa án hủy 04 GCNQSDĐ mà hiện ông T, bà T đang đứng tên: Yêu cầu này của bà N là không được chấp nhận, bởi các lý do: Yêu cầu này được đưa ra sau khi Tòa án cấp sơ thẩm đã mở phiên họp kiểm tra việc tiếp cận công khai chứng cứ và hòa giải; Mặt khác, đây là vụ án dân sự, các đương sự đang tranh chấp với nhau về việc chia tài sản chung, việc giải quyết vụ án không phụ thuộc vào việc xem xét tính hợp pháp của các quyết định cá biệt trên; Sau khi Tòa án quyết định việc đất được chia giao cho ai thì các đương sự có quyền liên hệ với cơ quan nhà nước có thẩm quyền để được điều chỉnh lại GCNQSDĐ mang tên mình. Vì vậy, yêu cầu của bà N về phần này cũng không được chấp nhận.\n[3] Xét kháng cáo của bị đơn ông Hoàng Phước T:\nTrong các tài sản mà các bên đang tranh chấp, các bên đã thống nhất được: Diện tích đất 8.997m2 có nguồn gốc ông T được nhận thừa kế riêng nên ông T được quản lý, sử dụng riêng; Diện tích đất 7.104,6m2 (Bản án sơ thẩm có nhầm lẫn nên đã ghi là 7.140,6m2 - cần điều chỉnh lại cho đúng) cùng toàn bộ tài sản trên đất bà T, ông T giao lại cho bà N quản lý, sử dụng và sở hữu toàn bộ tài sản trên đất là 36 cây điều trồng năm 2000; Đối với 01 xe máy hiệu Sistan và 01 xe máy hiệu Air Blade bà T và ông T đã tự nguyện thỏa thuận phân chia không yêu cầu Tòa án giải quyết nên Hội đồng xét xử không xem xét. Như vậy, tài sản chung của bà T, ông T được xác định gồm:\n- Diện tích đất 15.749m2, trên đất có 600 cây cao su trồng năm 2011 và 300 cây cao su trồng năm 2013, trị giá đất và tài sản trên đất là 618.572.000đồng.\n- Diện tích 15.340,2m2, trên đất có 136 cây điều trồng từ năm 2001, trị giá đất và tài sản trên đất là 403.905.000đồng.\n- Diện tích 267m2, trên đất có một căn nhà cấp 4, các công trình phụ (mái vòm trước, vòm sau, nhà bếp) xây từ năm 1999 có tổng trị giá 741.814.250đồng.\n- Diện tích 2.570,6m2, trên đất có 160 cây cao su trồng năm 2012, trị giá đất và tài sản trên đất là 96.296.800đồng.\n- 420 cây cao su trồng năm 2008 trên diện tích đất 8.997m2, có trị giá 100.800.000đồng.\n- 01 bộ bàn ghế bằng gỗ cẩm lai trị giá 70.000.000đồng.\nTổng trị giá tài sản chung của bà T, ông T: 2.031.388.050đồng.\nXét thấy, mặc dù nguồn gốc 4 diện tích đất 15.749m2, 15.340,2m2, 7.104,6m2 và 2.570,6m2 đều do cha mẹ của ông T cho nên khi chia tài sản chung giữa bà T và ông T Tòa án cấp sơ thẩm đã xem xét cho bà T được hưởng phần tài sản có trị giá tương ứng với 45% tổng trị giá tài sản chung (tương đương với số tiền 914.124.623đồng); ông T được hưởng phần tài sản có trị giá tương ứng 55% tổng trị giá tài sản chung (tương đương với số tiền 1.117.263.428đồng). Bà T được nhận các tài sản gồm 15.749m2, 15.340,2m2 cùng toàn bộ tài sản trên đất có tổng trị giá 1.022.477.000đồng; ông T được nhận các diện tích đất 267m2, 2.570,6m2 cùng tài sản trên đất, 420 cây cao su trồng trên diện tích 8.997m2, 01 bộ bàn ghế bằng gỗ cẩm lai có tổng trị giá 1.008.911.050đồng nên Tòa án cấp sơ thẩm tuyên bà T có nghĩa vụ phải thanh toán cho ông T số tiền 108.352.378đồng chênh lệch chia tài sản là đảm bảo quyền lợi của các bên và phù hợp với quy định của Luật hôn nhân và gia đình.\n[4] Xét kháng nghị của Viện trưởng Viện kiểm sát nhân dân huyện Đ:\n- Về việc nội dung kháng nghị cho rằng vụ án thuộc thẩm quyền giải quyết của Tòa án nhân dân tỉnh Bình Phước, tại phiên tòa kiểm sát viên đã rút phần kháng nghị này nên Hội đồng xét xử không xem xét.\n- Về nội dung kháng nghị cho rằng Tòa án cấp sơ thẩm áp dụng Án lệ số 03/2016/AL là chưa chính xác, Hội đồng xét xử xét thấy: Vụ án có những tình tiết, sự kiện pháp lý tương tự các tình tiết, sự kiện pháp lý trong Án lệ số 03/2016/AL nên Tòa án cấp sơ thẩm áp dụng án lệ này là phù hợp. Vì vậy, kháng nghị về nội dung này là không phù hợp.\n[5] Về án phí dân sự sơ thẩm: Xét thấy, Tòa án cấp sơ thẩm tuyên buộc bà T phải chịu 37.200.739đồng án phí giá ngạch chia tài sản và 3.705.000đồng án phí giải quyết nợ chung, buộc ông T phải chịu 45.067.903đồng án phí giá ngạch chia tài sản và 750.000đ án phí giải quyết nợ chung, buộc bà N phải chịu 19.446.807đ là chưa chính xác, cần điều chỉnh lại cho đúng như sau:\n- Bà T phải chịu án phí giá ngạch chia tài sản trên trị giá tài sản được hưởng sau khi khấu trừ nghĩa vụ trả nợ chung (914.124.623đồng - 15.000.000đồng nợ NHCSXH = 899.124.623đồng) , cụ thể: 36.000.000đồng + (3% x 99.124.623đồng) = 38.973.738đồng và phải chịu 2.955.000đồng án phí đối với tổng số tiền (59.100.000đồng) phải tự trả nợ, tổng cộng: 41.928.738đồng.\n- Ông T chỉ phải chịu án phí giá ngạch chia tài sản trên tổng trị giá tài sản được hưởng sau khi khấu trừ nghĩa vụ trả nợ chung chứ không phải chịu thêm 750.000đ án phí đối với số tiền 15.000.000đ mà ông phải có nghĩa vụ trả nợ Ngân hàng, do đó án phí ông T phải chịu là:[(1.117.263.428đồng – 15.000.000đồng) x 3% = 1.102.263.428đồng, cụ thể: 36.000.000đồng + [(1.102.263.428đồng - 800.000.000đồng) x 3%] = 45.067.920đồng.\n- Đối với bà N: Bà N chỉ phải chịu án phí đối với phần tài sản mà bà được nhận theo quy định tại khoản 9 Điều 27 Pháp lệnh án phí lệ phí Tòa án năm 2009, tức: 205.336.800đồng x 5% = 10.266.840đồng. Tuy nhiên, theo quy định tại Điều 48 và Điều 12 của Nghị quyết 326/2016/UBTVQH 14 ngày 30/12/2016 của Ủy ban Thường vụ Quốc Hội quy định về mức thu, miễn, giảm, thu, nộp, quản lý và sử dụng án phí và lệ phí Tòa án thì bà Nường là người cao tuổi đồng thời bà đã có đơn xin miễm giảm nên thuộc trường hợp được miễn nộp.\n[6] Về án phí dân sự phúc thẩm: Do nội dung kháng cáo của ông T, bà N không có căn cứ nhưng việc kháng cáo dẫn tới việc sửa bản án sơ thẩm về phần án phí nên kháng cáo của ông T, bà N thuộc trường hợp được chấp nhận một phần. Vì vậy, ông T, bà N không phải chịu án phí phúc thẩm.\n[7] Ngoài ra, Tòa án cấp phúc thẩm thấy rằng: Tòa án cấp sơ thẩm có thiếu sót trong việc không tuyên giao cho ông T được quyền quản lý, sử dụng riêng đối với diện tích đất 8.997m2, trong khi phần nhận định đã nhận định về vấn đề này; Về việc tuyên bà T và ông T có nghĩa vụ liên đới chung trả nợ cho Ngân hàng chính sách xã hội huyện Đ số tiền 30.000.000đồng gốc và lãi phát sinh cũng là không phù hợp, gây khó khăn khi thi hành án do quyền và nghĩa vụ hai bên đối lập nhau, trường hợp này phải tuyên rõ nghĩa vụ theo phần của từng bên. Do vậy, cấp phúc thẩm thấy cần thiết phải điều chỉnh, bổ sung lại việc tuyên án về các vấn đề trên cho chính xác.\n[8] Về quan hệ hôn nhân, con chung giữa bà T và ông T đã được giải quyết và có hiệu lực thi hành theo Bản án sơ thẩm số 52/2017/HNGĐ-ST ngày 16/11/2017 nên Hội đồng xét xử không xem xét, giải quyết.\n[9] Các phần quyết định khác của bản án sơ thẩm không có kháng cáo, kháng nghị có hiệu lực pháp luật kể từ thời điểm hết thời hạn kháng cáo, kháng nghị.\n[10] Quan điểm của đại diện Viện kiểm sát nhân dân tỉnh Bình Phước tại phiên tòa là có căn cứ nên được Hội đồng xét xử chấp nhận.\nVì các lẽ trên;\nQUYẾT ĐỊNH\nCăn cứ khoản 2 Điều 308, Điều 309 Bộ luật Tố tụng dân sự;\nChấp nhận một phần kháng cáo của bị đơn ông Hoàng Phước T và của người có quyền lợi nghĩa vụ liên quan bà Nguyễn Thị N.\nKhông chấp nhận kháng nghị của Viện trưởng Viện kiểm sát nhân dân huyện Đ, tỉnh Bình Phước.\nSửa một phần Bản án dân sự sơ thẩm số 11/2019/HNGĐ-ST ngày 18/4/2019 của Tòa án nhân dân huyện Đ về phần án phí.\nCăn cứ các điều 58, 59, 60, 62, Luật hôn nhân gia đình năm 2014; Áp dụng Án lệ số 03/2016/AL; Điều 27 Pháp lệnh về án phí, lệ phí Tòa án năm 2009; Điều 48, Điều 12 Nghị quyết số 326/2016/UBTVQH14 ngày 30/12/2016 của Ủy ban Thường vụ Quốc Hội quy định về mức thu, miễn, giảm, thu, nộp, quản lý và sử dụng án phí và lệ phí Tòa án;\nTuyên xử:\n1. Chấp nhận yêu cầu khởi kiện của bà Nguyễn Thị Minh T về yêu cầu chia tài sản chung, các khoản nợ chung của vợ chồng sau khi ly hôn. Tài sản chung và các khoản nợ chung của bà Nguyễn Thị Minh T, ông Hoàng Phước T được chia như sau:\n* Giao cho bà Nguyễn Thị Minh T được quyền quản lý, sử dụng và sở hữu các tài sản gồm:\n- Thửa đất có diện tích 15.749m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước; đất đã được UBND huyện Đ cấp Giấy chứng nhận quyền sử dụng đất số 464/1265/QĐUB ngày 02/6/2006 mang tên Nguyễn Thị Minh T và Hoàng Phước T;\ntrên đất có 600 cây cao su trồng năm 2011 và 300 cây cao su trồng năm 2013.\n- Thửa đất có diện tích là 15.340,2m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước, đất đã được UBND huyện Đ cấp Giấy chứng nhận quyền sử dụng đất số 462/QSDĐ/1265/QĐUB ngày 02/6/2006 đứng tên Nguyễn Thị Minh T và Hoàng Phước T; trên đất có 136 cây điều trồng năm 2001.\n* Giao cho ông Hoàng Phước T được quyền quản lý, sử dụng và sở hữu các tài sản gồm:\n- Thửa đất có diện tích 267m2 tọa lạc tại khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước đất đã được UBND huyện Đ cấp Giấy chứng nhận quyền sử dụng đất số CH000618/Tân Phú ngày 30/5/2011 đứng tên Nguyễn Thị Minh T và Hoàng Phước T. Trên đất có xây dựng một căn nhà cấp 4, các công trình phụ (mái vòm trước, vòm sau, nhà bếp) xây từ năm 1999, 01 bộ bàn ghế gỗ cẩm lai...\n- Thửa đất có diện tích 2.570,6m2 tọa lạc ở ấp Q, xã T, huyện Đ, tỉnh Bình Phước đất đã được UBND huyện Đ cấp Giấy chứng nhận quyền sử dụng đất số 463/QSDĐ/1265/QĐUB ngày 02/6/2006 đứng tên Nguyễn Thị Minh T và Hoàng Phước T; trên đất có 160 cây cao su trồng năm 2012.\n- Ông Hoàng Phước T được quyền quản lý, sở hữu toàn bộ tài sản là 420 cây cao su trồng trên diện tích đất 8.997m2 tọa lạc tại Khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước, đất đã được UBND huyện Đ cấp giấy chứng nhận quyền sử dụng đất số CH000533/Tân Phú cấp ngày 09/3/2011 cho ông Hoàng Phước T.\nBuộc bà Nguyễn Thị Minh T phải có trách nhiệm thanh toán cho ông Hoàng Phước T số tiền 108.352.378đồng chênh lệch chia tài sản.\n* Ông Hoàng Phước T được quản lý, sử dụng riêng diện tích đất 8.997m2 tọa lạc tại Khu phố B, thị trấn T, huyện Đ, tỉnh Bình Phước, đất đã được UBND huyện Đ cấp giấy chứng nhận quyền sử dụng đất số CH000533/Tân Phú cấp ngày 09/3/2011 cho ông Hoàng Phước T do được tặng cho riêng.\nBuộc bà Nguyễn Thị Minh T và ông Hoàng Phước T, mỗi người phải có nghĩa vụ thanh toán cho Ngân hàng chính sách xã hội huyện Đ số tiền 15.000.000 đồng và tiền lãi phát sinh trên số tiền này khi đến hạn thanh toán.\n2. Bác một phần yêu cầu độc lập của bà Nguyễn Thị N về việc đòi buộc ông Hoàng Phước T, bà Nguyễn Thị Minh T phải trả lại cho bà Nguyễn Thị N 03 mảnh đất tọa lạc tại ấp Q, xã T, huyện Đ, tỉnh Bình Phước gồm: Thửa đất thứ nhất có diện tích 15.749m2; Thửa đất thứ hai có diện tích là 15.340m2; Thửa đất thứ ba có diện tích 2.570,6m2;\nGhi nhận sự tự nguyện của bà Nguyễn Thị Minh T, ông Hoàng Phước T về việc bà T, ông T tự nguyện giao cho bà Nguyễn Thị N được quyền quản lý, sử dụng diện tích 7.104,6m2 tọa lạc tại ấp Q, xã T, huyện Đ, tỉnh Bình Phước, đã được cấp giấy chứng nhận quyền sử dụng đất số 465/QĐUB do Ủy ban nhân dân huyện Đ cấp ngày 02/6/2006 cho hộ ông Hoàng Phước T và bà Nguyễn Thị Minh T và được sở hữu 36 cây điều trồng năm 2000 trên đất.\nCác bên đương sự có quyền và nghĩa vụ liên hệ với cơ quan nhà nước có thẩm quyền để được điều chỉnh lại các Giấy chứng nhận quyền sử dụng đất và tài sản gắn liền với đất cho đúng với tên người được chia giao tài sản như trên.\n3. Chấp nhận yêu cầu độc lập của ông Nguyễn X, bà Nguyễn Thị Diễm C, ông Nguyễn Phước A.\nBuộc bà Nguyễn Thị Minh T phải tự mình trả cho ông Nguyễn X số tiền 15.000.000đồng, trả cho bà Bùi Thị K Chi là 23.500.000đồng, trả cho ông Hoàng Phước Anh 20.600.000đồng.\n4. Án phí dân sự sơ thẩm:\n- Bà Nguyễn Thị Minh T phải chịu 38.973.738đồng án phí giá ngạch chia tài sản và 2.955.000đồng án phí đối với nghĩa vụ tự trả nợ, tổng cộng: 41.928.738đồng. Khấu trừ số tiền 15.000.000đồng tạm ứng án phí bà T đã nộp theo Biên lai thu tiền tạm ứng án phí, lệ phí Tòa án số 000476, quyển số 0023780 ngày 14/11/2016 của Chi cục Thi hành án dân sự huyện Đ, tỉnh Bình Phước thì bà T còn phải nộp 26.928.738đồng.\n- Ông Hoàng Phước T phải chịu 45.067.920đồng án phí giá ngạch chia tài sản.\n- Bà Nguyễn Thị N được miễn nộp án phí do bà là người cao tuổi và có yêu cầu được miễn. Chi cục Thi hành án dân sự huyện Đ, tỉnh Bình Phước hoàn trả cho bà N số tiền 2.875.000đồng tạm ứng án phí đã nộp theo Biên lai thu tiền tạm ứng án phí, lệ phí Tòa án số 024882 ngày 16/8/2018.\n- Hoàn trả cho các ông bà: ông Nguyễn X số tiền 375.000đồng, cho bà Bùi Thị Kim C số tiền 587.500đồng, cho ông Nguyễn Phước A số tiền 515.000đồng tạm ứng án phí mà những ông bà này đã nộp theo các Biên lai thu tiền tạm ứng án phí, lệ phí Tòa án số 024221 ngày 29/8/2017, số 024220 ngày 29/8/2017 và số 024258 ngày 23/10/2017 của Chi cục Thi hành án dân sự huyện Đ, tỉnh Bình Phước.\n5. Án phí dân sự phúc thẩm:\nÔng Hoàng Phước Tuấn và bà Nguyễn Thị N không ai phải chịu. Chi cục thi hành án huyện Đ hoàn trả cho ông T số tiền 300.000đồng, hoàn trả cho bà N số tiền 300.000đồng tạm ứng án phí phúc thẩm mà các đương sự này đã nộp theo các Biên lai thu tiền tạm ứng án phí, lệ phí Tòa án số 0010931 và số 0010930 ngày 17/5/2019.\nKể từ ngày quyết định có hiệu lực pháp luật (đối với các trường hợp cơ quan thi hành án có quyền chủ động ra quyết định thi hành án) hoặc kể từ ngày có đơn yêu cầu thi hành áncủa người được thi hành án (đối với các khoản tiền phải trả cho người được thi hành án) cho đến khi thi hành xong, tất cả các khoản tiền, hàng tháng bên phải thi hành án còn phải chịu khoản tiền lãi của số tiền còn phải thi hành án theo mức lãi suất quy định tại khoản 2 Điều 468 Bộ luật dân sự năm 2015.\nTrường hợp bản án, quyết định được thi hành theo qui định tại Điều 2 Luật thi hành án dân sự thì người được thi hành án dân sự, người phải thi hành án dân sự có quyền thỏa thuận thi hành án, quyền yêu cầu thi hành án, tự nguyện thi hành án theo qui định tại các Điều 6, 7 và 9 Luật thi hành án dân sự; thời hiệu thi hành án được thực hiện theo qui định tại Điều 30 Luật thi hành án dân sự.\nCác phần quyết định khác của bản án sơ thẩm không có kháng cáo, kháng nghị có hiệu lực pháp luật kể từ ngày hết thời hạn kháng cáo, kháng nghị.\nBản án phúc thẩm có hiệu lực thi hành kể từ ngày tuyên án."
        }
      }
    },
    {
      "id": "mock-json-3",
      "title": "Mock JSON 3",
      "payload": {
        "metadata": { "source": "demo", "version": 1 },
        "data": {
          "content": "TÒA ÁN NHÂN DÂN TỈNH NINH BÌNH\nBẢN ÁN 13/2018/DS-PT NGÀY 17/10/2018 VỀ TRANH CHẤP HỢP ĐỒNG CHUYỂN ĐỔI QUYỀN SỬ DỤNG ĐẤT NÔNG NGHIỆP\nNgày 17 tháng 10 năm 2018, tại trụ sở Tòa án nhân dân tỉnh Ninh Bình xét xử phúc thẩm công khai vụ án thụ lý số: 09/2018/TLPT-DS ngày 08 tháng 6 năm 2018 về tranh chấp hợp đồng chuyển đổi quyền sử dụng đất nông nghiệp.\nDo bản án dân sự sơ thẩm số 02/2018/DS-ST ngày 19 tháng 4 năm 2018 của Toà án nhân dân huyện Yên Khánh bị kháng cáo.\nTheo Quyết định đưa vụ án ra xét xử phúc thẩm số: 13/2018/QĐ-PT ngày 05 tháng 9 năm 2018 và Quyết định hoãn phiên tòa phúc thẩm số 15/2018/QĐ- PT ngày 28 tháng 9 năm 2018 giữa các đương sự:\n1. Nguyên đơn:\n- Ông Phạm Văn Kh - Bà Đoàn Thị Ch\nCùng trú tại địa chỉ: Xóm Tr, thôn Đ, xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình.\nNgười đại diện theo ủy quyền của bà Chè: Anh Phạm Văn Kh; địa chỉ: Xóm Tr, thôn Đ, xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình. (Được ủy quyền theo văn bản ủy quyền ngày 20/9/2018)\n2. Bị đơn: - Ông Nguyễn Văn C\n- Bà Hoàng Thị T\nCùng trú tại địa chỉ: Xóm Tr, thôn Đ, xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình.\n3. Người có quyền lợi, nghĩa vụ liên quan:\n- Ông Phạm Văn Th, bà Nguyễn Thị H; cùng trú tại địa chỉ: Xóm Tr, thôn Đ, xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình.\n- Ông Nguyễn Văn Kh1, bà Đoàn Thị L; cùng trú tại địa chỉ: Xóm Tr, thôn Đ, xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình.\n- Anh Nguyễn Văn C1, chị Nguyễn Thị V; cùng trú tại địa chỉ: Xóm Tr, thôn Đ, xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình.\n4. Người làm chứng: Bà Vũ Thị Kim L – Cán bộ địa chính xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình.\n5. Người kháng cáo: Ông Phạm Văn Kh, bà Đoàn Thị Ch là nguyên đơn; ông Phạm Văn Th là người có quyền lợi, nghĩa vụ liên quan.\nNỘI DUNG VỤ ÁN\nTheo đơn khởi kiện ngày 31/10/2017 và trong quá trình giải quyết vụ án, nguyên đơn là ông Phạm Văn Kh và bà Đoàn Thị Ch trình bày: Năm 1992 vợ chồng ông Kh, bà Ch (gia đình bà Ch) được Nhà nước giao 192m2 đất mạ, tại thửa số 401 tờ bản đồ số 5b, xã Khánh Hải, huyện Yên Khánh. Vợ chồng ông Th, bà H (gia đình ông Th) cũng được Nhà nước giao 105 m2 đất mạ, tại thửa số 401 tờ bản đồ 5b, liền kề với ruộng của gia đình bà Ch. Năm 1997 gia đình bà Ch, gia đình ông Th đều đã được cấp giấy chứng nhận quyền sử dụng đất. Sau đó, gia đình ông Th đã thống nhất chuyển đổi mảnh đất mạ cho gia đình bà Ch sử dụng, gia đình ông Th sử dụng ruộng của gia đình bà Ch ở vùng 1 Cửa Kho và đến nay không có tranh chấp gì. Tổng diện tích đất mạ gia đình bà Ch sử dụng tại thửa số 401, tờ bản đồ số 5b là 297 m2.\nNăm 1999 gia đình bà Ch và gia đình bà T ông C đã thỏa thuận bằng miệng về việc đổi ruộng cho nhau để tiện canh tác. Theo như thỏa thuận gia đình bà T sử dụng 297 m2 đất mạ tại thửa 401 của gia đình bà Ch, còn gia đình bà Ch sử dụng thửa 430, tờ bản đồ 5b ở sứ đồng Chuôm 1 của gia đình bà T. Đến năm 2006, ông trưởng xóm nói gia đình nhà ai đang trồng cấy ở mảnh đất nào thì phải chịu sản và dịch vụ ở mảnh đất đó với Hợp tác xã nông nghiệp, nên bà Ch đã ký vào sổ nhận ruộng để trả sản và dịch vụ chứ không ký kết chuyển đổi đất. Sau khi canh tác gia đình bà Ch phát hiện thửa đất số 430 tờ bản đồ 5b của gia đình bà T đổi cho gia đình bà Ch không phải là đất 313 của gia đình bà T mà là đất tranh chấp. Khoảng năm 2010 gia đình bà Ch yêu cầu gia đình bà T làm thủ tục để gia đình ông Nguyễn Văn Kh1 ký đổi ruộng cho gia đình bà Ch để tránh tranh chấp về sau này, nhưng bà T không làm được. Vì vậy, ông Kh, bà Ch yêu cầu ông C, bà T phải tháo dỡ giải phóng mặt bằng trả lại mảnh đất mạ cho gia đình bà Ch là 297 m2 tại thửa 401, tờ bản đồ số 5b, gia đình bà Ch sẽ hoàn trả lại diện tích đất hai lúa đã nhận của gia đình bà T tại thửa 430 sứ đồng Chuôm 1.\nVề số tiền gia đình bà Ch nhận đền bù để mở rộng kênh Cửa Quán là tiền đền bù ruộng của gia đình bà Ch chứ không phải đền bù ruộng của gia đình bà T.\nTại bản tự khai ngày 08/11/2017 và trong quá trình giải quyết vụ án, bị đơn là vợ chồng ông Nguyễn Văn C, bà Hoàng Thị T (gia đình bà T) trình bày:\nGia đình bà T có mảnh ruộng tại sứ đồng Chuôm 1, thửa 430, trong đó có 01 sào 01 thước đổi của vợ chồng chị Vụ, anh C1 (gia đình chị V) từ năm 1995. Năm 1995 bà Ch có hỏi xin đổi đất để gia đình bà Ch sử dụng ruộng của gia đình bà T ở sứ đồng Chuôm 1, còn gia đình bà T sử dụng ruộng mạ tại thửa 401 của gia đình bà Ch.\nSau khi đổi xong hai gia đình đã đến ký sổ nộp sản (gia đình bà Ch ký nộp sản phần ruộng của gia đình bà T, còn gia đình bà T ký nộp sản phần ruông của gia đình bà Ch). Trong thời gian dồn điền đổi thửa gia đình bà T làm gì, gia đình bà Ch không có ý kiến hoặc phản đối. Khi Nhà nước đền bù tiền thu hồi đất tại thửa 430 ở sứ đồng Chuôm 1 để nạo vét kênh, gia đình bà Ch đã nhận tiền. Gia đình bà T đã khoét ao nuôi vịt nhưng gia đình bà Ch không có ý kiến gì; khi xã không cho đào ao vì để giữ mặt bằng, bà T có xuống nói với bà Ch trả lại ruộng, nhưng bà Ch nói “người lớn nói với nhau và tao với mày đã hứa lời nói như dao chém đất”. Đến năm 2003 gia đình bà T đã xây hai bên, san lấp thành vườn, gia đình bà Ch không có ý kiến phản kháng gì mà còn cho bà T vay 3.000.000 đồng để lấy tiền bồi trúc đất mạ. Thời điểm đổi đất, mảnh đất của gia đình bà Ch canh tác rất khó khăn, nay gia đình bà T đã bỏ bao công sức đến ngày hôm nay mới được như vậy và việc đổi là vĩnh viễn, nên bà T, ông C không đồng ý trả lại 297 m2 đất mạ tại thửa 401 cho gia đình bà Ch.\nTại bản tự khai ngày 23/11/2017, bản tự khai ngày 28/11/2017 và trong quá trình giải quyết vụ án, người có quyền, nghĩa vụ liên quan là ông Phạm Văn Th, bà Nguyễn Thị H trình bày: Gia đình ông Th có 105 m2 đất mạ tại thửa số 401, tờ bản đồ số 5b, đã được cấp giấy chứng nhận quyền sử dụng đất. Năm 1997 gia đình ông Th có đổi cho gia đình bà Ch 105 m2 đất mạ nêu trên, để gia đình ông Th lấy ruộng của gia đình bà Ch tại vùng 1 Cửa Kho, khi đó hai bên chỉ chuyển đổi bằng miệng, đến năm 2017 mới viết giấy chuyển đổi đất cho ông Kh. Việc gia đình bà Ch lấy đất mạ đã đổi của gia đình ông Th để đổi cho gia đình bà T như thế nào gia đình ông Th không biết. Nay ông Kh bà Ch làm gì với diện tích đất đã đổi của gia đình ông Th, là quyền của vợ chồng ông Kh, bà Ch, vợ chồng ông Th, bà H không có ý kiến gì.\nTại bản tự khai ngày 21/11/2017, biên bản lấy lời khai ngày 25/12/2017, người có quyền, nghĩa vụ liên quan là anh Nguyễn Văn C1, chị Nguyễn Thị V (xóm Tr A) trình bày: Vợ chồng anh C1, chị V (gia đình chị V) có mảnh ruộng khoảng hơn 01 sào tại đồng Chuôm 1, thôn Trung B, đã được cấp giấy chứng nhận quyền sử dụng đất mang tên bố anh C1 là ông Nguyễn Văn Kh1. Khoảng năm 1995 gia đình chị V đã đổi (bằng miệng) mảnh ruộng này cho gia đình bà T, gia đình chị V lấy ruộng của gia đình bà T và vẫn sử dụng cho đến nay. Sau đó, vợ chồng gia đình bà T sử dụng ruộng đã đổi của gia đình anh chị để đổi tiếp cho gia đình bà Ch như thế nào anh chị không biết. Việc đổi ruộng giữa gia đình chị V với gia đình bà T đã xong, anh chị không có ý kiến gì về việc gia đình bà T đổi ruộng cho gia đình bà Ch. Nay vợ chồng ông Kh, bà Ch kiện vợ chồng ông C, bà T tại Tòa án, gia đình anh C1, chị V không có yêu cầu hay đề nghị gì.\nTại biên bản lấy lời khai ngày 25/12/2017 người có quyền, nghĩa vụ liên quan là ông Nguyễn Văn Kh1, bà Đoàn Thị L trình bày: Gia đình ông Kh1 bà L có 456 m2 ruộng tại sứ đồng Chuôm 1, thuộc xóm Tr B, gia đình ông Kh1 bà L đã được cấp giấy chứng nhận quyền sử dụng đất. Mảnh ruộng này là tiêu chuẩn được chia của anh C1, nên vợ chồng ông Kh1 đã giao lại cho vợ chồng anh C1, chị V canh tác. Sau đó, gia đình chị V lấy ruộng ở đồng Chuôm 1 đổi cho gia đình bà T để lấy ruộng ở vùng Bốn Cửa. Việc gia đình bà T lấy ruộng của ông Kh1 bà L đã chuyển cho anh C1 đổi tiếp cho gia đình bà Ch như thế nào ông Kh1 bà L không biết. Nay ông Kh1 bà Ch kiện vợ chồng ông C bà T về việc chuyển đổi ruộng đất nêu trên, phía gia đình ông Kh1, bà L không có ý kiến gì.\nNgày 29/12/2017 Ủy ban nhân dân xã Khánh Hải xác nhận và cung cấp (BL 84-86): Năm 2006 UBND xã Khánh Hải tiến hành lập sổ nhận ruộng cho các hộ dân có đất 313 ký kê khai, đăng ký sử dụng tại các vị trí đã chuyển đổi sau dồn điền đổi thửa, cụ thể: Bà Đoàn Thị Ch đã ký nhận ruộng tại thửa số 430, vị trí sứ Chuôm 1, diện tích là 456 m2 đất hai lúa (nguồn gốc là của gia đình ông Kh1, gia đình ông C1 ở xóm Tr A). Gia đình ông C (T) đã ký nhận ruộng thửa số 401 (năm 2006 là thửa 418) tờ bản đồ số 5b vị trí sứ cửa ông Phô diện tích 288m2 (nguồn gốc là đất của gia đình bà Ch và gia đình ông Th).\nTheo yêu cầu của nguyên đơn Tòa án đã triệu tập người làm chứng là bà Vũ Thị Kim L - công chức địa chính xã Khánh Hải đến phiên tòa, ngày 26/9/2018 bà L có báo cáo lý do không tham dự phiên tòa và trình bày ý kiến như sau: Giữa hộ ông Phạm Văn Kh và hộ ông Nguyễn Văn C có sự chuyển đổi ruộng cho nhau. Đối với xã Khánh Hải có đặc thù đất màu xen lẫn với đất hai lúa, đồng ruộng không đồng đều nên phương án dồn điền đổi thửa dựa trên tính tự nguyện, tự chuyển đổi của các nhóm. Xóm Tr A và Tr B trước đây là một xóm tách ra nên các hộ dân của hai xóm tự chuyển đổi cho nhau. Sau khi các hộ thống nhất dồn đổi, ban chỉ đạo của xóm lập sổ nhận ruộng, kê khai từng vị trí, tờ thửa, diện tích sau khi chuyển đổi cho các hộ dân ký công nhận. Hộ ông Kh, Bà Đoàn Thị Ch đã ký vào trang sổ số 32 công nhận vị trí tại tờ 5b, thửa 430, diện tích 456m2 đất hai lúa, xứ đồng Chuôm 1. Hộ ông Nguyễn Văn C đã ký vào trang số 30, tờ 5b, thửa 418 (năm 2006 là thửa 418, trước đó là thửa 401), diện tích 288m2 đất hai lúa ở xứ đồng cửa ông Phô, hai hộ từ khi chuyển đổi đất và sử dụng ổn định. Sổ nhận ruộng lập năm 2006, được UBND xã Khánh Hải, Phòng Tài nguyên và Môi trường huyện Yên Khánh ký xác nhận, công nhận kết quả sau dồn điền đổi thưa, mỗi xóm có 01 quyển. Tại thời điểm đó không thu hồi lại GCNQSDĐ cũ để chinh lý, không cấp đổi GCNQSDĐ mới. Hiện nay, nếu có thu hồi đất thì đều lấy sổ nhận ruộng để làm căn cứ.\nTại bản án số 02/2018/DS-ST ngày 19 tháng 4 năm 2018 Tòa án nhân dân huyện Yên Khánh quyết định, xử:\n- Bác yêu cầu khởi kiện của vợ chồng ông Phạm Văn Kh và bà Đoàn Thị Ch về việc buộc vợ chồng ông Nguyễn Văn C và bà Hoàng Thị T phải tháo dỡ toàn bộ tài sản, hoa màu trên đất và trả lại 297 m2 đất mạ, tại thửa số 401 (nay là thửa 418), tờ bản đồ số 5b xã Khánh Hải, địa chỉ thửa đất tại xóm Tr B, thôn Đông Mai, xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình.\n- Về án phí dân sự sơ thẩm và chi phí tố tụng:\n+ Về án phí: Buộc vợ chồng ông Phạm Văn Kh và bà Đoàn Thị Ch phải nộp 300.000 đồng án phí dân sự sơ thẩm, được trừ vào số tiền tạm ứng án phí ông Kh đã nộp là 386.000 đồng, theo biên lại thu tiền tạm ứng án phí số AA/2013/0001792 ngày 01/11/2017 của Chị cục Thi hành án dân sự huyện Yên Khánh, vợ chồng ông Kh được hoàn lại số tiền chênh lệch là 86.000 đồng.\n+ Về chi phí tố tụng: Buộc vợ chồng ông Phạm Văn Kh và bà Đoàn Thị Ch phải chịu 1.150.000 đồng chi phí thẩm định và chi phí định giá tài sản; ông Kh đã nộp đủ chi phí thẩm định và chi phí định giá tài sản.\nNgoài ra, bản án còn tuyên quyền kháng cáo đối với các bên đương sự theo quy định của pháp luật.\nKhông nhất trí với bản án sơ thẩm, ngày 27 tháng 4 năm 2018 ông Phạm Văn Kh, bà Đoàn Thị Ch kháng cáo toàn bộ bản án sơ thẩm số 02/2018/DS-ST ngày 19 tháng 4 năm 2018 của Tòa án nhân dân huyện Yên Khánh và đề nghị Tòa án cấp phúc thẩm giải quyết theo hướng buộc gia đình ông C, bà T tháo dỡ toàn bộ tài sản, hoa màu trả lại cho ông Kh, bà Ch 297 m2 đất mạ, tại thửa số 401 (nay là thửa 418), tờ bản đồ số 5b xã Khánh Hải. Lý do: Tòa án cấp sơ thẩm đánh giá chứng cứ không khách quan, thiếu minh bạch, tuyên án trái ngược với thực tế.\nTại đơn kháng cáo ngày 02/5/2018, được sửa đổi ngày 10/5/2018 ông Phạm Văn Th kháng cáo đề nghị Tòa án cấp phúc thẩm xử theo hướng buộc gia đình ông C, bà T tháo dỡ toàn bộ tài sản, hoa màu trả lại 105m2 đất mạ của gia đình ông Th để trả lại cho ông Kh, bà Ch.\nTại phiên tòa phúc thẩm:\nNguyên đơn ông Phạm Văn Kh và người đại diện theo ủy quyền của bà Đoàn Thị Ch vẫn giữ nguyên yêu cầu khởi kiện và yêu cầu kháng cáo.\nNgười có quyền lợi, nghĩa vụ liên quan ông Phạm Văn Th giữ nguyên yêu cầu kháng cáo.\nĐại diện Viện kiểm sát nhân dân tỉnh Ninh Bình đã phát biểu ý kiến về việc tuân theo pháp luật của Thẩm phán, Hội đồng xét xử, Thư ký phiên tòa và của những người tham gia tố tụng trong quá trình giải quyết vụ án ở giai đoạn xét xử phúc thẩm và đề nghị Hội đồng xét xử:\n- Áp dụng: Khoản 1 Điều 308, Điều 148 của Bộ luật tố tụng dân sự; điểm đ khoản 1 Điều 12 Nghị quyết số 326/2016/UBTVQH14 ngày 30 tháng 12 năm 2016 của Ủy ban Thường vụ Quốc hội.\n- Bác yêu cầu kháng cáo của ông Phạm Văn Kh, bà Đoàn Thị Ch, ông Phạm Văn Th, giữ nguyên bản án sơ thẩm số: 02/2018/DS-ST ngày 19 tháng 4 năm 2018 của Tòa án nhân dân huyện Yên Khánh.\n- Ông Kh, bà Ch là người cao tuổi nên được miễn án phí, ông Th phải nộp án phí dân sự phúc thẩm.\nNHẬN ĐỊNH CỦA TÒA ÁN\n[1] Ông Phạm Văn Kh, bà Đoàn Thị Ch và ông Phạm Văn Th là các đương sự trong vụ án nên có quyền kháng cáo bản án. Ông Kh, bà Ch, ông Th nộp đơn kháng cáo và biên lai thu tiền tạm ứng án phí phúc thẩm trong hạn luật định, hình thức, nội dung đơn kháng cáo phù hợp với quy định tại Điều 272 của Bộ luật tố tụng dân sự, do đó được xem xét theo trình tự, thủ tục phúc thẩm.\n[2] Tòa án nhân dân huyện Yên Khánh thụ lý, giải quyết theo thủ tục sơ thẩm Đơn khởi kiện ngày 31/10/2017 của ông Phạm Văn Kh, bà Đoàn Thị Ch là đúng thẩm quyền được quy định tại các Điều 26, 35, 39 của Bộ luật tố tụng dân sự. Hội đồng xét xử sơ thẩm trong bản án đúng quy định tại các Điều 11, 12, 14, 63 của Bộ luật tố tụng dân sự. Trong quá trình giải quyết vụ án, Tòa án cấp sơ thẩm đã thực hiện đầy đủ các thủ tục tố tụng, ban hành, tống đạt các văn bản tố tụng của Tòa án và thu thập chứng cứ đúng trình tự theo quy định của Bộ luật tố tụng dân sự.\n[3] Xét về nội dung vụ án và yêu cầu kháng cáo:\n[3.1] Trên cơ sở lời khai nguyên đơn là ông Phạm Văn Kh và bà Đoàn Thị Ch, bị đơn là ông Nguyễn Văn C và bà Hoàng Thị T, người có quyền lợi, nghĩa vụ liên quan là ông Phạm Văn Th, bà Nguyễn Thị H, ông Nguyễn Văn Kh1, bà Đoàn Thị L, anh Nguyễn Văn C1, chị Nguyễn Thị V và Sổ nhận ruộng sau khi dồn điền đổi thửa lập năm 2006 Quyển 1 Thôn Đ, xã Khánh Hải, huyện Yên Khánh đủ căn cứ xác định:\nCác hộ gia đình nêu trên được Nhà nước giao đất nông nghiệp để sản xuất. Tại thửa số 401, tờ bản đồ số 5b, xã Khánh Hải, huyện Yên Khánh, gia đình bà Ch được quyền sử dụng 297 m2 đất mạ; trong đó, đất được giao là 192m2 và 105m2 là đất nhận chuyển đổi của gia đình ông Th, khi chuyển đổi ruộng cho nhau các bên tự thỏa thuận bằng miệng.\nTại sứ đồng Chuôm 1, thửa 430, tờ bản đồ số 5b, xã Khánh Hải, gia đình bà T có một mảnh ruộng 456 m2; trong đó có một phần (hơn 01 sào) nhận chuyển đổi của gia đình chị V, khi chuyển đổi ruộng cho nhau các bên tự thỏa thuận bằng miệng.\nKhoảng từ năm 1997 đến năm 1999 để thuận tiện cho việc canh tác, gia đình bà Ch và gia đình bà T thỏa thuận bằng miệng chuyển đổi đất cho nhau: Gia đình bà Ch sử dụng thửa ruộng của gia đình bà T ở sứ đồng Chuôm 1, thửa 430, tờ bản đồ số 5b; còn gia đình bà T sử dụng ruộng mạ tại thửa 401, tờ bản đồ số 5b của gia đình bà Ch. Sau khi chuyển đổi đất, hai gia đình đã ký đăng ký sử dụng vào sổ nhận ruộng sau khi dồn điền đổi thửa lập năm 2006 Quyển 1 Thôn Đ, xã Khánh Hải, huyện Yên Khánh. Gia đình bà Ch đăng ký sử dụng 456 m2 đất lúa tại xứ đồng Chuôm 1, thửa 430, tờ bản đồ số 5b. Gia đình bà T đăng ký sử dụng 288 m2 đất lúa tại xứ đồng Cửa ông Phô, thửa 418 (trước đó là thửa 401), tờ bản đồ số 5b. Hai hộ gia đình sử dụng các thửa đất chuyển đổi ổn định cho đến năm 2017 thì phát sinh tranh chấp.\n[3.2] Hội đồng xét xử thấy: Việc chuyển đổi đất nông nghiệp giữa các gia đình là trên cơ sở tự nguyện, xuất phát từ nhu cầu sử dụng, phù hợp với điều kiện canh tác của mỗi bên. Sau khi chuyển đổi đất, các bên đã đăng ký, kê khai và được ghi nhận tại sổ nhận ruộng đối với diện tích đất đổi và trực tiếp canh tác, sử dụng ổn định, liên tục cho đến nay đã được khoảng 20 năm, quá trình sử dụng đất gia đình bà T đã xây tường bao, lán bán mái và cải tạo một phần đất để trồng cây ăn quả.\n[3.3] Trong thực tế việc đổi đất giữa các hộ gia đình (gia đình ông Th, gia đình bà Ch, gia đình bà T, gia đình chị V) diễn ra từ khoảng năm 1995 - 1999, tuy nhiên các chứng cứ có trong hồ sơ thể hiện năm 2006 các bên mới làm thủ tục đăng ký, kê khai diện tích đất đã đổi tại chính quyền địa phương thông qua việc ký đăng ký sử dụng vào sổ nhận ruộng sau khi dồn điền đổi thửa (Quyển 1 Thôn Đ, xã Khánh Hải, huyện Yên Khánh), các thủ tục khác như kê khai tính thuế cũng từ khi đăng ký. Việc các đương sự chuyển đổi đất cho nhau là tự nguyện, phù hợp với quy định tại khoản 2 Điều 113 Luật đất đai năm 2003; Điều 4, khoản 2 Điều 170 Bộ luật dân sự năm 2005 và có nội dung hình thức tương tự như Án lệ số 15/2017/AL “về công nhận thỏa thuận miệng của các đương sự trong việc chuyển đổi quyền sử dụng đất nông nghiệp”. Việc chuyển đổi đất nông nghiệp của các đương sự diễn ra trước khi có chủ trương dồn điền đổi thửa của Nhà nước năm 2003 nhưng nội dung, hình thức hoàn toàn phù hợp với chủ trương dồn điền đổi thửa “Dân chủ, công bằng, hợp lý, công khai, tự nguyện, tự thỏa thuận thực hiện”. Để ổn định tình hình chính trị địa phương, ổn định sản xuất và tránh gây xáo trộn không cần thiết việc sử dụng đất của các hộ gia đình, cần phải công nhận việc chuyển đổi đất nông nghiệp giữa các đương sự là thực tế. Hộ gia đình ông Kh bà Ch được quyền sử dụng 456 m2 đất lúa tại thửa 430, tờ bản đồ số 5b, xứ đồng Chuôm 1. Hộ gia đình ông C, bà T được quyền sử dụng 288 m2 đất lúa thửa 418 (trước đó là thửa 401), tờ bản đồ số 5b tại xứ đồng Cửa ông Phô.\n[3.4] Từ các phân tích, nhận định nêu Hội đồng xét xử xét thấy Bản án số 02/2018/DS-ST ngày 19 tháng 4 năm 2018 Tòa án nhân dân huyện Yên Khánh bác yêu cầu khởi kiện của ông Kh bà Ch là có căn cứ. Yêu cầu kháng cáo của ông Kh, bà Ch và ông Th là không có căn cứ, không được chấp nhận, cần giữ nguyên bản án sơ thẩm nêu trên.\n[4] Về án phí dân sự phúc thẩm: Yêu cầu kháng cáo của ông Kh bà Ch, ông Th không được chấp nhận nhưng tại thời điểm xét xử phúc thẩm ông Kh bà Ch đã đủ 60 tuổi là người cao tuổi, nên được miễn án phí dân sự phúc thẩm; ông Th phải nộp án phí đân sự phúc thẩm theo quy định tại Nghị quyết số 326/2016/UBTVQH14 ngày 30 tháng 12 năm 2016 của Ủy ban Thương vụ Quốc hội.\nVì các lẽ trên;\nQUYẾT ĐỊNH\nCăn cứ vào khoản 1 Điều 308, Điều 147, 148, 157, 158, 165,166 của Bộ luật tố tụng dân sự;\nCăn cứ khoản 2 Điều 113 Luật đất đai năm 2003; khoản 3 Điều 210 của Luật Đất đai năm 2013; Điều 4, khoản 2 Điều 170 Bộ luật dân sự năm 2005.\nCăn cứ điểm đ khoản 1 Điều 12 Nghị quyết số 326/2016/UBTVQH14 ngày 30 tháng 12 năm 2016 của Ủy ban Thường vụ Quốc hội.\n1. Giữ nguyên bản án dân sự sơ thẩm số 02/2018/DS-ST ngày 19 tháng 4 năm 2018 của Tòa án nhân dân huyện Yên Khánh, xử:\n1.1. Bác yêu cầu khởi kiện của vợ chồng ông Phạm Văn Kh và bà Đoàn Thị Ch về việc buộc vợ chồng ông Nguyễn Văn C và bà Hoàng Thị T phải tháo dỡ toàn bộ tài sản, hoa màu trên đất và trả lại 297 m2 đất mạ, tại thửa số 401 (nay là thửa 418), tờ bản đồ số 5b xã Khánh Hải, địa chỉ thửa đất tại xóm Tr B, thôn Đ, xã Khánh Hải, huyện Yên Khánh, tỉnh Ninh Bình.\n1.2. Về án phí dân sự sơ thẩm và chi phí tố tụng:\n- Về án phí: Buộc vợ chồng ông Phạm Văn Kh và bà Đoàn Thị Ch phải nộp 300.000 đồng (Ba trăm nghìn đồng) án phí dân sự sơ thẩm, được trừ vào số tiền tạm ứng án phí ông Kh đã nộp là 386.000 đồng (Ba trăm tám mươi sáu nghìn đồng), theo biên lại thu tiền tạm ứng án phí số AA/2013/0001792 ngày 01/11/2017 của Chị cục Thi hành án dân sự huyện Yên Khánh; vợ chồng ông Kh được hoàn lại số tiền chênh lệch là 86.000 đồng (Tám mươi sáu nghìn đồng).\n- Về chi phí tố tụng: Buộc vợ chồng ông Phạm Văn Kh và bà Đoàn Thị Ch phải chịu 1.150.000 đồng (Một triệu một trăm năm mươi nghìn đồng) chi phí thẩm định và chi phí định giá tài sản; ông Kh, bà Ch đã nộp đủ chi phí thẩm định và chi phí định giá tài sản.\n2. Về án phí dân sự phúc thẩm:\n- Ông Phạm Văn Kh, bà Đoàn Thị Ch được miễn án phí dân sự phúc thẩm. Hoàn trả lại cho ông Phạm Văn Kh 300.000 đồng (Ba trăm nghìn đồng) tiền tạm ứng án phí phúc thẩm đã nộp, theo biên lại thu tiền tạm ứng án phí số AA/2013/0001828 ngày 27/4/2018 của Chị cục thi hành án dân sự huyện Yên Khánh.\n- Ông Phạm Văn Th phải nộp 300.000 đồng (Ba trăm nghìn đồng) án phí dân sự phúc thẩm, nhưng được trừ vào số tiền tạm ứng án phí dân sự phúc thẩm đã nộp là 300.000 đồng (Ba trăm nghìn đồng), theo biên lai số AA/2013/0001829 ngày 10/5/ 2018 của Chi cục thi hành án dân sự huyện Yên Khánh; ông Th đã nộp đủ án phí dân sự phúc thẩm.\n3. Bản án phúc thẩm có hiệu lực pháp luật kể từ ngày tuyên án (17/10/2018)."
        }
      }
    }
  ],

  // ── Case-specific extracted payload for quick-fill buttons ──
  _mockExtractedByCase: {
    1: {
      summary: 'Bản án phúc thẩm về tranh chấp tài sản sau ly hôn, tập trung vào việc chia tài sản chung, xác định tài sản riêng, xử lý các khoản nợ chung và xem xét yêu cầu độc lập của người có quyền lợi, nghĩa vụ liên quan đối với một số thửa đất.',
      facts: [
        'Nguyên đơn và bị đơn đã ly hôn theo bản án sơ thẩm trước đó.',
        'Do bản án sơ thẩm bị hủy về phần tài sản và các đương sự không tự thỏa thuận được, vụ án được đưa ra xét xử phúc thẩm để giải quyết tranh chấp về tài sản chung và nợ chung.',
        'Nguyên đơn yêu cầu chia tài sản chung và nợ chung thành hai phần bằng nhau.',
        'Bị đơn cho rằng một số tài sản là tài sản riêng và đề nghị Tòa án giải quyết theo quy định.',
        'Người có quyền lợi, nghĩa vụ liên quan (mẹ của bị đơn) yêu cầu đòi lại một số thửa đất mà bà cho rằng là tài sản của mình.',
        'Các bên có các khoản nợ chung và các khoản nợ riêng.',
        'Bản án sơ thẩm đã tuyên chia tài sản và nghĩa vụ trả nợ.',
        'Bị đơn và người có quyền lợi, nghĩa vụ liên quan (mẹ bị đơn) đã kháng cáo bản án sơ thẩm.',
        'Viện trưởng Viện kiểm sát nhân dân huyện Đ đã kháng nghị bản án sơ thẩm.'
      ],
      issue: [
        'Việc phân chia tài sản chung và nợ chung giữa nguyên đơn và bị đơn sau ly hôn có đúng quy định pháp luật và đảm bảo quyền lợi của các bên hay không?',
        'Yêu cầu đòi lại tài sản của người có quyền lợi, nghĩa vụ liên quan (mẹ bị đơn) có căn cứ pháp lý hay không?',
        'Việc áp dụng án lệ của Tòa án cấp sơ thẩm có chính xác hay không?',
        'Việc xác định thẩm quyền giải quyết vụ án của Tòa án cấp sơ thẩm có đúng quy định hay không?',
        'Việc tính toán và phân bổ án phí dân sự sơ thẩm và phúc thẩm có chính xác hay không?'
      ],
      rule: [
        'Bộ luật Tố tụng dân sự quy định về thẩm quyền giải quyết vụ án và trình tự thủ tục tố tụng.',
        'Luật Hôn nhân và Gia đình quy định về nguyên tắc chia tài sản chung, nợ chung của vợ chồng khi ly hôn.',
        'Án lệ số 03/2016/AL được áp dụng trong trường hợp có tình tiết tương tự.',
        'Pháp lệnh về án phí, lệ phí Tòa án và các Nghị quyết hướng dẫn quy định về mức thu, miễn, giảm, thu, nộp, quản lý và sử dụng án phí, lệ phí Tòa án.'
      ],
      analysis: [
        'Hội đồng xét xử phúc thẩm nhận định rằng việc xác định quan hệ pháp luật của vụ án sơ thẩm là chưa chính xác nhưng không ảnh hưởng đến bản chất vụ án.',
        'Đối với kháng cáo của người có quyền lợi, nghĩa vụ liên quan (mẹ bị đơn), Tòa án phúc thẩm xét thấy các thửa đất tranh chấp có nguồn gốc do cha mẹ bà tạo dựng và đã giao cho bị đơn, nguyên đơn quản lý, sử dụng trong thời gian dài, được cấp giấy chứng nhận quyền sử dụng đất và thay đổi cơ cấu cây trồng mà không có ý kiến phản đối. Do đó, yêu cầu đòi lại toàn bộ các thửa đất là không có căn cứ. Tuy nhiên, ghi nhận sự tự nguyện giao lại một phần diện tích đất.',
        'Đối với kháng cáo của bị đơn, Tòa án phúc thẩm xem xét lại việc phân chia tài sản chung, có tính đến nguồn gốc tài sản và sự đóng góp của các bên. Tòa án xác định lại tổng giá trị tài sản chung và phân chia theo tỷ lệ phù hợp, đồng thời điều chỉnh nghĩa vụ thanh toán chênh lệch giữa các bên.',
        'Kháng nghị của Viện kiểm sát về thẩm quyền giải quyết vụ án được rút lại. Kháng nghị về việc áp dụng án lệ được xem xét và cho rằng việc áp dụng là phù hợp.',
        'Tòa án phúc thẩm đã điều chỉnh lại việc tính toán án phí dân sự sơ thẩm và phúc thẩm cho các đương sự, có xem xét đến các quy định về miễn, giảm án phí đối với người cao tuổi và các trường hợp khác.',
        'Tòa án phúc thẩm cũng bổ sung và điều chỉnh lại việc tuyên án đối với một số vấn đề như quyền sử dụng riêng đối với tài sản thừa kế và nghĩa vụ trả nợ chung để đảm bảo tính chính xác và khả thi trong thi hành án.'
      ],
      conclusion: [
        'Chấp nhận một phần kháng cáo của bị đơn và người có quyền lợi, nghĩa vụ liên quan.',
        'Không chấp nhận kháng nghị của Viện kiểm sát nhân dân huyện Đ.',
        'Sửa một phần bản án sơ thẩm về phần án phí và điều chỉnh lại việc tuyên án.',
        'Giao các tài sản chung cho nguyên đơn và bị đơn theo tỷ lệ và giá trị đã được xác định.',
        'Ghi nhận sự tự nguyện giao lại một phần tài sản cho người có quyền lợi, nghĩa vụ liên quan.',
        'Buộc các bên thực hiện nghĩa vụ trả nợ theo quy định.',
        'Điều chỉnh lại án phí dân sự sơ thẩm và phúc thẩm.',
        'Các đương sự có quyền liên hệ cơ quan nhà nước có thẩm quyền để điều chỉnh giấy chứng nhận quyền sử dụng đất.'
      ]
    },
    2: {
      summary: 'Bản án phúc thẩm về tranh chấp hợp đồng chuyển đổi quyền sử dụng đất nông nghiệp giữa các hộ gia đình, xem xét hiệu lực thỏa thuận miệng, quá trình đăng ký sử dụng đất sau dồn điền đổi thửa và yêu cầu đòi lại đất mạ của nguyên đơn.',
      facts: [
        'Nguyên đơn và bị đơn là hàng xóm, có thỏa thuận miệng về việc chuyển đổi quyền sử dụng đất nông nghiệp để thuận tiện canh tác.',
        'Nguyên đơn cho rằng bị đơn đã nhận đất mạ của mình nhưng không trả lại đất lúa đã nhận.',
        'Bị đơn cho rằng việc chuyển đổi là vĩnh viễn và đã cải tạo đất, không đồng ý trả lại.',
        'Các bên đã đăng ký, kê khai diện tích đất đã đổi tại sổ nhận ruộng sau khi dồn điền đổi thửa vào năm 2006 và sử dụng ổn định trong nhiều năm.',
        'Tòa án cấp sơ thẩm đã bác yêu cầu của nguyên đơn.',
        'Nguyên đơn và một người có quyền lợi, nghĩa vụ liên quan kháng cáo bản án sơ thẩm.'
      ],
      issue: [
        'Liệu thỏa thuận miệng về chuyển đổi quyền sử dụng đất nông nghiệp giữa các bên có được công nhận và có hiệu lực pháp luật hay không?',
        'Bị đơn có nghĩa vụ trả lại đất mạ cho nguyên đơn hay không?'
      ],
      rule: [
        'Luật Đất đai năm 2003 quy định về việc chuyển đổi quyền sử dụng đất.',
        'Bộ luật Dân sự năm 2005 quy định về các giao dịch dân sự và hợp đồng.',
        'Án lệ số 15/2017/AL về công nhận thỏa thuận miệng của các đương sự trong việc chuyển đổi quyền sử dụng đất nông nghiệp.',
        'Bộ luật Tố tụng dân sự quy định về trình tự, thủ tục giải quyết vụ án dân sự.'
      ],
      analysis: [
        'Việc chuyển đổi đất nông nghiệp giữa các bên diễn ra trên cơ sở tự nguyện, xuất phát từ nhu cầu sử dụng và phù hợp với điều kiện canh tác.',
        'Sau khi chuyển đổi, các bên đã đăng ký, kê khai và được ghi nhận tại sổ nhận ruộng, đồng thời sử dụng ổn định trong thời gian dài.',
        'Việc chuyển đổi đất nông nghiệp của các đương sự diễn ra trước khi có chủ trương dồn điền đổi thửa của Nhà nước nhưng nội dung, hình thức hoàn toàn phù hợp với chủ trương này.',
        'Tòa án cần công nhận việc chuyển đổi đất nông nghiệp giữa các đương sự để ổn định tình hình và tránh gây xáo trộn.',
        'Bản án sơ thẩm bác yêu cầu của nguyên đơn là có căn cứ.',
        'Yêu cầu kháng cáo của nguyên đơn và người có quyền lợi, nghĩa vụ liên quan là không có căn cứ.'
      ],
      conclusion: [
        'Giữ nguyên bản án sơ thẩm, bác yêu cầu khởi kiện của nguyên đơn về việc buộc bị đơn trả lại đất mạ.',
        'Nguyên đơn và người có quyền lợi, nghĩa vụ liên quan không được chấp nhận kháng cáo.',
        'Nguyên đơn được miễn án phí dân sự phúc thẩm do thuộc trường hợp người cao tuổi.',
        'Người có quyền lợi, nghĩa vụ liên quan phải chịu án phí dân sự phúc thẩm theo quy định.'
      ]
    }
  },

  // ── Fill extracted fields to dynamic sections ────────────
  _fillExtractedSections: function (data) {
    var self = this;
    if (!data || typeof data !== 'object') return;

    $('#cr-dynamic-sections .cr-dyn-section').each(function () {
      var slug = $(this).data('slug');
      var type = $(this).data('type');
      if (type === 'STRING') {
        var val = data[slug] !== undefined ? (data[slug] || '') : '';
        $(this).find('textarea[data-key]').val(val).trigger('input');
      } else {
        var arr = Array.isArray(data[slug]) ? data[slug] : [];
        var listPrefix = 'cr-dyn-' + slug;
        var $list = $('#' + listPrefix + '-list');
        $list.empty();
        if (arr.length) {
          arr.forEach(function (v, i) { $list.append(self._makeItemRow(listPrefix, i, v)); });
        } else {
          $list.append(self._makeItemRow(listPrefix, 0, ''));
        }
      }
    });

    $('.cr-section').addClass('section-flash');
    setTimeout(function () { $('.cr-section').removeClass('section-flash'); }, 800);
    self._renderLucideIcons();
  },

  // ── Fill data from Chrome Extension ──────────────────────
  _fillFromExtension: function (data) {
    if (!data) return;
    var self = this;

    /* Set mode to auto */
    self._setMode('auto');
    self._fillExtractedSections(data);
  },

  // ── Check & load extension data from chrome.storage ─────
  _checkExtensionData: function () {
    var self = this;

    // Check if URL has ?from=extension
    var hash = window.location.hash || '';
    if (hash.indexOf('from=extension') === -1) return;

    // Try reading from localStorage (set by bridge.js)
    var stored = localStorage.getItem('lawfinder_extension_data');
    if (stored) {
      try {
        var parsed = JSON.parse(stored);
        // Only use if less than 5 minutes old
        if (parsed.timestamp && (Date.now() - parsed.timestamp < 300000)) {
          self._fillFromExtension(parsed.data);
          // Clear after use
          localStorage.removeItem('lawfinder_extension_data');
          // Clean hash
          window.location.hash = '#caserepo';
          return;
        }
      } catch (e) {
        console.warn('Error parsing extension data:', e);
      }
    }

    // Fallback: listen for delayed message from bridge
    var handler = function (event) {
      if (event.data && event.data.type === 'LAWFINDER_FILL_DATA') {
        self._fillFromExtension(event.data.payload);
        window.removeEventListener('message', handler);
        window.location.hash = '#caserepo';
      }
    };
    window.addEventListener('message', handler);
    // Auto-cleanup after 30s
    setTimeout(function () { window.removeEventListener('message', handler); }, 30000);
  },

  // ── Settings helpers ───────────────────────────────────────
  _defaultSettings: function () {
    return {
      improveAccuracy: true,
      thresholdVectordb: 75,
      rescoringMinscore: 75
    };
  },

  _loadSettings: function () {
    var base = this._defaultSettings();

    // Đọc từ localStorage (sync). Server data được fetch async sau render.
    try {
      var raw = localStorage.getItem(this._settingsStorageKey);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            improveAccuracy: parsed.improveAccuracy !== false,
            thresholdVectordb: parsed.thresholdVectordb != null ? Number(parsed.thresholdVectordb) : base.thresholdVectordb,
            rescoringMinscore: parsed.rescoringMinscore != null ? Number(parsed.rescoringMinscore) : base.rescoringMinscore
          };
        }
      }
    } catch (e) {
      console.warn('Invalid retrievalSettings in localStorage:', e);
    }

    return base;
  },

  _fetchSettingsFromServer: function () {
    var self = this;
    $.ajax({
      type: 'GET',
      url: AppConfig.apiUrl(AppConfig.API_SETTING_RETRIEVAL),
      data: { screenName: 'RetrievalSettingScreen' },
      success: function (res) {
        var payload = res;
        if (payload && typeof payload === 'object' && payload.data !== undefined) {
          payload = payload.data;
        }

        if (typeof payload === 'string') {
          try {
            payload = JSON.parse(payload);
          } catch (e) {
            console.warn('Invalid retrieval settings JSON string from server:', e);
            return;
          }
        }

        if (payload && typeof payload === 'object') {
          var base = self._defaultSettings();
          var d = payload;
          var s = {
            improveAccuracy: d.improveAccuracy !== false,
            thresholdVectordb: d.thresholdVectordb != null ? Number(d.thresholdVectordb) : base.thresholdVectordb,
            rescoringMinscore: d.rescoringMinscore != null ? Number(d.rescoringMinscore) : base.rescoringMinscore
          };
          self._currentSettings = s;
          localStorage.setItem(self._settingsStorageKey, JSON.stringify(s));
          self._syncSettingsForm();
        }
      }
    });
  },

  _debouncedFetchSettingsFromServer: function (delayMs) {
    var self = this;
    var wait = typeof delayMs === 'number' ? delayMs : 700;
    clearTimeout(self._settingsFetchTimer);
    self._settingsFetchTimer = setTimeout(function () {
      self._fetchSettingsFromServer();
    }, wait);
  },

  _saveSettings: function (settings) {
    var payload = {
      improveAccuracy: !!settings.improveAccuracy,
      thresholdVectordb: Number(settings.thresholdVectordb),
      rescoringMinscore: Number(settings.rescoringMinscore)
    };

    this._currentSettings = payload;
    localStorage.setItem(this._settingsStorageKey, JSON.stringify(payload));
    $.ajax({
      type: 'POST',
      url: AppConfig.apiUrl(AppConfig.API_SETTING_RETRIEVAL),
      contentType: 'application/json',
      data: JSON.stringify(payload)
    });
    return payload;
  },

  _debouncedSaveSettings: function (delayMs) {
    var self = this;
    var wait = typeof delayMs === 'number' ? delayMs : 1200;
    $('#crs-save-status').html('<i data-lucide="loader-2" class="h-3.5 w-3.5 animate-spin"></i><span>Đang lưu...</span>');
    self._renderLucideIcons();
    clearTimeout(self._settingsSaveTimer);
    self._settingsSaveTimer = setTimeout(function () {
      self._saveSettings(self._collectSettingsForm());
      $('#crs-save-status').html('<i data-lucide="check" class="h-3.5 w-3.5 text-emerald-500"></i><span class="text-emerald-600">Đã lưu</span>');
      self._renderLucideIcons();
      setTimeout(function () { $('#crs-save-status').html(''); }, 2500);
    }, wait);
  },

  _syncSettingsForm: function () {
    var s = this._currentSettings || this._loadSettings();

    $('#crs-improve-accuracy-toggle').prop('checked', !!s.improveAccuracy);
    $('#crs-improve-accuracy-value').text(s.improveAccuracy ? 'Bật' : 'Tắt');

    $('#crs-threshold-vectordb').val(s.thresholdVectordb);
    $('#crs-threshold-vectordb-value').text(Number(s.thresholdVectordb) + '%');

    $('#crs-rescoring-minscore').val(s.rescoringMinscore);
    $('#crs-rescoring-minscore-value').text(Number(s.rescoringMinscore) + '%');

    this._toggleVerificationRow(!!s.improveAccuracy);
  },

  _toggleVerificationRow: function (show) {
    var $card = $('#crs-row-rescoring');
    var $input = $('#crs-rescoring-minscore');
    if (show) {
      $input.prop('disabled', false);
      $card.removeClass('opacity-60 pointer-events-none');
      $input.removeClass('cursor-not-allowed opacity-60');
    } else {
      $input.prop('disabled', true);
      $card.addClass('opacity-60 pointer-events-none');
      $input.addClass('cursor-not-allowed opacity-60');
    }
  },

  _collectSettingsForm: function () {
    return {
      improveAccuracy: $('#crs-improve-accuracy-toggle').is(':checked'),
      thresholdVectordb: parseInt($('#crs-threshold-vectordb').val(), 10),
      rescoringMinscore: parseInt($('#crs-rescoring-minscore').val(), 10)
    };
  },

  _openSettingsModal: function () {
    this._currentSettings = this._loadSettings();
    this._syncSettingsForm();
    this._debouncedFetchSettingsFromServer(400);
    var $modal = $('#caserepo-settings-modal');
    $modal.removeClass('pointer-events-none invisible opacity-0');
    $modal.addClass('pointer-events-auto visible opacity-100');
  },

  _closeSettingsModal: function () {
    var $modal = $('#caserepo-settings-modal');
    $modal.removeClass('pointer-events-auto visible opacity-100');
    $modal.addClass('pointer-events-none invisible opacity-0');
  },

  _openMatchDetailModal: function (title, contentHtml, pdfUrl) {
    $('#caserepo-match-detail-title').text(title);
    $('#caserepo-match-detail-body').html(contentHtml);
    var $pdfBtn = $('#btn-match-detail-view-pdf');
    if (pdfUrl) {
      $pdfBtn.attr('href', pdfUrl).show();
    } else {
      $pdfBtn.attr('href', '#').hide();
    }

    /* Reset filter to "matched" */
    $('.match-detail-filter-btn').removeClass('active');
    $('.match-detail-filter-btn[data-filter="matched"]').addClass('active');
    $('#caserepo-match-detail-body .match-detail-item[data-has-match="false"]').addClass('match-detail-item--hidden');
    $('#caserepo-match-detail-body .match-detail-item[data-has-match="true"]').removeClass('match-detail-item--hidden');

    /* Update count badges */
    var total   = $('#caserepo-match-detail-body .match-detail-item').length;
    var matched = $('#caserepo-match-detail-body .match-detail-item[data-has-match="true"]').length;
    $('#mdf-count-all').text(total ? '(' + total + ')' : '');
    $('#mdf-count-matched').text(matched ? '(' + matched + ')' : '');

    var $modal = $('#caserepo-match-detail-modal');
    $modal.removeClass('pointer-events-none invisible opacity-0');
    $modal.addClass('pointer-events-auto visible opacity-100');
    this._renderLucideIcons();
  },

  _closeMatchDetailModal: function () {
    var $modal = $('#caserepo-match-detail-modal');
    $modal.removeClass('pointer-events-auto visible opacity-100');
    $modal.addClass('pointer-events-none invisible opacity-0');
  },

  _renderLucideIcons: function () {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  },

  // ── Render ─────────────────────────────────────────────────
  render: function () {
    var html =
      '<div id="caserepo-root" class="relative space-y-4">' +

        /* ── Header Card ── */
        '<div class="relative isolate overflow-hidden rounded-[1.5rem] border border-white/30 bg-white/20 shadow-[0_10px_24px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.56),inset_0_-1px_0_rgba(255,255,255,0.16)] before:pointer-events-none before:absolute before:inset-[1px] before:rounded-[1.45rem] before:shadow-[inset_0_1px_0_rgba(255,255,255,0.72),inset_0_0_0_1px_rgba(255,255,255,0.2)] after:pointer-events-none after:absolute after:inset-[2px] after:rounded-[1.4rem] after:bg-[linear-gradient(130deg,rgba(255,255,255,0.52)_0%,rgba(255,255,255,0.14)_34%,rgba(255,255,255,0)_62%,rgba(125,211,252,0.08)_100%)]">' +
        
          '<div class="relative px-8 py-6">' +
            '<div class="absolute right-6 top-6">' +
              '<button id="btn-caserepo-settings" type="button"' +
                ' class="inline-flex items-center justify-center rounded-[12px] bg-white/35 p-2.5 text-sky-700 backdrop-blur-sm shadow-[0_10px_22px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.65)] hover:bg-white/48 hover:shadow-[0_14px_30px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.72)] focus:outline-none"' +
                ' title="Cài đặt truy xuất" aria-label="Cài đặt truy xuất">' +
                '<i data-lucide="settings-2" class="h-6 w-6"></i>' +
              '</button>' +
            '</div>' +
            '<div class="flex items-center gap-4 pr-16">' +
              '<div class="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 shadow-sm">' +
                '<i data-lucide="scale" class="h-9 w-9"></i>' +
              '</div>' +
              '<div>' +
                '<h2 class="m-0 font-bold leading-tight text-slate-900">Truy Xuất Kho Bản Án</h2>' +
                '<p class="m-0 text-slate-500">Tìm kiếm bản án tương tự từ kho dữ liệu bằng cách phân tích các đặc trưng pháp lý</p>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        /* ── Split Layout ── */
        '<div class="cr-main-glass relative isolate overflow-hidden rounded-[2rem] border border-white/50 bg-white/25 backdrop-blur-lg p-5 shadow-[0_14px_32px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.58),inset_0_-1px_0_rgba(255,255,255,0.14)] before:pointer-events-none before:absolute before:inset-[1px] before:rounded-[1.92rem] before:shadow-[inset_0_1px_0_rgba(255,255,255,0.74),inset_0_0_0_1px_rgba(255,255,255,0.24),inset_0_-12px_22px_rgba(99,102,241,0.06)] after:pointer-events-none after:absolute after:inset-[2px] after:rounded-[1.86rem] after:bg-[linear-gradient(132deg,rgba(255,255,255,0.5)_0%,rgba(255,255,255,0.2)_28%,rgba(255,255,255,0)_56%,rgba(56,189,248,0.08)_100%)]">' +
        '<div class="flex gap-5 items-start">' +

        /* ── Left Panel ── */
        '<div class="cr-scroll-col w-[45%] flex-none min-w-[300px] space-y-4">'  +

          /* Mode Toggle */
          '<div class="rounded-[1.5rem] border border-white/30 bg-white/50 px-5 py-4 shadow-[0_8px_18px_rgba(15,23,42,0.07)]">' +
            '<div class="flex flex-wrap items-center gap-3">' +
              '<span class="whitespace-nowrap font-semibold text-slate-700">Chế độ:</span>' +
              '<div class="flex gap-1.5">' +
                '<button id="btn-mode-auto" class="mode-btn mode-btn-active inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold focus:outline-none"><i data-lucide="zap" class="h-4 w-4"></i>Auto</button>' +
                '<button id="btn-mode-manual" class="mode-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold focus:outline-none"><i data-lucide="pen-line" class="h-4 w-4"></i>Manual</button>' +
              '</div>' +
              '<p id="mode-desc-text" class="m-0 min-w-[180px] flex-1 text-slate-500">' +
                '<span class="inline-block rounded-full bg-sky-50 px-2 py-0.5 font-bold text-sky-600">Auto</span> ' +
                'Nhập nội dung bản án và nhấn <strong>Extract</strong> để tự động phân tích.' +
              '</p>' +
            '</div>' +
          '</div>' +

          /* Section 0: Nội dung bản án */
          '<div class="cr-section rounded-[1.5rem] border border-white/30 bg-white/50 shadow-[0_8px_20px_rgba(15,23,42,0.08)]" id="section-noidung">' +
            '<div class="flex items-center gap-2.5 border-b border-white/25 px-5 pb-3 pt-4">' +
              '<span class="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-sky-600 font-bold text-white">0</span>' +
              '<h4 class="m-0 flex-1 font-semibold text-slate-800">Nội Dung Bản Án</h4>' +
              '<span class="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 font-semibold text-red-600">Bắt buộc</span>' +
            '</div>' +
            '<div class="space-y-3 p-5">' +
              '<textarea id="cr-noidung" rows="8" placeholder="Nhập toàn văn hoặc tóm lược nội dung bản án / vụ việc cần truy xuất…"' +
                ' class="w-full resize-y rounded-xl border border-sky-100 px-4 py-3 text-slate-700 placeholder-slate-400 transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/20"></textarea>' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<button id="btn-extract" class="inline-flex items-center gap-2 rounded-[12px] bg-white/40 px-5 py-2 font-semibold text-[#1f2937] backdrop-blur-sm shadow-[0_10px_22px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.62)] hover:bg-white/52 hover:shadow-[0_14px_30px_rgba(15,23,42,0.15),inset_0_1px_0_rgba(255,255,255,0.72)] focus:outline-none"><i data-lucide="microscope" class="h-4 w-4"></i>Phân Tích &amp; Extract</button>' +
                '<button id="btn-caserepo-search" class="inline-flex items-center gap-2 rounded-[12px] bg-white/40 px-5 py-2 font-semibold text-[#1f2937] backdrop-blur-sm shadow-[0_10px_22px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.62)] hover:bg-white/52 hover:shadow-[0_14px_30px_rgba(15,23,42,0.15),inset_0_1px_0_rgba(255,255,255,0.72)] focus:outline-none"><i data-lucide="search" class="h-5 w-5"></i>Tìm Kiếm</button>' +
                '<span id="extract-loading" class="inline-flex items-center gap-2 text-sky-600" style="display:none;"><i data-lucide="loader-circle" class="h-4 w-4 animate-spin"></i>Đang phân tích...</span>' +
                '<span id="search-loading" class="inline-flex items-center gap-2 text-sky-600" style="display:none;"><i data-lucide="loader-circle" class="h-4 w-4 animate-spin"></i>Đang tìm...</span>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1.5">' +
                '<button class="btn-fill-mock-json inline-flex items-center gap-1.5 rounded-[12px] bg-white/38 px-3 py-1.5 font-medium text-slate-700 backdrop-blur-sm shadow-[0_8px_18px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.58)] hover:bg-white/50 focus:outline-none" data-mock-index="0"><i data-lucide="flask-conical" class="h-4 w-4"></i>Case 1</button>' +
                '<button class="btn-fill-mock-json inline-flex items-center gap-1.5 rounded-[12px] bg-white/38 px-3 py-1.5 font-medium text-slate-700 backdrop-blur-sm shadow-[0_8px_18px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.58)] hover:bg-white/50 focus:outline-none" data-mock-index="1"><i data-lucide="flask-conical" class="h-4 w-4"></i>Case 2</button>' +
                '<button class="btn-fill-mock-json inline-flex items-center gap-1.5 rounded-[12px] bg-white/38 px-3 py-1.5 font-medium text-slate-700 backdrop-blur-sm shadow-[0_8px_18px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.58)] hover:bg-white/50 focus:outline-none" data-mock-index="2"><i data-lucide="flask-conical" class="h-4 w-4"></i>Case 3</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          /* Dynamic Sections (loaded from /app/v2/categories) */
          '<div id="cr-dynamic-sections" class="space-y-4">' +
            '<div id="cr-dyn-loading" class="flex items-center justify-center gap-2 rounded-[1.5rem] border border-white/30 bg-white/50 px-5 py-8 text-slate-400">' +
              '<i data-lucide="loader-circle" class="h-5 w-5 animate-spin"></i>Đang tải cấu hình...' +
            '</div>' +
          '</div>' +

        '</div>' + // left panel

        /* ── Right Panel ── */
        '<div class="cr-scroll-col min-w-0 flex-1 space-y-4">'  +

          /* Placeholder */
          '<div id="caserepo-results-placeholder" class="flex min-h-[280px] flex-col items-center justify-center rounded-[1.5rem] border-2 border-dashed border-white/50 bg-white/10 p-10 text-center shadow-[0_8px_20px_rgba(15,23,42,0.08)]">'   +
            '<i data-lucide="clipboard-list" class="mb-4 h-14 w-14 text-sky-300"></i>' +
            '<p class="m-0 mb-1 font-semibold text-slate-500">Kết quả tìm kiếm sẽ hiển thị tại đây</p>' +
            '<p class="m-0 text-slate-400">Nhập thông tin bản án và nhấn <strong>Tìm Kiếm</strong></p>' +
          '</div>' +

          /* Results wrapper */
          '<div id="caserepo-results" style="display:none;">' +
            '<div class="overflow-hidden rounded-[1.5rem] border border-white/30 bg-white/10 shadow-[0_8px_20px_rgba(15,23,42,0.08)]">' +
              '<div class="flex items-center justify-between border-b border-white/25 px-6 py-4">'   +
                '<h3 class="m-0 inline-flex items-center gap-2 font-bold text-slate-900"><i data-lucide="scale" class="h-5 w-5 text-sky-700"></i>Kết Quả Tìm Kiếm</h3>' +
                '<span id="results-count" class="text-slate-400"></span>' +
              '</div>' +
              '<div id="results-list" class="grid grid-cols-1 gap-3 p-3 lg:grid-cols-2"></div>' +
            '</div>' +
          '</div>' +

          /* PDF Panel */
          '<div id="caserepo-pdf-panel" class="overflow-hidden rounded-[1.5rem] border border-white/30 bg-white shadow-[0_8px_20px_rgba(15,23,42,0.08)]" style="display:none;">'   +
            '<div class="flex items-center justify-between bg-slate-900 px-5 py-3.5">' +
              '<h4 id="pdf-panel-title" class="m-0 inline-flex items-center gap-2 font-semibold text-white"><i data-lucide="file-text" class="h-5 w-5"></i><span id="pdf-panel-title-text">Xem Bản Án</span></h4>' +
              '<button id="btn-close-pdf-panel" class="inline-flex items-center gap-1.5 rounded-[12px] bg-white/20 px-3 py-1.5 font-semibold text-white backdrop-blur-sm shadow-[0_8px_18px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.4)] hover:bg-white/32 hover:shadow-[0_10px_22px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.52)] focus:outline-none"><i data-lucide="x" class="h-4 w-4"></i>Đóng</button>'   +
            '</div>' +
            '<div style="height:70vh;">' +
              '<iframe id="caserepo-pdf-iframe" title="Bản Án PDF" class="block h-full w-full border-none bg-gray-50" src=""></iframe>' +
            '</div>' +
          '</div>' +

        '</div>' + // right panel

      '</div>' + // flex
      '</div>' + // outer card

      /* ── Settings Modal ── */
      '<div id="caserepo-settings-modal" class="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none invisible opacity-0" style="transition:opacity 180ms ease,visibility 180ms ease;">' +
        '<div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" id="caserepo-settings-overlay"></div>' +
        '<div id="crs-modal-card" class="relative z-10 flex max-h-[90vh] w-[min(88vw,780px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.28)]">' +

          /* Modal header */
          '<div class="flex flex-shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4" style="background:linear-gradient(135deg,#0369a1 0%,#0284c7 60%,#38bdf8 100%);">' +
            '<div class="flex items-center gap-3">' +
              '<div class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg" style="background:rgba(255,255,255,0.18);">' +
                '<i data-lucide="settings-2" class="h-5 w-5 text-white"></i>' +
              '</div>' +
              '<div>' +
                '<p class="m-0 text-xs font-semibold" style="color:rgba(186,230,253,0.9);letter-spacing:.04em;text-transform:uppercase;">Cài đặt</p>' +
                '<h3 class="m-0 text-base font-bold text-white">Cài Đặt Truy Xuất Kho Bản Án</h3>' +
              '</div>' +
            '</div>' +
            '<div class="flex items-center gap-3">' +
              '<span id="crs-save-status" class="inline-flex items-center gap-1.5 text-sm" style="color:rgba(186,230,253,0.9);"></span>' +
              '<button id="btn-cr-settings-cancel" type="button" class="flex h-8 w-8 items-center justify-center rounded-lg text-white focus:outline-none" style="background:rgba(255,255,255,0.15);transition:background 150ms;" onmouseenter="this.style.background=\'rgba(255,255,255,0.28)\'" onmouseleave="this.style.background=\'rgba(255,255,255,0.15)\'" aria-label="Đóng cài đặt">' +
                '<i data-lucide="x" class="h-4 w-4"></i>' +
              '</button>' +
            '</div>' +
          '</div>' +

          /* Modal body – gradient cards */
          '<div id="crs-modal-scroll" class="flex-1 overflow-y-auto">' +
            '<div class="p-6">' +
              '<p class="m-0 mb-6 leading-relaxed text-slate-500">Đây là các cài đặt liên quan đến việc truy xuất và hiển thị dữ liệu từ kho bản án.</p>' +

              '<div class="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">' +

                /* Card 1 – Improve Accuracy */
                '<label class="group grid cursor-pointer gap-5 rounded-[1.4rem] border border-sky-200/60 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.35),_transparent_45%),linear-gradient(180deg,_rgba(255,255,255,0.38),_rgba(240,249,255,0.2))] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_18px_38px_rgba(14,116,144,0.12)] transition duration-300 hover:-translate-y-0.5 hover:border-sky-300/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_22px_42px_rgba(14,116,144,0.16)]" for="crs-improve-accuracy-toggle">' +
                  '<div class="flex items-center justify-between gap-4">' +
                    '<span class="font-bold uppercase tracking-[0.12em] text-sky-700">Cải thiện độ chính xác</span>' +
                    '<span id="crs-improve-accuracy-value" class="inline-flex min-w-[4.8rem] items-center justify-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1.5 font-bold text-sky-700">Bật</span>' +
                  '</div>' +
                  '<div>' +
                    '<h5 class="m-0 mb-1.5 text-slate-900">Improve Accuracy</h5>' +
                    '<p class="m-0 font-normal leading-relaxed text-slate-600">Khi bật tính năng này, hệ thống sẽ sử dụng các thuật toán nâng cao để cải thiện độ chính xác của dữ liệu truy xuất. Nhưng nó sẽ ảnh hưởng đến hiệu suất.</p>' +
                  '</div>' +
                  '<span class="relative inline-flex h-11 w-20">' +
                    '<input id="crs-improve-accuracy-toggle" class="peer sr-only" type="checkbox">' +
                    '<span class="absolute inset-0 rounded-full bg-gradient-to-r from-sky-200 to-sky-400 shadow-[inset_0_1px_2px_rgba(255,255,255,0.55),0_8px_16px_rgba(2,132,199,0.2)] transition-all duration-200 peer-checked:from-sky-400 peer-checked:to-sky-600"></span>' +
                    '<span class="pointer-events-none absolute top-1 left-1 h-9 w-9 rounded-full bg-white shadow-[0_4px_10px_rgba(14,116,144,0.25)] transition-transform duration-200 peer-checked:translate-x-9"></span>' +
                  '</span>' +
                '</label>' +

                /* Card 2 – Result Threshold */
                '<div class="grid gap-5 rounded-[1.4rem] border border-sky-200/60 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.35),_transparent_45%),linear-gradient(180deg,_rgba(255,255,255,0.38),_rgba(240,249,255,0.2))] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_18px_38px_rgba(14,116,144,0.12)] transition duration-300 hover:-translate-y-0.5 hover:border-sky-300/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_22px_42px_rgba(14,116,144,0.16)]">' +
                  '<div class="flex items-center justify-between gap-4">' +
                    '<span class="font-bold uppercase tracking-[0.12em] text-sky-700">Ngưỡng liên quan tối thiểu</span>' +
                    '<span id="crs-threshold-vectordb-value" class="inline-flex min-w-[4.8rem] items-center justify-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1.5 font-bold text-sky-700">75%</span>' +
                  '</div>' +
                  '<div>' +
                    '<h5 class="m-0 mb-1.5 text-slate-900">Result Threshold</h5>' +
                    '<p class="m-0 font-normal leading-relaxed text-slate-600">Mức độ tương đồng khi tìm kiếm các bản án tương tự. Mức càng thấp kết quả sẽ được nhiều hơn.</p>' +
                  '</div>' +
                  '<div class="space-y-3">' +
                    '<input id="crs-threshold-vectordb" class="m-0 h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-sky-100 via-sky-300 to-sky-500 accent-sky-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]" type="range" min="10" max="100" value="75">' +
                    '<div class="flex items-center justify-between font-medium text-slate-500"><span>10%</span><span>100%</span></div>' +
                  '</div>' +
                '</div>' +

                /* Card 3 – Verification Threshold */
                '<div id="crs-row-rescoring" class="grid gap-5 rounded-[1.4rem] border border-sky-200/60 bg-[radial-gradient(circle_at_top_right,_rgba(125,211,252,0.35),_transparent_45%),linear-gradient(180deg,_rgba(255,255,255,0.38),_rgba(240,249,255,0.2))] p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_18px_38px_rgba(14,116,144,0.12)] transition duration-300 hover:-translate-y-0.5 hover:border-sky-300/80 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_22px_42px_rgba(14,116,144,0.16)]">' +
                  '<div class="flex items-center justify-between gap-4">' +
                    '<span class="font-bold uppercase tracking-[0.12em] text-sky-700">Ngưỡng kiểm định</span>' +
                    '<span id="crs-rescoring-minscore-value" class="inline-flex min-w-[4.8rem] items-center justify-center rounded-full border border-sky-500/20 bg-sky-500/10 px-3.5 py-1.5 font-bold text-sky-700">75%</span>' +
                  '</div>' +
                  '<div>' +
                    '<h5 class="m-0 mb-1.5 text-slate-900">Verification Threshold</h5>' +
                    '<p class="m-0 font-normal leading-relaxed text-slate-600">Chỉ giữ lại những kết quả mà mô hình AI chắc chắn nhất sau khi đã kiểm tra lại. Tính năng chỉ hoạt động khi bật Improve Accuracy.</p>' +
                  '</div>' +
                  '<div class="space-y-3">' +
                    '<input id="crs-rescoring-minscore" class="m-0 h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-sky-100 via-sky-300 to-sky-500 accent-sky-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.35)]" type="range" min="10" max="100" value="75">' +
                    '<div class="flex items-center justify-between font-medium text-slate-500"><span>10%</span><span>100%</span></div>' +
                  '</div>' +
                '</div>' +

              '</div>' +
            '</div>' +
          '</div>' +

          /* Modal footer */
          '<div class="flex flex-shrink-0 items-center justify-end border-t border-slate-100 bg-slate-50 px-6 py-3">' +
            '<button id="btn-cr-settings-cancel-footer" type="button" class="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200 focus:outline-none">' +
              '<i data-lucide="x" class="h-3.5 w-3.5"></i>Đóng' +
            '</button>' +
          '</div>' +

        '</div>' +
      '</div>' +

      /* ── Match Detail Modal ── */
      '<div id="caserepo-match-detail-modal" class="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none invisible opacity-0" style="transition:opacity 200ms ease,visibility 200ms ease;">' +
        '<div class="absolute inset-0 bg-slate-900/60 backdrop-blur-md" id="caserepo-match-detail-overlay"></div>' +
        '<div class="relative z-10 flex flex-col overflow-hidden bg-white" style="width:min(96vw,1280px);max-height:88vh;border-radius:18px;box-shadow:0 24px 56px rgba(15,23,42,0.32),0 4px 12px rgba(15,23,42,0.12);">' +
          /* Header */
          '<div class="flex flex-shrink-0 items-center gap-3 px-5 py-3" style="background:linear-gradient(135deg,#0369a1 0%,#0284c7 60%,#38bdf8 100%);">' +
            '<div class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg" style="background:rgba(255,255,255,0.18);">' +
              '<i data-lucide="git-compare" class="h-4 w-4 text-white"></i>' +
            '</div>' +
            '<div class="min-w-0 flex-1">' +
              '<p class="m-0 text-xs font-semibold" style="color:rgba(186,230,253,0.9);letter-spacing:.04em;text-transform:uppercase;">Chi tiết so sánh</p>' +
              '<p id="caserepo-match-detail-title" class="m-0 truncate text-sm font-bold text-white"></p>' +
            '</div>' +
            '<a id="btn-match-detail-view-pdf" href="#" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-white focus:outline-none" style="background:rgba(255,255,255,0.15);transition:background 150ms;text-decoration:none;" onmouseenter="this.style.background=\'rgba(255,255,255,0.28)\'" onmouseleave="this.style.background=\'rgba(255,255,255,0.15)\'" aria-label="Xem PDF">' +
              '<i data-lucide="file-text" class="h-4 w-4"></i>Xem PDF' +
            '</a>' +
            '<button id="btn-close-match-detail-modal" class="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-white focus:outline-none" style="background:rgba(255,255,255,0.15);transition:background 150ms;" onmouseenter="this.style.background=\'rgba(255,255,255,0.28)\'" onmouseleave="this.style.background=\'rgba(255,255,255,0.15)\'" aria-label="Đóng">' +
              '<i data-lucide="x" class="h-4 w-4"></i>' +
            '</button>' +
          '</div>' +
          /* Filter Bar */
          '<div id="caserepo-match-detail-filter" class="flex flex-shrink-0 items-center gap-2 border-b border-slate-100 bg-slate-50" style="padding:.45rem .85rem;">' +
            '<i data-lucide="filter" class="h-3.5 w-3.5 text-slate-400 flex-shrink-0"></i>' +
            '<span class="text-xs font-semibold text-slate-500 mr-1">Lọc:</span>' +
            '<button class="match-detail-filter-btn" data-filter="all">' +
              'Hiển thị tất cả <span id="mdf-count-all" class="match-detail-filter-count"></span>' +
            '</button>' +
            '<button class="match-detail-filter-btn active" data-filter="matched">' +
              'Chỉ Truy vấn khớp <span id="mdf-count-matched" class="match-detail-filter-count"></span>' +
            '</button>' +
          '</div>' +
          /* Body */
          '<div id="caserepo-match-detail-body" class="flex-1 overflow-y-auto" style="padding:1rem;">' +
          '</div>' +
        '</div>' +
      '</div>' +

      '</div>'; // wrapper

    // If the page is already rendered, skip re-render to preserve user data
    if ($('#caserepo-root').length) {
      this._renderLucideIcons();
      return;
    }

    $('#main-content').html(html);
    this._currentSettings = this._loadSettings();
    this._syncSettingsForm();
    this._renderLucideIcons();
    this.bindEvents();
    this._debouncedFetchSettingsFromServer(700);

    // Fetch categories from API then render dynamic sections
    var self = this;
    self._fetchCategories(function (cats) { self._renderDynamicSections(cats); });

    // Check for extension data after render
    setTimeout(function () { self._checkExtensionData(); }, 300);
  },

  // ── Build item row HTML ────────────────────────────────────
  _makeItemRow: function (prefix, idx, value) {
    return '<div class="item-row flex items-center gap-2 transition-opacity" data-prefix="' + prefix + '" data-idx="' + idx + '" data-item-disabled="false">' +
      '<span class="item-num w-6 flex-shrink-0 text-right font-bold text-sky-500">' + (idx + 1) + '.</span>' +
      '<input type="text" class="item-input flex-1 rounded-lg border border-sky-100 px-3 py-1.5 text-slate-700 placeholder-slate-400 transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/20" placeholder="Nhập nội dung…" value="' + (value || '') + '">' +
      '<button class="btn-toggle-item inline-flex flex-shrink-0 items-center justify-center rounded-[10px] bg-white/35 px-2 py-1 text-sky-500 backdrop-blur-sm shadow-[0_6px_14px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] hover:bg-white/50 hover:shadow-[0_8px_18px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.72)] focus:outline-none" title="Bật/Tắt item"><i data-lucide="toggle-right" class="h-4 w-4"></i></button>' +
      '<button class="btn-remove-item inline-flex flex-shrink-0 items-center justify-center rounded-[10px] bg-white/35 px-2 py-1 text-red-500 backdrop-blur-sm shadow-[0_6px_14px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] hover:bg-white/50 hover:shadow-[0_8px_18px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.72)] focus:outline-none" title="Xóa"><i data-lucide="x" class="h-4 w-4"></i></button>' +
    '</div>';
  },

  // ── Build STRING section HTML ─────────────────────────────
  _buildStringSection: function (cat, num) {
    var slug  = cat.slug;
    var label = (cat.categoriesDetail && cat.categoriesDetail.screenLabel) ? cat.categoriesDetail.screenLabel : cat.name;
    var isDisabled = (cat.defaultEnableYn === 'N');
    var sectionStyle   = isDisabled ? ' style="opacity: 0.45;"' : '';
    var bodyStyle      = isDisabled ? ' style="pointer-events: none;"' : '';
    var toggleIcon     = isDisabled ? 'toggle-left' : 'toggle-right';
    var toggleIconCls  = isDisabled ? 'text-slate-400' : 'text-sky-600';
    var toggleLabel    = isDisabled ? 'Bật' : 'Tắt';
    return '<div class="cr-section cr-dyn-section rounded-[1.5rem] border border-white/30 bg-white/50 shadow-[0_8px_20px_rgba(15,23,42,0.08)] transition-opacity"' +
             ' data-slug="' + slug + '" data-type="STRING" data-section-disabled="' + isDisabled + '"' + sectionStyle + '>' +
      '<div class="flex items-center gap-2.5 border-b border-white/25 px-5 pb-3 pt-4">' +
        '<span class="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-sky-600 font-bold text-white">' + num + '</span>' +
        '<h4 class="m-0 flex-1 font-semibold text-slate-800">' + label + '</h4>' +
        '<button class="btn-toggle-section inline-flex items-center gap-1.5 rounded-[12px] bg-white/38 px-3 py-1 font-semibold text-slate-700 backdrop-blur-sm shadow-[0_8px_18px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.58)] hover:bg-white/50 focus:outline-none" title="Bật/Tắt khối này"><i data-lucide="' + toggleIcon + '" class="h-4 w-4 ' + toggleIconCls + '"></i><span class="btn-toggle-section-label">' + toggleLabel + '</span></button>' +
      '</div>' +
      '<div class="cr-section-body p-5"' + bodyStyle + '>' +
        '<textarea id="cr-field-' + slug + '" rows="4" data-key="' + slug + '" placeholder="Nhập ' + label + '…"' +
          ' class="w-full resize-y rounded-xl border border-sky-100 px-4 py-3 text-slate-700 placeholder-slate-400 transition focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/20"></textarea>' +
        '<div class="mt-1 text-right text-slate-400"><span id="cr-count-' + slug + '">0</span> từ</div>' +
      '</div>' +
    '</div>';
  },

  // ── Build ARRAY section HTML ──────────────────────────────
  _buildArraySection: function (cat, num) {
    var slug  = cat.slug;
    var label = (cat.categoriesDetail && cat.categoriesDetail.screenLabel) ? cat.categoriesDetail.screenLabel : cat.name;
    var listId  = 'cr-dyn-' + slug + '-list';
    var btnTarget = 'cr-dyn-' + slug;
    var isDisabled = (cat.defaultEnableYn === 'N');
    var sectionStyle   = isDisabled ? ' style="opacity: 0.45;"' : '';
    var bodyStyle      = isDisabled ? ' style="pointer-events: none;"' : '';
    var toggleIcon     = isDisabled ? 'toggle-left' : 'toggle-right';
    var toggleIconCls  = isDisabled ? 'text-slate-400' : 'text-sky-600';
    var toggleLabel    = isDisabled ? 'Bật' : 'Tắt';
    return '<div class="cr-section cr-dyn-section rounded-[1.5rem] border border-white/30 bg-white/50 shadow-[0_8px_20px_rgba(15,23,42,0.08)] transition-opacity"' +
             ' data-slug="' + slug + '" data-type="ARRAY" data-section-disabled="' + isDisabled + '"' + sectionStyle + '>' +
      '<div class="flex items-center gap-2.5 border-b border-white/25 px-5 pb-3 pt-4">' +
        '<span class="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-sky-600 font-bold text-white">' + num + '</span>' +
        '<h4 class="m-0 flex-1 font-semibold text-slate-800">' + label + '</h4>' +
        '<button class="btn-add-item inline-flex items-center gap-1.5 rounded-[12px] bg-white/38 px-3 py-1 font-semibold text-slate-700 backdrop-blur-sm shadow-[0_8px_18px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.58)] hover:bg-white/50 focus:outline-none" data-target="' + btnTarget + '"><i data-lucide="plus" class="h-3.5 w-3.5"></i>Thêm</button>' +
        '<button class="btn-toggle-section inline-flex items-center gap-1.5 rounded-[12px] bg-white/38 px-3 py-1 font-semibold text-slate-700 backdrop-blur-sm shadow-[0_8px_18px_rgba(15,23,42,0.1),inset_0_1px_0_rgba(255,255,255,0.58)] hover:bg-white/50 focus:outline-none" title="Bật/Tắt khối này"><i data-lucide="' + toggleIcon + '" class="h-4 w-4 ' + toggleIconCls + '"></i><span class="btn-toggle-section-label">' + toggleLabel + '</span></button>' +
      '</div>' +
      '<div class="cr-section-body p-5"' + bodyStyle + '>' +
        '<div id="' + listId + '" class="space-y-2">' +
          this._makeItemRow(btnTarget, 0, '') +
        '</div>' +
      '</div>' +
    '</div>';
  },

  // ── Cache category labels by slug for later display ──────
  _cacheCategoryTypeLabels: function (categories) {
    var map = {};
    (categories || []).forEach(function (cat) {
      if (!cat || !cat.slug) return;
      var slug = String(cat.slug).trim();
      if (!slug) return;
      var label = (cat.categoriesDetail && cat.categoriesDetail.screenLabel) ? cat.categoriesDetail.screenLabel : cat.name;
      label = label ? String(label).trim() : '';
      if (!label) return;
      map[slug] = label;
      map[slug.toLowerCase()] = label;
    });
    this._categoryTypeLabels = map;
  },

  // ── Resolve UI label for raw-data type key ───────────────
  _resolveTypeLabel: function (typeKey) {
    var key = typeKey == null ? '' : String(typeKey).trim();
    if (!key) return '';

    var cache = this._categoryTypeLabels || {};
    var lower = key.toLowerCase();
    var normalized = lower.replace(/_/g, '-');
    if (cache[key]) return cache[key];
    if (cache[lower]) return cache[lower];
    if (cache[normalized]) return cache[normalized];

    var fallback = {
      'cause-of-action': 'Lý do khởi kiện',
      'summary': 'Tóm tắt',
      'facts': 'Facts pháp lý',
      'legal-relations': 'Quan hệ pháp lý',
      'articles': 'Điều luật áp dụng'
    };
    return fallback[key] || fallback[lower] || fallback[normalized] || key;
  },

  // ── Normalize category key for robust matching ────────────
  _normalizeCategoryKey: function (key) {
    if (key == null) return '';
    return String(key)
      .trim()
      .toLowerCase()
      .replace(/_/g, '-')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  },

  // ── Normalize score value to percentage (0..100) ─────────
  _toPercent: function (value) {
    if (value == null) return 0;
    if (typeof value === 'string') {
      var s = value.trim();
      if (!s) return 0;
      // Handle explicit percent strings, e.g. "83%"
      if (s.indexOf('%') !== -1) {
        var p = parseFloat(s.replace('%', ''));
        if (!isFinite(p)) return 0;
        if (p < 0) p = 0;
        if (p > 100) p = 100;
        return Math.round(p);
      }
      var ns = Number(s);
      if (!isFinite(ns)) return 0;
      value = ns;
    }

    var n = Number(value);
    if (!isFinite(n)) return 0;

    // Java Double can drift slightly (e.g. 1.0000001788), so normalize
    // to 2 decimal places before deciding whether it is a ratio [0..1].
    var n2 = Math.round(n * 100) / 100;

    // If backend returns ratio in [0..1], convert to percent.
    var pct = (n2 <= 1 && n2 >= 0) ? (n2 * 100) : n2;
    if (pct < 0) pct = 0;
    if (pct > 100) pct = 100;
    return Math.round(pct);
  },

  // ── Fetch categories from API ─────────────────────────────
  _fetchCategories: function (callback) {
    if (this._categories) {
      if (!this._categoryTypeLabels) this._cacheCategoryTypeLabels(this._categories);
      callback(this._categories);
      return;
    }
    var self = this;
    $.ajax({
      url: AppConfig.apiUrl(AppConfig.API_CATEGORIES),
      method: 'GET',
      dataType: 'json',
      success: function (res) {
        self._categories = Array.isArray(res) ? res : [];
        self._cacheCategoryTypeLabels(self._categories);
        callback(self._categories);
      },
      error: function () {
        console.warn('caserepo: failed to load categories, using empty list');
        self._categories = [];
        self._cacheCategoryTypeLabels([]);
        callback([]);
      }
    });
  },

  // ── Render dynamic sections into placeholder ──────────────
  _renderDynamicSections: function (categories) {
    var self = this;
    var html = '';
    categories.forEach(function (cat, i) {
      var type = cat.categoriesType && cat.categoriesType.type;
      if (type === 'STRING') {
        html += self._buildStringSection(cat, i + 1);
      } else {
        html += self._buildArraySection(cat, i + 1);
      }
    });
    if (!html) {
      html = '<div class="rounded-[1.5rem] border border-white/30 bg-white/50 px-5 py-6 text-center text-slate-400">Không có cấu hình nào được tải.</div>';
    }
    $('#cr-dynamic-sections').html(html);
    self._renderLucideIcons();
  },

  // ── Default parser for mock JSON -> cr-noidung ───────────
  _parseMockContent: function (mockJson) {
    if (!mockJson || !mockJson.payload || !mockJson.payload.data) return '';
    return mockJson.payload.data.content || '';
  },

  // ── Fill case content from selected mock JSON ─────────────
  _fillNoiDungFromMock: function (index) {
    var mock = this._mockInputJsons[index];
    if (!mock) {
      alert('Không tìm thấy JSON phù hợp.');
      return;
    }

    var content = this._parseMockContent(mock);
    if (!content) {
      alert('JSON chưa có nội dung hợp lệ. Vui lòng cập nhật parser hoặc dữ liệu mock.');
      return;
    }

    this._setMode('auto');
    $('#cr-noidung').val(content).trigger('input').focus();

    // If this quick-fill case has extracted sample payload, fill immediately.
    var extractedSample = this._mockExtractedByCase[index];
    if (extractedSample) {
      this._fillExtractedSections(extractedSample);
    }
  },

  // ── Bind events ────────────────────────────────────────────
  bindEvents: function () {
    var self = this;
    var ns = '.caserepo';

    /* Mode toggle */
    $('#btn-mode-auto').off('click' + ns).on('click' + ns, function () {
      self._setMode('auto');
    });
    $('#btn-mode-manual').off('click' + ns).on('click' + ns, function () {
      self._setMode('manual');
    });

    /* Extract button */
    $('#btn-extract').off('click' + ns).on('click' + ns, function () {
      self._doExtract();
    });

    /* Quick fill content from mock JSON */
    $(document).off('click' + ns, '.btn-fill-mock-json').on('click' + ns, '.btn-fill-mock-json', function () {
      var idx = parseInt($(this).data('mock-index'), 10);
      self._fillNoiDungFromMock(isNaN(idx) ? -1 : idx);
    });

    /* Add item buttons */
    $(document).off('click' + ns, '.btn-add-item').on('click' + ns, '.btn-add-item', function () {
      var target = $(this).data('target');
      self._addItem(target);
    });

    /* Toggle section disable */
    $(document).off('click' + ns, '.btn-toggle-section').on('click' + ns, '.btn-toggle-section', function () {
      var $section = $(this).closest('.cr-dyn-section');
      var isDisabled = $section.data('section-disabled') === true || $section.data('section-disabled') === 'true';
      var nowDisabled = !isDisabled;
      $section.data('section-disabled', nowDisabled);
      $section.attr('data-section-disabled', String(nowDisabled));
      if (nowDisabled) {
        $section.css('opacity', '0.45');
        $(this).find('i').attr('data-lucide', 'toggle-left').removeClass('text-sky-600').addClass('text-slate-400');
        $(this).find('.btn-toggle-section-label').text('Bật');
        $section.find('.cr-section-body').css('pointer-events', 'none');
      } else {
        $section.css('opacity', '');
        $(this).find('i').attr('data-lucide', 'toggle-right').removeClass('text-slate-400').addClass('text-sky-600');
        $(this).find('.btn-toggle-section-label').text('Tắt');
        $section.find('.cr-section-body').css('pointer-events', '');
      }
      self._renderLucideIcons();
    });

    /* Toggle item disable */
    $(document).off('click' + ns, '.btn-toggle-item').on('click' + ns, '.btn-toggle-item', function () {
      var $row = $(this).closest('.item-row');
      var isDisabled = $row.data('item-disabled') === true || $row.data('item-disabled') === 'true';
      var nowDisabled = !isDisabled;
      $row.data('item-disabled', nowDisabled);
      $row.attr('data-item-disabled', String(nowDisabled));
      if (nowDisabled) {
        $row.css('opacity', '0.4');
        $row.find('.item-input').prop('readonly', true);
        $(this).find('i').attr('data-lucide', 'toggle-left').removeClass('text-sky-500').addClass('text-slate-400');
      } else {
        $row.css('opacity', '');
        $row.find('.item-input').prop('readonly', false);
        $(this).find('i').attr('data-lucide', 'toggle-right').removeClass('text-slate-400').addClass('text-sky-500');
      }
      self._renderLucideIcons();
    });

    /* Remove item buttons */
    $(document).off('click' + ns, '.btn-remove-item').on('click' + ns, '.btn-remove-item', function () {
      var $row = $(this).closest('.item-row');
      var $list = $row.parent();
      // Keep at least one row
      if ($list.find('.item-row').length > 1) {
        $row.remove();
        self._renumberItems($list);
      } else {
        $list.find('.item-input').val('');
        $list.find('.item-row').data('item-disabled', false).attr('data-item-disabled', 'false').css('opacity', '');
        $list.find('.item-input').prop('readonly', false);
        $list.find('.btn-toggle-item i').attr('data-lucide', 'toggle-right').removeClass('text-slate-400').addClass('text-sky-500');
        self._renderLucideIcons();
      }
    });

    /* Word counter for STRING type dynamic sections */
    $(document).off('input' + ns, '#cr-dynamic-sections textarea[data-key]').on('input' + ns, '#cr-dynamic-sections textarea[data-key]', function () {
      var slug  = $(this).data('key');
      var words = $(this).val().trim() === '' ? 0 : $(this).val().trim().split(/\s+/).length;
      $('#cr-count-' + slug).text(words);
    });

    /* Search button */
    $('#btn-caserepo-search').off('click' + ns).on('click' + ns, function () {
      self._doSearch();
    });

    /* Close PDF panel */
    $('#btn-close-pdf-panel').off('click' + ns).on('click' + ns, function () {
      $('#caserepo-pdf-panel').slideUp(200);
      $('#caserepo-pdf-iframe').attr('src', '');
    });

    /* View PDF from result card */
    $(document).off('click' + ns, '.btn-view-pdf').on('click' + ns, '.btn-view-pdf', function () {
      var pdfUrl = $(this).data('pdf');
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    });

    /* Open match detail popup */
    $(document).off('click' + ns, '.btn-toggle-facts').on('click' + ns, '.btn-toggle-facts', function () {
      var resultIdx = parseInt($(this).attr('data-result-index'), 10);
      var resultItem = self._lastRenderResults && self._lastRenderResults[resultIdx];
      if (!resultItem || !resultItem.rawDataMap) return;
      var title = resultItem.tenBanAn || 'Không rõ tên bản án';
      var contentHtml = self._renderMatchDetailPanel(resultItem.rawDataMap);
      var pdfUrl = AppConfig.pdfUrl(resultItem.fileName || resultItem.tenBanAn);
      self._openMatchDetailModal(title, contentHtml, pdfUrl);
    });

    /* Close match detail modal */
    $(document).off('click' + ns, '#btn-close-match-detail-modal, #caserepo-match-detail-overlay')
      .on('click' + ns, '#btn-close-match-detail-modal, #caserepo-match-detail-overlay', function () {
        self._closeMatchDetailModal();
      });

    /* Filter buttons inside match detail modal */
    $(document).off('click' + ns, '.match-detail-filter-btn').on('click' + ns, '.match-detail-filter-btn', function () {
      $('.match-detail-filter-btn').removeClass('active');
      $(this).addClass('active');
      var filter = $(this).data('filter');
      if (filter === 'matched') {
        $('#caserepo-match-detail-body .match-detail-item[data-has-match="false"]').addClass('match-detail-item--hidden');
      } else {
        $('#caserepo-match-detail-body .match-detail-item').removeClass('match-detail-item--hidden');
      }
    });

    /* ESC to close match detail modal */
    $(document).off('keydown.caserepoMatchDetail').on('keydown.caserepoMatchDetail', function (e) {
      if (e.key === 'Escape') {
        self._closeMatchDetailModal();
      }
    });

    /* Expand/collapse raw data panel */
    $(document).off('click' + ns, '.btn-toggle-rawdata').on('click' + ns, '.btn-toggle-rawdata', function () {
      var $btn = $(this);
      var $detail = $btn.closest('.result-card').find('.rawdata-detail');
      var resultIdx = parseInt($btn.attr('data-result-index'), 10);
      var resultItem = self._lastRenderResults && self._lastRenderResults[resultIdx];

      // Lazy render heavy raw-data highlight only when user first expands.
      if (!$detail.data('rawRendered') && resultItem && resultItem.rawData && resultItem.rawData.length) {
        $detail.html(self._renderRawDataPanel(resultItem.rawData, resultItem.contentList || []));
        $detail.data('rawRendered', true);
      }

      var isVisible = $detail.is(':visible');
      $detail.stop(true, true).slideToggle(140);
      $btn.html(
        isVisible
          ? '<i data-lucide="database" class="h-4 w-4"></i>Xem dữ liệu pháp lý'
          : '<i data-lucide="chevron-up" class="h-4 w-4"></i>Ẩn dữ liệu pháp lý'
      );
      self._renderLucideIcons();
    });

    /* Settings button → open retrieval settings modal */
    $('#btn-caserepo-settings').off('click' + ns).on('click' + ns, function () {
      self._openSettingsModal();
    });

    /* Close modal – header X button */
    $('#btn-cr-settings-cancel').off('click' + ns).on('click' + ns, function () {
      self._closeSettingsModal();
    });

    /* Close modal – footer Đóng button */
    $('#btn-cr-settings-cancel-footer').off('click' + ns).on('click' + ns, function () {
      self._closeSettingsModal();
    });

    /* Close modal – click on overlay backdrop */
    $('#caserepo-settings-overlay').off('click' + ns).on('click' + ns, function () {
      self._closeSettingsModal();
    });

    /* ESC to close modal */
    $(document).off('keydown.caserepoSettings').on('keydown.caserepoSettings', function (e) {
      if (e.key === 'Escape' && $('#caserepo-settings-modal').hasClass('visible')) {
        self._closeSettingsModal();
      }
    });

    /* Toggle improve accuracy */
    $('#crs-improve-accuracy-toggle').off('change' + ns).on('change' + ns, function () {
      var on = this.checked;
      $('#crs-improve-accuracy-value').text(on ? 'Bật' : 'Tắt');
      self._toggleVerificationRow(on);
      self._debouncedSaveSettings(1200);
    });

    /* Slider live value */
    $('#crs-threshold-vectordb').off('input' + ns + ' change' + ns).on('input' + ns + ' change' + ns, function () {
      $('#crs-threshold-vectordb-value').text($(this).val() + '%');
      self._debouncedSaveSettings(1200);
    });
    $('#crs-rescoring-minscore').off('input' + ns + ' change' + ns).on('input' + ns + ' change' + ns, function () {
      $('#crs-rescoring-minscore-value').text($(this).val() + '%');
      self._debouncedSaveSettings(1200);
    });

  },

  // ── Set mode ───────────────────────────────────────────────
  _setMode: function (mode) {
    if (mode === 'auto') {
      $('#btn-mode-auto').addClass('mode-btn-active');
      $('#btn-mode-manual').removeClass('mode-btn-active');
      $('#cr-noidung').prop('disabled', false).attr('placeholder', 'Nhập toàn văn hoặc tóm lược nội dung bản án / vụ việc cần truy xuất…');
      $('#section-noidung').removeClass('section-disabled');
      $('#btn-extract').show();
      $('#mode-desc-text').html(
        '<span class="inline-block rounded-full bg-sky-50 px-2 py-0.5 font-bold text-sky-600">Auto</span> ' +
        'Nhập nội dung bản án và nhấn <strong>Extract</strong> để tự động phân tích các yếu tố pháp lý.'
      );
    } else {
      $('#btn-mode-auto').removeClass('mode-btn-active');
      $('#btn-mode-manual').addClass('mode-btn-active');
      $('#cr-noidung').prop('disabled', true).attr('placeholder', 'Không dùng ở chế độ thủ công. Vui lòng nhập trực tiếp các yếu tố bên dưới.');
      $('#section-noidung').addClass('section-disabled');
      $('#btn-extract').hide();
      $('#mode-desc-text').html(
        '<span class="inline-block rounded-full bg-amber-50 px-2 py-0.5 font-bold text-amber-600">Manual</span> ' +
        'Nhập trực tiếp từng yếu tố pháp lý vào các ô bên dưới.'
      );
    }
  },

  // ── Do Extract ────────────────────────────────────────────
  _apiExtractUrl: AppConfig.apiUrl(AppConfig.API_EXTRACT_V2),

  _doExtract: function () {
    var content = $('#cr-noidung').val().trim();
    if (!content) {
      alert('Vui lòng nhập nội dung bản án trước khi Extract.');
      return;
    }

    /* Clear all search results and extract results from previous runs */
    $('#caserepo-results').hide();
    $('#caserepo-pdf-panel').hide();
    $('#caserepo-results-placeholder').show();
    $('#results-list').empty();

    /* Clear all analyzed items before loading new results */
    var self = this;
    $('#cr-dynamic-sections .cr-dyn-section').each(function () {
      var type = $(this).data('type');
      if (type === 'STRING') {
        $(this).find('textarea[data-key]').val('').trigger('input');
      } else {
        var slug = $(this).data('slug');
        var listPrefix = 'cr-dyn-' + slug;
        var $list = $('#' + listPrefix + '-list');
        $list.empty();
        $list.append(self._makeItemRow(listPrefix, 0, ''));
      }
    });

    $('#btn-extract').prop('disabled', true);
    $('#extract-loading').show();

    $.ajax({
      url: self._apiExtractUrl,
      method: 'POST',
      contentType: 'application/json',
      dataType: 'json',
      data: JSON.stringify({ content: content }),
      success: function (res) {
        var d = (res && res.result && typeof res.result === 'object') ? res.result
              : (res && res.data  && typeof res.data  === 'object') ? res.data
              : res;

        self._fillExtractedSections(d);
      },
      error: function (xhr, status, err) {
        console.error('Extract API error:', status, err, xhr && xhr.responseText);
        alert('Lỗi khi gọi API extract. Vui lòng thử lại.');
      },
      complete: function () {
        $('#btn-extract').prop('disabled', false);
        $('#extract-loading').hide();
      }
    });
  },

  // ── Add item row ───────────────────────────────────────────
  _addItem: function (prefix) {
    var $list = $('#' + prefix + '-list');
    var idx = $list.find('.item-row').length;
    $list.append(this._makeItemRow(prefix, idx, ''));
    $list.find('.item-row').last().find('.item-input').focus();
    this._renderLucideIcons();
  },

  // ── Renumber item rows ─────────────────────────────────────
  _renumberItems: function ($list) {
    $list.find('.item-row').each(function (i) {
      $(this).find('.item-num').text((i + 1) + '.');
    });
  },

  // ── Collect list items ─────────────────────────────────────
  _collectItems: function (prefix) {
    var items = [];
    $('#' + prefix + '-list .item-input').each(function () {
      var v = $(this).val().trim();
      if (v) items.push(v);
    });
    return items;
  },

  // ── API URL ─────────────────────────────────────────────────
  _apiRetrieveUrl: AppConfig.apiUrl(AppConfig.API_RETRIEVE),

  // ── Do Search ──────────────────────────────────────────────
  _doSearch: function () {
    // Collect values from all dynamic sections (skip disabled sections/items)
    var query = {};
    $('#cr-dynamic-sections .cr-dyn-section').each(function () {
      var slug = $(this).data('slug');
      var type = $(this).data('type');
      var sectionDisabled = $(this).data('section-disabled') === true || $(this).data('section-disabled') === 'true';
      if (sectionDisabled) return; // skip entire section
      if (type === 'STRING') {
        query[slug] = $(this).find('textarea[data-key]').val().trim();
      } else {
        var items = [];
        $(this).find('.item-row').each(function () {
          var itemDisabled = $(this).data('item-disabled') === true || $(this).data('item-disabled') === 'true';
          if (itemDisabled) return; // skip disabled item
          var v = $(this).find('.item-input').val().trim();
          if (v) items.push(v);
        });
        query[slug] = items;
      }
    });

    // At least one field must have content
    var hasContent = false;
    $.each(query, function (k, v) {
      if (typeof v === 'string' && v) hasContent = true;
      if (Array.isArray(v) && v.length) hasContent = true;
    });
    if (!hasContent) {
      alert('Vui lòng nhập ít nhất một yếu tố pháp lý trước khi tìm kiếm.');
      return;
    }

    var $searchBtn = $('#btn-caserepo-search');
    $searchBtn.prop('disabled', true).addClass('opacity-50 cursor-not-allowed pointer-events-none');
    $('#search-loading').show();
    $('#caserepo-results').hide();
    $('#caserepo-pdf-panel').hide();
    $('#caserepo-results-placeholder').show();

    var payload = {
      settings: this._loadSettings(),
      query: query
    };

    var self = this;
    $.ajax({
      url: self._apiRetrieveUrl,
      method: 'POST',
      contentType: 'application/json',
      dataType: 'json',
      data: JSON.stringify(payload),
      success: function (res) {
        $searchBtn.prop('disabled', false).removeClass('opacity-50 cursor-not-allowed pointer-events-none');
        $('#search-loading').hide();
        console.log('Retrieve API response:', res);
        var list = Array.isArray(res) ? res : (res ? [res] : []);
        var mapped = list.map(function (item) {
          var score = null;
          if (item.overallScore != null) {
            score = self._toPercent(item.overallScore);
          }

          // Build score breakdown + rawData from response
          var chiTiet = null;
          var categoryScores = [];
          var rawDataArr = Array.isArray(item.rawData) ? item.rawData : [];
          var contentListArr = Array.isArray(item.contentList) ? item.contentList : [];
          if (Array.isArray(item.categoryScore) && item.categoryScore.length) {
            var catScore = {};
            var catScoreRawKey = {};
            item.categoryScore.forEach(function (cl) {
              var cat = cl.name || cl.category || cl.type || cl.slug;
              var rs  = cl.score;
              if (cat != null) {
                var pct = self._toPercent(rs);
                var norm = self._normalizeCategoryKey(cat);
                if (catScore[norm] == null || pct > catScore[norm]) {
                  catScore[norm] = pct;
                  catScoreRawKey[norm] = cat;
                }
              }
            });

            // Prefer display order from loaded categories.
            if (Array.isArray(self._categories) && self._categories.length) {
              self._categories.forEach(function (cat) {
                if (!cat || !cat.slug) return;
                var normSlug = self._normalizeCategoryKey(cat.slug);
                if (catScore[normSlug] == null) return;
                categoryScores.push({
                  key: normSlug,
                  label: self._resolveTypeLabel(cat.slug),
                  pct: catScore[normSlug]
                });
                delete catScore[normSlug];
              });
            }

            // Append any remaining unknown categories from API.
            Object.keys(catScore).forEach(function (normKey) {
              var rawKey = catScoreRawKey[normKey] || normKey;
              categoryScores.push({
                key: normKey,
                label: self._resolveTypeLabel(rawKey),
                pct: catScore[normKey]
              });
            });

            // Backward-compatible fixed keys (legacy usage).
            chiTiet = {
              tomTat:   catScore['summary']         != null ? catScore['summary']         : null,
              facts:    catScore['facts']           != null ? catScore['facts']           : null,
              quanHe:   catScore['legal-relations'] != null ? catScore['legal-relations'] : null,
              dieuLuat: catScore['articles']        != null ? catScore['articles']        : null,
              liDo:     catScore['cause-of-action'] != null ? catScore['cause-of-action'] : null
            };
          } else if (item.categoryMatchCount) {
            var matchList = Array.isArray(item.categoryMatchCount)
              ? item.categoryMatchCount
              : [item.categoryMatchCount];
            var catMatch = {};
            var catMatchRawKey = {};

            matchList.forEach(function (cl) {
              if (!cl) return;
              var cat = cl.name || cl.category || cl.type || cl.slug;
              var matchCount = cl.matchCount;
              if (cat != null && matchCount != null) {
                var norm = self._normalizeCategoryKey(cat);
                catMatch[norm] = String(matchCount);
                catMatchRawKey[norm] = cat;
              }
            });

            // Prefer display order from loaded categories.
            if (Array.isArray(self._categories) && self._categories.length) {
              self._categories.forEach(function (cat) {
                if (!cat || !cat.slug) return;
                var normSlug = self._normalizeCategoryKey(cat.slug);
                if (catMatch[normSlug] == null) return;
                categoryScores.push({
                  key: normSlug,
                  label: self._resolveTypeLabel(cat.slug),
                  matchCount: catMatch[normSlug],
                  displayType: 'count'
                });
                delete catMatch[normSlug];
              });
            }

            // Append any remaining unknown categories from API.
            Object.keys(catMatch).forEach(function (normKey) {
              var rawKey = catMatchRawKey[normKey] || normKey;
              categoryScores.push({
                key: normKey,
                label: self._resolveTypeLabel(rawKey),
                matchCount: catMatch[normKey],
                displayType: 'count'
              });
            });
          }

          return {
            tenBanAn: item.fileName || '',
            toaAn: item.courtOfLaw || '',
            nam: '',
            loai: item.idLawDocument || '',
            summary: item.summary || '',
            tongHop: score,
            categoryScores: categoryScores,
            chiTiet: chiTiet,
            factsMatch: [],
            rawDataMap: (item.rawDataMap && typeof item.rawDataMap === 'object') ? item.rawDataMap : null,
            rawData: rawDataArr,
            contentList: contentListArr
          };
        });
        self._renderResults(mapped);
      },
      error: function (xhr, status, err) {
        console.error('Retrieve API error:', status, err, xhr && xhr.responseText);
        $searchBtn.prop('disabled', false).removeClass('opacity-50 cursor-not-allowed pointer-events-none');
        $('#search-loading').hide();
        alert('Lỗi khi gọi API tìm kiếm. Vui lòng thử lại.');
      }
    });
  },

  // ── Render search results ──────────────────────────────────
  _renderResults: function (results) {
    var self = this;
    self._lastRenderResults = results || [];

    $('#results-count').text('Tìm thấy ' + results.length + ' bản án tương tự');

    var html = '';
    results.forEach(function (r, idx) {
      var hasScore = r.tongHop != null;
      var scoreNum = r.tongHop || 0;
      var badgeCls = scoreNum >= 80
        ? 'bg-green-50 text-green-700 border-green-200'
        : scoreNum >= 60
          ? 'bg-amber-50 text-amber-700 border-amber-200'
          : 'bg-red-50 text-red-700 border-red-200';
      var borderCls = hasScore
        ? (scoreNum >= 80 ? 'border-l-green-400' : scoreNum >= 60 ? 'border-l-amber-400' : 'border-l-red-400')
        : 'border-l-gray-200';
      var scoreLabel = scoreNum >= 80 ? 'Rất tương tự' : scoreNum >= 60 ? 'Tương đối' : 'Ít tương tự';
      var scoreDisplay = hasScore ? scoreNum + '%' : '—';

      /* Meta line */
      var metaParts = [];
      if (r.toaAn) metaParts.push(self._esc(r.toaAn));
      if (r.nam)   metaParts.push(r.nam);
      if (r.loai)  metaParts.push(self._esc(r.loai));
      var metaStr = metaParts.join(' • ');

      /* Score breakdown bars */
      var breakdownHtml = '';
      var bars = [];
      if (Array.isArray(r.categoryScores) && r.categoryScores.length) {
        r.categoryScores.forEach(function (cs) {
          if (!cs) return;
          if (cs.displayType === 'count' || cs.matchCount != null) {
            bars.push(self._scoreTextRow(self._esc(cs.label || cs.key || ''), self._esc(cs.matchCount)));
            return;
          }
          if (cs.pct == null) return;
          bars.push(self._scoreBar(self._esc(cs.label || cs.key || ''), cs.pct));
        });
      } else if (r.chiTiet) {
        if (r.chiTiet.tomTat   != null) bars.push(self._scoreBar('Tóm tắt',  r.chiTiet.tomTat));
        if (r.chiTiet.facts    != null) bars.push(self._scoreBar('Facts',     r.chiTiet.facts));
        if (r.chiTiet.quanHe   != null) bars.push(self._scoreBar('Quan hệ',   r.chiTiet.quanHe));
        if (r.chiTiet.dieuLuat != null) bars.push(self._scoreBar('Điều luật', r.chiTiet.dieuLuat));
        if (r.chiTiet.liDo     != null) bars.push(self._scoreBar('Lý do KK',  r.chiTiet.liDo));
      }
      if (bars.length) {
        breakdownHtml =
          '<div class="border-t border-gray-100 bg-gray-50/40 px-5 py-3 grid grid-cols-2 gap-x-4 gap-y-2">' +
            bars.join('') +
          '</div>';
      }

      html +=
        '<div class="result-card overflow-hidden rounded-[1.2rem] border border-white/60 border-l-4 bg-white/50 shadow-[0_8px_18px_rgba(15,23,42,0.08)] ' + borderCls + ' transition-colors hover:bg-white/65">' +

          '<div class="flex items-start gap-3 px-5 py-4">' +
            '<div class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700"><i data-lucide="scale" class="h-5 w-5"></i></div>' +
            '<div class="min-w-0 flex-1">' +
              '<div class="font-semibold text-gray-900">' + self._esc(r.tenBanAn) + '</div>' +
              (metaStr ? '<div class="mt-0.5 text-gray-500">' + metaStr + '</div>' : '') +
              (r.summary ? '<p class="m-0 mt-1.5 line-clamp-2 leading-relaxed text-gray-500">' + self._esc(r.summary) + '</p>' : '') +
            '</div>' +
            '<div class="flex-shrink-0 text-rightL">' +
              '<span class="inline-block rounded-full border px-3 py-1 font-bold ' + badgeCls + '">' + scoreDisplay + '</span>' +
              (hasScore ? '<div class="mt-1 text-gray-400">' + scoreLabel + '</div>' : '') +
            '</div>' +
          '</div>' +

          breakdownHtml +

          '<div class="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3">' +
            '<button class="btn-view-pdf inline-flex items-center gap-1.5 rounded-[12px] bg-white/35 px-3 py-1.5 text-slate-700 shadow-[0_8px_18px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] hover:bg-white/48 hover:shadow-[0_10px_24px_rgba(15,23,42,0.15),inset_0_1px_0_rgba(255,255,255,0.72)] focus:outline-none"' +
              ' data-pdf="' + AppConfig.pdfUrl(r.fileName || r.tenBanAn) + '" data-title="' + self._esc(r.tenBanAn) + '"><i data-lucide="file-text" class="h-4 w-4"></i>Xem PDF</button>' +
            (r.rawDataMap && Object.keys(r.rawDataMap).length
              ? '<button class="btn-toggle-facts inline-flex items-center gap-1.5 rounded-[12px] bg-white/35 px-3 py-1.5 text-slate-700 shadow-[0_8px_18px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] hover:bg-white/48 hover:shadow-[0_10px_24px_rgba(15,23,42,0.15),inset_0_1px_0_rgba(255,255,255,0.72)] focus:outline-none" data-result-index="' + idx + '"><i data-lucide="maximize-2" class="h-4 w-4"></i>Xem chi tiết so khớp</button>'
              : '') +
            (r.rawData && r.rawData.length
              ? '<button class="btn-toggle-rawdata inline-flex items-center gap-1.5 rounded-[12px] bg-white/35 px-3 py-1.5 text-slate-700 shadow-[0_8px_18px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.6)] hover:bg-white/48 hover:shadow-[0_10px_24px_rgba(15,23,42,0.15),inset_0_1px_0_rgba(255,255,255,0.72)] focus:outline-none" data-result-index="' + idx + '"><i data-lucide="database" class="h-4 w-4"></i>Xem dữ liệu pháp lý</button>'
              : '') +
          '</div>' +

          (r.rawData && r.rawData.length
            ? '<div class="rawdata-detail" style="display:none;"></div>'
            : '') +

        '</div>';
    });

    $('#results-list').html(html);
    $('#caserepo-results-placeholder').hide();
    $('#caserepo-results').stop(true, true).slideDown(140);
    self._renderLucideIcons();
  },

  // ── Match detail panel (rawDataMap) ────────────────────────
  _renderMatchDetailPanel: function (rawDataMap) {
    var self = this;
    var html = '';

    Object.keys(rawDataMap).forEach(function (categoryKey) {
      var categoryObj = rawDataMap[categoryKey];
      if (!categoryObj || typeof categoryObj !== 'object') return;

      var itemKeys = Object.keys(categoryObj);
      if (!itemKeys.length) return;

      var label = self._resolveTypeLabel(categoryKey);
      html += '<div class="match-detail-section">';
      html += '<div class="match-detail-category-label">' + self._esc(label) + '</div>';

      itemKeys.forEach(function (itemText) {
        var matches = categoryObj[itemText];
        html += '<div class="match-detail-item" data-has-match="' + (Array.isArray(matches) && matches.length ? 'true' : 'false') + '">';
        html += '<div class="match-detail-item-text">' + self._esc(itemText) + '</div>';

        if (Array.isArray(matches) && matches.length) {
          html += '<div class="match-detail-queries">';
          matches.forEach(function (matchObj) {
            if (!matchObj || typeof matchObj !== 'object') return;
            Object.keys(matchObj).forEach(function (queryText) {
              var score = matchObj[queryText];
              var pct = self._toPercent(score);
              var pClass = pct >= 80 ? 'match-high' : pct >= 60 ? 'match-med' : 'match-low';
              html += '<div class="match-detail-query-row">' +
                '<div class="match-detail-query-label">Truy vấn:</div>' +
                '<div class="match-detail-query-text">' + self._esc(queryText) + '</div>' +
                '<div class="match-detail-score ' + pClass + '">' + pct + '%</div>' +
                '</div>';
            });
          });
          html += '</div>';
        } else {
          html += '<div class="match-detail-no-match">Không có truy vấn khớp</div>';
        }

        html += '</div>';
      });

      html += '</div>';
    });

    return '<div>' + html + '</div>';
  },

  // ── Raw data panel helper ────────────────────────────────────
  _renderRawDataPanel: function (rawData, contentList) {
    var self = this;
    contentList = contentList || [];

    /* Build highlight legend if there are any segments and feature is enabled */
    var legendHtml = (self._highlightEnabled && contentList.length)
      ? '<div class="rawhl-legend">' +
          '<span class="rawhl-legend-item"><mark class="rawtext-hl hl-high">Cao</mark> ≥ 80%</span>' +
          '<span class="rawhl-legend-item"><mark class="rawtext-hl hl-med">Trung bình</mark> ≥ 50%</span>' +
          '<span class="rawhl-legend-item"><mark class="rawtext-hl hl-low">Thấp</mark> &lt; 50%</span>' +
        '</div>'
      : '';

    var html = '';
    rawData.forEach(function (item) {
      var label = self._resolveTypeLabel(item.type);
      var itemTypeNorm = self._normalizeCategoryKey(item.type);
      /* Filter contentList to segments matching this type (category) */
      var segsForType = contentList.filter(function (cl) {
        var meta = (cl && cl.textSegment && cl.textSegment.metadata) || cl && cl.metadata || {};
        var segType = meta.category || meta.type || meta.name || cl && cl.type || cl && cl.category;
        var segTypeNorm = self._normalizeCategoryKey(segType);
        return cl.textSegment &&
               segTypeNorm &&
               segTypeNorm === itemTypeNorm;
      });
      html += '<div class="rawdata-section">';
      html += '<div class="rawdata-type-label">' + self._esc(label) + '</div>';
      if (Array.isArray(item.context)) {
        html += '<div class="rawdata-tags">';
        item.context.forEach(function (ctx) {
          html += '<span class="rawdata-tag">' + self._highlightText(ctx, segsForType) + '</span>';
        });
        html += '</div>';
      } else {
        html += '<p class="rawdata-text">' + self._highlightText(item.context, segsForType) + '</p>';
      }
      html += '</div>';
    });
    return '<div class="rawdata-panel"><h5 class="rawdata-title inline-flex items-center gap-2"><i data-lucide="database" class="h-4 w-4"></i>Dữ Liệu Pháp Lý</h5>' + legendHtml + html + '</div>';
  },

  // ── Highlight text based on contentList segments ──────────────
  _highlightText: function (rawText, contentList) {
    if (!rawText) return '';
    if (!this._highlightEnabled) return this._esc(rawText);
    if (!contentList || !contentList.length) return this._esc(rawText);

    var self = this;

    // Normalize any score format (0..1, 0..100, "85%", etc.) to percent.
    function toScorePercent(x) {
      return self._toPercent(x);
    }

    /* Build segment list sorted by text length desc (longest match first) */
    var segments = [];
    contentList.forEach(function (item) {
      var segText = (item && item.textSegment && item.textSegment.text) ||
                    (item && item.text) ||
                    (item && item.context) ||
                    '';
      if (segText) {
        var scoreRaw =
          (item && item.metadata && item.metadata.RERANKED_SCORE) != null ? item.metadata.RERANKED_SCORE :
          (item && item.textSegment && item.textSegment.metadata && item.textSegment.metadata.RERANKED_SCORE) != null ? item.textSegment.metadata.RERANKED_SCORE :
          (item && item.rerankedScore) != null ? item.rerankedScore :
          (item && item.score);
        var scorePct = toScorePercent(scoreRaw);
        segments.push({
          text:  String(segText),
          score: scorePct
        });
      }
    });
    segments.sort(function (a, b) { return b.text.length - a.text.length; });

    /* Mark each character position with a highlight class */
    var len = rawText.length;
    var hlMap = new Array(len).fill(null); /* null = no highlight */
    var lowerRaw = rawText.toLowerCase();

    segments.forEach(function (seg) {
      var cls = seg.score >= 80 ? 'hl-high' : seg.score >= 50 ? 'hl-med' : 'hl-low';
      var lowerSeg = seg.text.toLowerCase();
      var segLen = lowerSeg.length;
      var pos = 0;
      while ((pos = lowerRaw.indexOf(lowerSeg, pos)) !== -1) {
        for (var i = pos; i < pos + segLen; i++) {
          if (!hlMap[i]) hlMap[i] = cls; /* first match wins (highest priority = longest) */
        }
        pos += segLen;
      }
    });

    /* Build HTML output */
    var result = '';
    var i = 0;
    while (i < len) {
      if (hlMap[i]) {
        var cls = hlMap[i];
        var start = i;
        while (i < len && hlMap[i] === cls) { i++; }
        var chunk = rawText.substring(start, i)
          .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        result += '<mark class="rawtext-hl ' + cls + '">' + chunk + '</mark>';
      } else {
        var ch = rawText[i];
        if      (ch === '&') result += '&amp;';
        else if (ch === '<') result += '&lt;';
        else if (ch === '>') result += '&gt;';
        else                 result += ch;
        i++;
      }
    }
    return result;
  },

  // ── Score bar helper ───────────────────────────────────────
  _scoreBar: function (label, pct) {
    pct = this._toPercent(pct);
    var fillCls = pct >= 80 ? 'bg-green-400' : pct >= 60 ? 'bg-amber-400' : 'bg-red-400';
    return '<div class="flex flex-col gap-1">' +
      '<div class="flex items-center justify-between">' +
        '<span class="min-w-0 truncate text-xs text-gray-500">' + label + '</span>' +
        '<span class="flex-shrink-0 text-xs font-semibold text-gray-700">' + pct + '%</span>' +
      '</div>' +
      '<div class="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">' +
        '<div class="h-full rounded-full ' + fillCls + '" style="width:' + pct + '%"></div>' +
      '</div>' +
    '</div>';
  },

  // ── Non-percent row helper (e.g. category match count) ─────
  _scoreTextRow: function (label, text) {
    return '<div class="flex items-center justify-between gap-2">' +
      '<span class="min-w-0 truncate text-xs text-gray-500">' + label + '</span>' +
      '<span class="flex-shrink-0 text-xs font-semibold text-gray-700">' + (text || '') + '</span>' +
    '</div>';
  },

  // ── Escape HTML ────────────────────────────────────────────
  _esc: function (str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
};
