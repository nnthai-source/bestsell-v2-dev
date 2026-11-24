(function () {
'use strict';

        window.renderPublicShell('platform');

        function switchAiTab(tabId, btn) {
            document.querySelectorAll('.platform-tool-nav .tab-btn').forEach(button => {
                button.classList.remove('active');
                button.setAttribute('aria-pressed', 'false');
            });
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');
            document.getElementById('tab-' + tabId).classList.add('active');
        }

        function runAiCopy() {
            const prod = document.getElementById('aiCopyProduct').value.trim() || 'Sản phẩm mẫu';
            const tone = document.getElementById('aiCopyTone').value;
            const res = window.BestSellStore.consumeAiCredits(10, 'AI Copywriter Workbench');
            if (!res.ok) return window.showToast(res.reason, 'error');

            const headlines = {
                trust: `${prod} – Giải pháp chuẩn sạch, minh bạch nguồn gốc cho gia đình`,
                cro: `Sở hữu ngay ${prod} với ưu đãi đặt trực tuyến hôm nay`,
                minimal: `${prod}. Tinh giản, nguyên bản và bền vững.`
            };
            document.getElementById('aiCopyOutput').innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                    <span class="pill pill-proto">Đã trừ 10 Credits (Còn: ${res.remainingTotal})</span>
                </div>
                <strong>Tiêu đề đề xuất:</strong>
                <p style="margin:6px 0 10px;">${headlines[tone]}</p>
                <strong>Mô tả sản phẩm tối ưu:</strong>
                <p class="muted-text" style="font-size:0.84rem;">Được chuẩn hóa từ dữ liệu đầu vào "${prod}", sẵn sàng đồng bộ vào khối Hero hoặc trang chi tiết sản phẩm trong AI Builder.</p>
            `;
            window.showToast('Đã tạo nội dung mô phỏng (-10 AI Credits)');
        }

        function runAiSeo() {
            const kw = document.getElementById('aiSeoKeyword').value.trim() || 'san pham';
            const ind = document.getElementById('aiSeoIndustry').value.trim() || 'BestSell';
            const res = window.BestSellStore.consumeAiCredits(5, 'AI SEO Optimizer');
            if (!res.ok) return window.showToast(res.reason, 'error');

            const slug = kw.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            document.getElementById('seoSerpTitle').textContent = `${kw.charAt(0).toUpperCase() + kw.slice(1)} | ${ind}`;
            document.getElementById('seoSerpUrl').textContent = `https://store.bestsell.vn/${slug}`;
            document.getElementById('seoSerpDesc').textContent = `Tìm hiểu ${kw} thuộc nhóm ${ind}. Hỗ trợ đặt hàng trực tuyến, thanh toán trực tiếp về cửa hàng và bảo hành rõ ràng.`;
            window.showToast('Đã tối ưu Meta SEO mô phỏng (-5 AI Credits)');
        }

        function classifyImg(name, category, tags, alt) {
            const res = window.BestSellStore.consumeAiCredits(5, 'AI Image Classifier');
            if (!res.ok) return window.showToast(res.reason, 'error');
            document.getElementById('aiVisionResult').innerHTML = `
                <div class="pill pill-proto" style="margin-bottom:8px;">Đã phân loại (-5 Credits)</div>
                <div style="font-weight:700;font-size:0.86rem;">${name}</div>
                <div class="muted-text" style="font-size:0.78rem;margin:4px 0;">Ngành hàng: <strong>${category}</strong></div>
                <div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0;">
                    ${tags.map(t => `<span class="pill pill-neutral">${t}</span>`).join('')}
                </div>
                <div class="muted-text" style="font-size:0.75rem;">Alt-text: "${alt}"</div>
            `;
            window.showToast('Đã phân loại ảnh & sinh Alt-Text (-5 Credits)');
        }

        function runAiTranslate() {
            const target = document.getElementById('aiTransTarget').value;
            const res = window.BestSellStore.consumeAiCredits(5, 'AI Multi-Language Translator');
            if (!res.ok) return window.showToast(res.reason, 'error');
            const outputs = {
                en: 'We provide an e-commerce website builder with multi-variant product catalogs and centralized inventory control.',
                ja: '[Blueprint Preview] マルチバリアントECサイト構築と在庫一元管理ソリューションを提供します。',
                ko: '[Blueprint Preview] 다중 옵션 이커머스 웹사이트 구축 및 통합 재고 관리 솔루션을 제공합니다.'
            };
            document.getElementById('aiTransOutput').innerHTML = `
                <div class="pill pill-proto" style="margin-bottom:8px;">Ngôn ngữ đích: ${target.toUpperCase()} (-5 Credits)</div>
                <p>${outputs[target]}</p>
            `;
            window.showToast('Đã mô phỏng dịch đa ngôn ngữ (-5 AI Credits)');
        }

        function askCskh(preset) {
            const input = document.getElementById('cskhInput');
            const q = preset || input.value.trim();
            if (!q) return;
            input.value = '';
            const log = document.getElementById('cskhChatLog');
            log.innerHTML += `<div style="align-self:flex-end;background:var(--primary-accent);color:#fff;padding:8px 12px;border-radius:var(--radius-md);font-size:0.82rem;max-width:85%;">${q}</div>`;

            let ans = 'Cảm ơn anh/chị đã quan tâm. Cửa hàng đã ghi nhận thông tin và có thể hỗ trợ qua form báo giá hoặc gọi hotline trực tiếp.';
            if (q.toLowerCase().includes('1 lít') || q.toLowerCase().includes('giá sỉ')) {
                ans = 'Sản phẩm Giấm táo mèo hiện có sẵn biến thể Bình 1 Lít (290.000₫ - tồn kho 5 bình). Với đơn sỉ, AI sẽ chuyển yêu cầu tới mục Lead CRM của Tenant.';
            } else if (q.toLowerCase().includes('thanh toán')) {
                ans = 'Tiền mua hàng của quý khách được thanh toán trực tiếp qua VietQR hoặc cổng thanh toán vào tài khoản ngân hàng riêng của cửa hàng.';
            }
            log.innerHTML += `<div style="background:var(--bg-surface);padding:10px;border-radius:var(--radius-md);border:1px solid var(--border-color);font-size:0.82rem;"><strong>AI Trợ lý (Mô phỏng):</strong> ${ans}</div>`;
            log.scrollTop = log.scrollHeight;
        }
    
const PL_IMG_SAMPLES = [
    ['Giấm táo mèo lên men', 'Đồ uống & Gia vị hữu cơ', ['Chai thủy tinh', 'Nông sản', 'Hữu cơ'], 'Chai giấm táo hữu cơ lên men tự nhiên'],
    ['Căn hộ ven sông', 'Bất động sản cao cấp', ['Kiến trúc hiện đại', 'View sông', 'Căn hộ'], 'Phối cảnh dự án căn hộ ven sông hiện đại'],
    ['Mật ong hoa nhãn', 'Đặc sản & Quà tặng', ['Hũ thủy tinh', 'Mật ong', 'Đặc sản'], 'Hũ mật ong hoa nhãn rừng nguyên chất']
  ];
  document.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-pl-tab]');
    if (tab) { switchAiTab(tab.getAttribute('data-pl-tab'), tab); return; }
    const act = e.target.closest('[data-pl-act]');
    if (act) {
      const a = act.getAttribute('data-pl-act');
      if (a === 'copy') runAiCopy();
      else if (a === 'seo') runAiSeo();
      else if (a === 'translate') runAiTranslate();
      else if (a === 'cskh') askCskh();
      return;
    }
    const img = e.target.closest('[data-pl-img]');
    if (img) { const s = PL_IMG_SAMPLES[Number(img.getAttribute('data-pl-img'))]; if (s) classifyImg(s[0], s[1], s[2], s[3]); return; }
    const q = e.target.closest('[data-pl-cskh]');
    if (q) askCskh(q.getAttribute('data-pl-cskh'));
  });
})();
