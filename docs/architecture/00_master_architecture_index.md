# HỒ SƠ THIẾT KẾ KIẾN TRÚC KỸ THUẬT SAAS BESTSELL V2 (MASTER ARCHITECTURE DOSSIER)
**Dự án:** BestSell V2 – Nền tảng E-commerce & Multi-landing Page SaaS  
**Mã hồ sơ:** BS-V2-ARCH-MASTER  
**Ngày lập:** 12/11/2026  
**Hệ thống thiết kế chuẩn hóa:** Theme A – Precision Zinc  
**Phiên bản nguyên mẫu cơ sở:** Prototype Delivery 2.4.2  
**Trạng thái:** DỰ THẢO HOÀN CHỈNH TRÌNH DUYỆT (PENDING INVESTOR APPROVAL)  

---

## 1. Tóm tắt điều hành (Executive Summary)

Sau khi Ban điều hành BestSell chính thức phê duyệt Design System **Theme A – Precision Zinc** và gói nguyên mẫu **Prototype Delivery 2.4.2**, toàn bộ yêu cầu kiến trúc kỹ thuật đã được chuyển hóa thành **Bộ 10 hồ sơ thiết kế kiến trúc chuẩn mực (10 Architecture Specifications)**.

Hồ sơ này thiết kế nền tảng BestSell V2 theo mô hình **All-in-One Multi-tenant Website Builder & E-commerce SaaS**:
1. **Phục vụ đa người thuê (Multi-tenancy):** Quản lý tập trung hàng chục nghìn doanh nghiệp trên cùng một hạ tầng tối ưu chi phí nhưng cô lập dữ liệu tuyệt đối qua cơ chế 3 lớp (Middleware Guard, ORM Auto-Filter và PostgreSQL Row-Level Security).
2. **Cấu trúc linh hoạt:** Một tài khoản (Account) có thể quản trị nhiều tổ chức (Tenant); một tổ chức có thể quản lý một hoặc nhiều Website; mỗi website có thể kết hợp đa mục đích (Website doanh nghiệp, Gian hàng E-commerce, Đa Landing Page chạy Ads, Tin tức và Đặt lịch).
3. **Hiệu năng biên mạng (Edge Delivery):** Tách bạch hoàn toàn giữa Tầng hiển thị Storefront phục vụ khách mua hàng (Next.js SSG/ISR + Cloudflare CDN, tốc độ < 1s) và Tầng quản trị Admin Dashboard / Template Studio (Theme A – Precision Zinc, giao diện Sentence case).
4. **Hạ tầng Tên miền tự động:** Hỗ trợ cả Subdomain hệ thống (`*.bestsell.vn`) và Custom Domain riêng của khách hàng qua Cloudflare for SaaS với khả năng cấp phát SSL/TLS tự động miễn phí trong vài giây.
5. **Gian hàng Module cắm ghép:** Lõi hệ thống gọn nhẹ (Lean Core); 8 nghiệp vụ chuyên biệt (E-commerce, Multi-Landing Page CRO, Flash Sale, Lead CRM, Blog, Booking, Multi-lang, Live Chat) được đóng gói thành các module bật/tắt linh hoạt bằng công tắc iOS Switch.

---

## 2. Mục lục danh mục 10 tài liệu kiến trúc kỹ thuật

Dưới đây là liên kết truy cập trực tiếp đến toàn bộ 10 hồ sơ kiến trúc chi tiết trong thư mục `v2/docs/architecture/`:

