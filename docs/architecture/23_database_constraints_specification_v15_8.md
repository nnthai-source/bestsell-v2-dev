# BESTSELL V2 ARCHITECTURE – TÀI LIỆU SỐ 23
# ĐẶC TẢ RÀNG BUỘC TOÀN VẸN CƠ SỞ DỮ LIỆU (DATABASE CONSTRAINTS SPECIFICATION)
**Phiên bản:** 15.8.2 – Final Security & Migration Fix (PostgreSQL 16 Readiness)  
**Mã tài liệu:** BS-V2-ARCH-23  
**Trạng thái kiểm thử:** STATIC CHECKED / DRAFTED (Sẵn sàng kiểm thử trên PostgreSQL 16)  
**Ngày phát hành:** 12/11/2026  

---

## 1. MỤC TIÊU VÀ NGUYÊN TẮC THIẾT KẾ

Tài liệu này đặc tả toàn bộ hệ thống ràng buộc dữ liệu trong BestSell V2 SaaS theo **Lệnh hiệu chỉnh BS-V2-ARCH-15.8.2**, bảo đảm tính nhất quán tuyệt đối giữa ERD, Data Dictionary, RLS Policies và Bộ Scripts SQL/TypeScript.

Hệ thống ràng buộc được phân loại thành 3 nhóm kiến trúc chuẩn hóa:
1. **BR (Business Rules / Natural Constraints):** Quy tắc nghiệp vụ tự nhiên bất biến của mô hình SaaS All-in-One Multi-Tenant, bao gồm quy tắc **BR-CUST-001 (Quản lý khách hàng dùng chung cấp Tenant)**.
2. **VC (Value Constraints):** Ràng buộc miền giá trị hợp lệ của từng trường dữ liệu, đồng bộ 100% với Từ điển dữ liệu (`04_data_dictionary.md`).
3. **IC (Integrity Constraints):** Ràng buộc toàn vẹn quan hệ (Primary Key, Composite Unique Keys, 4 Composite Foreign Keys, NOT NULL, Referential Action `ON DELETE RESTRICT`).

---

## 2. BẢNG MA TRẬN ĐẶC TẢ RÀNG BUỘC TOÀN VẸN (CONSTRAINTS MATRIX)

