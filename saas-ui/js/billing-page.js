(function () {
'use strict';

        window.renderWorkspaceShell({ active: 'billing', mode: 'tenant', title: 'AI Credits & Thanh toán' });

        function switchBillTab(tab, btn) {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('#bill-ledger, #bill-invoices').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('bill-' + tab).classList.add('active');
        }

        function renderBilling() {
            const st = window.BestSellStore.get();
            document.getElementById('planCreditRemain').textContent = st.credits.planRemaining.toLocaleString('vi-VN');
            document.getElementById('planAllowance').textContent = st.credits.planAllowance.toLocaleString('vi-VN');
            document.getElementById('planResetDate').textContent = st.credits.planResetDate;
            const pct = Math.min(100, Math.round((st.credits.planRemaining / Math.max(1, st.credits.planAllowance)) * 100));
            document.getElementById('planCreditBar').style.width = pct + '%';

            document.getElementById('topupCreditRemain').textContent = st.credits.topupRemaining.toLocaleString('vi-VN');
            document.getElementById('subPlanName').textContent = st.subscription.planName;
            document.getElementById('subStatusBadge').textContent = st.subscription.status;
            document.getElementById('subRenewDate').textContent = st.subscription.renewsAt;

            const quotas = [
                { label: 'Website', used: st.stores.length, max: st.subscription.websitesLimit },
                { label: 'Landing Page', used: st.landingPages.length, max: st.subscription.landingLimit },
                { label: 'Nhân sự RBAC', used: st.staff.length, max: st.subscription.staffLimit },
                { label: 'Media Storage (GB)', used: st.subscription.storageUsedGb, max: st.subscription.storageLimitGb }
            ];
            document.getElementById('quotaBarsGrid').innerHTML = quotas.map(q => {
                const p = Math.min(100, Math.round((q.used / q.max) * 100));
                return `
                    <div class="card-subtle" style="padding:12px;">
                        <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:6px;">
                            <span>${q.label}</span>
                            <strong>${q.used} / ${q.max}</strong>
                        </div>
                        <div class="progress-track"><div class="progress-fill" style="width:${p}%;"></div></div>
                    </div>
                `;
            }).join('');

            document.getElementById('ledgerTableBody').innerHTML = st.credits.ledger.map(item => `
                <tr>
                    <td class="mono">${item.id}</td>
                    <td class="muted-text">${item.time}</td>
                    <td><strong>${item.feature}</strong></td>
                    <td>${item.bucket === 'plan' ? '<span class="pill pill-proto">Ví Theo Gói</span>' : '<span class="pill pill-live">Ví Mua Thêm</span>'}</td>
                    <td class="mono" style="font-weight:700;color:${item.delta > 0 ? '#047857' : '#b91c1c'};">${item.delta > 0 ? '+' + item.delta : item.delta} Cr</td>
                    <td>${item.actor}</td>
                </tr>
            `).join('');

            document.getElementById('invoicesTableBody').innerHTML = st.invoices.map(inv => `
                <tr>
                    <td class="mono">${inv.id}</td>
                    <td class="muted-text">${inv.date}</td>
                    <td><strong>${inv.desc}</strong></td>
                    <td><strong>${window.formatVnd(inv.amountVnd)}</strong></td>
                    <td>${inv.method}</td>
                    <td><span class="pill pill-proto">Đã ghi nhận (Mô phỏng)</span></td>
                </tr>
            `).join('');
        }

        function simUseCredits(amount, label) {
            const res = window.BestSellStore.consumeAiCredits(amount, label);
            if (!res.ok) return window.showToast(res.reason, 'error');
            renderBilling();
            window.showToast(`Đã trừ ${amount} Cr (Ví gói: ${res.planUsed}, Ví mua thêm: ${res.topupUsed}).`);
        }

        function simTopup(amount, price) {
            window.BestSellStore.topupAiCredits(amount, price);
            renderBilling();
            window.showToast(`Đã mô phỏng nạp +${amount} AI Credits vào Ví Mua Thêm.`);
        }

        function switchPlanSim(planId) {
            const map = {
                starter: { name: 'Starter (Đề xuất)', sites: 1, lps: 10, staff: 2, storage: 5, cr: 500 },
                pro: { name: 'Pro (Đề xuất)', sites: 3, lps: 50, staff: 10, storage: 50, cr: 2000 },
                enterprise: { name: 'Enterprise (Hợp đồng)', sites: 99, lps: 500, staff: 100, storage: 200, cr: 10000 }
            };
            const cfg = map[planId];
            window.BestSellStore.update(st => {
                st.subscription.planId = planId;
                st.subscription.planName = cfg.name;
                st.subscription.websitesLimit = cfg.sites;
                st.subscription.landingLimit = cfg.lps;
                st.subscription.staffLimit = cfg.staff;
                st.subscription.storageLimitGb = cfg.storage;
                st.credits.planAllowance = cfg.cr;
                st.credits.planRemaining = cfg.cr;
            });
            renderBilling();
            window.showToast('Đã mô phỏng chuyển đổi sang ' + cfg.name);
        }

        renderBilling();
    
document.addEventListener('click', (e) => {
    const u = e.target.closest('[data-bill-use]');
    if (u) { simUseCredits(Number(u.getAttribute('data-bill-use')), u.getAttribute('data-bill-reason') || ''); return; }
    const tp = e.target.closest('[data-bill-topup]');
    if (tp) { const [c, v] = tp.getAttribute('data-bill-topup').split(':').map(Number); simTopup(c, v); return; }
    const tab = e.target.closest('[data-bill-tab]');
    if (tab) { switchBillTab(tab.getAttribute('data-bill-tab'), tab); }
  });
  document.addEventListener('change', (e) => {
    const p = e.target.closest('[data-bill-plan]');
    if (p) switchPlanSim(p.value);
  });
})();
