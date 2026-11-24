/* ==========================================================================
   BESTSELL PUBLISHED SITE RUNTIME (CSP-SAFE EXTERNAL SCRIPT)
   Reuses BestSell RE-Master Loan Calculator logic (range sliders + reducing
   balance / equal installment + 4 KPIs), Booking Slots, and Lead Forms.
   ========================================================================== */
(function () {
    'use strict';

    function fmt(num, digits) {
        return Number(num || 0).toFixed(digits).replace('.', ',');
    }

    function initLoanCalculators() {
        document.querySelectorAll('[data-loan-calc]').forEach(root => {
            const priceEl = root.querySelector('[data-loan-field="price"]');
            const ratioEl = root.querySelector('[data-loan-field="ratio"]');
            const yearsEl = root.querySelector('[data-loan-field="years"]');
            const rateEl = root.querySelector('[data-loan-field="rate"]');
            const methodEl = root.querySelector('[data-loan-field="method"]');

            const priceLbl = root.querySelector('[data-loan-lbl="price"]');
            const ratioLbl = root.querySelector('[data-loan-lbl="ratio"]');
            const monthlyEl = root.querySelector('[data-loan-out="monthly"]');
            const monthlySubEl = root.querySelector('[data-loan-out="monthlySub"]');
            const ownEl = root.querySelector('[data-loan-out="own"]');
            const loanEl = root.querySelector('[data-loan-out="loan"]');
            const principalEl = root.querySelector('[data-loan-out="principal"]');
            const interestEl = root.querySelector('[data-loan-out="interest"]');

            function recalc() {
                const price = Math.max(1, parseFloat(priceEl?.value) || 4.8);
                const loanPct = Math.min(80, Math.max(30, parseFloat(ratioEl?.value) || 70));
                const yrs = Math.min(35, Math.max(5, parseInt(yearsEl?.value, 10) || 20));
                const rateYr = Math.min(20, Math.max(0, parseFloat(rateEl?.value) || 8.0));
                const method = methodEl?.value || 'reducing';

                const loanAmt = price * (loanPct / 100);
                const ownAmt = price - loanAmt;
                const months = yrs * 12;
                const r = (rateYr / 100) / 12;
                const avgPrincipalM = (loanAmt * 1000) / months;

                let monthlyMain = 0;
                let monthlySub = '';
                let totalInterestB = 0;

                if (r === 0) {
                    monthlyMain = avgPrincipalM;
                    monthlySub = 'Lãi suất 0% • trả gốc đều ' + months + ' tháng';
                    totalInterestB = 0;
                } else if (method === 'reducing') {
                    const firstInterestM = (loanAmt * 1000) * r;
                    const lastInterestM = avgPrincipalM * r;
                    monthlyMain = avgPrincipalM + firstInterestM;
                    const lastMonthM = avgPrincipalM + lastInterestM;
                    monthlySub = 'Tháng đầu • giảm dần còn ' + fmt(lastMonthM, 1) + ' triệu ở tháng cuối';
                    totalInterestB = (loanAmt * r * (months + 1)) / 2;
                } else {
                    const factor = Math.pow(1 + r, months);
                    monthlyMain = (loanAmt * 1000) * (r * factor) / (factor - 1);
                    monthlySub = 'Trả góp đều cố định trong ' + yrs + ' năm (' + months + ' kỳ)';
                    totalInterestB = ((monthlyMain * months) / 1000) - loanAmt;
                }

                if (priceLbl) priceLbl.textContent = fmt(price, 1) + ' tỷ VNĐ';
                if (ratioLbl) ratioLbl.textContent = Math.round(loanPct) + '% (Trả trước ' + Math.round(100 - loanPct) + '%)';
                if (monthlyEl) monthlyEl.textContent = fmt(monthlyMain, 1) + ' triệu / tháng';
                if (monthlySubEl) monthlySubEl.textContent = monthlySub;
                if (ownEl) ownEl.textContent = fmt(ownAmt, 2) + ' tỷ';
                if (loanEl) loanEl.textContent = fmt(loanAmt, 2) + ' tỷ';
                if (principalEl) principalEl.textContent = fmt(avgPrincipalM, 1) + ' tr';
                if (interestEl) interestEl.textContent = fmt(Math.max(0, totalInterestB), 2) + ' tỷ';
            }

            [priceEl, ratioEl, yearsEl, rateEl, methodEl].forEach(el => {
                if (!el) return;
                el.addEventListener('input', recalc);
                el.addEventListener('change', recalc);
            });
            recalc();
        });
    }

    function initBookingSlots() {
        document.querySelectorAll('[data-booking-group]').forEach(group => {
            const buttons = group.querySelectorAll('[data-slot-btn]');
            const out = group.querySelector('[data-slot-selected]');
            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    if (out) out.textContent = btn.getAttribute('data-slot-btn') || '';
                });
            });
        });
    }

    function initLeadForms() {
        document.querySelectorAll('[data-published-form]').forEach(form => {
            form.addEventListener('submit', e => {
                e.preventDefault();
                const status = form.querySelector('[data-form-status]');
                const firstInput = form.querySelector('input');
                const name = (firstInput?.value || '').trim();
                if (status) {
                    status.hidden = false;
                    status.textContent = name
                        ? '✓ Cảm ơn ' + name + '! Chúng tôi đã tiếp nhận thông tin và sẽ liên hệ trong ít phút.'
                        : '✓ Đã tiếp nhận thông tin! Chuyên viên tư vấn sẽ liên hệ lại sớm nhất.';
                }
                form.reset();
            });
        });
    }

    function initGalleryAndLightbox() {
        const lb = document.getElementById('pubLightbox');
        const lbImg = document.getElementById('pubLbImg');
        const lbMeta = document.getElementById('pubLbMeta');
        const lbCap = document.getElementById('pubLbCap');
        let lbItems = [];
        let lbIdx = 0;

        function renderLb() {
            const it = lbItems[lbIdx];
            if (!it || !lb || !lbImg) return;
            lbImg.src = it.src;
            lbImg.alt = it.title;
            if (lbMeta) lbMeta.textContent = (it.cat ? it.cat + ' · ' : '') + 'Ảnh ' + (lbIdx + 1) + ' / ' + lbItems.length;
            if (lbCap) lbCap.textContent = it.cap || it.title;
        }
        function closeLb() {
            if (lb) lb.classList.remove('open');
        }
        if (lb) {
            lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
            lb.querySelector('[data-pub-lb-close]')?.addEventListener('click', closeLb);
            lb.querySelector('[data-pub-lb-prev]')?.addEventListener('click', () => {
                if (!lbItems.length) return;
                lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length;
                renderLb();
            });
            lb.querySelector('[data-pub-lb-next]')?.addEventListener('click', () => {
                if (!lbItems.length) return;
                lbIdx = (lbIdx + 1) % lbItems.length;
                renderLb();
            });
            document.addEventListener('keydown', e => {
                if (!lb.classList.contains('open')) return;
                if (e.key === 'Escape') closeLb();
                else if (e.key === 'ArrowLeft' && lbItems.length) { lbIdx = (lbIdx - 1 + lbItems.length) % lbItems.length; renderLb(); }
                else if (e.key === 'ArrowRight' && lbItems.length) { lbIdx = (lbIdx + 1) % lbItems.length; renderLb(); }
            });
        }

        document.querySelectorAll('[data-pub-gallery]').forEach(gal => {
            const chips = gal.querySelectorAll('[data-pub-gal-cat]');
            const cards = Array.from(gal.querySelectorAll('[data-pub-gal-item]'));
            chips.forEach(chip => {
                chip.addEventListener('click', () => {
                    const cat = chip.getAttribute('data-pub-gal-cat') || 'all';
                    chips.forEach(c => {
                        const on = c === chip;
                        c.classList.toggle('active', on);
                        c.setAttribute('aria-selected', on ? 'true' : 'false');
                    });
                    cards.forEach(card => {
                        card.hidden = !(cat === 'all' || card.getAttribute('data-cat') === cat);
                    });
                });
            });
            gal.querySelectorAll('[data-pub-carousel-dir]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const track = gal.querySelector('[data-pub-carousel]');
                    if (track) track.scrollBy({ left: Number(btn.getAttribute('data-pub-carousel-dir') || 1) * 296, behavior: 'smooth' });
                });
            });
            cards.forEach(card => {
                card.addEventListener('click', e => {
                    if (!lb) return;
                    e.preventDefault();
                    const visible = cards.filter(c => !c.hidden);
                    lbItems = visible.map(c => ({
                        src: c.getAttribute('data-src') || '',
                        title: c.getAttribute('data-title') || '',
                        cap: c.getAttribute('data-caption') || '',
                        cat: c.getAttribute('data-cat') || ''
                    }));
                    lbIdx = Math.max(0, visible.indexOf(card));
                    renderLb();
                    lb.classList.add('open');
                });
            });
        });
    }

    function mountLazyMp4InContainer(container, src, poster) {
        if (!container || !src) return;
        const vid = document.createElement('video');
        vid.src = src;
        if (poster) vid.poster = poster;
        vid.controls = true;
        vid.playsInline = true;
        vid.autoplay = true;
        vid.setAttribute('data-pub-mounted-mp4', 'true');
        container.replaceChildren(vid);
        vid.play?.().catch(() => {});
    }

    function initMediaMp4LazyPlayers() {
        document.addEventListener('click', e => {
            const trigger = e.target?.closest?.('[data-pub-mp4-trigger]');
            if (!trigger) return;
            const src = trigger.getAttribute('data-mp4-src') || '';
            const poster = trigger.getAttribute('data-mp4-poster') || '';
            if (!src) return;
            const card = trigger.closest('.pub-video-card, .pub-short-card');
            const stage = card?.querySelector('[data-pub-vid-stage], .pub-video-poster, [data-pub-mp4-container], .pub-short-poster');
            if (stage) mountLazyMp4InContainer(stage, src, poster);
        });
    }

    function initVideoGalleries() {
        document.querySelectorAll('[data-pub-video-gallery]').forEach(sec => {
            const accent = sec.getAttribute('data-accent') || '#2563eb';
            const items = sec.querySelectorAll('[data-pub-vid-select]');
            const stage = sec.querySelector('[data-pub-vid-stage]');
            const meta = sec.querySelector('[data-pub-vid-meta]');
            const titleEl = sec.querySelector('[data-pub-vid-title]');
            const actionWrap = sec.querySelector('[data-pub-vid-action-wrap]');

            items.forEach(btn => {
                btn.addEventListener('click', () => {
                    items.forEach(b => b.classList.toggle('active', b === btn));
                    const title = btn.getAttribute('data-title') || '';
                    const cat = btn.getAttribute('data-cat') || '';
                    const dur = btn.getAttribute('data-dur') || '';
                    const poster = btn.getAttribute('data-poster') || '';
                    const mode = btn.getAttribute('data-mode') || 'external';
                    const url = btn.getAttribute('data-url') || '';
                    const host = btn.getAttribute('data-host') || '';

                    if (stage) {
                        const img = document.createElement('img');
                        img.src = poster;
                        img.alt = title;
                        img.loading = 'lazy';
                        const nodes = [img];
                        if (mode === 'mp4' && url) {
                            const playBtn = document.createElement('button');
                            playBtn.type = 'button';
                            playBtn.className = 'pub-play-btn';
                            playBtn.setAttribute('data-pub-mp4-trigger', '');
                            playBtn.setAttribute('data-mp4-src', url);
                            playBtn.setAttribute('data-mp4-poster', poster);
                            playBtn.setAttribute('aria-label', 'Phát video ' + title);
                            playBtn.textContent = '▶';
                            nodes.push(playBtn);
                        }
                        if (dur) {
                            const durEl = document.createElement('span');
                            durEl.className = 'pub-dur';
                            durEl.textContent = dur;
                            nodes.push(durEl);
                        }
                        stage.replaceChildren(...nodes);
                    }
                    if (meta) meta.textContent = cat + ' · ' + (host || 'Cần kiểm tra URL');
                    if (titleEl) titleEl.textContent = title;
                    if (actionWrap) {
                        if (mode === 'mp4' && url) {
                            const b = document.createElement('button');
                            b.type = 'button';
                            b.className = 'cta-btn pub-btn-sm';
                            b.setAttribute('data-pub-mp4-trigger', '');
                            b.setAttribute('data-mp4-src', url);
                            b.setAttribute('data-mp4-poster', poster);
                            b.style.cssText = 'background:' + accent + ';border:none;cursor:pointer';
                            b.textContent = '▶ Phát MP4 nội bộ';
                            actionWrap.replaceChildren(b);
                        } else if (url) {
                            const a = document.createElement('a');
                            a.className = 'cta-btn pub-btn-sm';
                            a.href = url;
                            a.target = '_blank';
                            a.rel = 'noopener noreferrer';
                            a.style.background = accent;
                            a.textContent = 'Mở ở trang nguồn (' + host + ') →';
                            actionWrap.replaceChildren(a);
                        } else {
                            const sp = document.createElement('span');
                            sp.className = 'pub-bad-note';
                            sp.textContent = 'Nguồn ngoài danh sách cho phép';
                            actionWrap.replaceChildren(sp);
                        }
                    }
                });
            });
        });
    }

    function initVirtualTours() {
        document.querySelectorAll('[data-pub-tour]').forEach(sec => {
            const tabs = sec.querySelectorAll('[data-pub-tour-scene]');
            const img = sec.querySelector('[data-pub-tour-img]');
            const badge = sec.querySelector('[data-pub-tour-badge]');
            const titleEl = sec.querySelector('[data-pub-tour-title]');
            const link = sec.querySelector('[data-pub-tour-link]');

            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    tabs.forEach(t => {
                        const on = t === tab;
                        t.classList.toggle('active', on);
                        t.setAttribute('aria-selected', on ? 'true' : 'false');
                    });
                    const lbl = tab.getAttribute('data-label') || '';
                    const tag = tab.getAttribute('data-tag') || '360°';
                    const host = tab.getAttribute('data-host') || '';
                    const url = tab.getAttribute('data-url') || '';
                    const ok = tab.getAttribute('data-ok') === '1';
                    if (img) { img.src = tab.getAttribute('data-img') || ''; img.alt = lbl; }
                    if (badge) badge.textContent = tag + ' · ' + (ok ? host : 'Nguồn cần allowlist HTTPS');
                    if (titleEl) titleEl.textContent = lbl;
                    if (link && link.tagName === 'A' && ok && url) {
                        link.href = url;
                        link.textContent = 'Mở ở trang nguồn (' + host + ') →';
                    }
                });
            });
        });
    }

    function initBeforeAfter() {
        document.querySelectorAll('[data-pub-ba]').forEach(sec => {
            const stage = sec.querySelector('[data-pub-ba-stage]');
            const range = sec.querySelector('[data-pub-ba-range]');
            const beforeWrap = sec.querySelector('[data-pub-ba-before]');
            const divider = sec.querySelector('[data-pub-ba-divider]');
            const pctEl = sec.querySelector('[data-pub-ba-pct]');
            let currentSplit = Math.max(5, Math.min(95, Number(range?.value) || 50));

            function applySplit(raw) {
                const pct = Math.max(5, Math.min(95, Math.round(Number(raw) || 50)));
                currentSplit = pct;
                if (beforeWrap) beforeWrap.style.clipPath = 'inset(0 ' + (100 - pct) + '% 0 0)';
                if (divider) divider.style.left = pct + '%';
                if (pctEl) pctEl.textContent = pct + '%';
                if (range) range.value = String(pct);
            }

            if (range) {
                range.addEventListener('input', () => applySplit(range.value));
                range.addEventListener('change', () => applySplit(range.value));
            }

            if (stage) {
                let dragging = false;
                function updateFromClientX(clientX) {
                    const rect = stage.getBoundingClientRect();
                    if (!rect.width) return;
                    const pct = ((clientX - rect.left) / rect.width) * 100;
                    applySplit(pct);
                }
                stage.addEventListener('pointerdown', e => {
                    dragging = true;
                    try { stage.setPointerCapture?.(e.pointerId); } catch {}
                    updateFromClientX(e.clientX);
                });
                stage.addEventListener('pointermove', e => {
                    if (!dragging) return;
                    updateFromClientX(e.clientX);
                });
                stage.addEventListener('pointerup', () => { dragging = false; });
                stage.addEventListener('pointercancel', () => { dragging = false; });
                stage.addEventListener('keydown', e => {
                    if (e.key === 'ArrowLeft') { e.preventDefault(); applySplit(currentSplit - 5); }
                    else if (e.key === 'ArrowRight') { e.preventDefault(); applySplit(currentSplit + 5); }
                    else if (e.key === 'Home') { e.preventDefault(); applySplit(5); }
                    else if (e.key === 'End') { e.preventDefault(); applySplit(95); }
                });
            }

            const tabs = sec.querySelectorAll('[data-pub-ba-pair]');
            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    tabs.forEach(t => {
                        const on = t === tab;
                        t.classList.toggle('active', on);
                        t.setAttribute('aria-selected', on ? 'true' : 'false');
                    });
                    const bImg = sec.querySelector('[data-pub-ba-before-img]');
                    const aImg = sec.querySelector('[data-pub-ba-after-img]');
                    const bLbl = sec.querySelector('[data-pub-ba-before-lbl]');
                    const aLbl = sec.querySelector('[data-pub-ba-after-lbl]');
                    if (bImg) bImg.src = tab.getAttribute('data-before-img') || '';
                    if (aImg) aImg.src = tab.getAttribute('data-after-img') || '';
                    if (bLbl) bLbl.textContent = tab.getAttribute('data-before-lbl') || 'Trước';
                    if (aLbl) aLbl.textContent = tab.getAttribute('data-after-lbl') || 'Sau';
                    applySplit(tab.getAttribute('data-split') || 50);
                });
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initLoanCalculators();
        initBookingSlots();
        initLeadForms();
        initGalleryAndLightbox();
        initMediaMp4LazyPlayers();
        initVideoGalleries();
        initVirtualTours();
        initBeforeAfter();
    });
})();
