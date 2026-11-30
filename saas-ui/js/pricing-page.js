(function () {
    'use strict';

    const billing = Boolean(document.getElementById('selectPlanToPay'));
    if (!billing) window.renderPublicShell('pricing');

    const plans = [
        {
            id: 'trial',
            name: 'Gói khởi nghiệp',
            price: 0,
            badge: 'Trải nghiệm miễn phí',
            items: [
                '1 cửa hàng trực tuyến chuẩn nhận diện BestSell',
                'Đường dẫn mặc định (*.bestsell.vn) hoặc subdomain riêng',
                'Đăng sản phẩm, giỏ hàng chuẩn SEO và nhận đơn tức thì',
                'Tiền bán hàng chuyển thẳng 100% về tài khoản ngân hàng của shop (VietQR Pro)',
                'Tạo ảnh quảng cáo sản phẩm và mã QR cho Zalo, Facebook',
                '500 AI Credits trải nghiệm tạo mô tả & banner'
            ]
        },
        {
            id: 'starter',
            name: 'Starter',
            price: 199000,
            badge: 'Khuyên dùng cho shop mới',
            items: [
                '⭐ <strong>Thừa hưởng toàn bộ tính năng của Gói Khởi nghiệp</strong>',
                '01 Website bán hàng kèm Subdomain thương hiệu riêng (*.bestsell.vn)',
                'Tối đa 10 Landing Pages tối ưu chuyển đổi & chuẩn SEO',
                '1.500 AI Credits / chu kỳ 3 tháng (500 credits/tháng)',
                'Quản lý kho hàng & tính giá vốn xuất kho bình quân (WAC)',
                'Quản trị tập trung đơn hàng & chăm sóc khách hàng',
                'Sao lưu dữ liệu tự động & hỗ trợ kỹ thuật tiêu chuẩn'
            ]
        },
        {
            id: 'pro_agency',
            name: 'Pro',
            price: 399000,
            badge: 'Phổ biến nhất (Khuyên dùng)',
            featured: true,
            items: [
                '⭐ <strong>Thừa hưởng toàn bộ tính năng của Gói Starter</strong>',
                'Hỗ trợ gắn Tên miền riêng độc lập (.vn, .com, .net,...)',
                'Phân quyền mời nhân viên tham gia quản trị bán hàng (RBAC)',
                '6.000 AI Credits / chu kỳ 3 tháng (2.000 credits/tháng)',
                'Công cụ bán hàng đa kênh & chăm sóc khách hàng tự động',
                'Tăng tốc truy cập qua Cloudflare CDN toàn cầu & SSL bảo mật',
                'Báo cáo phân tích doanh thu & hiệu quả kinh doanh chuyên sâu'
            ]
        },
        {
            id: 'enterprise',
            name: 'Enterprise',
            price: 999000,
            badge: 'Doanh nghiệp & Chuỗi',
            items: [
                '⭐ <strong>Thừa hưởng toàn bộ tính năng của Gói Pro</strong>',
                'Quản trị chuỗi nhiều chi nhánh & kho hàng phân tán',
                'Không giới hạn số lượng nhân viên & phân quyền chi tiết vai trò',
                '30.000 AI Credits / chu kỳ 3 tháng (10.000 credits/tháng)',
                'Kênh hỗ trợ kỹ thuật 1-1 chuyên biệt (Hotline/Zalo 24/7)',
                'Tích hợp API hệ thống doanh nghiệp (ERP, CRM, Kế toán) theo yêu cầu',
                'Cam kết SLA 99.9% uptime & máy chủ tài nguyên riêng'
            ]
        }
    ];

    function renderPlans(annual = false) {
        document.getElementById('plansGrid').innerHTML = plans.map(plan => {
            const trial = plan.id === 'trial';
            const price = annual && !trial ? plan.price * 4 : plan.price;
            const cycleText = trial
                ? 'Ưu đãi 3 tháng đầu (0đ)'
                : annual
                    ? 'Dự toán 12 tháng · Trả 1 lần tiết kiệm'
                    : 'Mỗi chu kỳ là 03 tháng (~' + Math.round(plan.price / 3).toLocaleString('vi-VN') + ' đ/tháng)';
            const label = annual && !trial ? 'Xem gói 12 tháng' : trial ? 'Kích hoạt gói khởi nghiệp (0đ)' : 'Chọn gói ' + plan.name;
            const href = trial ? 'billing.html#trialOffer' : 'billing.html?plan=' + plan.id + (annual ? '&cycle=12m' : '&cycle=3m') + '#gia-han';
            let action = '<a class="btn ' + (plan.featured ? 'btn-primary' : 'btn-secondary') + ' btn-sm" href="' + href + '">' + label + '</a>';
            if (billing && trial) {
                action = '<button type="button" class="btn btn-primary btn-sm" id="activateTrial" disabled>' + label + '</button><a href="auth.html" id="trialLogin" hidden>Đăng nhập để kích hoạt</a>';
            } else if (billing) {
                action = '<a href="#gia-han" class="btn ' + (plan.featured ? 'btn-primary' : 'btn-secondary') + ' btn-sm" data-select-paid="' + plan.id + '">' + label + '</a>';
            }
            return `<article class="card" ${trial ? 'id="trialOffer"' : ''} style="display:flex;flex-direction:column;gap:12px;position:relative;${plan.featured ? 'border:2px solid var(--primary-accent);box-shadow:0 8px 24px rgba(26,115,232,0.12);' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
                    <h3 class="h3-card" style="margin:0;">${plan.name}</h3>
                    <span class="pill ${plan.featured ? 'pill-live' : 'pill-proto'}" style="font-size:0.68rem;padding:2px 8px;">${plan.badge}</span>
                </div>
                <div>
                    <strong style="font-size:1.45rem;color:var(--text-primary);display:block;margin-bottom:2px;">${price.toLocaleString('vi-VN')} ₫</strong>
                    <span class="muted-text" style="font-size:0.8rem;display:inline-block;line-height:1.3;">${cycleText}</span>
                </div>
                <ul style="padding-inline-start:1.2em;flex:1;font-size:0.85rem;line-height:1.55;display:flex;flex-direction:column;gap:6px;">${plan.items.map(item => '<li>' + item + '</li>').join('')}</ul>
                ${action}
            </article>`;
        }).join('');
    }

    renderPlans();

    if (!billing) {
        document.querySelectorAll('[data-pr-cycle]').forEach(button => {
            button.addEventListener('click', () => {
                document.querySelectorAll('[data-pr-cycle]').forEach(item => {
                    const selected = item === button;
                    item.classList.toggle('active', selected);
                    item.setAttribute('aria-pressed', String(selected));
                });
                renderPlans(button.dataset.prCycle === 'yearly');
            });
        });
    }

    if (billing) {
        const select = document.getElementById('selectPlanToPay');
        const selectPlan = id => {
            if (!select) return;
            const option = Array.from(select.options).find(option => option.value.split(':')[0] === id);
            if (option) select.value = option.value;
        };
        selectPlan(new URLSearchParams(location.search).get('plan'));
        document.getElementById('plansGrid')?.addEventListener('click', event => {
            const link = event.target.closest('[data-select-paid]');
            if (link) selectPlan(link.dataset.selectPaid);
        });
        return;
    }

    function calcEstimator() {
        const pages = Number(document.getElementById('estPages')?.value || 4);
        const prods = Number(document.getElementById('estProds')?.value || 40);
        const chat = Number(document.getElementById('estChat')?.value || 100);
        const elP = document.getElementById('estPagesVal');
        const elPr = document.getElementById('estProdsVal');
        const elC = document.getElementById('estChatVal');
        if (elP) elP.textContent = pages;
        if (elPr) elPr.textContent = prods;
        if (elC) elC.textContent = chat;

        const total = pages * 40 + prods * 8 + chat * 2;
        const totalEl = document.getElementById('estTotalCredits');
        if (totalEl) totalEl.textContent = total.toLocaleString('vi-VN');
        const recEl = document.getElementById('estRecommend');
        if (recEl) {
            if (total <= 500) recEl.textContent = 'Gợi ý: gói Starter (đã gồm 1.500 Credits/3 tháng ~ 500 Credits/tháng)';
            else if (total <= 2000) recEl.textContent = 'Gợi ý: gói Pro (6.000 Credits/3 tháng ~ 2.000 Credits/tháng) hoặc Starter + gói nạp thêm';
            else recEl.textContent = 'Gợi ý: gói Enterprise (30.000 Credits/3 tháng) hoặc gói Pro + gói nạp thêm';
        }
    }

    calcEstimator();

    ['estPages', 'estProds', 'estChat'].forEach(id => document.getElementById(id)?.addEventListener('input', calcEstimator));
})();
