# Tra Cứu Có Trọng Số - Implementation Summary

## Yêu Cầu
Khi nhấn "Tra cứu có trọng số", danh sách tags và facts của vụ việc phải được load theo tags, facts **của riêng mỗi vụ việc**.

## Giải Pháp Được Triển Khai

### 1. **Thay Đổi Chính** 

#### File: `js/app.js`

**Hàm mới: `buildWeightControlsFromCase(caseId)`**
- Thay thế hàm cũ `buildWeightControls()` và `populateWeightsFromCase()`
- Load **chỉ** tags và facts của vụ việc được chọn (không phải tất cả tags/facts trong hệ thống)
- Hiển thị relevance/importance level của mỗi tag/fact
- Set trọng số mặc định dựa trên mức độ quan trọng:
  - `high` → 80%
  - `medium` → 60%
  - `low` → 40%

**Cải tiến trong UI:**
- Hiển thị mã số vấn đề: `VV-YYYY-XXX – Tên vụ việc`
- Nếu vụ việc không có tags: hiển thị "Vụ việc này không có tags"
- Nếu vụ việc không có facts: hiển thị "Vụ việc này không có facts"
- Thêm relevance label (high, medium, low) cạnh từng tag/fact

**Cải tiến kết quả tìm kiếm:**
- Hiển thị percentages cho Tags và Facts riêng
- Thêm hướng dẫn đọc kết quả (legend) giải thích các cột:
  - **Tương đồng chung**: Diểm dựa trên 40% đặc tính + 35% tags + 25% facts
  - **Tags**: % khớp giữa tags của vụ hiện tại và bản án
  - **Facts**: % khớp giữa facts của vụ hiện tại và bản án

### 2. **Chi Tiết Kỹ Thuật**

#### Cấu Trúc Tags trong Case:
```javascript
tags: [
  { name: 'Bất động sản', relevance: 'high' },
  { name: 'Hợp đồng mua bán', relevance: 'high' },
  { name: 'Chậm bàn giao', relevance: 'medium' }
]
```

#### Cấu Trúc Facts trong Case:
```javascript
facts: [
  { description: 'Hợp đồng đã được ký kết hợp lệ', importance: 'high' },
  { description: 'Bên bán không bàn giao đúng hạn', importance: 'high' },
  { description: 'Giá trị hợp đồng 2.5 tỷ VNĐ', importance: 'medium' }
]
```

### 3. **Workflow**

**Bước 1:** Chọn vụ việc từ dropdown
```
-- Chọn vụ việc --
VV-2024-001 – Tranh chấp hợp đồng mua bán bất động sản
VV-2024-002 – Tranh chấp lao động về tiền lương
...
```

**Bước 2:** Nhấn nút "⚖️ Tra cứu có trọng số"
```
→ Panel "Điều chỉnh trọng số tìm kiếm" xuất hiện
```

**Bước 3:** Xem danh sách tags và facts của vụ việc đó
```
🏷️ Trọng số Tags:
- Bất động sản (high) [════════░] 80%
- Hợp đồng mua bán (high) [════════░] 80%
- Chậm bàn giao (medium) [██████░░░] 60%

📋 Trọng số Facts:
- Hợp đồng đã được ký kết... (high) [════════░] 80%
- Bên bán không bàn giao... (high) [════════░] 80%
- Giá trị hợp đồng 2.5 tỷ... (medium) [██████░░░] 60%
```

**Bước 4:** Điều chỉnh trọng số bằng slider
```
↑ Drag slider để thay đổi trọng số (0-100%)
```

**Bước 5:** Nhấn "🔍 Áp dụng tìm kiếm có trọng số"
```
→ Kết quả hiển thị với các bản án tương tự được sắp xếp theo trọng số
```

### 4. **Thuật Toán Tính Toán Trọng Số**

```
Overall Similarity = 
  40% × Field Similarity (linhVuc, loaiHopDong, viPham, boiThuong, coTaiSanDamBao)
  + 35% × Tags Similarity (weighted)
  + 25% × Facts Similarity (weighted)

Tags Similarity = Sum(matched_tag_weights) / Total_tag_weights × 100%

Facts Similarity = Sum(matched_fact_weights) / Total_fact_weights × 100%
```

**Ví dụ:**
- Nếu trọng số Tags = {Bất động sản: 80%, Hợp đồng: 80%}
- Nếu bản án khớp 1/2 tags → Tags Similarity = 80/160 × 100 = 50%

### 5. **File Được Cập Nhật**

- **js/app.js** 
  - Hàm `renderSearch()` - Điều chỉnh UI
  - Hàm `buildWeightControlsFromCase()` - **NEW**, load tags/facts từ case
  - Hàm `doWeightedSearch()` - Cài thiện hiển thị kết quả
  - Sửa event handlers cho "Tra cứu có trọng số"

- **css/app.css**
  - Thêm `.relevance-label` style cho labels

- **js/mockApi.js** 
  - **KHÔNG thay đổi** - Hỗ trợ sẵn weighted search từ trước

### 6. **Tính Năng Hiện Có**

✅ Mỗi vụ việc có tags riêng biệt  
✅ Mỗi vụ việc có facts riêng biệt  
✅ Load tags/facts theo từng vụ việc khi chọn  
✅ Đc thiết lập trọng số cá nhân cho mỗi tag/fact  
✅ Thực hiện tìm kiếm có trọng số dựa trên cài đặt  
✅ Hiển thị tags & facts similarity riêng trong kết quả  
✅ Reset trọng số về giá trị mặc định  

### 7. **Cách Kiểm Tra**

1. Mở ứng dụng, chọn tab "🔍 Tra Cứu & So Sánh"
2. Chọn một vụ việc từ dropdown
3. Nhấn "⚖️ Tra cứu có trọng số"
4. Kiểm tra: Chỉ tags/facts của vụ việc đã chọn được hiển thị
5. Điều chỉnh các slider
6. Nhấn "🔍 Áp dụng tìm kiếm có trọng số" để thấy kết quả
7. Kiểm tra: Kết quả được sắp xếp theo trọng số

---

**Hoàn thành:** March 14, 2026
