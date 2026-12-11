(function () {
'use strict';

        let lang = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase() === 'en' ? 'en' : 'vi';
        let activeTab = 'shop';
        let currentUser = null;
        let shopItems = [];
        let shopProjects = [];
        let selectedIds = new Set();
        let editingId = null;
        let pendingQueue = [];
        let rawSelectedFiles = [];
        let currentQuota = null;

        function esc(v) {
            return String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
        }

        function toast(msg, tone) {
            const root = document.getElementById('toastContainer');
            const item = document.createElement('div');
            item.className = 'toast-item';
            const icon = tone === 'warn' ? 'fa-triangle-exclamation' : 'fa-circle-check';
            const color = tone === 'warn' ? '#f59e0b' : '#34d399';
            item.innerHTML = `<i class="fa-solid ${icon}" style="color:${color};"></i><span>${esc(msg)}</span>`;
            root.appendChild(item);
            setTimeout(() => { item.style.opacity = '0'; setTimeout(() => item.remove(), 250); }, 3000);
        }

        function resolveSrc(url) {
            if (!url) return '/assets/images/re_en_emerald_marina_hero.jpg';
            if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/') || url.startsWith('data:')) return url;
            return '/saas-ui/' + url;
        }

        function indMeta(key) {
            return (window.ReMasterStore?.MEDIA_INDUSTRIES || []).find(i => i.key === key) || { key, vi: key, en: key };
        }
        function slotMeta(key) {
            return (window.ReMasterStore?.MEDIA_SLOTS || []).find(s => s.key === key) || { key, vi: key, en: key, ratio: '16:9', specVi: '', specEn: '' };
        }
        function indLabel(k) { const m = indMeta(k); return lang === 'en' ? m.en : m.vi; }
        function slotLabel(k) { const m = slotMeta(k); return lang === 'en' ? m.en : m.vi; }

        async function api(path, method = 'GET', body = null) {
            const opts = { method, credentials: 'same-origin', headers: {} };
            if (body !== null) {
                opts.headers['Content-Type'] = 'application/json';
                opts.body = JSON.stringify(body);
            }
            const res = await fetch(path, opts);
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || ('HTTP ' + res.status));
            return data;
        }

        function setLang(next) {
            lang = next === 'en' ? 'en' : 'vi';
            document.documentElement.lang = lang;
            const en = lang === 'en';
            document.getElementById('btnLangVi').style.background = !en ? '#0f172a' : 'transparent';
            document.getElementById('btnLangVi').style.color = !en ? '#fff' : '#0f172a';
            document.getElementById('btnLangEn').style.background = en ? '#0f172a' : 'transparent';
            document.getElementById('btnLangEn').style.color = en ? '#fff' : '#0f172a';
            document.getElementById('damBadgeStandalone').textContent = en ? 'Standalone DAM' : 'Trình quản lý ảnh độc lập';
            document.getElementById('damTitle').textContent = en ? 'Lightweight Media Manager (Page Region × Industry)' : 'Trình quản lý ảnh gọn nhẹ (Vùng hiển thị × Lĩnh vực)';
            document.getElementById('damSub').textContent = en
                ? 'Batch-upload, organize by region & industry, edit SEO alt text, copy URLs, or delete shared assets without loading the heavy Studio.'
                : 'Tải hàng loạt, phân loại, sửa nhãn SEO, sao chép đường dẫn hoặc xóa ảnh dùng chung cho toàn bộ website BestSell mà không cần mở trình Studio nặng.';
            document.getElementById('lblFilterSlot').textContent = en ? 'Page Region (Slot)' : 'Vùng hiển thị trên trang';
            document.getElementById('lblFilterInd').textContent = en ? 'Industry / Sector' : 'Lĩnh vực / Ngành hàng';
            document.getElementById('lblFilterProj').textContent = en ? 'Linked Project' : 'Dự án liên kết';
            document.getElementById('lblFilterSearch').textContent = en ? 'Quick Search Title / SEO Alt' : 'Tìm nhanh tên ảnh / SEO Alt';
            document.getElementById('lblUpSlot').textContent = en ? 'Assign to Page Region *' : 'Gắn vào Vùng hiển thị *';
            document.getElementById('lblUpInd').textContent = en ? 'Classify by Industry *' : 'Phân loại theo Lĩnh vực *';
            document.getElementById('lblUpProj').textContent = en ? 'Link to Project (optional)' : 'Gắn với Dự án (tùy chọn)';
            document.getElementById('lblUpCrop').textContent = en ? 'Auto-Crop Aspect Ratio' : 'Cắt khung tự động theo tỷ lệ chuẩn';
            document.getElementById('lblUpWm').textContent = en ? 'Corner Copyright Watermark (optional)' : 'Đóng dấu bản quyền góc ảnh (Watermark chống sao chép — tùy chọn)';
            document.getElementById('lblUpTitle').textContent = en ? 'Title Prefix (defaults to filename)' : 'Tiền tố tên gợi nhớ (để trống sẽ lấy tên tệp)';
            document.getElementById('lblUpAlt').textContent = en ? 'SEO Alt Text' : 'Mô tả SEO (Alt text)';
            document.getElementById('btnSubmitUpload').innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> ${en ? 'Optimize & Upload to Server' : 'Tải lên & lưu vào máy chủ'}`;
            document.getElementById('lbCopyBtn').innerHTML = `<i class="fa-solid fa-copy"></i> ${en ? 'Copy URL' : 'Sao chép URL'}`;
            document.getElementById('lbDownloadBtn').innerHTML = `<i class="fa-solid fa-download"></i> ${en ? 'Download Original' : 'Tải ảnh gốc'}`;
            populateSelects();
            populateProjectSelects();
            renderQuota(currentQuota);
            renderKpis();
            renderGrid();
            renderUploadSpec();
        }

        function populateProjectSelects() {
            const en = lang === 'en';
            const fProj = document.getElementById('fProject');
            const uProj = document.getElementById('upProject');
            if (fProj) {
                const prev = fProj.value || 'all';
                fProj.innerHTML = `<option value="all">${en ? 'All Projects / Shared' : 'Tất cả dự án / Dùng chung'}</option>`
                    + shopProjects.map(p => `<option value="${esc(p.projectId)}">${esc(p.projectName)}</option>`).join('');
                fProj.value = prev;
            }
            if (uProj) {
                const prevU = uProj.value || '';
                uProj.innerHTML = `<option value="">${en ? 'Shared across entire store' : 'Dùng chung toàn cửa hàng'}</option>`
                    + shopProjects.map(p => `<option value="${esc(p.projectId)}">${esc(p.projectName)}</option>`).join('');
                uProj.value = prevU;
            }
        }

        function populateSelects() {
            const en = lang === 'en';
            const inds = window.ReMasterStore?.MEDIA_INDUSTRIES || [];
            const slots = window.ReMasterStore?.MEDIA_SLOTS || [];
            const curS = document.getElementById('fSlot').value || 'all';
            const curI = document.getElementById('fIndustry').value || 'all';
            document.getElementById('fSlot').innerHTML = slots.map(s => `<option value="${esc(s.key)}">${esc(en ? s.en : s.vi)}</option>`).join('');
            document.getElementById('fIndustry').innerHTML = inds.map(i => `<option value="${esc(i.key)}">${esc(en ? i.en : i.vi)}</option>`).join('');
            document.getElementById('fSlot').value = curS;
            document.getElementById('fIndustry').value = curI;
            const nonAllSlots = slots.filter(s => s.key !== 'all');
            const nonAllInds = inds.filter(i => i.key !== 'all');
            document.getElementById('upSlot').innerHTML = nonAllSlots.map(s => `<option value="${esc(s.key)}">${esc(en ? s.en : s.vi)}</option>`).join('');
            document.getElementById('upInd').innerHTML = nonAllInds.map(i => `<option value="${esc(i.key)}">${esc(en ? i.en : i.vi)}</option>`).join('');
            document.getElementById('bulkSlot').innerHTML = nonAllSlots.map(s => `<option value="${esc(s.key)}">${esc(en ? s.en : s.vi)}</option>`).join('');
            document.getElementById('bulkInd').innerHTML = nonAllInds.map(i => `<option value="${esc(i.key)}">${esc(en ? i.en : i.vi)}</option>`).join('');
        }

        function updateTabBadges() {
            const en = lang === 'en';
            const stockN = (window.ReMasterStore?.IMAGE_LIBRARY || []).length;
            const packN = (window.ReMasterStore?.PHOTO_PACKS || []).length;
            document.getElementById('tabShop').innerHTML = `<i class="fa-solid fa-folder-open"></i> ${en ? 'Shop Library' : 'Ảnh cửa hàng'} (${shopItems.length})`;
            document.getElementById('tabStock').innerHTML = `<i class="fa-solid fa-layer-group"></i> ${en ? 'Curated Stock' : 'Kho ảnh mẫu BestSell'} (${stockN})`;
            const tabPacks = document.getElementById('tabPacks');
            if (tabPacks) tabPacks.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> ${en ? 'Photo Packs' : 'Bộ ảnh chủ đề'} (${packN})`;
            document.getElementById('tabUpload').innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> ${en ? 'Batch Upload' : 'Tải lên hàng loạt'}`;
        }

        function renderKpis() {
            const en = lang === 'en';
            const stockList = window.ReMasterStore?.IMAGE_LIBRARY || [];
            const allAssets = [...shopItems, ...stockList];
            const coveredSlots = new Set(allAssets.map(x => x.slot).filter(Boolean)).size;
            const coveredInds = new Set(allAssets.map(x => x.industry).filter(Boolean)).size;
            document.getElementById('damKpiRow').innerHTML = `
                <div class="dam-kpi">
                    <div class="dam-kpi-lbl">${en ? 'Shop Server Assets' : 'Ảnh cửa hàng (Máy chủ)'}</div>
                    <div class="dam-kpi-val">${currentQuota?.used ?? shopItems.length}</div>
                </div>
                <div class="dam-kpi">
                    <div class="dam-kpi-lbl">${en ? 'Curated Pro Stock' : 'Kho ảnh mẫu chuẩn BestSell'}</div>
                    <div class="dam-kpi-val" style="color:#2563eb;">${stockList.length}</div>
                </div>
                <div class="dam-kpi">
                    <div class="dam-kpi-lbl">${en ? 'Page Regions Covered' : 'Vùng hiển thị đã phủ'}</div>
                    <div class="dam-kpi-val" style="color:#059669;">${coveredSlots} / 5</div>
                </div>
                <div class="dam-kpi">
                    <div class="dam-kpi-lbl">${en ? 'Industries Covered' : 'Lĩnh vực / Ngành hàng đã phủ'}</div>
                    <div class="dam-kpi-val">${coveredInds} / 7</div>
                </div>
            `;
            updateTabBadges();
        }

        function renderUploadSpec() {
            const en = lang === 'en';
            const sm = slotMeta(document.getElementById('upSlot')?.value || 'hero');
            document.getElementById('uploadSpecBanner').innerHTML = `
                <div><i class="fa-solid fa-wand-magic-sparkles" style="color:#2563eb;margin-right:6px;"></i><strong>${en ? 'Auto-Optimize:' : 'Tự động tối ưu chuẩn web:'}</strong> ${esc(en ? sm.specEn : sm.specVi)}</div>
                <span class="pill pill-live mono" style="font-size:0.72rem;">Max 1600px • JPEG/PNG/WebP</span>
            `;
        }

        async function checkSessionAndLoad() {
            try {
                const me = await api('/api/auth/me');
                currentUser = me.user || null;
            } catch {
                currentUser = null;
            }
            const pill = document.getElementById('damAuthPill');
            const outBtn = document.getElementById('btnDamLogout');
            const authCard = document.getElementById('damAuthCard');
            if (currentUser) {
                pill.className = 'pill pill-live';
                pill.textContent = currentUser.name + ' (' + currentUser.role + ')';
                outBtn.style.display = 'inline-flex';
                authCard.style.display = 'none';
                await loadShopMedia();
            } else {
                pill.className = 'pill pill-neutral';
                pill.textContent = lang === 'en' ? 'Guest (Stock Only)' : 'Chưa đăng nhập (Xem kho mẫu)';
                outBtn.style.display = 'none';
                shopItems = [];
                authCard.style.display = 'block';
                activeTab = 'stock';
            }
            renderKpis();
            switchTab(currentUser ? activeTab : 'stock');
        }

        function toggleAuthBox() {
            const box = document.getElementById('damAuthCard');
            box.style.display = box.style.display === 'none' ? 'block' : 'none';
        }

        async function damLogin(event) {
            event.preventDefault();
            const msg = document.getElementById('damAuthMsg');
            msg.textContent = '';
            try {
                await api('/api/auth/login', 'POST', {
                    email: document.getElementById('damEmail').value.trim(),
                    password: document.getElementById('damPassword').value
                });
                toast('Đăng nhập Media Hub thành công!');
                activeTab = 'shop';
                await checkSessionAndLoad();
            } catch (err) {
                msg.textContent = err.message;
            }
        }

        async function damLogout() {
            renderQuota(null);
            await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
            currentUser = null;
            shopItems = [];
            selectedIds.clear();
            await checkSessionAndLoad();
            toast('Đã đăng xuất.');
        }

        function renderQuota(quota) {
            currentQuota = quota;
            document.getElementById('mediaQuota').hidden = !quota;
            if (!quota) return;
            const bar = document.getElementById('mediaQuotaBar');
            bar.max = quota.limit;
            bar.value = Math.min(quota.used, quota.limit);
            document.getElementById('mediaQuotaLabel').textContent =
                quota.used.toLocaleString() + ' / ' + quota.limit.toLocaleString() +
                (lang === 'en' ? ' web images' : ' ảnh chuẩn web');
            const en = lang === 'en';
            const full = quota.used >= quota.limit;
            const near = quota.used >= quota.limit * 0.8;
            document.getElementById('mediaQuota').dataset.level = full ? 'full' : near ? 'near' : 'normal';
            const notice = full
                ? (en ? 'Existing images are kept. Remove images or upgrade to upload more.' : 'Ảnh hiện có vẫn được giữ. Hãy xóa bớt ảnh hoặc nâng gói để tải thêm.')
                : near ? (en ? 'Your image library is nearly full.' : 'Kho ảnh sắp đầy.') : '';
            const recent = quota.used > 200 ? (en ? 'Showing the 200 most recent images.' : 'Đang hiển thị 200 ảnh gần nhất.') : '';
            document.getElementById('mediaQuotaNotice').textContent = [notice, recent].filter(Boolean).join(' ');
        }

        async function loadShopMedia() {
            try {
                const [res, projRes] = await Promise.all([
                    api('/api/media'),
                    api('/api/re-projects').catch(() => ({ projects: [] }))
                ]);
                renderQuota(res.quota);
                shopItems = Array.isArray(res.items) ? res.items : [];
                shopProjects = Array.isArray(projRes.projects) ? projRes.projects : [];
            } catch {
                renderQuota(null);
                shopItems = [];
                shopProjects = [];
            }
            populateProjectSelects();
            renderKpis();
            if (activeTab === 'shop') renderGrid();
        }

        function switchTab(tab) {
            activeTab = tab;
            editingId = null;
            selectedIds.clear();
            updateBulkBar();
            ['shop', 'stock', 'packs', 'upload'].forEach(k => {
                const btn = document.getElementById('tab' + k[0].toUpperCase() + k.slice(1));
                if (btn) btn.className = 'btn btn-sm ' + (k === tab ? 'btn-primary' : 'btn-secondary');
            });
            document.getElementById('browsePane').style.display = (tab === 'shop' || tab === 'stock') ? 'block' : 'none';
            document.getElementById('packsPane').style.display = tab === 'packs' ? 'block' : 'none';
            document.getElementById('uploadPane').style.display = tab === 'upload' ? 'block' : 'none';
            if (tab === 'upload') {
                renderUploadSpec();
                const btn = document.getElementById('btnSubmitUpload');
                const st = document.getElementById('upStatus');
                const canUp = Boolean(currentUser && (currentUser.role === 'tenant_owner' || currentUser.role === 'store_manager' || currentUser.role === 'platform_admin'));
                btn.disabled = !canUp;
                st.textContent = canUp ? '' : (lang === 'en' ? 'Please sign in as Store Owner to upload files.' : 'Vui lòng đăng nhập tài khoản Chủ shop ở trên để tải ảnh lên máy chủ.');
            } else if (tab === 'packs') {
                renderPacksGrid();
            } else {
                renderGrid();
            }
        }

        function openPosterFromMedia(opts) {
            const o = opts || {};
            const storePhone = (currentUser && (currentUser.salesPhone || currentUser.hotline || currentUser.phone))
                || (location.hostname.includes('shophongto') ? '0903 178 339' : '');
            window.BestSellPosterStudio.openShop({
                user: currentUser,
                imageUrl: o.imageUrl,
                title: o.title,
                industry: o.industry,
                hotline: storePhone,
                onSavedToLibrary: () => {
                    loadShopMedia();
                    toast('Đã lưu Poster + QR vào Kho ảnh cửa hàng!');
                }
            });
        }

        function renderPacksGrid() {
            const host = document.getElementById('packsGrid');
            if (!host) return;
            const en = lang === 'en';
            const packs = window.ReMasterStore?.PHOTO_PACKS || [];
            host.innerHTML = packs.map(p => {
                const thumbs = [p.hero, p.location, (p.layouts && p.layouts[0]) || '', (p.gallery && p.gallery[0] && p.gallery[0].url) || ''].filter(Boolean);
                const totalImgs = 2 + (p.layouts?.length || 0) + (p.gallery?.length || 0) + (p.news?.length || 0);
                return `
                    <article class="dam-card" style="padding:14px;gap:10px;">
                        <div style="display:grid;grid-template-columns:2fr 1fr;gap:6px;height:170px;overflow:hidden;flex-shrink:0;">
                            <img src="${esc(resolveSrc(thumbs[0]))}" alt="${esc(p.name)}" style="width:100%;height:100%;min-height:0;object-fit:cover;border-radius:10px;display:block;">
                            <div style="display:grid;grid-template-rows:repeat(3,minmax(0,1fr));gap:6px;height:100%;min-height:0;overflow:hidden;">
                                ${thumbs.slice(1, 4).map(u => `<img src="${esc(resolveSrc(u))}" alt="" style="width:100%;height:100%;min-height:0;object-fit:cover;border-radius:8px;display:block;">`).join('')}
                            </div>
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                            <span class="pill pill-proto" style="font-size:0.7rem;">${esc(indLabel(p.industry))}</span>
                            <span class="pill pill-live mono" style="font-size:0.7rem;">${totalImgs} ảnh đồng bộ</span>
                        </div>
                        <strong style="font-size:0.96rem;">${esc(en ? p.nameEn : p.name)}</strong>
                        <p class="muted-text" style="font-size:0.8rem;margin:0;line-height:1.45;">${esc(en ? p.descEn : p.desc)}</p>
                        <div style="margin-top:auto;display:flex;gap:8px;flex-wrap:wrap;padding-top:6px;">
                            <a href="/saas-ui/re-master-admin.html?pack=${encodeURIComponent(p.key)}" class="btn btn-primary btn-xs" style="flex:1;justify-content:center;"><i class="fa-solid fa-wand-magic-sparkles"></i> Áp dụng trong Studio BĐS</a>
                            <button type="button" class="btn btn-secondary btn-xs" data-md-poster-url="${esc(p.hero)}" data-md-poster-title="${esc(p.name)}" data-md-poster-ind="${esc(p.industry)}"><i class="fa-solid fa-qrcode"></i> Poster + QR</button>
                        </div>
                    </article>
                `;
            }).join('');
        }

        function toggleSelect(id, checked) {
            if (checked) selectedIds.add(id);
            else selectedIds.delete(id);
            updateBulkBar();
            const card = document.querySelector(`[data-card-id="${id}"]`);
            if (card) card.classList.toggle('selected', checked);
        }

        function clearSelection() {
            selectedIds.clear();
            updateBulkBar();
            renderGrid();
        }

        function updateBulkBar() {
            const bar = document.getElementById('damBulkBar');
            const lbl = document.getElementById('bulkCountLabel');
            if (!bar) return;
            const show = activeTab === 'shop' && selectedIds.size > 0;
            bar.classList.toggle('visible', show);
            if (lbl) lbl.textContent = lang === 'en' ? `${selectedIds.size} photo(s) selected` : `Đã chọn ${selectedIds.size} ảnh`;
        }

        async function applyBulkRetag() {
            if (!selectedIds.size) return;
            const slot = document.getElementById('bulkSlot').value;
            const industry = document.getElementById('bulkInd').value;
            let count = 0;
            for (const id of Array.from(selectedIds)) {
                try {
                    const res = await api('/api/media/' + encodeURIComponent(id), 'PATCH', { slot, industry });
                    shopItems = shopItems.map(x => x.id === id ? res.item : x);
                    count++;
                } catch {}
            }
            selectedIds.clear();
            updateBulkBar();
            renderKpis();
            renderGrid();
            toast(`Đã chuyển phân loại ${count} ảnh sang ${slotLabel(slot)} • ${indLabel(industry)}!`);
        }

        async function applyBulkDelete() {
            if (!selectedIds.size) return;
            let count = 0;
            for (const id of Array.from(selectedIds)) {
                try {
                    await api('/api/media/' + encodeURIComponent(id), 'DELETE');
                    shopItems = shopItems.filter(x => x.id !== id);
                    count++;
                } catch {}
            }
            selectedIds.clear();
            updateBulkBar();
            renderKpis();
            renderGrid();
            await loadShopMedia();
            toast(`Đã xóa ${count} ảnh khỏi máy chủ.`);
        }

        function toggleInlineEdit(id) {
            editingId = editingId === id ? null : id;
            renderGrid();
        }

        async function saveInlineEdit(id) {
            const title = document.getElementById('edT_' + id)?.value.trim();
            const altText = document.getElementById('edA_' + id)?.value.trim() || '';
            const slot = document.getElementById('edS_' + id)?.value;
            const industry = document.getElementById('edI_' + id)?.value;
            if (!title) return toast('Tên ảnh không được để trống.', 'warn');
            try {
                const res = await api('/api/media/' + encodeURIComponent(id), 'PATCH', { title, altText, slot, industry });
                shopItems = shopItems.map(x => x.id === id ? res.item : x);
                editingId = null;
                renderKpis();
                renderGrid();
                toast('Đã cập nhật thông tin & phân loại ảnh!');
            } catch (err) {
                toast(err.message, 'warn');
            }
        }

        async function deleteOne(id) {
            try {
                await api('/api/media/' + encodeURIComponent(id), 'DELETE');
                shopItems = shopItems.filter(x => x.id !== id);
                selectedIds.delete(id);
                updateBulkBar();
                renderKpis();
                renderGrid();
                await loadShopMedia();
                toast('Đã xóa ảnh khỏi thư viện cửa hàng.');
            } catch (err) {
                toast(err.message, 'warn');
            }
        }

        async function copyUrl(url) {
            try { await navigator.clipboard.writeText(url); } catch {}
            toast('Đã sao chép đường dẫn ảnh: ' + url);
        }

        function openLightbox(url, title, metaTxt) {
            const src = resolveSrc(url);
            document.getElementById('lbTitle').textContent = title;
            const img = document.getElementById('lbImg');
            img.src = src;
            img.onload = () => {
                document.getElementById('lbMeta').textContent = `${metaTxt} • ${img.naturalWidth}×${img.naturalHeight}px • ${url}`;
            };
            document.getElementById('lbMeta').textContent = `${metaTxt} • ${url}`;
            document.getElementById('lbPosterBtn').onclick = () => { closeLightbox(); openPosterFromMedia({ imageUrl: url, title }); };
            document.getElementById('lbCopyBtn').onclick = () => copyUrl(url);
            document.getElementById('lbDownloadBtn').href = src;
            document.getElementById('lightboxModal').classList.add('open');
        }

        function closeLightbox() {
            document.getElementById('lightboxModal').classList.remove('open');
        }

        function resetMediaFilters() {
            for (const id of ['fSlot','fIndustry','fProject']) { const el=document.getElementById(id); if(el)el.value='all'; }
            document.getElementById('fSearch').value='';
            renderGrid();
        }
        function renderGrid() {
            const en = lang === 'en';
            const slotVal = document.getElementById('fSlot').value || 'all';
            const indVal = document.getElementById('fIndustry').value || 'all';
            const q = (document.getElementById('fSearch').value || '').trim().toLowerCase();

            const sm = slotMeta(slotVal);
            document.getElementById('damSpecBanner').innerHTML = `
                <div><i class="fa-solid fa-crop-simple" style="color:#2563eb;margin-right:6px;"></i><strong>${esc(en ? sm.en : sm.vi)}:</strong> ${esc(en ? sm.specEn : sm.specVi)}</div>
                <span class="pill pill-proto mono" style="font-size:0.72rem;">${en ? 'Ratio' : 'Tỷ lệ'}: ${esc(sm.ratio || '16:9')}</span>
            `;

            const inds = window.ReMasterStore?.MEDIA_INDUSTRIES || [];
            document.getElementById('damIndustryChips').innerHTML = inds.map(i => `
                <button type="button" class="dam-chip ${indVal === i.key ? 'active' : ''}" data-md-filter-ind="${esc(i.key)}">${esc(en ? i.en : i.vi)}</button>
            `).join('');

            const src = activeTab === 'stock'
                ? (window.ReMasterStore?.IMAGE_LIBRARY || []).map(it => ({
                    id: null, url: it.path, title: en && it.labelEn ? it.labelEn : it.label,
                    altText: it.labelEn || '', industry: it.industry || 'general', slot: it.slot || 'gallery', ratio: it.ratio || '16:9', sizeBytes: null
                }))
                : shopItems;

            const projVal = document.getElementById('fProject')?.value || 'all';
            const filtered = src.filter(it => {
                if (slotVal !== 'all' && it.slot !== slotVal) return false;
                if (indVal !== 'all' && it.industry !== indVal) return false;
                if (activeTab === 'shop' && projVal !== 'all' && it.projectId !== projVal) return false;
                if (q && !(it.title + ' ' + (it.altText || '') + ' ' + indLabel(it.industry) + ' ' + slotLabel(it.slot)).toLowerCase().includes(q)) return false;
                return true;
            });

            document.getElementById('gridStatus').textContent = en
                ? `Showing ${filtered.length} of ${src.length} assets (${slotLabel(slotVal)} • ${indLabel(indVal)}).`
                : `Hiển thị ${filtered.length} / ${src.length} ảnh (${slotLabel(slotVal)} • ${indLabel(indVal)}).`;

            const grid = document.getElementById('damGrid');
            if (!filtered.length) {
                grid.innerHTML = `<div style="grid-column:1/-1;padding:24px;text-align:center;border:1px dashed #cbd5e1;border-radius:14px;color:#64748b;">
                    ${activeTab === 'shop' && !currentUser
                        ? 'Hãy đăng nhập Chủ shop để xem và quản lý kho ảnh máy chủ, hoặc chuyển sang tab Kho ảnh mẫu BestSell.'
                        : 'Chưa có ảnh khớp bộ lọc này. Thử chọn "Tất cả vùng" / "Tất cả lĩnh vực" hoặc tải ảnh mới lên.'}
                    <div style="margin-top:14px;"><button type="button" class="btn btn-secondary btn-sm" data-md-act="reset-filters">${en ? 'Clear filters · Show all' : 'Bỏ lọc · Xem tất cả'}</button></div>
                </div>`;
                return;
            }

            const slotsOpt = (window.ReMasterStore?.MEDIA_SLOTS || []).filter(s => s.key !== 'all');
            const indsOpt = inds.filter(i => i.key !== 'all');

            grid.innerHTML = filtered.map(it => {
                const isShop = Boolean(it.id);
                const isChecked = isShop && selectedIds.has(it.id);
                const isEd = isShop && editingId === it.id;
                const metaStr = `${indLabel(it.industry)} • ${slotLabel(it.slot)}${it.sizeBytes ? ' • ' + Math.max(1, Math.round(it.sizeBytes / 1024)) + ' KB' : ''}`;
                return `
                <article class="dam-card ${isChecked ? 'selected' : ''}" data-card-id="${esc(it.id || '')}">
                    ${isShop ? `<input type="checkbox" class="dam-check" ${isChecked ? 'checked' : ''} data-md-sel="${esc(it.id)}" aria-label="Chọn ảnh">` : ''}
                    <div class="dam-thumb-wrap" data-md-lb-url="${esc(it.url)}" data-md-lb-title="${esc(it.title)}" data-md-lb-meta="${esc(metaStr)}">
                        <img src="${esc(resolveSrc(it.url))}" alt="${esc(it.altText || it.title)}" loading="lazy">
                        ${it.ratio ? `<span class="dam-ratio-tag mono">${esc(it.ratio)}</span>` : ''}
                    </div>
                    <div class="dam-body">
                        <div style="display:flex;gap:4px;flex-wrap:wrap;">
                            <span class="pill pill-proto" style="font-size:0.68rem;">${esc(indLabel(it.industry))}</span>
                            <span class="pill pill-live" style="font-size:0.68rem;">${esc(slotLabel(it.slot))}</span>
                        </div>
                        <strong style="font-size:0.84rem;line-height:1.3;">${esc(it.title)}</strong>
                        ${it.altText && isShop ? `<span class="muted-text" style="font-size:0.72rem;">SEO: ${esc(it.altText)}</span>` : ''}
                        ${it.sizeBytes ? `<span class="muted-text mono" style="font-size:0.72rem;">${Math.max(1, Math.round(it.sizeBytes / 1024))} KB • ${esc((it.mimeType || 'image').replace('image/', '').toUpperCase())}</span>` : ''}
                        ${isEd ? `
                            <div class="dam-edit-box">
                                <input type="text" class="input" id="edT_${esc(it.id)}" value="${esc(it.title)}" placeholder="Tên ảnh">
                                <input type="text" class="input" id="edA_${esc(it.id)}" value="${esc(it.altText || '')}" placeholder="SEO Alt">
                                <select class="select" id="edS_${esc(it.id)}">${slotsOpt.map(s => `<option value="${esc(s.key)}" ${it.slot === s.key ? 'selected' : ''}>${esc(en ? s.en : s.vi)}</option>`).join('')}</select>
                                <select class="select" id="edI_${esc(it.id)}">${indsOpt.map(i => `<option value="${esc(i.key)}" ${it.industry === i.key ? 'selected' : ''}>${esc(en ? i.en : i.vi)}</option>`).join('')}</select>
                                <div style="display:flex;gap:6px;">
                                    <button type="button" class="btn btn-primary btn-xs" style="flex:1;" data-md-save-edit="${esc(it.id)}"><i class="fa-solid fa-check"></i> Lưu</button>
                                    <button type="button" class="btn btn-secondary btn-xs" data-md-act="cancel-edit">Hủy</button>
                                </div>
                            </div>
                        ` : ''}
                        <div style="margin-top:auto;display:flex;gap:6px;padding-top:6px;flex-wrap:wrap;">
                            <button type="button" class="btn btn-primary btn-xs" style="flex:1;" data-md-poster-url="${esc(it.url)}" data-md-poster-title="${esc(it.title)}" data-md-poster-ind="${esc(it.industry)}"><i class="fa-solid fa-qrcode"></i> Poster + QR</button>
                            <button type="button" class="btn btn-secondary btn-xs" data-md-copy="${esc(it.url)}" title="${en ? 'Copy URL' : 'Sao chép URL'}"><i class="fa-solid fa-copy"></i></button>
                            ${isShop ? `<button type="button" class="btn btn-secondary btn-xs" data-md-edit="${esc(it.id)}" title="Sửa nhãn &amp; SEO"><i class="fa-solid fa-pen"></i></button>` : ''}
                            ${isShop ? `<button type="button" class="btn btn-danger-outline btn-xs" data-md-del="${esc(it.id)}" title="Xóa ảnh"><i class="fa-solid fa-trash"></i></button>` : ''}
                        </div>
                    </div>
                </article>`;
            }).join('');
        }

        function handleDrop(ev) {
            ev.preventDefault();
            document.getElementById('damDropzone')?.classList.remove('dragover');
            if (ev.dataTransfer?.files?.length) queueFiles(ev.dataTransfer.files);
        }

        function compressFile(file) {
            const cropMode = document.getElementById('upCrop')?.value || 'original';
            const wmText = (document.getElementById('upWatermark')?.value || '').trim();
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = () => reject(new Error('Không đọc được tệp.'));
                reader.onload = () => {
                    const img = new Image();
                    img.onerror = () => reject(new Error('Không thể giải mã ảnh.'));
                    img.onload = () => {
                        const maxDim = 1600;
                        let sx = 0, sy = 0, sw = img.width, sh = img.height;
                        const targetRatios = { '16:9': 16 / 9, '4:3': 4 / 3, '1:1': 1 };
                        if (targetRatios[cropMode]) {
                            const tr = targetRatios[cropMode];
                            const curR = sw / sh;
                            if (curR > tr) {
                                sw = Math.round(sh * tr);
                                sx = Math.round((img.width - sw) / 2);
                            } else if (curR < tr) {
                                sh = Math.round(sw / tr);
                                sy = Math.round((img.height - sh) / 2);
                            }
                        }
                        const scale = Math.min(1, maxDim / Math.max(sw, sh));
                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.round(sw * scale));
                        canvas.height = Math.max(1, Math.round(sh * scale));
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
                        if (wmText) {
                            const fs = Math.max(14, Math.round(canvas.width * 0.022));
                            ctx.font = `700 ${fs}px sans-serif`;
                            const tw = ctx.measureText(wmText).width;
                            const padX = Math.round(fs * 0.7);
                            const padY = Math.round(fs * 0.45);
                            const bx = canvas.width - tw - padX * 2 - 16;
                            const by = canvas.height - fs - padY * 2 - 14;
                            ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
                            ctx.fillRect(Math.max(8, bx), Math.max(8, by), tw + padX * 2, fs + padY * 2);
                            ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
                            ctx.textBaseline = 'top';
                            ctx.fillText(wmText, Math.max(8, bx) + padX, Math.max(8, by) + padY);
                        }
                        const out = canvas.toDataURL('image/webp', 0.82);
                        const compBytes = Math.round((out.length - out.indexOf(',') - 1) * 0.75);
                        resolve({ dataUrl: out, width: canvas.width, height: canvas.height, origBytes: file.size, compBytes });
                    };
                    img.src = reader.result;
                };
                reader.readAsDataURL(file);
            });
        }

        async function reprocessQueue() {
            if (rawSelectedFiles.length) await queueFiles(rawSelectedFiles);
        }

        async function queueFiles(fileList) {
            const files = Array.from(fileList || []).filter(f => /^image\/(jpeg|png|webp)$/i.test(f.type)).slice(0, 10);
            rawSelectedFiles = files;
            pendingQueue = [];
            if (!files.length) {
                document.getElementById('damQueue').innerHTML = '';
                document.getElementById('upStatus').textContent = 'Chỉ hỗ trợ JPG, PNG hoặc WebP.';
                return;
            }
            document.getElementById('damQueue').innerHTML = '<div class="muted-text">Đang xử lý cắt khung &amp; nén tối ưu ảnh…</div>';
            for (const f of files) {
                let meta;
                try {
                    meta = await compressFile(f);
                } catch (error) {
                    document.getElementById('upStatus').textContent = f.name + ' — ' + error.message;
                    renderQueue();
                    return;
                }
                pendingQueue.push({
                    defaultTitle: f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 120) || 'Ảnh tải lên',
                    ...meta
                });
            }
            renderQueue();
            document.getElementById('upStatus').textContent = `Đã chuẩn bị ${pendingQueue.length} ảnh tối ưu sẵn sàng tải lên.`;
        }

        function renderQueue() {
            document.getElementById('damQueue').innerHTML = pendingQueue.map((it, idx) => `
                <div class="dam-queue-item">
                    <img src="${it.dataUrl}" alt="${esc(it.defaultTitle)}">
                    <div style="min-width:0;flex:1;">
                        <div style="font-weight:700;font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(it.defaultTitle)}</div>
                        <div class="muted-text mono" style="font-size:0.72rem;">${it.width}×${it.height}px • ${Math.round(it.origBytes / 1024)} KB → <strong>${Math.round(it.compBytes / 1024)} KB</strong></div>
                    </div>
                    <button type="button" class="btn btn-danger-outline btn-xs" data-md-rm-q="${idx}">×</button>
                </div>
            `).join('');
        }

        async function submitBatchUpload(event) {
            event.preventDefault();
            if (!pendingQueue.length) {
                document.getElementById('upStatus').textContent = 'Vui lòng chọn hoặc kéo thả ít nhất 1 ảnh.';
                return;
            }
            const btn = document.getElementById('btnSubmitUpload');
            const st = document.getElementById('upStatus');
            if (btn.disabled) return;
            btn.disabled = true;
            const batch = pendingQueue.slice();
            let completed = 0;
            const prefix = document.getElementById('upTitle').value.trim();
            const altText = document.getElementById('upAlt').value.trim();
            const slot = document.getElementById('upSlot').value;
            const industry = document.getElementById('upInd').value;
            const projectId = document.getElementById('upProject')?.value || null;
            try {
                for (let i = 0; i < batch.length; i++) {
                    const it = batch[i];
                    st.textContent = `Đang tải ảnh ${i + 1}/${batch.length}…`;
                    const title = batch.length === 1
                        ? (prefix || it.defaultTitle)
                        : (prefix ? `${prefix} #${i + 1}` : it.defaultTitle);
                    await api('/api/media', 'POST', { title, altText: altText || title, slot, industry, projectId, dataBase64: it.dataUrl });
                    completed++;
                }
                const n = pendingQueue.length;
                pendingQueue = [];
                rawSelectedFiles = [];
                document.getElementById('damUploadForm').reset();
                document.getElementById('damQueue').innerHTML = '';
                await loadShopMedia();
                switchTab('shop');
                toast(`Đã tải lên thành công ${n} ảnh vào Media Hub!`);
            } catch (err) {
                pendingQueue.splice(0, completed);
                rawSelectedFiles.splice(0, completed);
                renderQueue();
                await loadShopMedia();
                st.textContent = (lang === 'en' ? 'Uploaded ' : 'Đã tải ') + completed + '/' + batch.length + '. ' + err.message;
            } finally {
                btn.disabled = false;
            }
        }

        setLang(lang);
        checkSessionAndLoad();
    

  document.addEventListener('click', (e) => {
    const lbBg = e.target.closest('[data-md-lb-bg]');
    if (lbBg && e.target === lbBg) { closeLightbox(); return; }
    const el = e.target.closest('[data-md-lang],[data-md-tab],[data-md-act],[data-md-poster-url],[data-md-filter-ind],[data-md-lb-url],[data-md-save-edit],[data-md-copy],[data-md-edit],[data-md-del],[data-md-rm-q]');
    if (!el) return;
    if (el.hasAttribute('data-md-lang')) { setLang(el.getAttribute('data-md-lang')); return; }
    if (el.hasAttribute('data-md-tab')) { switchTab(el.getAttribute('data-md-tab')); return; }
    if (el.hasAttribute('data-md-poster-url')) {
      openPosterFromMedia({ imageUrl: el.getAttribute('data-md-poster-url'), title: el.getAttribute('data-md-poster-title'), industry: el.getAttribute('data-md-poster-ind') });
      return;
    }
    if (el.hasAttribute('data-md-filter-ind')) {
      const fi = document.getElementById('fIndustry');
      if (fi) fi.value = el.getAttribute('data-md-filter-ind');
      renderGrid(); return;
    }
    if (el.hasAttribute('data-md-lb-url')) {
      openLightbox(el.getAttribute('data-md-lb-url'), el.getAttribute('data-md-lb-title'), el.getAttribute('data-md-lb-meta'));
      return;
    }
    if (el.hasAttribute('data-md-save-edit')) { saveInlineEdit(el.getAttribute('data-md-save-edit')); return; }
    if (el.hasAttribute('data-md-copy')) { copyUrl(el.getAttribute('data-md-copy')); return; }
    if (el.hasAttribute('data-md-edit')) { toggleInlineEdit(el.getAttribute('data-md-edit')); return; }
    if (el.hasAttribute('data-md-del')) { deleteOne(el.getAttribute('data-md-del')); return; }
    if (el.hasAttribute('data-md-rm-q')) {
      const i = Number(el.getAttribute('data-md-rm-q'));
      pendingQueue.splice(i, 1); rawSelectedFiles.splice(i, 1); renderQueue(); return;
    }
    const act = el.getAttribute('data-md-act');
    if (act === 'open-poster') openPosterFromMedia();
    else if (act === 'logout') damLogout();
    else if (act === 'toggle-auth') toggleAuthBox();
    else if (act === 'bulk-retag') applyBulkRetag();
    else if (act === 'bulk-delete') applyBulkDelete();
    else if (act === 'clear-sel') clearSelection();
    else if (act === 'pick-file') document.getElementById('upFile')?.click();
    else if (act === 'close-lb') closeLightbox();
    else if (act === 'reset-filters') resetMediaFilters();
    else if (act === 'cancel-edit') toggleInlineEdit(null);
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-md-grid]')) { renderGrid(); return; }
    if (t.matches('[data-md-sel]')) { toggleSelect(t.getAttribute('data-md-sel'), t.checked); return; }
    const ch = t.getAttribute?.('data-md-change');
    if (ch === 'upload-spec') renderUploadSpec();
    else if (ch === 'reprocess') reprocessQueue();
    else if (ch === 'queue-files') queueFiles(t.files);
  });
  document.addEventListener('input', (e) => {
    if (e.target.matches('[data-md-grid]')) renderGrid();
  });
  document.addEventListener('submit', (e) => {
    const sub = e.target.getAttribute?.('data-md-submit');
    if (sub === 'login') damLogin(e);
    else if (sub === 'upload') submitBatchUpload(e);
  });
  const dz = document.querySelector('[data-md-dropzone]');
  if (dz) {
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', (e) => handleDrop(e));
  }
  
})();
