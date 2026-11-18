/* ==========================================================================
   BESTSELL V2 - APPLICATION CONTROLLER
   Pure modular JavaScript handling:
   - Theme switching (Theme A Precision Zinc & Theme B Corporate Indigo)
   - 5 SaaS Screen Navigation
   - Responsive Viewport Simulation & Standalone Preview Mode
   - Interactive Template Studio with 11 Realistic Blocks & Layers
   - Section Blocks Library with Desktop/Tablet Wrapping & Mobile Selector
   - Multi-Landing Page CRUD & Real-Time Metrics
   - Website Module Store iOS Toggles
   - Live Demo Modal with 6 Sub-Pages and Mini Cart Drawer
   ========================================================================== */

// 1. State Management & Storage Initialization
const AppState = {
    currentTheme: localStorage.getItem('bestsell_v2_theme') || 'theme-a',
    currentScreen: 1,
    currentViewport: 'desktop',
    selectedStudioBlockId: 'block-hero',
    isStudioPreview: false,
    landingPages: JSON.parse(localStorage.getItem('bestsell_v2_lps')) || window.BestSellData.landingPages,
    cartItems: [],
    studioBlocks: JSON.parse(localStorage.getItem('bestsell_v2_studio_blocks')) || window.BestSellData.studioBlocks
};

// 2. Theme Switching
function setTheme(themeName) {
    AppState.currentTheme = themeName;
    document.documentElement.setAttribute('data-theme', themeName);
    localStorage.setItem('bestsell_v2_theme', themeName);

    const btnA = document.getElementById('themeABtn');
    const btnB = document.getElementById('themeBBtn');
    if (btnA && btnB) {
        btnA.classList.toggle('active', themeName === 'theme-a');
        btnB.classList.toggle('active', themeName === 'theme-b');
    }
    showToast(`Đã chuyển sang ${themeName === 'theme-a' ? 'Theme A (Precision Zinc)' : 'Theme B (Corporate Indigo)'}`);
}

