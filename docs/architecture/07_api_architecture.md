# KIẾN TRÚC GIAO TIẾP VÀ HỆ THỐNG API (API ARCHITECTURE)
**Mã tài liệu:** BS-V2-ARCH-07  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Phân vùng hệ thống API (API Segmentation)

Để đảm bảo hiệu năng tối ưu, tính bảo mật cao và dễ dàng mở rộng, hệ thống API của BestSell V2 được phân chia thành 4 phân vùng độc lập:

```mermaid
flowchart TD
    ClientTraffic["Luồng truy cập người dùng"] --> APIGateway["BestSell API Gateway (Traefik / Kong)"]

    APIGateway -->|"1. Storefront Public Traffic<br>Header: Host: shop.thuonghieu.vn"| StorefrontAPI["/api/v2/storefront/*<br>(Public, Edge-Cached, Rate-Limited)"]
    APIGateway -->|"2. Tenant Admin Traffic<br>Header: Authorization Bearer JWT"| AdminAPI["/api/v2/admin/*<br>(Tenant-Scoped, RBAC Protected)"]
    APIGateway -->|"3. Super Admin Traffic<br>Header: Super Admin MFA Token"| SuperAdminAPI["/api/v2/super-admin/*<br>(Platform Core, System Wide)"]
    APIGateway -->|"4. External Webhooks<br>Header: X-Webhook-Signature"| WebhookAPI["/api/v2/webhooks/*<br>(Event Ingestion & Outbound Dispatch)"]
```

1. **Public Storefront API (`/api/v2/storefront/*`):**
   - Phục vụ khách mua hàng ghé thăm website và landing page.
   - Nhận diện Tenant tự động qua `Host Header` hoặc subdomain.
   - 90% dữ liệu được đệm (Cache) tại Cloudflare Edge và Redis; chỉ cho phép các tác vụ ghi (POST) đối với: Gửi form liên hệ, thêm giỏ hàng, tạo đơn hàng.
2. **Tenant Admin API (`/api/v2/admin/*`):**
   - Phục vụ bảng điều khiển quản trị của chủ shop và nhân sự (Theme A – Precision Zinc).
   - Yêu cầu xác thực qua Bearer Token (JWT), tự động trích xuất `tenant_id` và kiểm tra quyền hạn RBAC.
   - Đảm nhiệm toàn bộ các tác vụ CRUD cho: Website, Trang, Khối Studio, Sản phẩm, Đa Landing Page, Đơn hàng và Cài đặt Module.
3. **Super Admin API (`/api/v2/super-admin/*`):**
   - Dành riêng cho Ban quản trị nền tảng BestSell.
   - Quản lý Kho mẫu website trung tâm (Template Library), Thư viện khối chuẩn (Section Blocks), cấu hình các gói dịch vụ và giám sát tình trạng hệ thống.
4. **Webhook & Event API (`/api/v2/webhooks/*`):**
   - **Inbound:** Tiếp nhận thông báo biến động số dư ngân hàng/cổng thanh toán (VietQR, MoMo), trạng thái xác minh tên miền từ Cloudflare.
   - **Outbound:** Đẩy sự kiện có đơn hàng mới hoặc có khách để lại số điện thoại sang hệ thống ngoài của khách (Google Sheets, Zalo ZNS, Webhook riêng).

---

## 2. Bảng đặc tả các nhóm API trọng yếu (Key API Endpoints)

| Phân vùng | Phương thức | Endpoint | Chức năng nghiệp vụ chính | Cơ chế xác thực & Phân quyền |
| :--- | :---: | :--- | :--- | :--- |
| **Storefront** | `GET` | `/api/v2/storefront/resolve` | Nhận diện website và nạp cấu hình hiển thị theo tên miền | Public (Host Header) |
| | `GET` | `/api/v2/storefront/pages/{slug}` | Nạp dữ liệu cây khối (Section Blocks) của một trang/landing page | Public (Cached Edge) |
| | `GET` | `/api/v2/storefront/products` | Lấy danh sách sản phẩm mở bán kèm bộ lọc danh mục/giá | Public (Cached Redis) |
| | `POST` | `/api/v2/storefront/orders` | Khách mua gửi thông tin tạo đơn hàng mới | Rate-Limited + Captcha |
| | `POST` | `/api/v2/storefront/leads` | Khách để lại thông tin form tư vấn / đăng ký đại lý | Rate-Limited (Chống Spam) |
| **Admin** | `GET` | `/api/v2/admin/websites` | Lấy danh sách website thuộc quyền quản lý của Tenant | JWT + `website:read` |
| | `POST` | `/api/v2/admin/websites` | Tạo mới một website từ Kho mẫu (Template) | JWT + `website:create` (Kiểm tra quota) |
| | `GET` | `/api/v2/admin/websites/{id}/studio` | Nạp toàn bộ cây khối của website vào Template Studio | JWT + `studio:read` |
| | `PUT` | `/api/v2/admin/sections/{id}/props` | Lưu cấu hình thuộc tính của khối từ Props Drawer | JWT + `studio:update` |
| | `POST` | `/api/v2/admin/sections/reorder` | Cập nhật thứ tự sắp xếp các khối trên Canvas | JWT + `studio:update` |
| | `POST` | `/api/v2/admin/pages/{id}/publish` | Xuất bản trang lên môi trường Live & xóa Cache CDN | JWT + `page:publish` |
| | `GET` | `/api/v2/admin/landing-pages` | Danh sách Đa Landing Page kèm số liệu Views/CR | JWT + `landing_page:read` |
| | `PATCH` | `/api/v2/admin/landing-pages/{id}/ads`| Bật / Tắt trạng thái chạy Ads (`ads_status`) | JWT + `landing_page:update` |
| | `PATCH` | `/api/v2/admin/modules/{code}/toggle`| Bật / Tắt module tính năng (Công tắc iOS Switch) | JWT + `module:configure` |
| **Super Admin** | `GET` | `/api/v2/super-admin/templates` | Quản trị toàn bộ danh mục mẫu website trung tâm | Super Admin Session |
| | `POST` | `/api/v2/super-admin/templates` | Tạo mới hoặc cập nhật vòng đời mẫu (Lifecycle) | Super Admin Session |
| | `POST` | `/api/v2/super-admin/blocks` | Khởi tạo khối chuẩn hóa mới vào Thư viện khối | Super Admin Session |

