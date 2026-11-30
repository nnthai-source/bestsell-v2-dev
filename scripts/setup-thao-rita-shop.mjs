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
  { id: 'cat_thao_01', name: 'Thiết bị liên lạc vệ tinh', icon: 'fa-satellite-dish', display_order: 1 },
  { id: 'cat_thao_02', name: 'Thiết bị giám sát tàu cá (VMS)', icon: 'fa-ship', display_order: 2 },
  { id: 'cat_thao_03', name: 'Bộ đàm & Cứu sinh hàng hải', icon: 'fa-walkie-talkie', display_order: 3 }
];

for (const c of categories) {
  db.prepare(`
    INSERT INTO tenant_categories (id, store_id, name, icon, display_order, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 'active', ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      icon = excluded.icon,
      display_order = excluded.display_order,
      status = 'active',
      updated_at = excluded.updated_at
  `).run(c.id, storeId, c.name, c.icon, c.display_order, now, now);
}
console.log('2. tenant_categories updated.');

// 3. Products
const products = [
  {
    id: 'prod_thao_01',
    sku: 'SKU-THU-MNB01',
    name: 'Thuraya Marine Star MNB-01 – Thiết bị liên lạc vệ tinh hàng hải',
    category_id: 'cat_thao_01',
    price: 18500000,
    compare_at_price: 20000000,
    cost_price: 15000000,
    inventory: 25,
    image_url: '/saas-ui/demos/sdvico/images/thuraya-mnb01.jpg',
    badge: 'Chính hãng SDVICO',
    brand: 'Thuraya',
    description: 'Thiết bị liên lạc vệ tinh chuyên dụng cho tàu thuyền và ngành hàng hải, duy trì thoại ổn định và đồng bộ vị trí GPS ngoài khơi. Phù hợp cho đội tàu khai thác xa bờ.'
  },
  {
    id: 'prod_thao_02',
    sku: 'SKU-VTL-STRACK',
    name: 'Thiết bị GSHT tàu cá VIETTEL S-Tracking (Chuẩn VMS Nghị định 26)',
    category_id: 'cat_thao_02',
    price: 14800000,
    compare_at_price: 16000000,
    cost_price: 12000000,
    inventory: 30,
    image_url: '/saas-ui/demos/sdvico/images/viettel-s-tracking.jpg',
    badge: 'Đạt chuẩn VMS Chi cục Thủy sản',
    brand: 'Viettel',
    description: 'Định vị GPS chính xác cao, tự động truyền dữ liệu qua mạng di động ven bờ và vệ tinh ngoài khơi, đạt chuẩn chống nước IP67. Hỗ trợ cảnh báo ranh giới vùng biển.'
  },
  {
    id: 'prod_thao_03',
    sku: 'SKU-THU-XTPRO',
    name: 'Điện thoại vệ tinh Thuraya XT-Pro cao cấp chống nước IP55',
    category_id: 'cat_thao_01',
    price: 26000000,
    compare_at_price: 28500000,
    cost_price: 22000000,
    inventory: 15,
    image_url: '/saas-ui/demos/sdvico/images/thuraya-xt-pro.jpg',
    badge: 'Kính Gorilla Glass • Pin 9h',
    brand: 'Thuraya',
    description: 'Điện thoại vệ tinh cầm tay chuyên dụng với kính cường lực Gorilla Glass, định vị GPS, BeiDou, Glonass. Pin đàm thoại liên tục lên tới 9 giờ.'
  },
  {
    id: 'prod_thao_04',
    sku: 'SKU-SEA-40',
    name: 'Bộ đàm hàng hải VHF SEA-40 công suất cao chống nước biển',
    category_id: 'cat_thao_03',
    price: 4500000,
    compare_at_price: 5200000,
    cost_price: 3500000,
    inventory: 40,
    image_url: '/saas-ui/demos/sdvico/images/sea-40.jpg',
    badge: 'Kênh hàng hải quốc tế',
    brand: 'SDVICO',
    description: 'Trang bị đầy đủ các kênh liên lạc hàng hải tiêu chuẩn quốc tế, công suất phát 5W/1W, khả năng lọc tiếng ồn gió biển và chống nước biển ăn mòn.'
  },
  {
    id: 'prod_thao_05',
    sku: 'SKU-SF-50',
    name: 'Phao vô tuyến chỉ báo sự cố hàng hải EPIRB SF-50 tích hợp GPS',
    category_id: 'cat_thao_03',
    price: 12000000,
    compare_at_price: 13500000,
    cost_price: 9500000,
    inventory: 20,
    image_url: '/saas-ui/demos/sdvico/images/sf-50.jpg',
    badge: 'Tự kích hoạt Cospas-Sarsat',
    brand: 'SDVICO',
    description: 'Thiết bị phát tín hiệu cứu nạn khẩn cấp qua hệ thống vệ tinh quốc tế Cospas-Sarsat tần số 406MHz. Tự động kích hoạt khi chìm nước hoặc bật thủ công.'
  }
];

for (const p of products) {
  db.prepare(`
    INSERT INTO tenant_products (
      id, store_id, category_id, sku, name, brand, description, price, compare_at_price,
      cost_price, weighted_avg_cost, inventory, image_url, badge, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      category_id = excluded.category_id,
      sku = excluded.sku,
      name = excluded.name,
      brand = excluded.brand,
      description = excluded.description,
      price = excluded.price,
      compare_at_price = excluded.compare_at_price,
      cost_price = excluded.cost_price,
      inventory = excluded.inventory,
      image_url = excluded.image_url,
      badge = excluded.badge,
      status = 'active',
      updated_at = excluded.updated_at
  `).run(
    p.id, storeId, p.category_id, p.sku, p.name, p.brand, p.description,
    p.price, p.compare_at_price, p.cost_price, p.cost_price, p.inventory,
    p.image_url, p.badge, now, now
  );
}
console.log('3. tenant_products updated.');

// 4. Staging Studio Pages (to make Tenant Admin show 5/5 milestones completed & published)
const blocks = [
  {
    type: 'header',
    heading: 'SDVICO – Thảo Rita',
    subtitle: 'Thiết bị hàng hải & Kết nối vệ tinh cho đội tàu',
    contact: '0903 178 339'
  },
  {
    type: 'hero',
    heading: 'SDVICO – Thảo Rita',
    subtitle: 'Giải pháp liên lạc vệ tinh và thiết bị giám sát hành trình VMS hàng đầu cho ngư dân và đội tàu vận tải biển.',
    image: '/saas-ui/demos/sdvico/images/thuraya-mnb01.jpg',
    bg: '#0b2545',
    contact: '0903 178 339 • thao.rita@bestsell.vn'
  },
  {
    type: 'features',
    heading: 'Trang thiết bị hàng hải tiêu chuẩn quốc tế',
    subtitle: 'Cung cấp và bảo hành chính hãng thiết bị viễn thông biển, cứu sinh hàng hải.'
  }
];
const blocksJson = JSON.stringify(blocks);

for (const rev of ['published', 'draft']) {
  db.prepare(`
    INSERT INTO staging_studio_pages (
      page_id, store_id, page_key, revision_kind, blocks_json, created_at, updated_at
    ) VALUES (?, ?, 'home', ?, ?, ?, ?)
    ON CONFLICT(page_id) DO UPDATE SET
      blocks_json = excluded.blocks_json,
      updated_at = excluded.updated_at
  `).run(`page_${storeId}_home_${rev}`, storeId, rev, blocksJson, now, now);
}
console.log('4. staging_studio_pages published row created for home.');

console.log('Setup finished successfully!');
