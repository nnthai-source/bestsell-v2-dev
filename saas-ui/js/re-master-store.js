/* ==========================================================================
   BESTSELL REAL ESTATE MASTER SHOP ENGINE (100+ PROJECTS READY)
   One universal data schema + 4 industry presets + 6 luxury themes + CRM leads
   ========================================================================== */
(function () {
    const KEY_PROJECTS = 'bestsell_re_master_projects_v1';
    const KEY_PUBLISHED = 'bestsell_re_master_published_v1';
    const KEY_LEADS = 'bestsell_re_master_leads_v1';

    const THEMES = {
        'navy-gold': {
            key: 'navy-gold',
            name: 'Navy Hoàng Gia & Vàng Gold',
            primary: '#0f2440',
            primaryMid: '#1a3a63',
            soft: '#eef3f9',
            accent: '#c5963e',
            accentLight: '#f6ecd7',
            cream: '#f8f9fb',
            footerBg: '#091628'
        },
        'emerald-gold': {
            key: 'emerald-gold',
            name: 'Xanh Ngọc & Vàng Đồng (Sinh thái)',
            primary: '#0b3a35',
            primaryMid: '#145850',
            soft: '#edf6f4',
            accent: '#b88c4a',
            accentLight: '#f4e9d6',
            cream: '#f9f7f2',
            footerBg: '#072421'
        },
        'obsidian-champagne': {
            key: 'obsidian-champagne',
            name: 'Đen Obsidian & Champagne (Hạng sang)',
            primary: '#18181b',
            primaryMid: '#2c2c32',
            soft: '#f4f4f5',
            accent: '#b48c50',
            accentLight: '#f5ede0',
            cream: '#faf9f7',
            footerBg: '#0d0d10'
        },
        'terracotta-sand': {
            key: 'terracotta-sand',
            name: 'Nâu Đất & Cát Ấm (Biệt thự vườn)',
            primary: '#3d281f',
            primaryMid: '#593b2e',
            soft: '#f8f2ee',
            accent: '#c27442',
            accentLight: '#f7e6da',
            cream: '#fbf8f5',
            footerBg: '#261812'
        },
        'ocean-teal': {
            key: 'ocean-teal',
            name: 'Xanh Biển & Cam San Hô (Nghỉ dưỡng)',
            primary: '#0c4459',
            primaryMid: '#13627d',
            soft: '#ecf6f9',
            accent: '#d68227',
            accentLight: '#faebd9',
            cream: '#f7fafb',
            footerBg: '#072b38'
        },
        'crimson-gold': {
            key: 'crimson-gold',
            name: 'Đỏ Đô & Vàng Ánh Kim (Shophouse)',
            primary: '#521523',
            primaryMid: '#732033',
            soft: '#f9eff1',
            accent: '#c4973c',
            accentLight: '#f6edd8',
            cream: '#faf8f6',
            footerBg: '#340d16'
        }
    };

    const IMAGE_LIBRARY = [
        { label: 'Biệt thự ven biển & Hồ bơi hoàng hôn', path: 'assets/images/tpl_re_6_hero.jpg' },
        { label: 'Nhà phố vườn & Khu đô thị sinh thái', path: 'assets/images/tpl_re_7_hero.jpg' },
        { label: 'Không gian nội thất nhà mẫu', path: 'assets/images/tpl_05_artisan_wood.jpg' },
        { label: 'Bàn giao nhà & Pháp lý sổ đỏ', path: 'assets/images/tpl_07_urban_move.jpg' },
        { label: 'Tiện ích Clubhouse & Wellness Spa', path: 'assets/images/tpl_02_aurelia_spa.jpg' },
        { label: 'Khu thương mại & Văn phòng', path: 'assets/images/tpl_06_vanguard_law.jpg' },
        { label: 'Hạ tầng xanh & Năng lượng sạch', path: 'assets/images/tpl_12_ecoclean_solar.jpg' }
    ];

    const PRESET_META = {
        condo: {
            key: 'condo',
            label: 'Chung cư / Căn hộ cao tầng',
            icon: 'fa-building',
            desc: 'Tối ưu cho tháp căn hộ: Mặt bằng tầng (1PN/2PN/3PN), hướng view, giỏ căn & tính vay ngân hàng.'
        },
        township: {
            key: 'township',
            label: 'Khu đô thị / Nhà phố – Biệt thự',
            icon: 'fa-city',
            desc: 'Tối ưu cho đại đô thị, nhà phố vườn, shophouse, biệt thự compound, phân khu và tiện ích nội khu.'
        },
        land: {
            key: 'land',
            label: 'Đất nền / Shophouse phân lô',
            icon: 'fa-map-location-dot',
            desc: 'Tối ưu cho đất nền sổ đỏ, quy hoạch 1/500, sơ đồ phân lô, hạ tầng giao thông & tiến độ thi công.'
        },
        resort: {
            key: 'resort',
            label: 'BĐS Nghỉ dưỡng / Villa biển – Condotel',
            icon: 'fa-umbrella-beach',
            desc: 'Tối ưu cho biệt thự biển, condotel, bài toán dòng tiền cho thuê & đơn vị vận hành quốc tế.'
        }
    };

    const SECTION_DEFS = [
        { key: 'heroQuickForm', label: '1. Form nóng ngay màn hình Hero', desc: 'Thu khách nóng ngay 3 giây đầu khi chạy quảng cáo Facebook/Google/Zalo.' },
        { key: 'quickFacts', label: '2. Thông số tổng quan (Quick Facts)', desc: 'Chủ đầu tư, quy mô, mật độ xây dựng, loại hình, pháp lý, bàn giao.' },
        { key: 'location', label: '3. Vị trí & Liên kết vùng (5–10–20 phút)', desc: 'Bản đồ định vị và các điểm kết nối hạ tầng chiến lược.' },
        { key: 'layouts', label: '4. Mặt bằng & Layout tương tác', desc: 'Chuyển tab xem từng loại căn (1PN/2PN/3PN) hoặc từng phân khu.' },
        { key: 'utilities', label: '5. Hệ thống Tiện ích Nội/Ngoại khu', desc: 'Danh sách tiện ích phân nhóm theo tab trực quan.' },
        { key: 'pricing', label: '6. Bảng giá & Giỏ hàng (có bộ lọc)', desc: 'Lọc theo trạng thái mở bán, hiển thị bảng Desktop & thẻ Mobile.' },
        { key: 'loanCalc', label: '7. Chính sách bán hàng & Tính trả góp', desc: 'Công cụ tính lãi vay ngân hàng theo tháng ngay trên trang.' },
        { key: 'legalProgress', label: '8. Pháp lý & Tiến độ xây dựng', desc: 'Hồ sơ pháp lý 1/500, GPXD và nhật ký tiến độ công trường theo quý.' },
        { key: 'galleryNews', label: '9. Nhà mẫu & Tin tức dự án', desc: 'Bài viết cập nhật sự kiện (bấm mở popup đọc chi tiết).' },
        { key: 'leadForm', label: '10. Form đăng ký & Đặt lịch xem nhà mẫu', desc: 'Biểu mẫu chốt khách cuối trang, đổ trực tiếp về Hộp Lead CRM.' }
    ];

    function nowStamp() {
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function slugify(str) {
        return String(str || 'du-an-bds')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd').replace(/Đ/g, 'D')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || 'du-an-' + Date.now();
    }

    function buildPresetProject(presetKey, overrides) {
        const baseContact = {
            hotline: '0819005040',
            hotlineDisplay: '0819 005 040',
            zalo: '0819005040',
            email: 'admin@bestsell.vn',
            workingHours: '08:00 – 21:00 (Hỗ trợ xem nhà mẫu cả T7 & CN)',
            salesOffice: 'Nhà mẫu dự án — TP. Thủ Đức, TP. Hồ Chí Minh'
        };

        const presets = {
            condo: {
                slug: 'the-solaris-tower',
                presetKey: 'condo',
                themeKey: 'navy-gold',
                projectName: 'The Solaris Residences',
                tagline: 'Căn hộ hạng sang chuẩn sống Nhật giữa trung tâm Khu Đông',
                targetDomain: 'solaris.bestsell.vn',
                developer: 'Solaris Land & Đối tác vận hành quốc tế',
                legalSummary: 'Sổ hồng lâu dài (VN) • 50 năm (Nước ngoài)',
                contact: Object.assign({}, baseContact),
                sections: {
                    heroQuickForm: true, quickFacts: true, location: true, layouts: true,
                    utilities: true, pricing: true, loanCalc: true, legalProgress: true,
                    galleryNews: true, leadForm: true
                },
                hero: {
                    eyebrow: 'Mở bán Đợt 1 • Thanh toán chỉ 20% đến khi nhận nhà',
                    title: 'THE SOLARIS RESIDENCES – Biểu tượng sống cao tầng ven công viên trung tâm',
                    subtitle: 'Tổ hợp 2 tháp căn hộ 38 tầng chuẩn hạng A với hồ bơi tràn bờ tầng không, công viên nội khu 2,5 ha và hỗ trợ lãi suất 0% trong 24 tháng.',
                    coverImage: 'assets/images/tpl_re_6_hero.jpg',
                    ctaPrimary: 'Nhận bảng giá & Giỏ căn đẹp',
                    ctaSecondary: 'Chat Zalo nhận mặt bằng PDF'
                },
                quickFacts: [
                    { label: 'Chủ đầu tư', value: 'Solaris Land' },
                    { label: 'Quy mô', value: '2 Tháp • 38 Tầng • 1.120 Căn' },
                    { label: 'Mật độ xây dựng', value: '28,5% (71% mảng xanh)' },
                    { label: 'Loại hình căn hộ', value: 'Studio • 1PN+ • 2PN • 3PN • Penthouse' },
                    { label: 'Pháp lý sở hữu', value: 'Sổ hồng lâu dài (GPXD đầy đủ)' },
                    { label: 'Dự kiến bàn giao', value: 'Quý IV/2027 (Hoàn thiện cao cấp)' }
                ],
                location: {
                    heading: 'Tâm điểm kết nối Metro & Đại lộ Đông – Tây',
                    desc: 'Tọa lạc ngay trục giao thương chiến lược, cư dân The Solaris chỉ mất vài phút tiếp cận tuyến Metro, khu công nghệ cao, hệ thống trường quốc tế và trung tâm tài chính.',
                    address: 'Đại lộ Mai Chí Thọ, TP. Thủ Đức, TP. Hồ Chí Minh',
                    mapImage: 'assets/images/tpl_07_urban_move.jpg',
                    connections: [
                        { time: '03 phút', place: 'Ga Metro, Công viên trung tâm & Chuỗi trường quốc tế' },
                        { time: '08 phút', place: 'Trung tâm tài chính Thủ Thiêm & Bệnh viện quốc tế' },
                        { time: '15 phút', place: 'Quận 1 trung tâm, Đại lộ Võ Văn Kiệt & Cao tốc Long Thành' },
                        { time: '25 phút', place: 'Sân bay Quốc tế Tân Sơn Nhất / Kết nối Vành đai 3' }
                    ]
                },
                layouts: [
                    {
                        key: '1pn',
                        label: 'Căn hộ 1PN+ (52 m²)',
                        title: 'Layout 1PN+ Đa Năng – Tối ưu gia đình trẻ & cho thuê',
                        specs: 'Diện tích tim tường: 52,4 m² • Thông thủy: 48,1 m² • Ban công kính tràn viền',
                        desc: 'Thiết kế không góc chết với không gian "+1" dễ dàng bố trí phòng làm việc hoặc phòng ngủ phụ, bếp mở kết nối logia thoáng khí tự nhiên.',
                        image: 'assets/images/tpl_05_artisan_wood.jpg'
                    },
                    {
                        key: '2pn',
                        label: 'Căn hộ 2PN – 2WC (74 m²)',
                        title: 'Layout 2PN Căn Góc – 2 mặt thoáng đón gió sông',
                        specs: 'Diện tích tim tường: 74,2 m² • Thông thủy: 68,5 m² • 2 Phòng ngủ tách biệt',
                        desc: 'Dòng sản phẩm bán chạy nhất dự án: phòng khách rộng nối liền ban công ngắm công viên, phòng ngủ Master có bồn tắm đứng và tủ âm tường chuẩn châu Âu.',
                        image: 'assets/images/tpl_re_6_hero.jpg'
                    },
                    {
                        key: '3pn',
                        label: 'Căn hộ 3PN Dual-Key (108 m²)',
                        title: 'Layout 3PN Hạng Sang – View Panorama 270 độ',
                        specs: 'Diện tích tim tường: 108,6 m² • Thông thủy: 99,8 m² • Thang máy riêng bán phần',
                        desc: 'Không gian dành cho gia đình đa thế hệ với sảnh đệm riêng tư, bếp ướt/bếp khô tách biệt và tầm nhìn trực diện sông không bị chắn.',
                        image: 'assets/images/tpl_re_7_hero.jpg'
                    }
                ],
                utilityGroups: [
                    {
                        key: 'sky',
                        label: 'Tiện ích Tầng Không & Hồ Bơi',
                        items: ['Hồ bơi vô cực nước mặn dài 50m tầng 5', 'Sky Lounge & Đài ngắm hoàng hôn tầng 38', 'Vườn thiền Nhật Bản & Đường dạo bộ trên cao', 'Phòng Gym Technogym & Yoga Studio hướng công viên']
                    },
                    {
                        key: 'family',
                        label: 'Giáo dục – Gia đình – Thương mại',
                        items: ['Khối đế thương mại 3 tầng (Siêu thị, F&B, Ngân hàng)', 'Trường mầm non song ngữ chuẩn quốc tế nội khu', 'Khu vui chơi trẻ em trong nhà & ngoài trời KidZone', 'Sảnh đón 5 sao chuẩn khách sạn & An ninh 3 lớp FaceID']
                    }
                ],
                pricingNotice: 'Khung giá tham chiếu đợt mở bán đầu tiên (chưa trừ chiết khấu thanh toán nhanh đến 9%). Chọn từng dòng để tính trả góp hoặc nhận bảng hàng chi tiết.',
                pricing: [
                    { id: 'SL-01', group: 'Tháp A – Solaris East', name: 'Căn hộ Studio thông minh', area: '36 m²', structure: '1 WC • Ban công thoáng', priceDisplay: '2,35 – 2,65 tỷ', priceBillion: 2.45, status: 'Đang mở bán', policy: 'Chiết khấu 6% • Hỗ trợ vay 70% lãi 0%/24 tháng', visible: true },
                    { id: 'SL-02', group: 'Tháp A – Solaris East', name: 'Căn hộ 1PN+ Đa năng', area: '52 m²', structure: '1PN+ • 1 WC • Logia riêng', priceDisplay: '3,25 – 3,65 tỷ', priceBillion: 3.4, status: 'Đang mở bán', policy: 'Thanh toán chỉ 1%/tháng • Tặng gói SmartHome', visible: true },
                    { id: 'SL-03', group: 'Tháp B – Solaris West', name: 'Căn hộ 2PN – 2WC Căn góc', area: '74 m²', structure: '2PN • 2 WC • View công viên', priceDisplay: '4,65 – 5,20 tỷ', priceBillion: 4.85, status: 'Giữ chỗ ưu tiên', policy: 'Ân hạn nợ gốc 24 tháng • Miễn phí QL 2 năm', visible: true },
                    { id: 'SL-04', group: 'Tháp B – Solaris West', name: 'Căn hộ 3PN Panorama', area: '108 m²', structure: '3PN • 2 WC • View sông', priceDisplay: '7,20 – 8,10 tỷ', priceBillion: 7.5, status: 'Quỹ căn ngoại giao', policy: 'Tặng suất đậu ô tô định danh • Chiết khấu đến 9%', visible: true }
                ],
                salesPolicy: {
                    highlights: [
                        'Thanh toán đợt 1 chỉ 10% ký thỏa thuận — tổng 20% đến khi ký HĐMB.',
                        'Ngân hàng Vietcombank / Techcombank hỗ trợ vay tối đa 70% giá trị căn hộ.',
                        'Hỗ trợ lãi suất 0% & ân hạn nợ gốc lên đến 24 tháng kể từ ngày giải ngân.',
                        'Chiết khấu thanh toán chuẩn 4%, thanh toán nhanh 95% chiết khấu tới 9%.'
                    ],
                    defaultLoanPercent: 70,
                    defaultRate: 8.5,
                    defaultYears: 20
                },
                legalProgress: [
                    { stage: 'Pháp lý hoàn chỉnh', time: 'Đã hoàn tất', detail: 'Quyết định quy hoạch chi tiết 1/500, Giấy phép xây dựng phần thân và Văn bản bảo lãnh ngân hàng.' },
                    { stage: 'Thi công phần móng & hầm', time: 'Quý II/2026', detail: 'Hoàn thành 2 tầng hầm thông toàn khu, đủ điều kiện ký Hợp đồng mua bán theo quy định.' },
                    { stage: 'Cất nóc 2 tháp căn hộ', time: 'Quý I/2027', detail: 'Hoàn thiện kết cấu tầng 38 và lắp đặt kính Low-E cách âm cách nhiệt toàn mặt ngoài.' },
                    { stage: 'Bàn giao & Cấp sổ hồng', time: 'Quý IV/2027', detail: 'Nghiệm thu PCCC, bàn giao căn hộ hoàn thiện nội thất liền tường và làm thủ tục cấp sổ hồng.' }
                ],
                news: [
                    {
                        title: 'Chính thức khai trương Nhà mẫu The Solaris chuẩn bàn giao châu Âu',
                        date: '15/11/2026',
                        image: 'assets/images/tpl_02_aurelia_spa.jpg',
                        summary: 'Khách hàng tham quan trực tiếp căn hộ mẫu 1PN+, 2PN và nhận quà ưu đãi booking đợt 1.',
                        content: 'Khu nhà mẫu The Solaris Residences chính thức mở cửa đón khách tham quan tất cả các ngày trong tuần. Toàn bộ danh mục vật liệu bàn giao gồm khóa từ thông minh 4 chức năng, thiết bị bếp nhập khẩu châu Âu, kính Low-E 2 lớp chống ồn và hệ điều hòa âm trần được trưng bày nguyên bản để khách hàng kiểm chứng chất lượng thực tế trước khi quyết định.'
                    },
                    {
                        title: 'Phân tích bài toán dòng tiền mua căn hộ 2PN với vốn tự có từ 950 triệu',
                        date: '08/11/2026',
                        image: 'assets/images/tpl_06_vanguard_law.jpg',
                        summary: 'Lộ trình thanh toán giãn và gói ân hạn nợ gốc 24 tháng giúp giảm áp lực tài chính tối đa.',
                        content: 'Nhờ chính sách hỗ trợ vay 70% và miễn lãi 24 tháng, khách hàng mua căn hộ 2PN trị giá 4,8 tỷ chỉ cần chuẩn bị khoảng 20% – 30% vốn tự có ban đầu. Trong suốt giai đoạn xây dựng cho đến khi nhận nhà, người mua không phát sinh chi phí trả lãi ngân hàng, tối ưu an toàn cho cả nhu cầu ở thực lẫn đầu tư cho thuê.'
                    },
                    {
                        title: 'Hạ tầng Khu Đông bứt tốc: Động lực tăng giá bền vững cho căn hộ gần Metro',
                        date: '01/11/2026',
                        image: 'assets/images/tpl_12_ecoclean_solar.jpg',
                        summary: 'Loạt trục giao thông trọng điểm và nút giao thông minh rút ngắn thời gian về trung tâm.',
                        content: 'Thống kê thị trường cho thấy các dự án căn hộ nằm trong bán kính 5–10 phút kết nối ga Metro và các trục vành đai luôn duy trì thanh khoản và hiệu suất cho thuê vượt trội 15–20% so với mặt bằng chung khu vực.'
                    }
                ]
            },

            township: {
                slug: 'emerald-river-township',
                presetKey: 'township',
                themeKey: 'emerald-gold',
                projectName: 'Emerald River Township',
                tagline: 'Khu đô thị sinh thái ven sông 120 ha – Nhà phố, Shophouse & Biệt thự',
                targetDomain: 'emeraldriver.bestsell.vn',
                developer: 'Emerald Group & Đối tác Quy hoạch Nhật Bản',
                legalSummary: 'Sổ hồng từng căn sở hữu lâu dài',
                contact: Object.assign({}, baseContact, { salesOffice: 'Đại lộ ven sông, Khu đô thị Emerald River, Đồng Nai' }),
                sections: {
                    heroQuickForm: true, quickFacts: true, location: true, layouts: true,
                    utilities: true, pricing: true, loanCalc: true, legalProgress: true,
                    galleryNews: true, leadForm: true
                },
                hero: {
                    eyebrow: 'Khu đô thị tích hợp 120 ha • 3,8 km mặt tiền sông tự nhiên',
                    title: 'EMERALD RIVER – Đô thị ven sông chuẩn sống sinh thái cho cộng đồng tinh hoa',
                    subtitle: 'Quy hoạch đồng bộ nhà phố vườn, shophouse đại lộ và biệt thự compound ven sông với hơn 25 ha công viên mặt nước, trường học và clubhouse tiêu chuẩn quốc tế.',
                    coverImage: 'assets/images/tpl_re_6_hero.jpg',
                    ctaPrimary: 'Đăng ký nhận bảng giá phân khu',
                    ctaSecondary: 'Nhắn Zalo xem nhà mẫu'
                },
                quickFacts: [
                    { label: 'Chủ đầu tư', value: 'Emerald Group & Nhật Bản' },
                    { label: 'Tổng quy mô', value: '120 ha • 3,8 km bờ sông' },
                    { label: 'Mảng xanh & mặt nước', value: '25,4 ha công viên & kênh đào' },
                    { label: 'Sản phẩm chủ lực', value: 'Nhà phố • Shophouse • Biệt thự' },
                    { label: 'Pháp lý dự án', value: '1/500 & Sổ hồng từng căn lâu dài' },
                    { label: 'Trạng thái', value: 'Đã bàn giao GĐ1 • Mở bán GĐ2' }
                ],
                location: {
                    heading: 'Cửa ngõ giao thương kết nối TP.HCM & Sân bay Long Thành',
                    desc: 'Nằm ngay trục đường lớn kết nối trực tiếp cao tốc và tuyến Vành đai 3, đón trọn dòng giãn dân tri thức về khu đô thị sinh thái ven sông.',
                    address: 'Đường Hương Lộ Ven Sông, Biên Hòa – Khu Đông TP.HCM',
                    mapImage: 'assets/images/tpl_re_7_hero.jpg',
                    connections: [
                        { time: '05 phút', place: 'Khu đô thị vệ tinh, bến du thuyền & trường liên cấp' },
                        { time: '15 phút', place: 'TP. Thủ Đức, Khu Công nghệ cao & Tuyến Metro mở rộng' },
                        { time: '25 phút', place: 'Sân bay Quốc tế Long Thành qua cao tốc' },
                        { time: '35 phút', place: 'Trung tâm Quận 1 TP.HCM qua nút giao An Phú' }
                    ]
                },
                layouts: [
                    {
                        key: 'townhouse',
                        label: 'Nhà phố vườn (6×19m)',
                        title: 'Nhà phố liên kế vườn 1 trệt 2 lầu – Sân trước đậu ô tô',
                        specs: 'Đất: 114 m² (6×19m) • Sàn XD: 198 m² • 3–4 Phòng ngủ',
                        desc: 'Thiết kế mái thoáng phong cách Nhật, có sân vườn sau đón nắng gió tự nhiên và khoảng lùi rộng rãi cho 2 ô tô gia đình.',
                        image: 'assets/images/tpl_re_6_hero.jpg'
                    },
                    {
                        key: 'shophouse',
                        label: 'Shophouse Đại lộ (6×20m)',
                        title: 'Nhà phố thương mại 2 mặt tiền đại lộ 30m',
                        specs: 'Đất: 120 m² (6×20m) • Sàn XD: 245 m² • Tầng trệt trần cao 4,2m',
                        desc: 'Vừa kinh doanh café/showroom/văn phòng ở tầng trệt vừa an cư biệt lập các tầng trên nhờ lối đi kỹ thuật riêng.',
                        image: 'assets/images/tpl_06_vanguard_law.jpg'
                    },
                    {
                        key: 'villa',
                        label: 'Biệt thự ven sông (10×22m)',
                        title: 'Biệt thự song lập & đơn lập Compound an ninh 24/7',
                        specs: 'Đất: 220 m² • Sàn XD: 310 m² • Sân vườn 3 mặt & Hồ bơi riêng',
                        desc: 'Tách biệt hoàn toàn trong phân khu khép kín ven công viên bờ sông, tầm nhìn sông khoáng đạt và đặc quyền clubhouse riêng.',
                        image: 'assets/images/tpl_re_7_hero.jpg'
                    }
                ],
                utilityGroups: [
                    {
                        key: 'eco',
                        label: 'Công viên & Thể thao ven sông',
                        items: ['Công viên bờ sông dài 3,8 km & Bến kayak', 'Clubhouse 3.500 m²: hồ bơi resort, gym, sauna', 'Sân tennis, pickleball & đường chạy bộ nội khu', 'Quảng trường nhạc nước & vườn BBQ cuối tuần']
                    },
                    {
                        key: 'urban',
                        label: 'Giáo dục – Y tế – Thương mại',
                        items: ['Hệ thống trường liên cấp từ Mầm non đến THPT (6 ha)', 'Phòng khám đa khoa quốc tế nội khu', 'Đại lộ shophouse thương mại & siêu thị tiện lợi', 'An ninh đa lớp kiểm soát biển số & camera 24/7']
                    }
                ],
                pricingNotice: 'Khung giá tham chiếu trực tiếp từ Chủ đầu tư theo đợt mở bán phân khu mới. Hỗ trợ xem nhà thực tế các phân khu đã bàn giao.',
                pricing: [
                    { id: 'EM-01', group: 'Phân khu The Park', name: 'Nhà phố liên kế vườn', area: '6×19m (114 m²)', structure: '1 trệt 2 lầu • 3–4 PN', priceDisplay: '6,8 – 7,9 tỷ', priceBillion: 7.2, status: 'Đang mở bán', policy: 'Thanh toán giãn 24 tháng • Hỗ trợ lãi 0%/18 tháng', visible: true },
                    { id: 'EM-02', group: 'Phân khu The Avenue', name: 'Shophouse Đại lộ 30m', area: '6×20m (120 m²)', structure: '1 trệt 3 lầu • 2 mặt tiền', priceDisplay: '9,5 – 11,2 tỷ', priceBillion: 10.2, status: 'Đang mở bán', policy: 'Cam kết hỗ trợ cho thuê 24 tháng • Chiết khấu 7%', visible: true },
                    { id: 'EM-03', group: 'Phân khu Riverside', name: 'Biệt thự Song lập Compound', area: '8×20m (160 m²)', structure: '1 trệt 2 lầu • Sân vườn', priceDisplay: '11,8 – 13,5 tỷ', priceBillion: 12.5, status: 'Giữ chỗ ưu tiên', policy: 'Tặng gói cảnh quan sân vườn 300 triệu', visible: true },
                    { id: 'EM-04', group: 'Phân khu Riverside', name: 'Biệt thự Đơn lập mặt sông', area: '10×22m (220 m²)', structure: '1 trệt 2 lầu • View sông', priceDisplay: '18,5 – 22,0 tỷ', priceBillion: 19.5, status: 'Quỹ căn ngoại giao', policy: 'Thanh toán đặc biệt • Nhận nhà hoàn thiện mặt ngoài', visible: true }
                ],
                salesPolicy: {
                    highlights: [
                        'Lịch thanh toán giãn chỉ 5% mỗi quý cho đến thời điểm nhận bàn giao nhà.',
                        'Hỗ trợ vay ngân hàng tối đa 65–70% giá trị sản phẩm, miễn lãi 18–24 tháng.',
                        'Ưu đãi khách hàng mua sỉ hoặc cư dân giới thiệu thêm từ 1% – 2%.'
                    ],
                    defaultLoanPercent: 65,
                    defaultRate: 8.5,
                    defaultYears: 20
                },
                legalProgress: [
                    { stage: 'Quy hoạch 1/500 & Sổ đất', time: 'Hoàn tất', detail: 'Phê duyệt 1/500 toàn khu 120 ha, đã hoàn thành nghĩa vụ tài chính đất.' },
                    { stage: 'Giai đoạn 1 đã bàn giao', time: 'Đang vận hành', detail: 'Hơn 450 hộ gia đình đã nhận nhà, vận hành clubhouse và tuyến bus nội khu.' },
                    { stage: 'Hạ tầng Giai đoạn 2', time: 'Quý IV/2026', detail: 'Hoàn thiện 100% hạ tầng đường nhựa, điện âm, công viên ven sông phân khu mới.' }
                ],
                news: [
                    {
                        title: 'Hơn 450 cư dân giai đoạn 1 chính thức về an cư tại Emerald River',
                        date: '12/11/2026',
                        image: 'assets/images/tpl_re_6_hero.jpg',
                        summary: 'Nhịp sống sôi động với chuỗi tiện ích clubhouse, hồ bơi và công viên ven sông đã vận hành.',
                        content: 'Sự hiện diện của cộng đồng cư dân thực là minh chứng rõ nhất cho chất lượng quy hoạch và khả năng giữ giá của đại đô thị Emerald River. Khách hàng có thể đặt lịch xe tham quan thực tế nhà bàn giao vào tất cả các ngày cuối tuần.'
                    },
                    {
                        title: 'Mở bán quỹ căn góc công viên phân khu The Park với lịch thanh toán giãn 24 tháng',
                        date: '05/11/2026',
                        image: 'assets/images/tpl_re_7_hero.jpg',
                        summary: 'Số lượng giới hạn 36 căn nhà phố vườn mặt tiền công viên trung tâm.',
                        content: 'Đợt mở bán mới tập trung các sản phẩm diện tích 6×19m liền kề cụm trường học và công viên trung tâm, phù hợp gia đình muốn chuyển đổi sang không gian sống xanh.'
                    }
                ]
            },

            land: {
                slug: 'golden-gate-boulevard',
                presetKey: 'land',
                themeKey: 'crimson-gold',
                projectName: 'Golden Gate Boulevard',
                tagline: 'Đất nền Sổ đỏ từng nền & Shophouse trục thương mại 36m',
                targetDomain: 'goldengate.bestsell.vn',
                developer: 'Golden Gate Infrastructure JSC',
                legalSummary: 'Sổ đỏ riêng từng nền – Công chứng sang tên ngay',
                contact: Object.assign({}, baseContact, { salesOffice: 'Trục Quốc lộ mở rộng, Khu công nghiệp & Đô thị mới' }),
                sections: {
                    heroQuickForm: true, quickFacts: true, location: true, layouts: true,
                    utilities: true, pricing: true, loanCalc: true, legalProgress: true,
                    galleryNews: false, leadForm: true
                },
                hero: {
                    eyebrow: 'Pháp lý sạch 100% • Đã có Sổ đỏ riêng từng nền • Hạ tầng điện âm',
                    title: 'GOLDEN GATE BOULEVARD – Đất nền trung tâm thương mại đón đầu hạ tầng',
                    subtitle: 'Sở hữu ngay nền đất thổ cư 100% mặt tiền đại lộ 36m, xây dựng tự do, hạ tầng hoàn thiện thực tế 100% và công chứng sang tên trong 7 ngày.',
                    coverImage: 'assets/images/tpl_07_urban_move.jpg',
                    ctaPrimary: 'Nhận sơ đồ phân lô & Bảng giá F0',
                    ctaSecondary: 'Nhắn Zalo xem sổ đỏ mẫu'
                },
                quickFacts: [
                    { label: 'Pháp lý nền', value: 'Sổ đỏ riêng từng nền (Thổ cư 100%)' },
                    { label: 'Quy mô dự án', value: '18,5 ha • 420 nền & shophouse' },
                    { label: 'Lộ giới đường', value: 'Trục chính 36m • Nội khu 13m–16m' },
                    { label: 'Hạ tầng kỹ thuật', value: 'Điện âm • Nước máy • Vỉa hè đá granite' },
                    { label: 'Diện tích phân lô', value: '80 m² – 100 m² – 120 m² – Lô góc' },
                    { label: 'Bàn giao nền', value: 'Nhận nền xây dựng ngay' }
                ],
                location: {
                    heading: 'Mặt tiền trục kết nối Khu công nghiệp & Nút giao Cao tốc',
                    desc: 'Nằm ngay lõi đô thị dịch vụ phục vụ hơn 60.000 chuyên gia và cư dân hiện hữu, khai thác kinh doanh hoặc cho thuê ngay.',
                    address: 'Mặt tiền Đại lộ Thương mại 36m, Trung tâm hành chính mới',
                    mapImage: 'assets/images/tpl_12_ecoclean_solar.jpg',
                    connections: [
                        { time: '02 phút', place: 'Chợ trung tâm, UBND & Cụm ngân hàng' },
                        { time: '05 phút', place: 'Cổng Khu công nghiệp công nghệ cao & Bệnh viện đa khoa' },
                        { time: '10 phút', place: 'Nút giao cao tốc liên vùng & Trung tâm thương mại' }
                    ]
                },
                layouts: [
                    {
                        key: 'lk',
                        label: 'Phân khu A – Nền Liên kế (5×18m)',
                        title: 'Nền liên kế chuẩn 90 m² – Đường nhựa 13m vỉa hè cây xanh',
                        specs: 'Diện tích: 90 m² (5×18m) • Thổ cư 100% • Xây dựng tự do',
                        desc: 'Phù hợp khách hàng mua tích sản an toàn hoặc xây nhà phố ở thực gần trường học và công viên trung tâm.',
                        image: 'assets/images/tpl_07_urban_move.jpg'
                    },
                    {
                        key: 'shop',
                        label: 'Phân khu B – Trục Shophouse 36m',
                        title: 'Nền mặt tiền Đại lộ 36m (5×22m & Lô góc 2 mặt tiền)',
                        specs: 'Diện tích: 110 – 145 m² • Hành lang thương mại rộng 6m',
                        desc: 'Vị trí đắc địa bậc nhất dự án để mở showroom, văn phòng, café chuỗi hoặc khai thác cho thuê mặt bằng dài hạn.',
                        image: 'assets/images/tpl_06_vanguard_law.jpg'
                    }
                ],
                utilityGroups: [
                    {
                        key: 'infra',
                        label: 'Hạ tầng hoàn thiện 100%',
                        items: ['Đường nhựa nóng 13m – 36m đã hoàn thành thực tế', 'Hệ thống điện âm, chiếu sáng LED & nước thủy cục', 'Công viên cây xanh trung tâm 1,2 ha & sân thể thao', 'Cổng chào đại lộ & vỉa hè lát đá đồng bộ']
                    }
                ],
                pricingNotice: 'Bảng giá F0 trực tiếp từ chủ đầu tư theo từng vị trí block. Cam kết giữ đúng giá niêm yết và hỗ trợ kiểm tra quy hoạch/sổ gốc tại văn phòng.',
                pricing: [
                    { id: 'GG-01', group: 'Block A – Nội khu 13m', name: 'Đất nền Liên kế 5×16m', area: '80 m²', structure: 'Thổ cư 100% • Sổ sẵn', priceDisplay: '1,65 – 1,85 tỷ', priceBillion: 1.75, status: 'Đang mở bán', policy: 'Công chứng ngay • Chiết khấu 5% thanh toán nhanh', visible: true },
                    { id: 'GG-02', group: 'Block B – Đối diện công viên', name: 'Đất nền Công viên 5×20m', area: '100 m²', structure: 'Thổ cư 100% • Sổ sẵn', priceDisplay: '2,15 – 2,40 tỷ', priceBillion: 2.25, status: 'Đang mở bán', policy: 'Ngân hàng hỗ trợ vay 65% trên sổ đỏ', visible: true },
                    { id: 'GG-03', group: 'Block C – Đại lộ 36m', name: 'Nền Shophouse Đại lộ / Lô góc', area: '110 – 140 m²', structure: 'Kinh doanh 2 mặt tiền', priceDisplay: '3,20 – 4,10 tỷ', priceBillion: 3.5, status: 'Quỹ căn ngoại giao', policy: 'Tặng 5 chỉ vàng SJC khi giao dịch trong tuần', visible: true }
                ],
                salesPolicy: {
                    highlights: [
                        'Đã có sổ đỏ riêng từng nền — khách hàng kiểm tra sổ gốc trước khi đặt cọc.',
                        'Hỗ trợ vay ngân hàng trực tiếp bằng sổ đỏ lên đến 65% giá trị lô đất.',
                        'Chiết khấu ngay 5% cho khách thanh toán công chứng trong 15 ngày.'
                    ],
                    defaultLoanPercent: 60,
                    defaultRate: 9.0,
                    defaultYears: 15
                },
                legalProgress: [
                    { stage: 'Phê duyệt 1/500 & Nghiệm thu hạ tầng', time: 'Đã xong', detail: 'Hoàn thiện 100% mặt đường nhựa, điện âm, cống thoát nước và cây xanh.' },
                    { stage: 'Ra sổ đỏ riêng từng nền', time: 'Sẵn sàng công chứng', detail: 'Toàn bộ 420 nền giai đoạn 1 đã tách sổ hồng/sổ đỏ riêng, không tranh chấp, không thế chấp.' }
                ],
                news: []
            },

            resort: {
                slug: 'azure-bay-villas',
                presetKey: 'resort',
                themeKey: 'ocean-teal',
                projectName: 'Azure Bay Coastal Villas',
                tagline: 'Biệt thự biển & Condotel nghỉ dưỡng vận hành tiêu chuẩn 5 sao',
                targetDomain: 'azurebay.bestsell.vn',
                developer: 'Azure Hospitality & Tập đoàn Quản lý Quốc tế',
                legalSummary: 'HĐMB minh bạch • Chia sẻ doanh thu vận hành 85/15',
                contact: Object.assign({}, baseContact, { salesOffice: 'Đại lộ Ven Biển, Hồ Tràm – Phan Thiết' }),
                sections: {
                    heroQuickForm: true, quickFacts: true, location: true, layouts: true,
                    utilities: true, pricing: true, loanCalc: true, legalProgress: true,
                    galleryNews: true, leadForm: true
                },
                hero: {
                    eyebrow: 'Biệt thự mặt biển hiếm có • 15 đêm nghỉ dưỡng 5 sao miễn phí/năm',
                    title: 'AZURE BAY – Tuyệt tác biệt thự nghỉ dưỡng ven biển & dòng tiền khai thác bền vững',
                    subtitle: 'Chỉ cách TP.HCM 2 giờ lái xe cao tốc, sở hữu ngôi nhà thứ hai bên bờ biển riêng tư cùng chương trình ủy thác khai thác sinh lời minh bạch quanh năm.',
                    coverImage: 'assets/images/tpl_re_7_hero.jpg',
                    ctaPrimary: 'Nhận bài toán dòng tiền & Bảng giá',
                    ctaSecondary: 'Chat Zalo đặt lịch trải nghiệm'
                },
                quickFacts: [
                    { label: 'Đơn vị vận hành', value: 'Chuỗi khách sạn 5 sao Quốc tế' },
                    { label: 'Quy mô tổ hợp', value: '42 ha • 1,2 km bãi biển riêng' },
                    { label: 'Loại hình sản phẩm', value: 'Condotel • Pool Villa 2PN–4PN' },
                    { label: 'Khai thác cho thuê', value: 'Chia sẻ 85% lợi nhuận / Tự vận hành' },
                    { label: 'Đặc quyền chủ nhân', value: '15 đêm nghỉ/năm toàn hệ thống' },
                    { label: 'Bàn giao', value: 'Full nội thất chuẩn 5 sao' }
                ],
                location: {
                    heading: '2 giờ di chuyển từ TP.HCM theo cao tốc ven biển',
                    desc: 'Nằm trên cung đường biển resort sôi động quanh năm với hơn 300 ngày nắng ấm, đón lượng khách nghỉ dưỡng cuối tuần ổn định từ TP.HCM và quốc tế.',
                    address: 'Đường Ven Biển, Khu du lịch sinh thái biển',
                    mapImage: 'assets/images/tpl_re_6_hero.jpg',
                    connections: [
                        { time: '02 phút', place: 'Bãi biển riêng, Beach Club & Bến du thuyền' },
                        { time: '15 phút', place: 'Sân Golf quốc tế 18 hố & Suối khoáng nóng' },
                        { time: '60 phút', place: 'Sân bay Quốc tế Long Thành qua cao tốc' },
                        { time: '120 phút', place: 'Trung tâm TP.HCM di chuyển trọn tuyến cao tốc' }
                    ]
                },
                layouts: [
                    {
                        key: 'condotel',
                        label: 'Suite Biển (55 m²)',
                        title: 'Ocean View Suite – Bàn giao full nội thất nghỉ dưỡng 5 sao',
                        specs: 'Diện tích: 55 m² • 100% căn view trực diện biển • Ban công rộng',
                        desc: 'Suất đầu tư vừa tầm cho khách hàng yêu thích ngôi nhà thứ hai, vận hành linh hoạt qua thương hiệu khách sạn quốc tế.',
                        image: 'assets/images/tpl_02_aurelia_spa.jpg'
                    },
                    {
                        key: 'poolvilla',
                        label: 'Beachfront Pool Villa (250 m²)',
                        title: 'Biệt thự 3PN có hồ bơi riêng bước thẳng ra bãi cát',
                        specs: 'Đất: 250 – 320 m² • 3 Phòng ngủ Master • Hồ bơi tràn riêng',
                        desc: 'Không gian nghỉ dưỡng biệt lập cho gia đình và nhóm bạn VIP, thiết kế nhiệt đới sang trọng giao hòa cùng biển xanh.',
                        image: 'assets/images/tpl_re_7_hero.jpg'
                    }
                ],
                utilityGroups: [
                    {
                        key: 'resort',
                        label: 'Tiện ích Nghỉ dưỡng 5 sao',
                        items: ['Beach Club mặt biển & Nhà hàng hải sản cao cấp', 'Tổ hợp Wellness Spa & Trị liệu khoáng biển', 'Hồ bơi lagoon 2.000 m² & Công viên nước trẻ em', 'Trung tâm hội nghị MICE & Tiệc cưới ngoài trời']
                    }
                ],
                pricingNotice: 'Giá bán bao gồm gói hoàn thiện nội thất 5 sao theo tiêu chuẩn vận hành. Liên hệ nhận bảng dự phóng dòng tiền khai thác 5 năm.',
                pricing: [
                    { id: 'AZ-01', group: 'Tháp Ocean Wing', name: 'Ocean View Suite (Condotel)', area: '55 m²', structure: 'Full nội thất 5 sao', priceDisplay: '3,4 – 3,9 tỷ', priceBillion: 3.6, status: 'Đang mở bán', policy: 'Chia sẻ 85% lợi nhuận • 15 đêm nghỉ/năm', visible: true },
                    { id: 'AZ-02', group: 'Phân khu Lagoon', name: 'Garden Pool Villa 2PN', area: '200 m²', structure: 'Hồ bơi riêng • 2PN', priceDisplay: '9,8 – 11,5 tỷ', priceBillion: 10.5, status: 'Đang mở bán', policy: 'Hỗ trợ lãi suất 0%/24 tháng • Tặng gói quản lý 3 năm', visible: true },
                    { id: 'AZ-03', group: 'Phân khu Beachfront', name: 'Biệt thự Mặt Biển 3PN', area: '280 m²', structure: 'Trực diện biển • 3PN', priceDisplay: '19,5 – 24,0 tỷ', priceBillion: 21.0, status: 'Quỹ căn ngoại giao', policy: 'Chiết khấu 10% thanh toán sớm • Quà tặng VIP', visible: true }
                ],
                salesPolicy: {
                    highlights: [
                        'Cam kết chia sẻ 85% lợi nhuận ròng từ chương trình cho thuê minh bạch (kiểm toán độc lập).',
                        'Tặng 15 đêm nghỉ miễn phí hàng năm cho chủ sở hữu và gia đình.',
                        'Thanh toán linh hoạt 30% đến khi nhận bàn giao, hỗ trợ lãi suất 0% trong 24 tháng.'
                    ],
                    defaultLoanPercent: 60,
                    defaultRate: 8.5,
                    defaultYears: 15
                },
                legalProgress: [
                    { stage: 'Hoàn thiện phân khu Beach Club & Nhà mẫu', time: 'Đã vận hành', detail: 'Đón khách trải nghiệm thực tế lưu trú 2 ngày 1 đêm vào mỗi cuối tuần.' },
                    { stage: 'Bàn giao cụm Pool Villa đợt 1', time: 'Quý III/2027', detail: 'Bàn giao đồng bộ nội thất 5 sao và đưa vào khai thác vận hành.' }
                ],
                news: [
                    {
                        title: 'Chương trình trải nghiệm 2 ngày 1 đêm tại Azure Bay dành cho khách quan tâm',
                        date: '14/11/2026',
                        image: 'assets/images/tpl_02_aurelia_spa.jpg',
                        summary: 'Đăng ký nhận voucher tham quan thực tế bãi biển riêng và biệt thự mẫu cuối tuần này.',
                        content: 'Khách hàng đăng ký trực tiếp qua trang chính thức sẽ được hỗ trợ xe đưa đón khứ hồi từ TP.HCM, trải nghiệm tiện ích Beach Club và nhận bảng phân tích dòng tiền chi tiết từng dòng sản phẩm.'
                    }
                ]
            }
        };

        const tpl = JSON.parse(JSON.stringify(presets[presetKey] || presets.condo));
        if (overrides) {
            if (overrides.projectName) {
                tpl.projectName = overrides.projectName;
                tpl.hero.title = overrides.projectName.toUpperCase() + ' – ' + tpl.tagline;
            }
            if (overrides.slug) {
                tpl.slug = slugify(overrides.slug);
                tpl.targetDomain = tpl.slug + '.bestsell.vn';
            }
            if (overrides.themeKey && THEMES[overrides.themeKey]) {
                tpl.themeKey = overrides.themeKey;
            }
            if (overrides.hotline) {
                const digits = String(overrides.hotline).replace(/\D/g, '') || '0819005040';
                tpl.contact.hotline = digits;
                tpl.contact.hotlineDisplay = overrides.hotlineDisplay || digits.replace(/(\d{4})(\d{3})(\d+)/, '$1 $2 $3');
                tpl.contact.zalo = String(overrides.zalo || digits).replace(/\D/g, '') || digits;
            }
            if (overrides.email) {
                tpl.contact.email = overrides.email;
            }
        }
        tpl.updatedAt = nowStamp();
        tpl.publishedAt = nowStamp();
        return tpl;
    }

    function ensureSeeded() {
        let projects = null;
        try {
            const raw = localStorage.getItem(KEY_PROJECTS);
            if (raw) projects = JSON.parse(raw);
        } catch (e) { projects = null; }

        if (!projects || typeof projects !== 'object' || Object.keys(projects).length === 0) {
            projects = {};
            ['condo', 'township', 'land', 'resort'].forEach(k => {
                const p = buildPresetProject(k);
                projects[p.slug] = p;
            });
            localStorage.setItem(KEY_PROJECTS, JSON.stringify(projects));
            localStorage.setItem(KEY_PUBLISHED, JSON.stringify(projects));
        }

        try {
            if (!localStorage.getItem(KEY_PUBLISHED)) {
                localStorage.setItem(KEY_PUBLISHED, JSON.stringify(projects));
            }
            if (!localStorage.getItem(KEY_LEADS)) {
                const seedLeads = [
                    {
                        id: 'LD-RE-101',
                        slug: 'the-solaris-tower',
                        projectName: 'The Solaris Residences',
                        name: 'Trần Minh Khôi',
                        phone: '0908 312 668',
                        email: 'khoi.tran@example.vn',
                        interest: 'Căn hộ 2PN – 2WC Căn góc — Tháp B – Solaris West',
                        source: 'Form bảng giá cuối trang',
                        note: 'Cần bảng tính vay 70% trong 20 năm và lịch xem nhà mẫu sáng Thứ 7.',
                        status: 'Mới đăng ký',
                        createdAt: nowStamp()
                    },
                    {
                        id: 'LD-RE-102',
                        slug: 'emerald-river-township',
                        projectName: 'Emerald River Township',
                        name: 'Nguyễn Thảo Vy',
                        phone: '0919 774 220',
                        email: '',
                        interest: 'Nhà phố liên kế vườn — Phân khu The Park',
                        source: 'Form nhanh Hero',
                        note: 'Gửi sơ đồ phân khu The Park qua Zalo giúp mình.',
                        status: 'Đã liên hệ',
                        createdAt: nowStamp()
                    }
                ];
                localStorage.setItem(KEY_LEADS, JSON.stringify(seedLeads));
            }
        } catch (e) {}
    }

    function readMap(key) {
        ensureSeeded();
        try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { return {}; }
    }

    function writeMap(key, map) {
        localStorage.setItem(key, JSON.stringify(map));
    }

    window.ReMasterStore = {
        THEMES: THEMES,
        PRESET_META: PRESET_META,
        SECTION_DEFS: SECTION_DEFS,
        IMAGE_LIBRARY: IMAGE_LIBRARY,
        slugify: slugify,

        listProjects: function () {
            const drafts = readMap(KEY_PROJECTS);
            const pubs = readMap(KEY_PUBLISHED);
            return Object.keys(drafts).map(slug => {
                const d = drafts[slug];
                return {
                    slug: d.slug,
                    projectName: d.projectName,
                    presetKey: d.presetKey,
                    themeKey: d.themeKey,
                    targetDomain: d.targetDomain,
                    updatedAt: d.updatedAt,
                    publishedAt: pubs[slug] ? pubs[slug].publishedAt : null
                };
            });
        },

        getDraft: function (slug) {
            const drafts = readMap(KEY_PROJECTS);
            const key = slug && drafts[slug] ? slug : Object.keys(drafts)[0];
            return JSON.parse(JSON.stringify(drafts[key]));
        },

        getPublished: function (slug) {
            const pubs = readMap(KEY_PUBLISHED);
            const drafts = readMap(KEY_PROJECTS);
            if (slug && pubs[slug]) return JSON.parse(JSON.stringify(pubs[slug]));
            if (slug && drafts[slug]) return JSON.parse(JSON.stringify(drafts[slug]));
            const firstKey = Object.keys(pubs)[0] || Object.keys(drafts)[0];
            return JSON.parse(JSON.stringify(pubs[firstKey] || drafts[firstKey]));
        },

        saveDraft: function (slug, projectData) {
            const drafts = readMap(KEY_PROJECTS);
            const targetSlug = slugify(slug || projectData.slug);
            projectData.slug = targetSlug;
            projectData.updatedAt = nowStamp();
            drafts[targetSlug] = JSON.parse(JSON.stringify(projectData));
            writeMap(KEY_PROJECTS, drafts);
            return drafts[targetSlug];
        },

        publishProject: function (slug, projectData) {
            const saved = this.saveDraft(slug, projectData);
            const pubs = readMap(KEY_PUBLISHED);
            saved.publishedAt = nowStamp();
            pubs[saved.slug] = JSON.parse(JSON.stringify(saved));
            writeMap(KEY_PUBLISHED, pubs);
            // Also keep publishedAt synced on draft
            const drafts = readMap(KEY_PROJECTS);
            drafts[saved.slug].publishedAt = saved.publishedAt;
            writeMap(KEY_PROJECTS, drafts);
            return pubs[saved.slug];
        },

        createProject: function (opts) {
            const drafts = readMap(KEY_PROJECTS);
            let baseSlug = slugify(opts.slug || opts.projectName || opts.presetKey);
            let finalSlug = baseSlug;
            let n = 2;
            while (drafts[finalSlug]) {
                finalSlug = `${baseSlug}-${n++}`;
            }
            const proj = buildPresetProject(opts.presetKey || 'condo', {
                projectName: opts.projectName || 'Dự án BĐS mới',
                slug: finalSlug,
                themeKey: opts.themeKey,
                hotline: opts.hotline,
                zalo: opts.zalo,
                email: opts.email
            });
            drafts[finalSlug] = proj;
            writeMap(KEY_PROJECTS, drafts);
            const pubs = readMap(KEY_PUBLISHED);
            pubs[finalSlug] = JSON.parse(JSON.stringify(proj));
            writeMap(KEY_PUBLISHED, pubs);
            return proj;
        },

        duplicateProject: function (sourceSlug, newName) {
            const drafts = readMap(KEY_PROJECTS);
            const src = drafts[sourceSlug];
            if (!src) return null;
            const copy = JSON.parse(JSON.stringify(src));
            const title = (newName || (src.projectName + ' (Bản sao)')).trim();
            let baseSlug = slugify(title);
            let finalSlug = baseSlug;
            let n = 2;
            while (drafts[finalSlug]) {
                finalSlug = `${baseSlug}-${n++}`;
            }
            copy.slug = finalSlug;
            copy.projectName = title;
            copy.targetDomain = finalSlug + '.bestsell.vn';
            copy.updatedAt = nowStamp();
            copy.publishedAt = nowStamp();
            drafts[finalSlug] = copy;
            writeMap(KEY_PROJECTS, drafts);
            const pubs = readMap(KEY_PUBLISHED);
            pubs[finalSlug] = JSON.parse(JSON.stringify(copy));
            writeMap(KEY_PUBLISHED, pubs);
            return copy;
        },

        deleteProject: function (slug) {
            const drafts = readMap(KEY_PROJECTS);
            const keys = Object.keys(drafts);
            if (keys.length <= 1) return false;
            delete drafts[slug];
            writeMap(KEY_PROJECTS, drafts);
            const pubs = readMap(KEY_PUBLISHED);
            delete pubs[slug];
            writeMap(KEY_PUBLISHED, pubs);
            return true;
        },

        getLeads: function (slugFilter) {
            ensureSeeded();
            let list = [];
            try { list = JSON.parse(localStorage.getItem(KEY_LEADS) || '[]'); } catch (e) { list = []; }
            if (slugFilter && slugFilter !== 'all') {
                return list.filter(l => l.slug === slugFilter);
            }
            return list;
        },

        addLead: function (slug, payload) {
            ensureSeeded();
            const proj = this.getPublished(slug);
            const list = this.getLeads('all');
            const entry = {
                id: 'LD-RE-' + Math.floor(100 + Math.random() * 900),
                slug: proj.slug,
                projectName: proj.projectName,
                name: String(payload.name || '').trim(),
                phone: String(payload.phone || '').trim(),
                email: String(payload.email || '').trim(),
                interest: String(payload.interest || 'Tư vấn dự án').trim(),
                source: String(payload.source || 'Form website').trim(),
                note: String(payload.note || '').trim(),
                status: 'Mới đăng ký',
                createdAt: nowStamp()
            };
            list.unshift(entry);
            localStorage.setItem(KEY_LEADS, JSON.stringify(list));
            return entry;
        },

        updateLeadStatus: function (id, status) {
            const list = this.getLeads('all');
            const found = list.find(l => l.id === id);
            if (found) {
                found.status = status;
                localStorage.setItem(KEY_LEADS, JSON.stringify(list));
            }
            return list;
        }
    };
})();
