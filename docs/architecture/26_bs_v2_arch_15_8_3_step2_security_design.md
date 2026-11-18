# THIẾT KẾ KIẾN TRÚC BẢO MẬT & KỸ THUẬT CHI TIẾT (BS-V2-ARCH-26)
## Phê chuẩn Thiết kế Kỹ thuật BS-V2-ARCH-15.8.3 – Bước 2 – Rev 6.2.2.3
**Mã tài liệu:** `BS-V2-ARCH-26`  
**Phiên bản:** `v15.8.3-Step2-Design-Rev6.2.2.3` (Hiệu chỉnh Tính Toàn vẹn Hồ sơ Cuối cùng: Tương thích Connection Pooler cho Session-level Advisory Lock, Chuẩn hóa Toàn diện SQLSTATE 55P03, và Khôi phục Đầy đủ Thiết kế Watchdog PL/pgSQL kết hợp Bảng 6 Trạng thái Kỹ thuật)  
**Ngày phát hành:** 13/11/2026  
**Cơ sở phê duyệt:** Lệnh chỉ đạo BS-V2-ARCH-15.8.3 Step 2 Rev 6.2.2.3 của Chủ đầu tư & Đơn vị Thẩm định Độc lập  
**Trạng thái kiểm thử:** `DESIGN COMPLETE / STATIC REVIEWED / TEST DESIGNED` (Tuyệt đối chưa sửa mã nguồn SQL/TS theo nguyên tắc Bước 2; `POSTGRESQL_16_RUNTIME_TEST = NOT PERFORMED`)  

---

## BẢNG ĐỐI CHIẾU HIỆU CHỈNH CỐT LÕI (REV 6.2.2.2 → REV 6.2.2.3)

| Nhóm Vấn đề Trọng tâm | Tồn tại Nhận thức / Kỹ thuật ở Rev 6.2.2.2 | Giải pháp Hiệu chỉnh Chuẩn hóa trong Rev 6.2.2.3 |
|:---|:---|:---|
| **1. HIỆU CHỈNH 1:<br>Connection Pooler Compatibility cho Session Lock** | Chưa định nghĩa rõ tính tương thích giữa Session-level Advisory Lock với các chế độ pooling của PostgreSQL (đặc biệt là PgBouncer Transaction Pooling); chưa quy định điều kiện session-pinning qua các transaction. | **Bổ sung Mục Bắt buộc "MIGRATION RUNNER – CONNECTION POOLER COMPATIBILITY":**<br>- Quy định chế độ hỗ trợ: Kết nối trực tiếp (Direct Connection) hoặc pooler bảo đảm session affinity suốt vòng đời lease (ví dụ PgBouncer Session Pooling).<br>- Lệnh cấm tuyệt đối: **CẤM DÙNG PgBouncer Transaction Pooling** cho Migration Runner vì gán transaction sang các backend khác nhau làm mất tính sở hữu của Session Lock.<br>- Công bố trạng thái tương thích môi trường triển khai thực tế: `MIGRATION_POOLER_COMPATIBILITY = NOT VERIFIED`.<br>- Khẳng định yêu cầu ghim backend vật lý (pinned physical backend session) là điều kiện tiên quyết để Migration Runner được phép khởi chạy. |
| **2. HIỆU CHỈNH 2:<br>Chuẩn hóa Chính xác Ba Trường hợp SQLSTATE 55P03** | Giải thích về SQLSTATE 55P03 chưa đầy đủ; có chỗ còn hàm ý rằng hễ không lấy được lock là PostgreSQL tự sinh 55P03; chưa phân định rạch ròi 3 trường hợp kỹ thuật. | **Phân định Rạch ròi 3 Trường hợp (Case A, Case B, Case C):**<br>- **Case A:** `pg_try_advisory_lock()` trả `FALSE` (chỉ là giá trị BOOLEAN, không tự sinh lỗi 55P03; cấm gọi unlock; migration không chuyển RUNNING; runner fail-fast hoặc bounded retry).<br>- **Case B:** PostgreSQL Engine tự sinh SQLSTATE `55P03` (`lock_not_available` khi dùng `NOWAIT` bị xung đột hoặc vượt ngưỡng `lock_timeout`).<br>- **Case C:** Xử lý lỗi ở tầng ứng dụng (Application Code hoặc PL/pgSQL chủ động `RAISE EXCEPTION USING ERRCODE = '55P03'` sau khi nhận FALSE). |
| **3. HIỆU CHỈNH 3:<br>Khôi phục Thiết kế Watchdog PL/pgSQL & Bảo toàn Bảng 6 Trạng thái** | Khi bổ sung Bảng ma trận 6 trạng thái kỹ thuật ở Rev 6.2.2.2, phần nội dung thiết kế Watchdog từ Rev 6.2.2.1 (đặc biệt là ví dụ khối PL/pgSQL `DO $$ ... $$;` và các phân tích vòng đời) bị lược bỏ ngoài ý muốn. | **Khôi phục Đầy đủ Thiết kế Watchdog & Giữ nguyên Bảng 6 Trạng thái:**<br>- Khôi phục trọn vẹn Mục Thiết kế An toàn Watchdog: Tuyên bố rút lại loại bỏ 100% race condition (`PID_REUSE_RACE = RESIDUAL RISK`), 3 chính sách vận hành (`ACTIVE`, `STALE`, `TERMINATION REVIEW`), và quy trình 5 bước thẩm tra trước khi terminate thủ công.<br>- Khôi phục ví dụ khối PL/pgSQL `DO $$ ... $$;` hợp lệ 100% kèm phân tích vòng đời autocommit tự nhả xact_lock khi DO block kết thúc.<br>- **Bảo toàn nguyên vẹn Bảng ma trận 6 trạng thái kỹ thuật độc lập** đã đưa vào từ Rev 6.2.2.2. |

---