| Mã ID | Tên / Mô tả Ràng buộc | Bảng / Cột Áp dụng | Cơ chế Thực thi | Mã SQL Constraint / Business Rule | Test Case Xác thực |
|:---|:---|:---|:---|:---|:---|
| **BR-TEN-001** | Một Tenant sở hữu nhiều Websites (1-N) | `tenants`, `websites` | Ràng buộc quan hệ FK + Logic nghiệp vụ | `ALTER TABLE websites ADD CONSTRAINT fk_websites_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE RESTRICT;` | TC-BR-001: Tạo 1 Tenant, tạo nhiều Website cùng tenant_id thành công. Xóa Tenant khi còn Website bị chặn. |
| **BR-WEB-001** | Một Website thuộc duy nhất 1 Tenant sở hữu | `websites.tenant_id` | `NOT NULL` + FK đơn trị | `tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE RESTRICT` | TC-BR-002: Chèn Website không có `tenant_id` hoặc trỏ sang Tenant không tồn tại bị từ chối ngay. |
| **BR-ORD-001** | Đơn hàng gắn liền với 1 Website và 1 Tenant đồng bộ | `orders(website_id, tenant_id)` | Composite Foreign Key | `CONSTRAINT fk_orders_website_tenant FOREIGN KEY (website_id, tenant_id) REFERENCES websites(id, tenant_id) ON DELETE RESTRICT` | TC-BR-003: Chèn Order có `website_id` thuộc Tenant A nhưng gán `tenant_id` là Tenant B bị từ chối (bảo vệ BOLA). |
| **BR-CUST-001** | **Quản lý khách hàng dùng chung cấp Tenant (Tenant-Level Shared Customer)** | `customers`, `orders` | Tenant-Scoped Isolation + Giao dịch lưu `website_id` | 1. Quản lý khách hàng cấp Tenant.<br>2. Một hồ sơ thống nhất trong Tenant.<br>3. Mua hàng trên nhiều Website của Tenant.<br>4. Giao dịch (`orders`) lưu rõ Website phát sinh.<br>5. Các Tenant độc lập tuyệt đối.<br>6. Không tự chia sẻ giữa các Tenant. | TC-CUST-01: Khách hàng mua sắm trên Website A1 và Website A2 của cùng Tenant được nhận diện chung hồ sơ, lịch sử `orders` ghi nhận đúng website_id.<br>TC-CUST-02: Tenant B bị chặn tuyệt đối. |
| **BR-PROD-001** | Sản phẩm và Biến thể thuộc sở hữu Tenant và phân định theo Website | `products`, `product_variants` | 2 Composite Foreign Keys | `CONSTRAINT fk_product_variants_website_tenant FOREIGN KEY (website_id, tenant_id) REFERENCES websites(id, tenant_id) ON DELETE RESTRICT;`<br>`CONSTRAINT fk_product_variants_product_tenant FOREIGN KEY (product_id, tenant_id) REFERENCES products(id, tenant_id) ON DELETE RESTRICT;` | TC-FK-01: Tạo variant cho sản phẩm của Tenant A nhưng trỏ website_id sang Tenant B bị từ chối. |
| **BR-SEC-001** | Dữ liệu cách ly tuyệt đối đa tầng có xác thực chữ ký context | Toàn bộ 18 bảng Core | PostgreSQL RLS + Chữ ký HMAC Context | RESTRICTIVE RLS Policies với điều kiện: `is_security_context_valid() AND tenant_id = current_tenant_id` | TC-08: Thử tự gọi `set_config` trực tiếp mà không qua hàm ký số bị chặn 100% (Fail-Closed). |
| **VC-PLAN-001** | Gói thuê bao hợp lệ | `subscription_plans.plan_code` | Database CHECK Constraint | `CONSTRAINT chk_plans_code CHECK (upper(plan_code) IN ('STARTER', 'PRO', 'ENTERPRISE'))` | TC-VC-001: Chèn plan code ngoài 3 gói bị lỗi CHECK violation. |
| **VC-PRICE-001** | Giá tiền sản phẩm và đơn hàng không được âm | `products.base_price`, `product_variants.price`, `order_items.unit_price`, `order_items.subtotal`, `orders.total_amount` | Database CHECK Constraint | `CONSTRAINT chk_price_non_negative CHECK (base_price >= 0)` | TC-VC-002: Chèn giá -50,000đ bị từ chối bởi cơ sở dữ liệu. |
| **VC-COMPARE-001** | Giá so sánh (giá gốc trước giảm) không được âm | `product_variants.compare_at_price` | Database CHECK Constraint | `CONSTRAINT chk_compare_price_non_neg CHECK (compare_at_price IS NULL OR compare_at_price >= 0)` | TC-VC-003: Chèn compare_at_price âm bị từ chối. |
| **VC-QTY-001** | Số lượng mặt hàng đặt mua phải là số nguyên dương | `order_items.quantity` | Database CHECK Constraint | `CONSTRAINT chk_order_items_qty CHECK (quantity > 0)` | TC-VC-004: Đặt quantity = 0 hoặc âm bị từ chối. |
| **VC-SUB-STATUS** | Trạng thái gói thuê bao hợp lệ (đồng bộ Data Dictionary) | `tenants.status`, `tenant_subscriptions.status` | Database CHECK Constraint | `CONSTRAINT chk_sub_status CHECK (upper(status) IN ('TRIAL', 'ACTIVE', 'PAST_DUE', 'CANCELED'))` | TC-VC-005: Cập nhật trạng thái lạ ngoài danh mục bị lỗi. |
| **VC-ORD-STATUS** | Trạng thái đơn hàng hợp lệ theo Data Dictionary | `orders.order_status` | Database CHECK Constraint | `CONSTRAINT chk_orders_status CHECK (upper(order_status) IN ('PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED'))` | TC-VC-006: Cập nhật trạng thái không nằm trong enum bị từ chối. |
| **VC-PAY-STATUS** | Trạng thái thanh toán đơn hàng | `orders.payment_status` | Database CHECK Constraint | `CONSTRAINT chk_payment_status CHECK (upper(payment_status) IN ('UNPAID', 'PAID', 'REFUNDED'))` | TC-VC-007: Cập nhật trạng thái thanh toán lạ bị chặn. |
| **VC-PAGE-STATUS** | Trạng thái trang nội dung và website | `websites.status`, `pages.status` | Database CHECK Constraint | `CONSTRAINT chk_site_status CHECK (upper(status) IN ('DRAFT', 'PUBLISHED', 'MAINTENANCE'))` | TC-VC-008: Trạng thái ngoài danh mục bị chặn. |
| **VC-DOMAIN-001** | Định dạng Domain/Subdomain hợp lệ | `domains.domain_name` | Database CHECK Constraint (Regex) | `CONSTRAINT chk_domain_format CHECK (domain_name ~* '^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$')` | TC-VC-009: Chèn domain chứa ký tự đặc biệt hoặc dấu cách bị từ chối. |
| **IC-PK-001** | Định danh khóa chính toàn bảng là UUID v7/v4 đơn trị | Toàn bộ 18 bảng Core + 14 Catalog | Primary Key Constraint | `CONSTRAINT pk_<table_name> PRIMARY KEY (id)` | TC-IC-001: Trùng khóa chính hoặc id NULL bị từ chối tuyệt đối. |
| **IC-UQ-WEB-001** | Composite Unique Key trên Website làm target cho Composite FK | `websites(id, tenant_id)` | Unique Index / Constraint | `CONSTRAINT uq_websites_id_tenant UNIQUE (id, tenant_id)` | TC-IC-002: Đảm bảo cặp (id, tenant_id) là duy nhất, làm target cho Composite FK từ các bảng con. |
| **IC-UQ-ORD-001** | Composite Unique Key trên Orders làm target cho Composite FK | `orders(id, tenant_id)` | Unique Index / Constraint | `CONSTRAINT uq_orders_id_tenant UNIQUE (id, tenant_id)` | TC-IC-003: Đảm bảo cặp (id, tenant_id) của đơn hàng làm target cho `order_items`. |
| **IC-UQ-PROD-001** | Composite Unique Key trên Products làm target cho Composite FK | `products(id, tenant_id)` | Unique Index / Constraint | `CONSTRAINT uq_products_id_tenant UNIQUE (id, tenant_id)` | TC-IC-004: Đảm bảo cặp (id, tenant_id) của sản phẩm làm target cho `product_variants`. |
| **IC-FK-OI-WEB** | **Composite FK 1:** Order Items trỏ về Website và Tenant | `order_items(website_id, tenant_id)` | Composite Foreign Key | `CONSTRAINT fk_order_items_website_tenant FOREIGN KEY (website_id, tenant_id) REFERENCES websites(id, tenant_id) ON DELETE RESTRICT` | TC-IC-005: Không thể gán order item vào website không thuộc đúng tenant của item đó. |
| **IC-FK-OI-ORD** | **Composite FK 2:** Order Items trỏ về Order và Tenant | `order_items(order_id, tenant_id)` | Composite Foreign Key | `CONSTRAINT fk_order_items_order_tenant FOREIGN KEY (order_id, tenant_id) REFERENCES orders(id, tenant_id) ON DELETE RESTRICT` | TC-IC-006: Ngăn chặn triệt để hiện tượng order item thuộc Order của Tenant A nhưng tenant_id lại trỏ Tenant B. |
| **IC-FK-PV-WEB** | **Composite FK 3:** Product Variants trỏ về Website và Tenant | `product_variants(website_id, tenant_id)` | Composite Foreign Key | `CONSTRAINT fk_product_variants_website_tenant FOREIGN KEY (website_id, tenant_id) REFERENCES websites(id, tenant_id) ON DELETE RESTRICT` | TC-IC-007: Biến thể sản phẩm bắt buộc phải có website_id và tenant_id khớp với bảng websites. |
| **IC-FK-PV-PROD** | **Composite FK 4:** Product Variants trỏ về Product và Tenant | `product_variants(product_id, tenant_id)` | Composite Foreign Key | `CONSTRAINT fk_product_variants_product_tenant FOREIGN KEY (product_id, tenant_id) REFERENCES products(id, tenant_id) ON DELETE RESTRICT` | TC-IC-008: Biến thể không thể tham chiếu sang sản phẩm của Tenant khác. |
| **IC-NN-TENANT** | Bắt buộc hiện diện `tenant_id` trên toàn bộ 18 bảng Core | Cột `tenant_id` trên 18 bảng Core | NOT NULL Constraint | `ALTER TABLE <table_name> ALTER COLUMN tenant_id SET NOT NULL;` | TC-IC-009: Chèn bản ghi không có tenant_id bị lỗi NOT NULL violation ngay tại tầng lưu trữ. |
| **IC-NN-WEBSITE** | Bắt buộc hiện diện `website_id` trên 11 bảng Website Scope | Cột `website_id` trên 11 bảng Website Scope | NOT NULL Constraint | `ALTER TABLE <table_name> ALTER COLUMN website_id SET NOT NULL;` | TC-IC-010: Chèn bản ghi không có website_id vào các bảng Website Scope bị lỗi NOT NULL violation. |
| **IC-DEL-RESTRICT** | Chống xóa lan truyền ngoài tầm kiểm soát dữ liệu tài chính / kinh doanh | Foreign Keys của `orders`, `order_items`, `customers`, `products` | Referential Action ON DELETE RESTRICT | `ON DELETE RESTRICT` trên tất cả FK của nghiệp vụ cốt lõi | TC-IC-011: Thử xóa Website hoặc Tenant khi đang có Orders sẽ bị chặn, bảo vệ toàn vẹn lịch sử thanh toán. |

