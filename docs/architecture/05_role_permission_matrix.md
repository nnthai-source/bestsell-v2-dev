# MA TRẬN PHÂN QUYỀN VAI TRÒ HỆ THỐNG (ROLE & PERMISSION MATRIX)
**Mã tài liệu:** BS-V2-ARCH-05  
**Thuộc bộ tài liệu:** Kiến trúc kỹ thuật nền tảng SaaS BestSell V2  
**Phiên bản:** 2.0  
**Ngày lập:** 12/11/2026  
**Trạng thái:** DỰ THẢO TRÌNH DUYỆT (PENDING REVIEW)  

---

## 1. Giới thiệu và nguyên tắc thiết kế phân quyền

Hệ thống phân quyền của BestSell V2 được xây dựng theo mô hình **Phân quyền dựa trên vai trò phân cấp (Hierarchical Role-Based Access Control - RBAC)**, phân tách tuyệt đối giữa **Tầng quản trị nền tảng (Platform Super Admin)** và **Tầng quản trị người thuê (Tenant Organization)**.

### Nguyên tắc cốt lõi:
1. **Nguyên tắc đặc quyền tối thiểu (Principle of Least Privilege):** Mỗi người dùng chỉ được cấp phát các quyền vừa đủ để hoàn thành nhiệm vụ được giao.
2. **Cô lập theo phạm vi Tenant (Tenant Scoped Permissions):** Nhân sự của tổ chức A tuyệt đối không thể truy cập, tra cứu hoặc sửa đổi dữ liệu của tổ chức B, bất kể vai trò trong tổ chức đó là gì.
3. **Phân định trách nhiệm rõ ràng (Separation of Concerns):** Tách bạch giữa quyền quản lý tài chính/gói dịch vụ (Owner/Admin) với quyền vận hành kỹ thuật (Editor) và quyền chạy quảng cáo (Marketer).

---

## 2. Định nghĩa các vai trò trong hệ thống (System Roles)

### 2.1. Cấp độ Nền tảng (Platform Level)
- **Super Admin (Quản trị viên tối cao BestSell):** Quản lý toàn bộ nền tảng, tạo mới và phê duyệt Templates trong Kho mẫu, quản lý Thư viện khối chuẩn (Section Blocks), cấu hình các gói dịch vụ và xử lý sự cố cấp hệ thống.
- **Platform Support (Hỗ trợ kỹ thuật BestSell):** Hỗ trợ khách hàng, xem trạng thái tài khoản, tra cứu log hệ thống để xử lý lỗi theo ủy quyền, không có quyền xóa dữ liệu hoặc thay đổi cấu hình hạ tầng.

### 2.2. Cấp độ Doanh nghiệp / Tổ chức (Tenant Organization Level)
- **Tenant Owner (Chủ tài khoản doanh nghiệp):** Người đại diện pháp lý sở hữu tổ chức. Toàn quyền với mọi website, thanh toán hóa đơn, nâng cấp gói dịch vụ, phân quyền và xóa website/tổ chức.
- **Tenant Admin (Quản trị viên tổ chức):** Quản lý toàn bộ hoạt động kỹ thuật và nghiệp vụ của các website trong tổ chức, thêm/bớt nhân sự, nhưng không có quyền xóa tổ chức hoặc đổi chủ sở hữu.
- **Store Manager (Quản lý bán hàng):** Chuyên trách xử lý đơn hàng, quản lý kho sản phẩm, danh mục hàng hóa, chăm sóc khách hàng và xem báo cáo doanh thu.
- **Content Editor (Biên tập viên nội dung):** Quản lý các trang thông tin, bài viết blog, tùy biến giao diện trong Template Studio và chỉnh sửa các khối (Section Blocks).
- **Marketing / Ads Specialist (Chuyên viên tiếp thị & quảng cáo):** Chuyên trách quản lý Màn hình 5 (Đa Landing Page), tạo mới/nhân bản landing page, bật/tắt trạng thái Ads, theo dõi tỷ lệ chuyển đổi (CR) và cấu hình mã theo dõi (Pixel / GTM).
- **Read-only Analyst (Chuyên viên phân tích số liệu):** Chỉ có quyền xem báo cáo thống kê, lượt truy cập, doanh thu và đơn hàng; không được phép chỉnh sửa bất kỳ cấu hình hay dữ liệu nào.

---

## 3. Bảng ma trận phân quyền chi tiết (RBAC Matrix)

*Ký hiệu:*
- **F (Full):** Toàn quyền (Tạo, Xem, Sửa, Xóa, Cấu hình, Xuất bản).
- **C/U (Create/Update):** Tạo mới, chỉnh sửa nội dung, không có quyền xóa hoặc đổi cấu hình nhạy cảm.
- **R (Read-only):** Chỉ xem thông tin hoặc báo cáo.
- **- (None):** Không có quyền truy cập.

