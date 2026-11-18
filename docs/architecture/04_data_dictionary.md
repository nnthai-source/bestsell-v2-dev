# TỪ ĐIỂN DỮ LIỆU KỸ THUẬT (DATA DICTIONARY)
**Mã tài liệu:** BS-V2-ARCH-04  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Giới thiệu

Tài liệu Từ điển dữ liệu (Data Dictionary) quy định chi tiết cấu trúc cột, kiểu dữ liệu, ràng buộc toàn vẹn, chỉ mục (Index) và chính sách bảo mật cho toàn bộ các bảng trong cơ sở dữ liệu PostgreSQL của nền tảng BestSell V2.

---

## 2. Nhóm bảng Định danh, Tổ chức & Phân quyền (Tenancy & RBAC)

### 2.1. Bảng `accounts` (Tài khoản người dùng gốc)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh duy nhất tài khoản gốc |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Địa chỉ email đăng nhập hệ thống |
| `password_hash`| `VARCHAR(255)` | `NOT NULL` | Mật khẩu băm an toàn (Argon2id / bcrypt) |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Họ và tên chủ tài khoản |
| `phone` | `VARCHAR(20)` | `NULL` | Số điện thoại liên hệ |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'ACTIVE'` | Trạng thái: `ACTIVE`, `SUSPENDED`, `PENDING_VERIFY` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Thời điểm tạo tài khoản |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Thời điểm cập nhật gần nhất |

### 2.2. Bảng `tenants` (Tổ chức / Khách hàng thuê dịch vụ)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh người thuê (Tenant ID) dùng cho toàn bộ hệ thống |
| `owner_account_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `accounts(id)` | Tài khoản chủ sở hữu pháp lý của tổ chức |
| `tenant_name` | `VARCHAR(150)` | `NOT NULL` | Tên công ty / thương hiệu người thuê |
| `tenant_code` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Mã định danh nội bộ người thuê (vd: `tenant_greenfarm`) |
| `plan_tier` | `VARCHAR(30)` | `NOT NULL`, Default `'STARTER'` | Cấp gói dịch vụ: `STARTER`, `PRO`, `ENTERPRISE` |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'TRIAL'` | Trạng thái: `TRIAL`, `ACTIVE`, `PAST_DUE`, `CANCELED` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Thời điểm đăng ký tổ chức |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Thời điểm cập nhật gần nhất |

### 2.3. Bảng `tenant_users` (Thành viên trong tổ chức)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính liên kết |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Định danh tổ chức |
| `user_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `users(id)` | Định danh người dùng |
| `role_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `roles(id)` | Vai trò phân quyền trong tổ chức |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'ACTIVE'` | Trạng thái: `INVITED`, `ACTIVE`, `DISABLED` |
| `joined_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Thời điểm gia nhập |

---

## 3. Nhóm bảng Website, Tên miền & Cấu hình (Websites & Domains)

### 3.1. Bảng `websites` (Cửa hàng / Trang web)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` (Cùng `tenant_id` tạo `uq_websites_id_tenant UNIQUE (id, tenant_id)`) | Định danh website |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng cô lập người thuê |
| `template_id` | `UUID` | `NULL`, `FK` trỏ đến `templates(id)` | Mẫu giao diện khởi tạo ban đầu |
| `design_style_id` | `UUID` | `NULL`, `FK` trỏ đến `design_styles(id)` | Bộ bảng màu & phông chữ áp dụng |
| `website_name` | `VARCHAR(150)` | `NOT NULL` | Tên website (vd: Green Harvest Farm) |
| `default_subdomain` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | Subdomain cấp sẵn (vd: `greenharvest`) |
| `primary_domain` | `VARCHAR(255)` | `NULL` | Tên miền chính thức hiện tại |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'DRAFT'` | Trạng thái: `DRAFT`, `PUBLISHED`, `MAINTENANCE` |
| `published_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm xuất bản công khai gần nhất |

