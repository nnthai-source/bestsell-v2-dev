# KIẾN TRÚC ĐA NGƯỜI THUÊ VÀ CÔ LẬP DỮ LIỆU (MULTI-TENANT ARCHITECTURE)
**Mã tài liệu:** BS-V2-ARCH-02  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Phân tích và lựa chọn mô hình Đa người thuê (Multi-Tenancy Models Comparison)

Trong thiết kế hệ thống SaaS hiện đại, có 3 mô hình kiến trúc phân tách dữ liệu chính. Dưới đây là phân tích chi tiết để lựa chọn phương án tối ưu cho BestSell V2:

| Tiêu chí | Mô hình 1: Database-per-Tenant (Silo) | Mô hình 2: Schema-per-Tenant (Bridge) | Mô hình 3: Shared Database + Row-Level Security (Pool) - ĐỀ XUẤT |
| :--- | :--- | :--- | :--- |
| **Cơ chế hoạt động** | Mỗi khách hàng (Tenant) sở hữu một cơ sở dữ liệu vật lý riêng biệt. | Sử dụng chung 1 database, mỗi tenant sở hữu một PostgreSQL Schema riêng (`tenant_01`, `tenant_02`). | Tất cả tenant dùng chung database và chung bảng; mỗi bảng chứa cột `tenant_id` và áp dụng Row-Level Security (RLS) bản địa. |
| **Mức độ cô lập dữ liệu** | **Tuyệt đối cao nhất** (vật lý). Không có nguy cơ rò rỉ chéo. | **Cao** (logic schema). | **Rất cao** (kết hợp kiểm tra mã nguồn tầng ứng dụng + chính sách RLS tại tầng Database). |
| **Chi phí hạ tầng** | Rất tốn kém khi quy mô lên hàng nghìn khách hàng (lãng phí tài nguyên RAM, connection pool). | Tốn tài nguyên quản lý metadata, migration phức tạp khi vượt quá 1,000 tenants. | **Tối ưu chi phí tối đa**; tận dụng trọn vẹn sức mạnh pooling kết nối và indexing của PostgreSQL. |
| **Bảo trì & Migration** | Cực kỳ phức tạp (phải chạy migration lặp qua hàng nghìn database). | Khá phức tạp (phải cập nhật lần lượt từng schema). | **Đơn giản nhất**: chỉ cần chạy 1 lần migration duy nhất cho toàn bộ hệ thống. |
| **Khả năng mở rộng (Scale)** | Khó scale tự động cho gói nhỏ (Starter/Pro). Thích hợp cho khách hàng Enterprise lớn. | Giới hạn ở mức vừa phải (~1,000 - 3,000 tenants/cluster). | **Dễ dàng mở rộng**: Có thể kết hợp Partitioning theo `tenant_id` và Citus Sharding khi hệ thống đạt quy mô triệu bản ghi. |

### Khuyến nghị phương án kiến trúc cho BestSell V2:
> [!IMPORTANT]
> **Mô hình kiến trúc Hybrid đề xuất cho BestSell V2:**
> 1. **Mặc định (Default cho Starter và Pro):** Áp dụng **Mô hình 3 (Shared Database với PostgreSQL Row-Level Security)** để tối ưu chi phí vận hành, tốc độ triển khai tài khoản tức thì (Instant Provisioning trong 3 giây) và dễ bảo trì.
> 2. **Dự phòng cho khách hàng lớn (Enterprise Dedicated Provision):** Hạ tầng sẵn sàng hỗ trợ tách riêng Database vật lý cho các khách hàng doanh nghiệp quy mô lớn (Enterprise Silo) khi có yêu cầu hợp đồng đặc biệt về chủ quyền dữ liệu hoặc kiểm toán bảo mật khắt khe.

---

## 2. Cấu trúc phân cấp tài khoản, tổ chức và website (Hierarchy Model)

Mô hình phân cấp của BestSell V2 được chuẩn hóa theo quan hệ 1-N rõ ràng, cho phép một khách hàng sở hữu nhiều website với các mục đích kinh doanh khác nhau:

