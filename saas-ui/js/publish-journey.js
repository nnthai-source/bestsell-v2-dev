(function () {
    'use strict';
    const M = window.BestSellCustomerModel;
    const C = window.BestSellCustomer;
    window.BestSellJourney = { mount(host, adapter) {
        let evidence = null, version = 0, key = adapter.key(), controller, autoPreviewDone = false;
        const completed = new Map();
        function content() { return adapter.content(); }
        function capture() { return { key: adapter.key(), sig: JSON.stringify(content()), scope: evidence?.scope || '' }; }
        function render() {
            const value = content();
            const data = evidence;
            const isCurrent = data && key === adapter.key();
            const memory = completed.get(adapter.key()) || {};
            const fingerprint = M.fingerprint(value);
            const saved = isCurrent && !!data.authenticated && ((data.saved && M.fingerprint(data.content) === fingerprint) || memory.saved === fingerprint);
            const published = isCurrent && !!data.authenticated && ((data.isPublished && M.fingerprint(data.publishedContent) === fingerprint) || memory.published === fingerprint);
            const opened = isCurrent && !!data.authenticated && C.readPreview(data.scope, value);
            const chosen = !!adapter.ready();
            const state = M.progress({authenticated: isCurrent && data.authenticated, content:value, selected:chosen, saved, preview:opened, published});
            C.drawPath(host, {state, content:value, compact:true, scope:isCurrent ? data.scope : '',
                notice: !data ? 'Đang kiểm tra bản lưu trên máy chủ…' : !data.authenticated ? (data.authStatus === 0 ? 'Chưa kiểm tra được phiên đăng nhập. Không có bước lưu/xuất bản nào được xác nhận.' : 'Bạn đang xem thử. Đăng nhập để lưu website trên máy chủ.') : data.isPublished && !published ? 'Có bản đã xuất bản; các thay đổi đang sửa chưa được đưa lên trang khách xem.' : 'Bản lưu và xuất bản được kiểm tra trên máy chủ. Xem thử chỉ ghi nhận trên thiết bị này.',
                onAction: async action => {
                    if (action === 'account') { location.href='auth.html'; return; }
                    if (action === 'public' && data?.publicUrl) { window.open(data.publicUrl,'_blank','noopener'); return; }
                    await adapter.action(action);
                }
            });
        }
        async function hydrate() {
            const turn = ++version; controller?.abort(); controller = new AbortController();
            key = adapter.key(); const requestedKey = key, initialFingerprint = M.fingerprint(content());
            try {
                const project = adapter.project?.();
                const data = await C.load(project ? {mode:'realestate',slug:project.slug,projectId:project.id} : {mode:'retail',page:requestedKey}, controller.signal);
                if (turn !== version || requestedKey !== adapter.key()) return;
                const oldScope = evidence?.scope;
                if (oldScope && oldScope !== data.scope) completed.clear();
                evidence = data; render();
                const entry = new URLSearchParams(location.search).get('journey');
                if (!autoPreviewDone && ['preview','continue'].includes(entry) && data.saved) {
                    autoPreviewDone = true;
                    if (initialFingerprint !== M.fingerprint(content())) return;
                    await adapter.action('restore', data.content);
                    if (entry === 'preview' && turn === version && requestedKey === adapter.key()) await adapter.action('preview');
                }
            } catch (error) {
                if (error.name !== 'AbortError' && turn === version) { evidence={authenticated:false,authStatus:0}; render(); }
            }
        }
        function refresh() {
            if (key !== adapter.key()) { evidence=null; key=adapter.key(); void hydrate(); }
            render();
        }
        function mark(kind, token) {
            if (!token || token.key !== adapter.key()) return;
            if (!evidence?.authenticated || !token.scope || token.scope !== evidence.scope) { void hydrate(); return; }
            const fingerprint = M.fingerprint(JSON.parse(token.sig));
            if (kind === 'preview') C.rememberPreview(evidence.scope, JSON.parse(token.sig));
            else { const row=completed.get(token.key)||{}; row[kind]=fingerprint;completed.set(token.key,row); }
            render(); if (kind !== 'preview') void hydrate();
        }
        window.addEventListener('focus', hydrate);
        window.addEventListener('bestsell:session-changed', () => {completed.clear();evidence=null;render();void hydrate();});
        render(); void hydrate();
        return {capture,refresh,mark};
    }};
})();
