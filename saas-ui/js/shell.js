/* ==========================================================================
   BESTSELL ALL-IN-ONE - SHARED UI SHELL, NAVIGATION & TOASTS
   Renders consistent Public Portal Header/Footer and Workspace Sidebar/Topbar.
   ========================================================================== */

(function () {
    function ensureToastRoot() {
        let root = document.getElementById('toastContainer');
        if (!root) {
            root = document.createElement('div');
            root.id = 'toastContainer';
            root.className = 'toast-container';
            document.body.appendChild(root);
        }
        return root;
    }

    window.showToast = function (message, tone) {
        const root = ensureToastRoot();
        const item = document.createElement('div');
        item.className = 'toast-item';
        const icon = tone === 'warn' ? 'fa-triangle-exclamation' : (tone === 'error' ? 'fa-circle-xmark' : 'fa-circle-check');
        const color = tone === 'warn' ? '#f59e0b' : (tone === 'error' ? '#f87171' : '#34d399');
        item.innerHTML = `<i class="fa-solid ${icon}" style="color:${color};"></i><span>${message}</span>`;
        root.appendChild(item);
        setTimeout(() => {
            item.style.opacity = '0';
            item.style.transition = 'opacity 0.25s';
            setTimeout(() => item.remove(), 260);
        }, 3200);
    };

    window.formatVnd = function (num) {
        return Number(num || 0).toLocaleString('vi-VN') + '₫';
    };

    window.renderPublicShell = function (activePage) {
        const headerHost = document.getElementById('publicHeaderHost');
        const footerHost = document.getElementById('publicFooterHost');
        const navItems = [
            { id: 'home', href: 'index.html', key: 'nav_home' },
            { id: 'platform', href: 'platform.html', key: 'nav_platform' },
            { id: 'builder', href: 'builder.html', key: 'nav_builder' },
            { id: 'templates', href: 'templates.html', key: 'nav_templates' },
            { id: 'showcase', href: 'showcase.html', key: 'nav_showcase' },
            { id: 'pricing', href: 'pricing.html', key: 'nav_pricing' },
            { id: 'support', href: 'support.html', key: 'nav_support' }
        ];

        if (headerHost) {
            const linksHtml = navItems.map(item =>
                `<a href="${item.href}" class="pub-nav-link ${activePage === item.id ? 'active' : ''}" data-i18n="${item.key}"></a>`
            ).join('');

            const mobileLinksHtml = navItems.map(item =>
                `<a href="${item.href}" class="pub-nav-link ${activePage === item.id ? 'active' : ''}" style="display:block;padding:10px 12px;" data-i18n="${item.key}"></a>`
            ).join('');

            headerHost.innerHTML = `
                <header class="pub-topbar">
                    <div class="container pub-topbar-inner">
                        <div style="display:flex;align-items:center;gap:12px;">
                            <a href="index.html" class="brand-mark">
                                <span class="brand-logo-box"><i class="fa-solid fa-layer-group"></i></span>
                                <span>BestSell</span>
                                <span class="brand-tag">SaaS V2+</span>
                            </a>
                        </div>
                        <nav class="pub-nav" aria-label="Primary navigation">${linksHtml}</nav>
                        <div class="pub-actions">
                            <div class="lang-switch" role="group" aria-label="Language switcher">
                                <button type="button" class="lang-btn" data-lang="vi" onclick="BestSellI18n.setLang('vi')">VI</button>
                                <button type="button" class="lang-btn" data-lang="en" onclick="BestSellI18n.setLang('en')">EN</button>
                            </div>
                            <a href="tenant-admin.html" class="btn btn-secondary btn-sm hide-sm" data-i18n="nav_tenant_admin"></a>
                            <a href="platform-admin.html" class="btn btn-ghost btn-sm hide-sm" data-i18n="nav_platform_admin"></a>
                            <a href="auth.html" class="btn btn-secondary btn-sm" data-i18n="nav_login"></a>
                            <a href="builder.html" class="btn btn-primary btn-sm hide-sm"><i class="fa-solid fa-wand-magic-sparkles"></i> <span data-i18n="nav_start_ai"></span></a>
                            <button type="button" class="mobile-menu-toggle" onclick="document.getElementById('pubMobileDrawer').classList.toggle('open')" aria-label="Menu">
                                <i class="fa-solid fa-bars"></i>
                            </button>
                        </div>
                    </div>
                </header>
                <div id="pubMobileDrawer" class="pub-mobile-drawer">
                    <div style="display:flex;flex-direction:column;gap:4px;">${mobileLinksHtml}</div>
                    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
                        <a href="tenant-admin.html" class="btn btn-secondary btn-sm" data-i18n="nav_tenant_admin"></a>
                        <a href="platform-admin.html" class="btn btn-secondary btn-sm" data-i18n="nav_platform_admin"></a>
                        <a href="builder.html" class="btn btn-primary btn-sm" data-i18n="nav_start_ai"></a>
                    </div>
                </div>
            `;
        }

        if (footerHost) {
            footerHost.innerHTML = `
                <footer class="pub-footer">
                    <div class="container">
                        <div class="footer-grid">
                            <div>
                                <a href="index.html" class="brand-mark" style="margin-bottom:10px;">
                                    <span class="brand-logo-box"><i class="fa-solid fa-layer-group"></i></span>
                                    <span>BestSell All-in-One</span>
                                </a>
                                <p class="muted-text" style="margin-top:8px;max-width:300px;" data-i18n="footer_tagline"></p>
                                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;">
                                    <span class="pill pill-live"><i class="fa-solid fa-circle-check"></i> <span data-i18n="status_live"></span></span>
                                    <span class="pill pill-proto"><i class="fa-solid fa-flask"></i> <span data-i18n="status_proto"></span></span>
                                    <span class="pill pill-plan"><i class="fa-solid fa-compass-drafting"></i> <span data-i18n="status_plan"></span></span>
                                </div>
                            </div>
                            <div class="footer-col">
                                <h4 data-i18n="footer_col_product"></h4>
                                <ul class="footer-links">
                                    <li><a href="index.html" data-i18n="nav_home"></a></li>
                                    <li><a href="platform.html" data-i18n="nav_platform"></a></li>
                                    <li><a href="builder.html" data-i18n="nav_builder"></a></li>
                                    <li><a href="templates.html" data-i18n="nav_templates"></a></li>
                                    <li><a href="pricing.html" data-i18n="nav_pricing"></a></li>
                                </ul>
                            </div>
                            <div class="footer-col">
                                <h4 data-i18n="footer_col_demos"></h4>
                                <ul class="footer-links">
                                    <li><a href="demos/ecommerce/index.html">1. Thương mại điện tử</a></li>
                                    <li><a href="demos/corporate/index.html">2. Website doanh nghiệp</a></li>
                                    <li><a href="demos/landing-sales/index.html">3. Landing page bán hàng</a></li>
                                    <li><a href="demos/real-estate/index.html">4. Bất động sản</a></li>
                                    <li><a href="demos/it-tech/index.html">5. Công nghệ thông tin</a></li>
                                </ul>
                            </div>
                            <div class="footer-col">
                                <h4 data-i18n="footer_col_admin"></h4>
                                <ul class="footer-links">
                                    <li><a href="platform-admin.html">Platform Admin Dashboard</a></li>
                                    <li><a href="tenant-admin.html">Tenant Admin Dashboard</a></li>
                                    <li><a href="commerce.html">Sản phẩm, Kho & Đơn hàng</a></li>
                                    <li><a href="billing.html">AI Credits & Thanh toán</a></li>
                                    <li><a href="account.html">Tài khoản & Bảo mật</a></li>
                                </ul>
                            </div>
                            <div class="footer-col">
                                <h4 data-i18n="footer_col_resources"></h4>
                                <ul class="footer-links">
                                    <li><a href="showcase.html" data-i18n="nav_showcase"></a></li>
                                    <li><a href="support.html" data-i18n="nav_support"></a></li>
                                    <li><a href="auth.html">Đăng ký / Onboarding</a></li>
                                    <li><a href="../prototype/index.html">Prototype 2.4.2 (Lưu trữ)</a></li>
                                    <li><a href="../docs/DESIGN_APPROVAL_RECORD.md">Design Approval Record</a></li>
                                </ul>
                            </div>
                        </div>
                        <div class="footer-bottom">
                            <span data-i18n="footer_note"></span>
                            <span class="mono">bestsell.vn • Theme A Precision Zinc</span>
                        </div>
                    </div>
                </footer>
            `;
        }

        if (window.BestSellI18n) window.BestSellI18n.applyTranslations();
    };

    window.renderWorkspaceShell = function (options) {
        const opts = Object.assign({ active: 'tenant', mode: 'tenant', title: 'Workspace' }, options || {});
        const sidebarHost = document.getElementById('wsSidebarHost');
        const topbarHost = document.getElementById('wsTopbarHost');
        const st = window.BestSellStore.get();
        const roleInfo = window.BestSellStore.getRoleInfo(st.currentRole);
        const perms = roleInfo.permissions;

        const isPlatform = opts.mode === 'platform';

        if (sidebarHost) {
            sidebarHost.innerHTML = `
                <div class="ws-backdrop" id="wsBackdrop" onclick="toggleWsSidebar(false)"></div>
                <aside class="ws-sidebar ${isPlatform ? 'platform-mode' : ''}" id="wsSidebar">
                    <div class="ws-sidebar-brand">
                        <a href="index.html" class="brand-mark" style="${isPlatform ? 'color:#ffffff;' : ''}">
                            <span class="brand-logo-box" style="${isPlatform ? 'background:#2563eb;' : ''}"><i class="fa-solid fa-layer-group"></i></span>
                            <span>BestSell</span>
                        </a>
                        <span class="pill ${isPlatform ? 'pill-proto' : 'pill-neutral'}">${isPlatform ? 'Platform' : 'Tenant OS'}</span>
                    </div>

                    <nav class="ws-sidebar-nav">
                        <div class="ws-nav-group-label" data-i18n="ws_group_overview"></div>
                        <a href="tenant-admin.html" class="ws-nav-item ${opts.active === 'tenant' ? 'active' : ''}">
                            <span class="ws-nav-item-left"><i class="fa-solid fa-gauge-high"></i><span data-i18n="ws_tenant_dashboard"></span></span>
                        </a>
                        <a href="builder.html" class="ws-nav-item ${opts.active === 'builder' ? 'active' : ''} ${!perms.editBuilder && st.currentRole !== 'platform_admin' ? 'disabled-by-rbac' : ''}">
                            <span class="ws-nav-item-left"><i class="fa-solid fa-wand-magic-sparkles"></i><span data-i18n="ws_builder"></span></span>
                            <span class="pill pill-proto">AI</span>
                        </a>
                        <a href="commerce.html" class="ws-nav-item ${opts.active === 'commerce' ? 'active' : ''} ${!perms.manageCommerce && st.currentRole !== 'analyst' && st.currentRole !== 'platform_admin' ? 'disabled-by-rbac' : ''}">
                            <span class="ws-nav-item-left"><i class="fa-solid fa-boxes-stacked"></i><span data-i18n="ws_commerce"></span></span>
                        </a>
                        <a href="billing.html" class="ws-nav-item ${opts.active === 'billing' ? 'active' : ''} ${!perms.manageBilling && st.currentRole !== 'tenant_admin' && st.currentRole !== 'platform_admin' ? 'disabled-by-rbac' : ''}">
                            <span class="ws-nav-item-left"><i class="fa-solid fa-coins"></i><span data-i18n="ws_billing"></span></span>
                        </a>
                        <a href="account.html" class="ws-nav-item ${opts.active === 'account' ? 'active' : ''}">
                            <span class="ws-nav-item-left"><i class="fa-solid fa-user-shield"></i><span data-i18n="ws_account"></span></span>
                        </a>

                        <div class="ws-nav-group-label" data-i18n="ws_group_platform"></div>
                        <a href="platform-admin.html" class="ws-nav-item ${opts.active === 'platform' ? 'active' : ''}">
                            <span class="ws-nav-item-left"><i class="fa-solid fa-shield-halved"></i><span data-i18n="ws_platform_dashboard"></span></span>
                            <span class="pill pill-neutral">Super</span>
                        </a>

                        <div class="ws-nav-group-label" data-i18n="ws_group_public"></div>
                        <a href="templates.html" class="ws-nav-item">
                            <span class="ws-nav-item-left"><i class="fa-solid fa-shapes"></i><span>Kho mẫu & 5 Demo</span></span>
                        </a>
                        <a href="index.html" class="ws-nav-item">
                            <span class="ws-nav-item-left"><i class="fa-solid fa-arrow-left"></i><span data-i18n="ws_back_public"></span></span>
                        </a>
                    </nav>

                    <div class="ws-sidebar-footer">
                        <div style="font-weight:700;margin-bottom:4px;">${st.user.orgName}</div>
                        <div class="muted-text" style="${isPlatform ? 'color:#a1a1aa;' : ''}">Role: <strong>${roleInfo.label}</strong></div>
                    </div>
                </aside>
            `;
        }

        if (topbarHost) {
            const roleOpts = Object.keys(window.BestSellStore.roles).map(k => {
                const r = window.BestSellStore.roles[k];
                return `<option value="${k}" ${st.currentRole === k ? 'selected' : ''}>${r.label}</option>`;
            }).join('');

            topbarHost.innerHTML = `
                <header class="ws-topbar">
                    <div class="ws-topbar-left">
                        <button type="button" class="btn btn-secondary btn-sm" style="display:none;" id="wsMenuBtn" onclick="toggleWsSidebar(true)">
                            <i class="fa-solid fa-bars"></i>
                        </button>
                        <div class="ws-breadcrumb">
                            <a href="index.html">BestSell</a>
                            <span>/</span>
                            <strong>${opts.title}</strong>
                        </div>
                    </div>
                    <div class="ws-topbar-right">
                        <a href="billing.html" class="credit-wallet-pill" title="Quản lý tách biệt Credits gói và Credits mua thêm">
                            <i class="fa-solid fa-bolt" style="color:var(--primary-accent);"></i>
                            <span><span data-i18n="wallet_plan_label"></span>: <strong id="topPlanCredits">${st.credits.planRemaining.toLocaleString('vi-VN')}</strong></span>
                            <span style="color:var(--border-strong);">|</span>
                            <span><span data-i18n="wallet_topup_label"></span>: <strong id="topTopupCredits" style="color:#047857;">${st.credits.topupRemaining.toLocaleString('vi-VN')}</strong></span>
                        </a>
                        <div style="display:flex;align-items:center;gap:6px;">
                            <span class="muted-text" style="font-size:0.75rem;">RBAC:</span>
                            <select id="globalRoleSwitcher" class="select" style="width:auto;padding:5px 10px;font-size:0.78rem;" onchange="handleRoleSwitch(this.value)">
                                ${roleOpts}
                            </select>
                        </div>
                        <div class="lang-switch">
                            <button type="button" class="lang-btn" data-lang="vi" onclick="BestSellI18n.setLang('vi')">VI</button>
                            <button type="button" class="lang-btn" data-lang="en" onclick="BestSellI18n.setLang('en')">EN</button>
                        </div>
                    </div>
                </header>
            `;

            // Show mobile menu button when viewport <= 960px via inline media check
            const checkBtn = () => {
                const btn = document.getElementById('wsMenuBtn');
                if (btn) btn.style.display = window.innerWidth <= 960 ? 'inline-flex' : 'none';
            };
            checkBtn();
            window.addEventListener('resize', checkBtn);
        }

        if (window.BestSellI18n) window.BestSellI18n.applyTranslations();
    };

    window.toggleWsSidebar = function (open) {
        const sb = document.getElementById('wsSidebar');
        const bd = document.getElementById('wsBackdrop');
        if (sb) sb.classList.toggle('open', open);
        if (bd) bd.classList.toggle('open', open);
    };

    window.handleRoleSwitch = function (roleKey) {
        window.BestSellStore.setRole(roleKey);
        const info = window.BestSellStore.getRoleInfo(roleKey);
        window.showToast(`Đã chuyển ngữ cảnh phân quyền sang: ${info.label}`);
        window.dispatchEvent(new CustomEvent('bestsell:rolechange', { detail: { roleKey, info } }));
    };

    window.refreshCreditHeader = function () {
        const st = window.BestSellStore.get();
        const pEl = document.getElementById('topPlanCredits');
        const tEl = document.getElementById('topTopupCredits');
        if (pEl) pEl.textContent = st.credits.planRemaining.toLocaleString('vi-VN');
        if (tEl) tEl.textContent = st.credits.topupRemaining.toLocaleString('vi-VN');
    };

    window.addEventListener('bestsell:statechange', window.refreshCreditHeader);
})();
