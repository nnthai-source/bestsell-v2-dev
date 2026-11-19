# BestSell V2 — iPhone Staging Site (Worker ESM + D1)

Gói staging riêng cho OpenAI Sites (`project_id` giữ nguyên trong `.openai/hosting.json`), dùng hoàn toàn dữ liệu giả (Mộc Vị `mocvi-farm` và cửa hàng đối chứng `aurasleep-demo`).

## Cấu trúc build đầu ra (`dist/`)
- `dist/server/index.js`: Cloudflare Worker ESM (`export default { async fetch(request, env, ctx) }`)
- `dist/.openai/hosting.json`: Manifest Sites (`d1.binding = "DB"`, `r2 = null`, giữ `project_id`)
- `dist/.openai/drizzle/0000_init_staging_orders.sql` & `meta/_journal.json`: Migration D1 tạo bảng `staging_orders` và `staging_sessions` (schema-only)
- `dist/client/saas-ui/`: Toàn bộ UI & tài nguyên công khai `saas-ui` (không kèm `*.md` hay dữ liệu runtime)

## Lệnh build & kiểm định (cho Codex / Sites `commands`)
```json
[
  ["bash", "scripts/build.sh"],
  ["node", "scripts/validate-artifact.mjs"],
  ["node", "scripts/test-worker.mjs"]
]
```
Trên Windows PowerShell (khi chưa có `node`): `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/build.ps1`.

## Runtime Secrets bắt buộc cấu hình trên Sites (chỉ tên biến, không lưu giá trị trong mã)
- `BESTSELL_OWNER_MOCVI_PASSWORD`
- `BESTSELL_OWNER_AURASLEEP_PASSWORD`
- `BESTSELL_EDITOR_MOCVI_PASSWORD`

Mỗi mật khẩu >= 12 ký tự, khác nhau và khác mật khẩu mặc định bản local `8095`.

## Đường dẫn thử nghiệm trên iPhone sau khi Codex publish `owner-private`
- Khách đặt đơn thử Mộc Vị: `/saas-ui/demos/ecommerce/index.html` (hoặc `/mocvi`)
- Chủ shop xem đơn (Mobile): `/saas-ui/tenant-admin.html?tab=orders` (hoặc `/admin`)
