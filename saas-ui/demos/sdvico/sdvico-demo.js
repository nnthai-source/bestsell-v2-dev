(function () {
    'use strict';

    const IMO_AIS_URL = 'https://www.imo.org/en/ourwork/safety/pages/ais.aspx';
    const STARLINK_MINI_DOC_URL = 'https://starlink.com/us/support/article/2ac9f147-2938-d97b-5a39-bd1fc7f6fa10';
    const VISHIPEL_VIFISH24_DOC_URL = 'https://vishipel.com.vn/khach-hang/cuc-thuy-san-chinh-thuc-cong-nhan-thiet-bi-gsht-tau-ca-vifish-24-dat-chuan-nghi-dinh-41-2026-nd-cp.htm';

    const EQUIPMENT = [
        {
            id: 'starlink-mini',
            model: 'STARLINK-MINI',
            name: 'Starlink Mini (SpaceX)',
            category: 'satellite-conn',
            categoryLabel: 'Kết nối vệ tinh',
            icon: 'fa-satellite-dish',
            image: null,
            imageAlt: '',
            imageStatus: 'missing',
            imageCaption: 'Chưa có ảnh thiết bị.',
            summary: 'Trạm internet vệ tinh nhỏ gọn tích hợp Wi-Fi phục vụ truyền dữ liệu vận hành, gửi báo cáo và kết nối trên tàu.',
            specsVerified: true,
            specsHeading: 'Thông số đối chiếu từ hãng',
            verifiedSpecs: [
                { label: 'Chuẩn bảo vệ & kích thước', value: 'IP67 Type 4 • 298,5 × 259 × 38,5 mm (1,10 kg)' },
                { label: 'Công suất & nguồn DC', value: 'Trung bình 25–40W • Ngõ vào 12–48V (60W)' }
            ],
            specSourceLabel: 'SpaceX Starlink Specifications & Support',
            specSourceUrl: STARLINK_MINI_DOC_URL,
            sourceRef: 'Danh mục 5 nhóm thiết bị SDVICO trong hồ sơ V1 (thao-rita.bestsell.vn)',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Chưa có bài giá khớp model/biến thể trên BestSell.vn hoặc nguồn V1 đối chiếu được.',
                sourceUrl: null,
                publishedDate: null,
                vatAndFees: 'Xác nhận rõ thiết bị, phụ kiện, VAT và chi phí lắp đặt khi nhận báo giá.'
            },
            docStatus: 'available',
            docStatusLabel: 'Có liên kết tài liệu hãng',
            docs: [
                { label: 'Starlink Mini — Tài liệu sản phẩm & ảnh trên trang hãng', url: STARLINK_MINI_DOC_URL, kind: 'Trang hãng' },
                { label: 'Starlink Specifications (SpaceX)', url: 'https://www.starlink.com/specifications', kind: 'Thông số hãng' },
                { label: 'Starlink Support Center (SpaceX)', url: 'https://www.starlink.com/support', kind: 'Hỗ trợ kỹ thuật hãng' }
            ],
            datasheetNote: 'Đối chiếu vùng phủ gói dịch vụ theo tuyến, vị trí lắp đặt thoáng tầm nhìn và điều kiện nguồn cấp theo tài liệu chính thức của SpaceX Starlink khi nhận báo giá.',
            verifyChecklist: [
                'Kiểm tra vùng phủ gói dịch vụ theo tuyến hải trình dự kiến trên trang chính thức Starlink.',
                'Xác nhận vị trí lắp đặt trên tàu có tầm nhìn thoáng bầu trời.',
                'Đối chiếu nguồn điện DC 12–48V (60W) và số lượng thiết bị truy cập đồng thời.'
            ]
        },
        {
            id: 'vifish-24',
            model: 'VIFISH.24',
            name: 'Thiết bị hàng hải VIFISH.24 (VISHIPEL)',
            category: 'marine-comm',
            categoryLabel: 'Liên lạc & giám sát',
            icon: 'fa-tower-broadcast',
            image: null,
            imageAlt: '',
            imageStatus: 'missing',
            imageCaption: 'Chưa có ảnh thiết bị.',
            summary: 'Thiết bị giám sát hành trình tàu cá qua vệ tinh hỗ trợ truyền vị trí, cảnh báo vùng cấm và gửi điện khẩn cấp tới Đài Thông tin duyên hải.',
            specsVerified: true,
            specsHeading: 'Thông số đối chiếu từ hãng',
            verifiedSpecs: [
                { label: 'Chuẩn công nhận', value: 'Đạt chuẩn Nghị định 41/2026/NĐ-CP (Cục Thủy sản & Kiểm ngư)' },
                { label: 'Pin dự phòng & liên lạc', value: 'Pin dự phòng đến 48 giờ • Gửi điện 2 chiều & SOS' }
            ],
            specSourceLabel: 'Công bố VISHIPEL (19/05/2026)',
            specSourceUrl: VISHIPEL_VIFISH24_DOC_URL,
            sourceRef: 'Danh mục 5 nhóm thiết bị SDVICO trong hồ sơ V1 (thao-rita.bestsell.vn)',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Chưa có bài giá khớp model/biến thể trên BestSell.vn hoặc nguồn V1 đối chiếu được.',
                sourceUrl: null,
                publishedDate: null,
                vatAndFees: 'Xác nhận chi phí thiết bị, gói thuê bao vệ tinh, VAT và công lắp đặt khi báo giá.'
            },
            docStatus: 'available',
            docStatusLabel: 'Có hồ sơ VISHIPEL & nguồn IMO AIS',
            docs: [
                { label: 'Hồ sơ công nhận VIFISH.24 theo NĐ 41/2026/NĐ-CP (VISHIPEL)', url: VISHIPEL_VIFISH24_DOC_URL, kind: 'Tài liệu công bố hãng' },
                { label: 'Cổng thông tin chính thức VISHIPEL', url: 'https://vishipel.com.vn/', kind: 'Cổng nhà cung cấp' },
                { label: 'IMO — Automatic Identification Systems (AIS)', url: IMO_AIS_URL, kind: 'Quy chuẩn quốc tế IMO' }
            ],
            datasheetNote: 'Thông số lắp đặt, nguồn cấp và cấu hình thuê bao cụ thể được đối chiếu theo hồ sơ công bố chính thức của VISHIPEL và quy định nhận dạng/an toàn hàng hải (IMO AIS).',
            verifyChecklist: [
                'Đối chiếu hồ sơ công nhận VIFISH.24 theo Nghị định 41/2026/NĐ-CP trên trang VISHIPEL.',
                'Đối chiếu yêu cầu hệ thống nhận dạng tự động (AIS) theo quy định của IMO nếu tàu lắp đồng bộ.',
                'Kiểm tra nguồn điện trên tàu và xác nhận tính tương thích bởi người phụ trách kỹ thuật.'
            ]
        },
        {
            id: 'thuraya-sat',
            model: 'THURAYA',
            name: 'Điện thoại vệ tinh Thuraya',
            category: 'marine-comm',
            categoryLabel: 'Liên lạc & giám sát',
            icon: 'fa-phone-volume',
            image: null,
            imageAlt: '',
            imageStatus: 'missing',
            imageCaption: 'Chưa có ảnh thiết bị (chờ xác minh đúng biến thể máy).',
            summary: 'Thiết bị liên lạc thoại vệ tinh giúp duy trì kết nối vận hành độc lập khi tàu hoạt động ngoài vùng phủ sóng di động mặt đất.',
            specsVerified: false,
            specsHeading: 'Thông tin cần xác nhận',
            verifiedSpecs: [
                { label: 'Xác minh biến thể', value: 'Chờ chốt model cụ thể (máy cầm tay / trạm gắn tàu)' },
                { label: 'Phạm vi đối chiếu', value: 'Vùng phủ vệ tinh Thuraya & gói SIM theo hải trình' }
            ],
            specSourceLabel: 'Hồ sơ V1 SDVICO & cổng hãng Thuraya',
            specSourceUrl: 'https://www.thuraya.com/',
            sourceRef: 'Danh mục 5 nhóm thiết bị SDVICO trong hồ sơ V1 (thao-rita.bestsell.vn)',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Chưa có bài giá khớp phiên bản máy Thuraya trên BestSell.vn hoặc nguồn V1 đối chiếu được.',
                sourceUrl: null,
                publishedDate: null,
                vatAndFees: 'Tách riêng chi phí máy, SIM/gói cước, phụ kiện dự phòng và VAT theo báo giá.'
            },
            docStatus: 'partial',
            docStatusLabel: 'Có cổng hãng Thuraya (chờ chọn đúng model)',
            docs: [
                { label: 'Thuraya Official Website (Satellite Communications)', url: 'https://www.thuraya.com/', kind: 'Cổng hãng sản xuất' }
            ],
            datasheetNote: 'Phiên bản máy (cầm tay hoặc trạm gắn tàu), vùng phủ sóng và phụ kiện/SIM dịch vụ được xác nhận chi tiết theo tài liệu hãng Thuraya và tuyến khai thác khi lập báo giá.',
            verifyChecklist: [
                'Xác nhận tuyến khai thác nằm trong vùng phủ dịch vụ Thuraya.',
                'Đối chiếu đúng model máy cụ thể (biến thể cầm tay / gắn tàu), pin và phụ kiện cần mua kèm.',
                'Tách rõ nhu cầu máy chính và máy/phụ kiện dự phòng.'
            ]
        },
        {
            id: 'sea250',
            model: 'SEA250',
            name: 'Máy lọc nước biển SEA250',
            category: 'vessel-tech',
            categoryLabel: 'Thiết bị kỹ thuật tàu biển',
            icon: 'fa-droplet',
            image: null,
            imageAlt: '',
            imageStatus: 'missing',
            imageCaption: 'Chưa có ảnh thiết bị.',
            summary: 'Hệ thống lọc nước biển cung cấp nước ngọt phục vụ sinh hoạt và vận hành cho thủy thủ đoàn trên các hải trình dài ngày.',
            specsVerified: false,
            specsHeading: 'Thông tin cần xác nhận',
            verifiedSpecs: [
                { label: 'Tài liệu thông số', value: 'Chưa có PDF datasheet công khai cho mã SEA250' },
                { label: 'Hạng mục đối chiếu', value: 'Công suất lọc, nguồn điện & kích thước khoang máy' }
            ],
            specSourceLabel: 'Đối chiếu trực tiếp theo datasheet SDVICO',
            specSourceUrl: 'https://sdvico.vn/',
            sourceRef: 'Danh mục 5 nhóm thiết bị SDVICO trong hồ sơ V1 (thao-rita.bestsell.vn)',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Chưa có bài giá khớp model SEA250 trên BestSell.vn hoặc nguồn V1 đối chiếu được.',
                sourceUrl: null,
                publishedDate: null,
                vatAndFees: 'Xác nhận cấu hình bơm, màng lọc, phụ kiện lắp đặt và VAT khi gửi báo giá.'
            },
            docStatus: 'missing',
            docStatusLabel: 'Thiếu link datasheet hãng theo model',
            docs: [
                { label: 'Trang tham chiếu giải pháp SDVICO (chưa có PDF model SEA250)', url: 'https://sdvico.vn/', kind: 'Tham chiếu đơn vị cung cấp' }
            ],
            datasheetNote: 'Hiện chưa có liên kết PDF datasheet công khai riêng cho mã SEA250. Công suất, nguồn điện, kích thước lắp đặt và vật tư tiêu hao được SDVICO cung cấp theo datasheet chính thức khi tiếp nhận yêu cầu báo giá.',
            verifyChecklist: [
                'Yêu cầu SDVICO gửi kèm PDF datasheet chính thức của model SEA250 để đối chiếu.',
                'Kiểm tra nguồn điện và không gian lắp đặt thực tế trong khoang máy.',
                'Đối chiếu cổng kết nối đường ống và vật tư lọc thay thế với bộ phận kỹ thuật.'
            ]
        },
        {
            id: 'sf300b',
            model: 'SF300B',
            name: 'Máy lọc dầu SF300B',
            category: 'vessel-tech',
            categoryLabel: 'Thiết bị kỹ thuật tàu biển',
            icon: 'fa-oil-can',
            image: null,
            imageAlt: '',
            imageStatus: 'missing',
            imageCaption: 'Chưa có ảnh thiết bị.',
            summary: 'Thiết bị lọc dầu kỹ thuật hỗ trợ tách tạp chất và bảo vệ hệ thống máy tàu trong quá trình vận hành và bảo trì.',
            specsVerified: false,
            specsHeading: 'Thông tin cần xác nhận',
            verifiedSpecs: [
                { label: 'Tài liệu thông số', value: 'Chưa có PDF datasheet công khai cho mã SF300B' },
                { label: 'Hạng mục đối chiếu', value: 'Lưu lượng lọc, nguồn cấp & cổng kết nối đường dầu' }
            ],
            specSourceLabel: 'Đối chiếu trực tiếp theo datasheet SDVICO',
            specSourceUrl: 'https://sdvico.vn/',
            sourceRef: 'Danh mục 5 nhóm thiết bị SDVICO trong hồ sơ V1 (thao-rita.bestsell.vn)',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Chưa có bài giá khớp model SF300B trên BestSell.vn hoặc nguồn V1 đối chiếu được.',
                sourceUrl: null,
                publishedDate: null,
                vatAndFees: 'Xác nhận máy chính, lõi lọc dự phòng, chi phí giao hàng/lắp đặt và VAT khi báo giá.'
            },
            docStatus: 'missing',
            docStatusLabel: 'Thiếu link datasheet hãng theo model',
            docs: [
                { label: 'Trang tham chiếu giải pháp SDVICO (chưa có PDF model SF300B)', url: 'https://sdvico.vn/', kind: 'Tham chiếu đơn vị cung cấp' }
            ],
            datasheetNote: 'Hiện chưa có liên kết PDF datasheet công khai riêng cho mã SF300B. Thông số lưu lượng, nguồn cấp, cổng kết nối và phụ tùng thay thế cần đối chiếu trực tiếp qua tài liệu chính thức từ SDVICO.',
            verifyChecklist: [
                'Yêu cầu SDVICO gửi kèm PDF datasheet chính thức của model SF300B trước khi đặt hàng.',
                'Ghi lại mã linh kiện/thiết bị đang dùng và chụp nhãn cổng kết nối nếu thay thế.',
                'Xác nhận tính tương thích với hệ thống vận hành bởi người phụ trách kỹ thuật.'
            ]
        }
    ];

    const CATEGORIES = [
        { key: 'all', label: 'Tất cả thiết bị' },
        { key: 'satellite-conn', label: 'Kết nối vệ tinh' },
        { key: 'marine-comm', label: 'Liên lạc & giám sát' },
        { key: 'vessel-tech', label: 'Thiết bị kỹ thuật tàu biển' }
    ];

    // Verbatim copy from 0129_codex_to_anty.md + official manufacturer & IMO AIS references per 0131
    const ARTICLES = [
        {
            id: 'art-1',
            tag: 'Bài 1 • Kết nối vệ tinh',
            title: 'Chọn giải pháp kết nối vệ tinh cho tàu: bắt đầu từ hải trình.',
            body: 'Một cấu hình phù hợp bắt đầu từ câu hỏi tàu hoạt động ở đâu, trong bao lâu và cần kết nối cho những việc gì. Tách nhu cầu liên lạc vận hành, gửi báo cáo và truy cập của thuyền viên để lập danh sách ưu tiên. Khi đối chiếu thiết bị, kiểm tra vùng phủ của gói dịch vụ theo tuyến, vị trí lắp có tầm nhìn phù hợp và điều kiện nguồn trên tàu. Trước khi yêu cầu báo giá, chuẩn bị tên tàu, tuyến khai thác dự kiến, số thiết bị truy cập và thời gian cần lắp. Các thông tin này giúp đối chiếu cấu hình và chi phí rõ ràng hơn.',
            references: [
                { label: 'SpaceX Starlink — Tài liệu thông số kỹ thuật (STARLINK-MINI)', url: 'https://www.starlink.com/specifications' },
                { label: 'SpaceX Starlink — Trung tâm hỗ trợ kỹ thuật', url: 'https://www.starlink.com/support' },
                { label: 'Thuraya — Cổng thông tin chính thức (THURAYA)', url: 'https://www.thuraya.com/' }
            ]
        },
        {
            id: 'art-2',
            tag: 'Bài 2 • Quy trình RFQ',
            title: 'Chuẩn bị yêu cầu báo giá thiết bị hàng hải trong 5 bước.',
            body: 'Ghi lại model hoặc mã linh kiện đang dùng. Chụp nhãn và các cổng kết nối nếu cần tìm thiết bị thay thế. Nêu nguồn điện, không gian lắp và thiết bị cần kết nối. Tách số lượng cần mua ngay khỏi nhu cầu dự phòng. Cuối cùng, ghi cảng bàn giao và mốc cần thiết bị. Khi nhận báo giá, kiểm tra rõ thiết bị, phụ kiện, chi phí lắp đặt và các điều kiện đi kèm để so sánh đúng phạm vi.',
            references: [
                { label: 'VISHIPEL — Cổng thông tin thiết bị giám sát (VIFISH.24)', url: 'https://vishipel.com.vn/' },
                { label: 'SDVICO — Trang tham chiếu giải pháp (SEA250 / SF300B — chờ PDF datasheet theo model)', url: 'https://sdvico.vn/' }
            ]
        },
        {
            id: 'art-3',
            tag: 'Bài 3 • Đối chiếu kỹ thuật & AIS',
            title: 'Đọc thông số thiết bị trước khi chọn model thay thế.',
            body: 'Hai model có công dụng giống nhau vẫn có thể khác về nguồn cấp, cổng kết nối hoặc kích thước lắp. Đối chiếu theo tài liệu chính thức của từng model, kiểm tra thiết bị đi kèm và ghi riêng những thông số còn thiếu. Với thiết bị thuộc hệ thống vận hành hoặc an toàn trên tàu, yêu cầu người phụ trách kỹ thuật xác nhận tính tương thích trước khi chọn phương án.',
            references: [
                { label: 'IMO — Automatic Identification Systems (AIS) (Nguồn chuẩn quốc tế cho phần AIS)', url: IMO_AIS_URL },
                { label: 'SpaceX Starlink — Thông số kỹ thuật chính thức (STARLINK-MINI)', url: 'https://www.starlink.com/specifications' },
                { label: 'VISHIPEL — Tài liệu & dịch vụ hàng hải (VIFISH.24)', url: 'https://vishipel.com.vn/' }
            ]
        },
        {
            id: 'art-4',
            tag: 'Bài 4 • Giám sát hành trình & AIS',
            title: 'VIFISH.24 và AIS phục vụ việc gì trên tàu?',
            body: 'Khi chuẩn bị lắp thiết bị cho tàu, hãy bắt đầu từ nhu cầu: bạn cần truyền dữ liệu hành trình tàu cá về bờ hay cần trao đổi thông tin nhận dạng và vị trí với tàu khác, trạm bờ?',
            paragraphs: [
                { lead: '', text: 'Khi chuẩn bị lắp thiết bị cho tàu, hãy bắt đầu từ nhu cầu: bạn cần truyền dữ liệu hành trình tàu cá về bờ hay cần trao đổi thông tin nhận dạng và vị trí với tàu khác, trạm bờ?' },
                { lead: 'VIFISH.24', text: ' là thiết bị giám sát hành trình tàu cá của VISHIPEL. Theo hồ sơ công bố của hãng, thiết bị hỗ trợ gửi điện hai chiều giữa tàu và bờ, đồng thời có chức năng gửi tín hiệu khẩn cấp đến Đài Thông tin duyên hải. Khi yêu cầu tư vấn, hãy cho biết loại tàu, thiết bị đang dùng và nhu cầu lắp mới hay nâng cấp.' },
                { lead: 'AIS', text: ' tự động trao đổi dữ liệu nhận dạng và hành trình, chẳng hạn như tên tàu, vị trí, hướng đi và tốc độ, với tàu khác hoặc trạm bờ có thiết bị phù hợp. Nếu đang chọn AIS, hãy ghi rõ nhóm tàu, thiết bị hiện hữu và nhu cầu tích hợp vào hệ thống trên tàu.' },
                { lead: 'Gửi gì khi hỏi báo giá?', text: ' Ghi loại tàu, chiều dài, cảng lắp, thiết bị hiện có và thời điểm cần lắp. Nếu chưa chắc cần loại nào, mô tả việc bạn muốn thiết bị thực hiện để đơn vị tư vấn đề xuất cấu hình phù hợp.' }
            ],
            ctaModelId: 'vifish-24',
            ctaLabel: 'Yêu cầu báo giá VIFISH.24',
            references: [
                { label: 'VISHIPEL — Công nhận thiết bị GSHT tàu cá VIFISH.24 đạt chuẩn NĐ 41/2026/NĐ-CP', url: VISHIPEL_VIFISH24_DOC_URL },
                { label: 'IMO — Automatic Identification Systems (AIS)', url: IMO_AIS_URL }
            ]
        }
    ];

    // Customer experience: 1 verified V1 scope + clearly labeled Demo Scenarios (ZERO fake reviews)
    const EXPERIENCES = [
        {
            id: 'exp-v1-case',
            badgeClass: 'status-ok',
            badgeText: 'HỒ SƠ V1 CÓ CĂN CỨ • KHÔNG DỰNG REVIEW',
            title: 'Phạm vi danh mục SDVICO trên hệ thống BestSell V1',
            targetModelId: 'starlink-mini',
            prefillNote: 'Tham chiếu phạm vi danh mục SDVICO (thao-rita.bestsell.vn) — cần tư vấn đối chiếu cấu hình và báo giá.',
            points: [
                'Đơn vị có căn cứ trong mã nguồn BestSell: CÔNG TY SDVICO – HIỆP LỰC PHÁT TRIỂN VIỆT (thao-rita.bestsell.vn).',
                'Đã cấu hình đúng 5 nhóm thiết bị tham chiếu: STARLINK-MINI, VIFISH.24, THURAYA, SEA250 và SF300B.',
                'Chưa gắn trích dẫn đánh giá, điểm sao hay số liệu doanh thu vì chưa có biên bản nghiệm thu công khai.'
            ],
            refNote: 'Nguồn đối chiếu: hồ sơ xác thực trên trang Showcase BestSell (showcase.html).'
        },
        {
            id: 'exp-demo-sat',
            badgeClass: 'status-demo',
            badgeText: 'KỊCH BẢN DEMO • KHÔNG PHẢI REVIEW THẬT',
            title: 'Kịch bản 01: Tàu khai thác dài ngày đối chiếu kết nối vệ tinh',
            targetModelId: 'starlink-mini',
            prefillNote: '[Kịch bản Demo 01] Tàu hoạt động dài ngày ngoài khơi, cần tách nhu cầu STARLINK-MINI (dữ liệu vận hành) và THURAYA (thoại dự phòng), nhờ đối chiếu vùng phủ theo tuyến.',
            points: [
                'Bối cảnh giả lập: Đội tàu cần gửi báo cáo hằng ngày và giữ liên lạc thoại dự phòng ngoài vùng sóng di động.',
                'Cách chuẩn bị RFQ: Liệt kê tuyến hải trình, nguồn điện DC/AC trên tàu, vị trí đặt anten thoáng tầm nhìn.',
                'Đầu ra mong đợi: Nhận báo giá tách rõ phần cứng chính, phụ kiện dự phòng và điều kiện gói cước theo tài liệu hãng.'
            ],
            refNote: 'Tài liệu đối chiếu: starlink.com/specifications & thuraya.com.'
        },
        {
            id: 'exp-demo-ais',
            badgeClass: 'status-demo',
            badgeText: 'KỊCH BẢN DEMO • KHÔNG PHẢI REVIEW THẬT',
            title: 'Kịch bản 02: Đối chiếu thiết bị giám sát & tiêu chuẩn AIS trên tàu',
            targetModelId: 'vifish-24',
            prefillNote: '[Kịch bản Demo 02] Kiểm tra tương thích VIFISH.24 với nguồn điện tàu và quy định hệ thống nhận dạng/an toàn hàng hải (IMO AIS), cần báo giá kèm lịch bàn giao tại cảng.',
            points: [
                'Bối cảnh giả lập: Chủ tàu chuẩn bị đợt đăng kiểm và rà soát đồng bộ thiết bị giám sát hành trình & an toàn.',
                'Cách chuẩn bị RFQ: Ghi model đang lắp, chụp nhãn cổng kết nối, xác nhận yêu cầu nhận dạng AIS theo quy định IMO.',
                'Đầu ra mong đợi: Người phụ trách kỹ thuật đối chiếu tài liệu VISHIPEL và mốc bàn giao tại cảng trước khi chốt đơn.'
            ],
            refNote: 'Tài liệu đối chiếu: vishipel.com.vn & IMO AIS (imo.org).'
        },
        {
            id: 'exp-demo-engine',
            badgeClass: 'status-demo',
            badgeText: 'KỊCH BẢN DEMO • KHÔNG PHẢI REVIEW THẬT',
            title: 'Kịch bản 03: Thay thế máy lọc nước biển / lọc dầu khoang máy',
            targetModelId: 'sea250',
            prefillNote: '[Kịch bản Demo 03] Nhu cầu thay thế thiết bị kỹ thuật khoang máy (SEA250 / SF300B), đề nghị gửi kèm PDF datasheet chính thức để kỹ thuật tàu kiểm tra kích thước & cổng ống.',
            points: [
                'Bối cảnh giả lập: Bộ phận kỹ thuật cần thay thế máy lọc nước biển SEA250 hoặc máy lọc dầu SF300B trong kỳ bảo dưỡng.',
                'Cách chuẩn bị RFQ: Đo không gian lắp đặt, chụp nhãn cổng kết nối, tách số lượng lắp ngay và vật tư lọc dự phòng.',
                'Đầu ra mong đợi: Yêu cầu SDVICO gửi kèm PDF datasheet chính thức vì 2 model này chưa có tài liệu công khai online.'
            ],
            refNote: 'Lưu ý: Chỉ duyệt phương án sau khi kỹ thuật tàu xác nhận tương thích theo datasheet chính thức.'
        }
    ];

    // Media library: 5 individual model slots (all honestly marked 'Chưa có ảnh thiết bị') + 2 clearly labeled illustrative context images (NOT model photos)
    const LIBRARY_MEDIA = [
        {
            id: 'media-starlink-missing',
            model: 'STARLINK-MINI',
            title: 'Ảnh phần cứng & lắp đặt thực tế Starlink Mini',
            status: 'missing',
            statusLabel: 'Chưa có ảnh thiết bị',
            image: null,
            imageAlt: '',
            targetModelId: 'starlink-mini',
            caption: 'Chưa có ảnh thiết bị.'
        },
        {
            id: 'media-vifish-missing',
            model: 'VIFISH.24',
            title: 'Ảnh thiết bị & lắp đặt thực tế VIFISH.24',
            status: 'missing',
            statusLabel: 'Chưa có ảnh thiết bị',
            image: null,
            imageAlt: '',
            targetModelId: 'vifish-24',
            caption: 'Đang chờ SDVICO / VISHIPEL cung cấp ảnh chụp thiết bị VIFISH.24 và ảnh lắp đặt thực tế trên tàu có quyền sử dụng.'
        },
        {
            id: 'media-thuraya-missing',
            model: 'THURAYA',
            title: 'Ảnh thiết bị & phụ kiện thực tế Thuraya',
            status: 'missing',
            statusLabel: 'Chưa có ảnh thiết bị',
            image: null,
            imageAlt: '',
            targetModelId: 'thuraya-sat',
            caption: 'Đang chờ SDVICO xác nhận đúng biến thể model Thuraya và cung cấp ảnh thiết bị/lắp đặt có bản quyền.'
        },
        {
            id: 'media-sea250-missing',
            model: 'SEA250',
            title: 'Ảnh thiết bị & lắp đặt Máy lọc nước biển SEA250',
            status: 'missing',
            statusLabel: 'Chưa có ảnh thiết bị',
            image: null,
            imageAlt: '',
            targetModelId: 'sea250',
            caption: 'Chưa có ảnh chụp thực tế máy lọc nước biển SEA250 có nguồn và quyền sử dụng từ SDVICO.'
        },
        {
            id: 'media-sf300b-missing',
            model: 'SF300B',
            title: 'Ảnh thiết bị & lắp đặt Máy lọc dầu SF300B',
            status: 'missing',
            statusLabel: 'Chưa có ảnh thiết bị',
            image: null,
            imageAlt: '',
            targetModelId: 'sf300b',
            caption: 'Chưa có ảnh chụp thực tế máy lọc dầu SF300B có nguồn và quyền sử dụng từ SDVICO.'
        },
        {
            id: 'media-port-context',
            model: 'Bối cảnh minh họa',
            title: 'Cảng hàng hải & tàu container lúc hoàng hôn (Ảnh bối cảnh)',
            status: 'context',
            statusLabel: 'Ảnh bối cảnh minh họa • Không đại diện model',
            image: '../../assets/images/demo2_vietan_logistics_port_hero.jpg',
            imageAlt: 'Ảnh bối cảnh minh họa: tàu container và cần cẩu cảng biển lúc hoàng hôn',
            caption: 'Ảnh bối cảnh cảng biển thuộc kho tài nguyên nội bộ BestSell (dùng cho nền Hero; không dùng làm ảnh nhận diện bất kỳ model thiết bị nào).'
        },
        {
            id: 'media-marina-context',
            model: 'Bối cảnh minh họa',
            title: 'Bến du thuyền & cầu cảng ven biển (Ảnh bối cảnh)',
            status: 'context',
            statusLabel: 'Ảnh bối cảnh minh họa • Không đại diện model',
            image: '../../assets/images/re_ext_resort_yacht_marina_gallery.jpg',
            imageAlt: 'Ảnh bối cảnh minh họa: bến du thuyền và cầu cảng ven biển',
            caption: 'Ảnh bối cảnh bến tàu ven biển thuộc kho tài nguyên nội bộ BestSell (chỉ minh họa bối cảnh; không dùng làm ảnh nhận diện bất kỳ model thiết bị nào).'
        }
    ];

    const LIBRARY_DOCS = [
        {
            id: 'doc-starlink',
            model: 'STARLINK-MINI',
            title: 'Tài liệu sản phẩm, ảnh & thông số chính hãng SpaceX Starlink',
            status: 'available',
            statusLabel: 'Có tài liệu hãng chính thức',
            description: 'Xem hình ảnh Starlink Mini trực tiếp trên trang hỗ trợ SpaceX cùng thông số chuẩn IP67 Type 4, kích thước và nguồn DC 12–48V.',
            links: [
                { label: 'Xem ảnh & thông số Starlink Mini trên trang hãng', url: STARLINK_MINI_DOC_URL },
                { label: 'Starlink Specifications', url: 'https://www.starlink.com/specifications' }
            ],
            targetModelId: 'starlink-mini'
        },
        {
            id: 'doc-imo-ais',
            model: 'TIÊU CHUẨN AIS (IMO)',
            title: 'IMO — Automatic Identification Systems (AIS)',
            status: 'available',
            statusLabel: 'Nguồn chuẩn quốc tế IMO',
            description: 'Tài liệu chính thức của Tổ chức Hàng hải Quốc tế (IMO) về yêu cầu trang bị và vận hành hệ thống nhận dạng tự động (AIS) cho tàu biển.',
            links: [
                { label: 'Mở trang IMO AIS chính thức', url: IMO_AIS_URL }
            ],
            targetModelId: 'vifish-24'
        },
        {
            id: 'doc-vifish',
            model: 'VIFISH.24',
            title: 'Hồ sơ công nhận VIFISH.24 theo Nghị định 41/2026/NĐ-CP (VISHIPEL)',
            status: 'available',
            statusLabel: 'Có hồ sơ công bố VISHIPEL',
            description: 'Công bố ngày 19/05/2026 về thiết bị GSHT tàu cá VIFISH.24 đạt chuẩn Nghị định 41/2026/NĐ-CP, pin dự phòng 48 giờ, gửi điện 2 chiều và SOS.',
            links: [
                { label: 'Xem hồ sơ VIFISH.24 của VISHIPEL', url: VISHIPEL_VIFISH24_DOC_URL },
                { label: 'Cổng thông tin VISHIPEL', url: 'https://vishipel.com.vn/' }
            ],
            targetModelId: 'vifish-24'
        },
        {
            id: 'doc-thuraya',
            model: 'THURAYA',
            title: 'Cổng thông tin hãng vệ tinh Thuraya',
            status: 'available',
            statusLabel: 'Có cổng hãng (chờ chọn đúng biến thể)',
            description: 'Đối chiếu dòng thiết bị cầm tay/gắn tàu và bản đồ vùng phủ trên trang chính thức của Thuraya trước khi chốt model cụ thể.',
            links: [
                { label: 'Mở trang Thuraya (thuraya.com)', url: 'https://www.thuraya.com/' }
            ],
            targetModelId: 'thuraya-sat'
        },
        {
            id: 'doc-sea250',
            model: 'SEA250',
            title: 'Datasheet chính thức Máy lọc nước biển SEA250',
            status: 'missing',
            statusLabel: 'Thiếu liên kết tài liệu hãng theo model',
            description: 'Chưa tìm thấy liên kết PDF datasheet công khai riêng cho mã SEA250. Có thể xem trang giới thiệu chung của SDVICO hoặc gửi yêu cầu nhận PDF datasheet kèm báo giá.',
            links: [
                { label: 'Trang tham chiếu SDVICO (sdvico.vn)', url: 'https://sdvico.vn/' }
            ],
            targetModelId: 'sea250'
        },
        {
            id: 'doc-sf300b',
            model: 'SF300B',
            title: 'Datasheet chính thức Máy lọc dầu SF300B',
            status: 'missing',
            statusLabel: 'Thiếu liên kết tài liệu hãng theo model',
            description: 'Chưa tìm thấy liên kết PDF datasheet công khai riêng cho mã SF300B. Đề nghị gửi yêu cầu báo giá kèm đề nghị cung cấp PDF datasheet chính thức để đội kỹ thuật đối chiếu.',
            links: [
                { label: 'Trang tham chiếu SDVICO (sdvico.vn)', url: 'https://sdvico.vn/' }
            ],
            targetModelId: 'sf300b'
        }
    ];

    const LIB_FILTERS = [
        { key: 'all', label: 'Tất cả thư viện' },
        { key: 'media', label: 'Ảnh thiết bị & bối cảnh' },
        { key: 'docs', label: 'Tài liệu chính hãng theo model' },
        { key: 'missing', label: 'Mục đang thiếu dữ liệu' }
    ];

    let activeCategory = 'all';
    let activeLibFilter = 'all';
    let activeDetailId = null;
    let activeArticleCtaModelId = null;

    function esc(v) {
        return String(v || '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[c]);
    }

    function normalizeSearch(s) {
        return String(s || '')
            .toLocaleLowerCase('vi')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replaceAll('đ', 'd')
            .trim();
    }

    function renderFilterPills() {
        const host = document.getElementById('sdvFilterPills');
        if (!host) return;
        host.innerHTML = CATEGORIES.map(cat => {
            const count = cat.key === 'all'
                ? EQUIPMENT.length
                : EQUIPMENT.filter(it => it.category === cat.key).length;
            return `<button type="button" class="filter-pill ${activeCategory === cat.key ? 'active' : ''}" data-sdv-cat="${cat.key}">${esc(cat.label)} (${count})</button>`;
        }).join('');
    }

    const OFFICIAL_MEDIA_REFERENCES = {
        'starlink-mini': {
            url: STARLINK_MINI_DOC_URL,
            label: 'Xem ảnh Starlink Mini trên trang hãng'
        },
        'vifish-24': {
            url: VISHIPEL_VIFISH24_DOC_URL,
            label: 'Xem hồ sơ VIFISH.24 của VISHIPEL'
        },
        'thuraya-sat': {
            url: 'https://www.thuraya.com/',
            label: 'Xem danh mục thiết bị trên trang Thuraya'
        }
    };

    function officialMediaLink(modelId) {
        const reference = OFFICIAL_MEDIA_REFERENCES[modelId];
        if (!reference) return '';
        return `<a class="btn btn-outline-navy btn-sm official-media-btn" href="${esc(reference.url)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> ${esc(reference.label)}</a>`;
    }

    function renderEquipmentGrid() {
        const q = normalizeSearch(document.getElementById('sdvSearch')?.value || '');
        const list = EQUIPMENT.filter(item => {
            const catOk = activeCategory === 'all' || item.category === activeCategory;
            const hay = normalizeSearch(`${item.model} ${item.name} ${item.categoryLabel} ${item.summary}`);
            const qOk = !q || hay.includes(q);
            return catOk && qOk;
        });

        const statusEl = document.getElementById('sdvCatalogStatus');
        if (statusEl) {
            statusEl.textContent = q || activeCategory !== 'all'
                ? `Hiển thị ${list.length} / ${EQUIPMENT.length} thiết bị khớp điều kiện lọc.`
                : `Đang hiển thị toàn bộ ${EQUIPMENT.length} thiết bị tham chiếu của SDVICO.`;
        }

        const grid = document.getElementById('sdvEquipGrid');
        if (!grid) return;

        if (!list.length) {
            grid.innerHTML = `
                <div class="empty-state" id="sdvEmptyState">
                    <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                    <h3>Không tìm thấy thiết bị phù hợp</h3>
                    <p style="color:var(--muted);max-width:46ch;font-size:0.88rem;">Không có model nào khớp từ khóa hoặc nhóm lọc hiện tại. Hãy đặt lại bộ lọc hoặc nhập mã model trực tiếp vào biểu mẫu yêu cầu báo giá.</p>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
                        <button type="button" class="btn btn-navy btn-sm" data-sdv-act="reset-filters"><i class="fa-solid fa-rotate-left"></i> Đặt lại bộ lọc</button>
                        <a href="#bao-gia" class="btn btn-outline-navy btn-sm">Gửi yêu cầu tìm model</a>
                    </div>
                </div>
            `;
            return;
        }

        grid.innerHTML = list.map(item => {
            const mediaHtml = item.image
                ? `<div class="equip-media">
                       <img src="${esc(item.image)}" alt="${esc(item.imageAlt)}" loading="lazy">
                       <span class="model-badge">${esc(item.model)}</span>
                   </div>`
                : `<div class="equip-media-missing">
                       <span class="model-badge">${esc(item.model)}</span>
                       <span class="equip-media-missing-icon"><i class="fa-solid ${esc(item.icon || 'fa-microchip')}" aria-hidden="true"></i></span>
                       <span class="equip-media-missing-pill"><i class="fa-solid fa-image" aria-hidden="true"></i> Chưa có ảnh thiết bị</span>
                       <span class="equip-media-missing-sub">Đang chờ ảnh thực tế có nguồn &amp; quyền sử dụng từ SDVICO</span>
                   </div>`;
            const specsBadgeClass = item.specsVerified ? 'status-ok' : 'status-warn';
            const specsHeading = item.specsHeading || (item.specsVerified ? 'Thông số đối chiếu từ hãng' : 'Thông tin cần xác nhận');
            const specsSourcePrefix = item.specsVerified ? 'Nguồn thông số:' : 'Nguồn tham chiếu:';
            const specsHtml = (item.verifiedSpecs || []).slice(0, 2).map(sp => `
                <li>
                    <span class="equip-specs-label">${esc(sp.label)}</span>
                    <span class="equip-specs-val">${esc(sp.value)}</span>
                </li>
            `).join('');
            return `
            <article class="equip-card">
                ${mediaHtml}
                <div class="equip-body">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                        <span class="cat-tag">${esc(item.categoryLabel)}</span>
                        <span class="price-pill"><i class="fa-solid fa-tag" aria-hidden="true"></i> ${esc(item.pricing.display)}</span>
                    </div>
                    <h3>${esc(item.name)}</h3>
                    <p class="equip-desc">${esc(item.summary)}</p>
                    <ul class="equip-specs">
                        <li class="equip-specs-head">
                            <span class="status-badge ${specsBadgeClass}">${esc(specsHeading)}</span>
                        </li>
                        ${specsHtml}
                        <li class="equip-specs-src">
                            ${specsSourcePrefix} <a class="doc-link" href="${esc(item.specSourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(item.specSourceLabel)}</a>
                        </li>
                    </ul>
                    <div style="margin-top:auto;">
                        ${officialMediaLink(item.id)}
                    </div>
                </div>
                <div class="equip-actions">
                    <button type="button" class="btn btn-outline-navy btn-sm" data-sdv-detail="${esc(item.id)}"><i class="fa-solid fa-circle-info"></i> Xem chi tiết</button>
                    <button type="button" class="btn btn-gold btn-sm" data-sdv-rfq="${esc(item.id)}"><i class="fa-solid fa-file-signature"></i> Yêu cầu báo giá</button>
                </div>
            </article>
            `;
        }).join('');
    }

    function renderArticleParagraphs(art, compact) {
        if (Array.isArray(art.paragraphs) && art.paragraphs.length) {
            const list = compact ? art.paragraphs.slice(0, 2) : art.paragraphs;
            return list.map(p => `<p>${p.lead ? `<strong>${esc(p.lead)}</strong>` : ''}${esc(p.text)}</p>`).join('');
        }
        return `<p>${esc(art.body)}</p>`;
    }

    function renderArticles() {
        const host = document.getElementById('sdvArticlesGrid');
        if (!host) return;
        host.innerHTML = ARTICLES.map(art => `
            <article class="article-card" data-article-id="${esc(art.id)}">
                <span class="article-num">${esc(art.tag)}</span>
                <h3>${esc(art.title)}</h3>
                <div style="display:grid;gap:8px;flex:1;">
                    ${renderArticleParagraphs(art, true)}
                </div>
                <div class="doc-links">
                    <span class="doc-links-title"><i class="fa-solid fa-book-bookmark" aria-hidden="true"></i> Tài liệu hãng &amp; nguồn đối chiếu:</span>
                    ${art.references.map(ref => `
                        <a class="doc-link" href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">
                            <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                            <span>${esc(ref.label)}</span>
                        </a>
                    `).join('')}
                </div>
                <div style="padding-top:4px;display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline-navy btn-sm" data-sdv-article="${esc(art.id)}"><i class="fa-solid fa-book-open"></i> Đọc bài viết</button>
                    ${art.ctaModelId ? `<button type="button" class="btn btn-gold btn-sm" data-sdv-rfq="${esc(art.ctaModelId)}"><i class="fa-solid fa-file-signature"></i> ${esc(art.ctaLabel || 'Yêu cầu báo giá')}</button>` : ''}
                </div>
            </article>
        `).join('');
    }

    function renderExperiences() {
        const host = document.getElementById('sdvExperienceGrid');
        if (!host) return;
        host.innerHTML = EXPERIENCES.map(exp => `
            <article class="exp-card">
                <span class="status-badge ${esc(exp.badgeClass)}">${esc(exp.badgeText)}</span>
                <h3>${esc(exp.title)}</h3>
                <ul class="exp-list">
                    ${exp.points.map(pt => `<li><i class="fa-solid fa-angle-right" aria-hidden="true"></i><span>${esc(pt)}</span></li>`).join('')}
                </ul>
                <div class="exp-meta">
                    <span>${esc(exp.refNote)}</span>
                    <button type="button" class="btn btn-outline-navy btn-sm" data-sdv-scenario="${esc(exp.id)}">
                        <i class="fa-solid fa-file-signature"></i> Dùng kịch bản này yêu cầu báo giá
                    </button>
                </div>
            </article>
        `).join('');
    }

    function renderLibrary() {
        const tabsHost = document.getElementById('sdvLibraryFilters');
        if (tabsHost) {
            tabsHost.innerHTML = LIB_FILTERS.map(f =>
                `<button type="button" class="filter-pill ${activeLibFilter === f.key ? 'active' : ''}" data-sdv-lib="${f.key}">${esc(f.label)}</button>`
            ).join('');
        }

        const mediaBlock = document.getElementById('sdvLibraryMediaBlock');
        const docsBlock = document.getElementById('sdvLibraryDocsBlock');
        const mediaGrid = document.getElementById('sdvMediaGrid');
        const docsGrid = document.getElementById('sdvDocsGrid');
        const statusEl = document.getElementById('sdvLibraryStatus');

        let mediaList = LIBRARY_MEDIA;
        let docsList = LIBRARY_DOCS;

        if (activeLibFilter === 'missing') {
            mediaList = LIBRARY_MEDIA.filter(m => m.status === 'missing');
            docsList = LIBRARY_DOCS.filter(d => d.status === 'missing');
        }

        const showMedia = activeLibFilter === 'all' || activeLibFilter === 'media' || activeLibFilter === 'missing';
        const showDocs = activeLibFilter === 'all' || activeLibFilter === 'docs' || activeLibFilter === 'missing';

        if (mediaBlock) mediaBlock.style.display = showMedia ? '' : 'none';
        if (docsBlock) docsBlock.style.display = showDocs ? '' : 'none';

        if (statusEl) {
            const contextMedia = LIBRARY_MEDIA.filter(m => m.status === 'context').length;
            const missMedia = LIBRARY_MEDIA.filter(m => m.status === 'missing').length;
            const availDocs = LIBRARY_DOCS.filter(d => d.status === 'available').length;
            const missDocs = LIBRARY_DOCS.filter(d => d.status === 'missing').length;
            statusEl.textContent = `Thư viện hiện có 0/${missMedia} ảnh thiết bị thật theo model (${missMedia} model đang ở trạng thái Chưa có ảnh thiết bị), ${contextMedia} ảnh bối cảnh minh họa (không đại diện model) và ${availDocs} nguồn tài liệu chính hãng/IMO (${missDocs} model đang thiếu link PDF datasheet).`;
        }

        if (mediaGrid && showMedia) {
            mediaGrid.innerHTML = mediaList.map(m => `
                <article class="media-card">
                    ${m.image
                        ? `<div class="media-thumb">
                               <img src="${esc(m.image)}" alt="${esc(m.imageAlt || m.title)}" loading="lazy">
                               <span class="model-badge">${esc(m.model)}</span>
                           </div>`
                        : `<div class="media-missing">
                               <i class="fa-solid fa-image" aria-hidden="true"></i>
                               <span>${esc(m.model)} — Chưa có ảnh thiết bị</span>
                           </div>`}
                    <div class="media-body">
                        <span class="status-badge ${m.status === 'context' ? 'status-demo' : 'status-warn'}">${esc(m.statusLabel)}</span>
                        <h4>${esc(m.title)}</h4>
                        <p>${esc(m.caption)}</p>
                        ${officialMediaLink(m.targetModelId)}
                        ${m.targetModelId ? `
                            <div>
                                <button type="button" class="btn btn-outline-navy btn-sm" data-sdv-rfq="${esc(m.targetModelId)}">
                                    <i class="fa-solid fa-file-signature"></i> Yêu cầu ảnh &amp; báo giá
                                </button>
                            </div>
                        ` : ''}
                    </div>
                </article>
            `).join('');
        }

        if (docsGrid && showDocs) {
            docsGrid.innerHTML = docsList.map(d => `
                <article class="doc-card">
                    <div class="doc-card-head">
                        <span class="cat-tag">${esc(d.model)}</span>
                        <span class="status-badge ${d.status === 'available' ? 'status-ok' : 'status-warn'}">${esc(d.statusLabel)}</span>
                    </div>
                    <h4>${esc(d.title)}</h4>
                    <p>${esc(d.description)}</p>
                    <div class="doc-actions">
                        ${d.links.map(lk => `
                            <a class="btn btn-outline-navy btn-sm" href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer">
                                <i class="fa-solid fa-arrow-up-right-from-square"></i> ${esc(lk.label)}
                            </a>
                        `).join('')}
                        <button type="button" class="btn btn-gold btn-sm" data-sdv-rfq="${esc(d.targetModelId)}">
                            <i class="fa-solid fa-file-signature"></i> Yêu cầu báo giá
                        </button>
                    </div>
                </article>
            `).join('');
        }
    }

    function populateRfqSelect() {
        const sel = document.getElementById('rfqModel');
        if (!sel) return;
        sel.innerHTML = EQUIPMENT.map(item =>
            `<option value="${esc(item.model + ' — ' + item.name)}">${esc(item.model)} — ${esc(item.name)}</option>`
        ).join('') + `<option value="Nhiều thiết bị / Cấu hình đồng bộ đội tàu">Nhiều thiết bị / Cấu hình đồng bộ đội tàu</option>`;
    }

    function openDetailModal(id) {
        const item = EQUIPMENT.find(e => e.id === id);
        if (!item) return;
        activeDetailId = item.id;
        const titleEl = document.getElementById('detailModalTitle');
        const bodyEl = document.getElementById('sdvDetailBody');
        if (titleEl) titleEl.textContent = `${item.model} — ${item.name}`;
        if (bodyEl) {
            const docBadgeClass = item.docStatus === 'missing' ? 'status-warn' : 'status-ok';
            const pricingDetails = item.pricing.sourceUrl
                ? `${esc(item.pricing.display)} (Nguồn: <a class="doc-link" href="${esc(item.pricing.sourceUrl)}" target="_blank" rel="noopener noreferrer">${esc(item.pricing.sourceUrl)}</a>${item.pricing.publishedDate ? `, ngày đăng ${esc(item.pricing.publishedDate)}` : ''} • ${esc(item.pricing.vatAndFees)})`
                : `<strong>${esc(item.pricing.display)}</strong> — ${esc(item.pricing.sourceStatus)} ${esc(item.pricing.vatAndFees)}`;

            const detailMediaHtml = item.image
                ? `<img src="${esc(item.image)}" alt="${esc(item.imageAlt)}" class="detail-img">
                   <p style="font-size:0.78rem;color:var(--muted);">${esc(item.imageCaption)}</p>`
                : `<div class="detail-media-missing">
                       <span class="equip-media-missing-icon"><i class="fa-solid ${esc(item.icon || 'fa-microchip')}" aria-hidden="true"></i></span>
                       <span class="equip-media-missing-pill"><i class="fa-solid fa-image" aria-hidden="true"></i> Chưa có ảnh thiết bị (${esc(item.model)})</span>
                       <p style="font-size:0.8rem;color:#cbd5e1;max-width:52ch;line-height:1.5;">${esc(item.imageCaption)}</p>
                   </div>`;

            bodyEl.innerHTML = `
                ${detailMediaHtml}
                ${officialMediaLink(item.id)}
                <table class="spec-table">
                    <tbody>
                        <tr><th>Mã model tham chiếu</th><td><code>${esc(item.model)}</code></td></tr>
                        <tr><th>Nhóm thiết bị</th><td>${esc(item.categoryLabel)}</td></tr>
                        <tr><th>Đơn vị tham chiếu</th><td>CÔNG TY SDVICO – HIỆP LỰC PHÁT TRIỂN VIỆT</td></tr>
                        <tr><th>Nguồn danh mục</th><td>${esc(item.sourceRef)}</td></tr>
                        <tr><th>Trạng thái giá</th><td>${pricingDetails}</td></tr>
                        <tr><th>Phân loại thông số</th><td><span class="status-badge ${item.specsVerified ? 'status-ok' : 'status-warn'}">${esc(item.specsHeading || (item.specsVerified ? 'Thông số đối chiếu từ hãng' : 'Thông tin cần xác nhận'))}</span></td></tr>
                        ${(item.verifiedSpecs || []).map(sp => `<tr><th>${esc(sp.label)}</th><td>${esc(sp.value)}</td></tr>`).join('')}
                        <tr><th>${item.specsVerified ? 'Nguồn thông số' : 'Nguồn tham chiếu'}</th><td><a class="doc-link" href="${esc(item.specSourceUrl)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> ${esc(item.specSourceLabel)}</a></td></tr>
                        <tr><th>Tài liệu hãng</th><td>
                            <span class="status-badge ${docBadgeClass}" style="margin-bottom:6px;">${esc(item.docStatusLabel)}</span>
                            <div style="display:flex;flex-direction:column;gap:4px;">
                                ${item.docs.map(d => `<a class="doc-link" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> ${esc(d.label)} (${esc(d.kind)})</a>`).join('')}
                            </div>
                        </td></tr>
                        <tr><th>Ghi chú thông số</th><td>${esc(item.datasheetNote)}</td></tr>
                    </tbody>
                </table>
                <div style="background:var(--ivory);border:1px solid var(--border);border-radius:12px;padding:14px;">
                    <strong style="display:block;font-size:0.84rem;margin-bottom:6px;color:var(--navy-900);">Điểm cần đối chiếu kỹ thuật trước khi chọn cấu hình:</strong>
                    <ul style="padding-left:18px;font-size:0.84rem;color:var(--muted);display:grid;gap:4px;">
                        ${item.verifyChecklist.map(pt => `<li>${esc(pt)}</li>`).join('')}
                    </ul>
                </div>
                <div class="demo-callout">
                    <strong>Lưu ý minh bạch:</strong> Giá chỉ lấy từ bài BestSell.vn hoặc nguồn V1 đối chiếu được (kèm liên kết nguồn, ngày đăng và VAT/phí nếu bài nêu). Khi chưa có dữ liệu khớp model/biến thể, trang áp dụng trạng thái <strong>Yêu cầu báo giá</strong> và không tự đặt thông số hay thời hạn bảo hành chưa xác minh.
                </div>
            `;
        }
        document.getElementById('sdvDetailModal')?.classList.add('open');
    }

    function openArticleModal(id) {
        const art = ARTICLES.find(a => a.id === id);
        if (!art) return;
        activeArticleCtaModelId = art.ctaModelId || null;
        const titleEl = document.getElementById('articleModalTitle');
        const bodyEl = document.getElementById('sdvArticleBody');
        const rfqBtn = document.getElementById('articleRfqBtn');
        if (titleEl) titleEl.textContent = art.title;
        if (rfqBtn) {
            rfqBtn.innerHTML = `<i class="fa-solid fa-file-signature"></i> ${esc(art.ctaLabel || 'Đi tới yêu cầu báo giá')}`;
        }
        if (bodyEl) {
            bodyEl.innerHTML = `
                <span class="article-num">${esc(art.tag)}</span>
                <div style="display:grid;gap:12px;font-size:0.95rem;line-height:1.75;color:var(--ink);">
                    ${renderArticleParagraphs(art, false)}
                </div>
                <div class="doc-links">
                    <span class="doc-links-title"><i class="fa-solid fa-book-bookmark" aria-hidden="true"></i> Tài liệu hãng &amp; nguồn đối chiếu chính thức:</span>
                    ${art.references.map(ref => `
                        <a class="doc-link" href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">
                            <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                            <span>${esc(ref.label)}</span>
                        </a>
                    `).join('')}
                </div>
            `;
        }
        document.getElementById('sdvArticleModal')?.classList.add('open');
    }

    function closeModal(id) {
        document.getElementById(id)?.classList.remove('open');
    }

    function jumpToRfq(equipmentId, prefillNote) {
        const item = EQUIPMENT.find(e => e.id === equipmentId);
        const sel = document.getElementById('rfqModel');
        if (item && sel) {
            sel.value = `${item.model} — ${item.name}`;
        }
        const noteEl = document.getElementById('rfqNote');
        if (prefillNote && noteEl) {
            noteEl.value = prefillNote;
        }
        closeModal('sdvDetailModal');
        closeModal('sdvArticleModal');
        document.getElementById('bao-gia')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => document.getElementById('rfqName')?.focus(), 250);
    }

    function resetFilters() {
        activeCategory = 'all';
        const inp = document.getElementById('sdvSearch');
        if (inp) inp.value = '';
        renderFilterPills();
        renderEquipmentGrid();
    }

    function handleRfqSubmit(ev) {
        ev.preventDefault();
        const form = ev.target;
        if (form.dataset.submitting === 'true') return;

        const name = (document.getElementById('rfqName')?.value || '').trim();
        const contact = (document.getElementById('rfqContact')?.value || '').trim();
        const model = document.getElementById('rfqModel')?.value || '';
        const vessel = (document.getElementById('rfqVessel')?.value || '').trim();
        const qty = (document.getElementById('rfqQty')?.value || '').trim();
        const port = (document.getElementById('rfqPort')?.value || '').trim();
        const note = (document.getElementById('rfqNote')?.value || '').trim();
        const alertEl = document.getElementById('sdvRfqAlert');

        if (name.length < 2 || contact.length < 6) {
            if (alertEl) {
                alertEl.className = 'form-alert err';
                alertEl.textContent = 'Vui lòng nhập họ tên người phụ trách và thông tin liên hệ mẫu (tối thiểu 6 ký tự).';
            }
            return;
        }

        form.dataset.submitting = 'true';
        const submitBtn = document.getElementById('sdvRfqSubmit');
        if (submitBtn) submitBtn.disabled = true;

        try {
            const storageKey = 'bestsell_sdvico_demo_rfq_v1';
            const nowMs = Date.now();
            let list = [];
            try { list = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch {}

            const dup = list.find(entry =>
                entry.name === name &&
                entry.contact === contact &&
                entry.model === model &&
                entry.vessel === vessel &&
                entry.qty === qty &&
                entry.port === port &&
                entry.note === note &&
                typeof entry.ts === 'number' &&
                (nowMs - entry.ts) < 30000
            );

            if (dup) {
                if (alertEl) {
                    alertEl.className = 'form-alert ok';
                    alertEl.textContent = `Yêu cầu báo giá mẫu [${dup.code}] vừa được lưu trước đó trên thiết bị này — không tạo bản trùng. Đây là bản demo, thông tin chưa gửi tới SDVICO hay CRM thật.`;
                }
                form.reset();
                return;
            }

            const code = 'RFQ-SDV-' + String(Math.floor(1000 + Math.random() * 9000));
            list.unshift({
                code, name, contact, model, vessel, qty, port, note,
                createdAt: new Date().toISOString(),
                ts: nowMs
            });
            try { localStorage.setItem(storageKey, JSON.stringify(list.slice(0, 20))); } catch {}

            if (alertEl) {
                alertEl.className = 'form-alert ok';
                alertEl.textContent = `Đã lưu yêu cầu báo giá mẫu [${code}] trên thiết bị cho ${name} (${model}). Đây là bản xem thử B2B, dữ liệu chưa gửi đến SDVICO hay CRM thật.`;
            }
            form.reset();
        } finally {
            setTimeout(() => {
                form.dataset.submitting = 'false';
                if (submitBtn) submitBtn.disabled = false;
            }, 600);
        }
    }

    // Event bindings (100% CSP script-src 'self' compliant)
    document.getElementById('sdvSearch')?.addEventListener('input', renderEquipmentGrid);
    document.getElementById('sdvResetBtn')?.addEventListener('click', resetFilters);
    document.getElementById('detailRfqBtn')?.addEventListener('click', () => {
        if (activeDetailId) jumpToRfq(activeDetailId);
    });
    document.getElementById('articleRfqBtn')?.addEventListener('click', () => {
        jumpToRfq(activeArticleCtaModelId);
    });
    document.getElementById('sdvRfqForm')?.addEventListener('submit', handleRfqSubmit);

    document.addEventListener('click', (e) => {
        const bgDetail = document.getElementById('sdvDetailModal');
        if (bgDetail && e.target === bgDetail) { closeModal('sdvDetailModal'); return; }
        const bgArt = document.getElementById('sdvArticleModal');
        if (bgArt && e.target === bgArt) { closeModal('sdvArticleModal'); return; }

        const closeBtn = e.target.closest('[data-sdv-close]');
        if (closeBtn) { closeModal(closeBtn.getAttribute('data-sdv-close')); return; }

        const catBtn = e.target.closest('[data-sdv-cat]');
        if (catBtn) {
            activeCategory = catBtn.getAttribute('data-sdv-cat') || 'all';
            renderFilterPills();
            renderEquipmentGrid();
            return;
        }
        const libBtn = e.target.closest('[data-sdv-lib]');
        if (libBtn) {
            activeLibFilter = libBtn.getAttribute('data-sdv-lib') || 'all';
            renderLibrary();
            return;
        }
        const detailBtn = e.target.closest('[data-sdv-detail]');
        if (detailBtn) { openDetailModal(detailBtn.getAttribute('data-sdv-detail')); return; }

        const rfqBtn = e.target.closest('[data-sdv-rfq]');
        if (rfqBtn) { jumpToRfq(rfqBtn.getAttribute('data-sdv-rfq')); return; }

        const scenBtn = e.target.closest('[data-sdv-scenario]');
        if (scenBtn) {
            const exp = EXPERIENCES.find(x => x.id === scenBtn.getAttribute('data-sdv-scenario'));
            if (exp) jumpToRfq(exp.targetModelId, exp.prefillNote);
            return;
        }

        const artBtn = e.target.closest('[data-sdv-article]');
        if (artBtn) { openArticleModal(artBtn.getAttribute('data-sdv-article')); return; }

        if (e.target.closest('[data-sdv-act="reset-filters"]')) { resetFilters(); }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal('sdvDetailModal');
            closeModal('sdvArticleModal');
        }
    });

    renderFilterPills();
    renderEquipmentGrid();
    renderArticles();
    renderExperiences();
    renderLibrary();
    populateRfqSelect();
})();
