(function () {
    'use strict';

    window.renderWorkspaceShell({ active: 'platform', mode: 'platform', title: 'Quản trị nền tảng' });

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

    const reservedApi = '/api/platform/reserved-subdomains';
    const nameForm = document.getElementById('reservedNameForm');
    const nameStatus = document.getElementById('reservedStatus');
    async function loadReservedNames() {
        try {
            const data = await apiJson(reservedApi);
            const names = new Map(data.defaultLabels.map(label => [label, null]));
            for (const item of data.items) names.set(item.label, item.assigned_tenant_id);
            const list = document.getElementById('reservedList');
            list.replaceChildren();
            for (const [label, tenant] of names) {
                const li = document.createElement('li');
                const button = document.createElement('button');
                button.type = 'button';
                button.className = 'btn btn-secondary';
                button.textContent = label + '.bestsell.vn — ' + (tenant || 'Chưa cấp');
                button.onclick = () => {
                    nameForm.elements.label.value = label;
                    nameForm.elements.tenantId.value = tenant || '';
                };
                li.append(button);
                list.append(li);
            }
        } catch (error) { nameStatus.textContent = error.message; }
    }
    nameForm.addEventListener('submit', async event => {
        event.preventDefault();
        const remove = event.submitter?.value === 'remove';
        const label = nameForm.elements.label.value.trim();
        if (remove && !window.confirm('Xóa đặc cách của ' + label + '? Tên mặc định và tên ngắn vẫn được giữ.')) return;
        try {
            await apiJson(reservedApi, remove ? 'DELETE' : 'PUT', {label, tenantId:nameForm.elements.tenantId.value.trim()});
            if (remove) nameForm.reset();
            nameStatus.textContent = remove ? 'Đã xóa đặc cách.' : 'Đã lưu tên.';
            await loadReservedNames();
        } catch (error) { nameStatus.textContent = error.message; }
    });

    const tabs = Array.from(document.querySelectorAll('.plat-tab-btn'));
    function switchPlatTab(id, push = false) {
        const tab = tabs.find(item => item.dataset.tab === id) || tabs[0];
        if (tab?.dataset.tab === 'plans') loadReservedNames();
        tabs.forEach(item => {
            const selected = item === tab;
            item.classList.toggle('active', selected);
            item.setAttribute('role', 'tab');
            item.setAttribute('aria-selected', String(selected));
            item.setAttribute('aria-controls', 'plat-' + item.dataset.tab);
            item.tabIndex = selected ? 0 : -1;
            const panel = document.getElementById('plat-' + item.dataset.tab);
            panel.classList.toggle('active', selected);
            panel.setAttribute('role', 'tabpanel');
            panel.setAttribute('aria-label', item.textContent);
        });
        if (push) {
            const url = new URL(location.href);
            if (url.searchParams.get('tab') !== tab.dataset.tab) {
                url.searchParams.set('tab', tab.dataset.tab);
                history.pushState(null, '', url);
            }
        }
        const bar = tab.parentElement;
        bar.scrollLeft += tab.getBoundingClientRect().left - bar.getBoundingClientRect().left;
    }
    function restoreTab() { switchPlatTab(new URLSearchParams(location.search).get('tab')); }
    window.addEventListener('popstate', restoreTab);
    document.querySelector('.plat-tab-bar').addEventListener('keydown', event => {
        const index = tabs.indexOf(event.target);
        if (index < 0) return;
        const next = {ArrowRight:(index+1)%tabs.length, ArrowLeft:(index+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        switchPlatTab(tabs[next].dataset.tab, true);
        tabs[next].focus();
    });

    async function loadAllPlatformData(opts = {}) {
        if (!opts.preserveAlert) setPlatAlert('', '');
        try {
            const { overview, admin } = await apiJson('/api/platform/overview');
            document.getElementById('platAccessGate').style.display = 'none';
            document.getElementById('platConsoleArea').style.display = 'block';
            restoreTab();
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
                loadPlatformReconciliation(),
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
        const manualTenantSelect = document.getElementById('manualTenantSelect');
        if (manualTenantSelect && Array.isArray(tenants)) {
            const currentVal = manualTenantSelect.value;
            manualTenantSelect.innerHTML = '<option value="">-- Chọn shop / cửa hàng --</option>' + tenants.map(t =>
                `<option value="${esc(t.storeId)}">${esc(t.storeName || t.storeId)} (${esc(t.storeId)})</option>`
            ).join('');
            if (currentVal && tenants.some(t => t.storeId === currentVal)) {
                manualTenantSelect.value = currentVal;
            } else if (tenants.length > 0) {
                manualTenantSelect.value = tenants[0].storeId;
            }
        }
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
            const label = { basic_1site: 'Khởi nghiệp', starter: 'Starter', pro_agency: 'Pro', enterprise: 'Enterprise' }[ent.planTier] || ent.planTier;
            const tierPill = '<span class="pill pill-plan">' + esc(label) + '</span>';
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
                        ${t.term?.status === 'legacy_no_expiry' ? '<small>Chưa xác định kỳ hạn · cần rà soát</small>' : ''}
                        <select class="select" style="padding:4px 8px;font-size:0.76rem;" data-plat-plan-store="${esc(t.storeId)}">
                            <option value="basic_1site" ${ent.planTier === 'basic_1site' ? 'selected' : ''}>Khởi nghiệp (1 website)</option>
                            <option value="starter" ${ent.planTier === 'starter' ? 'selected' : ''}>Starter (3 website)</option>
                            <option value="pro_agency" ${ent.planTier === 'pro_agency' ? 'selected' : ''}>Pro (5 website)</option>
                            <option value="enterprise" ${ent.planTier === 'enterprise' ? 'selected' : ''}>Enterprise (10 website)</option>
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

    async function loadPlatformReconciliation() {
        const q = document.getElementById('recSearchInput')?.value.trim() || '';
        const status = document.getElementById('recStatusFilter')?.value || 'all';
        const qs = new URLSearchParams({ q, status }).toString();
        const summary = document.getElementById('kpiReportedSummary');
        const pending = document.getElementById('kpiPendingSub');
        pending.textContent = 'Đang tải…';
        summary.textContent = '…';
        let data;
        try {
            data = await apiJson('/api/platform/reconciliation/invoices?' + qs);
        } catch {
            pending.textContent = 'Chưa có dữ liệu';
            summary.textContent = 'Chưa tải được';
            for (const id of ['recKpiPending','recKpiReported','recKpiApproved','recKpiTotalVnd']) document.getElementById(id).textContent = '—';
            document.getElementById('recCountLabel').textContent = 'Không tải được phiếu đối soát';
            document.getElementById('platReconciliationBody').replaceChildren();
            return;
        }
        summary.textContent = data.kpis?.reportedCount ?? '—';
        pending.textContent = data.kpis?.pendingCount == null ? 'Chưa có dữ liệu' : data.kpis.pendingCount + ' phiếu chờ chuyển';
        const invoices = data.invoices || [];
        const kpis = data.kpis || {};

        if (document.getElementById('recKpiPending')) document.getElementById('recKpiPending').textContent = kpis.pendingCount ?? 0;
        if (document.getElementById('recKpiReported')) document.getElementById('recKpiReported').textContent = kpis.reportedCount ?? 0;
        if (document.getElementById('recKpiApproved')) document.getElementById('recKpiApproved').textContent = kpis.approvedCount ?? 0;
        if (document.getElementById('recKpiTotalVnd')) document.getElementById('recKpiTotalVnd').textContent = (kpis.totalApprovedVnd || 0).toLocaleString('vi-VN') + ' ₫';
        if (document.getElementById('recCountLabel')) document.getElementById('recCountLabel').textContent = `${invoices.length} phiếu`;

        const body = document.getElementById('platReconciliationBody');
        if (!body) return;

        body.innerHTML = invoices.map(inv => {
            const isApproved = inv.status === 'approved';
            const isReported = inv.status === 'customer_reported';
            const isReview = inv.status === 'manual_review';

            let stPill = '<span class="pill pill-plan" style="font-size:0.68rem;">Chờ chuyển</span>';
            if (isApproved) stPill = '<span class="pill pill-live" style="font-size:0.68rem;"><i class="fa-solid fa-check"></i> Đã cấp</span>';
            else if (isReported) stPill = '<span class="pill pill-proto" style="font-size:0.68rem;background:#dbeafe;color:#1e40af;font-weight:700;"><i class="fa-solid fa-bell"></i> Shop báo đã chuyển</span>';
            else if (isReview) stPill = '<span class="pill pill-danger" style="font-size:0.68rem;"><i class="fa-solid fa-triangle-exclamation"></i> Cần kiểm tra</span>';

            const entDesc = inv.credits_grant > 0
                ? `<span class="pill pill-live" style="font-size:0.68rem;">+${inv.credits_grant.toLocaleString('vi-VN')} Credits</span>`
                : (inv.plan_tier ? `<span class="pill pill-proto" style="font-size:0.68rem;">Gói ${esc(inv.plan_tier)}</span><div>Hạn hiện tại của shop: ${inv.shopExpiresAt ? esc(new Date(inv.shopExpiresAt).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })) : "Chưa ghi nhận"}</div>` : '—');

            return `<tr>
                <td>
                    <strong>${esc(inv.shop_name || inv.tenant_id)}</strong>
                    <div class="muted-text mono" style="font-size:0.72rem;">${esc(inv.user_email || '—')} • ID: ${esc(inv.id)}</div>
                    <div style="margin-top:4px;display:flex;align-items:center;gap:6px;">
                        <span class="mono" style="font-size:0.8rem;font-weight:800;color:#2563eb;">${esc(inv.transfer_code)}</span>
                        ${entDesc}
                    </div>
                </td>
                <td>
                    <strong style="font-size:0.95rem;color:#0f172a;">${(inv.amount_vnd || 0).toLocaleString('vi-VN')} ₫</strong>
                    <div style="margin-top:4px;">
                        <a href="${esc(inv.qr_url)}" target="_blank" class="btn btn-ghost btn-xs" style="font-size:0.7rem;padding:2px 6px;">
                            <i class="fa-solid fa-qrcode"></i> Xem VietQR
                        </a>
                    </div>
                </td>
                <td>
                    ${isApproved ? `
                        <div class="mono" style="font-size:0.76rem;color:#065f46;">
                            <div>Thực nhận: <strong>${(inv.actual_amount_vnd || '' || 0).toLocaleString('vi-VN')} ₫</strong></div>
                            <div>Mã MB: <strong>${esc(inv.bank_ref_code || 'MBBank')}</strong></div>
                            <div class="muted-text" style="font-size:0.7rem;">Duyệt: ${esc(inv.approved_by || 'Admin')} lúc ${esc((inv.approved_at || '').slice(0, 19).replace('T', ' '))}</div>
                        </div>
                    ` : `
                        <div style="display:flex;flex-direction:column;gap:4px;">
                            <input type="text" class="input" style="font-size:0.75rem;padding:4px 8px;" placeholder="Mã GD MB..." value="${esc(inv.bank_ref_code || '')}" data-rec-bank-ref="${esc(inv.id)}">
                            <input type="number" class="input" style="font-size:0.75rem;padding:4px 8px;" placeholder="Số tiền thực nhận..." value="${inv.actual_amount_vnd || inv.amount_vnd}" data-rec-amount="${esc(inv.id)}">
                        </div>
                    `}
                </td>
                <td>
                    ${stPill}
                    ${inv.admin_note ? `<div class="muted-text" style="font-size:0.7rem;margin-top:4px;">${esc(inv.admin_note)}</div>` : ''}
                </td>
                <td style="text-align:right;white-space:nowrap;">
                    ${isApproved ? `
                        Đã đối soát
                    ` : `
                        <button type="button" class="btn btn-primary btn-xs" data-rec-approve="${esc(inv.id)}">
                            <i class="fa-solid fa-check"></i> Xác nhận &amp; Cấp
                        </button>
                        <button type="button" class="btn btn-secondary btn-xs" data-rec-review="${esc(inv.id)}">
                            Cần kiểm tra
                        </button>
                    `}
                </td>
            </tr>`;
        }).join('') || '<tr><td colspan="5" class="muted-text">Chưa có phiếu thanh toán nào khớp bộ lọc.</td></tr>';
    }

    async function approveReconciliationInvoice(invoiceId) {
        const bankRefInput = document.querySelector(`[data-rec-bank-ref="${invoiceId}"]`);
        const amountInput = document.querySelector(`[data-rec-amount="${invoiceId}"]`);
        const bankRefCode = bankRefInput?.value.trim() || '';
        const actualAmountVnd = amountInput ? Number(amountInput.value) : undefined;

        try {
            const res = await apiJson('/api/platform/reconciliation/approve', 'POST', {
                invoiceId,
                bankRefCode,
                actualAmountVnd,
                note: 'Xác nhận tiền về tài khoản MB Lê Kim Phương',
            });
            setPlatAlert('ok', res.message);
            await Promise.all([loadPlatformReconciliation(), loadPlatformTenants()]);
        } catch (err) {
            setPlatAlert('err', err.message);
        }
    }

    async function flagReconciliationReview(invoiceId) {
        const reason = prompt('Nhập lý do cần kiểm tra lại (vd: sai nội dung, chuyển thiếu tiền):', 'Cần đối chiếu số tiền hoặc nội dung chuyển khoản');
        if (reason === null) return;
        try {
            const res = await apiJson('/api/platform/reconciliation/flag-review', 'POST', { invoiceId, reason });
            setPlatAlert('ok', res.message);
            await loadPlatformReconciliation();
        } catch (err) {
            setPlatAlert('err', err.message);
        }
    }

    async function submitManualMatch(e) {
        e.preventDefault();
        const transferCode = document.getElementById('manualTransferCode')?.value.trim();
        const actualAmountVnd = Number(document.getElementById('manualAmountVnd')?.value);
        const tenantId = document.getElementById('manualTenantSelect')?.value;
        try {
            const res = await apiJson('/api/platform/reconciliation/manual-match', 'POST', {
                transferCode,
                actualAmountVnd,
                tenantId,
                bankRefCode: document.getElementById("manualBankRef").value.trim(),
                note: `Khớp thủ công sao kê MB Lê Kim Phương (${actualAmountVnd.toLocaleString('vi-VN')} ₫)`,
            });
            setPlatAlert('ok', res.message);
            await Promise.all([loadPlatformReconciliation(), loadPlatformTenants()]);
        } catch (err) {
            setPlatAlert('err', err.message);
        }
    }

    // CSP script-src 'self' safe event bindings (zero inline handlers)
    document.getElementById('btnPlatRefresh')?.addEventListener('click', () => loadAllPlatformData());
    document.getElementById('btnPlatPreflightReload')?.addEventListener('click', () => loadPlatformPreflight());
    document.getElementById('btnRecReload')?.addEventListener('click', () => loadPlatformReconciliation());
    document.getElementById('userSearchInput')?.addEventListener('input', () => loadPlatformUsers());
    document.getElementById('userStatusFilter')?.addEventListener('change', () => loadPlatformUsers());
    document.getElementById('auditSearchInput')?.addEventListener('input', () => loadPlatformAuditLogs());
    document.getElementById('auditEventFilter')?.addEventListener('change', () => loadPlatformAuditLogs());
    document.getElementById('recSearchInput')?.addEventListener('input', () => loadPlatformReconciliation());
    document.getElementById('recStatusFilter')?.addEventListener('change', () => loadPlatformReconciliation());
    document.getElementById('recManualMatchForm')?.addEventListener('submit', submitManualMatch);

    document.addEventListener('click', (e) => {
        const tabBtn = e.target.closest('.plat-tab-btn, [data-open-tab]');
        if (tabBtn) {
            e.preventDefault();
            switchPlatTab(tabBtn.dataset.tab || tabBtn.dataset.openTab, true);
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
            return;
        }
        const appBtn = e.target.closest('[data-rec-approve]');
        if (appBtn) {
            approveReconciliationInvoice(appBtn.getAttribute('data-rec-approve'));
            return;
        }
        const chkBtn = e.target.closest('[data-rec-review]');
        if (chkBtn) {
            flagReconciliationReview(chkBtn.getAttribute('data-rec-review'));
            return;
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