### 3.2. Bảng `domains` (Quản lý tên miền & SSL)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Website sở hữu tên miền |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Phân vùng người thuê |
| `domain_name` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Tên miền FQDN (vd: `shop.nongsanxanh.vn`) |
| `domain_type` | `VARCHAR(20)` | `NOT NULL` | Loại: `SUBDOMAIN`, `CUSTOM_APEX`, `CUSTOM_SUB` |
| `verification_token` | `VARCHAR(100)` | `NOT NULL` | Mã xác thực sở hữu qua bản ghi TXT |
| `ssl_status` | `VARCHAR(20)` | `NOT NULL`, Default `'PENDING'` | Trạng thái SSL: `PENDING`, `ACTIVE`, `FAILED` |
| `is_primary` | `BOOLEAN` | `NOT NULL`, Default `FALSE` | Đánh dấu là tên miền chính của website |
| `verified_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm DNS và SSL được xác thực |

### 3.3. Bảng `website_settings` (Cấu hình chi tiết website)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Website sở hữu cấu hình |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `site_title` | `VARCHAR(200)` | `NOT NULL` | Tiêu đề website hiển thị trên trình duyệt |
| `favicon_url` | `VARCHAR(500)` | `NULL` | Đường dẫn favicon |
| `logo_url` | `VARCHAR(500)` | `NULL` | Logo chính thức của website |
| `business_info` | `JSONB` | `NOT NULL`, Default `'{}'` | Thông tin doanh nghiệp (địa chỉ, MST, hotline, email) |
| `social_links` | `JSONB` | `NOT NULL`, Default `'{}'` | Liên kết mạng xã hội (Facebook, Zalo, TikTok, YouTube) |
| `custom_css` | `TEXT` | `NULL` | CSS tùy biến nâng cao |

### 3.4. Bảng `website_users` (Phân quyền người dùng theo website)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Website được phân quyền |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `user_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `users(id)` | Người dùng được cấp quyền |
| `role_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `roles(id)` | Vai trò trên website này (Store Manager, Editor, Marketer) |
| `assigned_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Thời điểm phân quyền |

---

## 4. Nhóm bảng Mẫu giao diện & Thư viện khối (Templates & Section Blocks)

### 4.1. Bảng `templates` (Kho mẫu trung tâm)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh mẫu website |
| `template_code` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Mã mẫu chuẩn hóa (vd: `TPL-01`, `TPL-02`) |
| `template_name` | `VARCHAR(150)` | `NOT NULL` | Tên thương mại của mẫu (Sentence case) |
| `category` | `VARCHAR(50)` | `NOT NULL` | Ngành hàng (Nông sản, Mỹ phẩm, SaaS, v.v.) |
| `lifecycle_stage` | `VARCHAR(30)` | `NOT NULL` | Vòng đời: `Y tưởng`, `Đang thiết kế`, `Đã dựng demo`, `Đã kiểm định`, `Đã xuất bản` |
| `preview_image_url` | `VARCHAR(500)` | `NOT NULL` | Đường dẫn ảnh đại diện mẫu |
| `default_config` | `JSONB` | `NOT NULL`, Default `'{}'` | Cấu hình mặc định (bảng màu, danh sách trang con) |
| `is_published` | `BOOLEAN` | `NOT NULL`, Default `FALSE` | Trạng thái hiển thị trong Customer Store |

