(function () {
    'use strict';
    const M = window.BestSellCustomerModel;
    const labels = ['Tài khoản', 'Chọn giao diện', 'Dựng website', 'Xem thử', 'Lên mạng'];
    const explanations = [
        'Đăng nhập để lưu website và xem đúng dữ liệu của bạn.',
        'Chọn giao diện phù hợp với sản phẩm, dịch vụ hoặc dự án.',
        'Thêm tên thương hiệu, nội dung chính và liên hệ; lưu bản nháp trên máy chủ.',
        'Mở xem thử và kiểm tra nội dung, hình ảnh, nút liên hệ. Ghi nhận này chỉ nằm trên thiết bị.',
        'Xuất bản để có đường link chia sẻ. Tên miền riêng là lựa chọn thêm, không bắt buộc.'
    ];
    const paths = [
        'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-2a8 8 0 0 1 16 0v2',
        'M3 4h18v16H3zM3 9h18M8 9v11M6 6h.01M9 6h.01',
        'M3 10l9-7 9 7v11H3zM9 21v-8h6v8',
        'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
        'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18'
    ];
    const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    function link(text, href, cls = 'btn btn-secondary btn-sm') {
        const a = node('a', cls, text); a.href = href; return a;
    }
    function icon(index) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS(svg.namespaceURI, 'path');
        path.setAttribute('d', paths[index]); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '1.6'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
        svg.append(path); return svg;
    }
    function imageUrl(value) {
        if (!value) return null;
        try {
            const base = new URL('/saas-ui/', location.origin);
            const u = new URL(value, base);
            return ['http:', 'https:'].includes(u.protocol) ? u.href : null;
        } catch { return null; }
    }
    function preview(content, caption) {
        const info = M.blueprint(content);
        const wrap = node('div'); const frame = node('div', 'co-preview');
        const bar = node('div', 'co-browser');
        for (let i = 0; i < 3; i++) bar.append(node('i', 'co-dot'));
        bar.append(node('span', '', 'Website của bạn'));
        const body = node('div', 'co-mini');
        const src = imageUrl(info.image);
        if (src) {
            const img = node('img'); img.src = src; img.alt = 'Ảnh bìa từ nội dung website'; img.loading = 'lazy';
            img.addEventListener('error', () => img.replaceWith(node('div', 'co-placeholder', 'Ảnh bìa chưa tải được. Hãy kiểm tra trong trình chỉnh sửa.')));
            body.append(img);
        } else body.append(node('div', 'co-placeholder', 'Ảnh và nội dung của bạn sẽ xuất hiện tại đây'));
        body.append(node('h4', '', info.name || 'Tên thương hiệu của bạn'), node('p', '', info.description || 'Bắt đầu bằng một giao diện bạn thích.'), node('p', '', info.contact || 'Thêm thông tin liên hệ'));
        frame.append(bar, body); wrap.append(frame, node('p', 'co-preview-note', caption + ' · Minh họa từ dữ liệu, không phải ảnh chụp toàn trang.'));
        return wrap;
    }
    function storageKey(scope) { return 'bestsell-preview-v2:' + scope; }
    function readPreview(scope, content) {
        if (!scope) return false;
        try { return localStorage.getItem(storageKey(scope)) === M.fingerprint(content); } catch { return false; }
    }
    function rememberPreview(scope, content) {
        if (!scope) return;
        try { localStorage.setItem(storageKey(scope), M.fingerprint(content)); } catch {}
    }
    function drawPath(host, options) {
        const { state, content, onAction, compact, scope, notice, showPreview = true, actionLabels = {} } = options;
        let selected = Math.min(state.current, 4);
        let open = !compact;
        try { const stored = localStorage.getItem('bestsell-map-open:' + scope); if (stored !== null) open = stored === 'true'; } catch {}
        host.replaceChildren(); host.className = 'co-path';
        const details = node('details'); details.open = open;
        const summary = node('summary'); summary.append(node('strong', '', 'Website của bạn đang thành hình'), node('small', '', state.current === 5 ? 'Đã có link xuất bản' : 'Đang ở trạm: ' + labels[selected]));
        details.append(summary);
        details.addEventListener('toggle', () => { if (scope) try { localStorage.setItem('bestsell-map-open:' + scope, String(details.open)); } catch {} });
        const body = node('div', 'co-path-body'); const main = node('div');
        const road = node('nav', 'co-road'); road.setAttribute('aria-label', 'Bản đồ từ đăng ký đến website lên mạng');
        const callout = node('div', 'co-path-callout');
        function explain(index) {
            selected = index;
            road.querySelectorAll('button').forEach((button, i) => {button.setAttribute('aria-pressed',String(i===index));button.parentElement.dataset.selected=String(i===index);});
            callout.replaceChildren(node('h4', '', labels[index]), node('p', '', explanations[index]));
            if (index === 2) {
                const missing = state.checks.slice(0,3).filter(check => !check.done);
                if (missing.length === 1) callout.querySelector('p').textContent = 'Website gần sẵn sàng — bổ sung: ' + missing[0].label.toLowerCase() + '.';
            }
            const isCurrent = index === Math.min(state.current, 4);
            const action = isCurrent ? state.action : ['account', 'choose', 'edit', 'preview', 'public'][index];
            const button = node('button', 'btn btn-primary btn-sm co-primary', actionLabels[action] || (action === 'public' ? 'Mở trang đã xuất bản' : action === 'save' ? 'Lưu bản nháp' : action === 'publish' ? 'Xuất bản website' : 'Tiếp tục'));
            button.type = 'button';
            button.addEventListener('click', async () => { button.disabled = true; try { await onAction(action); } catch { callout.append(node('p', 'co-error', 'Chưa thực hiện được. Hãy thử lại.')); } finally { button.disabled = false; } });
            if (action !== 'public' || state.done[4]) callout.append(button);
            else callout.append(node('p', 'co-muted', 'Website chưa có bản xuất bản được xác minh.'));
            if (index === 2) {
                const checklist = node('div', 'co-checks'); const list = node('ul');
                state.checks.slice(0, 4).forEach(c => list.append(node('li', '', (c.done ? '✓ ' : '○ ') + c.label)));
                checklist.append(list); callout.append(checklist);
            }
        }
        labels.forEach((label, i) => {
            const stop = node('div', 'co-station'); stop.dataset.done = state.done[i];
            if (i === state.current) stop.setAttribute('aria-current', 'step');
            const button = node('button', 'co-stop'); button.type = 'button';
            button.setAttribute('aria-label', label + ': ' + (state.done[i] ? 'đã hoàn thành' : i === state.current ? 'đang thực hiện' : 'chưa hoàn tất'));
            button.append(icon(i), node('b', '', label), node('small', '', state.done[i] ? '✓ Đã xong' : i === state.current ? 'Đang làm' : 'Xem cần gì'));
            button.addEventListener('click', () => explain(i)); stop.append(button); road.append(stop);
        });
        main.append(road, callout, node('p', 'co-count', state.done.filter(Boolean).length + '/5 mốc có bằng chứng · ' + (state.current === 5 ? 'Có thể tiếp tục chỉnh sửa website.' : 'Còn ' + state.remaining + ' việc để hoàn tất website.')));
        if (notice) main.append(node('p', 'co-muted', notice));
        const mini = node('div', 'co-path-preview'); mini.append(preview(content, 'Bản xem trước từ nội dung đang chọn'));
        body.append(main); if(showPreview)body.append(mini);else body.classList.add('co-no-preview'); details.append(body); host.append(details); explain(selected);
    }
    async function get(url, signal) {
        try {
            const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store', signal });
            return { status: response.status, data: await response.json().catch(() => ({})) };
        } catch (error) { if (error.name === 'AbortError') throw error; return { status: 0, data: {} }; }
    }
    const identity = user => user ? [user.id, user.storeId, user.role].join(':') : '';
    async function load(options = {}, signal) {
        const me = await get('/api/auth/me', signal);
        if (me.status !== 200 || !me.data.authenticated || !me.data.user) return { authenticated: false, authStatus: me.status, scope: '', content: [], selected: false };
        const user = me.data.user;
        const data = { authenticated: true, user, mode: options.mode || 'retail', content: [], selected: false, projects: [], authStatus: 200 };
        let key = options.page || 'home';
        if (data.mode === 'realestate') {
            data.projectList = await get('/api/re-projects', signal);
            data.projects = data.projectList.data.projects || [];
            data.project = options.projectId ? data.projects.find(p => p.projectId === options.projectId) : options.slug ? data.projects.find(p => p.slug === options.slug) : data.projects[0];
            key = data.project?.projectId || options.projectId || options.slug || 'unselected';
            if (data.project) {
                [data.draft, data.published] = await Promise.all([
                    get('/api/re-projects/' + encodeURIComponent(key) + '/draft', signal),
                    get('/api/public/re-projects/' + encodeURIComponent(user.storeId) + '/' + encodeURIComponent(key), signal)
                ]);
                data.content = data.draft.data.project || data.published.data.project || {};
                data.selected = data.draft.status === 200 || data.published.status === 200;
                if (data.published.status === 200) data.publicUrl = '/' + encodeURIComponent(data.published.data.project.slug);
            }
        } else {
            if (!['home', 'products', 'about', 'landing', 'contact'].includes(key)) key = 'home';
            [data.draft, data.published] = await Promise.all([get('/api/studio/draft/' + key, signal), get('/api/studio/published/' + key, signal)]);
            data.content = data.draft.data.blocks || data.published.data.blocks || [];
            data.selected = data.draft.status === 200 || data.published.status === 200;
            if (data.published.status === 200) data.publicUrl = '/sites/' + encodeURIComponent(user.storeId) + '/' + key;
        }
        data.scope = identity(user) + ':' + data.mode + ':' + key;
        data.saved = data.draft?.status === 200;
        data.publishedContent = data.mode === 'realestate' ? data.published?.data.project : data.published?.data.blocks;
        data.isPublished = data.published?.status === 200;
        data.previewed = readPreview(data.scope, data.content);
        if (options.metrics) {
            if (data.mode !== 'realestate') {
                const result = await get('/api/account/site-status', signal);
                if (result.status === 200 && result.data.storeId === user.storeId) {
                    data.siteStatus = result.data;
                    data.selected ||= result.data.hasData;
                    data.isPublished = result.data.isLive;
                    data.publicUrl = result.data.publicUrl;
                }
            }
            if (data.mode === 'realestate') {
                const qs = data.project ? '?projectId=' + encodeURIComponent(data.project.projectId) : '';
                [data.analytics, data.bookings] = await Promise.all([get('/api/deals/analytics' + qs, signal), get('/api/bookings' + qs, signal)]);
            } else data.orders = await get('/api/stores/' + encodeURIComponent(user.storeId) + '/orders', signal);
        }
        // Never render delayed data under a different authenticated shop or role.
        const endMe = await get('/api/auth/me', signal);
        if (endMe.status !== 200 || !endMe.data.authenticated || identity(endMe.data.user) !== identity(user)) return { authenticated: false, authStatus: 0, scope: '', content: [], selected: false, changed: endMe.status === 200 && (!endMe.data.authenticated || identity(endMe.data.user) !== identity(user)) };
        return data;
    }
    function errorLabel(resource) {
        return resource?.status === 403 ? 'Không có quyền xem' : resource?.status === 401 ? 'Cần đăng nhập' : 'Chưa đọc được dữ liệu';
    }
    window.BestSellCustomer = { node, preview, drawPath, load, readPreview, rememberPreview, identity, errorLabel };

    function startOverview(host) {
        let mode = new URLSearchParams(location.search).get('vertical') === 'realestate' ? 'realestate' : 'retail';
        let projectId = '', page = 'home', period = '7', snapshot, sequence = 0, controller;
        async function refresh() {
            const seq = ++sequence; controller?.abort(); controller = new AbortController();
            host.replaceChildren(node('p', 'co-notice', 'Đang đọc dữ liệu của cửa hàng trên máy chủ…'));
            try {
                const data = await load({ mode, projectId, page, metrics: true }, controller.signal);
                if (seq !== sequence) return;
                snapshot = data; render();
            } catch (error) { if (error.name !== 'AbortError' && seq === sequence) host.replaceChildren(node('p', 'co-notice co-error', 'Chưa kết nối được máy chủ. Hãy tải lại trang.')); }
        }
        function render() {
            const d = snapshot;
            const platformView = d.authenticated && (d.user?.platformRole === 'platform_admin' || d.user?.role === 'platform_admin');
            host.replaceChildren(); host.className = 'co-dashboard';
            if (platformView) {
                const notice = node('div', 'co-notice', 'Bạn đang quản lý cửa hàng ' + (d.user.storeName || d.user.storeId) + '. ');
                notice.append(link('Quay về quản trị nền tảng', 'platform-admin.html'));
                host.append(notice);
            }
            const toolbar = node('div', 'co-toolbar'); toolbar.append(node('h2', '', 'Tổng quan của bạn'));
            const controls = node('div', 'co-context');
            const modeLabel = node('label', '', 'Không gian làm việc'); const modeSelect = node('select', 'select');
            modeSelect.append(new Option('Website bán hàng / dịch vụ', 'retail'), new Option('Studio bất động sản', 'realestate')); modeSelect.value = mode;
            modeSelect.addEventListener('change', () => { mode = modeSelect.value; projectId = ''; refresh(); }); modeLabel.append(modeSelect); controls.append(modeLabel);
            const selectionLabel = node('label', '', mode === 'realestate' ? 'Dự án trên máy chủ' : 'Trang trong website'); const select = node('select', 'select');
            if (mode === 'realestate') {
                if (!d.projects?.length) select.append(new Option('Chưa có dự án được xác minh', ''));
                (d.projects || []).forEach(p => select.append(new Option(p.projectName, p.projectId)));
                select.value = d.project?.projectId || ''; select.disabled = !d.projects?.length;
            } else {
                [['home', 'Trang chủ'], ['products', 'Sản phẩm'], ['about', 'Giới thiệu'], ['landing', 'Trang chiến dịch'], ['contact', 'Liên hệ']].forEach(([value, text]) => select.append(new Option(text, value)));
                select.value = page;
            }
            select.addEventListener('change', () => { if (mode === 'realestate') projectId = select.value; else page = select.value; refresh(); }); selectionLabel.append(select); controls.append(selectionLabel);
            const reload = node('button', 'btn btn-secondary btn-sm', 'Làm mới dữ liệu'); reload.type = 'button'; reload.addEventListener('click', refresh); controls.append(reload); toolbar.append(controls); host.append(toolbar);
            if (!d.authenticated) {
                const notice = node('div', 'co-notice', d.changed ? 'Phiên hoặc cửa hàng đã thay đổi. Hãy làm mới để xem đúng dữ liệu.' : d.authStatus === 0 ? 'Chưa kiểm tra được phiên đăng nhập. Các chỉ số chưa được tải.' : 'Đăng nhập để xem website, đơn hàng và việc cần làm của riêng bạn.');
                notice.append(node('div', 'co-actions')); notice.lastChild.append(link('Đăng nhập', 'auth.html', 'btn btn-primary btn-sm co-primary'), link('Chọn giao diện để xem thử', 'templates.html')); host.append(notice);
            } else host.append(node('p', 'co-muted', 'Cửa hàng: ' + (d.user.storeName || d.user.storeId) + ' · Dữ liệu chỉ trong phạm vi tài khoản được cấp quyền.'));
            if (['localhost', '127.0.0.1'].includes(location.hostname)) host.append(node('p', 'co-notice', 'Môi trường thử trên máy: số liệu lấy từ cơ sở dữ liệu thử, không phải khách truy cập hay doanh thu production.'));
            const grid = node('div', 'co-grid');
            const site = node('section', 'co-card'); site.append(node('h3', '', 'Website của tôi'));
            if (d.siteStatus && !d.saved && !d.publishedContent) site.append(node('strong', '', d.isPublished ? 'Website đã xuất bản' : d.siteStatus.hasData ? 'Cửa hàng đã có nội dung' : 'Cửa hàng mới'));
            else site.append(preview(d.content, d.saved ? 'Bản nháp đã lưu trên máy chủ' : d.isPublished ? 'Dữ liệu bản đã xuất bản' : 'Chưa có nội dung được xác minh'));
            site.append(node('p', 'co-muted', d.isPublished ? 'Có bản đã xuất bản' + (d.saved && M.fingerprint(d.content) !== M.fingerprint(d.publishedContent) ? ' · Bản nháp đang có thay đổi chưa xuất bản.' : '.') : d.saved ? 'Đang là bản nháp — khách chưa xem được nội dung này.' : d.siteStatus?.hasData ? 'Bạn có thể tiếp tục hoàn thiện website.' : 'Chọn mẫu và lưu nội dung đầu tiên để bắt đầu.'));
            const editorUrl = mode === 'realestate' ? 're-master-admin.html' + (d.project ? '?project=' + encodeURIComponent(d.project.slug) : '?action=new') : 'builder.html?page=' + page;
            const editorLink = (entry = 'continue') => editorUrl + (editorUrl.includes('?') ? '&' : '?') + 'journey=' + entry;
            const actions = node('div', 'co-actions'); actions.append(link('Chỉnh sửa website', editorLink(), 'btn btn-primary btn-sm co-primary'));
            if (d.publicUrl) { const a = link('Mở trang đã xuất bản', d.publicUrl); a.target = '_blank'; a.rel = 'noopener'; actions.append(a); }
            site.append(actions);
            if (d.authenticated && ((mode === 'realestate' && d.projectList?.status !== 200) || d.draft?.status === 403)) site.append(node('p', 'co-error co-muted', errorLabel(d.draft?.status===403 ? d.draft : d.projectList)));
            const journeyCard = node('section', 'co-card'); journeyCard.append(node('h3', '', 'Hành trình tạo website')); const journey = node('div'); journeyCard.append(journey);
            if (d.siteStatus?.isLive && !d.publishedContent) {
                journey.append(node('strong', '', 'Website đang hoạt động'), node('p', 'co-muted', 'Bạn có thể tiếp tục cập nhật nội dung và xem trang khách đang truy cập.'));
            } else drawPath(journey, { compact: platformView, scope: platformView ? d.scope + ":platform" : d.scope, content: d.content, showPreview:false, actionLabels:{publish:'Mở màn hình xuất bản',save:'Mở trình chỉnh sửa để lưu'}, state: M.progress({ authenticated: d.authenticated, selected: d.selected, content: d.content, saved: d.saved, preview: d.previewed, published: d.isPublished && M.fingerprint(d.content) === M.fingerprint(d.publishedContent) }),
                onAction: action => {
                    if (action === 'account') location.href = 'auth.html';
                    else if (action === 'choose') location.href = 'templates.html';
                    else if (action === 'public' && d.publicUrl) window.open(d.publicUrl, '_blank', 'noopener');
                    else location.href = editorLink(action === 'preview' ? 'preview' : 'continue');
                } });
            const results = node('section', 'co-card'); results.append(node('h3', '', 'Kết quả'));
            const stats = node('div', 'co-stats');
            function stat(label, value, note) { const n = node('div', 'co-stat'); n.append(node('span', '', label), node('strong', '', value), node('small', '', note)); stats.append(n); }
            stat('Lượt truy cập', '—', 'Chưa kết nối đo lường. Không dùng số mẫu.');
            if (mode === 'retail') {
                const pLabel = node('label', 'co-muted', 'Thời gian tạo đơn · giờ Việt Nam'); const pSelect = node('select', 'select');
                [['today', 'Hôm nay'], ['7', '7 ngày'], ['30', '30 ngày'], ['all', 'Tất cả']].forEach(([v, t]) => pSelect.append(new Option(t, v))); pSelect.value = period;
                pSelect.addEventListener('change', () => { period = pSelect.value; render(); }); pLabel.append(pSelect); results.append(pLabel);
                if (d.orders?.status === 200) {
                    const os = M.orderStats(d.orders.data.orders || [], period);
                    stat('Đơn đã tạo', String(os.count), 'Theo ngày tạo đơn trong khoảng đã chọn.'); stat('Đơn hoàn tất', String(os.completed), 'Trạng thái hiện tại của các đơn đã chọn.'); stat('Giá trị đơn hoàn tất', os.value.toLocaleString('vi-VN') + '₫', 'Không phải xác nhận tiền đã thu; chưa trừ hoàn trả hoặc chi phí.');
                } else { stat('Đơn đã tạo', '—', errorLabel(d.orders)); stat('Giá trị đơn hoàn tất', '—', 'Chỉ hiển thị khi đọc được dữ liệu máy chủ.'); }
            } else if (d.analytics?.status === 200) {
                const a = d.analytics.data.summary;
                stat('Khách quan tâm', String(a.totalDeals), d.analytics.data.scopedToUser ? 'Chỉ hồ sơ được giao cho bạn.' : (d.project ? 'Toàn bộ hồ sơ trong dự án đang chọn.' : 'Toàn bộ hồ sơ được cấp quyền trong cửa hàng.'));
                stat('Lịch hẹn đang mở', String(a.activeBookings), 'Đã đặt hoặc đã dời lịch, theo máy chủ.'); stat('Đang tư vấn', String(a.activePipeline), 'Đã báo giá, hẹn xem hoặc đang thương lượng.');
            } else { stat('Khách quan tâm', '—', errorLabel(d.analytics)); stat('Lịch hẹn', '—', errorLabel(d.bookings)); }
            results.append(stats);
            const tasks = node('section', 'co-card'); tasks.append(node('h3', '', 'Việc cần xử lý'));
            function task(title, href, hint) { const n = node('div', 'co-task'); n.append(link(title, href, ''), node('small', '', hint)); tasks.append(n); }
            if (!d.authenticated) task('Đăng nhập để xem công việc của bạn', 'auth.html', 'Không hiển thị đơn hoặc khách hàng của tài khoản khác.');
            else {
                if (!d.isPublished) task('Hoàn thiện và xuất bản website', editorLink(), 'Bản nháp không tự hiển thị cho khách.');
                else if (d.saved && M.fingerprint(d.content) !== M.fingerprint(d.publishedContent)) task('Đưa thay đổi mới lên website', editorLink(), 'Khách vẫn đang xem bản xuất bản trước đó.');
                if (mode === 'retail' && d.orders?.status === 200) {
                    const pending = M.orderStats(d.orders.data.orders || [], 'all').pending;
                    if (pending) task(pending + ' đơn chưa xác nhận', 'tenant-admin.html?tab=orders', 'Mở danh sách để kiểm tra trước khi xác nhận.');
                    else tasks.append(node('p', 'co-muted', 'Không có đơn mới cần xác nhận trong dữ liệu hiện tại.'));
                } else if (mode === 'realestate' && d.analytics?.status === 200) {
                    const a = d.analytics.data.summary; const crm = editorUrl + '#khach-quan-tam';
                    if (a.byStage?.NEW_LEAD) task(a.byStage.NEW_LEAD + ' khách mới cần liên hệ', crm, 'Xem và xử lý theo phạm vi được phân công.');
                    if (a.slaBreachedCount) task(a.slaBreachedCount + ' hồ sơ cần ưu tiên', crm, 'Đã quá thời gian liên hệ theo cấu hình hiện tại.');
                    if (d.bookings?.status === 200) {
                        const next = (d.bookings.data.bookings || []).filter(b => ['BOOKED', 'RESCHEDULED'].includes(b.status) && Date.parse(b.scheduled_at) >= Date.now()).sort((a, b) => Date.parse(a.scheduled_at) - Date.parse(b.scheduled_at))[0];
                        if (next) task('Lịch xem nhà sắp tới', crm, new Date(next.scheduled_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }));
                        tasks.append(node('p', 'co-muted', 'Danh sách lịch hẹn máy chủ trả tối đa 100 bản ghi.'));
                    }
                    if (!a.byStage?.NEW_LEAD && !a.slaBreachedCount && !a.activeBookings) tasks.append(node('p', 'co-muted', 'Chưa có công việc mới trong dữ liệu đã tải.'));
                } else tasks.append(node('p', 'co-muted', 'Chưa đọc được danh sách công việc hoặc tài khoản không có quyền.'));
            }
            grid.append(site, journeyCard, results, tasks); host.append(grid, node('p', 'co-refreshed', 'Đọc dữ liệu lúc ' + new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) + ' · Bấm Làm mới dữ liệu để cập nhật.'));
        }
        window.addEventListener('focus', refresh); window.addEventListener('bestsell:session-changed', refresh); refresh();
    }
    function boot() { const host = document.getElementById('customerOverview'); if (host) startOverview(host); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
