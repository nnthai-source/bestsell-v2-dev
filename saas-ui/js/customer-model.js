(function (root) {
    'use strict';
    const seedNames = /^(The Solaris Residences|Emerald River Township|Golden Gate Boulevard|Azure Bay Coastal Villas|Mộc Vị Farm.*|AuraSleep.*|Thương hiệu khởi tạo bởi AI|Dự án BĐS mới)$/i;
    const placeholder = /khởi tạo bởi AI|theo prompt|điểm khác biệt theo ngành|thông tin kết nối trực tiếp|tiêu đề mẫu|thương hiệu của bạn/i;
    function clean(value) {
        if (Array.isArray(value)) return value.map(clean);
        if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().filter(k => value[k] !== '' && value[k] !== undefined && !['updatedAt', 'publishedAt', 'completionPercent'].includes(k)).map(k => [k, clean(value[k])]));
        return value;
    }
    function fingerprint(value) {
        const text = JSON.stringify(clean(value)) || '';
        let hash = 2166136261;
        for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
        return (hash >>> 0).toString(16);
    }
    function blueprint(content) {
        if (Array.isArray(content)) {
            const header = content.find(b => b.type === 'header') || {};
            const hero = content.find(b => b.type === 'hero') || {};
            const text = content.map(b => [b.heading, b.subtitle].join(' ')).join(' ');
            const name = String(header.heading || hero.heading || '').trim();
            return { name, description: hero.subtitle || '', image: hero.image || '', color: hero.bg || '#e8f2eb', contact: text.match(/(?:\+84|0)\d[\d .-]{7,14}|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0] || '',
                checks: [!!name && !seedNames.test(name) && !placeholder.test(name), content.some(b => b.type !== 'header' && b.heading && b.subtitle && !placeholder.test(b.heading + ' ' + b.subtitle)), /(?:\+84|0)\d[\d .-]{7,14}|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text)] };
        }
        const p = content || {};
        return { name: p.projectName || '', description: p.hero?.subtitle || p.tagline || '', image: p.hero?.coverImage || p.hero?.image || p.seo?.ogImage || '', color: '#e8f2eb', contact: p.contact?.hotlineDisplay || p.contact?.hotline || p.contact?.email || '',
            checks: [!!p.projectName && !seedNames.test(p.projectName), !!(p.hero?.title && (p.hero?.subtitle || p.tagline)), !!(p.contact?.hotline || p.contact?.email || p.contact?.zalo)] };
    }
    function progress({ authenticated, content, selected, saved, preview, published }) {
        saved = !!authenticated && !!saved; preview = !!authenticated && !!preview; published = !!authenticated && !!published;
        const info = blueprint(content);
        const checks = [
            { label: 'Tên thương hiệu của bạn', done: info.checks[0] },
            { label: 'Nội dung giới thiệu chính', done: info.checks[1] },
            { label: 'Thông tin để khách liên hệ', done: info.checks[2] },
            { label: 'Bản nháp đã lưu trên máy chủ', done: !!saved },
            { label: published && !preview ? 'Đã có bản xuất bản để kiểm tra' : 'Đã mở xem thử nội dung này trên thiết bị', done: !!(preview || published) },
            { label: 'Xuất bản để có đường link chia sẻ', done: !!published }
        ];
        const configured = info.checks.every(Boolean);
        const done = [!!authenticated, !!selected, configured && !!(saved || published), !!(preview || published), !!published];
        const current = !authenticated ? 0 : !selected ? 1 : !configured ? 2 : published ? 5 : !saved ? 2 : !preview ? 3 : 4;
        const action = current === 0 ? 'account' : current === 1 ? 'choose' : current === 2 ? (configured ? 'save' : 'edit') : current === 3 ? 'preview' : current === 4 ? 'publish' : 'public';
        return { info, checks, done, current, action, remaining: checks.filter(c => !c.done).length };
    }
    function periodStart(period, now = Date.now()) {
        if (period === 'all') return -Infinity;
        const vietnamDate = new Date(now + 7 * 3600000);
        const midnight = Date.UTC(vietnamDate.getUTCFullYear(), vietnamDate.getUTCMonth(), vietnamDate.getUTCDate()) - 7 * 3600000;
        return midnight - (period === '30' ? 29 : period === '7' ? 6 : 0) * 86400000;
    }
    function orderStats(orders, period, now = Date.now()) {
        const start = periodStart(period, now);
        const rows = orders.filter(o => { const t = Date.parse(o.createdAt); return Number.isFinite(t) && t >= start && t <= now; });
        return { count: rows.length, pending: orders.filter(o => ['NEW_TEST_ORDER', 'NEW', 'PENDING'].includes(String(o.status).toUpperCase())).length,
            completed: rows.filter(o => String(o.status).toUpperCase() === 'COMPLETED').length,
            value: rows.filter(o => String(o.status).toUpperCase() === 'COMPLETED').reduce((n, o) => n + Math.max(0, Number(o.totalVnd) || 0), 0) };
    }
    root.BestSellCustomerModel = { clean, fingerprint, blueprint, progress, orderStats, periodStart };
})(typeof window !== 'undefined' ? window : globalThis);