// 3. Screen Switching
function switchScreen(screenNum) {
    AppState.currentScreen = screenNum;
    document.querySelectorAll('.screen-container').forEach(el => el.classList.remove('active'));
    
    const target = document.getElementById('screen-' + screenNum);
    if (target) target.classList.add('active');

    const navGroup = document.getElementById('screenNavGroup');
    if (navGroup) {
        const buttons = navGroup.querySelectorAll('.proto-btn');
        buttons.forEach((btn, idx) => {
            btn.classList.toggle('active', (idx + 1) === screenNum);
        });
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 4. Viewport Simulator
function setViewport(mode) {
    AppState.currentViewport = mode;
    const frame = document.getElementById('prototypeViewportFrame');
    if (!frame) return;

    frame.classList.remove('vp-desktop', 'vp-tablet', 'vp-mobile');
    frame.classList.add('vp-' + mode);

    const vpGroup = document.getElementById('viewportBtnGroup');
    if (vpGroup) {
        vpGroup.querySelectorAll('.proto-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.getElementById('vpBtn-' + mode);
        if (activeBtn) activeBtn.classList.add('active');
    }

    // Also sync Studio internal viewport if on screen 2
    setStudioView(mode);
}

// 5. Template Studio Controller
function setStudioView(mode) {
    const canvasPaper = document.getElementById('studioCanvasPaper');
    if (!canvasPaper) return;

    if (mode === 'mobile') {
        canvasPaper.style.maxWidth = '390px';
    } else if (mode === 'tablet') {
        canvasPaper.style.maxWidth = '768px';
    } else {
        canvasPaper.style.maxWidth = '1040px';
    }

    const studioVpGroup = document.getElementById('studioViewportGroup');
    if (studioVpGroup) {
        studioVpGroup.querySelectorAll('.proto-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.getElementById('studioVpBtn-' + mode);
        if (activeBtn) activeBtn.classList.add('active');
    }
}

// Studio Offcanvas Drawer Toggle (Mobile & Tablet)
function toggleStudioSidebar(forceState) {
    const sidebar = document.getElementById('studioSidebar');
    const backdrop = document.getElementById('studioSidebarBackdrop');
    if (!sidebar || !backdrop) return;

    const isOpen = (typeof forceState === 'boolean') ? forceState : !sidebar.classList.contains('open');
    sidebar.classList.toggle('open', isOpen);
    backdrop.classList.toggle('active', isOpen);
}

// Studio Standalone Fullscreen Preview Mode
function toggleStudioPreview(enable) {
    AppState.isStudioPreview = (typeof enable === 'boolean') ? enable : !AppState.isStudioPreview;
    document.body.classList.toggle('studio-preview-active', AppState.isStudioPreview);

    if (AppState.isStudioPreview) {
        showToast('Đang ở chế độ xem trước toàn màn hình. Nhấn ESC hoặc nút để thoát.');
    }
}

// Handle ESC key to exit standalone preview or close drawers
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (AppState.isStudioPreview) toggleStudioPreview(false);
        closePropsDrawer();
        toggleStudioSidebar(false);
        closeMultiPageModal();
        closeCreateLpModal();
    }
});

// Select Studio Block
function selectStudioBlock(blockId) {
    AppState.selectedStudioBlockId = blockId;

    document.querySelectorAll('.canvas-block').forEach(el => el.classList.remove('selected'));
    const target = document.getElementById('studio-canvas-' + blockId);
    if (target) target.classList.add('selected');

    // Update Layers Tree UI
    document.querySelectorAll('.studio-layer-item').forEach(el => el.classList.remove('active'));
    const layerEl = document.getElementById('layer-' + blockId);
    if (layerEl) layerEl.classList.add('active');
}

// Move Block in Canvas Up or Down
function moveBlockInStudio(blockId, direction) {
    const blocks = AppState.studioBlocks;
    const index = blocks.findIndex(b => b.id === blockId);
    if (index === -1) return;

    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= blocks.length) {
        showToast(direction < 0 ? 'Khối đã ở vị trí đầu tiên!' : 'Khối đã ở vị trí cuối cùng!');
        return;
    }

    const item = blocks.splice(index, 1)[0];
    blocks.splice(newIndex, 0, item);
    AppState.studioBlocks = blocks;
    localStorage.setItem('bestsell_v2_studio_blocks', JSON.stringify(blocks));

    // Reorder DOM blocks
    const canvasWrap = document.getElementById('studioCanvasBlocks');
    const blockEl = document.getElementById('studio-canvas-' + blockId);
    if (canvasWrap && blockEl) {
        if (direction < 0) {
            const prev = blockEl.previousElementSibling;
            if (prev) canvasWrap.insertBefore(blockEl, prev);
        } else {
            const next = blockEl.nextElementSibling;
            if (next) canvasWrap.insertBefore(next, blockEl);
        }
    }

    renderStudioLayers();
    showToast(`Đã di chuyển khối "${item.name}" ${direction < 0 ? 'lên trên' : 'xuống dưới'}`);
}

// Duplicate Block
function duplicateBlockInStudio(blockId) {
    const blocks = AppState.studioBlocks;
    const index = blocks.findIndex(b => b.id === blockId);
    if (index === -1) return;

    const original = blocks[index];
    const newId = original.id + '-copy-' + Math.floor(Math.random() * 1000);
    const cloned = JSON.parse(JSON.stringify(original));
    cloned.id = newId;
    cloned.name = original.name + ' (bản sao)';

    blocks.splice(index + 1, 0, cloned);
    AppState.studioBlocks = blocks;
    localStorage.setItem('bestsell_v2_studio_blocks', JSON.stringify(blocks));

    // Duplicate in DOM
    const origEl = document.getElementById('studio-canvas-' + blockId);
    if (origEl) {
        const cloneEl = origEl.cloneNode(true);
        cloneEl.id = 'studio-canvas-' + newId;
        origEl.parentNode.insertBefore(cloneEl, origEl.nextSibling);
    }

    renderStudioLayers();
    selectStudioBlock(newId);
    showToast(`Đã nhân bản khối: "${original.name}"`);
}

// Delete Block
function deleteBlockFromStudio(blockId) {
    const blocks = AppState.studioBlocks;
    if (blocks.length <= 1) {
        showToast('Trang web phải có ít nhất 1 khối giao diện!');
        return;
    }

    const index = blocks.findIndex(b => b.id === blockId);
    if (index === -1) return;

    const deleted = blocks.splice(index, 1)[0];
    AppState.studioBlocks = blocks;
    localStorage.setItem('bestsell_v2_studio_blocks', JSON.stringify(blocks));

    const blockEl = document.getElementById('studio-canvas-' + blockId);
    if (blockEl) blockEl.remove();

    renderStudioLayers();
    if (blocks.length > 0) {
        selectStudioBlock(blocks[0].id);
    }
    showToast(`Đã xóa khối: "${deleted.name}"`);
}

