# KIẾN TRÚC GÓI DỊCH VỤ VÀ THANH TOÁN (SUBSCRIPTION & BILLING ARCHITECTURE)
**Mã tài liệu:** BS-V2-ARCH-08  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Nguyên tắc thiết kế và ranh giới thẩm quyền thương mại

> [!IMPORTANT]
> **Tuân thủ nguyên tắc bắt buộc của chủ đầu tư:**  
> Đội ngũ kiến trúc kỹ thuật **tuyệt đối không tự ý quyết định mức giá cước thương mại hoặc áp đặt các hạn mức kinh doanh** khi chưa có sự phê duyệt chính thức từ Ban điều hành BestSell.  
> Các con số về hạn mức kỹ thuật (Quota) và cấu trúc gói nêu dưới đây đóng vai trò là **khung tham chiếu kỹ thuật (Technical Baseline Reference)** để thiết kế động cơ kiểm soát (Enforcement Engine), toàn bộ tham số này đều có thể tùy biến linh hoạt qua cấu hình hệ thống mà không cần sửa đổi mã nguồn.

---

## 2. Khung phân cấp 3 gói dịch vụ kỹ thuật (Technical Plan Tiers)

Hệ thống được thiết kế sẵn sàng hỗ trợ 3 phân tầng gói dịch vụ:

```mermaid
flowchart LR
    TierStarter["GÓI 1: STARTER<br>(Khởi sự kinh doanh & Bán lẻ nhỏ)"]
    TierPro["GÓI 2: PRO<br>(Doanh nghiệp đang tăng trưởng & Ads)"]
    TierEnterprise["GÓI 3: ENTERPRISE<br>(Thương hiệu lớn & Chuỗi bán lẻ)"]

    TierStarter -->|"Nâng cấp linh hoạt"| TierPro
    TierPro -->|"Mở rộng theo hợp đồng"| TierEnterprise
```

| Tiêu chí kỹ thuật | Gói Starter (Tham chiếu mẫu) | Gói Pro (Tham chiếu mẫu) | Gói Enterprise (Tham chiếu mẫu) |
| :--- | :--- | :--- | :--- |
| **Mục đích sử dụng** | Cá nhân kinh doanh, cửa hàng bán lẻ đơn lẻ, startup mới khởi nghiệp. | Doanh nghiệp vừa và nhỏ, đội nhóm chạy quảng cáo đa kênh chuyên sâu. | Tập đoàn bán lẻ, thương hiệu chuỗi có lưu lượng truy cập lớn và yêu cầu bảo mật cao. |
| **Số lượng Website** | 1 website chính thức | 3 website độc lập | Không giới hạn (hoặc theo hợp đồng) |
| **Hạn mức Đa Landing Page** | Tối đa 10 landing page (khớp mô phỏng Màn hình 5 của Prototype) | Tối đa 50 landing page | Không giới hạn |
| **Tên miền riêng (Custom Domain)** | 1 tên miền riêng gắn với website | Không giới hạn tên miền riêng | Không giới hạn tên miền riêng + CDN riêng |
| **Thư viện Khối & Kho mẫu** | Truy cập toàn bộ 12 mẫu cơ bản và 12 nhóm khối chuẩn hóa | Truy cập mẫu cao cấp (Premium) + Mẫu tùy biến riêng | Thiết kế mẫu độc quyền riêng theo yêu cầu |
| **Gian hàng Module (Module Store)** | Các module cốt lõi (E-commerce, Lead Form, Live Chat) | Toàn quyền sử dụng 8 module (gồm Flash Sale, Booking, Multi-lang) | Module tùy biến riêng + Kết nối ERP/SAP qua API riêng |
| **Tài khoản nhân sự (Staff Seats)** | 2 tài khoản quản trị | 10 tài khoản kèm phân quyền RBAC chi tiết | Không giới hạn tài khoản nhân sự |
| **Dung lượng lưu trữ Media** | 5 GB (Ảnh sản phẩm & tài liệu) | 50 GB lưu trữ CDN tốc độ cao | Tùy biến dung lượng riêng biệt |
| **Chính sách hạ tầng** | Shared Database + Shared Schema (PostgreSQL RLS) | Shared Database + Priority Worker Pool | Có phương án Dedicated Database Silo riêng |

---

## 3. Động cơ đo lường và thực thi hạn mức kỹ thuật (Quota Enforcement Engine)

Để ngăn chặn việc lạm dụng tài nguyên và khuyến khích khách hàng nâng cấp gói tự nhiên, BestSell V2 áp dụng cơ chế kiểm soát hạn mức phân lớp:

