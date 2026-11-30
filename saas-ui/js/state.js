/* ==========================================================================
   BESTSELL ALL-IN-ONE - SHARED MULTI-PAGE CLIENT STATE (PROTOTYPE SANDBOX)
   Stores interactive preview data in localStorage.
   Zero external API calls, zero real payment processing, zero production DB changes.
   ========================================================================== */

(function () {
    const STORAGE_KEY = 'bestsell_saas_v3_state';

    const DEFAULT_STATE = {
        currentRole: 'tenant_owner',
        user: {
            name: 'Ngọc Minh (Demo Account)',
            email: 'owner.demo@bestsell-preview.local',
            orgName: 'Green Harvest Enterprise [Mock Sandbox]',
            phone: '0900 000 000',
            twoFactorEnabled: true
        },
        subscription: {
            planId: 'pro',
            planName: 'Pro (Đề xuất tham chiếu)',
            status: 'ACTIVE', // TRIAL | ACTIVE | PAST_DUE | GRACE_PERIOD | SUSPENDED
            cycle: 'monthly',
            renewsAt: '2026-12-18',
            websitesLimit: 3,
            landingLimit: 50,
            staffLimit: 10,
            storageLimitGb: 50,
            storageUsedGb: 12.4
        },
        // Strict separation: Plan AI Credits vs Purchased Top-up AI Credits
        credits: {
            planAllowance: 2000,
            planRemaining: 1420,
            planResetDate: '2026-12-18',
            topupRemaining: 850, // Non-expiring purchased pool
            deductionPolicy: 'plan_first', // Consume plan credits before top-up pool
            ledger: [
                {
                    id: 'CRD-104',
                    time: '2026-11-18 07:45',
                    type: 'usage',
                    bucket: 'plan',
                    delta: -40,
                    feature: 'AI Website Builder — Tạo khung 5 trang',
                    actor: 'Tenant Owner'
                },
                {
                    id: 'CRD-103',
                    time: '2026-11-17 16:20',
                    type: 'usage',
                    bucket: 'plan',
                    delta: -15,
                    feature: 'AI SEO Optimizer — Tối ưu Meta & Schema',
                    actor: 'Content Editor'
                },
                {
                    id: 'CRD-102',
                    time: '2026-11-15 11:10',
                    type: 'topup',
                    bucket: 'topup',
                    delta: +850,
                    feature: 'Nạp bổ sung gói Top-up AI Credits (Mô phỏng)',
                    actor: 'Tenant Owner'
                },
                {
                    id: 'CRD-101',
                    time: '2026-11-01 00:00',
                    type: 'plan_grant',
                    bucket: 'plan',
                    delta: +2000,
                    feature: 'Cấp phát AI Credits định kỳ theo gói Pro',
                    actor: 'Billing Engine'
                }
            ]
        },
        // Billing ledger strictly for BestSell SaaS fees (NOT storefront customer sales)
        invoices: [
            {
                id: 'INV-BS-2026-1102',
                date: '2026-11-15',
                category: 'topup_credits',
                desc: 'Mua thêm 850 AI Credits (Ví Top-up riêng)',
                amountVnd: 299000,
                status: 'paid_mock',
                method: 'VietQR (Mô phỏng)'
            },
            {
                id: 'INV-BS-2026-1101',
                date: '2026-11-01',
                category: 'subscription',
                desc: 'Gia hạn gói Pro (Kèm 2.000 Plan AI Credits/tháng)',
                amountVnd: 790000,
                status: 'paid_mock',
                method: 'VietQR (Mô phỏng)'
            }
        ],
        // Merchant storefront payment account belongs directly to the store
        merchantPayout: {
            bankName: 'Techcombank (Cấu hình mẫu)',
            accountNumber: '1903 •••• ••88',
            accountHolder: 'CÔNG TY MẪU GREEN HARVEST',
            vietqrEnabled: true,
            codEnabled: true,
            vnpayMerchantKey: 'DEMO_STORE_OWNED_KEY',
            settlementRule: 'Tiền khách mua thanh toán trực tiếp vào tài khoản cửa hàng; BestSell không giữ hộ doanh thu.'
        },
        stores: [
            {
                id: 'site-1',
                name: 'Shop Hồng Tỏ Thân Thiện [Chính thức]',
                slug: 'shophongto',
                customDomain: 'shophongto.bestsell.vn',
                sslStatus: 'active',
                published: true,
                type: 'E-commerce Storefront',
                views: 4280,
                demoHref: 'shop.html?shop=shophongto'
            },
            {
                id: 'site-2',
                name: 'Chiến dịch Tết B2B [Landing Hub]',
                slug: 'qua-tet-mocvi',
                customDomain: 'Chưa gắn tên miền riêng',
                sslStatus: 'subdomain',
                published: true,
                type: 'Multi-Landing CRO',
                views: 1940,
                demoHref: 'demos/landing-sales/index.html'
            }
        ],
        landingPages: [
            { id: 'lp-1', name: 'Ra mắt Gối công thái học AuraSleep', slug: 'aurasleep-launch', type: 'Ra mắt sản phẩm', layout: 'CRO (No Nav)', views: 3420, conversions: 164, adsActive: true },
            { id: 'lp-2', name: 'Tuyển đại lý phân phối nông sản sạch', slug: 'tuyen-dai-ly-si', type: 'Tuyển đại lý', layout: 'Mini Header', views: 1290, conversions: 52, adsActive: true },
            { id: 'lp-3', name: 'Combo Quà tặng doanh nghiệp cuối năm', slug: 'combo-doanh-nghiep', type: 'Flash Sale', layout: 'CRO (No Nav)', views: 880, conversions: 31, adsActive: false }
        ],
        modules: {
            ecommerce: true,
            multilanding: true,
            flashsale: true,
            leadcrm: true,
            blog: true,
            booking: false,
            multilang: true,
            livechat: false
        },
        products: [
            {
                id: 'PRD-01',
                name: 'Giấm táo mèo lên men tự nhiên Mộc Vị',
                category: 'Nông sản lên men',
                aiTags: ['Hữu cơ', 'Lên men tự nhiên', 'Đồ uống sức khỏe'],
                seoTitle: 'Giấm táo mèo lên men tự nhiên 100% | Mộc Vị Farm',
                image: 'assets/images/prod_giam_tao.jpg',
                status: 'active',
                variants: [
                    { sku: 'MV-GT-250', label: 'Chai thủy tinh 250ml', price: 95000, stock: 42 },
                    { sku: 'MV-GT-500', label: 'Chai thủy tinh 500ml', price: 165000, stock: 18 },
                    { sku: 'MV-GT-1000', label: 'Bình gia đình 1 Lít', price: 290000, stock: 5 }
                ]
            },
            {
                id: 'PRD-02',
                name: 'Mật ong hoa nhãn rừng nguyên chất',
                category: 'Đặc sản mật ong',
                aiTags: ['Nguyên chất', 'Quà biếu', 'Đặc sản vùng miền'],
                seoTitle: 'Mật ong hoa nhãn rừng nguyên chất đóng chai chuẩn sạch',
                image: 'assets/images/prod_mat_ong.jpg',
                status: 'active',
                variants: [
                    { sku: 'MV-MO-500', label: 'Hũ thủy tinh 500ml', price: 240000, stock: 26 },
                    { sku: 'MV-MO-1000', label: 'Chai 1 Lít (Tặng muỗng gỗ)', price: 430000, stock: 11 }
                ]
            },
            {
                id: 'PRD-03',
                name: 'Mãng cầu xiêm sấy dẻo tách hạt',
                category: 'Trái cây sấy',
                aiTags: ['Ăn vặt lành mạnh', 'Không đường tinh luyện'],
                seoTitle: 'Mãng cầu xiêm sấy dẻo tách hạt 250g - Mộc Vị',
                image: 'assets/images/prod_mang_cau.jpg',
                status: 'active',
                variants: [
                    { sku: 'MV-MC-250', label: 'Túi zip 250g', price: 120000, stock: 4 },
                    { sku: 'MV-MC-500', label: 'Hộp quà 500g', price: 225000, stock: 19 }
                ]
            },
            {
                id: 'PRD-04',
                name: 'Hộp quà nông sản Gia đình Xanh',
                category: 'Combo quà tặng',
                aiTags: ['Combo', 'Quà tặng doanh nghiệp', 'OCOP'],
                seoTitle: 'Hộp quà nông sản Gia đình Xanh cao cấp',
                image: 'assets/images/prod_combo_hop_qua.jpg',
                status: 'active',
                variants: [
                    { sku: 'MV-CB-STD', label: 'Set Tiêu chuẩn (3 món)', price: 490000, stock: 14 },
                    { sku: 'MV-CB-VIP', label: 'Set Doanh nghiệp (5 món + Thiệp)', price: 790000, stock: 7 }
                ]
            }
        ],
        orders: [
            {
                id: 'ORD-2611-089',
                createdAt: '2026-11-18 07:30',
                buyerName: 'Trần Gia Huy (Khách mẫu)',
                buyerPhone: '090x xxx 112',
                itemsSummary: 'Giấm táo 500ml (x2), Hộp quà Tiêu chuẩn (x1)',
                totalVnd: 820000,
                paymentMethod: 'VietQR về TK Cửa hàng',
                payoutOwner: 'Direct to Store Account',
                status: 'new'
            },
            {
                id: 'ORD-2611-088',
                createdAt: '2026-11-17 19:15',
                buyerName: 'Lê Thảo Vy (Khách mẫu)',
                buyerPhone: '091x xxx 405',
                itemsSummary: 'Mật ong hoa nhãn 1 Lít (x1)',
                totalVnd: 430000,
                paymentMethod: 'COD nhận hàng trả tiền',
                payoutOwner: 'Direct to Store Account',
                status: 'confirmed'
            },
            {
                id: 'ORD-2611-087',
                createdAt: '2026-11-17 14:05',
                buyerName: 'Phạm Hoàng Nam (Khách mẫu)',
                buyerPhone: '098x xxx 889',
                itemsSummary: 'Mãng cầu sấy 500g (x2)',
                totalVnd: 450000,
                paymentMethod: 'VietQR về TK Cửa hàng',
                payoutOwner: 'Direct to Store Account',
                status: 'shipping'
            },
            {
                id: 'ORD-2611-086',
                createdAt: '2026-11-16 09:42',
                buyerName: 'Nguyễn Minh Anh (Khách mẫu)',
                buyerPhone: '093x xxx 227',
                itemsSummary: 'Set Doanh nghiệp (x3)',
                totalVnd: 2370000,
                paymentMethod: 'Chuyển khoản trực tiếp TK Cửa hàng',
                payoutOwner: 'Direct to Store Account',
                status: 'completed'
            }
        ],
        staff: [
            { id: 'STF-1', name: 'Ngọc Minh (Demo)', email: 'owner.demo@bestsell-preview.local', role: 'tenant_owner', status: 'active' },
            { id: 'STF-2', name: 'Minh Thư (Demo)', email: 'admin.demo@bestsell-preview.local', role: 'tenant_admin', status: 'active' },
            { id: 'STF-3', name: 'Hoàng Phúc (Demo)', email: 'store.demo@bestsell-preview.local', role: 'store_manager', status: 'active' },
            { id: 'STF-4', name: 'Lan Anh (Demo)', email: 'editor.demo@bestsell-preview.local', role: 'content_editor', status: 'active' },
            { id: 'STF-5', name: 'Quốc Bảo (Demo)', email: 'ads.demo@bestsell-preview.local', role: 'marketing', status: 'active' }
        ],
        studioPages: {
            home: [
                { id: 'blk-nav', type: 'header', name: 'Header Shop Hồng Tỏ', heading: 'SHOP HỒNG TỎ THÂN THIỆN', subtitle: 'Trang chủ • Nước hoa chính hãng • Hộp quà Tết Yến sào • Tư vấn 0903178339', cta: 'Nhắn Zalo', bg: '#7f1d1d', pad: '16px' },
                { id: 'blk-hero', type: 'hero', name: 'Hero Quà Tết & Nước hoa', heading: 'Trao gửi yêu thương & tri ân đẳng cấp dịp Tết 2026', subtitle: 'Nước hoa Pháp & Mỹ chính hãng cùng Hộp quà Tết yến sào thượng hạng hoàng gia. Giao nhanh 2h nội thành TP.HCM và thanh toán VietQR trực tiếp về tài khoản cửa hàng.', cta: 'Khám phá bộ sưu tập', bg: '#7f1d1d', pad: '60px', image: '/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png' },
                { id: 'blk-products', type: 'ecommerce', name: 'Sản phẩm & Quà biếu nổi bật', heading: 'Bộ sưu tập Quà Tết & Nước hoa chính hãng', subtitle: 'Lancôme Trésor, Elizabeth Arden White Tea & Hộp quà yến sào hoàng gia.', cta: 'Xem chi tiết', bg: '#f8fafc', pad: '40px' },
                { id: 'blk-trust', type: 'features', name: '4 Cam kết vàng chất lượng', heading: '100% Chính Hãng • Tư Vấn Tận Tâm • Đóng Gói Sang Trọng • Giao Toàn Quốc', subtitle: 'Uy tín hàng đầu từ Shop Hồng Tỏ Thân Thiện', cta: 'Xem cam kết', bg: '#ffffff', pad: '40px' },
                { id: 'blk-footer', type: 'footer', name: 'Footer Shop Hồng Tỏ', heading: 'Shop Hồng Tỏ Thân Thiện', subtitle: 'Hotline: 0903 178 339 • Email: hongto2411@gmail.com • Vận hành trên nền tảng BestSell V2', cta: 'Liên hệ tư vấn', bg: '#09090b', pad: '32px' }
            ],
            products: [
                { id: 'blk-p-head', type: 'header', name: 'Banner danh mục sản phẩm', heading: 'Tất cả sản phẩm nông sản & đặc sản', subtitle: 'Lọc theo danh mục, dung tích và tồn kho thời gian thực.', cta: 'Lọc sản phẩm', bg: '#ffffff', pad: '32px' },
                { id: 'blk-p-grid', type: 'ecommerce', name: 'Bảng giá biến thể SKU', heading: 'Danh sách 4 dòng sản phẩm chủ lực', subtitle: 'Tự động đồng bộ tồn kho theo từng SKU từ Commerce Hub.', cta: 'Mua ngay', bg: '#f8fafc', pad: '40px' }
            ],
            about: [
                { id: 'blk-a-story', type: 'hero', name: 'Câu chuyện nhà sáng lập', heading: 'Hành trình gìn giữ phương pháp ủ men truyền thống', subtitle: 'Không phụ gia tổng hợp, tối ưu bằng công nghệ kiểm soát nhiệt độ hiện đại.', cta: 'Liên hệ hợp tác', bg: '#ffffff', pad: '48px' }
            ],
            landing: [
                { id: 'blk-l-cro', type: 'cta', name: 'Hero chuyển đổi chiến dịch Ads', heading: 'Ưu đãi Combo Tết Doanh Nghiệp — Chiết khấu theo số lượng', subtitle: 'Trang landing độc lập không thanh điều hướng ngoài, tối ưu tỷ lệ điền form báo giá.', cta: 'Nhận báo giá sỉ ngay', bg: '#eff6ff', pad: '48px' }
            ],
            contact: [
                { id: 'blk-c-form', type: 'form', name: 'Biểu mẫu liên hệ & đặt lịch', heading: 'Kết nối trực tiếp với bộ phận tư vấn', subtitle: 'Dữ liệu khách hàng điền form được đẩy về Lead CRM của Tenant Owner.', cta: 'Gửi yêu cầu', bg: '#ffffff', pad: '40px' }
            ]
        },
        tickets: [
            { id: 'TK-902', subject: 'Hướng dẫn trỏ CNAME cho tên miền riêng shop.thuonghieu.vn', category: 'Domain & SSL', status: 'Đang xử lý (Mẫu)', createdAt: '2026-11-17' }
        ]
    };

    const ROLE_DEFINITIONS = {
        platform_admin: {
            label: 'Platform Super Admin',
            scope: 'platform',
            summary: 'Toàn quyền quản trị nền tảng SaaS, duyệt kho mẫu, giám sát AI Credits/Cost và hỗ trợ tenant.',
            permissions: { viewPlatform: true, manageTenants: true, manageBilling: true, manageCommerce: true, editBuilder: true, manageStaff: true, manageModules: true }
        },
        tenant_owner: {
            label: 'Chủ doanh nghiệp',
            scope: 'tenant',
            summary: 'Toàn quyền với mọi website của tổ chức, nhân sự, tài khoản thanh toán cửa hàng, thuê bao & AI Credits.',
            permissions: { viewPlatform: false, manageTenants: false, manageBilling: true, manageCommerce: true, editBuilder: true, manageStaff: true, manageModules: true }
        },
        tenant_admin: {
            label: 'Tenant Admin (Quản trị viên)',
            scope: 'tenant',
            summary: 'Quản lý website, tên miền, module, sản phẩm và mời nhân sự; không xóa tổ chức hoặc đổi chủ sở hữu.',
            permissions: { viewPlatform: false, manageTenants: false, manageBilling: false, manageCommerce: true, editBuilder: true, manageStaff: true, manageModules: true }
        },
        store_manager: {
            label: 'Store Manager (Quản lý bán hàng)',
            scope: 'tenant',
            summary: 'Chuyên trách quản lý sản phẩm, biến thể SKU, tồn kho và xử lý đơn hàng khách mua.',
            permissions: { viewPlatform: false, manageTenants: false, manageBilling: false, manageCommerce: true, editBuilder: false, manageStaff: false, manageModules: false }
        },
        content_editor: {
            label: 'Content Editor (Biên tập nội dung)',
            scope: 'tenant',
            summary: 'Sử dụng AI Builder, chỉnh sửa khối giao diện, nội dung SEO và bài viết; không sửa thanh toán hay đơn hàng.',
            permissions: { viewPlatform: false, manageTenants: false, manageBilling: false, manageCommerce: false, editBuilder: true, manageStaff: false, manageModules: false }
        },
        marketing: {
            label: 'Marketing / Ads Specialist',
            scope: 'tenant',
            summary: 'Quản lý đa landing page, bật/tắt trạng thái Ads, cấu hình tracking Pixel/GTM và AI viết quảng cáo.',
            permissions: { viewPlatform: false, manageTenants: false, manageBilling: false, manageCommerce: false, editBuilder: true, manageStaff: false, manageModules: false }
        },
        analyst: {
            label: 'Read-only Analyst (Chỉ xem)',
            scope: 'tenant',
            summary: 'Chỉ xem số liệu, đơn hàng, trạng thái hệ thống; mọi thao tác sửa/xóa bị khóa theo nguyên tắc Least Privilege.',
            permissions: { viewPlatform: false, manageTenants: false, manageBilling: false, manageCommerce: false, editBuilder: false, manageStaff: false, manageModules: false }
        },
        buyer: {
            label: 'Buyer (Khách mua hàng)',
            scope: 'storefront',
            summary: 'Người mua hàng trên website độc lập của từng cửa hàng; thanh toán trực tiếp vào tài khoản cửa hàng.',
            permissions: { viewPlatform: false, manageTenants: false, manageBilling: false, manageCommerce: false, editBuilder: false, manageStaff: false, manageModules: false }
        }
    };

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
            const parsed = JSON.parse(raw);
            return Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
        } catch (e) {
            return JSON.parse(JSON.stringify(DEFAULT_STATE));
        }
    }

    function saveState(nextState) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
        } catch (e) {}
        window.dispatchEvent(new CustomEvent('bestsell:statechange', { detail: nextState }));
    }

    window.BestSellStore = {
        roles: ROLE_DEFINITIONS,

        get() {
            return loadState();
        },

        update(mutatorFn) {
            const st = loadState();
            const result = mutatorFn(st);
            saveState(st);
            return result !== undefined ? result : st;
        },

        reset() {
            const fresh = JSON.parse(JSON.stringify(DEFAULT_STATE));
            saveState(fresh);
            return fresh;
        },

        setRole(roleKey) {
            if (!ROLE_DEFINITIONS[roleKey]) return;
            this.update(st => {
                st.currentRole = roleKey;
            });
        },

        getRoleInfo(roleKey) {
            const st = loadState();
            const key = roleKey || st.currentRole || 'tenant_owner';
            return ROLE_DEFINITIONS[key] || ROLE_DEFINITIONS.tenant_owner;
        },

        // Strict dual-bucket deduction: consume Plan Credits first, then Purchased Top-up Credits
        consumeAiCredits(amount, featureName) {
            const cost = Math.max(1, Number(amount) || 0);
            let outcome = { ok: false, planUsed: 0, topupUsed: 0, remainingTotal: 0 };

            this.update(st => {
                const totalAvail = st.credits.planRemaining + st.credits.topupRemaining;
                if (totalAvail < cost) {
                    outcome = { ok: false, reason: 'Không đủ AI Credits khả dụng trong cả hai ví.' };
                    return;
                }

                let rem = cost;
                let planUsed = 0;
                let topupUsed = 0;

                if (st.credits.planRemaining > 0) {
                    planUsed = Math.min(st.credits.planRemaining, rem);
                    st.credits.planRemaining -= planUsed;
                    rem -= planUsed;
                }
                if (rem > 0) {
                    topupUsed = Math.min(st.credits.topupRemaining, rem);
                    st.credits.topupRemaining -= topupUsed;
                    rem -= topupUsed;
                }

                const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
                if (planUsed > 0) {
                    st.credits.ledger.unshift({
                        id: 'CRD-' + Math.floor(200 + Math.random() * 799),
                        time: nowStr,
                        type: 'usage',
                        bucket: 'plan',
                        delta: -planUsed,
                        feature: featureName + ' (Ví gói thuê bao)',
                        actor: (ROLE_DEFINITIONS[st.currentRole] || {}).label || 'User'
                    });
                }
                if (topupUsed > 0) {
                    st.credits.ledger.unshift({
                        id: 'CRD-' + Math.floor(200 + Math.random() * 799),
                        time: nowStr,
                        type: 'usage',
                        bucket: 'topup',
                        delta: -topupUsed,
                        feature: featureName + ' (Ví mua thêm)',
                        actor: (ROLE_DEFINITIONS[st.currentRole] || {}).label || 'User'
                    });
                }

                outcome = {
                    ok: true,
                    planUsed,
                    topupUsed,
                    planRemaining: st.credits.planRemaining,
                    topupRemaining: st.credits.topupRemaining,
                    remainingTotal: st.credits.planRemaining + st.credits.topupRemaining
                };
            });

            return outcome;
        },

        topupAiCredits(amount, priceVnd) {
            const qty = Math.max(100, Number(amount) || 500);
            const price = Number(priceVnd) || 199000;
            this.update(st => {
                st.credits.topupRemaining += qty;
                const nowStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
                const today = new Date().toISOString().slice(0, 10);
                st.credits.ledger.unshift({
                    id: 'CRD-' + Math.floor(200 + Math.random() * 799),
                    time: nowStr,
                    type: 'topup',
                    bucket: 'topup',
                    delta: +qty,
                    feature: `Mua thêm +${qty} AI Credits (Mô phỏng)`,
                    actor: (ROLE_DEFINITIONS[st.currentRole] || {}).label || 'Tenant Owner'
                });
                st.invoices.unshift({
                    id: 'INV-BS-' + Math.floor(20260000 + Math.random() * 9999),
                    date: today,
                    category: 'topup_credits',
                    desc: `Mua thêm ${qty.toLocaleString('vi-VN')} AI Credits (Ví Top-up riêng)`,
                    amountVnd: price,
                    status: 'paid_mock',
                    method: 'VietQR (Mô phỏng)'
                });
            });
        }
    };
})();
