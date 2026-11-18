# KIẾN TRÚC TỔNG THỂ NỀN TẢNG BESTSELL V2 (ARCHITECTURE OVERVIEW)
**Mã tài liệu:** BS-V2-ARCH-01  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0 (Design Approval to Architecture Transition)  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Giới thiệu và mục tiêu nền tảng

BestSell V2 là nền tảng **All-in-One Website Builder & E-commerce Multi-tenant SaaS** thế hệ mới, cho phép các doanh nghiệp, thương hiệu bán lẻ và nhà sáng tạo xây dựng, quản trị và tối ưu hóa hệ sinh thái website đa mục đích trên cùng một nền tảng tập trung.

### 1.1. Các mục tiêu kiến trúc cốt lõi
1. **Khả năng phục vụ đa người thuê (Multi-tenancy):** Phục vụ hàng chục nghìn khách hàng (Tenants) trên một hạ tầng dùng chung hiệu quả về chi phí nhưng tuyệt đối bảo mật và cách ly dữ liệu.
2. **Hỗ trợ đa mục đích (Multi-purpose Websites):** Một website có thể linh hoạt kết hợp:
   - Website giới thiệu doanh nghiệp (Corporate website).
   - Cửa hàng thương mại điện tử hoàn chỉnh (Online storefront & checkout).
   - Hệ thống nhiều Landing Page chạy quảng cáo độc lập (Multi-landing page conversion rate optimization - CRO).
   - Chuyên trang tin tức / Blog chuẩn SEO.
   - Hệ thống đặt lịch dịch vụ (Booking / Appointment) và các module chuyên biệt mở rộng.
3. **Hiệu năng hiển thị cực cao (High Performance & Edge Delivery):** Tốc độ nạp trang cho khách mua hàng đạt điểm Google Core Web Vitals tối đa nhờ kiến trúc Static Generation / Incremental Static Regeneration (ISR) và CDN Caching.
4. **Trải nghiệm dựng trang không gián đoạn (Frictionless Visual Editing):** Tích hợp sâu với Design System Theme A – Precision Zinc, cho phép biên tập trực quan từng khối (Section Blocks), chỉnh sửa thuộc tính trong Props Drawer và xem trước đa thiết bị tức thì.
5. **Khả năng mở rộng dạng module (Modular Extensibility):** Lõi hệ thống nhỏ gọn (Lean Core), các nghiệp vụ chuyên biệt được đóng gói dưới dạng Module có thể bật/tắt linh hoạt theo nhu cầu của từng website.

---

## 2. Mô hình kiến trúc phân tầng (High-Level Layered Architecture)

Hệ thống BestSell V2 được tổ chức theo 5 tầng kiến trúc độc lập, tách bạch rõ ràng giữa tầng hiển thị khách hàng (Storefront), tầng quản trị (Admin Dashboard & Studio) và tầng xử lý nghiệp vụ/dữ liệu:

```mermaid
flowchart TD
    subgraph ClientLayer["1. Client & Delivery Layer"]
        UserBrowser["Khách mua hàng (Storefront Browser)"]
        AdminBrowser["Người dùng quản trị (Admin / Studio Browser)"]
        EdgeCDN["Cloudflare Edge Network / Anycast CDN"]
        SSLProxy["Reverse Proxy & Auto-TLS (Caddy / Cloudflare for SaaS)"]
    end

    subgraph AppLayer["2. Application & Presentation Layer"]
        StorefrontApp["Storefront SSR/ISR Engine (Next.js / Nuxt 3)"]
        AdminApp["Admin SPA / SSR (Theme A - Precision Zinc)"]
        StudioApp["Template Studio & Section Blocks Visual Editor"]
    end

    subgraph GatewayLayer["3. API Gateway & Routing Layer"]
        APIGateway["Kong / Traefik / Nginx API Gateway"]
        TenantResolver["Tenant Resolution & Context Middleware"]
        AuthService["Auth & Session Manager (JWT / OAuth2 / RBAC)"]
        RateLimiter["Rate Limiting & WAF Security"]
    end

    subgraph CoreServicesLayer["4. Microservices & Domain Services Layer"]
        WebsiteService["Website & Page Service"]
        TemplateService["Template & Section Block Engine"]
        CommerceService["E-commerce & Inventory Service"]
        OrderService["Order & Checkout Service"]
        LandingService["Multi-Landing Page CRO Service"]
        BillingService["Subscription & Quota Service"]
        MediaService["Media & Asset Processing Service"]
    end

    subgraph DataStorageLayer["5. Data & Storage Layer"]
        PrimaryDB[("Primary Database (PostgreSQL with RLS)")]
        RedisCache[("Cache & Session Store (Redis Cluster)")]
        SearchEngine[("Search & Analytics Engine (MeiliSearch / Elastic)")]
        ObjectStorage[("S3-Compatible Object Storage (Cloudflare R2 / MinIO)")]
        MessageQueue[("Event Bus / Queue (RabbitMQ / Redis Streams)")]
    end

    UserBrowser --> EdgeCDN
    EdgeCDN --> SSLProxy
    SSLProxy --> StorefrontApp

    AdminBrowser --> AdminApp
    AdminBrowser --> StudioApp

    StorefrontApp --> APIGateway
    AdminApp --> APIGateway
    StudioApp --> APIGateway

    APIGateway --> RateLimiter
    RateLimiter --> TenantResolver
    TenantResolver --> AuthService
    AuthService --> CoreServicesLayer

    CoreServicesLayer --> PrimaryDB
    CoreServicesLayer --> RedisCache
    CoreServicesLayer --> SearchEngine
    CoreServicesLayer --> ObjectStorage
    CoreServicesLayer --> MessageQueue
```

