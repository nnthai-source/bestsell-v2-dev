import { DatabaseSync } from 'node:sqlite';
import { resolve, join } from 'node:path';

const dbPath = resolve(process.env.BESTSELL_DB_PATH || join(process.cwd(), '.bestsell-data', 'bestsell.sqlite'));
const db = new DatabaseSync(dbPath);
const now = new Date().toISOString();
const storeId = 'thao-rita';

console.log(`Setting up official store for ${storeId} at DB: ${dbPath}`);

// 1. Settings
db.prepare(`
  INSERT INTO tenant_store_settings (
    store_id, store_name, logo, banner, hotline, zalo, email, address, subdomain, theme_color,
    bank_name, bank_account_no, bank_account_name, bank_bin, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(store_id) DO UPDATE SET
    store_name = excluded.store_name,
    logo = excluded.logo,
    banner = excluded.banner,
    hotline = excluded.hotline,
    zalo = excluded.zalo,
    email = excluded.email,
    address = excluded.address,
    subdomain = excluded.subdomain,
    theme_color = excluded.theme_color,
    bank_name = excluded.bank_name,
    bank_account_no = excluded.bank_account_no,
    bank_account_name = excluded.bank_account_name,
    bank_bin = excluded.bank_bin,
    updated_at = excluded.updated_at
`).run(
  storeId,
  'SDVICO – Thảo Rita',
  '/saas-ui/demos/sdvico/images/thuraya-mnb01.jpg',
  '/saas-ui/assets/images/re_en_harbor_shophouse_hero.jpg',
  '0903 178 339',
  '0903 178 339',
  'thao.rita@bestsell.vn',
  'Hải Phòng & TP. Hồ Chí Minh - Trạm dịch vụ kỹ thuật hàng hải SDVICO',
  'thao-rita',
  '#0b2545',
  'VietinBank',
  '0903178339',
  'THẢO RITA',
  '970436',
  now
);
console.log('1. tenant_store_settings updated.');

// 2. Categories
const categories = [
  { id: 'cat_thao_01', name: 'Thiết bị liên lạc vệ tinh', slug: 'thiet-bi-lien-lac-ve-tinh', icon: 'fa-satellite-dish', display_order: 1 },
  { id: 'cat_thao_02', name: 'Thiết bị giám sát tàu cá (VMS)', slug: 'thiet-bi-giam-sat-tau-ca-vms', icon: 'fa-ship', display_order: 2 },
  { id: 'cat_thao_03', name: 'Bộ đàm & Cứu sinh hàng hải', slug: 'bo-dam-cuu-sinh-hang-hai', icon: 'fa-walkie-talkie', display_order: 3 }
];

for (const c of categories) {
  db.prepare(`
    INSERT INTO tenant_categories (id, store_id, name, slug, icon, image, desc, display_order, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, '', '', ?, 1, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      slug = excluded.slug,
      icon = excluded.icon,
      display_order = excluded.display_order,
      is_active = 1,
      updated_at = excluded.updated_at
  `).run(c.id, storeId, c.name, c.slug, c.icon, c.display_order, now, now);
}
console.log('2. tenant_categories updated.');

