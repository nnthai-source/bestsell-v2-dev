/* ==========================================================================
   BESTSELL GLOBAL LANDING PAGE & MULTILINGUAL V1.1 (SPEC-GLP-ML-V1.1 — P0)
   Core Reusable Section Library + 3-Tier Theme Inheritance + Locale Overrides
   - Pure Vanilla JS, Zero External Dependencies, Zero Paid AI API Calls
   - Strict Sandbox Form/CTA Mode (No DB writes, No external PII transmission)
   ========================================================================== */
(function (global) {
    'use strict';

    function esc(val) {
        return String(val ?? '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[c]);
    }

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function mergeContent(base, override) {
        if (!override || typeof override !== 'object') return deepClone(base || {});
        const out = deepClone(base || {});
        for (const [k, v] of Object.entries(override)) {
            if (v !== undefined) out[k] = deepClone(v);
        }
        return out;
    }

    const CONTROL_OR_BIDI_RE = /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\uFEFF]/;
    const FORBIDDEN_SCHEME_RE = /^(?:javascript|vbscript|data|blob|file|filesystem):/i;
    const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
    const PX_LEN_RE = /^(?:0|[1-9]\d{0,2})px$/;

    function decodeHtmlEntitiesOnce(str) {
        return str
            .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
                const cp = parseInt(hex, 16);
                return Number.isFinite(cp) && cp >= 0 && cp <= 0x10FFFF ? String.fromCodePoint(cp) : '';
            })
            .replace(/&#(\d+);?/g, (_, dec) => {
                const cp = parseInt(dec, 10);
                return Number.isFinite(cp) && cp >= 0 && cp <= 0x10FFFF ? String.fromCodePoint(cp) : '';
            })
            .replace(/&colon;/gi, ':')
            .replace(/&tab;/gi, '\t')
            .replace(/&newline;/gi, '\n');
    }

    function hasEncodedForbiddenScheme(raw) {
        let cur = String(raw || '');
        for (let i = 0; i < 3; i++) {
            const collapsed = cur.replace(/[\s\u0000-\u001F\u007F]+/g, '');
            if (FORBIDDEN_SCHEME_RE.test(collapsed)) return true;
            let next = decodeHtmlEntitiesOnce(cur);
            try { next = decodeURIComponent(next); } catch {}
            if (next === cur) break;
            cur = next;
        }
        return FORBIDDEN_SCHEME_RE.test(cur.replace(/[\s\u0000-\u001F\u007F]+/g, ''));
    }

    function sanitizeHref(raw, fallback = '#') {
        if (typeof raw !== 'string') return fallback;
        if (CONTROL_OR_BIDI_RE.test(raw)) return fallback;
        const val = raw.trim();
        if (!val || val.length > 500) return fallback;
        if (val.includes('\\') || val.startsWith('//') || val.startsWith('/\\') || val.startsWith('\\/')) return fallback;
        if (hasEncodedForbiddenScheme(val)) return fallback;
        if (/^#[a-zA-Z0-9_-]{1,80}$/.test(val)) return val;
        if (/^\/(?!\/|\\)[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=%-]*$/.test(val)) {
            if (val.includes('..')) return fallback;
            return val;
        }
        try {
            const u = new URL(val);
            if (u.username || u.password) return fallback;
            if (u.protocol === 'https:' || u.protocol === 'mailto:' || u.protocol === 'tel:') {
                return u.toString();
            }
        } catch {}
        return fallback;
    }

    function sanitizeImgUrl(raw) {
        if (typeof raw !== 'string') return '';
        if (CONTROL_OR_BIDI_RE.test(raw)) return '';
        const val = raw.trim();
        if (!val || val.length > 500) return '';
        if (val.includes('..') || val.includes('\\') || val.startsWith('//') || hasEncodedForbiddenScheme(val)) return '';
        const normalized = val.startsWith('assets/') ? '/' + val : val;
        if (/^\/assets\/[a-zA-Z0-9._/-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(normalized)) return normalized;
        if (/^\/api\/public\/media\/[a-f0-9]{32}$/.test(normalized)) return normalized;
        try {
            const u = new URL(normalized);
            if (u.protocol === 'https:' && !u.username && !u.password && !/\.svg(?:$|\?)/i.test(u.pathname)) {
                return u.toString();
            }
        } catch {}
        return '';
    }

    function sanitizeStyleOverrides(overrides) {
        if (!overrides || typeof overrides !== 'object' || Array.isArray(overrides)) return {};
        const clean = {};
        for (const colorKey of ['bg', 'ink', 'accent']) {
            const v = overrides[colorKey];
            if (typeof v === 'string' && !CONTROL_OR_BIDI_RE.test(v)) {
                const t = v.trim();
                if (HEX_COLOR_RE.test(t)) clean[colorKey] = t;
            }
        }
        if (typeof overrides.py === 'string' && !CONTROL_OR_BIDI_RE.test(overrides.py)) {
            const t = overrides.py.trim();
            if (PX_LEN_RE.test(t)) {
                const n = parseInt(t, 10);
                if (n >= 0 && n <= 160) clean.py = `${n}px`;
            }
        }
        if (typeof overrides.radius === 'string' && !CONTROL_OR_BIDI_RE.test(overrides.radius)) {
            const t = overrides.radius.trim();
            if (PX_LEN_RE.test(t)) {
                const n = parseInt(t, 10);
                if (n >= 0 && n <= 999) clean.radius = `${n}px`;
            }
        }
        return clean;
    }

    function buildSectionStyleAttr(overrides) {
        const clean = sanitizeStyleOverrides(overrides);
        const map = {
            bg: '--glp-sec-bg',
            ink: '--glp-sec-ink',
            accent: '--glp-sec-accent',
            py: '--glp-sec-py',
            radius: '--glp-sec-radius'
        };
        const parts = [];
        for (const [key, cssVar] of Object.entries(map)) {
            if (clean[key]) parts.push(`${cssVar}:${clean[key]}`);
        }
        return parts.length ? ` style="${esc(parts.join(';'))}"` : '';
    }

    function resolveImg(path) {
        return sanitizeImgUrl(path);
    }

    // =========================================================================
    // REUSABLE SECTION RENDERERS (Consume --glp-* Tokens Only!)
    // =========================================================================
    const RENDERERS = {
        header(sec, c, ctx) {
            const langBtns = ctx.localesList.map(loc => `
                <button type="button" class="glp-lang-btn ${ctx.locale === loc.code ? 'active' : ''}" data-glp-lang="${esc(loc.code)}" aria-pressed="${ctx.locale === loc.code ? 'true' : 'false'}">
                    ${esc(loc.short)}
                </button>
            `).join('');
            const navLinks = (c.links || []).map(l => `<a href="${esc(sanitizeHref(l.href, '#'))}">${esc(l.label)}</a>`).join('');
            const mobLinks = (c.links || []).map(l => `<a href="${esc(sanitizeHref(l.href, '#'))}" data-glp-mob-link="1"><span>${esc(l.label)}</span><i class="fa-solid fa-chevron-right" style="font-size:0.72rem;color:var(--glp-muted);"></i></a>`).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-header-inner">
                        <a href="#top" class="glp-brand">
                            <span class="glp-brand-mark">${esc(c.mark || 'BS')}</span>
                            <span>${esc(c.brandName || 'BestSell Demo')}</span>
                        </a>
                        <nav class="glp-nav" aria-label="Main navigation">${navLinks}</nav>
                        <div class="glp-header-actions">
                            <div class="glp-lang-group" role="group" aria-label="Language switcher">${langBtns}</div>
                            ${c.ctaLabel ? `<a href="${esc(sanitizeHref(c.ctaHref, '#glp-form'))}" class="glp-btn glp-btn-primary" style="min-height:44px;padding:8px 16px;font-size:0.82rem;">${esc(c.ctaLabel)}</a>` : ''}
                            ${mobLinks ? `<button type="button" class="glp-mob-nav-btn" data-glp-mob-toggle="1" aria-expanded="false" aria-controls="glpMobNavPanel" aria-label="Menu"><i class="fa-solid fa-bars"></i></button>` : ''}
                        </div>
                    </div>
                    ${mobLinks ? `<nav class="glp-mob-nav-panel" id="glpMobNavPanel" aria-label="Mobile navigation">${mobLinks}</nav>` : ''}
                </div>
            `;
        },

        hero(sec, c) {
            const variant = sec.variant || 'commerce-split';
            const img = resolveImg(sec.media?.hero || c.image);
            if (variant === 'editorial-minimal') {
                return `
                    <div class="glp-wrap">
                        <div class="glp-hero-editorial">
                            <div>
                                <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                                <h1 class="glp-h1">${esc(c.heading || '')}</h1>
                                <div class="glp-editorial-rule"></div>
                                <p class="glp-lead">${esc(c.subtitle || '')}</p>
                                <div class="glp-btn-row">
                                    ${c.primaryCta ? `<a href="${esc(sanitizeHref(c.primaryHref, '#glp-form'))}" class="glp-btn glp-btn-dark">${esc(c.primaryCta)}</a>` : ''}
                                    ${c.secondaryCta ? `<a href="${esc(sanitizeHref(c.secondaryHref, '#sec-collection'))}" class="glp-btn glp-btn-outline">${esc(c.secondaryCta)}</a>` : ''}
                                </div>
                                ${c.demoNote ? `<div style="margin-top:18px;"><span class="glp-demo-pill"><i class="fa-solid fa-flask"></i> ${esc(c.demoNote)}</span></div>` : ''}
                            </div>
                            <div>
                                ${img ? `<img class="glp-hero-editorial-img" src="${esc(img)}" alt="${esc(c.heading || '')}">` : ''}
                                ${c.caption ? `<div class="glp-muted" style="font-size:0.78rem;margin-top:10px;letter-spacing:0.04em;">${esc(c.caption)}</div>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }

            if (variant === 'b2b-executive') {
                const metrics = (c.metrics || []).map(m => `
                    <div>
                        <div class="glp-mono" style="font-size:1.25rem;font-weight:800;color:var(--glp-accent);">${esc(m.value)}</div>
                        <div class="glp-muted" style="font-size:0.74rem;">${esc(m.label)}</div>
                    </div>
                `).join('');
                return `
                    <div class="glp-wrap">
                        <div class="glp-hero-b2b">
                            <div>
                                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
                                    <span class="glp-eyebrow" style="margin:0;">${esc(c.eyebrow || '')}</span>
                                    ${c.demoNote ? `<span class="glp-demo-pill"><i class="fa-solid fa-flask"></i> ${esc(c.demoNote)}</span>` : ''}
                                </div>
                                <h1 class="glp-h1">${esc(c.heading || '')}</h1>
                                <p class="glp-lead">${esc(c.subtitle || '')}</p>
                                <div class="glp-btn-row">
                                    ${c.primaryCta ? `<a href="${esc(sanitizeHref(c.primaryHref, '#glp-form'))}" class="glp-btn glp-btn-primary">${esc(c.primaryCta)}</a>` : ''}
                                    ${c.secondaryCta ? `<a href="${esc(sanitizeHref(c.secondaryHref, '#sec-pricing'))}" class="glp-btn glp-btn-outline">${esc(c.secondaryCta)}</a>` : ''}
                                </div>
                            </div>
                            <div class="glp-b2b-frame">
                                <div class="glp-b2b-frame-bar glp-mono">
                                    <span>${esc(c.frameTitle || 'ENTERPRISE WORKSPACE')}</span>
                                    <span>${esc(c.frameTag || 'DEMO METRICS')}</span>
                                </div>
                                ${img ? `<img src="${esc(img)}" alt="${esc(c.heading || '')}" style="width:100%;aspect-ratio:16/10;object-fit:cover;">` : ''}
                                ${metrics ? `<div class="glp-b2b-metrics">${metrics}</div>` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }

            // Default Variant A: commerce-split (LP01)
            return `
                <div class="glp-wrap">
                    <div class="glp-hero-commerce">
                        <div>
                            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center;">
                                <span class="glp-eyebrow" style="margin:0;">${esc(c.eyebrow || '')}</span>
                                ${c.demoNote ? `<span class="glp-demo-pill"><i class="fa-solid fa-flask"></i> ${esc(c.demoNote)}</span>` : ''}
                            </div>
                            <h1 class="glp-h1">${esc(c.heading || '')}</h1>
                            <p class="glp-lead">${esc(c.subtitle || '')}</p>
                            <div class="glp-btn-row">
                                ${c.primaryCta ? `<a href="${esc(sanitizeHref(c.primaryHref, '#glp-form'))}" class="glp-btn glp-btn-primary"><i class="fa-solid fa-bag-shopping"></i> ${esc(c.primaryCta)}</a>` : ''}
                                ${c.secondaryCta ? `<a href="${esc(sanitizeHref(c.secondaryHref, '#sec-combo'))}" class="glp-btn glp-btn-outline">${esc(c.secondaryCta)}</a>` : ''}
                            </div>
                        </div>
                        <div class="glp-hero-visual-box">
                            ${img ? `<img src="${esc(img)}" alt="${esc(c.heading || '')}">` : ''}
                            ${c.offerHeadline ? `
                                <div class="glp-hero-offer-float">
                                    <div>
                                        <div style="font-size:0.74rem;font-weight:700;color:var(--glp-accent);">${esc(c.offerTag || '')}</div>
                                        <strong style="font-size:0.95rem;color:var(--glp-ink);">${esc(c.offerHeadline)}</strong>
                                    </div>
                                    <span class="glp-price-now">${esc(c.offerPrice || '')}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        },

        'trust-bar'(sec, c) {
            const items = (c.items || []).map(it => `
                <div class="glp-trust-item">
                    <span class="glp-trust-icon"><i class="fa-solid ${esc(it.icon || 'fa-shield-halved')}"></i></span>
                    <div>
                        <strong style="display:block;font-size:0.9rem;">${esc(it.title)}</strong>
                        <span class="glp-muted" style="font-size:0.78rem;">${esc(it.desc || '')}</span>
                    </div>
                </div>
            `).join('');
            return `
                <div class="glp-wrap">
                    ${c.heading ? `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
                        <span class="glp-eyebrow" style="margin:0;">${esc(c.heading)}</span>
                        ${c.demoTag ? `<span class="glp-demo-pill">${esc(c.demoTag)}</span>` : ''}
                    </div>` : ''}
                    <div class="glp-trust-strip">${items}</div>
                </div>
            `;
        },

        'brand-story'(sec, c) {
            const img = resolveImg(sec.media?.image || c.image);
            const points = (c.points || []).map(p => `
                <li><i class="fa-solid fa-check"></i><span>${esc(p)}</span></li>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-split">
                        <div>${img ? `<img src="${esc(img)}" alt="${esc(c.heading || '')}">` : ''}</div>
                        <div>
                            <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                            <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                            <p class="glp-lead" style="margin-top:12px;">${esc(c.body || '')}</p>
                            ${points ? `<ul class="glp-check-list">${points}</ul>` : ''}
                            ${c.signature ? `<div class="glp-muted" style="margin-top:16px;font-style:italic;">${esc(c.signature)}</div>` : ''}
                        </div>
                    </div>
                </div>
            `;
        },

        products(sec, c) {
            const cols = (c.items || []).length === 4 ? 'glp-grid-4' : 'glp-grid-3';
            const cards = (c.items || []).map(item => `
                <article class="glp-card glp-card-media">
                    ${item.image ? `<img class="glp-card-img" src="${esc(resolveImg(item.image))}" alt="${esc(item.name)}">` : ''}
                    <div class="glp-card-body">
                        ${item.tag ? `<span class="glp-eyebrow" style="margin:0;font-size:0.7rem;">${esc(item.tag)}</span>` : ''}
                        <h3 class="glp-h3">${esc(item.name)}</h3>
                        <p class="glp-muted" style="font-size:0.84rem;flex:1;">${esc(item.desc || '')}</p>
                        ${item.price ? `<div class="glp-price-row"><span class="glp-price-now">${esc(item.price)}</span>${item.oldPrice ? `<span class="glp-price-old">${esc(item.oldPrice)}</span>` : ''}</div>` : ''}
                        ${item.cta ? `<button type="button" class="glp-btn glp-btn-outline" style="width:100%;margin-top:6px;" data-glp-select-offer="${esc(item.name)}">${esc(item.cta)}</button>` : ''}
                    </div>
                </article>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head ${sec.variant === 'centered' ? 'is-center' : ''}">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                        ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                    </div>
                    <div class="${cols}">${cards}</div>
                </div>
            `;
        },

        features(sec, c) {
            const count = (c.items || []).length;
            const gridCls = count === 4 ? 'glp-grid-4' : (count === 2 ? 'glp-grid-2' : 'glp-grid-3');
            const cards = (c.items || []).map((it, idx) => `
                <article class="glp-card">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <span class="glp-trust-icon"><i class="fa-solid ${esc(it.icon || 'fa-sparkles')}"></i></span>
                        ${it.metric ? `<span class="glp-mono" style="font-size:0.8rem;font-weight:700;color:var(--glp-accent);">${esc(it.metric)}</span>` : `<span class="glp-mono glp-muted" style="font-size:0.74rem;">0${idx + 1}</span>`}
                    </div>
                    <h3 class="glp-h3">${esc(it.title)}</h3>
                    <p class="glp-muted" style="font-size:0.86rem;">${esc(it.desc || '')}</p>
                </article>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head ${sec.variant === 'centered' ? 'is-center' : ''}">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                        ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                    </div>
                    <div class="${gridCls}">${cards}</div>
                </div>
            `;
        },

        'promo-combo'(sec, c) {
            const cards = (c.combos || []).map(cb => `
                <article class="glp-card ${cb.featured ? 'glp-tier-card is-featured' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                        <span class="glp-eyebrow" style="margin:0;">${esc(cb.badge || '')}</span>
                        ${cb.saveText ? `<span class="glp-demo-pill">${esc(cb.saveText)}</span>` : ''}
                    </div>
                    <h3 class="glp-h3" style="font-size:1.2rem;">${esc(cb.name)}</h3>
                    <div class="glp-price-row">
                        <span class="glp-price-now" style="font-size:1.45rem;">${esc(cb.price)}</span>
                        ${cb.oldPrice ? `<span class="glp-price-old">${esc(cb.oldPrice)}</span>` : ''}
                    </div>
                    <ul class="glp-check-list">
                        ${(cb.includes || []).map(line => `<li><i class="fa-solid fa-check"></i><span>${esc(line)}</span></li>`).join('')}
                    </ul>
                    <button type="button" class="glp-btn ${cb.featured ? 'glp-btn-primary' : 'glp-btn-outline'}" style="width:100%;margin-top:auto;" data-glp-select-offer="${esc(cb.name + ' (' + cb.price + ')')}">${esc(cb.cta || 'Chọn ưu đãi')}</button>
                </article>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head is-center">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                        ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                    </div>
                    <div class="glp-grid-3">${cards}</div>
                </div>
            `;
        },

        gallery(sec, c) {
            const items = (c.items || []).map(g => `
                <figure class="glp-card glp-card-media" style="margin:0;">
                    <img class="glp-card-img" src="${esc(resolveImg(g.image))}" alt="${esc(g.caption || '')}">
                    <figcaption class="glp-card-body" style="padding:12px 16px;">
                        <strong style="font-size:0.88rem;">${esc(g.title || '')}</strong>
                        <span class="glp-muted" style="font-size:0.8rem;">${esc(g.caption || '')}</span>
                    </figcaption>
                </figure>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                        ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                    </div>
                    <div class="glp-grid-3">${items}</div>
                </div>
            `;
        },

        spotlight(sec, c) {
            const img = resolveImg(sec.media?.image || c.image);
            const stats = (c.stats || []).map(st => `
                <div class="glp-card" style="padding:16px;">
                    <div class="glp-mono" style="font-size:1.55rem;font-weight:800;color:var(--glp-sec-accent, var(--glp-accent));">${esc(st.value)}</div>
                    <strong style="font-size:0.86rem;">${esc(st.label)}</strong>
                    <span class="glp-muted" style="font-size:0.78rem;">${esc(st.note || '')}</span>
                </div>
            `).join('');
            if (sec.variant === 'metrics-grid') {
                return `
                    <div class="glp-wrap">
                        <div class="glp-section-head">
                            <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                            <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                            ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                        </div>
                        <div class="glp-grid-4">${stats}</div>
                    </div>
                `;
            }
            return `
                <div class="glp-wrap">
                    <div class="glp-split">
                        <div>
                            <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                            <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                            <p class="glp-lead" style="margin-top:10px;">${esc(c.subtitle || '')}</p>
                            <ul class="glp-check-list">
                                ${(c.bullets || []).map(b => `<li><i class="fa-solid fa-check"></i><span>${esc(b)}</span></li>`).join('')}
                            </ul>
                            ${c.price ? `<div class="glp-price-row" style="margin:14px 0;"><span class="glp-price-now" style="font-size:1.45rem;">${esc(c.price)}</span><span class="glp-muted">${esc(c.volume || '')}</span></div>` : ''}
                            ${c.cta ? `<button type="button" class="glp-btn glp-btn-dark" data-glp-select-offer="${esc(c.heading || '')}">${esc(c.cta)}</button>` : ''}
                        </div>
                        <div>${img ? `<img src="${esc(img)}" alt="${esc(c.heading || '')}">` : ''}</div>
                    </div>
                </div>
            `;
        },

        process(sec, c) {
            const steps = (c.steps || []).map((st, idx) => `
                <article class="glp-card">
                    <span class="glp-step-num">0${idx + 1}</span>
                    <h3 class="glp-h3">${esc(st.title)}</h3>
                    <p class="glp-muted" style="font-size:0.86rem;">${esc(st.desc || '')}</p>
                </article>
            `).join('');
            const cols = (c.steps || []).length === 3 ? 'glp-grid-3' : 'glp-grid-4';
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                        ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                    </div>
                    <div class="${cols}">${steps}</div>
                </div>
            `;
        },

        'case-studies'(sec, c) {
            const cases = (c.cases || []).map(cs => `
                <article class="glp-card glp-card-media">
                    ${cs.image ? `<img class="glp-card-img" src="${esc(resolveImg(cs.image))}" alt="${esc(cs.title)}">` : ''}
                    <div class="glp-card-body">
                        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center;">
                            <span class="glp-eyebrow" style="margin:0;">${esc(cs.sector || '')}</span>
                            <span class="glp-demo-pill">${esc(c.demoTag || 'Demo Scenario')}</span>
                        </div>
                        <h3 class="glp-h3">${esc(cs.title)}</h3>
                        <p class="glp-muted" style="font-size:0.84rem;"><strong>${esc(cs.challengeLabel || 'Challenge')}:</strong> ${esc(cs.challenge)}</p>
                        <p class="glp-muted" style="font-size:0.84rem;"><strong>${esc(cs.resultLabel || 'Result')}:</strong> ${esc(cs.result)}</p>
                        <div class="glp-mono" style="margin-top:auto;padding-top:8px;font-weight:800;color:var(--glp-sec-accent, var(--glp-accent));">${esc(cs.kpi || '')}</div>
                    </div>
                </article>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                        ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                    </div>
                    <div class="glp-grid-2">${cases}</div>
                </div>
            `;
        },

        pricing(sec, c) {
            const tiers = (c.tiers || []).map(t => `
                <article class="glp-card glp-tier-card ${t.featured ? 'is-featured' : ''}">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <strong style="font-size:1.05rem;">${esc(t.name)}</strong>
                        ${t.badge ? `<span class="glp-demo-pill">${esc(t.badge)}</span>` : ''}
                    </div>
                    <p class="glp-muted" style="font-size:0.82rem;">${esc(t.desc || '')}</p>
                    <div class="glp-price-row" style="margin:6px 0;">
                        <span class="glp-price-now" style="font-size:1.65rem;">${esc(t.price)}</span>
                        <span class="glp-muted" style="font-size:0.8rem;">${esc(t.unit || '')}</span>
                    </div>
                    <ul class="glp-check-list">
                        ${(t.features || []).map(f => `<li><i class="fa-solid fa-check"></i><span>${esc(f)}</span></li>`).join('')}
                    </ul>
                    <button type="button" class="glp-btn ${t.featured ? 'glp-btn-primary' : 'glp-btn-outline'}" style="width:100%;margin-top:auto;" data-glp-select-offer="${esc(t.name + ' (' + t.price + ')')}">${esc(t.cta || 'Select plan')}</button>
                </article>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head is-center">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                        ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                    </div>
                    <div class="glp-grid-3">${tiers}</div>
                </div>
            `;
        },

        testimonials(sec, c) {
            const reviews = (c.items || []).map(rv => `
                <article class="glp-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <span style="color:var(--glp-sec-accent, var(--glp-accent));font-size:0.86rem;">★★★★★</span>
                        <span class="glp-demo-pill">${esc(c.demoTag || 'Demo Review')}</span>
                    </div>
                    <p style="margin:6px 0;font-size:0.92rem;font-style:italic;flex:1;">“${esc(rv.quote)}”</p>
                    <div>
                        <strong style="display:block;font-size:0.86rem;">${esc(rv.author)}</strong>
                        <span class="glp-muted" style="font-size:0.78rem;">${esc(rv.role || '')}</span>
                    </div>
                </article>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                        ${c.subtitle ? `<p class="glp-lead">${esc(c.subtitle)}</p>` : ''}
                    </div>
                    <div class="glp-grid-3">${reviews}</div>
                </div>
            `;
        },

        faq(sec, c) {
            const list = (c.items || []).map((q, i) => `
                <details class="glp-faq-item" ${i === 0 ? 'open' : ''}>
                    <summary><span>${esc(q.q)}</span><i class="fa-solid fa-chevron-down" style="font-size:0.78rem;color:var(--glp-muted);"></i></summary>
                    <div class="glp-faq-ans">${esc(q.a)}</div>
                </details>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-section-head">
                        <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                        <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                    </div>
                    <div class="glp-faq-list">${list}</div>
                </div>
            `;
        },

        'form-cta'(sec, c) {
            const options = (c.selectOptions || []).map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('');
            return `
                <div class="glp-wrap" id="glp-form">
                    <div class="glp-form-grid">
                        <div>
                            <div class="glp-eyebrow">${esc(c.eyebrow || '')}</div>
                            <h2 class="glp-h2">${esc(c.heading || '')}</h2>
                            <p class="glp-lead" style="margin-top:10px;">${esc(c.subtitle || '')}</p>
                            <ul class="glp-check-list">
                                ${(c.assurances || []).map(a => `<li><i class="fa-solid fa-circle-check"></i><span>${esc(a)}</span></li>`).join('')}
                            </ul>
                            <div style="margin-top:14px;">
                                <span class="glp-demo-pill"><i class="fa-solid fa-shield-halved"></i> ${esc(c.sandboxNotice || 'Demo Sandbox — No real PII stored or sent externally')}</span>
                            </div>
                        </div>
                        <form class="glp-form-card" data-glp-sandbox-form="1" novalidate>
                            <h3 class="glp-h3" style="margin-bottom:14px;">${esc(c.formTitle || '')}</h3>
                            <div class="glp-field">
                                <label for="glpFieldName">${esc(c.nameLabel || 'Full name')}</label>
                                <input id="glpFieldName" name="name" class="glp-input" type="text" required placeholder="${esc(c.namePlaceholder || '')}">
                            </div>
                            <div class="glp-field">
                                <label for="glpFieldContact">${esc(c.contactLabel || 'Phone or work email (Test input)')}</label>
                                <input id="glpFieldContact" name="contact" class="glp-input" type="text" required placeholder="${esc(c.contactPlaceholder || '')}">
                            </div>
                            ${options ? `
                                <div class="glp-field">
                                    <label for="glpFieldSelect">${esc(c.selectLabel || 'Option')}</label>
                                    <select id="glpFieldSelect" name="selection" class="glp-select">${options}</select>
                                </div>
                            ` : ''}
                            <div class="glp-field">
                                <label for="glpFieldNote">${esc(c.noteLabel || 'Notes (Optional)')}</label>
                                <textarea id="glpFieldNote" name="note" class="glp-textarea" rows="2" placeholder="${esc(c.notePlaceholder || '')}"></textarea>
                            </div>
                            <button type="submit" class="glp-btn glp-btn-primary" style="width:100%;">${esc(c.submitLabel || 'Submit Test Request')}</button>
                            <div class="glp-form-result" role="status" aria-live="polite" data-glp-form-result="1"></div>
                        </form>
                    </div>
                </div>
            `;
        },

        footer(sec, c) {
            const cols = (c.columns || []).map(col => `
                <div>
                    <strong style="display:block;font-size:0.86rem;margin-bottom:10px;">${esc(col.title)}</strong>
                    <div style="display:flex;flex-direction:column;gap:6px;font-size:0.82rem;">
                        ${(col.links || []).map(l => `<a href="${esc(sanitizeHref(l.href, '#'))}" class="glp-muted" style="text-decoration:none;">${esc(l.label)}</a>`).join('')}
                    </div>
                </div>
            `).join('');
            return `
                <div class="glp-wrap">
                    <div class="glp-grid-4" style="margin-bottom:28px;">
                        <div style="grid-column: span 2;">
                            <div class="glp-brand" style="margin-bottom:10px;">
                                <span class="glp-brand-mark">${esc(c.mark || 'BS')}</span>
                                <span>${esc(c.brandName || '')}</span>
                            </div>
                            <p class="glp-muted" style="max-width:440px;font-size:0.84rem;">${esc(c.tagline || '')}</p>
                            <p class="glp-muted" style="margin-top:10px;font-size:0.76rem;">${esc(c.demoDisclaimer || '')}</p>
                        </div>
                        ${cols}
                    </div>
                    <div style="padding-top:18px;border-top:1px solid rgba(255,255,255,0.14);display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:0.78rem;" class="glp-muted">
                        <span>${esc(c.copyright || '')}</span>
                        <span>${esc(c.contactLine || '')}</span>
                    </div>
                </div>
            `;
        }
    };

    // =========================================================================
    // REUSABLE SECTION TEMPLATES FOR LIVE THEME INHERITANCE DEMONSTRATION
    // =========================================================================
    const LIBRARY_SNIPPETS = {
        'pricing-reusable': {
            id: 'sec-lib-pricing-demo',
            group: 'pricing',
            variant: 'tiers-3col',
            tone: 'alt',
            visible: true,
            styleOverrides: {},
            baseContent: {
                eyebrow: 'SECTION LIBRARY • THEME INHERITED',
                heading: 'Gói dịch vụ (Chèn từ Section Library)',
                subtitle: 'Section này tự động kế thừa bảng màu, font chữ, bo góc và phong cách nút CTA của theme hiện tại.',
                tiers: [
                    { name: 'Essential', price: '$49', unit: '/ tháng', desc: 'Dành cho đội nhóm khởi đầu', features: ['1 không gian làm việc', 'Chuyển đổi đa ngôn ngữ', 'Hỗ trợ chuẩn'], cta: 'Chọn Essential' },
                    { name: 'Growth', badge: 'Phổ biến', featured: true, price: '$149', unit: '/ tháng', desc: 'Mở rộng thương hiệu đa thị trường', features: ['5 không gian làm việc', 'Theme Inheritance tự động', 'Kiểm duyệt bản dịch'], cta: 'Chọn Growth' },
                    { name: 'Enterprise', price: 'Custom', unit: '/ năm', desc: 'Giải pháp riêng cho tập đoàn', features: ['Không giới hạn trang', 'SLA chuyên biệt', 'Bảo mật doanh nghiệp'], cta: 'Liên hệ tư vấn' }
                ]
            },
            localeContent: {
                en: {
                    eyebrow: 'SECTION LIBRARY • THEME INHERITED',
                    heading: 'Service Packages (Inserted from Section Library)',
                    subtitle: 'Automatically inherits palette, typography, radii, and CTA button geometry from the active theme.',
                    tiers: [
                        { name: 'Essential', price: '$49', unit: '/ mo', desc: 'For lean brand launches', features: ['1 workspace', 'Multilingual switcher', 'Standard support'], cta: 'Choose Essential' },
                        { name: 'Growth', badge: 'Recommended', featured: true, price: '$149', unit: '/ mo', desc: 'Multi-market brand scale', features: ['5 workspaces', 'Automatic Theme Inheritance', 'Translation approval gate'], cta: 'Choose Growth' },
                        { name: 'Enterprise', price: 'Custom', unit: '/ yr', desc: 'Dedicated enterprise governance', features: ['Unlimited pages', 'Custom SLA', 'Enterprise security'], cta: 'Request Quote' }
                    ]
                },
                ko: {
                    eyebrow: '섹션 라이브러리 • 테마 자동 상속',
                    heading: '패키지 구성 (섹션 라이브러리에서 삽입됨)',
                    subtitle: '현재 적용된 테마의 색상, 서체, 여백 및 버튼 스타일을 자동으로 상속합니다.',
                    tiers: [
                        { name: '에센셜', price: '₩65,000', unit: '/ 월', desc: '소규모 브랜드 시작용', features: ['워크스페이스 1개', '다국어 전환 지원', '기본 고객 지원'], cta: '에센셜 선택' },
                        { name: '그로스', badge: '추천', featured: true, price: '₩195,000', unit: '/ 월', desc: '글로벌 확장 브랜드용', features: ['워크스페이스 5개', '테마 자동 상속', '번역 승인 워크플로'], cta: '그로스 선택' },
                        { name: '엔터프라이즈', price: '맞춤 견적', unit: '/ 년', desc: '기업 전용 거버넌스', features: ['무제한 페이지', '전담 SLA', '엔터프라이즈 보안'], cta: '상담 요청' }
                    ]
                },
                zh: {
                    eyebrow: '组件库 • 主题自动继承',
                    heading: '服务套餐（来自共享组件库）',
                    subtitle: '自动继承当前主题的配色、字体、圆角与按钮风格，无需手动重设样式。',
                    tiers: [
                        { name: '基础版', price: '¥349', unit: '/ 月', desc: '适合初创品牌', features: ['1 个工作区', '多语言切换', '标准支持'], cta: '选择基础版' },
                        { name: '成长版', badge: '推荐', featured: true, price: '¥999', unit: '/ 月', desc: '适合多市场增长', features: ['5 个工作区', '主题自动继承', '翻译审核流程'], cta: '选择成长版' },
                        { name: '企业版', price: '定制', unit: '/ 年', desc: '集团级专属治理', features: ['不限页面数量', '专属 SLA', '企业级安全'], cta: '预约咨询' }
                    ]
                },
                fr: {
                    eyebrow: 'BIBLIOTHÈQUE • HÉRITAGE DE THÈME',
                    heading: 'Offres & Tarifs (Inséré depuis la bibliothèque)',
                    subtitle: 'Hérite automatiquement des couleurs, typographies, rayons et boutons du thème actif.',
                    tiers: [
                        { name: 'Essentiel', price: '45 €', unit: '/ mois', desc: 'Pour démarrer rapidement', features: ['1 espace de travail', 'Sélecteur multilingue', 'Support standard'], cta: 'Choisir Essentiel' },
                        { name: 'Croissance', badge: 'Populaire', featured: true, price: '139 €', unit: '/ mois', desc: 'Déploiement multi-marchés', features: ['5 espaces de travail', 'Héritage de thème auto', 'Validation des traductions'], cta: 'Choisir Croissance' },
                        { name: 'Entreprise', price: 'Sur mesure', unit: '/ an', desc: 'Gouvernance dédiée', features: ['Pages illimitées', 'SLA dédié', 'Sécurité entreprise'], cta: 'Contacter' }
                    ]
                }
            }
        }
    };

    // =========================================================================
    // PAGE ENGINE (STATEFUL IN-MEMORY DEMO — ZERO EXTERNAL CALLS / ZERO PII)
    // =========================================================================
    class GlpPageEngine {
        constructor(doc, mountEl) {
            this.initialDoc = deepClone(doc);
            this.doc = deepClone(doc);
            this.mountEl = mountEl;
            this.locale = doc.defaultLocale || doc.baseLocale || 'vi';
            this.themeId = doc.themeId;
            this.lastSubmission = null;
            this.inspectorOpen = false;
            this.sectionSnapshots = new Map();
            for (const s of this.doc.sections) {
                this.sectionSnapshots.set(s.id, deepClone(s));
            }
            this.render();
        }

        getActiveLocaleObj() {
            return this.doc.locales[this.locale] || this.doc.locales[this.doc.baseLocale];
        }

        getResolvedContent(sec) {
            const locObj = this.getActiveLocaleObj();
            const locOverride = locObj?.sections?.[sec.id]?.content;
            return mergeContent(sec.baseContent, locOverride);
        }

        isSectionHidden(sec) {
            if (sec.visible === false) return true;
            const locObj = this.getActiveLocaleObj();
            if (locObj?.sections?.[sec.id]?.hidden === true) return true;
            return false;
        }

        setLocale(nextLocale) {
            if (!this.doc.locales[nextLocale]) return;
            this.locale = nextLocale;
            this.render();
        }

        setTheme(nextThemeId) {
            this.themeId = nextThemeId;
            this.render();
        }

        toggleSectionVisible(sectionId, localeOnly = false) {
            const sec = this.doc.sections.find(s => s.id === sectionId);
            if (!sec) return;
            if (localeOnly) {
                const locObj = this.getActiveLocaleObj();
                if (!locObj.sections) locObj.sections = {};
                if (!locObj.sections[sectionId]) locObj.sections[sectionId] = {};
                locObj.sections[sectionId].hidden = !locObj.sections[sectionId].hidden;
            } else {
                sec.visible = sec.visible === false ? true : false;
            }
            this.render();
        }

        moveSection(sectionId, delta) {
            const idx = this.doc.sections.findIndex(s => s.id === sectionId);
            const target = idx + delta;
            if (idx < 0 || target < 0 || target >= this.doc.sections.length) return;
            const [item] = this.doc.sections.splice(idx, 1);
            this.doc.sections.splice(target, 0, item);
            this.render();
        }

        setSectionStyleOverride(sectionId, overrides) {
            const sec = this.doc.sections.find(s => s.id === sectionId);
            if (!sec) return;
            sec.styleOverrides = sanitizeStyleOverrides({ ...(sec.styleOverrides || {}), ...(overrides || {}) });
            this.render();
        }

        restoreSection(sectionId) {
            const snap = this.sectionSnapshots.get(sectionId);
            const idx = this.doc.sections.findIndex(s => s.id === sectionId);
            if (!snap || idx < 0) return;
            this.doc.sections[idx] = deepClone(snap);
            for (const loc of Object.values(this.doc.locales)) {
                if (loc.sections && loc.sections[sectionId]) {
                    loc.sections[sectionId].hidden = false;
                }
            }
            this.render();
        }

        insertSectionFromLibrary(snippetKey) {
            const tpl = LIBRARY_SNIPPETS[snippetKey];
            if (!tpl) return false;
            if (this.doc.sections.some(s => s.id === tpl.id)) return true;
            const newSec = {
                id: tpl.id,
                group: tpl.group,
                variant: tpl.variant,
                tone: tpl.tone,
                visible: true,
                styleOverrides: {},
                baseContent: deepClone(tpl.baseContent)
            };
            // Insert cleanly before form-cta or footer
            const insertBeforeIdx = this.doc.sections.findIndex(s => s.group === 'form-cta' || s.group === 'footer');
            const pos = insertBeforeIdx >= 0 ? insertBeforeIdx : this.doc.sections.length;
            this.doc.sections.splice(pos, 0, newSec);
            for (const [locCode, locObj] of Object.entries(this.doc.locales)) {
                if (tpl.localeContent && tpl.localeContent[locCode]) {
                    if (!locObj.sections) locObj.sections = {};
                    locObj.sections[newSec.id] = { hidden: false, content: deepClone(tpl.localeContent[locCode]) };
                }
            }
            this.sectionSnapshots.set(newSec.id, deepClone(newSec));
            this.render();
            return true;
        }

        removeInsertedSection(sectionId) {
            this.doc.sections = this.doc.sections.filter(s => s.id !== sectionId);
            this.render();
        }

        render() {
            const locObj = this.getActiveLocaleObj();
            document.documentElement.lang = this.locale;
            document.documentElement.setAttribute('data-glp-theme', this.themeId);
            if (locObj?.pageTitle) document.title = locObj.pageTitle;

            const localesList = Object.entries(this.doc.locales).map(([code, obj]) => ({
                code,
                short: obj.short || code.toUpperCase(),
                label: obj.label || code
            }));

            const ctx = { locale: this.locale, localesList, themeId: this.themeId };

            const sectionsHtml = this.doc.sections.map((sec, idx) => {
                const renderer = RENDERERS[sec.group];
                if (!renderer) return '';
                const content = this.getResolvedContent(sec);
                const hidden = this.isSectionHidden(sec);
                const toneCls = sec.tone === 'alt' ? 'is-alt' : (sec.tone === 'tint' ? 'is-tint' : (sec.tone === 'dark' ? 'is-dark' : ''));
                const styleAttr = buildSectionStyleAttr(sec.styleOverrides);
                const inner = renderer(sec, content, ctx);
                const tag = sec.group === 'header' ? 'header' : (sec.group === 'footer' ? 'footer' : 'section');
                return `<${tag} id="${esc(sec.id)}" class="glp-section ${toneCls} ${hidden ? 'is-hidden-section' : ''}" data-glp-section="1" data-section-index="${idx + 1}" data-group="${esc(sec.group)}" data-variant="${esc(sec.variant || 'default')}"${styleAttr}>${inner}</${tag}>`;
            }).join('\n');

            this.mountEl.innerHTML = `<div id="top"></div>${sectionsHtml}${this.renderInspectorHtml()}`;
            this.bindEvents();
        }

        renderInspectorHtml() {
            const visibleCount = this.doc.sections.filter(s => !this.isSectionHidden(s)).length;
            const totalCount = this.doc.sections.length;
            const hasInserted = this.doc.sections.some(s => s.id === 'sec-lib-pricing-demo');
            const themes = [
                { id: 'lp01-vn-commerce', label: 'LP01 VN Commerce' },
                { id: 'lp03-seoul-minimal', label: 'LP03 Seoul Minimal' },
                { id: 'lp08-london-pro', label: 'LP08 London Pro' }
            ];
            const secRows = this.doc.sections.map((s, idx) => {
                const hidden = this.isSectionHidden(s);
                const hasCustom = Boolean(s.styleOverrides && Object.keys(s.styleOverrides).length);
                return `
                    <div class="glp-insp-row">
                        <div style="min-width:0;flex:1;">
                            <strong>${idx + 1}. ${esc(s.group)}</strong>
                            <span style="color:#64748b;font-size:0.72rem;"> (${esc(s.id)})</span>
                            ${hidden ? '<span style="color:#b45309;font-weight:700;"> [Ẩn]</span>' : ''}
                            ${hasCustom ? '<span style="color:#2563eb;font-weight:700;"> [Custom]</span>' : ''}
                        </div>
                        <div style="display:flex;gap:4px;flex-shrink:0;">
                            <button type="button" class="glp-insp-btn" data-insp-act="toggle-locale" data-sid="${esc(s.id)}" title="Ẩn/hiện riêng ngôn ngữ hiện tại">${hidden ? 'Hiện' : 'Ẩn'}</button>
                            <button type="button" class="glp-insp-btn" data-insp-act="up" data-sid="${esc(s.id)}" title="Lên">↑</button>
                            <button type="button" class="glp-insp-btn" data-insp-act="down" data-sid="${esc(s.id)}" title="Xuống">↓</button>
                            <button type="button" class="glp-insp-btn" data-insp-act="override" data-sid="${esc(s.id)}" title="Ghi đè màu nền section">Màu</button>
                            <button type="button" class="glp-insp-btn" data-insp-act="restore" data-sid="${esc(s.id)}" title="Khôi phục section">↺</button>
                        </div>
                    </div>
                `;
            }).join('');

            return `
                <aside aria-label="P0 Demo Inspector">
                    <button type="button" class="glp-inspector-fab" data-insp-toggle="1" aria-label="Mở P0 Inspector (${visibleCount}/${totalCount} section)" title="P0 Inspector (${visibleCount}/${totalCount} section)">
                        <i class="fa-solid fa-sliders"></i>
                        <span>P0 Inspector (${visibleCount}/${totalCount} section)</span>
                    </button>
                    <div class="glp-inspector-drawer ${this.inspectorOpen ? 'open' : ''}" id="glpInspectorDrawer">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                            <strong>P0 Section &amp; Theme Inheritance Inspector</strong>
                            <button type="button" class="glp-insp-btn" data-insp-toggle="1">Đóng</button>
                        </div>
                        <div style="margin-bottom:10px;">
                            <div style="font-weight:700;margin-bottom:5px;">1. Thử Theme Inheritance (đổi phong cách tức thì):</div>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;">
                                ${themes.map(t => `<button type="button" class="glp-insp-btn ${this.themeId === t.id ? 'active' : ''}" data-insp-theme="${esc(t.id)}">${esc(t.label)}</button>`).join('')}
                            </div>
                        </div>
                        <div style="margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #e2e8f0;">
                            <div style="font-weight:700;margin-bottom:5px;">2. Thử chèn section từ Section Library:</div>
                            ${hasInserted
                                ? `<button type="button" class="glp-insp-btn" data-insp-remove-lib="sec-lib-pricing-demo">Gỡ section Pricing vừa chèn</button>`
                                : `<button type="button" class="glp-insp-btn active" data-insp-insert-lib="pricing-reusable">+ Chèn Section Bảng giá (kế thừa theme hiện tại)</button>`}
                        </div>
                        <div>
                            <div style="font-weight:700;margin-bottom:6px;">3. Ẩn/Hiện (${esc(this.locale.toUpperCase())}), đổi thứ tự, ghi đè &amp; khôi phục:</div>
                            ${secRows}
                        </div>
                    </div>
                </aside>
            `;
        }

        bindEvents() {
            this.mountEl.querySelectorAll('[data-glp-lang]').forEach(btn => {
                btn.onclick = () => this.setLocale(btn.getAttribute('data-glp-lang'));
            });
            const mobToggle = this.mountEl.querySelector('[data-glp-mob-toggle]');
            const mobPanel = this.mountEl.querySelector('#glpMobNavPanel');
            if (mobToggle && mobPanel) {
                const closeMobNav = (restoreFocus) => {
                    mobPanel.classList.remove('open');
                    mobToggle.setAttribute('aria-expanded', 'false');
                    mobToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
                    if (restoreFocus && typeof mobToggle.focus === 'function') mobToggle.focus();
                };
                mobToggle.onclick = () => {
                    const isOpen = mobPanel.classList.toggle('open');
                    mobToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                    mobToggle.innerHTML = isOpen ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
                };
                mobPanel.querySelectorAll('[data-glp-mob-link]').forEach(a => {
                    a.onclick = () => closeMobNav(false);
                });
                if (this._escKeyHandler && typeof document.removeEventListener === 'function') {
                    document.removeEventListener('keydown', this._escKeyHandler);
                }
                this._escKeyHandler = (ev) => {
                    if (ev.key === 'Escape' && mobPanel.classList.contains('open')) {
                        closeMobNav(true);
                    }
                };
                if (typeof document.addEventListener === 'function') {
                    document.addEventListener('keydown', this._escKeyHandler);
                }
            }
            this.mountEl.querySelectorAll('[data-glp-select-offer]').forEach(btn => {
                btn.onclick = () => {
                    const val = btn.getAttribute('data-glp-select-offer');
                    const sel = this.mountEl.querySelector('#glpFieldSelect');
                    const note = this.mountEl.querySelector('#glpFieldNote');
                    if (sel) {
                        const match = Array.from(sel.options).find(o => o.value.includes(val) || val.includes(o.value));
                        if (match) sel.value = match.value;
                    }
                    if (note) note.value = val;
                    this.mountEl.querySelector('#glp-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                };
            });
            const form = this.mountEl.querySelector('[data-glp-sandbox-form]');
            if (form) {
                form.onsubmit = (ev) => {
                    ev.preventDefault();
                    const fd = new FormData(form);
                    const name = String(fd.get('name') || '').trim();
                    const contact = String(fd.get('contact') || '').trim();
                    const selection = String(fd.get('selection') || '').trim();
                    const resultEl = form.querySelector('[data-glp-form-result]');
                    const locForm = this.doc.locales[this.locale]?.formMessages || {};
                    if (name.length < 2 || contact.length < 4) {
                        resultEl.textContent = locForm.invalid || 'Please enter sample name & test contact.';
                        resultEl.classList.add('visible');
                        return;
                    }
                    const refId = `DEMO-TEST-${this.doc.demoCode}-${Math.floor(1000 + Math.random() * 9000)}`;
                    this.lastSubmission = { refId, demoCode: this.doc.demoCode, locale: this.locale, selection, sandboxOnly: true };
                    resultEl.innerHTML = `<strong>${esc(refId)}</strong> — ${esc(locForm.success || 'Test submission recorded locally in browser memory only. No real order or external request was made.')}`;
                    resultEl.classList.add('visible');
                    form.reset();
                };
            }
            this.mountEl.querySelectorAll('[data-insp-toggle]').forEach(btn => {
                btn.onclick = () => {
                    this.inspectorOpen = !this.inspectorOpen;
                    const drawer = this.mountEl.querySelector('#glpInspectorDrawer');
                    if (drawer) drawer.classList.toggle('open', this.inspectorOpen);
                };
            });
            this.mountEl.querySelectorAll('[data-insp-theme]').forEach(btn => {
                btn.onclick = () => this.setTheme(btn.getAttribute('data-insp-theme'));
            });
            const insBtn = this.mountEl.querySelector('[data-insp-insert-lib]');
            if (insBtn) insBtn.onclick = () => this.insertSectionFromLibrary(insBtn.getAttribute('data-insp-insert-lib'));
            const remBtn = this.mountEl.querySelector('[data-insp-remove-lib]');
            if (remBtn) remBtn.onclick = () => this.removeInsertedSection(remBtn.getAttribute('data-insp-remove-lib'));
            this.mountEl.querySelectorAll('[data-insp-act]').forEach(btn => {
                btn.onclick = () => {
                    const act = btn.getAttribute('data-insp-act');
                    const sid = btn.getAttribute('data-sid');
                    if (act === 'toggle-locale') this.toggleSectionVisible(sid, true);
                    else if (act === 'up') this.moveSection(sid, -1);
                    else if (act === 'down') this.moveSection(sid, 1);
                    else if (act === 'override') this.setSectionStyleOverride(sid, { bg: '#fff4e6', accent: '#b45309' });
                    else if (act === 'restore') this.restoreSection(sid);
                };
            });
        }
    }

    global.BestSellGlpSecurity = {
        sanitizeHref,
        sanitizeImgUrl,
        sanitizeStyleOverrides
    };
    global.BestSellGlpEngine = {
        GlpPageEngine,
        RENDERERS,
        LIBRARY_SNIPPETS,
        mount(doc, selectorOrEl) {
            const el = typeof selectorOrEl === 'string' ? document.querySelector(selectorOrEl) : selectorOrEl;
            const instance = new GlpPageEngine(doc, el);
            global.__glpActiveEngine = instance;
            return instance;
        }
    };
})(typeof window !== 'undefined' ? window : globalThis);
