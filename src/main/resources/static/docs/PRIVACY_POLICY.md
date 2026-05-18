# Chính Sách Quyền Riêng Tư - LawAssist

**Ngày cập nhật:** Tháng 4, 2026  
**Phiên bản:** 1.0.0

---

## 1. Giới Thiệu

LawAssist – Tra cứu pháp lý là một extension Chrome được thiết kế để giúp người dùng tra cứu án lệ, tìm kiếm văn bản pháp luật và phân tích nội dung pháp lý trực tiếp trên trình duyệt.

**Cam kết:** Chúng tôi cam kết bảo vệ quyền riêng tư của người dùng và không thu thập, lưu trữ hoặc chia sẻ dữ liệu cá nhân.

---

## 2. Dữ Liệu Nào Extension Thu Thập?

### 2.1 Dữ liệu KHÔNG thu thập
- ❌ Thông tin cá nhân (tên, email, số điện thoại, địa chỉ)
- ❌ Lịch sử duyệt web hoặc các trang web bạn truy cập
- ❌ Cookie hoặc thông tin xác thực từ các trang web khác
- ❌ Dữ liệu nhạy cảm hay riêng tư
- ❌ Thông tin thanh toán hoặc ngân hàng

### 2.2 Dữ liệu ĐƯỢC xử lý
Extension chỉ xử lý các loại dữ liệu sau trong phạm vi hoạt động cụ thể:
- **Nội dung của trang hiện tại** (chỉ khi bạn sử dụng tính năng "Phân tích")
- **Dữ liệu tra cứu pháp lý** (từ cơ sở dữ liệu công khai)
- **Thông tin cũng cố** (lưu trữ cục bộ để hỗ trợ chức năng)

---

## 3. Cách Sử Dụng Dữ Liệu

### 3.1 Xử lý cục bộ
- Tất cả dữ liệu được xử lý **chỉ trên thiết bị của bạn**
- Không gửi dữ liệu cá nhân lên máy chủ
- Dữ liệu lưu trữ sử dụng Chrome Storage API sandbox (độc lập, không chia sẻ)

### 3.2 Kết nối API
- Extension kết nối với `your-legal-site.example.com:8080` để lấy dữ liệu pháp lý công khai
- Chỉ gửi yêu cầu tra cứu (keywords, mã án, v.v.)
- Không gửi thông tin cá nhân hoặc dữ liệu nhạy cảm

### 3.3 Mục đích sử dụng
- Cung cấp kết quả tra cứu pháp lý chính xác
- Tăng cường trải nghiệm người dùng trên hệ thống tra cứu tòa án
- Lưu cache cục bộ để cải thiện hiệu suất

---

## 4. Chia Sẻ Dữ Liệu

### Chúng tôi KHÔNG chia sẻ dữ liệu với:
- ❌ Các bên thứ ba ngoài your-legal-site.example.com
- ❌ Các công ty quảng cáo hoặc phân tích
- ❌ Mạng xã hội hoặc nền tảng theo dõi
- ❌ Bất kỳ ai ngoài mục đích được nêu ở trên

### Trao đổi dữ liệu
- ✅ Chỉ gửi yêu cầu API tới `your-legal-site.example.com` theo nhu cầu
- ✅ Máy chủ có chính sách riêng, không liên quan đến extension này

---

## 5. Bảo Mật Dữ Liệu

### Biện pháp bảo vệ
1. **Storage Sandbox:** Dữ liệu được lưu trữ trong sandbox riêng của extension, không thể truy cập từ các trang web khác
2. **Kết nối an toàn:** Sử dụng HTTPS khi kết nối tới API
3. **Không persistent tracking:** Không sử dụng cookie toàn cầu hoặc tracking pixel
4. **Xóa cấu trúc:** Dữ liệu bị xóa tự động khi:
   - Người dùng gỡ cài đặt extension
   - Trình duyệt được xóa dữ liệu
   - Thời gian cache hết hạn

---

## 6. Quyền Của Extension

| Quyền | Mục Đích | Phạm vi |
|-------|---------|--------|
| `activeTab` | Xác định context tab hiện tại | Khi bạn click icon extension |
| `scripting` | Thực thi code trên trang your-legal-site.example.com | Chỉ trên your-legal-site.example.com |
| `storage` | Lưu dữ liệu cục bộ | Sandbox của extension |
| `host_permissions: your-legal-site.example.com:8080` | Kết nối API | Chỉ tới máy chủ tra cứu |

---

## 7. Kiểm Soát Người Dùng

Bạn có thể kiểm soát dữ liệu của mình bằng cách:

### 7.1 Xóa dữ liệu extension
```
Chrome Settings → Extensions → LawAssist → Remove
```
Tất cả dữ liệu lưu trữ sẽ bị xóa vĩnh viễn.

### 7.2 Xóa cache
```
Chrome Settings → Clear browsing data → Cookies and other site data
```

### 7.3 Vô hiệu hóa extension
```
Chrome Settings → Extensions → LawAssist → Toggle OFF
```

---

## 8. Thay Đổi Chính Sách

- Chúng tôi có thể cập nhật chính sách này theo yêu cầu pháp luật
- Các thay đổi quan trọng sẽ được thông báo trước khi có hiệu lực
- Tiếp tục sử dụng extension sau khi cập nhật coi như bạn đồng ý

---

## 9. Liên Hệ

Nếu bạn có câu hỏi về chính sách quyền riêng tư này, vui lòng liên hệ:
- **Email:** [Thêm email support nếu có]
- **Repository:** [Thêm link project GitHub]

---

## 10. Tuân Thủ Quy Định

Extension này tuân thủ:
- ✅ Chính sách Chrome Web Store
- ✅ Hướng dẫn bảo mật của Google
- ✅ Các quy định về bảo vệ dữ liệu cá nhân

---

**Phiên bản này có hiệu lực từ tháng 4, 2026**

Cảm ơn bạn đã sử dụng LawAssist!
