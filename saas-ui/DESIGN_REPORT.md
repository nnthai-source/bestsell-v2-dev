# HỒ SƠ THIẾT KẾ GIAO DIỆN SAAS ĐA TRANG BESTSELL – ALL IN ONE
**Dự án:** BestSell – All in One (`bestsell.vn`)  
**Vị trí gói giao diện xem trước:** `/v2/saas-ui/index.html`  
**Chuẩn thiết kế:** Theme A – Precision Zinc (`BS-V2-DES-APP-01`) cho toàn bộ hệ thống SaaS & Admin; bản sắc riêng cho từng Website Demo ngành nghề.  
**Nguyên tắc bảo toàn:** Giữ nguyên 100% BestSell V1 (`index.php`, `store-admin/`, `master-admin/`, `api/`) và Prototype 2.4.2 (`v2/prototype/`, `v2/deliveries/`). Không kết nối thanh toán thật, không gọi API LLM thật, không tự tạo đánh giá hoặc khách hàng giả.

---

## 1. Sơ đồ Website Đa Trang (Multi-Page Sitemap)

```mermaid
flowchart TD
    Home["1. Trang chủ BestSell (index.html)"] --> Platform["2. Nền tảng & AI Workbench (platform.html)"]
    Home --> Builder["3. AI Website Builder & Studio (builder.html)"]
    Home --> Templates["4. Thư viện Mẫu & 5 Demo (templates.html)"]
    Home --> Showcase["5. Khách hàng & Dự án thực tế (showcase.html)"]
    Home --> Pricing["6. Bảng giá & AI Credits (pricing.html)"]
    Home --> Support["7. Hướng dẫn & Hỗ trợ (support.html)"]
    Home --> Auth["8. Đăng nhập / Onboarding (auth.html)"]

    Auth --> TenantAdmin["10. Tenant Admin Dashboard (tenant-admin.html)"]
    Auth --> PlatformAdmin["9. Platform Admin Dashboard (platform-admin.html)"]
    Auth --> Account["8b. Tài khoản & Bảo mật (account.html)"]

    TenantAdmin --> Builder
    TenantAdmin --> Commerce["11. Sản phẩm, Kho & Đơn hàng (commerce.html)"]
    TenantAdmin --> Billing["12. AI Credits & Thanh toán (billing.html)"]
    TenantAdmin --> Account

    Templates --> Demo1["Demo 1: Thương mại Điện tử (demos/ecommerce/index.html)"]
    Templates --> Demo2["Demo 2: Website Doanh nghiệp (demos/corporate/index.html)"]
    Templates --> Demo3["Demo 3: Landing Page Bán hàng (demos/landing-sales/index.html)"]
    Templates --> Demo4["Demo 4: Website Bất động sản (demos/real-estate/index.html)"]
    Templates --> Demo5["Demo 5: Công nghệ Thông tin (demos/it-tech/index.html)"]
```

---

## 2. Danh sách Màn hình & Chức năng

