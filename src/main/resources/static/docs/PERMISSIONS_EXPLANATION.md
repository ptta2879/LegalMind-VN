# Giải Thích Quyền Trong Extension LawAssist

## Tổng Quan
Extension **LawAssist – Tra cứu pháp lý** yêu cầu các quyền sau để cung cấp chức năng tra cứu, tìm kiếm và phân tích nội dung pháp lý một cách hiệu quả.

---

## Chi Tiết Từng Quyền

### 1. **activeTab**
**Mục đích:** Truy cập thông tin về tab trình duyệt đang hoạt động  
**Lý do cần thiết:**
- Cho phép extension xác định URL hiện tại của trang web người dùng đang xem
- Cần thiết để cung cấp các gợi ý pháp lý hoặc tra cứu liên quan dựa trên nội dung của trang hiện tại
- Giúp tích hợp seamless với quy trình làm việc của người dùng mà không cần chuyển hướng tab

**Phạm vi:** Chỉ được kích hoạt khi người dùng nhấp vào icon extension

---

### 2. **scripting**
**Mục đích:** Thực thi mã JavaScript trên các trang web cụ thể  
**Lý do cần thiết:**
- Cho phép injection nội dung pháp lý, ghi chú hoặc công cụ phân tích trực tiếp vào trang web
- Cần thiết để tạo các widget overlay hiển thị thông tin pháp lý bổ sung
- Cho phép extension tương tác với DOM của trang để chiết xuất văn bản hoặc dữ liệu liên quan
- Hỗ trợ tính năng phân tích cú pháp văn bản pháp lý trong ngữ cảnh của trang

**Phạm vi:** Chỉ được sử dụng trên trang `your-legal-site.example.com` và `your-legal-site.example.com:8080` (hệ thống tra cứu tòa án) để tăng cường trải nghiệm người dùng

---

### 3. **storage**
**Mục đích:** Lưu trữ dữ liệu cục bộ trên thiết bị  
**Lý do cần thiết:**
- Lưu trữ lịch sử tìm kiếm của người dùng để cải thiện trải nghiệm
- Lưu cache kết quả truy vấn để tăng tốc độ và giảm yêu cầu server
- Lưu trữ các thiết lập cá nhân của người dùng (chế độ xem, bộ lọc, tùy chọn hiển thị)
- Lưu trữ thông tin đăng nhập hoặc token (nếu có) một cách an toàn
- Không ghi lại dữ liệu nhạy cảm trên server

**Phạm vi:** Chỉ lưu trữ cục bộ trên thiết bị của người dùng, không chia sẻ với bên thứ ba

---

### 4. **host_permissions: http://your-legal-site.example.com:8080/***
**Mục đích:** Truy cập API của hệ thống tra cứu tòa án  
**Lý do cần thiết:**
- Cho phép extension kết nối với máy chủ backend để lấy dữ liệu pháp lý
- Cần thiết để thực hiện các chức năng chính:
  - Tra cứu án lệ từ cơ sở dữ liệu
  - Tìm kiếm văn bản pháp luật
  - Phân tích và so sánh các trường hợp pháp lý
  - Tạo báo cáo và thống kê
- URL được giới hạn đến domain cụ thể, không truy cập các trang web khác

**Phạm vi:** Chỉ kết nối với máy chủ được chỉ định, không truy cập các trang web bên ngoài

---

## Bảo Mật & Quyền Riêng Tư

✅ **Không thu thập:**
- Dữ liệu cá nhân của người dùng (tên, email, địa chỉ)
- Lịch sử duyệt web ngoài các trang có nội dung pháp lý
- Cookie hoặc dữ liệu từ các trang web khác

✅ **Bảo vệ:**
- Tất cả dữ liệu cục bộ được lưu trữ trong storage sandbox của extension
- Kết nối chỉ được thực hiện với máy chủ được phép
- Không chia sẻ dữ liệu với bên thứ ba

---

## Tóm Tắt

| Quyền | Mục Đích | Lý Do Cần Thiết |
|-------|---------|-----------------|
| **activeTab** | Truy cập tab hiện tại | Xác định context của người dùng |
| **scripting** | Thực thi mã JS | Hiển thị thông tin pháp lý trên trang |
| **storage** | Lưu dữ liệu cục bộ | Cải thiện hiệu suất & lưu thiết lập |
| **host_permissions** | Kết nối API backend | Lấy dữ liệu pháp lý từ máy chủ |

Tất cả các quyền được yêu cầu đều cần thiết cho chức năng hoạt động bình thường của extension và cải thiện trải nghiệm người dùng.

---

## Câu Hỏi Thường Gặp Khi Submit

### Q: Extension này có thu thập dữ liệu người dùng không?
**A:** Không. LawAssist chỉ:
- Lưu trữ **cục bộ** trên thiết bị của người dùng (không gửi lên server)
- Gửi yêu cầu API tới `your-legal-site.example.com:8080` để lấy dữ liệu pháp lý công khai
- Không thu thập, lưu trữ hoặc chia sẻ thông tin cá nhân của người dùng

### Q: Tại sao chỉnh sửa content_scripts từ `<all_urls>` thành các trang cụ thể?
**A:** Đây là yêu cầu bảo mật của Google:
- **Trước:** Sử dụng `<all_urls>` có nghĩa là extension inject code vào TẤT CẢ trang web (rủi ro bảo mật cao)
- **Sau:** Giới hạn chỉ inject vào `your-legal-site.example.com` và `your-legal-site.example.com:8080` (an toàn hơn, cần thiết)
- Điều này giúp Google xác nhận extension chỉ chạy nơi cần thiết, bảo vệ người dùng

### Q: Extension này có theo dõi hoạt động của người dùng không?
**A:** Không. Extension:
- Không theo dõi hành vi duyệt web
- Không quản lý cookie từ các trang web khác
- Chỉ tương tác với dữ liệu pháp lý công khai từ your-legal-site.example.com
- Hoạt động hoàn toàn cục bộ khi được kích hoạt

### Q: Dữ liệu được lưu trữ ở đâu?
**A:** Dữ liệu được lưu trữ trong 2 vị trí:
1. **Storage sandbox của extension** (chrome.storage.local) - cục bộ trên thiết bị, không chia sẻ
2. **Máy chủ your-legal-site.example.com** - chỉ dữ liệu tra cứu pháp lý công khai, không có thông tin cá nhân

---

## Chính Sách Quyền Riêng Tư

### Dữ liệu thu thập
- ❌ Không thu thập
- ✅ Chỉ xử lý dữ liệu pháp lý công khai

### Dữ liệu chia sẻ
- ❌ Không chia sẻ với bên thứ ba
- ✅ Chỉ gửi yêu cầu tới máy chủ tra cứu tòa án

### Bảo vệ dữ liệu
- ✅ Lưu trữ cục bộ trong storage sandbox của extension
- ✅ Không ghi vào localStorage hoặc cookie toàn cầu
- ✅ Dữ liệu bị xóa khi người dùng gỡ cài đặt extension

---

## Tóm Tắt Bảo Mật

| Tiêu chí | Tình trạng |
|---------|-----------|
| Thu thập dữ liệu cá nhân | ❌ Không |
| Theo dõi hoạt động người dùng | ❌ Không |
| Chia sẻ dữ liệu với bên thứ ba | ❌ Không |
| Lưu trữ an toàn | ✅ Có |
| Giới hạn phạm vi quyền | ✅ Có |
| Minh bạch về chức năng | ✅ Có |
