import { DatabaseSync } from 'node:sqlite';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';

const ROOT = resolve(process.argv[2] || process.cwd());
const DB_PATH = resolve(process.env.BESTSELL_DB_PATH || join(ROOT, '.bestsell-data', 'bestsell.sqlite'));

if (!existsSync(DB_PATH)) {
    console.error('Database does not exist at:', DB_PATH);
    process.exit(1);
}

const db = new DatabaseSync(DB_PATH);
const imgDir = join(ROOT, 'saas-ui', 'assets', 'images', 'shophongto');

const mappings = [
    {
        title: 'Lancôme Trésor Eau de Parfum',
        file: 'lancome-tresor.png'
    },
    {
        title: 'Elizabeth Arden White Tea',
        file: 'elizabeth-arden-white-tea.png'
    },
    {
        title: 'Hộp quà Tết tròn hoa đỏ',
        file: 'hop-qua-tet-tron-hoa-do.png'
    },
    {
        title: 'Hộp quà Tết tròn hoa xanh',
        file: 'hop-qua-tet-tron-hoa-xanh.png'
    },
    {
        title: 'Hộp quà Tết yến sào đỏ ánh kim',
        file: 'hop-qua-tet-yen-sao-do-anh-kim.png'
    },
    {
        title: 'Bộ sưu tập Quà Tết Sum Vầy 2026',
        file: 'bo-suu-tap-qua-tet-2026.png'
    }
];

const updateStmt = db.prepare(`
    UPDATE media_assets 
    SET data_base64 = ?, size_bytes = ?
    WHERE tenant_id = 'shophongto' AND title = ?
`);

for (const m of mappings) {
    const fullPath = join(imgDir, m.file);
    if (!existsSync(fullPath)) {
        console.warn('File not found:', fullPath);
        continue;
    }
    const buf = readFileSync(fullPath);
    const b64 = buf.toString('base64');
    const size = Math.min(buf.length, 3145720);
    const res = updateStmt.run(b64, size, m.title);
    console.log(`Updated media_assets for "${m.title}" with file "${m.file}" (${size} bytes) -> changes:`, res.changes);
}

console.log('Finished syncing media_assets!');