| Nhóm chức năng | Quyền hạn chi tiết | Super Admin | Tenant Owner | Tenant Admin | Store Manager | Content Editor | Marketing Specialist | Read-only Analyst |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Kho mẫu trung tâm (Template Library)** | Tạo, duyệt và xuất bản mẫu dùng chung | **F** | - | - | - | - | - | - |
| | Khám phá, xem trước và chọn mẫu cho website | **F** | **F** | **F** | R | R | R | R |
| **Thư viện khối (Section Blocks)** | Định nghĩa schema và tạo khối hệ thống mới | **F** | - | - | - | - | - | - |
| | Sử dụng và đưa khối vào Studio của website | **F** | **F** | **F** | - | **C/U** | **C/U** | R |
| **Quản trị Website & Tên miền** | Tạo mới, đổi tên hoặc xóa website | **F** | **F** | **F** | - | - | - | - |
| | Gắn Custom Domain và xác thực DNS/SSL | **F** | **F** | **F** | - | - | - | - |
| | Xuất bản website ra môi trường Live | **F** | **F** | **F** | - | **C/U** | - | - |
| **Template Studio & Dựng trang** | Chỉnh sửa nội dung các khối (Props Drawer) | **F** | **F** | **F** | - | **F** | **C/U** | R |
| | Sắp xếp, nhân bản hoặc xóa khối trên Canvas | **F** | **F** | **F** | - | **F** | **C/U** | R |
| | Áp dụng Design Style (Màu sắc, Font chữ) | **F** | **F** | **F** | - | **C/U** | - | R |
| **Quản lý Đa Landing Page (Màn 5)** | Tạo mới, nhân bản chiến dịch Landing Page | **F** | **F** | **F** | - | R | **F** | R |
| | Bật / Tắt trạng thái chạy Ads (`ads_status`) | **F** | **F** | **F** | - | - | **F** | R |
| | Chỉnh sửa mã theo dõi (Pixel, GA4, GTM) | **F** | **F** | **F** | - | - | **F** | - |
| **Thương mại điện tử & Sản phẩm** | Tạo mới, sửa giá, quản lý tồn kho sản phẩm | **F** | **F** | **F** | **F** | R | - | R |
| | Xử lý trạng thái đơn hàng (Xác nhận, Giao hàng) | **F** | **F** | **F** | **F** | - | - | R |
| | Xem thông tin khách mua và lịch sử đơn hàng | **F** | **F** | **F** | **F** | - | R | R |
| **Gian hàng Module (Module Store)** | Bật / Tắt các module tính năng (Công tắc iOS) | **F** | **F** | **F** | - | - | - | R |
| | Cấu hình tham số nghiệp vụ từng module | **F** | **F** | **F** | **C/U** | - | **C/U** | R |
| **Nhân sự & Phân quyền tổ chức** | Mời thành viên mới, phân công vai trò | **F** | **F** | **F** | - | - | - | - |
| | Xóa thành viên hoặc thu hồi quyền truy cập | **F** | **F** | **F** | - | - | - | - |
| **Gói dịch vụ & Thanh toán** | Nâng cấp gói (Starter -> Pro -> Enterprise) | **F** | **F** | - | - | - | - | - |
| | Xem và tải hóa đơn thanh toán hàng tháng | **F** | **F** | R | - | - | - | - |

---

## 4. Cơ chế thực thi và kiểm tra quyền tại Runtime (Enforcement Flow)

Quy trình xác thực và kiểm soát quyền hạn được thực hiện qua chuỗi kiểm soát khép kín:

```mermaid
sequenceDiagram
    autonumber
    actor Staff as Nhân sự (vd: Marketing Specialist)
    participant Gateway as API Gateway
    participant Guard as RBAC Authorization Guard
    participant Controller as Business Controller
    participant Service as Business Domain Service

    Staff->>Gateway: Gửi Request (POST /api/v2/websites/{id}/landing-pages) kèm Bearer JWT
    Gateway->>Guard: Trích xuất Payload: { user_id, tenant_id, role: "MARKETING" }
    Guard->>Guard: Kiểm tra mã quyền: "landing_page:create"
    alt Quyền hạn hợp lệ (Pass)
        Guard->>Controller: Chuyển tiếp Request kèm UserContext
        Controller->>Service: Xử lý nghiệp vụ tạo Landing Page mới
        Service-->>Controller: Trả về kết quả thành công
        Controller-->>Staff: HTTP 201 Created (Kèm thông tin Landing Page)
    else Không đủ quyền hạn (Forbidden)
        Guard-->>Staff: HTTP 403 Forbidden ("Bạn không có quyền thực hiện thao tác này")
    end
```

---

## 5. Kết luận
Ma trận phân quyền trên bảo đảm khả năng phân chia công việc chuyên nghiệp cho các doanh nghiệp khách hàng từ quy mô cá nhân đến công ty có hàng chục nhân viên vận hành, đồng thời ngăn chặn tuyệt đối các rủi ro bảo mật nội bộ.
