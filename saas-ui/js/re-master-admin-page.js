(function () {
'use strict';

        window.renderWorkspaceShell({ active: 'realestate', mode: 'tenant', vertical: 'realestate', title: 'Studio BĐS · Dự án & khách quan tâm' });

        const urlParams = new URLSearchParams(window.location.search);
        let studioLang = (urlParams.get('lang') || '').toLowerCase() === 'en' ? 'en' : 'vi';
        let activeSlug = urlParams.get('project') || '';
        let workingProj = window.ReMasterStore.getDraft(activeSlug);
        activeSlug = workingProj.slug;
        let selectedPresetForCreate = 'condo';

        function applyStudioLang() {
            const en = studioLang === 'en';
            document.documentElement.lang = studioLang;
            const bVi = document.getElementById('studioLangVi');
            const bEn = document.getElementById('studioLangEn');
            if (bVi && bEn) {
                bVi.style.background = !en ? '#0f172a' : 'transparent';
                bVi.style.color = !en ? '#fff' : 'var(--text-primary)';
                bEn.style.background = en ? '#0f172a' : 'transparent';
                bEn.style.color = en ? '#fff' : 'var(--text-primary)';
            }
            const setTxt = (sel, vi, eng) => { const el = document.querySelector(sel); if (el) el.textContent = en ? eng : vi; };
            setTxt('.h1-page', 'BestSell Real Estate Studio — 1 mẫu chạy 100+ dự án', 'BestSell Real Estate Studio — 1 Core for 100+ Developments');
            setTxt('.page-head p.muted-text',
                'Tạo và nhân bản dự án BĐS theo hạn mức gói (chung cư, khu đô thị, đất nền, nghỉ dưỡng), bật/tắt 10 khối chức năng, đổi bảng màu và xuất bản trang độc lập.',
                'Create or clone property microsites within your plan (condo, township, land, resort), toggle 10 modular blocks, switch palettes, manage Deal CRM, and publish standalone sites.');
            const mBtn = document.getElementById('btnOpenMediaTop');
            if (mBtn) mBtn.innerHTML = `<i class="fa-solid fa-images"></i> ${en ? 'Media Library' : 'Thư viện ảnh'}`;
            const cBtn = document.getElementById('btnCreateProjectTop');
            const dBtn = document.getElementById('btnDuplicateProjectTop');
            if (cBtn) cBtn.innerHTML = `<i class="fa-solid fa-plus"></i> ${en ? 'New Property Project' : 'Tạo dự án BĐS mới'}`;
            if (dBtn) dBtn.innerHTML = `<i class="fa-solid fa-copy"></i> ${en ? 'Duplicate Project' : 'Nhân bản dự án'}`;
            const tabBtns = document.querySelectorAll('.tabs-bar .tab-btn');
            const tabVi = ['1. Nhận diện, màu & 10 khối', '2. Hero, tổng quan & vị trí', '3. Mặt bằng, tiện ích & pháp lý', '4. Bảng giá & chính sách vay', '5. Tin tức & nhà mẫu'];
            const tabEn = ['1. Brand, Theme & 10 Blocks', '2. Hero, Overview & Location', '3. Floorplans, Amenities & Legal', '4. Pricing & Mortgage', '5. News & Showflat'];
            tabBtns.forEach((b, idx) => {
                if (idx < 5) b.textContent = en ? tabEn[idx] : tabVi[idx];
            });
            const leadBtn = document.getElementById('leadsTabBtn');
            const leadCount = document.getElementById('leadsTabCount')?.textContent || '0';
            if (leadBtn) leadBtn.innerHTML = (en ? '6. Deal CRM Inbox' : '6. Khách quan tâm') + ` (<span id="leadsTabCount">${esc(leadCount)}</span>)`;
            setTxt('#tab-leads .h3-card',
                'Hộp Deal CRM — Khách đăng ký, báo giá và lịch xem nhà mẫu',
                'Deal CRM Inbox — Leads, Versioned Quotes & Showflat Bookings');
            const csvBtn = document.getElementById('dealCsv');
            if (csvBtn) csvBtn.innerHTML = `<i class="fa-solid fa-download"></i> ${en ? 'Export CSV' : 'Xuất CSV'}`;
            const slugSum = document.querySelector('#slugSettingsPanel > summary');
            if (slugSum) slugSum.textContent = en ? 'Project Route (Slug & 1-Hop Redirect)' : 'Đường dẫn trang dự án';
            const domSum = document.querySelector('#customDomainPanel > summary');
            if (domSum) domSum.textContent = en ? 'Secondary Custom Domain (Site Layer — Local Mock)' : 'Tên miền riêng (bản thử nghiệm)';
            const saveBtn = document.querySelector('button[onclick="saveCurrentDraft()"]');
            const pubBtn = document.querySelector('button[onclick="publishCurrentProject()"]');
            const prevBtn = document.getElementById('btnPreviewSite');
            if (saveBtn) saveBtn.innerHTML = `<i class="fa-solid fa-floppy-disk"></i> ${en ? 'Save Draft' : 'Lưu nháp'}`;
            if (pubBtn) pubBtn.innerHTML = `<i class="fa-solid fa-rocket"></i> ${en ? 'Publish Live' : 'Xuất bản trang'}`;
            if (prevBtn) prevBtn.innerHTML = `<i class="fa-solid fa-eye"></i> ${en ? 'View Public Site' : 'Xem trang Public'}`;
            const kpiLabels = document.querySelectorAll('.ws-content > .grid-4 .kpi-label');
            const kVi = ['Loại hình Preset', 'Khối đang bật', 'Dòng bảng giá', 'Khách đăng ký (CRM)'];
            const kEn = ['Property Preset', 'Active Modules', 'Pricing Lines', 'CRM Deals'];
            kpiLabels.forEach((el, idx) => { if (kVi[idx]) el.textContent = en ? kEn[idx] : kVi[idx]; });
            const searchProj = document.getElementById('projSearchInput');
            if (searchProj) searchProj.placeholder = en ? 'Quick search across 100+ projects...' : 'Tìm nhanh trong 100 dự án...';
            const deckLbl = document.querySelector('.project-deck .deck-row strong');
            if (deckLbl) deckLbl.innerHTML = `<i class="fa-solid fa-building-user"></i> ${en ? 'Active project:' : 'Chọn dự án đang sửa:'}`;
            setTxt('label[for="fProjectName"]', 'Tên thương mại dự án', 'Commercial project name');
            setTxt('label[for="fTagline"]', 'Câu định vị ngắn (Tagline)', 'Short positioning tagline');
            setTxt('label[for="fDomain"]', 'Tên miền dự kiến (chưa kết nối)', 'Target subdomain on Bestsell');
            setTxt('label[for="fDeveloper"]', 'Chủ đầu tư / Đơn vị phát triển', 'Developer / Sponsor');
            setTxt('label[for="fSecondaryDomain"]', 'Tên miền internet thứ 2', 'Secondary custom internet domain');
            setTxt('label[for="fLegalSummary"]', 'Tóm tắt pháp lý nổi bật', 'Legal & ownership tenure summary');
            setTxt('label[for="fProjectLocale"]', 'Ngôn ngữ mặc định trang dự án', 'Default public site language');
            setTxt('label[for="fVirtualTourUrl"]', 'Đường dẫn Virtual Tour 360° / Video nhà mẫu (https://)', '360° Virtual Tour / Video walkthrough URL (https://)');
            setTxt('#seoCardHeading', 'SEO, Chia sẻ Zalo/Facebook (Open Graph) & Hồ sơ E-Brochure PDF', 'SEO, Social Sharing (Open Graph) & Official E-Brochure PDF');
            setTxt('#seoCardDesc',
                'Tối ưu thẻ hiển thị khi gửi link dự án qua Zalo/Facebook và gắn liên kết tải bộ tài liệu bán hàng (E-Brochure / Pháp lý PDF).',
                'Customize link preview metadata for social sharing and attach a direct E-Brochure / Legal Sales Kit PDF URL.');
            setTxt('label[for="fSeoTitle"]', 'Tiêu đề SEO / Chia sẻ (Meta Title)', 'SEO / Social Share Title (Meta Title)');
            setTxt('label[for="fBrochureUrl"]', 'Liên kết E-Brochure / Bộ tài liệu PDF (https://)', 'Official E-Brochure / Sales Kit PDF URL (https://)');
            setTxt('label[for="fSeoDesc"]', 'Mô tả SEO khi chia sẻ Zalo / Google (Meta Description)', 'SEO Meta Description');
            setTxt('label[for="fSeoOgImg"]', 'Ảnh đại diện khi gửi link Zalo / Facebook (16:9)', 'Social Share Preview Image (OG Image 16:9)');
            setTxt('label[for="fCompletionPct"]', 'Tiến độ hoàn thiện tổng thể công trường (%)', 'Overall Construction Completion (%)');
            setTxt('#pricingSectionHeading', 'Khối 6: Bảng giá & Giỏ hàng tương tác (Lock căn + Nhập/Xuất CSV)', 'Block 6: Interactive Pricing & Unit Inventory (1-Click Lock + CSV)');
            setTxt('#pricingSectionDesc',
                'Chuyển trạng thái Mở bán / Giữ chỗ / Đã bán bằng 1 chạm; nhập nhanh bảng hàng từ Excel/CSV của Chủ đầu tư.',
                'Toggle Available / Reserved / Sold in one click; bulk import or export developer unit inventories via CSV.');
            const bMat = document.getElementById('btnViewMatrix');
            const bLst = document.getElementById('btnViewList');
            if (bMat) bMat.innerHTML = `<i class="fa-solid fa-table-cells-large"></i> ${en ? 'Stacking Plan Matrix' : 'Ma trận Sơ đồ căn'}`;
            if (bLst) bLst.innerHTML = `<i class="fa-solid fa-list"></i> ${en ? 'Detailed List' : 'Danh sách sửa'}`;
            const leadSearch = document.getElementById('leadSearchInput');
            if (leadSearch) leadSearch.placeholder = en ? 'Search name, phone, unit code...' : 'Tìm tên, SĐT, mã căn...';
            setTxt('#tab-leads p.muted-text',
                'Lọc theo dự án, giai đoạn hoặc tìm nhanh khách hàng; xem thống kê hiệu suất theo đúng phạm vi vai trò.',
                'Filter by project or stage, search deals instantly, and monitor role-scoped pipeline analytics.');
            if (typeof renderInventorySummary === 'function') renderInventorySummary();
            if (typeof renderStackingPlan === 'function') renderStackingPlan();
        }

        function setStudioLang(lang) {
            studioLang = lang === 'en' ? 'en' : 'vi';
            applyStudioLang();
            if (document.getElementById('tab-leads')?.classList.contains('active')) renderLeads();
        }

        function esc(v) {
            return String(v || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
        }

        function switchTab(tab, btn) {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('#tab-brand, #tab-hero, #tab-layouts, #tab-pricing, #tab-news, #tab-leads').forEach(p => p.classList.remove('active'));
            if (btn) btn.classList.add('active');
            document.getElementById('tab-' + tab).classList.add('active');
            if (tab === 'leads') renderLeads();
        }

        function populateImagePicker() {
            const sel = document.getElementById('heroImgPicker');
            sel.innerHTML = '<option value="">Chọn nhanh ảnh mẫu...</option>' + window.ReMasterStore.IMAGE_LIBRARY.map(im =>
                `<option value="${esc(im.path)}">${esc(im.label)}</option>`
            ).join('');
        }

        function renderProjectSwitcher() {
            updateDeleteProjectButton();
            const list = window.ReMasterStore.listProjects();
            const q = (document.getElementById('projSearchInput').value || '').toLowerCase().trim();
            const filtered = q ? list.filter(p => (p.projectName + ' ' + p.slug + ' ' + p.targetDomain).toLowerCase().includes(q)) : list;

            document.getElementById('totalProjectsBadge').textContent = `${list.length} dự án đang hoạt động • Sẵn sàng 100+ dự án`;

            const dd = document.getElementById('projSelectDropdown');
            dd.innerHTML = list.map(p => `<option value="${esc(p.slug)}" ${p.slug === activeSlug ? 'selected' : ''}>${esc(p.projectName)} (${esc(p.targetDomain)})</option>`).join('');

            document.getElementById('projectPillsBar').innerHTML = filtered.slice(0, 12).map(p => {
                const theme = window.ReMasterStore.THEMES[p.themeKey] || window.ReMasterStore.THEMES['navy-gold'];
                return `<button type="button" class="proj-pill ${p.slug === activeSlug ? 'active' : ''}" data-rma-sel-proj="${esc(p.slug)}">
                    <span class="proj-dot" style="background:${theme.accent};"></span>
                    <span>${esc(p.projectName)}</span>
                </button>`;
            }).join('') + (filtered.length > 12 ? `<span class="muted-text" style="font-size:0.78rem;">+${filtered.length - 12} dự án khác (dùng ô tìm kiếm)</span>` : '');
        }

        function selectProject(slug) {
            activeSlug = slug;
            workingProj = window.ReMasterStore.getDraft(slug);
            bindAllFields();
            renderProjectSwitcher();
        }

        function renderPhotoPacksGrid() {
            const host = document.getElementById('photoPacksGrid');
            if (!host) return;
            const packs = window.ReMasterStore?.PHOTO_PACKS || [];
            const en = studioLang === 'en';
            host.innerHTML = packs.map(p => {
                const side1 = p.location || '';
                const side2 = (p.layouts && p.layouts[0]) || (p.gallery && p.gallery[0] && p.gallery[0].url) || '';
                const totalImgs = 2 + (p.layouts?.length || 0) + (p.gallery?.length || 0) + (p.news?.length || 0);
                return `
                    <div class="pack-card">
                        <div class="pack-collage">
                            <img src="${esc(resolveThumbSrc(p.hero))}" alt="${esc(p.name)}">
                            <div class="pack-collage-side">
                                <img src="${esc(resolveThumbSrc(side1))}" alt="">
                                <img src="${esc(resolveThumbSrc(side2))}" alt="">
                            </div>
                        </div>
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                            <strong style="font-size:0.84rem;line-height:1.25;">${esc(en ? p.nameEn : p.name)}</strong>
                            <span class="pill pill-live mono" style="font-size:0.68rem;flex-shrink:0;">${totalImgs} ảnh</span>
                        </div>
                        <p class="muted-text" style="font-size:0.75rem;margin:0;line-height:1.35;">${esc(en ? p.descEn : p.desc)}</p>
                        <div style="margin-top:auto;display:flex;gap:6px;padding-top:4px;">
                            <button type="button" class="btn btn-primary btn-xs" style="flex:1;" data-rma-pack="${esc(p.key)}"><i class="fa-solid fa-wand-magic-sparkles"></i> ${en ? 'Apply Pack' : 'Áp dụng trọn bộ'}</button>
                            <button type="button" class="btn btn-secondary btn-xs" data-rma-poster-img="${esc(p.hero)}" title="Tạo Poster + QR với ảnh bìa bộ này"><i class="fa-solid fa-qrcode"></i></button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function applyPhotoPackOneClick(packKey) {
            collectFieldsIntoWorking();
            const syncTheme = Boolean(document.getElementById('chkPackSyncTheme')?.checked);
            const applied = window.ReMasterStore.applyPhotoPack(workingProj, packKey, { applyTheme: syncTheme });
            if (!applied) return;
            bindAllFields();
            window.showToast(`Đã áp dụng trọn bộ "${applied.name}" cho Hero, Vị trí, Mặt bằng, Album & Tin tức! Bấm "Lưu & Xuất bản ra web" để cập nhật ngay.`);
        }

        function openPosterForCurrentProject(extraOpts) {
            collectFieldsIntoWorking();
            if (typeof window.openBestSellPosterStudio !== 'function') {
                window.showToast('Trình tạo Poster + QR đang khởi tạo...', 'warn');
                return;
            }
            const o = extraOpts || {};
            const p = workingProj || {};
            const firstPrice = (p.pricing || []).find(row => row.visible !== false && row.priceDisplay);
            const priceBadge = o.priceBadge || (firstPrice ? `CHỈ TỪ ${String(firstPrice.priceDisplay).toUpperCase()} • ƯU ĐÃI MỞ BÁN` : 'ƯU ĐÃI MỞ BÁN ĐỢT 1 • THANH TOÁN 20%');
            const themeMap = {
                'emerald-gold': 'midnight-emerald',
                'ocean-teal': 'navy-gold',
                'terracotta-sand': 'editorial-ivory',
                'obsidian-champagne': 'editorial-ivory'
            };
            const highlights = ((p.salesPolicy && p.salesPolicy.highlights) || []).slice(0, 3).join('\n')
                || 'Hỗ trợ lãi suất 0% trong 24 tháng\nPháp lý sổ hồng lâu dài minh bạch';
            const origin = window.location.origin;
            const qrUrl = o.qrUrl || `${origin}/${encodeURIComponent(p.slug || 'the-solaris-tower')}`;
            window.openBestSellPosterStudio({
                imageUrl: o.imageUrl || (p.hero && p.hero.coverImage) || 'assets/images/re_en_emerald_marina_hero.jpg',
                eyebrow: o.eyebrow || (p.hero && p.hero.eyebrow) || 'MỞ BÁN ĐỢT 1 • CHÍNH SÁCH ƯU ĐÃI',
                title: o.title || p.projectName || 'THE SOLARIS RESIDENCES',
                tagline: o.tagline || p.tagline || '',
                priceBadge,
                highlights,
                hotline: o.hotline || (p.contact && (p.contact.hotlineDisplay || p.contact.hotline)) || '0819 005 040',
                consultantName: o.consultantName || '',
                qrUrl,
                slug: p.slug || 'du-an-bds',
                projectId: serverProjectIds.get(p.slug) || null,
                industry: presetToIndustry(p.presetKey),
                theme: o.theme || themeMap[p.themeKey] || 'navy-gold',
                onSavedToLibrary: () => {
                    if (typeof loadShopMedia === 'function') loadShopMedia();
                    window.showToast('Đã lưu Poster + QR vào Kho ảnh cửa hàng!');
                }
            });
        }

        function renderSwatchesAndToggles() {
            renderPhotoPacksGrid();
            const themes = Object.values(window.ReMasterStore.THEMES);
            document.getElementById('themeSwatchGrid').innerHTML = themes.map(t => `
                <button type="button" class="swatch-card ${workingProj.themeKey === t.key ? 'active' : ''}" data-rma-theme="${t.key}">
                    <span class="swatch-pair"><span style="background:${t.primary};"></span><span style="background:${t.accent};"></span></span>
                    <div>
                        <strong style="font-size:0.83rem;display:block;color:var(--text-primary);">${esc(t.name)}</strong>
                        <span style="font-size:0.72rem;color:var(--text-secondary);" class="mono">${t.primary} / ${t.accent}</span>
                    </div>
                </button>
            `).join('');

            const sec = workingProj.sections || {};
            document.getElementById('sectionToggleGrid').innerHTML = window.ReMasterStore.SECTION_DEFS.map(d => `
                <label class="toggle-card">
                    <div>
                        <strong style="font-size:0.84rem;display:block;">${esc(d.label)}</strong>
                        <span style="font-size:0.75rem;color:var(--text-secondary);">${esc(d.desc)}</span>
                    </div>
                    <input type="checkbox" ${sec[d.key] !== false ? 'checked' : ''} data-rma-sec="${d.key}">
                </label>
            `).join('');
        }

        function renderConnectionsEditor() {
            const list = workingProj.location.connections || [];
            document.getElementById('connectionsList').innerHTML = list.map((c, idx) => `
                <div style="display:flex;gap:8px;align-items:center;">
                    <input type="text" class="input" style="max-width:110px;" value="${esc(c.time)}" placeholder="05 phút" data-rma-arr="conn" data-rma-idx="${idx}" data-rma-f="time">
                    <input type="text" class="input" style="flex:1;" value="${esc(c.place)}" placeholder="Địa điểm kết nối" data-rma-arr="conn" data-rma-idx="${idx}" data-rma-f="place">
                    <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm="conn" data-rma-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
                </div>
            `).join('');
        }

        function addConnectionRow() {
            workingProj.location.connections.push({ time: '10 phút', place: 'Tiện ích / trục giao thông mới' });
            renderConnectionsEditor();
        }

        function renderFactsEditor() {
            const list = workingProj.quickFacts || [];
            document.getElementById('factsEditorList').innerHTML = list.map((f, idx) => `
                <div style="display:flex;gap:8px;align-items:center;">
                    <input type="text" class="input" style="max-width:160px;" value="${esc(f.label)}" placeholder="Nhãn" data-rma-arr="facts" data-rma-idx="${idx}" data-rma-f="label">
                    <input type="text" class="input" style="flex:1;" value="${esc(f.value)}" placeholder="Giá trị" data-rma-arr="facts" data-rma-idx="${idx}" data-rma-f="value">
                    <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm="facts" data-rma-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
                </div>
            `).join('');
        }

        function addFactRow() {
            workingProj.quickFacts.push({ label: 'Thông số mới', value: 'Nhập giá trị...' });
            renderFactsEditor();
        }

        function renderLayoutsEditor() {
            const list = workingProj.layouts || [];
            document.getElementById('layoutsEditorList').innerHTML = list.map((l, idx) => `
                <div class="item-box">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <strong>Tab Mặt bằng #${idx + 1}: ${esc(l.label)}</strong>
                        <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm="layouts" data-rma-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                    <div class="grid-2">
                        <div>
                            <label class="field-label">Tên tab (VD: Căn hộ 2PN / Phân khu A)</label>
                            <input type="text" class="input" value="${esc(l.label)}" data-rma-arr="layouts" data-rma-idx="${idx}" data-rma-f="label">
                        </div>
                        <div>
                            <label class="field-label">Tiêu đề layout</label>
                            <input type="text" class="input" value="${esc(l.title)}" data-rma-arr="layouts" data-rma-idx="${idx}" data-rma-f="title">
                        </div>
                    </div>
                    <div class="grid-2">
                        <div>
                            <label class="field-label">Thông số diện tích &amp; kết cấu</label>
                            <input type="text" class="input" value="${esc(l.specs)}" data-rma-arr="layouts" data-rma-idx="${idx}" data-rma-f="specs">
                        </div>
                        <div>
                            <label class="field-label">Ảnh mặt bằng / nội thất căn mẫu</label>
                            <div class="media-field-row">
                                <img class="media-thumb-sm" src="${esc(resolveThumbSrc(l.image))}" alt="${esc(l.label)}">
                                <input type="text" class="input" style="flex:1;min-width:140px;" value="${esc(l.image)}" data-rma-arr="layouts" data-rma-idx="${idx}" data-rma-f="image" data-rma-prev-thumb="1">
                                <button type="button" class="btn btn-secondary btn-xs" data-rma-mp-idx="layout" data-rma-idx="${idx}"><i class="fa-solid fa-images"></i> Chọn ảnh</button>
                            </div>
                        </div>
                    </div>
                    <div>
                        <label class="field-label">Mô tả thiết kế</label>
                        <textarea class="textarea" rows="2" data-rma-arr="layouts" data-rma-idx="${idx}" data-rma-f="desc">${esc(l.desc)}</textarea>
                    </div>
                </div>
            `).join('');
        }

        function addLayoutRow() {
            workingProj.layouts.push({
                key: 'ly-' + Date.now(),
                label: 'Loại sản phẩm mới',
                title: 'Thiết kế tối ưu công năng & ánh sáng tự nhiên',
                specs: 'Diện tích: 85 m² • 2PN – 2WC',
                desc: 'Mô tả điểm mạnh layout căn hộ/nhà phố.',
                image: 'assets/images/tpl_re_7_hero.jpg'
            });
            renderLayoutsEditor();
        }

        function renderUtilsEditor() {
            const list = workingProj.utilityGroups || [];
            document.getElementById('utilsEditorList').innerHTML = list.map((g, idx) => `
                <div class="item-box">
                    <div style="display:flex;gap:8px;align-items:center;">
                        <input type="text" class="input" style="flex:1;" value="${esc(g.label)}" placeholder="Tên nhóm tiện ích" data-rma-arr="utils" data-rma-idx="${idx}" data-rma-f="label">
                        <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm="utils" data-rma-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                    <textarea class="textarea" rows="4" placeholder="Mỗi dòng 1 tiện ích" data-rma-arr="utils" data-rma-idx="${idx}" data-rma-f="items">${esc((g.items || []).join('\n'))}</textarea>
                </div>
            `).join('');
        }

        function addUtilGroup() {
            workingProj.utilityGroups.push({ key: 'u-' + Date.now(), label: 'Nhóm tiện ích mới', items: ['Tiện ích 1', 'Tiện ích 2'] });
            renderUtilsEditor();
        }

        function syncCompletionPctUi(val) {
            const pct = Math.max(0, Math.min(100, parseInt(val, 10) || 0));
            workingProj.completionPercent = pct;
            const inp = document.getElementById('fCompletionPct');
            const lbl = document.getElementById('lblCompletionPct');
            const bar = document.getElementById('barCompletionPct');
            if (inp && Number(inp.value) !== pct) inp.value = pct;
            if (lbl) lbl.textContent = pct + '%';
            if (bar) bar.style.width = pct + '%';
        }

        function renderLegalEditor() {
            const list = workingProj.legalProgress || [];
            document.getElementById('legalEditorList').innerHTML = list.map((lp, idx) => `
                <div class="item-box">
                    <div style="display:flex;gap:8px;align-items:center;">
                        <input type="text" class="input" style="max-width:140px;" value="${esc(lp.time)}" placeholder="Thời điểm" data-rma-arr="legal" data-rma-idx="${idx}" data-rma-f="time">
                        <input type="text" class="input" style="flex:1;" value="${esc(lp.stage)}" placeholder="Tên giai đoạn / pháp lý" data-rma-arr="legal" data-rma-idx="${idx}" data-rma-f="stage">
                        <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm="legal" data-rma-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                    <textarea class="textarea" rows="2" data-rma-arr="legal" data-rma-idx="${idx}" data-rma-f="detail">${esc(lp.detail)}</textarea>
                    <div>
                        <label class="field-label">Ảnh công trường / hồ sơ pháp lý minh họa (tùy chọn)</label>
                        <div class="media-field-row">
                            ${lp.image ? `<img class="media-thumb-sm" src="${esc(resolveThumbSrc(lp.image))}" alt="${esc(lp.stage)}">` : ''}
                            <input type="text" class="input" style="flex:1;min-width:120px;" value="${esc(lp.image || '')}" placeholder="assets/images/re_pro_construction_progress.jpg" data-rma-arr="legal" data-rma-idx="${idx}" data-rma-f="image">
                            <button type="button" class="btn btn-secondary btn-xs" data-rma-mp-idx="legal" data-rma-idx="${idx}"><i class="fa-solid fa-images"></i> Chọn ảnh</button>
                        </div>
                    </div>
                </div>
            `).join('');
        }

        function addLegalRow() {
            workingProj.legalProgress.push({ stage: 'Cập nhật tiến độ công trường', time: 'Quý I/2027', detail: 'Mô tả chi tiết hồ sơ pháp lý hoặc tiến độ thi công thực tế.', image: 'assets/images/re_pro_construction_progress.jpg' });
            renderLegalEditor();
        }

        function renderInventorySummary() {
            const box = document.getElementById('inventorySummaryStrip');
            if (!box) return;
            const en = studioLang === 'en';
            const list = workingProj.pricing || [];
            const total = list.length;
            const openCnt = list.filter(p => p.status === 'Đang mở bán').length;
            const lockCnt = list.filter(p => p.status === 'Giữ chỗ ưu tiên' || p.status === 'Quỹ căn ngoại giao').length;
            const soldCnt = list.filter(p => p.status === 'Đã bán').length;
            const absorption = total ? Math.round(((soldCnt + lockCnt) / total) * 100) : 0;
            box.innerHTML = `
                <div class="inv-kpi-card">
                    <div class="muted-text" style="font-size:0.74rem;">${en ? 'Total Units' : 'Tổng giỏ hàng'}</div>
                    <div style="font-size:1.25rem;font-weight:800;">${total}</div>
                </div>
                <div class="inv-kpi-card" style="border-color:#86efac;background:#f0fdf4;">
                    <div class="muted-text" style="font-size:0.74rem;color:#065f46;">${en ? 'Available' : 'Đang mở bán'}</div>
                    <div style="font-size:1.25rem;font-weight:800;color:#059669;">${openCnt}</div>
                </div>
                <div class="inv-kpi-card" style="border-color:#fde68a;background:#fffbeb;">
                    <div class="muted-text" style="font-size:0.74rem;color:#92400e;">${en ? 'Reserved / VIP' : 'Giữ chỗ / Ngoại giao'}</div>
                    <div style="font-size:1.25rem;font-weight:800;color:#d97706;">${lockCnt}</div>
                </div>
                <div class="inv-kpi-card" style="border-color:#fecaca;background:#fef2f2;">
                    <div class="muted-text" style="font-size:0.74rem;color:#991b1b;">${en ? 'Sold' : 'Đã bán'}</div>
                    <div style="font-size:1.25rem;font-weight:800;color:#dc2626;">${soldCnt}</div>
                </div>
                <div class="inv-kpi-card">
                    <div class="muted-text" style="font-size:0.74rem;">${en ? 'Absorption Rate' : 'Tỷ lệ hấp thụ'}</div>
                    <div style="font-size:1.25rem;font-weight:800;color:#2563eb;">${absorption}%</div>
                </div>
            `;
        }

        function setPricingQuickStatus(idx, nextStatus) {
            if (!workingProj.pricing[idx]) return;
            workingProj.pricing[idx].status = nextStatus;
            renderPricingEditor();
            window.showToast(`Đã chuyển trạng thái căn #${workingProj.pricing[idx].id} → ${nextStatus}.`);
        }

        function downloadPricingCsvTemplate() {
            const sample = [
                'id,group,name,unitCode,direction,area,structure,priceDisplay,priceBillion,status,policy',
                'A-1208,Tháp A — Ven sông,Căn hộ 2PN View sông,A-12.08,Đông Nam,78 m²,2PN – 2WC,4,95 tỷ,4.95,Đang mở bán,Chiết khấu 6% thanh toán sớm',
                'B-1805,Tháp B — Công viên,Căn hộ 3PN Góc Panorama,B-18.05,Đông Bắc,112 m²,3PN – 2WC,7,80 tỷ,7.8,Giữ chỗ ưu tiên,Tặng gói nội thất 150 triệu'
            ].join('\n');
            const blob = new Blob(['\uFEFF' + sample], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `mau-gio-hang-${workingProj.slug || 'bds'}.csv`;
            link.click();
            URL.revokeObjectURL(link.href);
        }

        function exportPricingCsv() {
            const rows = workingProj.pricing || [];
            const header = ['id', 'group', 'name', 'unitCode', 'direction', 'area', 'structure', 'priceDisplay', 'priceBillion', 'status', 'policy'];
            const cell = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
            const lines = [header.join(',')].concat(rows.map(r => header.map(k => cell(r[k])).join(',')));
            const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `bang-hang-${workingProj.slug || 'bds'}.csv`;
            link.click();
            URL.revokeObjectURL(link.href);
        }

        function parseCsvLine(line) {
            const out = [];
            let cur = '';
            let inQuotes = false;
            for (let i = 0; i < line.length; i++) {
                const ch = line[i];
                if (ch === '"') {
                    if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
                    else inQuotes = !inQuotes;
                } else if (ch === ',' && !inQuotes) {
                    out.push(cur.trim());
                    cur = '';
                } else {
                    cur += ch;
                }
            }
            out.push(cur.trim());
            return out;
        }

        async function importPricingCsv(event) {
            const file = event.target.files?.[0];
            if (!file) return;
            try {
                const text = (await file.text()).replace(/^\uFEFF/, '');
                const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
                if (lines.length < 2) throw new Error('Tệp CSV cần có dòng tiêu đề và ít nhất 1 dòng sản phẩm.');
                const headers = parseCsvLine(lines[0]).map(h => h.toLowerCase());
                const col = (arr, name, fallbackIdx) => {
                    const i = headers.indexOf(name.toLowerCase());
                    return i >= 0 ? (arr[i] || '') : (arr[fallbackIdx] || '');
                };
                const imported = [];
                for (let r = 1; r < lines.length; r++) {
                    const cols = parseCsvLine(lines[r]);
                    const name = col(cols, 'name', 2);
                    if (!name) continue;
                    const priceBillion = parseFloat(String(col(cols, 'priceBillion', 8)).replace(',', '.')) || 4.5;
                    imported.push({
                        id: col(cols, 'id', 0) || ('U-' + (Date.now() % 10000 + r)),
                        group: col(cols, 'group', 1) || 'Đợt mở bán mới',
                        name,
                        unitCode: col(cols, 'unitCode', 3),
                        direction: col(cols, 'direction', 4),
                        area: col(cols, 'area', 5) || '75 m²',
                        structure: col(cols, 'structure', 6) || '2PN – 2WC',
                        priceDisplay: col(cols, 'priceDisplay', 7) || (priceBillion.toFixed(1).replace('.', ',') + ' tỷ'),
                        priceBillion,
                        status: col(cols, 'status', 9) || 'Đang mở bán',
                        policy: col(cols, 'policy', 10) || 'Hỗ trợ lãi suất 0% trong 24 tháng',
                        visible: true
                    });
                }
                if (!imported.length) throw new Error('Không đọc được dòng căn hợp lệ nào từ CSV.');
                workingProj.pricing = [...(workingProj.pricing || []), ...imported];
                renderPricingEditor();
                updateKpis();
                window.showToast(`Đã nhập ${imported.length} căn từ CSV vào giỏ hàng! Bấm Lưu nháp để đồng bộ máy chủ.`);
            } catch (err) {
                window.showToast(err.message, 'warn');
            } finally {
                event.target.value = '';
            }
        }

        let pricingViewMode = 'matrix';

        function setPricingViewMode(mode) {
            pricingViewMode = mode === 'list' ? 'list' : 'matrix';
            const bM = document.getElementById('btnViewMatrix');
            const bL = document.getElementById('btnViewList');
            if (bM) bM.className = 'btn btn-sm ' + (pricingViewMode === 'matrix' ? 'btn-primary' : 'btn-secondary');
            if (bL) bL.className = 'btn btn-sm ' + (pricingViewMode === 'list' ? 'btn-primary' : 'btn-secondary');
            renderStackingPlan();
            const listEl = document.getElementById('pricingEditorList');
            if (listEl) listEl.style.display = pricingViewMode === 'list' ? 'flex' : 'none';
        }

        function renderStackingPlan() {
            const box = document.getElementById('stackingPlanView');
            if (!box) return;
            if (pricingViewMode !== 'matrix') {
                box.style.display = 'none';
                return;
            }
            box.style.display = 'block';
            const list = workingProj.pricing || [];
            if (!list.length) {
                box.innerHTML = '<div class="card-subtle" style="padding:14px;">Chưa có sản phẩm trong giỏ hàng. Hãy bấm Thêm sản phẩm hoặc Nhập CSV.</div>';
                return;
            }
            const byTower = new Map();
            list.forEach((p, idx) => {
                const tower = p.group || 'Phân khu chung';
                if (!byTower.has(tower)) byTower.set(tower, []);
                byTower.get(tower).push({ p, idx });
            });
            const tileClass = (st) => {
                if (st === 'Đã bán') return 'st-sold';
                if (st === 'Giữ chỗ ưu tiên' || st === 'Quỹ căn ngoại giao') return 'st-lock';
                return 'st-open';
            };
            const en = studioLang === 'en';
            const legend = `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;padding:8px 12px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;font-size:0.78rem;">
                    <strong><i class="fa-solid fa-table-cells-large" style="color:#2563eb;margin-right:6px;"></i>${en ? 'Interactive Stacking Plan by Tower / Zone (1-Click Lock)' : 'Sơ đồ Ma trận Giỏ hàng theo Tháp / Phân khu (Lock căn 1 chạm)'}</strong>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                        <span style="color:#065f46;font-weight:700;">● ${en ? 'Available' : 'Đang mở bán'}</span>
                        <span style="color:#92400e;font-weight:700;">● ${en ? 'Reserved / VIP' : 'Giữ chỗ / Ngoại giao'}</span>
                        <span style="color:#991b1b;font-weight:700;">● ${en ? 'Sold' : 'Đã bán'}</span>
                    </div>
                </div>
            `;
            const towersHtml = Array.from(byTower.entries()).map(([tower, entries]) => `
                <div class="stack-tower-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                        <strong style="font-size:0.9rem;"><i class="fa-solid fa-building" style="color:#2563eb;margin-right:6px;"></i>${esc(tower)}</strong>
                        <span class="muted-text" style="font-size:0.76rem;">${entries.length} sản phẩm</span>
                    </div>
                    <div class="stack-grid">
                        ${entries.map(({ p, idx }) => `
                            <div class="stack-tile ${tileClass(p.status)}">
                                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                                    <strong class="mono" style="font-size:0.86rem;">${esc(p.unitCode || p.id)}</strong>
                                    <span style="font-size:0.7rem;font-weight:800;">${esc(p.priceDisplay)}</span>
                                </div>
                                <div style="font-size:0.78rem;font-weight:700;line-height:1.25;">${esc(p.name)}</div>
                                <div style="font-size:0.72rem;opacity:0.86;">${esc(p.area)}${p.direction ? ' • ' + esc(p.direction) : ''}</div>
                                <div style="display:flex;gap:4px;margin-top:auto;padding-top:6px;flex-wrap:wrap;">
                                    <button type="button" class="inv-st-btn ${p.status === 'Đang mở bán' ? 'active-open' : ''}" data-rma-pstat="Đang mở bán" data-rma-idx="${idx}">Mở</button>
                                    <button type="button" class="inv-st-btn ${p.status === 'Giữ chỗ ưu tiên' ? 'active-lock' : ''}" data-rma-pstat="Giữ chỗ ưu tiên" data-rma-idx="${idx}">Lock</button>
                                    <button type="button" class="inv-st-btn ${p.status === 'Đã bán' ? 'active-sold' : ''}" data-rma-pstat="Đã bán" data-rma-idx="${idx}">Bán</button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('');
            box.innerHTML = legend + towersHtml;
        }

        function renderPricingEditor() {
            const list = workingProj.pricing || [];
            const statuses = ['Đang mở bán', 'Giữ chỗ ưu tiên', 'Quỹ căn ngoại giao', 'Đã bán'];
            renderInventorySummary();
            renderStackingPlan();
            const listEl = document.getElementById('pricingEditorList');
            if (listEl) listEl.style.display = pricingViewMode === 'list' ? 'flex' : 'none';
            listEl.innerHTML = list.map((p, idx) => `
                <div class="item-box">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                        <div>
                            <span class="pill pill-proto mono">${esc(p.unitCode || p.id)}</span>
                            <strong style="margin-left:6px;">${esc(p.name)}</strong>
                            ${p.direction ? `<span class="muted-text" style="font-size:0.76rem;margin-left:6px;">• Hướng ${esc(p.direction)}</span>` : ''}
                        </div>
                        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                            <div class="inv-status-btns" aria-label="Đổi trạng thái nhanh">
                                <button type="button" class="inv-st-btn ${p.status === 'Đang mở bán' ? 'active-open' : ''}" data-rma-pstat="Đang mở bán" data-rma-idx="${idx}">Mở bán</button>
                                <button type="button" class="inv-st-btn ${p.status === 'Giữ chỗ ưu tiên' ? 'active-lock' : ''}" data-rma-pstat="Giữ chỗ ưu tiên" data-rma-idx="${idx}">Giữ chỗ</button>
                                <button type="button" class="inv-st-btn ${p.status === 'Đã bán' ? 'active-sold' : ''}" data-rma-pstat="Đã bán" data-rma-idx="${idx}">Đã bán</button>
                            </div>
                            <label style="font-size:0.78rem;display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
                                <input type="checkbox" ${p.visible !== false ? 'checked' : ''} data-rma-pvis="${idx}"> Hiển thị
                            </label>
                            <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm="pricing" data-rma-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                    <div class="grid-4">
                        <div>
                            <label class="field-label">Mã căn (Unit Code)</label>
                            <input type="text" class="input mono" value="${esc(p.unitCode || p.id)}" placeholder="VD: A-12.08" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="unitCode">
                        </div>
                        <div>
                            <label class="field-label">Phân khu / Tháp / Block</label>
                            <input type="text" class="input" value="${esc(p.group)}" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="group">
                        </div>
                        <div>
                            <label class="field-label">Loại sản phẩm</label>
                            <input type="text" class="input" value="${esc(p.name)}" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="name">
                        </div>
                        <div>
                            <label class="field-label">Hướng ban công / Cửa</label>
                            <input type="text" class="input" value="${esc(p.direction || '')}" placeholder="VD: Đông Nam" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="direction">
                        </div>
                    </div>
                    <div class="grid-4">
                        <div>
                            <label class="field-label">Diện tích</label>
                            <input type="text" class="input" value="${esc(p.area)}" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="area">
                        </div>
                        <div>
                            <label class="field-label">Kết cấu</label>
                            <input type="text" class="input" value="${esc(p.structure)}" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="structure">
                        </div>
                        <div>
                            <label class="field-label">Khung giá hiển thị</label>
                            <input type="text" class="input" value="${esc(p.priceDisplay)}" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="priceDisplay">
                        </div>
                        <div>
                            <label class="field-label">Giá số máy tính vay (tỷ)</label>
                            <input type="number" step="0.1" class="input" value="${Number(p.priceBillion || 4.5)}" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="priceBillion">
                        </div>
                    </div>
                    <div class="grid-2">
                        <div>
                            <label class="field-label">Trạng thái mở bán</label>
                            <select class="select" data-rma-pstatus-sel="${idx}">
                                ${statuses.map(st => `<option value="${st}" ${p.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                            </select>
                        </div>
                        <div>
                            <label class="field-label">Chính sách ưu đãi</label>
                            <input type="text" class="input" value="${esc(p.policy)}" data-rma-arr="pricing" data-rma-idx="${idx}" data-rma-f="policy">
                        </div>
                    </div>
                </div>
            `).join('');
        }

        function addPricingRow() {
            const idx = (workingProj.pricing || []).length + 1;
            workingProj.pricing.push({
                id: 'SP-0' + idx,
                group: 'Phân khu mới',
                name: 'Sản phẩm mới #' + idx,
                area: '75 m²',
                structure: '2PN • 2WC',
                priceDisplay: '4,2 – 4,8 tỷ',
                priceBillion: 4.5,
                status: 'Đang mở bán',
                policy: 'Thanh toán giãn • Hỗ trợ lãi suất 0%',
                visible: true
            });
            renderPricingEditor();
            updateKpis();
        }

        function renderNewsEditor() {
            const list = workingProj.news || [];
            document.getElementById('newsEditorList').innerHTML = list.length ? list.map((n, idx) => `
                <div class="item-box">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <strong>Bài viết #${idx + 1}</strong>
                        <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm="news" data-rma-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                    <div class="grid-3">
                        <div style="grid-column:span 2;">
                            <label class="field-label">Tiêu đề bài viết</label>
                            <input type="text" class="input" value="${esc(n.title)}" data-rma-arr="news" data-rma-idx="${idx}" data-rma-f="title">
                        </div>
                        <div>
                            <label class="field-label">Ngày đăng</label>
                            <input type="text" class="input" value="${esc(n.date)}" data-rma-arr="news" data-rma-idx="${idx}" data-rma-f="date">
                        </div>
                    </div>
                    <div class="grid-2">
                        <div>
                            <label class="field-label">Tóm tắt ngắn</label>
                            <input type="text" class="input" value="${esc(n.summary)}" data-rma-arr="news" data-rma-idx="${idx}" data-rma-f="summary">
                        </div>
                        <div>
                            <label class="field-label">Ảnh bìa bài viết</label>
                            <div class="media-field-row">
                                <img class="media-thumb-sm" src="${esc(resolveThumbSrc(n.image))}" alt="${esc(n.title)}">
                                <input type="text" class="input" style="flex:1;min-width:140px;" value="${esc(n.image)}" data-rma-arr="news" data-rma-idx="${idx}" data-rma-f="image" data-rma-prev-thumb="1">
                                <button type="button" class="btn btn-secondary btn-xs" data-rma-mp-idx="news" data-rma-idx="${idx}"><i class="fa-solid fa-images"></i> Chọn ảnh</button>
                            </div>
                        </div>
                    </div>
                    <div>
                        <label class="field-label">Nội dung đầy đủ (hiện khi khách bấm đọc chi tiết)</label>
                        <textarea class="textarea" rows="3" data-rma-arr="news" data-rma-idx="${idx}" data-rma-f="content">${esc(n.content || '')}</textarea>
                    </div>
                </div>
            `).join('') : '<div class="muted-text">Dự án này chưa có bài viết (khối Tin tức sẽ tự ẩn trên trang public cho tới khi bạn thêm bài).</div>';
        }

        function renderGalleryEditor() {
            const box = document.getElementById('galleryEditorGrid');
            if (!box) return;
            const list = Array.isArray(workingProj.gallery) ? workingProj.gallery : [];
            if (!list.length) {
                box.innerHTML = `<div style="grid-column:1/-1;padding:12px;border:1px dashed var(--border-color);border-radius:10px;font-size:0.82rem;color:var(--text-secondary);">Chưa chọn ảnh riêng cho Album (trang Public sẽ tự tổng hợp ảnh từ Hero, Vị trí, Mặt bằng &amp; Tin tức). Bấm <strong>+ Thêm ảnh vào Album</strong> để tự chọn bộ ảnh nổi bật nhất.</div>`;
                return;
            }
            box.innerHTML = list.map((g, idx) => `
                <div class="item-box" style="padding:10px;">
                    <img src="${esc(resolveThumbSrc(g.url))}" alt="${esc(g.caption)}" style="width:100%;height:110px;object-fit:cover;border-radius:8px;">
                    <input type="text" class="input" value="${esc(g.caption || '')}" placeholder="Chú thích ảnh..." data-rma-arr="gallery" data-rma-idx="${idx}" data-rma-f="caption">
                    <div style="display:flex;gap:6px;">
                        <button type="button" class="btn btn-secondary btn-xs" style="flex:1;" data-rma-mp-idx="gallery" data-rma-idx="${idx}"><i class="fa-solid fa-images"></i> Đổi ảnh</button>
                        <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm="gallery" data-rma-idx="${idx}"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            `).join('');
        }

        function addNewsRow() {
            workingProj.news.unshift({
                title: 'Cập nhật tiến độ & chính sách ưu đãi tháng này',
                date: '20/11/2026',
                image: 'assets/images/re_pro_sales_gallery.jpg',
                summary: 'Tóm tắt nhanh thông tin mới nhất dành cho khách hàng quan tâm dự án.',
                content: 'Nội dung chi tiết bài viết dự án hiển thị đầy đủ trong hộp thoại đọc nhanh khi khách bấm vào thẻ tin tức.'
            });
            renderNewsEditor();
        }

        let propertyJourney = null;
        function updateKpis() {
            propertyJourney?.refresh();
            const pm = window.ReMasterStore.PRESET_META[workingProj.presetKey] || window.ReMasterStore.PRESET_META.condo;
            document.getElementById('kpiPreset').textContent = pm.label;
            document.getElementById('kpiSlug').textContent = workingProj.targetDomain;
            const enabledCount = window.ReMasterStore.SECTION_DEFS.filter(d => workingProj.sections[d.key] !== false).length;
            document.getElementById('kpiBlocks').textContent = `${enabledCount} / 10`;
            document.getElementById('kpiPricing').textContent = (workingProj.pricing || []).filter(p => p.visible !== false).length;

            document.getElementById('kpiLeads').textContent = '—';
            document.getElementById('kpiLeadsSub').textContent = 'Xem dữ liệu thật trong Hộp khách quan tâm';
            document.getElementById('leadsTabCount').textContent = '—';
            const strip = document.getElementById('publishStatusStrip');
            const stickyBar = document.getElementById('studioStickySaveBar');
            const stickyName = document.getElementById('stickyProjName');
            const stickyHint = document.getElementById('stickyAuthHint');
            const meta = serverProjectMeta.get(workingProj.slug);
            const demoUrl = `demos/re-master/index.html?project=${encodeURIComponent(workingProj.slug)}`;
            const addrMode = ['subdirectory', 'subdomain', 'custom_domain'].includes(workingProj.publishAddressMode)
                ? workingProj.publishAddressMode
                : 'subdirectory';
            const subLabel = String(workingProj.publishSubdomain || meta?.publishSubdomain || workingProj.slug || 'du-an')
                .trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '') || workingProj.slug;
            const isLocalHost = ['127.0.0.1', 'localhost'].includes(location.hostname) || location.hostname.endsWith('.localhost');
            const localSubUrl = isLocalHost ? `http://${subLabel}.localhost${location.port ? ':' + location.port : ''}/` : `https://${subLabel}.bestsell.vn/`;
            const cleanUrl = (studioSignedIn && meta?.publishedAt)
                ? (addrMode === 'subdomain' && meta?.activeSubdomain ? localSubUrl
                    : addrMode === 'custom_domain' && meta?.activeCustomDomain ? `https://${meta.activeCustomDomain}/`
                    : '/' + encodeURIComponent(workingProj.slug))
                : demoUrl;
            const subdirUrl = (studioSignedIn && meta?.publishedAt) ? '/' + encodeURIComponent(workingProj.slug) : demoUrl;
            const previewBtnEl = document.getElementById('btnPreviewSite');
            if (previewBtnEl) previewBtnEl.href = cleanUrl;
            const modalAuthNotice = document.getElementById('createModalAuthNotice');
            if (modalAuthNotice) modalAuthNotice.style.display = studioSignedIn ? 'none' : 'flex';
            if (stickyBar) stickyBar.style.display = studioSignedIn ? 'flex' : 'none';
            if (stickyName) stickyName.textContent = workingProj.projectName || 'Dự án BĐS';
            if (stickyHint) stickyHint.textContent = !studioSignedIn
                ? '• Chưa đăng nhập (đăng nhập ở thanh vàng phía trên để mở khóa Lưu)'
                : (isStudioManager() ? '• Sẵn sàng lưu & xuất bản mọi Tab (1–5)' : '• Chế độ Sale (chỉ xem)');
            strip.classList.toggle('guest-warn', !studioSignedIn);
            if (!studioSignedIn) {
                strip.innerHTML = `
                    <div style="flex:1;min-width:260px;">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        <strong>Chế độ xem mẫu (chưa đăng nhập).</strong> Các nút <strong>Lưu nháp</strong> &amp; <strong>Lưu &amp; Xuất bản ra web</strong> đang bị khóa — hãy đăng nhập bên dưới để mở khóa (không mất dữ liệu vừa gõ):
                    </div>
                    <form data-rma-sub="inline-login" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                        <input type="email" id="inlineStudioEmail" class="input" style="width:215px;padding:6px 10px;font-size:0.8rem;" required autocomplete="username" aria-label="Email đăng nhập" placeholder="Email chủ sàn BĐS">
                        <input type="password" id="inlineStudioPwd" autocomplete="current-password" aria-label="Mật khẩu đăng nhập" class="input" style="width:170px;padding:6px 10px;font-size:0.8rem;" required placeholder="Mật khẩu">
                        <button type="submit" id="btnInlineStudioLogin" class="btn btn-primary btn-xs"><i class="fa-solid fa-unlock-keyhole"></i> Đăng nhập mở khóa Lưu</button>
                    </form>
                `;
                return;
            }
            if (!isStudioManager()) {
                strip.innerHTML = `<div><i class="fa-solid fa-user-shield"></i> <strong>Chế độ Chuyên viên Sale (${esc(studioUser?.name || 'Sale')})</strong> • Chỉ xem và xử lý các Deal được phân công trong <strong>Tab 6. Khách quan tâm</strong>. Quyền chỉnh sửa dự án và tên miền thuộc Chủ shop.</div>`;
                return;
            }
            const previewUrl = `${demoUrl}&preview=1`;
            const extraSubLink = (meta?.publishedAt && addrMode === 'subdomain' && meta?.activeSubdomain)
                ? `<a href="${esc(subdirUrl)}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;color:#065f46;">Mở dạng thư mục (/${esc(workingProj.slug)})</a>`
                : '';
            const primaryLabel = !meta?.publishedAt
                ? 'Xem mẫu cục bộ'
                : addrMode === 'subdomain' && meta?.activeSubdomain
                    ? (isLocalHost ? `Mở Subdomain local (${subLabel}.localhost)` : `Mở Subdomain (${meta.activeSubdomain})`)
                    : addrMode === 'custom_domain' && meta?.activeCustomDomain
                        ? `Mở tên miền riêng (${meta.activeCustomDomain})`
                        : `Mở trang công khai (/${workingProj.slug})`;
            document.getElementById('publishStatusStrip').innerHTML = `
                <div><i class="fa-solid fa-circle-check"></i> <strong>${esc(workingProj.projectName)}</strong> (${esc(workingProj.targetDomain)}) • Xuất bản gần nhất: ${esc(meta?.publishedAt || 'Chưa xuất bản trên máy chủ')} • Hotline/Zalo: <strong>${esc(workingProj.contact.hotlineDisplay)}</strong></div>
                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                    <a href="${previewUrl}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;color:#065f46;">Xem trước bản nháp →</a>
                    <a href="${esc(cleanUrl)}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;color:#065f46;">${esc(primaryLabel)}</a>
                    ${extraSubLink}
                </div>
            `;
            syncPublishAddressUi();
        }

        function getSelectedPublishAddressMode() {
            const checked = document.querySelector('input[name="publishAddressMode"]:checked');
            return checked && ['subdirectory', 'subdomain', 'custom_domain'].includes(checked.value)
                ? checked.value
                : 'subdirectory';
        }

        function syncPublishAddressUi(updateTargetInput = false) {
            const mode = getSelectedPublishAddressMode();
            const slug = workingProj.slug || 'du-an';
            const subInput = document.getElementById('fPublishSubdomain');
            const subRow = document.getElementById('publishSubdomainRow');
            const customRow = document.getElementById('publishCustomDomainRow');
            const previewBox = document.getElementById('publishAddressPreview');
            const domainInput = document.getElementById('fDomain');
            const customInput = document.getElementById('fSecondaryDomain');
            const meta = serverProjectMeta.get(workingProj.slug);

            document.querySelectorAll('[data-addr-card]').forEach(card => {
                card.classList.toggle('active', card.dataset.addrCard === mode);
            });
            if (subRow) subRow.style.display = mode === 'subdomain' ? 'block' : 'none';
            if (customRow) customRow.style.display = mode === 'custom_domain' ? 'block' : 'none';

            const subRaw = (subInput?.value || workingProj.publishSubdomain || slug)
                .trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.(?:bestsell\.vn|localhost)$/, '').replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '') || slug;
            const customRaw = (customInput?.value || workingProj.secondaryDomain || '')
                .trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');
            const isLocalHost = ['127.0.0.1', 'localhost'].includes(location.hostname) || location.hostname.endsWith('.localhost');
            const localSubUrl = `http://${subRaw}.localhost${location.port ? ':' + location.port : ''}/`;

            if (updateTargetInput && domainInput) {
                if (mode === 'subdirectory') domainInput.value = 'bestsell.vn/' + slug;
                else if (mode === 'subdomain') domainInput.value = subRaw + '.bestsell.vn';
                else domainInput.value = customRaw || (slug + '.vn');
            }

            if (!previewBox) return;
            if (mode === 'subdirectory') {
                const liveLink = meta?.publishedAt
                    ? ` <a href="/${encodeURIComponent(slug)}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;color:#1d4ed8;">Mở ngay ↗</a>`
                    : ' <span class="muted-text">(bấm Xuất bản để kích hoạt)</span>';
                previewBox.innerHTML = `
                    <div><strong>Option 1 · Thư mục con (Subdirectory):</strong> <code class="mono">https://bestsell.vn/${esc(slug)}</code></div>
                    <div class="muted-text">Thử trên máy local: <code class="mono">${esc(location.origin)}/${esc(slug)}</code>${liveLink}</div>
                `;
            } else if (mode === 'subdomain') {
                const subLive = meta?.publishedAt && meta?.activeSubdomain === (subRaw + '.bestsell.vn');
                const tryHtml = subLive
                    ? (isLocalHost
                        ? `<a href="${esc(localSubUrl)}" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;color:#1d4ed8;">Mở Subdomain local (${esc(localSubUrl)}) ↗</a>`
                        : `<a href="https://${esc(subRaw)}.bestsell.vn/" target="_blank" rel="noopener" style="font-weight:700;text-decoration:underline;color:#1d4ed8;">Mở https://${esc(subRaw)}.bestsell.vn/ ↗</a>`)
                    : '<span class="muted-text">Bấm "Lưu & Xuất bản ra web" để tự động gán và kích hoạt subdomain này.</span>';
                previewBox.innerHTML = `
                    <div><strong>Option 2 · Subdomain trên BestSell:</strong> <code class="mono">https://${esc(subRaw)}.bestsell.vn</code></div>
                    <div>${tryHtml}</div>
                `;
            } else {
                const activeCustom = meta?.activeCustomDomain;
                const statusHtml = activeCustom
                    ? `<span style="color:#047857;font-weight:700;">Đã kích hoạt: https://${esc(activeCustom)}</span>`
                    : `<span class="muted-text">Nhập tên miền riêng bên dưới, lưu và bấm "Mở xác minh DNS ↑" để gắn vào dự án.</span>`;
                previewBox.innerHTML = `
                    <div><strong>Option 3 · Tên miền riêng (Custom Domain):</strong> <code class="mono">https://${esc(customRaw || 'duan-rieng.vn')}</code></div>
                    <div>${statusHtml}</div>
                `;
            }
        }

        function bindAllFields() {
            const p = workingProj;
            document.getElementById('fProjectName').value = p.projectName || '';
            document.getElementById('fTagline').value = p.tagline || '';
            document.getElementById('fDomain').value = p.targetDomain || '';
            document.getElementById('fSecondaryDomain').value = p.secondaryDomain || '';
            const mode = ['subdirectory', 'subdomain', 'custom_domain'].includes(p.publishAddressMode) ? p.publishAddressMode : 'subdirectory';
            const modeRadio = document.querySelector(`input[name="publishAddressMode"][value="${mode}"]`);
            if (modeRadio) modeRadio.checked = true;
            const subInput = document.getElementById('fPublishSubdomain');
            if (subInput) subInput.value = p.publishSubdomain || p.slug || '';
            syncPublishAddressUi(false);
            document.getElementById('fDeveloper').value = p.developer || '';
            document.getElementById('fLegalSummary').value = p.legalSummary || '';

            document.getElementById('fHotline').value = p.contact.hotline || '';
            document.getElementById('fHotlineDisplay').value = p.contact.hotlineDisplay || '';
            document.getElementById('fZalo').value = p.contact.zalo || '';
            document.getElementById('fEmail').value = p.contact.email || '';
            document.getElementById('fSalesOffice').value = p.contact.salesOffice || '';

            const trk = p.tracking || {};
            document.getElementById('fTrackFb').value = trk.fbPixelId || '';
            document.getElementById('fTrackGtag').value = trk.gtagId || '';
            document.getElementById('fTrackZalo').value = trk.zaloPixelId || '';
            document.getElementById('fProjectLocale').value = p.locale === 'en' ? 'en' : 'vi';
            document.getElementById('fVirtualTourUrl').value = p.virtualTourUrl || '';
            const seo = p.seo || {};
            document.getElementById('fSeoTitle').value = seo.metaTitle || '';
            document.getElementById('fSeoDesc').value = seo.metaDescription || '';
            document.getElementById('fBrochureUrl').value = seo.brochureUrl || '';
            document.getElementById('fSeoOgImg').value = seo.ogImage || p.hero.coverImage || '';
            syncMediaThumb('prevSeoOgImg', seo.ogImage || p.hero.coverImage || '');
            syncCompletionPctUi(p.completionPercent ?? 65);

            document.getElementById('fHeroEyebrow').value = p.hero.eyebrow || '';
            document.getElementById('fHeroTitle').value = p.hero.title || '';
            document.getElementById('fHeroSub').value = p.hero.subtitle || '';
            document.getElementById('fHeroCta1').value = p.hero.ctaPrimary || '';
            document.getElementById('fHeroCta2').value = p.hero.ctaSecondary || '';
            document.getElementById('fHeroImg').value = p.hero.coverImage || '';
            syncMediaThumb('prevHeroImg', p.hero.coverImage || '');

            document.getElementById('fLocHeading').value = p.location.heading || '';
            document.getElementById('fLocAddr').value = p.location.address || '';
            document.getElementById('fLocDesc').value = p.location.desc || '';
            document.getElementById('fLocImg').value = p.location.mapImage || '';
            syncMediaThumb('prevLocImg', p.location.mapImage || '');

            document.getElementById('fPricingNotice').value = p.pricingNotice || '';
            document.getElementById('fLoanPct').value = (p.salesPolicy && p.salesPolicy.defaultLoanPercent) || 70;
            document.getElementById('fLoanRate').value = (p.salesPolicy && p.salesPolicy.defaultRate) || 8.5;
            document.getElementById('fLoanYears').value = (p.salesPolicy && p.salesPolicy.defaultYears) || 20;
            document.getElementById('fPolicyLines').value = ((p.salesPolicy && p.salesPolicy.highlights) || []).join('\n');

            renderSwatchesAndToggles();
            renderConnectionsEditor();
            renderFactsEditor();
            renderLayoutsEditor();
            renderUtilsEditor();
            renderLegalEditor();
            renderPricingEditor();
            renderGalleryEditor();
            renderNewsEditor();
            updateKpis();
            renderLeads();
        }

        function collectFieldsIntoWorking() {
            const p = workingProj;
            p.projectName = document.getElementById('fProjectName').value.trim() || 'Dự án BĐS';
            p.tagline = document.getElementById('fTagline').value.trim();
            p.publishAddressMode = getSelectedPublishAddressMode();
            const rawSub = (document.getElementById('fPublishSubdomain')?.value || '').trim().toLowerCase()
                .replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/\.(?:bestsell\.vn|localhost)$/, '');
            p.publishSubdomain = rawSub || p.slug;
            p.secondaryDomain = document.getElementById('fSecondaryDomain').value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');
            const defaultTarget = p.publishAddressMode === 'subdirectory'
                ? ('bestsell.vn/' + p.slug)
                : p.publishAddressMode === 'custom_domain' && p.secondaryDomain
                    ? p.secondaryDomain
                    : (p.publishSubdomain + '.bestsell.vn');
            p.targetDomain = document.getElementById('fDomain').value.trim() || defaultTarget;
            p.developer = document.getElementById('fDeveloper').value.trim();
            p.legalSummary = document.getElementById('fLegalSummary').value.trim();

            p.contact.hotline = document.getElementById('fHotline').value.trim().replace(/\s+/g, '') || '0819005040';
            p.contact.hotlineDisplay = document.getElementById('fHotlineDisplay').value.trim() || p.contact.hotline;
            p.contact.zalo = document.getElementById('fZalo').value.trim().replace(/\s+/g, '') || p.contact.hotline;
            p.contact.email = document.getElementById('fEmail').value.trim() || 'admin@bestsell.vn';
            p.contact.salesOffice = document.getElementById('fSalesOffice').value.trim();

            p.tracking = {
                fbPixelId: document.getElementById('fTrackFb').value.trim(),
                gtagId: document.getElementById('fTrackGtag').value.trim().toUpperCase(),
                zaloPixelId: document.getElementById('fTrackZalo').value.trim()
            };
            p.locale = document.getElementById('fProjectLocale').value === 'en' ? 'en' : 'vi';
            p.virtualTourUrl = document.getElementById('fVirtualTourUrl').value.trim();
            p.seo = {
                metaTitle: document.getElementById('fSeoTitle').value.trim(),
                metaDescription: document.getElementById('fSeoDesc').value.trim(),
                ogImage: document.getElementById('fSeoOgImg').value.trim(),
                brochureUrl: document.getElementById('fBrochureUrl').value.trim()
            };
            p.completionPercent = Math.max(0, Math.min(100, parseInt(document.getElementById('fCompletionPct').value, 10) || 0));

            p.hero.eyebrow = document.getElementById('fHeroEyebrow').value.trim();
            p.hero.title = document.getElementById('fHeroTitle').value.trim();
            p.hero.subtitle = document.getElementById('fHeroSub').value.trim();
            p.hero.ctaPrimary = document.getElementById('fHeroCta1').value.trim();
            p.hero.ctaSecondary = document.getElementById('fHeroCta2').value.trim();
            p.hero.coverImage = document.getElementById('fHeroImg').value.trim() || 'assets/images/tpl_re_6_hero.jpg';

            p.location.heading = document.getElementById('fLocHeading').value.trim();
            p.location.address = document.getElementById('fLocAddr').value.trim();
            p.location.desc = document.getElementById('fLocDesc').value.trim();
            p.location.mapImage = document.getElementById('fLocImg').value.trim() || 'assets/images/tpl_07_urban_move.jpg';

            p.pricingNotice = document.getElementById('fPricingNotice').value.trim();
            p.salesPolicy = {
                defaultLoanPercent: parseFloat(document.getElementById('fLoanPct').value) || 70,
                defaultRate: parseFloat(document.getElementById('fLoanRate').value) || 8.5,
                defaultYears: parseInt(document.getElementById('fLoanYears').value, 10) || 20,
                highlights: document.getElementById('fPolicyLines').value.split('\n').map(s => s.trim()).filter(Boolean)
            };
            return p;
        }

        const serverProjectIds = new Map();
        const serverProjectMeta = new Map();
        let studioSignedIn = false;
        let studioRole = null;
        let studioUser = null;
        let studioTeam = [];
        let studioEntitlements = null;
        let studioProjectsUsed = 0;
        let renamingSlug = false;
        let domainBusy = false;
        const isStudioManager = () => studioRole === 'tenant_owner' || studioRole === 'store_manager';
        const projectKey = slug => encodeURIComponent(serverProjectIds.get(slug) || slug);

        function updateSlugForm() {
            const meta = serverProjectMeta.get(activeSlug);
            const disabled = !studioSignedIn || !isStudioManager() || !Array.isArray(meta?.oldSlugs) || renamingSlug;
            const input = document.getElementById('newProjectSlug');
            if (!input) return;
            const form = input.form;
            const link = document.getElementById('currentProjectPath');
            input.disabled = form.querySelector('button').disabled = disabled;
            if (form.dataset.slug !== activeSlug) {
                form.dataset.slug = activeSlug;
                input.value = meta ? activeSlug : '';
                document.getElementById('slugResult').textContent = '';
            }
            link.textContent = !studioSignedIn ? 'Đăng nhập để xem đường dẫn máy chủ'
                : !isStudioManager() ? 'Chỉ Chủ shop được đổi đường dẫn'
                : !meta ? 'Chọn dự án trên máy chủ'
                : meta.publishedAt ? '/' + activeSlug : 'Chưa xuất bản';
            if (meta?.publishedAt) link.href = '/' + activeSlug;
            else link.removeAttribute('href');
            const history = document.getElementById('oldProjectPaths');
            history.replaceChildren(...(meta?.oldSlugs || []).map(slug => {
                const item = document.createElement('li');
                if (meta.publishedAt) {
                    const alias = document.createElement('a');
                    alias.href = '/' + slug;
                    alias.textContent = '/' + slug;
                    alias.target = '_blank';
                    alias.rel = 'noopener';
                    item.append(alias);
                } else {
                    item.textContent = '/' + slug;
                }
                return item;
            }));
            history.hidden = !history.childElementCount;
            updateCustomDomainPanel();
        }

        function updateCustomDomainPanel() {
            const input = document.getElementById('newCustomDomain');
            const list = document.getElementById('customDomainsList');
            const status = document.getElementById('customDomainResult');
            if (!input || !list) return;
            const meta = serverProjectMeta.get(activeSlug);
            const canManage = studioSignedIn && isStudioManager() && Boolean(meta?.projectId) && !domainBusy;
            input.disabled = input.form.querySelector('button').disabled = !canManage;
            if (input.form.dataset.slug !== activeSlug) {
                input.form.dataset.slug = activeSlug;
                input.value = workingProj.secondaryDomain || '';
                if (status) status.textContent = '';
            }
            if (!studioSignedIn) {
                list.textContent = 'Đăng nhập Chủ shop để gắn và xác minh tên miền riêng (Nhịp 3A).';
                return;
            }
            if (!isStudioManager()) {
                list.textContent = 'Chỉ Chủ shop được cấu hình tên miền internet thứ 2.';
                return;
            }
            if (!meta?.projectId) {
                list.textContent = 'Lưu nháp dự án lên máy chủ trước khi gắn tên miền riêng.';
                return;
            }
            if (document.getElementById('customDomainPanel')?.open) {
                loadProjectDomains();
            }
        }

        async function loadProjectDomains() {
            const list = document.getElementById('customDomainsList');
            const meta = serverProjectMeta.get(activeSlug);
            if (!list || !studioSignedIn || !isStudioManager() || !meta?.projectId) return;
            list.textContent = 'Đang tải danh sách tên miền…';
            try {
                const { domains } = await studioApi('/api/re-projects/' + encodeURIComponent(meta.projectId) + '/domains');
                if (!domains.length) {
                    list.textContent = 'Chưa gắn tên miền riêng nào cho dự án này.';
                    return;
                }
                list.innerHTML = domains.map(d => {
                    const badge = d.isActive
                        ? '<span class="pill pill-live">Đang hoạt động (DNS + SSL)</span>'
                        : d.isExpired
                        ? '<span class="pill" style="background:#fef2f2;color:#b91c1c;">Hết hạn xác minh</span>'
                        : `<span class="pill pill-proto">DNS: ${esc(d.dnsStatus)} • SSL: ${esc(d.sslStatus)}</span>`;
                    return `<div class="item-box" style="margin-top:8px;min-width:0;overflow-wrap:anywhere;">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                            <strong class="mono">${esc(d.domain)}</strong>
                            ${badge}
                        </div>
                        <div style="font-size:0.78rem;color:var(--text-secondary);">
                            Bản ghi TXT: <code class="mono">${esc(d.instructions.txtHost)}</code> → <code class="mono">${esc(d.instructions.txtValue)}</code><br>
                            Hạn xác minh: ${esc(localDate(d.expiresAt))}
                        </div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;">
                            ${!d.isActive ? `<button type="button" class="btn btn-primary btn-xs" data-rma-verify-dom="${esc(d.domain)}">Xác minh (Giả lập cục bộ)</button>` : ''}
                            <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm-dom="${esc(d.domain)}">Gỡ tên miền</button>
                        </div>
                    </div>`;
                }).join('');
            } catch (error) {
                list.textContent = error.message;
            }
        }

        async function addCustomDomain(event) {
            event.preventDefault();
            const meta = serverProjectMeta.get(activeSlug);
            const result = document.getElementById('customDomainResult');
            const input = document.getElementById('newCustomDomain');
            if (!studioSignedIn || !isStudioManager() || !meta?.projectId || domainBusy) return;
            const domain = (input.value || document.getElementById('fSecondaryDomain').value || '').trim();
            if (!domain) {
                result.textContent = 'Vui lòng nhập tên miền riêng (VD: duan-rieng.vn).';
                return;
            }
            domainBusy = true;
            updateCustomDomainPanel();
            result.textContent = 'Đang tạo yêu cầu xác minh tên miền…';
            try {
                const res = await studioApi('/api/re-projects/' + encodeURIComponent(meta.projectId) + '/domains', 'POST', { domain });
                input.value = res.domain.domain;
                document.getElementById('fSecondaryDomain').value = res.domain.domain;
                result.textContent = 'Đã gắn tên miền ở trạng thái chờ xác minh (72 giờ).';
                await loadProjectDomains();
            } catch (error) {
                result.textContent = error.message;
            } finally {
                domainBusy = false;
                updateCustomDomainPanel();
            }
        }

        async function verifyCustomDomain(domain) {
            const meta = serverProjectMeta.get(activeSlug);
            const result = document.getElementById('customDomainResult');
            if (!meta?.projectId || domainBusy) return;
            domainBusy = true;
            result.textContent = 'Đang xác minh giả lập cục bộ…';
            try {
                await studioApi('/api/re-projects/' + encodeURIComponent(meta.projectId) + '/domains/' + encodeURIComponent(domain) + '/verify', 'POST', {});
                result.textContent = 'Đã xác minh DNS & SSL giả lập cục bộ thành công (không tác động DNS thật).';
                await loadProjectDomains();
            } catch (error) {
                result.textContent = error.message;
                await loadProjectDomains();
            } finally {
                domainBusy = false;
                updateCustomDomainPanel();
            }
        }

        async function removeCustomDomain(domain) {
            const meta = serverProjectMeta.get(activeSlug);
            const result = document.getElementById('customDomainResult');
            if (!meta?.projectId || domainBusy) return;
            domainBusy = true;
            result.textContent = 'Đang gỡ tên miền…';
            try {
                await studioApi('/api/re-projects/' + encodeURIComponent(meta.projectId) + '/domains/' + encodeURIComponent(domain), 'DELETE');
                result.textContent = 'Đã gỡ tên miền ' + domain + '.';
                await loadProjectDomains();
            } catch (error) {
                result.textContent = error.message;
            } finally {
                domainBusy = false;
                updateCustomDomainPanel();
            }
        }

        async function renameProjectSlug(event) {
            event.preventDefault();
            const oldSlug = activeSlug;
            const meta = serverProjectMeta.get(oldSlug);
            if (!studioSignedIn || !isStudioManager() || !Array.isArray(meta?.oldSlugs) || renamingSlug) return;
            const result = document.getElementById('slugResult');
            const slug = document.getElementById('newProjectSlug').value.trim();
            renamingSlug = true;
            updateSlugForm();
            result.textContent = 'Đang cập nhật đường dẫn…';
            try {
                const updated = await studioApi('/api/re-projects/' + meta.projectId + '/slug', 'PATCH', { slug });
                serverProjectIds.delete(oldSlug);
                serverProjectMeta.delete(oldSlug);
                serverProjectIds.set(updated.slug, updated.projectId);
                serverProjectMeta.set(updated.slug, { ...meta, ...updated });
                if (activeSlug === oldSlug) {
                    collectFieldsIntoWorking();
                    workingProj = window.ReMasterStore.moveCachedProject(oldSlug, updated.slug, workingProj);
                    activeSlug = updated.slug;
                    bindAllFields();
                }
                renderProjectSwitcher();
                await refreshServerProjects();
                result.textContent = updated.slug === oldSlug ? 'Đường dẫn không đổi.' : 'Đã cập nhật đường dẫn.';
            } catch (error) {
                result.textContent = error.message;
            } finally {
                renamingSlug = false;
                updateSlugForm();
            }
        }

        async function studioApi(path, method = 'GET', body) {
            const response = await fetch(path, {
                method, ...(body === undefined ? {} : {
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Không thể kết nối Studio.');
            return data;
        }

        async function refreshServerProjects() {
            const host = document.getElementById('serverProjects');
            const selection = document.createElement('select');
            selection.className = 'select';
            selection.setAttribute('aria-label', 'Bản nháp trên máy chủ');
            selection.append(new Option('Chọn bản nháp trên máy chủ', ''));
            try {
                const [projRes, teamRes] = await Promise.all([
                    studioApi('/api/re-projects'),
                    studioApi('/api/re-team').catch(() => ({ members: [], currentUser: null }))
                ]);
                const { projects, userRole, entitlements, projectsUsed } = projRes;
                studioSignedIn = true;
                studioRole = teamRes.currentUser?.role || userRole || 'tenant_owner';
                studioUser = teamRes.currentUser || null;
                studioTeam = Array.isArray(teamRes.members) ? teamRes.members : [];
                studioEntitlements = entitlements || null;
                studioProjectsUsed = Number(projectsUsed ?? projects.length);
                applyEntitlementUi();
                serverProjectMeta.clear();
                for (const project of projects) {
                    serverProjectIds.set(project.slug, project.projectId);
                    serverProjectMeta.set(project.slug, project);
                    selection.append(new Option(project.projectName, project.projectId));
                }
                if (isStudioManager()) {
                    selection.addEventListener('change', async () => {
                        if (!selection.value) return;
                        try {
                            const { project } = await studioApi('/api/re-projects/' + encodeURIComponent(selection.value) + '/draft');
                            activeSlug = project.slug;
                            workingProj = window.ReMasterStore.saveDraft(activeSlug, project);
                            bindAllFields();
                            renderProjectSwitcher();
                            if (document.getElementById('tab-leads').classList.contains('active')) renderLeads();
                        } catch (error) {
                            window.showToast(error.message, 'warn');
                        }
                    });
                    host.replaceChildren(selection);
                } else {
                    const badge = document.createElement('span');
                    badge.className = 'pill pill-ai';
                    badge.textContent = 'Vai trò Sale: chỉ thao tác Deal CRM';
                    host.replaceChildren(badge);
                    const filterEl = document.getElementById('leadProjectFilter');
                    if (filterEl) filterEl.value = 'all';
                }
            } catch {
                studioSignedIn = false;
                studioRole = null;
                studioUser = null;
                studioTeam = [];
                const signIn = document.createElement('a');
                signIn.href = '/auth';
                signIn.className = 'btn btn-primary btn-sm';
                signIn.textContent = 'Đăng nhập chủ cửa hàng để dùng Studio trên máy chủ';
                host.replaceChildren(signIn);
            }
            const canEditProjects = studioSignedIn && isStudioManager();
            document.querySelectorAll("[data-server-action]").forEach(button => button.disabled = !canEditProjects);
            applyEntitlementUi();
            updateDeleteProjectButton();
            updateKpis();
            if (document.getElementById('tab-leads').classList.contains('active')) renderLeads();
        }

        function applyEntitlementUi() {
            const banner = document.getElementById('entitlementPlanBanner');
            const badge = document.getElementById('totalProjectsBadge');
            const btnCreate = document.getElementById('btnCreateProjectTop');
            const btnDup = document.getElementById('btnDuplicateProjectTop');
            if (!studioSignedIn || !studioEntitlements) {
                if (banner) banner.style.display = 'none';
                return;
            }
            const ent = studioEntitlements;
            const f = ent.features || {};
            const atLimit = studioProjectsUsed >= ent.maxPremiumProjects;
            if (badge) {
                badge.textContent = `${ent.planLabel} • ${studioProjectsUsed}/${ent.maxPremiumProjects} dự án`;
            }
            if (btnCreate && atLimit) {
                btnCreate.title = `Đã đạt giới hạn ${ent.maxPremiumProjects} dự án của ${ent.planLabel}. Nâng cấp để tạo thêm.`;
            }
            if (btnDup && atLimit) {
                btnDup.title = `Đã đạt giới hạn ${ent.maxPremiumProjects} dự án của ${ent.planLabel}. Nâng cấp để nhân bản.`;
            }
            if (banner) {
                if (ent.planTier === 'basic_1site') {
                    const lockedList = [
                        !f.customDomain && 'Tên miền riêng',
                        !f.stackingPlan && 'Stacking Plan 2D',
                        !f.crmRouting && 'Chia Sale Round-Robin',
                        !f.bilingualEn && 'Song ngữ EN/USD',
                        !f.adsTracking && 'Ads Pixel & Tour 360°',
                        !f.quotes && 'Link báo giá /quote'
                    ].filter(Boolean);
                    banner.style.display = 'flex';
                    banner.innerHTML = `
                        <div>
                            <i class="fa-solid fa-crown" style="color:#d97706;margin-right:6px;"></i>
                            <strong>${esc(ent.planLabel)}:</strong> Đang dùng <strong>${studioProjectsUsed}/${ent.maxPremiumProjects} website</strong> (tối đa ${ent.maxPricingRows} dòng khung giá).
                            ${lockedList.length ? `<span style="margin-left:6px;">Tính năng khóa 🔒: <strong>${esc(lockedList.join(', '))}</strong>.</span>` : ''}
                        </div>
                        <a href="billing.html" class="btn btn-primary btn-xs"><i class="fa-solid fa-arrow-up-right-from-square"></i> Nâng cấp gói Pro / Sàn BĐS</a>
                    `;
                } else {
                    banner.style.display = 'none';
                }
            }
        }

        async function submitInlineStudioLogin(ev) {
            ev.preventDefault();
            const btn = document.getElementById('btnInlineStudioLogin');
            const email = document.getElementById('inlineStudioEmail')?.value.trim() || '';
            const password = document.getElementById('inlineStudioPwd')?.value || '';
            if (!email || !password) return;
            if (btn) btn.disabled = true;
            try {
                const res = await fetch('/api/auth/login', {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.error || 'Email hoặc mật khẩu chưa đúng.');
                window.showToast('Đăng nhập thành công! Các nút Lưu nháp & Xuất bản đã mở khóa.');
                await refreshServerProjects();
                if (typeof window.refreshBestSellShellAuth === 'function') {
                    window.refreshBestSellShellAuth();
                }
            } catch (err) {
                window.showToast(err.message, 'warn');
            } finally {
                if (btn) btn.disabled = false;
            }
        }

        async function saveCurrentDraft() {
            collectFieldsIntoWorking();
            workingProj = window.ReMasterStore.saveDraft(activeSlug, workingProj);
            const journeyToken = propertyJourney?.capture();
            renderProjectSwitcher();
            updateKpis();
            try {
                const saved = await studioApi('/api/re-projects/' + projectKey(workingProj.slug) + '/draft', 'PUT', { project: workingProj });
                serverProjectIds.set(saved.project.slug, saved.projectId);
                propertyJourney?.mark('saved', journeyToken);
                refreshServerProjects();
                window.showToast('Đã lưu bản nháp trên máy chủ.');
            } catch (error) {
                window.showToast('Đã lưu trong trình duyệt. ' + error.message, 'warn');
            }
        }

        async function publishCurrentProject() {
            collectFieldsIntoWorking();
            const journeyToken = propertyJourney?.capture();
            const project = workingProj;
            const path = '/api/re-projects/' + projectKey(project.slug);
            const status = document.getElementById('serverPublishStatus');
            status.textContent = 'Đang xuất bản…';
            try {
                const saved = await studioApi(path + '/draft', 'PUT', { project });
                serverProjectIds.set(project.slug, saved.projectId);
                const pubRes = await studioApi('/api/re-projects/' + projectKey(project.slug) + '/publish', 'POST');
                const openHref = pubRes.preferredPublicUrl || pubRes.publicUrl;
                const link = document.createElement('a');
                link.href = openHref;
                link.target = '_blank';
                link.rel = 'noopener';
                link.textContent = pubRes.publishAddressMode === 'subdomain' && pubRes.activeSubdomain
                    ? `Mở Subdomain vừa xuất bản (${pubRes.publicUrls?.localSubdomain || ('https://' + pubRes.activeSubdomain)})`
                    : pubRes.publishAddressMode === 'custom_domain' && pubRes.activeCustomDomain
                        ? `Mở tên miền riêng (${pubRes.activeCustomDomain})`
                        : `Mở trang vừa xuất bản (${pubRes.publicUrl})`;
                status.replaceChildren(link);
                propertyJourney?.mark('saved', journeyToken);
                propertyJourney?.mark('published', journeyToken);
                await refreshServerProjects();
                syncPublishAddressUi(false);
            } catch (error) {
                status.textContent = error.message;
            }
        }

        async function createServerProject(project) {
            const saved = await studioApi('/api/re-projects', 'POST', { project });
            serverProjectIds.set(saved.project.slug, saved.projectId);
            activeSlug = saved.project.slug;
            workingProj = window.ReMasterStore.saveDraft(activeSlug, saved.project);
            bindAllFields();
            renderProjectSwitcher();
            refreshServerProjects();
        }

        async function handleDuplicateProject() {
            collectFieldsIntoWorking();
            const copy = JSON.parse(JSON.stringify(workingProj));
            copy.projectName += ' – Giai đoạn mới';
            copy.slug = window.ReMasterStore.slugify(copy.projectName);
            copy.targetDomain = copy.slug + '.bestsell.vn';
            try {
                await createServerProject(copy);
                window.showToast('Đã nhân bản thành dự án nháp trên máy chủ.');
            } catch (error) {
                window.showToast(error.message, 'warn');
            }
        }

        function deleteProjectRestriction() {
            if (!studioSignedIn) return 'Đăng nhập để thao tác.';
            if (!isStudioManager()) return 'Chỉ Chủ shop được xóa dự án.';
            if (serverProjectIds.has(activeSlug)) return 'Dự án trên máy chủ chưa hỗ trợ xóa trong bản thử.';
            return '';
        }

        function updateDeleteProjectButton() {
            const button = document.getElementById('deleteProjectButton');
            const restriction = deleteProjectRestriction();
            button.disabled = Boolean(restriction);
            button.title = restriction || 'Xóa dự án này';
            updateSlugForm();
        }

        function handleDeleteProject() {
            const restriction = deleteProjectRestriction();
            if (restriction) {
                window.showToast(restriction, 'warn');
                return;
            }
            const all = window.ReMasterStore.listProjects();
            if (all.length <= 1) {
                window.showToast('Cần giữ lại ít nhất 1 dự án trong Studio.', 'warn');
                return;
            }
            const deletedName = workingProj.projectName;
            if (window.ReMasterStore.deleteProject(activeSlug)) {
                const remain = window.ReMasterStore.listProjects();
                activeSlug = remain[0].slug;
                workingProj = window.ReMasterStore.getDraft(activeSlug);
                bindAllFields();
                renderProjectSwitcher();
                window.showToast(`Đã xóa dự án ${deletedName}.`);
            }
        }


        const DEAL_STAGE_LABELS = {NEW_LEAD:'Mới đăng ký', QUOTED:'Đã báo giá', VISIT_BOOKED:'Đã hẹn xem nhà mẫu', NEGOTIATING:'Đang trao đổi', RESERVED:'RESERVED (Ghi nhận CRM)', CLOSED_WON:'Đã chốt', CANCELLED:'Đã hủy'};
        const BOOKING_LABELS = {BOOKED:'Đã đặt lịch', RESCHEDULED:'Đã đổi lịch', COMPLETED:'Đã hoàn thành', CANCELLED:'Đã hủy', NO_SHOW:'Khách không tới'};
        let serverLeadRows = [];
        let leadRequest = 0;
        const dealUrl = id => '/api/deals/' + encodeURIComponent(id);
        const options = (labels, current) => Object.entries(labels).map(([key,label]) =>
            `<option value="${key}" ${key === current ? 'selected' : ''}>${esc(label)}</option>`).join('');
        const localDate = value => new Date(value).toLocaleString('vi-VN');

        function renderAnalyticsStrip(analytics) {
            const box = document.getElementById('crmAnalyticsStrip');
            if (!box) return;
            if (!analytics || !analytics.summary) {
                box.innerHTML = '';
                return;
            }
            const s = analytics.summary;
            document.getElementById('kpiLeads').textContent = String(s.totalDeals);
            document.getElementById('kpiLeadsSub').textContent = analytics.scopedToUser ? 'Deal giao cho bạn' : 'Dữ liệu thật máy chủ';
            document.getElementById('leadsTabCount').textContent = String(s.totalDeals);

            const saleTable = Array.isArray(analytics.byAssignee) && analytics.byAssignee.length
                ? `<details open style="margin-top:12px;border:1px solid var(--border-color);border-radius:12px;padding:10px 12px;background:var(--bg-canvas);min-width:0;overflow-wrap:anywhere;">
                    <summary style="font-weight:700;cursor:pointer;">Hiệu suất theo nhân sự phụ trách (${analytics.byAssignee.length} nhóm)</summary>
                    <div style="display:grid;gap:8px;margin-top:10px;">
                        ${analytics.byAssignee.map(row => `
                            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:8px 10px;border-radius:10px;background:var(--bg-surface);border:1px solid var(--border-color);">
                                <strong style="font-size:0.86rem;">${esc(row.name)}</strong>
                                <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:0.78rem;">
                                    <span class="pill pill-proto">Deal: ${row.totalDeals}</span>
                                    <span class="pill pill-ai">Báo giá: ${row.quoteCount}</span>
                                    <span class="pill pill-neutral">Lịch hẹn: ${row.bookingCount}</span>
                                    <span class="pill pill-live">RESERVED/Chốt: ${row.reservedDeals + row.closedWonDeals}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </details>`
                : '';

            const total = Math.max(1, s.totalDeals);
            const convWonPct = s.totalDeals ? Math.round((s.reservedAndWon / s.totalDeals) * 100) : 0;
            const visitPct = s.totalDeals ? Math.round((s.totalBookings / s.totalDeals) * 100) : 0;
            const funnelStages = [
                { key: 'NEW_LEAD', label: 'Mới đăng ký', count: s.byStage.NEW_LEAD || 0, color: '#64748b' },
                { key: 'QUOTED', label: 'Đã báo giá', count: s.byStage.QUOTED || 0, color: '#2563eb' },
                { key: 'VISIT_BOOKED', label: 'Hẹn xem nhà mẫu', count: s.byStage.VISIT_BOOKED || 0, color: '#0284c7' },
                { key: 'NEGOTIATING', label: 'Đang đàm phán', count: s.byStage.NEGOTIATING || 0, color: '#d97706' },
                { key: 'RESERVED', label: 'Giữ chỗ / Chốt', count: s.reservedAndWon, color: '#059669' }
            ];
            const slaBreached = Number(s.slaBreachedCount || 0);
            const slaMin = Number(s.slaMinutes || 15);
            const funnelHtml = `
                <div class="funnel-card">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:6px;">
                        <strong style="font-size:0.84rem;"><i class="fa-solid fa-filter-circle-dollar"></i> Phễu chuyển đổi khách hàng (Conversion Funnel)</strong>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.76rem;">
                            <span class="pill pill-ai">Tỷ lệ hẹn xem nhà: ${visitPct}%</span>
                            <span class="pill pill-live">Tỷ lệ Giữ chỗ / Chốt: ${convWonPct}%</span>
                            ${slaBreached > 0
                                ? `<span class="sla-breach-pill"><i class="fa-solid fa-triangle-exclamation"></i> Quá hạn SLA (&gt;${slaMin}p): ${slaBreached} Deal</span>`
                                : `<span class="sla-ok-pill"><i class="fa-solid fa-shield-check"></i> SLA &le; ${slaMin}p: 0 quá hạn</span>`}
                        </div>
                    </div>
                    ${funnelStages.map(st => {
                        const pct = Math.round((st.count / total) * 100);
                        return `<div class="funnel-row">
                            <span class="muted-text">${st.label}</span>
                            <div class="funnel-track"><div class="funnel-fill" style="width:${st.count ? Math.max(6, pct) : 0}%;background:${st.color};"></div></div>
                            <strong class="mono" style="text-align:right;">${st.count}</strong>
                        </div>`;
                    }).join('')}
                </div>
            `;

            const fmtTyVnd = (vnd) => {
                const n = Number(vnd || 0);
                if (!n) return '0 tỷ';
                if (n >= 1e9) return (n / 1e9).toFixed(2).replace('.', ',') + ' tỷ';
                return Math.round(n / 1e6).toLocaleString('vi-VN') + ' tr';
            };
            const commRate = Number(window.__crmCommRate || 2.0);
            const pipeVnd = Number(s.pipelineValueVnd || 0);
            const wonVnd = Number(s.wonValueVnd || 0);
            const estWonComm = Math.round(wonVnd * commRate / 100);
            const estPipeComm = Math.round(pipeVnd * commRate / 100);
            const revenueCard = `
                <div class="funnel-card" style="background:linear-gradient(135deg,#f8fafc,#eff6ff);border-color:#bfdbfe;">
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                        <strong style="font-size:0.84rem;color:#0f172a;"><i class="fa-solid fa-sack-dollar" style="color:#059669;margin-right:6px;"></i>Dự báo Doanh số &amp; Hoa hồng đại lý (tính từ báo giá mới nhất)</strong>
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:0.76rem;font-weight:700;">
                            Tỷ lệ hoa hồng:
                            <select class="select" style="width:auto;padding:4px 8px;font-size:0.76rem;" data-rma-ch="comm-rate">
                                ${[1.5, 2.0, 2.5, 3.0, 3.5].map(r => `<option value="${r}" ${r === commRate ? 'selected' : ''}>${r.toFixed(1)}%</option>`).join('')}
                            </select>
                        </label>
                    </div>
                    <div class="grid-3">
                        <div class="card-subtle" style="padding:10px;background:#fff;">
                            <div class="muted-text" style="font-size:0.74rem;">Giá trị Pipeline đang tư vấn</div>
                            <div style="font-size:1.15rem;font-weight:800;color:#1d4ed8;">${fmtTyVnd(pipeVnd)}</div>
                            <div class="muted-text" style="font-size:0.72rem;">Hoa hồng dự kiến (${commRate.toFixed(1)}%): ${fmtTyVnd(estPipeComm)}</div>
                        </div>
                        <div class="card-subtle" style="padding:10px;background:#fff;">
                            <div class="muted-text" style="font-size:0.74rem;">Doanh số RESERVED / Đã chốt</div>
                            <div style="font-size:1.15rem;font-weight:800;color:#059669;">${fmtTyVnd(wonVnd)}</div>
                            <div class="muted-text" style="font-size:0.72rem;">Số Deal đã lên báo giá: ${Number(s.quotedDealsCount || 0)}</div>
                        </div>
                        <div class="card-subtle" style="padding:10px;background:#fff;">
                            <div class="muted-text" style="font-size:0.74rem;">Hoa hồng đã chốt (${commRate.toFixed(1)}%)</div>
                            <div style="font-size:1.15rem;font-weight:800;color:#b45309;">${fmtTyVnd(estWonComm)}</div>
                            <div class="muted-text" style="font-size:0.72rem;">Tạm tính đối soát F1/Sale</div>
                        </div>
                    </div>
                </div>
            `;

            box.innerHTML = `
                <div class="grid-4">
                    <div class="card-subtle" style="padding:12px;">
                        <div class="muted-text" style="font-size:0.76rem;">Tổng số Deal</div>
                        <div style="font-size:1.35rem;font-weight:800;">${s.totalDeals}</div>
                        <div class="muted-text" style="font-size:0.74rem;">Mới đăng ký: ${s.byStage.NEW_LEAD || 0}</div>
                    </div>
                    <div class="card-subtle" style="padding:12px;">
                        <div class="muted-text" style="font-size:0.76rem;">Đang tư vấn / Báo giá</div>
                        <div style="font-size:1.35rem;font-weight:800;">${s.activePipeline}</div>
                        <div class="muted-text" style="font-size:0.74rem;">Tổng báo giá: ${s.totalQuotes}</div>
                    </div>
                    <div class="card-subtle" style="padding:12px;">
                        <div class="muted-text" style="font-size:0.76rem;">Lịch xem nhà mẫu</div>
                        <div style="font-size:1.35rem;font-weight:800;">${s.totalBookings}</div>
                        <div class="muted-text" style="font-size:0.74rem;">Sắp tới / đang mở: ${s.activeBookings}</div>
                    </div>
                    <div class="card-subtle" style="padding:12px;">
                        <div class="muted-text" style="font-size:0.76rem;">RESERVED &amp; Đã chốt</div>
                        <div style="font-size:1.35rem;font-weight:800;color:#065f46;">${s.reservedAndWon}</div>
                        <div class="muted-text" style="font-size:0.74rem;">RESERVED: ${s.byStage.RESERVED || 0} • Chốt: ${s.byStage.CLOSED_WON || 0}</div>
                    </div>
                </div>
                ${revenueCard}
                ${funnelHtml}
                ${saleTable}
            `;
        }

        function renderUpcomingBookingsPanel(bookings) {
            const box = document.getElementById('upcomingBookingsPanel');
            if (!box) return;
            if (!studioSignedIn || !Array.isArray(bookings) || !bookings.length) {
                box.innerHTML = '';
                return;
            }
            const statusLabels = {
                BOOKED: { label: 'Đã hẹn', cls: 'pill-ai' },
                RESCHEDULED: { label: 'Đã dời lịch', cls: 'pill-proto' },
                COMPLETED: { label: 'Đã xem nhà mẫu', cls: 'pill-live' },
                NO_SHOW: { label: 'Không đến', cls: 'pill-neutral' },
                CANCELLED: { label: 'Đã hủy', cls: 'pill-neutral' }
            };
            const activeCount = bookings.filter(b => b.status === 'BOOKED' || b.status === 'RESCHEDULED').length;
            box.innerHTML = `
                <details open style="border:1px solid var(--border-color);border-radius:14px;padding:12px 14px;background:var(--bg-canvas);min-width:0;overflow-wrap:anywhere;">
                    <summary style="font-weight:800;font-size:0.88rem;cursor:pointer;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                        <span><i class="fa-solid fa-calendar-check" style="color:#2563eb;margin-right:6px;"></i>Lịch hẹn xem nhà mẫu tập trung (${bookings.length} lịch • ${activeCount} sắp tới)</span>
                    </summary>
                    <div style="display:grid;gap:8px;margin-top:10px;">
                        ${bookings.slice(0, 12).map(b => {
                            const st = statusLabels[b.status] || { label: b.status, cls: 'pill-neutral' };
                            const phoneDigits = String(b.phone || '').replace(/\D/g, '');
                            const isActive = b.status === 'BOOKED' || b.status === 'RESCHEDULED';
                            return `
                            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding:10px 12px;border-radius:10px;background:#fff;border:1px solid var(--border-color);">
                                <div style="min-width:0;flex:1;">
                                    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                                        <span class="pill ${st.cls}" style="font-size:0.72rem;">${esc(st.label)}</span>
                                        <strong style="font-size:0.86rem;">${esc(localDate(b.scheduled_at))}</strong>
                                        <span>· ${esc(b.customer_name)}</span>
                                        <span class="muted-text" style="font-size:0.78rem;">(${esc(b.project_name)})</span>
                                    </div>
                                    <div class="muted-text" style="font-size:0.78rem;margin-top:3px;">
                                        <i class="fa-solid fa-location-dot"></i> ${esc(b.location)}
                                        ${b.assigned_user_name ? ` • Phụ trách: <strong>${esc(b.assigned_user_name)}</strong>` : ''}
                                        ${b.note ? ` • ${esc(b.note)}` : ''}
                                    </div>
                                </div>
                                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                                    ${phoneDigits ? `<a href="tel:${phoneDigits}" class="btn btn-secondary btn-xs"><i class="fa-solid fa-phone"></i> Gọi</a>` : ''}
                                    ${isActive ? `<button type="button" class="btn btn-primary btn-xs" data-rma-bk-id="${esc(b.id)}" data-rma-bk-st="COMPLETED"><i class="fa-solid fa-check"></i> Hoàn thành</button>` : ''}
                                    ${isActive ? `<button type="button" class="btn btn-secondary btn-xs" data-rma-bk-id="${esc(b.id)}" data-rma-bk-st="NO_SHOW">Không đến</button>` : ''}
                                    ${isActive ? `<button type="button" class="btn btn-danger-outline btn-xs" data-rma-bk-id="${esc(b.id)}" data-rma-bk-st="CANCELLED">Hủy</button>` : ''}
                                </div>
                            </div>`;
                        }).join('')}
                    </div>
                </details>
            `;
        }

        async function quickUpdateBookingStatus(bookingId, status) {
            try {
                await studioApi('/api/bookings/' + encodeURIComponent(bookingId), 'PATCH', { status });
                await renderLeads();
                window.showToast('Đã cập nhật trạng thái lịch hẹn xem nhà mẫu.');
            } catch (err) {
                window.showToast(err.message, 'warn');
            }
        }

        function buildSaleReferralLinksHtml() {
            const entOn = !studioEntitlements || studioEntitlements?.features?.crmRouting !== false;
            const slug = workingProj?.slug || 'the-solaris-tower';
            const origin = window.location.origin;
            const members = Array.isArray(studioTeam) && studioTeam.length
                ? (isStudioManager() ? studioTeam : studioTeam.filter(m => m.id === studioUser?.id))
                : [];
            if (!members.length) return '';
            if (!entOn) {
                return `<div style="margin-top:10px;padding-top:10px;border-top:1px dashed #cbd5e1;font-size:0.78rem;color:#64748b;">
                    <i class="fa-solid fa-lock" style="margin-right:5px;"></i><strong>Link bán hàng riêng cho từng Sale (?ref=):</strong> Khả dụng từ gói <strong>Pro / Sàn BĐS</strong>.
                </div>`;
            }
            const rows = members.map(m => {
                const refCode = m.refCode || m.id;
                const refUrl = `${origin}/${encodeURIComponent(slug)}?ref=${encodeURIComponent(refCode)}`;
                const safeName = esc(m.name);
                const safePhone = esc(m.phone || '');
                return `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;background:#fff;border:1px solid #e2e8f0;">
                        <div style="min-width:0;flex:1;">
                            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                                <strong style="font-size:0.82rem;">${safeName}</strong>
                                <span class="pill pill-proto mono" style="font-size:0.68rem;">?ref=${esc(refCode)}</span>
                            </div>
                            <div class="mono muted-text" style="font-size:0.72rem;overflow-wrap:anywhere;">${esc(refUrl)}</div>
                        </div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                            <button type="button" class="btn btn-secondary btn-xs" data-rma-copy-ref="${esc(refUrl)}" data-rma-copy-name="${safeName}"><i class="fa-solid fa-copy"></i> Chép link</button>
                            <button type="button" class="btn btn-primary btn-xs" data-rma-ref-poster="${esc(refUrl)}" data-rma-ref-name="${safeName}" data-rma-ref-phone="${safePhone}"><i class="fa-solid fa-qrcode"></i> Poster + QR Sale</button>
                        </div>
                    </div>
                `;
            }).join('');
            return `
                <div style="margin-top:10px;padding-top:10px;border-top:1px dashed #cbd5e1;display:flex;flex-direction:column;gap:8px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                        <strong style="font-size:0.82rem;"><i class="fa-solid fa-user-tag" style="color:#059669;margin-right:6px;"></i>Link bán hàng cá nhân cho từng Sale (<code>?ref=</code> — Tự động gán Deal về đúng Sale)</strong>
                        <span class="pill pill-live" style="font-size:0.68rem;">Tự động gắn nguồn &amp; đổi chuyên viên</span>
                    </div>
                    <div style="display:grid;gap:6px;">${rows}</div>
                </div>
            `;
        }

        function renderRoutingControlBar(routing) {
            const bar = document.getElementById('routingControlBar');
            if (!bar) return;
            if (!studioSignedIn || !routing) {
                bar.style.display = 'none';
                return;
            }
            bar.style.display = 'flex';
            const agentsTxt = (routing.salesAgents || []).map(a => a.name).join(' → ') || 'Chưa có Sale';
            const refLinksHtml = buildSaleReferralLinksHtml();
            if (!isStudioManager()) {
                bar.innerHTML = `
                    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                        <strong style="font-size:0.84rem;"><i class="fa-solid fa-bolt" style="color:#2563eb;margin-right:6px;"></i>Quy chuẩn Speed-to-Lead (SLA)</strong>
                        <span class="pill pill-ai">Chế độ chia Lead: ${routing.mode === 'round_robin' ? 'Tự động xoay vòng (Round-Robin)' : 'Thủ công'} • Mốc SLA gọi khách: ${routing.slaMinutes} phút</span>
                    </div>
                    ${refLinksHtml}
                `;
                return;
            }
            bar.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                    <div>
                        <strong style="font-size:0.86rem;"><i class="fa-solid fa-arrows-spin" style="color:#2563eb;margin-right:6px;"></i>Điều phối Lead tự động (Round-Robin) &amp; Cảnh báo SLA Speed-to-Lead</strong>
                        <div class="muted-text" style="font-size:0.76rem;margin-top:2px;">Vòng xoay Sale đang hoạt động: <strong>${esc(agentsTxt)}</strong></div>
                    </div>
                    <span class="pill ${routing.mode === 'round_robin' ? 'pill-live' : 'pill-neutral'}">${routing.mode === 'round_robin' ? 'Đang bật Tự động xoay vòng' : 'Đang ở chế độ Thủ công'}</span>
                </div>
                <div class="routing-row">
                    <div style="flex:1;min-width:200px;">
                        <label class="field-label" for="selRoutingMode">Chế độ chia Lead khi khách đăng ký mới</label>
                        <select id="selRoutingMode" class="select">
                            <option value="manual" ${routing.mode === 'manual' ? 'selected' : ''}>Thủ công (Vào Pool chung để Chủ shop tự giao)</option>
                            <option value="round_robin" ${routing.mode === 'round_robin' ? 'selected' : ''}>Tự động xoay vòng (Round-Robin đều cho các Sale)</option>
                        </select>
                    </div>
                    <div style="width:170px;">
                        <label class="field-label" for="inpSlaMinutes">Cảnh báo SLA (phút)</label>
                        <input type="number" id="inpSlaMinutes" class="input mono" min="1" max="1440" value="${Number(routing.slaMinutes || 15)}">
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" data-rma-act="save-routing"><i class="fa-solid fa-floppy-disk"></i> Lưu quy tắc</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-rma-act="dist-deals" ${routing.unassignedCount > 0 ? '' : 'disabled'}><i class="fa-solid fa-people-arrows"></i> Chia ngay Pool chung (${Number(routing.unassignedCount || 0)})</button>
                </div>
                ${refLinksHtml}
            `;
        }

        async function saveRoutingSettings() {
            const mode = document.getElementById('selRoutingMode')?.value || 'manual';
            const slaMinutes = parseInt(document.getElementById('inpSlaMinutes')?.value, 10) || 15;
            try {
                const updated = await studioApi('/api/deals/routing', 'PATCH', { mode, slaMinutes });
                renderRoutingControlBar(updated);
                await renderLeads();
                window.showToast(mode === 'round_robin'
                    ? `Đã bật Tự động chia Lead xoay vòng (SLA ${slaMinutes} phút)!`
                    : `Đã lưu chế độ chia Thủ công (SLA ${slaMinutes} phút).`);
            } catch (err) {
                window.showToast(err.message, 'warn');
            }
        }

        async function distributePoolDeals() {
            try {
                const res = await studioApi('/api/deals/routing/distribute', 'POST', {});
                await renderLeads();
                window.showToast(res.distributedCount > 0
                    ? `Đã chia đều ${res.distributedCount} khách từ Pool chung cho đội Sale theo vòng xoay!`
                    : 'Hiện không còn khách mới nào trong Pool chung.');
            } catch (err) {
                window.showToast(err.message, 'warn');
            }
        }

        function renderFilteredDeals() {
            const output = document.getElementById('leadsListBox');
            const stageVal = document.getElementById('leadStageFilter')?.value || 'ALL';
            const q = (document.getElementById('leadSearchInput')?.value || '').trim().toLowerCase();
            const filtered = serverLeadRows.filter(d => {
                if (stageVal !== 'ALL' && d.stage !== stageVal) return false;
                if (!q) return true;
                return [d.customer_name, d.phone, d.email, d.unit_code, d.project_name, d.assigned_user_name]
                    .filter(Boolean).join(' ').toLowerCase().includes(q);
            });
            output.innerHTML = filtered.length ? filtered.map(dealCard).join('') : 'Không có Deal phù hợp bộ lọc hiện tại.';
        }

        async function renderLeads() {
            const filter = document.getElementById('leadProjectFilter').value;
            const request = ++leadRequest;
            const output = document.getElementById('leadsListBox');
            const exportButton = document.getElementById('dealCsv');
            serverLeadRows = [];
            exportButton.disabled = true;
            const projectId = serverProjectIds.get(activeSlug);
            if (!studioSignedIn) {
                renderRoutingControlBar(null);
                renderAnalyticsStrip(null);
                renderUpcomingBookingsPanel(null);
                output.textContent = 'Đăng nhập để mở Hộp Deal CRM.';
                return;
            }
            if (!projectId && filter !== 'all') {
                renderRoutingControlBar(null);
                renderAnalyticsStrip(null);
                renderUpcomingBookingsPanel(null);
                output.textContent = 'Chọn dự án trên máy chủ hoặc chọn Tất cả dự án.';
                return;
            }
            output.textContent = 'Đang tải Deal…';
            try {
                const path = filter === 'all' ? '/api/deals' : '/api/re-projects/' + encodeURIComponent(projectId) + '/deals';
                const analyticsPath = filter === 'all' ? '/api/deals/analytics' : '/api/deals/analytics?projectId=' + encodeURIComponent(projectId);
                const bookingsPath = filter === 'all' ? '/api/bookings' : '/api/bookings?projectId=' + encodeURIComponent(projectId);
                const [{ deals }, analytics, routing, bookingsRes] = await Promise.all([
                    studioApi(path),
                    studioApi(analyticsPath).catch(() => null),
                    studioApi('/api/deals/routing').catch(() => null),
                    studioApi(bookingsPath).catch(() => null),
                ]);
                if (request !== leadRequest) return;
                serverLeadRows = deals;
                exportButton.disabled = !deals.length;
                renderRoutingControlBar(routing);
                renderAnalyticsStrip(analytics);
                renderUpcomingBookingsPanel(bookingsRes?.bookings || []);
                renderFilteredDeals();
            } catch (error) {
                if (request === leadRequest) output.textContent = error.message;
            }
        }

        function dealCard(deal) {
            const phone = deal.phone.replace(/\D/g, '');
            const assigneeLabel = deal.assigned_user_name || (deal.assigned_user_id ? deal.assigned_user_id : 'Chưa phân công (Pool chung)');
            const slaBadge = deal.is_sla_breached
                ? `<span class="sla-breach-pill"><i class="fa-solid fa-clock"></i> Quá hạn SLA ${Number(deal.sla_minutes || 15)}p (${Number(deal.age_minutes || 0)}p chưa xử lý)</span>`
                : '';
            const assigneeSelect = isStudioManager()
                ? `<label>Phân công phụ trách <select class="select" name="assigned_user_id">
                    <option value="">— Chưa phân công (Pool chung) —</option>
                    ${studioTeam.map(m => `<option value="${esc(m.id)}" ${m.id === deal.assigned_user_id ? 'selected' : ''}>${esc(m.name)} (${esc(m.role)})</option>`).join('')}
                  </select></label>`
                : '';
            return `<section class="item-box" data-deal-id="${esc(deal.id)}" style="min-width:0;overflow-wrap:anywhere${deal.is_sla_breached ? ';border-color:#fca5a5;' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <div><strong>${esc(deal.customer_name)}</strong> · ${esc(deal.project_name)}</div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                        ${slaBadge}
                        <span class="pill pill-proto" style="font-size:0.75rem;">Phụ trách: ${esc(assigneeLabel)}</span>
                    </div>
                </div>
                <p style="margin:0;">${esc(deal.interest || '')}${deal.email ? (deal.interest ? ' · ' : '') + esc(deal.email) : ''}</p>
                ${phone ? `<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;"><a href="tel:${phone}">Gọi ${esc(deal.phone)}</a><a href="https://zalo.me/${phone}" target="_blank" rel="noopener">Nhắn Zalo</a></div>` : ''}
                <form data-deal-action="stage">
                    <label>Giai đoạn <select class="select" name="stage">${options(DEAL_STAGE_LABELS, deal.stage)}</select></label>
                    ${assigneeSelect}
                    <label>Mã căn <input class="input" name="unit_code" maxlength="80" value="${esc(deal.unit_code)}"></label>
                    <label>Ghi chú <textarea class="input" name="note" maxlength="1200">${esc(deal.note)}</textarea></label>
                    <button type="submit" class="btn btn-secondary btn-sm">Lưu Deal</button>
                    <small>Giữ chỗ chỉ là ghi nhận nội bộ, không thu tiền qua trang này.</small>
                </form>
                <details data-deal-history="quotes">
                    <summary>Báo giá (${deal.quote_count})</summary>
                    <div data-history-list></div>
                    <form data-deal-action="quotes">
                        <label>Mã căn <input class="input" name="unit_code" maxlength="80" value="${esc(deal.unit_code)}"></label>
                        <label>Giá báo (VND) <input class="input" name="price_vnd" type="number" min="1" step="1" required></label>
                        <label>Chiết khấu <input class="input" name="discount_note" maxlength="1000"></label>
                        <label>Tiến độ thanh toán <textarea class="input" name="payment_plan" maxlength="3000"></textarea></label>
                        <label>Thông tin khoản vay <textarea class="input" name="loan_summary" maxlength="2000"></textarea></label>
                        <button type="submit" class="btn btn-secondary btn-sm">Tạo bản báo giá</button>
                    </form>
                </details>
                <details data-deal-history="bookings">
                    <summary>Lịch xem nhà mẫu${deal.last_booking_at ? ' · ' + esc(localDate(deal.last_booking_at)) : ''}</summary>
                    <div data-history-list></div>
                    <form data-deal-action="bookings">
                        <label>Thời gian <input class="input" name="scheduled_at" type="datetime-local" required></label>
                        <label>Địa điểm <input class="input" name="location" maxlength="300" required></label>
                        <label>Ghi chú <input class="input" name="note" maxlength="1200"></label>
                        <button type="submit" class="btn btn-secondary btn-sm">Đặt lịch</button>
                    </form>
                </details>
                <p role="status" data-deal-result></p>
            </section>`;
        }

        async function copyQuotePublicLink(relUrl) {
            const fullUrl = window.location.origin + relUrl;
            try {
                await navigator.clipboard.writeText(fullUrl);
                window.showToast('Đã sao chép link báo giá để gửi Zalo.');
            } catch {
                window.prompt('Sao chép liên kết báo giá:', fullUrl);
            }
        }

        async function markQuoteStatus(quoteId, status, button) {
            const panel = button.closest('[data-deal-history]');
            const card = button.closest('[data-deal-id]');
            const result = card.querySelector('[data-deal-result]');
            button.disabled = true;
            try {
                await studioApi('/api/quotes/' + encodeURIComponent(quoteId), 'PATCH', { status });
                if (panel) await loadDealHistory(panel);
                result.textContent = 'Đã cập nhật trạng thái báo giá.';
            } catch (error) {
                result.textContent = error.message;
                button.disabled = false;
            }
        }

        async function loadDealHistory(panel) {
            const key = panel.dataset.dealHistory;
            const card = panel.closest('[data-deal-id]');
            const list = panel.querySelector('[data-history-list]');
            list.textContent = 'Đang tải…';
            try {
                const records = (await studioApi(dealUrl(card.dataset.dealId) + '/' + key))[key];
                list.innerHTML = records.length ? records.map(record => key === 'quotes'
                    ? `<div class="item-box" style="margin:8px 0;min-width:0;overflow-wrap:anywhere;">
                        <div><strong>v${record.version}</strong> · ${esc(new Intl.NumberFormat('vi-VN').format(record.price_vnd))} ₫ · <span class="pill pill-proto">${esc(record.status)}</span></div>
                        <div style="font-size:0.84rem;color:var(--text-secondary);">${[record.unit_code, record.discount_note, record.payment_plan, record.loan_summary].filter(Boolean).map(esc).join(' · ')}</div>
                        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                            ${record.publicUrl ? `<a class="btn btn-secondary btn-xs" href="${esc(record.publicUrl)}" target="_blank" rel="noopener">${studioLang === 'en' ? 'Open Quote (VI)' : 'Mở báo giá (VI)'}</a>
                            <a class="btn btn-secondary btn-xs" href="${esc(record.publicUrl + '?lang=en')}" target="_blank" rel="noopener">${studioLang === 'en' ? 'Open Quote (EN)' : 'Bản Tiếng Anh (EN)'}</a>
                            <button type="button" class="btn btn-secondary btn-xs" data-rma-copy-quote="${esc(record.publicUrl + (studioLang === 'en' ? '?lang=en' : ''))}">${studioLang === 'en' ? 'Copy Share Link' : 'Sao chép link gửi Zalo'}</button>` : ''}
                            ${record.status === 'DRAFT' ? `<button type="button" class="btn btn-primary btn-xs" data-rma-qsent="${esc(record.id)}">${studioLang === 'en' ? 'Mark as Sent' : 'Đánh dấu đã gửi'}</button>` : ''}
                        </div>
                    </div>`
                    : `<form data-deal-action="booking-status" data-booking-id="${esc(record.id)}">
                        <p>${esc(localDate(record.scheduled_at))} · ${esc(record.location)}${record.note ? ' · ' + esc(record.note) : ''}</p>
                        <label>Trạng thái lịch hẹn <select class="select" name="status">${options(BOOKING_LABELS, record.status)}</select></label>
                        <label>Giờ mới (nếu đổi lịch) <input class="input" name="scheduled_at" type="datetime-local"></label>
                        <button type="submit" class="btn btn-secondary btn-sm">Cập nhật lịch</button>
                    </form>`).join('') : 'Chưa có dữ liệu.';
            } catch (error) {
                list.textContent = error.message;
            }
        }

        const dealList = document.getElementById('leadsListBox');
        dealList.addEventListener('toggle', event => {
            if (event.target.matches('[data-deal-history][open]')) loadDealHistory(event.target);
        }, true);
        dealList.addEventListener('submit', async event => {
            const form = event.target.closest('[data-deal-action]');
            if (!form) return;
            event.preventDefault();
            if (!studioSignedIn) return;
            const card = form.closest('[data-deal-id]');
            const action = form.dataset.dealAction;
            const result = card.querySelector('[data-deal-result]');
            const submit = form.querySelector('button[type="submit"]');
            const payload = Object.fromEntries(new FormData(form));
            if (action === 'stage' && Object.hasOwn(payload, 'assigned_user_id')) {
                payload.assigned_user_id = payload.assigned_user_id === '' ? null : payload.assigned_user_id;
            }
            if (action === 'quotes') payload.price_vnd = Number(payload.price_vnd);
            if (payload.scheduled_at) payload.scheduled_at = new Date(payload.scheduled_at).toISOString();
            else delete payload.scheduled_at;
            const path = action === 'stage' ? dealUrl(card.dataset.dealId) :
                action === 'booking-status' ? '/api/bookings/' + encodeURIComponent(form.dataset.bookingId) :
                dealUrl(card.dataset.dealId) + '/' + action;
            submit.disabled = true;
            try {
                const saved = await studioApi(path, action === 'stage' || action === 'booking-status' ? 'PATCH' : 'POST', payload);
                const storedDeal = serverLeadRows.find(deal => deal.id === card.dataset.dealId);
                if (saved.deal && storedDeal) {
                    Object.assign(storedDeal, saved.deal);
                    const badge = card.querySelector('.pill-proto');
                    if (badge) badge.textContent = 'Phụ trách: ' + (saved.deal.assigned_user_name || 'Chưa phân công (Pool chung)');
                }
                if (action === 'quotes' || action === 'bookings') form.reset();
                const panel = form.closest('[data-deal-history]');
                if (panel) {
                    if (action === 'quotes') {
                        if (storedDeal) storedDeal.quote_count = saved.quote.version;
                        panel.querySelector('summary').textContent = 'Báo giá (' + saved.quote.version + ')';
                    } else {
                        panel.querySelector('summary').textContent = 'Lịch xem nhà mẫu · ' + localDate(saved.booking.scheduled_at);
                    }
                    await loadDealHistory(panel);
                }
                result.textContent = 'Đã cập nhật.';
                const fVal = document.getElementById('leadProjectFilter').value;
                const pId = serverProjectIds.get(activeSlug);
                const aPath = fVal === 'all' ? '/api/deals/analytics' : (pId ? '/api/deals/analytics?projectId=' + encodeURIComponent(pId) : null);
                if (aPath) studioApi(aPath).then(renderAnalyticsStrip).catch(() => {});
            } catch (error) {
                result.textContent = error.message;
            } finally {
                submit.disabled = false;
            }
        });

        function exportLeadsCsv() {
            const rows = [['MaDeal','DuAn','HoTen','SDT','Email','QuanTam','Nguon','GiaiDoan','ThoiGian','GhiChu']];
            serverLeadRows.forEach(deal => rows.push([deal.id,deal.project_name,deal.customer_name,deal.phone,deal.email,deal.interest,deal.source,DEAL_STAGE_LABELS[deal.stage],deal.created_at,deal.note]));
            const csv = '\uFEFF' + rows.map(row => row.map(cell => '"' + String(cell ?? '').replace(/^\s*[=+@-]/, prefix => "'" + prefix).replace(/"/g, '""') + '"').join(',')).join('\n');
            const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8;'}));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'bestsell-deals.csv';
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }

        /* PRO MEDIA LIBRARY (2-AXIS: SLOT x INDUSTRY + INLINE EDIT + MULTI-DROP UPLOAD) */
        let mediaTarget = null;
        let mediaActiveTab = 'stock';
        let shopMediaRows = [];
        let editingMediaId = null;
        let pendingUploadFiles = [];

        function resolveThumbSrc(val) {
            if (!val) return 'assets/images/re_en_emerald_marina_hero.jpg';
            if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('/') || val.startsWith('data:')) return val;
            return val;
        }

        function syncMediaThumb(thumbId, val) {
            const el = document.getElementById(thumbId);
            if (el) el.src = resolveThumbSrc(val);
        }

        function presetToIndustry(presetKey) {
            const map = { condo: 're-condo', township: 're-township', resort: 're-resort', land: 're-land' };
            return map[presetKey] || 're-condo';
        }

        function industryLabel(key) {
            const found = (window.ReMasterStore.MEDIA_INDUSTRIES || []).find(i => i.key === key);
            return found ? (studioLang === 'en' ? found.en : found.vi) : key;
        }

        function slotMeta(key) {
            return (window.ReMasterStore.MEDIA_SLOTS || []).find(s => s.key === key) || { key, vi: key, en: key, ratio: '16:9', specVi: '', specEn: '' };
        }

        function slotLabel(key) {
            const found = slotMeta(key);
            return studioLang === 'en' ? found.en : found.vi;
        }

        function updateMediaTabLabels() {
            const en = studioLang === 'en';
            const stockCount = (window.ReMasterStore.IMAGE_LIBRARY || []).length;
            const shopCount = shopMediaRows.length;
            const bStock = document.getElementById('mTabStock');
            const bShop = document.getElementById('mTabShop');
            const bUp = document.getElementById('mTabUpload');
            if (bStock) bStock.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${en ? 'Curated Stock' : 'Kho ảnh mẫu'} (${stockCount})`;
            if (bShop) bShop.innerHTML = `<i class="fa-solid fa-folder-open"></i> ${en ? 'Shop Library' : 'Ảnh cửa hàng'} (${shopCount})`;
            if (bUp) bUp.innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> ${en ? 'Upload Photos' : 'Tải ảnh từ máy'}`;
        }

        function updateMediaSpecBanner(slotKey) {
            const el = document.getElementById('mediaSpecBanner');
            if (!el) return;
            const en = studioLang === 'en';
            const sm = slotMeta(slotKey || 'all');
            el.innerHTML = `
                <div><i class="fa-solid fa-crop-simple" style="color:#2563eb;margin-right:6px;"></i><strong>${esc(en ? sm.en : sm.vi)}:</strong> ${esc(en ? (sm.specEn || '') : (sm.specVi || ''))}</div>
                <span class="pill pill-proto mono" style="font-size:0.72rem;">${en ? 'Ratio' : 'Tỷ lệ'}: ${esc(sm.ratio || '16:9')}</span>
            `;
        }

        function updateUploadSpecBanner() {
            const el = document.getElementById('uploadSpecBanner');
            const sel = document.getElementById('upMediaSlot');
            if (!el || !sel) return;
            const en = studioLang === 'en';
            const sm = slotMeta(sel.value || 'hero');
            el.innerHTML = `
                <div><i class="fa-solid fa-wand-magic-sparkles" style="color:#2563eb;margin-right:6px;"></i><strong>${en ? 'Auto-Optimize:' : 'Tự động tối ưu chuẩn Web:'}</strong> ${esc(en ? (sm.specEn || '') : (sm.specVi || ''))}</div>
                <span class="pill pill-live mono" style="font-size:0.72rem;">Max 1600px • Web JPEG</span>
            `;
        }

        function renderMediaIndustryChips() {
            const box = document.getElementById('mediaIndustryChips');
            if (!box) return;
            const en = studioLang === 'en';
            const activeInd = document.getElementById('mediaFilterIndustry')?.value || 'all';
            const inds = window.ReMasterStore.MEDIA_INDUSTRIES || [];
            box.innerHTML = inds.map(i => `
                <button type="button" class="media-chip ${activeInd === i.key ? 'active' : ''}" data-rma-m-ind="${esc(i.key)}">${esc(en ? i.en : i.vi)}</button>
            `).join('');
        }

        function setMediaIndustryFilter(indKey) {
            const sel = document.getElementById('mediaFilterIndustry');
            if (sel) sel.value = indKey;
            renderMediaGrid();
        }

        function populateMediaSelects() {
            const en = studioLang === 'en';
            const inds = window.ReMasterStore.MEDIA_INDUSTRIES || [];
            const slots = window.ReMasterStore.MEDIA_SLOTS || [];
            const fInd = document.getElementById('mediaFilterIndustry');
            const fSlot = document.getElementById('mediaFilterSlot');
            const uInd = document.getElementById('upMediaIndustry');
            const uSlot = document.getElementById('upMediaSlot');
            if (fInd) fInd.innerHTML = inds.map(i => `<option value="${esc(i.key)}">${esc(en ? i.en : i.vi)}</option>`).join('');
            if (fSlot) fSlot.innerHTML = slots.map(s => `<option value="${esc(s.key)}">${esc(en ? s.en : s.vi)}</option>`).join('');
            if (uInd) uInd.innerHTML = inds.filter(i => i.key !== 'all').map(i => `<option value="${esc(i.key)}">${esc(en ? i.en : i.vi)}</option>`).join('');
            if (uSlot) uSlot.innerHTML = slots.filter(s => s.key !== 'all').map(s => `<option value="${esc(s.key)}">${esc(en ? s.en : s.vi)}</option>`).join('');
        }

        async function openMediaPicker(spec = {}) {
            mediaTarget = spec;
            editingMediaId = null;
            pendingUploadFiles = [];
            const qBox = document.getElementById('mediaUploadQueue');
            if (qBox) qBox.innerHTML = '';
            populateMediaSelects();
            const en = studioLang === 'en';
            const slotVal = spec.slot || 'all';
            const indVal = spec.industry || 'all';
            document.getElementById('mediaFilterSlot').value = slotVal;
            document.getElementById('mediaFilterIndustry').value = indVal;
            document.getElementById('mediaFilterSearch').value = '';
            document.getElementById('upMediaSlot').value = slotVal === 'all' ? 'hero' : slotVal;
            document.getElementById('upMediaIndustry').value = indVal === 'all' ? presetToIndustry(workingProj.presetKey) : indVal;
            document.getElementById('mediaModalHeading').textContent = en
                ? 'Core Media Library Pro (Region × Industry)'
                : 'Thư viện quản lý ảnh Pro (Vùng hiển thị × Lĩnh vực)';
            document.getElementById('mediaModalContext').textContent = spec.mode === 'manage'
                ? (en ? 'Browse, re-tag, batch-upload, or delete reusable photos across all industries and regions.' : 'Quản lý, lọc 2 trục vùng & lĩnh vực, chỉnh sửa nhãn SEO, kéo-thả nhiều ảnh hoặc xóa ảnh cửa hàng.')
                : (en ? `Picking image for: ${slotLabel(slotVal)} • Suggested industry: ${industryLabel(indVal)}` : `Đang chọn ảnh cho: ${spec.label || slotLabel(slotVal)} • Gợi ý lĩnh vực: ${industryLabel(indVal)}`);
            document.getElementById('mediaLibraryModal').classList.add('open');
            updateUploadSpecBanner();
            if (studioSignedIn && isStudioManager() && !shopMediaRows.length) {
                studioApi('/api/media').then(r => { shopMediaRows = Array.isArray(r.items) ? r.items : []; updateMediaTabLabels(); }).catch(() => {});
            }
            updateMediaTabLabels();
            switchMediaTab('stock');
        }

        function closeMediaModal() {
            document.getElementById('mediaLibraryModal').classList.remove('open');
        }

        async function switchMediaTab(tab) {
            mediaActiveTab = tab;
            editingMediaId = null;
            ['stock', 'shop', 'upload'].forEach(k => {
                const btn = document.getElementById('mTab' + k[0].toUpperCase() + k.slice(1));
                if (btn) btn.className = 'btn btn-sm ' + (k === tab ? 'btn-primary' : 'btn-secondary');
            });
            document.getElementById('mediaBrowsePane').style.display = tab === 'upload' ? 'none' : 'block';
            document.getElementById('mediaUploadPane').style.display = tab === 'upload' ? 'block' : 'none';
            if (tab === 'shop') {
                await loadShopMediaFromServer();
            } else if (tab === 'stock') {
                renderMediaGrid();
            } else if (tab === 'upload') {
                updateUploadSpecBanner();
                const st = document.getElementById('upMediaStatus');
                const btn = document.getElementById('btnUpMediaSubmit');
                const canUp = studioSignedIn && isStudioManager();
                if (btn) btn.disabled = !canUp;
                if (st) st.textContent = canUp ? '' : (studioLang === 'en' ? 'Sign in as Store Owner to upload images to server.' : 'Đăng nhập tài khoản Chủ shop để tải ảnh lên máy chủ.');
            }
        }

        async function loadShopMediaFromServer() {
            const statusEl = document.getElementById('mediaGridStatus');
            const grid = document.getElementById('mediaPickerGrid');
            if (!studioSignedIn || !isStudioManager()) {
                shopMediaRows = [];
                updateMediaTabLabels();
                statusEl.textContent = studioLang === 'en' ? 'Sign in as Store Owner to view and manage uploaded shop media.' : 'Đăng nhập tài khoản Chủ shop để xem và quản lý ảnh đã tải lên của cửa hàng.';
                grid.innerHTML = '';
                return;
            }
            statusEl.textContent = studioLang === 'en' ? 'Loading shop media…' : 'Đang tải thư viện ảnh cửa hàng…';
            try {
                const res = await studioApi('/api/media');
                shopMediaRows = Array.isArray(res.items) ? res.items : [];
                updateMediaTabLabels();
                renderMediaGrid();
            } catch (err) {
                statusEl.textContent = err.message;
                grid.innerHTML = '';
            }
        }

        function openInlineEditMedia(id) {
            editingMediaId = editingMediaId === id ? null : id;
            renderMediaGrid();
        }

        async function saveInlineEditMedia(id) {
            const title = document.getElementById('editMTitle_' + id)?.value.trim();
            const altText = document.getElementById('editMAlt_' + id)?.value.trim() || '';
            const industry = document.getElementById('editMInd_' + id)?.value;
            const slot = document.getElementById('editMSlot_' + id)?.value;
            if (!title) {
                window.showToast('Tên ảnh không được để trống.', 'warn');
                return;
            }
            try {
                const res = await studioApi('/api/media/' + encodeURIComponent(id), 'PATCH', { title, altText, industry, slot });
                shopMediaRows = shopMediaRows.map(x => x.id === id ? res.item : x);
                editingMediaId = null;
                renderMediaGrid();
                window.showToast(studioLang === 'en' ? 'Media tags & SEO saved!' : 'Đã cập nhật tên, SEO Alt và phân loại vùng/lĩnh vực!');
            } catch (err) {
                window.showToast(err.message, 'warn');
            }
        }

        function renderMediaGrid() {
            const en = studioLang === 'en';
            const slotFilter = document.getElementById('mediaFilterSlot').value || 'all';
            const indFilter = document.getElementById('mediaFilterIndustry').value || 'all';
            const q = (document.getElementById('mediaFilterSearch').value || '').trim().toLowerCase();
            const grid = document.getElementById('mediaPickerGrid');
            const statusEl = document.getElementById('mediaGridStatus');
            const isManageOnly = mediaTarget?.mode === 'manage';

            updateMediaTabLabels();
            updateMediaSpecBanner(slotFilter);
            renderMediaIndustryChips();

            const source = mediaActiveTab === 'stock'
                ? (window.ReMasterStore.IMAGE_LIBRARY || []).map(it => ({
                    id: null,
                    url: it.path,
                    title: en && it.labelEn ? it.labelEn : it.label,
                    altText: it.labelEn || '',
                    industry: it.industry || 'general',
                    slot: it.slot || 'gallery',
                    ratio: it.ratio || '16:9',
                    sizeBytes: null
                }))
                : shopMediaRows;

            const filtered = source.filter(it => {
                if (slotFilter !== 'all' && it.slot !== slotFilter) return false;
                if (indFilter !== 'all' && it.industry !== indFilter) return false;
                if (q && !(it.title + ' ' + (it.altText || '') + ' ' + industryLabel(it.industry) + ' ' + slotLabel(it.slot)).toLowerCase().includes(q)) return false;
                return true;
            });

            statusEl.textContent = en
                ? `Showing ${filtered.length} of ${source.length} assets (${slotLabel(slotFilter)} • ${industryLabel(indFilter)}).`
                : `Hiển thị ${filtered.length} / ${source.length} ảnh (${slotLabel(slotFilter)} • ${industryLabel(indFilter)}).`;

            if (!filtered.length) {
                grid.innerHTML = `<div style="grid-column:1/-1;padding:18px;border:1px dashed var(--border-color);border-radius:12px;color:var(--text-secondary);font-size:0.86rem;">
                    ${en ? 'No images match this region & industry filter. Try switching to "All Industries" / "All Regions" or upload a new photo.' : 'Chưa có ảnh khớp bộ lọc vùng & lĩnh vực này. Bạn có thể chọn "Tất cả lĩnh vực" / "Tất cả vùng" hoặc tải ảnh mới từ máy.'}
                </div>`;
                return;
            }

            const indsOpt = (window.ReMasterStore.MEDIA_INDUSTRIES || []).filter(i => i.key !== 'all');
            const slotsOpt = (window.ReMasterStore.MEDIA_SLOTS || []).filter(s => s.key !== 'all');

            grid.innerHTML = filtered.map(it => {
                const isEditing = it.id && editingMediaId === it.id;
                const editForm = isEditing ? `
                    <div class="media-edit-box">
                        <input type="text" class="input" id="editMTitle_${esc(it.id)}" value="${esc(it.title)}" placeholder="Tên ảnh">
                        <input type="text" class="input" id="editMAlt_${esc(it.id)}" value="${esc(it.altText || '')}" placeholder="Mô tả SEO (Alt text)">
                        <select class="select" id="editMSlot_${esc(it.id)}">
                            ${slotsOpt.map(s => `<option value="${esc(s.key)}" ${it.slot === s.key ? 'selected' : ''}>${esc(en ? s.en : s.vi)}</option>`).join('')}
                        </select>
                        <select class="select" id="editMInd_${esc(it.id)}">
                            ${indsOpt.map(i => `<option value="${esc(i.key)}" ${it.industry === i.key ? 'selected' : ''}>${esc(en ? i.en : i.vi)}</option>`).join('')}
                        </select>
                        <div style="display:flex;gap:6px;">
                            <button type="button" class="btn btn-primary btn-xs" style="flex:1;" data-rma-m-save="${esc(it.id)}"><i class="fa-solid fa-check"></i> Lưu nhãn</button>
                            <button type="button" class="btn btn-secondary btn-xs" data-rma-act="m-cancel">Hủy</button>
                        </div>
                    </div>
                ` : '';

                return `
                <article class="media-card">
                    <img src="${esc(resolveThumbSrc(it.url))}" alt="${esc(it.altText || it.title)}">
                    <div class="media-card-body">
                        <div style="display:flex;gap:5px;flex-wrap:wrap;">
                            <span class="pill pill-proto" style="font-size:0.7rem;">${esc(industryLabel(it.industry))}</span>
                            <span class="pill pill-live" style="font-size:0.7rem;">${esc(slotLabel(it.slot))}</span>
                            ${it.ratio ? `<span class="pill pill-neutral mono" style="font-size:0.68rem;">${esc(it.ratio)}</span>` : ''}
                        </div>
                        <strong style="font-size:0.84rem;line-height:1.3;">${esc(it.title)}</strong>
                        ${it.altText && it.id ? `<span class="muted-text" style="font-size:0.72rem;">SEO Alt: ${esc(it.altText)}</span>` : ''}
                        ${it.sizeBytes ? `<span class="muted-text mono" style="font-size:0.72rem;">${Math.max(1, Math.round(it.sizeBytes / 1024))} KB • ${esc((it.mimeType || 'image').replace('image/', '').toUpperCase())}</span>` : ''}
                        ${editForm}
                        <div style="margin-top:auto;display:flex;gap:6px;flex-wrap:wrap;padding-top:4px;">
                            ${!isManageOnly ? `<button type="button" class="btn btn-primary btn-xs" style="flex:1;" data-rma-m-sel="${esc(it.url)}">${en ? 'Use Image' : 'Chọn ảnh này'}</button>` : `<button type="button" class="btn btn-secondary btn-xs" style="flex:1;" data-rma-m-copy="${esc(it.url)}">${en ? 'Copy URL' : 'Sao chép đường dẫn'}</button>`}
                            ${it.id ? `<button type="button" class="btn btn-secondary btn-xs" data-rma-m-edit="${esc(it.id)}" title="Sửa tên, SEO Alt &amp; phân loại"><i class="fa-solid fa-pen"></i></button>` : ''}
                            ${it.id ? `<button type="button" class="btn btn-danger-outline btn-xs" data-rma-m-del="${esc(it.id)}" aria-label="Xóa ảnh"><i class="fa-solid fa-trash"></i></button>` : ''}
                        </div>
                    </div>
                </article>`;
            }).join('');
        }

        function selectMediaUrl(url) {
            if (!mediaTarget) return;
            if (mediaTarget.inputId) {
                const inp = document.getElementById(mediaTarget.inputId);
                if (inp) inp.value = url;
                if (mediaTarget.thumbId) syncMediaThumb(mediaTarget.thumbId, url);
                if (mediaTarget.inputId === 'fHeroImg') workingProj.hero.coverImage = url;
                if (mediaTarget.inputId === 'fLocImg') workingProj.location.mapImage = url;
                if (mediaTarget.inputId === 'fSeoOgImg') {
                    workingProj.seo = workingProj.seo || {};
                    workingProj.seo.ogImage = url;
                }
            } else if (Number.isInteger(mediaTarget.layoutIdx) && workingProj.layouts[mediaTarget.layoutIdx]) {
                workingProj.layouts[mediaTarget.layoutIdx].image = url;
                renderLayoutsEditor();
            } else if (Number.isInteger(mediaTarget.newsIdx) && workingProj.news[mediaTarget.newsIdx]) {
                workingProj.news[mediaTarget.newsIdx].image = url;
                renderNewsEditor();
            } else if (Number.isInteger(mediaTarget.legalIdx) && workingProj.legalProgress[mediaTarget.legalIdx]) {
                workingProj.legalProgress[mediaTarget.legalIdx].image = url;
                renderLegalEditor();
            } else if (mediaTarget.addToGallery) {
                workingProj.gallery = Array.isArray(workingProj.gallery) ? workingProj.gallery : [];
                workingProj.gallery.push({ url, caption: 'Phối cảnh & tiện ích dự án' });
                renderGalleryEditor();
            } else if (Number.isInteger(mediaTarget.galleryIdx) && Array.isArray(workingProj.gallery) && workingProj.gallery[mediaTarget.galleryIdx]) {
                workingProj.gallery[mediaTarget.galleryIdx].url = url;
                renderGalleryEditor();
            }
            closeMediaModal();
            window.showToast(studioLang === 'en' ? 'Image updated! Click Save Draft to persist.' : 'Đã đổi ảnh! Bấm Lưu nháp để ghi lên máy chủ.');
        }

        async function copyMediaUrl(url) {
            try { await navigator.clipboard.writeText(url); } catch {}
            window.showToast(studioLang === 'en' ? 'Image path copied.' : 'Đã sao chép đường dẫn ảnh.');
        }

        async function deleteShopMedia(id) {
            try {
                await studioApi('/api/media/' + encodeURIComponent(id), 'DELETE');
                shopMediaRows = shopMediaRows.filter(x => x.id !== id);
                renderMediaGrid();
                window.showToast(studioLang === 'en' ? 'Image deleted from library.' : 'Đã xóa ảnh khỏi thư viện cửa hàng.');
            } catch (err) {
                window.showToast(err.message, 'warn');
            }
        }

        function handleMediaDrop(event) {
            event.preventDefault();
            document.getElementById('mediaDropzone')?.classList.remove('dragover');
            if (event.dataTransfer?.files?.length) {
                previewPendingUploads(event.dataTransfer.files);
            }
        }

        async function previewPendingUploads(fileList) {
            const files = Array.from(fileList || []).filter(f => /^image\/(jpeg|png|webp)$/i.test(f.type)).slice(0, 8);
            const queueBox = document.getElementById('mediaUploadQueue');
            const statusEl = document.getElementById('upMediaStatus');
            if (!files.length) {
                pendingUploadFiles = [];
                if (queueBox) queueBox.innerHTML = '';
                if (statusEl) statusEl.textContent = 'Chỉ hỗ trợ tệp JPG, PNG hoặc WebP.';
                return;
            }
            pendingUploadFiles = [];
            if (queueBox) queueBox.innerHTML = '<div class="muted-text" style="font-size:0.8rem;">Đang phân tích &amp; nén ảnh tối ưu…</div>';
            for (const f of files) {
                const compressed = await fileToCompressedMeta(f);
                pendingUploadFiles.push({
                    file: f,
                    defaultTitle: f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 120) || 'Ảnh tải lên',
                    ...compressed
                });
            }
            if (pendingUploadFiles.length === 1 && !document.getElementById('upMediaTitle').value.trim()) {
                document.getElementById('upMediaTitle').value = pendingUploadFiles[0].defaultTitle;
            }
            if (queueBox) {
                queueBox.innerHTML = pendingUploadFiles.map((item, idx) => `
                    <div class="media-queue-item">
                        <img src="${item.dataUrl}" alt="${esc(item.defaultTitle)}">
                        <div style="min-width:0;flex:1;">
                            <div style="font-weight:700;font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.defaultTitle)}</div>
                            <div class="muted-text mono" style="font-size:0.7rem;">${item.width}×${item.height}px • ${Math.round(item.origBytes / 1024)} KB → <strong>${Math.round(item.compBytes / 1024)} KB</strong></div>
                        </div>
                        <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm-up="${idx}" aria-label="Bỏ tệp">×</button>
                    </div>
                `).join('');
            }
            if (statusEl) statusEl.textContent = `Đã sẵn sàng tải ${pendingUploadFiles.length} ảnh tối ưu lên máy chủ.`;
        }

        function renderUploadQueueList() {
            const queueBox = document.getElementById('mediaUploadQueue');
            if (!queueBox) return;
            queueBox.innerHTML = pendingUploadFiles.map((item, idx) => `
                <div class="media-queue-item">
                    <img src="${item.dataUrl}" alt="${esc(item.defaultTitle)}">
                    <div style="min-width:0;flex:1;">
                        <div style="font-weight:700;font-size:0.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(item.defaultTitle)}</div>
                        <div class="muted-text mono" style="font-size:0.7rem;">${item.width}×${item.height}px • ${Math.round(item.origBytes / 1024)} KB → <strong>${Math.round(item.compBytes / 1024)} KB</strong></div>
                    </div>
                    <button type="button" class="btn btn-danger-outline btn-xs" data-rma-rm-up="${idx}" aria-label="Bỏ tệp">×</button>
                </div>
            `).join('');
        }

        function fileToCompressedMeta(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
                reader.onload = () => {
                    const img = new Image();
                    img.onerror = () => resolve({ dataUrl: reader.result, width: 0, height: 0, origBytes: file.size, compBytes: file.size });
                    img.onload = () => {
                        const maxDim = 1600;
                        let { width, height } = img;
                        if (width <= maxDim && height <= maxDim && file.size <= 900 * 1024) {
                            resolve({ dataUrl: reader.result, width, height, origBytes: file.size, compBytes: file.size });
                            return;
                        }
                        const scale = Math.min(1, maxDim / Math.max(width, height));
                        const canvas = document.createElement('canvas');
                        canvas.width = Math.max(1, Math.round(width * scale));
                        canvas.height = Math.max(1, Math.round(height * scale));
                        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                        const out = canvas.toDataURL('image/jpeg', 0.86);
                        const compBytes = Math.round((out.length - out.indexOf(',') - 1) * 0.75);
                        resolve({ dataUrl: out, width: canvas.width, height: canvas.height, origBytes: file.size, compBytes });
                    };
                    img.src = reader.result;
                };
                reader.readAsDataURL(file);
            });
        }

        async function uploadMediaFromModal(event) {
            event.preventDefault();
            const statusEl = document.getElementById('upMediaStatus');
            const btn = document.getElementById('btnUpMediaSubmit');
            if (!pendingUploadFiles.length) {
                const rawFiles = document.getElementById('upMediaFile').files;
                if (rawFiles?.length) await previewPendingUploads(rawFiles);
            }
            if (!pendingUploadFiles.length) {
                statusEl.textContent = studioLang === 'en' ? 'Please drop or choose at least one image.' : 'Vui lòng kéo thả hoặc chọn ít nhất 1 tệp ảnh.';
                return;
            }
            btn.disabled = true;
            const customTitle = document.getElementById('upMediaTitle').value.trim();
            const altText = document.getElementById('upMediaAlt').value.trim();
            const industry = document.getElementById('upMediaIndustry').value;
            const slot = document.getElementById('upMediaSlot').value;
            const projectId = serverProjectIds.get(activeSlug) || null;
            let lastItem = null;
            try {
                for (let i = 0; i < pendingUploadFiles.length; i++) {
                    const item = pendingUploadFiles[i];
                    statusEl.textContent = studioLang === 'en'
                        ? `Uploading image ${i + 1}/${pendingUploadFiles.length}…`
                        : `Đang tải ảnh ${i + 1}/${pendingUploadFiles.length} lên máy chủ…`;
                    const title = pendingUploadFiles.length === 1
                        ? (customTitle || item.defaultTitle)
                        : (customTitle ? `${customTitle} #${i + 1}` : item.defaultTitle);
                    const res = await studioApi('/api/media', 'POST', {
                        title,
                        altText: altText || title,
                        industry,
                        slot,
                        projectId,
                        dataBase64: item.dataUrl
                    });
                    lastItem = res.item;
                }
                const uploadedCount = pendingUploadFiles.length;
                pendingUploadFiles = [];
                document.getElementById('mediaUploadForm').reset();
                document.getElementById('mediaUploadQueue').innerHTML = '';
                statusEl.textContent = studioLang === 'en' ? `Uploaded ${uploadedCount} photo(s) successfully!` : `Đã tải lên thành công ${uploadedCount} ảnh!`;
                if (uploadedCount === 1 && lastItem && mediaTarget && mediaTarget.mode !== 'manage') {
                    selectMediaUrl(lastItem.url);
                } else {
                    await switchMediaTab('shop');
                }
            } catch (err) {
                statusEl.textContent = err.message;
            } finally {
                btn.disabled = false;
            }
        }

        /* CREATE MODAL */
        function renderModalPresets() {
            const presets = Object.values(window.ReMasterStore.PRESET_META);
            document.getElementById('modalPresetGrid').innerHTML = presets.map(pr => `
                <button type="button" class="preset-opt ${selectedPresetForCreate === pr.key ? 'active' : ''}" data-rma-preset="${pr.key}">
                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
                        <i class="fa-solid ${pr.icon}" style="color:var(--primary-accent);"></i>
                        <strong style="font-size:0.86rem;">${esc(pr.label)}</strong>
                    </div>
                    <div style="font-size:0.76rem;color:var(--text-secondary);line-height:1.4;">${esc(pr.desc)}</div>
                </button>
            `).join('');

            const tSel = document.getElementById('newProjTheme');
            if (!tSel.options.length) {
                tSel.innerHTML = Object.values(window.ReMasterStore.THEMES).map(t => `<option value="${t.key}">${esc(t.name)}</option>`).join('');
            }
        }

        function openCreateModal() {
            renderModalPresets();
            document.getElementById('newProjName').value = '';
            document.getElementById('newProjSlug').value = '';
            const authNotice = document.getElementById('createModalAuthNotice');
            if (authNotice) authNotice.style.display = studioSignedIn ? 'none' : 'flex';
            document.getElementById('createModal').classList.add('open');
        }

        function focusInlineStudioLoginFromModal() {
            closeCreateModal();
            const strip = document.getElementById('publishStatusStrip');
            if (strip) strip.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => {
                const pwd = document.getElementById('inlineStudioPwd');
                if (pwd) pwd.focus();
            }, 220);
        }

        function closeCreateModal() {
            document.getElementById('createModal').classList.remove('open');
        }

        function autoFillNewSlug() {
            const nm = document.getElementById('newProjName').value;
            document.getElementById('newProjSlug').value = window.ReMasterStore.slugify(nm);
        }

        async function confirmCreateProject() {
            const name = document.getElementById('newProjName').value.trim();
            if (name.length < 2) {
                window.showToast('Vui lòng nhập tên dự án mới.', 'warn');
                return;
            }
            const created = window.ReMasterStore.buildDraftPreset({
                presetKey: selectedPresetForCreate,
                projectName: name,
                slug: document.getElementById('newProjSlug').value.trim() || name,
                hotline: document.getElementById('newProjHotline').value.trim() || '0819005040',
                email: document.getElementById('newProjEmail').value.trim() || 'admin@bestsell.vn',
                themeKey: document.getElementById('newProjTheme').value
            });
            try {
                await createServerProject(created);
                closeCreateModal();
                window.showToast('Đã tạo bản nháp trên máy chủ. Bạn có thể kiểm tra và xuất bản.');
            } catch (error) {
                window.showToast(error.message, 'warn');
            }
        }

        const projectChooser = document.getElementById('projSelectDropdown');
        const serverProjects = document.createElement('div');
        serverProjects.id = 'serverProjects';
        const publishStatus = document.createElement('p');
        publishStatus.id = 'serverPublishStatus';
        publishStatus.setAttribute('role', 'status');
        const slugPanel = document.createElement('details');
        slugPanel.id = 'slugSettingsPanel';
        slugPanel.style.cssText = 'flex:1 1 100%;width:100%;min-width:0;max-width:100%;overflow-wrap:anywhere;border:1px solid var(--border-color);border-radius:10px;padding:10px 12px;margin:4px 0';
        slugPanel.innerHTML = `
            <summary>Đường dẫn dự án (Slug &amp; Redirect 1 chặng)</summary>
            <p style="margin:8px 0;">Link hiện tại: <a id="currentProjectPath"></a></p>
            <form style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;">
                <label style="flex:1 1 180px;min-width:0;">Slug mới
                    <input class="input" id="newProjectSlug" maxlength="80" required disabled style="width:100%;min-width:0;">
                </label>
                <button type="submit" class="btn btn-secondary btn-sm" disabled>Đổi đường dẫn</button>
            </form>
            <p id="slugResult" role="status"></p>
            <ul id="oldProjectPaths" aria-label="Đường dẫn cũ" hidden></ul>
        `;
        slugPanel.querySelector('form').addEventListener('submit', renameProjectSlug);

        const customDomainPanel = document.createElement('details');
        customDomainPanel.id = 'customDomainPanel';
        customDomainPanel.style.cssText = 'flex:1 1 100%;width:100%;min-width:0;max-width:100%;overflow-wrap:anywhere;border:1px solid var(--border-color);border-radius:10px;padding:10px 12px;margin:4px 0';
        customDomainPanel.innerHTML = `
            <summary>Tên miền riêng (bản thử nghiệm)</summary>
            <p class="muted-text" style="font-size:0.82rem;margin:8px 0;">Gắn tên miền riêng ở tầng Site (giữ nguyên khi đổi slug). Chỉ chạy xác minh giả lập cục bộ, không tác động DNS/SSL thật.</p>
            <form style="display:flex;gap:8px;flex-wrap:wrap;align-items:end;">
                <label style="flex:1 1 200px;min-width:0;">Tên miền riêng (FQDN)
                    <input class="input mono" id="newCustomDomain" maxlength="253" placeholder="vd: thesolaris-rieng.vn" required disabled style="width:100%;min-width:0;">
                </label>
                <button type="submit" class="btn btn-secondary btn-sm" disabled>Gắn tên miền</button>
            </form>
            <p id="customDomainResult" role="status" style="margin:6px 0;"></p>
            <div id="customDomainsList" style="min-width:0;"></div>
        `;
        customDomainPanel.querySelector('form').addEventListener('submit', addCustomDomain);
        customDomainPanel.addEventListener('toggle', () => {
            if (customDomainPanel.open) loadProjectDomains();
        });

        projectChooser.insertAdjacentElement('afterend', publishStatus);
        projectChooser.insertAdjacentElement('afterend', serverProjects);
        const deckRow = document.querySelector('.project-deck .deck-row');
        if (deckRow) {
            deckRow.insertAdjacentElement('afterend', customDomainPanel);
            deckRow.insertAdjacentElement('afterend', slugPanel);
        } else {
            projectChooser.insertAdjacentElement('afterend', customDomainPanel);
            projectChooser.insertAdjacentElement('afterend', slugPanel);
        }
        refreshServerProjects();
        window.addEventListener('focus', refreshServerProjects);
        document.querySelectorAll('input[name="publishAddressMode"]').forEach(radio => {
            radio.addEventListener('change', () => {
                workingProj.publishAddressMode = getSelectedPublishAddressMode();
                syncPublishAddressUi(true);
            });
        });
        document.getElementById('fPublishSubdomain')?.addEventListener('input', () => {
            syncPublishAddressUi(true);
        });
        document.getElementById('fSecondaryDomain')?.addEventListener('input', () => {
            if (getSelectedPublishAddressMode() === 'custom_domain') syncPublishAddressUi(true);
        });
        document.getElementById('btnJumpCustomDomain')?.addEventListener('click', () => {
            const panel = document.getElementById('customDomainPanel');
            const domainVal = (document.getElementById('fSecondaryDomain')?.value || '').trim();
            const customInp = document.getElementById('newCustomDomain');
            if (panel) {
                panel.open = true;
                loadProjectDomains();
                panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            if (customInp && domainVal) customInp.value = domainVal;
            customInp?.focus();
        });
        populateImagePicker();
        bindAllFields();
        renderProjectSwitcher();
        applyStudioLang();

        function followStudioSection() {
            const showLeads = ['#leads','#khach-quan-tam'].includes(window.location.hash);
            switchTab(showLeads ? 'leads' : 'brand', showLeads ? document.getElementById('leadsTabBtn') : document.querySelector('.tabs-bar .tab-btn'));
            document.querySelectorAll('.ws-sidebar-nav a').forEach(link => {
                if (link.getAttribute('href')?.startsWith('re-master-admin.html')) link.classList.toggle('active', showLeads === link.hash.includes('khach-quan-tam'));
            });
        }
        document.querySelectorAll('.ws-sidebar-nav a').forEach(link => {
            if (!link.getAttribute('href')?.startsWith('re-master-admin.html')) return;
            link.addEventListener('click', event => {
                event.preventDefault();
                window.location.hash = link.hash || '#du-an';
                followStudioSection();
                window.toggleWsSidebar?.(false);
            });
        });
        followStudioSection();
        window.addEventListener('hashchange', followStudioSection);
        if (urlParams.get('action') === 'new') {
            openCreateModal();
        }
        const incomingPack = urlParams.get('pack');
        if (incomingPack && (window.ReMasterStore?.PHOTO_PACKS || []).some(p => p.key === incomingPack)) {
            setTimeout(() => applyPhotoPackOneClick(incomingPack), 150);
        }
        propertyJourney = window.BestSellJourney.mount(document.getElementById('publishJourney'), {
            key: () => workingProj.slug,
            content: () => { collectFieldsIntoWorking(); return workingProj; },
            project: () => ({slug:workingProj.slug,id:serverProjectIds.get(workingProj.slug)}),
            ready: () => Boolean(workingProj?.projectName),
            action: async (action, serverContent) => {
                if (action === 'choose') { document.getElementById('projSelectDropdown').focus(); return; }
                if (action === 'edit') {
                    switchTab('brand',document.querySelector('.tabs-bar .tab-btn'));
                    document.getElementById('fProjectName').scrollIntoView({behavior:'smooth',block:'center'});
                    document.getElementById('fProjectName').focus(); return;
                }
                if (action === 'restore' && serverContent?.slug === workingProj.slug) {
                    workingProj = window.ReMasterStore.saveDraft(activeSlug, serverContent);
                    bindAllFields(); renderProjectSwitcher(); propertyJourney.refresh(); return;
                }
                if (action === 'preview' || action === 'public') {
                    const meta = serverProjectMeta.get(workingProj.slug);
                    const url = action === 'public' && meta?.publishedAt ? '/' + encodeURIComponent(workingProj.slug) : 'demos/re-master/index.html?project=' + encodeURIComponent(workingProj.slug) + '&preview=1';
                    window.open(url, '_blank', 'noopener');
                    propertyJourney.mark('preview', propertyJourney.capture()); return;
                }
                if (!studioSignedIn) {
                    document.getElementById('publishStatusStrip').scrollIntoView({behavior:'smooth',block:'center'});
                    document.getElementById('inlineStudioEmail')?.focus();
                    window.showToast('Đăng nhập để lưu bản nháp trên máy chủ. Nội dung đang sửa vẫn còn trên trang.', 'warn'); return;
                }
                if (action === 'save') await saveCurrentDraft(); else await publishCurrentProject();
            }
        });
        document.querySelector('.ws-content').addEventListener('input', () => propertyJourney.refresh());
        document.getElementById('btnPreviewSite').addEventListener('click', () => propertyJourney.mark('preview', propertyJourney.capture()));
    

  document.addEventListener('click', (e) => {
    const bg = e.target.closest('[data-rma-bg]');
    if (bg && e.target === bg) {
      if (bg.getAttribute('data-rma-bg') === 'media') closeMediaModal();
      else if (bg.getAttribute('data-rma-bg') === 'create') closeCreateModal();
      return;
    }
    const el = e.target.closest('[data-rma-lang],[data-rma-tab],[data-rma-act],[data-rma-mp],[data-rma-mp-idx],[data-rma-pview],[data-rma-sel-proj],[data-rma-pack],[data-rma-poster-img],[data-rma-theme],[data-rma-rm],[data-rma-pstat],[data-rma-verify-dom],[data-rma-rm-dom],[data-rma-bk-id],[data-rma-copy-ref],[data-rma-ref-poster],[data-rma-copy-quote],[data-rma-qsent],[data-rma-mtab],[data-rma-m-ind],[data-rma-m-save],[data-rma-m-sel],[data-rma-m-copy],[data-rma-m-edit],[data-rma-m-del],[data-rma-rm-up],[data-rma-preset]');
    if (!el) return;
    if (el.hasAttribute('data-rma-lang')) { setStudioLang(el.getAttribute('data-rma-lang')); return; }
    if (el.hasAttribute('data-rma-tab')) { switchTab(el.getAttribute('data-rma-tab'), el); return; }
    if (el.hasAttribute('data-rma-pview')) { setPricingViewMode(el.getAttribute('data-rma-pview')); return; }
    if (el.hasAttribute('data-rma-mtab')) { switchMediaTab(el.getAttribute('data-rma-mtab')); return; }
    if (el.hasAttribute('data-rma-sel-proj')) { selectProject(el.getAttribute('data-rma-sel-proj')); return; }
    if (el.hasAttribute('data-rma-pack')) { applyPhotoPackOneClick(el.getAttribute('data-rma-pack')); return; }
    if (el.hasAttribute('data-rma-poster-img')) { openPosterForCurrentProject({ imageUrl: el.getAttribute('data-rma-poster-img') }); return; }
    if (el.hasAttribute('data-rma-theme')) { workingProj.themeKey = el.getAttribute('data-rma-theme'); renderSwatchesAndToggles(); return; }
    if (el.hasAttribute('data-rma-verify-dom')) { verifyCustomDomain(el.getAttribute('data-rma-verify-dom')); return; }
    if (el.hasAttribute('data-rma-rm-dom')) { removeCustomDomain(el.getAttribute('data-rma-rm-dom')); return; }
    if (el.hasAttribute('data-rma-bk-id')) { quickUpdateBookingStatus(el.getAttribute('data-rma-bk-id'), el.getAttribute('data-rma-bk-st')); return; }
    if (el.hasAttribute('data-rma-copy-ref')) {
      navigator.clipboard?.writeText(el.getAttribute('data-rma-copy-ref')).catch(() => {});
      window.showToast('Đã sao chép link riêng của ' + (el.getAttribute('data-rma-copy-name') || '') + '!');
      return;
    }
    if (el.hasAttribute('data-rma-ref-poster')) {
      openPosterForCurrentProject({
        qrUrl: el.getAttribute('data-rma-ref-poster'),
        consultantName: el.getAttribute('data-rma-ref-name'),
        hotline: el.getAttribute('data-rma-ref-phone') || undefined
      });
      return;
    }
    if (el.hasAttribute('data-rma-copy-quote')) { copyQuotePublicLink(el.getAttribute('data-rma-copy-quote')); return; }
    if (el.hasAttribute('data-rma-qsent')) { markQuoteStatus(el.getAttribute('data-rma-qsent'), 'SENT', el); return; }
    if (el.hasAttribute('data-rma-m-ind')) { setMediaIndustryFilter(el.getAttribute('data-rma-m-ind')); return; }
    if (el.hasAttribute('data-rma-m-save')) { saveInlineEditMedia(el.getAttribute('data-rma-m-save')); return; }
    if (el.hasAttribute('data-rma-m-sel')) { selectMediaUrl(el.getAttribute('data-rma-m-sel')); return; }
    if (el.hasAttribute('data-rma-m-copy')) { copyMediaUrl(el.getAttribute('data-rma-m-copy')); return; }
    if (el.hasAttribute('data-rma-m-edit')) { openInlineEditMedia(el.getAttribute('data-rma-m-edit')); return; }
    if (el.hasAttribute('data-rma-m-del')) { deleteShopMedia(el.getAttribute('data-rma-m-del')); return; }
    if (el.hasAttribute('data-rma-rm-up')) { pendingUploadFiles.splice(Number(el.getAttribute('data-rma-rm-up')), 1); renderUploadQueueList(); return; }
    if (el.hasAttribute('data-rma-preset')) { selectedPresetForCreate = el.getAttribute('data-rma-preset'); renderModalPresets(); return; }
    if (el.hasAttribute('data-rma-pstat')) { setPricingQuickStatus(Number(el.getAttribute('data-rma-idx')), el.getAttribute('data-rma-pstat')); return; }
    if (el.hasAttribute('data-rma-rm')) {
      const k = el.getAttribute('data-rma-rm');
      const idx = Number(el.getAttribute('data-rma-idx'));
      if (k === 'conn') { workingProj.location.connections.splice(idx, 1); renderConnectionsEditor(); }
      else if (k === 'facts') { workingProj.quickFacts.splice(idx, 1); renderFactsEditor(); }
      else if (k === 'layouts') { workingProj.layouts.splice(idx, 1); renderLayoutsEditor(); }
      else if (k === 'utils') { workingProj.utilityGroups.splice(idx, 1); renderUtilsEditor(); }
      else if (k === 'legal') { workingProj.legalProgress.splice(idx, 1); renderLegalEditor(); }
      else if (k === 'pricing') { workingProj.pricing.splice(idx, 1); renderPricingEditor(); updateKpis(); }
      else if (k === 'news') { workingProj.news.splice(idx, 1); renderNewsEditor(); }
      else if (k === 'gallery') { workingProj.gallery.splice(idx, 1); renderGalleryEditor(); }
      return;
    }
    if (el.hasAttribute('data-rma-mp')) {
      const m = el.getAttribute('data-rma-mp');
      const ind = presetToIndustry(workingProj.presetKey);
      if (m === 'manage') openMediaPicker({ mode: 'manage', slot: 'all', industry: ind });
      else if (m === 'seo-og') openMediaPicker({ slot: 'hero', industry: ind, inputId: 'fSeoOgImg', thumbId: 'prevSeoOgImg', label: 'Ảnh chia sẻ Zalo/FB (OG)' });
      else if (m === 'hero-img') openMediaPicker({ slot: 'hero', industry: ind, inputId: 'fHeroImg', thumbId: 'prevHeroImg', label: 'Vùng Hero (Ảnh bìa)' });
      else if (m === 'loc-img') openMediaPicker({ slot: 'location', industry: ind, inputId: 'fLocImg', thumbId: 'prevLocImg', label: 'Vùng Vị trí / Toàn cảnh' });
      else if (m === 'add-gal') openMediaPicker({ slot: 'gallery', industry: ind, addToGallery: true, label: 'Thêm ảnh vào Album dự án' });
      return;
    }
    if (el.hasAttribute('data-rma-mp-idx')) {
      const m = el.getAttribute('data-rma-mp-idx');
      const idx = Number(el.getAttribute('data-rma-idx'));
      const ind = presetToIndustry(workingProj.presetKey);
      if (m === 'layout') openMediaPicker({ slot: 'layout', industry: ind, layoutIdx: idx, label: 'Vùng Mặt bằng #' + (idx + 1) });
      else if (m === 'legal') openMediaPicker({ slot: 'news', industry: ind, legalIdx: idx, label: 'Ảnh tiến độ mốc #' + (idx + 1) });
      else if (m === 'news') openMediaPicker({ slot: 'news', industry: ind, newsIdx: idx, label: 'Vùng Tin tức #' + (idx + 1) });
      else if (m === 'gallery') openMediaPicker({ slot: 'gallery', industry: ind, galleryIdx: idx, label: 'Đổi ảnh Album #' + (idx + 1) });
      return;
    }
    const act = el.getAttribute('data-rma-act');
    if (act === 'open-poster') openPosterForCurrentProject();
    else if (act === 'open-create') openCreateModal();
    else if (act === 'dup-proj') handleDuplicateProject();
    else if (act === 'save-draft') saveCurrentDraft();
    else if (act === 'publish-proj') publishCurrentProject();
    else if (act === 'del-proj') handleDeleteProject();
    else if (act === 'add-conn') addConnectionRow();
    else if (act === 'add-fact') addFactRow();
    else if (act === 'add-layout') addLayoutRow();
    else if (act === 'add-util') addUtilGroup();
    else if (act === 'add-legal') addLegalRow();
    else if (act === 'dl-csv-tpl') downloadPricingCsvTemplate();
    else if (act === 'pick-csv') document.getElementById('pricingCsvFile')?.click();
    else if (act === 'exp-csv') exportPricingCsv();
    else if (act === 'add-pricing') addPricingRow();
    else if (act === 'add-news') addNewsRow();
    else if (act === 'exp-leads') exportLeadsCsv();
    else if (act === 'close-media') closeMediaModal();
    else if (act === 'pick-media-file') document.getElementById('upMediaFile')?.click();
    else if (act === 'close-create') closeCreateModal();
    else if (act === 'focus-login') focusInlineStudioLoginFromModal();
    else if (act === 'confirm-create') confirmCreateProject();
    else if (act === 'save-routing') saveRoutingSettings();
    else if (act === 'dist-deals') distributePoolDeals();
    else if (act === 'm-cancel') openInlineEditMedia(null);
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.hasAttribute?.('data-rma-thumb')) { syncMediaThumb(t.getAttribute('data-rma-thumb'), t.value); return; }
    if (t.hasAttribute?.('data-rma-in')) {
      const k = t.getAttribute('data-rma-in');
      if (k === 'proj-search') renderProjectSwitcher();
      else if (k === 'comp-pct') syncCompletionPctUi(t.value);
      else if (k === 'render-deals') renderFilteredDeals();
      else if (k === 'media-grid') renderMediaGrid();
      else if (k === 'auto-slug') autoFillNewSlug();
      return;
    }
    if (t.hasAttribute?.('data-rma-arr')) {
      const arr = t.getAttribute('data-rma-arr');
      const idx = Number(t.getAttribute('data-rma-idx'));
      const f = t.getAttribute('data-rma-f');
      if (arr === 'conn') workingProj.location.connections[idx][f] = t.value;
      else if (arr === 'facts') workingProj.quickFacts[idx][f] = t.value;
      else if (arr === 'layouts') workingProj.layouts[idx][f] = t.value;
      else if (arr === 'utils') {
        workingProj.utilityGroups[idx][f] = f === 'items' ? t.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean) : t.value;
      }
      else if (arr === 'legal') workingProj.legalProgress[idx][f] = t.value;
      else if (arr === 'pricing') {
        workingProj.pricing[idx][f] = f === 'priceBillion' ? (parseFloat(t.value) || 4.5) : t.value;
      }
      else if (arr === 'news') workingProj.news[idx][f] = t.value;
      else if (arr === 'gallery') workingProj.gallery[idx][f] = t.value;
      if (t.hasAttribute('data-rma-prev-thumb') && t.previousElementSibling) {
        t.previousElementSibling.src = resolveThumbSrc(t.value);
      }
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.hasAttribute?.('data-rma-sec')) { workingProj.sections[t.getAttribute('data-rma-sec')] = t.checked; updateKpis(); return; }
    if (t.hasAttribute?.('data-rma-pvis')) { workingProj.pricing[Number(t.getAttribute('data-rma-pvis'))].visible = t.checked; updateKpis(); return; }
    if (t.hasAttribute?.('data-rma-pstatus-sel')) { workingProj.pricing[Number(t.getAttribute('data-rma-pstatus-sel'))].status = t.value; renderInventorySummary(); return; }
    const ch = t.getAttribute?.('data-rma-ch');
    if (ch === 'select-proj') selectProject(t.value);
    else if (ch === 'import-csv') importPricingCsv(e);
    else if (ch === 'render-leads') renderLeads();
    else if (ch === 'render-deals') renderFilteredDeals();
    else if (ch === 'media-grid') renderMediaGrid();
    else if (ch === 'up-spec') updateUploadSpecBanner();
    else if (ch === 'preview-up') previewPendingUploads(t.files);
    else if (ch === 'comm-rate') { window.__crmCommRate = parseFloat(t.value) || 2; renderLeads(); }
  });

  document.addEventListener('submit', (e) => {
    const sub = e.target.getAttribute?.('data-rma-sub');
    if (sub === 'upload-media') uploadMediaFromModal(e);
    else if (sub === 'inline-login') submitInlineStudioLogin(e);
  });

  const mdz = document.querySelector('[data-rma-dropzone]');
  if (mdz) {
    mdz.addEventListener('dragover', (e) => { e.preventDefault(); mdz.classList.add('dragover'); });
    mdz.addEventListener('dragleave', () => mdz.classList.remove('dragover'));
    mdz.addEventListener('drop', (e) => handleMediaDrop(e));
  }
  
})();
