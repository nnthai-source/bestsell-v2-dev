/* ==========================================================================
   BESTSELL AI WEBSITE BUILDER — INDUSTRY TEMPLATES & SPECIALIZED BLOCKS
   Curated multi-industry ready-to-apply templates + specialized industry
   blocks (Loan Calculator, Floorplan Tabs, Location Map, API Code, Booking,
   Case Studies, Combo/CRO) with real local photos and persuasive VI copy.
   ========================================================================== */
(function () {
    'use strict';

    const BUILDER_INDUSTRIES = [
        { key: 'all', label: 'Tất cả ngành', icon: 'fa-border-all' },
        { key: 'realestate', label: 'Bất động sản', icon: 'fa-building' },
        { key: 'ecommerce', label: 'TMĐT & Bán lẻ', icon: 'fa-bag-shopping' },
        { key: 'corporate', label: 'Doanh nghiệp B2B', icon: 'fa-briefcase' },
        { key: 'tech', label: 'Công nghệ IT', icon: 'fa-microchip' },
        { key: 'services', label: 'Spa & Dịch vụ', icon: 'fa-spa' }
    ];

    // Specialized block blueprints per industry (used in Suggested Blocks & Block Palette)
    const SPECIALIZED_BLOCK_PRESETS = {
        loan: {
            type: 'loan',
            name: 'Tính toán khoản vay',
            icon: 'fa-calculator',
            industry: 'realestate',
            badge: 'CÔNG CỤ TÍNH TRẢ GÓP NGÂN HÀNG',
            heading: 'Ước tính khoản vay & dòng tiền trả góp hàng tháng',
            subtitle: 'Điều chỉnh giá trị căn hộ, tỷ lệ trả trước và thời hạn vay để xem ngay số tiền gốc + lãi dự kiến mỗi tháng.',
            cta: 'Nhận bảng tính chi tiết qua Zalo',
            bg: '#faf8f5',
            pad: '40px',
            loanDefaults: { priceBillion: 4.85, downPercent: 30, ratePercent: 7.5, years: 20 }
        },
        floorplan: {
            type: 'floorplan',
            name: 'Mặt bằng căn hộ',
            icon: 'fa-layer-group',
            industry: 'realestate',
            badge: 'MẶT BẰNG ĐIỂN HÌNH 2PN · 3PN · DUPLEX',
            heading: 'Thiết kế thông minh tối ưu ánh sáng & công năng từng m²',
            subtitle: 'Chuyển nhanh giữa các loại căn hộ để xem bố trí phòng khách, bếp, ban công và diện tích thông thủy.',
            cta: 'Tải trọn bộ mặt bằng PDF',
            bg: '#ffffff',
            pad: '40px',
            plans: [
                { key: '2pn', label: 'Căn 2PN (74m²)', title: 'Căn hộ 2PN + 2WC Deluxe', area: '74,2 m² thông thủy', price: 'Từ 4,85 tỷ', specs: '2 Phòng ngủ · 2 WC · Logia 6,5m² · Hướng Đông Nam', image: 'assets/images/re_ext_2br_isometric_layout.jpg' },
                { key: '3pn', label: 'Căn 3PN (108m²)', title: 'Căn hộ 3PN Corner 2 Mặt Thoáng', area: '108,5 m² thông thủy', price: 'Từ 7,20 tỷ', specs: '3 Phòng ngủ · 2 WC · Bếp đóng + đảo bếp · View sông 180°', image: 'assets/images/re_pro_3br_isometric_layout.jpg' },
                { key: 'studio', label: 'Studio / 1PN+ (45m²)', title: 'Căn hộ Smart Living Studio', area: '45,0 m² thông thủy', price: 'Từ 2,95 tỷ', specs: '1 Không gian mở + góc làm việc · Full nội thất bàn giao', image: 'assets/images/re_mega_studio_layout_3d.jpg' }
            ]
        },
        location: {
            type: 'location',
            name: 'Vị trí & Liên kết vùng',
            icon: 'fa-location-dot',
            industry: 'realestate',
            badge: 'TỌA ĐỘ VÀNG KẾT NỐI TRUNG TÂM',
            heading: '5 phút đến tuyến Metro — 10 phút chạm trái tim Quận 1',
            subtitle: 'Sở hữu mặt tiền đại lộ huyết mạch ven sông, kết nối trực tiếp trường quốc tế, bệnh viện và trung tâm tài chính.',
            cta: 'Xem chỉ đường Google Maps',
            image: 'assets/images/re_mega_condo_location_skyline.jpg',
            bg: '#f8fafc',
            pad: '40px',
            distances: [
                { time: '3 Phút', place: 'Bến du thuyền & Công viên ven sông 2,4ha' },
                { time: '5 Phút', place: 'Ga tuyến Metro số 1 & Trường Quốc tế Anh BIS' },
                { time: '10 Phút', place: 'Trung tâm tài chính Quận 1 & Phố đi bộ' },
                { time: '20 Phút', place: 'Sân bay Quốc tế Tân Sơn Nhất / Cao tốc Long Thành' }
            ]
        },
        stats: {
            type: 'stats',
            name: 'Pháp lý & Tiến độ',
            icon: 'fa-chart-bar',
            industry: 'realestate',
            badge: 'PHÁP LÝ MINH BẠCH · CẬP NHẬT CÔNG TRƯỜNG',
            heading: 'Đã có GPXD & bảo lãnh ngân hàng — Thi công vượt tiến độ',
            subtitle: 'Tổng thầu hạng A cam kết chất lượng kết cấu và bàn giao sổ hồng đúng thời hạn cam kết.',
            cta: 'Xem hồ sơ pháp lý dự án',
            image: 'assets/images/re_pro_construction_progress.jpg',
            bg: '#ffffff',
            pad: '40px',
            metrics: [
                { v: '100%', l: 'Hoàn thiện móng & hầm' },
                { v: 'Tầng 28/35', l: 'Tiến độ kết cấu Tháp A' },
                { v: 'Đã ký', l: 'Bảo lãnh ngân hàng' },
                { v: 'Sổ hồng', l: 'Sở hữu lâu dài' }
            ]
        },
        combo: {
            type: 'ecommerce',
            name: 'Combo & Flash Sale',
            icon: 'fa-bolt',
            industry: 'ecommerce',
            badge: 'FLASH SALE HÔM NAY · TIẾT KIỆM ĐẾN 35%',
            heading: 'Chọn Combo gia đình — Giá tốt hơn mua lẻ đến 35%',
            subtitle: 'Tặng kèm quà đặc biệt và miễn phí giao nhanh toàn quốc cho đơn đặt trực tuyến trong hôm nay.',
            cta: 'Đặt Combo ngay',
            bg: '#faf8f5',
            pad: '40px',
            items: [
                { title: 'Set Dùng Thử (Tiết kiệm 15%)', price: '295.000đ', meta: '2 sản phẩm chủ lực · Đóng gói chuẩn sạch', tag: 'Dễ trải nghiệm', image: 'assets/images/demo1_giam_tao_meo.jpg', cta: 'Chọn Set này' },
                { title: 'Combo Gia Đình (Bán chạy nhất)', price: '490.000đ', meta: '4 món đặc sản + Freeship hỏa tốc', tag: 'Tiết kiệm 28%', image: 'assets/images/demo1_hop_qua_nong_san.jpg', cta: 'Chọn Combo' },
                { title: 'Set Quà Tặng Doanh Nghiệp VIP', price: '890.000đ', meta: 'Hộp cứng cao cấp + In thiệp logo riêng', tag: 'Chiết khấu sỉ', image: 'assets/images/demo1_mat_ong_hoa_nhan.jpg', cta: 'Nhận báo giá sỉ' }
            ]
        },
        case_study: {
            type: 'case_study',
            name: 'Dự án tiêu biểu B2B',
            icon: 'fa-award',
            industry: 'corporate',
            badge: 'NĂNG LỰC TRIỂN KHAI THỰC TẾ',
            heading: 'Kết quả đo lường cùng hơn 450 doanh nghiệp đối tác',
            subtitle: 'Các bài toán chuỗi cung ứng phức tạp được giải quyết bằng quy trình chuẩn ISO và đội ngũ hiện trường 24/7.',
            cta: 'Tải hồ sơ năng lực đầy đủ',
            bg: '#f8fafc',
            pad: '40px',
            cases: [
                { client: 'Tập đoàn Sản xuất Điện tử FDI', metric: '-22% chi phí kho vận', detail: 'Tối ưu tuyến vận chuyển đa phương thức Hải Phòng – TP.HCM – Singapore với tỷ lệ đúng hẹn 99,6%.' },
                { client: 'Chuỗi Bán lẻ 180 Điểm bán', metric: 'Giao hàng 6h nội vùng', detail: 'Vận hành kho Fulfillment chuẩn nhiệt độ mát & đồng bộ tồn kho WMS thời gian thực.' },
                { client: 'Doanh nghiệp Xuất khẩu Nông sản', metric: 'Thông quan < 4 giờ', detail: 'Trọn gói chứng từ C/O, kiểm dịch và vận tải container lạnh đi EU & Nhật Bản.' }
            ]
        },
        workflow: {
            type: 'workflow',
            name: 'Quy trình triển khai',
            icon: 'fa-diagram-project',
            industry: 'corporate',
            badge: 'QUY TRÌNH 4 BƯỚC MINH BẠCH',
            heading: 'Triển khai nhanh gọn — Cam kết SLA bằng hợp đồng',
            subtitle: 'Rõ ràng đầu mối phụ trách, thời gian hoàn thành và báo cáo định kỳ cho từng giai đoạn.',
            cta: 'Đặt lịch khảo sát quy trình',
            bg: '#ffffff',
            pad: '40px',
            steps: [
                { step: '01', title: 'Khảo sát & phân tích', desc: 'Đánh giá hiện trạng tuyến, sản lượng và điểm nghẽn chi phí.' },
                { step: '02', title: 'Đề xuất phương án & RFP', desc: 'Gửi báo giá trọn gói minh bạch trong vòng 4 giờ làm việc.' },
                { step: '03', title: 'Ký SLA & kết nối hệ thống', desc: 'Tích hợp mã vận đơn, cấp tài khoản theo dõi trực tuyến 24/7.' },
                { step: '04', title: 'Vận hành & tối ưu định kỳ', desc: 'Báo cáo KPI hàng tuần và chủ động tối ưu chi phí theo mùa vụ.' }
            ]
        },
        api_code: {
            type: 'api_code',
            name: 'Mã API / SDK mẫu',
            icon: 'fa-code',
            industry: 'tech',
            badge: 'DEVELOPER-FIRST · REST API & SDK',
            heading: 'Tích hợp hạ tầng cloud chỉ với 5 dòng mã chuẩn',
            subtitle: 'Hỗ trợ sẵn TypeScript, Python, Go và Webhook thời gian thực với tài liệu OpenAPI 3.1 đầy đủ.',
            cta: 'Mở tài liệu API đầy đủ',
            bg: '#0b1120',
            pad: '40px',
            snippets: [
                { key: 'curl', label: 'cURL', code: 'curl -X POST https://api.novacloud.io/v2/deployments \\\n  -H "Authorization: Bearer $NOVA_API_KEY" \\\n  -d \'{"service":"checkout-api","region":"ap-southeast-1","replicas":4}\'' },
                { key: 'ts', label: 'TypeScript', code: 'import { NovaCloud } from "@novacloud/sdk";\nconst client = new NovaCloud({ apiKey: process.env.NOVA_API_KEY });\nawait client.deployments.rollout({ service: "checkout-api", strategy: "canary" });' },
                { key: 'py', label: 'Python', code: 'from novacloud import Client\nnova = Client(api_key=os.environ["NOVA_API_KEY"])\nnova.deployments.rollout(service="checkout-api", replicas=4, zero_downtime=True)' }
            ]
        },
        booking: {
            type: 'booking',
            name: 'Chọn khung giờ hẹn',
            icon: 'fa-calendar-check',
            industry: 'services',
            badge: 'ĐẶT LỊCH NHANH THEO KHUNG GIỜ',
            heading: 'Giữ phòng VIP riêng tư — Không phải chờ đợi',
            subtitle: 'Chọn ngày và khung giờ thuận tiện bên dưới, lễ tân xác nhận lịch hẹn qua Zalo chỉ trong 5 phút.',
            cta: 'Xác nhận giữ khung giờ này',
            bg: '#faf8f5',
            pad: '40px',
            slots: ['09:30', '11:00', '13:30', '15:00', '16:30', '18:30'],
            specialist: 'Bác sĩ Da liễu & Chuyên gia trị liệu 12+ năm kinh nghiệm'
        },
        gallery: {
            type: 'gallery',
            name: 'Thư viện ảnh',
            icon: 'fa-images',
            industry: 'general',
            badge: 'HÌNH ẢNH KHÔNG GIAN THỰC TẾ',
            heading: 'Khám phá không gian & chi tiết thiết kế nổi bật',
            subtitle: 'Hình ảnh thực tế sắc nét giúp khách hàng cảm nhận ngay đẳng cấp và sự chỉn chu của thương hiệu.',
            cta: 'Xem trọn bộ thư viện',
            image: 'assets/images/re_pro_sky_clubhouse.jpg',
            bg: '#f8fafc',
            pad: '40px'
        },
        faq: {
            type: 'faq',
            name: 'Câu hỏi thường gặp',
            icon: 'fa-circle-question',
            industry: 'general',
            badge: 'GIẢI ĐÁP NHANH',
            heading: 'Những câu hỏi khách hàng quan tâm nhất',
            subtitle: 'Pháp lý, bảo hành & chính sách thanh toán áp dụng ra sao? • Có thể đặt lịch tham quan / dùng thử trước khi quyết định không? • Thời gian bàn giao và hỗ trợ sau bán hàng như thế nào?',
            cta: '',
            bg: '#ffffff',
            pad: '40px'
        },
        testimonials: {
            type: 'testimonials',
            name: 'Đánh giá khách hàng',
            icon: 'fa-quote-left',
            industry: 'general',
            badge: '4.9/5 TỪ KHÁCH HÀNG THỰC TẾ',
            heading: 'Khách hàng nói gì sau khi trải nghiệm?',
            subtitle: 'Những chia sẻ thực tế từ khách hàng đã tin chọn sản phẩm và dịch vụ của chúng tôi.',
            cta: '',
            bg: '#f8fafc',
            pad: '40px',
            reviews: [
                { author: 'Anh Minh Quân · Quận 2', role: 'Đã nhận bàn giao đợt 1', text: 'Bố cục rõ ràng, thông tin minh bạch từ bảng giá đến tiến độ. Đội ngũ hỗ trợ làm hồ sơ vay cực nhanh.' },
                { author: 'Chị Thảo Nguyên · Quận 3', role: 'Khách hàng thân thiết', text: 'Không gian thực tế đẹp hơn cả hình ảnh, dịch vụ tận tâm và đúng hẹn từng phút.' }
            ]
        },
        pricing: {
            type: 'pricing',
            name: 'Bảng giá & Gói',
            icon: 'fa-tags',
            industry: 'tech',
            badge: 'BẢNG GIÁ MINH BẠCH',
            heading: 'Lựa chọn gói phù hợp quy mô của bạn',
            subtitle: 'Không chi phí ẩn, linh hoạt nâng cấp bất cứ khi nào cần mở rộng.',
            cta: 'Chọn gói ngay',
            bg: '#f8fafc',
            pad: '40px'
        },
        features: {
            type: 'features',
            name: 'Điểm nổi bật',
            icon: 'fa-cubes',
            industry: 'general',
            badge: 'GIÁ TRỊ KHÁC BIỆT',
            heading: 'Vì sao khách hàng ưu tiên lựa chọn chúng tôi?',
            subtitle: 'Chất lượng kiểm chứng • Quy trình minh bạch • Hỗ trợ 1-1 nhanh chóng • Cam kết lâu dài.',
            cta: 'Tìm hiểu thêm',
            bg: '#ffffff',
            pad: '40px'
        },
        form: {
            type: 'form',
            name: 'Biểu mẫu tư vấn',
            icon: 'fa-envelope',
            industry: 'general',
            badge: 'TƯ VẤN TRỰC TIẾP 1-1',
            heading: 'Đăng ký nhận tư vấn & báo giá chi tiết trong 15 phút',
            subtitle: 'Để lại thông tin để chuyên viên gửi bảng giá và ưu đãi mới nhất dành riêng cho bạn.',
            cta: 'Gửi yêu cầu ngay',
            bg: '#0f2440',
            pad: '48px'
        },
        cta: {
            type: 'cta',
            name: 'Banner kêu gọi hành động',
            icon: 'fa-bullhorn',
            industry: 'general',
            badge: 'ƯU ĐÃI GIỚI HẠN THÁNG NÀY',
            heading: 'Sẵn sàng trải nghiệm thực tế ngay hôm nay?',
            subtitle: 'Đăng ký sớm để nhận suất ưu đãi độc quyền và lịch hẹn ưu tiên cùng chuyên viên.',
            cta: 'Đăng ký ngay',
            bg: '#0f2440',
            pad: '40px'
        }
    };

    const INDUSTRY_SUGGESTED_KEYS = {
        realestate: ['loan', 'floorplan', 'location', 'stats', 'gallery', 'faq'],
        ecommerce: ['combo', 'features', 'testimonials', 'gallery', 'faq', 'form'],
        corporate: ['case_study', 'workflow', 'stats', 'testimonials', 'faq', 'form'],
        tech: ['api_code', 'pricing', 'features', 'faq', 'cta', 'form'],
        services: ['booking', 'gallery', 'testimonials', 'pricing', 'faq', 'form'],
        all: ['loan', 'floorplan', 'combo', 'booking', 'api_code', 'case_study']
    };

    const BUILDER_TEMPLATES = [
        {
            id: 're-horizon',
            industry: 'realestate',
            industryLabel: 'Bất động sản',
            name: 'The Horizon Riverside',
            tag: 'Căn hộ cao cấp ven sông',
            domain: 'the-horizon.bestsell.vn',
            demoUrl: 'demos/real-estate/index.html',
            thumb: 'assets/images/re_en_emerald_marina_hero.jpg',
            palette: ['#0f2440', '#c5963e', '#faf8f5'],
            accent: '#c5963e',
            highlights: ['Tính khoản vay', 'Mặt bằng 2PN/3PN', 'Giỏ hàng CĐT'],
            prompt: 'Website bất động sản dự án căn hộ cao cấp ven sông The Horizon Riverside với giỏ hàng trực tiếp chủ đầu tư, mặt bằng 2PN-3PN, máy tính khoản vay ngân hàng và đặt lịch tham quan nhà mẫu.',
            blocks: [
                {
                    id: 'tpl-re-h-nav',
                    type: 'header',
                    name: 'Header & Điều hướng dự án',
                    heading: 'THE HORIZON RIVERSIDE',
                    subtitle: 'Tổng quan • Giỏ hàng • Mặt bằng • Tính vay • Liên hệ',
                    cta: 'Hotline 0909 888 688',
                    bg: '#0f2440',
                    pad: '16px',
                    accent: '#c5963e'
                },
                {
                    id: 'tpl-re-h-hero',
                    type: 'hero',
                    name: 'Hero Dự án BĐS',
                    badge: 'MỞ BÁN ĐỢT 1 · SỔ HỒNG SỞ HỮU LÂU DÀI',
                    heading: 'Không gian sống chuẩn resort ôm trọn 680m mặt tiền sông',
                    subtitle: 'Tổ hợp 2 tháp căn hộ hạng sang giữa tâm điểm kết nối Thủ Thiêm. Bàn giao nội thất châu Âu cao cấp, hỗ trợ lãi suất 0% trong 24 tháng và chiết khấu thanh toán nhanh lên tới 8,5%.',
                    cta: 'Đặt lịch tham quan nhà mẫu',
                    secondaryCta: 'Tải bảng giá đợt 1',
                    image: 'assets/images/re_en_emerald_marina_hero.jpg',
                    bg: '#0f2440',
                    pad: '48px',
                    accent: '#c5963e',
                    metrics: [
                        { v: '42 Tầng', l: '2 Tháp biểu tượng' },
                        { v: '680 Căn', l: 'Mật độ riêng tư' },
                        { v: '68%', l: 'Mảng xanh & công viên' },
                        { v: '0% / 24T', l: 'Ân hạn gốc & lãi' }
                    ]
                },
                {
                    id: 'tpl-re-h-list',
                    type: 'ecommerce',
                    name: 'Giỏ hàng căn hộ nổi bật',
                    badge: 'GIỎ HÀNG TRỰC TIẾP CHỦ ĐẦU TƯ',
                    heading: 'Tuyển chọn căn hộ view sông đẹp nhất tháng này',
                    subtitle: 'Minh bạch diện tích tim tường, hướng ban công, mức giá niêm yết và ưu đãi vay ngân hàng cho từng mã căn.',
                    cta: 'Nhận bảng tính dòng tiền',
                    bg: '#faf8f5',
                    pad: '40px',
                    accent: '#c5963e',
                    items: [
                        { title: 'Căn hộ 2PN Deluxe View Sông', price: 'Từ 4,85 tỷ', meta: '74m² · 2PN 2WC · Tầng 18–26', tag: 'Bán chạy nhất', image: 'assets/images/re_mega_condo_balcony_view.jpg', cta: 'Xem mặt bằng' },
                        { title: 'Căn hộ 3PN Corner 2 Mặt Thoáng', price: 'Từ 7,20 tỷ', meta: '108m² · 3PN · Ban công Đông Nam', tag: 'Căn góc đẹp', image: 'assets/images/re_ext_2br_isometric_layout.jpg', cta: 'Xem mặt bằng' },
                        { title: 'Sky Duplex Thông Tầng Độc Bản', price: 'Từ 14,9 tỷ', meta: '196m² · 4PN · Sảnh thang máy riêng', tag: 'Giới hạn 8 căn', image: 'assets/images/re_pro_3br_isometric_layout.jpg', cta: 'Đăng ký xem riêng' }
                    ]
                },
                {
                    id: 'tpl-re-h-floor',
                    type: 'floorplan',
                    name: 'Mặt bằng căn hộ',
                    badge: 'MẶT BẰNG ĐIỂN HÌNH 2PN · 3PN · STUDIO',
                    heading: 'Thiết kế tối ưu ánh sáng tự nhiên & tầm nhìn Panorama',
                    subtitle: 'Chuyển nhanh giữa các loại căn để xem mặt bằng 3D, diện tích thông thủy và mức giá tham chiếu.',
                    cta: 'Tải trọn bộ mặt bằng PDF',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c5963e',
                    plans: SPECIALIZED_BLOCK_PRESETS.floorplan.plans
                },
                {
                    id: 'tpl-re-h-loan',
                    type: 'loan',
                    name: 'Tính toán khoản vay',
                    badge: 'MÁY TÍNH KHOẢN VAY NGÂN HÀNG · HỖ TRỢ 70%',
                    heading: 'Ước tính số tiền trả góp hàng tháng cho căn hộ của bạn',
                    subtitle: 'Hỗ trợ vay Vietcombank, Techcombank, BIDV lên tới 70% giá trị căn hộ với ân hạn gốc lãi 0% trong 24 tháng đầu.',
                    cta: 'Nhận bảng lịch trả nợ chi tiết',
                    bg: '#faf8f5',
                    pad: '40px',
                    accent: '#c5963e',
                    loanDefaults: { priceBillion: 4.85, downPercent: 30, ratePercent: 7.5, years: 20 }
                },
                {
                    id: 'tpl-re-h-feat',
                    type: 'features',
                    name: 'Hệ sinh thái 36+ tiện ích',
                    badge: 'ĐẶC QUYỀN CƯ DÂN',
                    heading: 'Chuẩn sống nghỉ dưỡng 5 sao ngay thềm nhà',
                    subtitle: 'Mọi nhu cầu thư giãn, vận động và giao lưu cộng đồng tinh hoa đều được quy hoạch khép kín.',
                    cta: 'Khám phá trọn bộ tiện ích',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c5963e',
                    items: [
                        { icon: 'fa-water-ladder', title: 'Hồ bơi vô cực tầng 22', desc: 'Tầm nhìn panorama toàn cảnh sông Sài Gòn và trung tâm Quận 1.' },
                        { icon: 'fa-tree', title: 'Công viên ven sông 2,4 ha', desc: 'Đường chạy bộ ven sông, bến du thuyền nội khu và vườn thiền.' },
                        { icon: 'fa-champagne-glasses', title: 'Sky Clubhouse & Lounge', desc: 'Phòng gym Technogym, phòng xông hơi thảo mộc và phòng tiếp khách VIP.' },
                        { icon: 'fa-shield-halved', title: 'An ninh 5 lớp FaceID 24/7', desc: 'Thẻ từ phân tầng thang máy, hầm xe thông minh chuẩn tỷ lệ 1:1.' }
                    ]
                },
                {
                    id: 'tpl-re-h-form',
                    type: 'form',
                    name: 'Form đặt lịch xem nhà mẫu',
                    badge: 'ƯU ĐÃI BOOKING SỚM · CHIẾT KHẤU 8,5%',
                    heading: 'Đăng ký tham quan nhà mẫu & nhận bảng giá chi tiết',
                    subtitle: 'Đội ngũ chuyên viên trực tiếp từ Chủ đầu tư gửi bảng giá từng tầng, lịch thanh toán giãn và bảng tính vay ngân hàng trong 15 phút.',
                    cta: 'Nhận bảng giá & lịch xem nhà',
                    bg: '#0f2440',
                    pad: '48px',
                    accent: '#c5963e',
                    bullets: [
                        'Tặng gói nội thất thông minh trị giá 180 triệu đồng',
                        'Hỗ trợ vay 70% giá trị căn hộ, 0% lãi suất 24 tháng',
                        'Xe đưa đón tham quan sa bàn & nhà mẫu miễn phí'
                    ],
                    fields: ['Họ và tên khách hàng', 'Số điện thoại / Zalo', 'Loại căn quan tâm (2PN / 3PN / Duplex)']
                },
                {
                    id: 'tpl-re-h-footer',
                    type: 'footer',
                    name: 'Footer thông tin dự án',
                    heading: 'THE HORIZON RIVERSIDE RESIDENCES',
                    subtitle: 'Nhà mẫu: 88 Đại lộ Ven Sông, TP. Thủ Đức, TP.HCM • Hotline: 0909 888 688 • Email: cskh@thehorizon.vn',
                    cta: 'Nhắn Zalo tư vấn ngay',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#c5963e'
                }
            ]
        },
        {
            id: 're-solaris',
            industry: 'realestate',
            industryLabel: 'Bất động sản',
            name: 'The Solaris Tower',
            tag: 'Đa phân khu · Tính vay & Pháp lý',
            domain: 'the-solaris-tower.bestsell.vn',
            demoUrl: 'demos/re-master/index.html?project=the-solaris-tower',
            thumb: 'assets/images/re_en_masterplan_aerial.jpg',
            palette: ['#0b3a35', '#d4a14c', '#f7faf8'],
            accent: '#d4a14c',
            highlights: ['Máy tính vay', 'Masterplan toàn khu', 'Pháp lý & Tiến độ'],
            prompt: 'Website dự án The Solaris Tower quy mô đại đô thị phức hợp với quy hoạch masterplan, bảng giá căn hộ theo phân khu, tính toán khoản vay ngân hàng, pháp lý minh bạch và tiến độ xây dựng thực tế.',
            blocks: [
                {
                    id: 'tpl-re-s-nav',
                    type: 'header',
                    name: 'Header The Solaris Tower',
                    heading: 'THE SOLARIS TOWER',
                    subtitle: 'Quy hoạch • Bảng giá • Tính vay • Pháp lý • Tiến độ',
                    cta: 'Nhận rổ hàng mới',
                    bg: '#0b3a35',
                    pad: '16px',
                    accent: '#d4a14c'
                },
                {
                    id: 'tpl-re-s-hero',
                    type: 'hero',
                    name: 'Hero Masterplan Solaris',
                    badge: 'ĐẠI ĐÔ THỊ SINH THÁI · ĐÃ CÓ GPXD & BẢO LÃNH NGÂN HÀNG',
                    heading: 'Biểu tượng sống xanh chuẩn LEED tại cửa ngõ phía Đông',
                    subtitle: 'Kết nối trực tiếp tuyến Metro số 1 chỉ 5 phút di chuyển. Thiết kế giật cấp đón gió tự nhiên, thanh toán nhẹ nhàng chỉ 1%/tháng đến khi nhận nhà.',
                    cta: 'Xem bảng giá theo phân khu',
                    secondaryCta: 'Kiểm tra pháp lý dự án',
                    image: 'assets/images/re_en_masterplan_aerial.jpg',
                    bg: '#0b3a35',
                    pad: '48px',
                    accent: '#d4a14c',
                    metrics: [
                        { v: '18,5 ha', l: 'Tổng diện tích quy hoạch' },
                        { v: '1% / tháng', l: 'Lịch thanh toán chuẩn' },
                        { v: 'Q4/2027', l: 'Dự kiến bàn giao' },
                        { v: '100%', l: 'Pháp lý minh bạch' }
                    ]
                },
                {
                    id: 'tpl-re-s-list',
                    type: 'ecommerce',
                    name: 'Phân khu đang mở bán',
                    badge: 'BẢNG GIÁ NIÊM YẾT QUÝ NÀY',
                    heading: '3 dòng sản phẩm tối ưu ở thực & đầu tư cho thuê',
                    subtitle: 'Đa dạng diện tích từ Studio cho chuyên gia trẻ đến căn hộ 3 phòng ngủ gia đình đa thế hệ.',
                    cta: 'Tải bảng giá chi tiết',
                    bg: '#faf8f5',
                    pad: '40px',
                    accent: '#d4a14c',
                    items: [
                        { title: 'Studio Smart Living', price: 'Từ 2,45 tỷ', meta: '38m² · Full nội thất · Dễ cho thuê', tag: 'Vốn từ 490tr', image: 'assets/images/re_mega_studio_layout_3d.jpg', cta: 'Tính khoản vay' },
                        { title: '2PN+1 Garden View', price: 'Từ 4,15 tỷ', meta: '78m² · Có góc làm việc riêng', tag: 'Ưa chuộng nhất', image: 'assets/images/re_mega_condo_location_skyline.jpg', cta: 'Xem mặt bằng' },
                        { title: 'Shophouse Khối Đế 2 Tầng', price: 'Từ 11,8 tỷ', meta: '142m² · Mặt tiền đại lộ trung tâm', tag: 'Khai thác ngay', image: 'assets/images/re_pro_sales_gallery.jpg', cta: 'Nhận suất ngoại giao' }
                    ]
                },
                {
                    id: 'tpl-re-s-loan',
                    type: 'loan',
                    name: 'Tính toán khoản vay',
                    badge: 'TÍNH KHOẢN VAY & TRẢ GÓP NGÂN HÀNG',
                    heading: 'Ước tính dòng tiền trả góp chỉ từ 14 triệu/tháng',
                    subtitle: 'Chủ động điều chỉnh giá căn hộ, vốn tự có và kỳ hạn vay để chọn phương án tài chính an toàn nhất.',
                    cta: 'Gửi bảng lịch trả góp chi tiết',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#d4a14c',
                    loanDefaults: { priceBillion: 4.15, downPercent: 30, ratePercent: 7.2, years: 25 }
                },
                {
                    id: 'tpl-re-s-stats',
                    type: 'stats',
                    name: 'Pháp lý & Tiến độ',
                    badge: 'CẬP NHẬT CÔNG TRƯỜNG THÁNG NÀY',
                    heading: 'Tiến độ thi công vượt kế hoạch — Cất nóc Tháp A1',
                    subtitle: 'Tổng thầu Coteccons cam kết chất lượng kết cấu và bàn giao đúng hạn theo hợp đồng mua bán.',
                    cta: 'Xem hồ sơ pháp lý đầy đủ',
                    image: 'assets/images/re_pro_construction_progress.jpg',
                    bg: '#f8fafc',
                    pad: '40px',
                    accent: '#d4a14c',
                    metrics: [
                        { v: '100%', l: 'Hoàn thiện móng & hầm' },
                        { v: 'Tầng 28/35', l: 'Tiến độ kết cấu Tháp A' },
                        { v: 'Đã ký', l: 'HĐMB & bảo lãnh ngân hàng' },
                        { v: '4.9/5', l: 'Đánh giá khách thăm nhà mẫu' }
                    ]
                },
                {
                    id: 'tpl-re-s-form',
                    type: 'form',
                    name: 'Đăng ký bảng tính vay & rổ hàng',
                    badge: 'TƯ VẤN TRỰC TIẾP 1-1',
                    heading: 'Nhận rổ hàng căn đẹp & bảng tính trả góp ngân hàng',
                    subtitle: 'Chọn ngân hàng Vietcombank / Techcombank / BIDV với gói vay ưu đãi lãi suất cố định.',
                    cta: 'Gửi bảng tính vay cho tôi',
                    bg: '#0b3a35',
                    pad: '48px',
                    accent: '#d4a14c',
                    bullets: [
                        'So sánh chi tiết 3 phương án thanh toán chuẩn / nhanh / vay',
                        'Cập nhật giỏ hàng chuyển nhượng & suất nội bộ mới nhất',
                        'Hỗ trợ kiểm tra hồ sơ vay trước khi đặt cọc'
                    ],
                    fields: ['Họ tên của bạn', 'Số điện thoại nhận bảng tính', 'Ngân sách dự kiến (VD: 3–5 tỷ)']
                },
                {
                    id: 'tpl-re-s-footer',
                    type: 'footer',
                    name: 'Footer Solaris Tower',
                    heading: 'THE SOLARIS TOWER — BESTSELL RE STUDIO',
                    subtitle: 'Văn phòng bán hàng: Khu Đô Thị Solaris, TP. Thủ Đức • Hotline: 1900 6868 • sales@solaristower.vn',
                    cta: 'Mở chỉ đường Google Maps',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#d4a14c'
                }
            ]
        },
        {
            id: 're-emerald-villa',
            industry: 'realestate',
            industryLabel: 'Bất động sản',
            name: 'Emerald Marina Villas',
            tag: 'Biệt thự biển & Nghỉ dưỡng',
            domain: 'emerald-marina.bestsell.vn',
            demoUrl: 'demos/real-estate/index.html',
            thumb: 'assets/images/re_en_azure_cliff_villa_hero.jpg',
            palette: ['#1c1917', '#b45309', '#faf7f2'],
            accent: '#b45309',
            highlights: ['Bến du thuyền', 'Tính khoản vay', 'Cam kết vận hành'],
            prompt: 'Website bất động sản nghỉ dưỡng biệt thự biển Emerald Marina Villas với bộ sưu tập biệt thự hướng vịnh, tính toán dòng tiền vay đầu tư và chương trình chia sẻ doanh thu vận hành.',
            blocks: [
                {
                    id: 'tpl-re-v-nav',
                    type: 'header',
                    name: 'Header Emerald Marina',
                    heading: 'EMERALD MARINA VILLAS',
                    subtitle: 'Bộ sưu tập • Bến du thuyền • Tính dòng tiền • Đầu tư • Liên hệ',
                    cta: 'Đặt lịch Private Tour',
                    bg: '#1c1917',
                    pad: '16px',
                    accent: '#d97706'
                },
                {
                    id: 'tpl-re-v-hero',
                    type: 'hero',
                    name: 'Hero Biệt thự vịnh biển',
                    badge: 'LIMITED COLLECTION · CHỈ 48 DINH THỰ HƯỚNG VỊNH',
                    heading: 'Dinh thự hướng biển kề bên bến du thuyền chuẩn quốc tế',
                    subtitle: 'Tuyệt tác kiến trúc nhiệt đới đương đại với hồ bơi riêng từng căn, vận hành bởi thương hiệu khách sạn 5 sao quốc tế và tặng 30 đêm nghỉ dưỡng mỗi năm.',
                    cta: 'Đặt lịch Private Tour bằng du thuyền',
                    secondaryCta: 'Xem brochure dự án',
                    image: 'assets/images/re_en_azure_cliff_villa_hero.jpg',
                    bg: '#1c1917',
                    pad: '48px',
                    accent: '#d97706',
                    metrics: [
                        { v: '48 Căn', l: 'Biệt thự đơn lập' },
                        { v: '350–620m²', l: 'Diện tích đất' },
                        { v: '8% / năm', l: 'Cam kết khai thác' },
                        { v: '30 Đêm', l: 'Nghỉ dưỡng miễn phí' }
                    ]
                },
                {
                    id: 'tpl-re-v-list',
                    type: 'ecommerce',
                    name: 'Bộ sưu tập dinh thự',
                    badge: '3 PHÂN KHU BIỂU TƯỢNG',
                    heading: 'Lựa chọn không gian nghỉ dưỡng mang dấu ấn riêng',
                    subtitle: 'Mỗi căn biệt thự được thiết kế theo địa hình tự nhiên, đảm bảo 100% tầm nhìn trực diện vịnh ngọc không bị che chắn.',
                    cta: 'Nhận hồ sơ từng phân khu',
                    bg: '#faf8f5',
                    pad: '40px',
                    accent: '#b45309',
                    items: [
                        { title: 'Cliffside Ocean Villa', price: 'Từ 28,5 tỷ', meta: '420m² · 4PN · Hồ bơi vô cực hướng biển', tag: 'View vịnh 270°', image: 'assets/images/re_en_azure_cliff_villa_hero.jpg', cta: 'Xem chi tiết' },
                        { title: 'Marina Waterfront Villa', price: 'Từ 36,0 tỷ', meta: '540m² · 5PN · Bến đậu du thuyền riêng', tag: 'Phiên bản giới hạn', image: 'assets/images/re_ext_resort_yacht_marina_gallery.jpg', cta: 'Xem chi tiết' },
                        { title: 'Tropical Courtyard Villa', price: 'Từ 21,9 tỷ', meta: '360m² · 3PN · Vườn nhiệt đới khép kín', tag: 'Sẵn sàng bàn giao', image: 'assets/images/re_ext_villa_living_gallery.jpg', cta: 'Xem chi tiết' }
                    ]
                },
                {
                    id: 'tpl-re-v-loan',
                    type: 'loan',
                    name: 'Tính toán khoản vay',
                    badge: 'BÀI TOÁN ĐÒN BẨY TÀI CHÍNH ĐẦU TƯ',
                    heading: 'Tính phương án vay & dòng tiền sở hữu dinh thự biển',
                    subtitle: 'Ân hạn gốc lãi 36 tháng đầu tiên kết hợp chia sẻ 85% lợi nhuận khai thác lưu trú 5 sao.',
                    cta: 'Nhận bảng phân tích ROI 5 năm',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#b45309',
                    loanDefaults: { priceBillion: 21.9, downPercent: 35, ratePercent: 7.8, years: 15 }
                },
                {
                    id: 'tpl-re-v-form',
                    type: 'form',
                    name: 'Đặt lịch tham quan riêng tư',
                    badge: 'TRẢI NGHIỆM THỰC TẾ DÀNH RIÊNG CHO NHÀ ĐẦU TƯ',
                    heading: 'Đăng ký chuyến trải nghiệm 2N1Đ tại Emerald Marina',
                    subtitle: 'Tận mắt chiêm ngưỡng hoàng hôn trên vịnh và nhận bài toán dòng tiền cho thuê thực tế 5 năm.',
                    cta: 'Đăng ký Private Tour',
                    bg: '#1c1917',
                    pad: '48px',
                    accent: '#d97706',
                    bullets: [
                        'Đưa đón sân bay riêng & trải nghiệm lưu trú tại biệt thự mẫu',
                        'Ưu đãi thanh toán sớm chiết khấu lên tới 12%',
                        'Chia sẻ 85% lợi nhuận vận hành minh bạch qua báo cáo định kỳ'
                    ],
                    fields: ['Họ và tên', 'Số điện thoại liên hệ', 'Thời gian dự kiến tham quan']
                },
                {
                    id: 'tpl-re-v-footer',
                    type: 'footer',
                    name: 'Footer Emerald Marina',
                    heading: 'EMERALD MARINA RESORT & VILLAS',
                    subtitle: 'Bán đảo Vịnh Ngọc, Nha Trang • Private Concierge: 0901 668 999 • concierge@emeraldmarina.vn',
                    cta: 'Liên hệ Concierge',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#d97706'
                }
            ]
        },
        {
            id: 're-oakridge',
            industry: 'realestate',
            industryLabel: 'Bất động sản',
            name: 'Oakridge Shophouse',
            tag: 'Nhà phố thương mại & Khu đô thị',
            domain: 'oakridge-city.bestsell.vn',
            demoUrl: 'demos/re-master/index.html?project=oakridge',
            thumb: 'assets/images/re_mega_shophouse_night_hero.jpg',
            palette: ['#1e293b', '#0d9488', '#f8fafc'],
            accent: '#0d9488',
            highlights: ['Sổ đỏ từng lô', 'Tính khoản vay', 'Vị trí & kết nối'],
            prompt: 'Website dự án nhà phố thương mại shophouse và khu đô thị Oakridge với trục đại lộ kinh doanh sầm uất, tính toán khoản vay, vị trí kết nối và sổ đỏ từng căn.',
            blocks: [
                {
                    id: 'tpl-re-o-nav',
                    type: 'header',
                    name: 'Header Oakridge City',
                    heading: 'OAKRIDGE TOWNSHIP',
                    subtitle: 'Vị trí • Shophouse • Tính vay • Sổ đỏ • Liên hệ',
                    cta: 'Nhận bảng hàng',
                    bg: '#0f2440',
                    pad: '16px',
                    accent: '#0d9488'
                },
                {
                    id: 'tpl-re-o-hero',
                    type: 'hero',
                    name: 'Hero Khu đô thị Shophouse',
                    badge: 'ĐÃ CÓ SỔ ĐỎ TỪNG CĂN · BÀN GIAO KINH DOANH NGAY',
                    heading: 'Tâm điểm thương mại sầm uất giữa khu đô thị 12.000 cư dân',
                    subtitle: 'Dãy Shophouse 2 mặt tiền đại lộ 36m, thiết kế 1 trệt 3 lầu tối ưu công năng vừa ở vừa kinh doanh hoặc cho thuê dòng tiền 35–55 triệu/tháng.',
                    cta: 'Xem giỏ hàng trục đại lộ',
                    secondaryCta: 'Nhận cam kết thuê lại',
                    image: 'assets/images/re_mega_shophouse_night_hero.jpg',
                    bg: '#0f2440',
                    pad: '48px',
                    accent: '#0d9488',
                    metrics: [
                        { v: '100%', l: 'Sổ đỏ trao tay' },
                        { v: '36m', l: 'Mặt tiền đại lộ' },
                        { v: '12.000+', l: 'Cư dân hiện hữu' },
                        { v: '45tr/th', l: 'Dòng tiền cho thuê' }
                    ]
                },
                {
                    id: 'tpl-re-o-list',
                    type: 'ecommerce',
                    name: 'Sản phẩm nhà phố & shophouse',
                    badge: 'SẢN PHẨM SẴN SÀNG BÀN GIAO',
                    heading: 'Lựa chọn vị trí kinh doanh đắc địa nhất khu đô thị',
                    subtitle: 'Toàn bộ sản phẩm đã hoàn thiện hạ tầng điện âm, công viên trung tâm và khu phố ẩm thực hoạt động nhộn nhịp.',
                    cta: 'Đặt lịch khảo sát thực địa',
                    bg: '#f8fafc',
                    pad: '40px',
                    accent: '#0d9488',
                    items: [
                        { title: 'Shophouse Đại Lộ Trung Tâm', price: 'Từ 9,6 tỷ', meta: '6×20m · 1 Trệt 3 Lầu · Sổ hồng sẵn', tag: 'Trục chính 36m', image: 'assets/images/re_en_harbor_shophouse_hero.jpg', cta: 'Xem vị trí lô' },
                        { title: 'Nhà Phố Vườn Công Viên', price: 'Từ 6,8 tỷ', meta: '5×18m · Đối diện công viên 3ha', tag: 'Vào ở ngay', image: 'assets/images/re_en_oakridge_townhouse_hero.jpg', cta: 'Xem vị trí lô' },
                        { title: 'Biệt Thự Song Lập Góc', price: 'Từ 13,4 tỷ', meta: '10×20m · Sân vườn rộng thoáng', tag: 'Chỉ còn 4 căn', image: 'assets/images/re_mega_township_park_gallery.jpg', cta: 'Xem vị trí lô' }
                    ]
                },
                {
                    id: 'tpl-re-o-loan',
                    type: 'loan',
                    name: 'Tính toán khoản vay',
                    badge: 'TÍNH PHƯƠNG ÁN VAY MUA NHÀ PHỐ',
                    heading: 'Ước tính khoản vay & so sánh dòng tiền cho thuê 45tr/tháng',
                    subtitle: 'Sổ hồng trao tay công chứng ngay — hỗ trợ giải ngân nhanh qua 6 ngân hàng đối tác.',
                    cta: 'Nhận bảng tính dòng tiền',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#0d9488',
                    loanDefaults: { priceBillion: 6.8, downPercent: 30, ratePercent: 7.5, years: 20 }
                },
                {
                    id: 'tpl-re-o-form',
                    type: 'form',
                    name: 'Form khảo sát thực tế',
                    badge: 'TẶNG GÓI HOÀN THIỆN MẶT TIỀN 300 TRIỆU',
                    heading: 'Đăng ký khảo sát thực tế & nhận danh sách lô góc đẹp',
                    subtitle: 'Gửi sơ đồ phân lô mới nhất kèm giá chuyển nhượng và chương trình cam kết thuê lại 24 tháng.',
                    cta: 'Nhận sơ đồ phân lô & giá',
                    bg: '#0f2440',
                    pad: '48px',
                    accent: '#0d9488',
                    bullets: [
                        'Hỗ trợ sang tên công chứng sổ đỏ trong 7 ngày làm việc',
                        'Miễn phí quản lý khu đô thị 24 tháng đầu tiên',
                        'Cam kết hỗ trợ tìm khách thuê thương hiệu F&B / Ngân hàng'
                    ],
                    fields: ['Họ và tên', 'Số điện thoại / Zalo', 'Dòng sản phẩm quan tâm']
                },
                {
                    id: 'tpl-re-o-footer',
                    type: 'footer',
                    name: 'Footer Oakridge',
                    heading: 'OAKRIDGE TOWNSHIP & SHOPHOUSE',
                    subtitle: 'Đại lộ Oakridge, Khu đô thị mới phía Đông • Hotline: 0938 777 555 • info@oakridge.vn',
                    cta: 'Gọi tư vấn trực tiếp',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#0d9488'
                }
            ]
        },
        {
            id: 're-waterpoint',
            industry: 'realestate',
            industryLabel: 'Bất động sản',
            name: 'Waterpoint 355 ha',
            tag: 'Đại đô thị bên sông · Bến Lức',
            domain: 'waterpoint.bestsell.vn',
            demoUrl: 'demos/waterpoint/index.html',
            thumb: 'demos/waterpoint/images/hero.jpg',
            palette: ['#0b3a35', '#c5963e', '#f9f7f2'],
            accent: '#c5963e',
            highlights: ['6 Phân khu thực tế', 'So sánh căn & Vay', 'CĐT Nam Long'],
            prompt: 'Website bất động sản đại đô thị bên sông Waterpoint 355 ha (Bến Lức) với bộ sưu tập phân khu The Pearl, Park Village, Solaria Rise, Rivera, EHome Southgate, lịch thanh toán từng đợt và công cụ tính vay ngân hàng.',
            blocks: [
                {
                    id: 'tpl-re-wp-nav',
                    type: 'header',
                    name: 'Header Waterpoint Nam Long',
                    heading: 'WATERPOINT NAM LONG',
                    subtitle: 'Tổng quan • Phân khu • Vị trí • Mặt bằng • Bảng giá • Tính vay',
                    cta: 'Hotline 0833.919.268',
                    bg: '#0b3a35',
                    pad: '16px',
                    accent: '#c5963e'
                },
                {
                    id: 'tpl-re-wp-hero',
                    type: 'hero',
                    name: 'Hero Đại đô thị Waterpoint 355 ha',
                    badge: 'ĐẠI ĐÔ THỊ 355 HA · 3 MẶT GIÁP SÔNG VÀM CỎ ĐÔNG',
                    heading: 'Waterpoint — Thành phố bên sông chuẩn quốc tế cửa ngõ Tây Nam',
                    subtitle: 'Phát triển bởi Nam Long Group & Nishi Nippon Railroad (Nhật Bản). Hệ sinh thái đã vận hành với trường quốc tế EMASI Plus, Country Club 3 ha, bến du thuyền và đa dạng dòng sản phẩm.',
                    cta: 'Xem giỏ hàng & bảng giá',
                    secondaryCta: 'Nhận mặt bằng PDF qua Zalo',
                    image: 'demos/waterpoint/images/hero.jpg',
                    bg: '#0b3a35',
                    pad: '48px',
                    accent: '#c5963e',
                    metrics: [
                        { v: '355 ha', l: '5,8 km mặt sông' },
                        { v: '95+ ha', l: 'Mảng xanh & công viên' },
                        { v: '6 Phân khu', l: 'Từ căn hộ đến dinh thự' },
                        { v: '0% / 24T', l: 'Hỗ trợ lãi suất vay' }
                    ]
                },
                {
                    id: 'tpl-re-wp-sub',
                    type: 'ecommerce',
                    name: 'Bộ sưu tập phân khu & dòng sản phẩm',
                    badge: 'PHÂN KHU ĐANG MỞ BÁN & ĐÃ BÀN GIAO',
                    heading: 'Tuyển chọn các phân khu tiêu biểu tại Waterpoint',
                    subtitle: 'Từ căn hộ resort Solaria Rise, nhà phố vườn Rivera đến biệt thự Park Village và dinh thự ven sông The Pearl.',
                    cta: 'Nhận bảng giá chi tiết từng phân khu',
                    bg: '#f9f7f2',
                    pad: '40px',
                    accent: '#c5963e',
                    items: [
                        { title: 'The Pearl — Dinh thự ven sông', price: 'Từ 18 – 45 tỷ', meta: '300–600m² · Bến du thuyền riêng', tag: 'Dòng di sản', image: 'demos/waterpoint/images/sub-the-pearl.jpg', cta: 'Xem chi tiết' },
                        { title: 'Solaria Rise — Căn hộ Resort', price: 'Từ 1,8 – 3,2 tỷ', meta: 'Studio – 2PN · Giãn tiến độ 24T', tag: 'Đang mở bán', image: 'demos/waterpoint/images/sub-solaria.jpg', cta: 'Xem chi tiết' },
                        { title: 'Park Village & Rivera — Biệt thự / Nhà phố', price: 'Từ 6,0 – 24 tỷ', meta: 'Sân vườn thoáng · Cộng đồng hiện hữu', tag: 'Sẵn nhà mẫu', image: 'demos/waterpoint/images/sub-park-village.jpg', cta: 'Xem chi tiết' }
                    ]
                },
                {
                    id: 'tpl-re-wp-loc',
                    type: 'location',
                    name: 'Vị trí & Liên kết vùng Waterpoint',
                    badge: 'TỌA ĐỘ VÀNG CỬA NGÕ TÂY NAM TP.HCM',
                    heading: 'Ngay nút giao Cao tốc TP.HCM – Trung Lương & Vành đai 3',
                    subtitle: 'Mặt tiền Tỉnh lộ 830, Bến Lức — kết nối đa phương thức đường bộ & đường thủy về trung tâm TP.HCM.',
                    cta: 'Nhận bản đồ quy hoạch kết nối',
                    image: 'demos/waterpoint/images/location.jpg',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c5963e',
                    distances: [
                        { time: '5 Phút', place: 'Lối lên Cao tốc TP.HCM – Trung Lương & Vành đai 3' },
                        { time: '25 Phút', place: 'Khu đô thị Phú Mỹ Hưng (Quận 7)' },
                        { time: '35 Phút', place: 'Trung tâm Quận 1 qua đại lộ Võ Văn Kiệt' },
                        { time: '40 Phút', place: 'Sân bay Long Thành qua cao tốc Bến Lức – Long Thành' }
                    ]
                },
                {
                    id: 'tpl-re-wp-floor',
                    type: 'floorplan',
                    name: 'Mặt bằng & Thiết kế sản phẩm',
                    badge: 'MẶT BẰNG NHÀ PHỐ · BIỆT THỰ · CĂN HỘ',
                    heading: 'Thiết kế tối ưu sân vườn & ánh sáng tự nhiên',
                    subtitle: 'Chuyển nhanh giữa các dòng sản phẩm thực tế tại Waterpoint để xem mặt bằng và thông số.',
                    cta: 'Tải trọn bộ mặt bằng PDF',
                    bg: '#f9f7f2',
                    pad: '40px',
                    accent: '#c5963e',
                    plans: [
                        { key: 'npv', label: 'Nhà phố vườn (6×15m)', title: 'Nhà phố vườn Rivera 1 Trệt 1–2 Lầu', area: '90 m² đất · 105–162 m² sàn', price: 'Từ 6,0 tỷ', specs: '3–4 PN · Sân đậu ô tô & vườn sau riêng tư', image: 'demos/waterpoint/images/layout-nha-pho.jpg' },
                        { key: 'sl', label: 'Biệt thự Song lập', title: 'Biệt thự Song lập 3 mặt sân vườn', area: '10×15m (150 m² đất)', price: 'Từ 9,5 tỷ', specs: '3 PN Master · Kiến trúc đương đại Nhật Bản', image: 'demos/waterpoint/images/layout-song-lap.jpg' },
                        { key: 'solaria', label: 'Solaria Rise 2PN', title: 'Căn hộ Solaria Rise 2PN phong cách Resort', area: '58–75 m² thông thủy', price: 'Từ 2,2 tỷ', specs: '2 PN · 2 WC · Ban công rộng view công viên', image: 'demos/waterpoint/images/layout-solaria-2pn.jpg' }
                    ]
                },
                {
                    id: 'tpl-re-wp-loan',
                    type: 'loan',
                    name: 'Tính toán khoản vay & Tiến độ thanh toán',
                    badge: 'GIÃN TIẾN ĐỘ 10% ĐỢT ĐẦU · VAY 65–70%',
                    heading: 'Ước tính khoản vay ngân hàng & dòng tiền sở hữu Waterpoint',
                    subtitle: 'Phương án chuẩn đóng giãn nhiều đợt hoặc vay ngân hàng hỗ trợ lãi suất 0% & ân hạn gốc đến 24 tháng.',
                    cta: 'Nhận bảng tính dòng tiền chi tiết',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c5963e',
                    loanDefaults: { priceBillion: 6.5, downPercent: 35, ratePercent: 8.5, years: 20 }
                },
                {
                    id: 'tpl-re-wp-stats',
                    type: 'stats',
                    name: 'Chủ đầu tư Nam Long & Pháp lý',
                    badge: 'TOP 2 CHỦ ĐẦU TƯ UY TÍN 2026 · HỢP TÁC NHẬT BẢN',
                    heading: 'Bảo chứng phát triển từ Nam Long Group & Nishi Nippon Railroad',
                    subtitle: 'Trường quốc tế EMASI Plus, Country Club 3 ha và nhiều phân khu đã bàn giao đi vào vận hành thực tế.',
                    cta: 'Xem hồ sơ pháp lý & tiến độ',
                    image: 'demos/waterpoint/images/dev-namlong.jpg',
                    bg: '#f9f7f2',
                    pad: '40px',
                    accent: '#c5963e',
                    metrics: [
                        { v: 'Top 2', l: 'CĐT uy tín 2026' },
                        { v: '33+ Năm', l: 'Kinh nghiệm Nam Long' },
                        { v: 'EMASI Plus', l: 'Trường song ngữ đã mở' },
                        { v: 'Sổ hồng', l: 'Sở hữu lâu dài' }
                    ]
                },
                {
                    id: 'tpl-re-wp-form',
                    type: 'form',
                    name: 'Form đăng ký tham quan Waterpoint',
                    badge: 'PHÒNG KINH DOANH NAM LONG · GIA PHỤNG 0833.919.268',
                    heading: 'Đăng ký tham quan thực tế & nhận bảng giá gốc Waterpoint',
                    subtitle: 'Chuyên viên Gia Phụng gửi bảng hàng mới nhất, mặt bằng PDF và lịch xe đưa đón xem nhà mẫu qua Zalo.',
                    cta: 'Nhận bảng giá Waterpoint ngay',
                    bg: '#0b3a35',
                    pad: '48px',
                    accent: '#c5963e',
                    bullets: [
                        'Cập nhật giỏ hàng trực tiếp The Pearl, Solaria Rise, Park Village & Rivera',
                        'Gửi bảng tính dòng tiền & chính sách hỗ trợ lãi suất 0% chi tiết',
                        'Hỗ trợ tham quan thực tế đại đô thị 355 ha mỗi ngày'
                    ],
                    fields: ['Họ và tên quý khách', 'Số điện thoại / Zalo', 'Phân khu quan tâm (The Pearl / Solaria / Rivera...)']
                },
                {
                    id: 'tpl-re-wp-footer',
                    type: 'footer',
                    name: 'Footer Waterpoint',
                    heading: 'WATERPOINT 355 HA — NAM LONG GROUP',
                    subtitle: 'Tỉnh lộ 830, Bến Lức • Chuyên viên Gia Phụng: 0833.919.268 • Pháp lý minh bạch, rõ ràng',
                    cta: 'Chat Zalo 0833.919.268',
                    bg: '#072421',
                    pad: '32px',
                    accent: '#c5963e'
                }
            ]
        },
        {
            id: 're-izumi-city',
            industry: 'realestate',
            industryLabel: 'Bất động sản',
            name: 'Izumi City 170 ha',
            tag: 'Đô thị khu Đông · Biên Hòa, Đồng Nai',
            domain: 'izumi-city.bestsell.vn',
            demoUrl: 'demos/izumi-city/index.html',
            thumb: 'demos/izumi-city/images/hero.jpg',
            palette: ['#0f2440', '#c5963e', '#eef3f9'],
            accent: '#c5963e',
            highlights: ['Izumi Canaria', 'Bàn giao khu 1A', 'EHomeS & Tính vay'],
            prompt: 'Website bất động sản đại đô thị tích hợp Izumi City 170 ha (Biên Hòa, Đồng Nai) kết nối sân bay Long Thành với phân khu Izumi Canaria, Phân khu 1A đã bàn giao, EHomeS Izumi City và công cụ tính vay.',
            blocks: [
                {
                    id: 'tpl-re-iz-nav',
                    type: 'header',
                    name: 'Header Izumi City Đồng Nai',
                    heading: 'IZUMI CITY ĐỒNG NAI',
                    subtitle: 'Tổng quan • Phân khu • Vị trí • Bàn giao 1A • Bảng giá • Tính vay',
                    cta: 'Hotline 0833.919.268',
                    bg: '#0f2440',
                    pad: '16px',
                    accent: '#c5963e'
                },
                {
                    id: 'tpl-re-iz-hero',
                    type: 'hero',
                    name: 'Hero Đại đô thị Izumi City 170 ha',
                    badge: 'ĐẠI ĐÔ THỊ 170 HA · HƯƠNG LỘ 2 – KẾT NỐI SÂN BAY LONG THÀNH',
                    heading: 'Izumi City — Thành phố hiện đại bên sông tâm điểm Khu Đông',
                    subtitle: 'Hợp tác Nam Long Group & Hankyu Hanshin Properties (Nhật Bản). 5,5 km mặt tiền sông Đồng Nai, nổi bật với phân khu Izumi Canaria, Phân khu 1A đã bàn giao và EHomeS Izumi City.',
                    cta: 'Nhận bảng giá Izumi Canaria',
                    secondaryCta: 'Xem ảnh bàn giao thực tế',
                    image: 'demos/izumi-city/images/hero.jpg',
                    bg: '#0f2440',
                    pad: '48px',
                    accent: '#c5963e',
                    metrics: [
                        { v: '170 ha', l: '5,5 km mặt sông Đồng Nai' },
                        { v: '20 Phút', l: 'Đến sân bay Long Thành' },
                        { v: '2.876 Căn', l: 'Thấp tầng Valora' },
                        { v: 'Khu 1A', l: 'Đã bàn giao thực tế' }
                    ]
                },
                {
                    id: 'tpl-re-iz-sub',
                    type: 'ecommerce',
                    name: 'Phân khu trọng điểm Izumi City',
                    badge: 'IZUMI CANARIA · PHÂN KHU 1A · EHOMES IZUMI',
                    heading: 'Đa tầng sản phẩm từ an cư đến đầu tư đón sóng khu Đông',
                    subtitle: 'Hình ảnh thực tế và phối cảnh từng phân khu tại đại đô thị 170 ha Izumi City.',
                    cta: 'Nhận giỏ hàng mới nhất',
                    bg: '#eef3f9',
                    pad: '40px',
                    accent: '#c5963e',
                    items: [
                        { title: 'Izumi Canaria — Phân khu chiến lược', price: 'Từ 6,8 – 14,5 tỷ', meta: '6×19,5m · Nhà phố & Biệt thự', tag: 'Tâm điểm 2026', image: 'demos/izumi-city/images/canaria-1.jpg', cta: 'Xem bảng giá' },
                        { title: 'Phân khu 1A — Đã bàn giao nhà', price: 'Từ 6,2 – 12,0 tỷ', meta: 'Nhận nhà kiểm chứng thực tế', tag: 'Đã bàn giao', image: 'demos/izumi-city/images/handover-1.jpg', cta: 'Xem thực tế' },
                        { title: 'EHomeS Izumi City — Căn hộ 3E', price: 'Từ 23–25 tr/m²', meta: '418 căn hộ 1PN–2PN trong KĐT 170 ha', tag: 'Khảo sát mở bán', image: 'demos/izumi-city/images/ehomes-1.jpg', cta: 'Đăng ký thông tin' }
                    ]
                },
                {
                    id: 'tpl-re-iz-loc',
                    type: 'location',
                    name: 'Vị trí Hương Lộ 2 & Kết nối vùng',
                    badge: 'TAM GIÁC TP. THỦ ĐỨC – BIÊN HÒA – LONG THÀNH',
                    heading: 'Tâm điểm trục Hương Lộ 2 nối thẳng Cao tốc & Cầu Vàm Cái Sứt',
                    subtitle: 'Đón trọn đòn bẩy hạ tầng khu Đông Nam Bộ với Vành đai 3, cầu Vàm Cái Sứt và Sân bay Quốc tế Long Thành.',
                    cta: 'Xem chỉ đường thực địa',
                    image: 'demos/izumi-city/images/location.jpg',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c5963e',
                    distances: [
                        { time: '5 Phút', place: 'Bệnh viện Shing Mark & Sân Golf Long Thành' },
                        { time: '15 Phút', place: 'Trung tâm TP. Biên Hòa & cụm KCN công nghệ cao' },
                        { time: '20 Phút', place: 'Sân bay Quốc tế Long Thành qua trục cao tốc' },
                        { time: '30 Phút', place: 'TP. Thủ Đức & Khu Công Nghệ Cao TP.HCM' }
                    ]
                },
                {
                    id: 'tpl-re-iz-floor',
                    type: 'floorplan',
                    name: 'Mẫu nhà & Căn hộ Izumi City',
                    badge: 'THIẾT KẾ CHUẨN NHẬT BẢN',
                    heading: 'Chi tiết thiết kế nhà phố Canaria, Phân khu 1A & EHomeS',
                    subtitle: 'Chuyển tab để xem hình ảnh thực tế từng dòng sản phẩm tại Izumi City.',
                    cta: 'Tải bộ mặt bằng PDF qua Zalo',
                    bg: '#eef3f9',
                    pad: '40px',
                    accent: '#c5963e',
                    plans: [
                        { key: 'canaria', label: 'Nhà phố Canaria', title: 'Nhà phố vườn & Thương mại Izumi Canaria', area: '6×19,5m · 1 Trệt 2 Lầu', price: 'Từ 6,8 tỷ', specs: '3–4 PN · Sân đậu ô tô · Gần clubhouse ven sông', image: 'demos/izumi-city/images/canaria-2.jpg' },
                        { key: 'khu1a', label: 'Phân khu 1A (Thực tế)', title: 'Nhà phố Phân khu 1A đã bàn giao', area: '6×19,5m · Hoàn thiện mặt ngoài', price: 'Từ 6,2 tỷ', specs: 'Tổng thầu Viteccons · Hạ tầng cây xanh đồng bộ', image: 'demos/izumi-city/images/handover-3.jpg' },
                        { key: 'ehomes', label: 'EHomeS Izumi City', title: 'Căn hộ EHomeS 1PN (40m²) & 2PN (60–69m²)', area: '2 Block 10 tầng · 418 căn', price: 'Từ 950 tr', specs: 'Tiêu chí 3E Nam Long · 3 thang máy mỗi block', image: 'demos/izumi-city/images/ehomes-2.png' }
                    ]
                },
                {
                    id: 'tpl-re-iz-loan',
                    type: 'loan',
                    name: 'Công cụ tính vay Izumi City',
                    badge: 'GIÃN TIẾN ĐỘ · VAY ƯU ĐÃI 65–70%',
                    heading: 'Ước tính khoản vay mua nhà phố & căn hộ Izumi City',
                    subtitle: 'Tính nhanh vốn tự có 30%, số tiền vay ngân hàng và lịch trả góp dự kiến hàng tháng.',
                    cta: 'Nhận bảng tính dòng tiền Canaria',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c5963e',
                    loanDefaults: { priceBillion: 7.5, downPercent: 35, ratePercent: 8.5, years: 20 }
                },
                {
                    id: 'tpl-re-iz-stats',
                    type: 'stats',
                    name: 'Chủ đầu tư Nam Long & Hankyu Hanshin',
                    badge: 'NAM LONG GROUP (TOP 2) & HANKYU HANSHIN NHẬT BẢN',
                    heading: 'Đã bàn giao Phân khu 1A — Bảo chứng uy tín & pháp lý',
                    subtitle: 'Đồng phát triển cùng tập đoàn bất động sản hơn 100 năm kinh nghiệm từ Osaka, Nhật Bản.',
                    cta: 'Xem hình ảnh bàn giao thực tế',
                    image: 'demos/izumi-city/images/dev-namlong.jpg',
                    bg: '#eef3f9',
                    pad: '40px',
                    accent: '#c5963e',
                    metrics: [
                        { v: 'Top 2', l: 'CĐT uy tín 2026' },
                        { v: '100+ Năm', l: 'Hankyu Hanshin Nhật' },
                        { v: 'Đã bàn giao', l: 'Phân khu 1A thực tế' },
                        { v: 'Sổ hồng', l: 'Quy hoạch 1/500 chuẩn' }
                    ]
                },
                {
                    id: 'tpl-re-iz-form',
                    type: 'form',
                    name: 'Form tư vấn Izumi City',
                    badge: 'PHÒNG KINH DOANH NAM LONG · GIA PHỤNG 0833.919.268',
                    heading: 'Đăng ký nhận bảng giá Izumi Canaria & tham quan khu 1A',
                    subtitle: 'Chuyên viên Gia Phụng gửi bảng hàng, sơ đồ phân khu và hỗ trợ xem nhà thực tế tại Biên Hòa.',
                    cta: 'Nhận bảng giá Izumi City ngay',
                    bg: '#0f2440',
                    pad: '48px',
                    accent: '#c5963e',
                    bullets: [
                        'Bảng giá & lịch thanh toán giãn phân khu Izumi Canaria mới nhất',
                        'Giỏ hàng thực tế Phân khu 1A đã bàn giao & thông tin EHomeS',
                        'Tư vấn 1-1 pháp lý minh bạch, rõ ràng'
                    ],
                    fields: ['Họ và tên quý khách', 'Số điện thoại / Zalo', 'Phân khu quan tâm (Canaria / Khu 1A / EHomeS)']
                },
                {
                    id: 'tpl-re-iz-footer',
                    type: 'footer',
                    name: 'Footer Izumi City',
                    heading: 'IZUMI CITY 170 HA — NAM LONG & HANKYU HANSHIN',
                    subtitle: 'Đường Hương Lộ 2 & Nam Cao, Long Hưng, Biên Hòa, Đồng Nai • Gia Phụng: 0833.919.268',
                    cta: 'Chat Zalo 0833.919.268',
                    bg: '#091628',
                    pad: '32px',
                    accent: '#c5963e'
                }
            ]
        },
        {
            id: 're-elyse-island',
            industry: 'realestate',
            industryLabel: 'Bất động sản',
            name: 'Elyse Island 45 ha',
            tag: 'Đảo biệt lập · Đại Phước, Đồng Nai',
            domain: 'elyse-island.bestsell.vn',
            demoUrl: 'demos/elyse-island/index.html',
            thumb: 'demos/elyse-island/images/hero.jpg',
            palette: ['#0c3b4e', '#c89b4b', '#edf6f9'],
            accent: '#c89b4b',
            highlights: ['583 Căn đảo độc bản', 'Clubhouse & Marina', 'Mặt bằng Zone C'],
            prompt: 'Website bất động sản đảo sinh thái biệt lập Elyse Island 45 ha tại Đại Phước (Nhơn Trạch, Đồng Nai) dòng Legacy Collection của Nam Long với 583 căn Valora, mặt bằng Zone C, Elyse Clubhouse và bến du thuyền.',
            blocks: [
                {
                    id: 'tpl-re-ei-nav',
                    type: 'header',
                    name: 'Header Elyse Island Đại Phước',
                    heading: 'ELYSE ISLAND ĐẠI PHƯỚC',
                    subtitle: 'Đảo sinh thái • Dinh thự • Zone C • Clubhouse & Marina • Tính vay',
                    cta: 'Hotline 0833.919.268',
                    bg: '#0c3b4e',
                    pad: '16px',
                    accent: '#c89b4b'
                },
                {
                    id: 'tpl-re-ei-hero',
                    type: 'hero',
                    name: 'Hero Đảo biệt lập Elyse Island',
                    badge: 'ĐẢO SINH THÁI 45 HA · DÒNG LEGACY COLLECTION',
                    heading: 'Elyse Island — Tuyệt tác đảo sống tinh hoa giữa dòng sông Đồng Nai',
                    subtitle: 'Hợp tác Nam Long Group & Nishi Nippon Railroad. Chỉ 583 căn biệt thự & dinh thự kiến trúc Địa Trung Hải ôm trọn 1,5 km mặt sông tự nhiên trên đảo Đại Phước.',
                    cta: 'Đăng ký ưu tiên chọn vị trí',
                    secondaryCta: 'Xem mặt bằng Zone C',
                    image: 'demos/elyse-island/images/hero.jpg',
                    bg: '#0c3b4e',
                    pad: '48px',
                    accent: '#c89b4b',
                    metrics: [
                        { v: '45 ha', l: 'Đảo tự nhiên Đại Phước' },
                        { v: '583 Căn', l: 'Valora giới hạn' },
                        { v: '1,5 km', l: 'Đường bờ sông Đồng Nai' },
                        { v: 'Marina', l: 'Bến du thuyền & Clubhouse' }
                    ]
                },
                {
                    id: 'tpl-re-ei-sub',
                    type: 'ecommerce',
                    name: 'Bộ sưu tập biệt thự & dinh thự đảo',
                    badge: 'LEGACY COLLECTION · PHIÊN BẢN SƯU TẦM',
                    heading: 'Tuyệt tác kiến trúc Địa Trung Hải & Nam Âu bên dòng sông',
                    subtitle: 'Khám phá 3 dòng sản phẩm đặc quyền tại hòn đảo biệt lập Elyse Island.',
                    cta: 'Nhận sơ đồ chọn vị trí ưu tiên',
                    bg: '#edf6f9',
                    pad: '40px',
                    accent: '#c89b4b',
                    items: [
                        { title: 'Dinh thự Trực diện Sông Đồng Nai', price: 'Từ 28 – 55+ tỷ', meta: '400–650m² · 4 mặt thoáng ven sông', tag: 'Cực hiếm', image: 'demos/elyse-island/images/mansion-river.jpg', cta: 'Tư vấn riêng 1-1' },
                        { title: 'Biệt thự Đảo Elyse Địa Trung Hải', price: 'Từ 14 – 24 tỷ', meta: '250–350m² · Sân vườn rộng', tag: 'Nhận ưu tiên', image: 'demos/elyse-island/images/villa.jpg', cta: 'Xem mặt bằng' },
                        { title: 'Biệt thự Ven Kênh & Công viên Zone C', price: 'Từ 11 – 16 tỷ', meta: '200–250m² · Kề Elyse Clubhouse', tag: 'Zone C', image: 'demos/elyse-island/images/riverside.jpg', cta: 'Xem mặt bằng' }
                    ]
                },
                {
                    id: 'tpl-re-ei-loc',
                    type: 'location',
                    name: 'Vị trí Đảo Đại Phước & Kết nối',
                    badge: 'KẾT NỐI ĐƯỜNG BỘ VÀNH ĐAI 3 & ĐƯỜNG THỦY DU THUYỀN',
                    heading: 'Đủ biệt lập để bình yên — Đủ gần để chạm TP. Thủ Đức & Long Thành',
                    subtitle: 'Bao bọc bởi sông Đồng Nai, kết nối qua cầu Nhơn Trạch (Vành đai 3), cao tốc Long Thành và tuyến du thuyền về Quận 1.',
                    cta: 'Đặt lịch trải nghiệm đảo Đại Phước',
                    image: 'demos/elyse-island/images/location.jpg',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c89b4b',
                    distances: [
                        { time: '10 Phút', place: 'TP. Thủ Đức qua Cầu Nhơn Trạch (Vành đai 3)' },
                        { time: '20 Phút', place: 'Sân bay Quốc tế Long Thành qua trục cao tốc' },
                        { time: '25 Phút', place: 'Bến Bạch Đằng Quận 1 bằng du thuyền / cano' },
                        { time: 'Liền kề', place: 'Sân Golf Taekwang Jeongsan 18 lỗ trên đảo' }
                    ]
                },
                {
                    id: 'tpl-re-ei-floor',
                    type: 'floorplan',
                    name: 'Quy hoạch Zone C & Tiện ích biểu tượng',
                    badge: 'MẶT BẰNG ZONE C · CLUBHOUSE · BẾN DU THUYỀN',
                    heading: 'Quy hoạch vị nhân sinh tôn vinh cảnh quan sông nước',
                    subtitle: 'Xem chi tiết mặt bằng phân khu Zone C, bản đồ tổng đảo và Elyse Clubhouse.',
                    cta: 'Tải hồ sơ quy hoạch PDF',
                    bg: '#edf6f9',
                    pad: '40px',
                    accent: '#c89b4b',
                    plans: [
                        { key: 'zonec', label: 'Mặt bằng Zone C', title: 'Phân khu Zone C — Bố cục vị nhân sinh', area: 'Mật độ thấp · Ưu tiên công viên ven sông', price: 'Từ 11 tỷ', specs: 'Liền kề Elyse Clubhouse & công viên 1,5 km mặt sông', image: 'demos/elyse-island/images/masterplan-zone-c.jpg' },
                        { key: 'club', label: 'Elyse Clubhouse', title: 'Tổ hợp Elyse Clubhouse chuẩn nghỉ dưỡng', area: 'Lounge · Fine Dining · Hồ bơi resort · Spa', price: 'Đặc quyền cư dân', specs: 'Không gian giao lưu riêng tư của cộng đồng tinh hoa', image: 'demos/elyse-island/images/clubhouse.jpg' },
                        { key: 'marina', label: 'Bến du thuyền', title: 'Elyse Marina & Công viên ven sông', area: 'Kết nối đường thủy trực tiếp về Quận 1', price: 'Đặc quyền đảo', specs: 'Bến neo đậu du thuyền riêng & đường dạo bộ ngắm hoàng hôn', image: 'demos/elyse-island/images/marina.jpg' }
                    ]
                },
                {
                    id: 'tpl-re-ei-loan',
                    type: 'loan',
                    name: 'Dự toán tài chính Elyse Island',
                    badge: 'LỊCH THANH TOÁN GIÃN · ĐÒN BẨY 0% LÃI SUẤT',
                    heading: 'Ước tính phương án tài chính sở hữu biệt thự đảo',
                    subtitle: 'Vốn tự có ban đầu nhẹ, chia nhỏ nhiều đợt theo tiến độ thi công hoặc vay ưu đãi 65%.',
                    cta: 'Nhận bảng tính dòng tiền riêng',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c89b4b',
                    loanDefaults: { priceBillion: 18, downPercent: 35, ratePercent: 8.5, years: 20 }
                },
                {
                    id: 'tpl-re-ei-form',
                    type: 'form',
                    name: 'Form đăng ký ưu tiên Elyse Island',
                    badge: 'PHÒNG KINH DOANH NAM LONG · GIA PHỤNG 0833.919.268',
                    heading: 'Đăng ký nhận bộ tài liệu mật & tham quan đảo Elyse Island',
                    subtitle: 'Tư vấn riêng 1-1 về quy hoạch Zone C, chính sách đặt chỗ ưu tiên và trải nghiệm thực tế đảo Đại Phước.',
                    cta: 'Đăng ký tư vấn Elyse Island',
                    bg: '#0c3b4e',
                    pad: '48px',
                    accent: '#c89b4b',
                    bullets: [
                        'Gửi bản vẽ mặt bằng Zone C & phối cảnh Dinh thự độ phân giải cao',
                        'Ưu tiên suất chọn vị trí đẹp ven sông cho khách đăng ký sớm',
                        'Hỗ trợ sắp xếp lịch tham quan đảo bằng đường bộ hoặc cano'
                    ],
                    fields: ['Họ và tên quý khách', 'Số điện thoại / Zalo', 'Dòng sản phẩm quan tâm (Biệt thự đảo / Dinh thự sông)']
                },
                {
                    id: 'tpl-re-ei-footer',
                    type: 'footer',
                    name: 'Footer Elyse Island',
                    heading: 'ELYSE ISLAND 45 HA — LEGACY COLLECTION BY NAM LONG',
                    subtitle: 'Đảo Đại Phước, Nhơn Trạch, Đồng Nai • Chuyên viên Gia Phụng: 0833.919.268',
                    cta: 'Chat Zalo 0833.919.268',
                    bg: '#072531',
                    pad: '32px',
                    accent: '#c89b4b'
                }
            ]
        },
        {
            id: 're-mizuki-park',
            industry: 'realestate',
            industryLabel: 'Bất động sản',
            name: 'Mizuki Park 26 ha',
            tag: 'Đô thị chuẩn Nhật · Nam Sài Gòn',
            domain: 'mizuki-park.bestsell.vn',
            demoUrl: 'demos/mizuki-park/index.html',
            thumb: 'demos/mizuki-park/images/hero.jpg',
            palette: ['#24382c', '#c27d48', '#eff5f1'],
            accent: '#c27d48',
            highlights: ['Trellia Vista & Cove', 'Kênh đào 17.000m²', 'Lịch xem nhà mẫu'],
            prompt: 'Website bất động sản khu đô thị chuẩn Nhật Mizuki Park 26 ha (Nguyễn Văn Linh, Bình Chánh, Nam Sài Gòn) với phân khu mới Trellia Vista đang mở nhà mẫu, Trellia Cove, Flora & Valora Mizuki và công cụ tính vay.',
            blocks: [
                {
                    id: 'tpl-re-mz-nav',
                    type: 'header',
                    name: 'Header Mizuki Park Nam Sài Gòn',
                    heading: 'MIZUKI PARK BÌNH CHÁNH',
                    subtitle: 'Tổng quan • Trellia Vista • Trellia Cove • Vị trí • Bảng giá • Tính vay',
                    cta: 'Hotline 0833.919.268',
                    bg: '#24382c',
                    pad: '16px',
                    accent: '#c27d48'
                },
                {
                    id: 'tpl-re-mz-hero',
                    type: 'hero',
                    name: 'Hero Khu đô thị chuẩn Nhật Mizuki Park',
                    badge: 'KHU ĐÔ THỊ CHUẨN NHẬT 26 HA · MẶT TIỀN NGUYỄN VĂN LINH',
                    heading: 'Mizuki Park — Khu đô thị kênh đào xanh mát giữa Nam Sài Gòn',
                    subtitle: 'Liên doanh Nam Long · Hankyu Hanshin · Nishi Nippon Railroad. Sở hữu 17.000 m² kênh đào, hơn 4.000 căn hộ đã hình thành cộng đồng sầm uất và phân khu mới Trellia Vista & Trellia Cove.',
                    cta: 'Đặt lịch xem nhà mẫu Trellia Vista',
                    secondaryCta: 'Nhận bảng giá từ 2,5 tỷ',
                    image: 'demos/mizuki-park/images/hero.jpg',
                    bg: '#24382c',
                    pad: '48px',
                    accent: '#c27d48',
                    metrics: [
                        { v: '26 ha', l: 'Mật độ xây dựng 29%' },
                        { v: '17.000 m²', l: 'Kênh đào cảnh quan' },
                        { v: 'Từ 2,5 tỷ', l: 'Sở hữu Trellia Cove' },
                        { v: 'T4·T7·CN', l: 'Mở cửa nhà mẫu' }
                    ]
                },
                {
                    id: 'tpl-re-mz-sub',
                    type: 'ecommerce',
                    name: 'Các phân khu tiêu biểu tại Mizuki Park',
                    badge: 'TRELLIA VISTA · TRELLIA COVE · FLORA & VALORA',
                    heading: 'Lựa chọn tổ ấm chuẩn Nhật bên dòng kênh yên bình',
                    subtitle: 'Từ phân khu mới Trellia Vista đang mở tham quan nhà mẫu đến cộng đồng Flora & Valora đã bàn giao.',
                    cta: 'Nhận giỏ hàng & ưu đãi mới nhất',
                    bg: '#eff5f1',
                    pad: '40px',
                    accent: '#c27d48',
                    items: [
                        { title: 'Trellia Vista — Khúc giới yên bình', price: 'Từ 2,8 – 4,5 tỷ', meta: '2PN – 3PN · Mở nhà mẫu T4, T7, CN', tag: 'Đang mở nhà mẫu', image: 'demos/mizuki-park/images/trellia-vista-1.jpg', cta: 'Đặt xem nhà mẫu' },
                        { title: 'Trellia Cove — Compound bên sông', price: 'Từ 2,5 – 4,2 tỷ', meta: 'Thiết kế Nhật tối giản · View kênh đào', tag: 'Đang mở bán', image: 'demos/mizuki-park/images/trellia-cove-1.jpg', cta: 'Xem bảng giá' },
                        { title: 'Flora & Valora Mizuki — Ở ngay', price: 'Từ 3,0 – 15 tỷ', meta: 'Cộng đồng cư dân đông đúc · Dễ cho thuê', tag: 'Đã bàn giao', image: 'demos/mizuki-park/images/mizuki-banner.png', cta: 'Xem nhà thực tế' }
                    ]
                },
                {
                    id: 'tpl-re-mz-loc',
                    type: 'location',
                    name: 'Vị trí Nguyễn Văn Linh – Nam Sài Gòn',
                    badge: 'KẾT NỐI THẲNG PHÚ MỸ HƯNG · RMIT · QUẬN 1',
                    heading: 'Trục đại lộ Nguyễn Văn Linh — 10 phút chạm Phú Mỹ Hưng',
                    subtitle: 'Di chuyển thuận tiện qua hầm chui Nguyễn Văn Linh – Nguyễn Hữu Thọ về Quận 7, Quận 5 và Quận 1.',
                    cta: 'Xem vị trí nhà mẫu Trellia Vista',
                    image: 'demos/mizuki-park/images/trellia-cove-3.jpg',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c27d48',
                    distances: [
                        { time: '5 Phút', place: 'ĐH RMIT, ĐH Tôn Đức Thắng & KDC Trung Sơn' },
                        { time: '10 Phút', place: 'Phú Mỹ Hưng, SC VivoCity, Crescent Mall & BV FV' },
                        { time: '15 Phút', place: 'Trung tâm Quận 5 & Quận 8 qua cầu Nguyễn Tri Phương' },
                        { time: '20 Phút', place: 'Trung tâm Quận 1 qua cầu Kênh Tẻ' }
                    ]
                },
                {
                    id: 'tpl-re-mz-floor',
                    type: 'floorplan',
                    name: 'Không gian Trellia Vista & Trellia Cove',
                    badge: 'THIẾT KẾ ĐÓN NẮNG GIÓ CHUẨN NHẬT',
                    heading: 'Trải nghiệm căn hộ mẫu & chính sách ưu đãi Trellia',
                    subtitle: 'Lịch mở cửa tham quan nhà mẫu Trellia Vista: Thứ 4, Thứ 7 & Chủ Nhật (9h–11h & 14h–16h).',
                    cta: 'Đăng ký vé mời xem nhà mẫu',
                    bg: '#eff5f1',
                    pad: '40px',
                    accent: '#c27d48',
                    plans: [
                        { key: 'vista', label: 'Trellia Vista (Mới)', title: 'Căn hộ Trellia Vista ban công đón nắng', area: '58–92 m² · 2PN & 3PN', price: 'Từ 2,8 tỷ', specs: 'Tầm nhìn kênh đào rộng mở · Ưu đãi giữ chỗ sớm', image: 'demos/mizuki-park/images/trellia-vista-2.jpg' },
                        { key: 'cove', label: 'Trellia Cove', title: 'Compound Trellia Cove yên tĩnh bên sông', area: '56–88 m² · An ninh khép kín', price: 'Từ 2,5 tỷ', specs: 'Hồ bơi tràn, yoga ven sông, góc đọc sách thư giãn', image: 'demos/mizuki-park/images/trellia-cove-2.jpg' },
                        { key: 'promo', label: 'Ưu đãi Trellia Vista', title: 'Chương trình ưu đãi mở bán Trellia Vista', area: 'Thanh toán giãn · Vay ưu đãi 0%', price: 'Chiết khấu sớm', specs: 'Quà tặng & chiết khấu đặc quyền theo từng đợt mở bán', image: 'demos/mizuki-park/images/trellia-vista-promo.webp' }
                    ]
                },
                {
                    id: 'tpl-re-mz-loan',
                    type: 'loan',
                    name: 'Tính khoản vay mua căn hộ Mizuki Park',
                    badge: 'CHỈ TỪ 2,5 TỶ · HỖ TRỢ VAY GIA ĐÌNH TRẺ',
                    heading: 'Ước tính trả góp hàng tháng sở hữu căn hộ Mizuki Park',
                    subtitle: 'Vốn ban đầu gọn nhẹ 30%, hỗ trợ vay ngân hàng đến 65–70% với lịch thanh toán giãn nhiều đợt.',
                    cta: 'Nhận bảng tính dòng tiền Trellia',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c27d48',
                    loanDefaults: { priceBillion: 3.2, downPercent: 30, ratePercent: 8.0, years: 20 }
                },
                {
                    id: 'tpl-re-mz-form',
                    type: 'form',
                    name: 'Form đăng ký xem nhà mẫu Mizuki Park',
                    badge: 'PHÒNG KINH DOANH NAM LONG · GIA PHỤNG 0833.919.268',
                    heading: 'Đặt lịch tham quan căn hộ mẫu Trellia Vista – Mizuki Park',
                    subtitle: 'Đón tiếp Thứ 4, Thứ 7 & Chủ Nhật (Sáng 9h–11h • Chiều 14h–16h) tại Nguyễn Văn Linh, Bình Hưng.',
                    cta: 'Đặt lịch tham quan nhà mẫu',
                    bg: '#24382c',
                    pad: '48px',
                    accent: '#c27d48',
                    bullets: [
                        'Trải nghiệm thực tế căn hộ mẫu Trellia Vista & môi trường sống 26 ha',
                        'Nhận trọn bộ mặt bằng, bảng giá chi tiết và ưu đãi giữ chỗ sớm',
                        'Tư vấn trực tiếp bởi Gia Phụng — PKD Nam Long (0833.919.268)'
                    ],
                    fields: ['Họ và tên quý khách', 'Số điện thoại / Zalo', 'Khung giờ xem nhà mẫu (T4 / T7 / CN)']
                },
                {
                    id: 'tpl-re-mz-footer',
                    type: 'footer',
                    name: 'Footer Mizuki Park',
                    heading: 'MIZUKI PARK 26 HA — NAM LONG · HANKYU HANSHIN · NNR',
                    subtitle: 'Đại lộ Nguyễn Văn Linh, Bình Hưng, Bình Chánh, TP.HCM • Gia Phụng: 0833.919.268',
                    cta: 'Chat Zalo 0833.919.268',
                    bg: '#17241c',
                    pad: '32px',
                    accent: '#c27d48'
                }
            ]
        },
        {
            id: 'ecom-hongto',
            industry: 'ecommerce',
            industryLabel: 'Mỹ phẩm & Quà Tết',
            name: 'Shop Hồng Tỏ Thân Thiện',
            tag: 'Nước hoa chính hãng · Hộp quà Tết yến sào',
            domain: 'shophongto.bestsell.vn',
            demoUrl: 'shop.html?shop=shophongto',
            thumb: '/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png',
            palette: ['#991b1b', '#d97706', '#fffbeb'],
            accent: '#b91c1c',
            highlights: ['Lancôme & Elizabeth Arden', 'Yến sào đỏ ánh kim', 'Quà Tết hoa xanh / đỏ'],
            prompt: 'Website bán hàng Shop Hồng Tỏ thân thiện chuyên nước hoa Pháp, Mỹ chính hãng và hộp quà Tết yến sào thượng hạng 2026.',
            blocks: [
                {
                    id: 'tpl-ht-nav',
                    type: 'header',
                    name: 'Header Shop Hồng Tỏ',
                    heading: 'SHOP HỒNG TỎ THÂN THIỆN',
                    subtitle: 'Trang chủ • Nước hoa chính hãng • Hộp quà Tết Yến sào • Tư vấn 0903178339',
                    cta: 'Nhắn Zalo tư vấn',
                    bg: '#7f1d1d',
                    pad: '16px',
                    accent: '#f59e0b'
                },
                {
                    id: 'tpl-ht-hero',
                    type: 'hero',
                    name: 'Hero Quà Tết & Nước hoa',
                    badge: 'MỸ PHẨM CHÍNH HÃNG · QUÀ TẾT SUM VẦY 2026',
                    heading: 'Trao gửi yêu thương & tri ân đẳng cấp dịp Tết 2026',
                    subtitle: 'Shop Hồng Tỏ mang đến các set quà Tết yến sào thượng phẩm, hộp tròn hoa xanh hoa đỏ trang nhã cùng bộ sưu tập nước hoa Lancôme Trésor, Elizabeth Arden White Tea chính hãng.',
                    cta: 'Khám phá bộ sưu tập',
                    secondaryCta: 'Tư vấn quà tặng',
                    image: '/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png',
                    bg: '#7f1d1d',
                    pad: '48px',
                    accent: '#f59e0b',
                    metrics: [
                        { v: '100%', l: 'Chính hãng kiểm định' },
                        { v: 'Giao hỏa tốc', l: 'Nội thành & Toàn quốc' },
                        { v: 'Thiết kế riêng', l: 'Theo ngân sách doanh nghiệp' },
                        { v: '5.0 ★', l: 'Khách hàng tin chọn' }
                    ]
                },
                {
                    id: 'tpl-ht-products',
                    type: 'ecommerce',
                    name: 'Sản phẩm & Quà Tết nổi bật',
                    badge: 'BỘ SƯU TẬP NỔI BẬT DỊP TẾT 2026',
                    heading: 'Chọn món quà hoàn hảo cho người bạn trân quý',
                    subtitle: 'Nhắn Shop Hồng Tỏ để được tư vấn dung tích nước hoa, thành phần set yến sào và mức giá ưu đãi theo số lượng.',
                    cta: 'Đặt hàng nhanh',
                    bg: '#fffbeb',
                    pad: '40px',
                    accent: '#b91c1c',
                    items: [
                        { title: 'Lancôme Trésor Eau de Parfum', price: '1.140.000đ', meta: 'Nữ tính và cổ điển, sắc hổ phách và chai thủy tinh bắt sáng', tag: 'Bán chạy nhất', image: '/saas-ui/assets/images/shophongto/lancome-tresor.png', cta: 'Tư vấn ngay' },
                        { title: 'Elizabeth Arden White Tea', price: '950.000đ', meta: 'Hương thanh nhẹ, tươi mát thanh lịch cho ngày đi làm, hẹn hò', tag: 'Hương thanh lịch', image: '/saas-ui/assets/images/shophongto/elizabeth-arden-white-tea.png', cta: 'Tư vấn ngay' },
                        { title: 'Hộp quà Tết yến sào đỏ ánh kim', price: '1.850.000đ', meta: 'Hộp đỏ nổi bật, viền vàng sang trọng, biếu người thân & đối tác', tag: 'Thượng hạng', image: '/saas-ui/assets/images/shophongto/hop-qua-tet-yen-sao-do-anh-kim.png', cta: 'Xem chi tiết' },
                        { title: 'Hộp quà Tết tròn hoa xanh', price: '1.650.000đ', meta: 'Sắc xanh nổi bật trên nền hộp đậm phối quai tre và chữ vàng', tag: 'Thanh tao', image: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-xanh.png', cta: 'Xem chi tiết' },
                        { title: 'Hộp quà Tết tròn hoa đỏ', price: '1.650.000đ', meta: 'Hoa đỏ nền đỏ trầm, điểm chữ vàng và quai tre rực rỡ', tag: 'May mắn', image: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-do.png', cta: 'Xem chi tiết' },
                        { title: 'Bộ sưu tập Quà Tết Sum Vầy 2026', price: '2.200.000đ', meta: 'Đóng gói theo ngân sách yêu cầu, quà tặng đối tác & nhân viên', tag: 'Bộ sưu tập 2026', image: '/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png', cta: 'Báo giá nhanh' }
                    ]
                },
                {
                    id: 'tpl-ht-form',
                    type: 'form',
                    name: 'Liên hệ tư vấn quà Tết',
                    badge: 'TƯ VẤN NHANH TRONG 10 PHÚT',
                    heading: 'Để lại thông tin để Shop Hồng Tỏ tư vấn mẫu quà phù hợp',
                    subtitle: 'Hỗ trợ in thiệp chúc mừng, đóng gói sang trọng và giao tận nơi theo yêu cầu.',
                    cta: 'Gửi yêu cầu tư vấn',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#b91c1c',
                    bullets: [
                        'Cam kết 100% yến sào thật, nước hoa chính hãng nguyên seal',
                        'Chiết khấu hấp dẫn cho đơn quà tặng số lượng lớn của công ty',
                        'Giao hàng đúng hẹn, kiểm tra hàng trước khi thanh toán'
                    ],
                    fields: ['Họ tên của bạn', 'Số điện thoại / Zalo', 'Mẫu quà hoặc nước hoa bạn quan tâm']
                },
                {
                    id: 'tpl-ht-footer',
                    type: 'footer',
                    name: 'Footer Shop Hồng Tỏ',
                    heading: 'SHOP HỒNG TỎ THÂN THIỆN',
                    subtitle: 'Hotline / Zalo: 0903 178 339 • Email: hongto2411@gmail.com • Website: shophongto.bestsell.vn',
                    cta: 'Gọi ngay: 0903178339',
                    bg: '#450a0a',
                    pad: '32px',
                    accent: '#f59e0b'
                }
            ]
        },
        {
            id: 'ecom-mocvi',
            industry: 'ecommerce',
            industryLabel: 'TMĐT & Bán lẻ',
            name: 'Mộc Vị Farm & Pantry',
            tag: 'Bán lẻ · SKU & Thanh toán trực tiếp',
            domain: 'mocvi-farm.bestsell.vn',
            demoUrl: 'demos/ecommerce/index.html',
            thumb: 'assets/images/farm_hero_banner.jpg',
            palette: ['#14532d', '#d97706', '#fafaf7'],
            accent: '#15803d',
            highlights: ['Biến thể 250ml/1L', 'VietQR trực tiếp', 'Combo quà biếu'],
            prompt: 'Website thương mại điện tử bán lẻ nông sản sạch Mộc Vị Farm & Pantry với danh mục biến thể dung tích, giỏ hàng và thanh toán trực tiếp về tài khoản cửa hàng.',
            blocks: [
                {
                    id: 'tpl-ec-m-nav',
                    type: 'header',
                    name: 'Header Cửa hàng Mộc Vị',
                    heading: 'MỘC VỊ FARM & PANTRY',
                    subtitle: 'Trang chủ • Sản phẩm • Combo Quà tặng • Câu chuyện • Liên hệ',
                    cta: 'Giỏ hàng (3)',
                    bg: '#14532d',
                    pad: '16px',
                    accent: '#d97706'
                },
                {
                    id: 'tpl-ec-m-hero',
                    type: 'hero',
                    name: 'Hero Thương hiệu Nông sản',
                    badge: '100% LÊN MEN TỰ NHIÊN · CHỨNG NHẬN OCOP 4 SAO',
                    heading: 'Nông sản lên men thủ công chuẩn sạch từ nhà vườn Việt',
                    subtitle: 'Ủ men tự nhiên suốt 12 tháng trong chum sành, không đường tinh luyện, không chất bảo quản. Giao lạnh nhanh toàn quốc và thanh toán trực tiếp về tài khoản nhà vườn.',
                    cta: 'Mua sắm ngay hôm nay',
                    secondaryCta: 'Xem chứng nhận kiểm định',
                    image: 'assets/images/farm_hero_banner.jpg',
                    bg: '#14532d',
                    pad: '48px',
                    accent: '#d97706',
                    metrics: [
                        { v: '12 Tháng', l: 'Ủ men tự nhiên' },
                        { v: '18.500+', l: 'Gia đình tin dùng' },
                        { v: '2 Giờ', l: 'Giao nội thành' },
                        { v: '4.9 ★', l: 'Đánh giá thực tế' }
                    ]
                },
                {
                    id: 'tpl-ec-m-prod',
                    type: 'ecommerce',
                    name: 'Sản phẩm bán chạy theo SKU',
                    badge: 'BỘ SƯU TẬP BÁN CHẠY NHẤT',
                    heading: 'Chọn dung tích phù hợp cho gia đình & quà biếu',
                    subtitle: 'Đầy đủ lựa chọn chai 250ml dùng thử, 500ml tiết kiệm và hộp quà doanh nghiệp thiết kế riêng.',
                    cta: 'Xem toàn bộ cửa hàng',
                    bg: '#faf8f5',
                    pad: '40px',
                    accent: '#15803d',
                    items: [
                        { title: 'Giấm Táo Mèo Lên Men Tự Nhiên', price: '165.000đ', meta: '250ml / 500ml / 1 Lít · Còn 42 chai', tag: 'Best Seller', image: 'assets/images/demo1_giam_tao_meo.jpg', cta: 'Thêm vào giỏ' },
                        { title: 'Mật Ong Hoa Nhãn Rừng Nguyên Chất', price: '240.000đ', meta: 'Hũ thủy tinh 500ml · Thu hoạch vụ mới', tag: 'Nguyên chất', image: 'assets/images/demo1_mat_ong_hoa_nhan.jpg', cta: 'Thêm vào giỏ' },
                        { title: 'Hộp Quà Nông Sản Gia Đình Xanh', price: '490.000đ', meta: 'Set 4 đặc sản + Thiệp chúc thủ công', tag: 'Quà tặng VIP', image: 'assets/images/demo1_hop_qua_nong_san.jpg', cta: 'Đặt combo' }
                    ]
                },
                {
                    id: 'tpl-ec-m-feat',
                    type: 'features',
                    name: 'Quy trình 4 bước minh bạch',
                    badge: 'CAM KẾT CHẤT LƯỢNG TỪ VƯỜN ĐẾN BÀN ĂN',
                    heading: 'Mỗi lô hàng đều có mã QR truy xuất nguồn gốc rõ ràng',
                    subtitle: 'Khách hàng kiểm tra được ngày thu hoạch, vùng nguyên liệu và phiếu kiểm nghiệm vi sinh ngay trên nhãn chai.',
                    cta: 'Tìm hiểu câu chuyện nhà vườn',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#15803d',
                    items: [
                        { icon: 'fa-seedling', title: 'Nguyên liệu hữu cơ', desc: 'Thu hái đúng độ chín tại nông trại liên kết Tây Bắc & Lâm Đồng.' },
                        { icon: 'fa-flask', title: 'Lên men chậm 12 tháng', desc: 'Giữ trọn enzyme lợi khuẩn tự nhiên, vị thanh dịu dễ uống.' },
                        { icon: 'fa-truck-fast', title: 'Đóng gói chống vỡ', desc: 'Bảo hành đổi mới 100% miễn phí nếu có sự cố khi vận chuyển.' },
                        { icon: 'fa-qrcode', title: 'Thanh toán VietQR / COD', desc: 'Chuyển khoản trực tiếp về tài khoản cửa hàng, không qua trung gian.' }
                    ]
                },
                {
                    id: 'tpl-ec-m-form',
                    type: 'form',
                    name: 'Form đặt sỉ & quà doanh nghiệp',
                    badge: 'CHIẾT KHẤU SỈ & QUÀ TẾT DOANH NGHIỆP ĐẾN 25%',
                    heading: 'Nhận báo giá đại lý & thiết kế hộp quà in logo riêng',
                    subtitle: 'Hỗ trợ xuất hóa đơn VAT đầy đủ, gửi mẫu dùng thử tận văn phòng trong 24 giờ.',
                    cta: 'Nhận báo giá sỉ ngay',
                    bg: '#14532d',
                    pad: '48px',
                    accent: '#d97706',
                    bullets: [
                        'In logo doanh nghiệp & thiệp chúc theo nhận diện thương hiệu',
                        'Chiết khấu bậc thang từ 15% đến 28% theo số lượng',
                        'Giao hàng đa điểm toàn quốc đúng lịch hẹn'
                    ],
                    fields: ['Tên liên hệ / Doanh nghiệp', 'Số điện thoại / Zalo', 'Số lượng dự kiến']
                },
                {
                    id: 'tpl-ec-m-footer',
                    type: 'footer',
                    name: 'Footer Mộc Vị Farm',
                    heading: 'MỘC VỊ FARM & PANTRY',
                    subtitle: 'Showroom: 142 Thảo Điền, TP. Thủ Đức • Hotline: 0908 456 789 • hello@mocvifarm.vn',
                    cta: 'Theo dõi Fanpage',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#d97706'
                }
            ]
        },
        {
            id: 'ecom-aurasleep',
            industry: 'ecommerce',
            industryLabel: 'TMĐT & Bán lẻ',
            name: 'AuraSleep Landing CRO',
            tag: 'Landing bán hàng · Chuyển đổi cao',
            domain: 'aurasleep.bestsell.vn',
            demoUrl: 'demos/landing-sales/index.html',
            thumb: 'assets/images/demo3_aurasleep_pillow_hero.jpg',
            palette: ['#111827', '#059669', '#f8fafc'],
            accent: '#059669',
            highlights: ['Ưu đãi Combo -35%', 'Ngủ thử 30 đêm', 'Đặt hàng 1 bước'],
            prompt: 'Landing page bán hàng chuyển đổi cao CRO cho gối công thái học AuraSleep với ưu đãi combo, cam kết ngủ thử 30 đêm và đặt hàng nhanh 1 bước.',
            blocks: [
                {
                    id: 'tpl-lp-a-nav',
                    type: 'header',
                    name: 'Mini Header CRO',
                    heading: 'AURASLEEP ERGONOMIC',
                    subtitle: 'Công nghệ nâng đỡ cổ • So sánh • Chọn Combo • Đánh giá',
                    cta: 'Đặt ngay giảm 35%',
                    bg: '#09090b',
                    pad: '16px',
                    accent: '#059669'
                },
                {
                    id: 'tpl-lp-a-hero',
                    type: 'hero',
                    name: 'Hero Offer CRO',
                    badge: 'FLASH SALE HÔM NAY · MIỄN PHÍ GIAO HÀNG TOÀN QUỐC',
                    heading: 'Chấm dứt đau mỏi cổ vai gáy ngay sau 7 đêm ngủ sâu',
                    subtitle: 'Gối Memory Foam mật độ cao chuẩn y khoa ôm sát đường cong đốt sống cổ. Cam kết ngủ thử 30 đêm — không êm hoàn tiền 100% không cần lý do.',
                    cta: 'Chọn Combo tiết kiệm 35%',
                    secondaryCta: 'Xem video kiểm chứng',
                    image: 'assets/images/demo3_aurasleep_pillow_hero.jpg',
                    bg: '#09090b',
                    pad: '48px',
                    accent: '#059669',
                    metrics: [
                        { v: '30 Đêm', l: 'Ngủ thử hoàn tiền' },
                        { v: '5 Năm', l: 'Bảo hành xẹp lún' },
                        { v: '42.000+', l: 'Chiếc đã bán' },
                        { v: '98%', l: 'Khách hàng hài lòng' }
                    ]
                },
                {
                    id: 'tpl-lp-a-combo',
                    type: 'ecommerce',
                    name: 'Bảng chọn Combo tiết kiệm',
                    badge: 'CHỌN GÓI ƯU ĐÃI TỐT NHẤT',
                    heading: 'Mua Combo gia đình — Tiết kiệm đến 650.000đ',
                    subtitle: 'Tặng kèm vỏ gối lụa Tencel kháng khuẩn trị giá 290.000đ cho mọi đơn hàng đặt trong hôm nay.',
                    cta: 'Đặt hàng ngay',
                    bg: '#f8fafc',
                    pad: '40px',
                    accent: '#059669',
                    items: [
                        { title: 'Gói Trải Nghiệm (1 Gối)', price: '790.000đ', meta: 'Giá gốc 1.090.000đ · Tặng 1 vỏ gối', tag: 'Tiết kiệm 28%', image: 'assets/images/demo3_aurasleep_pillow_hero.jpg', cta: 'Chọn gói này' },
                        { title: 'Combo Cặp Đôi (2 Gối)', price: '1.390.000đ', meta: 'Chỉ 695k/chiếc · Freeship hỏa tốc', tag: 'Được chọn nhiều nhất', image: 'assets/images/tpl_05_artisan_wood.jpg', cta: 'Chọn Combo 2' },
                        { title: 'Combo Gia Đình (4 Gối)', price: '2.590.000đ', meta: 'Chỉ 647k/chiếc · Tặng 4 vỏ Tencel', tag: 'Tiết kiệm 35%', image: 'assets/images/tpl_02_aurelia_spa.jpg', cta: 'Chọn Combo 4' }
                    ]
                },
                {
                    id: 'tpl-lp-a-form',
                    type: 'form',
                    name: 'Form đặt hàng nhanh 1 bước',
                    badge: 'KIỂM TRA HÀNG TRƯỚC KHI THANH TOÁN',
                    heading: 'Hoàn tất đặt hàng trong 30 giây — Nhận ưu đãi hôm nay',
                    subtitle: 'Nhân viên xác nhận đơn trong 10 phút, giao hỏa tốc nội thành 2h và toàn quốc 2–3 ngày.',
                    cta: 'Xác nhận đặt hàng ngay',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#059669',
                    bullets: [
                        'Miễn phí đổi trả tận nhà trong 30 đêm ngủ thử',
                        'Kiểm tra độ đàn hồi & tem chính hãng trước khi trả tiền',
                        'Bảo hành 1 đổi 1 suốt 5 năm nếu xẹp lún'
                    ],
                    fields: ['Họ tên người nhận', 'Số điện thoại giao hàng', 'Địa chỉ & Combo đã chọn']
                },
                {
                    id: 'tpl-lp-a-footer',
                    type: 'footer',
                    name: 'Footer AuraSleep',
                    heading: 'AURASLEEP VIETNAM',
                    subtitle: 'Tổng đài CSKH: 1900 8998 • Bảo hành 5 năm chính hãng • support@aurasleep.vn',
                    cta: 'Tra cứu bảo hành',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#059669'
                }
            ]
        },
        {
            id: 'corp-vietan',
            industry: 'corporate',
            industryLabel: 'Doanh nghiệp B2B',
            name: 'Việt An Logistics B2B',
            tag: 'Hồ sơ năng lực & Báo giá RFP',
            domain: 'vietan-logistics.bestsell.vn',
            demoUrl: 'demos/corporate/index.html',
            thumb: 'assets/images/demo2_vietan_logistics_port_hero.jpg',
            palette: ['#0f172a', '#d97706', '#f8fafc'],
            accent: '#d97706',
            highlights: ['Dự án tiêu biểu', 'Quy trình ISO', 'Form gửi RFP'],
            prompt: 'Website doanh nghiệp B2B Việt An Logistics với hồ sơ năng lực vận tải đa phương thức, dự án tiêu biểu, quy trình chuẩn ISO và biểu mẫu yêu cầu báo giá RFP.',
            blocks: [
                {
                    id: 'tpl-cp-v-nav',
                    type: 'header',
                    name: 'Header Doanh nghiệp Việt An',
                    heading: 'VIỆT AN LOGISTICS',
                    subtitle: 'Về chúng tôi • Giải pháp • Dự án tiêu biểu • Quy trình • Báo giá RFP',
                    cta: 'Yêu cầu báo giá RFP',
                    bg: '#0f2440',
                    pad: '16px',
                    accent: '#d97706'
                },
                {
                    id: 'tpl-cp-v-hero',
                    type: 'hero',
                    name: 'Hero Năng lực B2B',
                    badge: 'ISO 9001:2015 · ĐỐI TÁC VẬN HÀNH CỦA 450+ DOANH NGHIỆP FDI',
                    heading: 'Giải pháp chuỗi cung ứng tích hợp — Đúng tiến độ, minh bạch chi phí',
                    subtitle: 'Vận tải đa phương thức đường bộ, đường biển, hàng không và hệ thống kho ngoại quan 85.000m² kết nối thông suốt 63 tỉnh thành & 42 cảng biển quốc tế.',
                    cta: 'Gửi yêu cầu báo giá RFP',
                    secondaryCta: 'Tải Hồ sơ năng lực (PDF)',
                    image: 'assets/images/demo2_vietan_logistics_port_hero.jpg',
                    bg: '#0f2440',
                    pad: '48px',
                    accent: '#d97706',
                    metrics: [
                        { v: '18 Năm', l: 'Kinh nghiệm vận hành' },
                        { v: '85.000m²', l: 'Kho bãi chuẩn quốc tế' },
                        { v: '99,4%', l: 'Tỷ lệ giao đúng hạn' },
                        { v: '450+', l: 'Khách hàng B2B' }
                    ]
                },
                {
                    id: 'tpl-cp-v-cases',
                    type: 'case_study',
                    name: 'Dự án tiêu biểu B2B',
                    badge: 'HỒ SƠ DỰ ÁN TIÊU BIỂU',
                    heading: 'Kết quả thực tế cùng các doanh nghiệp sản xuất & xuất khẩu',
                    subtitle: 'Giảm trực tiếp 18–25% chi phí vận hành nhờ mạng lưới kho bãi chủ động và quản trị WMS minh bạch.',
                    cta: 'Tải danh mục đối tác',
                    bg: '#f8fafc',
                    pad: '40px',
                    accent: '#d97706',
                    cases: SPECIALIZED_BLOCK_PRESETS.case_study.cases
                },
                {
                    id: 'tpl-cp-v-work',
                    type: 'workflow',
                    name: 'Quy trình triển khai',
                    badge: 'QUY TRÌNH 4 BƯỚC CHUẨN ISO',
                    heading: 'Triển khai nhanh gọn — Cam kết SLA rõ ràng bằng hợp đồng',
                    subtitle: 'Mỗi doanh nghiệp có 1 Account Manager chuyên trách theo sát từng lô hàng 24/7.',
                    cta: 'Đặt lịch khảo sát tuyến',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#d97706',
                    steps: SPECIALIZED_BLOCK_PRESETS.workflow.steps
                },
                {
                    id: 'tpl-cp-v-form',
                    type: 'form',
                    name: 'Form yêu cầu báo giá RFP',
                    badge: 'PHẢN HỒI BÁO GIÁ CHI TIẾT TRONG 4 GIỜ LÀM VIỆC',
                    heading: 'Gửi yêu cầu báo giá RFP & tư vấn tuyến vận chuyển',
                    subtitle: 'Chuyên gia giải pháp sẽ phân tích tuyến đường, thời gian quá cảnh và phương án tối ưu cước cho doanh nghiệp bạn.',
                    cta: 'Gửi yêu cầu RFP',
                    bg: '#0f2440',
                    pad: '48px',
                    accent: '#d97706',
                    bullets: [
                        'Bảo mật tuyệt đối thông tin lô hàng & ký NDA theo yêu cầu',
                        'Báo giá trọn gói minh bạch, không phát sinh phụ phí ẩn',
                        'Cung cấp tài khoản theo dõi hành trình trực tuyến miễn phí'
                    ],
                    fields: ['Họ tên & Chức vụ', 'Email công ty / Số điện thoại', 'Tuyến vận chuyển & Sản lượng dự kiến']
                },
                {
                    id: 'tpl-cp-v-footer',
                    type: 'footer',
                    name: 'Footer Việt An Logistics',
                    heading: 'CÔNG TY CP VIỆT AN LOGISTICS & SUPPLY CHAIN',
                    subtitle: 'Trụ sở: Tầng 14, Tower B, Quận 1, TP.HCM • Hotline B2B: (028) 3888 9900 • rfp@vietanlogistics.vn',
                    cta: 'Tải Company Profile',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#d97706'
                }
            ]
        },
        {
            id: 'tech-novacloud',
            industry: 'tech',
            industryLabel: 'Công nghệ IT',
            name: 'NovaCloud DevOps',
            tag: 'SaaS · API Docs & Bảng giá SLA',
            domain: 'novacloud.bestsell.vn',
            demoUrl: 'demos/it-tech/index.html',
            thumb: 'assets/images/tpl_03_techflow_saas.jpg',
            palette: ['#0b1120', '#0284c7', '#f1f5f9'],
            accent: '#0284c7',
            highlights: ['Code API / SDK', 'Bảng giá SLA', 'Đặt lịch Demo'],
            prompt: 'Website công nghệ thông tin SaaS NovaCloud DevOps với giới thiệu hạ tầng đám mây, trình xem mã API/SDK, bảng giá SLA và đặt lịch demo kỹ thuật.',
            blocks: [
                {
                    id: 'tpl-it-n-nav',
                    type: 'header',
                    name: 'Header NovaCloud',
                    heading: 'NOVACLOUD PLATFORM',
                    subtitle: 'Nền tảng • Modules • Tài liệu API • Bảng giá SLA • Changelog',
                    cta: 'Dùng thử miễn phí 14 ngày',
                    bg: '#0b1120',
                    pad: '16px',
                    accent: '#0284c7'
                },
                {
                    id: 'tpl-it-n-hero',
                    type: 'hero',
                    name: 'Hero Hạ tầng SaaS',
                    badge: 'SOC2 TYPE II · UPTIME SLA 99,99% · TRIỂN KHAI TRONG 5 PHÚT',
                    heading: 'Tự động hóa triển khai & giám sát hạ tầng cloud trên một nền tảng',
                    subtitle: 'Rút ngắn 70% thời gian CI/CD, tự động mở rộng cụm Kubernetes khi tải tăng đột biến và cảnh báo sự cố thông minh trước khi người dùng bị ảnh hưởng.',
                    cta: 'Đặt lịch Demo kỹ thuật 1-1',
                    secondaryCta: 'Đọc tài liệu API',
                    image: 'assets/images/tpl_03_techflow_saas.jpg',
                    bg: '#0b1120',
                    pad: '48px',
                    accent: '#0284c7',
                    metrics: [
                        { v: '99,99%', l: 'Cam kết Uptime SLA' },
                        { v: '< 18ms', l: 'Độ trễ Edge toàn cầu' },
                        { v: '70%', l: 'Giảm thời gian deploy' },
                        { v: '24/7', l: 'Kỹ sư SRE trực chiến' }
                    ]
                },
                {
                    id: 'tpl-it-n-api',
                    type: 'api_code',
                    name: 'Mã API / SDK mẫu',
                    badge: 'DEVELOPER-FIRST · REST API & SDK',
                    heading: 'Tích hợp triển khai tự động chỉ với 5 dòng mã',
                    subtitle: 'Chuyển nhanh giữa cURL, TypeScript và Python SDK — tương thích sẵn GitHub Actions & GitLab CI.',
                    cta: 'Mở API Reference',
                    bg: '#0b1120',
                    pad: '40px',
                    accent: '#0284c7',
                    snippets: SPECIALIZED_BLOCK_PRESETS.api_code.snippets
                },
                {
                    id: 'tpl-it-n-price',
                    type: 'pricing',
                    name: 'Bảng giá theo quy mô đội ngũ',
                    badge: 'MINH BẠCH THEO MỨC SỬ DỤNG',
                    heading: 'Linh hoạt từ Startup đến Enterprise',
                    subtitle: 'Bắt đầu miễn phí không cần thẻ tín dụng, nâng cấp bất cứ lúc nào khi hệ thống tăng trưởng.',
                    cta: 'So sánh đầy đủ tính năng',
                    bg: '#f8fafc',
                    pad: '40px',
                    accent: '#0284c7',
                    items: [
                        { title: 'Starter Team', price: '1.900.000đ/th', meta: 'Tối đa 10 thành viên · 500 GB băng thông', tag: 'Phổ biến cho Startup', cta: 'Bắt đầu dùng thử' },
                        { title: 'Growth Scale', price: '5.900.000đ/th', meta: 'Không giới hạn deploy · SLA 99,95% · SSO', tag: 'Khuyên dùng', cta: 'Chọn gói Growth' },
                        { title: 'Enterprise Dedicated', price: 'Liên hệ', meta: 'Private Cluster · SLA 99,99% · Kỹ sư riêng', tag: 'Ngân hàng & Tập đoàn', cta: 'Liên hệ Solution Architect' }
                    ]
                },
                {
                    id: 'tpl-it-n-form',
                    type: 'form',
                    name: 'Form đặt lịch Demo kỹ thuật',
                    badge: 'TRẢI NGHIỆM TRỰC TIẾP TRÊN KIẾN TRÚC CỦA BẠN',
                    heading: 'Đặt lịch Demo kỹ thuật cùng Solution Architect',
                    subtitle: 'Đánh giá nhanh bottleneck hiện tại và nhận lộ trình chuyển đổi hạ tầng tối ưu chi phí cloud.',
                    cta: 'Đặt lịch Demo 30 phút',
                    bg: '#0b1120',
                    pad: '48px',
                    accent: '#0284c7',
                    bullets: [
                        'Sandbox dùng thử 14 ngày kèm 500 USD credit hạ tầng',
                        'Hỗ trợ migration trực tiếp không gián đoạn dịch vụ',
                        'Ký cam kết SLA & bảo mật dữ liệu tiêu chuẩn quốc tế'
                    ],
                    fields: ['Họ tên & Vai trò (CTO / Tech Lead)', 'Email doanh nghiệp', 'Quy mô hệ thống & Cloud hiện tại']
                },
                {
                    id: 'tpl-it-n-footer',
                    type: 'footer',
                    name: 'Footer NovaCloud',
                    heading: 'NOVACLOUD DEVOPS & DATA PLATFORM',
                    subtitle: 'Status: All Systems Operational • Docs • Security • enterprise@novacloud.io',
                    cta: 'Xem API Reference',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#0284c7'
                }
            ]
        },
        {
            id: 'srv-aurelia',
            industry: 'services',
            industryLabel: 'Spa & Dịch vụ',
            name: 'Aurelia Beauty & Spa',
            tag: 'Thẩm mỹ · Liệu trình & Chọn giờ hẹn',
            domain: 'aurelia-spa.bestsell.vn',
            demoUrl: 'demos/services/index.html',
            thumb: 'assets/images/spa_pro_luxury_wellness_hero.jpg',
            palette: ['#4a2535', '#c08467', '#faf5f0'],
            accent: '#c08467',
            highlights: ['Bảng giá liệu trình', 'Chọn khung giờ hẹn', 'Không gian 5 sao'],
            prompt: 'Website spa làm đẹp và chăm sóc sức khỏe Aurelia Beauty & Spa với bảng liệu trình minh bạch, hình ảnh không gian thư giãn 5 sao và đặt lịch hẹn theo khung giờ.',
            blocks: [
                {
                    id: 'tpl-sp-a-nav',
                    type: 'header',
                    name: 'Header Aurelia Spa',
                    heading: 'AURELIA BEAUTY & SPA',
                    subtitle: 'Liệu trình • Bảng giá • Chọn giờ hẹn • Không gian • Liên hệ',
                    cta: 'Đặt lịch ngay',
                    bg: '#4a2535',
                    pad: '16px',
                    accent: '#c08467'
                },
                {
                    id: 'tpl-sp-a-hero',
                    type: 'hero',
                    name: 'Hero Không gian Spa 5 sao',
                    badge: 'ƯU ĐÃI KHÁCH LẦN ĐẦU · GIẢM 30% LIỆU TRÌNH SIGNATURE',
                    heading: 'Đánh thức vẻ đẹp nguyên bản trong không gian trị liệu tĩnh lặng',
                    subtitle: 'Kết hợp tinh hoa thảo mộc hữu cơ châu Âu cùng công nghệ trẻ hóa không xâm lấn được bác sĩ da liễu trực tiếp thiết kế phác đồ riêng cho từng làn da.',
                    cta: 'Đặt lịch hẹn giữ ưu đãi 30%',
                    secondaryCta: 'Xem menu liệu trình',
                    image: 'assets/images/spa_pro_luxury_wellness_hero.jpg',
                    bg: '#4a2535',
                    pad: '48px',
                    accent: '#c08467',
                    metrics: [
                        { v: '12+ Năm', l: 'Chuyên gia trị liệu' },
                        { v: '100%', l: 'Dược mỹ phẩm chính hãng' },
                        { v: 'Phòng VIP', l: 'Riêng tư tuyệt đối' },
                        { v: '4.9 ★', l: 'Trên 3.200 lượt đặt' }
                    ]
                },
                {
                    id: 'tpl-sp-a-menu',
                    type: 'ecommerce',
                    name: 'Menu liệu trình nổi bật',
                    badge: 'LIỆU TRÌNH ĐƯỢC YÊU THÍCH NHẤT',
                    heading: 'Bảng liệu trình chăm sóc da & thư giãn chuẩn chuyên gia',
                    subtitle: 'Giá niêm yết minh bạch, không chèo kéo phát sinh phụ phí — bao gồm soi da chuyên sâu và trà thảo mộc.',
                    cta: 'Xem toàn bộ menu dịch vụ',
                    bg: '#faf8f5',
                    pad: '40px',
                    accent: '#c08467',
                    items: [
                        { title: 'Phục Hồi Da Tầng Sâu HydraGlow', price: '890.000đ', meta: '75 phút · Soi da + Điện di tinh chất', tag: 'Bán chạy nhất', image: 'assets/images/spa_mega_treatment_layout.jpg', cta: 'Đặt lịch gói này' },
                        { title: 'Trị Liệu Cổ Vai Gáy Đá Nóng Thảo Mộc', price: '650.000đ', meta: '90 phút · Phòng đơn yên tĩnh', tag: 'Thư giãn sâu', image: 'assets/images/tpl_02_aurelia_spa.jpg', cta: 'Đặt lịch gói này' },
                        { title: 'Liệu Trình Trẻ Hóa Nâng Cơ Premium', price: '2.400.000đ', meta: '90 phút · Bác sĩ da liễu trực tiếp', tag: 'Hiệu quả sau 1 buổi', image: 'assets/images/spa_mega_clinic_hero.jpg', cta: 'Tư vấn 1-1' }
                    ]
                },
                {
                    id: 'tpl-sp-a-book',
                    type: 'booking',
                    name: 'Chọn khung giờ hẹn',
                    badge: 'GIỮ PHÒNG VIP · XÁC NHẬN TRONG 5 PHÚT',
                    heading: 'Chọn khung giờ thuận tiện cho buổi trị liệu của bạn',
                    subtitle: 'Linh hoạt dời lịch miễn phí trước 3 giờ hẹn · Miễn phí soi da VISIA 8 chỉ số.',
                    cta: 'Xác nhận giữ khung giờ này',
                    bg: '#ffffff',
                    pad: '40px',
                    accent: '#c08467',
                    slots: SPECIALIZED_BLOCK_PRESETS.booking.slots,
                    specialist: SPECIALIZED_BLOCK_PRESETS.booking.specialist
                },
                {
                    id: 'tpl-sp-a-form',
                    type: 'form',
                    name: 'Form đặt lịch hẹn theo khung giờ',
                    badge: 'GIỮ PHÒNG RIÊNG · KHÔNG PHẢI CHỜ ĐỢI',
                    heading: 'Đặt lịch hẹn trước để nhận ưu đãi 30% buổi đầu tiên',
                    subtitle: 'Chọn dịch vụ và khung giờ thuận tiện — lễ tân xác nhận lịch hẹn qua Zalo trong 5 phút.',
                    cta: 'Xác nhận đặt lịch hẹn',
                    bg: '#4a2535',
                    pad: '48px',
                    accent: '#c08467',
                    bullets: [
                        'Miễn phí soi da VISIA phân tích 8 chỉ số chuyên sâu',
                        'Linh hoạt dời lịch miễn phí trước 3 giờ hẹn',
                        'Bãi đậu ô tô riêng & đón tiếp trà thảo mộc ấm'
                    ],
                    fields: ['Họ và tên quý khách', 'Số điện thoại / Zalo', 'Dịch vụ & Khung giờ mong muốn']
                },
                {
                    id: 'tpl-sp-a-footer',
                    type: 'footer',
                    name: 'Footer Aurelia Spa',
                    heading: 'AURELIA BEAUTY & WELLNESS SPA',
                    subtitle: '26 Ngô Thời Nhiệm, Quận 3, TP.HCM • Mở cửa: 09:00 – 21:00 mỗi ngày • Hotline: 0902 555 888',
                    cta: 'Nhắn Zalo giữ lịch',
                    bg: '#09090b',
                    pad: '32px',
                    accent: '#c08467'
                }
            ]
        }
    ];

    function detectIndustryFromPrompt(text) {
        const lower = String(text || '').toLocaleLowerCase('vi');
        if (/bất động sản|căn hộ|biệt thự|shophouse|dự án|chung cư|đất nền|nhà phố|nhà mẫu|mặt bằng|khoản vay|real estate/.test(lower)) return 'realestate';
        if (/spa|thẩm mỹ|làm đẹp|nha khoa|phòng khám|cà phê|cafe|nhà hàng|f&b|đặt lịch|salon/.test(lower)) return 'services';
        if (/công nghệ|saas|phần mềm|devops|cloud|api|it\b|ứng dụng/.test(lower)) return 'tech';
        if (/doanh nghiệp|b2b|logistics|vận tải|chuỗi cung ứng|rfp|xây dựng|luật|tư vấn/.test(lower)) return 'corporate';
        if (/thương mại|tmđt|bán lẻ|cửa hàng|nông sản|mỹ phẩm|thời trang|sku|giỏ hàng|combo|landing/.test(lower)) return 'ecommerce';
        return 'all';
    }

    function cloneTemplateBlocks(tpl, customPrompt) {
        const stamp = Date.now();
        const blocks = JSON.parse(JSON.stringify(tpl.blocks)).map((blk, idx) => ({
            ...blk,
            id: `${tpl.id.replace(/[^a-z0-9]/gi, '_')}_${idx}_${stamp}`
        }));
        if (customPrompt && customPrompt.trim()) {
            const hero = blocks.find(b => b.type === 'hero');
            if (hero && !customPrompt.toLowerCase().includes(tpl.name.toLowerCase())) {
                hero.promptHint = customPrompt.trim().slice(0, 140);
            }
        }
        return blocks;
    }

    function buildBlockFromPreset(presetKey, accentOverride) {
        const preset = SPECIALIZED_BLOCK_PRESETS[presetKey];
        if (!preset) return null;
        const copy = JSON.parse(JSON.stringify(preset));
        copy.id = `blk_${copy.type}_${Date.now()}`;
        if (accentOverride) copy.accent = accentOverride;
        return copy;
    }

    window.BestSellBuilderTemplates = {
        INDUSTRIES: BUILDER_INDUSTRIES,
        TEMPLATES: BUILDER_TEMPLATES,
        BLOCK_PRESETS: SPECIALIZED_BLOCK_PRESETS,
        INDUSTRY_SUGGESTED_KEYS,
        detectIndustryFromPrompt,
        cloneTemplateBlocks,
        buildBlockFromPreset,
        getById(id) {
            return BUILDER_TEMPLATES.find(t => t.id === id) || null;
        },
        getByIndustry(ind) {
            if (!ind || ind === 'all') return BUILDER_TEMPLATES;
            return BUILDER_TEMPLATES.filter(t => t.industry === ind);
        }
    };
})();