// Render Layers List in Studio Sidebar
function renderStudioLayers() {
    const list = document.getElementById('studioLayersList');
    if (!list) return;

    list.innerHTML = '';
    AppState.studioBlocks.forEach((block, idx) => {
        const item = document.createElement('div');
        item.className = 'studio-layer-item' + (block.id === AppState.selectedStudioBlockId ? ' active' : '');
        item.id = 'layer-' + block.id;
        item.onclick = () => {
            selectStudioBlock(block.id);
            const el = document.getElementById('studio-canvas-' + block.id);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };

        item.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                <span style="font-family: var(--font-mono); font-size: 0.68rem; color: var(--text-muted); width: 14px;">${idx + 1}</span>
                <i class="fa-solid ${block.icon || 'fa-cube'}" style="width: 14px; font-size: 0.75rem;"></i>
                <span style="font-size: 0.78rem;">${block.name}</span>
            </div>
            <div style="display: flex; gap: 2px;">
                <button class="btn btn-ghost btn-xs" title="Chỉnh sửa thuộc tính" onclick="event.stopPropagation(); openPropsDrawerForBlock('${block.id}')">
                    <i class="fa-solid fa-sliders" style="font-size: 0.7rem;"></i>
                </button>
            </div>
        `;
        list.appendChild(item);
    });
}

// Props Drawer Management
function openPropsDrawerForBlock(blockId) {
    selectStudioBlock(blockId);
    const block = AppState.studioBlocks.find(b => b.id === blockId);
    if (!block) return;

    document.getElementById('propDrawerHeading').textContent = `Thuộc tính: ${block.name}`;
    document.getElementById('propBlockTitle').value = block.heading || '';
    document.getElementById('propBlockDesc').value = block.subtitle || '';
    document.getElementById('propBlockCta').value = block.ctaText || '';
    document.getElementById('propBlockBg').value = block.bgToken || 'var(--bg-surface)';
    document.getElementById('propBlockPadding').value = block.padding || '50px';

    document.getElementById('propsDrawer').classList.add('open');
}

function closePropsDrawer() {
    const drawer = document.getElementById('propsDrawer');
    if (drawer) drawer.classList.remove('open');
}

function saveBlockProps() {
    const blockId = AppState.selectedStudioBlockId;
    const block = AppState.studioBlocks.find(b => b.id === blockId);
    if (!block) return;

    block.heading = document.getElementById('propBlockTitle').value;
    block.subtitle = document.getElementById('propBlockDesc').value;
    block.ctaText = document.getElementById('propBlockCta').value;
    block.bgToken = document.getElementById('propBlockBg').value;
    block.padding = document.getElementById('propBlockPadding').value;

    localStorage.setItem('bestsell_v2_studio_blocks', JSON.stringify(AppState.studioBlocks));

    // Update DOM element visual
    const el = document.getElementById('studio-canvas-' + blockId);
    if (el) {
        const titleEl = el.querySelector('.block-live-title');
        if (titleEl) titleEl.textContent = block.heading;

        const subEl = el.querySelector('.block-live-subtitle');
        if (subEl) subEl.textContent = block.subtitle;

        const ctaEl = el.querySelector('.block-live-cta');
        if (ctaEl) ctaEl.textContent = block.ctaText;

        el.style.backgroundColor = block.bgToken;
        el.style.paddingTop = block.padding;
        el.style.paddingBottom = block.padding;
    }

    closePropsDrawer();
    showToast(`Đã lưu thuộc tính cho khối: "${block.name}"`);
}

// 6. Section Blocks Library Controller (Screen 3)
function filterBlockCategory(category, targetEl) {
    // Sync button tabs
    document.querySelectorAll('.cat-tab-btn').forEach(btn => btn.classList.remove('active'));
    if (targetEl && targetEl.classList) {
        targetEl.classList.add('active');
    }

    // Sync mobile select
    const mobSelect = document.getElementById('mobileBlockCatSelect');
    if (mobSelect && mobSelect.value !== category) {
        mobSelect.value = category;
    }

    const cards = document.querySelectorAll('#renderedBlocksGrid .real-block-card');
    let visibleCount = 0;

    cards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (category === 'all' || cardCat === category) {
            card.style.display = 'flex';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });

    const label = document.getElementById('blockFilterLabel');
    if (label) {
        label.textContent = category === 'all' ? `Đang hiển thị: Toàn bộ 12 khối mẫu trực quan` : `Đang hiển thị: Khối thuộc nhóm "${category}" (${visibleCount} khối)`;
    }
}

function toggleRealBlockView(blockId, viewType) {
    const blockEl = document.getElementById(blockId);
    if (!blockEl) return;

    const frame = blockEl.querySelector('.real-block-preview-frame');
    if (!frame) return;

    if (viewType === 'mobile') {
        frame.style.maxWidth = '375px';
        frame.style.margin = '0 auto';
        frame.style.boxShadow = 'var(--shadow-md)';
        frame.style.borderRadius = 'var(--radius-lg)';
    } else {
        frame.style.maxWidth = '100%';
        frame.style.margin = '0';
        frame.style.boxShadow = 'none';
        frame.style.borderRadius = '0';
    }

    const btnGroup = blockEl.querySelector('.btn-group-toggle');
    if (btnGroup) {
        btnGroup.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        const clicked = viewType === 'mobile' ? btnGroup.querySelector('.btn-mob') : btnGroup.querySelector('.btn-desk');
        if (clicked) clicked.classList.add('active');
    }
}

// Add Block from Library into Template Studio
function addBlockToStudio(categoryKey) {
    const newBlock = {
        id: 'block-' + categoryKey + '-' + Math.floor(Math.random() * 1000),
        name: `Khối mới (${categoryKey})`,
        category: categoryKey,
        icon: 'fa-cube',
        heading: 'Tiêu đề khối vừa được thêm từ thư viện',
        subtitle: 'Mô tả chi tiết nội dung khối giao diện tùy biến.',
        ctaText: 'Khám phá ngay',
        bgToken: 'var(--bg-surface)',
        padding: '50px'
    };

    AppState.studioBlocks.push(newBlock);
    localStorage.setItem('bestsell_v2_studio_blocks', JSON.stringify(AppState.studioBlocks));

    // Append to canvas
    const canvasBlocks = document.getElementById('studioCanvasBlocks');
    if (canvasBlocks) {
        const div = document.createElement('div');
        div.className = 'canvas-block';
        div.id = 'studio-canvas-' + newBlock.id;
        div.style.padding = newBlock.padding + ' 24px';
        div.style.background = newBlock.bgToken;
        div.onclick = () => selectStudioBlock(newBlock.id);
        div.innerHTML = `
            <div class="block-floating-bar">
                <button class="btn btn-ghost btn-xs" onclick="event.stopPropagation(); moveBlockInStudio('${newBlock.id}', -1)" title="Lên trên"><i class="fa-solid fa-arrow-up"></i></button>
                <button class="btn btn-ghost btn-xs" onclick="event.stopPropagation(); moveBlockInStudio('${newBlock.id}', 1)" title="Xuống dưới"><i class="fa-solid fa-arrow-down"></i></button>
                <button class="btn btn-ghost btn-xs" onclick="event.stopPropagation(); duplicateBlockInStudio('${newBlock.id}')" title="Nhân bản"><i class="fa-solid fa-copy"></i></button>
                <button class="btn btn-ghost btn-xs" onclick="event.stopPropagation(); openPropsDrawerForBlock('${newBlock.id}')" title="Thuộc tính"><i class="fa-solid fa-sliders"></i></button>
                <button class="btn btn-ghost btn-xs" onclick="event.stopPropagation(); deleteBlockFromStudio('${newBlock.id}')" title="Xóa"><i class="fa-solid fa-trash" style="color: #ef4444;"></i></button>
            </div>
            <div style="max-width: 800px; margin: 0 auto; text-align: center;">
                <span class="meta-tag" style="margin-bottom: 8px;">Khối mới thêm</span>
                <h3 class="block-live-title" style="font-size: 1.25rem; font-weight: 700; margin-bottom: 8px;">${newBlock.heading}</h3>
                <p class="block-live-subtitle" style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 16px;">${newBlock.subtitle}</p>
                <button class="btn btn-primary block-live-cta">${newBlock.ctaText}</button>
            </div>
        `;
        canvasBlocks.appendChild(div);
    }

    renderStudioLayers();
    showToast(`Đã thêm khối mới vào Studio! Hãy chuyển sang màn hình Studio để xem.`);
}

// 7. Customer Template Store Controller (Screen 4)
function filterTemplates(category, btn) {
    document.querySelectorAll('#storeCategoryPills .proto-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const cards = document.querySelectorAll('#customerStoreGrid .tpl-card');
    cards.forEach(card => {
        const cat = card.getAttribute('data-cat');
        card.style.display = (category === 'all' || cat === category) ? 'flex' : 'none';
    });
}

function handleAiKey(event) {
    if (event.key === 'Enter') triggerAIMatch();
}

function triggerAIMatch() {
    const input = document.getElementById('aiSearchInput');
    const val = input ? input.value.trim() : '';
    if (!val) {
        showToast('Vui lòng nhập mô tả website bạn mong muốn!');
        return;
    }

    showToast('AI đang phân tích ngữ nghĩa: Khớp 98% với Green Harvest Farm!');
    setTimeout(() => {
        openMultiPageModal('Green Harvest Farm (Khớp 98%)', 'Được AI đề xuất dựa trên mô tả sản phẩm nông nghiệp của bạn', 'fnb');
    }, 600);
}

// Multi-Page Live Demo Modal Controller
function openMultiPageModal(name, desc, category) {
    document.getElementById('demoModalTitle').textContent = name;
    document.getElementById('demoModalDesc').textContent = desc;
    document.getElementById('multiPageModal').classList.add('open');
    switchDemoPage('home');
}

function closeMultiPageModal() {
    document.getElementById('multiPageModal').classList.remove('open');
}

function switchDemoPage(pageId, btn) {
    document.querySelectorAll('.demo-page-view').forEach(p => p.style.display = 'none');
    const target = document.getElementById('demo-page-' + pageId);
    if (target) target.style.display = 'block';

    if (btn) {
        document.querySelectorAll('#demoPageTabs .proto-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }
}

function setModalViewport(mode) {
    const container = document.getElementById('demoModalViewportContainer');
    if (!container) return;

    if (mode === 'mobile') {
        container.style.maxWidth = '390px';
    } else if (mode === 'tablet') {
        container.style.maxWidth = '768px';
    } else {
        container.style.maxWidth = '100%';
    }

    const group = document.getElementById('demoModalVpGroup');
    if (group) {
        group.querySelectorAll('.proto-btn').forEach(b => b.classList.remove('active'));
        const active = document.getElementById('modalVpBtn-' + mode);
        if (active) active.classList.add('active');
    }
}

// Mini Cart Drawer in Live Demo
function addToCart(productName, price) {
    AppState.cartItems.push({ name: productName, price: price });
    updateCartUI();
    showToast(`Đã thêm "${productName}" vào giỏ hàng!`);
}

function toggleCartDrawer() {
    const drawer = document.getElementById('miniCartDrawer');
    if (drawer) drawer.classList.toggle('open');
}

function updateCartUI() {
    const countEl = document.getElementById('demoCartCount');
    if (countEl) countEl.textContent = AppState.cartItems.length;

    const listEl = document.getElementById('cartItemsList');
    if (!listEl) return;

    if (AppState.cartItems.length === 0) {
        listEl.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 20px;">Giỏ hàng trống</div>';
        return;
    }

    let total = 0;
    listEl.innerHTML = AppState.cartItems.map((item, idx) => {
        total += item.price;
        return `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--border-subtle);">
                <div>
                    <div style="font-weight: 600; font-size: 0.8rem;">${item.name}</div>
                    <div style="font-size: 0.72rem; color: var(--text-muted);">${item.price.toLocaleString()}đ</div>
                </div>
                <button class="btn btn-ghost btn-xs" onclick="removeFromCart(${idx})"><i class="fa-solid fa-trash" style="color: #ef4444;"></i></button>
            </div>
        `;
    }).join('');

    const totalEl = document.getElementById('cartTotalPrice');
    if (totalEl) totalEl.textContent = total.toLocaleString() + 'đ';
}

function removeFromCart(idx) {
    AppState.cartItems.splice(idx, 1);
    updateCartUI();
    showToast('Đã xóa món khỏi giỏ hàng.');
}

// 8. Multi-Landing Page CRUD Controller (Screen 5)
function renderLpTable() {
    const tbody = document.getElementById('lpTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    AppState.landingPages.forEach(lp => {
        const tr = document.createElement('tr');
        tr.id = 'lp-row-' + lp.id;
        tr.innerHTML = `
            <td>
                <div style="font-weight: 600; color: var(--text-primary); font-size: 0.85rem;">${lp.name}</div>
                <a href="#" style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--accent-blue); text-decoration: none;">bestsell.vn/lp/${lp.slug}</a>
            </td>
            <td><span class="meta-tag">${lp.typeLabel}</span></td>
            <td><span class="meta-tag">${lp.layoutLabel}</span></td>
            <td style="font-family: var(--font-mono); font-size: 0.78rem;">${lp.visits}</td>
            <td style="font-family: var(--font-mono); font-size: 0.78rem; font-weight: 600;">${lp.conversions}</td>
            <td style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-emerald); font-weight: 700;">${lp.rate}</td>
            <td>
                <span class="stage-pill ${lp.status === 'active' ? 'stage-published' : 'stage-concept'}" style="cursor: pointer;" onclick="toggleLpStatus('${lp.id}')" title="Bấm để chuyển trạng thái">
                    <i class="fa-solid ${lp.status === 'active' ? 'fa-play' : 'fa-pause'}" style="font-size: 0.6rem;"></i> ${lp.statusLabel}
                </span>
            </td>
            <td>
                <div style="display: flex; gap: 4px;">
                    <button class="btn btn-secondary btn-xs" onclick="openMultiPageModal('${lp.name}', 'Landing page tối ưu CRO', 'lp')"><i class="fa-solid fa-eye"></i></button>
                    <button class="btn btn-secondary btn-xs" onclick="openEditLpModal('${lp.id}')"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn btn-danger btn-xs" onclick="deleteLandingPage('${lp.id}')"><i class="fa-solid fa-trash"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });

    updateLpCounters();
}