---

## 3. Các sơ đồ luồng dữ liệu API trọng yếu (Key API Workflows)

### 3.1. Luồng xuất bản trang và xóa bộ đệm CDN (Page Publish & Cache Invalidation Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Quản trị viên (Studio)
    participant API as Tenant Admin API
    participant DB as PostgreSQL
    participant Queue as Redis Message Queue
    participant Worker as Cache Invalidator Worker
    participant CDN as Cloudflare Edge CDN

    Admin->>API: 1. Bấm "Xuất bản" (POST /pages/{id}/publish)
    API->>DB: 2. Cập nhật status = 'PUBLISHED', published_at = NOW()
    API->>Queue: 3. Phát sự kiện: { event: "PAGE_PUBLISHED", website_id, url_slug }
    API-->>Admin: 4. Phản hồi HTTP 200: Xuất bản thành công
    Queue->>Worker: 5. Nhận thông điệp xử lý xóa đệm
    Worker->>CDN: 6. Gọi Cloudflare API Purge Cache theo URL tag
    CDN-->>Worker: 7. Xác nhận xóa cache thành công trên toàn cầu
    Worker-->>Queue: 8. Hoàn tất tác vụ ngầm (Background Job Done)
```

### 3.2. Luồng ghi nhận chuyển đổi Đa Landing Page (Conversion Tracking Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Visitor as Khách hàng truy cập Ads
    participant Landing as Landing Page Storefront
    participant API as Storefront API Gateway
    participant Redis as Redis Stream (High Throughput)
    participant Aggregator as Analytics Aggregator Worker
    participant DB as PostgreSQL (Campaigns Table)

    Visitor->>Landing: 1. Bấm nút "Đặt mua ngay" trên Landing Page (CAMP-FB-01)
    Landing->>API: 2. Gửi tín hiệu chuyển đổi (POST /storefront/events/conversion)
    API->>Redis: 3. Ghi tức thì vào Redis Stream: XADD campaign_events * camp_id CAMP-FB-01 type conversion
    API-->>Landing: 4. Phản hồi 202 Accepted (< 20ms, không nghẽn luồng khách)
    Note over Redis,Aggregator: Worker gom nhóm (Batching) mỗi 10 giây
    Aggregator->>Redis: 5. Đọc lô 500 sự kiện từ Redis Stream
    Aggregator->>DB: 6. Cập nhật lũy kế: UPDATE landing_campaigns SET total_conversions = total_conversions + N WHERE campaign_code = 'CAMP-FB-01'
    DB-->>Aggregator: 7. Xác nhận cập nhật số liệu chuẩn xác
```

---

## 4. Chuẩn hóa định dạng phản hồi (Standard API Response Format)

Mọi API của BestSell V2 đều tuân thủ cấu trúc dữ liệu JSON phản hồi thống nhất:

### Phản hồi thành công (HTTP 200 / 201):
```json
{
  "success": true,
  "data": {
    "website_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "website_name": "Green Harvest Farm",
    "status": "PUBLISHED"
  },
  "meta": {
    "timestamp": "2026-11-12T12:37:39Z",
    "tenant_id": "tenant_greenfarm"
  }
}
```

### Phản hồi lỗi chuẩn hóa (HTTP 4xx / 5xx):
```json
{
  "success": false,
  "error": {
    "code": "QUOTA_EXCEEDED",
    "message": "Bạn đã đạt giới hạn 10/10 landing page của gói Starter. Vui lòng nâng cấp gói Pro để tạo thêm.",
    "details": {
      "current_usage": 10,
      "max_limit": 10
    }
  },
  "meta": {
    "timestamp": "2026-11-12T12:37:39Z"
  }
}
```

---

## 5. Kết luận
Kiến trúc API trên bảo đảm sự tách bạch tuyệt đối giữa lưu lượng khách mua hàng tốc độ cao và lưu lượng quản trị nghiệp vụ phức tạp, giúp hệ thống hoạt động ổn định và sẵn sàng mở rộng quy mô lớn.
