const SHOP = window.IzumiShopStore.getPublished();
        let activeUtilKey = (SHOP.utilityGroups && SHOP.utilityGroups[0]) ? SHOP.utilityGroups[0].key : 'living';

        function esc(v) {
            return String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
        }

        function assetPath(rel) {
            if (!rel) return '';
            if (rel.startsWith('http') || rel.startsWith('/') || rel.startsWith('..')) return rel;
            return '../../' + rel;
        }

        function requestPriceFor(productLabel) {
            const sel = document.getElementById('leadInterest');
            if (sel) {
                const exists = Array.from(sel.options).some(o => o.value === productLabel);
                if (!exists) {
                    const opt = document.createElement('option');
                    opt.value = productLabel;
                    opt.textContent = productLabel;
                    sel.appendChild(opt);
                }
                sel.value = productLabel;
            }
            document.getElementById('dang-ky').scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => document.getElementById('leadName').focus(), 450);
        }

        function renderUtilities() {
            const groups = SHOP.utilityGroups || [];
            document.getElementById('utilTabs').innerHTML = groups.map(g => `
                <button type="button" class="util-tab ${g.key === activeUtilKey ? 'active' : ''}" data-util-key="${esc(g.key)}">${esc(g.label)}</button>
            `).join('');
            const cur = groups.find(g => g.key === activeUtilKey) || groups[0];
            document.getElementById('utilItemsList').innerHTML = cur ? cur.items.map(it => `
                <div class="util-item"><i class="fa-solid fa-circle-check"></i><span>${esc(it)}</span></div>
            `).join('') : '';
        }

        function renderSiteFromShop() {
            const c = SHOP.contact;
            const telHref = 'tel:' + c.hotline.replace(/\D/g, '');
            const zaloHref = 'https://zalo.me/' + c.zalo.replace(/\D/g, '');
            const mailHref = 'mailto:' + c.email;

            document.title = `${SHOP.shopMeta.shopName} – ${SHOP.shopMeta.tagline} (${SHOP.shopMeta.targetDomain})`;
            document.getElementById('barDomain').textContent = SHOP.shopMeta.targetDomain;
            document.getElementById('barPublishedAt').textContent = SHOP.publishedAt || 'Mới xuất bản';

            // Sync contact links everywhere dynamically
            ['hdrCallBtn', 'storyCallBtn', 'contactPhoneLink', 'floatCall', 'mobCall'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.href = telHref;
            });
            ['hdrZaloBtn', 'heroCtaZalo', 'pricingZaloBtn', 'contactZaloLink', 'floatZalo', 'mobZalo'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.href = zaloHref;
            });
            document.getElementById('hdrHotlineText').textContent = c.hotlineDisplay;
            document.getElementById('contactPhoneLink').textContent = c.hotlineDisplay;
            document.getElementById('contactZaloLink').textContent = 'zalo.me/' + c.zalo.replace(/\D/g, '');
            document.getElementById('contactEmailLink').href = mailHref;
            document.getElementById('contactEmailLink').textContent = c.email;
            document.getElementById('contactOfficeText').textContent = c.officeAddress || SHOP.shopMeta.projectAddress;

            // Hero
            document.getElementById('heroCoverImg').src = assetPath(SHOP.hero.coverImage);
            document.getElementById('heroEyebrow').innerHTML = '<i class="fa-solid fa-water"></i> ' + esc(SHOP.hero.eyebrow);
            document.getElementById('heroTitle').textContent = SHOP.hero.title;
            document.getElementById('heroSubtitle').textContent = SHOP.hero.subtitle;
            document.getElementById('heroCtaPrimary').innerHTML = '<i class="fa-solid fa-tags"></i> ' + esc(SHOP.hero.ctaPrimary);
            document.getElementById('heroCtaZalo').innerHTML = '<i class="fa-solid fa-comments"></i> ' + esc(SHOP.hero.ctaSecondary || ('Chat Zalo ' + c.hotlineDisplay));

            // Story & Pillars
            document.getElementById('storyHeading').textContent = SHOP.story.heading;
            document.getElementById('storyLead').textContent = SHOP.story.lead;
            document.getElementById('storyBody').textContent = SHOP.story.body;
            document.getElementById('storyImg').src = assetPath(SHOP.story.image);
            document.getElementById('pillarsGrid').innerHTML = (SHOP.story.pillars || []).map(p => `
                <article class="pillar-card">
                    <h3>${esc(p.title)}</h3>
                    <p>${esc(p.desc)}</p>
                </article>
            `).join('');

            // Location & Stats
            document.getElementById('locationHeading').textContent = SHOP.location.heading;
            document.getElementById('locationDesc').textContent = SHOP.location.desc;
            document.getElementById('locationAddress').textContent = SHOP.shopMeta.projectAddress;
            document.getElementById('locationMapImg').src = assetPath(SHOP.location.locationImage);
            document.getElementById('statsGrid').innerHTML = (SHOP.stats || []).map(s => `
                <div class="stat-box">
                    <div class="stat-val">${esc(s.value)}</div>
                    <div class="stat-lbl">${esc(s.label)}</div>
                </div>
            `).join('');

            // Utilities
            renderUtilities();

            // Subdivisions
            document.getElementById('subdivisionsGrid').innerHTML = (SHOP.subdivisions || []).map(z => `
                <article class="subdiv-card">
                    <div class="subdiv-img-wrap">
                        <img src="${assetPath(z.image)}" alt="${esc(z.name)}">
                        <span class="subdiv-badge ${z.statusTone === 'delivered' ? 'gold' : ''}">${esc(z.statusBadge)}</span>
                    </div>
                    <div class="subdiv-body">
                        <h3 style="font-size:1.3rem;font-weight:800;color:var(--izumi-deep);">${esc(z.name)}</h3>
                        <div style="font-size:0.8rem;font-weight:700;color:var(--izumi-gold);">${esc(z.highlights)}</div>
                        <p style="font-size:0.9rem;color:var(--muted);flex:1;">${esc(z.summary)}</p>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:6px;">
                            <button type="button" class="btn btn-deep btn-sm" data-request-price="Phân khu ${esc(z.name)}">Nhận mặt bằng &amp; bảng giá</button>
                            <a href="${zaloHref}" target="_blank" rel="noopener" class="btn btn-outline btn-sm"><i class="fa-solid fa-comments"></i> Hỏi Zalo</a>
                        </div>
                    </div>
                </article>
            `).join('');

            // BestSell Pricing Table & Mobile Cards
            document.getElementById('pricingNoticeText').textContent = SHOP.pricingNotice;
            const visiblePricing = (SHOP.productsPricing || []).filter(p => p.visible !== false);
            document.getElementById('pricingTableBody').innerHTML = visiblePricing.map(p => `
                <tr>
                    <td><strong>${esc(p.zone)}</strong><div style="font-size:0.74rem;color:var(--izumi-gold);font-weight:700;">${esc(p.status)}</div></td>
                    <td><strong>${esc(p.name)}</strong></td>
                    <td><div>${esc(p.area)}</div><div style="font-size:0.78rem;color:var(--muted);">${esc(p.structure)}</div></td>
                    <td class="price-highlight">${esc(p.priceDisplay)}</td>
                    <td style="font-size:0.82rem;color:var(--muted);">${esc(p.policy)}</td>
                    <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="btn btn-gold btn-sm" data-request-price="${esc(p.name)} — ${esc(p.zone)}">Nhận bảng giá</button>
                    </td>
                </tr>
            `).join('');

            document.getElementById('pricingMobileList').innerHTML = visiblePricing.map(p => `
                <article class="pricing-mobile-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <strong style="font-size:0.76rem;color:var(--izumi-gold);text-transform:uppercase;">${esc(p.zone)}</strong>
                        <span style="font-size:0.72rem;font-weight:700;padding:3px 8px;border-radius:999px;background:var(--izumi-soft);color:var(--izumi-deep);">${esc(p.status)}</span>
                    </div>
                    <h3 style="font-size:1rem;font-weight:800;color:var(--izumi-deep);">${esc(p.name)}</h3>
                    <div style="font-size:0.82rem;color:var(--muted);">${esc(p.area)} • ${esc(p.structure)}</div>
                    <div class="price-highlight" style="font-size:1.08rem;">${esc(p.priceDisplay)}</div>
                    <div style="font-size:0.8rem;color:var(--muted);">${esc(p.policy)}</div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
                        <button type="button" class="btn btn-gold btn-sm" data-request-price="${esc(p.name)} — ${esc(p.zone)}">Nhận bảng giá</button>
                        <a href="${zaloHref}" target="_blank" rel="noopener" class="btn btn-zalo btn-sm"><i class="fa-solid fa-comments"></i> Zalo</a>
                    </div>
                </article>
            `).join('');

            // Lead Interest Options
            const interestSel = document.getElementById('leadInterest');
            interestSel.innerHTML = visiblePricing.map(p => `<option value="${esc(p.name)} — ${esc(p.zone)}">${esc(p.name)} — ${esc(p.zone)}</option>`).join('')
                + '<option value="Tư vấn tổng quan & lịch tham quan Izumi City">Tư vấn tổng quan &amp; lịch tham quan Izumi City</option>';

            // News & Partners
            document.getElementById('newsGrid').innerHTML = (SHOP.news || []).map(n => `
                <article class="news-card">
                    <img src="${assetPath(n.image)}" alt="${esc(n.title)}">
                    <div class="news-body">
                        <h3>${esc(n.title)}</h3>
                        <p style="font-size:0.84rem;color:var(--muted);">${esc(n.summary)}</p>
                    </div>
                </article>
            `).join('');

            document.getElementById('partnersRow').innerHTML = (SHOP.partners || []).map(pt => `
                <div class="partner-card">
                    <img src="${assetPath(pt.logo)}" alt="${esc(pt.name)}">
                    <div>
                        <strong style="font-size:0.9rem;color:var(--izumi-deep);display:block;">${esc(pt.name)}</strong>
                        <span style="font-size:0.78rem;color:var(--muted);">${esc(pt.role)}</span>
                    </div>
                </div>
            `).join('');

            // Footer
            document.getElementById('ftrShopName').textContent = SHOP.shopMeta.shopName;
            document.getElementById('ftrDeveloper').textContent = SHOP.shopMeta.developer;
            document.getElementById('ftrDomain').textContent = SHOP.shopMeta.targetDomain;
            document.getElementById('ftrHotline').textContent = c.hotlineDisplay;
            document.getElementById('ftrEmail').textContent = c.email;
        }

        const isPreviewMode = new URLSearchParams(window.location.search).get('preview') === '1';
        if (isPreviewMode) {
            const bar = document.querySelector('.bs-shop-bar');
            if (bar) bar.classList.add('visible');
        }

        let lastIzumiSummary = '';
        async function copyIzumiLeadSummary(btn) {
            if (!lastIzumiSummary) return;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                try { await navigator.clipboard.writeText(lastIzumiSummary); } catch {
                    const box = document.getElementById('leadAlertBox');
                    const hint = document.createElement('p');
                    hint.textContent = 'Không thể sao chép tự động. Nội dung để gửi: ' + lastIzumiSummary;
                    box.appendChild(hint);
                    return;
                }
            }
            if (btn) {
                const old = btn.innerHTML;
                btn.innerHTML = '<i class="fa-solid fa-check"></i> Đã sao chép nội dung!';
                setTimeout(() => { btn.innerHTML = old; }, 2200);
            }
        }

        function submitIzumiLead(ev) {
            ev.preventDefault();
            const name = document.getElementById('leadName').value.trim();
            const phone = document.getElementById('leadPhone').value.trim();
            const email = document.getElementById('leadEmail').value.trim();
            const interest = document.getElementById('leadInterest').value;
            const note = document.getElementById('leadNote').value.trim();
            const alertBox = document.getElementById('leadAlertBox');

            if (name.length < 2 || phone.replace(/\D/g, '').length < 8) {
                alertBox.className = 'lead-alert err';
                alertBox.textContent = 'Vui lòng nhập họ tên và số điện thoại hợp lệ (tối thiểu 8 chữ số).';
                alertBox.style.display = 'block';
                return;
            }

            const saved = window.IzumiShopStore.addLead({ name, phone, email, interest, note });
            const zaloDigits = String(SHOP.contact.zalo || SHOP.contact.hotline || '0819005040').replace(/\D/g, '');
            const zaloHref = 'https://zalo.me/' + zaloDigits;
            lastIzumiSummary = `[${SHOP.shopMeta.shopName}] Mã ${saved.id} | Khách: ${name} | SĐT: ${phone}${email ? ' | Email: ' + email : ''} | Quan tâm: ${interest}${note ? ' | Ghi chú: ' + note : ''}`;
            alertBox.className = 'lead-alert ok';
            alertBox.innerHTML = `
                <div style="margin-bottom:8px;"><strong>Đã lưu yêu cầu trên thiết bị (${esc(saved.id)}).</strong> Chào <strong>${esc(name)}</strong>, yêu cầu chưa được gửi đến chuyên viên. Bấm nút Zalo bên dưới, dán nội dung đăng ký và gửi để nhận tư vấn.</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <a href="${zaloHref}" target="_blank" rel="noopener" class="btn btn-zalo btn-sm" data-copy-summary><i class="fa-solid fa-comments"></i> Gửi ngay qua Zalo ${esc(SHOP.contact.hotlineDisplay)}</a>
                    <button type="button" class="btn btn-outline btn-sm" data-copy-summary><i class="fa-solid fa-copy"></i> Sao chép nội dung đăng ký</button>
                </div>
            `;
            alertBox.style.display = 'block';
            document.getElementById('izumiLeadForm').reset();
        }

        renderSiteFromShop();
    
document.addEventListener('submit', event => {
    if (event.target.matches('[data-izumi-lead]')) submitIzumiLead(event);
});
document.addEventListener('click', event => {
    const control = event.target.closest('[data-util-key], [data-request-price], [data-copy-summary]');
    if (!control) return;
    if (control.hasAttribute('data-util-key')) {
        activeUtilKey = control.dataset.utilKey;
        renderUtilities();
    } else if (control.hasAttribute('data-request-price')) {
        requestPriceFor(control.dataset.requestPrice);
    } else {
        copyIzumiLeadSummary(control);
    }
});
