# LỘ TRÌNH KỸ THUẬT VÀ KẾ HOẠCH TRIỂN KHAI (TECHNICAL ROADMAP)
**Mã tài liệu:** BS-V2-ARCH-10  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Tổng quan lộ trình triển khai BestSell V2

Để đưa BestSell V2 từ giai đoạn thiết kế kiến trúc vào vận hành thực tế một cách an toàn, có kiểm soát và đảm bảo chất lượng cao nhất, dự án được phân chia thành **7 giai đoạn kỹ thuật kế tiếp nhau (Sequential Technical Phases)**.

```mermaid
flowchart TD
    Phase2["Giai đoạn 2: Thiết kế kiến trúc tổng thể<br>(ĐANG THỰC HIỆN - Chờ duyệt)"] --> ApprovalGate{"Chủ đầu tư phê duyệt<br>Kiến trúc SaaS"}
    
    ApprovalGate -->|"Được phê duyệt"| Phase3["Giai đoạn 3: Xây dựng hạ tầng lõi & Cơ sở dữ liệu"]
    Phase3 --> Phase4["Giai đoạn 4: Bộ dựng trang Template Studio & Khối giao diện"]
    Phase4 --> Phase5["Giai đoạn 5: Tầng Storefront & Định tuyến tên miền"]
    Phase5 --> Phase6["Giai đoạn 6: Nghiệp vụ E-Commerce, Đa Landing & Modules"]
    Phase6 --> Phase7["Giai đoạn 7: Động cơ Gói dịch vụ & Thanh toán tự động"]
    Phase7 --> Phase8["Giai đoạn 8: Kiểm thử bảo mật, Tải cao & Triển khai Staging"]
    Phase8 --> Phase9["Giai đoạn 9: Thử nghiệm Pilot & Vận hành Production"]
```

---

## 2. Kế hoạch chi tiết từng giai đoạn kỹ thuật

### GIAI ĐOẠN 2: THIẾT KẾ KIẾN TRÚC TỔNG THỂ (CURRENT PHASE)
- **Mục tiêu:** Hoàn thiện toàn bộ hồ sơ thiết kế kiến trúc kỹ thuật gồm 10 tài liệu chuẩn mực trước khi bắt đầu lập trình.
- **Sản phẩm bàn giao:** Bộ tài liệu kiến trúc BS-V2-ARCH-01 đến BS-V2-ARCH-10.
- **Tiêu chí nghiệm thu (Exit Criteria):** Được Ban điều hành / Chủ đầu tư xem xét và ký biên bản phê duyệt chính thức.

---

### GIAI ĐOẠN 3: HẠ TẦNG LÕI, ĐA NGƯỜI THUÊ VÀ CƠ SỞ DỮ LIỆU
- **Mục tiêu:** Thiết lập môi trường phát triển cục bộ, cấu hình cơ sở dữ liệu PostgreSQL, kích hoạt chính sách Row-Level Security (RLS) và hệ thống xác thực.
- **Nội dung công việc:**
  1. Khởi tạo kho mã nguồn (Repository) monorepo hoặc microservices chuẩn.
  2. Viết mã nguồn Migration tạo các bảng theo đúng Từ điển dữ liệu BS-V2-ARCH-04.
  3. Kích hoạt và kiểm thử tự động các chính sách bảo mật PostgreSQL RLS.
  4. Xây dựng Middleware định danh Tenant (`TenantContextResolver`).
  5. Xây dựng dịch vụ Xác thực (JWT, Refresh Token Rotation, RBAC Guards).
- **Tiêu chí nghiệm thu:** Bộ kiểm thử đơn vị (Unit Tests) xác nhận cách ly dữ liệu giữa 2 tenant đạt tỷ lệ vượt qua 100%.

---