// 3. Products
const products = [
  {
    id: 'prod_thao_01',
    sku: 'SKU-THU-MNB01',
    name: 'Thuraya Marine Star MNB-01 – Thiết bị liên lạc vệ tinh hàng hải',
    slug: 'thuraya-marine-star-mnb-01',
    category_id: 'cat_thao_01',
    price: 18500000,
    compare_price: 20000000,
    cost_price: 15000000,
    stock: 25,
    image: '/saas-ui/demos/sdvico/images/thuraya-mnb01.jpg',
    badge: 'Chính hãng SDVICO',
    brand: 'Thuraya',
    desc: 'Thiết bị liên lạc vệ tinh chuyên dụng cho tàu thuyền và ngành hàng hải, duy trì thoại ổn định và đồng bộ vị trí GPS ngoài khơi. Phù hợp cho đội tàu khai thác xa bờ.'
  },
  {
    id: 'prod_thao_02',
    sku: 'SKU-VTL-STRACK',
    name: 'Thiết bị GSHT tàu cá VIETTEL S-Tracking (Chuẩn VMS Nghị định 26)',
    slug: 'thiet-bi-gsht-tau-ca-viettel-s-tracking',
    category_id: 'cat_thao_02',
    price: 14800000,
    compare_price: 16000000,
    cost_price: 12000000,
    stock: 30,
    image: '/saas-ui/demos/sdvico/images/viettel-s-tracking.jpg',
    badge: 'Đạt chuẩn VMS Chi cục Thủy sản',
    brand: 'Viettel',
    desc: 'Định vị GPS chính xác cao, tự động truyền dữ liệu qua mạng di động ven bờ và vệ tinh ngoài khơi, đạt chuẩn chống nước IP67. Hỗ trợ cảnh báo ranh giới vùng biển.'
  },
  {
    id: 'prod_thao_03',
    sku: 'SKU-THU-XTPRO',
    name: 'Điện thoại vệ tinh Thuraya XT-Pro cao cấp chống nước IP55',
    slug: 'dien-thoai-ve-tinh-thuraya-xt-pro',
    category_id: 'cat_thao_01',
    price: 26000000,
    compare_price: 28500000,
    cost_price: 22000000,
    stock: 15,
    image: '/saas-ui/demos/sdvico/images/thuraya-xt-pro.jpg',
    badge: 'Kính Gorilla Glass • Pin 9h',
    brand: 'Thuraya',
    desc: 'Điện thoại vệ tinh cầm tay chuyên dụng với kính cường lực Gorilla Glass, định vị GPS, BeiDou, Glonass. Pin đàm thoại liên tục lên tới 9 giờ.'
  },
  {
    id: 'prod_thao_04',
    sku: 'SKU-SEA-40',
    name: 'Bộ đàm hàng hải VHF SEA-40 công suất cao chống nước biển',
    slug: 'bo-dam-hang-hai-vhf-sea-40',
    category_id: 'cat_thao_03',
    price: 4500000,
    compare_price: 5200000,
    cost_price: 3500000,
    stock: 40,
    image: '/saas-ui/demos/sdvico/images/sea-40.jpg',
    badge: 'Kênh hàng hải quốc tế',
    brand: 'SDVICO',
    desc: 'Trang bị đầy đủ các kênh liên lạc hàng hải tiêu chuẩn quốc tế, công suất phát 5W/1W, khả năng lọc tiếng ồn gió biển và chống nước biển ăn mòn.'
  },
  {
    id: 'prod_thao_05',
    sku: 'SKU-SF-50',
    name: 'Phao vô tuyến chỉ báo sự cố hàng hải EPIRB SF-50 tích hợp GPS',
    slug: 'phao-vo-tuyen-epirb-sf-50',
    category_id: 'cat_thao_03',
    price: 12000000,
    compare_price: 13500000,
    cost_price: 9500000,
    stock: 20,
    image: '/saas-ui/demos/sdvico/images/sf-50.jpg',
    badge: 'Tự kích hoạt Cospas-Sarsat',
    brand: 'SDVICO',
    desc: 'Thiết bị phát tín hiệu cứu nạn khẩn cấp qua hệ thống vệ tinh quốc tế Cospas-Sarsat tần số 406MHz. Tự động kích hoạt khi chìm nước hoặc bật thủ công.'
  }
];

for (const p of products) {
  db.prepare(`
    INSERT INTO tenant_products (
      id, store_id, category_id, name, slug, brand, badge, desc, image, images_json,
      price, compare_price, stock, sku, variants_json, status, created_at, updated_at,
      cost_price, weighted_avg_cost
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '[]', ?, ?, ?, ?, '[]', 'active', ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      category_id = excluded.category_id,
      name = excluded.name,
      slug = excluded.slug,
      brand = excluded.brand,
      badge = excluded.badge,
      desc = excluded.desc,
      image = excluded.image,
      price = excluded.price,
      compare_price = excluded.compare_price,
      stock = excluded.stock,
      sku = excluded.sku,
      status = 'active',
      cost_price = excluded.cost_price,
      weighted_avg_cost = excluded.weighted_avg_cost,
      updated_at = excluded.updated_at
  `).run(
    p.id, storeId, p.category_id, p.name, p.slug, p.brand, p.badge, p.desc, p.image,
    p.price, p.compare_price, p.stock, p.sku, now, now, p.cost_price, p.cost_price
  );
}
console.log('3. tenant_products updated.');

