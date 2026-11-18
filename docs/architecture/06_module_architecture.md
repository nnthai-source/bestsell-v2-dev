# KIẾN TRÚC GIAN HÀNG MODULE TÍCH HỢP (WEBSITE MODULE ARCHITECTURE)
**Mã tài liệu:** BS-V2-ARCH-06  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Triết lý kiến trúc Lõi gọn nhẹ (Lean Core & Pluggable Architecture)

Một trong những hạn chế lớn của các nền tảng CMS truyền thống là sự cồng kềnh (bloatware): nạp hàng trăm thư viện và bảng dữ liệu ngay cả khi khách hàng chỉ cần một trang giới thiệu đơn giản.

BestSell V2 áp dụng triết lý **Lõi gọn nhẹ & Module cắm ghép (Lean Core with Pluggable Modules)**:
- **Lõi hệ thống (Lean Core):** Chỉ đảm nhiệm các chức năng nền tảng cơ bản: Quản lý người dùng, cây trang tĩnh, lưu trữ khối (Section Blocks), render HTML và định tuyến tên miền.
- **Các nghiệp vụ chuyên sâu:** Được đóng gói thành các Module độc lập. Mỗi website chỉ tải mã nguồn, hiển thị menu quản trị và kích hoạt API của đúng những module mà người dùng bật công tắc (Toggle ON).

```mermaid
flowchart TD
    subgraph CoreEngine["BestSell V2 Lean Core Engine"]
        PageEngine["Page & Block Tree Engine"]
        DomainRouter["Domain & Route Resolver"]
        AuthCore["Auth & RBAC Core"]
        RenderCore["SSR/ISR Renderer"]
    end

    subgraph ModuleStore["Pluggable Module Registry (Gian hàng Module)"]
        ModEcom["1. E-Commerce & Checkout"]
        ModLanding["2. Multi-Landing Page CRO"]
        ModFlashSale["3. Flash Sale & Countdown"]
        ModLeadCRM["4. Lead Form & CRM Lite"]
        ModBlog["5. Blog & SEO Articles"]
        ModBooking["6. Booking & Appointment"]
        ModMultiLang["7. Multi-Language i18n"]
        ModLiveChat["8. Live Chat & Social Support"]
    end

    CoreEngine <-->|"Hook / Event Bus"| ModuleStore
    ModuleStore <-->|"UI Slot Injection"| StorefrontUI["Storefront Presentation"]
    ModuleStore <-->|"Drawer Settings"| AdminUI["Admin Management Console"]
```

---

## 2. Đặc tả 8 Module tiêu chuẩn trên Bảng điều khiển (Screen 5)

Mô phỏng chân thực hệ thống công tắc bật/tắt iOS trên Màn hình 5 của Prototype Delivery 2.4.2:

| STT | Tên Module | Mã định danh | Phạm vi nghiệp vụ | Tác động giao diện Storefront khi bật |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **E-Commerce** | `mod_ecommerce` | Giỏ hàng, danh mục sản phẩm, biến thể (SKU), tính phí vận chuyển và quản lý đơn hàng. | Kích hoạt icon Giỏ hàng trên Header, nút "+ Thêm giỏ hàng", trang Checkout và Modal xem nhanh đơn hàng. |
| **2** | **Multi-Landing Page CRO** | `mod_multilanding` | Quản lý độc lập hàng chục landing page chạy ads, tự động sinh slug SEO, đo lường View/CR. | Cấp quyền truy cập Bảng quản lý đa chiến dịch, chèn pixel theo dõi riêng cho từng landing page. |
| **3** | **Flash Sale & Countdown** | `mod_flashsale` | Thiết lập các chiến dịch xả hàng giờ vàng, giảm giá có thời hạn, đếm ngược thời gian thực. | Tự động chèn thanh đồng hồ đếm ngược (Sticky Bar) và nhãn % giảm giá nổi bật trên các sản phẩm sale. |
| **4** | **Lead Form & CRM Lite** | `mod_leadcrm` | Thu thập form thông tin khách hàng (Họ tên, SĐT, Nhu cầu), tự động đẩy dữ liệu về Google Sheets/Zalo. | Kích hoạt khối Form liên hệ thông minh, xác thực số điện thoại và hiển thị thông báo popup cảm ơn. |
| **5** | **Blog & SEO Articles** | `mod_blog` | Hệ thống quản trị bài viết chuyên mục tin tức, tối ưu hóa thẻ Meta OpenGraph và Schema JSON-LD. | Kích hoạt menu Tin tức, trang danh sách bài viết theo chuyên mục và trang chi tiết bài viết chuẩn SEO. |
| **6** | **Booking & Appointment**| `mod_booking` | Đặt lịch hẹn dịch vụ theo khung giờ (Spa, Khám chữa bệnh, Tư vấn luật, Bất động sản). | Hiển thị bảng chọn ngày/giờ khả dụng (Calendar slot picker) và form xác nhận lịch hẹn. |
| **7** | **Multi-Language** | `mod_multilang` | Chuyển đổi đa ngôn ngữ cho website (Tiếng Việt, Tiếng Anh, Tiếng Trung, Tiếng Hàn). | Thêm nút chuyển đổi cờ ngôn ngữ trên thanh điều hướng, tự động đổi ngôn ngữ theo trình duyệt khách. |
| **8** | **Live Chat & Social** | `mod_livechat` | Tích hợp nút chat nổi Zalo OA, Facebook Messenger, Hotline gọi điện thoại trực tiếp. | Hiển thị widget nút nổi đa kênh ở góc dưới màn hình, hỗ trợ bấm gọi ngay (Click-to-Call). |