## 1. NỘI DUNG 1 – MIGRATION RUNNER: CHIẾN LƯỢC KẾT NỐI VÀ TƯƠNG THÍCH CONNECTION POOLER

### 1.1. Phân tích Hai Phương án Quản lý Kết nối

1. **Phương án A – Dedicated Physical Connection (Kết nối Vật lý Riêng biệt):**
   - Migration Runner mở kết nối TCP/IP riêng biệt trực tiếp tới PostgreSQL Server (hoàn toàn nằm ngoài Connection Pool của ứng dụng).
   - Chỉ phục vụ duy nhất 1 phiên Migration. Session-level advisory lock (`8583000000000001::bigint`) được duy trì trên kết nối này qua toàn bộ các batch và các câu lệnh `COMMIT;`.
   - Khi hoàn tất, Runner gọi unlock, xác minh `pg_locks`, sau đó **chủ động đóng hoàn toàn kết nối vật lý (Close Socket)**.
2. **Phương án B – Exclusive Connection Lease từ Pool (Thuê Độc quyền từ Connection Pool):**
   - Migration Runner thuê một kết nối vật lý từ một Dedicated Connection Pool (hoặc Direct Pool) cấu hình riêng cho admin/migration.
   - Giữ độc quyền connection trong toàn bộ migration lifecycle, tuyệt đối cấm mọi tác vụ khác dùng chung.
   - Session lock được duy trì qua các batch và `COMMIT;`.
   - Chỉ trả connection về pool sau khi unlock, kiểm tra `pg_locks` sạch và reset session thành công (Nhánh A). Nếu cleanup thất bại, tiêu hủy kết nối vật lý khỏi pool (Nhánh B).

### 1.2. Bảng So sánh Kỹ thuật Giữa Hai Phương án

| Tiêu chí Đánh giá | Phương án A: Dedicated Physical Connection | Phương án B: Exclusive Connection Lease từ Pool |
|:---|:---|:---|
| **Cô lập Session** | **Tuyệt đối 100%:** Độc lập hoàn toàn, không liên quan connection khác. | **Rất cao (có kiểm soát):** Độc quyền trong thời gian lease; reset sạch trước khi trả về. |
| **Quản lý Connection** | Đơn giản: Khởi tạo khi bắt đầu $\rightarrow$ Đóng kết nối khi kết thúc. | Cần cơ chế lease, timeout và kiểm tra trước/sau khi mượn từ pool. |
| **Rủi ro Connection Pool** | **Bằng 0:** Hoàn toàn nằm ngoài connection pool của hệ thống. | Có rủi ro rò rỉ nếu kiểm tra cleanup thất bại mà vẫn trả về pool. |
| **Chi phí Tài nguyên** | Tốn chi phí TCP/SSL handshake và fork backend tiến trình mới mỗi lần chạy. | Tiết kiệm chi phí; tái sử dụng backend sẵn có trong pool quản trị. |
| **Xử lý Lỗi** | Rất đơn giản: Bất kỳ lỗi nào chỉ cần `connection.destroy()` đóng socket. | Cần chia 2 nhánh: Hoàn trả an toàn (Nhánh A) vs Tiêu hủy kết nối lỗi (Nhánh B). |
| **Độ phức tạp** | Thấp. | Trung bình. |

### 1.3. MIGRATION RUNNER – CONNECTION POOLER COMPATIBILITY

> [!IMPORTANT]
> **ĐẶC TẢ TƯƠNG THÍCH BẮT BUỘC GIỮA MIGRATION RUNNER VÀ CONNECTION POOLER**

Khóa cố vấn cấp phiên của PostgreSQL (`pg_advisory_lock` / `pg_advisory_unlock`) **thuộc quyền sở hữu của một PostgreSQL Backend Session vật lý cụ thể**. Khóa này phải được duy trì liên tục trên đúng backend session vật lý đó xuyên suốt toàn bộ vòng đời di trú, bất kể phiên làm việc có thực hiện nhiều transaction hay nhiều câu lệnh `COMMIT;` độc lập.

#### A. Các Chế độ Kết nối Được Hỗ trợ (Supported Connection Modes)
Migration Runner chỉ được phép vận hành trên:
1. **Kết nối PostgreSQL Trực tiếp (Direct Connection):** Kết nối TCP/IP trực tiếp từ ứng dụng tới cổng PostgreSQL Engine (mặc định cổng 5432), không thông qua bất kỳ tầng proxy hay middleware pooling nào.
2. **Cấu hình Pooler Bảo đảm Session Affinity:** Cấu hình pooler bảo đảm ghim chặt phiên (Session Affinity) cho toàn bộ vòng đời của kết nối được thuê, ví dụ: **PgBouncer chạy ở chế độ Session Pooling (`pool_mode = session`)**.

#### B. Chế độ Kết nối Bị Cấm Tuyệt đối (Unsupported Connection Mode)
- **CẤM TUYỆT ĐỐI SỬ DỤNG PgBouncer Transaction Pooling (`pool_mode = transaction`):**  
  Trong chế độ Transaction Pooling, PgBouncer chỉ gán kết nối vật lý trong phạm vi của một Transaction duy nhất; ngay khi câu lệnh `COMMIT;` hoặc `ROLLBACK;` kết thúc, PgBouncer có thể thu hồi backend vật lý đó và gán một backend vật lý hoàn toàn khác cho transaction tiếp theo của client!  
  $\rightarrow$ Điều này **phá vỡ hoàn toàn giả định về Session Affinity**, dẫn đến việc transaction sau chạy trên một backend không hề sở hữu advisory lock, trong khi backend cũ vẫn tiếp tục ngậm lock và bị gán nhầm cho tác vụ của client khác!
- **Cấm ngụy biện an toàn:** Tuyệt đối không được mô tả Transaction Pooling là an toàn chỉ vì ứng dụng có cơ chế khóa logic (in-memory lease). Backend vật lý của PostgreSQL **bắt buộc phải được ghim chặt (pinned)**.

