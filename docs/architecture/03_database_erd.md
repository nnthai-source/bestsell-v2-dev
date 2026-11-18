# THIẾT KẾ SƠ ĐỒ THỰC THỂ QUAN HỆ CƠ SỞ DỮ LIỆU (DATABASE ERD)
**Mã tài liệu:** BS-V2-ARCH-03  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Giới thiệu tổng quan

Cơ sở dữ liệu BestSell V2 được thiết kế trên hệ quản trị **PostgreSQL 16+**, tổ chức theo các phân vùng thực thể rõ ràng nhằm đáp ứng mô hình **Multi-tenant SaaS** hiệu năng cao, linh hoạt với dữ liệu JSONB của công cụ dựng trang và bảo mật tuyệt đối qua khóa `tenant_id`.

---

## 2. Sơ đồ thực thể quan hệ hoàn chỉnh (Comprehensive ERD)

```mermaid
erDiagram
    %% ==========================================
    %% 1. TENANCY, IDENTITY & RBAC
    %% ==========================================
    ACCOUNTS ||--o{ TENANTS : "owns"
    ACCOUNTS ||--o{ USERS : "identifies"
    TENANTS ||--o{ TENANT_USERS : "employs"
    USERS ||--o{ TENANT_USERS : "member_of"
    ROLES ||--o{ TENANT_USERS : "assigned_to"
    ROLES ||--o{ ROLE_PERMISSIONS : "grants"
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : "defines"

    %% ==========================================
    %% 2. WEBSITES, DOMAINS & SETTINGS
    %% ==========================================
    TENANTS ||--o{ WEBSITES : "creates"
    WEBSITES ||--o{ DOMAINS : "resolves_through"
    WEBSITES ||--|| WEBSITE_SETTINGS : "configured_by"
    WEBSITES ||--o{ WEBSITE_USERS : "assigns_access"
    USERS ||--o{ WEBSITE_USERS : "granted_membership"
    ROLES ||--o{ WEBSITE_USERS : "scoped_role"
    DESIGN_STYLES ||--o{ WEBSITES : "applies_style"

    %% ==========================================
    %% 3. TEMPLATES & SECTION BLOCKS SYSTEM
    %% ==========================================
    BLOCK_CATEGORIES ||--o{ SECTION_BLOCKS : "categorizes"
    TEMPLATES ||--o{ TEMPLATE_PAGES : "composed_of"
    TEMPLATES ||--o{ WEBSITES : "instantiates"

    %% ==========================================
    %% 4. PAGES, SECTIONS & CONTENT
    %% ==========================================
    WEBSITES ||--o{ PAGES : "contains"
    PAGES ||--o{ PAGE_SECTIONS : "built_with"
    SECTION_BLOCKS ||--o{ PAGE_SECTIONS : "provides_blueprint"
    TENANTS ||--o{ MEDIA_ASSETS : "stores"

    %% ==========================================
    %% 5. MULTI-LANDING PAGES & MODULES
    %% ==========================================
    WEBSITES ||--o{ LANDING_CAMPAIGNS : "manages"
    PAGES ||--o{ LANDING_CAMPAIGNS : "powers_campaign"
    MODULES ||--o{ WEBSITE_MODULES : "activated_as"
    WEBSITES ||--o{ WEBSITE_MODULES : "integrates"

    %% ==========================================
    %% 6. COMMERCE, PRODUCTS & ORDERS
    %% ==========================================
    WEBSITES ||--o{ PRODUCT_CATEGORIES : "organizes"
    WEBSITES ||--o{ PRODUCTS : "sells"
    WEBSITES ||--o{ PRODUCT_VARIANTS : "owns_variants"
    PRODUCT_CATEGORIES ||--o{ PRODUCTS : "classifies"
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "has_skus"
    WEBSITES ||--o{ CUSTOMERS : "records"
    WEBSITES ||--o{ ORDERS : "receives"
    WEBSITES ||--o{ ORDER_ITEMS : "tracks_items"
    CUSTOMERS ||--o{ ORDERS : "places"
    ORDERS ||--o{ ORDER_ITEMS : "contains_items"
    PRODUCT_VARIANTS ||--o{ ORDER_ITEMS : "references"

    %% ==========================================
    %% 7. SUBSCRIPTIONS & BILLING
    %% ==========================================
    SUBSCRIPTION_PLANS ||--o{ TENANT_SUBSCRIPTIONS : "subscribes_to"
    TENANTS ||--|| TENANT_SUBSCRIPTIONS : "held_by"
    TENANT_SUBSCRIPTIONS ||--o{ INVOICES : "billed_via"
    TENANTS ||--o{ USAGE_QUOTAS : "monitored_by"

    %% ==========================================
    %% ENTITY DEFINITIONS
    %% ==========================================
    ACCOUNTS {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string phone
        string status
        timestamp created_at
    }

    TENANTS {
        uuid id PK
        uuid owner_account_id FK
        string tenant_name
        string tenant_code UK
        string plan_tier
        string status
        timestamp created_at
    }

    USERS {
        uuid id PK
        uuid account_id FK
        string display_name
        string avatar_url
        timestamp last_login_at
    }

    TENANT_USERS {
        uuid id PK
        uuid tenant_id FK
        uuid user_id FK
        uuid role_id FK
        string status
        timestamp joined_at
    }

    ROLES {
        uuid id PK
        uuid tenant_id FK
        string role_code
        string role_name
        boolean is_system_role
    }

    PERMISSIONS {
        uuid id PK
        string permission_code UK
        string group_name
        string description
    }

    ROLE_PERMISSIONS {
        uuid id PK
        uuid role_id FK
        uuid permission_id FK
    }

    WEBSITES {
        uuid id PK
        uuid tenant_id FK
        uuid template_id FK
        uuid design_style_id FK
        string website_name
        string default_subdomain UK
        string primary_domain
        string status
        timestamp published_at
    }

    DOMAINS {
        uuid id PK
        uuid website_id FK
        uuid tenant_id FK
        string domain_name UK
        string domain_type
        string ssl_status
        boolean is_primary
        timestamp verified_at
    }

    WEBSITE_SETTINGS {
        uuid id PK
        uuid website_id FK
        uuid tenant_id FK
        string site_title
        string favicon_url
        string logo_url
        jsonb business_info
        jsonb social_links
        jsonb custom_css
    }

    WEBSITE_USERS {
        uuid id PK
        uuid website_id FK
        uuid tenant_id FK
        uuid user_id FK
        uuid role_id FK
        timestamp assigned_at
    }

    DESIGN_STYLES {
        uuid id PK
        string style_code UK
        string style_name
        jsonb color_palette
        jsonb font_pairing
        jsonb border_radius
        boolean is_active
    }

    TEMPLATES {
        uuid id PK
        string template_code UK
        string template_name
        string category
        string lifecycle_stage
        string preview_image_url
        jsonb default_config
        boolean is_published
    }

    TEMPLATE_PAGES {
        uuid id PK
        uuid template_id FK
        string page_name
        string page_slug
        jsonb sections_blueprint
        integer sort_order
    }

    BLOCK_CATEGORIES {
        uuid id PK
        string category_code UK
        string category_name
        integer sort_order
    }

    SECTION_BLOCKS {
        uuid id PK
        uuid category_id FK
        string block_code UK
        string block_name
        string preview_image_url
        jsonb schema_definition
        jsonb default_props
    }

    PAGES {
        uuid id PK
        uuid website_id FK
        uuid tenant_id FK
        string title
        string slug
        string page_type
        string status
        integer sort_order
        timestamp published_at
        string meta_title
        string meta_description
        string og_image_url
        string canonical_url
        boolean no_index
        jsonb structured_data
    }

    PAGE_SECTIONS {
        uuid id PK
        uuid page_id FK
        uuid tenant_id FK
        uuid block_id FK
        string section_name
        jsonb props_data
        integer sort_order
        boolean is_visible
    }

    MEDIA_ASSETS {
        uuid id PK
        uuid tenant_id FK
        string file_name
        string file_url
        string mime_type
        bigint file_size_bytes
        integer width
        integer height
    }

    LANDING_CAMPAIGNS {
        uuid id PK
        uuid website_id FK
        uuid page_id FK
        uuid tenant_id FK
        string campaign_name
        string campaign_code UK
        string ads_status
        bigint total_views
        bigint total_conversions
        timestamp start_date
        timestamp end_date
    }

    MODULES {
        uuid id PK
        string module_code UK
        string module_name
        string description
        string icon
        boolean is_core
    }

    WEBSITE_MODULES {
        uuid id PK
        uuid website_id FK
        uuid module_id FK
        uuid tenant_id FK
        boolean is_enabled
        jsonb settings
        timestamp enabled_at
    }

    PRODUCTS {
        uuid id PK
        uuid website_id FK
        uuid tenant_id FK
        uuid category_id FK
        string product_name
        string slug
        text description
        string main_image_url
        decimal base_price
        boolean is_active
    }

    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
        uuid website_id FK
        uuid tenant_id FK
        string sku UK
        string variant_name
        decimal price
        decimal compare_at_price
        integer inventory_quantity
    }

    PRODUCT_CATEGORIES {
        uuid id PK
        uuid website_id FK
        uuid tenant_id FK
        string category_name
        string slug
        integer sort_order
    }

    CUSTOMERS {
        uuid id PK
        uuid website_id FK
        uuid tenant_id FK
        string full_name
        string email
        string phone
        string address
        bigint total_orders
    }

    ORDERS {
        uuid id PK
        uuid website_id FK
        uuid tenant_id FK
        uuid customer_id FK
        string order_number UK
        string order_status
        string payment_status
        decimal total_amount
        string shipping_address
        timestamp ordered_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid website_id FK
        uuid tenant_id FK
        uuid variant_id FK
        string product_title
        string variant_title
        integer quantity
        decimal unit_price
        decimal subtotal
    }

    SUBSCRIPTION_PLANS {
        uuid id PK
        string plan_code UK
        string plan_name
        integer max_websites
        integer max_landing_pages
        bigint max_storage_mb
        integer max_staff_accounts
    }

    TENANT_SUBSCRIPTIONS {
        uuid id PK
        uuid tenant_id FK
        uuid plan_id FK
        string billing_cycle
        string status
        timestamp current_period_start
        timestamp current_period_end
    }

    INVOICES {
        uuid id PK
        uuid subscription_id FK
        uuid tenant_id FK
        string invoice_number UK
        decimal amount
        string status
        timestamp due_date
        timestamp paid_at
    }

    USAGE_QUOTAS {
        uuid id PK
        uuid tenant_id FK
        string quota_metric
        bigint current_usage
        bigint max_limit
        timestamp updated_at
    }
```