---

## 3. Chi tiết các tầng kiến trúc

### 3.1. Tầng phân phối và mạng biên (Delivery & Edge Layer)
- **Cloudflare Anycast CDN:** Đóng vai trò lớp phòng thủ đầu tiên chống tấn công DDoS, phân phối tài nguyên tĩnh (hình ảnh, CSS, JS) từ vị trí máy chủ gần người dùng nhất.
- **Auto-TLS & Domain Routing (Cloudflare for SaaS / Caddy Proxy):**
  - Quản lý định tuyến tự động cho cả Subdomain hệ thống (`[tenant-subdomain].bestsell.vn`) và Custom Domain riêng của khách hàng (`www.thuonghieu.vn`).
  - Tự động cấp phát và gia hạn chứng chỉ bảo mật SSL/TLS miễn phí qua Let's Encrypt / ZeroSSL mà không cần can thiệp thủ công.

### 3.2. Tầng ứng dụng hiển thị (Application & Presentation Layer)
- **Storefront Engine (Tối ưu cho khách mua hàng):**
  - Xây dựng trên cơ chế Hybrid Rendering (SSG + ISR + Client-side Hydration).
  - Tốc độ tải trang dưới 1 giây, phản hồi tức thì với giỏ hàng và đặt hàng.
  - Tách biệt hoàn toàn với mã nguồn quản trị để giảm tối đa kích thước bundle tải về.
- **Admin Dashboard & Studio (Tối ưu cho chủ cửa hàng và quản trị viên):**
  - Áp dụng chuẩn Design System **Theme A – Precision Zinc** đã phê duyệt.
  - Kiến trúc Single Page Application (SPA) với trạng thái phản ứng nhanh, giao diện Sentence case nhất quán, tải trang mượt mà không nhấp nháy.
  - Tích hợp **Props Drawer**, xem trước đa thiết bị (1440px Desktop, 768px Tablet, 390px Mobile) và chuyển đổi ngữ cảnh tức thì.

### 3.3. Tầng API Gateway & Định danh Tenant (Gateway Layer)
- **Tenant Context Resolution Middleware:**
  - Nhận diện người thuê dựa trên: `Host Header` (đối với Storefront và Custom Domain) hoặc `JWT Claims` / `X-Tenant-ID Header` (đối với Admin API).
  - Tiêm `TenantContext` vào toàn bộ luồng xử lý downstream của request.
- **Authentication & RBAC:**
  - Xác thực người dùng qua JWT/Session, kiểm tra phân quyền RBAC đa cấp (Super Admin, Tenant Admin, Staff) trước khi cho phép request đi sâu vào các dịch vụ lõi.

### 3.4. Tầng dịch vụ nghiệp vụ (Core Domain Services)
Mỗi dịch vụ nghiệp vụ đảm nhiệm một phạm vi trách nhiệm (Bounded Context) rõ ràng theo chuẩn Domain-Driven Design (DDD):
- **Website & Page Service:** Quản lý cây điều hướng trang, cấu trúc Sections/Blocks dạng JSON schema, phiên bản lưu nháp (Draft) và xuất bản (Publish).
- **Template & Section Block Engine:** Quản lý kho mẫu trung tâm, 12 nhóm khối giao diện chuẩn hóa và các gói Design Styles.
- **Commerce & Order Service:** Quản lý sản phẩm, biến thể (SKU), danh mục, giỏ hàng, bảng tính phí ship và xử lý đơn hàng.
- **Multi-Landing Page CRO Service:** Quản lý hàng loạt landing page chiến dịch riêng lẻ, tự động sinh slug SEO, thống kê lượt truy cập (Views), chuyển đổi (Conversions) và tỷ lệ CR.
- **Subscription & Quota Engine:** Theo dõi hạn mức sử dụng (số lượng landing page, dung lượng media, số lượng nhân viên) theo từng gói dịch vụ.

### 3.5. Tầng dữ liệu và lưu trữ (Data & Storage Layer)
- **Cơ sở dữ liệu chính (PostgreSQL):** Áp dụng kỹ thuật phân vùng dữ liệu và Row-Level Security (RLS) để cô lập dữ liệu người thuê tuyệt đối.
- **Bộ đệm tốc độ cao (Redis Cluster):** Lưu trữ Session, Cache kết quả truy vấn, bộ đếm lượt xem Landing Page theo thời gian thực và quản lý Distributed Lock.
- **Lưu trữ đối tượng (S3-Compatible Object Storage):** Lưu trữ hình ảnh sản phẩm, banner, tệp đa phương tiện do người dùng tải lên, tích hợp CDN tối ưu hóa kích thước ảnh tự động (WebP/AVIF).

