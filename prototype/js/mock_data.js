/* ==========================================================================
   BESTSELL V2 - MOCK DATA DEFINITIONS
   Pre-loaded data for 12 Templates, 11 Studio Blocks, 12 Section Categories,
   Landing Pages, and Module Store with strict Sentence case.
   ========================================================================== */

window.BestSellData = {
    // 12 Templates Metadata
    templates: [
        {
            id: 'TPL-01',
            name: 'Green Harvest Farm',
            slug: 'green-harvest',
            category: 'fnb',
            categoryName: 'Nông sản và thực phẩm',
            stage: 'published',
            stageLabel: 'Đã xuất bản v1.2.0',
            desc: 'Dành cho nông sản sạch, giấm nuôi sinh học và thực phẩm OCOP. Đã tích hợp giỏ hàng và đặt sỉ.',
            pagesCount: 6,
            thumb: 'assets/images/tpl_01_green_harvest.jpg',
            tags: ['OCOP 4 sao', 'Thương mại điện tử', 'Landing page']
        },
        {
            id: 'TPL-02',
            name: 'Aurelia Beauty & Spa',
            slug: 'aurelia-spa',
            category: 'beauty',
            categoryName: 'Làm đẹp và spa',
            stage: 'published',
            stageLabel: 'Đã xuất bản v1.1.0',
            desc: 'Dành cho thẩm mỹ viện, viện chăm sóc da cao cấp. Tích hợp đặt lịch hẹn trực tuyến và bán mỹ phẩm.',
            pagesCount: 5,
            thumb: 'assets/images/tpl_02_aurelia_spa.jpg',
            tags: ['Đặt lịch hẹn', 'Mỹ phẩm', 'Liệu trình']
        },
        {
            id: 'TPL-03',
            name: 'TechFlow Cloud SaaS',
            slug: 'techflow-saas',
            category: 'tech',
            categoryName: 'Công nghệ và phần mềm',
            stage: 'published',
            stageLabel: 'Đã xuất bản v2.0.1',
            desc: 'Dành cho công ty phần mềm, ứng dụng B2B và dịch vụ đám mây. Tối ưu tỷ lệ chuyển đổi dùng thử.',
            pagesCount: 7,
            thumb: 'assets/images/tpl_03_techflow_saas.jpg',
            tags: ['Bảng giá định kỳ', 'Tài liệu API', 'Đăng ký dùng thử']
        },
        {
            id: 'TPL-04',
            name: 'Luxe Dental Clinic',
            slug: 'luxe-dental',
            category: 'health',
            categoryName: 'Y tế và phòng khám',
            stage: 'verified',
            stageLabel: 'Đã kiểm định v1.0.0',
            desc: 'Dành cho phòng khám nha khoa thẩm mỹ, cơ sở y tế. Đặt lịch khám và bảng giá minh bạch.',
            pagesCount: 5,
            thumb: 'assets/images/tpl_04_luxe_dental.jpg',
            tags: ['Nha khoa', 'Bác sĩ chuyên khoa', 'Đặt lịch']
        },
        {
            id: 'TPL-05',
            name: 'Artisan Wood Craft',
            slug: 'artisan-wood',
            category: 'furniture',
            categoryName: 'Nội thất và kiến trúc',
            stage: 'built',
            stageLabel: 'Đã dựng demo v0.9.0',
            desc: 'Dành cho xưởng nội thất gỗ tự nhiên, kiến trúc sư. Bộ sưu tập hình ảnh không gian sống cao cấp.',
            pagesCount: 6,
            thumb: 'assets/images/tpl_05_artisan_wood.jpg',
            tags: ['Nội thất gỗ', 'Showroom 3D', 'Dự án thực tế']
        },
        {
            id: 'TPL-06',
            name: 'Vanguard Law Firm',
            slug: 'vanguard-law',
            category: 'services',
            categoryName: 'Dịch vụ và tư vấn',
            stage: 'design',
            stageLabel: 'Đang thiết kế v0.5.0',
            desc: 'Dành cho công ty luật, văn phòng công chứng và tư vấn doanh nghiệp. Tạo dựng uy tín pháp lý vững vàng.',
            pagesCount: 4,
            thumb: 'assets/images/tpl_06_vanguard_law.jpg',
            tags: ['Tư vấn pháp lý', 'Luật sư cộng sự', 'Biểu phí']
        },
        {
            id: 'TPL-07',
            name: 'Urban Move Real Estate',
            slug: 'urban-move',
            category: 'realestate',
            categoryName: 'Bất động sản',
            stage: 'concept',
            stageLabel: 'Ý tưởng ban đầu v0.1.0',
            desc: 'Dành cho sàn giao dịch bất động sản, dự án căn hộ cao cấp và biệt thự nghỉ dưỡng sinh thái.',
            pagesCount: 5,
            thumb: 'assets/images/tpl_07_urban_move.jpg',
            tags: ['Dự án nổi bật', 'Mặt bằng căn hộ', 'VR 360']
        },
        {
            id: 'TPL-08',
            name: 'Nexus Fitness & Gym',
            slug: 'nexus-fitness',
            category: 'health',
            categoryName: 'Thể thao và thể hình',
            stage: 'published',
            stageLabel: 'Đã xuất bản v1.0.4',
            desc: 'Dành cho trung tâm gym, yoga và huấn luyện cá nhân. Đăng ký gói tập và lịch lớp trong tuần.',
            pagesCount: 5,
            thumb: 'assets/images/tpl_08_nexus_fitness.jpg',
            tags: ['Gói tập', 'Lịch học yoga', 'Huấn luyện viên']
        },
        {
            id: 'TPL-09',
            name: 'Solace Cafe & Roastery',
            slug: 'solace-cafe',
            category: 'fnb',
            categoryName: 'Nhà hàng và cà phê',
            stage: 'built',
            stageLabel: 'Đã dựng demo v0.8.2',
            desc: 'Dành cho quán cà phê đặc sản, xưởng rang hạt mộc. Thực đơn đồ uống và đặt bàn trước.',
            pagesCount: 4,
            thumb: 'assets/images/tpl_09_solace_cafe.jpg',
            tags: ['Cà phê mộc', 'Đặt bàn', 'Thực đơn đồ uống']
        },
        {
            id: 'TPL-10',
            name: 'Mastery Academy Online',
            slug: 'mastery-academy',
            category: 'education',
            categoryName: 'Giáo dục và đào tạo',
            stage: 'verified',
            stageLabel: 'Đã kiểm định v1.1.2',
            desc: 'Dành cho trung tâm đào tạo nghề, khóa học trực tuyến và giảng viên độc lập.',
            pagesCount: 6,
            thumb: 'assets/images/tpl_10_mastery_academy.jpg',
            tags: ['Khóa học video', 'Đăng ký học', 'Giảng viên']
        },
        {
            id: 'TPL-11',
            name: 'Moda Chic Fashion Store',
            slug: 'moda-chic',
            category: 'fashion',
            categoryName: 'Thời trang và phụ kiện',
            stage: 'published',
            stageLabel: 'Đã xuất bản v1.3.0',
            desc: 'Dành cho thương hiệu thời trang thiết kế, túi xách và giày dép. Danh mục lookbook sang trọng.',
            pagesCount: 6,
            thumb: 'assets/images/tpl_11_moda_chic.jpg',
            tags: ['Thời trang thiết kế', 'Bộ sưu tập', 'Flash sale']
        },
        {
            id: 'TPL-12',
            name: 'EcoClean Solar Energy',
            slug: 'ecoclean-solar',
            category: 'tech',
            categoryName: 'Năng lượng và môi trường',
            stage: 'design',
            stageLabel: 'Đang thiết kế v0.6.1',
            desc: 'Dành cho nhà thầu điện năng lượng mặt trời dân dụng và công nghiệp. Báo giá lắp đặt nhanh.',
            pagesCount: 5,
            thumb: 'assets/images/tpl_12_ecoclean_solar.jpg',
            tags: ['Điện mặt trời', 'Tính toán tiết kiệm', 'Khảo sát']
        }
    ],

    // 11 Studio Blocks for Green Harvest Farm
    studioBlocks: [
        {
            id: 'block-nav',
            name: 'Header & navigation',
            category: 'Header & điều hướng',
            icon: 'fa-bars',
            heading: 'Green Harvest Farm',
            subtitle: 'Menu chính & hotline đặt hàng nhanh',
            ctaText: 'Nhận mẫu thử',
            bgToken: 'var(--bg-surface)',
            padding: '16px'
        },
        {
            id: 'block-hero',
            name: 'Hero section',
            category: 'Hero giới thiệu',
            icon: 'fa-desktop',
            heading: 'Nông sản sạch từ nông trại sinh học đến bàn ăn gia đình bạn',
            subtitle: 'Cam kết 100% hữu cơ, lên men tự nhiên không hóa chất bảo quản. Đạt chuẩn xuất khẩu sang thị trường Nhật Bản và EU.',
            ctaText: 'Khám phá sản phẩm ngay',
            bgToken: 'var(--bg-surface)',
            padding: '60px'
        },
        {
            id: 'block-brand',
            name: 'Giới thiệu thương hiệu',
            category: 'Thương hiệu & sứ mệnh',
            icon: 'fa-leaf',
            heading: 'Gìn giữ giá trị nông sản bản địa bằng phương pháp chế biến tự nhiên',
            subtitle: 'Khởi đầu từ năm 2018 tại thung lũng Đạ Lạch, Green Harvest Farm theo đuổi triết lý nông nghiệp thuận tự nhiên.',
            ctaText: 'Đọc câu chuyện đầy đủ',
            bgToken: 'var(--bg-subtle)',
            padding: '50px'
        },
        {
            id: 'block-process',
            name: 'Quy trình sản xuất',
            category: 'Quy trình 4 bước',
            icon: 'fa-arrows-spin',
            heading: '4 bước chuẩn mực từ vườn cây đến thành phẩm đạt chuẩn OCOP',
            subtitle: 'Quy trình kiểm soát chất lượng khép kín đảm bảo trọn vẹn dưỡng chất và độ tinh khiết.',
            ctaText: 'Xem hồ sơ kiểm nghiệm',
            bgToken: 'var(--bg-surface)',
            padding: '50px'
        },
        {
            id: 'block-categories',
            name: 'Danh mục sản phẩm',
            category: 'Phân loại nông sản',
            icon: 'fa-border-all',
            heading: 'Các dòng nông sản chế biến tự nhiên đặc trưng',
            subtitle: 'Lựa chọn các sản phẩm phù hợp cho gia đình và quà biếu sức khỏe.',
            ctaText: 'Xem tất cả danh mục',
            bgToken: 'var(--bg-subtle)',
            padding: '45px'
        },
        {
            id: 'block-products',
            name: 'Sản phẩm nổi bật',
            category: 'Thương mại điện tử',
            icon: 'fa-basket-shopping',
            heading: 'Sản phẩm tiêu biểu được khách hàng tin dùng nhất',
            subtitle: 'Tuyển chọn từ những mẻ ủ đạt độ ngấu tuyệt hảo, đóng gói đạt chuẩn vệ sinh thực phẩm.',
            ctaText: 'Thêm vào giỏ hàng',
            bgToken: 'var(--bg-surface)',
            padding: '50px'
        },
        {
            id: 'block-certs',
            name: 'Lợi ích và chứng nhận',
            category: 'Uy tín & chứng chỉ',
            icon: 'fa-award',
            heading: 'Cam kết chất lượng và chứng nhận an toàn thực phẩm',
            subtitle: 'Đạt chứng nhận OCOP 4 sao và tiêu chuẩn VietGAP kiểm định độc lập.',
            ctaText: 'Tra cứu chứng nhận',
            bgToken: 'var(--bg-subtle)',
            padding: '45px'
        },
        {
            id: 'block-testimonials',
            name: 'Đánh giá khách hàng & đối tác',
            category: 'Lời chứng thực',
            icon: 'fa-quote-left',
            heading: 'Khách hàng và đối tác nói gì về Green Harvest Farm?',
            subtitle: 'Được tin dùng bởi hơn 15.000 hộ gia đình và 120 chuỗi nhà hàng, siêu thị thực phẩm sạch.',
            ctaText: 'Xem thêm đánh giá',
            bgToken: 'var(--bg-surface)',
            padding: '50px'
        },
        {
            id: 'block-dealer-form',
            name: 'Form đăng ký đại lý',
            category: 'Biểu mẫu & khách hàng tiềm năng',
            icon: 'fa-file-signature',
            heading: 'Đăng ký trở thành đại lý & nhà phân phối nông sản xanh',
            subtitle: 'Hưởng mức chiết khấu hấp dẫn lên tới 38%, hỗ trợ vật phẩm marketing và mẫu thử miễn phí.',
            ctaText: 'Gửi đăng ký nhận bảng giá sỉ',
            bgToken: 'var(--bg-subtle)',
            padding: '50px'
        },
        {
            id: 'block-cta',
            name: 'Kêu gọi hành động & ưu đãi',
            category: 'Kêu gọi hành động (CTA)',
            icon: 'fa-bullhorn',
            heading: 'Đồng hành cùng nền nông nghiệp sạch và bền vững',
            subtitle: 'Đặt mua dùng thử hôm nay để nhận ưu đãi giảm 15% hoặc liên hệ hotline để được tư vấn.',
            ctaText: 'Đặt hàng trải nghiệm ngay',
            bgToken: 'var(--accent-blue-subtle)',
            padding: '60px'
        },
        {
            id: 'block-footer',
            name: 'Chân trang thông tin',
            category: 'Chân trang & pháp lý',
            icon: 'fa-shoe-prints',
            heading: 'Hợp tác xã Nông nghiệp Sinh thái Green Harvest Farm',
            subtitle: 'Bản quyền website thuộc BestSell V2 Platform.',
            ctaText: 'Liên hệ tư vấn',
            bgToken: 'var(--bg-surface)',
            padding: '40px'
        }
    ],

    // Multi-Landing Page initial mock list
    landingPages: [
        {
            id: 'lp-01',
            name: 'Chiến dịch Tết 2026 - Giỏ quà nông sản sum vầy',
            slug: 'gio-qua-tet-2026',
            type: 'flash_sale',
            typeLabel: 'Flash sale giảm giá',
            layout: 'no_nav',
            layoutLabel: 'Tối ưu CRO (Không Header/Footer)',
            visits: '14,280',
            conversions: '842',
            rate: '5.9%',
            status: 'active',
            statusLabel: 'Đang chạy ads'
        },
        {
            id: 'lp-02',
            name: 'Tuyển đối tác đại lý & nhà phân phối toàn quốc',
            slug: 'tuyen-dai-ly-si',
            type: 'wholesale',
            typeLabel: 'Tuyển đại lý / sỉ',
            layout: 'mini_nav',
            layoutLabel: 'Mini Header (Chỉ Logo & Hotline)',
            visits: '3,150',
            conversions: '186',
            rate: '5.9%',
            status: 'active',
            statusLabel: 'Đang chạy ads'
        },
        {
            id: 'lp-03',
            name: 'Ra mắt dòng giấm táo mèo men mẹ nguyên chất',
            slug: 'giam-tao-meo-men-me',
            type: 'product_launch',
            typeLabel: 'Ra mắt sản phẩm mới',
            layout: 'full_nav',
            layoutLabel: 'Full Navigation (Giữ nguyên menu)',
            visits: '1,890',
            conversions: '94',
            rate: '5.0%',
            status: 'paused',
            statusLabel: 'Tạm dừng'
        }
    ],

    // 8 Independent Website Modules
    modules: [
        {
            key: 'ecommerce',
            name: 'Thương mại điện tử & giỏ hàng',
            icon: 'fa-cart-shopping',
            desc: 'Quản lý sản phẩm, tồn kho, giỏ hàng, cổng thanh toán trực tuyến và tự động tính phí vận chuyển.',
            active: true
        },
        {
            key: 'booking',
            name: 'Đặt lịch hẹn & tư vấn',
            icon: 'fa-calendar-check',
            desc: 'Hệ thống xếp lịch hẹn khám, dịch vụ spa, tư vấn trực tuyến tự động đồng bộ Google Calendar.',
            active: true
        },
        {
            key: 'crm',
            name: 'Thu thập leads & CRM mini',
            icon: 'fa-address-book',
            desc: 'Tự động phân luồng form đăng ký, chấm điểm khách hàng tiềm năng và gửi webhook vào Zalo OA/Telegram.',
            active: true
        },
        {
            key: 'blog',
            name: 'Blog kiến thức & bài viết SEO',
            icon: 'fa-newspaper',
            desc: 'Hệ thống quản lý bài viết chuẩn SEO, tự động tạo mục lục TOC, thẻ meta Open Graph và sitemap XML.',
            active: true
        },
        {
            key: 'courses',
            name: 'Khóa học video & tài liệu số',
            icon: 'fa-graduation-cap',
            desc: 'Cổng bài giảng trực tuyến, phân quyền bài học theo gói thành viên và cấp chứng chỉ hoàn thành.',
            active: false
        },
        {
            key: 'chatbot',
            name: 'Trợ lý AI tư vấn bán hàng',
            icon: 'fa-robot',
            desc: 'Chatbot AI học theo dữ liệu sản phẩm, tự động tư vấn giá và xin số điện thoại khách hàng 24/7.',
            active: false
        },
        {
            key: 'membership',
            name: 'Thành viên & tích lũy điểm',
            icon: 'fa-id-badge',
            desc: 'Cấp thẻ thành viên điện tử, nâng hạng bạc/vàng/kim cương và đổi mã giảm giá mua hàng.',
            active: false
        },
        {
            key: 'events',
            name: 'Sự kiện & bán vé trực tuyến',
            icon: 'fa-ticket',
            desc: 'Quản lý hội thảo, tạo mã vé QR Code check-in tại cổng và gửi thư nhắc lịch qua email.',
            active: false
        }
    ]
};
