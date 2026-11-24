(function () {
'use strict';

        window.renderPublicShell('pricing');

        let cycle = 'monthly';
        const PLANS = [
            {
                id: 'starter',
                name: 'Starter (Đề xuất)',
                monthly: 290000,
                yearly: 232000,
                credits: '500 AI Credits/tháng',
                badge: 'Khởi sự',
                items: ['1 Website chính thức', 'Tối đa 10 Landing Page', '1 Tên miền riêng + SSL tự động', '2 Tài khoản nhân sự RBAC', '5 GB lưu trữ Media CDN', 'Tài khoản nhận tiền riêng của shop']
            },
            {
                id: 'pro',
                name: 'Pro (Đề xuất)',
                monthly: 790000,
                yearly: 632000,
                credits: '2.000 AI Credits/tháng',
                badge: 'Tăng trưởng & Ads',
                highlight: true,
                items: ['3 Website độc lập', 'Tối đa 50 Landing Page CRO', 'Không giới hạn tên miền riêng', '10 Tài khoản nhân sự + Phân quyền chi tiết', 'Đầy đủ 8 Module cắm ghép + Đa ngôn ngữ', 'Ưu tiên hàng đợi AI & Phân tích kinh doanh']
            },
            {
                id: 'enterprise',
                name: 'Enterprise (Theo hợp đồng)',
                monthly: 2490000,
                yearly: 1990000,
                credits: '10.000+ AI Credits/tháng',
                badge: 'Chuỗi & Tập đoàn',
                items: ['Không giới hạn Website & Landing Page', 'Không giới hạn tài khoản nhân sự RBAC', 'Phương án Dedicated Database Silo riêng', 'Kết nối ERP / Webhook / API doanh nghiệp', 'Mẫu thiết kế độc quyền & SLA cam kết', 'Quản lý hạn mức AI theo từng phòng ban']
            }
        ];

        function setBillingCycle(next) {
            cycle = next;
            document.getElementById('cycleMonthlyBtn').classList.toggle('active', next === 'monthly');
            document.getElementById('cycleYearlyBtn').classList.toggle('active', next === 'yearly');
            renderPlans();
        }

        function renderPlans() {
            document.getElementById('plansGrid').innerHTML = PLANS.map(p => {
                const price = cycle === 'monthly' ? p.monthly : p.yearly;
                return `
                    <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;${p.highlight ? 'border:2px solid var(--primary-accent);box-shadow:var(--shadow-md);' : ''}">
                        <div>
                            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                                <h3 class="h3-card">${p.name}</h3>
                                <span class="pill ${p.highlight ? 'pill-proto' : 'pill-neutral'}">${p.badge}</span>
                            </div>
                            <div style="font-size:1.75rem;font-weight:800;margin-bottom:4px;">${price.toLocaleString('vi-VN')}₫ <span class="muted-text" style="font-size:0.82rem;font-weight:500;">/ tháng</span></div>
                            <div style="margin-bottom:14px;">
                                <span class="pill pill-live"><i class="fa-solid fa-bolt"></i> Bao gồm ${p.credits}</span>
                            </div>
                            <ul style="list-style:none;display:flex;flex-direction:column;gap:8px;font-size:0.84rem;color:var(--text-secondary);margin-bottom:18px;">
                                ${p.items.map(i => `<li><i class="fa-solid fa-check" style="color:#059669;margin-right:8px;"></i>${i}</li>`).join('')}
                            </ul>
                        </div>
                        <div style="display:flex;gap:8px;">
                            <a href="auth.html?plan=${p.id}" class="btn ${p.highlight ? 'btn-primary' : 'btn-secondary'} btn-sm" style="flex:1;">Chọn gói (Xem trước)</a>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function calcEstimator() {
            const pages = Number(document.getElementById('estPages').value);
            const prods = Number(document.getElementById('estProds').value);
            const chat = Number(document.getElementById('estChat').value);
            document.getElementById('estPagesVal').textContent = pages;
            document.getElementById('estProdsVal').textContent = prods;
            document.getElementById('estChatVal').textContent = chat;

            const total = pages * 40 + prods * 8 + chat * 2;
            document.getElementById('estTotalCredits').textContent = total.toLocaleString('vi-VN');
            const recEl = document.getElementById('estRecommend');
            if (total <= 500) recEl.textContent = 'Gợi ý: Gói Starter (đã gồm 500 Credits/tháng)';
            else if (total <= 2000) recEl.textContent = 'Gợi ý: Gói Pro (2.000 Credits/tháng) hoặc Starter + Nạp Top-up';
            else recEl.textContent = 'Gợi ý: Gói Pro + Gói Nạp Top-up hoặc Enterprise';
        }

        renderPlans();
        calcEstimator();
    
document.addEventListener('click', (e) => {
    const c = e.target.closest('[data-pr-cycle]');
    if (c) setBillingCycle(c.getAttribute('data-pr-cycle'));
  });
  ['estPages', 'estProds', 'estChat'].forEach(id => document.getElementById(id)?.addEventListener('input', calcEstimator));
})();
