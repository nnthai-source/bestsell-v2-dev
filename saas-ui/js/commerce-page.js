(function () {
    'use strict';
    window.renderWorkspaceShell({ active: 'commerce', mode: 'tenant', title: 'Sản phẩm, Kho & Đơn hàng' });

    const HONG_TO_DEFAULT_PRODUCTS = [
        {
            id: 'PRD-HT-01',
            name: 'Lancôme Trésor Eau de Parfum',
            category: 'Mỹ phẩm & Nước hoa',
            brand: 'Lancôme (Pháp)',
            badge: 'Bán chạy nhất',
            desc: 'Nữ tính và cổ điển, Trésor gây ấn tượng với sắc hổ phách và dáng chai thủy tinh bắt sáng. Một lựa chọn đẹp để tự thưởng hoặc dành tặng người yêu thích nước hoa. Nhắn Shop Hồng Tỏ để hỏi dung tích và giá nhé.',
            aiTags: ['Nước hoa Pháp', 'Nữ tính cổ điển', 'Chính hãng'],
            seoTitle: 'Lancôme Trésor Eau de Parfum chính hãng | Shop Hồng Tỏ Thân Thiện',
            image: '/saas-ui/assets/images/shophongto/lancome-tresor.png',
            status: 'active',
            variants: [
                { sku: 'HT-TR-050', label: 'Chai 50ml (Eau de Parfum)', price: 1140000, stock: 20 },
                { sku: 'HT-TR-100', label: 'Chai 100ml (Full size)', price: 2150000, stock: 12 }
            ]
        },
        {
            id: 'PRD-HT-02',
            name: 'Elizabeth Arden White Tea',
            category: 'Mỹ phẩm & Nước hoa',
            brand: 'Elizabeth Arden (Mỹ)',
            badge: 'Hương thanh lịch',
            desc: 'Bạn thích mùi thanh nhẹ, tươi mát hay ấm áp hơn một chút? Bộ sưu tập White Tea có nhiều phong cách để bạn chọn cho ngày đi làm, buổi hẹn hoặc làm quà. Nhắn Shop Hồng Tỏ gu hương của bạn để shop gợi ý phiên bản phù hợp.',
            aiTags: ['White Tea', 'Thanh mát tinh tế', 'Quà tặng quý phái'],
            seoTitle: 'Nước hoa Elizabeth Arden White Tea | Shop Hồng Tỏ Thân Thiện',
            image: '/saas-ui/assets/images/shophongto/elizabeth-arden-white-tea.png',
            status: 'active',
            variants: [
                { sku: 'HT-EA-100', label: 'Chai 100ml (Eau de Toilette)', price: 950000, stock: 15 }
            ]
        },
        {
            id: 'PRD-HT-03',
            name: 'Hộp quà Tết yến sào đỏ ánh kim',
            category: 'Thực phẩm & Quà Tết',
            brand: 'Shop Hồng Tỏ (Việt Nam)',
            badge: 'Quà Tết Thượng Hạng',
            desc: 'Hộp đỏ nổi bật, viền vàng và các hũ được xếp gọn gàng, mở hộp ra là thấy ngay từng món. Phù hợp để biếu người thân hoặc gửi lời tri ân dịp Tết. Nhắn shop để xem thành phần và quy cách từng set.',
            aiTags: ['Yến sào thượng hạng', 'Quà Tết đỏ ánh kim', 'Tri ân đối tác'],
            seoTitle: 'Hộp quà Tết Yến Sào đỏ ánh kim cao cấp 2026 | Shop Hồng Tỏ',
            image: '/saas-ui/assets/images/shophongto/hop-qua-tet-yen-sao-do-anh-kim.png',
            status: 'active',
            variants: [
                { sku: 'HT-YS-VIP06', label: 'Hộp 6 hũ yến chưng cao cấp', price: 1850000, stock: 30 },
                { sku: 'HT-YS-VIP10', label: 'Hộp 10 hũ yến chưng thượng phẩm', price: 2850000, stock: 15 }
            ]
        },
        {
            id: 'PRD-HT-04',
            name: 'Hộp quà Tết tròn hoa xanh',
            category: 'Thực phẩm & Quà Tết',
            brand: 'Shop Hồng Tỏ (Việt Nam)',
            badge: 'Quà Tết Thanh Tao',
            desc: 'Sắc xanh nổi bật trên nền hộp xanh đậm, phối cùng quai kiểu tre và dòng chữ vàng. Mẫu này hợp với người thích quà Tết có màu sắc khác biệt. Nhắn Shop Hồng Tỏ để xem các lựa chọn quà bên trong.',
            aiTags: ['Quà Tết hoa xanh', 'Quai tre độc đáo', 'Hộp tròn sang trọng'],
            seoTitle: 'Hộp quà Tết tròn hoa xanh quai tre | Shop Hồng Tỏ Thân Thiện',
            image: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-xanh.png',
            status: 'active',
            variants: [
                { sku: 'HT-QT-HX01', label: 'Set quà Tết hoa xanh quai tre', price: 1650000, stock: 25 }
            ]
        },
        {
            id: 'PRD-HT-05',
            name: 'Hộp quà Tết tròn hoa đỏ',
            category: 'Thực phẩm & Quà Tết',
            brand: 'Shop Hồng Tỏ (Việt Nam)',
            badge: 'Quà Tết May Mắn',
            desc: 'Hoa đỏ nổi trên nền hộp đỏ trầm, điểm chữ vàng và quai kiểu tre. Nhìn rực rỡ mà vẫn trang nhã, thích hợp làm quà biếu gia đình hoặc đối tác. Nhắn shop để hỏi giá và xem mẫu hiện có.',
            aiTags: ['Hoa đỏ sum vầy', 'Quà biếu trang nhã', 'Tết 2026'],
            seoTitle: 'Hộp quà Tết tròn hoa đỏ nổi bật | Shop Hồng Tỏ Thân Thiện',
            image: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-do.png',
            status: 'active',
            variants: [
                { sku: 'HT-QT-HD01', label: 'Set quà Tết hoa đỏ quai tre', price: 1650000, stock: 25 }
            ]
        },
        {
            id: 'PRD-HT-06',
            name: 'Bộ sưu tập Quà Tết Sum Vầy 2026',
            category: 'Bộ sưu tập Quà Tết',
            brand: 'Shop Hồng Tỏ (Việt Nam)',
            badge: 'Bộ sưu tập Tết 2026',
            desc: 'Tết này, chọn một món quà đẹp để gửi lời cảm ơn đến người bạn trân quý. Shop Hồng Tỏ có các mẫu hộp đỏ ánh kim và hộp tròn phối hoa để bạn chọn theo người nhận. Nhắn shop số lượng và ngân sách dự kiến để được gợi ý mẫu phù hợp.',
            aiTags: ['Bộ sưu tập Tết', 'Đóng gói theo ngân sách', 'Quà tặng doanh nghiệp'],
            seoTitle: 'Bộ sưu tập Quà Tết Sum Vầy 2026 | Shop Hồng Tỏ Thân Thiện',
            image: '/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png',
            status: 'active',
            variants: [
                { sku: 'HT-BST-2026', label: 'Set thiết kế theo ngân sách yêu cầu', price: 2200000, stock: 10 }
            ]
        }
    ];

    function ensureShopProducts() {
        const st = window.BestSellStore.get();
        const hasDirtyDemo = st.products && st.products.some(p => p.id === 'PRD-01' || p.name?.includes('Giấm táo') || p.category === 'Đặc sản hữu cơ');
        const hasHongTo = st.products && st.products.some(p => p.id && p.id.startsWith('PRD-HT'));
        if (!hasHongTo || hasDirtyDemo) {
            window.BestSellStore.update(state => {
                state.products = [...HONG_TO_DEFAULT_PRODUCTS];
            });
        }
    }

    window.resetHongToCatalog = function() {
        window.BestSellStore.update(state => {
            state.products = [...HONG_TO_DEFAULT_PRODUCTS];
        });
        renderCommerce();
        window.showToast('Đã khôi phục 6 sản phẩm chuẩn Shop Hồng Tỏ!', 'success');
    };

    function switchComTab(tab, btn) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('#com-products, #com-inventory, #com-orders').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('com-' + tab).classList.add('active');
    }

    function renderCommerce() {
        const st = window.BestSellStore.get();
        const perms = window.BestSellStore.getRoleInfo(st.currentRole).permissions;
        const canEdit = perms.manageCommerce || st.currentRole === 'platform_admin' || st.currentRole === 'tenant_owner';
        document.getElementById('btnAddProd').disabled = !canEdit;
        const btnInward = document.getElementById('btnOpenStockInward');
        if (btnInward) btnInward.disabled = !canEdit;

        let totalSkus = 0;
        let lowStock = 0;
        st.products.forEach(p => {
            (p.variants || []).forEach(v => {
                totalSkus++;
                if (v.stock <= 5) lowStock++;
            });
        });

        document.getElementById('comTotalProds').textContent = st.products.length;
        document.getElementById('comTotalSkus').textContent = totalSkus;
        document.getElementById('comLowStock').textContent = lowStock + ' SKU';
        document.getElementById('comOpenOrders').textContent = (st.orders || []).filter(o => o.status !== 'completed').length;

        // Search filter
        const query = (document.getElementById('prodSearchInput')?.value || '').trim().toLowerCase();
        const filteredProds = st.products.filter(p => {
            if (!query) return true;
            const hay = `${p.name} ${p.category} ${p.brand || ''} ${p.desc || ''} ${(p.variants || []).map(v => v.sku + ' ' + v.label).join(' ')}`.toLowerCase();
            return hay.includes(query);
        });

        // 1. Products List
        const container = document.getElementById('productsListContainer');
        if (filteredProds.length === 0) {
            container.innerHTML = `
                <div class="card" style="text-align:center;padding:40px 20px;">
                    <i class="fa-solid fa-box-open" style="font-size:2.5rem;color:var(--text-muted);margin-bottom:12px;"></i>
                    <h3 class="h3-card">Không tìm thấy sản phẩm nào</h3>
                    <p class="muted-text">Hãy thử tìm với từ khóa khác hoặc bấm "+ Thêm sản phẩm mới" để bắt đầu.</p>
                </div>
            `;
        } else {
            container.innerHTML = filteredProds.map((p, pIdx) => {
                const realIdx = st.products.indexOf(p);
                const imgSrc = p.image || 'assets/images/prod_combo_hop_qua.jpg';
                return `
                    <div class="card-subtle" style="padding:18px;border-radius:14px;background:#ffffff;border:1px solid var(--border-color);box-shadow:0 2px 8px rgba(15,23,42,0.03);">
                        <div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;">
                            <div style="position:relative;">
                                <img src="${imgSrc}" alt="${p.name}" class="prod-card-thumb" onerror="this.src='assets/images/prod_combo_hop_qua.jpg'" data-com-edit="${realIdx}" title="Bấm để chỉnh sửa sản phẩm & hình ảnh">
                                <span style="position:absolute;bottom:4px;right:4px;background:rgba(15,23,42,0.75);color:#fff;font-size:0.6rem;padding:2px 5px;border-radius:4px;"><i class="fa-solid fa-camera"></i> Đổi</span>
                            </div>
                            <div style="flex:1;min-width:240px;">
                                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                                    <div>
                                        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
                                            <span class="pill pill-live" style="font-weight:700;"><i class="fa-solid fa-folder"></i> ${p.category || 'Chưa phân loại'}</span>
                                            ${p.brand ? `<span class="pill pill-neutral"><i class="fa-solid fa-tag"></i> ${p.brand}</span>` : ''}
                                            ${p.badge ? `<span class="pill pill-proto"><i class="fa-solid fa-star"></i> ${p.badge}</span>` : ''}
                                        </div>
                                        <h3 class="h3-card" style="font-size:1.1rem;margin:0 0 6px;">${p.name}</h3>
                                    </div>
                                    <div style="display:flex;gap:6px;align-items:center;">
                                        <button type="button" class="btn btn-secondary btn-xs" data-com-inward="${realIdx}" title="Nhập thêm hàng cho sản phẩm này"><i class="fa-solid fa-boxes-packing"></i> Nhập hàng</button>
                                        <button type="button" class="btn btn-secondary btn-xs" data-com-edit="${realIdx}" title="Sửa tên, giá, ảnh và lời giới thiệu"><i class="fa-solid fa-pen-to-square"></i> Sửa</button>
                                        <button type="button" class="btn btn-danger btn-xs" data-com-delete="${realIdx}" title="Xóa sản phẩm này"><i class="fa-solid fa-trash"></i></button>
                                    </div>
                                </div>

                                <!-- Lời giới thiệu sản phẩm -->
                                <p style="font-size:0.84rem;color:var(--text-secondary);margin:6px 0 10px;line-height:1.5;background:var(--bg-canvas);padding:8px 12px;border-radius:8px;border-left:3px solid var(--primary-accent);">
                                    ${p.desc ? p.desc : '<em class="muted-text">Chưa có lời giới thiệu. Bấm "Sửa" để thêm lời giới thiệu giúp khách hàng hiểu rõ sản phẩm.</em>'}
                                </p>

                                ${p.aiTags && p.aiTags.length ? `
                                    <div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;">
                                        ${p.aiTags.map(t => `<span class="pill pill-proto" style="font-size:0.72rem;">#${t}</span>`).join('')}
                                    </div>
                                ` : ''}
                            </div>
                        </div>

                        <!-- Bảng biến thể SKU & Tồn kho -->
                        <div class="table-wrap" style="margin-top:14px;border:1px solid var(--border-color);border-radius:8px;overflow:hidden;">
                            <table class="data-table" style="margin:0;">
                                <thead>
                                    <tr style="background:var(--bg-subtle);">
                                        <th>Mã SKU</th>
                                        <th>Biến thể / Quy cách</th>
                                        <th>Giá bán niêm yết</th>
                                        <th>Tồn kho hiện có</th>
                                        <th style="text-align:right;">Thao tác kho</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${(p.variants || []).map((v, vIdx) => `
                                        <tr>
                                            <td class="mono" style="font-weight:700;color:var(--text-primary);">${v.sku}</td>
                                            <td><strong>${v.label}</strong></td>
                                            <td style="color:#2563eb;font-weight:700;">${window.formatVnd(v.price)}</td>
                                            <td>
                                                ${v.stock <= 5 
                                                    ? `<span class="pill pill-plan" style="font-weight:700;">${v.stock} (Sắp hết hàng)</span>` 
                                                    : `<span class="pill pill-live">${v.stock} trong kho</span>`}
                                            </td>
                                            <td style="text-align:right;white-space:nowrap;">
                                                <button type="button" class="btn btn-secondary btn-xs" ${!canEdit ? 'disabled' : ''} data-com-stock="${realIdx}:${vIdx}:-1" title="Giảm 1">-1</button>
                                                <button type="button" class="btn btn-secondary btn-xs" ${!canEdit ? 'disabled' : ''} data-com-stock="${realIdx}:${vIdx}:5" title="Thêm 5">+5</button>
                                                <button type="button" class="btn btn-secondary btn-xs" ${!canEdit ? 'disabled' : ''} data-com-stock="${realIdx}:${vIdx}:20" title="Thêm 20">+20</button>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // 2. Inventory Table
        const invRows = [];
        st.products.forEach((p, pIdx) => {
            (p.variants || []).forEach((v, vIdx) => {
                invRows.push(`
                    <tr>
                        <td class="mono" style="font-weight:700;">${v.sku}</td>
                        <td>
                            <div style="display:flex;align-items:center;gap:10px;">
                                <img src="${p.image}" alt="${p.name}" style="width:36px;height:36px;object-fit:cover;border-radius:6px;border:1px solid var(--border-color);">
                                <div>
                                    <strong>${p.name}</strong>
                                    <div class="muted-text" style="font-size:0.76rem;">${v.label} • <span class="pill pill-neutral" style="padding:1px 6px;font-size:0.68rem;">${p.category}</span></div>
                                </div>
                            </div>
                        </td>
                        <td style="font-weight:700;color:#2563eb;">${window.formatVnd(v.price)}</td>
                        <td><strong style="font-size:1.05rem;">${v.stock}</strong></td>
                        <td>${v.stock <= 5 ? '<span class="pill pill-plan">Cần nhập thêm</span>' : '<span class="pill pill-live">Sẵn hàng</span>'}</td>
                        <td style="text-align:right;white-space:nowrap;">
                            <button type="button" class="btn btn-secondary btn-xs" ${!canEdit ? 'disabled' : ''} data-com-stock="${pIdx}:${vIdx}:-1">-1</button>
                            <button type="button" class="btn btn-secondary btn-xs" ${!canEdit ? 'disabled' : ''} data-com-stock="${pIdx}:${vIdx}:10">+10</button>
                            <button type="button" class="btn btn-primary btn-xs" ${!canEdit ? 'disabled' : ''} data-com-inward-sku="${pIdx}:${vIdx}"><i class="fa-solid fa-plus"></i> Nhập hàng</button>
                        </td>
                    </tr>
                `);
            });
        });
        document.getElementById('inventoryTableBody').innerHTML = invRows.join('');

        // 3. Orders Table
        document.getElementById('ordersTableBody').innerHTML = (st.orders || []).map((o, oIdx) => `
            <tr>
                <td><strong class="mono">${o.id}</strong><div class="muted-text" style="font-size:0.74rem;">${o.createdAt}</div></td>
                <td><strong>${o.buyerName}</strong><div class="muted-text" style="font-size:0.75rem;">${o.buyerPhone}</div></td>
                <td style="font-size:0.82rem;">${o.itemsSummary}</td>
                <td><strong style="color:#2563eb;">${window.formatVnd(o.totalVnd)}</strong></td>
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

    function adjustStock(pIdx, vIdx, delta) {
        window.BestSellStore.update(st => {
            const p = st.products[pIdx];
            if (!p || !p.variants || !p.variants[vIdx]) return;
            const v = p.variants[vIdx];
            v.stock = Math.max(0, v.stock + delta);
        });
        renderCommerce();
        window.showToast(`Đã cập nhật tồn kho (${delta > 0 ? '+' : ''}${delta}).`);
    }

    function openProdModal(editIndex = -1) {
        const modal = document.getElementById('prodModal');
        const titleEl = document.getElementById('prodModalTitle');
        const editIdxInput = document.getElementById('editProdIndex');
        const imgPrev = document.getElementById('prodImagePreview');
        const imgUrlInput = document.getElementById('prodImageUrl');

        editIdxInput.value = editIndex;

        if (editIndex >= 0) {
            const st = window.BestSellStore.get();
            const p = st.products[editIndex];
            if (!p) return;
            titleEl.textContent = 'Chỉnh sửa sản phẩm: ' + p.name;
            document.getElementById('newProdName').value = p.name || '';
            document.getElementById('newProdBrand').value = p.brand || '';
            document.getElementById('newProdCat').value = p.category || '';
            document.getElementById('newProdBadge').value = p.badge || '';
            document.getElementById('newProdDesc').value = p.desc || '';
            
            const firstVar = (p.variants && p.variants[0]) || {};
            document.getElementById('newProdVar').value = firstVar.label || '';
            document.getElementById('newProdSku').value = firstVar.sku || '';
            document.getElementById('newProdPrice').value = firstVar.price || 0;
            document.getElementById('newProdStock').value = firstVar.stock || 0;

            const imgSrc = p.image || 'assets/images/prod_combo_hop_qua.jpg';
            imgPrev.src = imgSrc;
            imgUrlInput.value = imgSrc;
        } else {
            titleEl.textContent = 'Thêm sản phẩm mới';
            document.getElementById('newProdName').value = '';
            document.getElementById('newProdBrand').value = '';
            document.getElementById('newProdCat').value = 'Mỹ phẩm & Nước hoa';
            document.getElementById('newProdBadge').value = 'Mới về';
            document.getElementById('newProdDesc').value = '';
            document.getElementById('newProdVar').value = 'Tiêu chuẩn';
            document.getElementById('newProdSku').value = '';
            document.getElementById('newProdPrice').value = '';
            document.getElementById('newProdStock').value = '20';

            const defaultImg = '/saas-ui/assets/images/shophongto/lancome-tresor.png';
            imgPrev.src = defaultImg;
            imgUrlInput.value = defaultImg;
        }

        modal.classList.add('open');
    }

    function closeProdModal() {
        document.getElementById('prodModal').classList.remove('open');
    }

    function saveProd() {
        const name = document.getElementById('newProdName').value.trim();
        if (!name) return window.showToast('Vui lòng nhập tên sản phẩm.', 'warn');

        const editIndex = Number(document.getElementById('editProdIndex').value);
        const category = document.getElementById('newProdCat').value.trim() || 'Sản phẩm khác';
        const brand = document.getElementById('newProdBrand').value.trim() || '';
        const badge = document.getElementById('newProdBadge').value.trim() || '';
        const desc = document.getElementById('newProdDesc').value.trim() || '';
        const image = document.getElementById('prodImageUrl').value.trim() || 'assets/images/prod_combo_hop_qua.jpg';

        const varLabel = document.getElementById('newProdVar').value.trim() || 'Tiêu chuẩn';
        const varPrice = Number(document.getElementById('newProdPrice').value) || 100000;
        const varStock = Number(document.getElementById('newProdStock').value) || 0;
        const autoSku = 'SKU-' + name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) + '-' + Math.floor(Math.random() * 900 + 100);
        const varSku = document.getElementById('newProdSku').value.trim() || autoSku;

        window.BestSellStore.update(st => {
            if (editIndex >= 0 && st.products[editIndex]) {
                const target = st.products[editIndex];
                target.name = name;
                target.category = category;
                target.brand = brand;
                target.badge = badge;
                target.desc = desc;
                target.image = image;
                if (!target.variants || target.variants.length === 0) {
                    target.variants = [{ sku: varSku, label: varLabel, price: varPrice, stock: varStock }];
                } else {
                    target.variants[0].sku = varSku;
                    target.variants[0].label = varLabel;
                    target.variants[0].price = varPrice;
                    target.variants[0].stock = varStock;
                }
            } else {
                st.products.unshift({
                    id: 'PRD-' + Date.now(),
                    name,
                    category,
                    brand,
                    badge,
                    desc,
                    aiTags: [category, badge || 'Mới'].filter(Boolean),
                    seoTitle: `${name} | Shop Hồng Tỏ Thân Thiện`,
                    image,
                    status: 'active',
                    variants: [{
                        sku: varSku,
                        label: varLabel,
                        price: varPrice,
                        stock: varStock
                    }]
                });
            }
        });

        closeProdModal();
        renderCommerce();
        window.showToast(editIndex >= 0 ? 'Đã lưu thay đổi sản phẩm!' : 'Đã thêm sản phẩm mới thành công!');
    }

    function deleteProduct(pIdx) {
        const st = window.BestSellStore.get();
        const p = st.products[pIdx];
        if (!p) return;
        if (!confirm(`Bạn có chắc chắn muốn xóa sản phẩm "${p.name}" không?`)) return;

        window.BestSellStore.update(state => {
            state.products.splice(pIdx, 1);
        });
        renderCommerce();
        window.showToast('Đã xóa sản phẩm khỏi danh mục.');
    }

    // Stock Inward Modal
    function openStockInwardModal(preselectedPIdx = -1, preselectedVIdx = -1) {
        const st = window.BestSellStore.get();
        const select = document.getElementById('stockInwardSkuSelect');
        const options = [];

        st.products.forEach((p, pIdx) => {
            (p.variants || []).forEach((v, vIdx) => {
                const selected = (pIdx === preselectedPIdx && vIdx === preselectedVIdx) ? 'selected' : '';
                options.push(`<option value="${pIdx}:${vIdx}" ${selected}>${p.name} — [${v.sku}] ${v.label} (Hiện có: ${v.stock})</option>`);
            });
        });

        select.innerHTML = options.length ? options.join('') : '<option value="">Chưa có sản phẩm nào</option>';
        updateStockInwardPreview();
        document.getElementById('stockInwardModal').classList.add('open');
    }

    function closeStockInwardModal() {
        document.getElementById('stockInwardModal').classList.remove('open');
    }

    function updateStockInwardPreview() {
        const select = document.getElementById('stockInwardSkuSelect');
        const qty = Number(document.getElementById('stockInwardQty').value) || 0;
        const val = select.value;
        if (!val) return;
        const [pIdx, vIdx] = val.split(':').map(Number);
        const st = window.BestSellStore.get();
        const p = st.products[pIdx];
        if (p && p.variants && p.variants[vIdx]) {
            const cur = p.variants[vIdx].stock;
            document.getElementById('stockInwardPreview').value = `${cur} + ${qty} = ${cur + qty} món`;
        }
    }

    function confirmStockInward() {
        const select = document.getElementById('stockInwardSkuSelect');
        const qty = Number(document.getElementById('stockInwardQty').value);
        if (!select.value || !qty || qty <= 0) return window.showToast('Vui lòng chọn sản phẩm và số lượng hợp lệ.', 'warn');

        const [pIdx, vIdx] = select.value.split(':').map(Number);
        const note = document.getElementById('stockInwardNote').value.trim();

        adjustStock(pIdx, vIdx, qty);
        closeStockInwardModal();
        window.showToast(`Đã nhập thêm +${qty} món vào kho thành công! ${note ? '(' + note + ')' : ''}`);
    }

    // Media Hub Picker Modal
    const SHOP_MEDIA_GALLERY = [
        { title: 'Lancôme Trésor EDP', url: '/saas-ui/assets/images/shophongto/lancome-tresor.png' },
        { title: 'Elizabeth Arden White Tea', url: '/saas-ui/assets/images/shophongto/elizabeth-arden-white-tea.png' },
        { title: 'Quà Tết Yến Sào Đỏ Ánh Kim', url: '/saas-ui/assets/images/shophongto/hop-qua-tet-yen-sao-do-anh-kim.png' },
        { title: 'Quà Tết Tròn Hoa Xanh', url: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-xanh.png' },
        { title: 'Quà Tết Tròn Hoa Đỏ', url: '/saas-ui/assets/images/shophongto/hop-qua-tet-tron-hoa-do.png' },
        { title: 'BST Quà Tết Sum Vầy 2026', url: '/saas-ui/assets/images/shophongto/bo-suu-tap-qua-tet-2026.png' }
    ];

    async function openMediaPickerModal() {
        const modal = document.getElementById('mediaPickerModal');
        const grid = document.getElementById('mediaPickerGrid');
        
        let items = [...SHOP_MEDIA_GALLERY];
        try {
            const res = await fetch('/api/media', { credentials: 'same-origin' });
            if (res.ok) {
                const data = await res.json();
                if (data.items && data.items.length) {
                    const serverItems = data.items.map(it => ({
                        title: it.title || 'Ảnh Media',
                        url: `/api/media/${it.id}`
                    }));
                    items = [...items, ...serverItems];
                }
            }
        } catch (e) {}

        grid.innerHTML = items.map(it => `
            <div class="media-pick-item" data-pick-media="${it.url}">
                <img src="${it.url}" alt="${it.title}" onerror="this.src='assets/images/prod_combo_hop_qua.jpg'">
                <span title="${it.title}">${it.title}</span>
            </div>
        `).join('');

        modal.classList.add('open');
    }

    function closeMediaPickerModal() {
        document.getElementById('mediaPickerModal').classList.remove('open');
    }

    // Init
    ensureShopProducts();
    renderCommerce();

    // Event Listeners
    document.addEventListener('click', (e) => {
        const tab = e.target.closest('[data-com-tab]');
        if (tab) { switchComTab(tab.getAttribute('data-com-tab'), tab); return; }

        const act = e.target.closest('[data-com-act]');
        if (act) {
            const a = act.getAttribute('data-com-act');
            if (a === 'ai-tag') {
                window.showToast('AI đã phân tích nội dung và tối ưu SEO cho toàn bộ sản phẩm.');
            } else if (a === 'open-modal') {
                openProdModal(-1);
            } else if (a === 'close-modal') {
                closeProdModal();
            } else if (a === 'save-prod') {
                saveProd();
            } else if (a === 'open-stock-modal') {
                openStockInwardModal();
            } else if (a === 'close-stock-modal') {
                closeStockInwardModal();
            } else if (a === 'confirm-stock-inward') {
                confirmStockInward();
            } else if (a === 'close-media-picker') {
                closeMediaPickerModal();
            }
            return;
        }

        const editBtn = e.target.closest('[data-com-edit]');
        if (editBtn) {
            const pIdx = Number(editBtn.getAttribute('data-com-edit'));
            openProdModal(pIdx);
            return;
        }

        const delBtn = e.target.closest('[data-com-delete]');
        if (delBtn) {
            const pIdx = Number(delBtn.getAttribute('data-com-delete'));
            deleteProduct(pIdx);
            return;
        }

        const inwardBtn = e.target.closest('[data-com-inward]');
        if (inwardBtn) {
            const pIdx = Number(inwardBtn.getAttribute('data-com-inward'));
            openStockInwardModal(pIdx, 0);
            return;
        }

        const inwardSkuBtn = e.target.closest('[data-com-inward-sku]');
        if (inwardSkuBtn) {
            const [p, v] = inwardSkuBtn.getAttribute('data-com-inward-sku').split(':').map(Number);
            openStockInwardModal(p, v);
            return;
        }

        const pickMedia = e.target.closest('[data-pick-media]');
        if (pickMedia) {
            const url = pickMedia.getAttribute('data-pick-media');
            document.getElementById('prodImageUrl').value = url;
            document.getElementById('prodImagePreview').src = url;
            closeMediaPickerModal();
            window.showToast('Đã chọn ảnh sản phẩm từ Thư viện!');
            return;
        }

        const stockBtn = e.target.closest('[data-com-stock]');
        if (stockBtn) {
            const [p, v, d] = stockBtn.getAttribute('data-com-stock').split(':').map(Number);
            adjustStock(p, v, d);
            return;
        }

        if (e.target.id === 'btnPickFromMediaHub') {
            openMediaPickerModal();
            return;
        }

        if (e.target.id === 'btnSyncHongToProds') {
            window.BestSellStore.update(st => {
                st.products = [...HONG_TO_DEFAULT_PRODUCTS];
            });
            renderCommerce();
            window.showToast('Đã đồng bộ 6 sản phẩm chuẩn của Shop Hồng Tỏ!');
            return;
        }
    });

    // File input image upload preview
    const fileInput = document.getElementById('prodImageFileInput');
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                const dataUrl = event.target.result;
                document.getElementById('prodImagePreview').src = dataUrl;
                document.getElementById('prodImageUrl').value = dataUrl;
                window.showToast('Đã tải ảnh lên thành công!');
            };
            reader.readAsDataURL(file);
        });
    }

    // Image URL live preview
    const imgUrlInput = document.getElementById('prodImageUrl');
    if (imgUrlInput) {
        imgUrlInput.addEventListener('input', (e) => {
            const val = e.target.value.trim();
            if (val) document.getElementById('prodImagePreview').src = val;
        });
    }

    // Inward qty preview change
    const inQtyInput = document.getElementById('stockInwardQty');
    const inSkuSelect = document.getElementById('stockInwardSkuSelect');
    if (inQtyInput) inQtyInput.addEventListener('input', updateStockInwardPreview);
    if (inSkuSelect) inSkuSelect.addEventListener('change', updateStockInwardPreview);

    // Search filter live
    const searchInput = document.getElementById('prodSearchInput');
    if (searchInput) searchInput.addEventListener('input', renderCommerce);

    window.addEventListener('bestsell:rolechange', () => {
        window.renderWorkspaceShell({ active: 'commerce', mode: 'tenant', title: 'Sản phẩm, Kho & Đơn hàng' });
        renderCommerce();
    });

})();
