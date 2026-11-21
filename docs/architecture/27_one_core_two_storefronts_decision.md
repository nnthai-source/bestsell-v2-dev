# QUYẾT ĐỊNH KIẾN TRÚC: 1 LÕI KỸ THUẬT — 2 MẶT TIỀN SẢN PHẨM
**Mã tài liệu:** BS-V2-ADR-27 (Bản cập nhật 27.1 – đã đối chiếu với Codex)  
**Ngày chốt:** 20/11/2026  
**Người phê duyệt:** Chủ dự án BestSell.vn  
**Trạng thái:** ĐÃ CHỐT (APPROVED)

---

## 1. Quyết định cốt lõi
BestSell V2 vận hành theo mô hình **"1 Lõi Kỹ Thuật Dùng Chung (`BestSell Core`) — 2 Mặt Tiền Sản Phẩm Chuyên Biệt"** để tránh nhân đôi chi phí bảo trì hạ tầng, đồng thời giữ trải nghiệm quản trị nhẹ, sắc nét và đúng ngôn ngữ từng nhóm khách hàng.

---

## 2. Tầng Dưới — 1 Lõi Kỹ Thuật Duy Nhất (`BestSell Core`)

### 2.1. Định tuyến, Tên miền & Bootstrap trang Public
- **Định tuyến bất biến:** ánh xạ `(host, slug) -> site_id` ổn định. Mọi liên kết dữ liệu dùng `site_id` / `project_id` bất biến; `slug` chỉ phục vụ định tuyến public.
- **Route hệ thống được khóa (reserved routes):** `bds`, `admin`, `api`, `builder`, `templates`, `pricing`, `auth`, `assets`, `saas-ui`, `v2` không được dùng làm `slug` của tenant/site.
- **3 cấp URL cùng 1 `site_id`:**
  1. Mặc định xuất bản tức thì: Subdirectory `https://<domain>/<slug>`.
  2. Nâng cấp Subdomain: `https://<slug>.<domain>` (khi bật Wildcard DNS/SSL).
  3. Nâng cấp Tên miền riêng: `custom_domain` & trạng thái SSL thuộc tầng **Site** (không lưu riêng trong `re_projects`).
- **Tài nguyên tĩnh & Bootstrap:**
  - Template mới dùng đường dẫn `/assets/...` hoặc URL tuyệt đối do Core cấp; giữ alias `/saas-ui/assets/...` làm cầu tương thích cho các mẫu cũ.
  - Worker resolve `(host, path)` **một lần duy nhất** và nhúng sẵn **bootstrap JSON đã escape an toàn** vào HTML, **chỉ chứa ngữ cảnh công khai cần thiết + URL dữ liệu bản đã xuất bản** (không để lộ trường nội bộ, không phát sinh thêm lượt gọi resolve riêng).

### 2.2. Định danh Quản trị, Phân quyền & Bảo mật
- **Khóa định danh quản trị:** toàn bộ API quản trị sử dụng **`project_id` bất biến**; backend xác minh `tenant_id`, `membership` và quyền trực tiếp từ phiên đăng nhập. Giữ API theo `slug` hiện hành trên bản `8099` làm cầu tương thích chuyển tiếp.
- **Quan hệ sở hữu:** `1 Tenant -> N Sites`, dùng chung gói thuê bao, AI Credits, lưu trữ media (tách Object Storage/CDN khi lên production), cấu hình Ads Tracking (`Facebook Pixel / Google Tag / Zalo Pixel`) và thông báo Zalo/Email.
- **Chính sách quyền theo phạm vi (Policy Backend):**
  - Mọi `Deal` bắt buộc có `tenant_id` + `project_id` (FK ổn định) và `assigned_user_id` là người phụ trách.
  - `Owner / Manager` xem và phân bổ theo phạm vi quản lý (bao gồm cả pool Lead mới chưa gán `assigned_user_id IS NULL`).
  - `Sale` chỉ xem và xử lý các Deal được giao (`assigned_user_id = current_user.id`). UI chỉ hiển thị theo vai trò, quyền thật chốt 100% ở backend.