---

## 4. Phân tích các phương án công nghệ đề xuất (Technology Stack Trade-off Analysis)

| Thành phần | Phương án A (Đề xuất tối ưu) | Phương án B (Phương án thay thế) | Đánh giá & Khuyến nghị lựa chọn |
| :--- | :--- | :--- | :--- |
| **Backend Runtime** | **Node.js (NestJS / TypeScript)**<br>- Đồng bộ kiểu dữ liệu TypeScript với Frontend Studio.<br>- Hiệu năng xử lý I/O cao, hệ sinh thái phong phú. | **PHP 8.2+ (Laravel 11)**<br>- Kế thừa một phần kinh nghiệm từ BestSell V1.<br>- Tốc độ phát triển nhanh, công cụ quản trị mạnh mẽ. | **Đề xuất: Node.js (NestJS)** cho phần lõi Studio/API để tận dụng tối đa cấu trúc dữ liệu JSON Block của Builder. Tuy nhiên, nếu đội ngũ quen thuộc với Laravel, **Laravel 11 API** vẫn là phương án cực kỳ tin cậy và ổn định. |
| **Storefront Rendering** | **Next.js 14+ (App Router)**<br>- Hỗ trợ React Server Components, ISR tối ưu tốc độ.<br>- Tích hợp mượt mà với Vercel / Cloudflare / Docker. | **Astro / SvelteKit**<br>- Dung lượng JS cực nhẹ (Zero JS by default).<br>- Tốc độ tải trang cao nhưng hệ sinh thái component ít hơn. | **Đề xuất: Next.js** vì sự tương thích hoàn hảo với hệ thống React Section Blocks đã xây dựng trong Prototype 2.4.2. |
| **Database Engine** | **PostgreSQL 16+**<br>- Hỗ trợ Row-Level Security (RLS) bản địa mạnh mẽ.<br>- Xử lý dữ liệu JSONB cực tốt (lưu trữ cấu trúc block). | **MySQL 8.0+**<br>- Phổ biến, dễ vận hành.<br>- RLS không mạnh bằng PostgreSQL, phải xử lý thủ công bằng code. | **Đề xuất: PostgreSQL 16+** là lựa chọn số 1 bắt buộc cho kiến trúc SaaS Multi-tenant hiện đại. |
| **Quản lý Domain & SSL** | **Cloudflare for SaaS**<br>- Tự động hóa 100% CNAME Custom Domain và SSL.<br>- WAF và chống DDoS ngay tại biên mạng. | **Caddy Reverse Proxy (On-demand TLS)**<br>- Tự cấp chứng chỉ Let's Encrypt cục bộ.<br>- Phải tự quản lý cụm máy chủ reverse proxy. | **Đề xuất: Cloudflare for SaaS** giúp giải phóng hoàn toàn gánh nặng vận hành SSL cho hàng nghìn tên miền khách hàng. |

---

## 5. Luồng xử lý yêu cầu tổng thể (End-to-End Request Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Khách hàng / Khách mua
    participant Edge as Edge CDN & Auto-TLS
    participant Gateway as API Gateway & Tenant Resolver
    participant App as Storefront Engine / Admin App
    participant Service as Core Domain Services
    participant DB as PostgreSQL (RLS Enforced)

    Customer->>Edge: 1. Truy cập https://shop.khachhang.vn/san-pham
    Edge->>Edge: 2. Nhận diện Custom Domain, giải mã TLS
    Edge->>Gateway: 3. Chuyển tiếp Request kèm X-Forwarded-Host: shop.khachhang.vn
    Gateway->>Gateway: 4. Tenant Context Resolver xác định Tenant_ID: "tenant_abc123"
    Gateway->>App: 5. Chuyển tiếp yêu cầu kèm Tenant Context
    App->>Service: 6. Yêu cầu nạp dữ liệu trang & sản phẩm
    Service->>DB: 7. Truy vấn với bộ lọc: SET LOCAL app.current_tenant_id = 'tenant_abc123'
    DB-->>Service: 8. Trả về đúng tập dữ liệu bị cô lập của tenant_abc123
    Service-->>App: 9. Trả về cấu trúc khối và dữ liệu sản phẩm
    App-->>Edge: 10. Kết xuất HTML/JSON (Áp dụng Cache ISR)
    Edge-->>Customer: 11. Trả về trang bán hàng hoàn chỉnh với thời gian phản hồi < 300ms
```

---

## 6. Kết luận và ranh giới thực hiện
Tài liệu này xác lập khung kiến trúc tổng thể cho BestSell V2. Các phân hệ chi tiết sẽ được cụ thể hóa trong các tài liệu từ BS-V2-ARCH-02 đến BS-V2-ARCH-10.
Mọi chi tiết kiến trúc cam kết tuân thủ đúng nguyên tắc: **Chỉ thiết kế tài liệu, không can thiệp BestSell V1, không tạo cơ sở dữ liệu thực tế và chưa chuyển sang lập trình.**
