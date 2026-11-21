/* ==========================================================================
   BESTSELL GLOBAL LANDING PAGE & MULTILINGUAL V1.1 (SPEC-GLP-ML-V1.1 — P0)
   3 Approved Demos (LP01, LP03, LP08) — 12 Sections Each — 3 Locales Each
   - 100% Static Demo Content (Zero AI API calls on view)
   - Transparent Demo Illustration Labeling (No fake client claims)
   - Every image URL matches saas-ui/demos/glp/asset-rights-manifest.json
   ========================================================================== */
(function (global) {
    'use strict';

    // =========================================================================
    // LP01 — VIETNAM COMMERCE (VI / EN / ZH) — 12 SECTIONS
    // =========================================================================
    const LP01_VIETNAM_COMMERCE = {
        demoCode: 'LP01',
        themeId: 'lp01-vn-commerce',
        baseLocale: 'vi',
        defaultLocale: 'vi',
        sections: [
            {
                id: 'sec-header', group: 'header', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    mark: 'AL', brandName: 'An Lạc Pantry',
                    links: [
                        { label: 'Sản phẩm', href: '#sec-products' },
                        { label: 'Ưu đãi Combo', href: '#sec-combo' },
                        { label: 'Quy trình', href: '#sec-process' },
                        { label: 'Hỏi đáp', href: '#sec-faq' }
                    ],
                    ctaLabel: 'Đặt mua ngay', ctaHref: '#glp-form'
                }
            },
            {
                id: 'sec-hero', group: 'hero', variant: 'commerce-split', tone: 'default', visible: true, styleOverrides: {},
                media: { hero: '/assets/images/glp/lp01_vn_hero.jpg' },
                baseContent: {
                    eyebrow: 'THU HOẠCH VỤ MỚI • GIAO NHANH TOÀN QUỐC',
                    demoNote: 'Dữ liệu minh họa Demo (LP01)',
                    heading: 'Trà Ô Long cao nguyên & mật ong rừng nguyên bản cho gian bếp Việt',
                    subtitle: 'Tuyển chọn trực tiếp từ nông hộ Bảo Lộc và Tây Nguyên, đóng gói giữ trọn hương thơm tự nhiên, đổi trả trong 7 ngày nếu chưa hài lòng.',
                    primaryCta: 'Đặt hàng thử nghiệm ngay', primaryHref: '#glp-form',
                    secondaryCta: 'Xem Combo tiết kiệm 25%', secondaryHref: '#sec-combo',
                    offerTag: 'COMBO BÁN CHẠY NHẤT (MẪU)',
                    offerHeadline: 'Set Trà Ô Long + Mật Ong Hoa Rừng',
                    offerPrice: '590.000đ'
                }
            },
            {
                id: 'sec-trust', group: 'trust-bar', tone: 'tint', visible: true, styleOverrides: {},
                baseContent: {
                    heading: 'CAM KẾT CHẤT LƯỢNG (MINH HỌA DEMO)',
                    demoTag: 'Nội dung minh họa',
                    items: [
                        { icon: 'fa-leaf', title: '100% nguyên liệu mộc', desc: 'Không hương liệu tổng hợp' },
                        { icon: 'fa-truck-fast', title: 'Giao nhanh 24–48 giờ', desc: 'Đóng gói chống sốc hai lớp' },
                        { icon: 'fa-rotate-left', title: 'Đổi trả linh hoạt 7 ngày', desc: 'Kiểm tra hàng trước thanh toán' },
                        { icon: 'fa-certificate', title: 'Truy xuất lô thu hoạch', desc: 'Minh bạch ngày đóng gói' }
                    ]
                }
            },
            {
                id: 'sec-products', group: 'products', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'SẢN PHẨM NỔI BẬT',
                    heading: 'Tuyển chọn đặc sản bán chạy trong mùa',
                    subtitle: 'Chọn nhanh sản phẩm bạn quan tâm để điền sẵn vào biểu mẫu đặt hàng thử nghiệm bên dưới.',
                    items: [
                        { tag: 'TRÀ CAO NGUYÊN', name: 'Trà Ô Long Tứ Quý 250g', desc: 'Hương hoa lan dịu nhẹ, hậu ngọt sâu, sao thủ công lửa nhỏ.', price: '320.000đ', oldPrice: '380.000đ', image: '/assets/images/fnb_mega_tea_packaging_gallery.jpg', cta: 'Chọn sản phẩm này' },
                        { tag: 'MẬT ONG RỪNG', name: 'Mật Ong Hoa Cà Phê 500ml', desc: 'Thu hoạch đầu mùa, sánh mịn tự nhiên, giàu enzym thực vật.', price: '295.000đ', oldPrice: '340.000đ', image: '/assets/images/prod_mat_ong.jpg', cta: 'Chọn sản phẩm này' },
                        { tag: 'HỘP QUÀ TẶNG', name: 'Hộp Quà Mộc Vị Tre Đan', desc: 'Hộp tre thủ công gồm trà, mật ong và hạt mắc ca rang mộc.', price: '890.000đ', oldPrice: '1.050.000đ', image: '/assets/images/glp/lp01_vn_combo.jpg', cta: 'Chọn sản phẩm này' },
                        { tag: 'SET GIA ĐÌNH', name: 'Bộ Đặc Sản Sáng Khỏe', desc: 'Đủ dùng 30 ngày cho gia đình 4 người, tiết kiệm hơn mua lẻ.', price: '650.000đ', oldPrice: '790.000đ', image: '/assets/images/prod_combo_hop_qua.jpg', cta: 'Chọn sản phẩm này' }
                    ]
                }
            },
            {
                id: 'sec-benefits', group: 'features', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'LỢI ÍCH SẢN PHẨM',
                    heading: 'Vì sao khách hàng mua lặp lại hàng tháng?',
                    items: [
                        { icon: 'fa-sun', title: 'Thu hái đúng độ chín', desc: 'Chỉ chọn búp 1 tôm 2 lá vào sáng sớm giúp giữ trọn tinh dầu tự nhiên.' },
                        { icon: 'fa-flask-vial', title: 'Kiểm định an toàn theo lô', desc: 'Mỗi đợt sản xuất đều lưu mẫu kiểm tra độ ẩm và vệ sinh thực phẩm.' },
                        { icon: 'fa-box-open', title: 'Bao bì kín khí chống ẩm', desc: 'Hũ gốm và túi khóa zip nhiều lớp giữ hương thơm trọn vẹn đến lần pha cuối.' },
                        { icon: 'fa-gift', title: 'Sẵn sàng làm quà biếu', desc: 'Kèm thiệp chúc và túi giấy kraft tinh tế cho nhu cầu biếu tặng doanh nghiệp.' }
                    ]
                }
            },
            {
                id: 'sec-combo', group: 'promo-combo', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'ƯU ĐÃI COMBO TIẾT KIỆM',
                    heading: 'Chọn gói Combo có lợi nhất hôm nay',
                    subtitle: 'Giá và mức tiết kiệm mang tính minh họa cho luồng chuyển đổi thương mại điện tử.',
                    combos: [
                        { badge: 'DÙNG THỬ', saveText: 'Tiết kiệm 12%', name: 'Combo Khởi Đầu', price: '490.000đ', oldPrice: '560.000đ', includes: ['1 hộp Trà Ô Long 250g', '1 hũ Mật Ong 350ml', 'Miễn phí vận chuyển nội thành'], cta: 'Chọn Combo Khởi Đầu' },
                        { badge: 'PHỔ BIẾN NHẤT', saveText: 'Tiết kiệm 22%', featured: true, name: 'Combo Gia Đình An Lạc', price: '890.000đ', oldPrice: '1.140.000đ', includes: ['2 hộp Trà Ô Long Tứ Quý', '1 chai Mật Ong Hoa Rừng 500ml', '1 hũ Hạt Mắc Ca Đắk Lắk', 'Miễn phí giao nhanh toàn quốc'], cta: 'Chọn Combo Gia Đình' },
                        { badge: 'QUÀ DOANH NGHIỆP', saveText: 'Chiết khấu sỉ', name: 'Set 5 Hộp Quà Tre Đan', price: '3.950.000đ', oldPrice: '4.450.000đ', includes: ['5 hộp quà tre đan cao cấp', 'Hỗ trợ in thiệp thương hiệu', 'Xuất hóa đơn theo yêu cầu'], cta: 'Nhận báo giá sỉ (Demo)' }
                    ]
                }
            },
            {
                id: 'sec-gallery', group: 'gallery', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'HÌNH ẢNH THỰC TẾ & QUY CÁCH ĐÓNG GÓI',
                    heading: 'Từ vùng nguyên liệu đến hộp quà trên tay bạn',
                    items: [
                        { image: '/assets/images/farm_hero_banner.jpg', title: 'Vùng nguyên liệu cao nguyên', caption: 'Thu hoạch theo mùa vụ chuẩn canh tác sạch (ảnh minh họa demo).' },
                        { image: '/assets/images/glp/lp01_vn_hero.jpg', title: 'Sơ chế & tuyển chọn thủ công', caption: 'Từng mẻ trà và mật ong được phân loại độ trong và hương thơm.' },
                        { image: '/assets/images/glp/lp01_vn_combo.jpg', title: 'Đóng gói quà tặng tinh tế', caption: 'Hộp tre đan lót vải xanh lá sâu phù hợp làm quà biếu dịp lễ.' }
                    ]
                }
            },
            {
                id: 'sec-process', group: 'process', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'QUY TRÌNH ĐẶT HÀNG 4 BƯỚC',
                    heading: 'Đặt mua nhanh gọn trong chưa đầy 1 phút',
                    steps: [
                        { title: 'Chọn sản phẩm / Combo', desc: 'Bấm chọn trực tiếp sản phẩm hoặc gói ưu đãi phù hợp nhu cầu.' },
                        { title: 'Điền thông tin nhận hàng', desc: 'Nhập tên và số liên hệ thử nghiệm vào biểu mẫu đặt hàng.' },
                        { title: 'Xác nhận & đóng gói', desc: 'Đơn hàng được xác nhận tự động và đóng gói chống sốc hai lớp.' },
                        { title: 'Nhận hàng & kiểm tra', desc: 'Kiểm tra nguyên vẹn tem niêm phong trước khi thanh toán.' }
                    ]
                }
            },
            {
                id: 'sec-reviews', group: 'testimonials', tone: 'tint', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'ĐÁNH GIÁ KHÁCH HÀNG (DỮ LIỆU DEMO)',
                    heading: 'Cảm nhận mẫu minh họa từ người dùng',
                    subtitle: 'Lưu ý: Các nhận xét dưới đây là nội dung mẫu minh họa cho cấu trúc giao diện, không đại diện cho đánh giá mua hàng thực tế.',
                    demoTag: 'Nhận xét minh họa Demo',
                    items: [
                        { quote: 'Hương trà rất thanh, đóng gói hộp tre chắc chắn nên mua làm quà biếu đối tác rất lịch sự.', author: 'Khách hàng mẫu A', role: 'TP. Hồ Chí Minh • Dữ liệu demo' },
                        { quote: 'Mật ong sánh thơm tự nhiên, đặt Combo gia đình tính ra tiết kiệm hơn nhiều so với mua lẻ.', author: 'Khách hàng mẫu B', role: 'Hà Nội • Dữ liệu demo' },
                        { quote: 'Quy trình đặt hàng trên điện thoại rất dễ thao tác, giao hàng đúng hẹn và cẩn thận.', author: 'Khách hàng mẫu C', role: 'Đà Nẵng • Dữ liệu demo' }
                    ]
                }
            },
            {
                id: 'sec-faq', group: 'faq', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'CÂU HỎI THƯỜNG GẶP',
                    heading: 'Giải đáp nhanh trước khi đặt hàng',
                    items: [
                        { q: 'Hạn sử dụng và cách bảo quản trà, mật ong như thế nào?', a: 'Trà Ô Long giữ hương tốt nhất trong 12 tháng ở nơi khô thoáng; mật ong nguyên chất bảo quản nhiệt độ phòng tránh ánh nắng trực tiếp.' },
                        { q: 'Thời gian giao hàng mất bao lâu?', a: 'Nội thành TP.HCM & Hà Nội nhận trong 24 giờ; các tỉnh thành khác từ 2–3 ngày làm việc (thông số minh họa).' },
                        { q: 'Tôi có được kiểm tra hàng trước khi thanh toán không?', a: 'Có. Bạn hoàn toàn được mở kiểm tra ngoại quan và tem niêm phong hộp sản phẩm trước khi thanh toán.' },
                        { q: 'Biểu mẫu trên trang demo này có tạo đơn hàng thật không?', a: 'Không. Đây là trang demo P0 chạy chế độ sandbox thử nghiệm, không lưu thông tin cá nhân và không phát sinh giao dịch thật.' }
                    ]
                }
            },
            {
                id: 'sec-form', group: 'form-cta', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'ĐẶT HÀNG THỬ NGHIỆM',
                    heading: 'Trải nghiệm luồng chốt đơn nhanh 1 trang',
                    subtitle: 'Điền dữ liệu mẫu bất kỳ để kiểm chứng phản hồi CTA và mã đơn thử nghiệm ngay trên trình duyệt.',
                    assurances: [
                        'Chọn sản phẩm hoặc Combo ở trên sẽ tự điền vào biểu mẫu',
                        'Không lưu dữ liệu cá nhân thật và không phát sinh thanh toán',
                        'Chuyển đổi 3 ngôn ngữ Việt – Anh – Trung không mất nội dung'
                    ],
                    sandboxNotice: 'Chế độ thử nghiệm Demo — Không phát sinh giao dịch thật',
                    formTitle: 'Biểu mẫu đặt hàng thử nghiệm (Demo)',
                    nameLabel: 'Họ tên (dữ liệu thử)', namePlaceholder: 'VD: Nguyễn Minh Anh (Test)',
                    contactLabel: 'Số điện thoại thử nghiệm', contactPlaceholder: 'VD: 0900 000 123',
                    selectLabel: 'Sản phẩm / Combo quan tâm',
                    selectOptions: ['Combo Gia Đình An Lạc (890.000đ)', 'Combo Khởi Đầu (490.000đ)', 'Trà Ô Long Tứ Quý 250g', 'Set 5 Hộp Quà Tre Đan'],
                    noteLabel: 'Ghi chú thử nghiệm (tùy chọn)', notePlaceholder: 'VD: Giao giờ hành chính (Test)',
                    submitLabel: 'Gửi đơn đặt hàng thử nghiệm'
                }
            },
            {
                id: 'sec-footer', group: 'footer', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    mark: 'AL', brandName: 'An Lạc Pantry',
                    tagline: 'Mẫu Landing Page thương mại điện tử đa ngôn ngữ (LP01 – Vietnam Commerce) thuộc hệ sinh thái BESTSELL V2.',
                    demoDisclaimer: 'Lưu ý minh bạch: Mọi giá bán, đánh giá và hình ảnh trên trang này phục vụ trình diễn giao diện P0 (SPEC-GLP-ML-V1.1), không phải cửa hàng bán hàng thực tế.',
                    columns: [
                        { title: 'Danh mục mẫu', links: [{ label: 'Sản phẩm nổi bật', href: '#sec-products' }, { label: 'Combo tiết kiệm', href: '#sec-combo' }, { label: 'Quy trình đặt hàng', href: '#sec-process' }] },
                        { title: 'Hỗ trợ Demo', links: [{ label: 'Câu hỏi thường gặp', href: '#sec-faq' }, { label: 'Đặt hàng thử', href: '#glp-form' }, { label: 'Về đầu trang', href: '#top' }] }
                    ],
                    copyright: '© 2026 BESTSELL V2 • LP01 Vietnam Commerce Demo (P0)',
                    contactLine: 'Hotline thử nghiệm: 1900 0000 (Demo) • Bảo Lộc / TP.HCM'
                }
            }
        ],
        locales: {
            vi: {
                short: 'VI', label: 'Tiếng Việt', status: 'approved',
                pageTitle: 'LP01 Vietnam Commerce — An Lạc Pantry (VI / EN / ZH Demo)',
                formMessages: {
                    invalid: 'Vui lòng nhập tên thử nghiệm (≥2 ký tự) và thông tin liên hệ mẫu (≥4 ký tự).',
                    success: 'Đã ghi nhận yêu cầu đặt hàng thử nghiệm ngay trên trình duyệt. Không có giao dịch thật hay dữ liệu cá nhân nào được gửi ra ngoài.'
                },
                sections: {}
            },
            en: {
                short: 'EN', label: 'English', status: 'approved',
                pageTitle: 'LP01 Vietnam Commerce — An Lac Pantry (EN Demo)',
                formMessages: {
                    invalid: 'Please enter a sample name (≥2 chars) and test contact (≥4 chars).',
                    success: 'Test order simulated in local browser memory only. No real purchase or external PII transfer occurred.'
                },
                sections: {
                    'sec-header': { content: { links: [{ label: 'Products', href: '#sec-products' }, { label: 'Value Bundles', href: '#sec-combo' }, { label: 'How It Works', href: '#sec-process' }, { label: 'FAQ', href: '#sec-faq' }], ctaLabel: 'Order Now' } },
                    'sec-hero': { content: { eyebrow: 'NEW HARVEST • NATIONWIDE EXPRESS', demoNote: 'Demo Illustration Data (LP01)', heading: 'Highland Oolong Tea & Raw Forest Honey crafted for modern Vietnamese kitchens', subtitle: 'Direct-sourced from Bao Loc & Central Highlands smallholders, sealed fresh with a 7-day satisfaction exchange guarantee.', primaryCta: 'Place Test Order', secondaryCta: 'Explore 25% Off Bundles', offerTag: 'BESTSELLER BUNDLE (SAMPLE)', offerHeadline: 'Highland Oolong + Wildflower Honey Set', offerPrice: '$24.00' } },
                    'sec-trust': { content: { heading: 'QUALITY COMMITMENTS (DEMO ILLUSTRATION)', demoTag: 'Illustrative Content', items: [{ icon: 'fa-leaf', title: '100% Pure Botanicals', desc: 'Zero synthetic fragrance' }, { icon: 'fa-truck-fast', title: '24–48h Express Delivery', desc: 'Double-layer shockproof box' }, { icon: 'fa-rotate-left', title: '7-Day Easy Exchange', desc: 'Inspect seals on arrival' }, { icon: 'fa-certificate', title: 'Harvest Batch Trace', desc: 'Transparent packing date' }] } },
                    'sec-products': { content: { eyebrow: 'FEATURED PRODUCTS', heading: 'Seasonal Bestsellers', subtitle: 'Select any item below to pre-fill the sandbox test checkout form.', items: [
                        { tag: 'HIGHLAND TEA', name: 'Four-Season Oolong 250g', desc: 'Delicate orchid aroma, clean sweet finish, slow-roasted in small batches.', price: '$13.50', oldPrice: '$16.00', image: '/assets/images/fnb_mega_tea_packaging_gallery.jpg', cta: 'Select Product' },
                        { tag: 'RAW HONEY', name: 'Coffee Blossom Honey 500ml', desc: 'Early-season raw harvest, silky amber texture rich in natural enzymes.', price: '$12.50', oldPrice: '$14.50', image: '/assets/images/prod_mat_ong.jpg', cta: 'Select Product' },
                        { tag: 'GIFT HAMPER', name: 'Woven Bamboo Gift Box', desc: 'Handwoven bamboo box holding Oolong tea, raw honey & roasted macadamia.', price: '$36.00', oldPrice: '$42.00', image: '/assets/images/glp/lp01_vn_combo.jpg', cta: 'Select Product' },
                        { tag: 'FAMILY PACK', name: 'Morning Wellness Set', desc: '30-day supply for a family of four with built-in bundle savings.', price: '$26.50', oldPrice: '$32.00', image: '/assets/images/prod_combo_hop_qua.jpg', cta: 'Select Product' }
                    ] } },
                    'sec-benefits': { content: { eyebrow: 'PRODUCT BENEFITS', heading: 'Why households reorder every month', items: [
                        { icon: 'fa-sun', title: 'Picked at Peak Freshness', desc: 'Hand-plucked early morning buds preserve delicate essential oils.' },
                        { icon: 'fa-flask-vial', title: 'Batch Safety Checked', desc: 'Every production batch retains moisture and food-safety verification records.' },
                        { icon: 'fa-box-open', title: 'Airtight Aroma Seal', desc: 'Ceramic caddies and multi-layer pouches keep fragrance fresh to the final brew.' },
                        { icon: 'fa-gift', title: 'Gift-Ready Presentation', desc: 'Includes greeting card and kraft carry bag for personal or corporate gifting.' }
                    ] } },
                    'sec-combo': { content: { eyebrow: 'VALUE BUNDLES', heading: 'Save more with curated combos', subtitle: 'Sample pricing and savings shown to demonstrate e-commerce conversion structure.', combos: [
                        { badge: 'STARTER', saveText: 'Save 12%', name: 'Starter Tasting Combo', price: '$19.90', oldPrice: '$22.90', includes: ['1× Oolong Tea 250g', '1× Wildflower Honey 350ml', 'Free metro shipping'], cta: 'Select Starter Combo' },
                        { badge: 'MOST POPULAR', saveText: 'Save 22%', featured: true, name: 'An Lac Family Combo', price: '$36.00', oldPrice: '$46.00', includes: ['2× Four-Season Oolong', '1× Raw Forest Honey 500ml', '1× Roasted Macadamia Jar', 'Free nationwide express'], cta: 'Select Family Combo' },
                        { badge: 'CORPORATE', saveText: 'Volume Rate', name: '5× Bamboo Gift Box Set', price: '$159.00', oldPrice: '$180.00', includes: ['5× Woven bamboo gift hampers', 'Custom brand greeting card', 'VAT invoice ready'], cta: 'Request Sample Quote' }
                    ] } },
                    'sec-gallery': { content: { eyebrow: 'HARVEST & PACKAGING GALLERY', heading: 'From highland farms to your table', items: [
                        { image: '/assets/images/farm_hero_banner.jpg', title: 'Highland Origin Farms', caption: 'Seasonal clean cultivation (demo illustration).' },
                        { image: '/assets/images/glp/lp01_vn_hero.jpg', title: 'Artisanal Sorting', caption: 'Every tea and honey lot is graded for clarity and fragrance.' },
                        { image: '/assets/images/glp/lp01_vn_combo.jpg', title: 'Tactile Gift Packaging', caption: 'Woven bamboo and forest-green linen built for festive gifting.' }
                    ] } },
                    'sec-process': { content: { eyebrow: '4-STEP ORDERING', heading: 'Checkout in under 60 seconds', steps: [
                        { title: 'Pick Product / Bundle', desc: 'Click any item or bundle to auto-populate the order form.' },
                        { title: 'Enter Test Details', desc: 'Provide sample contact info in the sandbox order form.' },
                        { title: 'Auto Confirmation', desc: 'Instant reference code and shockproof double-layer packing.' },
                        { title: 'Inspect & Enjoy', desc: 'Verify factory tamper-evident seals upon delivery.' }
                    ] } },
                    'sec-reviews': { content: { eyebrow: 'CUSTOMER REVIEWS (DEMO DATA)', heading: 'Illustrative buyer feedback', subtitle: 'Note: Testimonials below are illustrative demo entries showing layout rhythm, not verified real purchases.', demoTag: 'Demo Review', items: [
                        { quote: 'Clean orchid finish on the Oolong and the woven bamboo box made an effortless executive gift.', author: 'Sample Customer A', role: 'Ho Chi Minh City • Demo Data' },
                        { quote: 'Silky natural honey and the Family Combo saved significantly compared to single jars.', author: 'Sample Customer B', role: 'Hanoi • Demo Data' },
                        { quote: 'Super smooth mobile checkout flow with clear bundle comparison.', author: 'Sample Customer C', role: 'Da Nang • Demo Data' }
                    ] } },
                    'sec-faq': { content: { eyebrow: 'FREQUENTLY ASKED QUESTIONS', heading: 'Quick answers before you order', items: [
                        { q: 'How should I store the tea and raw honey?', a: 'Store Oolong in a cool dry cabinet for up to 12 months; keep raw honey at room temperature away from direct sunlight.' },
                        { q: 'How fast is delivery?', a: '24 hours in HCMC & Hanoi; 2–3 business days nationwide (illustrative SLA).' },
                        { q: 'Can I inspect the package before payment?', a: 'Yes, you can verify outer condition and tamper seals on arrival.' },
                        { q: 'Does this demo form create a real transaction?', a: 'No. This P0 demo runs strictly in sandbox mode with zero real orders or external PII storage.' }
                    ] } },
                    'sec-form': { content: { eyebrow: 'SANDBOX ORDER TEST', heading: 'Test the 1-page commerce conversion flow', subtitle: 'Enter any sample values to test instant reference generation right in your browser.', assurances: ['Selecting any product or bundle auto-fills the form', 'Zero real PII stored and zero real billing triggered', 'Switch VI – EN – ZH seamlessly without data loss'], sandboxNotice: 'Demo Sandbox Mode — No real transaction processed', formTitle: 'Test Order Form (Demo)', nameLabel: 'Sample Name', namePlaceholder: 'e.g., Alex Nguyen (Test)', contactLabel: 'Test Phone / Contact', contactPlaceholder: 'e.g., +84 900 000 123', selectLabel: 'Selected Product / Bundle', selectOptions: ['An Lac Family Combo ($36.00)', 'Starter Tasting Combo ($19.90)', 'Four-Season Oolong 250g', '5× Bamboo Gift Box Set'], noteLabel: 'Test Notes (Optional)', notePlaceholder: 'e.g., Afternoon delivery (Test)', submitLabel: 'Submit Test Order' } },
                    'sec-footer': { content: { tagline: 'Multilingual e-commerce landing page template (LP01 – Vietnam Commerce) powered by BESTSELL V2.', demoDisclaimer: 'Transparency note: All prices, reviews, and visuals on this page are P0 demo illustrations (SPEC-GLP-ML-V1.1), not a live retail store.', columns: [{ title: 'Demo Sections', links: [{ label: 'Featured Products', href: '#sec-products' }, { label: 'Value Bundles', href: '#sec-combo' }, { label: 'Ordering Process', href: '#sec-process' }] }, { title: 'Demo Support', links: [{ label: 'FAQ', href: '#sec-faq' }, { label: 'Test Checkout', href: '#glp-form' }, { label: 'Back to Top', href: '#top' }] }], copyright: '© 2026 BESTSELL V2 • LP01 Vietnam Commerce Demo (P0)', contactLine: 'Demo Hotline: +84 1900 0000 (Sample) • Vietnam' } }
                }
            },
            zh: {
                short: '中文', label: '简体中文', status: 'approved',
                pageTitle: 'LP01 越南电商演示 — 安乐山珍 (中文演示)',
                formMessages: {
                    invalid: '请输入测试姓名（至少2个字符）与测试联系方式（至少4个字符）。',
                    success: '测试订单仅在本地浏览器内存中模拟生成，不会产生真实交易或上传任何个人信息。'
                },
                sections: {
                    'sec-header': { content: { brandName: '安乐山珍 Pantry', links: [{ label: '精选好物', href: '#sec-products' }, { label: '超值礼盒', href: '#sec-combo' }, { label: '下单流程', href: '#sec-process' }, { label: '常见问题', href: '#sec-faq' }], ctaLabel: '立即测试下单' } },
                    'sec-hero': { content: { eyebrow: '当季新采 • 全国顺丰直达', demoNote: '演示示例数据 (LP01)', heading: '越南高原乌龙茶与天然野花蜂蜜，还原纯净本味', subtitle: '直采自保禄高原与西原农户，小批量匠心烘焙封装，支持7天无忧退换体验。', primaryCta: '立即体验测试下单', secondaryCta: '查看25%折扣套餐', offerTag: '热销示例套餐', offerHeadline: '高原乌龙茶 + 森林野花蜜组合', offerPrice: '¥175' } },
                    'sec-trust': { content: { heading: '品质承诺（演示说明）', demoTag: '演示内容', items: [{ icon: 'fa-leaf', title: '100% 天然本草', desc: '零人工香精添加' }, { icon: 'fa-truck-fast', title: '24–48小时极速发货', desc: '双层防震安全包装' }, { icon: 'fa-rotate-left', title: '7天灵活退换', desc: '签收前可核验封签' }, { icon: 'fa-certificate', title: '批次溯源透明', desc: '清晰标注采摘日期' }] } },
                    'sec-products': { content: { eyebrow: '热门单品', heading: '当季畅销越南风物', subtitle: '点击任意商品即可自动填入下方测试下单表单。', items: [
                        { tag: '高原好茶', name: '四季乌龙茶 250g', desc: '兰花清香柔和，回甘悠长，小火慢焙锁香。', price: '¥98', oldPrice: '¥118', image: '/assets/images/fnb_mega_tea_packaging_gallery.jpg', cta: '选择此商品' },
                        { tag: '原生态蜂蜜', name: '咖啡花天然蜂蜜 500ml', desc: '初春头批采集，质地琥珀丝滑，保留天然活性。', price: '¥89', oldPrice: '¥105', image: '/assets/images/prod_mat_ong.jpg', cta: '选择此商品' },
                        { tag: '商务礼盒', name: '手工竹编精品礼盒', desc: '竹编礼盒内含乌龙茶罐、野花蜜与原味夏威夷果。', price: '¥268', oldPrice: '¥315', image: '/assets/images/glp/lp01_vn_combo.jpg', cta: '选择此商品' },
                        { tag: '家庭优选', name: '清晨元气家庭装', desc: '满足四口之家30天日常冲饮，整套购入更划算。', price: '¥195', oldPrice: '¥238', image: '/assets/images/prod_combo_hop_qua.jpg', cta: '选择此商品' }
                    ] } },
                    'sec-benefits': { content: { eyebrow: '产品优势', heading: '为什么家庭用户每月持续复购？', items: [
                        { icon: 'fa-sun', title: '晨露手工采摘', desc: '严选一芽二叶鲜嫩茶青，完整保留自然茶韵。' },
                        { icon: 'fa-flask-vial', title: '每批次安全留样', desc: '每一生产批次均完成含水率与食品安全核检。' },
                        { icon: 'fa-box-open', title: '多层密封防潮', desc: '陶瓷茶罐与复合锁鲜袋确保冲泡至最后依旧清香。' },
                        { icon: 'fa-gift', title: '礼赠体面大方', desc: '附赠手写贺卡与牛皮纸提袋，适配企业节庆赠礼。' }
                    ] } },
                    'sec-combo': { content: { eyebrow: '超值优惠套餐', heading: '选择更具性价比的组合方案', subtitle: '以下价格与折扣为电商转化演示数据。', combos: [
                        { badge: '尝鲜装', saveText: '省 12%', name: '入门品鉴套餐', price: '¥148', oldPrice: '¥168', includes: ['乌龙茶 250g ×1', '野花蜂蜜 350ml ×1', '市区免运费'], cta: '选择入门套餐' },
                        { badge: '人气推荐', saveText: '省 22%', featured: true, name: '安乐家庭尊享套组', price: '¥268', oldPrice: '¥345', includes: ['四季乌龙茶 ×2', '森林野花蜜 500ml ×1', '烘焙夏威夷果 ×1', '全国包邮加急'], cta: '选择家庭套组' },
                        { badge: '企业团购', saveText: '团购专享', name: '5盒竹编商务礼盒装', price: '¥1,180', oldPrice: '¥1,340', includes: ['5套手工竹编礼盒', '支持企业定制贺卡', '可开具正规票据'], cta: '获取演示报价' }
                    ] } },
                    'sec-gallery': { content: { eyebrow: '产地与实拍展示', heading: '从高原茶园到精致礼盒', items: [
                        { image: '/assets/images/farm_hero_banner.jpg', title: '高原生态产区', caption: '顺应季节清洁种植（演示配图）。' },
                        { image: '/assets/images/glp/lp01_vn_hero.jpg', title: '手工甄选原料', caption: '逐批筛选茶叶色泽与蜂蜜澄澈度。' },
                        { image: '/assets/images/glp/lp01_vn_combo.jpg', title: '匠心礼盒包装', caption: '天然竹编配墨绿亚麻内衬，送礼更显品味。' }
                    ] } },
                    'sec-process': { content: { eyebrow: '4步轻松下单', heading: '一分钟完成快速选购', steps: [
                        { title: '选择单品或套餐', desc: '点击心仪组合即可自动带入下单表单。' },
                        { title: '填写测试收件信息', desc: '在沙盒表单中输入任意示例联系人。' },
                        { title: '自动确认与封装', desc: '即时生成测试单号并采用防震封装。' },
                        { title: '验货安心签收', desc: '收到包裹可先核验完整封签。' }
                    ] } },
                    'sec-reviews': { content: { eyebrow: '用户评价（演示数据）', heading: '示例买家反馈展示', subtitle: '提示：以下评价仅用于演示页面排版，非真实成交评价。', demoTag: '演示评价', items: [
                        { quote: '茶汤清亮顺口，竹编礼盒非常精致，送给合作客户很体面。', author: '示例用户 A', role: '胡志明市 • 演示数据' },
                        { quote: '蜂蜜香气自然不腻，家庭套组比单买划算很多。', author: '示例用户 B', role: '河内 • 演示数据' },
                        { quote: '手机端浏览与选择套餐都非常顺滑清晰。', author: '示例用户 C', role: '岘港 • 演示数据' }
                    ] } },
                    'sec-faq': { content: { eyebrow: '常见问题', heading: '下单前快速解答', items: [
                        { q: '乌龙茶和天然蜂蜜如何保存？', a: '乌龙茶请置于阴凉干燥处避光密封保存（12个月内风味最佳）；天然蜂蜜常温避光即可。' },
                        { q: '配送时效大概需要多久？', a: '核心城市24小时内送达，其他地区2–3个工作日（演示参考时效）。' },
                        { q: '收货时可以先验货吗？', a: '支持在签收前检查外包装与防伪封签是否完好。' },
                        { q: '在这个演示页提交表单会扣费吗？', a: '不会。本页面为 P0 沙盒演示，不产生真实交易，也不会向外发送任何个人信息。' }
                    ] } },
                    'sec-form': { content: { eyebrow: '测试下单体验', heading: '立即体验一页式转化流程', subtitle: '输入任意测试数据即可在浏览器内即时生成测试单号。', assurances: ['点击上方商品或套餐可自动回填表单', '绝不保存真实个人信息，绝不产生真实交易', '支持越/英/中三语自由切换且不丢失内容'], sandboxNotice: '演示沙盒模式 — 不产生真实交易', formTitle: '测试下单表单（演示）', nameLabel: '测试姓名', namePlaceholder: '例：林先生（测试）', contactLabel: '测试联系方式', contactPlaceholder: '例：138-0000-0123', selectLabel: '意向商品 / 套餐', selectOptions: ['安乐家庭尊享套组 (¥268)', '入门品鉴套餐 (¥148)', '四季乌龙茶 250g', '5盒竹编商务礼盒装'], noteLabel: '测试备注（选填）', notePlaceholder: '例：工作日配送（测试）', submitLabel: '提交测试订单' } },
                    'sec-footer': { content: { brandName: '安乐山珍 Pantry', tagline: 'BESTSELL V2 多语言电商落地页模板（LP01 – Vietnam Commerce）。', demoDisclaimer: '透明声明：本页价格、评价及视觉均为 P0 阶段演示内容（SPEC-GLP-ML-V1.1），非真实线上商城。', columns: [{ title: '演示板块', links: [{ label: '精选好物', href: '#sec-products' }, { label: '超值套餐', href: '#sec-combo' }, { label: '下单流程', href: '#sec-process' }] }, { title: '演示帮助', links: [{ label: '常见问题', href: '#sec-faq' }, { label: '测试下单', href: '#glp-form' }, { label: '返回顶部', href: '#top' }] }], copyright: '© 2026 BESTSELL V2 • LP01 越南电商演示 (P0)', contactLine: '演示热线：1900 0000 (示例)' } }
                }
            }
        }
    };

    // =========================================================================
    // LP03 — SEOUL MINIMAL (KO / VI / EN) — 12 SECTIONS
    // =========================================================================
    const LP03_SEOUL_MINIMAL = {
        demoCode: 'LP03',
        themeId: 'lp03-seoul-minimal',
        baseLocale: 'ko',
        defaultLocale: 'ko',
        sections: [
            {
                id: 'sec-header', group: 'header', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    mark: 'SL', brandName: 'SOLAÉ SEOUL',
                    links: [
                        { label: '스토리', href: '#sec-story' },
                        { label: '컬렉션', href: '#sec-collection' },
                        { label: '성분 철학', href: '#sec-ingredients' },
                        { label: '리추얼', href: '#sec-ritual' }
                    ],
                    ctaLabel: '상담 예약', ctaHref: '#glp-form'
                }
            },
            {
                id: 'sec-hero', group: 'hero', variant: 'editorial-minimal', tone: 'default', visible: true, styleOverrides: {},
                media: { hero: '/assets/images/glp/lp03_seoul_hero.jpg' },
                baseContent: {
                    eyebrow: 'SEOUL BOTANICAL EDITION • 01',
                    demoNote: '데모 예시 콘텐츠 (LP03)',
                    heading: '피부가 숨 쉬는 가장 고요한 미니멀 리추얼',
                    subtitle: '불필요한 성분을 덜어내고 제주 백동백과 세라마이드 복합체만을 정교하게 담아낸 서울 스튜디오 기반의 클린 스킨케어 에디션.',
                    primaryCta: '맞춤 상담 신청', primaryHref: '#glp-form',
                    secondaryCta: '컬렉션 살펴보기', secondaryHref: '#sec-collection',
                    caption: 'NO.01 CALM BARRIER SERUM & CREAM — DEMO EDITORIAL VISUAL'
                }
            },
            {
                id: 'sec-story', group: 'brand-story', tone: 'alt', visible: true, styleOverrides: {},
                media: { image: '/assets/images/glp/lp03_seoul_botanical.jpg' },
                baseContent: {
                    eyebrow: 'BRAND STORY',
                    heading: '덜어낼수록 선명해지는 피부 본연의 균형',
                    body: 'SOLAÉ SEOUL은 바쁜 도시의 일상 속에서 피부가 스스로 회복할 수 있는 여백을 설계합니다. 과장된 향료 대신 저온 추출한 식물성 활성 성분으로 매일 아침과 밤의 고요한 루틴을 완성합니다.',
                    points: [
                        '민감성 피부를 고려한 무향료 · 약산성 포뮬러 설계',
                        '빛과 공기를 차단하는 프로스트 글래스 용기',
                        '일회성 자극이 아닌 28일 장벽 균형 중심의 루틴'
                    ],
                    signature: '— Solaé Botanical Atelier, Seoul (Demo Brand Narrative)'
                }
            },
            {
                id: 'sec-collection', group: 'products', variant: 'centered', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'CURATED COLLECTION',
                    heading: '세 가지 핵심 에센셜 라인',
                    subtitle: '피부 컨디션에 맞추어 단 세 단계로 완성하는 미니멀 라인업입니다.',
                    items: [
                        { tag: 'STEP 01 • PREP', name: '카멜리아 릴리프 토너 150ml', desc: '세안 직후 무너진 pH 밸런스를 부드럽게 정돈하는 수분 에센스 토너.', price: '₩42,000', image: '/assets/images/glp/lp03_seoul_collection.jpg', cta: '라인 선택' },
                        { tag: 'STEP 02 • REPAIR', name: '캄 배리어 드롭 세럼 50ml', desc: '동백 추출물과 판테놀 5%가 피부 결을 촘촘하게 감싸는 시그니처 세럼.', price: '₩68,000', image: '/assets/images/glp/lp03_seoul_hero.jpg', cta: '라인 선택' },
                        { tag: 'STEP 03 • SEAL', name: '실크 세라마이드 크림 60ml', desc: '끈적임 없이 얇은 보습막을 형성해 밤새 수분을 지켜주는 마감 크림.', price: '₩58,000', image: '/assets/images/glp/lp03_seoul_botanical.jpg', cta: '라인 선택' }
                    ]
                }
            },
            {
                id: 'sec-ingredients', group: 'features', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'ACTIVE INGREDIENTS & DIFFERENCE',
                    heading: '투명하게 공개하는 세 가지 핵심 성분',
                    subtitle: '복잡한 목록 대신 검증된 원료의 순도와 배합 비율에 집중했습니다.',
                    items: [
                        { icon: 'fa-droplet', metric: '68%', title: '저온 압착 백동백수', desc: '열 손실을 줄인 저온 공법으로 추출해 건조한 피부에 즉각적인 진정감을 전달합니다.' },
                        { icon: 'fa-shield', metric: '5.0%', title: '비건 판테놀 & 세라마이드', desc: '외부 환경에 민감해진 피부 장벽을 부드럽게 보호하고 유수분 균형을 돕습니다.' },
                        { icon: 'fa-leaf', metric: '0%', title: '인공 향료 · 에센셜 오일 배제', desc: '민감한 피부도 부담 없이 사용할 수 있도록 자극 요소를 최소화했습니다.' }
                    ]
                }
            },
            {
                id: 'sec-gallery', group: 'gallery', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'LIFESTYLE GALLERY',
                    heading: '공간과 일상에 스며드는 미니멀 오브제',
                    items: [
                        { image: '/assets/images/spa_pro_luxury_wellness_hero.jpg', title: '고요한 아침의 웰니스 공간', caption: '자연광과 온기가 어우러진 리추얼 무드 (데모 이미지).' },
                        { image: '/assets/images/spa_mega_treatment_layout.jpg', title: '프라이빗 스파 텍스처', caption: '피부에 닿는 순간 부드럽게 흡수되는 수분감.' },
                        { image: '/assets/images/fnb_mega_boutique_store_layout.jpg', title: '서울 쇼룸 아틀리에 무드', caption: '여백과 소재의 질감을 강조한 플래그십 미학.' }
                    ]
                }
            },
            {
                id: 'sec-signature', group: 'spotlight', tone: 'alt', visible: true, styleOverrides: {},
                media: { image: '/assets/images/glp/lp03_seoul_hero.jpg' },
                baseContent: {
                    eyebrow: 'SIGNATURE OBJECT • NO.02',
                    heading: '캄 배리어 드롭 세럼 — 가장 먼저 경험해야 할 한 병',
                    subtitle: '가벼운 워터-젤 텍스처가 피부 속 건조를 빠르게 채우고, 메이크업 전에도 밀림 없이 매끈한 광채를 남깁니다.',
                    bullets: [
                        '아침·저녁 2–3방울로 충분한 고농축 보습 설계',
                        '자극을 줄인 약산성 pH 5.5 밸런스 포뮬러',
                        '데모용 예시 제품 스펙 및 가격 구성'
                    ],
                    price: '₩68,000', volume: '50ml / 1.69 fl.oz.',
                    cta: '시그니처 세럼 상담 신청'
                }
            },
            {
                id: 'sec-ritual', group: 'process', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'DAILY CARE RITUAL',
                    heading: '피부 결을 정돈하는 4단계 데일리 케어',
                    steps: [
                        { title: '온수 미온 클렌징', desc: '피부 유분막을 해치지 않는 부드러운 세안으로 하루를 비웁니다.' },
                        { title: '토너 레이어링', desc: '손바닥의 온기로 토너를 가볍게 눌러 수분 길을 열어줍니다.' },
                        { title: '배리어 세럼 3방울', desc: '양 볼과 이마에 고르게 펴 발라 장벽 진정 케어를 더합니다.' },
                        { title: '세라마이드 실링', desc: '크림으로 얇은 보호막을 덮어 오랜 시간 촉촉함을 유지합니다.' }
                    ]
                }
            },
            {
                id: 'sec-reviews', group: 'testimonials', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'REVIEWS & TESTIMONIALS (DEMO)',
                    heading: '에디토리얼 리뷰 예시',
                    subtitle: '안내: 아래 리뷰는 LP03 레이아웃 구성을 보여주기 위한 데모 예시 데이터이며 실제 구매 후기가 아닙니다.',
                    demoTag: '데모 예시 리뷰',
                    items: [
                        { quote: '향이 전혀 부담스럽지 않고, 환절기에 당기던 피부 결이 훨씬 차분하게 정돈되는 느낌이에요.', author: '샘플 리뷰어 A', role: '복합성 피부 • 데모 데이터' },
                        { quote: '세 단계만 발라도 건조하지 않아서 아침 스킨케어 시간이 절반으로 줄었습니다.', author: '샘플 리뷰어 B', role: '건성 피부 • 데모 데이터' },
                        { quote: '화장대 위에 두기만 해도 오브제처럼 깔끔하고 미니멀한 패키지가 마음에 듭니다.', author: '샘플 리뷰어 C', role: '민감성 피부 • 데모 데이터' }
                    ]
                }
            },
            {
                id: 'sec-faq', group: 'faq', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'QUESTIONS & ANSWERS',
                    heading: '사용 전 자주 묻는 질문',
                    items: [
                        { q: '민감성 피부나 임산부도 사용할 수 있나요?', a: '인공 향료와 에센셜 오일을 배제한 저자극 컨셉 포뮬러입니다. 실제 제품 출시 시 전성분 확인 및 패치 테스트를 권장합니다.' },
                        { q: '아침 메이크업 전에 세럼을 발라도 밀리지 않나요?', a: '가벼운 워터-젤 제형으로 빠르게 흡수되어 선크림 및 베이스 메이크업과 자연스럽게 어우러집니다.' },
                        { q: '해외 배송 및 다국어 상담도 가능한가요?', a: '한국어·베트남어·영어 3개 국어로 동일한 브랜드 경험을 제공하도록 설계된 데모 구조입니다.' },
                        { q: '이 페이지의 폼을 제출하면 실제 결제가 이루어지나요?', a: '아니요. P0 데모 샌드박스 모드로 동작하며 개인정보 저장이나 실제 결제는 발생하지 않습니다.' }
                    ]
                }
            },
            {
                id: 'sec-form', group: 'form-cta', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'BESPOKE CONSULTATION & SAMPLE',
                    heading: '내 피부 타입에 맞는 루틴을 테스트해 보세요',
                    subtitle: '샘플 정보를 입력하면 브라우저 내에서 즉시 데모 예약 번호를 확인할 수 있습니다.',
                    assurances: [
                        '컬렉션에서 선택한 라인이 상담 항목에 자동 연동됩니다',
                        '실제 개인정보 전송 및 결제가 발생하지 않는 테스트 모드',
                        '한국어 · 베트남어 · 영어 전환 시 입력 구조 유지'
                    ],
                    sandboxNotice: '데모 테스트 모드 — 외부 전송 및 실제 거래 없음',
                    formTitle: '피부 상담 / 샘플 신청 (데모)',
                    nameLabel: '성함 (테스트 입력)', namePlaceholder: '예: 김서연 (Test)',
                    contactLabel: '테스트 연락처 / 이메일', contactPlaceholder: '예: test@example.local',
                    selectLabel: '관심 라인 선택',
                    selectOptions: ['캄 배리어 드롭 세럼 50ml', '카멜리아 릴리프 토너 150ml', '실크 세라마이드 크림 60ml', '미니멀 3스텝 풀 세트'],
                    noteLabel: '피부 고민 메모 (선택)', notePlaceholder: '예: 환절기 속건조 케어 (Test)',
                    submitLabel: '데모 상담 신청하기'
                }
            },
            {
                id: 'sec-footer', group: 'footer', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    mark: 'SL', brandName: 'SOLAÉ SEOUL',
                    tagline: 'BESTSELL V2 글로벌 랜딩 페이지 에디토리얼 미니멀 스타일 데모 (LP03 – Seoul Minimal).',
                    demoDisclaimer: '투명성 안내: 본 페이지의 브랜드, 가격, 후기 및 이미지는 SPEC-GLP-ML-V1.1 P0 검증용 데모 데이터입니다.',
                    columns: [
                        { title: '아틀리에', links: [{ label: '브랜드 스토리', href: '#sec-story' }, { label: '컬렉션', href: '#sec-collection' }, { label: '성분 철학', href: '#sec-ingredients' }] },
                        { title: '고객 안내', links: [{ label: '데일리 리추얼', href: '#sec-ritual' }, { label: '자주 묻는 질문', href: '#sec-faq' }, { label: '데모 상담', href: '#glp-form' }] }
                    ],
                    copyright: '© 2026 BESTSELL V2 • LP03 Seoul Minimal Demo (P0)',
                    contactLine: 'Seoul Atelier (Demo) • KO / VI / EN'
                }
            }
        ],
        locales: {
            ko: {
                short: '한국어', label: '한국어', status: 'approved',
                pageTitle: 'LP03 Seoul Minimal — SOLAÉ SEOUL (KO / VI / EN Demo)',
                formMessages: {
                    invalid: '테스트 성함(2자 이상)과 테스트 연락처(4자 이상)를 입력해 주세요.',
                    success: '데모 상담 요청이 브라우저 메모리에만 기록되었습니다. 실제 결제나 외부 개인정보 전송은 발생하지 않았습니다.'
                },
                sections: {}
            },
            vi: {
                short: 'VI', label: 'Tiếng Việt', status: 'approved',
                pageTitle: 'LP03 Seoul Minimal — SOLAÉ SEOUL (Bản Tiếng Việt)',
                formMessages: {
                    invalid: 'Vui lòng nhập tên thử nghiệm (≥2 ký tự) và liên hệ mẫu (≥4 ký tự).',
                    success: 'Yêu cầu tư vấn thử nghiệm đã ghi nhận cục bộ trên trình duyệt. Không lưu dữ liệu cá nhân và không phát sinh giao dịch thật.'
                },
                sections: {
                    'sec-header': { content: { links: [{ label: 'Câu chuyện', href: '#sec-story' }, { label: 'Bộ sưu tập', href: '#sec-collection' }, { label: 'Thành phần', href: '#sec-ingredients' }, { label: 'Quy trình', href: '#sec-ritual' }], ctaLabel: 'Đặt tư vấn' } },
                    'sec-hero': { content: { eyebrow: 'PHIÊN BẢN THẢO MỘC SEOUL • 01', demoNote: 'Nội dung minh họa Demo (LP03)', heading: 'Nghi thức dưỡng da tối giản để làn da thực sự được thở', subtitle: 'Lược bỏ mọi thành phần thừa, giữ lại tinh chất hoa trà trắng Jeju và phức hợp Ceramide thuần chay trong phong cách thẩm mỹ tĩnh lặng từ Seoul.', primaryCta: 'Đăng ký tư vấn mẫu', secondaryCta: 'Khám phá bộ sưu tập', caption: 'NO.01 CALM BARRIER SERUM & CREAM — HÌNH ẢNH MINH HỌA DEMO' } },
                    'sec-story': { content: { eyebrow: 'CÂU CHUYỆN THƯƠNG HIỆU', heading: 'Càng tinh giản, hàng rào da càng bền vững', body: 'SOLAÉ SEOUL kiến tạo khoảng lặng cho làn da giữa nhịp sống đô thị. Thay cho hương liệu nồng gắt, mỗi giọt tinh chất ép lạnh tập trung khôi phục độ ẩm nền và sự cân bằng tự nhiên mỗi sáng tối.', points: ['Công thức không hương liệu nhân tạo, pH cân bằng dịu nhẹ cho da nhạy cảm', 'Chai thủy tinh mờ cản sáng giúp ổn định hoạt chất thực vật', 'Tập trung chu trình 28 ngày phục hồi hàng rào ẩm bền vững'], signature: '— Solaé Botanical Atelier, Seoul (Câu chuyện thương hiệu minh họa)' } },
                    'sec-collection': { content: { eyebrow: 'BỘ SƯU TẬP TINH TUYỂN', heading: 'Ba bước nền tảng cho mọi loại da', subtitle: 'Tinh gọn bàn trang điểm với ba sản phẩm phối hợp nhịp nhàng.', items: [
                        { tag: 'BƯỚC 01 • LÀM DỊU', name: 'Toner Hoa Trà Camellia 150ml', desc: 'Cân bằng độ pH ngay sau khi rửa mặt và cấp nước tức thì.', price: '780.000đ', image: '/assets/images/glp/lp03_seoul_collection.jpg', cta: 'Chọn dòng này' },
                        { tag: 'BƯỚC 02 • PHỤC HỒI', name: 'Serum Giọt Dịu Nhẹ Barrier 50ml', desc: 'Tinh chất hoa trà trắng cùng Panthenol 5% giúp da mịn mượt căng ẩm.', price: '1.250.000đ', image: '/assets/images/glp/lp03_seoul_hero.jpg', cta: 'Chọn dòng này' },
                        { tag: 'BƯỚC 03 • KHÓA ẨM', name: 'Kem Dưỡng Ceramide Lụa 60ml', desc: 'Lớp màng khóa ẩm mỏng nhẹ suốt đêm, không gây bí da.', price: '1.080.000đ', image: '/assets/images/glp/lp03_seoul_botanical.jpg', cta: 'Chọn dòng này' }
                    ] } },
                    'sec-ingredients': { content: { eyebrow: 'THÀNH PHẦN & ĐIỂM KHÁC BIỆT', heading: 'Ba hoạt chất chủ đạo được công bố minh bạch', subtitle: 'Thay vì danh sách dài khó hiểu, chúng tôi tập trung vào độ tinh khiết và nồng độ chuẩn.', items: [
                        { icon: 'fa-droplet', metric: '68%', title: 'Nước hoa trà trắng ép lạnh', desc: 'Chiết xuất nhiệt độ thấp giữ trọn chất chống oxy hóa làm dịu nhanh vùng da khô căng.' },
                        { icon: 'fa-shield', metric: '5.0%', title: 'Panthenol thuần chay & Ceramide', desc: 'Củng cố lớp màng ẩm tự nhiên trước khói bụi và điều hòa văn phòng.' },
                        { icon: 'fa-leaf', metric: '0%', title: 'Không hương liệu & tinh dầu dễ kích ứng', desc: 'Giảm tối đa nguy cơ châm chích trên nền da mỏng yếu.' }
                    ] } },
                    'sec-gallery': { content: { eyebrow: 'LIFESTYLE GALLERY', heading: 'Vẻ đẹp tối giản hòa cùng không gian sống', items: [
                        { image: '/assets/images/spa_pro_luxury_wellness_hero.jpg', title: 'Khoảnh khắc tĩnh lặng buổi sáng', caption: 'Ánh sáng tự nhiên và nhịp chăm sóc chậm rãi (ảnh demo).' },
                        { image: '/assets/images/spa_mega_treatment_layout.jpg', title: 'Kết cấu mỏng nhẹ chuẩn Spa', caption: 'Thẩm thấu nhanh ngay khi chạm lên bề mặt da.' },
                        { image: '/assets/images/fnb_mega_boutique_store_layout.jpg', title: 'Cảm hứng Atelier Seoul', caption: 'Tôn vinh khoảng trắng, đá travertine và chất liệu tự nhiên.' }
                    ] } },
                    'sec-signature': { content: { eyebrow: 'SẢN PHẨM TIÊU BIỂU • NO.02', heading: 'Calm Barrier Drop Serum — Chai tinh chất nên thử đầu tiên', subtitle: 'Kết cấu nước-gel trong suốt giúp cấp ẩm sâu nhưng hoàn toàn ráo mịn dưới lớp trang điểm ban ngày.', bullets: ['Chỉ cần 2–3 giọt mỗi sáng và tối cho toàn mặt', 'Độ pH 5.5 dịu nhẹ hỗ trợ hệ vi sinh tự nhiên của da', 'Thông số và giá bán mang tính minh họa cho bản Demo LP03'], price: '1.250.000đ', volume: '50ml / 1.69 fl.oz.', cta: 'Đăng ký tư vấn Serum này' } },
                    'sec-ritual': { content: { eyebrow: 'QUY TRÌNH CHĂM SÓC HÀNG NGÀY', heading: '4 bước dưỡng da tinh gọn sáng & tối', steps: [
                        { title: 'Làm sạch dịu nhẹ', desc: 'Rửa mặt bằng nước mát hoặc ấm nhẹ để không làm khô lớp dầu tự nhiên.' },
                        { title: 'Vỗ ẩm với Toner', desc: 'Áp nhẹ bằng lòng bàn tay giúp da mềm và mở đường dẫn dưỡng chất.' },
                        { title: '3 giọt Serum phục hồi', desc: 'Thoa đều hai má và trán để làm dịu và cấp nước tầng sâu.' },
                        { title: 'Khóa ẩm Ceramide', desc: 'Tạo lớp màng bảo vệ mỏng nhẹ giữ độ ẩm suốt nhiều giờ.' }
                    ] } },
                    'sec-reviews': { content: { eyebrow: 'REVIEW / TESTIMONIAL (DEMO)', heading: 'Trải nghiệm minh họa theo phong cách Editorial', subtitle: 'Lưu ý: Các đánh giá dưới đây là nội dung mẫu minh họa bố cục, không phải nhận xét mua hàng thật.', demoTag: 'Review minh họa Demo', items: [
                        { quote: 'Không mùi hương gắt, da bớt đỏ rát hẳn vào những ngày ngồi điều hòa liên tục.', author: 'Người dùng mẫu A', role: 'Da hỗn hợp • Dữ liệu demo' },
                        { quote: 'Chỉ cần đúng 3 bước mà vẫn đủ ẩm cả ngày, rút ngắn một nửa thời gian skincare buổi sáng.', author: 'Người dùng mẫu B', role: 'Da khô • Dữ liệu demo' },
                        { quote: 'Thiết kế chai thủy tinh mờ rất thanh lịch, đặt trên kệ phòng tắm trông như đồ decor.', author: 'Người dùng mẫu C', role: 'Da nhạy cảm • Dữ liệu demo' }
                    ] } },
                    'sec-faq': { content: { eyebrow: 'CÂU HỎI THƯỜNG GẶP', heading: 'Giải đáp về công thức và cách dùng', items: [
                        { q: 'Da nhạy cảm có dùng được bộ 3 sản phẩm này không?', a: 'Công thức minh họa không chứa hương liệu tổng hợp và tinh dầu dễ gây kích ứng; luôn khuyến nghị thử trước ở vùng da nhỏ.' },
                        { q: 'Dùng Serum ban ngày trước kem chống nắng có bị vón không?', a: 'Kết cấu dạng nước-gel thấm nhanh, không để lại màng dính khi chồng lớp kem chống nắng.' },
                        { q: 'Tại sao LP03 có bố cục rộng và nhiều khoảng trắng hơn LP01?', a: 'Đúng tinh thần Seoul Minimal: ưu tiên kể chuyện thương hiệu, hình ảnh Editorial và cảm giác thư thái thay vì mật độ khuyến mãi dày.' },
                        { q: 'Gửi form tư vấn trên đây có lưu dữ liệu cá nhân thật không?', a: 'Không. Toàn bộ form P0 chạy sandbox cục bộ, không gửi dữ liệu ra máy chủ ngoài.' }
                    ] } },
                    'sec-form': { content: { eyebrow: 'TƯ VẤN CHĂM SÓC & ĐẶT MUA MẪU', heading: 'Nhận gợi ý chu trình phù hợp làn da (Demo)', subtitle: 'Nhập thông tin thử nghiệm để trải nghiệm luồng tư vấn cá nhân hóa của LP03.', assurances: ['Tự động ghi nhận dòng sản phẩm bạn vừa chọn ở bộ sưu tập', 'Chế độ thử nghiệm an toàn — không phát sinh giao dịch thật', 'Chuyển đổi mượt Hàn – Việt – Anh ngay lập tức'], sandboxNotice: 'Chế độ thử nghiệm Demo — Không lưu thông tin cá nhân thật', formTitle: 'Đăng ký tư vấn làn da (Demo)', nameLabel: 'Họ tên (dữ liệu thử)', namePlaceholder: 'VD: Lê Thảo Vy (Test)', contactLabel: 'Email / SĐT thử nghiệm', contactPlaceholder: 'VD: vy.test@example.local', selectLabel: 'Dòng sản phẩm quan tâm', selectOptions: ['Serum Giọt Dịu Nhẹ Barrier 50ml', 'Toner Hoa Trà Camellia 150ml', 'Kem Dưỡng Ceramide Lụa 60ml', 'Trọn bộ 3 bước Tối giản'], noteLabel: 'Tình trạng da (tùy chọn)', notePlaceholder: 'VD: Da khô thiếu ẩm vùng má (Test)', submitLabel: 'Gửi yêu cầu tư vấn (Demo)' } },
                    'sec-footer': { content: { tagline: 'Mẫu Landing Page mỹ phẩm & lifestyle tối giản phong cách Hàn Quốc (LP03 – Seoul Minimal) trên BESTSELL V2.', demoDisclaimer: 'Minh bạch Demo: Thương hiệu, thông số, đánh giá và ảnh là dữ liệu minh họa P0 (SPEC-GLP-ML-V1.1).', columns: [{ title: 'Thương hiệu', links: [{ label: 'Câu chuyện', href: '#sec-story' }, { label: 'Bộ sưu tập', href: '#sec-collection' }, { label: 'Thành phần', href: '#sec-ingredients' }] }, { title: 'Trải nghiệm', links: [{ label: 'Quy trình 4 bước', href: '#sec-ritual' }, { label: 'Hỏi đáp', href: '#sec-faq' }, { label: 'Tư vấn Demo', href: '#glp-form' }] }], copyright: '© 2026 BESTSELL V2 • LP03 Seoul Minimal Demo (P0)', contactLine: 'Seoul Atelier (Demo) • KO / VI / EN' } }
                }
            },
            en: {
                short: 'EN', label: 'English', status: 'approved',
                pageTitle: 'LP03 Seoul Minimal — SOLAÉ SEOUL (EN Demo)',
                formMessages: {
                    invalid: 'Please enter a sample name (≥2 chars) and test contact (≥4 chars).',
                    success: 'Demo consultation simulated locally in memory only. No real PII was stored or transmitted.'
                },
                sections: {
                    'sec-header': { content: { links: [{ label: 'Story', href: '#sec-story' }, { label: 'Collection', href: '#sec-collection' }, { label: 'Ingredients', href: '#sec-ingredients' }, { label: 'Ritual', href: '#sec-ritual' }], ctaLabel: 'Consult' } },
                    'sec-hero': { content: { eyebrow: 'SEOUL BOTANICAL EDITION • 01', demoNote: 'Demo Illustration Data (LP03)', heading: 'A quiet minimal ritual where skin breathes freely', subtitle: 'Stripped of unnecessary fillers—pairing cold-pressed Jeju white camellia and vegan ceramides in an unhurried Seoul editorial aesthetic.', primaryCta: 'Request Routine Consult', secondaryCta: 'Explore Collection', caption: 'NO.01 CALM BARRIER SERUM & CREAM — DEMO EDITORIAL VISUAL' } },
                    'sec-story': { content: { eyebrow: 'BRAND STORY', heading: 'Clarity begins when you edit away the excess', body: 'SOLAÉ SEOUL designs calm breathing room into daily urban routines. In place of heavy fragrance, cold-extracted botanicals support long-term barrier balance morning and evening.', points: ['Fragrance-free, pH-balanced formulation tailored for sensitive skin', 'Light-shielding frosted glass vessels', '28-day barrier restoration rhythm over harsh quick fixes'], signature: '— Solaé Botanical Atelier, Seoul (Demo Brand Narrative)' } },
                    'sec-collection': { content: { eyebrow: 'CURATED COLLECTION', heading: 'Three foundational essentials', subtitle: 'A refined three-step lineup engineered to work in harmony.', items: [
                        { tag: 'STEP 01 • PREP', name: 'Camellia Relief Toner 150ml', desc: 'Soft water-essence toner that rebalances post-cleanse pH immediately.', price: '$32', image: '/assets/images/glp/lp03_seoul_collection.jpg', cta: 'Select Formula' },
                        { tag: 'STEP 02 • REPAIR', name: 'Calm Barrier Drop Serum 50ml', desc: 'Signature concentrate with white camellia water and 5% vegan panthenol.', price: '$52', image: '/assets/images/glp/lp03_seoul_hero.jpg', cta: 'Select Formula' },
                        { tag: 'STEP 03 • SEAL', name: 'Silk Ceramide Cream 60ml', desc: 'Featherlight barrier veil locking in overnight hydration without residue.', price: '$45', image: '/assets/images/glp/lp03_seoul_botanical.jpg', cta: 'Select Formula' }
                    ] } },
                    'sec-ingredients': { content: { eyebrow: 'INGREDIENTS & FORMULATION', heading: 'Three transparent actives, zero clutter', subtitle: 'Focused on verified purity and calm dermal compatibility.', items: [
                        { icon: 'fa-droplet', metric: '68%', title: 'Cold-Pressed White Camellia', desc: 'Extracted at low temperature to preserve calming polyphenols for parched skin.' },
                        { icon: 'fa-shield', metric: '5.0%', title: 'Vegan Panthenol & Ceramides', desc: 'Reinforces the natural moisture barrier against urban air conditioning and stress.' },
                        { icon: 'fa-leaf', metric: '0%', title: 'Zero Synthetic Fragrance', desc: 'Eliminates common irritants for calm daily wear.' }
                    ] } },
                    'sec-gallery': { content: { eyebrow: 'LIFESTYLE GALLERY', heading: 'Minimal objects shaped for calm spaces', items: [
                        { image: '/assets/images/spa_pro_luxury_wellness_hero.jpg', title: 'Morning Sanctuary Light', caption: 'Unhurried rituals framed in soft daylight (demo visual).' },
                        { image: '/assets/images/spa_mega_treatment_layout.jpg', title: 'Weightless Spa Texture', caption: 'Absorbs cleanly on contact with zero tackiness.' },
                        { image: '/assets/images/fnb_mega_boutique_store_layout.jpg', title: 'Seoul Atelier Aesthetic', caption: 'Architectural whitespace, travertine stone, and serene proportion.' }
                    ] } },
                    'sec-signature': { content: { eyebrow: 'SIGNATURE OBJECT • NO.02', heading: 'Calm Barrier Drop Serum — Where to begin', subtitle: 'A translucent water-gel texture that hydrates deeply while layering effortlessly beneath daily sunscreen.', bullets: ['2–3 drops morning and night cover face and neck', 'Skin-friendly pH 5.5 balance', 'Illustrative product specifications for LP03 P0 Demo'], price: '$52', volume: '50ml / 1.69 fl.oz.', cta: 'Consult on Signature Serum' } },
                    'sec-ritual': { content: { eyebrow: 'DAILY RITUAL', heading: 'Four unhurried steps to balanced skin', steps: [
                        { title: 'Lukewarm Cleanse', desc: 'Gentle cleansing that leaves your natural lipid veil intact.' },
                        { title: 'Press-In Toner', desc: 'Warm toner between palms and press softly onto damp skin.' },
                        { title: '3 Drops of Serum', desc: 'Glide across cheeks and forehead to calm and replenish.' },
                        { title: 'Ceramide Seal', desc: 'Finish with a thin cushion of cream for lasting softness.' }
                    ] } },
                    'sec-reviews': { content: { eyebrow: 'EDITORIAL REVIEWS (DEMO DATA)', heading: 'Illustrative reader notes', subtitle: 'Note: Testimonials below are demo illustrations for layout review, not real verified purchases.', demoTag: 'Demo Review', items: [
                        { quote: 'Zero lingering scent and my skin feels noticeably calmer after long flights.', author: 'Sample Reviewer A', role: 'Combination Skin • Demo Data' },
                        { quote: 'Just three bottles replaced an entire crowded shelf without losing hydration.', author: 'Sample Reviewer B', role: 'Dry Skin • Demo Data' },
                        { quote: 'The frosted glass vessels look sculptural on a minimalist vanity.', author: 'Sample Reviewer C', role: 'Sensitive Skin • Demo Data' }
                    ] } },
                    'sec-faq': { content: { eyebrow: 'FAQ', heading: 'Answers before your first routine', items: [
                        { q: 'Is the lineup suitable for reactive skin?', a: 'Formulated conceptually without synthetic fragrance or harsh essential oils; patch testing is always advised.' },
                        { q: 'Does the serum pill under SPF or makeup?', a: 'Its sheer water-gel texture sinks in rapidly for smooth daytime layering.' },
                        { q: 'Can we test inserting a Pricing section into Seoul Minimal?', a: 'Yes! Open the P0 Inspector button at bottom-right to insert Pricing and watch it inherit Seoul Minimal ivory, serif & sharp 0px buttons automatically.' },
                        { q: 'Does submitting this form send real personal data?', a: 'No. All form actions run in local browser sandbox mode only.' }
                    ] } },
                    'sec-form': { content: { eyebrow: 'ROUTINE CONSULTATION (DEMO)', heading: 'Discover your minimal routine', subtitle: 'Enter sample inputs below to verify the sandbox consultation flow.', assurances: ['Selected formulas auto-populate the consultation selector', 'Zero real PII stored or sent to external services', 'Seamless KO – VI – EN switching without data loss'], sandboxNotice: 'Demo Sandbox Mode — No real order or external request', formTitle: 'Skin Consultation Form (Demo)', nameLabel: 'Sample Name', namePlaceholder: 'e.g., Mina Park (Test)', contactLabel: 'Test Contact / Email', contactPlaceholder: 'e.g., test@example.local', selectLabel: 'Formula of Interest', selectOptions: ['Calm Barrier Drop Serum 50ml', 'Camellia Relief Toner 150ml', 'Silk Ceramide Cream 60ml', 'Complete 3-Step Minimal Set'], noteLabel: 'Skin Notes (Optional)', notePlaceholder: 'e.g., Dry cheeks in winter (Test)', submitLabel: 'Submit Demo Inquiry' } },
                    'sec-footer': { content: { tagline: 'Editorial minimalist cosmetics & lifestyle landing page demo (LP03 – Seoul Minimal) on BESTSELL V2.', demoDisclaimer: 'Transparency note: Brand, pricing, reviews, and visuals are P0 demo illustrations (SPEC-GLP-ML-V1.1).', columns: [{ title: 'Atelier', links: [{ label: 'Brand Story', href: '#sec-story' }, { label: 'Collection', href: '#sec-collection' }, { label: 'Ingredients', href: '#sec-ingredients' }] }, { title: 'Guidance', links: [{ label: 'Daily Ritual', href: '#sec-ritual' }, { label: 'FAQ', href: '#sec-faq' }, { label: 'Demo Consult', href: '#glp-form' }] }], copyright: '© 2026 BESTSELL V2 • LP03 Seoul Minimal Demo (P0)', contactLine: 'Seoul Atelier (Demo) • KO / VI / EN' } }
                }
            }
        }
    };

    // =========================================================================
    // LP08 — LONDON PROFESSIONAL (EN / FR / VI) — 12 SECTIONS
    // =========================================================================
    const LP08_LONDON_PROFESSIONAL = {
        demoCode: 'LP08',
        themeId: 'lp08-london-pro',
        baseLocale: 'en',
        defaultLocale: 'en',
        sections: [
            {
                id: 'sec-header', group: 'header', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    mark: 'TG', brandName: 'ThamesGrid Cloud',
                    links: [
                        { label: 'Capabilities', href: '#sec-solutions' },
                        { label: 'Process', href: '#sec-workflow' },
                        { label: 'Case Studies', href: '#sec-cases' },
                        { label: 'Pricing', href: '#sec-pricing' }
                    ],
                    ctaLabel: 'Book Demo', ctaHref: '#glp-form'
                }
            },
            {
                id: 'sec-hero', group: 'hero', variant: 'b2b-executive', tone: 'default', visible: true, styleOverrides: {},
                media: { hero: '/assets/images/glp/lp08_london_hero.jpg' },
                baseContent: {
                    eyebrow: 'ENTERPRISE MULTI-ENTITY SAAS • LONDON',
                    demoNote: 'Demo Illustration Data (LP08)',
                    heading: 'Unify multi-country revenue, approvals, and compliance on one executive grid',
                    subtitle: 'Built for European and APAC finance & operations leaders who need auditable workflows, strict tenant isolation, and board-ready visibility in weeks—not quarters.',
                    primaryCta: 'Schedule Executive Demo', primaryHref: '#glp-form',
                    secondaryCta: 'Compare Plans', secondaryHref: '#sec-pricing',
                    frameTitle: 'THAMESGRID CONTROL PLANE • DEMO',
                    frameTag: 'ILLUSTRATIVE KPIs',
                    metrics: [
                        { value: '42%', label: 'Faster monthly close (Demo)' },
                        { value: '99.95%', label: 'Target SLA benchmark' },
                        { value: '18 days', label: 'Avg. sandbox rollout' }
                    ]
                }
            },
            {
                id: 'sec-trust', group: 'trust-bar', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    heading: 'DESIGNED FOR REGULATED B2B TEAMS (DEMO PROFILES)',
                    demoTag: 'Illustrative Profiles Only',
                    items: [
                        { icon: 'fa-building-columns', title: 'FinOps & Treasury', desc: 'Multi-currency approval trails' },
                        { icon: 'fa-shield-halved', title: 'RBAC & Audit Logs', desc: 'Per-entity permission boundaries' },
                        { icon: 'fa-globe', title: 'Cross-Border Ready', desc: 'EN / FR / VI localized portals' },
                        { icon: 'fa-file-contract', title: 'Board Reporting', desc: 'Exportable governance snapshots' }
                    ]
                }
            },
            {
                id: 'sec-problems', group: 'features', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'THE OPERATIONAL BOTTLENECK',
                    heading: 'Why scaling B2B teams outgrow disconnected spreadsheets',
                    items: [
                        { icon: 'fa-diagram-project', title: 'Fragmented Regional Tools', desc: 'Subsidiaries maintain separate portals and approval threads, causing blind spots at headquarters.' },
                        { icon: 'fa-clock-rotate-left', title: 'Slow Manual Reconciliation', desc: 'Analysts spend days chasing versioned PDFs and email sign-offs before every board review.' },
                        { icon: 'fa-user-lock', title: 'Inconsistent Access Controls', desc: 'Shared logins and ad-hoc folders create audit friction across finance, legal, and regional sales.' }
                    ]
                }
            },
            {
                id: 'sec-solutions', group: 'features', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'PLATFORM CAPABILITIES',
                    heading: 'One governed architecture from regional desk to group boardroom',
                    items: [
                        { icon: 'fa-layer-group', title: 'Multi-Tenant Workspaces', desc: 'Isolate data, roles, and billing per subsidiary while preserving consolidated group reporting.' },
                        { icon: 'fa-check-double', title: 'Approval Gates & Versioning', desc: 'Require explicit sign-off before policy, pricing, or localized portals go live.' },
                        { icon: 'fa-chart-line', title: 'Live Margin & SLA Telemetry', desc: 'Track pipeline velocity, contract cycles, and operational bottlenecks in real time.' },
                        { icon: 'fa-code-branch', title: 'Clean API & Webhook Relay', desc: 'Connect ERP, CRM, and identity providers without fragile custom glue scripts.' }
                    ]
                }
            },
            {
                id: 'sec-workflow', group: 'process', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'DEPLOYMENT PROCESS',
                    heading: 'From discovery workshop to live governance in four phases',
                    steps: [
                        { title: 'Architecture Audit', desc: 'Map entities, approval chains, and role boundaries in a 90-minute scoping session.' },
                        { title: 'Sandbox Provisioning', desc: 'Launch isolated tenant workspaces with sample workflows for stakeholder review.' },
                        { title: 'Pilot Migration', desc: 'Validate permissions, localized portals, and audit exports with one lead business unit.' },
                        { title: 'Group Rollout', desc: 'Expand across regions with dedicated onboarding and quarterly SLA reviews.' }
                    ]
                }
            },
            {
                id: 'sec-metrics', group: 'spotlight', variant: 'metrics-grid', tone: 'tint', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'QUANTIFIED IMPACT (DEMO BENCHMARKS)',
                    heading: 'Measurable operational leverage across regional teams',
                    subtitle: 'Figures below are illustrative modeling benchmarks for B2B SaaS presentation, not audited client claims.',
                    stats: [
                        { value: '3.2×', label: 'Faster approval turnaround', note: 'Structured digital sign-off (Demo)' },
                        { value: '-64%', label: 'Manual reconciliation hours', note: 'Unified data schema (Demo)' },
                        { value: '100%', label: 'Auditable change history', note: 'Immutable action logs (Demo)' },
                        { value: '< 3 wks', label: 'Pilot go-live window', note: 'Zero heavy on-prem install (Demo)' }
                    ]
                }
            },
            {
                id: 'sec-cases', group: 'case-studies', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'ILLUSTRATIVE CASE STUDIES',
                    heading: 'How multi-market organizations structure deployment',
                    subtitle: 'Fictionalized demo scenarios illustrating B2B solution framing.',
                    demoTag: 'Illustrative Case Study',
                    cases: [
                        {
                            sector: 'EUROPEAN LOGISTICS GROUP (DEMO)',
                            title: 'Consolidating 6 regional commercial portals across UK & France',
                            image: '/assets/images/corp_pro_smart_office_hero.jpg',
                            challengeLabel: 'Challenge',
                            challenge: 'Six country offices ran separate quote spreadsheets with zero unified SLA visibility.',
                            resultLabel: 'Demo Outcome',
                            result: 'Unified multi-tenant portal with bilingual EN/FR approval gates and live executive pipeline.',
                            kpi: 'Target Benchmark: -48% quote cycle time (Illustrative)'
                        },
                        {
                            sector: 'CROSS-BORDER ADVISORY FIRM (DEMO)',
                            title: 'Standardizing client onboarding & compliance sign-off',
                            image: '/assets/images/corp_mega_boardroom_layout.jpg',
                            challengeLabel: 'Challenge',
                            challenge: 'Partner reviews relied on email attachments without centralized version recovery.',
                            resultLabel: 'Demo Outcome',
                            result: 'Role-scoped workspaces with full revision history and automated partner approval checks.',
                            kpi: 'Target Benchmark: 100% audit trace completeness (Illustrative)'
                        }
                    ]
                }
            },
            {
                id: 'sec-pricing', group: 'pricing', tone: 'alt', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'TRANSPARENT PACKAGES (SAMPLE)',
                    heading: 'Predictable tiers aligned with entity scale',
                    subtitle: 'Illustrative SaaS commercial tiers for LP08 presentation.',
                    tiers: [
                        { name: 'Growth Team', price: '£490', unit: '/ month', desc: 'For single-entity B2B scale-ups', features: ['Up to 25 seats & 2 workspaces', 'Role-based access & audit log', 'EN / FR / VI portal support', 'Standard business-hours SLA'], cta: 'Select Growth Team' },
                        { name: 'Enterprise Grid', badge: 'Recommended', featured: true, price: '£1,250', unit: '/ month', desc: 'For multi-country operating groups', features: ['Up to 150 seats & 12 workspaces', 'Approval gates & version restore', 'SSO / TOTP MFA governance', 'Dedicated solution architect'], cta: 'Book Enterprise Demo' },
                        { name: 'Global Dedicated', price: 'Custom', unit: '/ annual', desc: 'For regulated institutions', features: ['Unlimited entities & custom silos', 'Data residency & custom DPA', '24/7 priority engineering SLA', 'Executive quarterly reviews'], cta: 'Request Bespoke Proposal' }
                    ]
                }
            },
            {
                id: 'sec-faq', group: 'faq', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'SECURITY & COMMERCIAL FAQ',
                    heading: 'Key questions from IT, Legal, and Procurement',
                    items: [
                        { q: 'How is multi-tenant data isolation enforced?', a: 'Every entity operates within strict tenant-scoped boundaries with role-based permissions and session audit trails.' },
                        { q: 'Can unapproved translations ever publish to live portals?', a: 'No. Under SPEC-GLP-ML-V1.1 architecture, locale drafts require explicit approval before public release.' },
                        { q: 'How quickly can our team evaluate a sandbox?', a: 'A guided sandbox workspace can be configured within days using your target entity structure (illustrative).' },
                        { q: 'Does this LP08 demo transmit our contact details externally?', a: 'No. This P0 demo form runs purely in local browser memory with zero external API transmission.' }
                    ]
                }
            },
            {
                id: 'sec-form', group: 'form-cta', tone: 'dark', visible: true, styleOverrides: {},
                baseContent: {
                    eyebrow: 'SCHEDULE AN EXECUTIVE DEMO',
                    heading: 'Walk through the platform with a solutions architect',
                    subtitle: 'Submit sample details below to verify the B2B lead capture flow in sandbox mode.',
                    assurances: [
                        'Clicking any Pricing plan pre-selects your tier automatically',
                        'Zero real PII stored and zero external CRM calls made',
                        'Switch EN – FR – VI instantly while preserving layout state'
                    ],
                    sandboxNotice: 'Demo Sandbox — No real CRM write or external transmission',
                    formTitle: 'Book a B2B Demo (Test Mode)',
                    nameLabel: 'Full Name (Test Input)', namePlaceholder: 'e.g., Oliver Grant (Test)',
                    contactLabel: 'Work Email (Test Input)', contactPlaceholder: 'e.g., oliver.test@company.local',
                    selectLabel: 'Target Package',
                    selectOptions: ['Enterprise Grid (£1,250/mo)', 'Growth Team (£490/mo)', 'Global Dedicated (Custom)'],
                    noteLabel: 'Scope / Team Size (Optional)', notePlaceholder: 'e.g., 4 regional offices, EN/FR portals (Test)',
                    submitLabel: 'Confirm Demo Request (Test)'
                }
            },
            {
                id: 'sec-footer', group: 'footer', tone: 'default', visible: true, styleOverrides: {},
                baseContent: {
                    mark: 'TG', brandName: 'ThamesGrid Cloud',
                    tagline: 'Executive B2B SaaS landing page demo (LP08 – London Professional) built on BESTSELL V2 Section Library.',
                    demoDisclaimer: 'Transparency note: Brand, pricing tiers, benchmarks, and case studies are illustrative P0 demo content (SPEC-GLP-ML-V1.1).',
                    columns: [
                        { title: 'Platform', links: [{ label: 'Capabilities', href: '#sec-solutions' }, { label: 'Deployment', href: '#sec-workflow' }, { label: 'Pricing', href: '#sec-pricing' }] },
                        { title: 'Governance', links: [{ label: 'Case Studies', href: '#sec-cases' }, { label: 'Security FAQ', href: '#sec-faq' }, { label: 'Book Demo', href: '#glp-form' }] }
                    ],
                    copyright: '© 2026 BESTSELL V2 • LP08 London Professional Demo (P0)',
                    contactLine: 'London, UK (Demo) • EN / FR / VI'
                }
            }
        ],
        locales: {
            en: {
                short: 'EN', label: 'English', status: 'approved',
                pageTitle: 'LP08 London Professional — ThamesGrid Cloud (EN / FR / VI Demo)',
                formMessages: {
                    invalid: 'Please enter a sample full name (≥2 chars) and test work email (≥4 chars).',
                    success: 'Demo booking recorded locally in browser memory only. No external CRM request or personal data storage occurred.'
                },
                sections: {}
            },
            fr: {
                short: 'FR', label: 'Français', status: 'approved',
                pageTitle: 'LP08 London Professional — ThamesGrid Cloud (Démo FR)',
                formMessages: {
                    invalid: 'Veuillez saisir un nom de test (≥2 car.) et un contact de test (≥4 car.).',
                    success: 'Demande de démo simulée localement en mémoire navigateur. Aucune donnée personnelle transmise.'
                },
                sections: {
                    'sec-header': { content: { links: [{ label: 'Solutions', href: '#sec-solutions' }, { label: 'Déploiement', href: '#sec-workflow' }, { label: 'Études de cas', href: '#sec-cases' }, { label: 'Tarifs', href: '#sec-pricing' }], ctaLabel: 'Demander une démo' } },
                    'sec-hero': { content: { eyebrow: 'SAAS ENTREPRISE MULTI-ENTITÉS • LONDRES', demoNote: 'Données d’illustration Démo (LP08)', heading: 'Unifiez revenus multi-pays, validations et conformité sur une seule plateforme', subtitle: 'Conçu pour les directions financières et opérationnelles exigeant des workflows auditables, une isolation multi-tenant stricte et une visibilité immédiate.', primaryCta: 'Planifier une démo', secondaryCta: 'Comparer les offres', frameTitle: 'THAMESGRID CONTROL PLANE • DÉMO', frameTag: 'INDICATEURS EXEMPLES', metrics: [{ value: '42%', label: 'Clôture plus rapide (Démo)' }, { value: '99,95%', label: 'SLA cible de référence' }, { value: '18 j', label: 'Déploiement sandbox moyen' }] } },
                    'sec-trust': { content: { heading: 'CONÇU POUR LES ÉQUIPES B2B RÉGLEMENTÉES (PROFILS DÉMO)', demoTag: 'Profils illustratifs', items: [{ icon: 'fa-building-columns', title: 'FinOps & Trésorerie', desc: 'Pistes de validation multi-devises' }, { icon: 'fa-shield-halved', title: 'RBAC & Journaux d’audit', desc: 'Permissions cloisonnées par filiale' }, { icon: 'fa-globe', title: 'Portails Internationaux', desc: 'Expérience native EN / FR / VI' }, { icon: 'fa-file-contract', title: 'Reporting Direction', desc: 'Exports gouvernance prêts pour le comité' }] } },
                    'sec-problems': { content: { eyebrow: 'FREINS OPÉRATIONNELS', heading: 'Pourquoi les groupes B2B dépassent les tableurs isolés', items: [{ icon: 'fa-diagram-project', title: 'Outils régionaux fragmentés', desc: 'Chaque filiale maintient ses propres portails, créant des angles morts au siège.' }, { icon: 'fa-clock-rotate-left', title: 'Consolidation manuelle lente', desc: 'Les analystes perdent des jours à recouper des PDF et validations par e-mail.' }, { icon: 'fa-user-lock', title: 'Contrôles d’accès hétérogènes', desc: 'Les accès partagés compliquent les audits sécurité et conformité.' }] } },
                    'sec-solutions': { content: { eyebrow: 'CAPACITÉS PLATEFORME', heading: 'Une gouvernance unifiée des filiales jusqu’au comité exécutif', items: [{ icon: 'fa-layer-group', title: 'Espaces Multi-Tenants', desc: 'Isolez données, rôles et facturation par entité avec vision consolidée.' }, { icon: 'fa-check-double', title: 'Portails de Validation', desc: 'Exigez une approbation explicite avant toute mise en ligne multilingue.' }, { icon: 'fa-chart-line', title: 'Télémétrie SLA & Marges', desc: 'Suivez la vélocité commerciale et les goulots d’étranglement en temps réel.' }, { icon: 'fa-code-branch', title: 'API & Relais Webhooks', desc: 'Connectez ERP et CRM sans scripts fragiles.' }] } },
                    'sec-workflow': { content: { eyebrow: 'MÉTHODE DE DÉPLOIEMENT', heading: 'Quatre étapes de l’audit au lancement groupe', steps: [{ title: 'Audit d’architecture', desc: 'Cartographie des filiales, rôles et chaînes de validation en 90 minutes.' }, { title: 'Sandbox dédiée', desc: 'Mise à disposition d’espaces isolés pour validation métier.' }, { title: 'Pilote ciblé', desc: 'Validation des droits, portails localisés et exports d’audit sur une entité.' }, { title: 'Déploiement global', desc: 'Extension multi-pays accompagnée de revues SLA trimestrielles.' }] } },
                    'sec-metrics': { content: { eyebrow: 'BÉNÉFICES QUANTIFIÉS (REPÈRES DÉMO)', heading: 'Un impact mesurable sur l’efficacité opérationnelle', subtitle: 'Les chiffres ci-dessous sont des repères de démonstration B2B, non des résultats clients audités.', stats: [{ value: '3,2×', label: 'Validations plus rapides', note: 'Circuit numérique structuré (Démo)' }, { value: '-64%', label: 'Temps de rapprochement', note: 'Schéma unifié (Démo)' }, { value: '100%', label: 'Traçabilité d’audit', note: 'Historique immuable (Démo)' }, { value: '< 3 sem.', label: 'Mise en pilote', note: 'Sans installation lourde (Démo)' }] } },
                    'sec-cases': { content: { eyebrow: 'ÉTUDES DE CAS ILLUSTRATIVES', heading: 'Scénarios de déploiement multi-marchés', subtitle: 'Scénarios fictifs de démonstration pour présenter la structure B2B.', demoTag: 'Scénario Démo', cases: [
                        { sector: 'GROUPE LOGISTIQUE EUROPÉEN (DÉMO)', title: 'Consolidation de 6 portails commerciaux Royaume-Uni & France', image: '/assets/images/corp_pro_smart_office_hero.jpg', challengeLabel: 'Défi', challenge: 'Six bureaux géraient des devis isolés sans visibilité SLA commune.', resultLabel: 'Résultat Démo', result: 'Portail multi-tenant unifié avec validation bilingue EN/FR et suivi pipeline.', kpi: 'Repère cible : -48 % de délai de devis (Illustratif)' },
                        { sector: 'CABINET DE CONSEIL TRANSFRONTALIER (DÉMO)', title: 'Standardisation de l’onboarding client et conformité', image: '/assets/images/corp_mega_boardroom_layout.jpg', challengeLabel: 'Défi', challenge: 'Revues d’associés dispersées par pièces jointes sans historique centralisé.', resultLabel: 'Résultat Démo', result: 'Espaces par rôle avec historique des versions et approbation contrôlée.', kpi: 'Repère cible : 100 % de traçabilité d’audit (Illustratif)' }
                    ] } },
                    'sec-pricing': { content: { eyebrow: 'OFFRES & TARIFS (EXEMPLES)', heading: 'Des formules lisibles adaptées à votre taille', subtitle: 'Grille tarifaire SaaS illustrative pour la démo LP08.', tiers: [
                        { name: 'Growth Team', price: '550 €', unit: '/ mois', desc: 'Pour scale-ups B2B mono-entité', features: ['Jusqu’à 25 utilisateurs & 2 espaces', 'Droits RBAC & journal d’audit', 'Portails EN / FR / VI', 'Support heures ouvrées'], cta: 'Choisir Growth Team' },
                        { name: 'Enterprise Grid', badge: 'Recommandé', featured: true, price: '1 390 €', unit: '/ mois', desc: 'Pour groupes multi-pays', features: ['Jusqu’à 150 utilisateurs & 12 espaces', 'Approbation & restauration de versions', 'Gouvernance SSO / MFA TOTP', 'Architecte solution dédié'], cta: 'Réserver démo Enterprise' },
                        { name: 'Global Dedicated', price: 'Sur mesure', unit: '/ an', desc: 'Pour institutions réglementées', features: ['Entités illimitées & silos dédiés', 'Résidence des données & DPA', 'SLA prioritaire 24/7', 'Revues exécutives trimestrielles'], cta: 'Demander une proposition' }
                    ] } },
                    'sec-faq': { content: { eyebrow: 'FAQ SÉCURITÉ & DÉPLOIEMENT', heading: 'Réponses pour les équipes IT, Juridique et Achats', items: [
                        { q: 'Comment l’isolation multi-tenant est-elle garantie ?', a: 'Chaque entité fonctionne dans un périmètre cloisonné avec contrôle d’accès par rôle et journaux d’audit.' },
                        { q: 'Une traduction non validée peut-elle être publiée ?', a: 'Non. Conformément à SPEC-GLP-ML-V1.1, tout brouillon multilingue exige une approbation avant publication.' },
                        { q: 'En combien de temps peut-on tester une sandbox ?', a: 'Un environnement de démonstration structuré peut être préparé en quelques jours (indicatif).' },
                        { q: 'Ce formulaire démo transmet-il nos coordonnées ?', a: 'Non. Le formulaire fonctionne uniquement en mémoire locale sans aucun envoi externe.' }
                    ] } },
                    'sec-form': { content: { eyebrow: 'PLANIFIER UNE DÉMO EXÉCUTIVE', heading: 'Découvrez la plateforme avec un architecte solution', subtitle: 'Saisissez des valeurs d’essai pour tester le parcours de qualification B2B.', assurances: ['Sélectionner un forfait pré-remplit automatiquement l’offre', 'Aucune donnée personnelle enregistrée ni transmise', 'Bascule instantanée EN – FR – VI sans perte d’état'], sandboxNotice: 'Sandbox Démo — Aucune transmission CRM externe', formTitle: 'Réserver une démo B2B (Test)', nameLabel: 'Nom complet (Test)', namePlaceholder: 'Ex : Claire Laurent (Test)', contactLabel: 'E-mail professionnel (Test)', contactPlaceholder: 'Ex : claire.test@entreprise.local', selectLabel: 'Formule souhaitée', selectOptions: ['Enterprise Grid (1 390 €/mois)', 'Growth Team (550 €/mois)', 'Global Dedicated (Sur mesure)'], noteLabel: 'Périmètre / Équipe (Optionnel)', notePlaceholder: 'Ex : 4 filiales, portails EN/FR (Test)', submitLabel: 'Confirmer la démo (Test)' } },
                    'sec-footer': { content: { tagline: 'Démo de landing page SaaS B2B (LP08 – London Professional) construite sur la bibliothèque de sections BESTSELL V2.', demoDisclaimer: 'Transparence : Marque, tarifs, indicateurs et études de cas sont des contenus de démonstration P0 (SPEC-GLP-ML-V1.1).', columns: [{ title: 'Plateforme', links: [{ label: 'Solutions', href: '#sec-solutions' }, { label: 'Déploiement', href: '#sec-workflow' }, { label: 'Tarifs', href: '#sec-pricing' }] }, { title: 'Gouvernance', links: [{ label: 'Études de cas', href: '#sec-cases' }, { label: 'FAQ Sécurité', href: '#sec-faq' }, { label: 'Démo', href: '#glp-form' }] }], copyright: '© 2026 BESTSELL V2 • LP08 London Professional Démo (P0)', contactLine: 'Londres, UK (Démo) • EN / FR / VI' } }
                }
            },
            vi: {
                short: 'VI', label: 'Tiếng Việt', status: 'approved',
                pageTitle: 'LP08 London Professional — ThamesGrid Cloud (Bản Tiếng Việt)',
                formMessages: {
                    invalid: 'Vui lòng nhập họ tên thử nghiệm (≥2 ký tự) và email công việc mẫu (≥4 ký tự).',
                    success: 'Đã ghi nhận lịch Demo thử nghiệm ngay trong bộ nhớ trình duyệt. Không có dữ liệu cá nhân hay yêu cầu CRM nào được gửi ra ngoài.'
                },
                sections: {
                    'sec-header': { content: { links: [{ label: 'Giải pháp', href: '#sec-solutions' }, { label: 'Quy trình', href: '#sec-workflow' }, { label: 'Case Study', href: '#sec-cases' }, { label: 'Bảng giá', href: '#sec-pricing' }], ctaLabel: 'Đặt lịch Demo' } },
                    'sec-hero': { content: { eyebrow: 'NỀN TẢNG SAAS DOANH NGHIỆP ĐA ĐƠN VỊ • LONDON', demoNote: 'Dữ liệu minh họa Demo (LP08)', heading: 'Hợp nhất doanh thu đa thị trường, phê duyệt và tuân thủ trên một hệ quản trị duy nhất', subtitle: 'Thiết kế cho lãnh đạo tài chính và vận hành cần quy trình có nhật ký kiểm toán, tách biệt chặt từng đơn vị thành viên và báo cáo minh bạch trong vài tuần.', primaryCta: 'Đặt lịch Demo cho Ban lãnh đạo', secondaryCta: 'So sánh gói dịch vụ', frameTitle: 'THAMESGRID CONTROL PLANE • DEMO', frameTag: 'CHỈ SỐ MINH HỌA', metrics: [{ value: '42%', label: 'Rút ngắn khóa sổ (Demo)' }, { value: '99,95%', label: 'Chuẩn SLA mục tiêu' }, { value: '18 ngày', label: 'Thời gian dựng sandbox' }] } },
                    'sec-trust': { content: { heading: 'THIẾT KẾ CHO ĐỘI NGŨ B2B CHUYÊN NGHIỆP (HỒ SƠ MINH HỌA)', demoTag: 'Hồ sơ minh họa', items: [{ icon: 'fa-building-columns', title: 'Tài chính & Ngân quỹ', desc: 'Luồng phê duyệt đa tiền tệ' }, { icon: 'fa-shield-halved', title: 'RBAC & Nhật ký kiểm toán', desc: 'Phân quyền chặt theo từng đơn vị' }, { icon: 'fa-globe', title: 'Sẵn sàng đa quốc gia', desc: 'Cổng thông tin EN / FR / VI' }, { icon: 'fa-file-contract', title: 'Báo cáo Ban điều hành', desc: 'Xuất nhanh dữ liệu quản trị' }] } },
                    'sec-problems': { content: { eyebrow: 'VẤN ĐỀ CẦN GIẢI QUYẾT', heading: 'Vì sao doanh nghiệp B2B tăng trưởng nhanh vượt giới hạn bảng tính rời rạc', items: [{ icon: 'fa-diagram-project', title: 'Công cụ phân mảnh giữa các chi nhánh', desc: 'Mỗi văn phòng vận hành một cổng riêng khiến trụ sở chính thiếu tầm nhìn tổng thể.' }, { icon: 'fa-clock-rotate-left', title: 'Đối soát thủ công tốn nhiều ngày', desc: 'Chuyên viên phải gom nhiều phiên bản PDF và email phê duyệt trước mỗi kỳ họp.' }, { icon: 'fa-user-lock', title: 'Kiểm soát phân quyền thiếu nhất quán', desc: 'Chia sẻ tài khoản rời rạc làm tăng rủi ro khi kiểm toán nội bộ và đối tác.' }] } },
                    'sec-solutions': { content: { eyebrow: 'GIẢI PHÁP & TÍNH NĂNG CỐT LÕI', heading: 'Một kiến trúc quản trị đồng nhất từ chi nhánh tới hội đồng quản trị', items: [{ icon: 'fa-layer-group', title: 'Không gian Multi-Tenant độc lập', desc: 'Cách ly dữ liệu, phân quyền và gói cước từng đơn vị nhưng vẫn tổng hợp báo cáo chung.' }, { icon: 'fa-check-double', title: 'Cổng phê duyệt & Lịch sử phiên bản', desc: 'Bắt buộc duyệt rõ ràng trước khi xuất bản bảng giá hoặc trang đa ngôn ngữ.' }, { icon: 'fa-chart-line', title: 'Đo lường SLA & Biên lợi nhuận', desc: 'Theo dõi tốc độ xử lý hồ sơ và điểm nghẽn vận hành theo thời gian thực.' }, { icon: 'fa-code-branch', title: 'Kết nối API & Webhook gọn nhẹ', desc: 'Tích hợp ERP, CRM và hệ thống định danh không cần mã chắp vá.' }] } },
                    'sec-workflow': { content: { eyebrow: 'QUY TRÌNH TRIỂN KHAI 4 GIAI ĐOẠN', heading: 'Từ khảo sát kiến trúc đến vận hành đồng bộ toàn tập đoàn', steps: [{ title: 'Rà soát kiến trúc', desc: 'Chuẩn hóa sơ đồ đơn vị, chuỗi phê duyệt và biên phân quyền trong 90 phút.' }, { title: 'Khởi tạo Sandbox', desc: 'Dựng môi trường thử nghiệm tách biệt để các bộ phận kiểm chứng quy trình.' }, { title: 'Chạy thí điểm (Pilot)', desc: 'Kiểm thử phân quyền, giao diện đa ngôn ngữ và nhật ký kiểm toán trên 1 đơn vị.' }, { title: 'Mở rộng toàn hệ thống', desc: 'Nhân rộng sang các chi nhánh kèm đào tạo và rà soát SLA định kỳ.' }] } },
                    'sec-metrics': { content: { eyebrow: 'LỢI ÍCH ĐỊNH LƯỢNG (CHỈ SỐ MINH HỌA DEMO)', heading: 'Hiệu quả vận hành đo lường rõ ràng trên từng đội nhóm', subtitle: 'Các chỉ số dưới đây là kịch bản mô phỏng B2B phục vụ trình diễn, không phải tuyên bố kiểm toán từ khách hàng thật.', stats: [{ value: '3,2×', label: 'Tốc độ phê duyệt nhanh hơn', note: 'Quy trình số hóa rõ bước (Demo)' }, { value: '-64%', label: 'Giờ đối soát thủ công', note: 'Dữ liệu đồng bộ 1 nguồn (Demo)' }, { value: '100%', label: 'Truy vết lịch sử thay đổi', note: 'Nhật ký hành động rõ người duyệt (Demo)' }, { value: '< 3 tuần', label: 'Thời gian chạy thí điểm', note: 'Không cần cài đặt phức tạp (Demo)' }] } },
                    'sec-cases': { content: { eyebrow: 'CASE STUDY MINH HỌA', heading: 'Cách tổ chức đa thị trường chuẩn hóa vận hành', subtitle: 'Kịch bản minh họa giải pháp B2B (không giả mạo khách hàng thực tế).', demoTag: 'Case Study minh họa', cases: [
                        { sector: 'TẬP ĐOÀN LOGISTICS CHÂU ÂU (DEMO)', title: 'Hợp nhất 6 cổng báo giá thương mại tại Anh & Pháp', image: '/assets/images/corp_pro_smart_office_hero.jpg', challengeLabel: 'Thách thức', challenge: 'Sáu văn phòng dùng bảng báo giá riêng lẻ, không theo dõi được SLA phản hồi.', resultLabel: 'Kết quả mô phỏng', result: 'Cổng multi-tenant thống nhất có bước duyệt song ngữ Anh/Pháp và bảng pipeline chung.', kpi: 'Mục tiêu tham chiếu: -48% thời gian gửi báo giá (Minh họa)' },
                        { sector: 'HÃNG TƯ VẤN ĐA QUỐC GIA (DEMO)', title: 'Chuẩn hóa tiếp nhận hồ sơ khách hàng & phê duyệt tuân thủ', image: '/assets/images/corp_mega_boardroom_layout.jpg', challengeLabel: 'Thách thức', challenge: 'Phê duyệt qua tệp đính kèm email rời rạc, khó khôi phục phiên bản trước đó.', resultLabel: 'Kết quả mô phỏng', result: 'Không gian làm việc theo vai trò kèm lịch sử phiên bản và nhật ký duyệt tự động.', kpi: 'Mục tiêu tham chiếu: 100% đầy đủ dấu vết kiểm toán (Minh họa)' }
                    ] } },
                    'sec-pricing': { content: { eyebrow: 'BẢNG GIÁ / GÓI DỊCH VỤ (MINH HỌA)', heading: 'Gói thuê bao rõ ràng theo quy mô tổ chức', subtitle: 'Khung giá SaaS mẫu minh họa cho cấu trúc trang LP08.', tiers: [
                        { name: 'Growth Team', price: '15,5 trđ', unit: '/ tháng', desc: 'Dành cho doanh nghiệp B2B 1 pháp nhân', features: ['Tối đa 25 tài khoản & 2 không gian', 'Phân quyền RBAC & nhật ký bảo mật', 'Hỗ trợ cổng Anh / Pháp / Việt', 'SLA hỗ trợ giờ hành chính'], cta: 'Chọn Growth Team' },
                        { name: 'Enterprise Grid', badge: 'Khuyên dùng', featured: true, price: '39,0 trđ', unit: '/ tháng', desc: 'Dành cho tập đoàn nhiều chi nhánh', features: ['Tối đa 150 tài khoản & 12 không gian', 'Cổng phê duyệt & khôi phục phiên bản', 'Quản trị SSO / MFA TOTP', 'Kiến trúc sư giải pháp đồng hành'], cta: 'Đặt Demo Enterprise' },
                        { name: 'Global Dedicated', price: 'Tùy chỉnh', unit: '/ năm', desc: 'Dành cho tổ chức yêu cầu tuân thủ cao', features: ['Không giới hạn đơn vị & silo riêng', 'Cam kết lưu trữ dữ liệu & DPA riêng', 'SLA kỹ thuật ưu tiên 24/7', 'Rà soát điều hành hàng quý'], cta: 'Nhận đề xuất riêng' }
                    ] } },
                    'sec-faq': { content: { eyebrow: 'CÂU HỎI THƯỜNG GẶP VỀ BẢO MẬT & GIÁ', heading: 'Giải đáp cho bộ phận IT, Pháp chế & Mua hàng', items: [
                        { q: 'Hệ thống tách biệt dữ liệu giữa các đơn vị thành viên như thế nào?', a: 'Mọi đơn vị vận hành trong phạm vi tenant độc lập kèm kiểm tra phân quyền vai trò và nhật ký phiên.' },
                        { q: 'Bản dịch nháp chưa duyệt có thể tự xuất bản ra trang công khai không?', a: 'Không. Theo đặc tả SPEC-GLP-ML-V1.1, mọi bản dịch nháp phải qua phê duyệt rõ ràng trước khi xuất bản.' },
                        { q: 'Đội ngũ có thể trải nghiệm Sandbox trong bao lâu?', a: 'Môi trường thử nghiệm theo sơ đồ đơn vị mẫu có thể sẵn sàng trong vài ngày (thông số minh họa).' },
                        { q: 'Biểu mẫu trên trang Demo LP08 có gửi dữ liệu cá nhân ra ngoài không?', a: 'Không. Biểu mẫu P0 chạy hoàn toàn trong bộ nhớ trình duyệt, không lưu hay truyền dữ liệu thật ra hệ thống ngoài.' }
                    ] } },
                    'sec-form': { content: { eyebrow: 'FORM TƯ VẤN / ĐẶT LỊCH DEMO', heading: 'Trải nghiệm trực tiếp cùng kiến trúc sư giải pháp', subtitle: 'Nhập dữ liệu thử nghiệm bất kỳ để kiểm tra luồng tiếp nhận Lead B2B ở chế độ Sandbox.', assurances: ['Bấm chọn gói ở Bảng giá sẽ tự điền đúng gói vào biểu mẫu', 'Không lưu thông tin cá nhân thật và không gửi ra hệ thống ngoài', 'Chuyển đổi tức thì 3 ngôn ngữ Anh – Pháp – Việt không mất trạng thái'], sandboxNotice: 'Sandbox Demo — Không ghi CRM thật và không truyền dữ liệu ra ngoài', formTitle: 'Đăng ký tư vấn / Demo B2B (Thử nghiệm)', nameLabel: 'Họ tên (dữ liệu thử)', namePlaceholder: 'VD: Trần Quốc Huy (Test)', contactLabel: 'Email công việc (dữ liệu thử)', contactPlaceholder: 'VD: huy.test@congty.local', selectLabel: 'Gói dịch vụ quan tâm', selectOptions: ['Enterprise Grid (39,0 trđ/tháng)', 'Growth Team (15,5 trđ/tháng)', 'Global Dedicated (Tùy chỉnh)'], noteLabel: 'Quy mô / Ghi chú (tùy chọn)', notePlaceholder: 'VD: 4 chi nhánh, cổng song ngữ (Test)', submitLabel: 'Xác nhận lịch Demo thử nghiệm' } },
                    'sec-footer': { content: { tagline: 'Mẫu Landing Page SaaS B2B phong cách chuyên nghiệp (LP08 – London Professional) trên thư viện Section BESTSELL V2.', demoDisclaimer: 'Minh bạch Demo: Thương hiệu, bảng giá, chỉ số và Case Study là dữ liệu minh họa P0 (SPEC-GLP-ML-V1.1).', columns: [{ title: 'Nền tảng', links: [{ label: 'Giải pháp', href: '#sec-solutions' }, { label: 'Quy trình', href: '#sec-workflow' }, { label: 'Bảng giá', href: '#sec-pricing' }] }, { title: 'Quản trị', links: [{ label: 'Case Study', href: '#sec-cases' }, { label: 'Hỏi đáp bảo mật', href: '#sec-faq' }, { label: 'Đặt lịch Demo', href: '#glp-form' }] }], copyright: '© 2026 BESTSELL V2 • LP08 London Professional Demo (P0)', contactLine: 'London, UK (Demo) • EN / FR / VI' } }
                }
            }
        }
    };

    global.BestSellGlpDemos = {
        LP01: LP01_VIETNAM_COMMERCE,
        LP03: LP03_SEOUL_MINIMAL,
        LP08: LP08_LONDON_PROFESSIONAL
    };
})(typeof window !== 'undefined' ? window : globalThis);