#### C. Trạng thái Tương thích Hệ thống Triển khai
Do chưa thẩm định cấu hình middleware mạng thực tế trên máy chủ triển khai, Ban Kỹ thuật công bố trạng thái chính thức:  
**`MIGRATION_POOLER_COMPATIBILITY = NOT VERIFIED`**  
*(Không tự ý giả định hay tuyên bố rằng hệ thống production của BestSell V2 đang sử dụng một loại pooler hay chế độ pooling cụ thể nào khi chưa có chứng cứ kiểm tra thực tế).*

#### D. Vòng đời Kết nối và Điều kiện Tiên quyết Khởi chạy
Exclusive Connection Lease bắt buộc phải duy trì cùng một PostgreSQL backend session vật lý từ thời điểm chiếm khóa (`pg_try_advisory_lock`), qua các batch di trú, cho tới khi hoàn tất giải phóng khóa (`pg_advisory_unlock`) và dọn dẹp phiên.  
**Nếu môi trường không thể bảo đảm 100% tính ghim phiên vật lý (Physical Backend Affinity), Migration Runner TUYỆT ĐỐI KHÔNG ĐƯỢC PHÉP KHỞI CHẠY!**

#### E. Giới hạn Phạm vi Kỹ thuật
Đây là yêu cầu tương thích kiến trúc ở cấp độ hồ sơ thiết kế. Ban Kỹ thuật không cấu hình PgBouncer, không thay đổi file cấu hình triển khai, và không can thiệp hạ tầng máy chủ trong Bước 2.

---

## 2. NỘI DUNG 2 – ADVISORY LOCK: XỬ LÝ CHÍNH XÁC KHI `PG_TRY_ADVISORY_LOCK()` TRẢ FALSE VÀ PHÂN ĐỊNH SQLSTATE 55P03

### 2.1. Bản chất Kỹ thuật của Hàm `pg_try_advisory_lock()`
Hàm `pg_try_advisory_lock(bigint)` trong nhân PostgreSQL là hàm non-blocking, chỉ trả về giá trị kiểu dữ liệu `BOOLEAN`:
- Trả về `TRUE` nếu chiếm khóa thành công ngay lập tức.
- Trả về `FALSE` nếu khóa đang bị tiến trình khác nắm giữ.
- **Bản thân hàm không tự động phát sinh bất kỳ ngoại lệ hay lỗi SQLSTATE nào khi trả về `FALSE`.**

### 2.2. Phân định Rạch ròi Ba Trường hợp Kỹ thuật Liên quan đến SQLSTATE 55P03

Để loại bỏ hoàn toàn sự nhầm lẫn trong toàn bộ tài liệu hồ sơ, Ban Kỹ thuật phân định rạch ròi 3 trường hợp:

```text
+---------------------------------------------------------------------------------------------------------------+
| TRƯỜNG HỢP KỸ THUẬT        | BẢN CHẤT CƠ CHẾ                                  | HÀNH VI CỦA HỆ THỐNG          |
+---------------------------------------------------------------------------------------------------------------+
| CASE A:                    | Hàm non-blocking thực thi xong và trả về kết quả | - KHÔNG PHÁT SINH LỖI 55P03.  |
| pg_try_advisory_lock()     | kiểu BOOLEAN là FALSE. Khóa đang bận.            | - CẤM GỌI pg_advisory_unlock()|
| trả về FALSE               |                                                  | - Không đổi trạng thái RUNNING|
|                            |                                                  | - Runner Fail-Fast hoặc Retry |
+---------------------------------------------------------------------------------------------------------------+
| CASE B:                    | PostgreSQL Engine tự động kích hoạt mã lỗi       | - PostgreSQL chủ động hủy lệnh|
| PostgreSQL ném lỗi         | SQLSTATE 55P03 (lock_not_available) khi:         | - Bắn lỗi về phía client.     |
| SQLSTATE 55P03             | 1. Lệnh LOCK TABLE ... NOWAIT bị xung đột.      | - Phải ROLLBACK transaction   |
|                            | 2. Câu lệnh vượt quá lock_timeout quy định.      |   trước khi làm sạch session. |
+---------------------------------------------------------------------------------------------------------------+
| CASE C:                    | Migration Runner (hoặc khối PL/pgSQL) nhận kết   | - Ứng dụng chủ động ném lỗi   |
| Xử lý Lỗi Tầng Ứng Dụng    | quả FALSE từ Case A, sau đó CHỦ ĐỘNG ném ngoại lệ|   để chặn luồng nghiệp vụ.    |
| (Application-level Error)  | RAISE EXCEPTION USING ERRCODE = '55P03'.         | - Phân biệt rõ với lỗi tự sinh|
|                            |                                                  |   từ database engine.         |
+---------------------------------------------------------------------------------------------------------------+
```

### 2.3. Quy trình Bắt buộc Xử lý Kết quả BOOLEAN của Migration Runner

```mermaid
flowchart TD
    Call["SELECT pg_try_advisory_lock(8583000000000001::bigint)"] --> Result{Kết quả trả về?}
    
    Result -- "TRUE" --> CaseTrue["TRƯỜNG HỢP TRUE:<br>1. Session đã acquire thành công.<br>2. Xác nhận lock ownership qua pg_locks.<br>3. Đánh dấu isLocked = true.<br>4. Chuyển trạng thái migration: RUNNING.<br>5. Tiến hành thực thi Batching."]
    
    Result -- "FALSE" --> CaseFalse["TRƯỜNG HỢP FALSE (Case A):<br>1. Session CHƯA acquire được lock.<br>2. Không đánh dấu lock ownership.<br>3. TUYỆT ĐỐI KHÔNG GỌI UNLOCK!<br>4. Không chuyển trạng thái sang RUNNING.<br>5. Không chạy migration."]
    
    CaseFalse --> Strategy{Chiến lược Runner?}
    Strategy -- "Fail-Fast (Interactive)" --> ThrowErr["Case C: Chủ động ném lỗi 55P03 tầng ứng dụng"]
    Strategy -- "Bounded Retry (Scheduled)" --> RetryWait["Chờ Backoff và Thử lại (tối đa 3 lần/30s)"]
    
    ThrowErr --> ConnSafe["Connection vẫn sạch 100% -> Trả về Pool an toàn"]
    RetryWait --> Call
```