### 2.3. 4 Động cơ Giao dịch Gốc (Shared Core Engines)
Mọi ngành mới chỉ ánh xạ vào **4 động cơ lõi** (mở rộng thuộc tính qua `attributes_json`, không sinh hệ thống bảng/CRM rời rạc theo từng ngành lẻ):
1. **Order Engine:** Bán lẻ, giỏ hàng, thanh toán/COD, giao hàng.
2. **Deal & Quote Engine:** Thu Lead → tạo Deal, **Báo giá có phiên bản (`quote_version`)**, thương lượng và theo dõi phễu chốt.
3. **Booking Engine:** Đặt lịch theo khung giờ có **trạng thái độc lập** (`BOOKED / RESCHEDULED / COMPLETED / CANCELLED / NO_SHOW`), tách rời khỏi trạng thái Deal (hỗ trợ trường hợp khách đặt lịch trước khi báo giá hoặc hủy/dời lịch mà Deal vẫn mở).
4. **Enrollment / Subscription Engine:** Ghi danh khóa học, thẻ thành viên, gói định kỳ.

*(Quotes và Bookings thuộc Engine dùng chung của Core; extension đặc thù BĐS chỉ bổ sung khi thật sự phát sinh nhu cầu.)*

---

## 3. Tầng Trên — 2 Mặt Tiền Sản Phẩm Độc Lập

1. **Mặt tiền 1 — `BestSell.vn` (Bán hàng & Dịch vụ phổ thông):**
   - Nhóm ngành: Bán lẻ E-Commerce, Landing bán hàng nhanh, Doanh nghiệp dịch vụ & Đặt lịch (Spa, Nha khoa, F&B).
   - Giữ nguyên toàn bộ lõi & luồng E-Commerce hiện có (`8097` SQLite), không trộn menu/tính năng BĐS.

2. **Mặt tiền 2 — Phân hệ Chuyên Bất Động Sản (`bestsell.vn/bds` hoặc `bds.bestsell.vn` → sẵn sàng gắn tên miền riêng cho BĐS khi mở rộng):**
   - Nhóm ngành: Chung cư/Căn hộ, Khu đô thị/Nhà phố–Biệt thự, Đất nền/Shophouse, BĐS Nghỉ dưỡng (1 mẫu đa năng chạy 100+ dự án: 4 Preset, 6 bảng màu, bật/tắt 10 khối, tính vay ngân hàng).
   - **Ranh giới nghiệp vụ & pháp lý BĐS:**
     - **Không** dùng giỏ hàng thu tiền mua nhà trả trước / giao hàng.
     - Trạng thái **`RESERVED`** chỉ là **ghi nhận nội bộ trên CRM** (không nhận tiền, không thu hộ và không xác nhận giao dịch pháp lý thay Chủ đầu tư/Sàn).

---

## 4. Lộ trình tiến hóa từ hiện trạng `8099` (Additive-only, không làm lại)
- **Giữ nguyên dữ liệu & luồng server đã có trên `8099`:** tiếp tục dùng `re_projects` và `re_leads` trên SQLite cùng các luồng server đã nối (`draft / publish / lead / status`), không mở hệ thống CRM song song.
- **Việc cần làm tiếp theo:**
  1. Chuẩn hóa sang **ID ổn định (`site_id`, `project_id`)** và giữ cầu tương thích theo `slug` trên `8099`.
  2. Chuyển nốt phần **danh mục mẫu/demo và thao tác tạo/nhân bản dự án** từ `localStorage` sang nguồn dữ liệu chuẩn từ server.
  3. Ánh xạ dần `re_leads -> Deal` (gắn `tenant_id`, `project_id`, `assigned_user_id`), rồi mở tiếp **Quotes (có phiên bản)** và **Bookings (trạng thái độc lập)** từ Engine dùng chung.
- **Tuyến riêng `Izumi City`:** tiếp tục giữ nguyên là mẫu độc lập, chưa chuyển dữ liệu cho tới khi chủ dự án duyệt.