```mermaid
erDiagram
    ACCOUNT ||--o{ TENANT : "sở hữu / quản trị"
    ACCOUNT ||--o{ USER : "chứa thông tin cá nhân"
    TENANT ||--o{ TENANT_USER : "liên kết thành viên & quyền"
    USER ||--o{ TENANT_USER : "tham gia tổ chức"
    TENANT ||--o{ WEBSITE : "quản lý danh mục website"
    WEBSITE ||--o{ DOMAIN : "gắn tên miền (subdomain & custom)"
    WEBSITE ||--o{ PAGE : "chứa các trang & landing pages"
    WEBSITE ||--o{ WEBSITE_MODULE : "kích hoạt các module tính năng"

    ACCOUNT {
        uuid id PK
        string email UK
        string full_name
        string phone
        string status
    }

    TENANT {
        uuid id PK
        uuid owner_account_id FK
        string tenant_name
        string tenant_code UK
        string plan_tier
        string status
    }

    USER {
        uuid id PK
        uuid account_id FK
        string display_name
        string avatar_url
    }

    TENANT_USER {
        uuid id PK
        uuid tenant_id FK
        uuid user_id FK
        string role
        jsonb permissions
    }

    WEBSITE {
        uuid id PK
        uuid tenant_id FK
        string website_name
        string default_subdomain UK
        string primary_domain
        string status
    }

    DOMAIN {
        uuid id PK
        uuid website_id FK
        string domain_name UK
        string domain_type
        string ssl_status
        boolean is_primary
    }
```

### Giải thích các cấp độ quan hệ:
1. **Account (Tài khoản định danh gốc):** Đại diện cho một thể nhân hoặc pháp nhân đăng ký vào hệ thống BestSell (email, số điện thoại, mật khẩu mã hóa).
2. **Tenant (Tổ chức / Doanh nghiệp người thuê):** Là đơn vị cô lập dữ liệu cốt lõi. Một Tenant sở hữu một Gói dịch vụ (Subscription Plan), có ngân sách và hạn mức riêng. Một Account có thể tạo hoặc được mời tham gia nhiều Tenant khác nhau.
3. **Website (Cửa hàng / Trang web):** Mỗi Tenant có thể tạo 1 hoặc nhiều Website tùy theo hạn mức của gói dịch vụ:
   - Gói Starter: 1 website.
   - Gói Pro: Nhiều website (ví dụ: 3 website).
   - Gói Enterprise: Không giới hạn hoặc tùy chỉnh theo hợp đồng.
4. **Domain (Tên miền):** Mỗi Website luôn được cấp 1 Subdomain miễn phí (`[subdomain].bestsell.vn`) và có thể gắn thêm 1 hoặc nhiều Custom Domain riêng (`www.thuonghieu.com`, `shop.thuonghieu.vn`).

---

## 3. Kiến trúc phân giải tên miền (Domain Resolution & Routing Architecture)

BestSell V2 xử lý định tuyến kép cho hai loại tên miền với cơ chế tự động hóa bảo mật:

```mermaid
flowchart TD
    ClientReq["Yêu cầu truy cập từ trình duyệt"] --> DNSCheck{"Kiểm tra loại tên miền"}
    
    DNSCheck -->|"Subdomain hệ thống<br>(vd: greenfarm.bestsell.vn)"| SubdomainRoute["Định tuyến Wildcard DNS (*.bestsell.vn)"]
    DNSCheck -->|"Custom Domain riêng<br>(vd: www.greenfarm.vn)"| CustomDomainRoute["CNAME trỏ về cname.bestsell.vn"]

    SubdomainRoute --> EdgeGateway["Cloudflare for SaaS / Edge Reverse Proxy"]
    CustomDomainRoute --> EdgeGateway

    EdgeGateway --> TLSProcess{"Xác thực SSL/TLS tự động"}
    TLSProcess -->|"Chứng chỉ hợp lệ"| ContextResolver["Tenant Context Resolver Middleware"]
    TLSProcess -->|"Chưa cấp phát"| AutoSSL["Tự động phát hành SSL (Cloudflare SSL for SaaS)"]
    AutoSSL --> ContextResolver

    ContextResolver --> CacheLookup{"Kiểm tra Redis Domain Map"}
    CacheLookup -->|"Cache Hit"| InjectContext["Gắn Tenant_ID & Website_ID vào Request Context"]
    CacheLookup -->|"Cache Miss"| DBLookup["Truy vấn bảng domains trong PostgreSQL"]
    DBLookup --> SetCache["Cập nhật Redis Domain Map"]
    SetCache --> InjectContext

    InjectContext --> AppEngine["Storefront Rendering Engine (Next.js)"]
    AppEngine --> ContentResponse["Trả về HTML/Nội dung website"]
```

