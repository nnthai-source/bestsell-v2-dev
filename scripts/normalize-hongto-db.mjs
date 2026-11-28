import { DatabaseSync } from 'node:sqlite';
import { existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const ROOT = resolve(process.argv[2] || process.cwd());
const DB_PATH = resolve(process.env.BESTSELL_DB_PATH || join(ROOT, '.bestsell-data', 'bestsell.sqlite'));

if (!existsSync(DB_PATH)) {
    console.error('Database does not exist at:', DB_PATH);
    process.exit(1);
}

const db = new DatabaseSync(DB_PATH);
const now = new Date().toISOString();

const products = [
    {
        id: 'PRD-HT-01',
        category_id: 'cat-nuoc-hoa',
        name: 'Lancôme Trésor Eau de Parfum',
        slug: 'lancome-tresor-eau-de-parfum',
        brand: 'Lancôme',
        badge: 'Bán chạy nhất',
        desc: 'Lancôme Trésor mang nét nữ tính, lãng mạn và ấm áp. Chai thủy tinh với những đường cắt xếp tầng làm nổi bật sắc hổ phách của nước hoa, tạo vẻ sang trọng ngay khi mở hộp.\n\nMột món quà Tết tinh tế dành tặng mẹ, người thương hay người phụ nữ bạn trân quý, thay lời chúc một năm mới rạng rỡ và ngập tràn niềm vui.',
        image: '/saas-ui/assets/images/shophongto/lancome-tresor.png',
        price: 1000000,
        stock: 28,
        sku: 'SKU-LANCOME-TRE'
    },
    {
        id: 'PRD-HT-02',
        category_id: 'cat-nuoc-hoa',
        name: 'Elizabeth Arden White Tea',
        slug: 'elizabeth-arden-white-tea',
        brand: 'Elizabeth Arden',
        badge: 'Hương thanh lịch',
        desc: 'Hương thanh nhẹ, tươi mát thanh lịch cho ngày đi làm, gặp gỡ đối tác và hẹn hò.',
        image: '/saas-ui/assets/images/shophongto/elizabeth-arden-white-tea.png',
        price: 950000,
        stock: 42,
        sku: 'SKU-EA-WHITE-TEA'
    },
    {
        id: 'PRD-HT-04',
        category_id: 'cat-hop-qua-tet',
        name: 'Hộp quà Tết yến sào – Trao lời chúc an khang',
        slug: 'hop-qua-tet-yen-sao-trao-loi-chuc-an-khang',
        brand: 'Hồng Tỏ Khởi Sắc',
        badge: 'Thanh tao',
        desc: 'Hộp quà sắc đỏ trang nhã, bên trong là tổ yến được xếp ngay ngắn, có thể nhìn rõ từng sợi qua nắp trong suốt. Bộ quà có đủ yến sào, táo đỏ và đường phèn, tiện để chưng hoặc nấu tại nhà.\n\nMón quà chỉn chu dành tặng ông bà, cha mẹ, khách hàng và đối tác, thay lời tri ân và lời chúc năm mới dồi dào sức khỏe, sum vầy.',
        image: '/saas-ui/assets/images/shophongto/hop-qua-tet-yen-sao-do-anh-kim.png',
        price: 1000000,
        stock: 18,
        sku: 'SKU-TET-YEN-DO'
    },
    {
        id: 'PRD-HT-05',
        category_id: 'cat-hop-qua-tet',
        name: 'Hộp quà Tết tròn hoa đỏ',
        slug: 'hop-qua-tet-tron-hoa-do',
        brand: 'Hồng Tỏ Khởi Sắc',
        badge: 'May mắn',
        desc: 'Hoa đỏ nền đỏ trầm, điểm chữ vàng và quai tre rực rỡ, mang sắc xuân rộn ràng vào nhà.',
        image: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-do.png',
        price: 1000000,
        stock: 20,
        sku: 'SKU-TET-HOA-DO'
    }
];

const upsertStmt = db.prepare(`
    INSERT INTO tenant_products (
        id, store_id, category_id, name, slug, brand, badge, desc, image, images_json,
        price, compare_price, stock, sku, variants_json, status, created_at, updated_at
    ) VALUES (
        ?, 'shophongto', ?, ?, ?, ?, ?, ?, ?, ?,
        ?, 0, ?, ?, ?, 'active', ?, ?
    )
    ON CONFLICT (id) DO UPDATE SET
        category_id = excluded.category_id,
        name = excluded.name,
        slug = excluded.slug,
        brand = excluded.brand,
        badge = excluded.badge,
        desc = excluded.desc,
        image = excluded.image,
        images_json = excluded.images_json,
        price = excluded.price,
        stock = excluded.stock,
        sku = excluded.sku,
        variants_json = excluded.variants_json,
        updated_at = excluded.updated_at
`);

for (const p of products) {
    const varJson = JSON.stringify([{ sku: p.sku, label: 'Tiêu chuẩn', price: p.price, stock: p.stock }]);
    const imgJson = JSON.stringify([p.image]);
    const res = upsertStmt.run(
        p.id, p.category_id, p.name, p.slug, p.brand, p.badge, p.desc, p.image, imgJson,
        p.price, p.stock, p.sku, varJson, now, now
    );
    console.log(`Normalized product ${p.id} (${p.name}): changes = ${res.changes}`);
}

console.log('All 4 Shop Hong To products successfully normalized in database!');
