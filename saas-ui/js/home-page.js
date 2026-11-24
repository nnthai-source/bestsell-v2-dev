(function () {
'use strict';

        window.renderPublicShell('home');

        const INDUSTRIES = [
            {
                key: 'all',
                label: 'Tất cả tiêu biểu',
                icon: 'fa-border-all',
                subs: [
                    { key: 'all', label: 'Mẫu tiêu biểu' },
                    { key: 'live', label: 'Demo có thể mở' },
                    { key: 'bds', label: 'Nhóm Bất động sản' },
                    { key: 'commerce', label: 'Nhóm Bán hàng & TMĐT' },
                    { key: 'b2b', label: 'Nhóm Doanh nghiệp & IT' }
                ]
            },
            {
                key: 'ecommerce',
                label: 'Thương mại điện tử',
                icon: 'fa-bag-shopping',
                subs: [
                    { key: 'all', label: 'Tất cả TMĐT' },
                    { key: 'organic-food', label: 'Nông sản & Thực phẩm sạch' },
                    { key: 'fashion-retail', label: 'Thời trang & Phụ kiện' },
                    { key: 'gift-specialty', label: 'Quà tặng & Đặc sản' },
                    { key: 'lifestyle-store', label: 'Cửa hàng Flagship / Lifestyle' }
                ]
            },
            {
                key: 'landing-page',
                label: 'Landing page',
                icon: 'fa-bolt',
                subs: [
                    { key: 'all', label: 'Tất cả Landing page' },
                    { key: 'single-product', label: 'Chốt đơn 1 sản phẩm (CRO)' },
                    { key: 'project-launch', label: 'Mở bán dự án / Pre-order' },
                    { key: 'lead-gen', label: 'Thu Lead tư vấn cao cấp' },
                    { key: 'webinar-course', label: 'Đăng ký sự kiện / Khóa học' }
                ]
            },
            {
                key: 'real-estate',
                label: 'Bất động sản',
                icon: 'fa-building',
                subs: [
                    { key: 'all', label: 'Tất cả BĐS (6 mẫu)' },
                    { key: 'condo', label: 'Chung cư / Căn hộ cao tầng' },
                    { key: 'township', label: 'Khu đô thị / Nhà phố – Biệt thự' },
                    { key: 'resort', label: 'Biệt thự biển / Nghỉ dưỡng' },
                    { key: 'shophouse-land', label: 'Shophouse & Đất nền' },
                    { key: 'broker-portal', label: 'Sàn môi giới đa dự án' }
                ]
            },
            {
                key: 'corporate',
                label: 'Website doanh nghiệp',
                icon: 'fa-briefcase',
                subs: [
                    { key: 'all', label: 'Tất cả Doanh nghiệp' },
                    { key: 'logistics-b2b', label: 'Logistics & Vận tải' },
                    { key: 'marine-industrial', label: 'Thiết bị công nghiệp / Hàng hải' },
                    { key: 'office-group', label: 'Tập đoàn & Văn phòng hạng A' },
                    { key: 'consulting', label: 'Tư vấn doanh nghiệp B2B' }
                ]
            },
            {
                key: 'it-tech',
                label: 'Công nghệ thông tin',
                icon: 'fa-microchip',
                subs: [
                    { key: 'all', label: 'Tất cả CNTT' },
                    { key: 'saas-cloud', label: 'Nền tảng SaaS / Cloud API' },
                    { key: 'ai-software', label: 'Phần mềm AI & Tự động hóa' },
                    { key: 'agency-dev', label: 'Công ty gia công phần mềm' }
                ]
            },
            {
                key: 'fnb',
                label: 'Nhà hàng / F&B / Cafe',
                icon: 'fa-utensils',
                subs: [
                    { key: 'all', label: 'Tất cả F&B' },
                    { key: 'fine-dining', label: 'Nhà hàng Fine Dining' },
                    { key: 'specialty-cafe', label: 'Cafe đặc sản & Bakery' },
                    { key: 'skybar-lounge', label: 'Rooftop Sky Bar / Lounge' }
                ]
            },
            {
                key: 'spa-wellness',
                label: 'Spa & Thẩm mỹ',
                icon: 'fa-spa',
                subs: [
                    { key: 'all', label: 'Tất cả Spa & Làm đẹp' },
                    { key: 'thermal-spa', label: 'Spa trị liệu & Khoáng nóng' },
                    { key: 'aesthetic-clinic', label: 'Thẩm mỹ viện cao cấp' },
                    { key: 'wellness-retreat', label: 'Chăm sóc sức khỏe & Giấc ngủ' }
                ]
            },
            {
                key: 'healthcare',
                label: 'Y tế & Phòng khám',
                icon: 'fa-stethoscope',
                subs: [
                    { key: 'all', label: 'Tất cả Y tế' },
                    { key: 'dental', label: 'Phòng khám Nha khoa quốc tế' },
                    { key: 'dermatology', label: 'Da liễu & Thẩm mỹ y khoa' },
                    { key: 'polyclinic', label: 'Phòng khám đa khoa tư nhân' }
                ]
            },
            {
                key: 'education',
                label: 'Giáo dục & Học viện',
                icon: 'fa-graduation-cap',
                subs: [
                    { key: 'all', label: 'Tất cả Giáo dục' },
                    { key: 'intl-school', label: 'Trường quốc tế & Song ngữ' },
                    { key: 'exec-academy', label: 'Học viện đào tạo doanh nghiệp' },
                    { key: 'online-course', label: 'Trung tâm luyện thi / E-Learning' }
                ]
            },
            {
                key: 'hospitality',
                label: 'Du lịch & Khách sạn',
                icon: 'fa-umbrella-beach',
                subs: [
                    { key: 'all', label: 'Tất cả Du lịch' },
                    { key: 'boutique-hotel', label: 'Khách sạn Boutique 5 sao' },
                    { key: 'beach-resort', label: 'Khu nghỉ dưỡng & Villa biển' },
                    { key: 'yacht-tour', label: 'Du thuyền & Tour cao cấp' }
                ]
            },
            // --- 10 MORE INDUSTRIES (expanded via "More") ---
            {
                key: 'interior',
                label: 'Nội thất & Kiến trúc',
                icon: 'fa-couch',
                subs: [
                    { key: 'all', label: 'Tất cả Nội thất' },
                    { key: 'penthouse-design', label: 'Thiết kế Penthouse & Biệt thự' },
                    { key: 'japandi-kitchen', label: 'Nội thất Japandi & Bếp hiện đại' },
                    { key: 'artisan-wood', label: 'Đồ gỗ thủ công cao cấp' }
                ]
            },
            {
                key: 'fashion-beauty',
                label: 'Thời trang & Mỹ phẩm',
                icon: 'fa-shirt',
                subs: [
                    { key: 'all', label: 'Tất cả Thời trang' },
                    { key: 'luxury-boutique', label: 'Showroom Thời trang thiết kế' },
                    { key: 'concept-store', label: 'Concept Store & Phụ kiện' },
                    { key: 'skincare-brand', label: 'Thương hiệu Mỹ phẩm' }
                ]
            },
            {
                key: 'automotive',
                label: 'Ô tô & Xe điện',
                icon: 'fa-car',
                subs: [
                    { key: 'all', label: 'Tất cả Ô tô' },
                    { key: 'ev-showroom', label: 'Showroom xe điện hạng sang' },
                    { key: 'auto-dealer', label: 'Đại lý đặt lịch lái thử' },
                    { key: 'detailing', label: 'Chăm sóc & Độ xe cao cấp' }
                ]
            },
            {
                key: 'agri-organic',
                label: 'Nông sản & Đặc sản',
                icon: 'fa-seedling',
                subs: [
                    { key: 'all', label: 'Tất cả Nông sản' },
                    { key: 'tea-honey', label: 'Trà cao nguyên & Mật ong rừng' },
                    { key: 'organic-farm', label: 'Trang trại hữu cơ bán trực tiếp' },
                    { key: 'export-agri', label: 'Nông sản đóng gói xuất khẩu' }
                ]
            },
            {
                key: 'logistics',
                label: 'Logistics & Hàng hải',
                icon: 'fa-ship',
                subs: [
                    { key: 'all', label: 'Tất cả Logistics' },
                    { key: 'freight', label: 'Vận tải đa phương thức & Kho bãi' },
                    { key: 'marine-sat', label: 'Thiết bị hàng hải & Vệ tinh' },
                    { key: 'customs', label: 'Khai báo hải quan & XNK' }
                ]
            },
            {
                key: 'finance-legal',
                label: 'Luật & Tài chính',
                icon: 'fa-scale-balanced',
                subs: [
                    { key: 'all', label: 'Tất cả Luật & Tài chính' },
                    { key: 'law-firm', label: 'Công ty Luật & Pháp lý doanh nghiệp' },
                    { key: 'wealth-advisory', label: 'Tư vấn đầu tư & Thuế' },
                    { key: 'corporate-audit', label: 'Kiểm toán & Quản trị rủi ro' }
                ]
            },
            {
                key: 'construction-green',
                label: 'Xây dựng & Năng lượng',
                icon: 'fa-solar-panel',
                subs: [
                    { key: 'all', label: 'Tất cả Xây dựng' },
                    { key: 'solar-esg', label: 'Điện mặt trời & Năng lượng xanh' },
                    { key: 'contractor', label: 'Tổng thầu xây dựng cao tầng' },
                    { key: 'urban-infra', label: 'Hạ tầng đô thị & Giao thông' }
                ]
            },
            {
                key: 'fitness',
                label: 'Gym, Yoga & Thể thao',
                icon: 'fa-dumbbell',
                subs: [
                    { key: 'all', label: 'Tất cả Thể hình' },
                    { key: 'fitness-club', label: 'Câu lạc bộ Gym & Recovery' },
                    { key: 'pilates-yoga', label: 'Studio Yoga & Pilates' },
                    { key: 'pt-coaching', label: 'Huấn luyện viên cá nhân (PT)' }
                ]
            },
            {
                key: 'events-studio',
                label: 'Sự kiện & Tiệc cưới',
                icon: 'fa-champagne-glasses',
                subs: [
                    { key: 'all', label: 'Tất cả Sự kiện' },
                    { key: 'resort-wedding', label: 'Tiệc cưới bãi biển / Resort' },
                    { key: 'gala-conference', label: 'Hội nghị doanh nghiệp & Gala' },
                    { key: 'beach-club', label: 'Tổ chức sự kiện ngoài trời' }
                ]
            },
            {
                key: 'artisan-gifts',
                label: 'Thủ công & Quà tặng',
                icon: 'fa-gift',
                subs: [
                    { key: 'all', label: 'Tất cả Quà tặng' },
                    { key: 'corp-gift', label: 'Hộp quà Tết & Quà doanh nghiệp' },
                    { key: 'wood-craft', label: 'Mỹ nghệ gỗ & Decor thủ công' },
                    { key: 'tea-gift', label: 'Set trà & Đặc sản biếu tặng' }
                ]
            }
        ];

        const DEMOS = [
            // --- 8 FEATURED CORE DEMOS (Shown by default on "Tất cả tiêu biểu") ---
            {
                featured: true,
                allGroup: 'commerce',
                industry: 'ecommerce',
                sub: 'organic-food',
                extraIndustries: ['agri-organic'],
                tag: '1. Thương mại điện tử',
                brand: 'Mộc Vị Farm & Pantry',
                badge: 'LIVE DEMO',
                img: 'assets/images/tpl_01_green_harvest.jpg',
                href: 'demos/ecommerce/index.html',
                desc: 'Chọn dung tích, thêm sản phẩm vào giỏ và thử quy trình đặt hàng.'
            },
            {
                featured: true,
                allGroup: 'b2b',
                industry: 'corporate',
                sub: 'logistics-b2b',
                extraIndustries: ['logistics'],
                tag: '2. Website doanh nghiệp',
                brand: 'Việt An Logistics',
                badge: 'LIVE DEMO',
                img: 'assets/images/tpl_06_vanguard_law.jpg',
                href: 'demos/corporate/index.html',
                desc: 'Cổng B2B 6 trang: hồ sơ năng lực, giải pháp vận tải & gửi báo giá RFP.'
            },
            {
                featured: true,
                allGroup: 'commerce',
                industry: 'landing-page',
                sub: 'single-product',
                extraIndustries: ['spa-wellness'],
                tag: '3. Landing bán hàng',
                brand: 'AuraSleep CRO',
                badge: 'LIVE DEMO',
                img: 'assets/images/tpl_02_aurelia_spa.jpg',
                href: 'demos/landing-sales/index.html',
                desc: 'Chọn combo sản phẩm, đếm ngược ưu đãi & form đặt hàng nhanh.'
            },
            {
                featured: true,
                allGroup: 'b2b',
                industry: 'it-tech',
                sub: 'saas-cloud',
                tag: '4. Công nghệ thông tin',
                brand: 'NovaCloud Platform',
                badge: 'LIVE DEMO',
                img: 'assets/images/tpl_03_techflow_saas.jpg',
                href: 'demos/it-tech/index.html',
                desc: 'Tài liệu API tương tác, cam kết SLA, changelog & đặt demo kỹ thuật.'
            },
            {
                featured: true,
                allGroup: 'bds',
                industry: 'real-estate',
                sub: 'condo',
                extraIndustries: ['landing-page'],
                tag: '5. BĐS — Chung cư cao tầng',
                brand: 'The Solaris Residences',
                badge: 'LIVE • VI',
                isLiveServer: true,
                img: 'assets/images/re_en_emerald_marina_hero.jpg',
                href: 'demos/re-master/index.html?project=the-solaris-tower',
                desc: 'Bảng giá 5 cột, so sánh căn, tính trả góp ngân hàng & đặt lịch xem nhà mẫu.'
            },
            {
                featured: true,
                allGroup: 'bds',
                industry: 'real-estate',
                sub: 'township',
                tag: '6. BĐS — Khu đô thị & Biệt thự',
                brand: 'Oakridge Park Estates',
                badge: '',
                isLiveServer: true,
                img: 'assets/images/re_en_oakridge_townhouse_hero.jpg',
                href: null,
                desc: 'Nhà phố vườn & biệt thự sinh thái, quy hoạch tổng thể, tiện ích & Tour video.'
            },
            {
                featured: true,
                allGroup: 'bds',
                industry: 'real-estate',
                sub: 'resort',
                extraIndustries: ['hospitality'],
                tag: '7. BĐS — Biệt thự biển nghỉ dưỡng',
                brand: 'Azure Cliff Oceanfront Villas',
                badge: '',
                isLiveServer: true,
                img: 'assets/images/re_en_azure_cliff_villa_hero.jpg',
                href: null,
                desc: 'Biệt thự hồ bơi vô cực vách đá, trải nghiệm Tour 360° & dòng tiền cho thuê.'
            },
            {
                featured: true,
                allGroup: 'bds',
                industry: 'real-estate',
                sub: 'shophouse-land',
                tag: '8. BĐS — Shophouse & Đất nền',
                brand: 'Harbor Boulevard Shophouses',
                badge: '',
                isLiveServer: true,
                img: 'assets/images/re_en_harbor_shophouse_hero.jpg',
                href: null,
                desc: 'Đại lộ Shophouse thương mại 6 làn xe, giỏ hàng phân lô & pháp lý minh bạch.'
            },
            // --- ADDITIONAL REAL ESTATE LIVE DEMOS ---
            {
                industry: 'real-estate',
                sub: 'condo',
                tag: 'BĐS — Căn hộ bến du thuyền',
                brand: 'The Emerald Marina Residences',
                badge: '',
                isLiveServer: true,
                img: 'assets/images/re_mega_condo_location_skyline.jpg',
                href: null,
                desc: 'Phiên bản quốc tế EN/USD cho tháp căn hộ ven sông kèm Matterport 360°.'
            },
            {
                industry: 'real-estate',
                sub: 'broker-portal',
                tag: 'BĐS — Cổng danh mục đa dự án',
                brand: 'Cổng BĐS Lan Anh Realty (/bds)',
                badge: 'LIVE • PORTAL',
                isLiveServer: true,
                img: 'assets/images/re_mega_shophouse_night_hero.jpg',
                href: 'bds.html',
                desc: 'Trang tổng hợp 100+ dự án của sàn BĐS: tìm kiếm, lọc phân khúc & xem nhanh.'
            },
            // --- CURATED AI-READY TEMPLATES COVERING ALL 20 INDUSTRIES ---
            {
                industry: 'fnb',
                sub: 'fine-dining',
                tag: 'Nhà hàng Fine Dining',
                brand: 'Maison Lumière Fine Dining',
                img: 'assets/images/fnb_mega_fine_dining_hero.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website nhà hàng Fine Dining Á Âu đặt bàn trực tuyến & thực đơn Tasting Menu'),
                desc: 'Thực đơn theo mùa, đặt bàn VIP chọn khung giờ & trưng bày không gian ánh nến.'
            },
            {
                industry: 'fnb',
                sub: 'specialty-cafe',
                tag: 'Cafe đặc sản & Bakery',
                brand: 'Solace Specialty Coffee',
                img: 'assets/images/fnb_pro_artisan_cafe_hero.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website tiệm cà phê đặc sản rang xay & bánh thủ công bán hạt cà phê online'),
                desc: 'Giới thiệu nguồn hạt rang xay, đặt giao hàng nhanh & đăng ký thẻ thành viên.'
            },
            {
                industry: 'fnb',
                sub: 'skybar-lounge',
                tag: 'Rooftop Sky Bar / Lounge',
                brand: 'Onyx Horizon Sky Lounge',
                img: 'assets/images/fnb_ext_rooftop_bar_gallery.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website Rooftop Sky Bar đặt bàn VIP ngắm thành phố về đêm và lịch DJ sự kiện'),
                desc: 'Đặt bàn tầng thượng, danh mục Cocktail signature & lịch biểu diễn cuối tuần.'
            },
            {
                industry: 'spa-wellness',
                sub: 'thermal-spa',
                tag: 'Spa khoáng nóng 5 sao',
                brand: 'Aurelia Thermal Sanctuary',
                img: 'assets/images/spa_pro_luxury_wellness_hero.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website Spa khoáng nóng 5 sao đặt lịch trị liệu chọn kỹ thuật viên và gói thẻ VIP'),
                desc: 'Bảng giá liệu trình trị liệu, đặt lịch hẹn theo khung giờ & voucher quà tặng.'
            },
            {
                industry: 'spa-wellness',
                sub: 'aesthetic-clinic',
                extraIndustries: ['healthcare'],
                tag: 'Thẩm mỹ viện & Da liễu',
                brand: 'Lumière Aesthetic Clinic',
                img: 'assets/images/spa_mega_clinic_hero.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website phòng khám da liễu thẩm mỹ cao cấp đặt lịch bác sĩ và trưng bày công nghệ'),
                desc: 'Hồ sơ bác sĩ chuyên khoa, quy trình chuẩn y khoa & đặt lịch thăm khám 1-1.'
            },
            {
                industry: 'healthcare',
                sub: 'dental',
                tag: 'Nha khoa chuẩn quốc tế',
                brand: 'Luxe International Dental',
                img: 'assets/images/tpl_04_luxe_dental.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website phòng khám nha khoa quốc tế trồng răng Implant niềng răng và đặt lịch khám'),
                desc: 'Bảng giá niềng răng / Implant minh bạch, trả góp 0% & đặt hẹn bác sĩ trực tuyến.'
            },
            {
                industry: 'education',
                sub: 'intl-school',
                tag: 'Trường quốc tế & Song ngữ',
                brand: 'Greenfield International Campus',
                img: 'assets/images/edu_ext_international_campus_hero.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website trường học quốc tế song ngữ đăng ký tham quan khuôn viên và tuyển sinh'),
                desc: 'Chương trình đào tạo chuẩn Cambridge, đăng ký Campus Tour & nộp hồ sơ tuyển sinh.'
            },
            {
                industry: 'education',
                sub: 'exec-academy',
                extraIndustries: ['landing-page'],
                tag: 'Học viện doanh nghiệp',
                brand: 'Mastery Executive Academy',
                img: 'assets/images/tpl_10_mastery_academy.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website học viện đào tạo quản trị doanh nghiệp bán khóa học và đăng ký hội thảo'),
                desc: 'Lộ trình khóa học lãnh đạo, lịch khai giảng & đăng ký giữ suất ưu đãi sớm.'
            },
            {
                industry: 'hospitality',
                sub: 'boutique-hotel',
                tag: 'Khách sạn Boutique 5 sao',
                brand: 'Villa Solis Boutique Hotel',
                img: 'assets/images/travel_ext_boutique_hotel_hero.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website khách sạn Boutique 5 sao phong cách Địa Trung Hải đặt phòng trực tiếp'),
                desc: 'Trưng bày hạng phòng Suite, đặt phòng trực tiếp giá gốc & gói nghỉ dưỡng trọn gói.'
            },
            {
                industry: 'interior',
                sub: 'penthouse-design',
                tag: 'Thiết kế Penthouse & Biệt thự',
                brand: 'Atelier K&M Interior Studio',
                img: 'assets/images/re_en_emerald_interior.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website công ty thiết kế thi công nội thất biệt thự Penthouse nhận dự toán trọn gói'),
                desc: 'Portfolio công trình thực tế, bảng dự toán theo m² & đặt lịch khảo sát miễn phí.'
            },
            {
                industry: 'interior',
                sub: 'artisan-wood',
                extraIndustries: ['artisan-gifts'],
                tag: 'Đồ gỗ thủ công cao cấp',
                brand: 'Mộc Nghệ Artisan Living',
                img: 'assets/images/tpl_05_artisan_wood.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website xưởng nội thất gỗ óc chó thủ công cao cấp trưng bày sản phẩm và đặt đóng theo yêu cầu'),
                desc: 'Bộ sưu tập gỗ tự nhiên, đặt đóng theo kích thước thực tế & chính sách bảo hành.'
            },
            {
                industry: 'fashion-beauty',
                sub: 'luxury-boutique',
                extraIndustries: ['ecommerce'],
                tag: 'Thời trang thiết kế',
                brand: 'Moda Chic Flagship Boutique',
                img: 'assets/images/tpl_11_moda_chic.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website thương hiệu thời trang thiết kế cao cấp Lookbook chọn size và đặt mua online'),
                desc: 'Lookbook theo mùa, chọn size/màu trực quan & giao nhanh toàn quốc.'
            },
            {
                industry: 'fashion-beauty',
                sub: 'concept-store',
                extraIndustries: ['ecommerce'],
                tag: 'Flagship Lifestyle Store',
                brand: 'Kanso Minimal Concept',
                img: 'assets/images/fnb_mega_boutique_store_layout.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website cửa hàng Flagship Lifestyle tối giản bán phụ kiện và mỹ phẩm hữu cơ'),
                desc: 'Trưng bày sản phẩm phong cách tối giản, giỏ hàng tinh gọn & quản lý tồn kho.'
            },
            {
                industry: 'automotive',
                sub: 'ev-showroom',
                tag: 'Showroom Ô tô điện hạng sang',
                brand: 'Veloce Electric Showroom',
                img: 'assets/images/auto_ext_luxury_showroom_hero.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website showroom ô tô điện hạng sang so sánh phiên bản tính trả góp và đặt lịch lái thử'),
                desc: 'So sánh thông số xe, tính lăn bánh & đặt lịch lái thử tại showroom.'
            },
            {
                industry: 'agri-organic',
                sub: 'tea-honey',
                extraIndustries: ['ecommerce', 'artisan-gifts'],
                tag: 'Trà cao nguyên & Mật ong',
                brand: 'Cao Nguyên Ô Long & Mật Rừng',
                img: 'assets/images/fnb_mega_tea_packaging_gallery.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website bán trà Ô Long cao nguyên và mật ong rừng đóng hộp quà cao cấp'),
                desc: 'Truy xuất vùng nguyên liệu, chọn quy cách hũ/hộp & đặt mua trực tiếp.'
            },
            {
                industry: 'logistics',
                sub: 'marine-sat',
                extraIndustries: ['corporate'],
                tag: 'Thiết bị hàng hải & Vệ tinh',
                brand: 'SDVICO Marine & Satellite',
                badge: 'LIVE DEMO',
                img: 'assets/images/demo2_vietan_logistics_port_hero.jpg',
                href: 'demos/sdvico/index.html',
                desc: 'Demo Thiết bị / B2B: 5 dòng thiết bị hàng hải & vệ tinh, tra cứu model, bài viết & form RFQ.'
            },
            {
                industry: 'finance-legal',
                sub: 'law-firm',
                extraIndustries: ['corporate'],
                tag: 'Công ty Luật & Tư vấn',
                brand: 'Vanguard Law & Advisory',
                img: 'assets/images/corp_mega_boardroom_layout.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website công ty luật doanh nghiệp và tư vấn M&A đặt lịch tư vấn luật sư'),
                desc: 'Hồ sơ luật sư đối tác, lĩnh vực tư vấn M&A/BĐS & đặt lịch tư vấn bảo mật.'
            },
            {
                industry: 'corporate',
                sub: 'office-group',
                tag: 'Tập đoàn & Văn phòng xanh',
                brand: 'Verdant Holdings Group',
                img: 'assets/images/corp_pro_smart_office_hero.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website tập đoàn đa ngành báo cáo ESG quan hệ cổ đông và tuyển dụng nhân tài'),
                desc: 'Cổng thông tin tập đoàn, báo cáo phát triển bền vững ESG & trang tuyển dụng.'
            },
            {
                industry: 'construction-green',
                sub: 'solar-esg',
                tag: 'Điện mặt trời & ESG',
                brand: 'EcoClean Solar Energy',
                img: 'assets/images/tpl_12_ecoclean_solar.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website lắp đặt điện năng lượng mặt trời mái nhà tính toán tiết kiệm điện và nhận báo giá'),
                desc: 'Ước tính sản lượng tiết kiệm điện theo tháng, hồ sơ dự án & nhận khảo sát mái.'
            },
            {
                industry: 'construction-green',
                sub: 'contractor',
                tag: 'Tổng thầu xây dựng',
                brand: 'Apex Tower Construction',
                img: 'assets/images/re_pro_construction_progress.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website tổng thầu xây dựng cao tầng năng lực thi công an toàn lao động và dự án tiêu biểu'),
                desc: 'Năng lực thi công cao tầng, chứng chỉ ISO an toàn & danh mục dự án bàn giao.'
            },
            {
                industry: 'fitness',
                sub: 'fitness-club',
                tag: 'Gym & Recovery Club',
                brand: 'Nexus Fitness & Recovery',
                img: 'assets/images/tpl_08_nexus_fitness.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website câu lạc bộ Gym và Yoga đăng ký tập thử 7 ngày lịch lớp nhóm và gói PT'),
                desc: 'Đăng ký tập thử 7 ngày miễn phí, lịch lớp Yoga/HIIT & đội ngũ HLV cá nhân.'
            },
            {
                industry: 'events-studio',
                sub: 'resort-wedding',
                tag: 'Tiệc cưới & Sự kiện Resort',
                brand: 'Solstice Beach Events',
                img: 'assets/images/re_ext_resort_dining_news.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website tổ chức tiệc cưới bãi biển và Gala doanh nghiệp bảng gói dịch vụ và đặt lịch tư vấn'),
                desc: 'Gói tiệc cưới ven biển, bộ ảnh sự kiện thực tế & bảng dự trù ngân sách nhanh.'
            },
            {
                industry: 'artisan-gifts',
                sub: 'corp-gift',
                extraIndustries: ['ecommerce'],
                tag: 'Hộp quà doanh nghiệp',
                brand: 'Hộp Quà Đặc Sản Mộc Vị',
                img: 'assets/images/prod_combo_hop_qua.jpg',
                href: 'builder.html?prompt=' + encodeURIComponent('Website quà tặng doanh nghiệp hộp quà Tết đặc sản in logo và báo giá số lượng lớn'),
                desc: 'Catalog hộp quà theo ngân sách, in logo doanh nghiệp & báo giá chiết khấu sỉ.'
            }
        ];

        let activeIndustry = 'all';
        let activeSubNiche = 'all';
        let showMoreIndustries = false;
        const INITIAL_INDUSTRY_COUNT = 11; // "Tất cả" + first 10 industries before "Xem thêm (More)"

        function selectIndustry(key) {
            activeIndustry = key;
            activeSubNiche = 'all';
            renderDemoFilters();
            renderDemosGrid();
        }

        function selectSubNiche(key) {
            activeSubNiche = key;
            renderSubNicheBar();
            renderDemosGrid();
        }

        function toggleMoreIndustries() {
            showMoreIndustries = !showMoreIndustries;
            renderDemoFilters();
        }

        function renderSubNicheBar() {
            const ind = INDUSTRIES.find(i => i.key === activeIndustry) || INDUSTRIES[0];
            const row = document.getElementById('subNicheFilterRow');
            row.innerHTML = (ind.subs || []).map(s => `
                <button type="button" class="sub-chip ${activeSubNiche === s.key ? 'active' : ''}" data-home-sub="${s.key}">${s.label}</button>
            `).join('');
        }

        function renderDemoFilters() {
            const row = document.getElementById('industryFilterRow');
            const visible = showMoreIndustries ? INDUSTRIES : INDUSTRIES.slice(0, INITIAL_INDUSTRY_COUNT);
            const hiddenCount = Math.max(0, INDUSTRIES.length - INITIAL_INDUSTRY_COUNT);
            row.innerHTML = visible.map(ind => `
                <button type="button" class="ind-chip ${activeIndustry === ind.key ? 'active' : ''}" data-home-ind="${ind.key}">
                    <i class="fa-solid ${ind.icon}"></i>
                    <span>${ind.label}</span>
                </button>
            `).join('') + (hiddenCount > 0 ? `
                <button type="button" class="ind-chip ind-chip-more" id="btnMoreIndustries" data-home-more="1">
                    <i class="fa-solid ${showMoreIndustries ? 'fa-chevron-up' : 'fa-plus'}"></i>
                    <span>${showMoreIndustries ? 'Thu gọn' : `Xem thêm (+${hiddenCount} ngành)`}</span>
                </button>
            ` : '');
            renderSubNicheBar();
        }

        function getFilteredDemos() {
            if (activeIndustry === 'all') {
                const feat = DEMOS.filter(d => d.featured);
                if (activeSubNiche === 'all') return feat;
                if (activeSubNiche === 'live') return DEMOS.filter(d => d.isLiveServer && d.href);
                return feat.filter(d => d.allGroup === activeSubNiche);
            }
            const byInd = DEMOS.filter(d =>
                d.industry === activeIndustry ||
                (Array.isArray(d.extraIndustries) && d.extraIndustries.includes(activeIndustry))
            );
            if (activeSubNiche === 'all') return byInd;
            const exact = byInd.filter(d => d.sub === activeSubNiche);
            if (exact.length) return exact;
            // Fallback smart AI-ready card tailored for the exact sub-niche profession so zero dead ends!
            const indObj = INDUSTRIES.find(i => i.key === activeIndustry);
            const subObj = (indObj?.subs || []).find(s => s.key === activeSubNiche);
            const baseCard = byInd[0] || DEMOS[0];
            return [{
                industry: activeIndustry,
                sub: activeSubNiche,
                tag: `${indObj?.label || ''} • ${subObj?.label || ''}`,
                brand: `Mẫu AI: ${subObj?.label || indObj?.label || 'Doanh nghiệp'}`,
                badge: 'AI 1 PHÚT',
                img: baseCard.img,
                href: 'builder.html?prompt=' + encodeURIComponent(`Website chuyên nghiệp cho nghề ${subObj?.label || ''} thuộc ngành ${indObj?.label || ''} có form đặt lịch và bảng giá`),
                desc: `Khởi tạo ngay giao diện chuẩn chuyển đổi cho phân khúc "${subObj?.label || ''}" trong AI Website Builder.`
            }];
        }

        function renderDemosGrid() {
            const list = getFilteredDemos();
            const indObj = INDUSTRIES.find(i => i.key === activeIndustry) || INDUSTRIES[0];
            const subObj = (indObj.subs || []).find(s => s.key === activeSubNiche);
            const badgeEl = document.getElementById('demoCountBadge');
            if (badgeEl) {
                badgeEl.textContent = activeIndustry === 'all' && activeSubNiche === 'all'
                    ? `${list.length} mẫu tiêu biểu / ${DEMOS.length} mẫu toàn kho`
                    : `${list.length} mẫu khớp bộ lọc`;
            }
            const statusEl = document.getElementById('demoFilterStatus');
            if (statusEl) {
                const isDefault = activeIndustry === 'all' && activeSubNiche === 'all';
                statusEl.innerHTML = isDefault
                    ? `<span><strong>${list.length} mẫu tiêu biểu</strong> · ${list.filter(d => d.href).length} mẫu có thể mở · ${list.filter(d => !d.href).length} mẫu giới thiệu</span>`
                    : `<span>Đang lọc: <strong>${indObj.label}</strong> → <strong>${subObj?.label || 'Tất cả'}</strong> (${list.length} mẫu phù hợp)</span>
                       <button type="button" class="btn btn-secondary btn-xs" data-home-ind="all"><i class="fa-solid fa-rotate-left"></i> Xem mẫu tiêu biểu</button>`;
            }
            document.getElementById('homeDemosGrid').innerHTML = list.map(d => {
                const isLive = Boolean(d.badge && d.badge.startsWith('LIVE'));
                const ctaLabel = d.href?.startsWith('builder.html') ? 'Dựng mẫu này với AI' : 'Mở demo';
                const ctaIcon = d.href?.startsWith('builder.html') ? 'fa-wand-magic-sparkles' : 'fa-arrow-up-right-from-square';
                return `
                    <div class="card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
                        <div>
                            <div style="position:relative;">
                                <img src="${d.img}" alt="${d.brand}" style="width:100%;height:146px;object-fit:cover;display:block;">
                                ${d.badge ? `<span class="pill ${isLive ? 'pill-live' : 'pill-ai'} mono" style="position:absolute;top:10px;right:10px;font-size:0.66rem;background:${isLive ? 'rgba(6,95,70,0.92)' : 'rgba(37,99,235,0.92)'};color:#fff;border:none;">${isLive ? 'Mở được' : d.badge}</span>` : ''}
                            </div>
                            <div style="padding:14px;">
                                <div class="muted-text" style="font-size:0.72rem;font-weight:700;color:var(--primary-accent);margin-bottom:4px;">${d.tag}</div>
                                <h3 class="h3-card" style="font-size:0.94rem;margin-bottom:6px;">${d.brand}</h3>
                                <p class="muted-text" style="font-size:0.78rem;line-height:1.5;margin:0;">${d.desc}</p>
                            </div>
                        </div>
                        <div style="padding:0 14px 14px;">
                            ${d.href ? `<a href="${d.href}" class="btn ${d.isLiveServer ? 'btn-primary' : 'btn-secondary'} btn-sm" style="width:100%;justify-content:center;"><i class="fa-solid ${ctaIcon}"></i> ${ctaLabel}</a>` : '<span class="muted-text" data-i18n="home_demo_unavailable">Chỉ xem giới thiệu · Chưa có demo</span>'}
                        </div>
                    </div>
                `;
            }).join('');
            BestSellI18n.applyTranslations();
        }

        renderDemoFilters();
        renderDemosGrid();

        function launchAiBuilder() {
            const p = document.getElementById('homeAiPrompt').value.trim();
            const q = p ? ('?prompt=' + encodeURIComponent(p)) : '';
            window.location.href = 'builder.html' + q;
        }
    
document.getElementById('homePromptForm')?.addEventListener('submit', function (e) { e.preventDefault(); launchAiBuilder(); });
document.addEventListener('click', function (e) {
  const sub = e.target.closest('[data-home-sub]');
  if (sub) { selectSubNiche(sub.getAttribute('data-home-sub')); return; }
  const ind = e.target.closest('[data-home-ind]');
  if (ind) { selectIndustry(ind.getAttribute('data-home-ind')); return; }
  if (e.target.closest('[data-home-more]')) { toggleMoreIndustries(); }
});
})();
