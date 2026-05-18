# Hướng Dẫn Submit Extension Lên Google Chrome Web Store

## 🎯 Tóm Tắt Các Thay Đổi Được Thực Hiện

### 1. ✅ Cập Nhật manifest.json
**Vấn đề:** Google yêu cầu không sử dụng `<all_urls>` vì lý do bảo mật

**Thay đổi:**
```json
// TRƯỚC (không được phép):
"content_scripts": [
  {
    "matches": ["<all_urls>"],
    ...
  }
]

// SAU (được phép):
"content_scripts": [
  {
    "matches": [
      "http://your-legal-site.example.com/*",
      "http://your-legal-site.example.com:8080/*",
      "https://your-legal-site.example.com/*",
      "https://your-legal-site.example.com:8080/*"
    ],
    ...
  }
]
```

**Lợi ích:**
- ✅ Tuân thủ yêu cầu bảo mật của Google
- ✅ Extension chỉ chạy trên trang cụ thể cần thiết
- ✅ Giảm rủi ro bảo mật cho người dùng

---

## 📋 Tài Liệu Chuẩn Bị Cho Google

Đã tạo 2 file chính thức để submit:

### 1. **PERMISSIONS_EXPLANATION.md**
Giải thích chi tiết từng quyền trong manifest:
- Lý do cần thiết
- Phạm vi sử dụng
- Câu hỏi thường gặp về thu thập dữ liệu
- Bảo vệ quyền riêng tư

**Sử dụng:** Copy nội dung để trả lời câu hỏi của Google về các quyền

### 2. **PRIVACY_POLICY.md**
Chính sách quyền riêng tư chính thức:
- Dữ liệu không thu thập (rõ ràng)
- Dữ liệu được xử lý (cụ thể)
- Cách bảo vệ dữ liệu
- Kiểm soát của người dùng

**Sử dụng:** Submit URL hoặc nội dung này tại "Privacy policy URL" trên Chrome Web Store

---

## ❓ Trả Lời Câu Hỏi Của Google

### Q: "Tại sao extension cần quyền `scripting`?"
**A:** 
```
Extension này cần quyền scripting để thực thi code trên trang your-legal-site.example.com 
(hệ thống tra cứu tòa án), cho phép:
- Tương tác với các form input để điền dữ liệu pháp lý
- Hiển thị kết quả phân tích trực tiếp trên trang
- Cung cấp trải nghiệm seamless cho người dùng

Chúng tôi CHỈ sử dụng quyền này trên your-legal-site.example.com, không inject 
code vào bất kỳ trang web nào khác.
```

### Q: "Extension này có thu thập dữ liệu người dùng không?"
**A:**
```
Không. LawAssist không thu thập dữ liệu cá nhân. 

Dữ liệu được xử lý:
- Lưu trữ hoàn toàn cục bộ trên thiết bị người dùng
- Không gửi thông tin cá nhân lên máy chủ
- Chỉ gửi yêu cầu tra cứu pháp lý công khai tới your-legal-site.example.com:8080

Extension không:
- ❌ Theo dõi hoạt động duyệt web
- ❌ Thu thập cookie hoặc dữ liệu nhạy cảm
- ❌ Chia sẻ dữ liệu với bên thứ ba
```

### Q: "Tại sao giới hạn content_scripts chỉ trên your-legal-site.example.com?"
**A:**
```
Đây là best practice về bảo mật:
- Trước: Sử dụng <all_urls> có nghĩa inject code vào TẤT CẢ trang web
- Sau: Giới hạn chỉ inject vào your-legal-site.example.com (an toàn hơn, cần thiết)

Điều này:
- Bảo vệ người dùng khỏi rủi ro bảo mật không cần thiết
- Giảm thiểu phạm vi ảnh hưởng của extension
- Tuân thủ yêu cầu bảo mật của Google
```

### Q: "Có cần Privacy Policy URL không?"
**A:**
```
Có, nếu extension xử lý dữ liệu người dùng bất kỳ (kể cả cục bộ).

Cung cấp URL tới file PRIVACY_POLICY.md hoặc host nó trên trang web:
- Đảm bảo nội dung trùng khớp với hành vi extension
- Nêu rõ dữ liệu KHÔNG thu thập
- Giải thích cách bảo vệ dữ liệu
```

---

## 📝 Checklist Trước Khi Submit

- [ ] ✅ Cập nhật manifest.json (thay <all_urls> bằng trang cụ thể)
- [ ] ✅ Chuẩn bị PERMISSIONS_EXPLANATION.md
- [ ] ✅ Chuẩn bị PRIVACY_POLICY.md
- [ ] ⚠️ Thêm email support trong PRIVACY_POLICY.md (nếu có)
- [ ] ⚠️ Kiểm tra tất cả URL trong manifest đúng định dạng
- [ ] ⚠️ Test extension trên trang your-legal-site.example.com để đảm bảo hoạt động
- [ ] ⚠️ Kiểm tra không có console errors trong devtools

---

## 🚀 Bước Submit Lên Chrome Web Store

1. **Truy cập:** [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/developer/dashboard)

2. **Điền thông tin:**
   - **Name:** LawAssist – Tra cứu pháp lý
   - **Short description:** Tra cứu án lệ, tìm kiếm văn bản pháp luật
   - **Detailed description:** (copy từ requirement.md hoặc tạo mới)
   - **Privacy policy URL:** URL tới PRIVACY_POLICY.md

3. **Trả lời câu hỏi bảo mật:**
   - Sao chép nội dung từ PERMISSIONS_EXPLANATION.md
   - Trả lời chi tiết, rõ ràng về dữ liệu

4. **Upload file:**
   - Đóng gói extension thành `.zip`
   - Upload tệp manifest, code, icons

5. **Chờ phê duyệt:**
   - Thường mất 1-3 ngày
   - Nếu bị từ chối, Google sẽ gửi feedback cụ thể

---

## ⚠️ Lưu Ý Quan Trọng

1. **Minh bạch:** Trả lời tất cả câu hỏi của Google với thông tin chính xác
2. **Kiên nhẫn:** Không submit lại liên tục, chờ feedback
3. **Tuân thủ:** Đảm bảo extension thực sự làm đúng như mô tả
4. **Bảo mật:** Không sử dụng <all_urls>, không theo dõi người dùng
5. **Icons:** Đảm bảo icons clear, không mờ, kích thước đúng

---

## 📂 File Liên Quan

```
📦 law-front/
├── extension/
│   └── manifest.json ✅ (đã cập nhật)
├── PERMISSIONS_EXPLANATION.md ✅ (mới tạo)
├── PRIVACY_POLICY.md ✅ (mới tạo)
└── SUBMISSION_GUIDE.md (file này)
```

---

**Chúc bạn submit thành công! 🎉**

Nếu gặp vấn đề, quay lại các file này để tham khảo.