### Cơ chế kỹ thuật chi tiết:
- **Bộ nhớ đệm phân giải miền (Redis Domain Map):**
  - Khóa: `domain:{host_name}` (ví dụ: `domain:www.greenfarm.vn`).
  - Giá trị JSON: `{"tenant_id": "uuid-123", "website_id": "uuid-456", "status": "active"}`.
  - Thời gian truy xuất: < 1ms, loại bỏ hoàn toàn việc phải truy vấn cơ sở dữ liệu ở mỗi lượt khách hàng ghé thăm.
- **Quy trình xác minh Custom Domain (Domain Verification Flow):**
  1. Người dùng nhập tên miền tùy chỉnh tại Bảng quản trị.
  2. Hệ thống cấp bản ghi TXT xác minh sở hữu: `_bestsell-challenge.thuonghieu.vn` = `token-xyz`.
  3. Hệ thống hướng dẫn khách hàng trỏ bản ghi CNAME: `www.thuonghieu.vn` -> `cname.bestsell.vn`.
  4. Worker định kỳ quét trạng thái DNS; khi bản ghi khớp, hệ thống tự động kích hoạt chứng chỉ SSL qua Cloudflare for SaaS API và chuyển trạng thái tên miền sang `ACTIVE`.

---

## 4. Cơ chế bảo đảm an toàn dữ liệu Tenant (Data Isolation Guardrails)

Để đảm bảo tuyệt đối không có sự nhầm lẫn hoặc rò rỉ dữ liệu giữa các khách hàng, BestSell V2 áp dụng nguyên tắc **Bảo vệ ba lớp (Three-Tier Defense-in-Depth)**:

```mermaid
flowchart LR
    Req["Yêu cầu API"] --> Tier1["Lớp 1: Middleware Context<br>- Trích xuất Tenant_ID<br>- Kiểm tra quyền hợp lệ"]
    Tier1 --> Tier2["Lớp 2: Application Data Layer (ORM)<br>- Tự động gắn WHERE tenant_id = ?<br>- Chặn bypass truy vấn thủ công"]
    Tier2 --> Tier3["Lớp 3: Database Engine (PostgreSQL RLS)<br>- SET LOCAL app.current_tenant_id = ?<br>- Chính sách RLS chặn rò rỉ tại cấp độ Kernel"]
    Tier3 --> Storage[("Dữ liệu an toàn")]
```

1. **Lớp 1 (Gateway/Middleware):** Mọi request trước khi vào Controller đều phải qua Middleware xác thực. Nếu Tenant không tồn tại hoặc tài khoản bị khóa, request bị từ chối ngay lập tức với mã lỗi HTTP 403 / 401.
2. **Lớp 2 (ORM & Repository):** Tầng truy cập dữ liệu (Prisma / TypeORM / Drizzle) tự động tiêm điều kiện `tenant_id` vào mọi câu lệnh `SELECT`, `UPDATE`, `DELETE`. Lập trình viên không thể vô tình viết thiếu điều kiện `WHERE tenant_id`.
3. **Lớp 3 (PostgreSQL Row-Level Security - RLS):** 
   - Kích hoạt RLS trên toàn bộ các bảng nghiệp vụ:
     ```sql
     ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
     CREATE POLICY tenant_isolation_policy ON pages
         USING (tenant_id = current_setting('app.current_tenant_id')::uuid);
     ```
   - Ngay cả khi lập trình viên viết sai câu lệnh raw SQL, cơ sở dữ liệu PostgreSQL ở tầng kernel cũng từ chối trả về dữ liệu của tenant khác.

---

## 5. Kết luận
Mô hình Đa người thuê đề xuất trên mang lại sự cân bằng hoàn hảo giữa: **Chi phí vận hành thấp nhất**, **Thời gian triển khai nhanh nhất (3 giây/website)** và **Mức độ an toàn thông tin cao nhất theo tiêu chuẩn bảo mật ngân hàng**.