// 4. Staging Studio Pages (to make Tenant Admin show 5/5 milestones completed & published)
const blocks = [
  {
    id: 'sdv_header',
    type: 'header',
    name: 'Header SDVICO – Thảo Rita',
    heading: 'SDVICO – Thảo Rita',
    subtitle: 'Thiết bị hàng hải & Kết nối vệ tinh cho đội tàu • Hotline: 0903 178 339 • Email: thao.rita@bestsell.vn',
    cta: 'Yêu cầu báo giá',
    bg: '#071426'
  },
  {
    id: 'sdv_hero',
    type: 'hero',
    name: 'Hero Banner Hàng Hải',
    badge: 'CHÍNH HÃNG THURAYA & VIETTEL',
    heading: 'SDVICO – Thảo Rita',
    subtitle: 'Giải pháp liên lạc vệ tinh và thiết bị giám sát hành trình VMS hàng đầu cho ngư dân và đội tàu biển. Hotline: 0903 178 339.',
    image: '/saas-ui/demos/sdvico/images/thuraya-mnb01.jpg',
    cta: 'Xem sản phẩm & Báo giá',
    cta2: 'Tư vấn kỹ thuật 24/7',
    bg: '#0b2545'
  },
  {
    id: 'sdv_features',
    type: 'features',
    name: 'Ưu điểm thiết bị hàng hải SDVICO',
    badge: 'TIÊU CHUẨN HÀNG HẢI QUỐC TẾ',
    heading: 'Trang thiết bị hàng hải tiêu chuẩn quốc tế',
    subtitle: 'Cung cấp và bảo hành chính hãng thiết bị viễn thông biển, cứu sinh hàng hải trên toàn quốc.',
    items: [
      { title: 'Đạt chuẩn Nghị định 26', desc: 'Thiết bị VMS Viettel S-Tracking truyền dữ liệu vị trí liên tục về Chi cục Thủy sản.' },
      { title: 'Vệ tinh phủ sóng toàn cầu', desc: 'Hệ thống Thuraya Marine Star đàm thoại thông suốt ngoài khơi xa không phụ thuộc sóng di động.' },
      { title: 'Chống nước biển khắc nghiệt', desc: 'Tiêu chuẩn IP67/IP55 chịu được sương muối, rung lắc và bão gió trên biển.' },
      { title: 'Hỗ trợ kỹ thuật tại bến', desc: 'Đội ngũ kỹ thuật hỗ trợ lắp đặt, bảo dưỡng trạm bờ tại Hải Phòng, Đà Nẵng, TP.HCM.' }
    ]
  },
  {
    id: 'sdv_products',
    type: 'ecommerce',
    name: 'Danh mục sản phẩm nổi bật',
    badge: 'DANH MỤC THIẾT BỊ HÀNG HẢI',
    heading: 'Sản phẩm & Trang thiết bị Hàng hải Chính hãng',
    subtitle: 'Thiết bị liên lạc vệ tinh, giám sát hành trình VMS và cứu sinh biển chuyên dụng.',
    items: [
      {
        title: 'Thuraya Marine Star MNB-01',
        price: '18.500.000 đ',
        meta: 'Thoại vệ tinh • Tích hợp GPS • Vùng biển quốc tế',
        tag: 'Bán chạy',
        image: '/saas-ui/demos/sdvico/images/thuraya-mnb01.jpg',
        cta: 'Xem chi tiết'
      },
      {
        title: 'VIETTEL S-Tracking VMS',
        price: '14.800.000 đ',
        meta: 'Chuẩn VMS NĐ 26 • Vệ tinh & 4G • Chống nước IP67',
        tag: 'Chuẩn VMS',
        image: '/saas-ui/demos/sdvico/images/viettel-s-tracking.jpg',
        cta: 'Xem chi tiết'
      },
      {
        title: 'Điện thoại vệ tinh Thuraya XT-Pro',
        price: '26.000.000 đ',
        meta: 'Kính Gorilla Glass • Chống nước IP55 • Pin 9h',
        tag: 'Cao cấp',
        image: '/saas-ui/demos/sdvico/images/thuraya-xt-pro.jpg',
        cta: 'Xem chi tiết'
      },
      {
        title: 'Bộ đàm hàng hải VHF SEA-40',
        price: '4.500.000 đ',
        meta: 'Kênh hàng hải quốc tế • Công suất 5W • Chống nước biển',
        tag: 'Thiết yếu',
        image: '/saas-ui/demos/sdvico/images/sea-40.jpg',
        cta: 'Xem chi tiết'
      },
      {
        title: 'Phao vô tuyến EPIRB SF-50',
        price: '12.000.000 đ',
        meta: 'Cứu nạn 406MHz • Cospas-Sarsat • Tự kích hoạt',
        tag: 'Cứu sinh',
        image: '/saas-ui/demos/sdvico/images/sf-50.jpg',
        cta: 'Xem chi tiết'
      }
    ]
  },
  {
    id: 'sdv_testimonials',
    type: 'testimonials',
    name: 'Đánh giá từ khách hàng & Thuyền trưởng',
    badge: 'CẢM NHẬN THỰC TẾ',
    heading: 'Đánh giá từ Chủ tàu & Thuyền trưởng',
    subtitle: 'Sự tin cậy và an tâm của bà con ngư dân cùng đội tàu vận tải trên mọi hải trình xa bờ.',
    reviews: [
      {
        author: 'Thuyền trưởng Nguyễn Văn Hải',
        role: 'Đội tàu đánh bắt xa bờ Bạch Long Vĩ',
        text: 'Thiết bị Thuraya Marine Star MNB-01 gắn trên tàu liên lạc rất trong và ổn định, ra ngoài khơi 150 hải lý vẫn gọi về gia đình và trạm bờ rõ mồn một. Rất yên tâm khi đi biển mùa gió chướng.'
      },
      {
        author: 'Ông Trần Quốc Dũng',
        role: 'Chủ hợp tác xã khai thác thủy sản Kiên Giang',
        text: 'Đã trang bị thiết bị GSHT VIETTEL S-Tracking cho 12 tàu đánh bắt cá. Thiết bị đạt chuẩn kiểm tra của Chi cục Thủy sản, tín hiệu báo vị trí đều đặn, không bị đứt quãng.'
      },
      {
        author: 'Kỹ sư Lê Minh Trí',
        role: 'Công ty vận tải biển Cửu Long',
        text: 'Thảo Rita và đội ngũ SDVICO tư vấn rất tận tình, bàn giao thiết bị bộ đàm VHF và phao EPIRB SF-50 có đầy đủ chứng chỉ kiểm định hàng hải. Dịch vụ bảo hành chu đáo.'
      }
    ]
  },
  {
    id: 'sdv_footer',
    type: 'footer',
    name: 'Footer SDVICO – Thảo Rita',
    heading: 'SDVICO – THẢO RITA',
    subtitle: 'Trạm dịch vụ kỹ thuật thiết bị viễn thông hàng hải • Hotline: 0903 178 339 • Email: thao.rita@bestsell.vn • Địa chỉ: Hải Phòng & TP. Hồ Chí Minh.',
    bg: '#071426'
  }
];
const blocksJson = JSON.stringify(blocks);

for (const rev of ['published', 'draft']) {
  db.prepare(`
    INSERT INTO staging_studio_pages (
      store_id, page_key, revision_kind, blocks_json, updated_at
    ) VALUES (?, 'home', ?, ?, ?)
    ON CONFLICT(store_id, page_key, revision_kind) DO UPDATE SET
      blocks_json = excluded.blocks_json,
      updated_at = excluded.updated_at
  `).run(storeId, rev, blocksJson, now);
}
console.log('4. staging_studio_pages published row created for home.');

console.log('Setup finished successfully!');