function openCreateLpModal() {
    document.getElementById('lpNameInput').value = '';
    document.getElementById('lpSlugInput').value = '';
    document.getElementById('createLpModal').classList.add('open');
}

function closeCreateLpModal() {
    document.getElementById('createLpModal').classList.remove('open');
}

function autoGenSlug() {
    const val = document.getElementById('lpNameInput').value;
    const slug = val.toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim().replace(/\s+/g, '-');
    document.getElementById('lpSlugInput').value = slug;
}

function saveNewLandingPage() {
    const name = document.getElementById('lpNameInput').value.trim();
    const slug = document.getElementById('lpSlugInput').value.trim();
    const typeSelect = document.getElementById('lpTypeSelect');
    const layoutSelect = document.getElementById('lpLayoutSelect');

    if (!name || !slug) {
        showToast('Vui lòng nhập đầy đủ tên chiến dịch và đường dẫn URL slug!');
        return;
    }

    const newLp = {
        id: 'lp-' + Date.now(),
        name: name,
        slug: slug,
        type: typeSelect.value,
        typeLabel: typeSelect.options[typeSelect.selectedIndex].text,
        layout: layoutSelect.value,
        layoutLabel: layoutSelect.options[layoutSelect.selectedIndex].text,
        visits: '0',
        conversions: '0',
        rate: '0.0%',
        status: 'active',
        statusLabel: 'Đang chạy ads'
    };

    AppState.landingPages.unshift(newLp);
    localStorage.setItem('bestsell_v2_lps', JSON.stringify(AppState.landingPages));
    renderLpTable();
    closeCreateLpModal();
    showToast(`Đã tạo thành công landing page: "${name}"`);
}

