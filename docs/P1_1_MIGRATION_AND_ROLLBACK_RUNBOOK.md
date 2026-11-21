# BESTSELL V2 — P1.1 Migration, Rollback & Locked P1.3 AI Credits Ledger Runbook (`SPEC-GLP-ML-V1.1`)

## 1. Phạm vi & Quy tắc An toàn
- Áp dụng **duy nhất trên môi trường local/dev (`8103`)**. Không chạy trên staging hoặc production.
- Migration `0013_add_glp_pages_and_versions.sql` là **additive-only & idempotent** (`CREATE TABLE IF NOT EXISTS` cho `schema_migrations`, `glp_pages`, `glp_page_locales`, `glp_page_versions`, `media_asset_rights`). Không sử dụng `ALTER TABLE` trên bảng hiện hữu nên không có rủi ro lỗi lặp cột (`duplicate column name`).

## 2. Quy trình áp dụng Migration `0013` (Bắt buộc đủ 4 bước qua `scripts/apply-migration-0013-local.mjs`)
1. **Kiểm tra hiện trạng schema & lịch sử migration:**
   - Chạy `PRAGMA integrity_check;` trên `adr271-anty-8103.sqlite`.
   - Kiểm tra bảng `schema_migrations` và `sqlite_master` xem `0013_add_glp_pages_and_versions` đã áp dụng chưa (nếu đã có, dừng an toàn, không chạy lại).
   - Ghi nhận checksum số dòng của toàn bộ bảng lõi (`users`, `store_memberships`, `re_projects`, `deals`, `staging_orders`, `staging_studio_pages`, `media_assets`, `tenant_entitlements`).
2. **Sao lưu có kiểm chứng:**
   - Checkpoint WAL (`PRAGMA wal_checkpoint(TRUNCATE);`) rồi tạo bản chụp `backups/adr271-anty-8103.pre-0013.<timestamp>.sqlite`.
   - Mở lại tệp backup, chạy `PRAGMA integrity_check;` và xác nhận số dòng trùng khớp 100% với bản gốc.
3. **Dry-run trên bản sao tạm & Diễn tập phục hồi:**
   - Nhân bản bản backup sang `backups/dryrun-0013.<timestamp>.sqlite`.
   - Chạy `0013` **2 lần liên tiếp** trên bản dry-run để xác nhận idempotent 100% và toàn bộ bảng cũ nguyên vẹn.
   - Kiểm chứng khả năng phục hồi bằng cách mở lại bản backup và xác minh dữ liệu nền không suy giảm, sau đó xóa tệp dry-run tạm.
4. **Áp dụng lên DB local/dev:**
   - Chỉ chạy khi bước 1–3 đạt 100%. Ghi nhận `0013_add_glp_pages_and_versions` vào `schema_migrations`.

## 3. Quy tắc Phục vụ Public GLP Bất biến (Published Snapshot Isolation)
- Tuyến công khai `GET /api/public/glp/:store/:slug?lang=...` **chỉ đọc từ**:
  - `glp_pages.published_json`, `glp_pages.published_base_locale`, `glp_pages.published_theme_id`
  - `glp_page_locales.published_overrides_json`, `glp_page_locales.published_seo_json` (khi `published_at IS NOT NULL`)
- Tuyệt đối không đọc `draft_json` hay `draft_overrides_json`, và không kiểm tra trạng thái bản nháp (`needs_update` / `draft`) để ẩn bản dịch đã xuất bản.
- Khi nội dung gốc thay đổi qua `PUT /api/glp/pages/:id/draft`:
  - Các locale bị ảnh hưởng chuyển `status = 'needs_update'` và ghi danh sách `stale_section_ids_json`.
  - Bản dịch đã xuất bản (`published_overrides_json`) **vẫn phục vụ nguyên vẹn** cho khách truy cập.

## 4. Phương án Khôi phục (Rollback Plan — Không xóa dữ liệu tự động)
1. **Ưu tiên số 1 — Ngắt tính năng không mất dữ liệu (`ENABLE_GLP_P1=0`):**
   - Đặt biến môi trường `ENABLE_GLP_P1=0` → toàn bộ tuyến `/api/glp/*` và `/api/public/glp/*` trả ngay `503 GLP_FEATURE_DISABLED`.
   - 100% tính năng BESTSELL hiện hữu (Auth V2, BĐS, Studio cũ, Media Hub, Đơn hàng) tiếp tục chạy bình thường, **bảo toàn toàn bộ dữ liệu mới phát sinh**.
2. **Khôi phục cấp trang (1 trang lỗi / xuất bản nhầm):**
   - Gọi `POST /api/glp/pages/:id/restore/:versionId` từ bảng lịch sử bất biến `glp_page_versions`.
3. **Cấm thao tác phá hủy tự động:**
   - **KHÔNG** tự động chạy `DROP TABLE`.
   - **KHÔNG** ghi đè toàn bộ tệp SQLite bằng bản backup `pre-0013` nếu DB đã phát sinh dữ liệu mới ở các bảng khác (`users`, `deals`, `re_projects`, `staging_orders`).
   - Mọi thao tác xóa bảng hoặc xóa dữ liệu cần **phê duyệt riêng bằng văn bản của Chủ dự án** và phải xuất bản lưu trữ JSON (`backups/glp-archive.<timestamp>.json`) trước khi thực hiện.

## 5. Hợp đồng Kiến trúc Sổ cái AI Credits đã khóa cho P1.3 (Chưa triển khai ở P1.1)
Thiết kế chuẩn bị cho Migration `0014` ở P1.3 gồm 2 bảng `tenant_ai_credit_wallets` (kèm cột `version INTEGER` cho optimistic concurrency) và `tenant_ai_credit_ledger` (`UNIQUE(store_id, idempotency_key)`):
1. **6 nghiệp vụ kế toán đầy đủ:**
   - `ALLOCATE`: Cấp phát hạn mức gói hàng tháng (`+plan_credits`).
   - `TOPUP`: Nạp thêm ví mua ngoài (`+topup_credits`).
   - `RESERVE` → `SETTLE`: Tạm giữ Credits theo ước tính trước khi gọi dịch, chốt trừ thật khi hoàn tất (`-plan_credits` trước, sau đó mới trừ `-topup_credits`).
   - `REFUND`: Tự động ghi bút toán bù (`+credits_delta`, tham chiếu `parent_tx_id`) khi adapter lỗi, timeout hoặc hủy.
   - `ADJUST`: Điều chỉnh kiểm toán có lý do bắt buộc & ghi `auth_audit_logs` (chỉ `platform_admin`).
   - `RECONCILE`: Đối soát bất biến `SUM(ledger.credits_delta) === (plan_credits + topup_credits)` → `discrepancy === 0`.
2. **Idempotency & Chống Race Condition / Timeout:**
   - Mọi lệnh trừ/nạp/hoàn bắt buộc mang `idempotency_key` duy nhất trong phạm vi `store_id`; gửi lại cùng khóa trả đúng giao dịch cũ, không trừ lặp.
   - Lệnh trừ ví dùng cập nhật nguyên tử có điều kiện (`WHERE store_id = ? AND version = ? AND (plan_credits + topup_credits) >= ?`) để chống chi tiêu vượt số dư khi có nhiều request đồng thời.
   - Giao dịch ở trạng thái `RESERVED` vượt quá TTL (mặc định 5 phút) do timeout sẽ được bộ quét hoàn trả (`REFUND`) tự động và đánh dấu `EXPIRED_REFUNDED` để không khóa Credits vĩnh viễn của tenant.
