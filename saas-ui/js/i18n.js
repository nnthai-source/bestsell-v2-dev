/* ==========================================================================
   BESTSELL ALL-IN-ONE - MULTI-LANGUAGE I18N ARCHITECTURE (VI / EN + EXTENSIBLE)
   ========================================================================== */

window.BestSellI18n = {
    supportedLocales: [
        { code: 'vi', label: 'Tiếng Việt', status: 'active' },
        { code: 'en', label: 'English', status: 'active' },
        { code: 'ja', label: '日本語 (Blueprint)', status: 'planned' },
        { code: 'ko', label: '한국어 (Blueprint)', status: 'planned' },
        { code: 'zh', label: '中文 (Blueprint)', status: 'planned' }
    ],

    dict: {
        vi: {
            // Navigation
            nav_home: 'Trang chủ',
            nav_platform: 'Nền tảng & AI',
            nav_builder: 'AI Builder',
            nav_templates: 'Kho mẫu & Demo',
            nav_showcase: 'Khách hàng',
            nav_pricing: 'Bảng giá',
            nav_support: 'Hỗ trợ',
            nav_login: 'Đăng nhập',
            nav_start_ai: 'Thử AI Builder',
            nav_theme_customize: 'Tùy chỉnh giao diện',
            nav_tenant_admin: 'Tenant Admin',
            nav_platform_admin: 'Platform Admin',

            // Workspace Nav
            ws_group_overview: 'Không gian cửa hàng',
            ws_tenant_dashboard: 'Tổng quan Tenant',
            ws_builder: 'AI Website Builder',
            ws_commerce: 'Sản phẩm, Kho & Đơn hàng',
            ws_billing: 'AI Credits & Thuê bao',
            ws_account: 'Tài khoản & Bảo mật',
            ws_group_platform: 'Quản trị nền tảng',
            ws_platform_dashboard: 'Platform Admin',
            ws_group_public: 'Cổng SaaS & Demo',
            ws_back_public: 'Về trang chủ BestSell',

            // Status Badges
            status_live: 'Đã hoạt động (V1)',
            status_proto: 'Nguyên mẫu (V2)',
            status_interactive_proto: 'Nguyên mẫu tương tác',
            status_plan: 'Chưa triển khai',

            // Credit Wallet Pills
            wallet_plan_label: 'Credits gói',
            wallet_topup_label: 'Credits mua thêm',

            // Footer
            footer_tagline: 'Nền tảng SaaS All-in-One cho phép doanh nghiệp khởi tạo, vận hành và mở rộng website bán hàng đa kênh bằng AI.',
            footer_col_product: 'Nền tảng SaaS',
            footer_col_demos: '6 Demo ngành nghề',
            footer_col_admin: 'Hệ thống quản trị',
            footer_col_resources: 'Tài nguyên & Hỗ trợ',
            footer_note: 'Bản thiết kế giao diện đa trang BestSell V2+ (Theme A – Precision Zinc). Chỉ phục vụ xem trước và thẩm định kiến trúc; chưa kết nối thanh toán thật hoặc dữ liệu production.',

            // Home Hero
            hero_eyebrow: 'Giải pháp Website & Bán hàng bằng AI',
            hero_title: 'Tạo website chuyên nghiệp. Phát triển kinh doanh cùng AI.',
            hero_desc: 'Thiết kế website doanh nghiệp, cửa hàng trực tuyến và trang bán hàng chỉ trong vài phút. Quản lý sản phẩm, đơn hàng và mở rộng nhiều website trên một hệ thống đồng bộ.',
            hero_cta_primary: 'Tạo website với AI',
            hero_cta_secondary: 'Khám phá demo',
            hero_prompt_label: 'Mô tả doanh nghiệp của bạn để khởi tạo sơ đồ trang & cấu trúc AI:',
            hero_prompt_btn: 'Mở AI Builder với mô tả này'
        },

        en: {
            // Navigation
            nav_home: 'Home',
            nav_platform: 'Platform & AI',
            nav_builder: 'AI Builder',
            nav_templates: 'Templates & Demos',
            nav_showcase: 'Clients',
            nav_pricing: 'Pricing',
            nav_support: 'Support',
            nav_login: 'Sign in',
            nav_start_ai: 'Try AI Builder',
            nav_theme_customize: 'Customize Theme',
            nav_tenant_admin: 'Tenant Admin',
            nav_platform_admin: 'Platform Admin',

            // Workspace Nav
            ws_group_overview: 'Tenant workspace',
            ws_tenant_dashboard: 'Tenant Dashboard',
            ws_builder: 'AI Website Builder',
            ws_commerce: 'Products, Inventory & Orders',
            ws_billing: 'AI Credits & Billing',
            ws_account: 'Account & Security',
            ws_group_platform: 'Platform governance',
            ws_platform_dashboard: 'Platform Admin',
            ws_group_public: 'SaaS Portal & Demos',
            ws_back_public: 'Back to BestSell Home',

            // Status Badges
            status_live: 'Live (V1)',
            status_proto: 'Prototype (V2)',
            status_interactive_proto: 'Interactive prototype',
            status_plan: 'Planned / Not Built',

            // Credit Wallet Pills
            wallet_plan_label: 'Plan credits',
            wallet_topup_label: 'Top-up credits',

            // Footer
            footer_tagline: 'All-in-One multi-tenant SaaS platform enabling businesses to create, operate, and scale AI-powered websites and storefronts.',
            footer_col_product: 'SaaS Platform',
            footer_col_demos: '6 Industry Demos',
            footer_col_admin: 'Admin Portals',
            footer_col_resources: 'Docs & Support',
            footer_note: 'BestSell V2+ Multi-page SaaS UI Design (Theme A – Precision Zinc). Preview & architecture review build only; no live payments or production DB writes.',

            // Home Hero
            hero_eyebrow: 'AI Website & Commerce Solution',
            hero_title: 'Build professional websites. Grow your business with AI.',
            hero_desc: 'Design business websites, online stores, and high-converting landing pages in minutes. Manage products, inventory, and multi-site scale on a single unified platform.',
            hero_cta_primary: 'Build website with AI',
            hero_cta_secondary: 'Explore demos',
            hero_prompt_label: 'Describe your business to generate sitemap & AI structures:',
            hero_prompt_btn: 'Open AI Builder with this prompt'
        }
    },

    getLang() {
        return localStorage.getItem('bestsell_ui_lang') || 'vi';
    },

    setLang(lang) {
        if (!this.dict[lang]) return;
        localStorage.setItem('bestsell_ui_lang', lang);
        document.documentElement.lang = lang;
        this.applyTranslations();
        window.dispatchEvent(new CustomEvent('bestsell:langchange', { detail: { lang } }));
    },

    t(key, fallback) {
        const lang = this.getLang();
        return (this.dict[lang] && this.dict[lang][key]) || (this.dict.vi && this.dict.vi[key]) || fallback || key;
    },

    applyTranslations() {
        const lang = this.getLang();
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const val = this.t(key, '');
            if (val) el.textContent = val;
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            const val = this.t(key, '');
            if (val) el.placeholder = val;
        });
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === lang);
        });
    }
};
