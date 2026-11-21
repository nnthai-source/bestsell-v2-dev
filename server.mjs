import { createServer } from 'node:http';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const uiDirectory = fileURLToPath(new URL('./saas-ui/', import.meta.url));
const prototypeDirectory = fileURLToPath(new URL('./prototype/', import.meta.url));
const designRecord = new URL('./docs/DESIGN_APPROVAL_RECORD.md', import.meta.url);
const dataDirectory = fileURLToPath(new URL('./.bestsell-data/', import.meta.url));
const port = Number(process.env.PORT || 8090);
const pageLabels = new Map([
    ['home', 'Trang chủ'], ['products', 'Sản phẩm'], ['about', 'Giới thiệu'],
    ['landing', 'Ưu đãi'], ['contact', 'Liên hệ']
]);
const mimeTypes = {
    '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
    '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
    '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
    '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf'
};

function escapeHtml(value) {
    return value.replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
}

function validateBlocks(blocks) {
    const textFields = ['type', 'name', 'heading', 'subtitle', 'cta'];
    if (!Array.isArray(blocks) || blocks.length > 200) return false;
    const ids = new Set();
    for (const block of blocks) {
        if (!block || typeof block.id !== 'string' || !/^[\w-]{1,80}$/.test(block.id) ||
            ids.has(block.id) || typeof block.bg !== 'string' || !/^#[a-f0-9]{6}$/i.test(block.bg) ||
            typeof block.pad !== 'string' || !/^\d{1,3}px$/.test(block.pad) ||
            !textFields.every(field => typeof block[field] === 'string' && block[field].length <= 5000)) {
            return false;
        }
        ids.add(block.id);
    }
    return true;
}

function renderPage(blocks, activePage, publishedFiles) {
    const links = [];
    for (const [key, label] of pageLabels) {
        if (key === activePage || publishedFiles.has(key + '-published.json')) {
            const active = key === activePage ? ' aria-current="page"' : '';
            links.push('<a href="/sites/' + key + '"' + active + '>' + label + '</a>');
        }
    }
    const navigation = links.length > 1
        ? '<nav class="content" aria-label="Điều hướng website">' + links.join('') + '</nav>'
        : '';
    const heroIndex = blocks.findIndex(block => block.type === 'hero');
    const mainHeading = heroIndex === -1 ? 0 : heroIndex;
    const title = blocks[mainHeading]?.heading || 'BestSell';
    const sections = blocks.map((block, index) => {
        const dark = block.bg.toLowerCase() === '#09090b';
        const compactHeader = navigation && block.type === 'header';
        const heading = index === mainHeading ? 'h1' : compactHeader ? 'p' : 'h2';
        return `<section style="background:${block.bg};color:${dark ? '#fff' : '#09090b'};padding-block:${block.pad}">
            <div class="content">
                <${heading}>${escapeHtml(block.heading)}</${heading}>
                ${!compactHeader && block.subtitle ? `<p>${escapeHtml(block.subtitle)}</p>` : ''}
                ${!compactHeader && block.cta ? `<p class="cta-label">${escapeHtml(block.cta)}</p>` : ''}
            </div>
        </section>`;
    }).join('');
    return `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title><style>
*{box-sizing:border-box}body{margin:0;font:1rem/1.55 system-ui,sans-serif}section{border-bottom:1px solid #e2e8f0}
.content{max-width:72rem;margin:auto;padding-inline:clamp(1rem,5vw,3rem);overflow-wrap:anywhere}
h1,h2,p{margin:0 0 .65rem}h1{font-size:clamp(1.8rem,4vw,3rem)}
nav{display:flex;flex-wrap:wrap;gap:.25rem 1rem;padding-block:.75rem;border-bottom:1px solid #e2e8f0}
nav a{display:inline-flex;align-items:center;min-height:44px;color:#1d4ed8;padding:.35rem .25rem}nav a[aria-current=page]{color:#09090b;font-weight:700;text-decoration:none}
.cta-label{font-weight:600}
</style></head><body>${navigation}<main>${sections}</main></body></html>`;
}

function send(response, status, type, body) {
    response.writeHead(status, {
        'Content-Type': type,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
    });
    response.end(response.req.method === 'HEAD' ? undefined : body);
}

function sendSiteNotFound(response) {
    send(response, 404, 'text/html; charset=utf-8', `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Không tìm thấy trang | BestSell</title></head>
<body><main><h1>Trang này chưa được xuất bản</h1><p>Hãy kiểm tra lại đường dẫn.</p>
<a href="/saas-ui/">Về trang chủ BestSell</a></main></body></html>`);
}

function json(response, status, data) {
    send(response, status, 'application/json; charset=utf-8', JSON.stringify(data));
}

