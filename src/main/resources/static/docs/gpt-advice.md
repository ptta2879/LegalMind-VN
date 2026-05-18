Sau khi app của bạn tìm được án lệ/bản án tương tự, giá trị thật sự của phần mềm nằm ở các chức năng hỗ trợ luật sư ra quyết định tiếp theo. Các hệ thống LegalTech hiện đại thường đi theo workflow:

Tìm án tương tự → Phân tích → Chiến lược → Soạn hồ sơ → Theo dõi vụ việc

Dưới đây là các chức năng nên có sau bước “tìm án lệ tương tự”, chia theo mức độ quan trọng.

1️⃣ Phân tích bản án tương tự (Case Analysis)

Sau khi tìm được các bản án giống vụ việc, app nên tự động phân tích:

Trích xuất các yếu tố quan trọng

Facts (tình tiết vụ án)

Legal issues (vấn đề pháp lý)

Điều luật áp dụng

Lập luận của tòa

Kết quả phán quyết

So sánh với vụ việc hiện tại

Hiển thị:

Yếu tố	Vụ việc hiện tại	Án lệ tương tự
Hành vi	...	...
Điều luật	...	...
Thiệt hại	...	...
Kết quả	?	...

👉 luật sư nhìn nhanh mức độ giống bao nhiêu %

Tính điểm similarity

Ví dụ:

Similarity score: 82%
- Facts: 78%
- Legal issues: 91%
- Charges: 85%
2️⃣ Dự đoán kết quả vụ án (Outcome Prediction)

Dựa vào các án tương tự:

xác suất thắng

mức bồi thường

mức hình phạt

Ví dụ output:

Khả năng thắng: 67%
Khả năng thua: 33%

Mức bồi thường trung bình:
500 triệu – 1.2 tỷ

AI có thể dùng:

Case similarity

Statistics từ các bản án

3️⃣ Gợi ý chiến lược pháp lý (Legal Strategy)

AI có thể gợi ý:

Chiến lược bào chữa / lập luận

Ví dụ:

Chiến lược đề xuất:

1. Chứng minh thiệt hại thực tế chưa xảy ra
2. Áp dụng điều 585 BLDS
3. Sử dụng án lệ số 14/2017 làm tiền lệ
Các hướng pháp lý khả thi
Option A: Khởi kiện dân sự
Option B: Thương lượng
Option C: Khiếu nại hành chính
4️⃣ Tìm điều luật liên quan

Tự động gợi ý:

điều luật

nghị định

án lệ

Ví dụ:

Relevant laws:

Điều 584 BLDS
Điều 585 BLDS
Án lệ 11/2017
5️⃣ Tự động soạn văn bản pháp lý

Đây là tính năng luật sư rất thích.

Tự động tạo:

đơn khởi kiện
Generate:
- Đơn khởi kiện
- Bản luận cứ
- Bản ý kiến pháp lý
bản tư vấn khách hàng
Legal opinion
bản so sánh án lệ
Case comparison report
6️⃣ Timeline vụ việc

Tạo timeline:

Sự kiện 1
Sự kiện 2
Sự kiện 3

Tự động:

phát hiện thiếu chứng cứ

gợi ý bổ sung

7️⃣ Gợi ý chứng cứ cần thu thập

AI có thể gợi ý:

Cần bổ sung:

- Hợp đồng
- Biên bản giao nhận
- Hóa đơn
- Chứng cứ thiệt hại
8️⃣ Tìm luật sư argument mạnh nhất

AI phân tích từ các bản án thắng:

Top arguments used:

1. Không có thiệt hại thực tế
2. Lỗi thuộc về bên nguyên
3. Hợp đồng vô hiệu
9️⃣ Mô phỏng phiên tòa (court simulation)

AI đóng vai:

thẩm phán

luật sư đối phương

Luật sư có thể thử:

simulate trial

AI sẽ phản biện.

🔟 Knowledge graph pháp lý

Xây dựng:

case
 ↕
law
 ↕
judge reasoning

Luật sư có thể xem:

bản án nào dùng điều luật nào

tòa nào phán thế nào

1️⃣1️⃣ Thống kê tòa án

Ví dụ:

Tòa quận 1:

Thắng nguyên đơn: 62%
Thắng bị đơn: 38%

Hoặc:

Judge A:

80% theo án lệ
20% theo hướng khác
1️⃣2️⃣ Case management

Sau khi tư vấn:

quản lý luôn vụ việc

hồ sơ

tài liệu

deadline

lịch tòa

Giống hệ thống của Clio.

⭐ Workflow chuẩn cho app của bạn

Tôi khuyên pipeline nên là:

1 Input vụ việc
      ↓
2 AI extract facts
      ↓
3 Search similar cases
      ↓
4 Case comparison
      ↓
5 Legal analysis
      ↓
6 Strategy suggestion
      ↓
7 Document generation
      ↓
8 Case management
⭐ Feature "killer" (ít ai làm)

Nếu làm được 3 cái này app sẽ rất mạnh:

1️⃣ AI đọc toàn bộ bản án 500+ trang

→ tóm tắt

2️⃣ Legal reasoning extraction
tòa phán vì sao
3️⃣ Argument generator
generate strongest argument

💡 Nếu bạn muốn, tôi có thể giúp bạn tiếp:

thiết kế kiến trúc AI cho hệ thống này