### GIAI ĐOẠN 4: ĐỘNG CƠ DỰNG TRANG TEMPLATE STUDIO & SECTION BLOCKS
- **Mục tiêu:** Chuyển hóa toàn bộ giao diện Màn hình 1, 2, 3 từ Prototype 2.4.2 thành công cụ dựng trang hoạt động thực tế.
- **Nội dung công việc:**
  1. Phát triển API quản lý Kho mẫu trung tâm (Template Library) và 12 nhóm khối giao diện (Section Blocks).
  2. Xây dựng Canvas Template Studio đồng bộ theo Design System Theme A – Precision Zinc.
  3. Hiện thực hóa Props Drawer cho phép chỉnh sửa thuộc tính khối và cập nhật trực tiếp vào JSONB state.
  4. Xây dựng cơ chế di chuyển khối (Move Up/Down), nhân bản và xóa khối có kiểm tra an toàn.
  5. Tích hợp cơ chế Responsive Drawer trên Tablet và Mobile.
- **Tiêu chí nghiệm thu:** Quản trị viên có thể tạo một trang mới từ mẫu TPL-01 và tùy biến các khối mượt mà không phát sinh lỗi.

---

### GIAI ĐOẠN 5: TẦNG HIỂN THỊ STOREFRONT & ĐỊNH TUYẾN TÊN MIỀN
- **Mục tiêu:** Xây dựng cỗ máy hiển thị Storefront phục vụ khách mua hàng với tốc độ nạp trang dưới 1 giây và tự động hóa SSL tên miền riêng.
- **Nội dung công việc:**
  1. Xây dựng ứng dụng Storefront trên nền tảng Next.js / Nuxt 3 với cơ chế Static Generation và ISR.
  2. Kết nối API Cloudflare for SaaS để tự động cấp phát SSL/TLS cho Custom Domain.
  3. Thiết lập bộ đệm Redis Domain Map và cơ chế xóa đệm tức thì khi người dùng bấm "Xuất bản".
- **Tiêu chí nghiệm thu:** Điểm Google PageSpeed / Core Web Vitals trên Storefront đạt tối thiểu 90/100 điểm.

---

### GIAI ĐOẠN 6: NGHIỆP VỤ E-COMMERCE, ĐA LANDING PAGE & GIAN HÀNG MODULE
- **Mục tiêu:** Hiện thực hóa các nghiệp vụ thương mại điện tử, quản trị chiến dịch quảng cáo và hệ thống công tắc bật/tắt module iOS (Màn hình 4 và 5).
- **Nội dung công việc:**
  1. Xây dựng luồng Giỏ hàng, tính tiền và tiếp nhận Đơn hàng cho Storefront.
  2. Xây dựng Bảng quản trị Đa Landing Page (Màn hình 5): Tự động sinh URL Slug, bật/tắt trạng thái Ads, ghi nhận lượt view và chuyển đổi qua Redis Streams.
  3. Hiện thực hóa 8 module tiêu chuẩn của Module Store qua cơ chế cắm ghép UI Slot Injection.
- **Tiêu chí nghiệm thu:** Thực hiện thành công chu trình tạo chiến dịch Landing Page, chạy thử nghiệm chuyển đổi và hiển thị số liệu chính xác trên bảng quản trị.

---

### GIAI ĐOẠN 7: ĐỘNG CƠ GÓI DỊCH VỤ VÀ THANH TOÁN TỰ ĐỘNG
- **Mục tiêu:** Kích hoạt động cơ đo lường hạn mức (Quota Engine) và luồng thanh toán nâng cấp gói tự động.
- **Nội dung công việc:**
  1. Cấu hình bảng hạn mức kỹ thuật cho 3 gói: Starter, Pro, Enterprise (theo các hạn mức thương mại được chủ đầu tư phê duyệt chính thức).
  2. Xây dựng cơ chế Giới hạn mềm (Cảnh báo 80%) và Giới hạn cứng (Chặn tạo mới 100%).
  3. Tích hợp cổng thanh toán VietQR tự động (SePAY / Casso API) và tạo hóa đơn điện tử.
