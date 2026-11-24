(function () {
'use strict';

        window.renderPublicShell('support');

        const DOCS = {
            'guide-ai': {
                title: '1. Bắt đầu với AI Website Builder & Visual Studio',
                badge: 'Nguyên mẫu V2+',
                body: `
                    <p style="margin-bottom:10px;">Từ trang chủ hoặc màn hình <strong>AI Builder</strong>, bạn nhập mô tả ngành hàng và phong cách mong muốn. Hệ thống tạo sơ đồ các trang (Trang chủ, Sản phẩm, Giới thiệu, Landing CRO, Liên hệ) cùng bộ khối giao diện tương ứng.</p>
                    <ul style="padding-left:18px;color:var(--text-secondary);font-size:0.88rem;display:flex;flex-direction:column;gap:6px;">
                        <li>Chỉnh sửa từng khối bằng Props Drawer bên phải và xem trước tức thì ở 3 kích thước Desktop / Tablet / Mobile.</li>
                        <li>Sử dụng AI Co-Pilot để viết lại nội dung, sinh thẻ SEO Meta, dịch sang tiếng Anh hoặc gắn nhãn ảnh sản phẩm.</li>
                        <li>Mỗi tác vụ AI tự động ghi log vào sổ AI Credits tại mục Billing.</li>
                    </ul>
                `
            },
            'guide-domain': {
                title: '2. Cấu hình Tên miền phụ & Tên miền riêng (Custom Domain)',
                badge: 'V1 Subdomain chạy thật • Custom SSL đề xuất V2',
                body: `
                    <p style="margin-bottom:10px;">Mỗi website khởi tạo tự động nhận ngay tên miền phụ dạng <span class="mono">tenshop.bestsell.vn</span> (đang hoạt động ở V1 qua <code>.htaccess</code> và <code>includes/tenant.php</code>).</p>
                    <p class="muted-text">Với tên miền riêng (vd: <span class="mono">shop.congty.vn</span>), kiến trúc V2 sử dụng Cloudflare for SaaS CNAME để tự động cấp phát và gia hạn chứng chỉ SSL/TLS miễn phí.</p>
                `
            },
            'guide-payout': {
                title: '3. Thiết lập Tài khoản Thanh toán riêng của từng Cửa hàng',
                badge: 'Quy chuẩn bắt buộc Mục 6',
                body: `
                    <p style="margin-bottom:10px;">Tiền người mua hàng thanh toán trên website thuộc <strong>tài khoản riêng của từng cửa hàng</strong> (Merchant-owned Payment Account).</p>
                    <p class="muted-text">Trong <strong>Tenant Admin → Cấu hình thanh toán cửa hàng</strong>, chủ shop nhập số tài khoản ngân hàng VietQR, cấu hình COD hoặc khóa API cổng thanh toán đứng tên doanh nghiệp của mình. BestSell không giữ hộ dòng tiền đơn hàng bán lẻ.</p>
                `
            },
            'guide-credits': {
                title: '4. Cơ chế 2 ví AI Credits (Plan Credits & Top-up Credits)',
                badge: 'Định hướng đã duyệt',
                body: `
                    <p style="margin-bottom:10px;">BestSell tách biệt hoàn toàn 2 nguồn AI Credits:</p>
                    <ul style="padding-left:18px;color:var(--text-secondary);font-size:0.88rem;display:flex;flex-direction:column;gap:6px;">
                        <li><strong>Plan AI Credits:</strong> Cấp theo gói thuê bao hàng tháng/năm, ưu tiên trừ trước.</li>
                        <li><strong>Top-up AI Credits:</strong> Gói mua thêm riêng, không bị xóa khi qua chu kỳ mới, chỉ dùng khi ví Plan Credits về 0.</li>
                    </ul>
                `
            },
            'guide-rbac': {
                title: '5. Phân quyền Nhân sự & Vai trò Hệ thống (RBAC)',
                badge: 'Theo BS-V2-ARCH-05',
                body: `
                    <p style="margin-bottom:10px;">Hệ thống phân tách rạch ròi giữa <strong>Platform Admin</strong> (quản trị toàn sàn) và các vai trò cấp độ <strong>Tenant</strong> (Owner, Admin, Store Manager, Content Editor, Marketing, Read-only Analyst) cũng như <strong>Buyer</strong>.</p>
                    <p class="muted-text">Bạn có thể kiểm tra ngay ma trận quyền thực tế bằng bộ chọn RBAC ở thanh trên cùng trong Workspace.</p>
                `
            }
        };

        const FAQS = [
            { q: 'BestSell có phải chỉ là một trang landing page giới thiệu không?', a: 'Không. Phiên bản thiết kế V2+ tổ chức rõ thành website SaaS đa trang với các cổng chức năng riêng: Trang chủ, Nền tảng AI, AI Builder, Kho mẫu & 6 Demo độc lập, Khách hàng thực tế, Bảng giá, Hỗ trợ, Auth, Platform Admin, Tenant Admin, Commerce và Billing.' },
            { q: 'Tiền khách mua hàng trên website sẽ chuyển về đâu?', a: 'Chuyển thẳng về tài khoản ngân hàng / VietQR / cổng thanh toán riêng của từng cửa hàng đã cấu hình trong Tenant Admin.' },
            { q: 'Credits theo gói và Credits mua thêm có gộp chung không?', a: 'Không. Hai ví được hiển thị và theo dõi riêng biệt trong Billing & AI Credits. Ví theo gói được trừ trước, ví mua thêm giữ nguyên số dư khi hết chu kỳ.' },
            { q: 'Những tính năng nào hiện đã chạy thật trên máy chủ V1?', a: 'Đăng ký/đăng nhập V1 (SQLite/MySQL), tạo đa website subdomain, bộ chỉnh sửa V1, form tiếp nhận Lead CRM, trang quản trị Master Admin V1 và API v1 cho ứng dụng Flutter.' }
        ];

        function showDoc(id, btn) {
            const doc = DOCS[id];
            document.querySelectorAll('#docsMenu button').forEach(b => {
                b.className = b === btn ? 'btn btn-ink btn-sm' : 'btn btn-ghost btn-sm';
            });
            document.getElementById('docContentCard').innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
                    <h2 class="h2-section">${doc.title}</h2>
                    <span class="pill pill-proto">${doc.badge}</span>
                </div>
                ${doc.body}
            `;
        }

        function renderFaq() {
            const q = (document.getElementById('faqSearch').value || '').toLowerCase();
            const list = FAQS.filter(f => !q || (f.q + ' ' + f.a).toLowerCase().includes(q));
            document.getElementById('faqList').innerHTML = list.map((f, idx) => `
                <details class="card-subtle" style="padding:12px 14px;" ${idx === 0 ? 'open' : ''}>
                    <summary style="font-weight:700;font-size:0.88rem;cursor:pointer;">${f.q}</summary>
                    <p class="muted-text" style="margin-top:8px;font-size:0.84rem;">${f.a}</p>
                </details>
            `).join('');
        }

        function renderTickets() {
            const st = window.BestSellStore.get();
            document.getElementById('ticketTableBody').innerHTML = st.tickets.map(t => `
                <tr>
                    <td class="mono">${t.id}</td>
                    <td><strong>${t.subject}</strong></td>
                    <td>${t.category}</td>
                    <td><span class="pill pill-proto">${t.status}</span></td>
                    <td class="muted-text">${t.createdAt}</td>
                </tr>
            `).join('');
        }

        function submitTicket() {
            const subj = document.getElementById('tkSubject').value.trim();
            if (!subj) return window.showToast('Vui lòng nhập tiêu đề yêu cầu.', 'warn');
            const cat = document.getElementById('tkCategory').value;
            window.BestSellStore.update(st => {
                st.tickets.unshift({
                    id: 'TK-' + Math.floor(910 + Math.random() * 89),
                    subject: subj,
                    category: cat,
                    status: 'Mới tiếp nhận (Mô phỏng)',
                    createdAt: new Date().toISOString().slice(0, 10)
                });
            });
            document.getElementById('tkSubject').value = '';
            renderTickets();
            window.showToast('Đã ghi nhận ticket hỗ trợ mô phỏng.');
        }

        showDoc('guide-ai', document.querySelector('#docsMenu button'));
        renderFaq();
        renderTickets();
    
document.addEventListener('click', (e) => {
    const doc = e.target.closest('[data-sup-doc]');
    if (doc) { showDoc(doc.getAttribute('data-sup-doc'), doc); return; }
    if (e.target.closest('[data-sup-act="submit"]')) submitTicket();
  });
  document.getElementById('faqSearch')?.addEventListener('input', renderFaq);
})();
