(function () {
    const urlParams = new URLSearchParams(window.location.search);
    // Detect storeId from subdomain or query param
    let storeId = urlParams.get('shop') || urlParams.get('storeId') || '';
    if (!storeId) {
        const hostParts = window.location.hostname.split('.');
        if (hostParts.length >= 3 && hostParts[0] !== 'www' && hostParts[0] !== 'staging') {
            storeId = hostParts[0];
        }
    }
    if (!storeId) storeId = 'shophongto';

    let state = {
        storeId,
        settings: null,
        categories: [],
        products: [],
        activeCategory: 'all',
        selectedProduct: null
    };

    function formatVnd(num) {
        return (Number(num) || 0).toLocaleString('vi-VN') + ' ₫';
    }

    async function loadCatalog() {
        try {
            const res = await fetch(`/api/tenant/catalog?storeId=${encodeURIComponent(state.storeId)}`, {
                headers: { 'Accept': 'application/json' }
            });
            if (res.ok) {
                const data = await res.json();
                state.settings = data.settings;
                state.categories = data.categories || [];
                state.products = data.products || [];
                renderStore();
                return;
            }
        } catch (e) {
            console.warn('Cannot fetch catalog from server, using fallback');
        }
    }

    function renderStore() {
        // Settings
        if (state.settings) {
            const s = state.settings;
            if (s.store_name) {
                document.title = s.store_name + ' – Cửa hàng trực tuyến';
                const el = document.getElementById('shopName');
                if (el) el.textContent = s.store_name;
                const fEl = document.getElementById('footerShopName');
                if (fEl) fEl.textContent = s.store_name;
            }
            if (s.hotline) {
                const pText = document.getElementById('headerPhoneText');
                if (pText) pText.textContent = s.hotline;
                const pBtn = document.getElementById('headerPhoneBtn');
                if (pBtn) pBtn.href = 'tel:' + s.hotline.replace(/\s+/g, '');
                const tLink = document.getElementById('topHotlineLink');
                if (tLink) {
                    tLink.textContent = s.hotline;
                    tLink.href = 'tel:' + s.hotline.replace(/\s+/g, '');
                }
                const fPhone = document.getElementById('footerPhone');
                if (fPhone) fPhone.innerHTML = '<i class="fa-solid fa-phone"></i> Hotline: ' + s.hotline;
            }
            if (s.zalo) {
                const cleanZalo = s.zalo.replace(/\s+/g, '');
                const zBtn = document.getElementById('headerZaloBtn');
                if (zBtn) zBtn.href = 'https://zalo.me/' + cleanZalo;
            }
            if (s.address) {
                const fAddr = document.getElementById('footerAddress');
                if (fAddr) fAddr.innerHTML = '<i class="fa-solid fa-location-dot"></i> ' + s.address;
            }
            if (s.email) {
                const fEmail = document.getElementById('footerEmail');
                if (fEmail) fEmail.innerHTML = '<i class="fa-solid fa-envelope"></i> ' + s.email;
            }
        }

        // Render Category Chips
        const navContainer = document.getElementById('categoryNavChips');
        if (navContainer) {
            let chipsHtml = `
                <button class="cat-chip ${state.activeCategory === 'all' ? 'active' : ''}" data-cat-id="all">
                    <i class="fa-solid fa-border-all"></i> Tất cả sản phẩm (${state.products.length})
                </button>
            `;
            state.categories.forEach(c => {
                const isAct = state.activeCategory === c.id;
                const icon = c.icon || 'fa-solid fa-folder';
                chipsHtml += `
                    <button class="cat-chip ${isAct ? 'active' : ''}" data-cat-id="${c.id}">
                        <i class="${icon}"></i> ${c.name} (${c.product_count || 0})
                    </button>
                `;
            });
            navContainer.innerHTML = chipsHtml;
        }

        // Filter Products
        const filtered = state.activeCategory === 'all'
            ? state.products
            : state.products.filter(p => p.category_id === state.activeCategory);

        const countNum = document.getElementById('prodCountNumber');
        if (countNum) countNum.textContent = filtered.length;

        // Heading
        const headingEl = document.getElementById('currentCategoryHeading');
        const descEl = document.getElementById('currentCategoryDesc');
        if (state.activeCategory === 'all') {
            if (headingEl) headingEl.textContent = 'Tất cả sản phẩm';
            if (descEl) descEl.textContent = 'Xem toàn bộ sản phẩm chất lượng cao có sẵn tại cửa hàng';
        } else {
            const curCat = state.categories.find(c => c.id === state.activeCategory);
            if (headingEl) headingEl.textContent = curCat ? curCat.name : 'Danh mục sản phẩm';
            if (descEl) descEl.textContent = curCat && curCat.desc ? curCat.desc : 'Danh sách sản phẩm thuộc nhóm này';
        }

        // Render Product Cards
        const grid = document.getElementById('productsGrid');
        if (grid) {
            if (!filtered.length) {
                grid.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding:40px; color:var(--muted);"><i class="fa-solid fa-box-open" style="font-size:2rem; margin-bottom:8px; display:block;"></i>Hiện chưa có sản phẩm nào trong danh mục này.</div>';
                return;
            }

            grid.innerHTML = filtered.map((p, idx) => {
                const img = p.image || 'assets/images/shophongto/lancome-tresor.png';
                const badge = p.badge ? `<span class="card-badge">${p.badge}</span>` : '';
                const compare = p.compare_price > p.price ? `<span class="card-compare-price">${formatVnd(p.compare_price)}</span>` : '';
                const zaloLink = state.settings && state.settings.zalo ? `https://zalo.me/${state.settings.zalo.replace(/\s+/g, '')}` : 'https://zalo.me/0903178339';

                return `
                    <div class="product-card">
                        <div class="card-thumb-wrap">
                            <img src="${img}" alt="${p.name}" onerror="this.src='assets/images/shophongto/lancome-tresor.png'">
                            ${badge}
                        </div>
                        <div class="card-body">
                            <span class="card-brand">${p.brand || 'CHÍNH HÃNG'}</span>
                            <h3 class="card-title">${p.name}</h3>
                            <p class="card-desc">${p.desc || ''}</p>
                            <div class="card-price-row">
                                <span class="card-price">${formatVnd(p.price)}</span>
                                ${compare}
                            </div>
                            <div class="card-actions">
                                <button type="button" class="btn-card-order" data-order-idx="${idx}">
                                    <i class="fa-solid fa-cart-shopping"></i> Đặt Hàng
                                </button>
                                <a href="${zaloLink}" target="_blank" class="btn-card-zalo">
                                    <i class="fa-solid fa-comment-dots"></i> Tư Vấn
                                </a>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }

    // Category click delegation
    const navChips = document.getElementById('categoryNavChips');
    if (navChips) {
        navChips.addEventListener('click', (e) => {
            const chip = e.target.closest('[data-cat-id]');
            if (!chip) return;
            state.activeCategory = chip.getAttribute('data-cat-id');
            renderStore();
        });
    }

    // Product order click delegation
    const pGrid = document.getElementById('productsGrid');
    if (pGrid) {
        pGrid.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-order-idx]');
            if (!btn) return;
            const idx = Number(btn.getAttribute('data-order-idx'));
            const filtered = state.activeCategory === 'all'
                ? state.products
                : state.products.filter(p => p.category_id === state.activeCategory);
            const p = filtered[idx];
            if (!p) return;
            openOrderModal(p);
        });
    }

    // Order Modal logic
    function openOrderModal(prod) {
        state.selectedProduct = prod;
        const mName = document.getElementById('orderModalName');
        if (mName) mName.textContent = prod.name;
        const mPrice = document.getElementById('orderModalPrice');
        if (mPrice) mPrice.textContent = formatVnd(prod.price);
        const mThumb = document.getElementById('orderModalThumb');
        if (mThumb) mThumb.src = prod.image || 'assets/images/shophongto/lancome-tresor.png';
        const vBox = document.getElementById('vietqrBox');
        if (vBox) vBox.style.display = 'none';
        const modal = document.getElementById('orderModal');
        if (modal) modal.classList.add('open');
    }

    const cBtn = document.getElementById('modalCloseBtn');
    if (cBtn) {
        cBtn.addEventListener('click', () => {
            const modal = document.getElementById('orderModal');
            if (modal) modal.classList.remove('open');
        });
    }

    const confBtn = document.getElementById('btnConfirmOrder');
    if (confBtn) {
        confBtn.addEventListener('click', () => {
            const nameEl = document.getElementById('custName');
            const phoneEl = document.getElementById('custPhone');
            const addrEl = document.getElementById('custAddress');
            const qtyEl = document.getElementById('custQty');

            const name = nameEl ? nameEl.value.trim() : '';
            const phone = phoneEl ? phoneEl.value.trim() : '';
            const addr = addrEl ? addrEl.value.trim() : '';
            const qty = Number(qtyEl ? qtyEl.value : 1) || 1;

            if (!name || !phone || !addr) {
                alert('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ nhận hàng.');
                return;
            }

            const total = (state.selectedProduct?.price || 0) * qty;
            const qrBox = document.getElementById('vietqrBox');
            const qrImg = document.getElementById('vietqrImage');
            const qrUrl = `https://img.vietqr.io/image/970436-0903178339-compact.png?amount=${total}&addInfo=DH%20${encodeURIComponent(state.selectedProduct?.name?.slice(0, 15) || 'SHOP')}&accountName=HONG%20TO`;
            if (qrImg) qrImg.src = qrUrl;
            if (qrBox) qrBox.style.display = 'block';

            alert(`Cảm ơn quý khách ${name}! Đơn hàng cho ${qty}x "${state.selectedProduct?.name}" (Tổng tiền: ${formatVnd(total)}) đã được ghi nhận. Quý khách có thể chuyển khoản qua mã VietQR bên dưới hoặc thanh toán tiền mặt khi nhận hàng.`);
        });
    }

    // Start loading
    loadCatalog();
})();