### 4.2. Bảng `section_blocks` (Thư viện khối giao diện chuẩn hóa)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh khối |
| `category_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `block_categories(id)` | Thuộc 1 trong 12 nhóm khối chuẩn hóa |
| `block_code` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Mã khối (vd: `hero-split`, `pricing-3-tiers`) |
| `block_name` | `VARCHAR(100)` | `NOT NULL` | Tên khối giao diện |
| `preview_image_url` | `VARCHAR(500)` | `NOT NULL` | Ảnh chụp trực quan của khối |
| `schema_definition` | `JSONB` | `NOT NULL` | JSON Schema định nghĩa các trường của Props Drawer |
| `default_props` | `JSONB` | `NOT NULL` | Dữ liệu mẫu ban đầu của khối khi kéo vào Studio |

---

## 5. Nhóm bảng Trang & Khối nội dung (Pages & Page Sections)

### 5.1. Bảng `pages` (Trang trong website)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh trang |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Website sở hữu trang |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `title` | `VARCHAR(200)` | `NOT NULL` | Tiêu đề trang |
| `slug` | `VARCHAR(200)` | `NOT NULL` | Đường dẫn tĩnh (vd: `trang-chu`, `cua-hang`) |
| `page_type` | `VARCHAR(30)` | `NOT NULL`, Default `'STANDARD'` | Loại trang: `STANDARD`, `LANDING_PAGE`, `BLOG_POST` |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'DRAFT'` | Trạng thái: `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| `sort_order` | `INTEGER` | `NOT NULL`, Default `0` | Thứ tự hiển thị trong menu điều hướng |
| `published_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm xuất bản trang |
| `meta_title` | `VARCHAR(255)` | `NULL` | Tiêu đề SEO phục vụ Search Engine |
| `meta_description`| `TEXT` | `NULL` | Thẻ mô tả SEO hiển thị trên Google Search |
| `og_image_url` | `TEXT` | `NULL` | Ảnh đại diện Open Graph khi share mạng xã hội |
| `canonical_url` | `TEXT` | `NULL` | Đường dẫn chuẩn hóa chống trùng lặp nội dung |
| `no_index` | `BOOLEAN` | `NOT NULL`, Default `FALSE` | Chỉ thị cấm Google bot lập chỉ mục trang |
| `structured_data`| `JSONB` | `NOT NULL`, Default `'{}'` | Dữ liệu cấu trúc Schema.org JSON-LD |

### 5.2. Bảng `page_sections` (Các khối nội dung trên trang)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh khối cụ thể trên trang |
| `page_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `pages(id)` | Trang chứa khối |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `block_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `section_blocks(id)` | Mẫu khối gốc |
| `section_name` | `VARCHAR(100)` | `NOT NULL` | Tên định danh khối (vd: `Hero Section Green Farm`) |
| `props_data` | `JSONB` | `NOT NULL`, Default `'{}'` | Dữ liệu nội dung tùy biến chi tiết (tiêu đề, ảnh, nút bấm) |
| `sort_order` | `INTEGER` | `NOT NULL`, Default `0` | Thứ tự từ trên xuống dưới trên Canvas |
| `is_visible` | `BOOLEAN` | `NOT NULL`, Default `TRUE` | Trạng thái ẩn/hiện trên giao diện Storefront |

### 5.3. Bảng `media_assets` (Kho tài nguyên đa phương tiện)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh tài nguyên file |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Phân vùng người thuê sở hữu file |
| `file_name` | `VARCHAR(255)` | `NOT NULL` | Tên file gốc người dùng tải lên |
| `file_url` | `VARCHAR(1000)`| `NOT NULL` | Đường dẫn CDN/S3 lưu trữ file thực tế |
| `mime_type` | `VARCHAR(100)` | `NOT NULL` | Định dạng MIME (vd: `image/jpeg`, `image/webp`) |
| `file_size_bytes`| `BIGINT` | `NOT NULL` | Kích thước file (bytes) phục vụ Quota Engine |
| `width` | `INTEGER` | `NULL` | Chiều rộng ảnh (pixels) |
| `height` | `INTEGER` | `NULL` | Chiều cao ảnh (pixels) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Thời điểm upload |

---

## 6. Nhóm bảng Đa Landing Page & Module Store

