const PKGS = [
            { name: 'Gói 1: 01 Gối AuraSleep Tiêu chuẩn', price: '690.000₫' },
            { name: 'Gói 2: Combo Đôi (02 Gối)', price: '1.250.000₫' },
            { name: 'Gói 3: Combo Gia Đình (04 Gối)', price: '2.360.000₫' }
        ];

        function selectPkg(idx, el) {
            document.querySelectorAll('.pkg-card').forEach(c => c.classList.remove('active'));
            el.classList.add('active');
            document.getElementById('selectedPkgName').textContent = PKGS[idx].name;
            document.getElementById('selectedPkgPrice').textContent = PKGS[idx].price;
            document.getElementById('stickyPrice').textContent = PKGS[idx].price;
        }

        function showSpec(k, btn) {
            btn.parentElement.querySelectorAll('button').forEach(b => {
                b.style.background = '#fff'; b.style.color = 'var(--ink)'; b.style.border = '1px solid var(--border)';
            });
            btn.style.background = 'var(--accent)'; btn.style.color = '#fff'; btn.style.border = 'none';
            const map = {
                core: '<strong>Lõi Memory Foam mật độ 50D:</strong> Độ đàn hồi chậm 3–5 giây giúp phân tán áp lực đều tại vùng đốt sống cổ mà không bị xẹp lún.',
                cover: '<strong>Vỏ sợi Tencel tự nhiên:</strong> Bề mặt mềm mịn, thấm hút ẩm tốt và tháo rời dễ dàng bằng khóa kéo ẩn.',
                ergo: '<strong>Thiết kế 2 độ cao (9cm &amp; 11cm):</strong> Xoay chiều gối để phù hợp người có thói quen nằm ngửa hoặc nằm nghiêng.'
            };
            document.getElementById('specBox').innerHTML = map[k];
        }

        function isValidVnPhone(raw) {
            const digits = String(raw || '').trim().replace(/[\s.-]/g, '');
            return /^(?:\+?84|0)[1-9]\d{8,9}$/.test(digits);
        }

        function placeCroOrder() {
            const nameEl = document.getElementById('croName');
            const phoneEl = document.getElementById('croPhone');
            const addrEl = document.getElementById('croAddr');
            const box = document.getElementById('croOrderResult');
            const name = nameEl.value.trim();
            const phone = phoneEl.value.trim();
            const addr = addrEl.value.trim();
            if (!name) { box.style.display = 'none'; nameEl.reportValidity(); return; }
            if (!isValidVnPhone(phone)) { box.style.display = 'none'; phoneEl.reportValidity(); return; }
            if (!addr) { box.style.display = 'none'; addrEl.reportValidity(); return; }
            box.style.display = 'block';
            box.textContent = `Đã tiếp nhận đơn mô phỏng cho ${name} (${document.getElementById('selectedPkgName').textContent} - ${document.getElementById('selectedPkgPrice').textContent}).`;
        }

        let secLeft = 9919;
        setInterval(() => {
            if (secLeft > 0) secLeft--;
            const h = String(Math.floor(secLeft / 3600)).padStart(2, '0');
            const m = String(Math.floor((secLeft % 3600) / 60)).padStart(2, '0');
            const s = String(secLeft % 60).padStart(2, '0');
            document.getElementById('croCountdown').textContent = `${h}:${m}:${s}`;
        }, 1000);
    
document.querySelectorAll('[data-ui-click="show-spec-core"]').forEach(control => {
    control.addEventListener('click', event => { showSpec('core', control); });
});

document.querySelectorAll('[data-ui-click="show-spec-cover"]').forEach(control => {
    control.addEventListener('click', event => { showSpec('cover', control); });
});

document.querySelectorAll('[data-ui-click="show-spec-ergo"]').forEach(control => {
    control.addEventListener('click', event => { showSpec('ergo', control); });
});

document.querySelectorAll('[data-ui-click="select-pkg-0"]').forEach(control => {
    control.addEventListener('click', event => { selectPkg(0, control); });
});

document.querySelectorAll('[data-ui-click="select-pkg-1"]').forEach(control => {
    control.addEventListener('click', event => { selectPkg(1, control); });
});

document.querySelectorAll('[data-ui-click="select-pkg-2"]').forEach(control => {
    control.addEventListener('click', event => { selectPkg(2, control); });
});

document.querySelectorAll('[data-ui-submit="place-cro-order"]').forEach(control => {
    control.addEventListener('submit', event => { event.preventDefault();placeCroOrder(); });
});
