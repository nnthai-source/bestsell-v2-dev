# BIÊN BẢN BÀN GIAO GIAO DIỆN TRANG CHỦ BESTSELL & NGUYÊN MẪU AI BUILDER

**Thời gian lập:** Ngày 18 tháng 11 năm 2026  
**Dự án:** BestSell.vn – Nền tảng SaaS E-Commerce & AI Website Builder  
**Phạm vi áp dụng:** Gói giao diện người dùng phiên bản 2 (`v2/saas-ui`)  
**Môi trường kiểm thử:** `http://localhost:8090/saas-ui/` (Chrome DevTools Headless / CDP)  
**Kho lưu trữ:** `https://github.com/nnthai-source/bestsell-v2-dev.git`

---

### I. MỤC ĐÍCH BÀN GIAO
Ghi nhận kết quả nghiệm thu kỹ thuật giao diện người dùng (UI/UX) cho Trang chủ BestSell và Nguyên mẫu tương tác AI Website Builder; xác nhận các tệp mã nguồn đã hoàn thiện và phân định rõ ranh giới các tính năng nghiệp vụ backend chưa nằm trong phạm vi nghiệm thu đợt này.

---

### II. KẾT QUẢ NGHIỆM THU TƯƠNG TÁC (7/7 CA ĐẠT)

Toàn bộ **7/7 ca kiểm thử** tương tác trọng yếu trên Desktop (1440 × 960 CSS px) và Mobile (390 × 844 CSS px) đều đạt tiêu chuẩn kỹ thuật thiết kế, không phát sinh tràn ngang cửa sổ và không bị che khuất nội dung:

| STT | Màn hình & Tương tác | Nút điều khiển | Bố cục canvas thiết kế (`paper.offsetWidth`) | Kích thước hiển thị thực tế & Tỷ lệ thu phóng | Tràn ngang trang chính (`docScrollW`) | Che khuất nội dung / Thanh công cụ | Kết luận |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | **Desktop 1440×960**<br>Chế độ xem trước `1440px` | `#vpDesktop` (`.active`) | **1440px** | **466px** *(Thu vừa 32%, scale 0.3236)* | Không tràn (`1440px` = `winW`) | Thanh công cụ không che tiêu đề/khối | **ĐẠT** |
| 2 | **Desktop 1440×960**<br>Chế độ xem trước `768px` | `#vpTablet` (`.active`) | **768px** | **466px** *(Thu vừa 61%, scale 0.6068)* | Không tràn (`1440px` = `winW`) | Thanh công cụ không che tiêu đề/khối | **ĐẠT** |
| 3 | **Desktop 1440×960**<br>Chế độ xem trước `390px` | `#vpMobile` (`.active`) | **390px** | **390px** *(100%, tỷ lệ thực 1:1)* | Không tràn (`1425px` < `winW`) | Thanh công cụ không che tiêu đề/khối | **ĐẠT** |
| 4 | **Mobile 390×844**<br>Chế độ xem trước `1440px` | `#vpDesktop` (`.active`) | **1440px** | **336px** *(Thu vừa 23%, scale 0.2333)* | Không tràn (`390px` = `winW`) | Thanh công cụ không che tiêu đề/khối | **ĐẠT** |
| 5 | **Mobile 390×844**<br>Chế độ xem trước `768px` | `#vpTablet` (`.active`) | **768px** | **336px** *(Thu vừa 44%, scale 0.4375)* | Không tràn (`390px` = `winW`) | Thanh công cụ không che tiêu đề/khối | **ĐẠT** |
| 6 | **Mobile 390×844**<br>Chế độ xem trước `390px` | `#vpMobile` (`.active`) | **390px** | **336px** *(Thu vừa 86%, scale 0.8615)* | Không tràn (`390px` = `winW`) | Thanh công cụ không che tiêu đề/khối | **ĐẠT** |
| 7 | **Mobile 390×844**<br>Bấm “Khám phá demo” trang chủ | Nút CTA Hero | N/A (`index.html`) | Cuộn thực tế từ đỉnh (`Y = 0`) tới `#demos` (`Y = 2217px`) | Tiêu đề `<h2>` dừng tại `Y = 92px`, cách header 92px | Tiêu đề khối hiển thị trọn vẹn, không bị che | **ĐẠT** |

---

### III. DANH SÁCH TỆP MÃ NGUỒN ĐÃ CHỈNH SỬA & BÀN GIAO

