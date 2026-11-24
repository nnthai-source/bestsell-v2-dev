(function () {
  'use strict';

  const DICT = {
    vi: {
      pageTitle: 'Bestsell BĐS — Nền tảng web dự án & Deal CRM cho sàn bất động sản',
      badge: 'BĐS',
      brandTitle: 'Bestsell BĐS <small style="font-weight:500;opacity:0.75;">• Mặt tiền 2</small>',
      navStudio: '<i class="fa-solid fa-layer-group"></i> Mở Studio BĐS',
      navLogin: '<i class="fa-solid fa-user-shield"></i> Đăng nhập Chủ shop / Sale',
      navMain: '<i class="fa-solid fa-store"></i> Về BestSell.vn',
      eyebrow: '<i class="fa-solid fa-building"></i> BS-V2-ADR-27.1 • Phân hệ chuyên bất động sản',
      heroTitle: 'Một lõi chuẩn chạy 100+ dự án bất động sản, báo giá phiên bản và Deal CRM theo vai trò Sale',
      heroSub: 'Tách biệt hoàn toàn với luồng giỏ hàng bán lẻ: tạo nhanh trang dự án chung cư, khu đô thị, đất nền, nghỉ dưỡng; quản lý khách quan tâm, báo giá có liên kết gửi Zalo, đặt lịch xem nhà mẫu và gắn tên miền riêng theo tầng Site.',
      heroCta1: '<i class="fa-solid fa-rocket"></i> Vào Studio tạo dự án',
      heroCta2: '<i class="fa-solid fa-compass"></i> Xem dự án đang mở',
      pillars: [
        ['fa-swatchbook', '1 mẫu chuẩn — 100+ dự án độc lập', '4 Preset ngành, 6 bảng màu, bật/tắt 10 khối, máy tính vay và so sánh căn hộ.'],
        ['fa-file-invoice-dollar', 'Deal CRM & báo giá phiên bản công khai', 'Phiên bản v1/v2 tự đánh dấu SUPERSEDED, gửi khách qua link song ngữ VI/EN chỉ đọc.'],
        ['fa-users-gear', 'Phân quyền Chủ shop / Sale & tên miền riêng', 'Sale chỉ thấy Deal được giao; tên miền riêng gắn ở tầng Site giữ nguyên khi đổi slug.']
      ],
      dirHeading: 'Các dự án đã xuất bản trên máy chủ',
      searchPlaceholder: 'Tìm theo tên dự án, chủ đầu tư, tên miền...',
      countText: (shown, total) => `Hiển thị ${shown} / ${total} dự án đã xuất bản công khai trên máy chủ.`,
      emptyAll: 'Chưa có dự án nào được xuất bản. Hãy vào Studio BĐS để xuất bản dự án đầu tiên.',
      emptyFilter: 'Không có dự án phù hợp với từ khóa tìm kiếm.',
      openBtn: 'Xem trang dự án',
      tourBadge: '360° Tour',
      pathLabel: 'Đường dẫn',
      boundTitle: 'Ranh giới nghiệp vụ & pháp lý bất động sản (ADR-27.1)',
      boundText: 'Phân hệ Bestsell BĐS không sử dụng giỏ hàng thu tiền đặt cọc hay giao dịch mua nhà trả trước trực tuyến. Trạng thái <code>RESERVED</code> trong Deal CRM chỉ là ghi nhận theo dõi nội bộ của sàn/đại lý.',
      footerLeft: '<strong>Bestsell BĐS</strong> — Một lõi kỹ thuật dùng chung (BestSell Core), hai mặt tiền sản phẩm chuyên biệt.',
      ftrStudio: 'Studio BĐS',
      ftrLogin: 'Đăng nhập',
      ftrMain: 'Mặt tiền 1 (BestSell.vn)',
      presets: { condo: 'Chung cư cao tầng', township: 'Khu đô thị / Nhà phố', land: 'Đất nền / Shophouse', resort: 'BĐS Nghỉ dưỡng' }
    },
    en: {
      pageTitle: 'Bestsell Real Estate — Multi-project property websites & role-based Deal CRM',
      badge: 'RE',
      brandTitle: 'Bestsell Real Estate <small style="font-weight:500;opacity:0.75;">• Storefront 2</small>',
      navStudio: '<i class="fa-solid fa-layer-group"></i> Open RE Studio',
      navLogin: '<i class="fa-solid fa-user-shield"></i> Owner / Agent Sign In',
      navMain: '<i class="fa-solid fa-store"></i> Main BestSell.vn',
      eyebrow: '<i class="fa-solid fa-building"></i> BS-V2-ADR-27.1 • Global Real Estate Storefront',
      heroTitle: 'One unified core powering 100+ property websites, versioned quotes, and role-based Deal CRM',
      heroSub: 'Purpose-built for real estate developers and brokerages — cleanly separated from retail carts. Launch bilingual condo, township, land, and resort microsites with unit comparison, mortgage tools, showflat booking, and custom domains.',
      heroCta1: '<i class="fa-solid fa-rocket"></i> Launch RE Studio',
      heroCta2: '<i class="fa-solid fa-compass"></i> Browse Live Projects',
      pillars: [
        ['fa-swatchbook', '1 master system — 100+ independent sites', '4 industry presets, 6 palettes, 10 modular blocks, m²/sq.ft & VND/USD calculators, and unit comparison.'],
        ['fa-file-invoice-dollar', 'Deal CRM & shareable versioned quotes', 'Automatic SUPERSEDED tracking across revisions with bilingual VI/EN read-only quotation links.'],
        ['fa-users-gear', 'Owner vs. Agent RBAC & site-level domains', 'Agents only view assigned deals; verified custom domains remain intact across slug renames.']
      ],
      dirHeading: 'Live published real estate developments',
      searchPlaceholder: 'Search by project, developer, or custom domain...',
      countText: (shown, total) => `Showing ${shown} of ${total} live developments published on Bestsell Core.`,
      emptyAll: 'No developments published yet. Open Real Estate Studio to publish your first property site.',
      emptyFilter: 'No developments match your search filter.',
      openBtn: 'Explore Property Site',
      tourBadge: '360° Tour',
      pathLabel: 'Route',
      boundTitle: 'Real estate legal & commercial boundary (ADR-27.1)',
      boundText: 'Bestsell Real Estate does not process online property deposits or real estate purchase checkouts. The <code>RESERVED</code> status inside Deal CRM is an internal brokerage pipeline milestone only.',
      footerLeft: '<strong>Bestsell Real Estate</strong> — One shared technical core (BestSell Core), two dedicated product storefronts.',
      ftrStudio: 'RE Studio',
      ftrLogin: 'Sign In',
      ftrMain: 'Storefront 1 (BestSell.vn)',
      presets: { condo: 'Luxury Condominium', township: 'Master-Planned Township', land: 'Land Plot / Shophouse', resort: 'Coastal Resort Villa' }
    }
  };

  const urlLang = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase();
  const defaultAttr = document.documentElement.getAttribute('data-default-lang') || '';
  let currentLang = (urlLang === 'en' || (!urlLang && defaultAttr === 'en')) ? 'en' : 'vi';
  let editionFilter = currentLang === 'en' ? 'en' : 'all';
  let allProjects = [];

  function esc(v) {
    return String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  function applyChromeLang() {
    const t = DICT[currentLang];
    const studioHref = '/saas-ui/re-master-admin.html' + (currentLang === 'en' ? '?lang=en' : '');
    document.documentElement.lang = currentLang;
    document.title = t.pageTitle;
    document.getElementById('btnLangVi')?.classList.toggle('active', currentLang === 'vi');
    document.getElementById('btnLangEn')?.classList.toggle('active', currentLang === 'en');
    document.getElementById('brandBadge').textContent = t.badge;
    document.getElementById('brandTitle').innerHTML = t.brandTitle;
    document.getElementById('navStudio').innerHTML = t.navStudio;
    document.getElementById('navStudio').href = studioHref;
    document.getElementById('navLogin').innerHTML = t.navLogin;
    document.getElementById('navMain').innerHTML = t.navMain;
    document.getElementById('heroEyebrow').innerHTML = t.eyebrow;
    document.getElementById('heroTitle').textContent = t.heroTitle;
    document.getElementById('heroSub').textContent = t.heroSub;
    document.getElementById('heroCta1').innerHTML = t.heroCta1;
    document.getElementById('heroCta1').href = studioHref;
    document.getElementById('heroCta2').innerHTML = t.heroCta2;
    document.getElementById('pillarBox').innerHTML = t.pillars.map(([icon, title, desc]) => `
      <div class="pillar-row">
        <span class="pillar-icon"><i class="fa-solid ${icon}"></i></span>
        <div><strong>${esc(title)}</strong><span>${esc(desc)}</span></div>
      </div>
    `).join('');
    document.getElementById('dirHeading').textContent = t.dirHeading;
    document.getElementById('dirSearch').placeholder = t.searchPlaceholder;
    document.getElementById('boundTitle').textContent = t.boundTitle;
    document.getElementById('boundText').innerHTML = t.boundText;
    document.getElementById('footerLeft').innerHTML = t.footerLeft;
    document.getElementById('ftrStudio').textContent = t.ftrStudio;
    document.getElementById('ftrStudio').href = studioHref;
    document.getElementById('ftrLogin').textContent = t.ftrLogin;
    document.getElementById('ftrMain').textContent = t.ftrMain;
    renderDirectory();
  }

  function setLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'vi';
    editionFilter = currentLang === 'en' ? 'en' : 'all';
    applyChromeLang();
  }

  function setEditionFilter(f) {
    editionFilter = f;
    renderDirectory();
  }

  function renderDirectory() {
    const t = DICT[currentLang];
    const enCount = allProjects.filter(p => p.locale === 'en').length;
    const viCount = allProjects.filter(p => p.locale !== 'en').length;
    const pillsEl = document.getElementById('editionPills');
    if (pillsEl) {
      const opts = currentLang === 'en'
        ? [
            ['en', `English Edition (${enCount})`],
            ['all', `All Developments (${allProjects.length})`],
            ['vi', `Vietnamese Edition (${viCount})`]
          ]
        : [
            ['all', `Tất cả dự án (${allProjects.length})`],
            ['en', `Bản Tiếng Anh (${enCount})`],
            ['vi', `Bản Tiếng Việt (${viCount})`]
          ];
      pillsEl.innerHTML = opts.map(([key, label]) =>
        `<button type="button" class="edition-pill ${editionFilter === key ? 'active' : ''}" data-bds-edition="${key}">${esc(label)}</button>`
      ).join('');
    }

    const q = (document.getElementById('dirSearch').value || '').trim().toLowerCase();
    const byEdition = editionFilter === 'en'
      ? allProjects.filter(p => p.locale === 'en')
      : editionFilter === 'vi'
      ? allProjects.filter(p => p.locale !== 'en')
      : allProjects;
    const list = q
      ? byEdition.filter(p => (p.projectName + ' ' + p.developer + ' ' + p.slug + ' ' + (p.customDomain || '')).toLowerCase().includes(q))
      : byEdition;
    const grid = document.getElementById('dirGrid');
    const sub = document.getElementById('dirSubtitle');
    sub.textContent = allProjects.length ? t.countText(list.length, allProjects.length) : t.emptyAll;

    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;background:#fff;border:1px solid var(--border);border-radius:14px;padding:24px;color:var(--muted);">${esc(allProjects.length ? t.emptyFilter : t.emptyAll)}</div>`;
      return;
    }

    grid.innerHTML = list.map(p => {
      const href = p.publicUrl + (currentLang === 'en' ? '?lang=en' : '');
      return `
      <article class="proj-card">
        <img class="proj-thumb" src="${esc(p.coverImage)}" alt="${esc(p.projectName)}" data-bds-fallback="/saas-ui/assets/images/tpl_re_6_hero.jpg">
        <div class="proj-body">
          <div class="proj-badges">
            <span class="pill pill-live">${esc(t.presets[p.presetKey] || 'Real Estate')}</span>
            ${p.locale === 'en' ? '<span class="pill pill-lang">EN Edition</span>' : ''}
            ${p.virtualTourUrl ? `<span class="pill pill-lang"><i class="fa-solid fa-vr-cardboard"></i> ${esc(t.tourBadge)}</span>` : ''}
            ${p.customDomain ? `<span class="pill pill-domain"><i class="fa-solid fa-globe"></i> ${esc(p.customDomain)}</span>` : ''}
          </div>
          <h3>${esc(p.projectName)}</h3>
          <div class="proj-meta">${esc(p.tagline || p.developer || '')}</div>
          <div class="proj-meta" style="font-size:0.78rem;">
            ${esc(t.pathLabel)}: <code>${esc(p.publicUrl)}</code>${p.hotlineDisplay ? ` • Hotline: <strong>${esc(p.hotlineDisplay)}</strong>` : ''}
          </div>
          <div class="proj-actions">
            <a class="btn btn-dark" style="flex:1;" href="${esc(href)}">${esc(t.openBtn)}</a>
          </div>
        </div>
      </article>
    `;
    }).join('');
  }

  document.addEventListener('click', (e) => {
    const langBtn = e.target.closest('[data-bds-lang]');
    if (langBtn) { setLang(langBtn.getAttribute('data-bds-lang')); return; }
    const edBtn = e.target.closest('[data-bds-edition]');
    if (edBtn) { setEditionFilter(edBtn.getAttribute('data-bds-edition')); }
  });

  document.getElementById('dirSearch')?.addEventListener('input', renderDirectory);

  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img && img.tagName === 'IMG' && img.hasAttribute('data-bds-fallback') && !img.dataset.fallbackApplied) {
      img.dataset.fallbackApplied = '1';
      img.src = img.getAttribute('data-bds-fallback');
    }
  }, true);

  async function loadDirectory() {
    applyChromeLang();
    try {
      const res = await fetch('/api/public/re-directory');
      if (!res.ok) throw new Error('Failed to load directory');
      const data = await res.json();
      allProjects = Array.isArray(data.projects) ? data.projects : [];
      renderDirectory();
    } catch (err) {
      const sub = document.getElementById('dirSubtitle');
      if (sub) sub.textContent = err.message;
    }
  }
  loadDirectory();
})();
