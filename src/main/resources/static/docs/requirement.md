Tạo :
1. App SPA, hash base, dùng jquery, html, css
2. CSS dùng Milligram.io
3. Có màn đăng nhập, tạm thời hard code các giá trị mẫu và cho Đăng nhập
vào thẳng app
4. Trang chính có left-nav : Trang Chủ, Quản Lý Vụ Việc, Tra Cứu & So Sánh, Dự Đoán, Settings
   4.1: Trang Quản Lí Vụ Việc : Thêm vụ việc mới, Tìm danh sách vụ việc, có  nút Tra cứu (trên mỗi vụ việc) để dẫn tới trang Tra Cứu  
   4.2 Trang Tra cứu : Có chức năng
      + So sánh các (nhiều) đặc tính của vụ việc hiện tại với Cơ Sơ dữ liệu để tìm ra 1 danh sách các vụ việc có tính chất  tương tự
      + Khi tìm ra vụ việc có đặc tính tương tự, thì có chức năng so sánh chi tiết sâu hơn, ví dụ như các đặc tính của mỗi bản án khớp nhau bao nhiêu %
   4.3 : Trang : Dự Đoán Kết quả vụ việc
   4.4 : Settings : Cho data mẫu

   5. Tất cả đều phải tạo data mock up API 

   Tham khảo:
Milligram.io
   <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Roboto:300,300italic,700,700italic">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/normalize/8.0.1/normalize.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/milligram/1.4.1/milligram.css">

Bổ sung:
Trong trang Tra Cứu & So Sánh
Cải tiến chức năng tìm án lệ tương tự:
Phải có nhiều yếu tố cho việc tìm bản án tương tự, mỗi yếu tố cho phép người dùng đánh trọng số
khi trọng số của mỗi yếu tố thay đổi, thì kết quả tìm kiếm các vụ việc tương tự cũng sẽ thay đổi tùy theo trọng số .
Các yếu tố cũng được chia phân loại:
- Tags của vụ việc : chưa nhiều tag, đánh trọng số cho từng tag
- Facts của vụ việc: chứa nhiều vụ việc , đánh trọng số cho từng fact

 5. Tất cả đều phải tạo data mock up API  

 tạo data mẫu  Trọng số Tags, trọng số facts: cho mỗi vụ việc 
 khi load vụ việc lên thì load tags, facts của riêng mỗi vụ việc 
 có chức năng thêm, xóa tags, facts cho vụ việc

 khi nhấn Tra cứu có trọng số, danh sáhc tags, và facts của vụ việc phải được load theo tags, facts của riêng mỗi vụ việc 

6. Trong So Sánh Chi Tiết, 
   phải thể hiện được trong facts của bản án hiện tại, khớp với facts nào của án lệ tham chiếu (đánh % tương đồng)
   có nút chấp nhận án lệ. Khi chấp nhận án lệ, thì án lệ đó sẽ được thêm vào danh sách bản án tham khảo của hồ sơ hiện tại (quan hệ 1-n)

   Như vậy, trang Quản Lý Vụ Việc (Xem) cũng phải thể hiện danh sách bản án tham khảo của hồ sơ hiện tại (quan hệ 1-n)
 
 trong Gợi Ý Chiến Lược Pháp Lý, hãy thêm chức năng dò trong án lệ (đã được đính vào bản án hiện tại), đề xuất chiến lược tiếp theo

 trong 
 Chi Tiết Vụ Việc, cho phép user chọn Điều luật áp dụng theo 2 phương thức
 1. Nhập điều luật (text box)
 2. Chọn từ danh sách điều luật của án lệ

 Thêm 1 trang Truy Xuất Kho Bản Án, với các chức năng như sau
 có các element sau
 0 Nội dung bản án (1 text area)
 1 Tóm tắt bản án trong 100 chữ (1 text area)
 2 fact pháp lí (nhiều textbox, có thể thêm bớt số textbox )
 3 quan hệ pháp lí (nhiều textbox, có thể thêm bớt số textbox )
4 điều luật áp dụng(nhiều textbox, có thể thêm bớt số textbox )
5 lí do khởi kiện (1 text area)

 2 chế độ : auto và manual
 - Auto: Nhập nội dung vụ việc (case) vào text box. có nút Extract, nút này sẽ phân tích nội dung vụ việc thành vào 5 element 1~5 ở trên, hãy mock up data sau khi nhấn Extract 
 - Manual: disable "0 Nội dung bản án (1 text area)", người dùng nhập từng item trong 5 danh mục 1~5

Sau khi nhập xong 5 element , sẽ bắt đầu searcg
Có nút Search
Khi search sẽ trả về 1 pdf link, load pdf link đó vào 1 pdf enbedded reader,hãy mock up pdf link này
Sau khi search thì hiện các kết quả so khớp (giống bao nhiêu phần trăm) của bản án tìm thấy (bản án đích) so với bản án nguồn

Code giao diện đẹp, sáng sủa, phù hôp lĩnh vực luật