async function handle(request, response) {
    const localOrigin = `http://127.0.0.1:${port}`;
    const localhostOrigin = `http://localhost:${port}`;
    if (![localOrigin, localhostOrigin].includes(`http://${request.headers.host}`)) {
        return json(response, 403, { error: 'Địa chỉ máy chủ không hợp lệ.' });
    }
    const pathname = decodeURIComponent(new URL(request.url, localOrigin).pathname);
    const reading = request.method === 'GET' || request.method === 'HEAD';
    const api = /^\/api\/studio\/(draft|published)\/([a-z]+)$/.exec(pathname);
    const published = /^\/sites\/([a-z]+)$/.exec(pathname);
    const page = api?.[2] || published?.[1];
    if (pageLabels.has(page)) {
        const filename = resolve(dataDirectory, `${page}-${api?.[1] || 'published'}.json`);
        if (reading) {
            let blocks;
            try {
                blocks = JSON.parse(await readFile(filename, 'utf8'));
            } catch (error) {
                if (published && error.code === 'ENOENT') return sendSiteNotFound(response);
                throw error;
            }
            if (published) {
                const entries = await readdir(dataDirectory, { withFileTypes: true });
                const publishedFiles = new Set(entries.filter(entry => entry.isFile()).map(entry => entry.name));
                return send(response, 200, 'text/html; charset=utf-8', renderPage(blocks, page, publishedFiles));
            }
            return json(response, 200, { blocks });
        }
        if (api && request.method === 'PUT') {
            if (![localOrigin, localhostOrigin].includes(request.headers.origin) ||
                request.headers['sec-fetch-site'] === 'cross-site' ||
                request.headers['content-type']?.split(';')[0] !== 'application/json') {
                return json(response, 403, { error: 'Yêu cầu phải đến từ Website Builder trên máy này.' });
            }
            let size = 0;
            const chunks = [];
            for await (const chunk of request) {
                size += chunk.length;
                if (size > 2 * 1024 * 1024) {
                    return json(response, 413, { error: 'Nội dung trang quá lớn.' });
                }
                chunks.push(chunk);
            }
            let blocks;
            try {
                blocks = JSON.parse(Buffer.concat(chunks).toString('utf8'))?.blocks;
            } catch {
                return json(response, 400, { error: 'Dữ liệu JSON không hợp lệ.' });
            }
            if (!validateBlocks(blocks) || (api[1] === 'published' && !blocks.length)) {
                return json(response, 400, { error: 'Các khối nội dung không hợp lệ hoặc trang xuất bản đang trống.' });
            }
            await mkdir(dataDirectory, { recursive: true });
            const temporary = `${filename}.${randomUUID()}.tmp`;
            try {
                await writeFile(temporary, JSON.stringify(blocks), { flag: 'wx' });
                await rename(temporary, filename);
            } finally {
                await rm(temporary, { force: true });
            }
            return json(response, 200, api[1] === 'published' ? { url: `/sites/${page}` } : { saved: true });
        }
        return json(response, 405, { error: 'Phương thức không được hỗ trợ.' });
    }

    if (reading && pathname.startsWith('/sites/')) return sendSiteNotFound(response);
    if (!reading) return json(response, 405, { error: 'Phương thức không được hỗ trợ.' });
    if (pathname === '/saas-ui' || pathname === '/prototype') {
        response.writeHead(308, { Location: pathname + '/' });
        return response.end();
    }
    if (pathname === '/docs/DESIGN_APPROVAL_RECORD.md') {
        return send(response, 200, 'text/plain; charset=utf-8', await readFile(designRecord));
    }
    const legacy = pathname.startsWith('/prototype/');
    const directory = legacy ? prototypeDirectory : uiDirectory;
    const relative = (legacy ? pathname.slice('/prototype/'.length) : pathname
        .replace(/^\/saas-ui(?=\/|$)/, '')).replace(/^\/+/, '');
    const filename = resolve(directory, relative.endsWith('/') || !relative ? relative + 'index.html' : relative);
    const type = mimeTypes[extname(filename).toLowerCase()];
    if (filename.startsWith(resolve(directory) + sep) && type) {
        return send(response, 200, type, await readFile(filename));
    }
    return json(response, 404, { error: 'Không tìm thấy nội dung.' });
}

createServer((request, response) => {
    handle(request, response).catch(error => {
        if (response.headersSent) return response.destroy();
        if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
            return json(response, 404, { error: 'Chưa có nội dung ở địa chỉ này.' });
        }
        if (error instanceof URIError) return json(response, 400, { error: 'Địa chỉ không hợp lệ.' });
        console.error(error);
        return json(response, 500, { error: 'Máy chủ không thể xử lý yêu cầu.' });
    });
}).listen(port, '127.0.0.1', () => {
    console.log(`BestSell: http://127.0.0.1:${port}/saas-ui/`);
});