---

## 3. Vòng đời của một Module (Module Lifecycle)

Quy trình quản lý trạng thái của từng module trên một website:

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE: Nằm trong danh mục Module Store
    AVAILABLE --> ENABLED: Người dùng gạt công tắc BẬT (iOS Switch ON)
    ENABLED --> CONFIGURED: Người dùng cấu hình thông số tại Props Drawer
    CONFIGURED --> ACTIVE: Hệ thống tải code và tiêm vào Storefront
    ACTIVE --> PAUSED: Người dùng gạt công tắc TẮT (Switch OFF)
    PAUSED --> ACTIVE: Người dùng bật lại (Giữ nguyên cấu hình cũ)
    PAUSED --> UNINSTALLED: Xóa dữ liệu cấu hình module
```

1. **Gạt bật (Turn ON):**
   - Hệ thống tạo hoặc cập nhật bản ghi trong bảng `website_modules` với `is_enabled = TRUE`.
   - Kiểm tra hạn mức gói dịch vụ (ví dụ: Gói Starter có thể bị giới hạn một số module nâng cao).
   - Tự động bổ sung các mục menu tương ứng vào thanh điều hướng Sidebar của Admin Dashboard.
2. **Cấu hình tham số (Configure):**
   - Người dùng bấm nút "Cấu hình" để mở Drawer thiết lập (ví dụ: Nhập mã Google Tag Manager, ID Zalo OA, số tài khoản thanh toán QR).
   - Dữ liệu cấu hình được lưu trữ an toàn dưới dạng `JSONB` trong cột `settings` của bảng `website_modules`.
3. **Gạt tắt (Turn OFF):**
   - Chuyển `is_enabled = FALSE`.
   - Storefront ngay lập tức ẩn toàn bộ các component và đoạn script liên quan đến module mà không làm hỏng dữ liệu đã thu thập trước đó (ví dụ: Tắt E-commerce không làm mất danh sách đơn hàng cũ).

---

## 4. Cơ chế mở rộng và tiêm giao diện (Extension Hooks & UI Slot Injection)

Để các module có thể tích hợp mượt mà vào giao diện Storefront mà không cần sửa đổi mã nguồn khung của website, BestSell V2 thiết kế các **Vị trí tiêm giao diện chuẩn hóa (Standard UI Injection Slots)**:

```mermaid
flowchart TD
    subgraph StorefrontLayout["Storefront Page Layout"]
        SlotTop["Slot: BEFORE_HEADER (Banner thông báo / Topbar)"]
        Header["Core Header & Navigation"]
        SlotSubNav["Slot: AFTER_HEADER (Flash Sale Bar)"]
        CanvasContent["Main Content Canvas (Section Blocks)"]
        SlotPreFooter["Slot: BEFORE_FOOTER (Form đăng ký / CTA)"]
        Footer["Core Footer"]
        SlotFloating["Slot: FLOATING_CORNER (Widget Zalo/Chat/Hotline)"]
    end

    ModFlashSale -.->|"Tiêm nội dung"| SlotSubNav
    ModLeadCRM -.->|"Tiêm nội dung"| SlotPreFooter
    ModLiveChat -.->|"Tiêm nội dung"| SlotFloating
```

### Các sự kiện hệ thống (Event Bus Hooks):
- `order.created`: Kích hoạt module Lead CRM và thông báo Zalo OA.
- `page.published`: Kích hoạt module Multi-Landing Page xóa cache CDN và gửi Sitemap cập nhật đến Google.
- `customer.subscribed`: Kích hoạt module Email/SMS Automation.

---

## 5. Kết luận
Kiến trúc module trên bảo đảm BestSell V2 vừa giữ được tốc độ nạp trang siêu tốc của một trang tĩnh, vừa sở hữu sức mạnh biến hóa linh hoạt của một nền tảng thương mại điện tử chuyên sâu.