function openEditLpModal(id) {
    const lp = AppState.landingPages.find(item => item.id === id);
    if (!lp) return;

    document.getElementById('editLpId').value = lp.id;
    document.getElementById('editLpNameInput').value = lp.name;
    document.getElementById('editLpSlugInput').value = lp.slug;
    document.getElementById('editLpTypeSelect').value = lp.type;
    document.getElementById('editLpLayoutSelect').value = lp.layout;
    document.getElementById('editLpModal').classList.add('open');
}

function closeEditLpModal() {
    document.getElementById('editLpModal').classList.remove('open');
}

function saveEditedLandingPage() {
    const id = document.getElementById('editLpId').value;
    const lp = AppState.landingPages.find(item => item.id === id);
    if (!lp) return;

    lp.name = document.getElementById('editLpNameInput').value.trim();
    lp.slug = document.getElementById('editLpSlugInput').value.trim();
    
    const typeSelect = document.getElementById('editLpTypeSelect');
    lp.type = typeSelect.value;
    lp.typeLabel = typeSelect.options[typeSelect.selectedIndex].text;

    const layoutSelect = document.getElementById('editLpLayoutSelect');
    lp.layout = layoutSelect.value;
    lp.layoutLabel = layoutSelect.options[layoutSelect.selectedIndex].text;

    localStorage.setItem('bestsell_v2_lps', JSON.stringify(AppState.landingPages));
    renderLpTable();
    closeEditLpModal();
    showToast(`Đã cập nhật landing page: "${lp.name}"`);
}