pipeline RAG cho bản án 2 triệu file PDF

schema database cho legal case search

prompt engineering cho AI phân tích bản án

Những phần này cực quan trọng nếu bạn muốn làm legal AI thật sự usable cho luật sư.


---------------


Sau khi tìm được án lệ/bản án tương tự với hồ sơ vụ việc, luật sư thường không dừng ở việc “tham khảo” mà sẽ dùng nó để xây dựng chiến lược pháp lý. Quy trình thực tế thường gồm các bước sau:

1️⃣ So sánh chi tiết hồ sơ với án lệ (case comparison)

Luật sư sẽ phân tích:

a. Facts (tình tiết vụ án)

hành vi xảy ra

quan hệ pháp luật (hợp đồng, dân sự, hình sự…)

thời điểm, địa điểm

các chứng cứ

b. Legal issues (vấn đề pháp lý)

tranh chấp về quyền gì

điều luật nào được áp dụng

c. Court reasoning (lập luận của tòa)

tòa dựa vào chứng cứ nào

cách suy luận pháp lý

d. Judgment outcome (kết quả)

tòa xử thắng / thua

mức bồi thường / hình phạt

👉 Mục tiêu:
xem vụ việc hiện tại giống án lệ ở mức nào (%)

2️⃣ Trích xuất “quy tắc pháp lý” từ án lệ

Án lệ không chỉ là bản án.

Luật sư sẽ tìm:

Ratio decidendi (nguyên tắc pháp lý cốt lõi)

Ví dụ:

Nếu A xảy ra
và B xảy ra
và C xảy ra

→ thì tòa sẽ áp dụng điều 123 BLDS
→ hợp đồng vô hiệu

Đây chính là rule của án lệ.

3️⃣ Áp dụng rule vào vụ việc hiện tại

Luật sư sẽ lập bảng:

Element	Án lệ	Vụ việc
Fact A	Có	Có
Fact B	Có	Có
Fact C	Có	Không

Nếu đa số yếu tố giống
→ khả năng thắng cao

Nếu khác
→ phải tìm án lệ khác hoặc lập luận khác

4️⃣ Xây dựng chiến lược pháp lý

Dựa trên án lệ, luật sư quyết định:

chiến lược 1 — dùng án lệ để thắng

ví dụ:

Án lệ số 09/2016/AL
Tòa đã xác định:
việc chuyển nhượng đất bằng giấy tay trước 2008 là hợp pháp

→ vụ này tương tự
→ yêu cầu tòa công nhận hợp đồng
chiến lược 2 — phân biệt án lệ (distinguish)

Nếu án lệ bất lợi:

luật sư sẽ nói:

án lệ đó khác vụ này vì:

1. hoàn cảnh A khác
2. hành vi B khác
chiến lược 3 — dự đoán phán quyết

Luật sư dùng án lệ để:

dự đoán tòa sẽ xử thế nào

khuyên khách hàng:

nên kiện
hay hòa giải
5️⃣ Chuẩn bị hồ sơ tranh tụng

Luật sư sẽ:

trích án lệ vào:

đơn khởi kiện

bản luận cứ

bản bào chữa

Ví dụ:

Theo Án lệ số 04/2017/AL của Hội đồng thẩm phán TANDTC,
trường hợp ... thì ...

Vụ việc này có các tình tiết tương tự:

1...
2...
3...

Do đó cần áp dụng án lệ này.
6️⃣ Chuẩn bị chứng cứ bổ sung

Khi thấy án lệ yêu cầu những fact quan trọng, luật sư sẽ:

đi tìm thêm chứng cứ:

hợp đồng

email

ghi âm

nhân chứng

định giá tài sản

7️⃣ Đánh giá khả năng thắng

Luật sư sẽ ước lượng:

similarity với án lệ: 80%
→ khả năng thắng: cao

similarity: 40%
→ rủi ro
8️⃣ Tư vấn khách hàng

Cuối cùng luật sư sẽ nói:

Có 3 hướng:

1. khởi kiện
2. thương lượng
3. rút yêu cầu

📊 Nếu bạn đang làm app tìm án lệ, thì sau khi tìm được án tương tự nên có các chức năng tiếp theo:
1️⃣ Similarity analysis

so sánh facts

2️⃣ Extract legal rule

trích ratio decidendi

3️⃣ Argument generator

gợi ý lập luận pháp lý

4️⃣ Case outcome prediction

dự đoán kết quả

5️⃣ Evidence gap detection

thiếu chứng cứ gì

6️⃣ Draft legal document

tạo:

đơn kiện

bản luận cứ

💡 Insight quan trọng cho app của bạn:

Luật sư không tìm 1 án lệ
mà tìm cluster án lệ giống nhau

vì:

1 fact không quyết định
phải là 1 pattern fact

Nếu bạn muốn, tôi có thể phân tích thêm:

“Workflow chuẩn của AI legal research tool (LexisNexis / Westlaw)”

→ để bạn thiết kế app tìm án lệ tốt hơn 10 lần.



-------------------
3. Bản luận cứ của luật sư

Bản luận cứ = tập hợp các lập luận pháp lý.

Nó thường gồm:

Tóm tắt facts

Trích dẫn chứng cứ

Phân tích pháp luật

So sánh án lệ

Kết luận yêu cầu tòa