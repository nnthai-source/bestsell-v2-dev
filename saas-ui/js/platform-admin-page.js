(function () {
    'use strict';

    window.renderWorkspaceShell({ active: 'platform', mode: 'platform', title: 'Platform Admin Console' });

    function esc(v) {
        return String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    }

    function setPlatAlert(type, msg) {
        const el = document.getElementById('platGlobalAlert');
        if (!el) return;
        el.className = 'plat-alert' + (type ? ' ' + type : '');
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
        if (!res.ok) {
            const err = new Error(data.error || ('HTTP ' + res.status));
            err.status = res.status;
            throw err;
        }
        return data;
    }

    function switchPlatTab(id, btn) {
        document.querySelectorAll('.plat-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.plat-panel').forEach(p => p.classList.remove('active'));
        if (btn) btn.classList.add('active');
        document.getElementById('plat-' + id)?.classList.add('active');
    }

    async function loadAllPlatformData(opts = {}) {
        if (!opts.preserveAlert) setPlatAlert('', '');
        try {
            const { overview, admin } = await apiJson('/api/platform/overview');
            document.getElementById('platAccessGate').style.display = 'none';
            document.getElementById('platConsoleArea').style.display = 'block';
            document.getElementById('btnPlatRefresh').style.display = 'inline-flex';
            document.getElementById('platAdminBadge').className = 'pill pill-live';
            document.getElementById('platAdminBadge').innerHTML = `<i class="fa-solid fa-crown"></i> ${esc(admin.email)} (platform_admin)`;

            document.getElementById('kpiTotalUsers').textContent = overview.totalUsers;
            document.getElementById('kpiVerifiedSub').textContent = `${overview.verifiedUsers} đã xác minh email`;
            document.getElementById('kpiMfaUsers').textContent = `${overview.mfaUsers} bật MFA`;
            document.getElementById('kpiSuspendedSub').textContent = `${overview.suspendedUsers} tài khoản tạm khóa`;
            document.getElementById('kpiTotalStores').textContent = overview.totalStores;
            document.getElementById('kpiMembershipsSub').textContent = `${overview.totalMemberships} liên kết vai trò`;
            document.getElementById('kpiActiveSessions').textContent = overview.activeSessions;
            document.getElementById('kpiAuditSub').textContent = `${overview.totalAuditEvents} sự kiện bảo mật`;

            document.getElementById('stEmailProvider').textContent = overview.emailProvider;
            document.getElementById('stOutboxStatus').textContent = overview.stagingOutboxEnabled ? 'Đang bật (Chế độ Staging)' : 'Đã khóa (Chế độ Production)';
            document.getElementById('stTotalEmails').textContent = overview.totalEmails;

            await Promise.all([
                loadPlatformUsers(),
                loadPlatformTenants(),
                loadPlatformAuditLogs(),
                loadPlatformEmails(),
                loadPlatformPreflight(),
            ]);
        } catch (err) {
            document.getElementById('platAccessGate').style.display = 'block';
            document.getElementById('platConsoleArea').style.display = 'none';
            document.getElementById('btnPlatRefresh').style.display = 'none';
            document.getElementById('platAdminBadge').className = 'pill pill-danger';
            document.getElementById('platAdminBadge').textContent = err.status === 403 ? 'Không có quyền platform_admin' : 'Chưa đăng nhập';
            document.getElementById('platGateReason').textContent = err.message || 'Vui lòng đăng nhập bằng tài khoản Platform Admin.';
        }
    }

    async function loadPlatformUsers() {
        const q = document.getElementById('userSearchInput')?.value.trim() || '';
        const status = document.getElementById('userStatusFilter')?.value || 'all';
        const qs = new URLSearchParams({ q, status }).toString();
        const { users, count } = await apiJson('/api/platform/users?' + qs);
        document.getElementById('usersCountLabel').textContent = `${count} tài khoản`;
        document.getElementById('platUsersBody').innerHTML = users.map(u => {
            const stPill = u.status === 'active'
                ? '<span class="pill pill-live">Active</span>'
                : (u.status === 'suspended' ? '<span class="pill pill-danger">Suspended</span>' : '<span class="pill pill-plan">Pending</span>');
            const nextStatus = u.status === 'suspended' ? 'active' : 'suspended';
            const btnLabel = u.status === 'suspended' ? 'Mở khóa' : 'Tạm khóa';
            return `<tr>
                <td>
                    <strong class="mono" style="font-size:0.8rem;">${esc(u.email)}</strong>
                    <div class="muted-text mono" style="font-size:0.7rem;">${esc(u.id)}${u.platformRole === 'platform_admin' ? ' • SUPER ADMIN' : ''}</div>
                </td>
                <td>${esc(u.alias || '—')}</td>
                <td>
                    <span class="pill ${u.emailVerified ? 'pill-live' : 'pill-plan'}" style="font-size:0.68rem;">${u.emailVerified ? 'Verified' : 'Unverified'}</span>
                    <span class="pill ${u.mfaEnabled ? 'pill-live' : 'pill-neutral'}" style="font-size:0.68rem;">${u.mfaEnabled ? 'TOTP ON' : 'MFA OFF'}</span>
                </td>
                <td class="mono" style="font-size:0.78rem;">${u.storesCount} shop • ${u.activeSessionsCount} phiên</td>
                <td>${stPill}</td>
                <td style="text-align:right;white-space:nowrap;">
                    ${u.platformRole !== 'platform_admin' ? `<button type="button" class="btn btn-secondary btn-xs" data-plat-user-status="${esc(nextStatus)}" data-plat-user-id="${esc(u.id)}">${btnLabel}</button>` : ''}
                    <button type="button" class="btn btn-ghost btn-xs" data-plat-revoke="${esc(u.id)}">Thu hồi phiên</button>
                </td>
            </tr>`;
        }).join('') || '<tr><td colspan="6" class="muted-text">Không có tài khoản nào khớp bộ lọc.</td></tr>';
    }

    async function setUserStatus(userId, status) {
        try {
            const res = await apiJson(`/api/platform/users/${encodeURIComponent(userId)}/status`, 'PATCH', { status });
            setPlatAlert('ok', res.message);
            await loadAllPlatformData({ preserveAlert: true });
        } catch (err) {
            setPlatAlert('err', err.message);
        }
    }

    async function forceRevokeUserSessions(userId) {
        try {
            const res = await apiJson(`/api/platform/users/${encodeURIComponent(userId)}/revoke-sessions`, 'POST', {});
            setPlatAlert('ok', res.message);
            await loadAllPlatformData({ preserveAlert: true });
        } catch (err) {
            setPlatAlert('err', err.message);
        }
    }

    async function loadPlatformTenants() {
        const { tenants } = await apiJson('/api/platform/tenants');
        const featDefs = [
            ['customDomain', 'Domain riêng'],
            ['stackingPlan', 'Stacking Plan'],
            ['crmRouting', 'Round-Robin'],
            ['bilingualEn', 'Song ngữ EN'],
            ['adsTracking', 'Ads Pixel/360°'],
            ['quotes', 'Báo giá /quote']
        ];
        document.getElementById('platTenantsBody').innerHTML = tenants.map(t => {
            const ent = t.entitlements || { planTier: 'basic_1site', maxPremiumProjects: 1, features: {} };
            const f = ent.features || {};
            const tierPill = ent.planTier === 'basic_1site'
                ? '<span class="pill pill-plan" style="font-size:0.68rem;">1 Website hạn chế</span>'
                : (ent.planTier === 'enterprise' ? '<span class="pill pill-live" style="font-size:0.68rem;">Enterprise</span>' : '<span class="pill pill-proto" style="font-size:0.68rem;">Pro / Sàn BĐS</span>');
            return `<tr>
                <td>
                    <strong>${esc(t.storeName)}</strong>
                    <div class="muted-text mono" style="font-size:0.72rem;">${esc(t.storeId)} • Owner: ${esc((t.ownerEmails || []).join(', ') || '—')}</div>
                </td>
                <td class="mono" style="font-size:0.78rem;white-space:nowrap;">
                    <strong>${t.reProjectsCount} / ${ent.maxPremiumProjects}</strong> dự án BĐS
                    <div class="muted-text" style="font-size:0.7rem;">${t.memberCount} thành viên • ${t.ordersCount} đơn</div>
                </td>
                <td>
                    <div style="display:flex;flex-direction:column;gap:6px;min-width:170px;">
                        ${tierPill}
                        <select class="select" style="padding:4px 8px;font-size:0.76rem;" data-plat-plan-store="${esc(t.storeId)}">
                            <option value="basic_1site" ${ent.planTier === 'basic_1site' ? 'selected' : ''}>Cơ bản (1 Website hạn chế)</option>
                            <option value="pro_agency" ${ent.planTier === 'pro_agency' ? 'selected' : ''}>Pro / Sàn BĐS (25 dự án)</option>
                            <option value="enterprise" ${ent.planTier === 'enterprise' ? 'selected' : ''}>Enterprise (200 dự án)</option>
                        </select>
                    </div>
                </td>
                <td>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.74rem;">
                        ${featDefs.map(([k, lbl]) => `
                            <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;padding:2px 7px;border-radius:8px;border:1px solid var(--border-color);background:${f[k] ? '#ecfdf5' : '#f8fafc'};">
                                <input type="checkbox" ${f[k] ? 'checked' : ''} data-plat-feat-store="${esc(t.storeId)}" data-plat-feat-key="${esc(k)}">
                                <span>${lbl}</span>
                            </label>
                        `).join('')}
                    </div>
                </td>
            </tr>`;
        }).join('') || '<tr><td colspan="4" class="muted-text">Chưa có cửa hàng nào.</td></tr>';
    }

    async function updateTenantPlanTier(storeId, planTier) {
        try {
            const res = await apiJson(`/api/platform/tenants/${encodeURIComponent(storeId)}/entitlements`, 'PATCH', { planTier, applyPreset: true });
            setPlatAlert('ok', res.message);
            await Promise.all([loadPlatformTenants(), loadPlatformAuditLogs()]);
        } catch (err) {
            setPlatAlert('err', err.message);
        }
    }

    async function toggleTenantFeature(storeId, key, enabled) {
        try {
            const res = await apiJson(`/api/platform/tenants/${encodeURIComponent(storeId)}/entitlements`, 'PATCH', { features: { [key]: enabled } });
            setPlatAlert('ok', res.message);
            await Promise.all([loadPlatformTenants(), loadPlatformAuditLogs()]);
        } catch (err) {
            setPlatAlert('err', err.message);
        }
    }

    async function loadPlatformAuditLogs() {
        const q = document.getElementById('auditSearchInput')?.value.trim() || '';
        const event = document.getElementById('auditEventFilter')?.value || 'ALL';
        const qs = new URLSearchParams({ q, event }).toString();
        const { logs } = await apiJson('/api/platform/audit-logs?' + qs);
        document.getElementById('platAuditBody').innerHTML = logs.slice(0, 60).map(l => `
            <tr>
                <td class="mono" style="font-size:0.74rem;white-space:nowrap;">${esc(l.createdAt.slice(0, 19).replace('T', ' '))}</td>
                <td><span class="pill pill-proto mono" style="font-size:0.68rem;">${esc(l.eventType)}</span></td>
                <td class="mono" style="font-size:0.76rem;">${esc(l.email || l.userId || '—')}</td>
                <td class="mono" style="font-size:0.74rem;">${esc(l.storeId || '—')}</td>
                <td class="mono" style="font-size:0.72rem;max-width:260px;overflow-wrap:anywhere;">${esc(l.ipAddress || '-')} • ${esc(l.metaJson || '{}')}</td>
            </tr>
        `).join('') || '<tr><td colspan="5" class="muted-text">Chưa có nhật ký nào khớp bộ lọc.</td></tr>';
    }

    async function loadPlatformEmails() {
        const { emails } = await apiJson('/api/platform/email-outbox');
        document.getElementById('platEmailsBody').innerHTML = emails.slice(0, 40).map(m => `
            <tr>
                <td class="mono" style="font-size:0.72rem;white-space:nowrap;">${esc(m.createdAt.slice(0, 19).replace('T', ' '))}</td>
                <td><span class="pill pill-proto mono" style="font-size:0.68rem;">${esc(m.templateKey)}</span></td>
                <td class="mono" style="font-size:0.76rem;">${esc(m.toEmail)}</td>
                <td style="font-size:0.78rem;">${esc(m.subject)}</td>
                <td><span class="pill pill-live mono" style="font-size:0.68rem;">${esc(m.status)}</span></td>
            </tr>
        `).join('') || '<tr><td colspan="5" class="muted-text">Chưa có email giao dịch nào.</td></tr>';
    }

    async function loadPlatformPreflight() {
        const list = document.getElementById('preflightChecksList');
        const score = document.getElementById('preflightScorePill');
        if (!list || !score) return;
        try {
            const { summary, checks } = await apiJson('/api/platform/preflight');
            score.className = 'pill ' + (summary.fail > 0 ? 'pill-danger' : (summary.warn > 0 ? 'pill-plan' : 'pill-live'));
            score.textContent = summary.readyForGoLive
                ? `Đạt chuẩn Go-Live (${summary.pass}/${summary.total})`
                : `Đạt ${summary.pass}/${summary.total} • Cần rà soát ${summary.warn} cảnh báo${summary.fail ? ' • ' + summary.fail + ' lỗi' : ''}`;
            list.innerHTML = (checks || []).map(c => {
                const isPass = c.status === 'pass';
                const isFail = c.status === 'fail';
                const bg = isPass ? '#f0fdf4' : (isFail ? '#fef2f2' : '#fffbeb');
                const bd = isPass ? '#86efac' : (isFail ? '#fca5a5' : '#fcd34d');
                const pillCls = isPass ? 'pill-live' : (isFail ? 'pill-danger' : 'pill-plan');
                const lbl = isPass ? 'PASS' : (isFail ? 'FAIL' : 'CẦN RÀ SOÁT');
                return `
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:${bg};border:1px solid ${bd};">
                        <div style="flex:1;min-width:220px;">
                            <strong style="font-size:0.84rem;display:block;color:#0f172a;">${esc(c.title)}</strong>
                            <div style="font-size:0.78rem;color:#334155;margin-top:2px;">${esc(c.detail)}</div>
                            ${c.fixHint ? `<div style="font-size:0.74rem;color:#92400e;margin-top:4px;"><i class="fa-solid fa-wrench" style="margin-right:4px;"></i><strong>Hướng dẫn xử lý:</strong> ${esc(c.fixHint)}</div>` : ''}
                        </div>
                        <span class="pill ${pillCls} mono" style="font-size:0.7rem;flex-shrink:0;">${lbl}</span>
                    </div>
                `;
            }).join('');
        } catch (err) {
            score.className = 'pill pill-danger';
            score.textContent = 'Lỗi kiểm tra';
            list.innerHTML = `<div class="muted-text" style="font-size:0.8rem;">${esc(err.message)}</div>`;
        }
    }

    // CSP script-src 'self' safe event bindings (zero inline handlers)
    document.getElementById('btnPlatRefresh')?.addEventListener('click', () => loadAllPlatformData());
    document.getElementById('btnPlatPreflightReload')?.addEventListener('click', () => loadPlatformPreflight());
    document.getElementById('userSearchInput')?.addEventListener('input', () => loadPlatformUsers());
    document.getElementById('userStatusFilter')?.addEventListener('change', () => loadPlatformUsers());
    document.getElementById('auditSearchInput')?.addEventListener('input', () => loadPlatformAuditLogs());
    document.getElementById('auditEventFilter')?.addEventListener('change', () => loadPlatformAuditLogs());

    document.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('.plat-tab-btn[data-tab]');
        if (tabBtn) {
            switchPlatTab(tabBtn.getAttribute('data-tab'), tabBtn);
            return;
        }
        const stBtn = e.target.closest('[data-plat-user-status]');
        if (stBtn) {
            setUserStatus(stBtn.getAttribute('data-plat-user-id'), stBtn.getAttribute('data-plat-user-status'));
            return;
        }
        const revBtn = e.target.closest('[data-plat-revoke]');
        if (revBtn) {
            forceRevokeUserSessions(revBtn.getAttribute('data-plat-revoke'));
        }
    });

    document.addEventListener('change', (e) => {
        const planSel = e.target.closest?.('[data-plat-plan-store]');
        if (planSel) {
            updateTenantPlanTier(planSel.getAttribute('data-plat-plan-store'), planSel.value);
            return;
        }
        const featChk = e.target.closest?.('[data-plat-feat-store]');
        if (featChk) {
            toggleTenantFeature(
                featChk.getAttribute('data-plat-feat-store'),
                featChk.getAttribute('data-plat-feat-key'),
                Boolean(featChk.checked)
            );
        }
    });

    loadAllPlatformData();
})();
