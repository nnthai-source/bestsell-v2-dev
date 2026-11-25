/* ==========================================================================
   BESTSELL REAL ESTATE MASTER SHOP ENGINE (100+ PROJECTS READY)
   One universal data schema + 4 industry presets + 6 luxury themes + CRM leads
   ========================================================================== */
(function () {
    const KEY_PROJECTS = 'bestsell_re_master_projects_v1';
    const KEY_PUBLISHED = 'bestsell_re_master_published_v1';
    const KEY_LEADS = 'bestsell_re_master_leads_v1';
    const KEY_SEED_ASSET_VER = 'bestsell_re_master_seed_asset_ver_v1';
    const SEED_ASSET_VER_SOLARIS = 'tm01d-solaris-v1';
    const SOLARIS_SLUG = 'the-solaris-tower';

    const LEGACY_SOLARIS_IMAGE_MAP = {
        heroCover: {
            from: 'assets/images/tpl_re_6_hero.jpg',
            to: 'assets/images/re_en_emerald_marina_hero.jpg'
        },
        locationMap: {
            from: 'assets/images/tpl_07_urban_move.jpg',
            to: 'assets/images/re_mega_condo_location_skyline.jpg'
        },
        layoutsByKey: {
            '1pn': {
                from: 'assets/images/tpl_05_artisan_wood.jpg',
                to: 'assets/images/re_mega_studio_layout_3d.jpg'
            },
            '2pn': {
                from: 'assets/images/tpl_re_6_hero.jpg',
                to: 'assets/images/re_ext_2br_isometric_layout.jpg'
            },
            '3pn': {
                from: 'assets/images/tpl_re_7_hero.jpg',
                to: 'assets/images/re_pro_3br_isometric_layout.jpg'
            }
        },
        newsByUrl: {
            'assets/images/tpl_02_aurelia_spa.jpg': 'assets/images/re_pro_sales_gallery.jpg',
            'assets/images/tpl_06_vanguard_law.jpg': 'assets/images/re_mega_condo_balcony_view.jpg',
            'assets/images/tpl_12_ecoclean_solar.jpg': 'assets/images/re_ext_milestone_toppingout_news.jpg'
        }
    };

    const THEMES = {
        'navy-gold': {
            key: 'navy-gold',
            name: 'Navy hoàng gia & vàng gold',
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
            name: 'Xanh ngọc & vàng đồng (sinh thái)',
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
            name: 'Đen Obsidian & champagne (hạng sang)',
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
            name: 'Nâu đất & cát ấm (biệt thự vườn)',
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
            name: 'Xanh biển & cam san hô (nghỉ dưỡng)',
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
            name: 'Đỏ đô & vàng ánh kim (shophouse)',
            primary: '#521523',
            primaryMid: '#732033',
            soft: '#f9eff1',
            accent: '#c4973c',
            accentLight: '#f6edd8',
            cream: '#faf8f6',
            footerBg: '#340d16'
        }
    };

    const MEDIA_INDUSTRIES = [
        { key: 'all', vi: 'Tất cả lĩnh vực', en: 'All Industries' },
        { key: 're-condo', vi: 'BĐS — Chung cư / Căn hộ', en: 'RE — Condominium' },
        { key: 're-township', vi: 'BĐS — Khu đô thị / Nhà phố', en: 'RE — Township & Villas' },
        { key: 're-resort', vi: 'BĐS — Nghỉ dưỡng / Biệt thự biển', en: 'RE — Coastal Resort' },
        { key: 're-land', vi: 'BĐS — Đất nền / Shophouse', en: 'RE — Land & Shophouse' },
        { key: 'retail-fnb', vi: 'Bán lẻ / Nông sản & F&B', en: 'Retail & F&B' },
        { key: 'services-wellness', vi: 'Dịch vụ / Spa / Doanh nghiệp', en: 'Services & Wellness' },
        { key: 'general', vi: 'Chung / Đa ngành', en: 'General' }
    ];

    const MEDIA_SLOTS = [
        { key: 'all', vi: 'Tất cả vùng', en: 'All Regions', ratio: 'Tự do', specVi: 'Tất cả tỷ lệ ảnh', specEn: 'All aspect ratios' },
        { key: 'hero', vi: 'Vùng Hero (Ảnh bìa)', en: 'Hero Cover', ratio: '16:9', specVi: 'Khuyến nghị 16:9 • 1920×1080px (ảnh ngang, lấy toàn cảnh kiến trúc)', specEn: 'Recommended 16:9 • 1920×1080px (wide architectural hero)' },
        { key: 'location', vi: 'Vùng Vị trí / Toàn cảnh', en: 'Location / Aerial', ratio: '16:9', specVi: 'Khuyến nghị 16:9 • 1600×900px (flycam, bản đồ liên kết vùng)', specEn: 'Recommended 16:9 • 1600×900px (aerial masterplan / map)' },
        { key: 'layout', vi: 'Vùng Mặt bằng / Nội thất', en: 'Floorplan / Interior', ratio: '4:3', specVi: 'Khuyến nghị 4:3 • 1200×900px (mặt bằng 2D/3D hoặc ảnh nội thất căn mẫu)', specEn: 'Recommended 4:3 • 1200×900px (2D/3D floorplan or showflat interior)' },
        { key: 'news', vi: 'Vùng Tin tức / Tiến độ', en: 'News / Progress', ratio: '16:10', specVi: 'Khuyến nghị 16:10 • 1200×750px (sa bàn nhà mẫu, công trường, sự kiện)', specEn: 'Recommended 16:10 • 1200×750px (sales gallery, construction, events)' },
        { key: 'gallery', vi: 'Thư viện chung / Tiện ích', en: 'Amenities / Gallery', ratio: '16:9', specVi: 'Khuyến nghị 16:9 • 1600×900px (hồ bơi, clubhouse, công viên, sản phẩm)', specEn: 'Recommended 16:9 • 1600×900px (pool, clubhouse, amenities, showcase)' }
    ];

    const IMAGE_LIBRARY = [
        {"label":"Căn bếp trước cải tạo","labelEn":"Kitchen Before Renovation","path":"assets/images/international/home-services-before.jpg","industry":"services-wellness","slot":"gallery","ratio":"4:3","source":"ImageGen"},
        {"label":"Bếp cải tạo với nội thất gỗ","labelEn":"Renovated Oak Kitchen","path":"assets/images/international/home-services.jpg","industry":"services-wellness","slot":"hero","ratio":"4:3","source":"ImageGen"},
        {"label":"Bộ chai nước hoa trên đá","labelEn":"Fragrance Collection on Stone","path":"assets/images/international/fragrance.jpg","industry":"retail-fnb","slot":"hero","ratio":"4:3","source":"ImageGen"},
        {"label":"Cedar Veil","labelEn":"Cedar Veil","path":"assets/images/international/cedar-veil.jpg","industry":"retail-fnb","slot":"gallery","ratio":"4:3","source":"ImageGen"},
        {"label":"Petal Dusk","labelEn":"Petal Dusk","path":"assets/images/international/petal-dusk.jpg","industry":"retail-fnb","slot":"gallery","ratio":"4:3","source":"ImageGen"},
        {"label":"Citrus Tide","labelEn":"Citrus Tide","path":"assets/images/international/citrus-tide.jpg","industry":"retail-fnb","slot":"gallery","ratio":"4:3","source":"ImageGen"},
        {"label":"Bộ thử mùi","labelEn":"Discovery Set","path":"assets/images/international/discovery-set.jpg","industry":"retail-fnb","slot":"gallery","ratio":"4:3","source":"ImageGen"},
        {"label":"Giỏ đựng đan tay","labelEn":"Braided storage basket","path":"assets/images/international/braided-basket.jpg","industry":"general","slot":"gallery","ratio":"4:3","source":"ImageGen"},
        {"label":"Tô phục vụ tráng men","labelEn":"Glazed serving bowl","path":"assets/images/international/glazed-bowl.jpg","industry":"general","slot":"gallery","ratio":"4:3","source":"ImageGen"},
        {"label":"Khăn trải bàn dài","labelEn":"Table runner","path":"assets/images/international/table-runner.jpg","industry":"general","slot":"gallery","ratio":"4:3","source":"ImageGen"},
        {"label":"Biệt thự nghỉ dưỡng nhìn ra biển","labelEn":"Coastal Boutique Villa","path":"assets/images/international/boutique-stay.jpg","industry":"re-resort","slot":"hero","ratio":"4:3","source":"ImageGen"},
        {"label":"Sản phẩm mây tre và gốm thủ công","labelEn":"Handwoven Rattan and Ceramics","path":"assets/images/international/export-catalog.jpg","industry":"general","slot":"hero","ratio":"4:3","source":"ImageGen"},
        // --- 1. BĐS CHUNG CƯ / CĂN HỘ CAO TẦNG (re-condo) ---
        { label: 'Tháp đôi căn hộ ven sông & bến du thuyền', labelEn: 'Waterfront Twin Condo Towers & Marina', path: 'assets/images/re_en_emerald_marina_hero.jpg', industry: 're-condo', slot: 'hero', ratio: '16:9' },
        { label: 'Tổ hợp cao ốc căn hộ biểu tượng khu Đông', labelEn: 'Iconic High-Rise Luxury Condo Skyline', path: 'assets/images/tpl_re_5_hero.jpg', industry: 're-condo', slot: 'hero', ratio: '16:9' },
        { label: 'Toàn cảnh flycam khu đô thị ven sông & cầu dây văng', labelEn: 'Riverside Skyline, Yacht Marina & Cable-Stayed Bridge Aerial', path: 'assets/images/re_mega_condo_location_skyline.jpg', industry: 're-condo', slot: 'location', ratio: '16:9' },
        { label: 'Mặt bằng 3D căn hộ Studio / 1PN+ thông minh', labelEn: 'Smart Studio / 1BR+ 3D Isometric Cutaway Floorplan', path: 'assets/images/re_mega_studio_layout_3d.jpg', industry: 're-condo', slot: 'layout', ratio: '4:3' },
        { label: 'Mặt bằng 3D căn hộ 2PN góc ban công chữ L', labelEn: '2-Bedroom Corner L-Balcony 3D Isometric Floorplan', path: 'assets/images/re_ext_2br_isometric_layout.jpg', industry: 're-condo', slot: 'layout', ratio: '4:3' },
        { label: 'Mặt bằng 3D căn hộ 3PN góc hai mặt thoáng', labelEn: '3-Bedroom Corner Penthouse 3D Isometric Floorplan', path: 'assets/images/re_pro_3br_isometric_layout.jpg', industry: 're-condo', slot: 'layout', ratio: '4:3' },
        { label: 'Phòng tắm Master Penthouse đá Marble bồn tắm view công viên', labelEn: '5-Star Penthouse Calacatta Marble Master Bath & Skyline View', path: 'assets/images/re_ext_marble_bath_layout.jpg', industry: 're-condo', slot: 'layout', ratio: '4:3' },
        { label: 'Nội thất bếp & phòng ăn 2PN phong cách Japandi', labelEn: 'Japandi 2BR Open Marble Kitchen & Dining Interior', path: 'assets/images/re_mega_2br_kitchen_layout.jpg', industry: 're-condo', slot: 'layout', ratio: '4:3' },
        { label: 'Nội thất Penthouse kính chạm trần view sông', labelEn: 'Panoramic Riverfront Penthouse Living Room', path: 'assets/images/re_en_emerald_interior.jpg', industry: 're-condo', slot: 'layout', ratio: '16:9' },
        { label: 'Sảnh đón thông tầng đá Travertine chuẩn 5 sao', labelEn: '5-Star Double-Height Travertine Condominium Grand Lobby', path: 'assets/images/re_mega_condo_lobby_gallery.jpg', industry: 're-condo', slot: 'gallery', ratio: '16:9' },
        { label: 'Ban công căn góc tầng cao ngắm hoàng hôn ven sông', labelEn: 'High-Floor Corner Panoramic River Sunset Balcony', path: 'assets/images/re_mega_condo_balcony_view.jpg', industry: 're-condo', slot: 'gallery', ratio: '16:9' },
        { label: 'Không gian nội thất gỗ thủ công cao cấp', labelEn: 'Artisan Wood Showflat Interior', path: 'assets/images/tpl_05_artisan_wood.jpg', industry: 're-condo', slot: 'gallery', ratio: '16:9' },
        { label: 'Sa bàn & Nhà mẫu 5 sao Sales Gallery', labelEn: 'Luxury Sales Gallery & Scale Model Pavilion', path: 'assets/images/re_pro_sales_gallery.jpg', industry: 're-condo', slot: 'news', ratio: '16:9' },
        { label: 'Tiến độ Mốc 1: Thi công móng hầm & tường vây quy chuẩn', labelEn: 'Milestone 1: Organized Foundation & Diaphragm Wall Construction', path: 'assets/images/re_ext_milestone_foundation_news.jpg', industry: 're-condo', slot: 'news', ratio: '16:9' },
        { label: 'Tiến độ Mốc 3: Hoàn thiện mặt kính & cảnh quan bàn giao', labelEn: 'Milestone 3: Completed Glass Curtain-Wall Towers Ready for Handover', path: 'assets/images/re_ext_milestone_toppingout_news.jpg', industry: 're-condo', slot: 'news', ratio: '16:9' },

        // --- 2. BĐS KHU ĐÔ THỊ / NHÀ PHỐ – BIỆT THỰ (re-township) ---
        { label: 'Đại lộ nhà phố vườn & biệt thự đá vôi 3 tầng', labelEn: 'Tree-Lined Limestone Townhouses & Villas', path: 'assets/images/re_en_oakridge_townhouse_hero.jpg', industry: 're-township', slot: 'hero', ratio: '16:9' },
        { label: 'Phối cảnh khu biệt thự sân vườn sinh thái', labelEn: 'Eco-Luxury Garden Villas & Township Hero', path: 'assets/images/template_realestate.jpg', industry: 're-township', slot: 'hero', ratio: '16:9' },
        { label: 'Toàn cảnh quy hoạch đô thị ven sông & cầu dây văng', labelEn: 'Aerial Waterfront Township Masterplan', path: 'assets/images/re_en_masterplan_aerial.jpg', industry: 're-township', slot: 'location', ratio: '16:9' },
        { label: 'Biệt thự sân vườn nhiệt đới mở thông hồ bơi riêng', labelEn: 'Tropical Courtyard Villa Indoor-Outdoor Lap Pool', path: 'assets/images/re_pro_villa_courtyard_layout.jpg', industry: 're-township', slot: 'layout', ratio: '4:3' },
        { label: 'Phòng ngủ Master Biệt thự ốp gỗ óc chó & phòng thay đồ kính', labelEn: 'Estate Villa Walnut Master Bedroom & Glass Dressing Closet', path: 'assets/images/re_ext_villa_master_bedroom.jpg', industry: 're-township', slot: 'layout', ratio: '4:3' },
        { label: 'Nhà phố vườn sinh thái hiện đại', labelEn: 'Modern Timber Garden Residence', path: 'assets/images/tpl_re_7_hero.jpg', industry: 're-township', slot: 'layout', ratio: '16:9' },
        { label: 'Phòng khách Biệt thự thông tầng mở thẳng ra vườn nhiệt đới', labelEn: 'Double-Height Luxury Garden Villa Living Room', path: 'assets/images/re_ext_villa_living_gallery.jpg', industry: 're-township', slot: 'gallery', ratio: '16:9' },
        { label: 'Công viên hồ trung tâm 10 ha & đường dạo bộ gỗ', labelEn: '10-Hectare Central Lake Park & Jogging Boardwalk', path: 'assets/images/re_mega_township_park_gallery.jpg', industry: 're-township', slot: 'gallery', ratio: '16:9' },
        { label: 'Clubhouse kính gỗ khai trương & hồ cảnh quan hoàng hôn', labelEn: 'Timber & Glass Township Clubhouse Pavilion at Dusk', path: 'assets/images/re_mega_township_clubhouse_news.jpg', industry: 're-township', slot: 'news', ratio: '16:9' },
        { label: 'Công trường cất nóc & lắp kính mặt đứng thực tế', labelEn: 'Twin Towers Curtain-Wall Construction Progress', path: 'assets/images/re_pro_construction_progress.jpg', industry: 're-township', slot: 'news', ratio: '16:9' },

        // --- 3. BĐS NGHỈ DƯỠNG / BIỆT THỰ BIỂN (re-resort) ---
        { label: 'Biệt thự biển vách đá hồ bơi vô cực hoàng hôn', labelEn: 'Cliffside Oceanfront Infinity Pool Villa', path: 'assets/images/re_en_azure_cliff_villa_hero.jpg', industry: 're-resort', slot: 'hero', ratio: '16:9' },
        { label: 'Khách sạn Boutique phong cách Địa Trung Hải & hồ bơi sân trong', labelEn: 'Mediterranean-Tropical Luxury Boutique Hotel Courtyard Pool', path: 'assets/images/travel_ext_boutique_hotel_hero.jpg', industry: 're-resort', slot: 'hero', ratio: '16:9' },
        { label: 'Toàn cảnh flycam bán đảo nghỉ dưỡng & vịnh du thuyền', labelEn: 'Aerial Coastal Resort Peninsula & Private Yacht Cove', path: 'assets/images/re_pro_beach_resort_aerial.jpg', industry: 're-resort', slot: 'location', ratio: '16:9' },
        { label: 'Phòng ngủ Master Villa biển mở thẳng ra hồ bơi riêng', labelEn: 'Oceanfront Villa Master Suite & Private Infinity Plunge Pool', path: 'assets/images/re_mega_resort_interior_layout.jpg', industry: 're-resort', slot: 'layout', ratio: '4:3' },
        { label: 'Bến du thuyền riêng & đại lộ dạo biển chuẩn quốc tế', labelEn: 'Private Coastal Yacht Marina Stone Promenade', path: 'assets/images/re_ext_resort_yacht_marina_gallery.jpg', industry: 're-resort', slot: 'gallery', ratio: '16:9' },
        { label: 'Beach Club 5 sao & hồ bơi vô cực ánh đèn hoàng hôn', labelEn: '5-Star Twilight Beachfront Club & Sunken Firepit Pool', path: 'assets/images/re_mega_resort_beachclub_gallery.jpg', industry: 're-resort', slot: 'gallery', ratio: '16:9' },
        { label: 'Hồ bơi vô cực tầng không & Sky Clubhouse hoàng hôn', labelEn: 'Sunset Rooftop Infinity Pool & Sky Clubhouse', path: 'assets/images/re_pro_sky_clubhouse.jpg', industry: 're-resort', slot: 'gallery', ratio: '16:9' },
        { label: 'Nhà hàng trên mặt nước ngắm hoàng hôn tại Resort 5 sao', labelEn: 'Overwater Sunset Fine-Dining Pavilion at 5-Star Resort', path: 'assets/images/re_ext_resort_dining_news.jpg', industry: 're-resort', slot: 'news', ratio: '16:9' },
        { label: 'Biệt thự ven biển & hồ bơi hoàng hôn (mẫu 2)', labelEn: 'Sunset Coastal Villa & Marina Pool', path: 'assets/images/tpl_re_6_hero.jpg', industry: 're-resort', slot: 'news', ratio: '16:9' },

        // --- 4. BĐS ĐẤT NỀN / SHOPHOUSE THƯƠNG MẠI (re-land) ---
        { label: 'Đại lộ Shophouse thương mại khu tài chính', labelEn: 'Waterfront Commercial Shophouse Boulevard', path: 'assets/images/re_en_harbor_shophouse_hero.jpg', industry: 're-land', slot: 'hero', ratio: '16:9' },
        { label: 'Phố đi bộ Shophouse 4 tầng sầm uất về đêm', labelEn: 'Vibrant Twilight European-Modern Shophouse Boulevard', path: 'assets/images/re_mega_shophouse_night_hero.jpg', industry: 're-land', slot: 'hero', ratio: '16:9' },
        { label: 'Flycam phân lô đại lộ thương mại & công viên vòng xoay', labelEn: 'Aerial Master-Planned Boulevard & Subdivision Infrastructure', path: 'assets/images/re_mega_land_subdivision_location.jpg', industry: 're-land', slot: 'location', ratio: '16:9' },
        { label: 'Cao ốc thương mại & trung tâm tài chính', labelEn: 'Financial District Commercial Towers', path: 'assets/images/tpl_06_vanguard_law.jpg', industry: 're-land', slot: 'location', ratio: '16:9' },
        { label: 'Nội thất Shophouse thông tầng đá Travertine & đồng xước', labelEn: 'Double-Height Travertine & Brass Commercial Shophouse', path: 'assets/images/re_pro_shophouse_interior.jpg', industry: 're-land', slot: 'layout', ratio: '4:3' },
        { label: 'Hạ tầng thảm nhựa, cổng chào & bàn giao phân khu mới', labelEn: 'Completed Urban Boulevard Gate & Handover Progress', path: 'assets/images/re_mega_land_handover_news.jpg', industry: 're-land', slot: 'news', ratio: '16:9' },

        // --- 5. BÁN LẺ / NÔNG SẢN & F&B (retail-fnb) ---
        { label: 'Cửa hàng cà phê đặc sản & bánh thủ công chuẩn Kinfolk', labelEn: 'Artisan Specialty Coffee Roastery & Organic Bakery', path: 'assets/images/fnb_pro_artisan_cafe_hero.jpg', industry: 'retail-fnb', slot: 'hero', ratio: '16:9' },
        { label: 'Nhà hàng Fine Dining Á – Âu đương đại ánh nến vàng', labelEn: 'Contemporary Asian-Fusion Fine Dining Restaurant', path: 'assets/images/fnb_mega_fine_dining_hero.jpg', industry: 'retail-fnb', slot: 'hero', ratio: '16:9' },
        { label: 'Nông sản hữu cơ & cửa hàng bán lẻ Mộc Vị', labelEn: 'Organic Pantry & Retail Showcase', path: 'assets/images/farm_hero_banner.jpg', industry: 'retail-fnb', slot: 'hero', ratio: '16:9' },
        { label: 'Không gian cửa hàng Flagship Lifestyle tối giản', labelEn: 'Minimalist Luxury Flagship Concept Store Interior', path: 'assets/images/fnb_mega_boutique_store_layout.jpg', industry: 'retail-fnb', slot: 'layout', ratio: '4:3' },
        { label: 'Bộ ảnh sản phẩm trà Ô Long cao nguyên & mật ong thủ công', labelEn: 'Artisanal Highland Oolong Tea & Raw Honey Editorial', path: 'assets/images/fnb_mega_tea_packaging_gallery.jpg', industry: 'retail-fnb', slot: 'gallery', ratio: '4:3' },
        { label: 'Sky Bar & Rooftop Lounge quầy đá Onyx ngắm thành phố về đêm', labelEn: 'Upscale Blue-Hour Rooftop Sky Bar & Backlit Onyx Lounge', path: 'assets/images/fnb_ext_rooftop_bar_gallery.jpg', industry: 'retail-fnb', slot: 'gallery', ratio: '16:9' },
        { label: 'Cà phê & không gian tiếp khách sang trọng', labelEn: 'Boutique Lounge & Cafe Concept', path: 'assets/images/tpl_09_solace_cafe.jpg', industry: 'retail-fnb', slot: 'gallery', ratio: '16:9' },
        { label: 'Showroom thời trang cao cấp Moda Chic', labelEn: 'Luxury Fashion Boutique Showcase', path: 'assets/images/tpl_11_moda_chic.jpg', industry: 'retail-fnb', slot: 'gallery', ratio: '16:9' },
        { label: 'Hộp quà nông sản đặc sản cao cấp', labelEn: 'Artisan Organic Gift Hamper Set', path: 'assets/images/prod_combo_hop_qua.jpg', industry: 'retail-fnb', slot: 'gallery', ratio: '4:3' },
        { label: 'Mật ong hoa rừng nguyên chất (ảnh sản phẩm)', labelEn: 'Pure Wildflower Forest Honey Jar', path: 'assets/images/prod_mat_ong.jpg', industry: 'retail-fnb', slot: 'gallery', ratio: '4:3' },

        // --- 6. DỊCH VỤ / SPA / PHÒNG KHÁM / WELLNESS (services-wellness) ---
        { label: 'Spa trị liệu & hồ thủy liệu khoáng nóng chuẩn 5 sao', labelEn: '5-Star Thermal Reflection Pool Wellness Sanctuary', path: 'assets/images/spa_pro_luxury_wellness_hero.jpg', industry: 'services-wellness', slot: 'hero', ratio: '16:9' },
        { label: 'Sảnh đón phòng khám thẩm mỹ & nha khoa cao cấp', labelEn: 'Luxury Aesthetic Dermatology & Dental Boutique Reception', path: 'assets/images/spa_mega_clinic_hero.jpg', industry: 'services-wellness', slot: 'hero', ratio: '16:9' },
        { label: 'Khuôn viên trường học quốc tế & học viện kiến trúc xanh', labelEn: 'Modern International School & Executive Academy Green Campus', path: 'assets/images/edu_ext_international_campus_hero.jpg', industry: 'services-wellness', slot: 'hero', ratio: '16:9' },
        { label: 'Phòng trị liệu Spa đôi đá Travertine & vườn trúc Zen', labelEn: '5-Star Private Spa Suite with Indoor Zen Bamboo Courtyard', path: 'assets/images/spa_mega_treatment_layout.jpg', industry: 'services-wellness', slot: 'layout', ratio: '4:3' },
        { label: 'Tiện ích Clubhouse & Wellness Spa 5 sao', labelEn: '5-Star Clubhouse & Wellness Spa', path: 'assets/images/tpl_02_aurelia_spa.jpg', industry: 'services-wellness', slot: 'gallery', ratio: '16:9' },
        { label: 'Phòng khám nha khoa tiêu chuẩn quốc tế', labelEn: 'International Standard Dental Clinic', path: 'assets/images/tpl_04_luxe_dental.jpg', industry: 'services-wellness', slot: 'gallery', ratio: '16:9' },
        { label: 'Phòng tập Gym & Fitness cao cấp Nexus', labelEn: 'Premium Fitness & Recovery Club', path: 'assets/images/tpl_08_nexus_fitness.jpg', industry: 'services-wellness', slot: 'gallery', ratio: '16:9' },

        // --- 7. DOANH NGHIỆP / CÔNG NGHỆ / ĐA NGÀNH (general) ---
        { label: 'Sảnh văn phòng xanh hạng A & tường cây sinh thái', labelEn: 'Grade-A Biophilic Green Corporate HQ Atrium', path: 'assets/images/corp_pro_smart_office_hero.jpg', industry: 'general', slot: 'hero', ratio: '16:9' },
        { label: 'Showroom trưng bày xe ô tô điện hạng sang chuẩn quốc tế', labelEn: 'Luxury Electric Automobile Flagship Showroom Interior', path: 'assets/images/auto_ext_luxury_showroom_hero.jpg', industry: 'general', slot: 'hero', ratio: '16:9' },
        { label: 'Không gian công nghệ & nền tảng SaaS hiện đại', labelEn: 'Modern SaaS & Digital Tech Workspace', path: 'assets/images/tpl_03_techflow_saas.jpg', industry: 'general', slot: 'hero', ratio: '16:9' },
        { label: 'Phòng họp điều hành kính toàn cảnh nhìn ra thành phố', labelEn: 'Executive Sunlit Glass Boardroom Overlooking City Skyline', path: 'assets/images/corp_mega_boardroom_layout.jpg', industry: 'general', slot: 'layout', ratio: '4:3' },
        { label: 'Năng lượng xanh & hạ tầng đô thị bền vững', labelEn: 'Sustainable Green Infrastructure', path: 'assets/images/tpl_12_ecoclean_solar.jpg', industry: 'general', slot: 'location', ratio: '16:9' },
        { label: 'Kết nối giao thông & hạ tầng đô thị hiện đại', labelEn: 'Modern Urban Transit & Logistics Connectivity', path: 'assets/images/tpl_07_urban_move.jpg', industry: 'general', slot: 'location', ratio: '16:9' },
        { label: 'Học viện đào tạo & hội thảo doanh nghiệp', labelEn: 'Executive Academy & Corporate Training', path: 'assets/images/tpl_10_mastery_academy.jpg', industry: 'general', slot: 'news', ratio: '16:9' }
    ];

    const PHOTO_PACKS = [
        {
            key: 'condo-riverside',
            name: 'Bộ Chung cư Ven Sông 5 Sao',
            nameEn: '5-Star Riverfront Condo Pack',
            industry: 're-condo',
            recommendedTheme: 'navy-gold',
            desc: 'Đồng bộ ảnh Tháp đôi ven sông, Flycam cầu dây văng, Mặt bằng 3D 1PN/2PN/3PN, Sảnh đá Travertine & Tiến độ công trường.',
            descEn: 'Cohesive twin waterfront towers, skyline aerial, 3D 1BR/2BR/3BR floorplans, marble bath, travertine lobby & handover milestones.',
            hero: 'assets/images/re_en_emerald_marina_hero.jpg',
            location: 'assets/images/re_mega_condo_location_skyline.jpg',
            ogImage: 'assets/images/re_en_emerald_marina_hero.jpg',
            layouts: [
                'assets/images/re_mega_studio_layout_3d.jpg',
                'assets/images/re_ext_2br_isometric_layout.jpg',
                'assets/images/re_pro_3br_isometric_layout.jpg',
                'assets/images/re_ext_marble_bath_layout.jpg'
            ],
            gallery: [
                { url: 'assets/images/re_mega_condo_lobby_gallery.jpg', caption: 'Sảnh đón thông tầng đá Travertine chuẩn 5 sao', slot: 'gallery' },
                { url: 'assets/images/re_mega_condo_balcony_view.jpg', caption: 'Ban công căn góc tầng cao ngắm hoàng hôn ven sông', slot: 'gallery' },
                { url: 'assets/images/re_en_emerald_interior.jpg', caption: 'Nội thất Penthouse kính chạm trần tầm nhìn Panorama', slot: 'layout' },
                { url: 'assets/images/re_pro_sky_clubhouse.jpg', caption: 'Hồ bơi vô cực tầng không & Sky Clubhouse hoàng hôn', slot: 'gallery' }
            ],
            news: [
                'assets/images/re_pro_sales_gallery.jpg',
                'assets/images/re_ext_milestone_foundation_news.jpg',
                'assets/images/re_ext_milestone_toppingout_news.jpg'
            ],
            legal: [
                'assets/images/re_ext_milestone_foundation_news.jpg',
                'assets/images/re_pro_construction_progress.jpg',
                'assets/images/re_ext_milestone_toppingout_news.jpg'
            ]
        },
        {
            key: 'township-green',
            name: 'Bộ Khu Đô Thị & Biệt Thự Xanh',
            nameEn: 'Eco-Luxury Township & Villas Pack',
            industry: 're-township',
            recommendedTheme: 'emerald-gold',
            desc: 'Đại lộ nhà phố đá vôi, quy hoạch đô thị ven sông, biệt thự hồ bơi riêng, phòng ngủ Master gỗ óc chó & công viên 10 ha.',
            descEn: 'Limestone townhouse boulevard, aerial masterplan, courtyard lap-pool villa, walnut master suite & 10-ha central lake park.',
            hero: 'assets/images/re_en_oakridge_townhouse_hero.jpg',
            location: 'assets/images/re_en_masterplan_aerial.jpg',
            ogImage: 'assets/images/re_en_oakridge_townhouse_hero.jpg',
            layouts: [
                'assets/images/re_pro_villa_courtyard_layout.jpg',
                'assets/images/re_ext_villa_master_bedroom.jpg',
                'assets/images/re_mega_2br_kitchen_layout.jpg',
                'assets/images/tpl_re_7_hero.jpg'
            ],
            gallery: [
                { url: 'assets/images/re_ext_villa_living_gallery.jpg', caption: 'Phòng khách Biệt thự thông tầng mở thẳng ra vườn nhiệt đới', slot: 'gallery' },
                { url: 'assets/images/re_mega_township_park_gallery.jpg', caption: 'Công viên hồ trung tâm 10 ha & đường dạo bộ gỗ', slot: 'gallery' },
                { url: 'assets/images/template_realestate.jpg', caption: 'Phối cảnh phân khu biệt thự sân vườn sinh thái', slot: 'hero' },
                { url: 'assets/images/re_mega_township_clubhouse_news.jpg', caption: 'Clubhouse kính gỗ khai trương bên hồ cảnh quan hoàng hôn', slot: 'news' }
            ],
            news: [
                'assets/images/re_mega_township_clubhouse_news.jpg',
                'assets/images/re_pro_construction_progress.jpg',
                'assets/images/re_pro_sales_gallery.jpg'
            ],
            legal: [
                'assets/images/re_ext_milestone_foundation_news.jpg',
                'assets/images/re_mega_township_clubhouse_news.jpg',
                'assets/images/re_pro_construction_progress.jpg'
            ]
        },
        {
            key: 'resort-ocean',
            name: 'Bộ Biệt Thự Biển & Khách Sạn 5 Sao',
            nameEn: 'Oceanfront Resort & Boutique Hotel Pack',
            industry: 're-resort',
            recommendedTheme: 'ocean-teal',
            desc: 'Biệt thự vách đá hồ bơi vô cực, flycam vịnh du thuyền, Master Suite biển, Beach Club hoàng hôn & nhà hàng trên mặt nước.',
            descEn: 'Cliffside infinity villa, coastal yacht cove aerial, oceanfront plunge-pool suite, twilight beach club & overwater dining.',
            hero: 'assets/images/re_en_azure_cliff_villa_hero.jpg',
            location: 'assets/images/re_pro_beach_resort_aerial.jpg',
            ogImage: 'assets/images/re_en_azure_cliff_villa_hero.jpg',
            layouts: [
                'assets/images/re_mega_resort_interior_layout.jpg',
                'assets/images/re_ext_marble_bath_layout.jpg',
                'assets/images/re_pro_villa_courtyard_layout.jpg'
            ],
            gallery: [
                { url: 'assets/images/re_ext_resort_yacht_marina_gallery.jpg', caption: 'Bến du thuyền riêng & đại lộ dạo biển chuẩn quốc tế', slot: 'gallery' },
                { url: 'assets/images/re_mega_resort_beachclub_gallery.jpg', caption: 'Beach Club 5 sao & hồ bơi vô cực ánh đèn hoàng hôn', slot: 'gallery' },
                { url: 'assets/images/re_pro_sky_clubhouse.jpg', caption: 'Sky Clubhouse & Lounge ngắm toàn cảnh vịnh biển', slot: 'gallery' },
                { url: 'assets/images/travel_ext_boutique_hotel_hero.jpg', caption: 'Khách sạn Boutique phong cách Địa Trung Hải 5 sao', slot: 'hero' }
            ],
            news: [
                'assets/images/re_ext_resort_dining_news.jpg',
                'assets/images/travel_ext_boutique_hotel_hero.jpg',
                'assets/images/tpl_re_6_hero.jpg'
            ],
            legal: [
                'assets/images/re_pro_beach_resort_aerial.jpg',
                'assets/images/re_ext_resort_dining_news.jpg',
                'assets/images/re_mega_resort_beachclub_gallery.jpg'
            ]
        },
        {
            key: 'shophouse-boulevard',
            name: 'Bộ Đại Lộ Shophouse & Đất Nền',
            nameEn: 'Commercial Shophouse & Land Pack',
            industry: 're-land',
            recommendedTheme: 'crimson-gold',
            desc: 'Phố đi bộ Shophouse sầm uất về đêm, flycam phân lô đại lộ, nội thất thương mại đá Travertine & hạ tầng bàn giao thực tế.',
            descEn: 'Twilight European-modern shophouse boulevard, aerial subdivision infrastructure, travertine retail interior & handover gate.',
            hero: 'assets/images/re_mega_shophouse_night_hero.jpg',
            location: 'assets/images/re_mega_land_subdivision_location.jpg',
            ogImage: 'assets/images/re_mega_shophouse_night_hero.jpg',
            layouts: [
                'assets/images/re_pro_shophouse_interior.jpg',
                'assets/images/re_en_harbor_shophouse_hero.jpg',
                'assets/images/corp_mega_boardroom_layout.jpg'
            ],
            gallery: [
                { url: 'assets/images/re_en_harbor_shophouse_hero.jpg', caption: 'Đại lộ Shophouse thương mại ven sông khu tài chính', slot: 'hero' },
                { url: 'assets/images/re_pro_shophouse_interior.jpg', caption: 'Không gian thương mại thông tầng đá Travertine & đồng xước', slot: 'layout' },
                { url: 'assets/images/tpl_06_vanguard_law.jpg', caption: 'Cụm cao ốc tài chính & trục giao thương trung tâm', slot: 'location' },
                { url: 'assets/images/re_mega_land_handover_news.jpg', caption: 'Hạ tầng thảm nhựa, cổng chào & bàn giao phân khu mới', slot: 'news' }
            ],
            news: [
                'assets/images/re_mega_land_handover_news.jpg',
                'assets/images/re_pro_sales_gallery.jpg',
                'assets/images/re_ext_milestone_toppingout_news.jpg'
            ],
            legal: [
                'assets/images/re_mega_land_subdivision_location.jpg',
                'assets/images/re_mega_land_handover_news.jpg',
                'assets/images/re_ext_milestone_toppingout_news.jpg'
            ]
        },
        {
            key: 'fnb-hospitality',
            name: 'Bộ F&B — Fine Dining, Cafe & Sky Bar',
            nameEn: 'Fine Dining, Artisan Cafe & Sky Bar Pack',
            industry: 'retail-fnb',
            recommendedTheme: 'terracotta-sand',
            desc: 'Nhà hàng Fine Dining ánh nến, tiệm Cafe chuẩn Kinfolk, Rooftop Sky Bar đá Onyx & Flagship Store tối giản.',
            descEn: 'Candlelit Asian-fusion fine dining, Kinfolk specialty roastery, backlit Onyx rooftop sky bar & minimalist flagship store.',
            hero: 'assets/images/fnb_mega_fine_dining_hero.jpg',
            location: 'assets/images/fnb_pro_artisan_cafe_hero.jpg',
            ogImage: 'assets/images/fnb_mega_fine_dining_hero.jpg',
            layouts: [
                'assets/images/fnb_mega_boutique_store_layout.jpg',
                'assets/images/fnb_ext_rooftop_bar_gallery.jpg',
                'assets/images/tpl_09_solace_cafe.jpg'
            ],
            gallery: [
                { url: 'assets/images/fnb_ext_rooftop_bar_gallery.jpg', caption: 'Sky Bar & Rooftop Lounge quầy đá Onyx ngắm thành phố về đêm', slot: 'gallery' },
                { url: 'assets/images/fnb_pro_artisan_cafe_hero.jpg', caption: 'Không gian cà phê đặc sản & bánh thủ công chuẩn Kinfolk', slot: 'hero' },
                { url: 'assets/images/fnb_mega_tea_packaging_gallery.jpg', caption: 'Bộ sản phẩm đặc sản trà Ô Long & mật ong thủ công', slot: 'gallery' },
                { url: 'assets/images/tpl_11_moda_chic.jpg', caption: 'Showroom trưng bày bán lẻ & thời trang cao cấp', slot: 'gallery' }
            ],
            news: [
                'assets/images/fnb_mega_fine_dining_hero.jpg',
                'assets/images/fnb_pro_artisan_cafe_hero.jpg',
                'assets/images/farm_hero_banner.jpg'
            ],
            legal: [
                'assets/images/fnb_mega_boutique_store_layout.jpg',
                'assets/images/fnb_ext_rooftop_bar_gallery.jpg'
            ]
        },
        {
            key: 'wellness-corp',
            name: 'Bộ Spa, Phòng Khám, Học Viện & Doanh Nghiệp',
            nameEn: 'Wellness Spa, Clinic, Academy & Corporate Pack',
            industry: 'services-wellness',
            recommendedTheme: 'obsidian-champagne',
            desc: 'Spa khoáng nóng 5 sao, phòng khám thẩm mỹ, khuôn viên học viện quốc tế, văn phòng xanh hạng A & showroom ô tô sang trọng.',
            descEn: 'Thermal wellness sanctuary, luxury clinic reception, international green campus, Grade-A biophilic HQ & auto showroom.',
            hero: 'assets/images/spa_pro_luxury_wellness_hero.jpg',
            location: 'assets/images/edu_ext_international_campus_hero.jpg',
            ogImage: 'assets/images/spa_pro_luxury_wellness_hero.jpg',
            layouts: [
                'assets/images/spa_mega_treatment_layout.jpg',
                'assets/images/corp_mega_boardroom_layout.jpg',
                'assets/images/spa_mega_clinic_hero.jpg'
            ],
            gallery: [
                { url: 'assets/images/spa_mega_clinic_hero.jpg', caption: 'Sảnh đón phòng khám thẩm mỹ & nha khoa cao cấp', slot: 'hero' },
                { url: 'assets/images/corp_pro_smart_office_hero.jpg', caption: 'Sảnh văn phòng xanh hạng A & tường cây sinh thái', slot: 'hero' },
                { url: 'assets/images/auto_ext_luxury_showroom_hero.jpg', caption: 'Showroom trưng bày xe ô tô điện hạng sang chuẩn quốc tế', slot: 'hero' },
                { url: 'assets/images/tpl_02_aurelia_spa.jpg', caption: 'Tiện ích Clubhouse & Wellness Spa 5 sao', slot: 'gallery' }
            ],
            news: [
                'assets/images/edu_ext_international_campus_hero.jpg',
                'assets/images/tpl_10_mastery_academy.jpg',
                'assets/images/corp_pro_smart_office_hero.jpg'
            ],
            legal: [
                'assets/images/corp_pro_smart_office_hero.jpg',
                'assets/images/edu_ext_international_campus_hero.jpg'
            ]
        }
    ];

    const PRESET_META = {
        condo: {
            key: 'condo',
            label: 'Chung cư / căn hộ cao tầng',
            icon: 'fa-building',
            desc: 'Tối ưu cho tháp căn hộ: mặt bằng tầng (1PN/2PN/3PN), hướng view, giỏ căn & tính vay ngân hàng.'
        },
        township: {
            key: 'township',
            label: 'Khu đô thị / nhà phố – biệt thự',
            icon: 'fa-city',
            desc: 'Tối ưu cho đại đô thị, nhà phố vườn, shophouse, biệt thự compound, phân khu và tiện ích nội khu.'
        },
        land: {
            key: 'land',
            label: 'Đất nền / shophouse phân lô',
            icon: 'fa-map-location-dot',
            desc: 'Tối ưu cho đất nền sổ đỏ, quy hoạch 1/500, sơ đồ phân lô, hạ tầng giao thông & tiến độ thi công.'
        },
        resort: {
            key: 'resort',
            label: 'BĐS nghỉ dưỡng / villa biển – condotel',
            icon: 'fa-umbrella-beach',
            desc: 'Tối ưu cho biệt thự biển, condotel, bài toán dòng tiền cho thuê & đơn vị vận hành quốc tế.'
        }
    };

    const SECTION_DEFS = [
        { key: 'heroQuickForm', label: '1. Form nóng ngay màn hình Hero', desc: 'Thu khách nóng ngay 3 giây đầu khi chạy quảng cáo Facebook/Google/Zalo.' },
        { key: 'quickFacts', label: '2. Thông số tổng quan (Quick Facts)', desc: 'Chủ đầu tư, quy mô, mật độ xây dựng, loại hình, pháp lý, bàn giao.' },
        { key: 'location', label: '3. Vị trí & liên kết vùng (5–10–20 phút)', desc: 'Bản đồ định vị và các điểm kết nối hạ tầng chiến lược.' },
        { key: 'layouts', label: '4. Mặt bằng & layout tương tác', desc: 'Chuyển tab xem từng loại căn (1PN/2PN/3PN) hoặc từng phân khu.' },
        { key: 'utilities', label: '5. Hệ thống tiện ích nội / ngoại khu', desc: 'Danh sách tiện ích phân nhóm theo tab trực quan.' },
        { key: 'pricing', label: '6. Bảng giá & quỹ căn (có bộ lọc)', desc: 'Lọc theo trạng thái mở bán, hiển thị bảng Desktop & thẻ Mobile.' },
        { key: 'loanCalc', label: '7. Chính sách bán hàng & tính trả góp', desc: 'Công cụ tính lãi vay ngân hàng theo tháng ngay trên trang.' },
        { key: 'legalProgress', label: '8. Pháp lý & tiến độ xây dựng', desc: 'Hồ sơ pháp lý 1/500, GPXD và nhật ký tiến độ công trường theo quý.' },
        { key: 'galleryNews', label: '9. Nhà mẫu & tin tức dự án', desc: 'Bài viết cập nhật sự kiện (bấm mở popup đọc chi tiết).' },
        { key: 'leadForm', label: '10. Form đăng ký & đặt lịch xem nhà mẫu', desc: 'Biểu mẫu chốt khách cuối trang, đổ trực tiếp về hộp lead CRM.' }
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
                    eyebrow: 'Mở bán đợt 1 • Thanh toán chỉ 20% đến khi nhận nhà',
                    title: 'THE SOLARIS RESIDENCES – Biểu tượng sống cao tầng ven công viên trung tâm',
                    subtitle: 'Tổ hợp 2 tháp căn hộ 38 tầng chuẩn hạng A với hồ bơi tràn bờ tầng không, công viên nội khu 2,5 ha và hỗ trợ lãi suất 0% trong 24 tháng.',
                    coverImage: 'assets/images/re_en_emerald_marina_hero.jpg',
                    ctaPrimary: 'Nhận bảng giá & giỏ căn đẹp',
                    ctaSecondary: 'Chat Zalo nhận mặt bằng PDF'
                },
                quickFacts: [
                    { label: 'Chủ đầu tư', value: 'Solaris Land' },
                    { label: 'Quy mô', value: '2 tháp • 38 tầng • 1.120 căn' },
                    { label: 'Mật độ xây dựng', value: '28,5% (71% mảng xanh)' },
                    { label: 'Loại hình căn hộ', value: 'Studio • 1PN+ • 2PN • 3PN • Penthouse' },
                    { label: 'Pháp lý sở hữu', value: 'Sổ hồng lâu dài (GPXD đầy đủ)' },
                    { label: 'Dự kiến bàn giao', value: 'Quý IV/2027 (hoàn thiện cao cấp)' }
                ],
                location: {
                    heading: 'Tâm điểm kết nối Metro & đại lộ Đông – Tây',
                    desc: 'Tọa lạc ngay trục giao thương chiến lược, cư dân The Solaris chỉ mất vài phút tiếp cận tuyến Metro, khu công nghệ cao, hệ thống trường quốc tế và trung tâm tài chính.',
                    address: 'Đại lộ Mai Chí Thọ, TP. Thủ Đức, TP. Hồ Chí Minh',
                    mapImage: 'assets/images/re_mega_condo_location_skyline.jpg',
                    connections: [
                        { time: '03 phút', place: 'Ga Metro, công viên trung tâm & chuỗi trường quốc tế' },
                        { time: '08 phút', place: 'Trung tâm tài chính Thủ Thiêm & bệnh viện quốc tế' },
                        { time: '15 phút', place: 'Quận 1 trung tâm, đại lộ Võ Văn Kiệt & cao tốc Long Thành' },
                        { time: '25 phút', place: 'Sân bay quốc tế Tân Sơn Nhất / kết nối Vành đai 3' }
                    ]
                },
                layouts: [
                    {
                        key: '1pn',
                        label: 'Căn hộ 1PN+ (52 m²)',
                        title: 'Layout 1PN+ đa năng – tối ưu gia đình trẻ & cho thuê',
                        specs: 'Diện tích tim tường: 52,4 m² • Thông thủy: 48,1 m² • Ban công kính tràn viền',
                        desc: 'Thiết kế không góc chết với không gian "+1" dễ dàng bố trí phòng làm việc hoặc phòng ngủ phụ, bếp mở kết nối logia thoáng khí tự nhiên.',
                        image: 'assets/images/re_mega_studio_layout_3d.jpg'
                    },
                    {
                        key: '2pn',
                        label: 'Căn hộ 2PN – 2WC (74 m²)',
                        title: 'Layout 2PN căn góc – 2 mặt thoáng đón gió sông',
                        specs: 'Diện tích tim tường: 74,2 m² • Thông thủy: 68,5 m² • 2 phòng ngủ tách biệt',
                        desc: 'Dòng sản phẩm bán chạy nhất dự án: phòng khách rộng nối liền ban công ngắm công viên, phòng ngủ Master có bồn tắm đứng và tủ âm tường chuẩn châu Âu.',
                        image: 'assets/images/re_ext_2br_isometric_layout.jpg'
                    },
                    {
                        key: '3pn',
                        label: 'Căn hộ 3PN Dual-Key (108 m²)',
                        title: 'Layout 3PN hạng sang – tầm nhìn panorama 270 độ',
                        specs: 'Diện tích tim tường: 108,6 m² • Thông thủy: 99,8 m² • Thang máy riêng bán phần',
                        desc: 'Không gian dành cho gia đình đa thế hệ với sảnh đệm riêng tư, bếp ướt/bếp khô tách biệt và tầm nhìn trực diện sông không bị chắn.',
                        image: 'assets/images/re_pro_3br_isometric_layout.jpg'
                    }
                ],
                utilityGroups: [
                    {
                        key: 'sky',
                        label: 'Tiện ích tầng không & hồ bơi',
                        items: ['Hồ bơi vô cực nước mặn dài 50m tầng 5', 'Sky Lounge & đài ngắm hoàng hôn tầng 38', 'Vườn thiền Nhật Bản & đường dạo bộ trên cao', 'Phòng gym Technogym & yoga studio hướng công viên']
                    },
                    {
                        key: 'family',
                        label: 'Giáo dục – gia đình – thương mại',
                        items: ['Khối đế thương mại 3 tầng (siêu thị, F&B, ngân hàng)', 'Trường mầm non song ngữ chuẩn quốc tế nội khu', 'Khu vui chơi trẻ em trong nhà & ngoài trời KidZone', 'Sảnh đón 5 sao chuẩn khách sạn & an ninh 3 lớp FaceID']
                    }
                ],
                pricingNotice: 'Khung giá tham chiếu đợt mở bán đầu tiên (chưa trừ chiết khấu thanh toán nhanh đến 9%). Chọn từng dòng để tính trả góp hoặc nhận bảng hàng chi tiết.',
                pricing: [
                    { id: 'SL-01', group: 'Tháp A – Solaris East', name: 'Căn hộ Studio thông minh', area: '36 m²', structure: '1 WC • Ban công thoáng', priceDisplay: '2,35 – 2,65 tỷ', priceBillion: 2.45, status: 'Đang mở bán', policy: 'Chiết khấu 6% • Hỗ trợ vay 70% lãi 0%/24 tháng', visible: true },
                    { id: 'SL-02', group: 'Tháp A – Solaris East', name: 'Căn hộ 1PN+ đa năng', area: '52 m²', structure: '1PN+ • 1 WC • Logia riêng', priceDisplay: '3,25 – 3,65 tỷ', priceBillion: 3.4, status: 'Đang mở bán', policy: 'Thanh toán chỉ 1%/tháng • Tặng gói SmartHome', visible: true },
                    { id: 'SL-03', group: 'Tháp B – Solaris West', name: 'Căn hộ 2PN – 2WC căn góc', area: '74 m²', structure: '2PN • 2 WC • View công viên', priceDisplay: '4,65 – 5,20 tỷ', priceBillion: 4.85, status: 'Giữ chỗ ưu tiên', policy: 'Ân hạn nợ gốc 24 tháng • Miễn phí QL 2 năm', visible: true },
                    { id: 'SL-04', group: 'Tháp B – Solaris West', name: 'Căn hộ 3PN panorama', area: '108 m²', structure: '3PN • 2 WC • View sông', priceDisplay: '7,20 – 8,10 tỷ', priceBillion: 7.5, status: 'Quỹ căn ngoại giao', policy: 'Tặng suất đậu ô tô định danh • Chiết khấu đến 9%', visible: true }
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
                    { stage: 'Bàn giao & cấp sổ hồng', time: 'Quý IV/2027', detail: 'Nghiệm thu PCCC, bàn giao căn hộ hoàn thiện nội thất liền tường và làm thủ tục cấp sổ hồng.' }
                ],
                news: [
                    {
                        title: 'Chính thức khai trương nhà mẫu The Solaris chuẩn bàn giao châu Âu',
                        date: '15/11/2026',
                        image: 'assets/images/re_pro_sales_gallery.jpg',
                        summary: 'Khách hàng tham quan trực tiếp căn hộ mẫu 1PN+, 2PN và nhận quà ưu đãi booking đợt 1.',
                        content: 'Khu nhà mẫu The Solaris Residences chính thức mở cửa đón khách tham quan tất cả các ngày trong tuần. Toàn bộ danh mục vật liệu bàn giao gồm khóa từ thông minh 4 chức năng, thiết bị bếp nhập khẩu châu Âu, kính Low-E 2 lớp chống ồn và hệ điều hòa âm trần được trưng bày nguyên bản để khách hàng kiểm chứng chất lượng thực tế trước khi quyết định.'
                    },
                    {
                        title: 'Phân tích bài toán dòng tiền mua căn hộ 2PN với vốn tự có từ 950 triệu',
                        date: '08/11/2026',
                        image: 'assets/images/re_mega_condo_balcony_view.jpg',
                        summary: 'Lộ trình thanh toán giãn và gói ân hạn nợ gốc 24 tháng giúp giảm áp lực tài chính tối đa.',
                        content: 'Nhờ chính sách hỗ trợ vay 70% và miễn lãi 24 tháng, khách hàng mua căn hộ 2PN trị giá 4,8 tỷ chỉ cần chuẩn bị khoảng 20% – 30% vốn tự có ban đầu. Trong suốt giai đoạn xây dựng cho đến khi nhận nhà, người mua không phát sinh chi phí trả lãi ngân hàng, tối ưu an toàn cho cả nhu cầu ở thực lẫn đầu tư cho thuê.'
                    },
                    {
                        title: 'Hạ tầng Khu Đông bứt tốc: Động lực tăng giá bền vững cho căn hộ gần Metro',
                        date: '01/11/2026',
                        image: 'assets/images/re_ext_milestone_toppingout_news.jpg',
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
                tagline: 'Khu đô thị sinh thái ven sông 120 ha – nhà phố, shophouse & biệt thự',
                targetDomain: 'emeraldriver.bestsell.vn',
                developer: 'Emerald Group & đối tác quy hoạch Nhật Bản',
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
                        title: 'Nhà phố liên kế vườn 1 trệt 2 lầu – sân trước đậu ô tô',
                        specs: 'Đất: 114 m² (6×19m) • Sàn XD: 198 m² • 3–4 phòng ngủ',
                        desc: 'Thiết kế mái thoáng phong cách Nhật, có sân vườn sau đón nắng gió tự nhiên và khoảng lùi rộng rãi cho 2 ô tô gia đình.',
                        image: 'assets/images/tpl_re_6_hero.jpg'
                    },
                    {
                        key: 'shophouse',
                        label: 'Shophouse đại lộ (6×20m)',
                        title: 'Nhà phố thương mại 2 mặt tiền đại lộ 30m',
                        specs: 'Đất: 120 m² (6×20m) • Sàn XD: 245 m² • Tầng trệt trần cao 4,2m',
                        desc: 'Vừa kinh doanh café/showroom/văn phòng ở tầng trệt vừa an cư biệt lập các tầng trên nhờ lối đi kỹ thuật riêng.',
                        image: 'assets/images/tpl_06_vanguard_law.jpg'
                    },
                    {
                        key: 'villa',
                        label: 'Biệt thự ven sông (10×22m)',
                        title: 'Biệt thự song lập & đơn lập compound an ninh 24/7',
                        specs: 'Đất: 220 m² • Sàn XD: 310 m² • Sân vườn 3 mặt & hồ bơi riêng',
                        desc: 'Tách biệt hoàn toàn trong phân khu khép kín ven công viên bờ sông, tầm nhìn sông khoáng đạt và đặc quyền clubhouse riêng.',
                        image: 'assets/images/tpl_re_7_hero.jpg'
                    }
                ],
                utilityGroups: [
                    {
                        key: 'eco',
                        label: 'Công viên & thể thao ven sông',
                        items: ['Công viên bờ sông dài 3,8 km & bến kayak', 'Clubhouse 3.500 m²: hồ bơi resort, gym, sauna', 'Sân tennis, pickleball & đường chạy bộ nội khu', 'Quảng trường nhạc nước & vườn BBQ cuối tuần']
                    },
                    {
                        key: 'urban',
                        label: 'Giáo dục – y tế – thương mại',
                        items: ['Hệ thống trường liên cấp từ mầm non đến THPT (6 ha)', 'Phòng khám đa khoa quốc tế nội khu', 'Đại lộ shophouse thương mại & siêu thị tiện lợi', 'An ninh đa lớp kiểm soát biển số & camera 24/7']
                    }
                ],
                pricingNotice: 'Khung giá tham chiếu trực tiếp từ chủ đầu tư theo đợt mở bán phân khu mới. Hỗ trợ xem nhà thực tế các phân khu đã bàn giao.',
                pricing: [
                    { id: 'EM-01', group: 'Phân khu The Park', name: 'Nhà phố liên kế vườn', area: '6×19m (114 m²)', structure: '1 trệt 2 lầu • 3–4 PN', priceDisplay: '6,8 – 7,9 tỷ', priceBillion: 7.2, status: 'Đang mở bán', policy: 'Thanh toán giãn 24 tháng • Hỗ trợ lãi 0%/18 tháng', visible: true },
                    { id: 'EM-02', group: 'Phân khu The Avenue', name: 'Shophouse đại lộ 30m', area: '6×20m (120 m²)', structure: '1 trệt 3 lầu • 2 mặt tiền', priceDisplay: '9,5 – 11,2 tỷ', priceBillion: 10.2, status: 'Đang mở bán', policy: 'Cam kết hỗ trợ cho thuê 24 tháng • Chiết khấu 7%', visible: true },
                    { id: 'EM-03', group: 'Phân khu Riverside', name: 'Biệt thự song lập compound', area: '8×20m (160 m²)', structure: '1 trệt 2 lầu • Sân vườn', priceDisplay: '11,8 – 13,5 tỷ', priceBillion: 12.5, status: 'Giữ chỗ ưu tiên', policy: 'Tặng gói cảnh quan sân vườn 300 triệu', visible: true },
                    { id: 'EM-04', group: 'Phân khu Riverside', name: 'Biệt thự đơn lập mặt sông', area: '10×22m (220 m²)', structure: '1 trệt 2 lầu • View sông', priceDisplay: '18,5 – 22,0 tỷ', priceBillion: 19.5, status: 'Quỹ căn ngoại giao', policy: 'Thanh toán đặc biệt • Nhận nhà hoàn thiện mặt ngoài', visible: true }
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
                    { stage: 'Quy hoạch 1/500 & sổ đất', time: 'Hoàn tất', detail: 'Phê duyệt 1/500 toàn khu 120 ha, đã hoàn thành nghĩa vụ tài chính đất.' },
                    { stage: 'Giai đoạn 1 đã bàn giao', time: 'Đang vận hành', detail: 'Hơn 450 hộ gia đình đã nhận nhà, vận hành clubhouse và tuyến bus nội khu.' },
                    { stage: 'Hạ tầng giai đoạn 2', time: 'Quý IV/2026', detail: 'Hoàn thiện 100% hạ tầng đường nhựa, điện âm, công viên ven sông phân khu mới.' }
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
                tagline: 'Đất nền sổ đỏ từng nền & shophouse trục thương mại 36m',
                targetDomain: 'goldengate.bestsell.vn',
                developer: 'Golden Gate Infrastructure JSC',
                legalSummary: 'Sổ đỏ riêng từng nền – công chứng sang tên ngay',
                contact: Object.assign({}, baseContact, { salesOffice: 'Trục quốc lộ mở rộng, khu công nghiệp & đô thị mới' }),
                sections: {
                    heroQuickForm: true, quickFacts: true, location: true, layouts: true,
                    utilities: true, pricing: true, loanCalc: true, legalProgress: true,
                    galleryNews: false, leadForm: true
                },
                hero: {
                    eyebrow: 'Pháp lý sạch 100% • Đã có sổ đỏ riêng từng nền • Hạ tầng điện âm',
                    title: 'GOLDEN GATE BOULEVARD – Đất nền trung tâm thương mại đón đầu hạ tầng',
                    subtitle: 'Sở hữu ngay nền đất thổ cư 100% mặt tiền đại lộ 36m, xây dựng tự do, hạ tầng hoàn thiện thực tế 100% và công chứng sang tên trong 7 ngày.',
                    coverImage: 'assets/images/tpl_07_urban_move.jpg',
                    ctaPrimary: 'Nhận sơ đồ phân lô & bảng giá F0',
                    ctaSecondary: 'Nhắn Zalo xem sổ đỏ mẫu'
                },
                quickFacts: [
                    { label: 'Pháp lý nền', value: 'Sổ đỏ riêng từng nền (thổ cư 100%)' },
                    { label: 'Quy mô dự án', value: '18,5 ha • 420 nền & shophouse' },
                    { label: 'Lộ giới đường', value: 'Trục chính 36m • Nội khu 13m–16m' },
                    { label: 'Hạ tầng kỹ thuật', value: 'Điện âm • Nước máy • Vỉa hè đá granite' },
                    { label: 'Diện tích phân lô', value: '80 m² – 100 m² – 120 m² – lô góc' },
                    { label: 'Bàn giao nền', value: 'Nhận nền xây dựng ngay' }
                ],
                location: {
                    heading: 'Mặt tiền trục kết nối khu công nghiệp & nút giao cao tốc',
                    desc: 'Nằm ngay lõi đô thị dịch vụ phục vụ hơn 60.000 chuyên gia và cư dân hiện hữu, khai thác kinh doanh hoặc cho thuê ngay.',
                    address: 'Mặt tiền đại lộ thương mại 36m, trung tâm hành chính mới',
                    mapImage: 'assets/images/tpl_12_ecoclean_solar.jpg',
                    connections: [
                        { time: '02 phút', place: 'Chợ trung tâm, UBND & cụm ngân hàng' },
                        { time: '05 phút', place: 'Cổng khu công nghiệp công nghệ cao & bệnh viện đa khoa' },
                        { time: '10 phút', place: 'Nút giao cao tốc liên vùng & trung tâm thương mại' }
                    ]
                },
                layouts: [
                    {
                        key: 'lk',
                        label: 'Phân khu A – nền liên kế (5×18m)',
                        title: 'Nền liên kế chuẩn 90 m² – đường nhựa 13m vỉa hè cây xanh',
                        specs: 'Diện tích: 90 m² (5×18m) • Thổ cư 100% • Xây dựng tự do',
                        desc: 'Phù hợp khách hàng mua tích sản an toàn hoặc xây nhà phố ở thực gần trường học và công viên trung tâm.',
                        image: 'assets/images/tpl_07_urban_move.jpg'
                    },
                    {
                        key: 'shop',
                        label: 'Phân khu B – trục shophouse 36m',
                        title: 'Nền mặt tiền đại lộ 36m (5×22m & lô góc 2 mặt tiền)',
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
                    { id: 'GG-01', group: 'Block A – nội khu 13m', name: 'Đất nền liên kế 5×16m', area: '80 m²', structure: 'Thổ cư 100% • Sổ sẵn', priceDisplay: '1,65 – 1,85 tỷ', priceBillion: 1.75, status: 'Đang mở bán', policy: 'Công chứng ngay • Chiết khấu 5% thanh toán nhanh', visible: true },
                    { id: 'GG-02', group: 'Block B – đối diện công viên', name: 'Đất nền công viên 5×20m', area: '100 m²', structure: 'Thổ cư 100% • Sổ sẵn', priceDisplay: '2,15 – 2,40 tỷ', priceBillion: 2.25, status: 'Đang mở bán', policy: 'Ngân hàng hỗ trợ vay 65% trên sổ đỏ', visible: true },
                    { id: 'GG-03', group: 'Block C – đại lộ 36m', name: 'Nền shophouse đại lộ / lô góc', area: '110 – 140 m²', structure: 'Kinh doanh 2 mặt tiền', priceDisplay: '3,20 – 4,10 tỷ', priceBillion: 3.5, status: 'Quỹ căn ngoại giao', policy: 'Tặng 5 chỉ vàng SJC khi giao dịch trong tuần', visible: true }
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
                    { stage: 'Phê duyệt 1/500 & nghiệm thu hạ tầng', time: 'Đã xong', detail: 'Hoàn thiện 100% mặt đường nhựa, điện âm, cống thoát nước và cây xanh.' },
                    { stage: 'Ra sổ đỏ riêng từng nền', time: 'Sẵn sàng công chứng', detail: 'Toàn bộ 420 nền giai đoạn 1 đã tách sổ hồng/sổ đỏ riêng, không tranh chấp, không thế chấp.' }
                ],
                news: []
            },

            resort: {
                slug: 'azure-bay-villas',
                presetKey: 'resort',
                themeKey: 'ocean-teal',
                projectName: 'Azure Bay Coastal Villas',
                tagline: 'Biệt thự biển & condotel nghỉ dưỡng vận hành tiêu chuẩn 5 sao',
                targetDomain: 'azurebay.bestsell.vn',
                developer: 'Azure Hospitality & tập đoàn quản lý quốc tế',
                legalSummary: 'HĐMB minh bạch • Chia sẻ doanh thu vận hành 85/15',
                contact: Object.assign({}, baseContact, { salesOffice: 'Đại lộ ven biển, Hồ Tràm – Phan Thiết' }),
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
                    ctaPrimary: 'Nhận bài toán dòng tiền & bảng giá',
                    ctaSecondary: 'Chat Zalo đặt lịch trải nghiệm'
                },
                quickFacts: [
                    { label: 'Đơn vị vận hành', value: 'Chuỗi khách sạn 5 sao quốc tế' },
                    { label: 'Quy mô tổ hợp', value: '42 ha • 1,2 km bãi biển riêng' },
                    { label: 'Loại hình sản phẩm', value: 'Condotel • Pool Villa 2PN–4PN' },
                    { label: 'Khai thác cho thuê', value: 'Chia sẻ 85% lợi nhuận / tự vận hành' },
                    { label: 'Đặc quyền chủ nhân', value: '15 đêm nghỉ/năm toàn hệ thống' },
                    { label: 'Bàn giao', value: 'Full nội thất chuẩn 5 sao' }
                ],
                location: {
                    heading: '2 giờ di chuyển từ TP.HCM theo cao tốc ven biển',
                    desc: 'Nằm trên cung đường biển resort sôi động quanh năm với hơn 300 ngày nắng ấm, đón lượng khách nghỉ dưỡng cuối tuần ổn định từ TP.HCM và quốc tế.',
                    address: 'Đường ven biển, khu du lịch sinh thái biển',
                    mapImage: 'assets/images/tpl_re_6_hero.jpg',
                    connections: [
                        { time: '02 phút', place: 'Bãi biển riêng, Beach Club & bến du thuyền' },
                        { time: '15 phút', place: 'Sân golf quốc tế 18 hố & suối khoáng nóng' },
                        { time: '60 phút', place: 'Sân bay quốc tế Long Thành qua cao tốc' },
                        { time: '120 phút', place: 'Trung tâm TP.HCM di chuyển trọn tuyến cao tốc' }
                    ]
                },
                layouts: [
                    {
                        key: 'condotel',
                        label: 'Suite biển (55 m²)',
                        title: 'Ocean View Suite – bàn giao full nội thất nghỉ dưỡng 5 sao',
                        specs: 'Diện tích: 55 m² • 100% căn view trực diện biển • Ban công rộng',
                        desc: 'Suất đầu tư vừa tầm cho khách hàng yêu thích ngôi nhà thứ hai, vận hành linh hoạt qua thương hiệu khách sạn quốc tế.',
                        image: 'assets/images/tpl_02_aurelia_spa.jpg'
                    },
                    {
                        key: 'poolvilla',
                        label: 'Beachfront Pool Villa (250 m²)',
                        title: 'Biệt thự 3PN có hồ bơi riêng bước thẳng ra bãi cát',
                        specs: 'Đất: 250 – 320 m² • 3 phòng ngủ Master • Hồ bơi tràn riêng',
                        desc: 'Không gian nghỉ dưỡng biệt lập cho gia đình và nhóm bạn VIP, thiết kế nhiệt đới sang trọng giao hòa cùng biển xanh.',
                        image: 'assets/images/tpl_re_7_hero.jpg'
                    }
                ],
                utilityGroups: [
                    {
                        key: 'resort',
                        label: 'Tiện ích nghỉ dưỡng 5 sao',
                        items: ['Beach Club mặt biển & nhà hàng hải sản cao cấp', 'Tổ hợp wellness spa & trị liệu khoáng biển', 'Hồ bơi lagoon 2.000 m² & công viên nước trẻ em', 'Trung tâm hội nghị MICE & tiệc cưới ngoài trời']
                    }
                ],
                pricingNotice: 'Giá bán bao gồm gói hoàn thiện nội thất 5 sao theo tiêu chuẩn vận hành. Liên hệ nhận bảng dự phóng dòng tiền khai thác 5 năm.',
                pricing: [
                    { id: 'AZ-01', group: 'Tháp Ocean Wing', name: 'Ocean View Suite (Condotel)', area: '55 m²', structure: 'Full nội thất 5 sao', priceDisplay: '3,4 – 3,9 tỷ', priceBillion: 3.6, status: 'Đang mở bán', policy: 'Chia sẻ 85% lợi nhuận • 15 đêm nghỉ/năm', visible: true },
                    { id: 'AZ-02', group: 'Phân khu Lagoon', name: 'Garden Pool Villa 2PN', area: '200 m²', structure: 'Hồ bơi riêng • 2PN', priceDisplay: '9,8 – 11,5 tỷ', priceBillion: 10.5, status: 'Đang mở bán', policy: 'Hỗ trợ lãi suất 0%/24 tháng • Tặng gói quản lý 3 năm', visible: true },
                    { id: 'AZ-03', group: 'Phân khu Beachfront', name: 'Biệt thự mặt biển 3PN', area: '280 m²', structure: 'Trực diện biển • 3PN', priceDisplay: '19,5 – 24,0 tỷ', priceBillion: 21.0, status: 'Quỹ căn ngoại giao', policy: 'Chiết khấu 10% thanh toán sớm • Quà tặng VIP', visible: true }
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
                    { stage: 'Hoàn thiện phân khu Beach Club & nhà mẫu', time: 'Đã vận hành', detail: 'Đón khách trải nghiệm thực tế lưu trú 2 ngày 1 đêm vào mỗi cuối tuần.' },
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

    const PRESET_SLUG_TO_KEY = {
        'the-solaris-tower': 'condo',
        'emerald-river-township': 'township',
        'golden-gate-boulevard': 'land',
        'azure-bay-villas': 'resort'
    };

    let lastStorageStatus = { ok: true, code: 'OK', warnings: [] };

    function recordStorageStatus(status) {
        lastStorageStatus = status;
        return status;
    }

    function isPlainObject(val) {
        return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
    }

    function cloneJson(val) {
        return JSON.parse(JSON.stringify(val));
    }

    function buildAllPresetsMap() {
        const projects = {};
        ['condo', 'township', 'land', 'resort'].forEach(k => {
            const p = buildPresetProject(k);
            projects[p.slug] = p;
        });
        return projects;
    }

    function buildPresetBySlug(slug) {
        const key = slug && PRESET_SLUG_TO_KEY[slug];
        return key ? buildPresetProject(key) : null;
    }

    function inspectStorageKey(key) {
        let raw = null;
        try {
            raw = localStorage.getItem(key);
        } catch (e) {
            return {
                key: key,
                exists: false,
                valid: false,
                raw: null,
                value: null,
                error: 'STORAGE_READ_ERROR',
                message: String((e && e.message) || e)
            };
        }
        if (raw === null) {
            return { key: key, exists: false, valid: true, raw: null, value: null, error: null };
        }
        try {
            const parsed = JSON.parse(raw);
            if (!isPlainObject(parsed)) {
                return { key: key, exists: true, valid: false, raw: raw, value: null, error: 'INVALID_JSON_SHAPE' };
            }
            return { key: key, exists: true, valid: true, raw: raw, value: parsed, error: null };
        } catch (e) {
            return {
                key: key,
                exists: true,
                valid: false,
                raw: raw,
                value: null,
                error: 'CORRUPT_JSON',
                message: String((e && e.message) || e)
            };
        }
    }

    function safeSetItem(key, rawValue) {
        try {
            localStorage.setItem(key, rawValue);
            return { ok: true, key: key };
        } catch (e) {
            const name = (e && e.name) || 'StorageWriteError';
            const isQuota = name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' || (e && (e.code === 22 || e.code === 1014));
            return {
                ok: false,
                key: key,
                code: isQuota ? 'QUOTA_EXCEEDED' : 'STORAGE_WRITE_ERROR',
                errorName: name,
                message: String((e && e.message) || e)
            };
        }
    }

    function safeRemoveItem(key) {
        try {
            localStorage.removeItem(key);
            return { ok: true, key: key };
        } catch (e) {
            return {
                ok: false,
                key: key,
                code: 'STORAGE_REMOVE_ERROR',
                errorName: (e && e.name) || 'StorageRemoveError',
                message: String((e && e.message) || e)
            };
        }
    }

    function safeGetItem(key) {
        try {
            return { ok: true, key: key, value: localStorage.getItem(key) };
        } catch (e) {
            return {
                ok: false,
                key: key,
                value: null,
                code: 'STORAGE_READ_ERROR',
                errorName: (e && e.name) || 'StorageReadError',
                message: String((e && e.message) || e)
            };
        }
    }

    function restoreStorageKey(key, prevRaw) {
        if (prevRaw === null) {
            return safeRemoveItem(key);
        }
        return safeSetItem(key, prevRaw);
    }

    function migrateSolarisProjectInPlace(project) {
        if (!isPlainObject(project)) {
            return { changed: false, replacedCount: 0 };
        }
        if (project.slug && project.slug !== SOLARIS_SLUG) {
            return { changed: false, replacedCount: 0 };
        }
        if (project.presetKey && project.presetKey !== 'condo') {
            return { changed: false, replacedCount: 0 };
        }

        let replacedCount = 0;

        if (isPlainObject(project.hero) && project.hero.coverImage === LEGACY_SOLARIS_IMAGE_MAP.heroCover.from) {
            project.hero.coverImage = LEGACY_SOLARIS_IMAGE_MAP.heroCover.to;
            replacedCount += 1;
        }

        if (isPlainObject(project.location) && project.location.mapImage === LEGACY_SOLARIS_IMAGE_MAP.locationMap.from) {
            project.location.mapImage = LEGACY_SOLARIS_IMAGE_MAP.locationMap.to;
            replacedCount += 1;
        }

        if (Array.isArray(project.layouts)) {
            project.layouts.forEach(lay => {
                if (!isPlainObject(lay) || typeof lay.key !== 'string') return;
                const rule = LEGACY_SOLARIS_IMAGE_MAP.layoutsByKey[lay.key];
                if (rule && lay.image === rule.from) {
                    lay.image = rule.to;
                    replacedCount += 1;
                }
            });
        }

        if (Array.isArray(project.news)) {
            project.news.forEach(item => {
                if (!isPlainObject(item) || typeof item.image !== 'string') return;
                const nextImg = LEGACY_SOLARIS_IMAGE_MAP.newsByUrl[item.image];
                if (nextImg) {
                    item.image = nextImg;
                    replacedCount += 1;
                }
            });
        }

        return { changed: replacedCount > 0, replacedCount: replacedCount };
    }

    function migrateLegacySolarisSeedImages(draftsStateArg, pubsStateArg) {
        const verState = safeGetItem(KEY_SEED_ASSET_VER);
        if (!verState.ok) {
            return recordStorageStatus({
                ok: false,
                code: 'STORAGE_READ_ERROR',
                failedKey: KEY_SEED_ASSET_VER,
                error: verState.message || 'Cannot read seed asset version flag',
                versionFlagSet: false,
                warnings: ['STORAGE_READ_ERROR']
            });
        }

        const prevVerRaw = verState.value;
        if (prevVerRaw === SEED_ASSET_VER_SOLARIS) {
            return recordStorageStatus({
                ok: true,
                code: 'OK',
                migrated: false,
                alreadyApplied: true,
                version: SEED_ASSET_VER_SOLARIS,
                versionFlagSet: true,
                warnings: []
            });
        }

        const draftsState = draftsStateArg || inspectStorageKey(KEY_PROJECTS);
        const pubsState = pubsStateArg || inspectStorageKey(KEY_PUBLISHED);

        if (draftsState.error === 'STORAGE_READ_ERROR' || pubsState.error === 'STORAGE_READ_ERROR') {
            return recordStorageStatus({
                ok: false,
                code: 'STORAGE_READ_ERROR',
                error: draftsState.message || pubsState.message || 'Cannot read localStorage',
                versionFlagSet: false,
                warnings: ['STORAGE_READ_ERROR']
            });
        }

        if (draftsState.exists && !draftsState.valid) {
            const warnings = ['CORRUPT_PROJECTS_JSON'];
            if (pubsState.exists && !pubsState.valid) warnings.push('CORRUPT_PUBLISHED_JSON');
            return recordStorageStatus({
                ok: false,
                code: 'CORRUPT_PROJECTS_JSON',
                failedKey: KEY_PROJECTS,
                publishedPreserved: pubsState.exists && pubsState.valid,
                versionFlagSet: false,
                warnings: warnings
            });
        }

        if (pubsState.exists && !pubsState.valid) {
            return recordStorageStatus({
                ok: false,
                code: 'CORRUPT_PUBLISHED_JSON',
                failedKey: KEY_PUBLISHED,
                projectsPreserved: draftsState.exists && draftsState.valid,
                versionFlagSet: false,
                warnings: ['CORRUPT_PUBLISHED_JSON']
            });
        }

        if (!draftsState.exists || !pubsState.exists) {
            const code = (!draftsState.exists && !pubsState.exists)
                ? 'MAPS_MISSING'
                : (draftsState.exists ? 'PUBLISHED_MISSING' : 'PROJECTS_MISSING');
            const warn = code === 'PUBLISHED_MISSING'
                ? 'PUBLISHED_MISSING_NOT_AUTO_COPIED_FROM_DRAFT'
                : (code === 'PROJECTS_MISSING' ? 'PROJECTS_MISSING_PUBLISHED_PRESERVED' : 'MAPS_MISSING');
            return recordStorageStatus({
                ok: true,
                code: code,
                migrated: false,
                versionFlagSet: false,
                warnings: [warn]
            });
        }

        const prevDraftsRaw = draftsState.raw;
        const prevPubsRaw = pubsState.raw;
        const nextDrafts = cloneJson(draftsState.value);
        const nextPubs = cloneJson(pubsState.value);

        const draftRes = migrateSolarisProjectInPlace(nextDrafts[SOLARIS_SLUG]);
        const pubRes = migrateSolarisProjectInPlace(nextPubs[SOLARIS_SLUG]);

        let nextDraftsRaw = null;
        let nextPubsRaw = null;
        try {
            if (draftRes.changed) nextDraftsRaw = JSON.stringify(nextDrafts);
            if (pubRes.changed) nextPubsRaw = JSON.stringify(nextPubs);
        } catch (e) {
            return recordStorageStatus({
                ok: false,
                code: 'SERIALIZE_ERROR',
                error: String((e && e.message) || e),
                rolledBack: true,
                versionFlagSet: false,
                warnings: ['SERIALIZE_ERROR']
            });
        }

        let wroteDrafts = false;
        let wrotePubs = false;

        if (draftRes.changed) {
            const wDrafts = safeSetItem(KEY_PROJECTS, nextDraftsRaw);
            if (!wDrafts.ok) {
                return recordStorageStatus({
                    ok: false,
                    code: wDrafts.code,
                    failedKey: KEY_PROJECTS,
                    error: wDrafts.message,
                    rolledBack: true,
                    migrationRolledBack: true,
                    versionFlagSet: false,
                    warnings: [wDrafts.code]
                });
            }
            wroteDrafts = true;
        }

        if (pubRes.changed) {
            const wPubs = safeSetItem(KEY_PUBLISHED, nextPubsRaw);
            if (!wPubs.ok) {
                const rollbackFailures = [];
                if (wroteDrafts) {
                    const rbDrafts = restoreStorageKey(KEY_PROJECTS, prevDraftsRaw);
                    if (!rbDrafts.ok) {
                        rollbackFailures.push({ key: KEY_PROJECTS, error: rbDrafts.message });
                    }
                }
                const curVerCheck = safeGetItem(KEY_SEED_ASSET_VER);
                if (!curVerCheck.ok) {
                    rollbackFailures.push({ key: KEY_SEED_ASSET_VER, error: curVerCheck.message });
                } else if (curVerCheck.value !== prevVerRaw) {
                    const rbVer = restoreStorageKey(KEY_SEED_ASSET_VER, prevVerRaw);
                    if (!rbVer.ok) {
                        rollbackFailures.push({ key: KEY_SEED_ASSET_VER, error: rbVer.message });
                    }
                }
                if (rollbackFailures.length > 0) {
                    return recordStorageStatus({
                        ok: false,
                        code: 'RECOVERY_REQUIRED',
                        failedKey: KEY_PUBLISHED,
                        rollbackFailedKeys: rollbackFailures.map(f => f.key),
                        rolledBack: false,
                        migrationRolledBack: false,
                        versionFlagSet: false,
                        error: wPubs.message,
                        rollbackErrors: rollbackFailures,
                        rescueEvidence: {
                            operation: 'migrateLegacySolarisSeedImages',
                            failedKey: KEY_PUBLISHED,
                            rollbackFailures: rollbackFailures
                        },
                        warnings: ['RECOVERY_REQUIRED']
                    });
                }
                return recordStorageStatus({
                    ok: false,
                    code: wPubs.code,
                    failedKey: KEY_PUBLISHED,
                    error: wPubs.message,
                    rolledBack: true,
                    migrationRolledBack: true,
                    versionFlagSet: false,
                    warnings: [wPubs.code]
                });
            }
            wrotePubs = true;
        }

        const wVer = safeSetItem(KEY_SEED_ASSET_VER, SEED_ASSET_VER_SOLARIS);
        if (!wVer.ok) {
            const rollbackFailures = [];
            if (wrotePubs) {
                const rbPubs = restoreStorageKey(KEY_PUBLISHED, prevPubsRaw);
                if (!rbPubs.ok) {
                    rollbackFailures.push({ key: KEY_PUBLISHED, error: rbPubs.message });
                }
            }
            if (wroteDrafts) {
                const rbDrafts = restoreStorageKey(KEY_PROJECTS, prevDraftsRaw);
                if (!rbDrafts.ok) {
                    rollbackFailures.push({ key: KEY_PROJECTS, error: rbDrafts.message });
                }
            }
            const curVerCheck = safeGetItem(KEY_SEED_ASSET_VER);
            if (!curVerCheck.ok) {
                rollbackFailures.push({ key: KEY_SEED_ASSET_VER, error: curVerCheck.message });
            } else if (curVerCheck.value !== prevVerRaw) {
                const rbVer = restoreStorageKey(KEY_SEED_ASSET_VER, prevVerRaw);
                if (!rbVer.ok) {
                    rollbackFailures.push({ key: KEY_SEED_ASSET_VER, error: rbVer.message });
                }
            }
            if (rollbackFailures.length > 0) {
                return recordStorageStatus({
                    ok: false,
                    code: 'RECOVERY_REQUIRED',
                    failedKey: KEY_SEED_ASSET_VER,
                    rollbackFailedKeys: rollbackFailures.map(f => f.key),
                    rolledBack: false,
                    migrationRolledBack: false,
                    versionFlagSet: false,
                    error: wVer.message,
                    rollbackErrors: rollbackFailures,
                    rescueEvidence: {
                        operation: 'migrateLegacySolarisSeedImages',
                        failedKey: KEY_SEED_ASSET_VER,
                        rollbackFailures: rollbackFailures
                    },
                    warnings: ['RECOVERY_REQUIRED']
                });
            }
            return recordStorageStatus({
                ok: false,
                code: wVer.code,
                failedKey: KEY_SEED_ASSET_VER,
                error: wVer.message,
                rolledBack: true,
                migrationRolledBack: true,
                versionFlagSet: false,
                warnings: [wVer.code]
            });
        }

        return recordStorageStatus({
            ok: true,
            code: (draftRes.changed || pubRes.changed) ? 'MIGRATED_SOLARIS_ASSETS' : 'MIGRATION_NOOP_VERIFIED',
            migrated: Boolean(draftRes.changed || pubRes.changed),
            changedDrafts: draftRes.changed,
            changedPublished: pubRes.changed,
            replacedDraftSlots: draftRes.replacedCount,
            replacedPublishedSlots: pubRes.replacedCount,
            version: SEED_ASSET_VER_SOLARIS,
            versionFlagSet: true,
            warnings: []
        });
    }

    function ensureSeeded() {
        const draftsState = inspectStorageKey(KEY_PROJECTS);
        const pubsState = inspectStorageKey(KEY_PUBLISHED);
        const warnings = [];

        // Storage unreadable at API level
        if (draftsState.error === 'STORAGE_READ_ERROR' || pubsState.error === 'STORAGE_READ_ERROR') {
            return recordStorageStatus({
                ok: false,
                code: 'STORAGE_READ_ERROR',
                error: draftsState.message || pubsState.message || 'Cannot read localStorage',
                warnings: ['STORAGE_READ_ERROR']
            });
        }

        // Corrupted KEY_PROJECTS: never auto-repair or overwrite KEY_PUBLISHED / KEY_PROJECTS / KEY_LEADS
        if (draftsState.exists && !draftsState.valid) {
            warnings.push('CORRUPT_PROJECTS_JSON');
            if (pubsState.exists && !pubsState.valid) warnings.push('CORRUPT_PUBLISHED_JSON');
            return recordStorageStatus({
                ok: false,
                code: 'CORRUPT_PROJECTS_JSON',
                failedKey: KEY_PROJECTS,
                publishedPreserved: pubsState.exists && pubsState.valid,
                warnings: warnings
            });
        }

        // Corrupted KEY_PUBLISHED: never auto-repair or overwrite KEY_PUBLISHED / KEY_PROJECTS / KEY_LEADS
        if (pubsState.exists && !pubsState.valid) {
            warnings.push('CORRUPT_PUBLISHED_JSON');
            return recordStorageStatus({
                ok: false,
                code: 'CORRUPT_PUBLISHED_JSON',
                failedKey: KEY_PUBLISHED,
                projectsPreserved: draftsState.exists && draftsState.valid,
                warnings: warnings
            });
        }

        // Fresh browser only: both KEY_PROJECTS and KEY_PUBLISHED are absent
        if (!draftsState.exists && !pubsState.exists) {
            const defaults = buildAllPresetsMap();
            let rawDefaults = '';
            try {
                rawDefaults = JSON.stringify(defaults);
            } catch (e) {
                return recordStorageStatus({
                    ok: false,
                    code: 'SERIALIZE_ERROR',
                    error: String((e && e.message) || e),
                    warnings: ['SERIALIZE_ERROR']
                });
            }

            const wProjects = safeSetItem(KEY_PROJECTS, rawDefaults);
            if (!wProjects.ok) {
                return recordStorageStatus({
                    ok: false,
                    code: wProjects.code,
                    failedKey: KEY_PROJECTS,
                    error: wProjects.message,
                    rolledBack: false,
                    warnings: [wProjects.code]
                });
            }

            const wPublished = safeSetItem(KEY_PUBLISHED, rawDefaults);
            if (!wPublished.ok) {
                const rb = safeRemoveItem(KEY_PROJECTS);
                if (!rb.ok) {
                    return recordStorageStatus({
                        ok: false,
                        code: 'RECOVERY_REQUIRED',
                        failedKey: KEY_PUBLISHED,
                        rollbackFailedKey: KEY_PROJECTS,
                        rolledBack: false,
                        error: wPublished.message,
                        rollbackError: rb.message,
                        rescueEvidence: {
                            operation: 'ensureSeeded',
                            createdKey: KEY_PROJECTS,
                            failedKey: KEY_PUBLISHED
                        },
                        warnings: ['RECOVERY_REQUIRED']
                    });
                }
                return recordStorageStatus({
                    ok: false,
                    code: wPublished.code,
                    failedKey: KEY_PUBLISHED,
                    error: wPublished.message,
                    rolledBack: true,
                    warnings: [wPublished.code]
                });
            }

            // Seed default leads ONLY if KEY_LEADS does not already exist
            let existingLeads = null;
            try { existingLeads = localStorage.getItem(KEY_LEADS); } catch (e) { existingLeads = '__ERR__'; }
            if (existingLeads === null) {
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
                const wLeads = safeSetItem(KEY_LEADS, JSON.stringify(seedLeads));
                if (!wLeads.ok) {
                    warnings.push('LEADS_SEED_' + wLeads.code);
                }
            }

            const wVer = safeSetItem(KEY_SEED_ASSET_VER, SEED_ASSET_VER_SOLARIS);
            if (!wVer.ok) {
                warnings.push('SEED_ASSET_VER_' + wVer.code);
            }

            return recordStorageStatus({
                ok: true,
                code: 'SEEDED_FRESH',
                seededCount: Object.keys(defaults).length,
                version: wVer.ok ? SEED_ASSET_VER_SOLARIS : null,
                versionFlagSet: Boolean(wVer.ok),
                warnings: warnings
            });
        }

        // Draft exists & valid, Published missing: NEVER auto-copy Draft into KEY_PUBLISHED
        if (draftsState.exists && !pubsState.exists) {
            return recordStorageStatus({
                ok: true,
                code: 'PUBLISHED_MISSING',
                warnings: ['PUBLISHED_MISSING_NOT_AUTO_COPIED_FROM_DRAFT']
            });
        }

        // Published exists & valid, Draft missing: preserve Published untouched
        if (!draftsState.exists && pubsState.exists) {
            return recordStorageStatus({
                ok: true,
                code: 'PROJECTS_MISSING',
                publishedPreserved: true,
                warnings: ['PROJECTS_MISSING_PUBLISHED_PRESERVED']
            });
        }

        // Both valid & present: run idempotent legacy Solaris image migration once per version
        return migrateLegacySolarisSeedImages(draftsState, pubsState);
    }

    function readMap(key) {
        ensureSeeded();
        const state = inspectStorageKey(key);
        return (state.exists && state.valid) ? state.value : {};
    }

    function writeMap(key, map) {
        let raw = '';
        try {
            raw = JSON.stringify(map);
        } catch (e) {
            return recordStorageStatus({
                ok: false,
                code: 'SERIALIZE_ERROR',
                failedKey: key,
                error: String((e && e.message) || e),
                warnings: ['SERIALIZE_ERROR']
            });
        }
        const res = safeSetItem(key, raw);
        if (!res.ok) {
            return recordStorageStatus({
                ok: false,
                code: res.code,
                failedKey: key,
                error: res.message,
                warnings: [res.code]
            });
        }
        return recordStorageStatus({ ok: true, code: 'OK', key: key, warnings: [] });
    }

    window.ReMasterStore = {
        THEMES: THEMES,
        PRESET_META: PRESET_META,
        SECTION_DEFS: SECTION_DEFS,
        MEDIA_INDUSTRIES: MEDIA_INDUSTRIES,
        MEDIA_SLOTS: MEDIA_SLOTS,
        IMAGE_LIBRARY: IMAGE_LIBRARY,
        PHOTO_PACKS: PHOTO_PACKS,
        applyPhotoPack: function (project, packKey, opts) {
            const pack = PHOTO_PACKS.find(p => p.key === packKey);
            if (!pack || !project) return null;
            const o = opts || {};
            if (!project.hero) project.hero = {};
            project.hero.coverImage = pack.hero;
            if (!project.location) project.location = {};
            project.location.mapImage = pack.location;
            if (!project.seo) project.seo = {};
            project.seo.ogImage = pack.ogImage || pack.hero;
            if (Array.isArray(project.layouts) && pack.layouts.length) {
                project.layouts.forEach((lay, idx) => {
                    lay.image = pack.layouts[idx % pack.layouts.length];
                });
            }
            if (Array.isArray(pack.gallery) && pack.gallery.length) {
                project.gallery = pack.gallery.map(item => ({
                    url: item.url,
                    caption: item.caption,
                    slot: item.slot || 'gallery'
                }));
            }
            if (Array.isArray(project.news) && pack.news.length) {
                project.news.forEach((art, idx) => {
                    art.image = pack.news[idx % pack.news.length];
                });
            }
            if (Array.isArray(project.legalProgress) && pack.legal && pack.legal.length) {
                project.legalProgress.forEach((lp, idx) => {
                    lp.image = pack.legal[idx % pack.legal.length];
                });
            }
            if (o.applyTheme && pack.recommendedTheme && THEMES[pack.recommendedTheme]) {
                project.themeKey = pack.recommendedTheme;
            }
            return pack;
        },
        slugify: slugify,

        ensureSeeded: ensureSeeded,
        migrateLegacySolarisSeedImages: function () {
            return migrateLegacySolarisSeedImages();
        },
        SEED_ASSET_VERSION: SEED_ASSET_VER_SOLARIS,
        getLastStatus: function () {
            return cloneJson(lastStorageStatus);
        },

        listProjects: function () {
            ensureSeeded();
            const draftsState = inspectStorageKey(KEY_PROJECTS);
            const pubsState = inspectStorageKey(KEY_PUBLISHED);
            const drafts = (draftsState.exists && draftsState.valid) ? draftsState.value : {};
            const pubs = (pubsState.exists && pubsState.valid) ? pubsState.value : {};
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
            ensureSeeded();
            const draftsState = inspectStorageKey(KEY_PROJECTS);
            if (draftsState.exists && draftsState.valid) {
                const drafts = draftsState.value;
                const key = slug && drafts[slug] ? slug : Object.keys(drafts)[0];
                if (key && drafts[key]) {
                    return cloneJson(drafts[key]);
                }
            }
            const code = (draftsState.exists && !draftsState.valid) ? 'CORRUPT_PROJECTS_JSON' : 'PROJECTS_MISSING';
            recordStorageStatus({ ok: false, code: code, slug: slug || null, warnings: [code] });
            return buildPresetBySlug(slug) || buildPresetProject('condo');
        },

        getPublished: function (slug) {
            ensureSeeded();
            const pubsState = inspectStorageKey(KEY_PUBLISHED);
            if (pubsState.exists && pubsState.valid) {
                const pubs = pubsState.value;
                if (slug) {
                    if (pubs[slug]) {
                        return cloneJson(pubs[slug]);
                    }
                    // Requested slug is not published (e.g. unpublished Draft):
                    // NEVER fall back to KEY_PROJECTS (Draft) on the Public read path.
                    recordStorageStatus({
                        ok: false,
                        code: 'PUBLISHED_SLUG_NOT_FOUND',
                        slug: slug,
                        warnings: ['PUBLISHED_SLUG_NOT_FOUND_NO_DRAFT_FALLBACK']
                    });
                    const presetFallback = buildPresetBySlug(slug);
                    if (presetFallback) return presetFallback;
                    const firstPubKey = Object.keys(pubs)[0];
                    if (firstPubKey && pubs[firstPubKey]) {
                        return cloneJson(pubs[firstPubKey]);
                    }
                    return buildPresetProject('condo');
                }
                const firstKey = Object.keys(pubs)[0];
                if (firstKey && pubs[firstKey]) {
                    return cloneJson(pubs[firstKey]);
                }
            }
            // KEY_PUBLISHED is missing, empty, or corrupted:
            // NEVER leak Draft data from KEY_PROJECTS; return a read-only in-memory preset.
            const code = (pubsState.exists && !pubsState.valid) ? 'CORRUPT_PUBLISHED_JSON' : 'PUBLISHED_MISSING';
            recordStorageStatus({
                ok: false,
                code: code,
                slug: slug || null,
                warnings: [code + '_NO_DRAFT_FALLBACK']
            });
            return buildPresetBySlug(slug) || buildPresetProject('condo');
        },

        saveDraft: function (slug, projectData) {
            if (!isPlainObject(projectData)) {
                recordStorageStatus({ ok: false, code: 'INVALID_PROJECT_DATA', warnings: ['INVALID_PROJECT_DATA'] });
                return null;
            }
            ensureSeeded();
            const draftsState = inspectStorageKey(KEY_PROJECTS);
            if (draftsState.exists && !draftsState.valid) {
                recordStorageStatus({
                    ok: false,
                    code: 'CORRUPT_PROJECTS_JSON',
                    failedKey: KEY_PROJECTS,
                    warnings: ['CORRUPT_PROJECTS_JSON']
                });
                return cloneJson(projectData);
            }
            const drafts = (draftsState.exists && draftsState.valid) ? cloneJson(draftsState.value) : {};
            const targetSlug = slugify(slug || projectData.slug);
            const prepared = cloneJson(projectData);
            prepared.slug = targetSlug;
            prepared.updatedAt = nowStamp();
            drafts[targetSlug] = prepared;
            const wr = writeMap(KEY_PROJECTS, drafts);
            if (!wr.ok) {
                return prepared;
            }
            return cloneJson(drafts[targetSlug]);
        },

        moveCachedProject: function (oldSlug, newSlug, projectData) {
            if (oldSlug !== newSlug) {
                const draftsState = inspectStorageKey(KEY_PROJECTS);
                if (draftsState.exists && draftsState.valid) {
                    const drafts = cloneJson(draftsState.value);
                    delete drafts[oldSlug];
                    writeMap(KEY_PROJECTS, drafts);
                }
                const pubsState = inspectStorageKey(KEY_PUBLISHED);
                if (pubsState.exists && pubsState.valid && pubsState.value[oldSlug]) {
                    const pubs = cloneJson(pubsState.value);
                    pubs[newSlug] = { ...pubs[oldSlug], slug: newSlug };
                    delete pubs[oldSlug];
                    writeMap(KEY_PUBLISHED, pubs);
                }
            }
            return this.saveDraft(newSlug, projectData);
        },

        publishProject: function (slug, projectData) {
            if (!isPlainObject(projectData)) {
                return recordStorageStatus({
                    ok: false,
                    code: 'INVALID_PROJECT_DATA',
                    warnings: ['INVALID_PROJECT_DATA']
                });
            }
            ensureSeeded();
            const draftsState = inspectStorageKey(KEY_PROJECTS);
            const pubsState = inspectStorageKey(KEY_PUBLISHED);

            if (draftsState.exists && !draftsState.valid) {
                return recordStorageStatus({
                    ok: false,
                    code: 'CORRUPT_PROJECTS_JSON',
                    failedKey: KEY_PROJECTS,
                    warnings: ['CORRUPT_PROJECTS_JSON']
                });
            }
            if (pubsState.exists && !pubsState.valid) {
                return recordStorageStatus({
                    ok: false,
                    code: 'CORRUPT_PUBLISHED_JSON',
                    failedKey: KEY_PUBLISHED,
                    warnings: ['CORRUPT_PUBLISHED_JSON']
                });
            }

            const prevDraftsRaw = draftsState.raw;
            const prevPubsRaw = pubsState.raw;
            const targetSlug = slugify(slug || projectData.slug);
            const stamp = nowStamp();

            let prepared = null;
            let nextDraftsRaw = '';
            let nextPubsRaw = '';
            try {
                prepared = cloneJson(projectData);
                prepared.slug = targetSlug;
                prepared.updatedAt = stamp;
                prepared.publishedAt = stamp;

                const nextDrafts = (draftsState.exists && draftsState.valid) ? cloneJson(draftsState.value) : {};
                const nextPubs = (pubsState.exists && pubsState.valid) ? cloneJson(pubsState.value) : {};
                nextDrafts[targetSlug] = cloneJson(prepared);
                nextPubs[targetSlug] = cloneJson(prepared);

                nextDraftsRaw = JSON.stringify(nextDrafts);
                nextPubsRaw = JSON.stringify(nextPubs);
            } catch (e) {
                return recordStorageStatus({
                    ok: false,
                    code: 'SERIALIZE_ERROR',
                    error: String((e && e.message) || e),
                    warnings: ['SERIALIZE_ERROR']
                });
            }

            // Write 1 of 2: KEY_PROJECTS (already includes publishedAt, avoiding a 3rd write)
            const wDraft = safeSetItem(KEY_PROJECTS, nextDraftsRaw);
            if (!wDraft.ok) {
                return recordStorageStatus({
                    ok: false,
                    code: wDraft.code,
                    failedKey: KEY_PROJECTS,
                    rolledBack: false,
                    error: wDraft.message,
                    warnings: [wDraft.code]
                });
            }

            // Write 2 of 2: KEY_PUBLISHED (NOTE: localStorage has no cross-key atomic transaction)
            const wPub = safeSetItem(KEY_PUBLISHED, nextPubsRaw);
            if (!wPub.ok) {
                const rb = (prevDraftsRaw === null)
                    ? safeRemoveItem(KEY_PROJECTS)
                    : safeSetItem(KEY_PROJECTS, prevDraftsRaw);
                if (!rb.ok) {
                    return recordStorageStatus({
                        ok: false,
                        code: 'RECOVERY_REQUIRED',
                        failedKey: KEY_PUBLISHED,
                        rollbackFailedKey: KEY_PROJECTS,
                        rolledBack: false,
                        error: wPub.message,
                        rollbackError: rb.message,
                        rescueEvidence: {
                            operation: 'publishProject',
                            slug: targetSlug,
                            prevDraftsRaw: prevDraftsRaw,
                            prevPubsRaw: prevPubsRaw,
                            attemptedProject: prepared
                        },
                        warnings: ['RECOVERY_REQUIRED']
                    });
                }
                return recordStorageStatus({
                    ok: false,
                    code: wPub.code,
                    failedKey: KEY_PUBLISHED,
                    rolledBack: true,
                    error: wPub.message,
                    warnings: [wPub.code, 'DRAFT_ROLLED_BACK']
                });
            }

            recordStorageStatus({
                ok: true,
                code: 'PUBLISHED',
                slug: targetSlug,
                writes: 2,
                warnings: []
            });
            return cloneJson(prepared);
        },

        buildDraftPreset: function (opts) {
            const project = buildPresetProject(opts.presetKey || 'condo', {
                ...opts, slug: slugify(opts.slug || opts.projectName || opts.presetKey)
            });
            project.publishedAt = null;
            return project;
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
            const normName = String(payload.name || '').trim();
            const normPhone = String(payload.phone || '').trim();
            const normEmail = String(payload.email || '').trim();
            const normInterest = String(payload.interest || 'Tư vấn dự án').trim();
            const normSource = String(payload.source || 'Form website').trim();
            const normNote = String(payload.note || '').trim();
            const nowMs = Date.now();
            const dup = list.find(l =>
                l.slug === proj.slug &&
                l.name === normName &&
                l.phone === normPhone &&
                l.email === normEmail &&
                l.interest === normInterest &&
                l.source === normSource &&
                l.note === normNote &&
                typeof l.createdTs === 'number' &&
                (nowMs - l.createdTs) < 30000
            );
            if (dup) {
                return { ...dup, deduplicated: true };
            }
            const entry = {
                id: 'LD-RE-' + Math.floor(100 + Math.random() * 900),
                slug: proj.slug,
                projectName: proj.projectName,
                name: normName,
                phone: normPhone,
                email: normEmail,
                interest: normInterest,
                source: normSource,
                note: normNote,
                status: 'Mới đăng ký',
                createdAt: nowStamp(),
                createdTs: nowMs
            };
            list.unshift(entry);
            safeSetItem(KEY_LEADS, JSON.stringify(list));
            return entry;
        },

        updateLeadStatus: function (id, status) {
            const list = this.getLeads('all');
            const found = list.find(l => l.id === id);
            if (found) {
                found.status = status;
                safeSetItem(KEY_LEADS, JSON.stringify(list));
            }
            return list;
        }
    };
})();