- **Tiêu chí nghiệm thu:** Nâng cấp gói thử nghiệm qua chuyển khoản ngân hàng thành công và mở rộng hạn mức tài khoản trong vòng dưới 5 giây.

---

### GIAI ĐOẠN 8: KIỂM THỬ BẢO MẬT, TẢI CAO VÀ MÔI TRƯỜNG STAGING
- **Mục tiêu:** Đánh giá toàn diện an toàn thông tin và khả năng chịu tải của hệ thống trên môi trường mô phỏng thực tế (Staging).
- **Nội dung công việc:**
  1. Kiểm thử thâm nhập (Penetration Testing) nhằm đảm bảo không có lỗ hổng rò rỉ dữ liệu giữa các Tenant.
  2. Kiểm thử tải cao (Stress / Load Testing) mô phỏng 10,000 người truy cập đồng thời vào các Landing Page trong đợt chạy quảng cáo Flash Sale.
  3. Diễn tập phục hồi thảm họa (Disaster Recovery Drill) từ các tệp sao lưu WAL liên tục.
- **Tiêu chí nghiệm thu:** Hệ thống duy trì thời gian phản hồi dưới 500ms khi chịu tải đỉnh và không có bất kỳ lỗ hổng bảo mật nghiêm trọng (Critical/High).

---

### GIAI ĐOẠN 9: THỬ NGHIỆM PILOT & VẬN HÀNH CHÍNH THỨC (PRODUCTION)
- **Mục tiêu:** Ra mắt bản thử nghiệm Pilot có kiểm soát với một nhóm khách hàng thân thiết trước khi công bố diện rộng.
- **Nội dung công việc:**
  1. Triển khai cụm hạ tầng Production chính thức trên đám mây (Kubernetes / Dedicated Cloud Cluster).
  2. Thiết lập hệ thống giám sát thời gian thực (Grafana, Prometheus, Sentry APM).
  3. Mở cổng tiếp nhận 20-50 khách hàng đầu tiên thử nghiệm tính năng thực tế.
  4. Đánh giá phản hồi, tối ưu giao diện và chuẩn bị kế hoạch chuyển giao dữ liệu từ BestSell V1 (nếu có yêu cầu từ chủ đầu tư).

---

## 3. Quản trị rủi ro kỹ thuật (Risk Mitigation Matrix)

| Rủi ro tiềm ẩn | Mức độ tác động | Xác suất | Biện pháp phòng ngừa và xử lý |
| :--- | :---: | :---: | :--- |
| **Rò rỉ chéo dữ liệu giữa các Tenant** | Rất cao | Thấp | Bắt buộc áp dụng 3 lớp phòng vệ: Middleware Guard + ORM Filter + PostgreSQL Row-Level Security (RLS) ở cấp kernel. |
| **Nghẽn hệ thống khi chiến dịch Ads bùng nổ traffic** | Cao | Trung bình | Tách biệt hoàn toàn Storefront chạy trên CDN Edge và Next.js ISR; sự kiện chuyển đổi ghi vào Redis Stream bất đồng bộ. |
| **Sự cố chứng chỉ SSL cho Custom Domain** | Cao | Thấp | Tích hợp giải pháp Cloudflare for SaaS tự động hóa cấp phát và gia hạn trước hạn 30 ngày. |
| **Dung lượng lưu trữ phình to do Media** | Trung bình | Trung bình | Tự động nén ảnh sang WebP/AVIF ngay khi upload; lưu trữ trên Cloudflare R2 (chi phí zero egress fee). |

---

## 4. Kết luận và cam kết tiến độ
Lộ trình kỹ thuật trên vạch ra con đường phát triển chuyên nghiệp, rõ ràng và có thể kiểm chứng từng bước.
**Hiện tại hệ thống dừng lại ở bước hoàn tất Giai đoạn 2 và hoàn toàn chưa chuyển sang lập trình.** Giai đoạn 3 sẽ chỉ được kích hoạt khi có sự phê duyệt chính thức từ chủ đầu tư.
