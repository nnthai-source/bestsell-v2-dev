# BIÊN BẢN PHÊ DUYỆT THIẾT KẾ CHÍNH THỨC (OFFICIAL DESIGN APPROVAL RECORD)
**Dự án:** BestSell V2 – Nền tảng E-commerce & Multi-landing Page SaaS  
**Mã tài liệu:** BS-V2-DES-APP-01  
**Ngày phê duyệt:** 12/11/2026  
**Chủ đầu tư / Quyết định:** Phê duyệt chính thức bởi Ban điều hành BestSell  
**Trạng thái hồ sơ:** ĐÃ PHÊ DUYỆT CHÍNH THỨC (OFFICIALLY APPROVED)  

---

## 1. Quyết định thiết kế chính thức (Design System Decision)

Chủ đầu tư chính thức phê duyệt phương án thiết kế cho toàn bộ hệ thống BestSell V2:

- **Hệ thống thiết kế chính thức (Official Design System):** **Theme A – Precision Zinc**.
- **Vai trò Theme A:** Theme mặc định và chuẩn thiết kế chính thức trên toàn bộ giao diện quản trị và công cụ dựng trang của BestSell V2.
- **Trạng thái Theme B – Corporate Indigo:** Được lưu giữ lại làm phương án màu sắc tham khảo nội bộ và tùy chọn thứ cấp; không sử dụng làm Theme mặc định của nền tảng.
- **Triết lý và phong cách chủ đạo:** Modern Premium SaaS, Minimal, Clean, Professional.
- **Tinh thần thiết kế định hướng:** Tiếp thu tinh thần thẩm mỹ cao cấp, tập trung vào nội dung, phân cấp thông tin rõ ràng và kiểu chữ tinh tế từ Linear, Vercel, Stripe và Shopify; tuyệt đối không sao chép giao diện trực tiếp.

---

## 2. Khóa thông số Design Tokens (Locked Design Tokens)

Bộ Design Tokens của Theme A – Precision Zinc chính thức được khóa làm quy chuẩn kỹ thuật bắt buộc cho toàn bộ đội ngũ phát triển và thiết kế:

### 2.1. Bảng màu chuẩn (Color Tokens)
| Tên Token | Giá trị Hex / Biểu thức | Vai trò và phạm vi áp dụng |
| :--- | :---: | :--- |
| `--text-primary` | `#09090b` | Màu chữ chính, tiêu đề, nhãn quan trọng (Zinc 950) |
| `--text-secondary` | `#52525b` | Màu chữ phụ, mô tả, nhãn phụ (Zinc 600) |
| `--text-muted` | `#71717a` | Chữ mờ, placeholder, thời gian (Zinc 500) |
| `--bg-canvas` | `#f8fafc` | Nền canvas ứng dụng, vùng đệm ngoài (Slate 50) |
| `--bg-surface` | `#ffffff` | Nền thẻ (cards), thanh điều hướng, modals, drawers |
| `--bg-subtle` | `#f4f4f5` | Nền khối phụ, hàng bảng xen kẽ, thanh tìm kiếm |
| `--border-color` | `#e2e8f0` | Đường viền ngăn cách, viền thẻ, viền bảng |
| `--primary-accent` | `#2563eb` | Màu nhấn hành động chính (Accent Blue), nút CTA |
| `--primary-hover` | `#1d4ed8` | Trạng thái hover của nút bấm chính và liên kết |
| `--primary-subtle` | `#eff6ff` | Nền mềm cho badge active, highlight dòng chọn |