1. **Khi Nhận Kết quả `TRUE`:**
   - Session hiện tại đã nắm giữ khóa thành công (refcount = 1).
   - Kiểm tra `pg_locks` ghi nhận `(holding_pid, holding_backend_start)`.
   - Đánh dấu `isLocked = true`, chuyển trạng thái di trú sang `RUNNING`, tiến hành batching.
2. **Khi Nhận Kết quả `FALSE`:**
   - Session **hoàn toàn chưa nắm giữ khóa** (refcount = 0).
   - **CẤM TUYỆT ĐỐI GỌI `pg_advisory_unlock()`!** (Không unlock khóa mà session chưa sở hữu).
   - Không chuyển trạng thái sang `RUNNING`.
   - **Hai Hành vi Xử lý:**
     - *Fail-Fast:* Ném lỗi tầng ứng dụng (Case C, mã lỗi `55P03`) để thông báo hệ thống đang bận.
     - *Bounded Retry:* Thử lại với Exponential Backoff (tối đa 3 lần trong 30 giây). Nếu hết hạn vẫn nhận `FALSE` thì chuyển sang Fail-Fast.
3. **Xử lý Connection khi Nhận `FALSE`:**
   - Connection chưa hề bị gắn advisory lock, phiên kết nối vẫn hoàn toàn sạch sẽ.
   - **Hành động:** Trả connection về pool an toàn ngay lập tức. **Tuyệt đối không tự động đóng physical connection chỉ vì nhận kết quả FALSE!**

---

## 3. NỘI DUNG 3 – CONNECTION CLEANUP: TÁCH BẠCH HAI NHÁNH (THÀNH CÔNG VS THẤT BẠI)

### 3.1. Nhánh A – Cleanup Thành công (Return Connection to Pool)
Áp dụng khi Migration hoàn tất bình thường hoặc transaction lỗi đã được `ROLLBACK;` triệt để.

#### Tám Điều kiện Bắt buộc để Trả Connection về Pool:
1. Migration đã hoàn thành (hoặc transaction lỗi đã được `ROLLBACK;` triệt để).
2. Hàm giải phóng khóa `SELECT pg_advisory_unlock(8583000000000001::bigint);` được gọi đúng 1 lần (Single Acquire Policy).
3. Kết quả trả về của hàm `pg_advisory_unlock()` là **`TRUE`**.
4. Tra cứu `pg_catalog.pg_locks` xác nhận phiên này **không còn nắm giữ bất kỳ khóa advisory lock nào**.
5. Không còn transaction nào đang mở (kết nối ở trạng thái `IDLE`).
6. Không còn session state nguy hiểm (không có temporary tables dở dang, biến GUC lạ).
7. Thực hiện reset session bằng `DISCARD ALL;` thành công khi đang ngoài transaction block.
8. Connection được đánh dấu an toàn và thực hiện: **`RETURN CONNECTION TO POOL`**.

> [!NOTE]
> Trong Nhánh A, **việc tiến trình backend PostgreSQL tiếp tục tồn tại để sẵn sàng tái sử dụng là hành vi chuẩn mực, tối ưu của Connection Pooling! Tuyệt đối không yêu cầu backend phải kết thúc ở Nhánh A.**

### 3.2. Nhánh B – Cleanup Thất bại (Destroy Physical Connection)
Áp dụng khi có sự cố bất thường: Unlock trả về `FALSE`, `pg_locks` vẫn còn khóa, mất mạng (broken pipe), lỗi `DISCARD ALL;`, hoặc nghi ngờ rò rỉ khóa.

#### Quy trình Xử lý Bắt buộc:
1. **Tuyệt đối KHÔNG trả connection về Pool!**
2. Đánh dấu kết nối là **UNSAFE / TAINTED**.
3. **Tiêu hủy kết nối vật lý ngay lập tức:** Gọi `connection.destroy()` (đóng socket TCP) và loại bỏ connection khỏi Pool.
4. Ghi log cảnh báo nghiêm trọng: `CLEANUP_FAILURE_CONNECTION_DESTROYED`.
5. Theo dõi tiến trình backend trong `pg_stat_activity` (nếu cần).
6. **Xác nhận thu hồi bởi Kernel:** Chờ tiến trình backend kết thúc và PostgreSQL Kernel tự động giải phóng sạch sẽ toàn bộ session-level locks.
7. *Chỉ trong Nhánh B mới có yêu cầu xác nhận backend kết thúc và lock được thu hồi qua process termination.*

### 3.3. Bảng Ma trận Trạng thái Cleanup

