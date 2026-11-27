(function () {
    'use strict';
        window.renderWorkspaceShell({ active: 'commerce', mode: 'tenant', title: 'Sản phẩm, Kho & Đơn hàng' });

        function switchComTab(tab, btn) {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('#com-products, #com-inventory, #com-orders').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById('com-' + tab).classList.add('active');
        }

        function renderCommerce() {
            const st = window.BestSellStore.get();
            const perms = window.BestSellStore.getRoleInfo(st.currentRole).permissions;
            const canEdit = perms.manageCommerce || st.currentRole === 'platform_admin';
            document.getElementById('btnAddProd').disabled = !canEdit;

            let totalSkus = 0;
            let lowStock = 0;
            st.products.forEach(p => {
                p.variants.forEach(v => {
                    totalSkus++;
                    if (v.stock <= 5) lowStock++;
                });
            });

            document.getElementById('comTotalProds').textContent = st.products.length;
            document.getElementById('comTotalSkus').textContent = totalSkus;
            document.getElementById('comLowStock').textContent = lowStock + ' SKU';
            document.getElementById('comOpenOrders').textContent = st.orders.filter(o => o.status !== 'completed').length;

            // Products & Variants cards
            document.getElementById('productsListContainer').innerHTML = st.products.map((p, index) => `
                <div class="card-subtle" style="padding:16px;">
                    <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;">
                        <img src="${p.image}" alt="${p.name}" style="width:78px;height:78px;object-fit:cover;border-radius:var(--radius-md);border:1px solid var(--border-color);">
                        <div style="flex:1;min-width:220px;">
                            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                                <div>
                                    <span class="pill pill-neutral" style="margin-bottom:4px;">${p.category}</span>
                                    <h3 class="h3-card">${p.name}</h3>
                                </div>
                                <span class="pill pill-live">${p.variants.length} biến thể</span>
                            </div>
                            <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;">
                                ${p.aiTags.map(t => `<span class="pill pill-proto">AI Tag: ${t}</span>`).join('')}
                            </div>
                            <button type="button" class="btn btn-secondary btn-xs" data-com-act="poster" data-product-index="${index}">Tạo ảnh quảng cáo sản phẩm</button>
                            <div class="muted-text" style="font-size:0.78rem;">SEO Title: ${p.seoTitle}</div>
                        </div>
                    </div>
                    <div class="table-wrap" style="margin-top:12px;">
                        <table class="data-table">
                            <thead>
                                <tr><th>SKU</th><th>Biến thể</th><th>Giá bán</th><th>Tồn kho</th></tr>
                            </thead>
                            <tbody>
                                ${p.variants.map(v => `
                                    <tr>
                                        <td class="mono">${v.sku}</td>
                                        <td><strong>${v.label}</strong></td>
                                        <td>${window.formatVnd(v.price)}</td>
                                        <td>${v.stock <= 5 ? `<span class="pill pill-plan">${v.stock} (Sắp hết)</span>` : `<span class="pill pill-live">${v.stock} sẵn sàng</span>`}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            `).join('');

            // Inventory Table
            const invRows = [];
            st.products.forEach((p, pIdx) => {
                p.variants.forEach((v, vIdx) => {
                    invRows.push(`
                        <tr>
                            <td class="mono">${v.sku}</td>
                            <td><strong>${p.name}</strong><div class="muted-text" style="font-size:0.76rem;">${v.label}</div></td>
                            <td>${window.formatVnd(v.price)}</td>
                            <td><strong>${v.stock}</strong></td>
                            <td>${v.stock <= 5 ? '<span class="pill pill-plan">Tồn kho thấp</span>' : '<span class="pill pill-live">Ổn định</span>'}</td>
                            <td style="text-align:right;white-space:nowrap;">
                                <button type="button" class="btn btn-secondary btn-xs" ${!canEdit ? 'disabled' : ''} data-com-stock="${pIdx}:${vIdx}:-1">-1</button>
                                <button type="button" class="btn btn-secondary btn-xs" ${!canEdit ? 'disabled' : ''} data-com-stock="${pIdx}:${vIdx}:5">+5</button>
                            </td>
                        </tr>
                    `);
                });
            });
            document.getElementById('inventoryTableBody').innerHTML = invRows.join('');

            // Orders Table
            document.getElementById('ordersTableBody').innerHTML = st.orders.map((o, oIdx) => `
                <tr>
                    <td><strong class="mono">${o.id}</strong><div class="muted-text" style="font-size:0.74rem;">${o.createdAt}</div></td>
                    <td><strong>${o.buyerName}</strong><div class="muted-text" style="font-size:0.75rem;">${o.buyerPhone}</div></td>
                    <td style="font-size:0.82rem;">${o.itemsSummary}</td>
                    <td><strong>${window.formatVnd(o.totalVnd)}</strong></td>
                    <td>
                        <div style="font-size:0.8rem;">${o.paymentMethod}</div>
                        <span class="pill pill-live">${o.payoutOwner}</span>
                    </td>
                    <td>
                        <select class="select" style="width:auto;padding:5px 10px;font-size:0.78rem;" ${!canEdit ? 'disabled' : ''} data-com-order-status="${oIdx}">
                            <option value="new" ${o.status === 'new' ? 'selected' : ''}>Mới tạo</option>
                            <option value="confirmed" ${o.status === 'confirmed' ? 'selected' : ''}>Đã xác nhận</option>
                            <option value="packing" ${o.status === 'packing' ? 'selected' : ''}>Đang đóng gói</option>
                            <option value="shipping" ${o.status === 'shipping' ? 'selected' : ''}>Đang giao</option>
                            <option value="completed" ${o.status === 'completed' ? 'selected' : ''}>Hoàn tất</option>
                        </select>
                    </td>
                </tr>
            `).join('');
        }

        async function adjustStock(pIdx, vIdx, delta) {
            if (!await window.canEditTrialProducts()) return;
            window.BestSellStore.update(st => {
                const v = st.products[pIdx].variants[vIdx];
                v.stock = Math.max(0, v.stock + delta);
            });
            renderCommerce();
            window.showToast('Đã cập nhật tồn kho biến thể SKU.');
        }

        function updateOrderStatus(oIdx, nextStatus) {
            window.BestSellStore.update(st => { st.orders[oIdx].status = nextStatus; });
            renderCommerce();
            window.showToast('Đã cập nhật trạng thái đơn hàng.');
        }

        async function aiTagAllProducts() {
            if (!await window.canEditTrialProducts()) return;
            const res = window.BestSellStore.consumeAiCredits(10, 'AI Product Tagging & SEO');
            if (!res.ok) return window.showToast(res.reason, 'error');
            window.BestSellStore.update(st => {
                st.products.forEach(p => {
                    if (!p.aiTags.includes('AI Verified SEO')) p.aiTags.push('AI Verified SEO');
                });
            });
            renderCommerce();
            window.showToast('AI đã phân loại ảnh & gắn thẻ SEO (-10 AI Credits).');
        }

        function openProdModal() { document.getElementById('prodModal').classList.add('open'); }
        function closeProdModal() { document.getElementById('prodModal').classList.remove('open'); }
        async function saveNewProd() {
            if (!await window.canEditTrialProducts()) return;
            const name = document.getElementById('newProdName').value.trim();
            if (!name) return window.showToast('Vui lòng nhập tên sản phẩm.', 'warn');
            window.BestSellStore.update(st => {
                st.products.unshift({
                    id: 'PRD-' + (st.products.length + 1),
                    name,
                    category: document.getElementById('newProdCat').value.trim() || 'Sản phẩm',
                    aiTags: ['Sản phẩm mới', 'Chờ phân loại AI'],
                    seoTitle: name + ' | BestSell Store',
                    image: 'assets/images/prod_combo_hop_qua.jpg',
                    status: 'active',
                    variants: [{
                        sku: document.getElementById('newProdSku').value.trim() || 'SKU-NEW',
                        label: document.getElementById('newProdVar').value.trim() || 'Tiêu chuẩn',
                        price: Number(document.getElementById('newProdPrice').value) || 100000,
                        stock: Number(document.getElementById('newProdStock').value) || 10
                    }]
                });
            });
            closeProdModal();
            renderCommerce();
            window.showToast('Đã thêm sản phẩm và biến thể SKU mới.');
        }

        window.addEventListener('bestsell:rolechange', () => {
            window.renderWorkspaceShell({ active: 'commerce', mode: 'tenant', title: 'Sản phẩm, Kho & Đơn hàng' });
            renderCommerce();
        });

        renderCommerce();

        // CSP script-src 'self' safe event bindings
        document.addEventListener('click', (e) => {
            const tab = e.target.closest('[data-com-tab]');
            if (tab) { switchComTab(tab.getAttribute('data-com-tab'), tab); return; }
            const act = e.target.closest('[data-com-act]');
            if (act) {
                const a = act.getAttribute('data-com-act');
                if (a === 'poster') {
                    const product = window.BestSellStore.get().products[act.dataset.productIndex];
                    const prices = (product?.variants || []).map(v => v.price).filter(Number.isFinite);
                    window.BestSellPosterStudio.openShop({
                        title: product?.name,
                        imageUrl: product?.image,
                        priceBadge: prices.length ? 'Từ ' + window.formatVnd(Math.min(...prices)) : '',
                        eyebrow: product?.category
                    });
                } else if (a === 'ai-tag') aiTagAllProducts();
                else if (a === 'open-modal') openProdModal();
                else if (a === 'close-modal') closeProdModal();
                else if (a === 'save-prod') saveNewProd();
                return;
            }
            const st = e.target.closest('[data-com-stock]');
            if (st) {
                const [p, v, d] = st.getAttribute('data-com-stock').split(':').map(Number);
                adjustStock(p, v, d);
            }
        });
        document.addEventListener('change', (e) => {
            const el = e.target;
            if (el && el.hasAttribute('data-com-order-status')) {
                updateOrderStatus(Number(el.getAttribute('data-com-order-status')), el.value);
            }
        });
  
})();