| STT | Mã tài liệu | Tên tài liệu kiến trúc | Trọng tâm nội dung kỹ thuật | Liên kết tệp tin |
| :---: | :---: | :--- | :--- | :---: |
| **01** | `BS-V2-ARCH-01` | **Architecture Overview** | Kiến trúc phân tầng (Client, Edge, App, Gateway, Services, Storage), so sánh lựa chọn công nghệ và luồng xử lý End-to-End. | [01_architecture_overview.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/01_architecture_overview.md) |
| **02** | `BS-V2-ARCH-02` | **Multi-tenant Architecture** | So sánh 3 mô hình Đa người thuê, cấu trúc phân cấp Account - Tenant - Website - User, định tuyến subdomain & custom domain. | [02_multitenant_architecture.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/02_multitenant_architecture.md) |
| **03** | `BS-V2-ARCH-03` | **Database ERD** | Sơ đồ thực thể quan hệ hoàn chỉnh (Mermaid ERD) cho 7 nhóm bảng: Tenancy, Website, Template, Pages/Sections, Ads, Commerce, Billing. | [03_database_erd.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/03_database_erd.md) |
| **04** | `BS-V2-ARCH-04` | **Data Dictionary** | Từ điển dữ liệu chuẩn hóa chi tiết từng cột, kiểu dữ liệu PostgreSQL, ràng buộc khóa chính/ngoại, chỉ mục B-Tree và GIN. | [04_data_dictionary.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/04_data_dictionary.md) |
| **05** | `BS-V2-ARCH-05` | **Role & Permission Matrix** | Ma trận phân quyền RBAC đa cấp giữa Super Admin nền tảng và 6 vai trò trong tổ chức người thuê (Owner, Admin, Manager, Editor, Marketer, Analyst). | [05_role_permission_matrix.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/05_role_permission_matrix.md) |
| **06** | `BS-V2-ARCH-06` | **Module Architecture** | Kiến trúc lõi gọn nhẹ (Lean Core), đặc tả 8 module chuẩn của Bảng điều khiển (Screen 5), vòng đời module và cơ chế tiêm giao diện (UI Slots). | [06_module_architecture.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/06_module_architecture.md) |
| **07** | `BS-V2-ARCH-07` | **API Architecture** | Phân vùng 4 nhóm API (Storefront, Tenant Admin, Super Admin, Webhook), chuẩn hóa JSON response và sơ đồ luồng xuất bản/chuyển đổi. | [07_api_architecture.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/07_api_architecture.md) |
| **08** | `BS-V2-ARCH-08` | **Subscription & Billing Architecture** | Khung tham chiếu kỹ thuật 3 gói (Starter, Pro, Enterprise), động cơ đo lường hạn mức (Quota Engine), máy trạng thái thuê bao và cổng VietQR. | [08_subscription_billing_architecture.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/08_subscription_billing_architecture.md) |
| **09** | `BS-V2-ARCH-09` | **Security & Data Isolation Design** | Thiết kế an toàn đa lớp: PostgreSQL RLS policies mẫu, xác thực JWT/Argon2id, quản lý SSL tự động và chiến lược sao lưu PITR. | [09_security_data_isolation_design.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/09_security_data_isolation_design.md) |
| **10** | `BS-V2-ARCH-10` | **Technical Roadmap** | Lộ trình kỹ thuật 7 giai đoạn triển khai từ Kiến trúc (GĐ 2) qua Hạ tầng (GĐ 3), Studio (GĐ 4), Commerce (GĐ 6) đến Production (GĐ 9). | [10_technical_roadmap.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/10_technical_roadmap.md) |
| **11** | `BS-V2-ARCH-11` | **Architecture Review for Approval** | Báo cáo đánh giá kiến trúc trình phê duyệt Giai đoạn 2. | [11_architecture_review_for_approval.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/11_architecture_review_for_approval.md) |
| **12** | `BS-V2-ARCH-12` | **Business Architecture Validation** | Xác thực mô hình kinh doanh SaaS và kiến trúc dòng tiền. | [12_business_architecture_validation.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/12_business_architecture_validation.md) |
| **13** | `BS-V2-ARCH-13` | **Architecture Consistency Review** | Đánh giá tính nhất quán kiến trúc và hoàn thiện mô hình Website Scope. | [13_architecture_consistency_review.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/13_architecture_consistency_review.md) |
| **14** | `BS-V2-ARCH-14` | **Final Security RLS Review** | Đánh giá độc lập về an ninh Row-Level Security đa tầng. | [14_final_security_rls_review.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/14_final_security_rls_review.md) |
| **15** | `BS-V2-ARCH-15` | **Final Architecture Security Signoff** | Hồ sơ nghiệm thu an ninh kiến trúc Giai đoạn 2. | [15_final_architecture_security_signoff.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/15_final_architecture_security_signoff.md) |
| **16** | `BS-V2-ARCH-16` | **Security Signoff Corrections (v15.1)** | Hiệu chỉnh kỹ thuật RLS Permissive và Restrictive. | [16_security_signoff_corrections.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/16_security_signoff_corrections.md) |
| **17** | `BS-V2-ARCH-17` | **Final Security Technical Corrections (v15.2)** | Hiệu chỉnh thu hẹp Dynamic Purge và đồng bộ 18 bảng. | [17_final_security_technical_corrections.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/17_final_security_technical_corrections.md) |
| **18** | `BS-V2-ARCH-18` | **Definitive Security and Database Corrections (v15.3)** | Hoàn thiện Rollback Snapshot và đồng bộ ERD/Data Dictionary. | [18_definitive_security_and_database_corrections.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/18_definitive_security_and_database_corrections.md) |
| **19** | `BS-V2-ARCH-19` | **Definitive Security and Consistency Corrections (v15.4)** | Chuẩn hóa 14 bảng Global Catalog và phân loại dữ liệu. | [19_definitive_security_and_consistency_corrections.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/19_definitive_security_and_consistency_corrections.md) |
| **20** | `BS-V2-ARCH-20` | **Definitive Security Corrections (v15.5)** | Tách biệt Table Owner và hoàn thiện SQL RLS cho 18 bảng. | [20_definitive_security_and_consistency_corrections_v15_5.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/20_definitive_security_and_consistency_corrections_v15_5.md) |
| **21** | `BS-V2-ARCH-21` | **Definitive Security Corrections (v15.6)** | Xử lý quyền xóa customers và chuẩn hóa test runner. | [21_definitive_security_and_consistency_corrections_v15_6.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/21_definitive_security_and_consistency_corrections_v15_6.md) |
| **22** | `BS-V2-ARCH-22` | **Independent Security Review Corrections (v15.7)** | Tiếp thu đánh giá ChatGPT: Safe UUID, DDL executor, Isolation test. | [22_definitive_security_and_consistency_corrections_v15_7.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/22_definitive_security_and_consistency_corrections_v15_7.md) |
| **23** | `BS-V2-ARCH-23` | **Database Constraints Specification (v15.8.2)** | Đặc tả ma trận 22 ràng buộc toàn vẹn cơ sở dữ liệu (BR, VC, IC) và phân định quyền BR-CUST-001. | [23_database_constraints_specification_v15_8.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/23_database_constraints_specification_v15_8.md) |
| **24** | `BS-V2-ARCH-24` | **Corrective Review Report (v15.8.2)** | Báo cáo đối chiếu và hiệu chỉnh kỹ thuật 15.8.1 -> 15.8.2, giải quyết Table Owner SECURITY INVOKER, Change Capture Rollback, Anti-GUC HMAC và BR-CUST-001. | [24_v15_8_2_corrective_review_report.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/24_v15_8_2_corrective_review_report.md) |
| **25** | `BS-V2-ARCH-25` | **Audit & Defect Register (v15.8.3)** | Báo cáo rà soát toàn diện, kiểm kê, đối chiếu chéo và Bảng ghi nhận 15 lỗi kỹ thuật & bảo mật chuẩn hóa 11 trường (Bước 1: Audit). | [25_bs_v2_arch_15_8_3_audit_report.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/25_bs_v2_arch_15_8_3_audit_report.md) |
| **26** | `BS-V2-ARCH-26` | **Approved Security & Technical Design (v15.8.3 - Step 2 Rev 6.2.2.3)** | Đặc tả chi tiết thiết kế kiến trúc bảo mật hiệu chỉnh tính toàn vẹn hồ sơ cuối cùng: Tương thích Connection Pooler (cấm PgBouncer Transaction Pooling cho Session Lock), Chuẩn hóa 3 trường hợp SQLSTATE 55P03, và Khôi phục đầy đủ Thiết kế Watchdog PL/pgSQL kết hợp Bảng ma trận 6 trạng thái kỹ thuật. | [26_bs_v2_arch_15_8_3_step2_security_design.md](file:///E:/PROJECTS/bestsell.vn/v2/docs/architecture/26_bs_v2_arch_15_8_3_step2_security_design.md) |

---

### Danh mục Bộ Scripts Kỹ thuật (v15.8.2 - scripts/)

| Tệp tin Script | Mã tài liệu | Trọng tâm Kỹ thuật | Trạng thái Công bố |
|:---|:---|:---|:---:|
| `01_verify_table_owner.sql` | BS-V2-ARCH-15.8.2 | Chuyển sang `SECURITY INVOKER` thẩm định caller DDL, Superuser bypass, và quyền `SET ROLE`. | **STATIC CHECKED** |
| `02_safe_uuid_array.sql` | BS-V2-ARCH-15.8.2 | Hàm ép kiểu mảng UUID v1-v7 an toàn với nguyên tắc Fail-Closed (All-or-Nothing). | **STATIC CHECKED** |
| `03_all_18_tables_rls_policies.sql` | BS-V2-ARCH-15.8.2 | RLS tích hợp thẩm định chữ ký số context `is_security_context_valid()`, phân quyền 2 lớp, chống leo thang RBAC. | **STATIC CHECKED** |
| `04_multi_phase_migration_and_quarantine.sql` | BS-V2-ARCH-15.8.2 | Bảo vệ rollback bằng change capture trigger, 4 Composite FKs kiểm tra catalog, ngắt tiến trình bỏ dở qua PID. | **STATIC CHECKED** |
| `05_connection_pool_isolation_test.ts` | BS-V2-ARCH-15.8.2 | Bộ kiểm thử đa tình huống: 10 test an ninh, Composite FK test, BR-CUST-001 test (Website A1 & A2). | **DRAFTED** |
| `06_database_verified_security_context.sql` | BS-V2-ARCH-15.8.2 | Thủ tục SECURITY DEFINER ký HMAC SHA256 context chống GUC spoofing, khai báo 5 ranh giới tin cậy. | **STATIC CHECKED** |

---

## 3. Các cam kết và nguyên tắc tuân thủ nghiêm ngặt

Trong suốt quá trình thiết kế toàn bộ 10 hồ sơ kiến trúc, đội ngũ kỹ thuật cam kết tuân thủ tuyệt đối các nguyên tắc đã được đặt ra:
1. **Thiết kế trực quan thống nhất:** Tiếp tục sử dụng chuẩn Design System **Theme A – Precision Zinc** đã phê duyệt chính thức làm chuẩn mực cho toàn bộ hệ thống quản trị và công cụ dựng trang.
2. **Bảo toàn nguyên mẫu:** Gói bàn giao [BestSell_V2_Prototype_Delivery_2.4.2.zip](file:///E:/PROJECTS/bestsell.vn/v2/deliveries/BestSell_V2_Prototype_Delivery_2.4.2.zip) và các phiên bản 2.2, 2.3, 2.4, 2.4.1 được giữ nguyên trạng 100%, không bị sửa đổi.
3. **Tuyệt đối không can thiệp hệ thống cũ:** Không tác động vào BestSell V1 đang hoạt động, không can thiệp vào máy chủ hoặc website thực tế.
4. **Không tự ý quyết định thương mại:** Toàn bộ mức giá gói cước và hạn mức thương mại được đánh dấu là tham chiếu kỹ thuật và chờ quyết định phê duyệt chính thức từ chủ đầu tư.
5. **Chưa chuyển sang lập trình:** Toàn bộ công việc ở giai đoạn này hoàn toàn dừng lại ở mức **Thiết kế tài liệu và sơ đồ kỹ thuật**. Chưa tạo cơ sở dữ liệu thực tế, chưa viết mã nguồn backend, chưa triển khai production.

---

*Hồ sơ kiến trúc kỹ thuật tổng thể BestSell V2 đã hoàn thành và sẵn sàng kính trình Ban điều hành xem xét, thẩm định và phê duyệt.*