| Tình huống Thực tế | Kết quả Kiểm tra | Hành động Xử lý Kỹ thuật | Trả về Pool? | Đóng Physical Connection? |
|:---|:---|:---|:---:|:---:|
| **1. Di trú Thành công** | Unlock = `TRUE`; `pg_locks` sạch; `DISCARD ALL` OK. | Thực hiện Nhánh A: Hoàn trả an toàn. | **CÓ** | **KHÔNG** |
| **2. Di trú Bị Lỗi (Aborted)** | Đã `ROLLBACK;`; Unlock = `TRUE`; `pg_locks` sạch; `DISCARD ALL` OK. | Thực hiện Nhánh A: Hoàn trả an toàn sau rollback. | **CÓ** | **KHÔNG** |
| **3. Try Lock Thất bại (Bận)** | `pg_try_advisory_lock` = `FALSE`; chưa acquire lock. | Không unlock; Connection sạch; Trả về pool. | **CÓ** | **KHÔNG** |
| **4. Unlock Bị Lỗi** | `pg_advisory_unlock` trả về `FALSE` hoặc ném ngoại lệ. | Thực hiện Nhánh B: Tiêu hủy kết nối ngay. | **KHÔNG** | **CÓ (Bắt buộc)** |
| **5. Không Thẩm tra được pg_locks** | Timeout hoặc lỗi truy vấn khi tra cứu `pg_locks`. | Thực hiện Nhánh B: Nguy cơ kẹt lock, tiêu hủy. | **KHÔNG** | **CÓ (Bắt buộc)** |
| **6. Session Reset Thất bại** | Lỗi khi chạy `DISCARD ALL;` hoặc kẹt transaction. | Thực hiện Nhánh B: Không hoàn nguyên được phiên. | **KHÔNG** | **CÓ (Bắt buộc)** |
| **7. Mất Kết nối / Socket Hang** | TCP socket bị ngắt hoặc không phản hồi. | Thực hiện Nhánh B: Loại khỏi pool; kernel thu hồi. | **KHÔNG** | **CÓ (Bắt buộc)** |

### 3.4. Bảng Phân biệt Sáu Trạng thái Kỹ thuật Độc lập (Bảo toàn Toàn diện)

```text
+---------------------------------------------------------------------------------------------------------------+
| TRẠNG THÁI KỸ THUẬT        | ĐẶC ĐIỂM BẢN CHẤT                                | CƠ CHẾ XÁC NHẬN               |
+---------------------------------------------------------------------------------------------------------------+
| 1. Transaction Completion  | Transaction kết thúc bằng COMMIT hoặc ROLLBACK.  | Trạng thái kết nối chuyển về  |
|                            | Chỉ giải phóng Transaction-level locks.          | IDLE; Session Lock VẪN CÒN!   |
+---------------------------------------------------------------------------------------------------------------+
| 2. Advisory Lock Release   | Hàm pg_advisory_unlock() trả về TRUE.            | View pg_locks: Không còn bản  |
|                            | Refcount của session lock đã về đúng 0.          | ghi khóa của session này.     |
+---------------------------------------------------------------------------------------------------------------+
| 3. Session Reset           | Lệnh DISCARD ALL thực thi ngoài transaction.     | GUC, temp tables, prepared    |
|                            | Hoàn nguyên phiên làm việc về mặc định.          | statements được xóa sạch.     |
+---------------------------------------------------------------------------------------------------------------+
| 4. Pool Return             | Connection sạch được hoàn trả về Pool quản lý.   | Pool driver ghi nhận kết nối  |
|                            | Backend VẪN TỒN TẠI để tái sử dụng.              | ở trạng thái rảnh (available).|
+---------------------------------------------------------------------------------------------------------------+
| 5. Physical Termination    | Client gọi connection.destroy(); socket đóng.    | TCP connection bị đóng ngắt   |
|                            | Connection bị loại bỏ vĩnh viễn khỏi Pool.       | từ phía ứng dụng.             |
+---------------------------------------------------------------------------------------------------------------+
| 6. Backend Termination     | Tiến trình con PostgreSQL (OS process) bị hủy.   | PostgreSQL kernel duyệt danh  |
|                            | Chỉ xảy ra ở Nhánh B hoặc khi đóng server.       | mục tài nguyên và thu hồi hết.|
+---------------------------------------------------------------------------------------------------------------+
```

---

## 4. NỘI DUNG 4 – WATCHDOG SAFETY: KIỂM SOÁT RACE CONDITION, CHÍNH SÁCH AN TOÀN VÀ CÚ PHÁP PL/PGSQL (KHÔI PHỤC TOÀN VẸN TỪ REV 6.2.2.1)

### 4.1. Đính chính và Sửa đổi Tuyên bố An toàn của `pg_terminate_backend()`
Ban Kỹ thuật **chính thức duy trì việc thu hồi tuyên bố loại bỏ 100% race condition**:
- Hàm quản trị của PostgreSQL `pg_terminate_backend(pid INT)` chỉ nhận duy nhất một tham số `pid`. PostgreSQL **hoàn toàn không hỗ trợ câu lệnh terminate có điều kiện nguyên tử** (Atomic Conditional Terminate) nhận đồng thời cả `pid` và `backend_start`.
- Khoảng cách thời gian nano-giây/micro-giây giữa lúc kiểm tra trong view và lúc phát tín hiệu `SIGTERM` tới process đích vẫn tiềm ẩn nguy cơ PID recycling.
- **Trạng thái Thừa nhận Rủi ro Thặng dư:** `PID_REUSE_RACE = RESIDUAL RISK`.

### 4.2. Ba Chính sách Vận hành Bắt buộc của Watchdog
- `WATCHDOG_ACTION = REQUIRE_OPERATOR_CONFIRMATION`
- `WATCHDOG_AUTOMATIC_TERMINATION = DISABLED`

Watchdog tuyệt đối **KHÔNG ĐƯỢC TỰ ĐỘNG THỰC HIỆN TERMINATE BACKEND** trong bất kỳ tình huống nào!

#### Ba Mức Phân loại Trạng thái của Watchdog:
1. **Mức 1: `ACTIVE`:** Backend đang thực thi (`state = 'active'`) hoặc có heartbeat/tiến độ batch trong 30 phút $\rightarrow$ **TUYỆT ĐỐI KHÔNG CAN THIỆP**.
2. **Mức 2: `STALE – NEEDS INVESTIGATION`:** Không có tiến độ > 30 phút, nhưng kết nối còn nguyên $\rightarrow$ Ghi nhận cảnh báo STALE, gửi thông báo tới SRE/Operator, **chờ Quản trị viên xác nhận**.
3. **Mức 3: `TERMINATION REVIEW REQUIRED`:** Thỏa mãn toàn bộ 6 điều kiện chứng minh bỏ dở (> 60 phút không heartbeat, `state_change` > 60 phút, lock còn giữ) $\rightarrow$ Gửi hồ sơ đánh giá cho Operator xem xét, **tuyệt đối không tự động gọi `pg_terminate_backend()`**.