---

## 3. Đặc tả các mối quan hệ quan trọng (Key Relationships)

### 3.1. Phân vùng Đa người thuê (Tenancy & Isolation)
- Cột `tenant_id` xuất hiện trên mọi bảng dữ liệu nghiệp vụ: `websites`, `domains`, `pages`, `page_sections`, `landing_campaigns`, `products`, `orders`, `customers`, `media_assets`.
- Mối quan hệ giữa `ACCOUNTS` và `TENANTS`: Một tài khoản có thể sở hữu nhiều tổ chức (Owner) hoặc được cấp quyền quản lý tổ chức khác (Staff).

### 3.2. Cấu trúc Khối trực quan (Section Block JSON Structure)
- Khác với BestSell V1 lưu trữ HTML tĩnh hoặc trường tự do, BestSell V2 sử dụng bảng `PAGE_SECTIONS`:
  - `block_id`: Khóa ngoại trỏ đến danh mục khối chuẩn (`SECTION_BLOCKS`).
  - `props_data` (JSONB): Chứa toàn bộ nội dung, hình ảnh, văn bản và biến thể cấu hình của khối theo đúng chuẩn `mock_data.js` của Prototype 2.4.2.
  - `sort_order`: Xác định thứ tự hiển thị của khối trên cây DOM của trang.

### 3.3. Phân vùng Đa Landing Page (Multi-Landing Page CRO)
- Bảng `LANDING_CAMPAIGNS` liên kết chặt chẽ với bảng `PAGES` theo quan hệ 1-1 hoặc 1-N.
- Lưu trữ riêng các chỉ số đo lường chuyển đổi (`total_views`, `total_conversions`) và trạng thái bật/tắt quảng cáo (`ads_status`), cho phép marketer kiểm soát hàng loạt landing page trong cùng một website.

---

## 4. Kết luận
Sơ đồ ERD trên phản ánh đầy đủ mọi nghiệp vụ đã được mô phỏng thành công trên Prototype Delivery 2.4.2 và chuẩn bị sẵn cấu trúc dữ liệu chuẩn mực cho toàn bộ hệ thống SaaS BestSell V2.
