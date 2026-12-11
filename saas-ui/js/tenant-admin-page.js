(function () {
    'use strict';
        window.renderWorkspaceShell({ active: 'tenant', mode: 'tenant', title: 'Tenant Admin Dashboard' });

        function switchTenantTab(tab, btn) {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('#tenant-sites, #tenant-staff, #tenant-orders').forEach(p => p.classList.remove('active'));
            if (btn) btn.classList.add('active');
            document.getElementById('tenant-' + tab).classList.add('active');
            if (tab === 'orders') {
                initStagingAuth();
            } else if (tab === 'staff') {
                loadLiveStoreStaff();
            }
        }

        let staffRequest = 0;
        async function loadLiveStoreStaff() {
            const request = ++staffRequest;
            const bodyEl = document.getElementById('tenantStaffBody');
            const inviteBox = document.getElementById('liveStaffInviteBox');
            const guestHint = document.getElementById('staffGuestHint');
            const subtitle = document.getElementById('staffStoreSubtitle');
            bodyEl.replaceChildren();
            subtitle.textContent = '';
            inviteBox.style.display = 'none';
            guestHint.style.display = 'none';
            try {
                const res = await fetch('/api/account/store-members', { credentials: 'same-origin' });
                if (request !== staffRequest) return;
                if (res.status === 401) {
                    guestHint.style.display = 'flex';
                    return;
                }
                if (res.status === 403) {
                    subtitle.textContent = 'Bạn chưa có quyền xem nhân sự của cửa hàng này.';
                    return;
                }
                if (!res.ok) throw new Error('STAFF_LOAD_FAILED');
                const data = await res.json();
                if (request !== staffRequest) return;
                guestHint.style.display = 'none';
                inviteBox.style.display = data.canManage ? 'block' : 'none';
                subtitle.textContent = `Cửa hàng đang mở: ${data.storeName} (${data.storeId}) • ${data.members.length} thành viên.`;

                bodyEl.innerHTML = data.members.map(m => {
                    const editable = data.canManage && !m.isSelf && m.role !== 'tenant_owner';
                    const roleCell = editable
                        ? `<select class="select" style="width:auto;padding:4px 8px;font-size:0.78rem;" data-ta-member-role="${escapeOrderHtml(m.userId)}">
                            <option value="sales_agent" ${m.role === 'sales_agent' ? 'selected' : ''}>sales_agent</option>
                            <option value="content_editor" ${m.role === 'content_editor' ? 'selected' : ''}>content_editor</option>
                            ${data.isOwner ? `<option value="store_manager" ${m.role === 'store_manager' ? 'selected' : ''}>store_manager</option>` : ''}
                           </select>`
                        : `<span class="pill pill-proto mono">${escapeOrderHtml(m.role)}</span>`;
                    const actionCell = editable
                        ? `<button type="button" class="btn btn-danger-outline btn-xs" data-ta-remove-member="${escapeOrderHtml(m.userId)}" data-ta-remove-email="${escapeOrderHtml(m.email)}">Gỡ quyền</button>`
                        : `<span class="muted-text" style="font-size:0.74rem;">${m.isSelf ? 'Bạn' : m.role === 'tenant_owner' ? 'Chủ sở hữu' : 'Thành viên'}</span>`;
                    return `<tr>
                        <td><strong>${escapeOrderHtml(m.alias || m.email)}</strong></td>
                        <td class="mono" style="font-size:0.8rem;">${escapeOrderHtml(m.email)}</td>
                        <td>${roleCell}</td>
                        <td>
                            <span class="pill pill-live" style="font-size:0.68rem;">${escapeOrderHtml(m.status)}</span>
                            <span class="pill ${m.mfaEnabled ? 'pill-live' : 'pill-neutral'}" style="font-size:0.68rem;">${m.mfaEnabled ? 'MFA ON' : 'MFA OFF'}</span>
                        </td>
                        <td style="text-align:right;white-space:nowrap;">${actionCell}</td>
                    </tr>`;
                }).join('') || '<tr><td colspan="5" class="muted-text">Chưa có thành viên nào trong cửa hàng này.</td></tr>';
            } catch {
                if (request !== staffRequest) return;
                inviteBox.style.display = 'none';
                subtitle.textContent = 'Chưa tải được danh sách nhân sự. Bạn có thể nhấn Tải lại.';
            }
        }

        async function changeLiveMemberRole(userId, role) {
            try {
                const res = await fetch(`/api/account/store-members/${encodeURIComponent(userId)}`, {
                    method: 'PATCH',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ role }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.error || 'Không thể đổi vai trò.');
                window.showToast(data.message);
                await loadLiveStoreStaff();
            } catch (err) {
                window.showToast(err.message, 'error');
                await loadLiveStoreStaff();
            }
        }

        async function removeLiveMember(userId, email) {
            if (!window.confirm(`Gỡ quyền truy cập của ${email} khỏi cửa hàng này và đăng xuất phiên của họ?`)) return;
            try {
                const res = await fetch(`/api/account/store-members/${encodeURIComponent(userId)}`, {
                    method: 'DELETE',
                    credentials: 'same-origin',
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.error || 'Không thể gỡ thành viên.');
                window.showToast(data.message);
                await loadLiveStoreStaff();
            } catch (err) {
                window.showToast(err.message, 'error');
            }
        }

        async function submitTenantStaffInvite(e) {
            e.preventDefault();
            const msgEl = document.getElementById('taStaffAlert');
            msgEl.textContent = '';
            try {
                const res = await fetch('/api/account/invites', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: document.getElementById('taInvEmail').value.trim(),
                        role: document.getElementById('taInvRole').value,
                    }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.error || 'Không thể gửi lời mời.');
                document.getElementById('taInvEmail').value = '';
                msgEl.style.color = '#065f46';
                msgEl.textContent = data.message;
                window.showToast(data.message);
            } catch (err) {
                msgEl.style.color = '#b91c1c';
                msgEl.textContent = err.message;
            }
        }

        async function showSiteStatus(cell, storeId) {
            try {
                const response = await fetch('/api/account/site-status', { credentials: 'same-origin', cache: 'no-store' });
                if (!response.ok) throw new Error('SITE_STATUS_UNAVAILABLE');
                const state = await response.json();
                if (state.storeId !== storeId || typeof state.isLive !== 'boolean' || typeof state.hasData !== 'boolean') {
                    throw new Error('INVALID_SITE_STATUS');
                }
                cell.parentElement.querySelector('[data-subdomain]').textContent = state.subdomain || '—';
                cell.parentElement.querySelector('[data-custom-domain]').textContent = state.customDomain ? state.customDomain + ' · HTTPS' : '—';
                cell.textContent = state.isLive ? 'Đã xuất bản' : state.hasData ? 'Chưa xuất bản' : 'Chưa có nội dung';
                if (state.isLive && state.publicUrl) {
                    const url = new URL(state.publicUrl, window.location.origin);
                    if (url.origin === window.location.origin || (url.protocol === 'https:' && !url.username && !url.password)) {
                        const link = document.createElement('a');
                        link.href = url.href;
                        link.textContent = 'Xem website';
                        link.className = 'btn btn-secondary btn-xs';
                        cell.nextElementSibling.prepend(link, ' ');
                    }
                }
            } catch {
                cell.textContent = 'Chưa xác minh được trạng thái';
            }
        }

        window.addEventListener('bestsell:authready', (ev) => {
            const u = ev.detail?.user;
            const sites = document.getElementById('tenantSitesBody');
            if (!u?.storeId) {
                ++staffRequest;
                document.getElementById('tenantStaffBody').replaceChildren();
                document.getElementById('staffStoreSubtitle').textContent = '';
                document.getElementById('liveStaffInviteBox').style.display = 'none';
                document.getElementById('staffGuestHint').style.display = 'flex';
            }
            if (u?.storeId) {
                sites.innerHTML = `<tr>
                    <td>${escapeOrderHtml(u.storeName || u.storeId)}</td>
                    <td data-subdomain>—</td><td data-custom-domain>—</td>
                    <td data-site-status>Đang tải…</td>
                    <td><a href="builder.html?page=home" class="btn btn-secondary btn-xs">Mở trình thiết kế</a></td>
                </tr>`;
                showSiteStatus(sites.querySelector('[data-site-status]'), u.storeId);
            } else {
                sites.innerHTML = '<tr><td colspan="5">Đăng nhập để xem website của cửa hàng.</td></tr>';
            }
            document.getElementById('rbacSummaryBanner').replaceChildren();
            if (u) {
                const banner = document.getElementById('rbacSummaryBanner');
                if (banner) {
                    banner.innerHTML = `
                        <i class="fa-solid fa-shield-check" style="margin-top:2px;color:#059669;"></i>
                        <div>
                            <strong>Phiên thực tế BestSell V2: ${escapeOrderHtml(u.alias || u.name)}</strong> (${escapeOrderHtml(u.email)}) •
                            Cửa hàng: <strong>${escapeOrderHtml(u.storeName || u.storeId)}</strong> •
                            Vai trò: <span class="pill pill-live">${escapeOrderHtml(u.role)}</span>
                        </div>
                    `;
                }
                loadLiveStoreStaff();
            }
        });

        let stagingAuthUser = null;

        function escapeOrderHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        function renderStagingAuthState() {
            const loginCard = document.getElementById('ownerLoginCard');
            const ordersArea = document.getElementById('ownerOrdersArea');
            const topActions = document.getElementById('ordersTopActions');
            const sessionBar = document.getElementById('ownerSessionBar');

            sessionBar.replaceChildren();
            document.getElementById('stagingOrdersList').replaceChildren();
            document.getElementById('ordersCountBadge').textContent = '—';
            document.getElementById('ordersAccessError').style.display = 'none';

            if (!stagingAuthUser) {
                loginCard.style.display = 'block';
                ordersArea.style.display = 'none';
                topActions.style.display = 'none';
                return;
            }

            loginCard.style.display = 'none';
            ordersArea.style.display = 'block';
            topActions.style.display = 'flex';
            const isSaleRole = stagingAuthUser.role === 'sales_agent';
            sessionBar.innerHTML = `
                <i class="fa-solid ${isSaleRole ? 'fa-user-tie' : 'fa-store'}" style="margin-top:2px;"></i>
                <div style="display:flex;flex-direction:column;gap:8px;width:100%;">
                    <div>
                        <strong>${escapeOrderHtml(stagingAuthUser.name)}</strong> (${escapeOrderHtml(stagingAuthUser.email)}) •
                        Vai trò: <span class="pill pill-proto">${escapeOrderHtml(stagingAuthUser.role)}</span> •
                        Cửa hàng: <span class="pill pill-live">${escapeOrderHtml(stagingAuthUser.storeName)} (${escapeOrderHtml(stagingAuthUser.storeId)})</span>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                        <a href="/saas-ui/re-master-admin.html#leads" class="btn btn-primary btn-sm"><i class="fa-solid fa-briefcase"></i> ${isSaleRole ? 'Mở Hộp Deal CRM dành cho Sale →' : 'Mở Studio BĐS &amp; Deal CRM'}</a>
                        <a href="/bds" class="btn btn-secondary btn-sm"><i class="fa-solid fa-building"></i> Cổng BĐS (/bds)</a>
                    </div>
                </div>
            `;
            const refreshBtn = document.getElementById('btnRefreshOrders');
            if (refreshBtn) refreshBtn.style.display = isSaleRole ? 'none' : '';
            if (isSaleRole) {
                const errBox = document.getElementById('ordersAccessError');
                if (errBox) errBox.style.display = 'none';
                const listEl = document.getElementById('stagingOrdersList');
                if (listEl) {
                    listEl.innerHTML = `<div class="notice-bar notice-info" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                        <span>Tài khoản <strong>Chuyên viên Sale</strong> không truy cập đơn hàng bán lẻ. Vui lòng mở <strong>Hộp Deal CRM</strong> để xem và xử lý các khách hàng BĐS được phân công.</span>
                        <a href="/saas-ui/re-master-admin.html#leads" class="btn btn-primary btn-sm">Vào Hộp Deal CRM ngay →</a>
                    </div>`;
                }
            }
        }

        async function initStagingAuth() {
            try {
                const resp = await fetch('/api/auth/me', { credentials: 'same-origin' });
                if (!resp.ok) {
                    stagingAuthUser = null;
                    renderStagingAuthState();
                    return;
                }
                const data = await resp.json();
                stagingAuthUser = data && data.user ? data.user : null;
                renderStagingAuthState();
                if (stagingAuthUser && stagingAuthUser.role !== 'sales_agent') {
                    await loadStagingOrders();
                }
            } catch {
                stagingAuthUser = null;
                renderStagingAuthState();
            }
        }

        async function submitOwnerLogin(ev) {
            ev.preventDefault();
            const errEl = document.getElementById('ownerLoginError');
            const btn = document.getElementById('btnOwnerLogin');
            errEl.style.display = 'none';
            errEl.textContent = '';

            const email = (document.getElementById('ownerLoginEmail').value || '').trim();
            const password = document.getElementById('ownerLoginPassword').value || '';

            btn.disabled = true;
            btn.textContent = 'Đang xác thực...';
            try {
                const resp = await fetch('/api/auth/login', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await resp.json().catch(() => ({}));
                if (!resp.ok || !data.ok || !data.user) {
                    throw new Error(data.error || ('Đăng nhập thất bại (' + resp.status + ')'));
                }
                stagingAuthUser = data.user;
                window.dispatchEvent(new Event('bestsell:session-changed'));
                document.getElementById('ownerLoginPassword').value = '';
                renderStagingAuthState();
                if (stagingAuthUser.role !== 'sales_agent') {
                    await loadStagingOrders();
                }
                if (window.showToast) {
                    window.showToast(stagingAuthUser.role === 'sales_agent'
                        ? 'Đăng nhập phiên Chuyên viên Sale thành công.'
                        : 'Đăng nhập phiên Chủ shop thành công.');
                }
            } catch (err) {
                errEl.textContent = err && err.message ? err.message : 'Không thể đăng nhập.';
                errEl.style.display = 'flex';
            } finally {
                btn.disabled = false;
                btn.textContent = 'Đăng nhập phiên Chủ shop';
            }
        }

        async function logoutOwnerStaging() {
            try {
                await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
            } catch { }
            stagingAuthUser = null;
            window.dispatchEvent(new Event('bestsell:session-changed'));
            document.getElementById('stagingOrdersList').innerHTML = '';
            document.getElementById('ordersAccessError').style.display = 'none';
            renderStagingAuthState();
            if (window.showToast) window.showToast('Đã đăng xuất phiên Chủ shop.');
        }

        const ORDER_STATUS_META = [
            { value: 'NEW_TEST_ORDER', label: 'Mới tạo (Đơn thử)', pillClass: 'pill-proto' },
            { value: 'CONFIRMED', label: 'Đã xác nhận', pillClass: 'pill-live' },
            { value: 'PACKING', label: 'Đang đóng gói', pillClass: 'pill-plan' },
            { value: 'SHIPPING', label: 'Đang giao / Chờ nhận', pillClass: 'pill-plan' },
            { value: 'COMPLETED', label: 'Hoàn tất', pillClass: 'pill-live' },
            { value: 'CANCELLED', label: 'Đã hủy', pillClass: 'pill-danger' }
        ];

        function getOrderStatusMeta(status) {
            const key = String(status || 'NEW_TEST_ORDER').trim().toUpperCase();
            return ORDER_STATUS_META.find(item => item.value === key) || {
                value: key,
                label: key,
                pillClass: 'pill-neutral'
            };
        }

        async function updateStagingOrderStatus(selectEl) {
            if (!stagingAuthUser || !selectEl) return;
            const orderCode = selectEl.dataset.orderCode || '';
            const prevStatus = selectEl.dataset.prevStatus || 'NEW_TEST_ORDER';
            const nextStatus = selectEl.value;
            const card = selectEl.closest('.staging-order-card');
            const badge = card ? card.querySelector('.staging-order-status-pill') : null;
            const msgEl = card ? card.querySelector('.staging-status-msg') : null;

            selectEl.disabled = true;
            if (msgEl) {
                msgEl.className = 'staging-status-msg muted-text';
                msgEl.textContent = 'Đang cập nhật trạng thái...';
            }

            try {
                const url = '/api/stores/' + encodeURIComponent(stagingAuthUser.storeId)
                    + '/orders/' + encodeURIComponent(orderCode) + '/status';
                const resp = await fetch(url, {
                    method: 'PATCH',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: nextStatus })
                });
                const data = await resp.json().catch(() => ({}));
                if (!resp.ok || !data.ok || !data.order) {
                    throw new Error(data.error || ('Cập nhật thất bại (HTTP ' + resp.status + ')'));
                }

                const savedStatus = data.order.status;
                const meta = getOrderStatusMeta(savedStatus);
                selectEl.value = savedStatus;
                selectEl.dataset.prevStatus = savedStatus;
                if (card) card.dataset.orderStatus = savedStatus;
                if (badge) {
                    badge.className = 'pill staging-order-status-pill ' + meta.pillClass;
                    badge.textContent = meta.label;
                }
                if (msgEl) {
                    msgEl.className = 'staging-status-msg ok';
                    msgEl.textContent = 'Đã lưu trạng thái: ' + meta.label;
                }
                if (window.showToast) window.showToast('Đã cập nhật đơn ' + orderCode + ' → ' + meta.label);
            } catch (err) {
                selectEl.value = prevStatus;
                if (msgEl) {
                    msgEl.className = 'staging-status-msg err';
                    msgEl.textContent = err && err.message ? err.message : 'Không thể cập nhật trạng thái.';
                }
            } finally {
                selectEl.disabled = false;
            }
        }

        let ordersRequest = 0;
        async function loadStagingOrders() {
            const user = stagingAuthUser;
            const request = ++ordersRequest;
            if (!user) return;
            const listEl = document.getElementById('stagingOrdersList');
            const errEl = document.getElementById('ordersAccessError');
            const badgeEl = document.getElementById('ordersCountBadge');
            listEl.replaceChildren();
            badgeEl.textContent = 'Đang tải…';
            errEl.style.display = 'none';
            errEl.textContent = '';

            try {
                const url = '/api/stores/' + encodeURIComponent(user.storeId) + '/orders';
                const resp = await fetch(url, { credentials: 'same-origin' });
                const data = await resp.json().catch(() => ({}));
                if (request !== ordersRequest || user !== stagingAuthUser) return;
                if (!resp.ok || !data.ok) {
                    badgeEl.textContent = '—';
                    listEl.innerHTML = '';
                    errEl.innerHTML = `<i class="fa-solid fa-ban"></i> <span><strong>HTTP ${resp.status} (${escapeOrderHtml(data.code || 'ERROR')}):</strong> ${escapeOrderHtml(data.error || 'Không có quyền truy cập.')}</span>`;
                    errEl.style.display = 'flex';
                    return;
                }

                const orders = Array.isArray(data.orders) ? data.orders : [];
                badgeEl.textContent = orders.length + ' đơn';

                if (!orders.length) {
                    listEl.innerHTML = '<div class="card-subtle muted-text" style="font-size:0.84rem;">Cửa hàng chưa có đơn hàng.</div>';
                    return;
                }

                listEl.innerHTML = orders.map(ord => {
                    const itemsHtml = (ord.items || []).map(it =>
                        `<li>${escapeOrderHtml(it.name)} (${escapeOrderHtml(it.label)} • <span class="mono">${escapeOrderHtml(it.sku)}</span>) × ${it.qty} — <strong>${Number(it.lineTotalVnd || 0).toLocaleString('vi-VN')}₫</strong></li>`
                    ).join('');
                    const cust = ord.customer || {};
                    const isDelivery = ord.fulfillmentMethod === 'delivery';
                    const methodBadge = isDelivery ? 'Giao tận nơi' : 'Nhận tại điểm bán';
                    const feeNum = Number(ord.shippingFeeVnd || 0);
                    const subNum = Number(ord.subtotalVnd || 0) > 0 ? Number(ord.subtotalVnd) : Math.max(0, Number(ord.totalVnd || 0) - feeNum);
                    const feeLabel = feeNum > 0 ? feeNum.toLocaleString('vi-VN') + '₫' : 'Miễn phí (0₫)';
                    const placeHtml = isDelivery
                        ? `Địa chỉ giao: <strong>${escapeOrderHtml(ord.deliveryAddress || '—')}</strong>`
                        : `Điểm nhận: <strong>${escapeOrderHtml(ord.pickupPointLabel || 'Điểm bán cửa hàng (đơn cũ)')}</strong>`;
                    const statusMeta = getOrderStatusMeta(ord.status);
                    const hasKnownStatus = ORDER_STATUS_META.some(opt => opt.value === statusMeta.value);
                    const optionsHtml = (hasKnownStatus ? ORDER_STATUS_META : [{ value: statusMeta.value, label: statusMeta.label }, ...ORDER_STATUS_META])
                        .map(opt => `<option value="${escapeOrderHtml(opt.value)}" ${opt.value === statusMeta.value ? 'selected' : ''}>${escapeOrderHtml(opt.label)}</option>`)
                        .join('');
                    return `
                        <article class="staging-order-card" data-order-code="${escapeOrderHtml(ord.orderCode)}" data-order-status="${escapeOrderHtml(statusMeta.value)}" data-order-total="${Number(ord.totalVnd || 0)}" data-fulfillment="${escapeOrderHtml(ord.fulfillmentMethod || 'pickup')}">
                            <div class="staging-order-head">
                                <div>
                                    <span class="staging-order-code">${escapeOrderHtml(ord.orderCode)}</span>
                                    <span class="pill staging-order-status-pill ${statusMeta.pillClass}" style="margin-left:6px;">${escapeOrderHtml(statusMeta.label)}</span>
                                    <span class="pill pill-proto" style="margin-left:4px;">${methodBadge}</span>
                                </div>
                                <div class="staging-order-total">${Number(ord.totalVnd || 0).toLocaleString('vi-VN')}₫</div>
                            </div>
                            <div class="muted-text" style="font-size:0.78rem;line-height:1.45;">
                                ${placeHtml}<br>
                                Tiền hàng: <strong>${subNum.toLocaleString('vi-VN')}₫</strong> • Phí giao: <strong>${feeLabel}</strong> • Thành tiền: <strong>${Number(ord.totalVnd || 0).toLocaleString('vi-VN')}₫</strong>
                            </div>
                            <div class="muted-text" style="font-size:0.78rem;">
                                Khách thử: <strong>${escapeOrderHtml(cust.name)}</strong> (${escapeOrderHtml(cust.phone)}) • Thanh toán: ${escapeOrderHtml(ord.paymentMethod)} • ${escapeOrderHtml(ord.createdAt)}
                            </div>
                            ${cust.note ? `<div class="muted-text" style="font-size:0.76rem;">Ghi chú: ${escapeOrderHtml(cust.note)}</div>` : ''}
                            <ul class="staging-order-items">${itemsHtml}</ul>
                            <div class="staging-order-status-bar">
                                <div style="flex:1;min-width:190px;">
                                    <label class="field-label" style="font-size:0.74rem;margin-bottom:4px;">Cập nhật trạng thái đơn</label>
                                    <select class="select staging-status-select" aria-label="Trạng thái đơn ${escapeOrderHtml(ord.orderCode)}" data-order-code="${escapeOrderHtml(ord.orderCode)}" data-prev-status="${escapeOrderHtml(statusMeta.value)}" data-ta-order-status="1">
                                        ${optionsHtml}
                                    </select>
                                </div>
                                <div class="staging-status-msg muted-text" role="status"></div>
                            </div>
                        </article>
                    `;
                }).join('');
            } catch (err) {
                if (request !== ordersRequest || user !== stagingAuthUser) return;
                badgeEl.textContent = '—';
                errEl.textContent = 'Chưa tải được đơn hàng: ' + (err && err.message ? err.message : '');
                errEl.style.display = 'flex';
            }
        }

        window.addEventListener('bestsell:rolechange', () => {
            window.renderWorkspaceShell({ active: 'tenant', mode: 'tenant', title: 'Tenant Admin Dashboard' });
        });


        // Auto-open Orders tab if ?tab=orders or #orders
        (function checkInitialTab() {
            const params = new URLSearchParams(window.location.search);
            if (params.get('tab') === 'orders' || window.location.hash === '#orders') {
                switchTenantTab('orders', document.getElementById('tabBtnOrders'));
                document.getElementById('tenant-orders')?.scrollIntoView({block:'start'});
            }
        })();

        // CSP script-src 'self' safe event bindings
        document.getElementById('tenantStaffInviteForm')?.addEventListener('submit', submitTenantStaffInvite);
        document.getElementById('ownerStagingLoginForm')?.addEventListener('submit', submitOwnerLogin);
        document.addEventListener('click', (e) => {
            const tab = e.target.closest('[data-ta-tab]');
            if (tab) { switchTenantTab(tab.getAttribute('data-ta-tab'), tab); return; }
            const act = e.target.closest('[data-ta-act]');
            if (act) {
                const a = act.getAttribute('data-ta-act');
                if (a === 'reload-staff') loadLiveStoreStaff();
                else if (a === 'reload-orders') loadStagingOrders();
                else if (a === 'logout-staging') logoutOwnerStaging();
                return;
            }
            const rmBtn = e.target.closest('[data-ta-remove-member]');
            if (rmBtn) { removeLiveMember(rmBtn.getAttribute('data-ta-remove-member'), rmBtn.getAttribute('data-ta-remove-email') || ''); }
        });
        document.addEventListener('change', (e) => {
            const el = e.target;
            if (!el) return;
            if (el.hasAttribute('data-ta-member-role')) {
                changeLiveMemberRole(el.getAttribute('data-ta-member-role'), el.value);
            } else if (el.hasAttribute('data-ta-order-status')) {
                updateStagingOrderStatus(el);
            }
        });
  
})();