```mermaid
flowchart TD
    UserAction["Thao tác người dùng (vd: Bấm 'Tạo landing page mới')"] --> CheckEngine{"Quota Enforcement Engine"}
    
    CheckEngine --> ReadCurrent["Đọc số lượng hiện tại từ bảng usage_quotas"]
    ReadCurrent --> CompareLimit{"So sánh với max_limit của gói"}

    CompareLimit -->|"Dưới ngưỡng cảnh báo (< 80%)"| AllowAction["Cho phép thực hiện ngay (Allow)"]
    CompareLimit -->|"Đạt ngưỡng cảnh báo (80% - 99%)"| SoftLimit["Cho phép thực hiện kèm Cảnh báo mềm (Soft Limit)<br>'Bạn đã sử dụng 8/10 landing page'"]
    CompareLimit -->|"Chạm trần (100%)"| HardLimit["Chặn thao tác (Hard Limit)<br>Hiển thị Modal nâng cấp gói Pro"]

    AllowAction --> UpdateCount["Cập nhật current_usage = current_usage + 1"]
    SoftLimit --> UpdateCount
    HardLimit --> UpgradeModal["Mở giao diện nâng cấp dịch vụ"]
```

### Hai mức độ giới hạn:
1. **Giới hạn mềm (Soft Limit - Cảnh báo):** Khi người dùng chạm mốc 80% hạn mức (ví dụ: đã tạo 8/10 landing page), hệ thống hiển thị thanh tiến độ cảnh báo màu vàng tại Bảng quản trị, kèm nút gợi ý "Nâng cấp gói để không gián đoạn chiến dịch".
2. **Giới hạn cứng (Hard Limit - Chặn tạo mới):** Khi chạm mốc 100% (ví dụ: 10/10 landing page), hệ thống vô hiệu hóa nút bấm tạo mới, hiển thị hộp thoại Modal thông báo minh bạch lý do và hướng dẫn quản trị viên nâng cấp gói. **Tuyệt đối không làm gián đoạn các trang hoặc website đang hoạt động.**

---

## 4. Máy trạng thái chu kỳ thuê bao (Subscription State Machine)

```mermaid
stateDiagram-v2
    [*] --> TRIAL: Đăng ký dùng thử (14 ngày)
    TRIAL --> ACTIVE: Thanh toán gói dịch vụ thành công
    TRIAL --> EXPIRED: Hết hạn dùng thử không thanh toán
    ACTIVE --> ACTIVE: Gia hạn chu kỳ mới hàng tháng / hàng năm
    ACTIVE --> PAST_DUE: Đến hạn thanh toán nhưng trừ tiền thất bại
    PAST_DUE --> ACTIVE: Khách hàng thanh toán bổ sung nợ cước
    PAST_DUE --> GRACE_PERIOD: Ân hạn dịch vụ (3 đến 7 ngày)
    GRACE_PERIOD --> SUSPENDED: Khóa quyền truy cập Bảng quản trị
    SUSPENDED --> ACTIVE: Thanh toán phục hồi dịch vụ
    SUSPENDED --> CANCELED: Hủy dịch vụ vĩnh viễn (Lưu trữ dữ liệu 30 ngày)
```

### Các quy định bảo vệ khách hàng:
- **Thời gian ân hạn (Grace Period):** Khi thẻ tín dụng hết tiền hoặc chưa kịp chuyển khoản, hệ thống cấp 7 ngày ân hạn. Trong thời gian này, **website và landing page của khách vẫn hoạt động 100% bình thường để đảm bảo khách không bị mất đơn hàng hoặc lãng phí tiền chạy quảng cáo**.
- **Chính sách dữ liệu khi tạm dừng (Data Retention):** Dữ liệu cấu hình, sản phẩm và landing page được bảo lưu an toàn tối thiểu 30 ngày trong trạng thái đóng băng để khách hàng có thể kích hoạt lại bất kỳ lúc nào mà không bị mất công sức thiết kế.

---

## 5. Kiến trúc trừu tượng cổng thanh toán (Payment Gateway Abstraction)

BestSell V2 tích hợp module thanh toán đa cổng theo mô hình **Adapter Pattern**, dễ dàng kết nối các phương thức thanh toán phổ biến tại Việt Nam và quốc tế:

```mermaid
flowchart LR
    BillingCore["Subscription & Invoicing Core"] --> PaymentAdapter["Payment Gateway Interface"]
    
    PaymentAdapter --> VietQR["VietQR Tự động (SePAY / Casso / MBBank API)"]
    PaymentAdapter --> VNPay["VNPay Cổng thanh toán quốc nội"]
    PaymentAdapter --> MoMo["Ví điện tử MoMo"]
    PaymentAdapter --> Stripe["Stripe / Thẻ tín dụng quốc tế (Visa/Mastercard)"]
```

### Luồng thanh toán chuyển khoản quét mã tự động (VietQR Automation):
1. Hệ thống tự động tạo mã đơn hàng kèm số tiền chính xác và sinh mã QR động (VietQR).
2. Khách hàng mở ứng dụng ngân hàng quét mã và xác nhận chuyển khoản.
3. Webhook từ cổng thanh toán tự động bắn tín hiệu về hệ thống BestSell trong vòng 3 giây.
4. Động cơ Billing tự động nâng cấp gói, mở rộng hạn mức và gửi hóa đơn điện tử VAT qua email cho khách hàng.

---

## 6. Kết luận
Kiến trúc gói dịch vụ và thanh toán trên bảo đảm tính linh hoạt kinh doanh tối đa cho chủ đầu tư, dễ dàng điều chỉnh chính sách giá bán khi ra mắt thị trường mà không phải sửa đổi cấu trúc kỹ thuật nền tảng.
