(function () {
    'use strict';
    window.renderWorkspaceShell({ active: 'commerce', mode: 'tenant', title: 'Sản phẩm, Danh mục & Tồn kho' });

    function getStoreId() {
        const params = new URLSearchParams(window.location.search);
        if (params.get('shop')) return params.get('shop');
        if (params.get('storeId')) return params.get('storeId');
        const hostParts = window.location.hostname.split('.');
        if (hostParts.length > 2 && hostParts[0] !== 'www' && hostParts[0] !== 'staging') {
            return hostParts[0];
        }
        return 'shophongto';
    }
    const STORE_ID = getStoreId();
    const LS_PRODS_KEY = 'bestsell_tenant_products_' + STORE_ID;
    const LS_CATS_KEY = 'bestsell_tenant_categories_' + STORE_ID;
    const LS_ORDERS_KEY = 'bestsell_tenant_orders_' + STORE_ID;

    function normalizeProduct(p) {
        if (!p) return p;
        p.category = p.category || p.category_name || '';
        if (typeof p.variants === 'string') {
            try { p.variants = JSON.parse(p.variants); } catch (e) { p.variants = []; }
        }
        if (!Array.isArray(p.variants)) {
            p.variants = [];
        }
        return p;
    }

    let currentViewMode = localStorage.getItem('bestsell_view_mode_' + STORE_ID) || 'card';

    // State
    let categories = [];
    let products = [];
    let orders = [];
    let activeCategoryFilter = 'all';
    let lockedCategoryForNewProd = null;
    let isCloudSynced = false;

    // Elements
    const cloudSyncBadge = document.getElementById('cloudSyncBadge');
    const cloudSyncText = document.getElementById('cloudSyncText');
    const categoryChipsContainer = document.getElementById('categoryChipsContainer');
    const productsListContainer = document.getElementById('productsListContainer');
    const categoriesListContainer = document.getElementById('categoriesListContainer');
    const inventoryTableBody = document.getElementById('inventoryTableBody');
    const ordersTableBody = document.getElementById('ordersTableBody');
    const prodSearchInput = document.getElementById('prodSearchInput');

    // Modals
    const prodModal = document.getElementById('prodModal');
    const prodModalTitle = document.getElementById('prodModalTitle');
    const editProdIndex = document.getElementById('editProdIndex');
    const prodImagePreview = document.getElementById('prodImagePreview');
    const prodImageFileInput = document.getElementById('prodImageFileInput');
    const prodImageUrl = document.getElementById('prodImageUrl');
    const newProdName = document.getElementById('newProdName');
    const newProdBrand = document.getElementById('newProdBrand');
    const newProdCatSelect = document.getElementById('newProdCatSelect');
    const newProdCat = document.getElementById('newProdCat');
    const lockedCatNotice = document.getElementById('lockedCatNotice');
    const newProdBadge = document.getElementById('newProdBadge');
    const newProdDesc = document.getElementById('newProdDesc');
    const newProdVar = document.getElementById('newProdVar');
    const newProdSku = document.getElementById('newProdSku');
    const newProdPrice = document.getElementById('newProdPrice');
    const newProdStock = document.getElementById('newProdStock');

    const catModal = document.getElementById('catModal');
    const catModalTitle = document.getElementById('catModalTitle');
    const editCatId = document.getElementById('editCatId');
    const catNameInput = document.getElementById('catNameInput');
    const catIconInput = document.getElementById('catIconInput');
    const catOrderInput = document.getElementById('catOrderInput');
    const catDescInput = document.getElementById('catDescInput');

    const stockInwardModal = document.getElementById('stockInwardModal');
    const stockInwardSkuSelect = document.getElementById('stockInwardSkuSelect');
    const stockInwardQty = document.getElementById('stockInwardQty');
    const stockInwardNote = document.getElementById('stockInwardNote');

    const mediaPickerModal = document.getElementById('mediaPickerModal');
    const mediaPickerGrid = document.getElementById('mediaPickerGrid');

    function updateSyncStatus(status, text) {
        if (!cloudSyncBadge || !cloudSyncText) return;
        if (status === 'synced') {
            cloudSyncBadge.style.background = '#ecfdf5';
            cloudSyncBadge.style.color = '#047857';
            cloudSyncBadge.style.borderColor = '#a7f3d0';
            cloudSyncBadge.innerHTML = '<i class="fa-solid fa-cloud-check"></i> <span id="cloudSyncText">' + (text || 'Đã đồng bộ máy chủ') + '</span>';
            isCloudSynced = true;
        } else if (status === 'saving') {
            cloudSyncBadge.style.background = '#eff6ff';
            cloudSyncBadge.style.color = '#1d4ed8';
            cloudSyncBadge.style.borderColor = '#bfdbfe';
            cloudSyncBadge.innerHTML = '<i class="fa-solid fa-arrows-rotate fa-spin"></i> <span id="cloudSyncText">' + (text || 'Đang lưu lên máy chủ...') + '</span>';
        } else {
            cloudSyncBadge.style.background = '#fffbeb';
            cloudSyncBadge.style.color = '#b45309';
            cloudSyncBadge.style.borderColor = '#fde68a';
            cloudSyncBadge.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> <span id="cloudSyncText">' + (text || 'Ngoại tuyến (bản tạm)') + '</span>';
            isCloudSynced = false;
        }
    }

    function updateLiveShopLink(storeName) {
        const liveBtn = document.getElementById('btnViewLiveShop');
        if (liveBtn) {
            const hostParts = window.location.hostname.split('.');
            let targetUrl = '/saas-ui/shop.html';
            if (hostParts.length > 2 && hostParts[0] !== 'www' && hostParts[0] !== 'staging') {
                targetUrl = '/saas-ui/shop.html';
            } else {
                targetUrl = '/saas-ui/shop.html?shop=' + encodeURIComponent(STORE_ID);
            }
            liveBtn.href = targetUrl;
            liveBtn.innerHTML = `<i class="fa-solid fa-arrow-up-right-from-square"></i> <strong>Xem Shop thực tế (${storeName || STORE_ID})</strong>`;
        }
    }

    async function loadCatalogFromServer() {
        updateSyncStatus('saving', 'Đang tải dữ liệu...');
        try {
            const res = await fetch('/api/tenant/catalog?storeId=' + encodeURIComponent(STORE_ID));
            if (res.ok) {
                const data = await res.json();
                if (data.ok) {
                    categories = data.categories || [];
                    products = (data.products || []).map(normalizeProduct);
                    localStorage.setItem(LS_CATS_KEY, JSON.stringify(categories));
                    localStorage.setItem(LS_PRODS_KEY, JSON.stringify(products));
                    updateLiveShopLink(data.settings?.store_name);
                    updateSyncStatus('synced', 'Đã kết nối máy chủ');
                    renderAll();
                    return;
                }
            }
        } catch (e) {
            console.warn('[Catalog] Không thể tải từ máy chủ, dùng bản lưu cục bộ:', e);
        }

        // Fallback to localStorage
        try {
            const cachedCats = localStorage.getItem(LS_CATS_KEY);
            const cachedProds = localStorage.getItem(LS_PRODS_KEY);
            if (cachedCats) categories = JSON.parse(cachedCats);
            if (cachedProds) products = JSON.parse(cachedProds).map(normalizeProduct);
            updateSyncStatus('offline', 'Chế độ lưu tạm');
        } catch (e) {
            console.error(e);
        }
        renderAll();
    }

    function renderAll() {
        populateCategorySelect();
        renderCategoryChips();
        renderProductsList();
        renderCategoriesList();
        renderInventoryTable();
        renderOrdersTable();
        updateKpis();
    }

    function populateCategorySelect() {
        if (!newProdCatSelect) return;
        const currentVal = newProdCatSelect.value;
        newProdCatSelect.innerHTML = '<option value="">-- Chọn danh mục --</option>' +
            categories.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
        if (currentVal) newProdCatSelect.value = currentVal;
    }

    function renderCategoryChips() {
        if (!categoryChipsContainer) return;
        const allCount = products.length;
        let html = `
            <button type="button" class="btn btn-xs ${activeCategoryFilter === 'all' ? 'btn-primary' : 'btn-secondary'}" data-com-act="filter-cat" data-cat="all">
                Tất cả (${allCount})
            </button>
        `;

        categories.forEach(c => {
            const count = products.filter(p => p.category === c.name).length;
            const isActive = activeCategoryFilter === c.name;
            html += `
                <button type="button" class="btn btn-xs ${isActive ? 'btn-primary' : 'btn-secondary'}" data-com-act="filter-cat" data-cat="${escapeHtml(c.name)}">
                    <i class="${escapeHtml(c.icon || 'fa-solid fa-folder')}"></i> ${escapeHtml(c.name)} (${count})
                </button>
            `;
        });

        categoryChipsContainer.innerHTML = html;

        // Cập nhật text nút "Thêm SP vào danh mục này"
        const btnAddInCatText = document.getElementById('btnAddProdInCatText');
        if (btnAddInCatText) {
            if (activeCategoryFilter !== 'all') {
                btnAddInCatText.textContent = `+ Thêm SP vào danh mục [${activeCategoryFilter}]`;
            } else {
                btnAddInCatText.textContent = `+ Thêm sản phẩm vào danh mục`;
            }
        }
    }

    window.filterByCategory = function (catName) {
        activeCategoryFilter = catName;
        renderCategoryChips();
        renderProductsList();
    };

    function renderProductsList() {
        if (!productsListContainer) return;
        const q = (prodSearchInput ? prodSearchInput.value : '').toLowerCase().trim();

        let filtered = products.filter(p => {
            if (activeCategoryFilter !== 'all' && p.category !== activeCategoryFilter) return false;
            if (q) {
                const matchName = (p.name || '').toLowerCase().includes(q);
                const matchCat = (p.category || '').toLowerCase().includes(q);
                const matchBrand = (p.brand || '').toLowerCase().includes(q);
                const matchSku = (p.variants || []).some(v => (v.sku || '').toLowerCase().includes(q));
                if (!matchName && !matchCat && !matchBrand && !matchSku) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            productsListContainer.innerHTML = `
                <div class="card" style="text-align:center;padding:40px 20px;color:var(--text-secondary);">
                    <i class="fa-solid fa-boxes-stacked" style="font-size:2.5rem;color:var(--text-muted);margin-bottom:12px;"></i>
                    <p style="margin-bottom:12px;">Chưa có sản phẩm nào ${activeCategoryFilter !== 'all' ? `trong danh mục <strong>${escapeHtml(activeCategoryFilter)}</strong>` : ''}.</p>
                    <button type="button" class="btn btn-primary btn-sm" data-com-act="create-prod-in-active-cat">
                        <i class="fa-solid fa-plus"></i> Tạo sản phẩm ngay
                    </button>
                </div>
            `;
            return;
        }

        if (currentViewMode === 'table') {
            let tableRows = '';
            filtered.forEach(p => {
                normalizeProduct(p);
                const originalIdx = products.indexOf(p);
                const totalStock = (p.variants || []).reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
                const minPrice = (p.variants || []).reduce((min, v) => (Number(v.price) < min ? Number(v.price) : min), (p.variants && p.variants[0]) ? Number(p.variants[0].price) : 0);
                const stockBadge = totalStock > 10 ?
                    `<span class="pill" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;font-size:0.72rem;"><i class="fa-solid fa-check"></i> Còn (${totalStock})</span>` :
                    (totalStock > 0 ? `<span class="pill" style="background:#fffbeb;color:#b45309;border:1px solid #fde68a;font-size:0.72rem;"><i class="fa-solid fa-triangle-exclamation"></i> Ít (${totalStock})</span>` :
                    `<span class="pill" style="background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;font-size:0.72rem;"><i class="fa-solid fa-xmark"></i> Hết hàng</span>`);

                const skuBadges = (p.variants || []).map(v => `<span class="mono" style="font-size:0.72rem;background:var(--bg-canvas,#f1f5f9);padding:2px 6px;border-radius:4px;border:1px solid var(--border-color,#e2e8f0);margin-right:4px;display:inline-block;margin-bottom:2px;">${escapeHtml(v.sku || 'SKU')} (${escapeHtml(v.label || 'Mẫu')}): ${formatMoney(v.price)}đ</span>`).join('');

                tableRows += `
                    <tr class="com-prod-row" style="border-bottom:1px solid var(--border-color,#f1f5f9);transition:background 0.15s ease;">
                        <td style="padding:10px 12px;vertical-align:middle;">
                            <img src="${escapeHtml(p.image || getDefaultThumb())}" onerror="this.onerror=null; this.src=getDefaultThumb();" alt="${escapeHtml(p.name)}" style="width:46px;height:46px;object-fit:cover;border-radius:8px;border:1px solid var(--border-color,#e2e8f0);cursor:pointer;" data-com-act="edit-prod" data-idx="${originalIdx}">
                        </td>
                        <td style="padding:10px 12px;vertical-align:middle;">
                            <div style="font-weight:700;color:var(--text-primary);cursor:pointer;font-size:0.92rem;" data-com-act="edit-prod" data-idx="${originalIdx}">
                                ${escapeHtml(p.name)}
                            </div>
                            <div style="display:flex;align-items:center;gap:6px;margin-top:2px;font-size:0.75rem;">
                                ${p.brand ? `<span class="muted-text"><i class="fa-solid fa-trademark"></i> ${escapeHtml(p.brand)}</span>` : ''}
                                ${p.badge ? `<span class="pill" style="background:#fdf2f8;color:#be185d;border:1px solid #fbcfe8;font-size:0.68rem;padding:1px 6px;">${escapeHtml(p.badge)}</span>` : ''}
                            </div>
                        </td>
                        <td style="padding:10px 12px;vertical-align:middle;">
                            <span class="pill" style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;font-size:0.72rem;font-weight:600;">
                                <i class="fa-solid fa-tag"></i> ${escapeHtml(p.category || 'Chưa phân loại')}
                            </span>
                        </td>
                        <td style="padding:10px 12px;vertical-align:middle;">
                            <div style="display:flex;flex-wrap:wrap;gap:4px;max-width:280px;">
                                ${skuBadges || '<span class="muted-text" style="font-size:0.75rem;">Chưa có SKU</span>'}
                            </div>
                        </td>
                        <td style="padding:10px 12px;vertical-align:middle;text-align:right;">
                            <strong style="color:#e11d48;font-size:0.95rem;">${formatMoney(minPrice)} đ</strong>
                        </td>
                        <td style="padding:10px 12px;vertical-align:middle;text-align:center;">
                            <strong>${totalStock}</strong>
                        </td>
                        <td style="padding:10px 12px;vertical-align:middle;text-align:center;">
                            ${stockBadge}
                        </td>
                        <td style="padding:10px 12px;vertical-align:middle;text-align:right;">
                            <div style="display:inline-flex;gap:4px;align-items:center;">
                                <a href="/shop/${encodeURIComponent(STORE_ID)}#${escapeHtml(p.id)}" target="_blank" class="btn btn-ghost btn-xs" style="color:var(--primary-accent);padding:4px 6px;" title="Xem sản phẩm trên Shop">
                                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                                </a>
                                <button type="button" class="btn btn-secondary btn-xs" style="padding:4px 8px;" data-com-act="edit-prod" data-idx="${originalIdx}" title="Sửa sản phẩm">
                                    <i class="fa-solid fa-pen"></i> Sửa
                                </button>
                                <button type="button" class="btn btn-ghost btn-xs" style="color:#dc2626;padding:4px 6px;" data-com-act="delete-prod" data-idx="${originalIdx}" title="Xóa sản phẩm">
                                    <i class="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            });

            productsListContainer.innerHTML = `
                <div class="card" style="padding:0;overflow:hidden;border:1px solid var(--border-color,#e2e8f0);border-radius:12px;background:#fff;">
                    <div style="overflow-x:auto;">
                        <table style="width:100%;border-collapse:collapse;margin:0;font-size:0.84rem;">
                            <thead>
                                <tr style="background:var(--bg-subtle,#f8fafc);border-bottom:1px solid var(--border-color,#e2e8f0);font-size:0.75rem;text-transform:uppercase;color:var(--text-muted,#64748b);letter-spacing:0.04em;">
                                    <th style="padding:10px 12px;text-align:left;width:56px;">Ảnh</th>
                                    <th style="padding:10px 12px;text-align:left;">Tên & Thương hiệu</th>
                                    <th style="padding:10px 12px;text-align:left;">Danh mục</th>
                                    <th style="padding:10px 12px;text-align:left;">SKU / Phân loại</th>
                                    <th style="padding:10px 12px;text-align:right;">Giá bán</th>
                                    <th style="padding:10px 12px;text-align:center;">Kho</th>
                                    <th style="padding:10px 12px;text-align:center;">Trạng thái</th>
                                    <th style="padding:10px 12px;text-align:right;width:120px;">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${tableRows}
                            </tbody>
                        </table>
                    </div>
                </div>
            `;
            return;
        }

        let html = '';
        filtered.forEach((p, idx) => {
            const originalIdx = products.indexOf(p);
            const totalStock = (p.variants || []).reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
            const minPrice = (p.variants || []).reduce((min, v) => (Number(v.price) < min ? Number(v.price) : min), (p.variants && p.variants[0]) ? Number(p.variants[0].price) : 0);
            const stockBadge = totalStock > 10 ?
                `<span class="pill" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;"><i class="fa-solid fa-check"></i> Còn hàng (${totalStock})</span>` :
                (totalStock > 0 ? `<span class="pill" style="background:#fffbeb;color:#b45309;border:1px solid #fde68a;"><i class="fa-solid fa-triangle-exclamation"></i> Sắp hết (${totalStock})</span>` :
                `<span class="pill" style="background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;"><i class="fa-solid fa-xmark"></i> Hết hàng</span>`);

            html += `
                <div class="card" style="padding:14px;border:1px solid var(--border-color);border-radius:12px;background:#fff;transition:box-shadow 0.15s ease;">
                    <div style="display:flex;gap:16px;align-items:flex-start;">
                        <img src="${escapeHtml(p.image || getDefaultThumb())}" onerror="this.onerror=null; this.src=getDefaultThumb();" alt="${escapeHtml(p.name)}" class="prod-card-thumb" data-com-act="edit-prod" data-idx="${originalIdx}">
                        <div style="flex:1;min-width:0;">
                            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:4px;">
                                <div>
                                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:2px;">
                                        <span class="pill" style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;font-size:0.72rem;font-weight:700;">
                                            <i class="fa-solid fa-tag"></i> ${escapeHtml(p.category || 'Chưa phân loại')}
                                        </span>
                                        ${p.badge ? `<span class="pill" style="background:#fdf2f8;color:#be185d;border:1px solid #fbcfe8;font-size:0.72rem;font-weight:700;">${escapeHtml(p.badge)}</span>` : ''}
                                        ${stockBadge}
                                    </div>
                                    <h3 style="margin:0 0 4px 0;font-size:1.05rem;font-weight:700;color:var(--text-primary);cursor:pointer;" data-com-act="edit-prod" data-idx="${originalIdx}">
                                        ${escapeHtml(p.name)}
                                    </h3>
                                    ${p.brand ? `<div class="muted-text" style="font-size:0.8rem;margin-bottom:6px;"><i class="fa-solid fa-trademark"></i> ${escapeHtml(p.brand)}</div>` : ''}
                                </div>
                                <div style="text-align:right;">
                                    <div style="font-size:1.15rem;font-weight:800;color:#e11d48;">${formatMoney(minPrice)} đ</div>
                                    <div class="muted-text" style="font-size:0.75rem;">${(p.variants || []).length} quy cách / phân loại</div>
                                </div>
                            </div>

                            <p style="font-size:0.84rem;color:var(--text-secondary);margin:0 0 10px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.45;">
                                ${escapeHtml(p.desc || 'Chưa có mô tả chi tiết.')}
                            </p>

                            <!-- Variants list -->
                            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
                                ${(p.variants || []).map(v => `
                                    <div style="font-size:0.76rem;background:var(--bg-canvas);border:1px solid var(--border-color);padding:3px 8px;border-radius:6px;display:inline-flex;gap:6px;align-items:center;">
                                        <span class="mono" style="font-weight:600;color:#475569;">${escapeHtml(v.sku || 'SKU')}</span>
                                        <span>${escapeHtml(v.label || 'Mặc định')}</span>
                                        <strong style="color:#e11d48;">${formatMoney(v.price)} đ</strong>
                                        <span class="muted-text">(Kho: ${v.stock || 0})</span>
                                    </div>
                                `).join('')}
                            </div>

                            <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px dashed var(--border-color);padding-top:10px;">
                                <div style="display:flex;gap:6px;align-items:center;">
                                    <a href="/shop/shophongto#${escapeHtml(p.id)}" target="_blank" class="btn btn-ghost btn-xs" style="color:var(--primary-accent);" title="Xem sản phẩm trên web shop">
                                        <i class="fa-solid fa-arrow-up-right-from-square"></i> Xem trên Shop
                                    </a>
                                </div>
                                <div style="display:flex;gap:6px;">
                                    <button type="button" class="btn btn-secondary btn-xs" data-com-act="edit-prod" data-idx="${originalIdx}">
                                        <i class="fa-solid fa-pen"></i> Sửa
                                    </button>
                                    <button type="button" class="btn btn-ghost btn-xs" style="color:#dc2626;" data-com-act="delete-prod" data-idx="${originalIdx}" title="Xóa sản phẩm">
                                        <i class="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });

        productsListContainer.innerHTML = html;
    }

    function renderCategoriesList() {
        if (!categoriesListContainer) return;
        if (categories.length === 0) {
            categoriesListContainer.innerHTML = `
                <div class="card" style="grid-column:1/-1;text-align:center;padding:40px 20px;">
                    <i class="fa-solid fa-folder-open" style="font-size:2.5rem;color:var(--text-muted);margin-bottom:12px;"></i>
                    <p>Chưa có danh mục nào. Hãy bấm <strong>"Thêm danh mục mới"</strong> để phân loại sản phẩm.</p>
                </div>
            `;
            return;
        }

        let html = '';
        categories.forEach(c => {
            const prodsInCat = products.filter(p => p.category === c.name);
            html += `
                <div class="card" style="padding:16px;border:1px solid var(--border-color);border-radius:12px;background:#fff;display:flex;flex-direction:column;justify-content:space-between;">
                    <div>
                        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:8px;">
                            <div style="display:flex;align-items:center;gap:10px;">
                                <div style="width:40px;height:40px;border-radius:10px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0;">
                                    <i class="${escapeHtml(c.icon || 'fa-solid fa-folder')}"></i>
                                </div>
                                <div>
                                    <h4 style="margin:0 0 2px 0;font-size:1rem;font-weight:700;color:var(--text-primary);">${escapeHtml(c.name)}</h4>
                                    <span class="pill" style="font-size:0.7rem;background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;">${prodsInCat.length} sản phẩm</span>
                                </div>
                            </div>
                            <div style="display:flex;gap:4px;">
                                <button type="button" class="btn btn-ghost btn-xs" data-com-act="edit-cat" data-cat-id="${escapeHtml(c.id)}" title="Sửa tên danh mục">
                                    <i class="fa-solid fa-pen"></i>
                                </button>
                                <button type="button" class="btn btn-ghost btn-xs" style="color:#dc2626;" data-com-act="delete-cat" data-cat-id="${escapeHtml(c.id)}" title="Xóa danh mục">
                                    <i class="fa-solid fa-trash"></i>
                                </button>
                            </div>
                        </div>

                        <p style="font-size:0.8rem;color:var(--text-secondary);margin:0 0 12px 0;line-height:1.4;">
                            ${escapeHtml(c.desc || 'Chưa có mô tả cho ngành hàng này.')}
                        </p>

                        <!-- Danh sách sản phẩm thu nhỏ -->
                        <div style="margin-bottom:14px;background:var(--bg-canvas);border-radius:8px;padding:8px;max-height:110px;overflow-y:auto;">
                            ${prodsInCat.length > 0 ? prodsInCat.map(p => `
                                <div style="font-size:0.75rem;padding:3px 0;display:flex;justify-content:space-between;border-bottom:1px solid rgba(0,0,0,0.04);">
                                    <span style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:200px;">• ${escapeHtml(p.name)}</span>
                                    <span class="muted-text mono">${p.variants ? p.variants.length : 1} mẫu</span>
                                </div>
                            `).join('') : '<div class="muted-text" style="font-size:0.75rem;text-align:center;padding:4px 0;">Chưa có sản phẩm nào</div>'}
                        </div>
                    </div>

                    <!-- Nút trọng tâm theo yêu cầu người dùng: "+ Thêm sản phẩm vào danh mục này" -->
                    <div>
                        <button type="button" class="btn btn-primary btn-sm" style="width:100%;font-size:0.8rem;" data-com-act="add-prod-for-cat" data-cat="${escapeHtml(c.name)}">
                            <i class="fa-solid fa-plus"></i> <strong>+ Thêm sản phẩm vào danh mục này</strong>
                        </button>
                    </div>
                </div>
            `;
        });

        categoriesListContainer.innerHTML = html;
    }

    function renderInventoryTable() {
        if (!inventoryTableBody) return;
        let rows = '';
        products.forEach(p => {
            (p.variants || []).forEach(v => {
                const stock = Number(v.stock) || 0;
                const statusHtml = stock > 10 ?
                    '<span class="pill" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;">Dồi dào</span>' :
                    (stock > 0 ? '<span class="pill" style="background:#fffbeb;color:#b45309;border:1px solid #fde68a;">Cảnh báo tồn</span>' :
                    '<span class="pill" style="background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;">Hết hàng</span>');

                rows += `
                    <tr>
                        <td class="mono" style="font-weight:700;">${escapeHtml(v.sku || '')}</td>
                        <td>
                            <strong>${escapeHtml(p.name)}</strong>
                            <div class="muted-text" style="font-size:0.75rem;">Quy cách: ${escapeHtml(v.label || '')} | DM: ${escapeHtml(p.category || '')}</div>
                        </td>
                        <td style="font-weight:700;color:#e11d48;">${formatMoney(v.price)} đ</td>
                        <td style="font-weight:700;font-size:0.95rem;">${stock}</td>
                        <td>${statusHtml}</td>
                        <td style="text-align:right;">
                            <button type="button" class="btn btn-secondary btn-xs" data-com-act="inward-sku" data-sku="${escapeHtml(v.sku)}">
                                <i class="fa-solid fa-boxes-packing"></i> Nhập hàng
                            </button>
                        </td>
                    </tr>
                `;
            });
        });

        inventoryTableBody.innerHTML = rows || '<tr><td colspan="6" style="text-align:center;" class="muted-text">Chưa có dữ liệu tồn kho</td></tr>';
    }

    function renderOrdersTable() {
        if (!ordersTableBody) return;
        try {
            const cached = localStorage.getItem(LS_ORDERS_KEY);
            if (cached) orders = JSON.parse(cached);
        } catch (e) {}

        if (!orders || orders.length === 0) {
            ordersTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;" class="muted-text">Chưa có đơn đặt hàng nào phát sinh trên website</td></tr>';
            return;
        }

        let rows = '';
        orders.slice().reverse().forEach(o => {
            rows += `
                <tr>
                    <td class="mono" style="font-weight:700;color:var(--primary-accent);">${escapeHtml(o.id || '')}</td>
                    <td>
                        <strong>${escapeHtml(o.customerName || 'Khách lẻ')}</strong>
                        <div class="muted-text" style="font-size:0.75rem;">SĐT: ${escapeHtml(o.customerPhone || '')} | ${escapeHtml(o.customerAddress || '')}</div>
                    </td>
                    <td>
                        <strong>${escapeHtml(o.productName || '')}</strong>
                        <div class="muted-text" style="font-size:0.75rem;">SKU: ${escapeHtml(o.sku || '')} | SL: ${o.quantity || 1}</div>
                    </td>
                    <td style="font-weight:800;color:#e11d48;">${formatMoney(o.totalAmount || 0)} đ</td>
                    <td><span class="pill" style="background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;">${escapeHtml(o.paymentMethod || 'VietQR')}</span></td>
                    <td><span class="pill" style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;">${escapeHtml(o.status || 'Chờ xác nhận')}</span></td>
                </tr>
            `;
        });
        ordersTableBody.innerHTML = rows;
    }

    function updateKpis() {
        const elTotalProds = document.getElementById('comTotalProds') || document.getElementById('kpiTotalProds');
        const elTotalSkus = document.getElementById('comTotalSkus') || document.getElementById('kpiTotalCats');
        const elLowStock = document.getElementById('comLowStock') || document.getElementById('kpiLowStock');
        const elOpenOrders = document.getElementById('comOpenOrders') || document.getElementById('kpiInventoryVal');

        let totalSkus = 0;
        let lowStockCount = 0;
        let totalVal = 0;
        products.forEach(p => {
            (p.variants || []).forEach(v => {
                totalSkus++;
                const stock = Number(v.stock) || 0;
                const price = Number(v.price) || 0;
                if (stock <= 5) lowStockCount++;
                totalVal += stock * price;
            });
        });

        if (elTotalProds) elTotalProds.textContent = products.length;
        if (elTotalSkus) elTotalSkus.textContent = totalSkus;
        if (elLowStock) elLowStock.textContent = lowStockCount + ' SKU';
        if (elOpenOrders) elOpenOrders.textContent = (orders || []).length;
    }

    // Modal Actions: Add / Edit Product
    window.openAddProductModalForCategory = function (categoryName) {
        lockedCategoryForNewProd = categoryName || null;
        if (editProdIndex) editProdIndex.value = '-1';
        if (prodModalTitle) {
            prodModalTitle.innerHTML = categoryName ?
                `<i class="fa-solid fa-folder-plus" style="color:var(--primary-accent);margin-right:6px;"></i> Thêm sản phẩm vào danh mục: <strong>${escapeHtml(categoryName)}</strong>` :
                'Thêm sản phẩm mới';
        }

        // Reset inputs
        if (prodImagePreview) {
            prodImagePreview.src = getDefaultThumb();
            prodImagePreview.onerror = function () { this.src = getDefaultThumb(); };
        }
        if (prodImageUrl) prodImageUrl.value = '';
        if (newProdName) newProdName.value = '';
        if (newProdBrand) newProdBrand.value = 'Shop Hồng Tỏ';
        if (newProdBadge) newProdBadge.value = '';
        if (newProdDesc) newProdDesc.value = '';
        if (newProdVar) newProdVar.value = 'Hộp tiêu chuẩn';
        if (newProdSku) newProdSku.value = '';
        if (newProdPrice) newProdPrice.value = '';
        if (newProdStock) newProdStock.value = '10';

        populateCategorySelect();
        if (categoryName && newProdCatSelect) {
            newProdCatSelect.value = categoryName;
            newProdCatSelect.disabled = true;
            if (lockedCatNotice) lockedCatNotice.style.display = 'inline-block';
            if (newProdCat) newProdCat.value = categoryName;
        } else {
            if (newProdCatSelect) newProdCatSelect.disabled = false;
            if (lockedCatNotice) lockedCatNotice.style.display = 'none';
            if (newProdCat) newProdCat.value = '';
        }

        if (prodModal) prodModal.classList.add('open');
    };

    window.editProduct = function (idx) {
        const p = products[idx];
        if (!p) return;
        normalizeProduct(p);
        lockedCategoryForNewProd = null;
        if (editProdIndex) editProdIndex.value = idx;
        if (prodModalTitle) prodModalTitle.textContent = 'Chỉnh sửa sản phẩm: ' + (p.name || '');

        if (prodImagePreview) {
            prodImagePreview.src = p.image || getDefaultThumb();
            prodImagePreview.onerror = function () { this.src = getDefaultThumb(); };
        }
        if (prodImageUrl) prodImageUrl.value = p.image || '';
        if (newProdName) newProdName.value = p.name || '';
        if (newProdBrand) newProdBrand.value = p.brand || '';
        if (newProdBadge) newProdBadge.value = p.badge || '';
        if (newProdDesc) newProdDesc.value = p.desc || '';

        populateCategorySelect();
        const curCat = p.category || p.category_name || (categories.find(c => c.id === (p.category_id || p.categoryId))?.name) || '';
        if (newProdCatSelect) {
            if (curCat) {
                const exists = Array.from(newProdCatSelect.options).some(opt => opt.value === curCat);
                if (!exists) {
                    const opt = document.createElement('option');
                    opt.value = curCat;
                    opt.textContent = curCat;
                    newProdCatSelect.appendChild(opt);
                }
                newProdCatSelect.value = curCat;
            } else {
                newProdCatSelect.value = '';
            }
            newProdCatSelect.disabled = false;
        }
        if (lockedCatNotice) lockedCatNotice.style.display = 'none';
        if (newProdCat) newProdCat.value = curCat;

        const firstVar = (p.variants && p.variants[0]) || {};
        if (newProdVar) newProdVar.value = firstVar.label || 'Tiêu chuẩn';
        if (newProdSku) newProdSku.value = firstVar.sku || p.sku || '';
        if (newProdPrice) newProdPrice.value = (firstVar.price !== undefined && firstVar.price !== '') ? firstVar.price : (p.price || '');
        if (newProdStock) newProdStock.value = (firstVar.stock !== undefined && firstVar.stock !== '') ? firstVar.stock : (p.stock || '0');

        if (prodModal) prodModal.classList.add('open');
    };

    window.deleteProduct = async function (idx) {
        const p = products[idx];
        if (!p) return;
        if (!confirm(`Bạn có chắc muốn xóa sản phẩm "${p.name}"?`)) return;

        updateSyncStatus('saving', 'Đang xóa sản phẩm...');
        try {
            const res = await fetch(`/api/tenant/products?id=${encodeURIComponent(p.id)}&storeId=${encodeURIComponent(STORE_ID)}`, { method: 'DELETE' });
            const result = await res.json();
            if (!res.ok || !result.ok) throw new Error('Delete failed');
            products = products.filter(item => item.id !== p.id);
            localStorage.setItem(LS_PRODS_KEY, JSON.stringify(products));
            updateSyncStatus('synced', 'Đã xóa sản phẩm trên máy chủ');
            renderAll();
            return;
        } catch (e) {
            console.warn('[Delete Prod Error]', e);
        }

        updateSyncStatus('offline', 'Chưa xóa được trên máy chủ');
        alert('Chưa xác nhận được thao tác xóa. Hãy tải lại danh sách trước khi thử lại.');
    };

    async function saveProductFromModal() {
        const name = (newProdName ? newProdName.value : '').trim();
        if (!name) {
            alert('Vui lòng nhập tên sản phẩm.');
            if (newProdName) newProdName.focus();
            return;
        }

        let cat = '';
        if (newProdCatSelect && !newProdCatSelect.disabled) {
            cat = newProdCatSelect.value;
        } else if (newProdCat) {
            cat = newProdCat.value;
        }
        if (!cat) {
            alert('Vui lòng chọn danh mục cho sản phẩm.');
            return;
        }

        const price = Number(newProdPrice ? newProdPrice.value : 0) || 0;
        if (price <= 0) {
            alert('Vui lòng nhập giá bán hợp lệ.');
            if (newProdPrice) newProdPrice.focus();
            return;
        }

        const idx = Number(editProdIndex ? editProdIndex.value : -1);
        const image = (prodImageUrl ? prodImageUrl.value : '').trim();
        const brand = (newProdBrand ? newProdBrand.value : '').trim();
        const badge = (newProdBadge ? newProdBadge.value : '').trim();
        const desc = (newProdDesc ? newProdDesc.value : '').trim();
        const varLabel = (newProdVar ? newProdVar.value : '').trim() || 'Mặc định';
        const sku = (newProdSku ? newProdSku.value : '').trim() || ('SKU-' + Date.now().toString().slice(-6));
        const stock = Number(newProdStock ? newProdStock.value : 0) || 0;

        let prodData = null;
        if (idx >= 0 && products[idx]) {
            // Edit existing
            prodData = {
                ...products[idx],
                name,
                category: cat,
                brand,
                badge,
                desc,
                image,
                price: price,
                stock: stock,
                sku: sku,
                variants: [
                    { sku, label: varLabel, price, stock }
                ]
            };
        } else {
            // Add new
            const id = 'PRD-' + Date.now().toString().slice(-6);
            prodData = {
                id,
                name,
                category: cat,
                brand,
                badge,
                desc,
                image,
                price: price,
                stock: stock,
                sku: sku,
                status: 'active',
                variants: [
                    { sku, label: varLabel, price, stock }
                ]
            };
        }

        updateSyncStatus('saving', 'Đang lưu sản phẩm lên máy chủ...');

        const targetCat = categories.find(c => c.name === cat || c.id === cat);
        const resolvedCatId = targetCat ? targetCat.id : (cat.startsWith('cat') ? cat : null);
        try {
            const res = await fetch('/api/tenant/products?storeId=' + encodeURIComponent(STORE_ID), {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...prodData,
                    price,
                    stock,
                    sku,
                    category: cat,
                    categoryName: cat,
                    category_id: resolvedCatId,
                    categoryId: resolvedCatId,
                    storeId: STORE_ID,
                    product: prodData
                })
            });
            if (res.ok) {
                const data = await res.json();
                if (data.ok) {
                    if (idx >= 0) {
                        products[idx] = prodData;
                    } else {
                        products.unshift(prodData);
                    }
                    localStorage.setItem(LS_PRODS_KEY, JSON.stringify(products));
                    await loadCatalogFromServer();
                    updateSyncStatus('synced', 'Đã lưu sản phẩm lên máy chủ');
                    closeModals();
                    return;
                }
            }
        } catch (e) {
            console.warn('[Save Prod API]', e);
        }

        updateSyncStatus('offline', 'Chưa lưu được trên máy chủ');
        alert('Máy chủ chưa xác nhận thay đổi. Nội dung vẫn còn trong cửa sổ chỉnh sửa.');
    }

    // Category Modal Actions
    window.openAddCategoryModal = function () {
        if (editCatId) editCatId.value = '';
        if (catModalTitle) catModalTitle.innerHTML = '<i class="fa-solid fa-folder-plus" style="color:var(--primary-accent);margin-right:6px;"></i> Thêm danh mục ngành hàng';
        if (catNameInput) catNameInput.value = '';
        if (catIconInput) catIconInput.value = 'fa-solid fa-folder';
        if (catOrderInput) catOrderInput.value = (categories.length + 1);
        if (catDescInput) catDescInput.value = '';
        if (catModal) catModal.classList.add('open');
    };

    window.openEditCategoryModal = function (catId) {
        const c = categories.find(item => item.id === catId);
        if (!c) return;
        if (editCatId) editCatId.value = c.id;
        if (catModalTitle) catModalTitle.innerHTML = '<i class="fa-solid fa-pen-to-square" style="color:var(--primary-accent);margin-right:6px;"></i> Chỉnh sửa danh mục: ' + escapeHtml(c.name);
        if (catNameInput) catNameInput.value = c.name || '';
        if (catIconInput) catIconInput.value = c.icon || 'fa-solid fa-folder';
        if (catOrderInput) catOrderInput.value = c.sortOrder || 1;
        if (catDescInput) catDescInput.value = c.desc || '';
        if (catModal) catModal.classList.add('open');
    };

    window.deleteCategory = async function (catId) {
        const c = categories.find(item => item.id === catId);
        if (!c) return;
        const count = products.filter(p => p.category === c.name).length;
        if (count > 0) {
            if (!confirm(`Danh mục "${c.name}" đang có ${count} sản phẩm. Xóa danh mục này sẽ chuyển các sản phẩm sang "Chưa phân loại". Bạn có chắc muốn xóa?`)) {
                return;
            }
        } else {
            if (!confirm(`Bạn có chắc muốn xóa danh mục "${c.name}"?`)) return;
        }

        updateSyncStatus('saving', 'Đang xóa danh mục...');
        try {
            const res = await fetch(`/api/tenant/categories?id=${encodeURIComponent(catId)}&storeId=${encodeURIComponent(STORE_ID)}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                categories = categories.filter(item => item.id !== catId);
                // Cập nhật sản phẩm liên quan
                products.forEach(p => {
                    if (p.category === c.name) p.category = 'Chưa phân loại';
                });
                localStorage.setItem(LS_CATS_KEY, JSON.stringify(categories));
                localStorage.setItem(LS_PRODS_KEY, JSON.stringify(products));
                updateSyncStatus('synced', 'Đã xóa danh mục trên máy chủ');
                renderAll();
                return;
            }
        } catch (e) {
            console.warn('[Delete Cat Error]', e);
        }

        // Fallback local
        categories = categories.filter(item => item.id !== catId);
        localStorage.setItem(LS_CATS_KEY, JSON.stringify(categories));
        updateSyncStatus('offline', 'Đã xóa danh mục cục bộ');
        renderAll();
    };

    async function saveCategoryFromModal() {
        const name = (catNameInput ? catNameInput.value : '').trim();
        if (!name) {
            alert('Vui lòng nhập tên danh mục.');
            if (catNameInput) catNameInput.focus();
            return;
        }

        const id = (editCatId ? editCatId.value : '').trim() || ('cat_' + Date.now().toString().slice(-6));
        const icon = (catIconInput ? catIconInput.value : '').trim() || 'fa-solid fa-folder';
        const sortOrder = Number(catOrderInput ? catOrderInput.value : 1) || 1;
        const desc = (catDescInput ? catDescInput.value : '').trim();

        const catData = { id, name, icon, sortOrder, desc };

        updateSyncStatus('saving', 'Đang lưu danh mục lên máy chủ...');
        try {
            const res = await fetch('/api/tenant/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ storeId: STORE_ID, ...catData, category: catData })
            });
            if (res.ok) {
                const data = await res.json();
                if (data.ok) {
                    const existingIdx = categories.findIndex(c => c.id === id);
                    if (existingIdx >= 0) {
                        const oldName = categories[existingIdx].name;
                        categories[existingIdx] = catData;
                        // Đổi tên danh mục trong các sản phẩm
                        if (oldName !== name) {
                            products.forEach(p => {
                                if (p.category === oldName) p.category = name;
                            });
                            localStorage.setItem(LS_PRODS_KEY, JSON.stringify(products));
                        }
                    } else {
                        categories.push(catData);
                    }
                    localStorage.setItem(LS_CATS_KEY, JSON.stringify(categories));
                    updateSyncStatus('synced', 'Đã lưu danh mục lên máy chủ');
                    closeModals();
                    renderAll();
                    return;
                }
            }
        } catch (e) {
            console.warn('[Save Cat Error]', e);
        }

        // Fallback local
        const existingIdx = categories.findIndex(c => c.id === id);
        if (existingIdx >= 0) {
            categories[existingIdx] = catData;
        } else {
            categories.push(catData);
        }
        localStorage.setItem(LS_CATS_KEY, JSON.stringify(categories));
        updateSyncStatus('offline', 'Đã lưu danh mục cục bộ');
        closeModals();
        renderAll();
    }

    // Reset Catalog to Default
    window.resetHongToCatalog = async function () {
        if (!confirm('Khôi phục danh mục và 6 sản phẩm chuẩn gốc của Shop Hồng Tỏ trên máy chủ? Thao tác này sẽ làm mới dữ liệu về trạng thái ban đầu.')) {
            return;
        }
        updateSyncStatus('saving', 'Đang khôi phục catalog chuẩn...');
        try {
            const res = await fetch('/api/tenant/catalog/reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ storeId: STORE_ID })
            });
            if (res.ok) {
                await loadCatalogFromServer();
                alert('Đã khôi phục thành công danh mục và 6 sản phẩm chuẩn của Shop Hồng Tỏ!');
                return;
            }
        } catch (e) {
            console.error(e);
        }
        alert('Khôi phục thất bại, vui lòng kiểm tra kết nối mạng.');
    };

    // Quick Add Category prompt
    function quickAddCategory() {
        const name = prompt('Nhập tên danh mục ngành hàng mới:');
        if (!name || !name.trim()) return;
        const cleanName = name.trim();
        const id = 'cat_' + Date.now().toString().slice(-6);
        const newCat = { id, name: cleanName, icon: 'fa-solid fa-folder', sortOrder: categories.length + 1, desc: '' };

        fetch('/api/tenant/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ storeId: STORE_ID, ...newCat, category: newCat })
        }).then(r => r.json()).then(data => {
            const addedCat = data && data.ok ? { ...newCat, id: data.id || newCat.id } : newCat;
            if (!categories.some(c => c.id === addedCat.id || c.name === addedCat.name)) {
                categories.push(addedCat);
            }
            localStorage.setItem(LS_CATS_KEY, JSON.stringify(categories));
            populateCategorySelect();
            if (newProdCatSelect) newProdCatSelect.value = cleanName;
            renderCategoryChips();
            renderCategoriesList();
        }).catch(err => {
            if (!categories.some(c => c.id === newCat.id || c.name === newCat.name)) {
                categories.push(newCat);
            }
            localStorage.setItem(LS_CATS_KEY, JSON.stringify(categories));
            populateCategorySelect();
            if (newProdCatSelect) newProdCatSelect.value = cleanName;
            renderCategoryChips();
            renderCategoriesList();
        });
    }

    // Stock Inward
    window.openInwardForSku = function (targetSku) {
        if (!stockInwardSkuSelect) return;
        let opts = '';
        products.forEach(p => {
            (p.variants || []).forEach(v => {
                opts += `<option value="${escapeHtml(v.sku)}" ${v.sku === targetSku ? 'selected' : ''}>[${escapeHtml(v.sku)}] ${escapeHtml(p.name)} - ${escapeHtml(v.label || '')} (Hiện có: ${v.stock || 0})</option>`;
            });
        });
        stockInwardSkuSelect.innerHTML = opts;
        if (stockInwardQty) stockInwardQty.value = '10';
        if (stockInwardNote) stockInwardNote.value = 'Nhập lô hàng mới';
        if (stockInwardModal) stockInwardModal.classList.add('open');
    };

    async function saveStockInward() {
        const sku = stockInwardSkuSelect ? stockInwardSkuSelect.value : '';
        const qty = Number(stockInwardQty ? stockInwardQty.value : 0) || 0;
        const note = stockInwardNote ? stockInwardNote.value.trim() : 'Nhập lô hàng mới';
        if (!sku || qty <= 0) {
            alert('Vui lòng chọn SKU và số lượng nhập hợp lệ.');
            return;
        }

        const idempotencyKey = 'inflow-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
        updateSyncStatus('saving', 'Đang ghi sổ nhập kho...');

        try {
            const res = await fetch('/api/tenant/inventory/inflow', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    storeId: STORE_ID,
                    sku: sku,
                    qty: qty,
                    unit_cost_vnd: 0,
                    idempotency_key: idempotencyKey,
                    note: note
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || data.error || 'Lỗi nhập kho');

            updateSyncStatus('synced', 'Đã ghi sổ nhập kho thành công');
            closeModals();
            await loadCatalogFromServer();
        } catch (err) {
            console.warn('[Inflow] Server inflow failed, falling back:', err);
            updateSyncStatus('error', err.message);
            alert('Lỗi nhập kho: ' + err.message);
        }
    }

    function getDefaultThumb() {
        return (STORE_ID === 'thao-rita') ? '/saas-ui/demos/sdvico/images/thuraya-mnb01.jpg' : '/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png';
    }

    // Image Picker from Media Hub
    const SHOP_MEDIA_LIBRARIES = {
        'shophongto': [
            { name: 'Lancôme Trésor', url: '/saas-ui/assets/images/shophongto/lancome-tresor.png' },
            { name: 'Elizabeth Arden White Tea', url: '/saas-ui/assets/images/shophongto/elizabeth-arden-white-tea.png' },
            { name: 'Hộp yến sào đỏ ánh kim', url: '/saas-ui/assets/images/shophongto/hop-qua-tet-yen-sao-do-anh-kim.png' },
            { name: 'Hộp quà Tết hoa xanh', url: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-xanh.png' },
            { name: 'Hộp quà Tết hoa đỏ', url: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-do.png' },
            { name: 'Bộ sưu tập Tết 2026', url: '/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png' }
        ],
        'thao-rita': [
            { name: 'Thuraya Marine Star MNB-01', url: '/saas-ui/demos/sdvico/images/thuraya-mnb01.jpg' },
            { name: 'GSHT Viettel S-Tracking VMS', url: '/saas-ui/demos/sdvico/images/viettel-s-tracking.jpg' },
            { name: 'Điện thoại vệ tinh Thuraya XT-Pro', url: '/saas-ui/demos/sdvico/images/thuraya-xt-pro.jpg' },
            { name: 'Bộ đàm hàng hải VHF SEA-40', url: '/saas-ui/demos/sdvico/images/sea-40.jpg' },
            { name: 'Phao EPIRB SF-50 GPS', url: '/saas-ui/demos/sdvico/images/sf-50.jpg' }
        ]
    };

    function openMediaPicker() {
        if (!mediaPickerGrid) return;
        const fallbackList = SHOP_MEDIA_LIBRARIES[STORE_ID] || SHOP_MEDIA_LIBRARIES['shophongto'];
        const existingUrls = new Set(fallbackList.map(item => item.url));
        const combined = [...fallbackList];
        (products || []).forEach(p => {
            if (p.image && !existingUrls.has(p.image) && !p.image.includes('prod_combo_hop_qua') && !p.image.includes('prod_nuoc_hoa') && !p.image.includes('prod_tra_thao_moc')) {
                existingUrls.add(p.image);
                combined.push({ name: p.name || 'Ảnh sản phẩm', url: p.image });
            }
        });
        const defaultFallback = getDefaultThumb();
        mediaPickerGrid.innerHTML = combined.map(item => `
            <div class="media-pick-item" data-com-act="select-media-url" data-url="${escapeHtml(item.url)}">
                <img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.name)}" onerror="this.onerror=null; this.src='${defaultFallback}';">
                <span>${escapeHtml(item.name)}</span>
            </div>
        `).join('');
        if (mediaPickerModal) mediaPickerModal.classList.add('open');
    }

    window.selectMediaImage = function (url) {
        if (prodImageUrl) prodImageUrl.value = url;
        if (prodImagePreview) prodImagePreview.src = url;
        if (mediaPickerModal) mediaPickerModal.classList.remove('open');
    };

    function handleLocalImageUpload(e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (evt) {
            const dataUrl = evt.target.result;
            if (prodImagePreview) prodImagePreview.src = dataUrl;
            if (prodImageUrl) prodImageUrl.value = dataUrl;
        };
        reader.readAsDataURL(file);
    }

    function closeModals() {
        document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('open'));
        if (newProdCatSelect) newProdCatSelect.disabled = false;
        if (lockedCatNotice) lockedCatNotice.style.display = 'none';
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function formatMoney(n) {
        return (Number(n) || 0).toLocaleString('vi-VN');
    }

    // Setup Event Listeners
    function setupEvents() {
        // Event delegation for CSP-compliant category chips
        if (categoryChipsContainer) {
            categoryChipsContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-com-act="filter-cat"]');
                if (btn) {
                    const cat = btn.getAttribute('data-cat') || 'all';
                    window.filterByCategory(cat);
                }
            });
        }

        // Event delegation for CSP-compliant product list actions
        if (productsListContainer) {
            productsListContainer.addEventListener('click', (e) => {
                const editEl = e.target.closest('[data-com-act="edit-prod"]');
                if (editEl) {
                    const idx = parseInt(editEl.getAttribute('data-idx'), 10);
                    if (!isNaN(idx)) window.editProduct(idx);
                    return;
                }
                const delEl = e.target.closest('[data-com-act="delete-prod"]');
                if (delEl) {
                    const idx = parseInt(delEl.getAttribute('data-idx'), 10);
                    if (!isNaN(idx)) window.deleteProduct(idx);
                    return;
                }
                const emptyCreate = e.target.closest('[data-com-act="create-prod-in-active-cat"]');
                if (emptyCreate) {
                    window.openAddProductModalForCategory(activeCategoryFilter !== 'all' ? activeCategoryFilter : '');
                    return;
                }
            });
        }

        // Event delegation for CSP-compliant categories list actions
        if (categoriesListContainer) {
            categoriesListContainer.addEventListener('click', (e) => {
                const editCat = e.target.closest('[data-com-act="edit-cat"]');
                if (editCat) {
                    window.openEditCategoryModal(editCat.getAttribute('data-cat-id'));
                    return;
                }
                const delCat = e.target.closest('[data-com-act="delete-cat"]');
                if (delCat) {
                    window.deleteCategory(delCat.getAttribute('data-cat-id'));
                    return;
                }
                const addInCat = e.target.closest('[data-com-act="add-prod-for-cat"]');
                if (addInCat) {
                    window.openAddProductModalForCategory(addInCat.getAttribute('data-cat'));
                    return;
                }
            });
        }

        // Event delegation for inventory table
        if (inventoryTableBody) {
            inventoryTableBody.addEventListener('click', (e) => {
                const inwardBtn = e.target.closest('[data-com-act="inward-sku"]');
                if (inwardBtn) {
                    window.openInwardForSku(inwardBtn.getAttribute('data-sku') || '');
                }
            });
        }

        // Event delegation for media picker
        if (mediaPickerGrid) {
            mediaPickerGrid.addEventListener('click', (e) => {
                const item = e.target.closest('[data-com-act="select-media-url"]');
                if (item) {
                    window.selectMediaImage(item.getAttribute('data-url') || '');
                }
            });
        }

        // Reset catalog button
        const btnResetCatalog = document.getElementById('btnResetCatalog');
        if (btnResetCatalog) {
            btnResetCatalog.addEventListener('click', window.resetHongToCatalog);
        }

        // Manage category link
        const btnManageCatLink = document.getElementById('btnManageCatLink');
        if (btnManageCatLink) {
            btnManageCatLink.addEventListener('click', () => {
                const catTab = document.querySelector('[data-com-tab="categories"]');
                if (catTab) catTab.click();
            });
        }

        // Search filter
        if (prodSearchInput) {
            prodSearchInput.addEventListener('input', renderProductsList);
        }

        // Add Product button in header
        const btnAddProd = document.getElementById('btnAddProd');
        if (btnAddProd) {
            btnAddProd.addEventListener('click', () => window.openAddProductModalForCategory(''));
        }

        // Add Product in Category button
        const btnAddProdInCat = document.getElementById('btnAddProdInCat');
        if (btnAddProdInCat) {
            btnAddProdInCat.addEventListener('click', () => {
                window.openAddProductModalForCategory(activeCategoryFilter !== 'all' ? activeCategoryFilter : '');
            });
        }

        // Open Add Category modal
        const btnOpenAddCategoryModal = document.getElementById('btnOpenAddCategoryModal');
        if (btnOpenAddCategoryModal) {
            btnOpenAddCategoryModal.addEventListener('click', window.openAddCategoryModal);
        }

        // Quick add category
        const btnQuickAddCat = document.getElementById('btnQuickAddCat');
        if (btnQuickAddCat) {
            btnQuickAddCat.addEventListener('click', quickAddCategory);
        }

        // Category Modal buttons
        const btnSaveCatModal = document.getElementById('btnSaveCatModal');
        if (btnSaveCatModal) btnSaveCatModal.addEventListener('click', saveCategoryFromModal);

        const btnCancelCatModal = document.getElementById('btnCancelCatModal');
        if (btnCancelCatModal) btnCancelCatModal.addEventListener('click', closeModals);

        const btnCloseCatModal = document.getElementById('btnCloseCatModal');
        if (btnCloseCatModal) btnCloseCatModal.addEventListener('click', closeModals);

        // Product Modal buttons
        document.querySelectorAll('[data-com-act="close-modal"]').forEach(btn => {
            btn.addEventListener('click', closeModals);
        });
        document.querySelectorAll('[data-com-act="save-prod"]').forEach(btn => {
            btn.addEventListener('click', saveProductFromModal);
        });

        // Stock Modal buttons
        const btnOpenStockInward = document.getElementById('btnOpenStockInward');
        if (btnOpenStockInward) {
            btnOpenStockInward.addEventListener('click', () => window.openInwardForSku(''));
        }
        document.querySelectorAll('[data-com-act="open-stock-modal"]').forEach(btn => {
            btn.addEventListener('click', () => window.openInwardForSku(''));
        });
        document.querySelectorAll('[data-com-act="close-stock-modal"]').forEach(btn => {
            btn.addEventListener('click', closeModals);
        });
        const btnSaveStockInward = document.getElementById('btnSaveStockInward');
        if (btnSaveStockInward) btnSaveStockInward.addEventListener('click', saveStockInward);

        // Media Picker
        const btnPickFromMediaHub = document.getElementById('btnPickFromMediaHub');
        if (btnPickFromMediaHub) btnPickFromMediaHub.addEventListener('click', openMediaPicker);

        if (prodImageFileInput) {
            prodImageFileInput.addEventListener('change', handleLocalImageUpload);
        }
        if (prodImageUrl) {
            prodImageUrl.addEventListener('input', (e) => {
                if (prodImagePreview && e.target.value.trim()) {
                    prodImagePreview.src = e.target.value.trim();
                }
            });
        }

        // Sync Hong To sample button
        const btnSyncHongToProds = document.getElementById('btnSyncHongToProds');
        if (btnSyncHongToProds) {
            btnSyncHongToProds.addEventListener('click', window.resetHongToCatalog);
        }

        // Tab switching
        document.querySelectorAll('.tab-btn[data-com-tab], .tab-btn[data-tab]').forEach(btn => {
            btn.addEventListener('click', function () {
                const tabTarget = this.getAttribute('data-com-tab') || this.getAttribute('data-tab');
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
                this.classList.add('active');
                const targetPanel = document.getElementById('com-' + tabTarget) || document.getElementById(tabTarget);
                if (targetPanel) targetPanel.classList.add('active');
            });
        });

        // View mode switcher: Card View vs Table View
        const btnViewCard = document.getElementById('btnViewCard');
        const btnViewTable = document.getElementById('btnViewTable');
        function setViewMode(mode) {
            currentViewMode = mode;
            try { localStorage.setItem('bestsell_view_mode_' + STORE_ID, mode); } catch (e) {}
            if (btnViewCard) {
                if (mode === 'card') {
                    btnViewCard.classList.add('active', 'btn-primary');
                    btnViewCard.classList.remove('btn-secondary');
                } else {
                    btnViewCard.classList.remove('active', 'btn-primary');
                    btnViewCard.classList.add('btn-secondary');
                }
            }
            if (btnViewTable) {
                if (mode === 'table') {
                    btnViewTable.classList.add('active', 'btn-primary');
                    btnViewTable.classList.remove('btn-secondary');
                } else {
                    btnViewTable.classList.remove('active', 'btn-primary');
                    btnViewTable.classList.add('btn-secondary');
                }
            }
            renderProductsList();
        }
        if (btnViewCard) btnViewCard.addEventListener('click', () => setViewMode('card'));
        if (btnViewTable) btnViewTable.addEventListener('click', () => setViewMode('table'));
        setViewMode(currentViewMode);
    }

    // Init
    setupEvents();
    loadCatalogFromServer();
})();
