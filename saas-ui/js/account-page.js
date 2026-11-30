(function () {
    'use strict';

    window.renderWorkspaceShell({ active: 'account', mode: 'tenant', title: 'Tài khoản & Bảo mật' });

    function esc(v) {
        return String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    }

    function setAlert(id, type, msg) {
        const el = document.getElementById(id);
        if (!el) return;
        el.className = 'acc-alert' + (type ? ' ' + type : '');
        el.textContent = msg || '';
    }

    async function apiJson(path, method = 'GET', body = null) {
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

    let currentProfile = null;

    async function loadAllAccountData() {
        try {
            let profile;
            const params = new URLSearchParams(window.location.search);
            if (params.get('demo') === 'shophongto' || params.get('preview') === 'shophongto') {
                profile = {
                    id: 'usr-03fc78337f2a4775',
                    email: 'hongto2411@gmail.com',
                    alias: 'Hồng Tỏ',
                    phone: '0903 178 339',
                    salesPhone: '0903 178 339',
                    organizationName: 'Shop Hồng Tỏ thân thiện',
                    platformRole: 'user',
                    emailVerified: true,
                    mfaEnabled: false,
                    mfaTotpConfigured: false,
                    activeStore: {
                        storeId: 'shophongto',
                        storeName: 'Shop Hồng Tỏ thân thiện',
                        role: 'tenant_owner'
                    },
                    memberships: [
                        { id: 'a82c3cab-8f7d-4264-9634-9f66fef395e8', storeId: 'shophongto', storeName: 'Shop Hồng Tỏ thân thiện', role: 'tenant_owner', status: 'active' }
                    ]
                };
            } else {
                const res = await apiJson('/api/account/profile');
                profile = res.profile;
            }
            currentProfile = profile;
            document.getElementById('accGuestGate').style.display = 'none';
            document.getElementById('accAuthenticatedArea').style.display = 'block';
            document.getElementById('btnAccLogout').style.display = 'inline-flex';
            document.getElementById('accAuthBadge').className = 'pill pill-live';
            document.getElementById('accAuthBadge').innerHTML = `<i class="fa-solid fa-shield-check"></i> ${esc(profile.alias || profile.email)} (${esc(profile.activeStore.role)})`;

            const elUid = document.getElementById('profUserId');
            const elEm = document.getElementById('profEmail');
            elUid.value = profile.id;
            elUid.title = profile.id;
            elEm.value = profile.email;
            elEm.title = profile.email;
            document.getElementById('profAlias').value = profile.alias || '';
            document.getElementById('profPhone').value = profile.phone || '';
            const salesInput = document.getElementById('profSalesPhone');
            if (salesInput) salesInput.value = profile.salesPhone || profile.phone || '';
            document.getElementById('profOrg').value = profile.organizationName || '';
            renderMfaState(profile);

            // Populate Shop Quick Navigation (Mobile-first for Safari iPhone)
            if (profile.activeStore) {
                const roleKey = profile.activeStore.role || 'tenant_owner';
                const roleInfo = (window.BestSellStore && typeof window.BestSellStore.getRoleInfo === 'function')
                    ? window.BestSellStore.getRoleInfo(roleKey)
                    : { label: roleKey, permissions: { manageCommerce: true, editBuilder: true } };
                const perms = roleInfo.permissions || {};

                const elStoreName = document.getElementById('quickNavStoreName');
                if (elStoreName) {
                    elStoreName.textContent = profile.activeStore.storeName || profile.activeStore.storeId || 'Gian hàng của bạn';
                }
                const elRoleBadge = document.getElementById('quickNavRoleBadge');
                if (elRoleBadge) {
                    elRoleBadge.textContent = roleInfo.label || roleKey;
                }

                const canCommerce = Boolean(perms.manageCommerce || roleKey === 'platform_admin' || roleKey === 'tenant_owner');
                const canBuilder = Boolean(perms.editBuilder || roleKey === 'platform_admin' || roleKey === 'tenant_owner');
                const storeParam = encodeURIComponent(profile.activeStore.storeId || '');

                const elBtnCommerce = document.getElementById('btnQuickCommerce');
                if (elBtnCommerce) {
                    if (canCommerce) {
                        elBtnCommerce.href = '/saas-ui/commerce.html?shop=' + storeParam;
                        elBtnCommerce.classList.remove('disabled-by-rbac');
                        elBtnCommerce.removeAttribute('aria-disabled');
                        elBtnCommerce.title = 'Mở Quản lý Sản phẩm, Kho & Đơn hàng của ' + (profile.activeStore.storeName || storeParam);
                    } else {
                        elBtnCommerce.href = 'javascript:void(0)';
                        elBtnCommerce.classList.add('disabled-by-rbac');
                        elBtnCommerce.setAttribute('aria-disabled', 'true');
                        elBtnCommerce.title = 'Tài khoản của bạn không có quyền Quản lý Sản phẩm & Kho hàng';
                    }
                }

                const elBtnBuilder = document.getElementById('btnQuickBuilder');
                if (elBtnBuilder) {
                    if (canBuilder) {
                        elBtnBuilder.href = '/saas-ui/builder.html?shop=' + storeParam;
                        elBtnBuilder.classList.remove('disabled-by-rbac');
                        elBtnBuilder.removeAttribute('aria-disabled');
                        elBtnBuilder.title = 'Mở Chỉnh giao diện website của ' + (profile.activeStore.storeName || storeParam);
                    } else {
                        elBtnBuilder.href = 'javascript:void(0)';
                        elBtnBuilder.classList.add('disabled-by-rbac');
                        elBtnBuilder.setAttribute('aria-disabled', 'true');
                        elBtnBuilder.title = 'Tài khoản của bạn không có quyền Chỉnh giao diện website';
                    }
                }
            }

            const mems = profile.memberships || [];
            document.getElementById('membershipsList').innerHTML = mems.map(m => {
                const isActive = m.storeId === profile.activeStore.storeId;
                return `<div class="acc-row" style="${isActive ? 'border-color:#2563eb;background:#eff6ff;' : ''}">
                    <div>
                        <strong style="font-size:0.86rem;">${esc(m.storeName)}</strong>
                        <div class="muted-text mono" style="font-size:0.74rem;">${esc(m.storeId)} • Vai trò: <strong>${esc(m.role)}</strong></div>
                    </div>
                    ${isActive
                        ? '<span class="pill pill-live" style="font-size:0.72rem;">Đang hoạt động</span>'
                        : `<button type="button" class="btn btn-primary btn-xs" data-acc-switch-store="${esc(m.storeId)}">Chuyển sang</button>`}
                </div>`;
            }).join('');

            const canInvite = profile.activeStore.role === 'tenant_owner' || profile.activeStore.role === 'store_manager' || profile.activeStore.role === 'platform_admin';
            document.getElementById('staffInviteCard').style.display = canInvite ? 'block' : 'none';

            await Promise.all([
                loadSessions(),
                loadAuditLogs(),
                canInvite ? loadInvites() : Promise.resolve()
            ]);
        } catch {
            currentProfile = null;
            document.getElementById('accGuestGate').style.display = 'block';
            document.getElementById('accAuthenticatedArea').style.display = 'none';
            document.getElementById('btnAccLogout').style.display = 'none';
            document.getElementById('accAuthBadge').className = 'pill pill-neutral';
            document.getElementById('accAuthBadge').textContent = 'Chưa đăng nhập';
        }
    }

    async function saveAccountProfile(e) {
        e.preventDefault();
        setAlert('msgProfile', '', '');
        try {
            const res = await apiJson('/api/account/profile', 'PATCH', {
                alias: document.getElementById('profAlias').value.trim(),
                phone: document.getElementById('profPhone').value.trim(),
                salesPhone: document.getElementById('profSalesPhone') ? document.getElementById('profSalesPhone').value.trim() : '',
                organizationName: document.getElementById('profOrg').value.trim()
            });
            setAlert('msgProfile', 'ok', res.message);
            await loadAllAccountData();
        } catch (err) {
            setAlert('msgProfile', 'err', err.message);
        }
    }

    async function switchStore(storeId) {
        setAlert('msgSwitch', '', '');
        try {
            const res = await apiJson('/api/auth/switch-store', 'POST', { storeId });
            setAlert('msgSwitch', 'ok', res.message);
            await loadAllAccountData();
        } catch (err) {
            setAlert('msgSwitch', 'err', err.message);
        }
    }

    async function submitChangePassword(e) {
        e.preventDefault();
        setAlert('msgPwd', '', '');
        const p1 = document.getElementById('newPwd').value;
        const p2 = document.getElementById('confirmNewPwd').value;
        if (p1 !== p2) return setAlert('msgPwd', 'err', 'Mật khẩu xác nhận không khớp.');
        try {
            const res = await apiJson('/api/account/change-password', 'POST', {
                currentPassword: document.getElementById('curPwd').value,
                newPassword: p1
            });
            document.getElementById('curPwd').value = '';
            document.getElementById('newPwd').value = '';
            document.getElementById('confirmNewPwd').value = '';
            setAlert('msgPwd', 'ok', res.message);
            await Promise.all([loadSessions(), loadAuditLogs()]);
        } catch (err) {
            setAlert('msgPwd', 'err', err.message);
        }
    }

    function renderMfaState(profile) {
        const active = Boolean(profile.mfaEnabled && profile.mfaTotpConfigured);
        const pill = document.getElementById('mfaStatusPill');
        pill.className = active ? 'pill pill-live' : 'pill pill-neutral';
        pill.textContent = active ? 'Đang bật TOTP MFA' : 'Chưa kích hoạt';
        document.getElementById('mfaInactivePane').style.display = active ? 'none' : 'flex';
        document.getElementById('mfaActivePane').style.display = active ? 'flex' : 'none';
        if (active) {
            document.getElementById('mfaSetupStep').style.display = 'none';
        }
    }

    function copyTextField(id) {
        const el = document.getElementById(id);
        if (!el) return;
        navigator.clipboard?.writeText(el.value).catch(() => {});
        window.showToast('Đã sao chép vào bộ nhớ tạm.');
    }

    async function submitRequestEmailChange(e) {
        e.preventDefault();
        setAlert('msgEmailChange', '', '');
        try {
            const res = await apiJson('/api/account/request-email-change', 'POST', {
                newEmail: document.getElementById('chgEmailNew').value.trim(),
                currentPassword: document.getElementById('chgEmailPwd').value
            });
            document.getElementById('chgEmailPwd').value = '';
            setAlert('msgEmailChange', 'ok', res.message + ' (Kiểm tra hộp thư Staging tại /auth để bấm liên kết xác nhận)');
            await loadAuditLogs();
        } catch (err) {
            setAlert('msgEmailChange', 'err', err.message);
        }
    }

    async function startTotpSetup() {
        setAlert('msgMfa', '', '');
        try {
            const res = await apiJson('/api/account/mfa/setup', 'POST', {});
            document.getElementById('mfaSecretOut').value = res.secret;
            document.getElementById('mfaUriOut').value = res.otpauthUri;
            document.getElementById('mfaRecoveryGrid').innerHTML = (res.recoveryCodes || [])
                .map(c => `<div class="mfa-code-pill mono">${esc(c)}</div>`).join('');
            document.getElementById('mfaSetupStep').style.display = 'flex';
            setAlert('msgMfa', 'ok', res.message);
            await loadAuditLogs();
        } catch (err) {
            setAlert('msgMfa', 'err', err.message);
        }
    }

    async function confirmTotpEnable(e) {
        e.preventDefault();
        setAlert('msgMfa', '', '');
        try {
            const res = await apiJson('/api/account/mfa/verify-enable', 'POST', {
                code: document.getElementById('mfaEnableCode').value.trim()
            });
            document.getElementById('mfaEnableCode').value = '';
            setAlert('msgMfa', 'ok', res.message);
            await loadAllAccountData();
        } catch (err) {
            setAlert('msgMfa', 'err', err.message);
        }
    }

    async function submitDisableTotp(e) {
        e.preventDefault();
        setAlert('msgMfa', '', '');
        try {
            const res = await apiJson('/api/account/mfa/disable', 'POST', {
                currentPassword: document.getElementById('mfaDisablePwd').value,
                code: document.getElementById('mfaDisableCode').value.trim()
            });
            document.getElementById('mfaDisablePwd').value = '';
            document.getElementById('mfaDisableCode').value = '';
            setAlert('msgMfa', 'ok', res.message);
            await loadAllAccountData();
        } catch (err) {
            setAlert('msgMfa', 'err', err.message);
        }
    }

    async function loadSessions() {
        const box = document.getElementById('sessionsList');
        try {
            const { sessions } = await apiJson('/api/account/sessions');
            box.innerHTML = sessions.map(s => `
                <div class="acc-row">
                    <div style="min-width:0;flex:1;">
                        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                            <strong style="font-size:0.82rem;">${esc(s.storeName)} (${esc(s.role)})</strong>
                            ${s.isCurrent ? '<span class="pill pill-live" style="font-size:0.68rem;">Phiên hiện tại</span>' : ''}
                        </div>
                        <div class="muted-text mono" style="font-size:0.72rem;margin-top:2px;">IP: ${esc(s.ipAddress)} • ${esc(s.userAgent.slice(0, 70))}</div>
                        <div class="muted-text mono" style="font-size:0.7rem;">Đăng nhập: ${esc(s.createdAt.slice(0, 19).replace('T', ' '))}</div>
                    </div>
                    ${!s.isCurrent ? `<button type="button" class="btn btn-danger-outline btn-xs" data-acc-revoke-session="${esc(s.sessionId)}">Thu hồi</button>` : ''}
                </div>
            `).join('') || '<div class="muted-text">Chưa có phiên nào.</div>';
        } catch (err) {
            box.innerHTML = `<div class="muted-text">${esc(err.message)}</div>`;
        }
    }

    async function revokeOneSession(sessionId) {
        try {
            await apiJson('/api/account/sessions/' + encodeURIComponent(sessionId), 'DELETE');
            window.showToast('Đã thu hồi phiên đăng nhập.');
            await Promise.all([loadSessions(), loadAuditLogs()]);
        } catch (err) {
            window.showToast(err.message, 'warn');
        }
    }

    async function revokeOtherSessions() {
        try {
            const res = await apiJson('/api/account/sessions/revoke-others', 'POST', {});
            window.showToast(res.message);
            await Promise.all([loadSessions(), loadAuditLogs()]);
        } catch (err) {
            window.showToast(err.message, 'warn');
        }
    }

    async function loadAuditLogs() {
        const box = document.getElementById('auditLogsList');
        try {
            const { logs } = await apiJson('/api/account/audit-logs');
            box.innerHTML = logs.map(l => `
                <div class="acc-row" style="padding:8px 10px;">
                    <div style="min-width:0;flex:1;">
                        <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                            <span class="pill pill-proto mono" style="font-size:0.68rem;">${esc(l.eventType)}</span>
                            <span class="muted-text mono" style="font-size:0.7rem;">${esc(l.createdAt.slice(0, 19).replace('T', ' '))}</span>
                        </div>
                        <div class="muted-text mono" style="font-size:0.7rem;margin-top:3px;">IP: ${esc(l.ipAddress || '-')} • Store: ${esc(l.storeId || '-')}</div>
                    </div>
                </div>
            `).join('') || '<div class="muted-text">Chưa có sự kiện bảo mật nào.</div>';
        } catch (err) {
            box.innerHTML = `<div class="muted-text">${esc(err.message)}</div>`;
        }
    }

    async function loadInvites() {
        const box = document.getElementById('invitesList');
        try {
            const { invites } = await apiJson('/api/account/invites');
            box.innerHTML = invites.slice(0, 8).map(inv => `
                <div class="acc-row" style="padding:8px 10px;">
                    <div>
                        <strong class="mono" style="font-size:0.8rem;">${esc(inv.email)}</strong>
                        <div class="muted-text" style="font-size:0.74rem;">Vai trò: ${esc(inv.role)} • ${inv.usedAt ? 'Đã nhận lời mời' : 'Đang chờ xác nhận'}</div>
                    </div>
                    <span class="pill ${inv.usedAt ? 'pill-live' : 'pill-proto'}" style="font-size:0.68rem;">${inv.usedAt ? 'Đã tham gia' : 'Chờ nhận'}</span>
                </div>
            `).join('') || '<div class="muted-text" style="font-size:0.78rem;">Chưa có lời mời nhân viên nào.</div>';
        } catch {}
    }

    async function submitStaffInvite(e) {
        e.preventDefault();
        setAlert('msgInvite', '', '');
        try {
            const res = await apiJson('/api/account/invites', 'POST', {
                email: document.getElementById('invEmail').value.trim(),
                role: document.getElementById('invRole').value
            });
            document.getElementById('invEmail').value = '';
            setAlert('msgInvite', 'ok', res.message + ' (Có thể xem liên kết mời trong Hộp thư Staging tại trang /auth)');
            await Promise.all([loadInvites(), loadAuditLogs()]);
        } catch (err) {
            setAlert('msgInvite', 'err', err.message);
        }
    }

    async function logoutAccount() {
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
        window.location.href = '/auth';
    }

    // Bind forms & actions without inline handlers (CSP script-src 'self' safe)
    document.getElementById('btnAccLogout')?.addEventListener('click', logoutAccount);
    document.getElementById('btnStartTotpSetup')?.addEventListener('click', startTotpSetup);
    document.getElementById('btnCopyMfaSecret')?.addEventListener('click', () => copyTextField('mfaSecretOut'));
    document.getElementById('btnRevokeOtherSessions')?.addEventListener('click', revokeOtherSessions);
    document.getElementById('btnRefreshAuditLogs')?.addEventListener('click', loadAuditLogs);

    document.getElementById('profileForm')?.addEventListener('submit', saveAccountProfile);
    document.getElementById('emailChangeForm')?.addEventListener('submit', submitRequestEmailChange);
    document.getElementById('changePasswordForm')?.addEventListener('submit', submitChangePassword);
    document.getElementById('confirmTotpForm')?.addEventListener('submit', confirmTotpEnable);
    document.getElementById('disableTotpForm')?.addEventListener('submit', submitDisableTotp);
    document.getElementById('inviteForm')?.addEventListener('submit', submitStaffInvite);

    document.addEventListener('click', (e) => {
        const sw = e.target.closest('[data-acc-switch-store]');
        if (sw) {
            switchStore(sw.getAttribute('data-acc-switch-store'));
            return;
        }
        const rv = e.target.closest('[data-acc-revoke-session]');
        if (rv) {
            revokeOneSession(rv.getAttribute('data-acc-revoke-session'));
        }
    });

    loadAllAccountData();
})();