### 6.1. Bảng `landing_campaigns` (Quản lý chiến dịch Đa Landing Page)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh chiến dịch |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Website mẹ |
| `page_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `pages(id)` | Trang đích (Landing Page) liên kết |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `campaign_name` | `VARCHAR(150)` | `NOT NULL` | Tên chiến dịch quảng cáo |
| `campaign_code` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Mã chiến dịch (vd: `CAMP-FB-01`) |
| `ads_status` | `VARCHAR(20)` | `NOT NULL`, Default `'ACTIVE'` | Trạng thái: `ACTIVE` (Đang chạy ads), `PAUSED` (Tạm dừng) |
| `total_views` | `BIGINT` | `NOT NULL`, Default `0` | Tổng lượt truy cập tích lũy |
| `total_conversions` | `BIGINT` | `NOT NULL`, Default `0` | Tổng số đơn/lượt đăng ký thành công |
| `start_date` | `TIMESTAMPTZ` | `NULL` | Ngày bắt đầu chạy chiến dịch |
| `end_date` | `TIMESTAMPTZ` | `NULL` | Ngày kết thúc dự kiến |

### 6.2. Bảng `website_modules` (Gian hàng Module Store tích hợp)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Website kích hoạt module |
| `module_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `modules(id)` | Loại module (E-com, CRM, Blog, v.v.) |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `is_enabled` | `BOOLEAN` | `NOT NULL`, Default `FALSE` | Trạng thái bật/tắt (Công tắc iOS Switch) |
| `settings` | `JSONB` | `NOT NULL`, Default `'{}'` | Cấu hình tham số riêng của module |
| `enabled_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm kích hoạt gần nhất |

---

## 7. Nhóm bảng Thương mại điện tử & Đơn hàng (E-Commerce)

### 7.1. Bảng `product_categories` (Danh mục sản phẩm)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính danh mục |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Website sở hữu danh mục |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `category_name` | `VARCHAR(150)` | `NOT NULL` | Tên danh mục (vd: Rau củ quả hữu cơ) |
| `slug` | `VARCHAR(150)` | `NOT NULL` | Đường dẫn tĩnh của danh mục |
| `sort_order` | `INTEGER` | `NOT NULL`, Default `0` | Thứ tự sắp xếp trên menu |

### 7.2. Bảng `products` (Sản phẩm)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` (Cùng `tenant_id` tạo `uq_products_id_tenant UNIQUE (id, tenant_id)`) | Định danh sản phẩm |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Website bán |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `category_id` | `UUID` | `NULL`, `FK` trỏ đến `product_categories(id)` | Danh mục sản phẩm |
| `product_name` | `VARCHAR(200)` | `NOT NULL` | Tên sản phẩm thương mại |
| `slug` | `VARCHAR(200)` | `NOT NULL` | Đường dẫn URL sản phẩm |
| `description` | `TEXT` | `NULL` | Bài viết mô tả chi tiết sản phẩm |
| `main_image_url` | `VARCHAR(500)` | `NOT NULL` | Ảnh đại diện chính |
| `base_price` | `NUMERIC(14,2)` | `NOT NULL`, Default `0`, `CHECK (base_price >= 0)` | Giá bán cơ sở (VND) |
| `is_active` | `BOOLEAN` | `NOT NULL`, Default `TRUE` | Trạng thái mở bán |

### 7.3. Bảng `product_variants` (Phiên bản / Biến thể sản phẩm)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính biến thể |
| `product_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `products(id)` (Cùng `tenant_id` tạo Composite FK `fk_product_variants_product_tenant`) | Sản phẩm gốc |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` (Cùng `tenant_id` tạo Composite FK `fk_product_variants_website_tenant`) | Bổ sung vật lý phục vụ Website-scoped RLS |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `sku` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | Mã quản lý kho hàng (SKU) |
| `variant_name` | `VARCHAR(150)` | `NOT NULL` | Tên biến thể (vd: Hộp 1kg, Túi 500g) |
| `price` | `NUMERIC(14,2)` | `NOT NULL`, `CHECK (price >= 0)` | Giá bán thực tế của biến thể |
| `compare_at_price`| `NUMERIC(14,2)`| `NULL`, `CHECK (compare_at_price IS NULL OR compare_at_price >= 0)` | Giá gạch bỏ / Giá so sánh |
| `inventory_quantity`| `INTEGER` | `NOT NULL`, Default `0` | Tồn kho khả dụng |

### 7.4. Bảng `customers` (Khách hàng mua sắm Storefront)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính khách hàng |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` | Cô lập khách hàng theo Website |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `full_name` | `VARCHAR(150)` | `NOT NULL` | Họ tên người mua |
| `email` | `VARCHAR(255)` | `NULL` | Email liên hệ nhận hóa đơn |
| `phone` | `VARCHAR(20)` | `NOT NULL` | Số điện thoại nhận hàng |
| `address` | `TEXT` | `NULL` | Địa chỉ mặc định |
| `total_orders` | `BIGINT` | `NOT NULL`, Default `0` | Tổng số đơn tích lũy trên website này |