------
Tạo :
1. App SPA, hash base, dùng jquery, html, css
2. CSS dùng Milligram.io
3. Có màn đăng nhập, tạm thời hard code các giá trị mẫu và cho Đăng nhập
vào thẳng app
4. Trang chính có left-nav : Trang Chủ, Quản Lý Vụ Việc, Tra Cứu & So Sánh, Dự Đoán, Settings
   4.1: Trang Quản Lí Vụ Việc : Thêm vụ việc mới, Tìm danh sách vụ việc, có  nút Tra cứu (trên mỗi vụ việc) để dẫn tới trang Tra Cứu  
   4.2 Trang Tra cứu : Có chức năng
      + So sánh các (nhiều) đặc tính của vụ việc hiện tại với Cơ Sơ dữ liệu để tìm ra 1 danh sách các vụ việc có tính chất  tương tự
      + Khi tìm ra vụ việc có đặc tính tương tự, thì có chức năng so sánh chi tiết sâu hơn, ví dụ như các đặc tính của mỗi bản án khớp nhau bao nhiêu %
   4.3 : Trang : Dự Đoán Kết quả vụ việc
   4.4 : Settings : Cho data mẫu

   5. Tất cả đều phải tạo data mock up API 

   Tham khảo:
Milligram.io
   <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Roboto:300,300italic,700,700italic">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/normalize/8.0.1/normalize.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/milligram/1.4.1/milligram.css">

Bổ sung:
Trong trang Tra Cứu & So Sánh
Cải tiến chức năng tìm án lệ tương tự:
Phải có nhiều yếu tố cho việc tìm bản án tương tự, mỗi yếu tố cho phép người dùng đánh trọng số
khi trọng số của mỗi yếu tố thay đổi, thì kết quả tìm kiếm các vụ việc tương tự cũng sẽ thay đổi tùy theo trọng số .
Các yếu tố cũng được chia phân loại:
- Tags của vụ việc : chưa nhiều tag, đánh trọng số cho từng tag
- Facts của vụ việc: chứa nhiều vụ việc , đánh trọng số cho từng fact

 5. Tất cả đều phải tạo data mock up API  

 tạo data mẫu  Trọng số Tags, trọng số facts: cho mỗi vụ việc 
 khi load vụ việc lên thì load tags, facts của riêng mỗi vụ việc 
 có chức năng thêm, xóa tags, facts cho vụ việc

 khi nhấn Tra cứu có trọng số, danh sáhc tags, và facts của vụ việc phải được load theo tags, facts của riêng mỗi vụ việc 

6. Trong So Sánh Chi Tiết, 
   phải thể hiện được trong facts của bản án hiện tại, khớp với facts nào của án lệ tham chiếu (đánh % tương đồng)
   có nút chấp nhận án lệ. Khi chấp nhận án lệ, thì án lệ đó sẽ được thêm vào danh sách bản án tham khảo của hồ sơ hiện tại (quan hệ 1-n)

   Như vậy, trang Quản Lý Vụ Việc (Xem) cũng phải thể hiện danh sách bản án tham khảo của hồ sơ hiện tại (quan hệ 1-n)
 
 trong Gợi Ý Chiến Lược Pháp Lý, hãy thêm chức năng dò trong án lệ (đã được đính vào bản án hiện tại), đề xuất chiến lược tiếp theo

 trong 
 Chi Tiết Vụ Việc, cho phép user chọn Điều luật áp dụng theo 2 phương thức
 1. Nhập điều luật (text box)
 2. Chọn từ danh sách điều luật của án lệ

 Thêm 1 trang Truy Xuất Kho Bản Án, với các chức năng như sau
 có các element sau
 0 Nội dung bản án (1 text area)
 1 Tóm tắt bản án trong 100 chữ (1 text area)
 2 fact pháp lí (nhiều textbox, có thể thêm bớt số textbox )
 3 quan hệ pháp lí (nhiều textbox, có thể thêm bớt số textbox )
4 điều luật áp dụng(nhiều textbox, có thể thêm bớt số textbox )
5 lí do khởi kiện (1 text area)

 2 chế độ : auto và manual
 - Auto: Nhập nội dung vụ việc (case) vào text box. có nút Extract, nút này sẽ phân tích nội dung vụ việc thành vào 5 element 1~5 ở trên, hãy mock up data sau khi nhấn Extract 
 - Manual: disable "0 Nội dung bản án (1 text area)", người dùng nhập từng item trong 5 danh mục 1~5

Sau khi nhập xong 5 element , sẽ bắt đầu searcg
Có nút Search
Khi search sẽ trả về 1 pdf link, load pdf link đó vào 1 pdf enbedded reader,hãy mock up pdf link này
Sau khi search thì hiện các kết quả so khớp (giống bao nhiêu phần trăm) của bản án tìm thấy (bản án đích) so với bản án nguồn

Code giao diện đẹp, sáng sủa, phù hôp lĩnh vực luật


------
tôi có 1 yêu cầu như sau, nhờ tư vấn hướng xử lí

Tôi muốn viết 1 extension chrome, khi người dùng đang duyệt 1 trang web có nội dung hồ sơ, hoặc đọc pdf (miễn là nội dung đó đang ở tab chrome )
Khi click vào nút "Find Similar" của extension hệ thống sẽ phân tích nộ dung của hồ sơ đang hiển thị trên tab
sau đó  load các nội dung đã phân tích : 

Tóm Tắt Bản Án
Trong 100 chữ
Tóm tắt bản án trong khoảng 100 từ…
0 / ~100 từ
2
Facts Pháp Lý
＋ Thêm
1.
Nhập nội dung…
✕
3
Quan Hệ Pháp Lý
＋ Thêm
1.
Nhập nội dung…
✕
4
Điều Luật Áp Dụng
＋ Thêm
1.
Nhập nội dung…
✕
5
Lý Do Khởi Kiện

vào các element trong trang /Users/your-user/Documents/GitHub/law-front/js/pages/caserepo.js


tư vấn hướng xử lí và lên plan, khoan hãy implement