### 4.3. Quy trình 5 Bước Khi Quản trị viên (Operator) Phê duyệt Terminate Thủ công
1. Kiểm tra backend mục tiêu **còn tồn tại** trong view `pg_stat_activity`.
2. Kiểm tra `pid` và so sánh `backend_start` khớp chính xác 100% với bản ghi khởi tạo.
3. Kiểm tra view `pg_locks` xác nhận tiến trình này vẫn đang sở hữu khóa `8583000000000001::bigint` (`granted = true`, `objsubid = 1`).
4. Kiểm tra `migration_execution_id` và trạng thái trong bảng `_migration_execution_log`.
5. **Công khai thừa nhận Residual Race Condition:** Giao diện điều hành hiển thị cảnh báo rủi ro thặng dư. Nếu Quản trị viên nhận thấy bất kỳ sự không chắc chắn nào, **yêu cầu Quản trị viên can thiệp thủ công từ hệ điều hành (OS kill/ps)** thay vì sử dụng lệnh tự động.

### 4.4. Cú pháp Khối PL/pgSQL Watchdog Hợp lệ 100% và Vòng đời Giao dịch

Ban Kỹ thuật khôi phục và chuẩn hóa toàn vẹn khối lệnh PL/pgSQL `DO $$ ... $$;` hợp lệ:

```sql
DO $$
DECLARE
    v_lock_acquired BOOLEAN;
BEGIN
    -- 1. Chiếm Transaction-level Advisory Lock điều phối Watchdog
    v_lock_acquired := pg_catalog.pg_try_advisory_xact_lock(8583000000000002::bigint);

    IF NOT v_lock_acquired THEN
        RAISE NOTICE 'WATCHDOG BUSY: Một instance Watchdog khác đang hoạt động. Bỏ qua.';
        RETURN;
    END IF;

    -- 2. Quét kiểm tra các session Migration trong pg_stat_activity và pg_locks
    -- (Thực hiện phân loại Mức 1: ACTIVE, Mức 2: STALE, Mức 3: TERMINATION REVIEW)
    
    -- 3. Ghi log cảnh báo vào bảng kỹ thuật nếu phát hiện STALE
    -- TUYỆT ĐỐI KHÔNG GỌI pg_terminate_backend() TẠI ĐÂY!
    
    RAISE NOTICE 'WATCHDOG INSPECTION COMPLETE: Chu kỳ kiểm tra hoàn tất an toàn.';
END;
$$;
```

#### Phân tích Vòng đời Giao dịch của Khối DO:
1. **Thực thi trong Giao dịch:** Khối `DO $$ ... $$;` trong PostgreSQL luôn được thực thi bên trong transaction hiện tại.
2. **Tác động của Autocommit:** Khi chạy dưới chế độ autocommit, transaction ngầm định sẽ **tự động kết thúc (`COMMIT`) ngay khi khối `DO` hoàn thành (`END; $$;`)**.
3. **Giải phóng Khóa Tức thời:** Khóa `pg_try_advisory_xact_lock(8583000000000002::bigint)` là khóa cấp transaction, do đó **tự động được giải phóng ngay khi transaction kết thúc** mà không cần unlock thủ công.
4. **CẤM CHỜ OPERATOR TRONG KHỐI LỆNH:** Tuyệt đối không được đặt lệnh chờ (sleep/pause) hoặc giữ mở transaction của khối `DO` để chờ Quản trị viên phản hồi. Sau khi ghi nhận trạng thái STALE, khối `DO` phải kết thúc ngay lập tức để giải phóng tài nguyên, tránh gây bloat DB / chặn autovacuum.

---

## 5. BẢNG ĐỐI CHIẾU SÁU SCRIPTS GỐC VÀ XÁC THỰC MÃ BĂM SHA-256

