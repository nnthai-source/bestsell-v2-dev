(function () {
    'use strict';

    const PROPERTIES = [
        { code: 'HR-A1205', type: '2PN', area: 72, dir: 'Đông Nam', priceB: 4.1, img: '../../assets/images/re_mega_condo_balcony_view.jpg', desc: 'Căn hộ 2 phòng ngủ tầng trung, ban công thoáng view sông.' },
        { code: 'HR-B1802', type: '3PN', area: 105, dir: 'Đông Nam', priceB: 6.3, img: '../../assets/images/re_en_emerald_interior.jpg', desc: 'Căn góc 3 phòng ngủ 2 mặt thoáng, bếp tách biệt logia.' },
        { code: 'HR-A0908', type: '2PN', area: 68, dir: 'Tây Bắc', priceB: 3.8, img: '../../assets/images/re_mega_2br_kitchen_layout.jpg', desc: 'Thiết kế tối ưu công năng cho gia đình trẻ, nhìn thẳng công viên.' },
        { code: 'HR-SH04', type: 'Shophouse', area: 142, dir: 'Đông Nam', priceB: 11.5, img: '../../assets/images/re_mega_shophouse_night_hero.jpg', desc: 'Shophouse 2 tầng khối đế mặt tiền đại lộ trung tâm.' }
    ];

    function goRe(id) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.re-nav button').forEach(b => b.classList.toggle('active', b.dataset.v === id));
        const target = document.getElementById('re-' + id);
        if (target) target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderProperties() {
        const t = document.getElementById('reFilterType').value;
        const d = document.getElementById('reFilterDir').value;
        const maxP = Number(document.getElementById('reFilterPrice').value);
        const list = PROPERTIES.filter(p => (t === 'all' || p.type === t) && (d === 'all' || p.dir === d) && p.priceB <= maxP);
        document.getElementById('reListingsGrid').innerHTML = list.length ? list.map(p => `
            <div class="card" style="padding:0;overflow:hidden;">
                <img src="${p.img}" alt="${p.code}" style="width:100%;height:175px;object-fit:cover;display:block;">
                <div style="padding:16px;">
                    <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--bronze);font-weight:700;">
                        <span>${p.type} • ${p.area} m²</span>
                        <span>${p.code}</span>
                    </div>
                    <h3 style="margin:6px 0;">${p.priceB.toFixed(1)} Tỷ VNĐ <small style="font-weight:500;font-size:0.74rem;color:var(--muted);">(giá minh họa)</small></h3>
                    <p style="font-size:0.82rem;color:var(--muted);margin-bottom:12px;">Hướng: ${p.dir} — ${p.desc}</p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <button type="button" class="btn-bronze" style="flex:1;" data-hz-pick-loan="${Math.round(p.priceB * 1000)}">Tính vay căn này</button>
                        <button type="button" class="btn-bronze" style="flex:1;background:#1c1917;" data-hz-go="book" data-hz-unit="${p.code} (${p.type} · ${p.priceB.toFixed(1)} tỷ)">Đặt lịch xem</button>
                    </div>
                </div>
            </div>
        `).join('') : '<div class="card">Không có căn hộ mẫu phù hợp bộ lọc.</div>';
    }

    function showFloor(k) {
        document.querySelectorAll('#floorTabs button').forEach(b => b.classList.toggle('active', b.dataset.floor === k));
        const data = {
            '2pn': {
                title: 'Mặt bằng Căn hộ 2PN – 72 m²',
                specs: '2 Phòng ngủ • 2 WC • Phòng khách thông ban công 5.2m • Logia phơi đồ riêng.',
                detail: 'Bố trí vuông vức tối ưu ánh sáng tự nhiên cho cả phòng khách và 2 phòng ngủ, khu bếp tách biệt kết nối trực tiếp logia thoáng khí.',
                img: '../../assets/images/re_ext_2br_isometric_layout.jpg',
                alt: 'Mặt bằng 3D căn hộ 2 phòng ngủ 72 m²'
            },
            '3pn': {
                title: 'Mặt bằng Căn hộ 3PN Góc – 105 m²',
                specs: '3 Phòng ngủ • 2 WC • Cửa sổ đón sáng 2 hướng • Bếp kín nối sân phơi.',
                detail: 'Căn góc sở hữu tầm nhìn rộng 2 mặt thoáng, phòng ngủ Master có phòng thay đồ và ban công lớn dành cho gia đình đa thế hệ.',
                img: '../../assets/images/re_pro_3br_isometric_layout.jpg',
                alt: 'Mặt bằng 3D căn hộ 3 phòng ngủ góc 105 m²'
            },
            'shop': {
                title: 'Mặt bằng Shophouse 2 Tầng – 142 m²',
                specs: 'Tầng trệt kinh doanh trần cao 5.4m • Tầng lửng văn phòng / lưu trú.',
                detail: 'Mặt tiền kính lớn tiếp giáp trực tiếp đại lộ trung tâm, phù hợp vận hành showroom, F&B hoặc văn phòng đại diện.',
                img: '../../assets/images/re_pro_shophouse_interior.jpg',
                alt: 'Không gian nội thất Shophouse thông tầng 142 m²'
            }
        };
        const f = data[k];
        if (!f) return;
        document.getElementById('floorDetailBox').innerHTML = `
            <div class="floor-grid">
                <img src="${f.img}" alt="${f.alt}" style="width:100%;height:300px;object-fit:cover;border-radius:10px;border:1px solid var(--border);">
                <div>
                    <h2 style="margin-bottom:8px;">${f.title}</h2>
                    <p style="color:var(--bronze);font-weight:700;font-size:0.88rem;margin-bottom:10px;">${f.specs}</p>
                    <p style="color:var(--muted);font-size:0.9rem;margin-bottom:16px;">${f.detail}</p>
                    <button type="button" class="btn-bronze" data-hz-go="book">Đặt lịch xem căn hộ mẫu</button>
                </div>
            </div>
        `;
    }

    function calcLoan() {
        const price = Number(document.getElementById('loanPrice').value) || 0;
        const pct = Number(document.getElementById('loanPct').value) || 0;
        const annualRate = Number(document.getElementById('loanRate').value) || 0;
        const years = Math.max(1, Number(document.getElementById('loanYears').value) || 1);

        const P = price * (pct / 100);
        const r = annualRate / 100 / 12;
        const n = years * 12;
        const monthly = r > 0 ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n;

        document.getElementById('loanPrincipal').textContent = Math.round(P).toLocaleString('vi-VN') + ' Triệu₫';
        document.getElementById('loanMonthly').textContent = monthly.toFixed(1) + ' Triệu₫/tháng';
    }

    function isValidVnPhone(raw) {
        const digits = String(raw || '').trim().replace(/[\s.-]/g, '');
        return /^(?:\+?84|0)[1-9]\d{8,9}$/.test(digits);
    }

    let lastSubmittedKey = '';
    let lastSubmittedTs = 0;

    function submitReBook(ev) {
        ev.preventDefault();
        const form = ev.target;
        if (form.dataset.submitting === 'true') return;
        const nameEl = document.getElementById('reBookName');
        const phoneEl = document.getElementById('reBookPhone');
        const unitEl = document.getElementById('reBookUnit');
        const box = document.getElementById('reBookResult');
        const n = nameEl.value.trim();
        const p = phoneEl.value.trim();
        if (!n) { box.style.display = 'none'; nameEl.reportValidity(); return; }
        if (!isValidVnPhone(p)) { box.style.display = 'none'; phoneEl.reportValidity(); return; }

        const sig = [n, p.replace(/\D/g, ''), unitEl.value].join('|');
        const now = Date.now();
        form.dataset.submitting = 'true';
        const btn = form.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;

        try {
            box.style.display = 'block';
            if (sig === lastSubmittedKey && (now - lastSubmittedTs) < 30000) {
                box.textContent = `Yêu cầu mô phỏng cho ${n} (${unitEl.value}) vừa được ghi nhận trên thiết bị — không tạo trùng. Dữ liệu không gửi tới sàn giao dịch.`;
            } else {
                lastSubmittedKey = sig;
                lastSubmittedTs = now;
                box.textContent = `Đã lưu mô phỏng lịch xem nhà mẫu trên thiết bị cho ${n} (${unitEl.value}). Đây là bản demo, chưa tạo lịch hẹn thật và không gửi dữ liệu ra ngoài.`;
            }
        } finally {
            setTimeout(() => {
                form.dataset.submitting = 'false';
                if (btn) btn.disabled = false;
            }, 600);
        }
    }

    document.addEventListener('click', (e) => {
        const pickLoan = e.target.closest('[data-hz-pick-loan]');
        if (pickLoan) {
            const val = Number(pickLoan.getAttribute('data-hz-pick-loan')) || 4200;
            const inp = document.getElementById('loanPrice');
            if (inp) inp.value = String(val);
            calcLoan();
            goRe('loan');
            return;
        }
        const goBtn = e.target.closest('[data-hz-go]');
        if (goBtn) {
            if (goBtn.tagName === 'A') e.preventDefault();
            const unitText = goBtn.getAttribute('data-hz-unit');
            if (unitText) {
                const sel = document.getElementById('reBookUnit');
                if (sel) {
                    const existing = [...sel.options].find(o => o.value === unitText);
                    if (!existing) {
                        const opt = document.createElement('option');
                        opt.value = unitText;
                        opt.textContent = 'Quan tâm ' + unitText;
                        sel.prepend(opt);
                    }
                    sel.value = unitText;
                }
            }
            goRe(goBtn.getAttribute('data-hz-go'));
            return;
        }
        const floorBtn = e.target.closest('[data-floor]');
        if (floorBtn) {
            showFloor(floorBtn.getAttribute('data-floor'));
        }
    });

    document.getElementById('reFilterType')?.addEventListener('change', renderProperties);
    document.getElementById('reFilterDir')?.addEventListener('change', renderProperties);
    document.getElementById('reFilterPrice')?.addEventListener('change', renderProperties);
    ['loanPrice', 'loanPct', 'loanRate', 'loanYears'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', calcLoan);
    });
    document.getElementById('reBookForm')?.addEventListener('submit', submitReBook);

    renderProperties();
    showFloor('2pn');
    calcLoan();
})();
