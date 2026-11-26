(function () {
    'use strict';

    const SDVICO_HOME_URL = 'https://sdvico.vn/';
    const SDVICO_BLOG_CHUYEN_DOI_SO = 'https://sdvico.vn/blog/chuyen-doi-so-nghe-ca-viet-nam';
    const SDVICO_BLOG_KET_NOI = 'https://sdvico.vn/blog/cong-nghe-ho-tro-ngu-dan-ngoai-khoi';
    const SDVICO_BLOG_NUOC_NGOT = 'https://sdvico.vn/blog/giai-phap-nuoc-ngot-tu-nuoc-bien';
    const SDVICO_BLOG_LOC_DAU = 'https://sdvico.vn/blog/toi-uu-nhien-lieu-may-loc-dau';
    const IMO_AIS_URL = 'https://www.imo.org/en/ourwork/safety/pages/ais.aspx';

    const SITE_SLUG = 'thao-rita';

    const DEFAULT_CONTACT = {
        ownerName: 'Thảo Rita',
        shopTitle: 'SDVICO',
        phone: '0906 933 536',
        zalo: '0906 933 536',
        email: 'thao.rita@sdvico-demo.bestsell.vn',
        hours: '08:00 – 17:30 (T2 – T7)',
        address: 'Hỗ trợ tư vấn & bàn giao thiết bị tại các cảng biển toàn quốc'
    };

    let CONTACT = { ...DEFAULT_CONTACT };

    const DEFAULT_EQUIPMENT = [
        {
            id: 'thuraya-mnb01',
            model: 'MNB-01',
            name: 'Thuraya Marine Star MNB-01',
            category: 'satellite-conn',
            categoryLabel: 'Kết nối vệ tinh',
            icon: 'fa-satellite-dish',
            image: 'images/thuraya-mnb01.jpg',
            imageAlt: 'Thiết bị liên lạc vệ tinh hàng hải Thuraya Marine Star MNB-01 (Nguồn: sdvico.vn)',
            imageStatus: 'available',
            imageCaption: 'Ảnh sản phẩm Thuraya Marine Star MNB-01 từ sdvico.vn.',
            summary: 'Thiết bị liên lạc vệ tinh chuyên dụng cho tàu thuyền và ngành hàng hải, duy trì thoại ổn định và đồng bộ vị trí ngoài khơi.',
            specsVerified: true,
            specsHeading: 'Tính chất sản phẩm (sdvico.vn)',
            verifiedSpecs: [
                { label: 'Liên lạc & thoại vệ tinh', value: 'Liên lạc qua vệ tinh trên biển • Chất lượng thoại ổn định' },
                { label: 'Tích hợp & ứng dụng', value: 'GPS tích hợp • Phù hợp môi trường hàng hải' }
            ],
            specSourceLabel: 'Trang sản phẩm SDVICO (sdvico.vn)',
            specSourceUrl: SDVICO_HOME_URL,
            sourceRef: 'Danh mục sản phẩm công nghệ biển trên sdvico.vn',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Liên hệ SDVICO để nhận báo giá theo cấu hình tàu và gói cước vệ tinh.',
                sourceUrl: SDVICO_HOME_URL,
                publishedDate: null,
                vatAndFees: 'Xác nhận rõ thiết bị, phụ kiện anten, gói cước vệ tinh, VAT và chi phí lắp đặt khi báo giá.'
            },
            docStatus: 'available',
            docStatusLabel: 'Có thông tin sản phẩm & bài viết sdvico.vn',
            docs: [
                { label: 'Thuraya Marine Star MNB-01 — Danh mục sản phẩm sdvico.vn', url: SDVICO_HOME_URL, kind: 'Trang sản phẩm SDVICO' },
                { label: 'Bài viết: Công nghệ hỗ trợ ngư dân ngoài khơi (sdvico.vn)', url: SDVICO_BLOG_KET_NOI, kind: 'Bài viết SDVICO' },
                { label: 'Thuraya Official Website (Satellite Communications)', url: 'https://www.thuraya.com/', kind: 'Cổng hãng sản xuất' }
            ],
            datasheetNote: 'Thiết bị liên lạc vệ tinh chuyên dụng cho tàu thuyền và ngành hàng hải: liên lạc qua vệ tinh trên biển, chất lượng thoại ổn định, GPS tích hợp, phù hợp môi trường hàng hải (nguồn sdvico.vn).',
            verifyChecklist: [
                'Kiểm tra vùng phủ vệ tinh Thuraya theo tuyến khai thác dự kiến của tàu.',
                'Xác nhận vị trí lắp đặt anten ngoài trời thoáng tầm nhìn bầu trời.',
                'Đối chiếu nguồn điện trên tàu và gói cước thoại/dữ liệu đi kèm.'
            ]
        },
        {
            id: 'viettel-s-tracking',
            model: 'S-TRACKING',
            name: 'Thiết bị GSHT tàu cá VIETTEL S-Tracking',
            category: 'marine-comm',
            categoryLabel: 'Liên lạc & giám sát',
            icon: 'fa-tower-broadcast',
            image: 'images/viettel-s-tracking.jpg',
            imageAlt: 'Thiết bị giám sát hành trình tàu cá VIETTEL S-Tracking (Nguồn: sdvico.vn)',
            imageStatus: 'available',
            imageCaption: 'Ảnh sản phẩm VIETTEL S-Tracking từ sdvico.vn.',
            summary: 'Thiết bị giám sát hành trình tàu cá theo quy định, hỗ trợ định vị GPS chính xác và truyền dữ liệu ngoài khơi qua mạng di động và vệ tinh.',
            specsVerified: true,
            specsHeading: 'Tính chất sản phẩm (sdvico.vn)',
            verifiedSpecs: [
                { label: 'Định vị & truyền dữ liệu', value: 'Định vị GPS chính xác • Truyền dữ liệu qua mạng di động và vệ tinh' },
                { label: 'Độ bền & môi trường', value: 'Chống nước IP67 • Phù hợp môi trường tàu cá ngoài biển' }
            ],
            specSourceLabel: 'Trang sản phẩm SDVICO (sdvico.vn)',
            specSourceUrl: SDVICO_HOME_URL,
            sourceRef: 'Danh mục sản phẩm công nghệ biển trên sdvico.vn',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Liên hệ SDVICO để nhận báo giá thiết bị và gói thuê bao giám sát hành trình.',
                sourceUrl: SDVICO_HOME_URL,
                publishedDate: null,
                vatAndFees: 'Xác nhận chi phí thiết bị, gói thuê bao vệ tinh/di động, VAT và công lắp đặt khi báo giá.'
            },
            docStatus: 'available',
            docStatusLabel: 'Có thông tin sản phẩm & bài viết sdvico.vn',
            docs: [
                { label: 'VIETTEL S-Tracking — Danh mục sản phẩm sdvico.vn', url: SDVICO_HOME_URL, kind: 'Trang sản phẩm SDVICO' },
                { label: 'Bài viết: Chuyển đổi số cho nghề cá Việt Nam (sdvico.vn)', url: SDVICO_BLOG_CHUYEN_DOI_SO, kind: 'Bài viết SDVICO' },
                { label: 'IMO — Automatic Identification Systems (AIS)', url: IMO_AIS_URL, kind: 'Quy chuẩn quốc tế IMO' }
            ],
            datasheetNote: 'Thiết bị GSHT tàu cá VIETTEL S-Tracking: định vị GPS chính xác, truyền dữ liệu qua mạng di động và vệ tinh, chống nước IP67, phù hợp môi trường tàu cá ngoài biển (nguồn sdvico.vn).',
            verifyChecklist: [
                'Xác nhận loại tàu cá, chiều dài tàu và yêu cầu giám sát hành trình theo quy định hiện hành.',
                'Kiểm tra nguồn cấp trên tàu và vị trí gắn thiết bị đạt chuẩn chống nước IP67.',
                'Đối chiếu gói thuê bao truyền dữ liệu vệ tinh/di động và lịch bàn giao tại cảng.'
            ]
        },
        {
            id: 'thuraya-xt-pro',
            model: 'XT-PRO',
            name: 'Điện thoại vệ tinh XT-Pro',
            category: 'marine-comm',
            categoryLabel: 'Liên lạc & giám sát',
            icon: 'fa-phone-volume',
            image: 'images/thuraya-xt-pro.jpg',
            imageAlt: 'Điện thoại vệ tinh di động XT-Pro (Nguồn: sdvico.vn)',
            imageStatus: 'available',
            imageCaption: 'Ảnh sản phẩm Điện thoại vệ tinh XT-Pro từ sdvico.vn.',
            summary: 'Điện thoại vệ tinh di động cao cấp cho khu vực không có sóng di động, tích hợp GPS và nút gọi khẩn cấp SOS cho hoạt động ngoài khơi.',
            specsVerified: true,
            specsHeading: 'Tính chất sản phẩm (sdvico.vn)',
            verifiedSpecs: [
                { label: 'Kết nối & độ bền', value: 'Kết nối toàn cầu • Thiết kế siêu bền' },
                { label: 'An toàn ngoài khơi', value: 'GPS và SOS tích hợp • Phù hợp hoạt động ngoài khơi' }
            ],
            specSourceLabel: 'Trang sản phẩm SDVICO (sdvico.vn)',
            specSourceUrl: SDVICO_HOME_URL,
            sourceRef: 'Danh mục sản phẩm công nghệ biển trên sdvico.vn',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Liên hệ SDVICO để nhận báo giá máy XT-Pro kèm SIM và gói cước vệ tinh.',
                sourceUrl: SDVICO_HOME_URL,
                publishedDate: null,
                vatAndFees: 'Tách riêng chi phí máy, SIM/gói cước, pin/phụ kiện dự phòng và VAT theo báo giá.'
            },
            docStatus: 'available',
            docStatusLabel: 'Có thông tin sản phẩm sdvico.vn & cổng Thuraya',
            docs: [
                { label: 'Điện thoại vệ tinh XT-Pro — Danh mục sản phẩm sdvico.vn', url: SDVICO_HOME_URL, kind: 'Trang sản phẩm SDVICO' },
                { label: 'Thuraya Official Website (Satellite Communications)', url: 'https://www.thuraya.com/', kind: 'Cổng hãng sản xuất' }
            ],
            datasheetNote: 'Điện thoại vệ tinh XT-Pro: kết nối toàn cầu, thiết kế siêu bền, GPS và SOS tích hợp, phù hợp hoạt động ngoài khơi nơi không có sóng di động (nguồn sdvico.vn).',
            verifyChecklist: [
                'Xác nhận tuyến khai thác ngoài vùng phủ sóng di động và nhu cầu liên lạc khẩn cấp SOS.',
                'Chọn gói SIM trả trước/trả sau phù hợp tần suất liên lạc trên chuyến biển.',
                'Tách rõ nhu cầu máy chính và pin/sạc dự phòng cho thủy thủ đoàn.'
            ]
        },
        {
            id: 'sea-40',
            model: 'SEA-40',
            name: 'Máy lọc nước biển SEA-40',
            category: 'vessel-tech',
            categoryLabel: 'Thiết bị kỹ thuật tàu biển',
            icon: 'fa-droplet',
            image: 'images/sea-40.jpg',
            imageAlt: 'Máy lọc nước biển thành nước ngọt SEA-40 công suất 40L/h (Nguồn: sdvico.vn)',
            imageStatus: 'available',
            imageCaption: 'Ảnh sản phẩm Máy lọc nước biển SEA-40 từ sdvico.vn.',
            summary: 'Máy lọc nước biển thành nước ngọt công suất 40L/h ứng dụng công nghệ RO tiên tiến, giúp tàu cá chủ động nguồn nước sạch dài ngày.',
            specsVerified: true,
            specsHeading: 'Tính chất sản phẩm (sdvico.vn)',
            verifiedSpecs: [
                { label: 'Công nghệ & công suất', value: 'Công nghệ RO tiên tiến • Công suất 40L/h' },
                { label: 'Nguồn điện & thiết kế', value: 'Điện 220VAC/380VAC • Thiết kế compact, phù hợp tàu cá và ứng dụng biển' }
            ],
            specSourceLabel: 'Trang sản phẩm SDVICO (sdvico.vn)',
            specSourceUrl: SDVICO_HOME_URL,
            sourceRef: 'Danh mục sản phẩm công nghệ biển trên sdvico.vn',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Liên hệ SDVICO để nhận báo giá SEA-40 và phụ kiện lắp đặt theo tàu.',
                sourceUrl: SDVICO_HOME_URL,
                publishedDate: null,
                vatAndFees: 'Xác nhận cấu hình bơm, màng lọc RO, phụ kiện lắp đặt và VAT khi gửi báo giá.'
            },
            docStatus: 'available',
            docStatusLabel: 'Có thông tin sản phẩm & bài viết sdvico.vn',
            docs: [
                { label: 'Máy lọc nước biển SEA-40 — Danh mục sản phẩm sdvico.vn', url: SDVICO_HOME_URL, kind: 'Trang sản phẩm SDVICO' },
                { label: 'Bài viết: Giải pháp nước ngọt từ nước biển (sdvico.vn)', url: SDVICO_BLOG_NUOC_NGOT, kind: 'Bài viết SDVICO' }
            ],
            datasheetNote: 'Máy lọc nước biển SEA-40: lọc nước biển thành nước ngọt công suất 40L/h, công nghệ RO tiên tiến, hoạt động bằng điện 220VAC/380VAC, thiết kế compact phù hợp tàu thuyền, tàu cá và ứng dụng biển (nguồn sdvico.vn).',
            verifyChecklist: [
                'Kiểm tra nguồn điện trên tàu (220VAC hoặc 380VAC) phù hợp với máy SEA-40.',
                'Đo không gian lắp đặt thực tế trong khoang máy và vị trí lấy nước biển đầu vào.',
                'Lập kế hoạch vật tư màng lọc RO dự phòng cho các chuyến biển dài ngày.'
            ]
        },
        {
            id: 'sf-50',
            model: 'SF-50',
            name: 'Thiết bị lọc dầu SF-50',
            category: 'vessel-tech',
            categoryLabel: 'Thiết bị kỹ thuật tàu biển',
            icon: 'fa-oil-can',
            image: 'images/sf-50.jpg',
            imageAlt: 'Thiết bị lọc dầu công suất 50L/h SF-50 (Nguồn: sdvico.vn)',
            imageStatus: 'available',
            imageCaption: 'Ảnh sản phẩm Thiết bị lọc dầu SF-50 từ sdvico.vn.',
            summary: 'Thiết bị lọc dầu công suất 50L/h hiệu suất cao, tự động hóa giúp loại bỏ tạp chất/nước trong nhiên liệu, bảo vệ động cơ và giảm chi phí vận hành.',
            specsVerified: true,
            specsHeading: 'Tính chất sản phẩm (sdvico.vn)',
            verifiedSpecs: [
                { label: 'Công suất & tự động hóa', value: 'Công suất 50L/h • Hiệu suất lọc cao, tự động hóa' },
                { label: 'Hiệu quả vận hành', value: 'Tiết kiệm năng lượng • Hỗ trợ giảm chi phí vận hành' }
            ],
            specSourceLabel: 'Trang sản phẩm SDVICO (sdvico.vn)',
            specSourceUrl: SDVICO_HOME_URL,
            sourceRef: 'Danh mục sản phẩm công nghệ biển trên sdvico.vn',
            pricing: {
                display: 'Yêu cầu báo giá',
                sourceStatus: 'Liên hệ SDVICO để nhận báo giá SF-50 và lõi lọc dự phòng theo công suất máy tàu.',
                sourceUrl: SDVICO_HOME_URL,
                publishedDate: null,
                vatAndFees: 'Xác nhận máy chính, lõi lọc dự phòng, chi phí giao hàng/lắp đặt và VAT khi báo giá.'
            },
            docStatus: 'available',
            docStatusLabel: 'Có thông tin sản phẩm & bài viết sdvico.vn',
            docs: [
                { label: 'Thiết bị lọc dầu SF-50 — Danh mục sản phẩm sdvico.vn', url: SDVICO_HOME_URL, kind: 'Trang sản phẩm SDVICO' },
                { label: 'Bài viết: Tối ưu nhiên liệu và bảo vệ động cơ bằng máy lọc dầu (sdvico.vn)', url: SDVICO_BLOG_LOC_DAU, kind: 'Bài viết SDVICO' }
            ],
            datasheetNote: 'Thiết bị lọc dầu SF-50: công suất 50L/h, hiệu suất lọc cao, tự động hóa, tiết kiệm năng lượng, hỗ trợ giảm chi phí vận hành và bảo vệ động cơ tàu cá (nguồn sdvico.vn).',
            verifyChecklist: [
                'Đối chiếu lưu lượng lọc 50L/h với mức tiêu thụ nhiên liệu và công suất động cơ tàu.',
                'Kiểm tra vị trí lắp đặt trên đường ống nhiên liệu và nguồn cấp điện cho bộ tự động hóa.',
                'Dự trù lõi lọc thay thế và kết hợp bảo dưỡng dầu nhớt định kỳ để tối ưu nhiên liệu.'
            ]
        }
    ];

    let EQUIPMENT = DEFAULT_EQUIPMENT.map(item => ({ ...item }));

    const CATEGORIES = [
        { key: 'all', label: 'Tất cả thiết bị' },
        { key: 'satellite-conn', label: 'Kết nối vệ tinh' },
        { key: 'marine-comm', label: 'Liên lạc & giám sát' },
        { key: 'vessel-tech', label: 'Thiết bị kỹ thuật tàu biển' }
    ];

    // 5 bài viết mặc định gắn đúng 1-1 với 5 sản phẩm (chủ shop Thảo Rita quản lý trực tiếp trên trang)
    const ARTICLES_STORAGE_KEY = 'bestsell_sdvico_articles_v1';
    const DEFAULT_ARTICLES = [
        {
            id: 'art-1',
            tag: 'Bài 1 • Thuraya Marine Star MNB-01',
            title: 'Công nghệ hỗ trợ ngư dân ngoài khơi — Kết nối vệ tinh trên tàu bằng Thuraya Marine Star MNB-01',
            body: 'Ngoài khơi xa nơi sóng điện thoại không thể vươn tới, thiết bị liên lạc vệ tinh chuyên dụng Thuraya Marine Star MNB-01 giúp duy trì thoại ổn định, tích hợp GPS và đồng bộ dữ liệu an toàn cho tàu thuyền.',
            paragraphs: [
                { lead: '', text: 'Ngoài khơi xa, nơi sóng điện thoại không thể vươn tới, ngư dân Việt Nam vẫn cần liên lạc với gia đình, cập nhật thông tin thời tiết và báo cáo vị trí cho cơ quan chức năng. Đây là bài toán mà công nghệ kết nối vệ tinh đang giải quyết hiệu quả.' },
                { lead: 'Thuraya Marine Star MNB-01', text: ' là thiết bị liên lạc vệ tinh chuyên dụng cho tàu thuyền và ngành hàng hải do SDVICO cung cấp. Sản phẩm hỗ trợ liên lạc qua vệ tinh trên biển với chất lượng thoại ổn định, GPS tích hợp và thiết kế phù hợp môi trường hàng hải khắc nghiệt.' },
                { lead: 'Đồng bộ từ tàu về bờ:', text: ' SDVICO hợp tác cùng các đối tác công nghệ như Thuraya, Viettel và VNPT để mang đến giải pháp kết nối toàn diện từ thiết bị đầu cuối trên tàu đến phần mềm quản lý tại bờ, giúp ngư dân nhận dự báo thời tiết và được hỗ trợ kịp thời trong tình huống khẩn cấp.' }
            ],
            ctaModelId: 'thuraya-mnb01',
            ctaLabel: 'Yêu cầu báo giá MNB-01',
            references: [
                { label: 'SDVICO — Công nghệ hỗ trợ ngư dân ngoài khơi', url: SDVICO_BLOG_KET_NOI },
                { label: 'SDVICO — Sản phẩm Thuraya Marine Star MNB-01', url: SDVICO_HOME_URL }
            ]
        },
        {
            id: 'art-2',
            tag: 'Bài 2 • VIETTEL S-Tracking',
            title: 'Chuyển đổi số cho nghề cá Việt Nam — Giám sát hành trình tàu cá VIETTEL S-Tracking',
            body: 'Thiết bị GSHT tàu cá VIETTEL S-Tracking hỗ trợ định vị GPS chính xác, truyền dữ liệu qua mạng di động và vệ tinh, đạt chuẩn chống nước IP67 phục vụ minh bạch dữ liệu khai thác thủy sản.',
            paragraphs: [
                { lead: '', text: 'Chuyển đổi số trong ngành thủy sản đã trở thành yêu cầu bắt buộc để Việt Nam hội nhập sâu hơn vào chuỗi cung ứng toàn cầu — từ quản lý hành trình tàu cá, giám sát sản lượng khai thác đến truy xuất nguồn gốc hải sản.' },
                { lead: 'VIETTEL S-Tracking', text: ' là thiết bị giám sát hành trình tàu cá theo quy định do SDVICO hợp tác triển khai cùng Viettel. Thiết bị có tính năng định vị GPS chính xác, truyền dữ liệu qua mạng di động và vệ tinh, chống nước IP67 và phù hợp môi trường tàu cá ngoài biển.' },
                { lead: 'Giá trị quản lý minh bạch:', text: ' Khi kết hợp cùng nền tảng quản lý dữ liệu và ứng dụng nhật ký khai thác điện tử của SDVICO, dữ liệu chuyến biển được thu thập tự động theo thời gian thực, hỗ trợ cơ quan quản lý và ngư dân phát triển nghề cá bền vững.' }
            ],
            ctaModelId: 'viettel-s-tracking',
            ctaLabel: 'Yêu cầu báo giá S-Tracking',
            references: [
                { label: 'SDVICO — Chuyển đổi số cho nghề cá Việt Nam', url: SDVICO_BLOG_CHUYEN_DOI_SO },
                { label: 'SDVICO — Thiết bị GSHT tàu cá VIETTEL S-Tracking', url: SDVICO_HOME_URL }
            ]
        },
        {
            id: 'art-3',
            tag: 'Bài 3 • Điện thoại vệ tinh XT-Pro',
            title: 'Liên lạc vệ tinh toàn cầu & cảnh báo SOS ngoài khơi với Điện thoại vệ tinh XT-Pro',
            body: 'Điện thoại vệ tinh di động XT-Pro kết nối toàn cầu, thiết kế siêu bền, tích hợp GPS và nút SOS giúp thuyền trưởng và thủy thủ đoàn luôn giữ liên lạc tại vùng không có sóng di động.',
            paragraphs: [
                { lead: '', text: 'Trong những hải trình xa bờ hoặc khu vực biển đảo hoàn toàn không có sóng di động mặt đất, một thiết bị liên lạc cầm tay độc lập là lớp bảo vệ thiết yếu cho thuyền trưởng và ngư dân.' },
                { lead: 'Điện thoại vệ tinh XT-Pro', text: ' trên danh mục sdvico.vn là dòng điện thoại vệ tinh di động cao cấp với 4 tính chất nổi bật: kết nối toàn cầu, thiết kế siêu bền, GPS và SOS tích hợp, phù hợp hoạt động ngoài khơi.' },
                { lead: 'Khi chuẩn bị trang bị:', text: ' Chủ tàu nên xác định rõ số lượng máy chính/máy dự phòng, thời lượng chuyến biển để chọn gói SIM vệ tinh phù hợp và kiểm tra hướng dẫn thao tác nút gọi khẩn cấp SOS trước khi xuất bến.' }
            ],
            ctaModelId: 'thuraya-xt-pro',
            ctaLabel: 'Yêu cầu báo giá XT-Pro',
            references: [
                { label: 'SDVICO — Điện thoại vệ tinh XT-Pro', url: SDVICO_HOME_URL },
                { label: 'SDVICO — Công nghệ hỗ trợ ngư dân ngoài khơi', url: SDVICO_BLOG_KET_NOI }
            ]
        },
        {
            id: 'art-4',
            tag: 'Bài 4 • Máy lọc nước biển SEA-40',
            title: 'Giải pháp nước ngọt từ nước biển cho tàu đi biển dài ngày — Máy lọc nước biển SEA-40 (40L/h)',
            body: 'Ứng dụng công nghệ lọc RO tiên tiến với công suất 40L/h, điện 220VAC/380VAC và thiết kế compact, SEA-40 giúp tàu cá chủ động nước sạch, kéo dài thời gian bám biển.',
            paragraphs: [
                { lead: '', text: 'Nước ngọt luôn là vấn đề nan giải đối với các tàu cá đi biển dài ngày. Mỗi chuyến ra khơi, ngư dân phải mang theo hàng nghìn lít nước ngọt, chiếm không gian lưu trữ và làm tăng chi phí vận hành đáng kể.' },
                { lead: 'Máy lọc nước biển SEA-40', text: ' ứng dụng công nghệ RO (Reverse Osmosis) tiên tiến, lọc nước biển thành nước ngọt với công suất 40L/h, hoạt động bằng điện 220VAC/380VAC và có thiết kế compact phù hợp lắp đặt trực tiếp trên tàu thuyền, tàu cá và ứng dụng biển.' },
                { lead: 'Hiệu quả thực tế:', text: ' Chủ động sản xuất nước ngọt ngay trên tàu giúp giảm số lần quay về bờ tiếp nước, kéo dài thời gian hoạt động ngoài khơi và nâng cao hiệu quả khai thác cho bà con ngư dân.' }
            ],
            ctaModelId: 'sea-40',
            ctaLabel: 'Yêu cầu báo giá SEA-40',
            references: [
                { label: 'SDVICO — Giải pháp nước ngọt từ nước biển cho tàu đi biển dài ngày', url: SDVICO_BLOG_NUOC_NGOT },
                { label: 'SDVICO — Sản phẩm Máy lọc nước biển SEA-40', url: SDVICO_HOME_URL }
            ]
        },
        {
            id: 'art-5',
            tag: 'Bài 5 • Thiết bị lọc dầu SF-50',
            title: 'Tối ưu nhiên liệu và bảo vệ động cơ tàu cá bằng Thiết bị lọc dầu SF-50 (50L/h)',
            body: 'Nhiên liệu chiếm 40–60% chi phí mỗi chuyến biển; Thiết bị lọc dầu SF-50 công suất 50L/h tự động hóa giúp tách tạp chất/nước, bảo vệ động cơ và tiết kiệm 5–15% nhiên liệu.',
            paragraphs: [
                { lead: '', text: 'Nhiên liệu chiếm tỷ trọng lớn nhất trong chi phí vận hành tàu cá, thường từ 40–60% tổng chi phí mỗi chuyến biển. Chất lượng nhiên liệu không đảm bảo không chỉ gây lãng phí mà còn làm hỏng động cơ, phát sinh chi phí sửa chữa tốn kém.' },
                { lead: 'Thiết bị lọc dầu SF-50', text: ' do SDVICO cung cấp có công suất lọc 50L/h, hiệu suất lọc cao, tự động hóa, tiết kiệm năng lượng và hỗ trợ giảm chi phí vận hành nhờ loại bỏ tạp chất, nước và cặn bẩn trước khi đưa vào động cơ.' },
                { lead: 'Tiết kiệm & kéo dài tuổi thọ máy:', text: ' Theo bài viết trên sdvico.vn, sử dụng máy lọc dầu có thể giúp tiết kiệm từ 5–15% nhiên liệu cho mỗi chuyến biển; khi kết hợp dầu nhớt chất lượng cao giúp động cơ vận hành bền bỉ và an toàn hơn.' }
            ],
            ctaModelId: 'sf-50',
            ctaLabel: 'Yêu cầu báo giá SF-50',
            references: [
                { label: 'SDVICO — Tối ưu nhiên liệu và bảo vệ động cơ bằng máy lọc dầu', url: SDVICO_BLOG_LOC_DAU },
                { label: 'SDVICO — Sản phẩm Thiết bị lọc dầu SF-50', url: SDVICO_HOME_URL }
            ]
        }
    ];

    // Customer experience: 1 verified scope + clearly labeled Demo Scenarios (ZERO fake reviews)
    const EXPERIENCES = [
        {
            id: 'exp-v1-case',
            badgeClass: 'status-ok',
            badgeText: 'HỒ SƠ ĐỐI CHIẾU SDVICO • KHÔNG DỰNG REVIEW',
            title: 'Danh mục 5 thiết bị công nghệ biển đồng bộ từ sdvico.vn',
            targetModelId: 'thuraya-mnb01',
            prefillNote: 'Tham chiếu 5 thiết bị trên sdvico.vn — cần tư vấn đối chiếu cấu hình và báo giá.',
            points: [
                'Đơn vị tham chiếu: CÔNG TY SDVICO – HIỆP LỰC PHÁT TRIỂN VIỆT (sdvico.vn).',
                'Đã đồng bộ hình ảnh và tính chất 5 thiết bị: Thuraya Marine Star MNB-01, VIETTEL S-Tracking, Điện thoại vệ tinh XT-Pro, Máy lọc nước biển SEA-40 và Thiết bị lọc dầu SF-50.',
                'Chưa gắn trích dẫn đánh giá, điểm sao hay số liệu doanh thu khi chưa có biên bản nghiệm thu công khai.'
            ],
            refNote: 'Nguồn đối chiếu: trang sản phẩm và blog công khai trên sdvico.vn.'
        },
        {
            id: 'exp-demo-sat',
            badgeClass: 'status-demo',
            badgeText: 'KỊCH BẢN DEMO • KHÔNG PHẢI REVIEW THẬT',
            title: 'Kịch bản 01: Tàu khai thác dài ngày đối chiếu kết nối vệ tinh',
            targetModelId: 'thuraya-mnb01',
            prefillNote: '[Kịch bản Demo 01] Tàu hoạt động dài ngày ngoài khơi, cần tách nhu cầu Thuraya Marine Star MNB-01 (trạm tàu) và XT-Pro (cầm tay dự phòng SOS).',
            points: [
                'Bối cảnh giả lập: Đội tàu cần giữ liên lạc thoại ổn định và có máy cầm tay SOS dự phòng ngoài vùng sóng di động.',
                'Cách chuẩn bị RFQ: Liệt kê tuyến hải trình, nguồn điện trên tàu, vị trí đặt anten thoáng tầm nhìn.',
                'Đầu ra mong đợi: Nhận báo giá tách rõ thiết bị chính, SIM/gói cước vệ tinh và phụ kiện dự phòng.'
            ],
            refNote: 'Tài liệu đối chiếu: sdvico.vn & thuraya.com.'
        },
        {
            id: 'exp-demo-ais',
            badgeClass: 'status-demo',
            badgeText: 'KỊCH BẢN DEMO • KHÔNG PHẢI REVIEW THẬT',
            title: 'Kịch bản 02: Lắp đặt giám sát hành trình tàu cá VIETTEL S-Tracking',
            targetModelId: 'viettel-s-tracking',
            prefillNote: '[Kịch bản Demo 02] Cần tư vấn lắp thiết bị GSHT tàu cá VIETTEL S-Tracking đạt chuẩn IP67, truyền dữ liệu di động/vệ tinh và lịch bàn giao tại cảng.',
            points: [
                'Bối cảnh giả lập: Chủ tàu chuẩn bị đợt đăng kiểm và đồng bộ thiết bị giám sát hành trình tàu cá theo quy định.',
                'Cách chuẩn bị RFQ: Ghi loại tàu, chiều dài, thiết bị đang lắp và cảng dự kiến bàn giao.',
                'Đầu ra mong đợi: Đối chiếu cấu hình thiết bị IP67, gói thuê bao dữ liệu và lịch lắp đặt tại cảng.'
            ],
            refNote: 'Tài liệu đối chiếu: sdvico.vn & IMO AIS (imo.org).'
        },
        {
            id: 'exp-demo-engine',
            badgeClass: 'status-demo',
            badgeText: 'KỊCH BẢN DEMO • KHÔNG PHẢI REVIEW THẬT',
            title: 'Kịch bản 03: Chủ động nước ngọt (SEA-40) & tối ưu nhiên liệu (SF-50)',
            targetModelId: 'sea-40',
            prefillNote: '[Kịch bản Demo 03] Cần tư vấn lắp Máy lọc nước biển SEA-40 (40L/h, 220VAC/380VAC) và Thiết bị lọc dầu SF-50 (50L/h) cho tàu đánh bắt dài ngày.',
            points: [
                'Bối cảnh giả lập: Chủ tàu muốn giảm số lần quay bờ tiếp nước và tiết kiệm 5–15% nhiên liệu mỗi chuyến biển.',
                'Cách chuẩn bị RFQ: Cung cấp nguồn điện 220VAC/380VAC trên tàu, không gian khoang máy và công suất động cơ.',
                'Đầu ra mong đợi: Nhận cấu hình SEA-40 / SF-50 kèm vật tư màng RO và lõi lọc dự phòng.'
            ],
            refNote: 'Tài liệu đối chiếu: bài viết giải pháp nước ngọt & tối ưu nhiên liệu trên sdvico.vn.'
        }
    ];

    // Media library: 5 real product images from sdvico.vn + 2 context images
    const LIBRARY_MEDIA = [
        {
            id: 'media-mnb01',
            model: 'MNB-01',
            title: 'Thuraya Marine Star MNB-01 (sdvico.vn)',
            status: 'available',
            statusLabel: 'Ảnh sản phẩm từ sdvico.vn',
            image: 'images/thuraya-mnb01.jpg',
            imageAlt: 'Thuraya Marine Star MNB-01',
            targetModelId: 'thuraya-mnb01',
            caption: 'Thiết bị liên lạc vệ tinh chuyên dụng cho tàu thuyền và ngành hàng hải — thoại ổn định, GPS tích hợp.'
        },
        {
            id: 'media-stracking',
            model: 'S-TRACKING',
            title: 'Thiết bị GSHT tàu cá VIETTEL S-Tracking (sdvico.vn)',
            status: 'available',
            statusLabel: 'Ảnh sản phẩm từ sdvico.vn',
            image: 'images/viettel-s-tracking.jpg',
            imageAlt: 'Thiết bị GSHT tàu cá VIETTEL S-Tracking',
            targetModelId: 'viettel-s-tracking',
            caption: 'Định vị GPS chính xác, truyền dữ liệu qua mạng di động và vệ tinh, chống nước IP67.'
        },
        {
            id: 'media-xtpro',
            model: 'XT-PRO',
            title: 'Điện thoại vệ tinh XT-Pro (sdvico.vn)',
            status: 'available',
            statusLabel: 'Ảnh sản phẩm từ sdvico.vn',
            image: 'images/thuraya-xt-pro.jpg',
            imageAlt: 'Điện thoại vệ tinh XT-Pro',
            targetModelId: 'thuraya-xt-pro',
            caption: 'Kết nối toàn cầu, thiết kế siêu bền, GPS và SOS tích hợp cho hoạt động ngoài khơi.'
        },
        {
            id: 'media-sea40',
            model: 'SEA-40',
            title: 'Máy lọc nước biển SEA-40 (sdvico.vn)',
            status: 'available',
            statusLabel: 'Ảnh sản phẩm từ sdvico.vn',
            image: 'images/sea-40.jpg',
            imageAlt: 'Máy lọc nước biển SEA-40',
            targetModelId: 'sea-40',
            caption: 'Máy lọc nước biển thành nước ngọt công suất 40L/h, công nghệ RO, điện 220VAC/380VAC.'
        },
        {
            id: 'media-sf50',
            model: 'SF-50',
            title: 'Thiết bị lọc dầu SF-50 (sdvico.vn)',
            status: 'available',
            statusLabel: 'Ảnh sản phẩm từ sdvico.vn',
            image: 'images/sf-50.jpg',
            imageAlt: 'Thiết bị lọc dầu SF-50',
            targetModelId: 'sf-50',
            caption: 'Thiết bị lọc dầu công suất 50L/h, hiệu suất lọc cao, tự động hóa, tiết kiệm năng lượng.'
        },
        {
            id: 'media-port-context',
            model: 'Bối cảnh minh họa',
            title: 'Cảng hàng hải & tàu container lúc hoàng hôn (Ảnh bối cảnh)',
            status: 'context',
            statusLabel: 'Ảnh bối cảnh minh họa • Không đại diện model',
            image: '../../assets/images/demo2_vietan_logistics_port_hero.jpg',
            imageAlt: 'Ảnh bối cảnh minh họa: tàu container và cần cẩu cảng biển lúc hoàng hôn',
            caption: 'Ảnh bối cảnh cảng biển thuộc kho tài nguyên nội bộ BestSell (dùng cho nền Hero; không dùng làm ảnh nhận diện model).'
        },
        {
            id: 'media-marina-context',
            model: 'Bối cảnh minh họa',
            title: 'Bến du thuyền & cầu cảng ven biển (Ảnh bối cảnh)',
            status: 'context',
            statusLabel: 'Ảnh bối cảnh minh họa • Không đại diện model',
            image: '../../assets/images/re_ext_resort_yacht_marina_gallery.jpg',
            imageAlt: 'Ảnh bối cảnh minh họa: bến du thuyền và cầu cảng ven biển',
            caption: 'Ảnh bối cảnh bến tàu ven biển thuộc kho tài nguyên nội bộ BestSell.'
        }
    ];

    const LIBRARY_DOCS = [
        {
            id: 'doc-mnb01',
            model: 'MNB-01',
            title: 'Thuraya Marine Star MNB-01 & bài viết kết nối ngoài khơi (sdvico.vn)',
            status: 'available',
            statusLabel: 'Có nguồn sdvico.vn',
            description: 'Thông tin sản phẩm liên lạc vệ tinh hàng hải MNB-01 và bài viết Công nghệ hỗ trợ ngư dân ngoài khơi.',
            links: [
                { label: 'Trang sản phẩm sdvico.vn', url: SDVICO_HOME_URL },
                { label: 'Bài viết kết nối ngoài khơi', url: SDVICO_BLOG_KET_NOI }
            ],
            targetModelId: 'thuraya-mnb01'
        },
        {
            id: 'doc-stracking',
            model: 'S-TRACKING',
            title: 'VIETTEL S-Tracking & bài viết chuyển đổi số nghề cá (sdvico.vn)',
            status: 'available',
            statusLabel: 'Có nguồn sdvico.vn & IMO',
            description: 'Thông tin thiết bị GSHT tàu cá VIETTEL S-Tracking chuẩn IP67, truyền dữ liệu di động/vệ tinh và nguồn IMO AIS.',
            links: [
                { label: 'Bài viết chuyển đổi số nghề cá', url: SDVICO_BLOG_CHUYEN_DOI_SO },
                { label: 'Mở trang IMO AIS chính thức', url: IMO_AIS_URL }
            ],
            targetModelId: 'viettel-s-tracking'
        },
        {
            id: 'doc-xtpro',
            model: 'XT-PRO',
            title: 'Điện thoại vệ tinh XT-Pro & cổng hãng Thuraya',
            status: 'available',
            statusLabel: 'Có nguồn sdvico.vn & Thuraya',
            description: 'Thông tin sản phẩm XT-Pro kết nối toàn cầu, thiết kế siêu bền, tích hợp GPS & SOS cho hoạt động ngoài khơi.',
            links: [
                { label: 'Trang sản phẩm sdvico.vn', url: SDVICO_HOME_URL },
                { label: 'Cổng hãng Thuraya', url: 'https://www.thuraya.com/' }
            ],
            targetModelId: 'thuraya-xt-pro'
        },
        {
            id: 'doc-sea40',
            model: 'SEA-40',
            title: 'Máy lọc nước biển SEA-40 & bài viết giải pháp nước ngọt (sdvico.vn)',
            status: 'available',
            statusLabel: 'Có nguồn sdvico.vn',
            description: 'Thông tin công suất 40L/h, công nghệ RO, điện 220VAC/380VAC và bài viết Giải pháp nước ngọt từ nước biển.',
            links: [
                { label: 'Bài viết nước ngọt từ nước biển', url: SDVICO_BLOG_NUOC_NGOT },
                { label: 'Trang sản phẩm sdvico.vn', url: SDVICO_HOME_URL }
            ],
            targetModelId: 'sea-40'
        },
        {
            id: 'doc-sf50',
            model: 'SF-50',
            title: 'Thiết bị lọc dầu SF-50 & bài viết tối ưu nhiên liệu (sdvico.vn)',
            status: 'available',
            statusLabel: 'Có nguồn sdvico.vn',
            description: 'Thông tin công suất lọc 50L/h, tự động hóa, tiết kiệm 5–15% nhiên liệu và bảo vệ động cơ tàu cá.',
            links: [
                { label: 'Bài viết tối ưu nhiên liệu', url: SDVICO_BLOG_LOC_DAU },
                { label: 'Trang sản phẩm sdvico.vn', url: SDVICO_HOME_URL }
            ],
            targetModelId: 'sf-50'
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

    function loadArticles() {
        try {
            const raw = localStorage.getItem(ARTICLES_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length) return parsed;
            }
        } catch {}
        return DEFAULT_ARTICLES.map(a => ({
            ...a,
            paragraphs: Array.isArray(a.paragraphs) ? a.paragraphs.map(p => ({ ...p })) : [],
            references: Array.isArray(a.references) ? a.references.map(r => ({ ...r })) : []
        }));
    }

    let ARTICLES = loadArticles();

    function saveArticles() {
        try { localStorage.setItem(ARTICLES_STORAGE_KEY, JSON.stringify(ARTICLES)); } catch {}
    }

    function findArticleForModel(modelId) {
        return ARTICLES.find(a => a.ctaModelId === modelId) || null;
    }

    function officialMediaLink(modelId) {
        const art = findArticleForModel(modelId);
        if (!art) return '';
        return `<button type="button" class="btn btn-outline-navy btn-sm official-media-btn" data-sdv-article="${esc(art.id)}"><i class="fa-solid fa-book-open" aria-hidden="true"></i> Đọc bài viết sản phẩm</button>`;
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
                            Phụ trách tư vấn: <strong>Thảo Rita (SDVICO)</strong> • Bài viết quản lý trực tiếp trên shop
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
        host.innerHTML = ARTICLES.map(art => {
            const linkedModel = EQUIPMENT.find(e => e.id === art.ctaModelId);
            return `
            <article class="article-card" data-article-id="${esc(art.id)}">
                <span class="article-num">${esc(art.tag)}</span>
                <h3>${esc(art.title)}</h3>
                <div style="display:grid;gap:8px;flex:1;">
                    ${renderArticleParagraphs(art, true)}
                </div>
                <div class="doc-links">
                    <span class="doc-links-title"><i class="fa-solid fa-user-pen" aria-hidden="true"></i> Chủ shop quản lý: <strong>Thảo Rita</strong>${linkedModel ? ` • Gắn thiết bị: <code>${esc(linkedModel.model)}</code>` : ''}</span>
                </div>
                <div style="padding-top:4px;display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-outline-navy btn-sm" data-sdv-article="${esc(art.id)}"><i class="fa-solid fa-book-open"></i> Đọc bài viết</button>
                    ${art.ctaModelId ? `<button type="button" class="btn btn-gold btn-sm" data-sdv-rfq="${esc(art.ctaModelId)}"><i class="fa-solid fa-file-signature"></i> ${esc(art.ctaLabel || 'Yêu cầu báo giá')}</button>` : ''}
                </div>
            </article>
        `;
        }).join('');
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
            const availMedia = LIBRARY_MEDIA.filter(m => m.status === 'available').length;
            const contextMedia = LIBRARY_MEDIA.filter(m => m.status === 'context').length;
            const availDocs = LIBRARY_DOCS.filter(d => d.status === 'available').length;
            statusEl.textContent = `Thư viện hiện có ${availMedia}/5 ảnh sản phẩm thực tế từ sdvico.vn, ${contextMedia} ảnh bối cảnh minh họa và ${availDocs} nguồn bài viết/tài liệu tham khảo theo model.`;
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
                        <span class="status-badge ${m.status === 'available' ? 'status-ok' : (m.status === 'context' ? 'status-demo' : 'status-warn')}">${esc(m.statusLabel)}</span>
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
                        ${findArticleForModel(d.targetModelId) ? `
                            <button type="button" class="btn btn-outline-navy btn-sm" data-sdv-article="${esc(findArticleForModel(d.targetModelId).id)}">
                                <i class="fa-solid fa-book-open"></i> Đọc bài viết sản phẩm
                            </button>
                        ` : ''}
                        <button type="button" class="btn btn-outline-navy btn-sm" data-sdv-detail="${esc(d.targetModelId)}">
                            <i class="fa-solid fa-circle-info"></i> Xem chi tiết
                        </button>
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
                <div class="owner-strip" style="margin-top:6px;">
                    <span class="owner-avatar" aria-hidden="true">TR</span>
                    <div class="owner-info">
                        <strong>Biên tập &amp; tư vấn trực tiếp: ${esc(CONTACT.ownerName)} (Chủ shop ${esc(CONTACT.shopTitle)})</strong>
                        <div class="owner-meta">
                            <span><i class="fa-solid fa-phone" aria-hidden="true"></i> Hotline: ${esc(CONTACT.phone)}${CONTACT.zalo ? ` • Zalo: ${esc(CONTACT.zalo)}` : ''}</span>
                            <span><i class="fa-solid fa-envelope" aria-hidden="true"></i> ${esc(CONTACT.email)}</span>
                        </div>
                    </div>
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

    // === HERO PRODUCT SLIDER ===
    let heroIndex = 0;
    let heroAutoplay = true;
    let heroTimer = null;

    function renderHeroSlide() {
        const slides = EQUIPMENT.filter(e => Boolean(e.image));
        if (!slides.length) return;
        heroIndex = ((heroIndex % slides.length) + slides.length) % slides.length;
        const item = slides[heroIndex];
        const art = findArticleForModel(item.id);

        const imgEl = document.getElementById('heroSlideImg');
        const badgeEl = document.getElementById('heroSlideBadge');
        const counterEl = document.getElementById('heroSlideCounter');
        const titleEl = document.getElementById('heroSlideTitle');
        const descEl = document.getElementById('heroSlideDesc');
        const detailBtn = document.getElementById('heroSlideDetailBtn');
        const artBtn = document.getElementById('heroSlideArticleBtn');
        const dotsHost = document.getElementById('heroSlideDots');

        if (imgEl) {
            imgEl.src = item.image;
            imgEl.alt = item.imageAlt || item.name;
            imgEl.dataset.sdvDetail = item.id;
        }
        if (badgeEl) badgeEl.textContent = `${item.model} • ${item.categoryLabel}`;
        if (counterEl) counterEl.textContent = `${heroIndex + 1} / ${slides.length}`;
        if (titleEl) titleEl.textContent = item.name;
        if (descEl) descEl.textContent = item.summary;
        if (detailBtn) detailBtn.setAttribute('data-sdv-detail', item.id);
        if (artBtn) {
            if (art) {
                artBtn.style.display = '';
                artBtn.setAttribute('data-sdv-article', art.id);
            } else {
                artBtn.style.display = 'none';
                artBtn.removeAttribute('data-sdv-article');
            }
        }
        if (dotsHost) {
            dotsHost.innerHTML = slides.map((s, idx) =>
                `<button type="button" class="hero-dot ${idx === heroIndex ? 'active' : ''}" data-hero-dot="${idx}" aria-label="Xem ${esc(s.model)}"></button>`
            ).join('');
        }
    }

    function startHeroAutoplay() {
        stopHeroAutoplay();
        if (!heroAutoplay) return;
        heroTimer = setInterval(() => {
            heroIndex += 1;
            renderHeroSlide();
        }, 5000);
    }

    function stopHeroAutoplay() {
        if (heroTimer) {
            clearInterval(heroTimer);
            heroTimer = null;
        }
    }

    function updateAutoplayBtn() {
        const btn = document.getElementById('heroAutoplayBtn');
        if (!btn) return;
        btn.innerHTML = heroAutoplay
            ? '<i class="fa-solid fa-pause"></i> Tạm dừng'
            : '<i class="fa-solid fa-play"></i> Tự chạy';
    }

    // === LIVE CONTACT RENDERING ===
    function renderContact() {
        const initials = (CONTACT.ownerName || 'TR')
            .split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'TR';
        const zaloText = CONTACT.zalo
            ? (CONTACT.zalo.startsWith('http') ? `<a href="${esc(CONTACT.zalo)}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">Mở Zalo</a>` : esc(CONTACT.zalo))
            : esc(CONTACT.phone);

        const heroEl = document.getElementById('ownerHeroContact');
        if (heroEl) {
            heroEl.innerHTML = `
                <i class="fa-solid fa-headset" style="color:#f6d58f;" aria-hidden="true"></i>
                <span>Chủ shop phụ trách: <strong>${esc(CONTACT.ownerName)}</strong> • Hotline: <strong>${esc(CONTACT.phone)}</strong> • Zalo: <strong>${zaloText}</strong> • <a href="#bao-gia" style="color:#f6d58f;text-decoration:underline;">Liên hệ tư vấn</a></span>
            `;
        }

        const rfqEl = document.getElementById('rfqOwnerContact');
        if (rfqEl) {
            rfqEl.innerHTML = `
                <span class="owner-avatar" aria-hidden="true">${esc(initials)}</span>
                <div class="owner-info">
                    <strong>Chủ shop phụ trách: ${esc(CONTACT.ownerName)} — ${esc(CONTACT.shopTitle)}</strong>
                    <div class="owner-meta">
                        <span><i class="fa-solid fa-phone" aria-hidden="true"></i> Hotline: <strong>${esc(CONTACT.phone)}</strong></span>
                        <span><i class="fa-solid fa-comment-dots" aria-hidden="true"></i> Zalo: <strong>${zaloText}</strong></span>
                        <span><i class="fa-solid fa-envelope" aria-hidden="true"></i> ${esc(CONTACT.email)}</span>
                        ${CONTACT.hours ? `<span><i class="fa-solid fa-clock" aria-hidden="true"></i> ${esc(CONTACT.hours)}</span>` : ''}
                    </div>
                </div>
            `;
        }

        const footerEl = document.getElementById('footerOwnerContact');
        if (footerEl) {
            footerEl.innerHTML = `
                <div><strong style="color:#f6d58f;">Chủ shop phụ trách:</strong> ${esc(CONTACT.ownerName)} (${esc(CONTACT.shopTitle)})</div>
                <div><i class="fa-solid fa-phone" style="color:#f6d58f;"></i> Hotline: ${esc(CONTACT.phone)} • Zalo: ${zaloText} • <i class="fa-solid fa-envelope" style="color:#f6d58f;"></i> ${esc(CONTACT.email)}</div>
                ${CONTACT.address ? `<div><i class="fa-solid fa-location-dot" style="color:#f6d58f;"></i> ${esc(CONTACT.address)}</div>` : ''}
            `;
        }
    }

    function rerenderAllSections() {
        renderContact();
        renderFilterPills();
        renderEquipmentGrid();
        renderArticles();
        renderLibrary();
        populateRfqSelect();
        renderHeroSlide();
    }

    // === VPS BACKEND SYNC & OWNER AUTH (THAO RITA) ===
    let ownerSession = null;
    let pendingStudioTab = null;

    function updateOwnerAuthButton() {
        const btn = document.getElementById('sdvOwnerAuthBtn');
        const emailEl = document.getElementById('ownerSessionEmail');
        if (ownerSession) {
            if (btn) {
                btn.innerHTML = `<i class="fa-solid fa-sliders"></i> Quản trị Shop (${esc(ownerSession.name || 'Chủ shop')})`;
                btn.className = 'btn btn-gold btn-sm';
            }
            if (emailEl) emailEl.textContent = ownerSession.email || ownerSession.name || 'Chủ shop';
        } else {
            if (btn) {
                btn.innerHTML = '<i class="fa-solid fa-user-shield"></i> Đăng nhập Chủ shop';
                btn.className = 'btn btn-outline-light btn-sm';
            }
            if (emailEl) emailEl.textContent = 'Chưa đăng nhập';
        }
    }

    async function loadPublicShopContent() {
        try {
            const resp = await fetch(`/api/public/shop-content/${encodeURIComponent(SITE_SLUG)}`, {
                method: 'GET',
                cache: 'no-store'
            });
            if (!resp.ok) return;
            const data = await resp.json();
            if (data?.ok && data.hasCustomContent && data.content) {
                if (data.content.contact) {
                    CONTACT = { ...DEFAULT_CONTACT, ...data.content.contact };
                }
                if (Array.isArray(data.content.equipment) && data.content.equipment.length) {
                    EQUIPMENT = data.content.equipment;
                }
                if (Array.isArray(data.content.articles)) {
                    ARTICLES = data.content.articles;
                }
                rerenderAllSections();
            }
        } catch {}
    }

    async function checkOwnerSession() {
        try {
            const resp = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
            if (!resp.ok) {
                ownerSession = null;
                updateOwnerAuthButton();
                return false;
            }
            const me = await resp.json();
            const permResp = await fetch(`/api/shop-content/${encodeURIComponent(SITE_SLUG)}`, {
                credentials: 'same-origin',
                cache: 'no-store'
            });
            if (!permResp.ok) {
                ownerSession = null;
                updateOwnerAuthButton();
                return false;
            }
            const perm = await permResp.json();
            if (perm?.ok && perm.canEdit) {
                ownerSession = me.user || { email: 'Chủ shop', name: 'Thảo Rita' };
                updateOwnerAuthButton();
                return true;
            }
        } catch {}
        ownerSession = null;
        updateOwnerAuthButton();
        return false;
    }

    async function saveShopContentToServer(payload) {
        const resp = await fetch(`/api/shop-content/${encodeURIComponent(SITE_SLUG)}`, {
            method: 'PUT',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data?.ok) {
            return { ok: false, error: data?.message || data?.error || `Lỗi lưu máy chủ (HTTP ${resp.status}).` };
        }
        if (data.content?.contact) CONTACT = { ...DEFAULT_CONTACT, ...data.content.contact };
        if (Array.isArray(data.content?.equipment) && data.content.equipment.length) EQUIPMENT = data.content.equipment;
        if (Array.isArray(data.content?.articles)) ARTICLES = data.content.articles;
        rerenderAllSections();
        return { ok: true, data };
    }

    function switchStudioTab(tabKey) {
        document.querySelectorAll('[data-studio-tab]').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-studio-tab') === tabKey);
        });
        document.querySelectorAll('[data-studio-pane]').forEach(pane => {
            pane.classList.toggle('active', pane.getAttribute('data-studio-pane') === tabKey);
        });
    }

    function openOwnerLoginModal(targetTab) {
        pendingStudioTab = targetTab || 'contact';
        const alertEl = document.getElementById('ownerLoginAlert');
        if (alertEl) { alertEl.className = 'form-alert'; alertEl.textContent = ''; }
        document.getElementById('sdvOwnerLoginModal')?.classList.add('open');
        setTimeout(() => document.getElementById('ownerLoginEmail')?.focus(), 100);
    }

    function openOwnerStudio(tabKey) {
        if (!ownerSession) {
            openOwnerLoginModal(tabKey || 'contact');
            return;
        }
        populateContactForm();
        renderStudioProductList();
        resetProductForm();
        populateMgrModelSelect();
        renderArticleManagerList();
        resetArticleForm();
        switchStudioTab(tabKey || 'contact');
        document.getElementById('sdvArticleManagerModal')?.classList.add('open');
    }

    // --- Tab 1: Contact ---
    function populateContactForm() {
        const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
        setVal('cntOwnerName', CONTACT.ownerName);
        setVal('cntShopTitle', CONTACT.shopTitle);
        setVal('cntPhone', CONTACT.phone);
        setVal('cntZalo', CONTACT.zalo);
        setVal('cntEmail', CONTACT.email);
        setVal('cntHours', CONTACT.hours);
        setVal('cntAddress', CONTACT.address);
        const alertEl = document.getElementById('studioContactAlert');
        if (alertEl) { alertEl.className = 'form-alert'; alertEl.textContent = ''; }
    }

    async function handleContactSave(ev) {
        ev.preventDefault();
        const alertEl = document.getElementById('studioContactAlert');
        const btn = document.getElementById('studioSaveContactBtn');
        const nextContact = {
            ownerName: (document.getElementById('cntOwnerName')?.value || '').trim(),
            shopTitle: (document.getElementById('cntShopTitle')?.value || '').trim(),
            phone: (document.getElementById('cntPhone')?.value || '').trim(),
            zalo: (document.getElementById('cntZalo')?.value || '').trim(),
            email: (document.getElementById('cntEmail')?.value || '').trim(),
            hours: (document.getElementById('cntHours')?.value || '').trim(),
            address: (document.getElementById('cntAddress')?.value || '').trim()
        };
        if (!nextContact.ownerName || !nextContact.phone || !nextContact.email) {
            if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = 'Vui lòng nhập Tên chủ shop, Hotline và Email.'; }
            return;
        }
        if (btn) btn.disabled = true;
        try {
            const res = await saveShopContentToServer({ contact: nextContact });
            if (alertEl) {
                alertEl.className = res.ok ? 'form-alert ok' : 'form-alert err';
                alertEl.textContent = res.ok ? 'Đã lưu thông tin liên hệ lên máy chủ VPS! Mọi khách truy cập đều thấy ngay.' : res.error;
            }
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    // --- Tab 2: Products & Images ---
    function renderStudioProductList() {
        const listEl = document.getElementById('studioProductList');
        const countEl = document.getElementById('studioProductCount');
        if (countEl) countEl.textContent = String(EQUIPMENT.length);
        if (!listEl) return;
        listEl.innerHTML = EQUIPMENT.map(item => `
            <div class="mgr-item">
                <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                    <img src="${esc(item.image || 'images/thuraya-mnb01.jpg')}" alt="${esc(item.name)}" style="width:48px;height:36px;object-fit:cover;border-radius:6px;background:#0b1d33;flex-shrink:0;">
                    <div style="min-width:0;">
                        <div class="mgr-item-title">${esc(item.model)} — ${esc(item.name)}</div>
                        <div class="mgr-item-sub">${esc(item.categoryLabel)} • ${esc(item.pricing?.display || 'Yêu cầu báo giá')}</div>
                    </div>
                </div>
                <div class="mgr-item-actions">
                    <button type="button" class="btn btn-outline-navy btn-sm" data-prod-edit="${esc(item.id)}"><i class="fa-solid fa-pen"></i> Sửa</button>
                    <button type="button" class="btn btn-outline-navy btn-sm" data-prod-del="${esc(item.id)}"><i class="fa-solid fa-trash"></i> Xóa</button>
                </div>
            </div>
        `).join('');
    }

    function resetProductForm() {
        const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
        setVal('prodEditId', '');
        setVal('prodModel', '');
        setVal('prodCategory', 'satellite-conn');
        setVal('prodName', '');
        setVal('prodPrice', 'Yêu cầu báo giá');
        setVal('prodImageUrl', '');
        setVal('prodSummary', '');
        setVal('prodSpecs', '');
        setVal('prodNote', '');
        const fileEl = document.getElementById('prodImageFile');
        if (fileEl) fileEl.value = '';
        const prev = document.getElementById('prodImagePreview');
        if (prev) prev.src = 'images/thuraya-mnb01.jpg';
        const head = document.getElementById('prodFormHeading');
        if (head) head.textContent = 'Thêm sản phẩm mới';
        const alertEl = document.getElementById('studioProductAlert');
        if (alertEl) { alertEl.className = 'form-alert'; alertEl.textContent = ''; }
    }

    function loadProductIntoForm(id) {
        const item = EQUIPMENT.find(e => e.id === id);
        if (!item) return;
        document.getElementById('prodEditId').value = item.id;
        document.getElementById('prodModel').value = item.model || '';
        document.getElementById('prodCategory').value = item.category || 'vessel-tech';
        document.getElementById('prodName').value = item.name || '';
        document.getElementById('prodPrice').value = item.pricing?.display || 'Yêu cầu báo giá';
        document.getElementById('prodImageUrl').value = item.image || '';
        document.getElementById('prodSummary').value = item.summary || '';
        document.getElementById('prodSpecs').value = (item.verifiedSpecs || []).map(s => `${s.label}: ${s.value}`).join('\n');
        document.getElementById('prodNote').value = item.datasheetNote || '';
        const prev = document.getElementById('prodImagePreview');
        if (prev) prev.src = item.image || 'images/thuraya-mnb01.jpg';
        const head = document.getElementById('prodFormHeading');
        if (head) head.textContent = `Đang sửa: ${item.model} — ${item.name}`;
        const alertEl = document.getElementById('studioProductAlert');
        if (alertEl) { alertEl.className = 'form-alert'; alertEl.textContent = ''; }
        document.getElementById('prodName')?.focus();
    }

    async function handleProductImageUpload() {
        const fileEl = document.getElementById('prodImageFile');
        const alertEl = document.getElementById('studioProductAlert');
        const btn = document.getElementById('prodImageUploadBtn');
        const file = fileEl?.files?.[0];
        if (!file) {
            if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = 'Vui lòng chọn tệp ảnh JPG, PNG hoặc WebP trước khi tải lên.'; }
            return;
        }
        if (file.size > 3 * 1024 * 1024) {
            if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = 'Ảnh vượt quá 3 MB. Vui lòng chọn ảnh nhẹ hơn.'; }
            return;
        }
        if (btn) btn.disabled = true;
        if (alertEl) { alertEl.className = 'form-alert ok'; alertEl.textContent = 'Đang tải ảnh lên máy chủ VPS...'; }
        try {
            const dataUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result || ''));
                reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
                reader.readAsDataURL(file);
            });
            const resp = await fetch('/api/media', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    industry: 'general',
                    slot: 'gallery',
                    title: (document.getElementById('prodName')?.value || file.name || 'Ảnh sản phẩm').slice(0, 120),
                    altText: (document.getElementById('prodName')?.value || 'Ảnh sản phẩm Thảo Rita').slice(0, 200),
                    dataBase64: dataUrl
                })
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok || !data?.ok || !data?.item?.url) {
                if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = data?.message || data?.error || 'Tải ảnh thất bại.'; }
                return;
            }
            document.getElementById('prodImageUrl').value = data.item.url;
            const prev = document.getElementById('prodImagePreview');
            if (prev) prev.src = data.item.url;
            if (alertEl) { alertEl.className = 'form-alert ok'; alertEl.textContent = 'Đã tải ảnh lên VPS thành công! Bấm "Lưu sản phẩm lên VPS" để áp dụng.'; }
        } catch (err) {
            if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = err?.message || 'Lỗi khi tải ảnh.'; }
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    async function handleProductSave(ev) {
        ev.preventDefault();
        const alertEl = document.getElementById('studioProductAlert');
        const btn = document.getElementById('studioSaveProductBtn');
        const editId = (document.getElementById('prodEditId')?.value || '').trim();
        const model = (document.getElementById('prodModel')?.value || '').trim();
        const category = (document.getElementById('prodCategory')?.value || 'vessel-tech').trim();
        const name = (document.getElementById('prodName')?.value || '').trim();
        const priceDisplay = (document.getElementById('prodPrice')?.value || '').trim() || 'Yêu cầu báo giá';
        const image = (document.getElementById('prodImageUrl')?.value || '').trim();
        const summary = (document.getElementById('prodSummary')?.value || '').trim();
        const specsRaw = (document.getElementById('prodSpecs')?.value || '').trim();
        const note = (document.getElementById('prodNote')?.value || '').trim();

        if (!model || !name || !summary) {
            if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = 'Vui lòng nhập Mã model, Tên sản phẩm và Mô tả ngắn.'; }
            return;
        }

        const catObj = CATEGORIES.find(c => c.key === category) || { label: 'Thiết bị kỹ thuật tàu biển' };
        const verifiedSpecs = specsRaw
            ? specsRaw.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
                const idx = line.indexOf(':');
                if (idx > 0) return { label: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() };
                return { label: 'Tính năng', value: line };
            }).filter(s => s.value)
            : [];

        const existing = EQUIPMENT.find(e => e.id === editId);
        const entry = {
            ...(existing || {}),
            id: editId || ('prod-' + Date.now()),
            model,
            name,
            category,
            categoryLabel: catObj.label,
            icon: existing?.icon || (category === 'satellite-conn' ? 'fa-satellite-dish' : category === 'marine-comm' ? 'fa-tower-broadcast' : 'fa-gears'),
            image,
            imageAlt: name,
            imageStatus: image ? 'available' : 'missing',
            imageCaption: `Ảnh sản phẩm ${name}`,
            summary,
            specsVerified: verifiedSpecs.length > 0,
            specsHeading: existing?.specsHeading || 'Tính chất & thông số sản phẩm',
            verifiedSpecs,
            pricing: {
                ...(existing?.pricing || {}),
                display: priceDisplay
            },
            datasheetNote: note || summary
        };

        const nextList = EQUIPMENT.slice();
        const idx = nextList.findIndex(e => e.id === entry.id);
        if (idx >= 0) nextList[idx] = entry;
        else nextList.push(entry);

        if (btn) btn.disabled = true;
        try {
            const res = await saveShopContentToServer({ equipment: nextList });
            if (res.ok) {
                renderStudioProductList();
                populateMgrModelSelect();
                if (alertEl) {
                    alertEl.className = 'form-alert ok';
                    alertEl.textContent = idx >= 0 ? 'Đã cập nhật sản phẩm lên máy chủ VPS!' : 'Đã thêm sản phẩm mới lên máy chủ VPS!';
                }
            } else if (alertEl) {
                alertEl.className = 'form-alert err';
                alertEl.textContent = res.error;
            }
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    // --- Tab 3: Articles (VPS DB) ---
    function populateMgrModelSelect() {
        const sel = document.getElementById('mgrArtModel');
        if (!sel) return;
        sel.innerHTML = `<option value="">-- Không gắn riêng sản phẩm --</option>` + EQUIPMENT.map(item =>
            `<option value="${esc(item.id)}">${esc(item.model)} — ${esc(item.name)}</option>`
        ).join('');
    }

    function renderArticleManagerList() {
        const listEl = document.getElementById('mgrArticleList');
        const countEl = document.getElementById('mgrArticleCount');
        if (countEl) countEl.textContent = String(ARTICLES.length);
        if (!listEl) return;
        listEl.innerHTML = ARTICLES.map(art => {
            const linked = EQUIPMENT.find(e => e.id === art.ctaModelId);
            return `
                <div class="mgr-item">
                    <div style="min-width:0;flex:1;">
                        <div class="mgr-item-title">${esc(art.title)}</div>
                        <div class="mgr-item-sub">${esc(art.tag)}${linked ? ` • Gắn: ${esc(linked.model)}` : ''}</div>
                    </div>
                    <div class="mgr-item-actions">
                        <button type="button" class="btn btn-outline-navy btn-sm" data-mgr-edit="${esc(art.id)}"><i class="fa-solid fa-pen"></i> Sửa</button>
                        <button type="button" class="btn btn-outline-navy btn-sm" data-mgr-del="${esc(art.id)}"><i class="fa-solid fa-trash"></i> Xóa</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    function resetArticleForm() {
        const idEl = document.getElementById('mgrArtId');
        const tagEl = document.getElementById('mgrArtTag');
        const modelEl = document.getElementById('mgrArtModel');
        const titleEl = document.getElementById('mgrArtTitle');
        const bodyEl = document.getElementById('mgrArtBody');
        const headEl = document.getElementById('mgrFormHeading');
        const alertEl = document.getElementById('mgrFormAlert');
        if (idEl) idEl.value = '';
        if (tagEl) tagEl.value = `Bài ${ARTICLES.length + 1} • Tư vấn thiết bị`;
        if (modelEl) modelEl.value = EQUIPMENT[0]?.id || '';
        if (titleEl) titleEl.value = '';
        if (bodyEl) bodyEl.value = '';
        if (headEl) headEl.textContent = 'Thêm bài viết mới';
        if (alertEl) { alertEl.className = 'form-alert'; alertEl.textContent = ''; }
    }

    function loadArticleIntoForm(id) {
        const art = ARTICLES.find(a => a.id === id);
        if (!art) return;
        document.getElementById('mgrArtId').value = art.id;
        document.getElementById('mgrArtTag').value = art.tag || '';
        document.getElementById('mgrArtModel').value = art.ctaModelId || '';
        document.getElementById('mgrArtTitle').value = art.title || '';
        const textLines = Array.isArray(art.paragraphs) && art.paragraphs.length
            ? art.paragraphs.map(p => (p.lead ? `${p.lead}${p.text}` : p.text)).join('\n')
            : (art.body || '');
        document.getElementById('mgrArtBody').value = textLines;
        const headEl = document.getElementById('mgrFormHeading');
        if (headEl) headEl.textContent = `Đang sửa: ${art.tag}`;
        const alertEl = document.getElementById('mgrFormAlert');
        if (alertEl) { alertEl.className = 'form-alert'; alertEl.textContent = ''; }
        document.getElementById('mgrArtTitle')?.focus();
    }

    async function handleArticleSave(ev) {
        ev.preventDefault();
        const id = (document.getElementById('mgrArtId')?.value || '').trim();
        const tag = (document.getElementById('mgrArtTag')?.value || '').trim();
        const modelId = (document.getElementById('mgrArtModel')?.value || '').trim();
        const title = (document.getElementById('mgrArtTitle')?.value || '').trim();
        const rawBody = (document.getElementById('mgrArtBody')?.value || '').trim();
        const alertEl = document.getElementById('mgrFormAlert');

        if (tag.length < 2 || title.length < 5 || rawBody.length < 15) {
            if (alertEl) {
                alertEl.className = 'form-alert err';
                alertEl.textContent = 'Vui lòng nhập đầy đủ nhãn, tiêu đề (>= 5 ký tự) và nội dung bài viết (>= 15 ký tự).';
            }
            return;
        }

        const lines = rawBody.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
        const linked = EQUIPMENT.find(e => e.id === modelId);
        const entry = {
            id: id || ('art-custom-' + Date.now()),
            tag,
            title,
            body: lines[0] || rawBody,
            paragraphs: lines.map(t => ({ lead: '', text: t })),
            ctaModelId: linked ? linked.id : '',
            ctaLabel: linked ? `Yêu cầu báo giá ${linked.model}` : 'Đi tới yêu cầu báo giá',
            references: []
        };

        const nextArticles = ARTICLES.slice();
        const idx = nextArticles.findIndex(a => a.id === entry.id);
        if (idx >= 0) nextArticles[idx] = entry;
        else nextArticles.push(entry);

        const res = await saveShopContentToServer({ articles: nextArticles });
        if (res.ok) {
            renderArticleManagerList();
            if (alertEl) {
                alertEl.className = 'form-alert ok';
                alertEl.textContent = idx >= 0 ? 'Đã cập nhật bài viết lên máy chủ VPS!' : 'Đã thêm bài viết mới lên máy chủ VPS!';
            }
        } else if (alertEl) {
            alertEl.className = 'form-alert err';
            alertEl.textContent = res.error;
        }
    }

    async function handleOwnerLoginSubmit(ev) {
        ev.preventDefault();
        const email = (document.getElementById('ownerLoginEmail')?.value || '').trim();
        const password = document.getElementById('ownerLoginPassword')?.value || '';
        const alertEl = document.getElementById('ownerLoginAlert');
        const btn = document.getElementById('ownerLoginSubmit');

        if (!email || !password) {
            if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = 'Vui lòng nhập Email và Mật khẩu.'; }
            return;
        }
        if (btn) btn.disabled = true;
        try {
            const resp = await fetch('/api/auth/login', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok || !data?.ok) {
                if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = data?.message || data?.error || 'Sai email hoặc mật khẩu.'; }
                return;
            }
            const allowed = await checkOwnerSession();
            if (!allowed) {
                if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = 'Tài khoản này không có quyền quản trị shop Thảo Rita.'; }
                return;
            }
            document.getElementById('ownerLoginPassword').value = '';
            closeModal('sdvOwnerLoginModal');
            openOwnerStudio(pendingStudioTab || 'contact');
        } catch {
            if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = 'Không thể kết nối máy chủ đăng nhập.'; }
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    async function handleOwnerLogout() {
        try {
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
        } catch {}
        ownerSession = null;
        updateOwnerAuthButton();
        closeModal('sdvArticleManagerModal');
    }

    document.getElementById('heroSlidePrev')?.addEventListener('click', () => {
        heroIndex -= 1;
        renderHeroSlide();
        startHeroAutoplay();
    });
    document.getElementById('heroSlideNext')?.addEventListener('click', () => {
        heroIndex += 1;
        renderHeroSlide();
        startHeroAutoplay();
    });
    document.getElementById('heroAutoplayBtn')?.addEventListener('click', () => {
        heroAutoplay = !heroAutoplay;
        updateAutoplayBtn();
        if (heroAutoplay) startHeroAutoplay();
        else stopHeroAutoplay();
    });
    document.getElementById('sdvHeroSlider')?.addEventListener('mouseenter', stopHeroAutoplay);
    document.getElementById('sdvHeroSlider')?.addEventListener('mouseleave', startHeroAutoplay);

    document.getElementById('sdvOwnerAuthBtn')?.addEventListener('click', () => openOwnerStudio('contact'));
    document.getElementById('sdvOpenArticleMgrBtn')?.addEventListener('click', () => openOwnerStudio('articles'));
    document.getElementById('sdvOwnerLoginForm')?.addEventListener('submit', handleOwnerLoginSubmit);
    document.getElementById('toggleOwnerPwdBtn')?.addEventListener('click', () => {
        const inp = document.getElementById('ownerLoginPassword');
        const btn = document.getElementById('toggleOwnerPwdBtn');
        if (!inp) return;
        const isPwd = inp.type === 'password';
        inp.type = isPwd ? 'text' : 'password';
        if (btn) btn.innerHTML = isPwd ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
    });
    document.getElementById('ownerLogoutBtn')?.addEventListener('click', handleOwnerLogout);
    document.getElementById('studioContactForm')?.addEventListener('submit', handleContactSave);
    document.getElementById('studioNewProductBtn')?.addEventListener('click', resetProductForm);
    document.getElementById('prodImageUploadBtn')?.addEventListener('click', handleProductImageUpload);
    document.getElementById('prodImageUrl')?.addEventListener('input', (e) => {
        const prev = document.getElementById('prodImagePreview');
        if (prev && e.target.value.trim()) prev.src = e.target.value.trim();
    });
    document.getElementById('studioProductForm')?.addEventListener('submit', handleProductSave);

    document.getElementById('mgrNewArticleBtn')?.addEventListener('click', resetArticleForm);
    document.getElementById('mgrResetArticlesBtn')?.addEventListener('click', async () => {
        const res = await saveShopContentToServer({ articles: DEFAULT_ARTICLES.map(a => ({ ...a })) });
        const alertEl = document.getElementById('mgrFormAlert');
        if (res.ok) {
            renderArticleManagerList();
            resetArticleForm();
            if (alertEl) { alertEl.className = 'form-alert ok'; alertEl.textContent = 'Đã khôi phục 5 bài viết gốc lên máy chủ VPS.'; }
        } else if (alertEl) {
            alertEl.className = 'form-alert err';
            alertEl.textContent = res.error;
        }
    });
    document.getElementById('mgrArticleForm')?.addEventListener('submit', handleArticleSave);

    document.addEventListener('click', async (e) => {
        const bgDetail = document.getElementById('sdvDetailModal');
        if (bgDetail && e.target === bgDetail) { closeModal('sdvDetailModal'); return; }
        const bgArt = document.getElementById('sdvArticleModal');
        if (bgArt && e.target === bgArt) { closeModal('sdvArticleModal'); return; }
        // Login & Owner Studio modals intentionally do NOT close on backdrop click
        // so dragging/selecting/pasting text never accidentally dismisses the form.

        const tabBtn = e.target.closest('[data-studio-tab]');
        if (tabBtn) {
            switchStudioTab(tabBtn.getAttribute('data-studio-tab'));
            return;
        }

        const dotBtn = e.target.closest('[data-hero-dot]');
        if (dotBtn) {
            heroIndex = Number(dotBtn.getAttribute('data-hero-dot') || 0);
            renderHeroSlide();
            startHeroAutoplay();
            return;
        }

        const prodEditBtn = e.target.closest('[data-prod-edit]');
        if (prodEditBtn) { loadProductIntoForm(prodEditBtn.getAttribute('data-prod-edit')); return; }

        const prodDelBtn = e.target.closest('[data-prod-del]');
        if (prodDelBtn) {
            if (EQUIPMENT.length <= 1) {
                const alertEl = document.getElementById('studioProductAlert');
                if (alertEl) { alertEl.className = 'form-alert err'; alertEl.textContent = 'Cần giữ lại ít nhất 1 sản phẩm trên trang.'; }
                return;
            }
            const delId = prodDelBtn.getAttribute('data-prod-del');
            const nextList = EQUIPMENT.filter(p => p.id !== delId);
            const res = await saveShopContentToServer({ equipment: nextList });
            if (res.ok) {
                renderStudioProductList();
                populateMgrModelSelect();
            }
            return;
        }

        const editBtn = e.target.closest('[data-mgr-edit]');
        if (editBtn) { loadArticleIntoForm(editBtn.getAttribute('data-mgr-edit')); return; }

        const delBtn = e.target.closest('[data-mgr-del]');
        if (delBtn) {
            const delId = delBtn.getAttribute('data-mgr-del');
            const nextArticles = ARTICLES.filter(a => a.id !== delId);
            const res = await saveShopContentToServer({ articles: nextArticles });
            if (res.ok) renderArticleManagerList();
            return;
        }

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
            closeModal('sdvArticleManagerModal');
            closeModal('sdvOwnerLoginModal');
        }
    });

    renderContact();
    renderFilterPills();
    renderEquipmentGrid();
    renderArticles();
    renderExperiences();
    renderLibrary();
    populateRfqSelect();
    renderHeroSlide();
    updateAutoplayBtn();
    startHeroAutoplay();
    loadPublicShopContent();
    checkOwnerSession();
})();