Ban Kỹ thuật xác nhận **toàn bộ 6 tệp tin mã nguồn trong thư mục [scripts/](file:///e:/PROJECTS/bestsell.vn/v2/docs/architecture/scripts/) được giữ nguyên vẹn 100% từng byte so với Rev 5, Rev 6, Rev 6.1, Rev 6.2, Rev 6.2.1, Rev 6.2.2, Rev 6.2.2.1 và Rev 6.2.2.2**, đối chiếu bằng mã băm SHA-256 độc lập:

```text
+---------------------------------------------+------------------------------------------------------------------+---------------------+
| TÊN TỆP TIN SCRIPT                          | MÃ BĂM SHA-256 NGUYÊN BẢN (XÁC THỰC 100% BYTE-IDENTICAL)        | TRẠNG THÁI MÃ NGUỒN |
+---------------------------------------------+------------------------------------------------------------------+---------------------+
| 01_verify_table_owner.sql                   | 549DB9E65EA21B8EA6C87AFF46AA9A085A7E9369649E0024D3E6D847CC913BFB | GIỮ NGUYÊN 100%     |
| 02_safe_uuid_array.sql                      | 31D27B73F0257AE3278E8A6EF5499F90F962F263911EAF071D86E571D77057FF | GIỮ NGUYÊN 100%     |
| 03_all_18_tables_rls_policies.sql           | A26F645C13C93587D5963FE506DD804A1B5F718EB47F1013DE0A1DC29848174C | GIỮ NGUYÊN 100%     |
| 04_multi_phase_migration_and_quarantine.sql | 1589E818DF2620A1BA8505289AF345AEE5DF7130CD2A894747F7F38A1D32B38C | GIỮ NGUYÊN 100%     |
| 05_connection_pool_isolation_test.ts        | 2EEF7C2DA1E80C26050523847BCB19DEB013BCEF4A9FDD6A467106142B691684 | GIỮ NGUYÊN 100%     |
| 06_database_verified_security_context.sql   | A4D10076A7708C88015299F7D9E9F4D86B0C0E1F5E5F9CA6884944885AA3951D | GIỮ NGUYÊN 100%     |
+---------------------------------------------+------------------------------------------------------------------+---------------------+
```

### Bảng Ma trận Đối chiếu Kỹ thuật Chi tiết:
| STT | Nội dung Thiết kế Mục tiêu Rev 6.2.2.3 | Hiện trạng Script Hiện tại | Khoảng cách Kỹ thuật Hiện tại (Gap) | Kế hoạch Xử lý sau Phê duyệt (Bước 3) |
|:---:|:---|:---|:---|:---|
| 01 | `01_verify_table_owner.sql`<br>Kiểm tra quyền sở hữu bảng và `SECURITY INVOKER`. | Đã có hàm kiểm tra Table Owner cho các bảng nghiệp vụ. | Chưa kiểm tra quyền sở hữu bảng kỹ thuật `_db_security_secret`. | Bổ sung kiểm tra bảng secret tại Bước 3. |
| 02 | `02_safe_uuid_array.sql`<br>Ép kiểu mảng an toàn Fail-Closed. | Đã triển khai hàm ép kiểu Fail-Closed. | Khớp 100% thiết kế. Không có khoảng cách. | Giữ nguyên mã nguồn. |
| 03 | `03_all_18_tables_rls_policies.sql`<br>RLS gọi hàm `is_security_context_valid()`. | RLS gọi hàm thẩm định context. | Hàm thẩm định hiện tại đang dựa trên MD5 của Script 06. | Đồng bộ tích hợp HMAC-SHA256 mới ở Bước 3. |
| 04 | `04_multi_phase_migration_and_quarantine.sql`<br>Lock First; Khóa 64-bit `8583000000000001`; Exclusive Pool Lease; Cấm Tx Pooling; 3 trường hợp 55P03; Cleanup 2 nhánh riêng biệt. | Đang dùng `hashtext()` (int4); chỉ log `holding_pid`; **CHỈ CÓ TRIGGER TRÊN `order_items` VÀ `product_variants`**. | **GAP:** Thiếu trigger trên `orders`; dùng khóa 32-bit; thiếu cơ chế xử lý TRUE/FALSE của try lock; thiếu cleanup 2 nhánh. | Viết lại quy trình lock bigint, áp dụng Single Acquire Policy, bổ sung trigger bảng `orders` ở Bước 3. |
| 05 | `05_connection_pool_isolation_test.ts`<br>Test suite 11 test cases kèm Concurrency Test 2 session. | Đã có 10 test an ninh cơ bản. | Chưa có module test đồng thời 2 session thực tế bắt mã lỗi `55P03`. | Bổ sung module test 2 session ở Bước 3. |
| 06 | `06_database_verified_security_context.sql`<br>Ranh giới Signing Oracle (OPEN); dùng `tenant_users`; HMAC-SHA256 chuẩn. | Lưu plaintext secret MD5 trong `_db_security_secret`; tính signature bằng MD5; thiếu constant-time 32 bytes. | **GAP:** Chưa có HMAC-SHA256 chuẩn; chưa có constant-time 32-bit; secret chưa mã hóa. | Viết lại toàn bộ hàm ký và thẩm định theo chuẩn HMAC-SHA256 và constant-time ở Bước 3. |

---

## 6. DANH MỤC BẢNG GHI NHẬN LỖI (DEFECT REGISTER REV 6.2.2.3)

Hồ sơ Audit [BS-V2-ARCH-25](file:///e:/PROJECTS/bestsell.vn/v2/docs/architecture/25_bs_v2_arch_15_8_3_audit_report.md) ghi nhận đầy đủ 38 lỗi chuẩn hóa (14 Critical, 18 High, 5 Medium, 1 Low), bổ sung 03 điểm kỹ thuật Rev 6.2.2.3:

```text
+---------------------------------------------------------------------------------------------------------------------------------------+
| DEFECT ID        | MÔ TẢ LỖI                               | MỨC ĐỘ   | SCRIPT LIÊN QUAN | TRẠNG THÁI HIỆN TẠI| ĐIỀU KIỆN ĐÓNG DEFECT           |
+---------------------------------------------------------------------------------------------------------------------------------------+
| DEF-REV6.2.2.3-01| Thiếu đặc tả tương thích giữa Session   | HIGH     | Kiến trúc Pooler | DESIGN COMPLETE /  | Cấm PgBouncer Tx Pooling;       |
|                  | Lock và PgBouncer Transaction Pooling.  |          | & Runner         | NOT VERIFIED       | yêu cầu session pinning chuẩn.  |
+---------------------------------------------------------------------------------------------------------------------------------------+
| DEF-REV6.2.2.3-02| Giải thích chưa đầy đủ về SQLSTATE 55P03| MEDIUM   | Migration Runner | DESIGN COMPLETE /  | Phân biệt rành mạch 3 trường hợp|
|                  | dễ gây ngộ nhận hàm trả FALSE tự ném lỗi|          | & Script 04      | SPECIFIED          | Case A (boolean) vs B vs C (app)|
+---------------------------------------------------------------------------------------------------------------------------------------+
| DEF-REV6.2.2.3-03| Thiếu sót ví dụ PL/pgSQL DO Watchdog và | MEDIUM   | Tài liệu Thiết kế| DESIGN COMPLETE /  | Khôi phục toàn vẹn DO $$ ... $$ |
|                  | giải thích vòng đời khi thêm bảng 6 trạng|          | BS-V2-ARCH-26    | DOCUMENTED         | và bảo toàn bảng 6 trạng thái.  |
+---------------------------------------------------------------------------------------------------------------------------------------+
```

---

## 7. BẢNG ĐĂNG KÝ GIỚI HẠN CÒN TỒN TẠI (RESIDUAL LIMITATIONS REGISTER)

Ban Kỹ thuật công bố minh bạch và chuẩn mực trạng thái từng tiêu chí kỹ thuật theo quy định:

```text
+-------------------------------------------------------------------------------------------------------+
| TIÊU CHÍ KỸ THUẬT              | TRẠNG THÁI HIỆN TẠI        | PHÂN LOẠI THEO CHUẨN THẨM ĐỊNH           |
+-------------------------------------------------------------------------------------------------------+
| Thiết kế Kiến trúc Bảo mật     | HOÀN TẤT BƯỚC 2 (REV 6.2.2.3)| DESIGN COMPLETE                        |
| Rà soát Mã nguồn Tĩnh 6 Scripts| HOÀN TẤT ĐỐI CHIẾU         | STATIC REVIEWED                          |
| Rủi ro Signing Oracle          | CHƯA TRIỆT TIÊU HOÀN TOÀN  | SIGNING_ORACLE = OPEN                    |
| Xác thực Danh tính Caller      | CHƯA TRIỂN KHAI            | CALLER_IDENTITY_AUTHENTICATION =         |
|                                |                            | NOT IMPLEMENTED                          |
| Xác minh Danh tính Người dùng  | CHƯA XÁC MINH              | USER_IDENTITY_VERIFICATION = NOT VERIFIED|
| Tính Toàn vẹn Context HMAC     | ĐÃ THIẾT KẾ, CHƯA TEST     | HMAC_CONTEXT_INTEGRITY =                 |
|                                |                            | DESIGNED, NOT VERIFIED                   |
| Hiện trạng Plaintext Secret 06 | QUAN SÁT TĨNH TRONG SCRIPT  | STATICALLY OBSERVED                     |
| Cơ chế Truy cập MEK ngoài OS   | CHƯA TRIỂN KHAI            | MEK_ACCESS_MECHANISM = NOT IMPLEMENTED   |
| Giải mã HMAC Secret AES-GCM    | CHƯA KIỂM CHỨNG            | HMAC_SECRET_DECRYPTION = NOT VERIFIED    |
| Trạng thái Vận hành Vault      | CHƯA KIỂM CHỨNG VẬN HÀNH   | DATABASE_VAULT_OPERATIONAL_STATUS =      |
|                                |                            | NOT VERIFIED                             |
| Single Acquire Policy Runner   | ĐÃ THIẾT KẾ, CHƯA CODE     | RUNNER_SINGLE_ACQUIRE_ENFORCEMENT =      |
|                                |                            | DESIGNED, NOT IMPLEMENTED                |
| Chiến lược Kết nối Runner      | ĐÃ THIẾT KẾ EXCLUSIVE LEASE| MIGRATION_CONNECTION_STRATEGY =          |
|                                |                            | DESIGNED, NOT IMPLEMENTED                |
| Tương thích Connection Pooler  | CHƯA KIỂM CHỨNG MÔI TRƯỜNG | MIGRATION_POOLER_COMPATIBILITY =         |
|                                |                            | NOT VERIFIED                             |
| Tự động Terminate Backend      | VÔ HIỆU HÓA HOÀN TOÀN      | WATCHDOG_AUTOMATIC_TERMINATION = DISABLED|
| Hành động của Watchdog         | YÊU CẦU OPERATOR XÁC NHẬN  | WATCHDOG_ACTION =                        |
|                                |                            | REQUIRE_OPERATOR_CONFIRMATION            |
| Rủi ro Race PID Recycling      | RỦI RO THẶNG DƯ (CÔNG KHAI)| PID_REUSE_RACE = RESIDUAL RISK           |
| Kiểm thử trên PostgreSQL 16    | CHƯA THỰC THI (CHỜ BƯỚC 3)  | POSTGRESQL_16_RUNTIME_TEST =             |
|                                |                            | NOT PERFORMED                            |
| Triển khai Mã nguồn SQL Mới    | CHƯA SỬA MÃ NGUỒN          | NOT YET CODED (SCOPE FROZEN)             |
| Trigger trên bảng orders       | CHƯA CÓ TRONG SCRIPT 04    | SCRIPT GAP CONFIRMED                     |
| Đáp ứng Quy tắc BR-CUST-001    | ĐÁP ỨNG MỘT PHẦN           | PARTIALLY MEETS (SCHEMA FROZEN)          |
| Trạng thái Toàn hệ thống       | BẢN THIẾT KẾ KỸ THUẬT      | NOT PRODUCTION READY                     |
+-------------------------------------------------------------------------------------------------------+
```

---

## 8. ĐIỂM DỪNG BẮT BUỘC BƯỚC 2 (STEP 2 REV 6.2.2.3 SIGN-OFF GATE)

- Bản thiết kế kỹ thuật **BS-V2-ARCH-26 (Phiên bản Rev 6.2.2.3)** đã hoàn tất toàn bộ 03 nội dung hiệu chỉnh tính toàn vẹn hồ sơ cuối cùng theo Lệnh chỉ đạo của Chủ đầu tư.
- **Cam kết tuân thủ tuyệt đối:**
  1. Chưa sửa bất kỳ ký tự nào trong 6 scripts hiện tại (đối chiếu SHA-256 byte-identical).
  2. Không tạo bảng, cột, trigger, function hoặc bất kỳ database object nào.
  3. Không thực hiện migration dữ liệu.
  4. Không thay đổi BestSell V1.
  5. Tuyệt đối không tuyên bố Production Ready hay PostgreSQL 16 đã kiểm thử (trạng thái: `POSTGRESQL_16_RUNTIME_TEST = NOT PERFORMED`).
  6. **Chính thức DỪNG LẠI TẠI ĐÂY**, chờ đợi kết quả thẩm định độc lập từ Chủ đầu tư và Đơn vị Thẩm định trước khi quyết định chuyển sang Bước 3.