### 2.2. Quy tắc thẩm mỹ bắt buộc (Aesthetic Guardrails)
- **Quy chuẩn văn bản:** Sử dụng Sentence case cho toàn bộ tiêu đề, nhãn, nút bấm và badge; không dùng Title Case.
- **Kiểm soát màu sắc:** Nghiêm cấm tự ý bổ sung các màu sắc lòe loẹt, dải chuyển màu (gradient) tùy tiện, hoặc các hiệu ứng đổ bóng/trang trí ngoài Design System đã được phê duyệt.
- **Cơ chế Typography:** Áp dụng Native System UI Font Stack (`-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, `sans-serif`) kết hợp `local('Inter')` và `local('JetBrains Mono')`, đảm bảo tốc độ nạp 0ms và độ nét tuyệt đối trên mọi nền tảng hệ điều hành.

---

## 3. Phạm vi áp dụng hệ thống thiết kế (Scope of Application)

Design System Theme A – Precision Zinc là quy chuẩn chung áp dụng xuyên suốt cho các phân hệ:

1. **Super Admin Dashboard:** Kho mẫu website trung tâm (Template Library), quản trị hệ thống, quản lý tài nguyên.
2. **Tenant Admin:** Bảng điều khiển quản trị dành cho chủ cửa hàng/doanh nghiệp.
3. **Website Builder / Template Studio:** Trình biên tập khối trực quan, thanh công cụ, Drawer cấu hình thuộc tính, danh sách Layers.
4. **Section Blocks Library:** Thư viện 12 nhóm khối giao diện chuẩn hóa (Hero, Header, Features, E-commerce, Pricing, v.v.).
5. **Customer Template Store:** Cổng khám phá mẫu dành cho khách hàng với thanh tìm kiếm ngữ nghĩa và bộ lọc ngành hàng.
6. **Customer Multi-landing Page & Module Store:** Bảng quản trị đa chiến dịch, công tắc bật/tắt module iOS và theo dõi hạn mức.
7. **Toàn bộ các kích thước thiết bị:** Tương thích và đồng bộ hoàn hảo trên Desktop (1440px), Tablet (768px) và Mobile (390px).

### Lưu ý quan trọng về Website khách hàng (Customer Sites Distinction):
- Website đích của khách hàng (Storefront/Landing page bán lẻ) **vẫn có thể tùy chỉnh màu sắc, bộ phông chữ và phong cách** theo thiết kế riêng của từng Template hoặc Design Style được cấu hình cho phép.
- Hệ thống **không áp đặt màu giao diện quản trị BestSell lên toàn bộ website bán hàng của khách lẻ**, đảm bảo khách hàng giữ trọn bản sắc thương hiệu riêng của họ.

---

## 4. Hồ sơ lưu trữ và bảo toàn phiên bản bàn giao (Delivery Artifacts)

Phiên bản thiết kế nguyên mẫu đã được kiểm định độc lập hoàn chỉnh và lưu trữ nguyên vẹn:

- **Gói nguyên mẫu chuẩn được phê duyệt:**
  - Thư mục nguồn: `/v2/deliveries/BestSell_V2_Prototype_Delivery_2.4.2/`
  - Tệp nén bàn giao độc lập: `/v2/deliveries/BestSell_V2_Prototype_Delivery_2.4.2.zip` (Dung lượng: 5.29 MB)
  - Tệp chạy trực tiếp: `/v2/deliveries/BestSell_V2_Prototype_Delivery_2.4.2/index.html` (100% Offline, Zero external network calls)
- **Bộ báo cáo kỹ thuật đồng bộ đi kèm trong gói 2.4.2:**
  - `reports/technical_audit_report.md`: Báo cáo kiểm tra kỹ thuật và đối chiếu 11 ảnh chụp kiểm định.
  - `reports/feature_test_report.md`: Báo cáo chi tiết 6 nhóm tính năng đã kiểm thử tại runtime.
  - `reports/prototype_limitations_report.md`: Báo cáo minh bạch các giới hạn lưu trữ LocalStorage, mô phỏng AI và giỏ hàng.
  - `ASSET_SOURCES.md`: Minh bạch nguồn gốc và giấy phép của 18 hình ảnh Unsplash và thư viện FontAwesome Free.
- **Bảo toàn lịch sử phát triển:** Toàn bộ các phiên bản 2.2, 2.3, 2.4 và 2.4.1 trước đó được giữ nguyên vẹn 100% trong thư mục `v2/deliveries/`.

---

## 5. Xác nhận trạng thái dự án (Project Status Confirmation)

- [x] Hoàn thành phân tích và cải tiến Design System.
- [x] Hoàn thành đồng bộ và kiểm thử độc lập Offline trên 5 màn hình SaaS.
- [x] Chủ đầu tư chính thức phê duyệt Theme A – Precision Zinc.
- [x] Khóa thông số Design Tokens và quy chuẩn thiết kế.
- [x] Lập và lưu trữ Biên bản phê duyệt thiết kế chính thức.
- [ ] **Chưa chuyển sang lập trình:** Chưa tạo cơ sở dữ liệu (Database/ERD), chưa viết mã nguồn backend, chưa triển khai production, và tuyệt đối không can thiệp vào BestSell V1 đang vận hành.

---
*Biên bản này được lập thành văn bản lưu trữ chính thức của dự án BestSell V2, làm căn cứ định chuẩn thiết kế cho các giai đoạn triển khai kỹ thuật tiếp theo.*
