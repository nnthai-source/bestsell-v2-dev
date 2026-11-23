/* ==========================================================================
   BESTSELL V2 — REVERSE-ENGINEERED TENANT SHOP STORE: IZUMI CITY
   Maps real project data from izumicity.vn into a configurable BestSell Shop.
   Admin edits draft -> Clicks "Bắn ra trang web (Xuất bản)" -> Public site renders 100% from published snapshot.
   Public leads flow directly back into this shop's Lead Manager.
   ========================================================================== */

(function () {
    const DRAFT_KEY = 'bestsell_shop_izumicity_draft_v1';
    const PUBLISHED_KEY = 'bestsell_shop_izumicity_published_v1';
    const LEADS_KEY = 'bestsell_shop_izumicity_leads_v1';

    const DEFAULT_SHOP_CONFIG = {
        shopMeta: {
            tenantId: 'izumicity',
            shopName: 'Izumi City',
            tagline: 'Khu đô thị tích hợp ven sông Đồng Nai',
            targetDomain: 'izumicity.bestsell.vn',
            sourceRef: 'https://izumicity.vn/',
            developer: 'Nam Long Group & Hankyu Hanshin Properties Corp',
            projectAddress: 'Đường Hương Lộ 2 & Nam Cao, TP. Biên Hòa, Đồng Nai'
        },
        contact: {
            hotline: '0819005040',
            hotlineDisplay: '0819 005 040',
            zalo: '0819005040',
            email: 'admin@bestsell.vn',
            workingHours: '08:00 – 21:00 (Thứ 2 – Chủ nhật)',
            officeAddress: 'Khu đô thị Izumi City, đường Hương Lộ 2, TP. Biên Hòa, Đồng Nai'
        },
        hero: {
            eyebrow: 'Khu đô thị tích hợp Modern Township 170 ha • Ven sông Đồng Nai',
            title: 'IZUMI CITY – Suối nguồn thịnh vượng nơi trái tim khu Đông',
            subtitle: 'Khu đô thị chuẩn mực quốc tế do Nam Long Group cùng đối tác Nhật Bản Hankyu Hanshin Properties kiến tạo — quy tụ nhà phố, shophouse và biệt thự ven sông.',
            ctaPrimary: 'Đăng ký nhận bảng giá',
            ctaSecondary: 'Chat Zalo 0819 005 040',
            coverImage: 'assets/images/izumicity/hero_cover.jpg',
            promoBanner: 'assets/images/izumicity/hero_gardenia.png'
        },
        story: {
            heading: 'IZUMI — Suối nguồn an cư & thịnh vượng',
            lead: 'Trong văn hóa Nhật Bản, IZUMI mang ý nghĩa là “suối nguồn”, là mùa xuân, là biểu tượng của thiên nhiên sông nước thuần khiết tràn đầy sức sống, là khởi nguồn cho vạn vật sinh sôi nảy nở, cho cuộc sống thanh bình và thịnh vượng.',
            body: 'Mang hoài bão của Tập đoàn Nam Long cùng đối tác Hankyu Hanshin Properties Corp, Izumi City trở thành trung tâm của những giá trị đô thị hiện đại — đáp ứng trọn vẹn 5 trụ cột: Sống – Học tập – Làm việc – Vui chơi – Mua sắm bên dòng sông Đồng Nai năng động.',
            image: 'assets/images/izumicity/intro_izumi.jpg',
            pillars: [
                {
                    title: 'Trái tim quần thể đô thị khu Đông',
                    desc: 'Tâm điểm kết nối hệ thống hạ tầng giao thông huyết mạch (Hương Lộ 2, cao tốc TP.HCM – Long Thành, Vành đai 3) và hạ tầng xã hội đồng bộ bậc nhất.'
                },
                {
                    title: 'Tiện ích hoàn hảo – An cư toàn diện',
                    desc: 'Hệ sinh thái tiện ích 5 trụ cột bao quanh với 20,1 ha mảng xanh, 6,1 ha mặt nước, trường học liên cấp, clubhouse và trung tâm thương mại.'
                },
                {
                    title: 'Tâm điểm phồn vinh – Thăng hoa sự nghiệp',
                    desc: 'Quy mô ~170 hecta tiếp giáp 5,5 km mặt tiền sông Đồng Nai, liền kề các trung tâm kinh tế, công nghiệp và giáo dục hàng đầu khu vực.'
                }
            ]
        },
        stats: [
            { value: '~170 ha', label: 'Tổng diện tích' },
            { value: '5,5 km', label: 'Mặt tiền sông nước' },
            { value: '~20,1 ha', label: 'Mảng xanh sinh thái' },
            { value: '~6,1 ha', label: 'Diện tích mặt nước' },
            { value: '~13.500', label: 'Sản phẩm đô thị' },
            { value: '~25.000', label: 'Cư dân văn minh' },
            { value: '~10,5 ha', label: 'Đất thương mại' },
            { value: '~7 ha', label: 'Đất giáo dục' }
        ],
        location: {
            heading: 'Vị trí chiến lược & Quy hoạch Modern Township',
            desc: 'Tọa lạc tại giao điểm Hương Lộ 2 và đường Nam Cao (TP. Biên Hòa, Đồng Nai), Izumi City phát triển theo mô hình “Modern Township” quốc tế trên 4 nền tảng: hạ tầng kết nối đồng bộ, quy hoạch chuẩn mực, chương trình tạo điểm đến và quản lý vận hành ứng dụng công nghệ.',
            locationImage: 'assets/images/izumicity/location_map.jpg',
            masterplanImage: 'assets/images/izumicity/masterplan_overview.png',
            zonesMapImage: 'assets/images/izumicity/masterplan_zones.jpg'
        },
        subdivisions: [
            {
                id: 'canaria',
                statusBadge: 'Đang mở bán',
                statusTone: 'open',
                name: 'IZUMI Canaria',
                summary: 'Tâm điểm sống tại Izumi City, nơi hệ sinh thái giáo dục, tiện ích và cộng đồng văn minh tạo nên bệ phóng vững chắc cho thế hệ công dân toàn cầu.',
                highlights: 'Nhà phố vườn • Nhà phố thương mại • Biệt thự song lập',
                image: 'assets/images/izumicity/zone_canaria.jpg'
            },
            {
                id: 'gardenia',
                statusBadge: 'Đã bàn giao & Mùa hoa mới',
                statusTone: 'delivered',
                name: 'IZUMI Gardenia',
                summary: 'Tọa lạc nơi tâm điểm tiếp giáp sông Đồng Nai thanh mát, đại lộ thương mại sầm uất và tổ hợp tiện ích đô thị trung tâm — giao thoa hoàn mỹ giữa sông nước tự nhiên và nhịp đô thị năng động.',
                highlights: 'Nhà phố liên kế • Shophouse đại lộ • Biệt thự ven sông',
                image: 'assets/images/izumicity/zone_gardenia.jpg'
            }
        ],
        pricingNotice: 'Khung giá & chính sách bên dưới được quản lý trực tiếp từ BestSell Shop Admin (tham chiếu theo đợt mở bán; vui lòng đăng ký hoặc nhắn Zalo để nhận phiếu tính giá chi tiết từng căn).',
        productsPricing: [
            {
                id: 'IZM-NP-01',
                zone: 'IZUMI Canaria',
                name: 'Nhà phố liên kế vườn (Townhouse)',
                area: '6m × 19,5m (117 m²)',
                structure: '1 trệt 2 lầu • 3–4 PN',
                priceDisplay: 'Từ 6,8 – 8,2 tỷ (Tham chiếu)',
                policy: 'Thanh toán giãn theo tiến độ • Hỗ trợ lãi suất ưu đãi',
                status: 'Đang mở bán',
                visible: true
            },
            {
                id: 'IZM-SH-02',
                zone: 'IZUMI Canaria',
                name: 'Shophouse Đại lộ thương mại',
                area: '6m × 20m / 7m × 20m',
                structure: '1 trệt 2 lầu + sân thượng',
                priceDisplay: 'Từ 9,5 – 12,8 tỷ (Tham chiếu)',
                policy: 'Mặt tiền trục thương mại sầm uất • Phù hợp kinh doanh & cho thuê',
                status: 'Đang mở bán',
                visible: true
            },
            {
                id: 'IZM-BT-03',
                zone: 'IZUMI Gardenia',
                name: 'Biệt thự Song lập (Semi-Detached)',
                area: '8m × 20m / 10m × 20m',
                structure: '1 trệt 2 lầu • Sân vườn 3 mặt thoáng',
                priceDisplay: 'Từ 12,5 – 16,5 tỷ (Tham chiếu)',
                policy: 'Cộng đồng cư dân hiện hữu • Nhận nhà / Tiến độ linh hoạt',
                status: 'Giỏ hàng đợt mới',
                visible: true
            },
            {
                id: 'IZM-RV-04',
                zone: 'IZUMI Gardenia',
                name: 'Biệt thự Đơn lập Ven sông (Riverfront Villa)',
                area: '12m × 22m – 15m × 25m',
                structure: 'Phiên bản giới hạn ven sông Đồng Nai',
                priceDisplay: 'Liên hệ nhận bảng giá VIP',
                policy: 'Ưu tiên chọn vị trí đẹp • Tư vấn riêng 1-1 qua Hotline/Zalo',
                status: 'Số lượng giới hạn',
                visible: true
            }
        ],
        utilitiesMapImage: 'assets/images/izumicity/utilities_map.png',
        utilityGroups: [
            {
                key: 'living',
                label: 'Sống – Chăm sóc sức khỏe',
                items: [
                    'Phòng khám / Trung tâm Y tế',
                    'Clubhouse nội khu (hồ bơi, gym, yoga, thể thao ngoài trời)',
                    'Đường chạy bộ ven sông & kênh cảnh quan',
                    'Công viên trung tâm & Bãi đậu xe quy hoạch'
                ]
            },
            {
                key: 'education',
                label: 'Học tập (Hệ sinh thái ~7 ha)',
                items: [
                    'Trường Mầm non nội khu',
                    'Trường Tiểu học chuẩn quốc tế',
                    'Trường Trung học Cơ sở',
                    'Trường Trung học Phổ thông'
                ]
            },
            {
                key: 'leisure',
                label: 'Vui chơi – Giải trí',
                items: [
                    'Clubhouse trung tâm & Quảng trường sự kiện',
                    'Câu lạc bộ thuyền Jetty & Bến thuyền Kayak',
                    'Cụm rạp chiếu phim & Trung tâm văn hóa',
                    'Hồ cảnh quan / Kênh đào & Bến phà kết nối'
                ]
            },
            {
                key: 'shopping',
                label: 'Mua sắm – Dịch vụ (~10,5 ha)',
                items: [
                    'Trung tâm thương mại / Siêu thị hiện đại',
                    'Chuỗi cửa hàng dịch vụ & Shophouse đại lộ',
                    'Trung tâm đa chức năng / MICE',
                    'Hệ thống cửa hàng tiện lợi 24/7'
                ]
            }
        ],
        news: [
            {
                title: 'Phân khu IZUMI GARDENIA giới thiệu “Mùa Hoa Mới” tiếp nối giá trị thực',
                summary: 'Cập nhật dấu ấn cộng đồng cư dân hiện hữu và không gian sống ven sông chuẩn Nhật tại Izumi City.',
                image: 'assets/images/izumicity/news_1.png'
            },
            {
                title: '33 đại lý kinh doanh sẵn sàng đồng hành, đưa “Mùa Hoa Mới” của Izumi Gardenia khai sắc',
                summary: 'Mạng lưới phân phối chuyên nghiệp chính thức ra quân cùng nhiều chính sách ưu đãi đợt mở bán mới.',
                image: 'assets/images/izumicity/news_2.jpg'
            },
            {
                title: 'Quy hoạch thuận dòng tạo nền tảng phát triển bền vững tại IZUMI CANARIA',
                summary: 'Lợi thế 5,5 km mặt tiền sông nước và hệ sinh thái giáo dục – tiện ích đồng bộ tạo giá trị gia tăng dài hạn.',
                image: 'assets/images/izumicity/news_3.png'
            }
        ],
        partners: [
            { name: 'Nam Long Group', role: 'Chủ đầu tư', logo: 'assets/images/izumicity/logo_namlong.png' },
            { name: 'Hankyu Hanshin Properties', role: 'Đối tác Nhật Bản', logo: 'assets/images/izumicity/logo_hankyu.png' },
            { name: 'Tokyu Corporation', role: 'Đối tác phát triển đô thị', logo: 'assets/images/izumicity/logo_tokyu.png' }
        ]
    };

    const DEFAULT_LEADS = [
        {
            id: 'LD-IZM-001',
            createdAt: '2026-11-20 16:40',
            name: 'Trần Minh Khôi (Khách mẫu)',
            phone: '0909 000 123',
            email: 'khoi.demo@example.local',
            interest: 'Nhà phố liên kế vườn (Townhouse) — IZUMI Canaria',
            note: 'Cần gửi bảng giá chi tiết & lịch thanh toán đợt mới qua Zalo.',
            status: 'new'
        }
    ];

    function clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return clone(fallback);
            return Object.assign(clone(fallback), JSON.parse(raw));
        } catch {
            return clone(fallback);
        }
    }

    function formatNow() {
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function normalizeSeedContact(config) {
        if (config?.contact?.email === 'admin@bestssell.vn') config.contact.email = 'admin@bestsell.vn';
        return config;
    }
    window.IzumiShopStore = {
        getDefault() {
            return clone(DEFAULT_SHOP_CONFIG);
        },

        getDraft() {
            return normalizeSeedContact(readJson(DRAFT_KEY, DEFAULT_SHOP_CONFIG));
        },

        saveDraft(nextConfig) {
            const safe = Object.assign(clone(DEFAULT_SHOP_CONFIG), nextConfig || {});
            safe.updatedAt = formatNow();
            localStorage.setItem(DRAFT_KEY, JSON.stringify(safe));
            return safe;
        },

        publish(configToPublish) {
            const data = configToPublish ? this.saveDraft(configToPublish) : this.getDraft();
            const published = clone(data);
            published.publishedAt = formatNow();
            localStorage.setItem(PUBLISHED_KEY, JSON.stringify(published));
            return published;
        },

        getPublished() {
            try {
                const raw = localStorage.getItem(PUBLISHED_KEY);
                if (raw) return normalizeSeedContact(Object.assign(clone(DEFAULT_SHOP_CONFIG), JSON.parse(raw)));
            } catch {}
            const seed = clone(DEFAULT_SHOP_CONFIG);
            seed.publishedAt = 'Bản khởi tạo chuẩn từ Shop Izumi City';
            return seed;
        },

        getLeads() {
            try {
                const raw = localStorage.getItem(LEADS_KEY);
                if (raw) {
                    const arr = JSON.parse(raw);
                    if (Array.isArray(arr)) return arr;
                }
            } catch {}
            return clone(DEFAULT_LEADS);
        },

        addLead(lead) {
            const leads = this.getLeads();
            const entry = {
                id: 'LD-IZM-' + String(Math.floor(100 + Math.random() * 899)),
                createdAt: formatNow(),
                name: String(lead.name || '').trim(),
                phone: String(lead.phone || '').trim(),
                email: String(lead.email || '').trim(),
                interest: String(lead.interest || 'Nhận bảng giá dự án Izumi City').trim(),
                note: String(lead.note || '').trim(),
                status: 'new'
            };
            leads.unshift(entry);
            localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
            return entry;
        },

        updateLeadStatus(id, nextStatus) {
            const leads = this.getLeads();
            const found = leads.find(l => l.id === id);
            if (found) found.status = nextStatus;
            localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
            return leads;
        },

        resetAll() {
            localStorage.removeItem(DRAFT_KEY);
            localStorage.removeItem(PUBLISHED_KEY);
            localStorage.removeItem(LEADS_KEY);
            return this.getDraft();
        }
    };
})();