---

## 3. PHÂN ĐỊNH MA TRẬN QUYỀN TRA CỨU KHÁCH HÀNG (BR-CUST-001)

| Vai trò người dùng (RBAC Role) | Phạm vi truy cập hồ sơ khách hàng (`customers`) | Phạm vi quản lý đơn hàng (`orders`) | Cơ chế thực thi RLS |
|:---|:---|:---|:---|
| **Tenant Owner** | Toàn quyền xem và quản lý mọi khách hàng trong Tenant | Toàn quyền trên mọi Website của Tenant | `current_user_is_owner = 'true'` |
| **Tenant Admin** | Toàn quyền xem và chỉnh sửa hồ sơ khách hàng toàn Tenant | Toàn quyền trên mọi Website của Tenant | `current_user_role = 'tenant_admin'` |
| **Store Manager** | Được xem danh sách khách hàng toàn Tenant để hỗ trợ bán hàng đa kênh | Quản lý đơn hàng trên các Website được phân quyền | `current_user_role = 'store_manager'` (Được xem toàn Tenant qua RLS `p_customers_website`) |
| **Website Admin / Editor** | Chỉ xem được khách hàng có `website_id` thuộc danh sách website được phân quyền | Quản lý nội dung/đơn hàng trên website được phân quyền | `website_id = ANY(authorized_website_ids)` |

---
**Ký duyệt tài liệu:**  
*Ban Kiến trúc Hệ thống BestSell V2 SaaS*  
*Mã phê duyệt: BS-ARCH-SIGN-15.8.2-CONSTRAINTS*