function deleteLandingPage(id) {
    if (!confirm('Bạn có chắc muốn xóa landing page này không?')) return;
    
    AppState.landingPages = AppState.landingPages.filter(item => item.id !== id);
    localStorage.setItem('bestsell_v2_lps', JSON.stringify(AppState.landingPages));
    renderLpTable();
    showToast('Đã xóa landing page thành công.');
}

function toggleLpStatus(id) {
    const lp = AppState.landingPages.find(item => item.id === id);
    if (!lp) return;

    if (lp.status === 'active') {
        lp.status = 'paused';
        lp.statusLabel = 'Tạm dừng';
    } else {
        lp.status = 'active';
        lp.statusLabel = 'Đang chạy ads';
    }

    localStorage.setItem('bestsell_v2_lps', JSON.stringify(AppState.landingPages));
    renderLpTable();
    showToast(`Đã chuyển trạng thái landing page sang: "${lp.statusLabel}"`);
}

function updateLpCounters() {
    const count = AppState.landingPages.length;
    const countEl = document.getElementById('activeLpCount');
    if (countEl) countEl.textContent = count;

    const totalEl = document.getElementById('totalLpQuota');
    if (totalEl) totalEl.textContent = '10';

    const bar = document.getElementById('lpProgressBar');
    if (bar) bar.style.width = (count / 10 * 100) + '%';
}

