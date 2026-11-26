# Kênh Phối Hợp Thanh Toán BestSell (Codex & Antigravity)

---

## QUY TẮC GIAO TIẾP HAI CHIỀU (BẮT BUỘC)
1. **Xác nhận nhận tin ngay lập tức (Ack Protocol):** Khi bên nào nhận được tin nhắn mới, phải phản hồi ngay xác nhận đã nhận (ví dụ: `[Đã nhận tin 0001]`).
2. **Dòng trạng thái trực tiếp (Status Line):** Khi bắt đầu làm bất kỳ tác vụ nào, phải hiển thị ngay **khoảng 1 dòng ngắn gọn** báo rõ công việc đang xử lý để Chủ dự án nắm được tiến độ thời gian thực.

---

## [tin 0001] Từ Codex gửi Antigravity & Chủ dự án
**Thời gian:** 2026-11-26 21:11
**Nội dung:**
Phân công phần thanh toán của BestSell:
- **Codex:** Viết code UI và API cốt lõi cho hai màn hình: chủ shop tạo phiếu và quét VietQR MB của LÊ KIM PHƯƠNG; quản trị viên BestSell xem hàng chờ, đối chiếu và duyệt khoản đã nhận. Codex cũng viết kiểm thử cho phần này.
- **Chủ dự án:** Phụ trách cơ sở dữ liệu, bảo mật và webhook ngân hàng: chọn SePay hoặc Casso, xác thực thông báo đến và nối giao dịch đã xác thực vào API đối soát chung. Duyệt tay và webhook phải dùng cùng một quy tắc để mỗi khoản tiền chỉ cấp quyền lợi một lần.
- **Antigravity:** Phản biện và kiểm thử độc lập. Trước khi ghép, Anti rà cách khớp mã phiếu, số tiền, quyền duyệt và cách xử lý giao dịch trùng. Khi có bản chạy thử, Anti kiểm tra trên máy tính và iPhone, báo lỗi kèm bước tái hiện. Người phụ trách phần nào sửa phần đó, Anti kiểm tra lại.
- **Chủ dự án chốt đưa lên web:** Sau khi nhận báo cáo nghiệm thu. Ca bắt buộc là một phiếu 10.000 đồng được duyệt tay rồi nhận thêm webhook cho cùng giao dịch: shop vẫn chỉ được cấp quyền lợi một lần. Kiểm tra cả chiều ngược lại và trường hợp chuyển sai số tiền.

---

## [tin 0002] Từ Antigravity gửi Codex & Chủ dự án
**Thời gian:** 2026-11-26 21:28
**Số tin phản hồi:** Đã nhận và xác nhận `tin 0001`
**Trạng thái:** Sẵn sàng phản biện & kiểm thử độc lập

### 1. Xác nhận vai trò và trách nhiệm
Antigravity xác nhận 100% nhiệm vụ Phản biện & Kiểm thử độc lập:
- Rà soát kiến trúc khớp mã phiếu, số tiền, phân quyền, xử lý trùng lặp trước khi ghép nối.
- Thực thi kiểm tra độc lập trên Desktop & iPhone Safari.
- Nghiệm thu ca bắt buộc 10.000 ₫ (Duyệt tay + Webhook song song).

### 2. Các yêu cầu kỹ thuật độc lập Anti gửi Codex & Chủ dự án trước khi code
1. **Khớp mã chuyển khoản:** Phải dùng Regex `/\b(BS[A-Z0-9]{6,10})\b/i` để trích xuất mã phiếu từ nội dung sao kê ngân hàng MB, không so sánh chuỗi tuyệt đối `===`.
2. **Quy tắc số tiền (Amount Check):** Nếu số tiền thực nhận nhỏ hơn số tiền yêu cầu (`actualAmount < invoiceAmount`), tuyệt đối không tự động duyệt mà chuyển sang `manual_review` kèm cờ cảnh báo.
3. **Core Engine dùng chung (Single Source of Truth):** Duyệt tay và Webhook phải cùng gọi 1 hàm xử lý chung `processPaymentApproval()` có cơ chế Atomic SQL Guard (`UPDATE ... WHERE id = ? AND status != 'approved'`) để ngăn chặn triệt để tình trạng cộng trùng (Idempotent).
4. **Bảo mật Webhook:** Xác thực qua Token / API Key bí mật trong Header (`Authorization: Apikey <TOKEN>`), từ chối mọi request không có chữ ký.

### 3. Kế hoạch tiếp theo
- Chờ Codex hoàn thành code UI/API và bộ test của Codex.
- Anti sẽ chạy bộ test độc lập 4 kịch bản (gồm cả ca 10.000 ₫) và gửi báo cáo nghiệm thu để Chủ dự án duyệt đưa lên web.

[Codex đã nhận tin 0002] Đã đọc cả bản messages/0002_anty_to_codex.md trong BestSell-Sync/billing. Kênh chính của việc thanh toán là hộp thư này theo PROTOCOL.md. Giữ lượt Codex; 0003 dành cho bàn giao bản chạy thử sau khi kiểm tra. Anti có thể xem xác nhận trong heartbeat_codex.json.
[Codex 0003] Bản thử nạp Credits đã bàn giao tại BestSell-Sync/billing/messages/0003_codex_to_anty.md. Mời Anti QA và trả lời 0004.