| STT | Màn hình | Tệp tin | Vai trò & Chức năng chính |
| :---: | :--- | :--- | :--- |
| 1 | Trang chủ BestSell | `index.html` | Hub điều hướng đa trang, AI Prompt Launchpad, lưới 9 năng lực AI, cổng 5 Demo độc lập, trưng bày dự án SDVICO thực tế V1. |
| 2 | Giới thiệu Nền tảng & AI Workbench | `platform.html` | Thử nghiệm tương tác 6 công cụ AI (Copywriter, SEO, Vision Tagging, Dịch đa ngôn ngữ, CSKH, Phân tích) và Bảng phân loại trạng thái kỹ thuật. |
| 3 | AI Website Builder & Visual Studio | `builder.html` | AI Prompt dựng cấu trúc trang, cây Layers & chuyển trang con, 12 nhóm khối chuẩn, AI Co-Pilot, Props Drawer, xem trước 1440/768/390px. |
| 4 | Thư viện Mẫu & 5 Demo | `templates.html` | Tìm kiếm & lọc theo ngành nghề/phong cách, liên kết mở 5 website demo độc lập hoặc đưa vào AI Builder. |
| 5 | Khách hàng Tiêu biểu & Dự án Thực tế | `showcase.html` | Công bố dự án thực tế `SDVICO (thao-rita.bestsell.vn)` từ mã nguồn V1; các ô Case Study trống gắn nhãn chờ dữ liệu xác thực. |
| 6 | Bảng giá, Gói Dịch vụ & AI Credits | `pricing.html` | Khung 3 gói Starter/Pro/Enterprise (tham chiếu chờ duyệt), gói Top-up AI Credits riêng, nguyên tắc tiền mua hàng về TK cửa hàng, công cụ ước tính Credits. |
| 7 | Hướng dẫn, Tài liệu & Hỗ trợ | `support.html` | 5 chuyên đề hướng dẫn tương tác, tra cứu FAQ và biểu mẫu gửi Ticket hỗ trợ lưu cục bộ. |
| 8 | Đăng nhập, Đăng ký & Onboarding | `auth.html` | Đăng nhập nhanh theo vai trò (Role Preview), Onboarding 3 bước kèm kiểm tra Subdomain `*.bestsell.vn`, khôi phục mật khẩu. |
| 9 | Tài khoản, Ngôn ngữ & Bảo mật | `account.html` | Hồ sơ người dùng, chuyển ngôn ngữ VI/EN & kiến trúc mở rộng, bật/tắt 2FA (mô phỏng), đồng bộ kiến trúc Mobile App tokens. |
| 10 | Platform Admin Dashboard | `platform-admin.html` | Tách biệt hoàn toàn cấp quản trị sàn: Quản lý Tenants, Giám sát AI Credits & Chi phí AI, Gói dịch vụ & doanh thu SaaS, Duyệt kho mẫu & RLS Readiness. |
| 11 | Tenant Admin Dashboard | `tenant-admin.html` | Bộ chuyển đổi RBAC 8 vai trò thực tế, quản lý đa website/tên miền SSL, bảng đa landing page CRO, 8 module iOS switch, nhân sự RBAC, cấu hình TK ngân hàng nhận tiền riêng của shop. |
| 12 | Sản phẩm, Biến thể, Tồn kho & Đơn hàng | `commerce.html` | Danh mục sản phẩm kèm ma trận biến thể SKU, AI phân loại ảnh/SEO, điều chỉnh tồn kho nhanh, quy trình trạng thái đơn hàng & kiểm tra dòng tiền trực tiếp cửa hàng. |
| 13 | AI Credits, Thuê bao & Thanh toán | `billing.html` | Hiển thị tách biệt **Ví Plan AI Credits** (theo gói) và **Ví Top-up AI Credits** (mua thêm), mô phỏng tiêu hao ưu tiên trừ ví gói trước, bảng hạn mức và lịch sử hóa đơn SaaS. |

---

## 3. Năm Website Demo Độc Lập

1. **Thương mại điện tử — Mộc Vị Farm & Pantry** (`demos/ecommerce/index.html`): 5 trang nội bộ, chọn biến thể SKU dung tích/combo, giỏ hàng trượt và checkout trực tiếp về tài khoản cửa hàng.
2. **Website doanh nghiệp — Việt An Logistics** (`demos/corporate/index.html`): 6 trang B2B, chuyển tab giải pháp theo ngành, chọn chi nhánh văn phòng, biểu mẫu mời thầu RFP.
3. **Landing page bán hàng — AuraSleep Ergonomic Pillow** (`demos/landing-sales/index.html`): Bố cục CRO tập trung chuyển đổi, đồng hồ đếm ngược, chọn combo tự tính giá, biểu mẫu đặt nhanh và thanh CTA cố định mobile.
4. **Bất động sản — The Horizon Riverside** (`demos/real-estate/index.html`): 5 trang chuyên biệt, lọc BĐS theo loại hình/hướng/giá, đổi mặt bằng căn hộ, công cụ tính khoản vay hàng tháng và đặt lịch xem nhà.
5. **Công nghệ thông tin — NovaCloud Platform** (`demos/it-tech/index.html`): 6 trang kỹ thuật, tài liệu API (cURL/TypeScript/Python/JSON), ước tính chi phí node SLA, lọc changelog và đặt lịch demo kỹ thuật.
