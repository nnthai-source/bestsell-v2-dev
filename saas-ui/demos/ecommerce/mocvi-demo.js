(function () {
    'use strict';

    const PRODUCTS = [
        {
            id: 1, cat: 'Lên men', badge: 'Bán chạy', name: 'Giấm táo mèo lên men tự nhiên',
            img: '../../assets/images/demo1_giam_tao_meo.jpg',
            desc: 'Ủ men giấm mẹ truyền thống 12 tháng từ táo mèo rừng Tây Bắc, giữ nguyên con giấm tự nhiên, không phẩm màu hay acid tổng hợp.',
            origin: 'Sơn La • Đóng chai thủy tinh tiệt trùng',
            variants: [
                { sku: 'MV-GT-250', label: '250ml', price: 95000 },
                { sku: 'MV-GT-500', label: '500ml', price: 165000 },
                { sku: 'MV-GT-1L',  label: '1 Lít', price: 290000 }
            ]
        },
        {
            id: 2, cat: 'Mật ong', badge: 'Thu hoạch vụ mới', name: 'Mật ong hoa nhãn rừng nguyên chất',
            img: '../../assets/images/demo1_mat_ong_hoa_nhan.jpg',
            desc: 'Thu hoạch đúng độ chín tổ, độ ẩm thấp, hương thơm hoa nhãn dịu ngọt tự nhiên, phù hợp pha uống hằng ngày và làm quà biếu.',
            origin: 'Hưng Yên • Chuẩn sạch không pha đường',
            variants: [
                { sku: 'MV-MO-500', label: 'Hũ 500ml', price: 240000 },
                { sku: 'MV-MO-1L',  label: 'Chai 1 Lít', price: 430000 }
            ]
        },
        {
            id: 3, cat: 'Trái cây sấy', badge: 'Ít ngọt', name: 'Mãng cầu xiêm sấy dẻo tách hạt',
            img: '../../assets/images/demo1_mang_cau_say.jpg',
            desc: 'Sấy lạnh ở nhiệt độ thấp giúp giữ nguyên vị chua ngọt tự nhiên và chất xơ trái cây, không dùng đường tinh luyện.',
            origin: 'Tiền Giang • Sấy lạnh nguyên miếng',
            variants: [
                { sku: 'MV-MC-250', label: 'Túi 250g', price: 120000 },
                { sku: 'MV-MC-500', label: 'Hộp 500g', price: 225000 }
            ]
        },
        {
            id: 4, cat: 'Quà tặng', badge: 'Quà doanh nghiệp', name: 'Hộp quà nông sản Gia đình Xanh',
            img: '../../assets/images/demo1_hop_qua_nong_san.jpg',
            desc: 'Bộ quà sức khỏe sang trọng kết hợp giấm táo mèo, mật ong hoa nhãn và mãng cầu sấy dẻo kèm thiệp chúc thiết kế riêng.',
            origin: 'Hộp cứng cao cấp • Có thiệp chúc',
            variants: [
                { sku: 'MV-CB-3', label: 'Set 3 món', price: 490000 },
                { sku: 'MV-CB-5', label: 'Set 5 món VIP', price: 790000 }
            ]
        }
    ];

    const PICKUP_POINTS = {
        'mocvi-q1': 'Mộc Vị Farm – Điểm bán Quận 1 (128 Đường Lá Xanh, P. Bến Thành, TP.HCM [Giả lập])',
        'mocvi-q3': 'Mộc Vị Farm – Kho vườn Thảo Mộc (45 Đường Hoa Nhãn, P. Võ Thị Sáu, TP.HCM [Giả lập])'
    };

    const DELIVERY_FEE_VND = 30000;
    const selectedVar = { 1: 1, 2: 0, 3: 0, 4: 0 };
    let cart = [];
    let detailProdId = 1;
    let detailQty = 1;
    let fulfillmentMethod = 'delivery';
    let selectedPickupPoint = 'mocvi-q1';
    let paymentMethod = 'COD_MOCK';
    let toastTimer = null;

    function escapeHtml(str) {
        return String(str || '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[c]);
    }

    function formatVnd(n) {
        return Number(n || 0).toLocaleString('vi-VN') + '₫';
    }

    function showMiniToast(msg) {
        const el = document.getElementById('miniToast');
        if (!el) return;
        el.textContent = msg;
        el.style.display = 'block';
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2200);
    }

    function copyText(text, successMsg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => showMiniToast(successMsg)).catch(() => showMiniToast(successMsg + ': ' + text));
        } else {
            showMiniToast(successMsg + ': ' + text);
        }
    }

    function browseCategory(category) {
        document.getElementById('shopSearch').value = '';
        document.getElementById('shopCat').value = category;
        renderShop();
        goPage('shop');
    }

    function goPage(page) {
        document.querySelectorAll('.page-view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.page === page));
        const target = document.getElementById('view-' + page);
        if (target) target.classList.add('active');
        if (page === 'detail') renderDetail();
        if (page === 'checkout') renderCheckout();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function cardHtml(p) {
        const vIdx = selectedVar[p.id] || 0;
        const v = p.variants[vIdx];
        return `
            <article class="prod-card">
                <div>
                    <div class="prod-img-wrap" data-mv-open-detail="${p.id}">
                        <img src="${p.img}" alt="${escapeHtml(p.name)} — Hình ảnh minh họa AI cho website demo BESTSELL V2">
                        <span class="prod-badge-top">${escapeHtml(p.badge)}</span>
                    </div>
                    <div class="prod-body">
                        <span style="font-size:0.72rem;font-weight:700;color:var(--forest);text-transform:uppercase;letter-spacing:0.03em;">${escapeHtml(p.cat)}</span>
                        <h3 class="prod-title" data-mv-open-detail="${p.id}">${escapeHtml(p.name)}</h3>
                        <div class="variant-pills">
                            ${p.variants.map((vr, i) => `<button type="button" class="var-btn ${i === vIdx ? 'active' : ''}" data-mv-variant="${p.id}:${i}">${escapeHtml(vr.label)}</button>`).join('')}
                        </div>
                        <div class="prod-price-row">
                            <span class="prod-price">${formatVnd(v.price)}</span>
                            <span class="prod-sku">${escapeHtml(v.sku)}</span>
                        </div>
                    </div>
                </div>
                <div class="prod-actions">
                    <button type="button" class="btn btn-forest btn-sm" data-mv-buy="${p.id}">Mua ngay</button>
                    <button type="button" class="btn btn-outline btn-sm" title="Thêm vào giỏ hàng" data-mv-add="${p.id}"><i class="fa-solid fa-cart-plus"></i></button>
                </div>
            </article>
        `;
    }

    function renderAllCards() {
        document.getElementById('homeProdGrid').innerHTML = PRODUCTS.map(cardHtml).join('');
        renderShop();
        renderDetail();
    }

    function renderShop() {
        const q = (document.getElementById('shopSearch').value || '').toLowerCase();
        const cat = document.getElementById('shopCat').value;
        const filtered = PRODUCTS.filter(p => (cat === 'all' || p.cat === cat) && (!q || p.name.toLowerCase().includes(q)));
        document.getElementById('shopProdGrid').innerHTML = filtered.length
            ? filtered.map(cardHtml).join('')
            : '<div class="card" style="grid-column:1/-1;text-align:center;color:var(--muted);">Không tìm thấy sản phẩm phù hợp với từ khóa.</div>';
    }

    function renderDetail() {
        const p = PRODUCTS.find(x => x.id === detailProdId) || PRODUCTS[0];
        const vIdx = selectedVar[p.id] || 0;
        const v = p.variants[vIdx];
        document.getElementById('detailContainer').innerHTML = `
            <button type="button" class="btn btn-outline btn-sm" style="margin-bottom:16px;" data-mv-page="shop">← Quay lại Cửa hàng</button>
            <div class="hero-box" style="grid-template-columns:1fr 1.1fr;">
                <figure style="margin:0;">
                    <img src="${p.img}" alt="${escapeHtml(p.name)} — Hình ảnh minh họa AI cho website demo BESTSELL V2" style="width:100%;height:340px;object-fit:cover;border-radius:14px;">
                    <figcaption style="margin-top:8px;font-size:0.76rem;color:var(--muted);">Hình ảnh minh họa AI cho website demo BESTSELL V2 — không đại diện hàng hóa thật.</figcaption>
                </figure>
                <div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                        <span class="pill pill-green">${escapeHtml(p.cat)}</span>
                        <span class="pill pill-gray">SKU: ${escapeHtml(v.sku)}</span>
                    </div>
                    <h1 style="font-size:1.7rem;font-weight:800;line-height:1.25;margin-bottom:10px;">${escapeHtml(p.name)}</h1>
                    <p style="color:var(--muted);margin-bottom:14px;font-size:0.94rem;">${escapeHtml(p.desc)}</p>
                    <div style="font-size:0.82rem;color:var(--forest);font-weight:600;margin-bottom:14px;"><i class="fa-solid fa-location-dot"></i> ${escapeHtml(p.origin)}</div>
                    <div style="font-size:1.65rem;font-weight:800;color:var(--forest);margin-bottom:14px;">${formatVnd(v.price)}</div>
                    <div style="font-size:0.82rem;font-weight:700;margin-bottom:8px;">Chọn quy cách / dung tích:</div>
                    <div class="variant-pills" style="margin-bottom:16px;">
                        ${p.variants.map((vr, i) => `<button type="button" class="var-btn ${i === vIdx ? 'active' : ''}" data-mv-variant="${p.id}:${i}">${escapeHtml(vr.label)} — ${formatVnd(vr.price)}</button>`).join('')}
                    </div>
                    <div style="display:flex;align-items:center;gap:12px;margin-bottom:18px;">
                        <span style="font-size:0.84rem;font-weight:700;">Số lượng:</span>
                        <div class="qty-stepper">
                            <button type="button" data-mv-detail-qty="-1">-</button>
                            <span>${detailQty}</span>
                            <button type="button" data-mv-detail-qty="1">+</button>
                        </div>
                    </div>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-forest btn-lg" data-mv-buy="${p.id}" data-mv-use-detail-qty="1"><i class="fa-solid fa-bolt"></i> Mua ngay → Đặt hàng</button>
                        <button type="button" class="btn btn-outline btn-lg" data-mv-add="${p.id}" data-mv-use-detail-qty="1"><i class="fa-solid fa-cart-plus"></i> Thêm vào giỏ</button>
                    </div>
                </div>
            </div>
        `;
    }

    function addToCart(prodId, qty = 1, silent = false) {
        const p = PRODUCTS.find(x => x.id === prodId);
        if (!p) return;
        const v = p.variants[selectedVar[prodId] || 0];
        const existing = cart.find(c => c.sku === v.sku);
        if (existing) existing.qty += qty;
        else cart.push({ sku: v.sku, name: p.name, label: v.label, price: v.price, img: p.img, qty });
        syncCartUI();
        if (!silent) showMiniToast('Đã thêm ' + p.name + ' (' + v.label + ') vào giỏ');
    }

    function buyNow(prodId, qty = 1) {
        addToCart(prodId, qty, true);
        goPage('checkout');
    }

    function changeQty(idx, delta) {
        if (!cart[idx]) return;
        cart[idx].qty += delta;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        syncCartUI();
    }

    function removeCartItem(idx) {
        cart.splice(idx, 1);
        syncCartUI();
    }

    function toggleCart(open) {
        document.getElementById('cartBackdrop').classList.toggle('open', open);
        if (open) {
            const t = document.getElementById('miniToast');
            if (t) t.style.display = 'none';
        }
    }

    function setFulfillmentMethod(method) {
        if (document.getElementById('btnSubmitOrder')?.disabled) return;
        fulfillmentMethod = method === 'pickup' ? 'pickup' : 'delivery';
        document.getElementById('optDelivery').classList.toggle('active', fulfillmentMethod === 'delivery');
        document.getElementById('optDelivery').setAttribute('aria-pressed', fulfillmentMethod === 'delivery' ? 'true' : 'false');
        document.getElementById('optPickup').classList.toggle('active', fulfillmentMethod === 'pickup');
        document.getElementById('optPickup').setAttribute('aria-pressed', fulfillmentMethod === 'pickup' ? 'true' : 'false');
        document.getElementById('deliveryAddressWrap').style.display = fulfillmentMethod === 'delivery' ? 'flex' : 'none';
        document.getElementById('pickupPointWrap').style.display = fulfillmentMethod === 'pickup' ? 'block' : 'none';
        clearCheckoutError();
        renderCheckoutTotals();
    }

    function selectPickupPoint(pointId) {
        selectedPickupPoint = PICKUP_POINTS[pointId] ? pointId : 'mocvi-q1';
        document.getElementById('branch-mocvi-q1').classList.toggle('active', selectedPickupPoint === 'mocvi-q1');
        document.getElementById('branch-mocvi-q3').classList.toggle('active', selectedPickupPoint === 'mocvi-q3');
    }

    function setPaymentMethod(method) {
        paymentMethod = method === 'VIETQR_MOCK' ? 'VIETQR_MOCK' : 'COD_MOCK';
        document.getElementById('payCOD').classList.toggle('active', paymentMethod === 'COD_MOCK');
        document.getElementById('payVietQR').classList.toggle('active', paymentMethod === 'VIETQR_MOCK');
        document.getElementById('vietqrPreviewBox').style.display = paymentMethod === 'VIETQR_MOCK' ? 'grid' : 'none';
        renderCheckoutTotals();
    }

    function showCheckoutError(msg) {
        const box = document.getElementById('checkoutErrorBox');
        box.innerHTML = '<i class="fa-solid fa-circle-exclamation" style="margin-top:2px;"></i><span>' + escapeHtml(msg) + '</span>';
        box.style.display = 'flex';
    }

    function clearCheckoutError() {
        const box = document.getElementById('checkoutErrorBox');
        box.style.display = 'none';
        box.innerHTML = '';
    }

    function getCartTotals() {
        const count = cart.reduce((s, i) => s + i.qty, 0);
        const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
        const shippingFee = (count > 0 && fulfillmentMethod === 'delivery') ? DELIVERY_FEE_VND : 0;
        return { count, subtotal, shippingFee, total: subtotal + shippingFee };
    }

    function renderCheckoutTotals() {
        const { count, subtotal, shippingFee, total } = getCartTotals();
        document.getElementById('summaryItemCountBadge').textContent = count + ' sản phẩm';
        document.getElementById('coSubtotal').textContent = formatVnd(subtotal);
        document.getElementById('coShippingLabel').textContent = fulfillmentMethod === 'delivery'
            ? 'Phí giao hàng tận nơi'
            : 'Nhận tại điểm bán';
        document.getElementById('coShippingFee').textContent = shippingFee > 0 ? formatVnd(shippingFee) : 'Miễn phí (0₫)';
        document.getElementById('coTotal').textContent = formatVnd(total);
        document.getElementById('btnTotalLabel').textContent = formatVnd(total);
        document.getElementById('qrAmountPreview').textContent = formatVnd(total);
    }

    function renderCheckout() {
        const hasItems = cart.length > 0;
        document.getElementById('checkoutEmptyState').style.display = hasItems ? 'none' : 'block';
        document.getElementById('checkoutMainGrid').style.display = hasItems ? 'grid' : 'none';

        if (!hasItems) {
            document.getElementById('quickAddRow').innerHTML = PRODUCTS.slice(0, 3).map(p => {
                const v = p.variants[selectedVar[p.id] || 0];
                return `
                    <div style="border:1px solid var(--border);border-radius:12px;padding:12px;background:#fff;display:flex;gap:10px;align-items:center;">
                        <img src="${p.img}" alt="${escapeHtml(p.name)}" style="width:52px;height:52px;border-radius:8px;object-fit:cover;flex-shrink:0;">
                        <div style="min-width:0;flex:1;">
                            <div style="font-weight:700;font-size:0.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)}</div>
                            <div style="font-size:0.76rem;color:var(--forest);font-weight:700;margin:2px 0 6px;">${escapeHtml(v.label)} • ${formatVnd(v.price)}</div>
                            <button type="button" class="btn btn-soft btn-sm" style="width:100%;min-height:34px;padding:4px 8px;" data-mv-buy="${p.id}">+ Chọn mua</button>
                        </div>
                    </div>
                `;
            }).join('');
            return;
        }

        document.getElementById('checkoutItemsList').innerHTML = cart.map((item, idx) => `
            <div class="summary-item">
                <img src="${item.img}" alt="${escapeHtml(item.name)}" class="summary-thumb">
                <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;font-size:0.86rem;line-height:1.3;">${escapeHtml(item.name)}</div>
                    <div style="font-size:0.75rem;color:var(--muted);margin:2px 0 6px;">${escapeHtml(item.label)} • ${formatVnd(item.price)}</div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <div class="qty-stepper">
                            <button type="button" data-mv-qty="${idx}:-1" aria-label="Giảm">-</button>
                            <span>${item.qty}</span>
                            <button type="button" data-mv-qty="${idx}:1" aria-label="Tăng">+</button>
                        </div>
                        <strong style="font-size:0.88rem;color:var(--forest);">${formatVnd(item.price * item.qty)}</strong>
                    </div>
                </div>
                <button type="button" data-mv-remove="${idx}" title="Xóa" aria-label="Xóa sản phẩm" style="border:none;background:transparent;color:var(--muted);cursor:pointer;padding:6px;">
                    <i class="fa-regular fa-trash-can"></i>
                </button>
            </div>
        `).join('');

        renderCheckoutTotals();
    }

    function syncCartUI() {
        const { count, subtotal } = getCartTotals();
        document.getElementById('cartCount').textContent = count;
        document.getElementById('navCartCount').textContent = count;
        document.getElementById('drawerCount').textContent = count;
        document.getElementById('drawerSubtotal').textContent = formatVnd(subtotal);
        document.getElementById('drawerFooter').hidden = count === 0;

        document.getElementById('drawerItemsList').innerHTML = cart.length ? cart.map((item, idx) => `
            <div style="display:flex;gap:10px;align-items:center;border:1px solid var(--border);border-radius:10px;padding:10px;">
                <img src="${item.img}" alt="${escapeHtml(item.name)}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;flex-shrink:0;">
                <div style="flex:1;min-width:0;">
                    <div style="font-weight:700;font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.name)}</div>
                    <div style="font-size:0.76rem;color:var(--muted);">${escapeHtml(item.label)} • ${formatVnd(item.price)}</div>
                </div>
                <div class="qty-stepper">
                    <button type="button" data-mv-qty="${idx}:-1">-</button>
                    <span>${item.qty}</span>
                    <button type="button" data-mv-qty="${idx}:1">+</button>
                </div>
            </div>
        `).join('') : '<div class="cart-empty"><p style="color:var(--muted);font-size:0.88rem;">Giỏ hàng đang trống.</p><button type="button" class="btn btn-forest" data-mv-page="shop" data-mv-close-cart="1">Chọn sản phẩm</button></div>';

        if (document.getElementById('view-checkout').classList.contains('active')) {
            renderCheckout();
        }
    }

    async function submitOrder() {
        if (document.getElementById('btnSubmitOrder').disabled) return;
        clearCheckoutError();
        if (!cart.length) {
            showCheckoutError('Giỏ hàng đang trống. Vui lòng chọn sản phẩm trước khi đặt hàng.');
            return;
        }

        const customerName = (document.getElementById('coName').value || '').trim();
        const customerPhone = (document.getElementById('coPhone').value || '').trim();
        const customerEmail = (document.getElementById('coEmail').value || '').trim();

        if (customerName.length < 2) {
            showCheckoutError('Vui lòng nhập họ và tên người nhận.');
            document.getElementById('coName').focus();
            return;
        }
        if (customerPhone.replace(/\D/g, '').length < 8) {
            showCheckoutError('Vui lòng nhập số điện thoại liên hệ hợp lệ (tối thiểu 8 chữ số).');
            document.getElementById('coPhone').focus();
            return;
        }

        let deliveryAddress = '';
        let customerNote = '';
        if (fulfillmentMethod === 'delivery') {
            const street = (document.getElementById('coStreet').value || '').trim();
            const district = (document.getElementById('coDistrict').value || '').trim();
            const city = (document.getElementById('coCity').value || '').trim();
            if (street.length < 6) {
                showCheckoutError('Vui lòng nhập địa chỉ số nhà, tên đường đầy đủ (tối thiểu 6 ký tự).');
                document.getElementById('coStreet').focus();
                return;
            }
            deliveryAddress = [street, district, city].filter(Boolean).join(', ');
            const slot = document.getElementById('coTimeSlot').value;
            const rawNote = (document.getElementById('coNote').value || '').trim();
            customerNote = [slot ? ('Khung giờ: ' + slot) : '', customerEmail ? ('Email: ' + customerEmail) : '', rawNote].filter(Boolean).join(' • ').slice(0, 235);
        } else {
            const rawPickupNote = (document.getElementById('coPickupNote').value || '').trim();
            customerNote = [customerEmail ? ('Email: ' + customerEmail) : '', rawPickupNote].filter(Boolean).join(' • ').slice(0, 235);
        }

        const payload = {
            items: cart.map(item => ({ sku: item.sku, qty: item.qty })),
            fulfillmentMethod,
            pickupPointId: fulfillmentMethod === 'pickup' ? selectedPickupPoint : '',
            deliveryAddress,
            customerName,
            customerPhone,
            customerNote,
            paymentMethod
        };

        const btn = document.getElementById('btnSubmitOrder');
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang tạo đơn hàng...';

        try {
            const resp = await window.BestSellPublicWrite.post('/api/public/stores/mocvi-farm/orders', payload, 'checkout');
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok || !data.ok || !data.order) {
                throw new Error(data.error || ('Lỗi máy chủ (HTTP ' + resp.status + ')'));
            }

            cart = [];
            syncCartUI();
            renderOrderSuccess(data.order);
            goPage('success');
        } catch (err) {
            showCheckoutError('Không thể tạo đơn thử: ' + (err && err.message ? err.message : 'Lỗi kết nối máy chủ staging.'));
        } finally {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-lock"></i> Xác nhận đặt hàng (<span id="btnTotalLabel">' + formatVnd(getCartTotals().total) + '</span>)';
        }
    }

    function renderOrderSuccess(ord) {
        const isDelivery = ord.fulfillmentMethod === 'delivery';
        const payLabel = ord.paymentMethod === 'VIETQR_MOCK'
            ? 'Chuyển khoản VietQR về TK cửa hàng (Mô phỏng)'
            : 'Thanh toán khi nhận hàng – COD (Mô phỏng)';
        const itemsRows = (ord.items || []).map(it => `
            <div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid var(--border);font-size:0.86rem;">
                <div><strong>${escapeHtml(it.name)}</strong> <span style="color:var(--muted);">(${escapeHtml(it.label)} × ${it.qty})</span></div>
                <strong>${formatVnd(it.lineTotalVnd)}</strong>
            </div>
        `).join('');

        const qrReminder = ord.paymentMethod === 'VIETQR_MOCK' ? `
            <div class="info-kv-box" style="background:var(--forest-soft);border-color:var(--forest-border);margin-bottom:18px;">
                <h3 style="color:var(--forest);">Thông tin chuyển khoản VietQR (Mô phỏng)</h3>
                <div>Techcombank • STK: <strong style="font-family:monospace;">1903 8888 2688</strong> • Chủ TK: <strong>MOC VI FARM &amp; PANTRY [DEMO]</strong></div>
                <div style="margin-top:4px;">Số tiền: <strong>${formatVnd(ord.totalVnd)}</strong> • Nội dung CK: <strong style="font-family:monospace;">${escapeHtml(ord.orderCode)}</strong>
                    <button type="button" class="copy-inline" data-mv-copy="${escapeHtml(ord.orderCode)}" data-mv-copy-msg="Đã sao chép nội dung CK"><i class="fa-regular fa-copy"></i> Sao chép</button>
                </div>
            </div>
        ` : '';

        document.getElementById('orderSuccessCard').innerHTML = `
            <div class="success-hero">
                <div class="success-icon"><i class="fa-solid fa-check"></i></div>
                <h1 style="font-size:1.55rem;font-weight:800;margin-bottom:6px;">Đặt hàng thử thành công!</h1>
                <p style="color:var(--muted);font-size:0.9rem;">Đơn hàng đã được lưu trên máy chủ staging và chuyển thẳng tới trang Quản lý đơn của chủ shop Mộc Vị.</p>
                <div class="order-code-chip">
                    <span>Mã đơn: <strong id="confirmedOrderCode">${escapeHtml(ord.orderCode)}</strong></span>
                    <button type="button" class="copy-inline" style="margin-left:4px;" data-mv-copy="${escapeHtml(ord.orderCode)}" data-mv-copy-msg="Đã sao chép mã đơn"><i class="fa-regular fa-copy"></i></button>
                </div>
            </div>

            ${qrReminder}

            <div class="info-kv-grid">
                <div class="info-kv-box">
                    <h3>Người nhận &amp; Thanh toán</h3>
                    <div><strong>${escapeHtml(ord.customer?.name)}</strong> — ${escapeHtml(ord.customer?.phone)}</div>
                    <div style="color:var(--muted);margin-top:4px;">${payLabel}</div>
                    ${ord.customer?.note ? `<div style="color:var(--muted);margin-top:4px;font-size:0.78rem;">Ghi chú: ${escapeHtml(ord.customer.note)}</div>` : ''}
                </div>
                <div class="info-kv-box">
                    <h3>${isDelivery ? 'Giao hàng tận nơi' : 'Nhận tại điểm bán'}</h3>
                    <div><strong>${escapeHtml(isDelivery ? ord.deliveryAddress : (ord.pickupPointLabel || PICKUP_POINTS['mocvi-q1']))}</strong></div>
                    <div style="margin-top:6px;"><span class="pill pill-green">${escapeHtml(ord.status)}</span></div>
                </div>
            </div>

            <div style="margin-bottom:18px;">
                <h3 style="font-size:0.9rem;font-weight:800;margin-bottom:8px;">Chi tiết sản phẩm đã đặt</h3>
                ${itemsRows}
                <div style="display:flex;justify-content:space-between;font-size:0.86rem;color:var(--muted);margin-top:10px;">
                    <span>Tiền hàng</span><span>${formatVnd(ord.subtotalVnd ?? ord.totalVnd)}</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:0.86rem;color:var(--muted);margin-top:4px;">
                    <span>Phí giao hàng</span><span>${Number(ord.shippingFeeVnd || 0) > 0 ? formatVnd(ord.shippingFeeVnd) : 'Miễn phí (0₫)'}</span>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:1.1rem;font-weight:800;margin-top:8px;padding-top:8px;border-top:1px dashed var(--border-strong);">
                    <span>Tổng thanh toán xác thực</span><strong id="confirmedOrderTotal" style="color:var(--forest);">${formatVnd(ord.totalVnd)}</strong>
                </div>
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
                <a id="btnOpenOrderAdmin" href="/admin" class="btn btn-forest btn-lg"><i class="fa-solid fa-clipboard-list"></i> Mở Quản lý đơn hàng (Chủ shop) →</a>
                <button type="button" class="btn btn-outline btn-lg" data-mv-page="shop">Tiếp tục mua sắm</button>
            </div>
        `;
    }

    // Delegated click handler — CSP script-src 'self' safe (no inline onclick)
    document.addEventListener('click', (e) => {
        const backdrop = document.getElementById('cartBackdrop');
        if (backdrop && e.target === backdrop) {
            toggleCart(false);
            return;
        }
        const el = e.target.closest('[data-mv-page],[data-mv-category],[data-mv-cart],[data-mv-fulfillment],[data-mv-pickup],[data-mv-payment],[data-mv-copy],[data-mv-submit-order],[data-mv-open-detail],[data-mv-variant],[data-mv-buy],[data-mv-add],[data-mv-detail-qty],[data-mv-qty],[data-mv-remove]');
        if (!el) return;

        if (el.hasAttribute('data-mv-page')) {
            if (el.tagName === 'A') e.preventDefault();
            if (el.getAttribute('data-mv-close-cart') === '1') toggleCart(false);
            goPage(el.getAttribute('data-mv-page'));
            return;
        }
        if (el.hasAttribute('data-mv-category')) {
            browseCategory(el.getAttribute('data-mv-category'));
            return;
        }
        if (el.hasAttribute('data-mv-cart')) {
            toggleCart(el.getAttribute('data-mv-cart') === 'open');
            return;
        }
        if (el.hasAttribute('data-mv-fulfillment')) {
            setFulfillmentMethod(el.getAttribute('data-mv-fulfillment'));
            return;
        }
        if (el.hasAttribute('data-mv-pickup')) {
            selectPickupPoint(el.getAttribute('data-mv-pickup'));
            return;
        }
        if (el.hasAttribute('data-mv-payment')) {
            setPaymentMethod(el.getAttribute('data-mv-payment'));
            return;
        }
        if (el.hasAttribute('data-mv-copy')) {
            copyText(el.getAttribute('data-mv-copy') || '', el.getAttribute('data-mv-copy-msg') || 'Đã sao chép');
            return;
        }
        if (el.hasAttribute('data-mv-submit-order')) {
            submitOrder();
            return;
        }
        if (el.hasAttribute('data-mv-open-detail')) {
            detailProdId = Number(el.getAttribute('data-mv-open-detail')) || 1;
            detailQty = 1;
            goPage('detail');
            return;
        }
        if (el.hasAttribute('data-mv-variant')) {
            const [pidStr, vIdxStr] = String(el.getAttribute('data-mv-variant') || '').split(':');
            const pid = Number(pidStr);
            const vIdx = Number(vIdxStr);
            if (Number.isFinite(pid) && Number.isFinite(vIdx)) {
                selectedVar[pid] = vIdx;
                renderAllCards();
            }
            return;
        }
        if (el.hasAttribute('data-mv-buy')) {
            const pid = Number(el.getAttribute('data-mv-buy'));
            const qty = el.getAttribute('data-mv-use-detail-qty') === '1' ? detailQty : 1;
            buyNow(pid, qty);
            return;
        }
        if (el.hasAttribute('data-mv-add')) {
            const pid = Number(el.getAttribute('data-mv-add'));
            const qty = el.getAttribute('data-mv-use-detail-qty') === '1' ? detailQty : 1;
            addToCart(pid, qty);
            return;
        }
        if (el.hasAttribute('data-mv-detail-qty')) {
            const delta = Number(el.getAttribute('data-mv-detail-qty')) || 0;
            detailQty = Math.max(1, Math.min(20, detailQty + delta));
            renderDetail();
            return;
        }
        if (el.hasAttribute('data-mv-qty')) {
            const [idxStr, deltaStr] = String(el.getAttribute('data-mv-qty') || '').split(':');
            changeQty(Number(idxStr), Number(deltaStr));
            return;
        }
        if (el.hasAttribute('data-mv-remove')) {
            removeCartItem(Number(el.getAttribute('data-mv-remove')));
        }
    });

    document.getElementById('shopSearch')?.addEventListener('input', renderShop);
    document.getElementById('shopCat')?.addEventListener('change', renderShop);

    // Preserved Codex wholesale quote form handler (localStorage: bestsell.mocvi.latestQuote)
    const quoteForm = document.getElementById('quoteForm');
    const quoteStatus = document.getElementById('quoteStatus');
    const quoteStorageKey = 'bestsell.mocvi.latestQuote';
    function showSavedQuote() {
        try {
            const saved = JSON.parse(localStorage.getItem(quoteStorageKey));
            if (saved?.code) quoteStatus.textContent = 'Yêu cầu gần nhất: ' + saved.code + ' · ' + saved.quantity + ' sản phẩm. Đã lưu trên trình duyệt.';
        } catch {
            // A missing or unreadable previous request does not prevent a new one.
        }
    }
    if (quoteForm) {
        quoteForm.addEventListener('submit', event => {
            event.preventDefault();
            const data = Object.fromEntries(new FormData(quoteForm));
            if (!data.contact.trim() || data.phone.replace(/\D/g, '').length < 8) {
                quoteStatus.textContent = 'Vui lòng nhập tên và số điện thoại mẫu hợp lệ.';
                return;
            }
            const request = { ...data, code: 'MV-BG-' + Date.now().toString(36).toUpperCase() };
            try {
                localStorage.setItem(quoteStorageKey, JSON.stringify(request));
                quoteForm.reset();
                showSavedQuote();
            } catch {
                quoteStatus.textContent = 'Trình duyệt không thể lưu yêu cầu. Vui lòng thử lại.';
            }
        });
    }

    showSavedQuote();
    renderAllCards();
    syncCartUI();
})();
