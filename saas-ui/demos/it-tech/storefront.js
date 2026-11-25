const CODE_SNIPPETS = {
            curl: `curl -X POST https://api.novacloud.demo/v2/workspaces \\\n  -H "Authorization: Bearer <API_TOKEN>" \\\n  -H "Content-Type: application/json" \\\n  -d '{"name":"tenant-prod","region":"ap-southeast-1"}'`,
            ts: `import { NovaClient } from '@novacloud/sdk';\nconst client = new NovaClient({ token: process.env.NOVA_TOKEN });\nconst ws = await client.workspaces.create({ name: 'tenant-prod', region: 'ap-southeast-1' });`,
            py: `from novacloud import Client\nclient = Client(token="YOUR_TOKEN")\nws = client.workspaces.create(name="tenant-prod", region="ap-southeast-1")`,
            json: `{\n  "event": "cluster.provisioned",\n  "tenant_id": "ten_01J9X...",\n  "signature_alg": "HMAC-SHA256",\n  "status": "ready"\n}`
        };

        const CHANGELOG = [
            { ver: 'v2.4.0', tag: 'Feature', title: 'Bổ sung HMAC Signature Verification cho Webhook Events', desc: 'Tăng cường an toàn xác thực payload đầu cuối.' },
            { ver: 'v2.3.2', tag: 'Security', title: 'Cập nhật cơ chế xoay vòng API Key không gián đoạn', desc: 'Cho phép dual-key trong cửa sổ 24 giờ khi thay đổi khóa.' }
        ];

        function goTech(id) {
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.querySelectorAll('.tech-nav button').forEach(b => b.classList.toggle('active', b.dataset.v === id));
            document.getElementById('tech-' + id).classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        function showCode(k) {
            document.querySelectorAll('#apiCodeTabs button[data-lang]').forEach(b => b.classList.toggle('active', b.dataset.lang === k));
            document.getElementById('apiCodePre').textContent = CODE_SNIPPETS[k];
        }

        let copyResetTimer = null;
        function copyCode(btn) {
            const targetBtn = btn || document.getElementById('btnCopyApiCode');
            const txt = document.getElementById('apiCodePre').textContent;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(txt).catch(() => {});
            }
            if (targetBtn) {
                targetBtn.textContent = 'Đã sao chép ✓';
                targetBtn.style.background = '#ecfdf5';
                targetBtn.style.color = '#065f46';
                targetBtn.style.borderColor = '#10b981';
                clearTimeout(copyResetTimer);
                copyResetTimer = setTimeout(() => {
                    targetBtn.textContent = 'Sao chép mã';
                    targetBtn.style.background = '#fff';
                    targetBtn.style.color = '';
                    targetBtn.style.borderColor = 'var(--border)';
                }, 1800);
            }
        }

        function calcSla() {
            const n = Number(document.getElementById('nodeRange').value);
            document.getElementById('nodeCountLabel').textContent = n;
            const cost = n * 490000;
            document.getElementById('slaCostText').textContent = cost.toLocaleString('vi-VN') + '₫ / tháng';
            document.getElementById('slaTierText').textContent = n >= 10 ? 'Enterprise Cluster (99.99% SLA)' : 'Growth Cluster (99.95% SLA)';
        }

        function renderChangelog() {
            const f = document.getElementById('chgFilter').value;
            const list = CHANGELOG.filter(c => f === 'all' || c.tag === f);
            document.getElementById('chgList').innerHTML = list.map(c => `
                <div class="card">
                    <div style="display:flex;gap:10px;align-items:center;margin-bottom:6px;">
                        <strong class="mono">${c.ver}</strong>
                        <span style="padding:2px 8px;border-radius:999px;background:#e0f2fe;color:#0369a1;font-size:0.74rem;font-weight:700;">${c.tag}</span>
                    </div>
                    <h3>${c.title}</h3>
                    <p style="color:var(--slate);font-size:0.86rem;margin-top:4px;">${c.desc}</p>
                </div>
            `).join('');
        }

        function isValidWorkEmail(raw) {
            const val = String(raw || '').trim();
            return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
        }

        function submitTechDemo() {
            const nameEl = document.getElementById('techName');
            const emailEl = document.getElementById('techEmail');
            const out = document.getElementById('techDemoOut');
            const n = nameEl.value.trim();
            const e = emailEl.value.trim();
            if (!n) {
                out.style.display = 'none';
                nameEl.reportValidity();
                return;
            }
            if (!isValidWorkEmail(e)) {
                out.style.display = 'none';
                emailEl.reportValidity();
                return;
            }
            out.style.display = 'block';
            out.textContent = `Đã đặt lịch Demo kỹ thuật mô phỏng cho ${n} (${document.getElementById('techStack').value}).`;
        }

        showCode('curl');
        calcSla();
        renderChangelog();
    
document.querySelectorAll('[data-ui-click="go-tech-platform-link"]').forEach(control => {
    control.addEventListener('click', event => { goTech('platform');event.preventDefault(); });
});

document.querySelectorAll('[data-ui-click="go-tech-platform"]').forEach(control => {
    control.addEventListener('click', event => { goTech('platform'); });
});

document.querySelectorAll('[data-ui-click="go-tech-modules"]').forEach(control => {
    control.addEventListener('click', event => { goTech('modules'); });
});

document.querySelectorAll('[data-ui-click="go-tech-api"]').forEach(control => {
    control.addEventListener('click', event => { goTech('api'); });
});

document.querySelectorAll('[data-ui-click="go-tech-sla"]').forEach(control => {
    control.addEventListener('click', event => { goTech('sla'); });
});

document.querySelectorAll('[data-ui-click="go-tech-changelog"]').forEach(control => {
    control.addEventListener('click', event => { goTech('changelog'); });
});

document.querySelectorAll('[data-ui-click="go-tech-demo"]').forEach(control => {
    control.addEventListener('click', event => { goTech('demo'); });
});

document.querySelectorAll('[data-ui-click="show-code-curl"]').forEach(control => {
    control.addEventListener('click', event => { showCode('curl'); });
});

document.querySelectorAll('[data-ui-click="show-code-ts"]').forEach(control => {
    control.addEventListener('click', event => { showCode('ts'); });
});

document.querySelectorAll('[data-ui-click="show-code-py"]').forEach(control => {
    control.addEventListener('click', event => { showCode('py'); });
});

document.querySelectorAll('[data-ui-click="show-code-json"]').forEach(control => {
    control.addEventListener('click', event => { showCode('json'); });
});

document.querySelectorAll('[data-ui-click="copy-code"]').forEach(control => {
    control.addEventListener('click', event => { copyCode(control); });
});

document.querySelectorAll('[data-ui-input="calc-sla"]').forEach(control => {
    control.addEventListener('input', event => { calcSla(); });
});

document.querySelectorAll('[data-ui-change="render-changelog"]').forEach(control => {
    control.addEventListener('change', event => { renderChangelog(); });
});

document.querySelectorAll('[data-ui-submit="submit-tech-demo"]').forEach(control => {
    control.addEventListener('submit', event => { event.preventDefault();submitTechDemo(); });
});