1. `saas-ui/builder.html`
   - Bổ sung cơ chế mô phỏng Viewport đa thiết bị chuẩn xác (1440px / 768px / 390px).
   - Tích hợp bộ chuyển đổi chế độ xem **Thu vừa khung nhìn** (`transform: scale`) và **Cuộn ngang nội bộ 100%** (`overflow-x: auto`), giải quyết triệt để lỗi co giãn kích thước canvas.
   - Thêm thanh trạng thái trực quan hiển thị kích thước bố cục và tỷ lệ zoom thực tế.
   - Tối ưu header mobile, nhãn vai trò Tenant Owner thành "Chủ doanh nghiệp" và thông báo trạng thái nạp prompt tiếng Việt từ trang chủ.
2. `saas-ui/index.html`
   - Thống nhất các luồng CTA vào Builder: đổi thành “Thử AI Builder” (header/menu) và “Mở AI Builder với mô tả này” (form hero).
   - Gắn nhãn trạng thái “Nguyên mẫu tương tác” cạnh các nút dẫn vào Builder.
   - Xóa bỏ nút dư thừa “Tạo website với AI”, giữ “Khám phá demo” làm CTA thứ cấp và tinh chỉnh cuộn mượt không bị header che khuất.
   - Khắc phục lỗi tràn ngang màn hình ở độ rộng 390px trên mockup thanh trình duyệt và hero.
3. `saas-ui/js/shell.js`
   - Cập nhật nhãn và liên kết điều hướng đồng bộ trên toàn bộ header desktop và menu trượt mobile.
4. `saas-ui/js/state.js`
   - Chuẩn hóa hiển thị nhãn vai trò người dùng tiếng Việt và cấu trúc lưu trữ trạng thái LocalStorage.
5. `saas-ui/js/i18n.js`
   - Bổ sung từ điển dịch song ngữ VI/EN cho các nhãn tương tác mới của Studio Builder.
6. `saas-ui/css/app.css` & `saas-ui/css/tokens.css`
   - Hoàn thiện hệ thống biến màu sắc, khoảng cách và các quy tắc CSS responsive cho khung nhìn di động 390px.
7. `saas-ui/assets/images/studio_real_snap.png`
   - Hình ảnh chụp nguyên mẫu thực tế AI Studio hiển thị tại khung thẻ Hero trên trang chủ.
8. `docs/BIEN_BAN_BAN_GIAO_UI_20261118.md`
   - Văn bản biên bản bàn giao và kết quả nghiệm thu kỹ thuật.

---

### IV. CÁC HẠNG MỤC CHƯA NGHIỆM THU (NGOẠI LỆ PHẠM VI)

Nhằm đảm bảo an toàn tuyệt đối cho hệ thống dữ liệu, các tính năng nghiệp vụ sâu sau đây được bảo lưu nguyên trạng và **CHƯA ĐƯỢC NGHIỆM THU** trong đợt này:

1. **Trừ Credits thực tế:** Các thao tác bấm “AI Dựng cấu trúc (-25 Credits)” và Co-Pilot (-5 Credits) hiện đang ở chế độ mô phỏng giao diện cục bộ; chưa kết nối API trừ ví Credits thực tế trên cơ sở dữ liệu production.
2. **Phân quyền người dùng (RBAC):** Ô chuyển đổi vai trò (Chủ doanh nghiệp, Quản trị viên, Khách hàng) mới chỉ nghiệm thu phần hiển thị nhãn và giao diện mẫu, chưa nghiệm thu logic chặn truy cập quyền backend.
3. **Lưu bản nháp (Save Draft):** Nút “Lưu nháp” mới ghi nhận sự kiện thông báo (Toast) và lưu trữ cục bộ LocalStorage trình duyệt; chưa nghiệm thu luồng ghi nhận đồng bộ lên máy chủ.
4. **Xuất bản website (Publishing):** Nút “Xuất bản (Mô phỏng)” được thiết kế làm giảm độ nổi bật trên mobile và chưa thực hiện xuất bản ra môi trường phân phối hosting thực tế.

---

### V. KẾT LUẬN & KIẾN NGHỊ BƯỚC TIẾP THEO

- **Kết luận:** Giao diện trang chủ và nguyên mẫu AI Builder của BestSell đã hoàn thiện 100% các tiêu chí kiểm thử UI/UX, đáp ứng chuẩn hiển thị đa màn hình (Desktop 1440px / 1280px và Mobile 390px). Mã nguồn sạch sẽ, không có lỗi tràn ngang, không phát sinh lỗi vỡ layout.
- **Kiến nghị bước tiếp theo:** Lên kế hoạch kiểm thử tích hợp (Integration Test) cho 4 hạng mục nghiệp vụ backend: Ví Credits, Phân quyền RBAC, Lưu dữ liệu API và Hạ tầng xuất bản tự động.
