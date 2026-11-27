(function () {
    'use strict';

    const billing = Boolean(document.getElementById('selectPlanToPay'));
    if (!billing) window.renderPublicShell('pricing');

    const plans = [
        {
            id: 'trial', name: 'Gói khởi nghiệp', price: 0,
            items: ['1 cửa hàng trực tuyến trên BestSell', 'Đường dẫn mặc định của BestSell', 'Đăng sản phẩm, giỏ hàng và nhận đơn hàng', 'Tiền bán hàng chuyển thẳng về tài khoản ngân hàng của cửa hàng', 'Nâng cấp lên Pro hoặc Enterprise để nhận 1 tên miền phụ (subdomain)', 'Tạo ảnh quảng cáo và mã QR cho Zalo, Facebook']
        },
        {
            id: 'starter', name: 'Starter', price: 199000,
            items: ['1 website', 'Tối đa 10 landing page', '500 AI Credits/tháng']
        },
        {
            id: 'pro_agency', name: 'Pro', price: 499000,
            items: ['Quản lý nhiều dự án', 'Công cụ dành cho sàn bất động sản', '2.000 AI Credits/tháng']
        },
        {
            id: 'enterprise', name: 'Enterprise', price: 1999000,
            items: ['Quản lý nhân sự theo vai trò', 'Tích hợp hệ thống doanh nghiệp', 'Quản lý hạn mức AI theo phòng ban']
        }
    ];
    function renderPlans(annual = false) {
        document.getElementById('plansGrid').innerHTML = plans.map(plan => {
            const trial = plan.id === 'trial';
            const price = annual && !trial ? plan.price * 12 : plan.price;
            const label = annual && !trial ? 'Xem gói trả theo tháng' : trial ? 'Kích hoạt gói khởi nghiệp (0đ)' : 'Chọn gói ' + plan.name;
            const href = trial ? 'billing.html#trialOffer' : 'billing.html?plan=' + plan.id + '#gia-han';
            let action = '<a class="btn btn-secondary btn-sm" href="' + href + '">' + label + '</a>';
            if (billing && trial) {
                action = '<button type="button" class="btn btn-primary btn-sm" id="activateTrial" disabled>' + label + '</button><a href="auth.html" id="trialLogin" hidden>Đăng nhập để kích hoạt</a>';
            } else if (billing) {
                action = '<a href="#gia-han" class="btn btn-secondary btn-sm" data-select-paid="' + plan.id + '">' + label + '</a>';
            }
            return `<article class="card" ${trial ? 'id="trialOffer"' : ''} style="display:flex;flex-direction:column;gap:12px">
                <h3 class="h3-card">${plan.name}</h3>
                <p><strong style="font-size:1.4rem">${price.toLocaleString('vi-VN')} ₫</strong><br>${trial ? 'Ưu đãi 3 tháng đầu' : annual ? 'Dự toán theo năm · 12 tháng' : 'Mỗi tháng'}</p>
                <ul style="padding-inline-start:1.2em;flex:1">${plan.items.map(item => '<li>' + item + '</li>').join('')}</ul>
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
            const option = Array.from(select.options).find(option => option.value.split(':')[0] === id);
            if (option) select.value = option.value;
        };
        selectPlan(new URLSearchParams(location.search).get('plan'));
        document.getElementById('plansGrid').addEventListener('click', event => {
            const link = event.target.closest('[data-select-paid]');
            if (link) selectPlan(link.dataset.selectPaid);
        });
        return;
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
            if (total <= 500) recEl.textContent = 'Gợi ý: gói Starter (đã gồm 500 Credits/tháng)';
            else if (total <= 2000) recEl.textContent = 'Gợi ý: gói Pro (2.000 Credits/tháng) hoặc Starter + gói nạp thêm';
            else recEl.textContent = 'Gợi ý: gói Pro + gói nạp thêm hoặc Enterprise';
        }

        calcEstimator();
    
  ['estPages', 'estProds', 'estChat'].forEach(id => document.getElementById(id)?.addEventListener('input', calcEstimator));
})();
