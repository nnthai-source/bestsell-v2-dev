(function () {
  'use strict';

  const PROJECT_DATA = window.PROJECT_DATA;
  if (!PROJECT_DATA) return;

  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  function formatBillionVnd(val) {
    const num = Number(val) || 0;
    if (num < 1) {
      const tr = Math.round(num * 1000);
      return `${tr.toLocaleString('vi-VN')} triệu (${num.toFixed(2).replace('.', ',')} tỷ)`;
    }
    const clean = Number(num.toFixed(2)).toString().replace('.', ',');
    return `${clean} tỷ`;
  }

  function formatBillionShort(val) {
    const num = Number(val) || 0;
    if (num < 1) {
      return `${Math.round(num * 1000).toLocaleString('vi-VN')} triệu`;
    }
    return `${num.toFixed(2).replace('.', ',')} tỷ`;
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get('clean') === '1') $('demoSwitcher')?.classList.add('hidden');
  if (params.get('agent')) {
    PROJECT_DATA.consultant.name = params.get('agent').trim();
    PROJECT_DATA.consultant.initials = PROJECT_DATA.consultant.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'BS';
  }
  if (params.get('phone')) {
    const raw = params.get('phone').replace(/\D/g, '');
    if (raw.length >= 9) {
      PROJECT_DATA.consultant.phoneRaw = raw;
      PROJECT_DATA.consultant.phoneDisplay = params.get('phone').trim();
    }
  }
  const builderLink = $('useInBuilderLink');
  if (builderLink) {
    builderLink.href = '../../builder.html?prompt=' + encodeURIComponent(
      'Website bất động sản dự án ' + PROJECT_DATA.name + ' (phân khu, mặt bằng, bảng giá so sánh căn, tiến độ thanh toán và công cụ tính vay)'
    );
  }
  document.querySelectorAll('.demo-pill[data-slug]').forEach(el => {
    if (el.dataset.slug === PROJECT_DATA.slug) el.classList.add('active');
  });

  const telHref = 'tel:' + PROJECT_DATA.consultant.phoneRaw;
  const zaloHref = 'https://zalo.me/' + PROJECT_DATA.consultant.phoneRaw;

  // Header & Contact links
  $('brandMono').textContent = PROJECT_DATA.monogram;
  $('brandName').textContent = PROJECT_DATA.name;
  $('brandSub').textContent = PROJECT_DATA.subtitle;
  $('hdrPhoneText').textContent = PROJECT_DATA.consultant.phoneDisplay;
  ['hdrCall', 'floatCall', 'mobCall'].forEach(id => { const el = $(id); if (el) el.href = telHref; });
  ['hdrZalo', 'heroZaloBtn', 'layoutZaloBtn', 'pricingZaloBtn', 'floatZalo', 'mobZalo'].forEach(id => { const el = $(id); if (el) el.href = zaloHref; });

  // 1. Hero + Consultant Card
  $('heroBg').src = PROJECT_DATA.hero.image;
  $('heroBg').alt = PROJECT_DATA.name;
  $('heroEyebrow').textContent = PROJECT_DATA.hero.eyebrow;
  $('heroTitle').textContent = PROJECT_DATA.hero.title;
  $('heroSub').textContent = PROJECT_DATA.hero.subtitle;
  $('consultantCard').innerHTML = `
    <div class="consultant-avatar">${esc(PROJECT_DATA.consultant.initials)}</div>
    <div class="consultant-meta">
      <strong>${esc(PROJECT_DATA.consultant.name)} · ${esc(PROJECT_DATA.consultant.role)}</strong>
      <span>Hotline / Zalo: ${esc(PROJECT_DATA.consultant.phoneDisplay)} · ${esc(PROJECT_DATA.consultant.tagline)}</span>
    </div>`;

  const interestHtml = PROJECT_DATA.pricing.map(p =>
    `<option value="${esc(p.name)}">${esc(p.name)} (Minh họa: ${esc(p.price)})</option>`
  ).join('');
  $('heroInterest').innerHTML = interestHtml;
  $('leadInterest').innerHTML = interestHtml;

  // 2. Quick Facts
  $('factsHeading').textContent = PROJECT_DATA.factsHeading;
  $('factsSub').textContent = PROJECT_DATA.factsSub;
  $('factsGrid').innerHTML = PROJECT_DATA.facts.map(f => `
    <div class="fact-card"><div class="fact-lbl">${esc(f.label)}</div><div class="fact-val">${esc(f.value)}</div></div>`).join('');

  // 3. Pillars
  $('pillarsHeading').textContent = PROJECT_DATA.pillarsHeading;
  $('pillarsSub').textContent = PROJECT_DATA.pillarsSub;
  $('pillarsGrid').innerHTML = PROJECT_DATA.pillars.map((p, idx) => `
    <div class="pillar-card"><div class="pillar-num">0${idx + 1}</div><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p></div>`).join('');

  // Lightbox pool
  const ALL_PHOTOS = [];
  function registerPhoto(src, caption) {
    let idx = ALL_PHOTOS.findIndex(x => x.src === src);
    if (idx === -1) { idx = ALL_PHOTOS.length; ALL_PHOTOS.push({ src, caption }); }
    return idx;
  }

  // 4. Subdivisions
  $('subHeading').textContent = PROJECT_DATA.subdivisionsHeading;
  $('subDesc').textContent = PROJECT_DATA.subdivisionsDesc;
  $('subGrid').innerHTML = PROJECT_DATA.subdivisions.map(s => {
    const pIdx = registerPhoto(s.image, `${s.name} — ${PROJECT_DATA.name}`);
    return `
      <article class="sub-card">
        <div class="sub-img-wrap" data-nl-lightbox="${pIdx}">
          <img src="${esc(s.image)}" alt="${esc(s.name)}" loading="lazy">
          <span class="sub-status ${s.hot ? 'hot' : ''}">${esc(s.status)}</span>
        </div>
        <div class="sub-body">
          <span class="sub-cat">${esc(s.category)}</span>
          <h3>${esc(s.name)}</h3>
          <p>${esc(s.desc)}</p>
          <div class="sub-meta">
            <span class="sub-price">${esc(s.price)}</span>
            <button type="button" class="btn btn-outline btn-sm" data-nl-focus-pricing="${esc(s.filterKey)}">Xem bảng giá</button>
          </div>
        </div>
      </article>`;
  }).join('');

  // 5. Location
  $('locHeading').textContent = PROJECT_DATA.location.heading;
  $('locDesc').textContent = PROJECT_DATA.location.desc;
  $('locAddr').textContent = '📍 ' + PROJECT_DATA.location.address;
  $('locConnections').innerHTML = PROJECT_DATA.location.connections.map(c => `
    <div class="conn-item"><span class="conn-badge">${esc(c.time)}</span><span>${esc(c.place)}</span></div>`).join('');
  $('locMapImg').src = PROJECT_DATA.location.image;
  const mapIdx = registerPhoto(PROJECT_DATA.location.image, `Bản đồ vị trí & kết nối ${PROJECT_DATA.name}`);
  $('locMapFrame')?.addEventListener('click', () => openLightbox(mapIdx));

  // 6. Interactive Layouts
  let activeLayout = 0;
  function renderLayouts() {
    $('layoutTabs').innerHTML = PROJECT_DATA.layouts.map((l, i) => `
      <button type="button" class="pill-tab ${i === activeLayout ? 'active' : ''}" data-nl-layout="${i}">${esc(l.tab)}</button>`).join('');
    const cur = PROJECT_DATA.layouts[activeLayout];
    const lIdx = registerPhoto(cur.image, `${cur.title} — ${PROJECT_DATA.name}`);
    $('layoutStage').innerHTML = `
      <img src="${esc(cur.image)}" alt="${esc(cur.title)}" data-nl-lightbox="${lIdx}">
      <div>
        <span class="eyebrow-tag">${esc(cur.area)}</span>
        <h3 style="font-size:1.25rem;font-weight:800;color:var(--re-primary);margin-bottom:8px;">${esc(cur.title)}</h3>
        <p style="font-size:0.88rem;color:var(--muted);">${esc(cur.desc)}</p>
        <ul class="spec-list">${cur.specs.map(sp => `<li><span class="spec-dot"></span><span>${esc(sp)}</span></li>`).join('')}</ul>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <a href="#dang-ky" class="btn btn-accent btn-sm" data-nl-prefill="${esc(cur.title)}">Nhận báo giá mẫu này</a>
          <button type="button" class="btn btn-outline btn-sm" data-nl-lightbox="${lIdx}">Phóng to ảnh</button>
        </div>
      </div>`;
  }
  renderLayouts();

  // 7. Utilities
  let activeUtil = 0;
  let activeUtilPhotoIdx = 0;
  function renderUtilities() {
    $('utilTabs').innerHTML = PROJECT_DATA.utilities.map((u, i) => `
      <button type="button" class="pill-tab ${i === activeUtil ? 'active' : ''}" data-nl-util="${i}">${esc(u.group)}</button>`).join('');
    const cur = PROJECT_DATA.utilities[activeUtil];
    $('utilGrid').innerHTML = cur.items.map((it, idx) => `
      <div class="util-item">
        <span class="util-icon">0${idx + 1}</span>
        <div><strong>${esc(it.title)}</strong><span>${esc(it.desc)}</span></div>
      </div>`).join('');
    $('utilPhotoImg').src = cur.image;
    $('utilPhotoImg').alt = cur.caption;
    $('utilPhotoCap').textContent = cur.caption;
    activeUtilPhotoIdx = registerPhoto(cur.image, cur.caption);
  }
  $('utilPhotoBox')?.addEventListener('click', () => openLightbox(activeUtilPhotoIdx));
  renderUtilities();

  // 8. Pricing + Compare + Jump-to-Loan Calculator
  $('pricingNotice').textContent = PROJECT_DATA.pricingNotice;
  const categories = ['Tất cả', ...new Set(PROJECT_DATA.pricing.map(p => p.category))];
  let activeFilter = 'Tất cả';
  let comparedIds = [];

  function focusPricing(cat) {
    activeFilter = categories.includes(cat) ? cat : 'Tất cả';
    renderPricing();
    $('bang-gia')?.scrollIntoView({ behavior: 'smooth' });
  }

  function toggleCompare(id) {
    if (comparedIds.includes(id)) comparedIds = comparedIds.filter(x => x !== id);
    else {
      if (comparedIds.length >= 3) {
        const barText = $('compareBarText');
        if (barText) barText.textContent = 'Đã đạt tối đa 3/3 sản phẩm so sánh';
        return;
      }
      comparedIds.push(id);
    }
    renderPricing();
    updateCompareBar();
  }

  function updateCompareBar() {
    const bar = $('compareBar');
    if (comparedIds.length) {
      bar.classList.add('open');
      $('compareBarText').textContent = `Đã chọn ${comparedIds.length}/3 sản phẩm để so sánh`;
    } else bar.classList.remove('open');
  }

  function clearCompare() { comparedIds = []; renderPricing(); updateCompareBar(); }

  function openCompareModal() {
    const list = PROJECT_DATA.pricing.filter(p => comparedIds.includes(p.id));
    $('compareGrid').innerHTML = list.map(p => `
      <div class="compare-col">
        <span class="status-chip" style="align-self:flex-start;">${esc(p.status)}</span>
        <strong style="font-size:1rem;color:var(--re-primary);">${esc(p.name)}</strong>
        <div><b>Loại hình:</b> ${esc(p.category)}</div>
        <div><b>Diện tích &amp; kết cấu:</b> ${esc(p.area)}</div>
        <div><b>Giá minh họa:</b> <span style="color:var(--re-accent);font-weight:800;">${esc(p.price)}</span></div>
        <div><b>Chính sách:</b> ${esc(p.policy)}</div>
      </div>`).join('');
    $('compareModal').classList.add('open');
  }

  function requestComparedQuote() {
    const names = PROJECT_DATA.pricing.filter(p => comparedIds.includes(p.id)).map(p => p.name).join(', ');
    $('leadNote').value = `Nhờ gửi bảng giá so sánh chi tiết (mẫu minh họa) cho các sản phẩm: ${names}.`;
    closeModal('compareModal');
    $('dang-ky')?.scrollIntoView({ behavior: 'smooth' });
    $('leadName')?.focus();
  }

  function jumpToLoan(pricingId) {
    const item = PROJECT_DATA.pricing.find(p => p.id === pricingId);
    if (!item) return;
    const min = Number(PROJECT_DATA.loanDefaults.min) || 0.9;
    const max = Number(PROJECT_DATA.loanDefaults.max) || 55;
    const targetVal = Math.max(min, Math.min(max, Number(item.loanPrice) || Number(PROJECT_DATA.loanDefaults.price) || min));
    $('calcPrice').value = String(targetVal);
    const badge = $('calcSelectedUnit');
    if (badge) {
      badge.hidden = false;
      badge.textContent = `Đang tính theo giá minh họa: ${item.name} · ${formatBillionVnd(targetVal)}`;
    }
    recalcLoan();
    $('tai-chinh')?.scrollIntoView({ behavior: 'smooth' });
  }

  function renderPricing() {
    $('pricingFilters').innerHTML = categories.map(c => `
      <button type="button" class="pill-tab ${c === activeFilter ? 'active' : ''}" data-nl-filter="${esc(c)}">${esc(c)}</button>`).join('');
    const rows = PROJECT_DATA.pricing.filter(p => activeFilter === 'Tất cả' || p.category === activeFilter);
    $('pricingBody').innerHTML = rows.map(p => {
      const checked = comparedIds.includes(p.id);
      return `
        <tr>
          <td><strong>${esc(p.name)}</strong><br><span style="font-size:0.78rem;color:var(--muted);">${esc(p.category)}</span></td>
          <td>${esc(p.area)}</td>
          <td>
            <div class="price-strong">${esc(p.price)}</div>
            <div style="font-size:0.72rem;color:var(--muted);margin-bottom:4px;">Giá minh họa tham khảo</div>
            <span class="status-chip ${p.statusWarn ? 'warn' : ''}">${esc(p.status)}</span>
          </td>
          <td>${esc(p.policy)}</td>
          <td>
            <div style="display:flex;flex-direction:column;gap:7px;align-items:flex-start;">
              <label class="compare-check"><input type="checkbox" ${checked ? 'checked' : ''} data-nl-compare="${esc(p.id)}"> So sánh</label>
              <button type="button" class="btn btn-outline btn-sm" data-nl-calc="${esc(p.id)}">Tính vay · ${esc(formatBillionShort(p.loanPrice))}</button>
              <a href="#dang-ky" class="btn btn-accent btn-sm" data-nl-prefill="${esc(p.name)}">Nhận báo giá</a>
            </div>
          </td>
        </tr>`;
    }).join('');
    $('pricingMobile').innerHTML = rows.map(p => {
      const checked = comparedIds.includes(p.id);
      return `
        <div class="pricing-mcard">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:6px;">
            <strong style="color:var(--re-primary);">${esc(p.name)}</strong>
            <span class="status-chip ${p.statusWarn ? 'warn' : ''}">${esc(p.status)}</span>
          </div>
          <div style="font-size:0.83rem;color:var(--muted);margin-bottom:6px;">${esc(p.area)}</div>
          <div class="price-strong" style="margin-bottom:2px;">${esc(p.price)}</div>
          <div style="font-size:0.72rem;color:var(--muted);margin-bottom:6px;">Giá minh họa tham khảo</div>
          <div style="font-size:0.82rem;margin-bottom:10px;">${esc(p.policy)}</div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
            <label class="compare-check"><input type="checkbox" ${checked ? 'checked' : ''} data-nl-compare="${esc(p.id)}"> So sánh</label>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" data-nl-calc="${esc(p.id)}">Tính vay</button>
              <a href="#dang-ky" class="btn btn-accent btn-sm" data-nl-prefill="${esc(p.name)}">Nhận báo giá</a>
            </div>
          </div>
        </div>`;
    }).join('');
  }
  renderPricing();

  // 9. Payment Schedule + Loan Calculator
  let activeSched = 0;
  function renderSchedules() {
    $('schedTabs').innerHTML = PROJECT_DATA.paymentSchedules.map((s, i) => `
      <button type="button" class="pill-tab ${i === activeSched ? 'active' : ''}" data-nl-sched="${i}">${esc(s.title)}</button>`).join('');
    $('schedSteps').innerHTML = PROJECT_DATA.paymentSchedules[activeSched].steps.map(st => `
      <div class="sched-step">
        <div class="pct">${esc(st.pct)}</div>
        <div class="stage">${esc(st.stage)}</div>
        <div class="note">${esc(st.note)}</div>
      </div>`).join('');
  }
  renderSchedules();

  $('calcPrice').min = PROJECT_DATA.loanDefaults.min;
  $('calcPrice').max = PROJECT_DATA.loanDefaults.max;
  $('calcPrice').step = PROJECT_DATA.loanDefaults.step || '0.05';
  $('calcPrice').value = PROJECT_DATA.loanDefaults.price;
  $('policyList').innerHTML = PROJECT_DATA.policies.map(pol =>
    `<li><span style="color:var(--re-accent);font-weight:800;">✓</span><span>${esc(pol)}</span></li>`
  ).join('');

  function recalcLoan() {
    const priceB = Number($('calcPrice').value) || 0;
    const pct = Number($('calcPercent').value) || 0;
    const years = Math.max(1, Number($('calcYears').value) || 20);
    const rateYear = Math.max(0, Number($('calcRate').value) || 0);
    const method = $('calcMethod').value;
    $('calcPriceLbl').textContent = formatBillionVnd(priceB);
    const loanB = priceB * pct / 100;
    const ownB = priceB - loanB;
    const P = loanB * 1000; // triệu
    const n = years * 12;
    const r = rateYear / 100 / 12;
    let firstMonth = 0, totalInt = 0, avgPrincipal = P / n;
    if (method === 'reducing') {
      firstMonth = avgPrincipal + P * r;
      totalInt = r * P * (n + 1) / 2;
      $('resMonthlySub').textContent = `Tháng đầu cao nhất, giảm dần về ${(avgPrincipal + avgPrincipal * r).toFixed(1).replace('.', ',')} triệu ở tháng cuối`;
    } else {
      firstMonth = r > 0 ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : avgPrincipal;
      totalInt = firstMonth * n - P;
      $('resMonthlySub').textContent = `Trả góp cố định suốt ${years} năm (sau giai đoạn hỗ trợ lãi suất 0%)`;
    }
    $('resMonthlyMain').textContent = firstMonth.toFixed(1).replace('.', ',') + ' triệu / tháng';
    $('resOwn').textContent = formatBillionShort(ownB);
    $('resLoan').textContent = formatBillionShort(loanB);
    $('resPrincipal').textContent = avgPrincipal.toFixed(1).replace('.', ',') + ' triệu';
    $('resTotalInterest').textContent = formatBillionShort(totalInt / 1000);
  }
  recalcLoan();

  function requestLoanSchedule() {
    $('leadNote').value = `Nhờ gửi bảng tính dòng tiền minh họa cho sản phẩm ${$('calcPriceLbl').textContent}, vay ${$('calcPercent').value}% trong ${$('calcYears').value} năm.`;
    $('dang-ky')?.scrollIntoView({ behavior: 'smooth' });
    $('leadName')?.focus();
  }

  // 10. Developer & Partners
  $('devHeading').textContent = PROJECT_DATA.developer.heading;
  $('devDesc').textContent = PROJECT_DATA.developer.desc;
  $('partnerTags').innerHTML = PROJECT_DATA.developer.partners.map(pt => `
    <div class="partner-pill"><strong>${esc(pt.name)}</strong><span>${esc(pt.role)}</span></div>`).join('');
  $('devPhotoImg').src = PROJECT_DATA.developer.image;
  const devIdx = registerPhoto(PROJECT_DATA.developer.image, PROJECT_DATA.developer.heading);
  $('devPhotoBox')?.addEventListener('click', () => openLightbox(devIdx));

  // 11. Legal Timeline & Gallery
  $('legalSummary').textContent = PROJECT_DATA.legalSummary;
  $('legalTimeline').innerHTML = PROJECT_DATA.timeline.map(t => `
    <div class="timeline-card"><span class="timeline-time">${esc(t.time)}</span><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p></div>`).join('');
  $('galleryGrid').innerHTML = PROJECT_DATA.gallery.map(g => {
    const idx = registerPhoto(g.image, g.caption);
    return `<div class="gallery-tile" data-nl-lightbox="${idx}"><img src="${esc(g.image)}" alt="${esc(g.caption)}" loading="lazy"><span>${esc(g.caption)}</span></div>`;
  }).join('');

  // 12. Contact & Footer
  $('contactInfoList').innerHTML = `
    <div><div style="font-size:0.74rem;color:rgba(255,255,255,0.72);">Chuyên viên phụ trách (minh họa)</div><strong>${esc(PROJECT_DATA.consultant.name)} — ${esc(PROJECT_DATA.consultant.role)}</strong></div>
    <div><div style="font-size:0.74rem;color:rgba(255,255,255,0.72);">Hotline / Zalo tham khảo</div><a href="${telHref}" style="font-size:1.1rem;font-weight:800;color:var(--re-accent-light);">${esc(PROJECT_DATA.consultant.phoneDisplay)}</a></div>
    <div><div style="font-size:0.74rem;color:rgba(255,255,255,0.72);">Địa chỉ dự án &amp; Nhà mẫu</div><div>${esc(PROJECT_DATA.location.address)}</div></div>`;
  $('ftrTitle').textContent = `${PROJECT_DATA.name} — ${PROJECT_DATA.developer.shortName}`;
  $('ftrAddr').textContent = PROJECT_DATA.location.address;
  $('ftrConsultant').textContent = `${PROJECT_DATA.consultant.name} (${PROJECT_DATA.consultant.phoneDisplay})`;

  // Lightbox & Modals
  let lbIndex = 0;
  function openLightbox(idx) {
    lbIndex = idx;
    renderLightbox();
    $('lightboxModal').classList.add('open');
  }
  function stepLightbox(d) {
    lbIndex = (lbIndex + d + ALL_PHOTOS.length) % ALL_PHOTOS.length;
    renderLightbox();
  }
  function renderLightbox() {
    const p = ALL_PHOTOS[lbIndex];
    if (!p) return;
    $('lbImg').src = p.src;
    $('lbCaption').textContent = p.caption;
    $('lbCounter').textContent = `Hình ${lbIndex + 1} / ${ALL_PHOTOS.length}`;
  }
  function closeModal(id) { $(id)?.classList.remove('open'); }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal('lightboxModal'); closeModal('compareModal'); }
    if ($('lightboxModal')?.classList.contains('open')) {
      if (e.key === 'ArrowRight') stepLightbox(1);
      if (e.key === 'ArrowLeft') stepLightbox(-1);
    }
  });

  function prefillInterest(label) {
    const sel = $('leadInterest');
    for (let i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value.toLowerCase().includes(label.toLowerCase().slice(0, 12))) { sel.selectedIndex = i; break; }
    }
    if (!$('leadNote').value) $('leadNote').value = `Quan tâm bảng giá minh họa & mặt bằng: ${label}.`;
  }

  function submitLead(ev, source) {
    ev.preventDefault();
    const form = ev.target;
    if (form.dataset.submitting === 'true') return;
    const name = $(source === 'hero' ? 'heroName' : 'leadName').value.trim();
    const phone = $(source === 'hero' ? 'heroPhone' : 'leadPhone').value.trim();
    const interest = $(source === 'hero' ? 'heroInterest' : 'leadInterest').value;
    const alertBox = $(source === 'hero' ? 'heroAlert' : 'bottomAlert');
    if (!name || phone.replace(/\D/g, '').length < 9) {
      alertBox.className = 'form-alert err';
      alertBox.textContent = 'Vui lòng nhập họ tên và số điện thoại hợp lệ (tối thiểu 9 số).';
      return;
    }
    form.dataset.submitting = 'true';
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;
    try {
      const key = 'bestsell_re_demo_leads_' + PROJECT_DATA.slug;
      const nowMs = Date.now();
      let arr = [];
      try { arr = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
      const normPhone = phone.replace(/\D/g, '');
      const dup = arr.find(it =>
        it.name === name &&
        String(it.phone || '').replace(/\D/g, '') === normPhone &&
        it.interest === interest &&
        typeof it.ts === 'number' &&
        (nowMs - it.ts) < 30000
      );
      if (dup) {
        alertBox.className = 'form-alert ok';
        alertBox.textContent = `✓ Yêu cầu xem thử [${dup.code}] vừa được lưu trước đó trên thiết bị này — không tạo bản trùng. Đây là bản demo, dữ liệu chưa gửi đến phòng kinh doanh hay CRM.`;
        form.reset();
        return;
      }
      const code = PROJECT_DATA.monogram + '-' + String(Math.floor(1000 + Math.random() * 9000));
      try {
        arr.unshift({ code, name, phone, interest, at: new Date().toISOString(), ts: nowMs });
        localStorage.setItem(key, JSON.stringify(arr.slice(0, 20)));
      } catch {}
      alertBox.className = 'form-alert ok';
      alertBox.textContent = `✓ Đã lưu yêu cầu xem thử [${code}] trên thiết bị này cho ${name}. Đây là bản demo — dữ liệu chưa gửi đến phòng kinh doanh hay CRM.`;
      form.reset();
    } finally {
      setTimeout(() => {
        form.dataset.submitting = 'false';
        if (submitBtn) submitBtn.disabled = false;
      }, 600);
    }
  }

  // CSP script-src 'self' safe event bindings (zero inline handlers)
  $('heroForm')?.addEventListener('submit', ev => submitLead(ev, 'hero'));
  $('bottomForm')?.addEventListener('submit', ev => submitLead(ev, 'bottom'));
  $('calcPrice')?.addEventListener('input', () => {
    const badge = $('calcSelectedUnit');
    if (badge) badge.hidden = true;
    recalcLoan();
  });
  $('calcPercent')?.addEventListener('change', recalcLoan);
  $('calcYears')?.addEventListener('change', recalcLoan);
  $('calcRate')?.addEventListener('input', recalcLoan);
  $('calcMethod')?.addEventListener('change', recalcLoan);

  document.addEventListener('click', e => {
    const compareModal = $('compareModal');
    if (compareModal && e.target === compareModal) { closeModal('compareModal'); return; }
    const lbModal = $('lightboxModal');
    if (lbModal && e.target === lbModal) { closeModal('lightboxModal'); return; }

    const el = e.target.closest('[data-nl-act],[data-nl-lightbox],[data-nl-focus-pricing],[data-nl-layout],[data-nl-prefill],[data-nl-util],[data-nl-filter],[data-nl-calc],[data-nl-sched]');
    if (!el) return;

    if (el.hasAttribute('data-nl-act')) {
      const act = el.getAttribute('data-nl-act');
      if (act === 'request-loan-schedule') requestLoanSchedule();
      else if (act === 'open-compare') openCompareModal();
      else if (act === 'clear-compare') clearCompare();
      else if (act === 'close-compare') closeModal('compareModal');
      else if (act === 'clear-close-compare') { clearCompare(); closeModal('compareModal'); }
      else if (act === 'quote-compare') requestComparedQuote();
      else if (act === 'lb-prev') stepLightbox(-1);
      else if (act === 'lb-next') stepLightbox(1);
      else if (act === 'close-lb') closeModal('lightboxModal');
      return;
    }
    if (el.hasAttribute('data-nl-lightbox')) {
      openLightbox(Number(el.getAttribute('data-nl-lightbox')) || 0);
      return;
    }
    if (el.hasAttribute('data-nl-focus-pricing')) {
      focusPricing(el.getAttribute('data-nl-focus-pricing') || 'Tất cả');
      return;
    }
    if (el.hasAttribute('data-nl-layout')) {
      activeLayout = Number(el.getAttribute('data-nl-layout')) || 0;
      renderLayouts();
      return;
    }
    if (el.hasAttribute('data-nl-prefill')) {
      prefillInterest(el.getAttribute('data-nl-prefill') || '');
      return;
    }
    if (el.hasAttribute('data-nl-util')) {
      activeUtil = Number(el.getAttribute('data-nl-util')) || 0;
      renderUtilities();
      return;
    }
    if (el.hasAttribute('data-nl-filter')) {
      activeFilter = el.getAttribute('data-nl-filter') || 'Tất cả';
      renderPricing();
      return;
    }
    if (el.hasAttribute('data-nl-calc')) {
      jumpToLoan(el.getAttribute('data-nl-calc') || '');
      return;
    }
    if (el.hasAttribute('data-nl-sched')) {
      activeSched = Number(el.getAttribute('data-nl-sched')) || 0;
      renderSchedules();
    }
  });

  document.addEventListener('change', e => {
    const cmp = e.target.closest?.('[data-nl-compare]');
    if (cmp) {
      toggleCompare(cmp.getAttribute('data-nl-compare') || '');
    }
  });
})();