### 7.5. Bảng `orders` (Đơn hàng)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` (Cùng `tenant_id` tạo `uq_orders_id_tenant UNIQUE (id, tenant_id)`) | Định danh đơn hàng |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` (Cùng `tenant_id` tạo Composite FK trỏ về `websites(id, tenant_id)`) | Website phát sinh đơn |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `customer_id` | `UUID` | `NULL`, `FK` trỏ đến `customers(id)` | Khách mua hàng |
| `order_number` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Mã đơn hàng hiển thị (vd: `BS-ORD-2026-001`) |
| `order_status` | `VARCHAR(30)` | `NOT NULL`, Default `'PENDING'` | Trạng thái: `PENDING`, `CONFIRMED`, `SHIPPING`, `COMPLETED`, `CANCELLED` |
| `payment_status` | `VARCHAR(30)` | `NOT NULL`, Default `'UNPAID'` | Trạng thái thanh toán: `UNPAID`, `PAID`, `REFUNDED` |
| `total_amount` | `NUMERIC(14,2)` | `NOT NULL`, `CHECK (total_amount >= 0)` | Tổng tiền thanh toán của đơn hàng |
| `shipping_address`| `TEXT` | `NOT NULL` | Địa chỉ giao nhận hàng hóa |
| `ordered_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Thời điểm tạo đơn |

### 7.6. Bảng `order_items` (Chi tiết mục hàng trong đơn)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính mục đơn hàng |
| `order_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `orders(id)` (Cùng `tenant_id` tạo Composite FK `fk_order_items_order_tenant`) | Đơn hàng gốc |
| `website_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `websites(id)` (Cùng `tenant_id` tạo Composite FK `fk_order_items_website_tenant`) | Bổ sung vật lý phục vụ Website-scoped RLS |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `variant_id` | `UUID` | `NULL`, `FK` trỏ đến `product_variants(id)` | Biến thể sản phẩm đã mua |
| `product_title` | `VARCHAR(200)` | `NOT NULL` | Tên sản phẩm tại thời điểm mua (Snapshot) |
| `variant_title` | `VARCHAR(150)` | `NULL` | Tên phiên bản tại thời điểm mua |
| `quantity` | `INTEGER` | `NOT NULL` | Số lượng mua |
| `unit_price` | `NUMERIC(14,2)` | `NOT NULL` | Đơn giá tại thời điểm chốt đơn |
| `subtotal` | `NUMERIC(14,2)` | `NOT NULL` | Thành tiền (`quantity * unit_price`) |

---

## 8. Nhóm bảng Gói dịch vụ, Hạn ngạch & Thanh toán (Billing & Subscriptions)

### 8.1. Bảng `subscription_plans` (Danh mục gói dịch vụ SaaS)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh gói cước |
| `plan_code` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Mã gói: `STARTER`, `PRO`, `ENTERPRISE` |
| `plan_name` | `VARCHAR(100)` | `NOT NULL` | Tên hiển thị gói |
| `monthly_price` | `NUMERIC(14,2)` | `NOT NULL` | Giá thuê hàng tháng (VND) |
| `max_websites` | `INTEGER` | `NOT NULL` | Số website tối đa được tạo |
| `max_landing_pages`| `INTEGER` | `NOT NULL` | Số Landing Page tối đa |
| `storage_limit_mb`| `INTEGER` | `NOT NULL` | Dung lượng Media tối đa (MB) |
| `is_active` | `BOOLEAN` | `NOT NULL`, Default `TRUE` | Trạng thái mở bán gói |

### 8.2. Bảng `tenant_subscriptions` (Hợp đồng thuê bao của Tenant)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính thuê bao |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Tenant đăng ký |
| `plan_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `subscription_plans(id)` | Gói dịch vụ lựa chọn |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'ACTIVE'` | Trạng thái: `TRIAL`, `ACTIVE`, `PAST_DUE`, `CANCELED` |
| `started_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `NOW()` | Ngày bắt đầu |
| `expires_at` | `TIMESTAMPTZ` | `NOT NULL` | Ngày hết hạn chu kỳ |
| `auto_renew` | `BOOLEAN` | `NOT NULL`, Default `TRUE` | Tự động gia hạn |