// 9. Website Module Store iOS Toggles
function toggleModuleState(checkbox, moduleKey) {
    const checked = checkbox.checked;
    const mod = window.BestSellData.modules.find(m => m.key === moduleKey);
    const modName = mod ? mod.name : moduleKey;

    showToast(`${modName}: ${checked ? 'Đã bật' : 'Đã tắt'}`);

    const countEl = document.getElementById('activeModuleCount');
    if (countEl) {
        let current = parseInt(countEl.textContent, 10);
        countEl.textContent = checked ? (current + 1) : Math.max(0, current - 1);
    }
}

// 10. Toast Notification
let toastTimer;
function showToast(text) {
    const t = document.getElementById('toast');
    if (!t) return;

    document.getElementById('toastText').textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        t.classList.remove('show');
    }, 2800);
}

// 11. Initializer on DOMContentLoaded
window.addEventListener('DOMContentLoaded', () => {
    // 1. Initial theme setup
    document.documentElement.setAttribute('data-theme', AppState.currentTheme);
    const btnA = document.getElementById('themeABtn');
    const btnB = document.getElementById('themeBBtn');
    if (btnA && btnB) {
        btnA.classList.toggle('active', AppState.currentTheme === 'theme-a');
        btnB.classList.toggle('active', AppState.currentTheme === 'theme-b');
    }

    // 2. Render Studio Layers
    renderStudioLayers();

    // 3. Render Landing Pages Table
    renderLpTable();

    // 4. URL Parameters parsing for direct deep-linking
    const params = new URLSearchParams(window.location.search);
    const s = params.get('screen');
    if (s) switchScreen(parseInt(s, 10));

    const t = params.get('theme');
    if (t) setTheme(t);

    const vp = params.get('vp');
    if (vp) setViewport(vp);

    const preview = params.get('preview');
    if (preview === 'true') toggleStudioPreview(true);
});