### 8.3. Bảng `invoices` (Hóa đơn thu cước dịch vụ)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Định danh hóa đơn |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `subscription_id`| `UUID` | `NOT NULL`, `FK` trỏ đến `tenant_subscriptions(id)` | Giao dịch thuê bao gốc |
| `invoice_number` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | Số hóa đơn (vd: `INV-2026-00012`) |
| `amount` | `NUMERIC(14,2)` | `NOT NULL` | Số tiền thu phí |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'UNPAID'` | Trạng thái: `UNPAID`, `PAID`, `VOID` |
| `due_date` | `TIMESTAMPTZ` | `NOT NULL` | Hạn thanh toán |
| `paid_at` | `TIMESTAMPTZ` | `NULL` | Thời điểm nhận thanh toán qua VietQR |

### 8.4. Bảng `usage_quotas` (Hạn ngạch tiêu thụ tài nguyên của Tenant)
| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả & Mục đích sử dụng |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | `PRIMARY KEY`, Default `gen_random_uuid()` | Khóa chính |
| `tenant_id` | `UUID` | `NOT NULL`, `FK` trỏ đến `tenants(id)` | Khóa phân vùng người thuê |
| `websites_count` | `INTEGER` | `NOT NULL`, Default `0` | Số website hiện hữu |
| `landing_pages_count`| `INTEGER` | `NOT NULL`, Default `0` | Số Landing Page đang chạy |
| `storage_used_bytes`| `BIGINT` | `NOT NULL`, Default `0` | Tổng dung lượng Media đã dùng |
| `bandwidth_bytes` | `BIGINT` | `NOT NULL`, Default `0` | Băng thông tiêu thụ trong tháng |
| `last_calculated_at`| `TIMESTAMPTZ`| `NOT NULL`, Default `NOW()` | Thời điểm chốt số đo gần nhất |

---

## 9. Chiến lược chỉ mục và tối ưu hóa truy vấn (Indexing Strategy)

Để đảm bảo hiệu năng tối ưu trên quy mô hàng triệu bản ghi, các chỉ mục bắt buộc được thiết lập:

1. **Chỉ mục tổng hợp cô lập dữ liệu (Multi-tenant Compound Indexes):**
   - `CREATE INDEX idx_pages_tenant_website ON pages(tenant_id, website_id, slug);`
   - `CREATE INDEX idx_page_sections_page ON page_sections(page_id, sort_order);`
   - `CREATE INDEX idx_products_tenant_website ON products(tenant_id, website_id, is_active);`
   - `CREATE INDEX idx_orders_tenant_website ON orders(tenant_id, website_id, ordered_at DESC);`
   - `CREATE INDEX idx_order_items_website ON order_items(tenant_id, website_id, order_id);`
   - `CREATE INDEX idx_product_variants_website ON product_variants(tenant_id, website_id, product_id);`
2. **Chỉ mục định tuyến tên miền siêu tốc:**
   - `CREATE UNIQUE INDEX idx_domains_fqdn ON domains(domain_name);`
3. **Chỉ mục tìm kiếm JSONB (GIN Indexing):**
   - `CREATE INDEX idx_page_sections_props ON page_sections USING gin(props_data);`
   - `CREATE INDEX idx_website_settings_custom ON website_settings USING gin(custom_css);`

---

## 10. Kết luận
Từ điển dữ liệu trên chuẩn hóa toàn diện 100% 18 bảng Tenant/Website Scope và các bảng liên quan của BestSell V2, đảm bảo tính chặt chẽ về mặt kiểu dữ liệu và sẵn sàng chuyển giao khi bước vào giai đoạn lập trình.
