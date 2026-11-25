const content = JSON.parse(document.getElementById('demo-data').textContent);
const form = document.querySelector('form');
const listing = document.getElementById('listing');
const result = document.querySelector('output');
const variant = document.getElementById('variant');
const options = document.getElementById('options');
const dates = [...form.querySelectorAll('input[type=date]')];
const filter = document.getElementById('scent-filter');
const basket = document.getElementById('basket');
const quantityInput = document.getElementById('quantity');
const cart = new Map();
const locale = new URLSearchParams(location.search).get('lang');
let language = locale === 'vi' ? 'vi' : 'en';
const money = amount => new Intl.NumberFormat(language === 'vi' ? 'vi-VN' : 'en-US', { style: 'currency', currency: 'USD' }).format(amount);
const localDate = new Date();
const minimum = [localDate.getFullYear(), String(localDate.getMonth() + 1).padStart(2, '0'), String(localDate.getDate()).padStart(2, '0')].join('-');
dates.forEach(input => { input.min = minimum; });
const pair = (en, vi) => language === 'vi' ? vi : en;
const clearResult = () => { result.textContent = ''; };
const select = values => {
    variant.replaceChildren(...values.map(([value, name]) => new Option(name, value)));
};
function choose(index) {
    if (filter && filter.value !== 'all' && filter.value !== content[language].items[index][3]) {
        filter.value = 'all';
        render();
    }
    options.value = String(index);
    updateSelection();
    clearResult();
    document.getElementById('action').scrollIntoView({ block: 'start' });
    options.focus({ preventScroll: true });
}
function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
}
function pickButton(index, label) {
    const button = element('button', label);
    button.type = 'button';
    button.onclick = () => choose(index);
    return button;
}
function renderGuide(data) {
    document.getElementById('guide-entries').replaceChildren(...data.guide.map(([index, title, note]) => {
        const card = document.createElement('article');
        card.append(element('h3', title), element('p', note), pickButton(index, data.items[index][0] + ' →'));
        return card;
    }));
    document.getElementById('comparison-list').replaceChildren(...data.items.map(([name, spec, price, value], index) => {
        const row = document.createElement('div');
        row.className = 'compare-row';
        let detail = spec;
        if (content.mode === 'store') detail = value === 'sample' ? '3 × 2 ml · ' + money(price) : ['30', '50', '100'].map(size => size + ' ml · ' + money(itemPrice(data.items[index], size))).join(' / ');
        if (content.mode === 'stay') detail += ' · ' + money(price) + pair('/night', '/đêm');
        row.append(element('strong', name), element('span', detail), pickButton(index, pair('Select', 'Chọn')));
        return row;
    }));
    document.getElementById('questions-list').replaceChildren(...data.faq.map(([question, answer]) => {
        const details = document.createElement('details');
        details.append(element('summary', question), element('p', answer));
        return details;
    }));
}
function render() {
    const data = content[language];
    document.documentElement.lang = language;
    document.title = data.brand + ' | BestSell';
    document.querySelectorAll('[data-copy]').forEach(node => { node.textContent = data[node.dataset.copy]; });
    document.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === language)));
    const selected = options.value;
    options.replaceChildren(...data.items.map(([name], index) => new Option(name, index)));
    if (selected !== '') options.value = selected;
    if (filter) {
        const family = filter.value || 'all';
        filter.replaceChildren(...[
            ['all', pair('All scents', 'Tất cả')],
            ['woody', pair('Woody', 'Hương gỗ')],
            ['floral', pair('Floral', 'Hương hoa')],
            ['fresh', pair('Fresh', 'Hương tươi')],
            ['sample', pair('Discovery set', 'Bộ thử')]
        ].map(([value, label]) => new Option(label, value)));
        filter.value = family;
    }
    updateSelection();
    renderBasket();
    renderGuide(data);
    listing.replaceChildren(...data.items.map(([name, description, price], index) => {
        const card = document.createElement('article');
        const title = document.createElement('h3');
        const text = document.createElement('p');
        const button = document.createElement('button');
        title.textContent = name;
        text.textContent = description + (price ? ' · ' + money(price) : '');
        button.type = 'button';
        button.textContent = pair('Select', 'Chọn');
        button.addEventListener('click', () => choose(index));
        card.hidden = Boolean(filter && filter.value !== 'all' && filter.value !== data.items[index][3]);
        const photo = content.productPhotos?.[index];
        if (photo) {
            const image = document.createElement('img');
            image.className = 'product-photo';
            image.src = '../../assets/images/international/' + photo + '.jpg';
            image.alt = data.productPhotoAlt[index];
            image.loading = 'lazy';
            image.width = 720;
            image.height = 540;
            card.append(image);
        }
        card.append(title, text, button);
        return card;
    }));
    if (content.mode === 'export' && result.textContent) renderExportQuote();
    else clearResult();
}
function updateSelection() {
    const item = content[language].items[Number(options.value)];
    if (content.mode === 'store') {
        const previous = variant.value;
        const sizes = item[3] === 'sample' ? [['sample', pair('3 × 2 ml', '3 × 2 ml')]] : [['30','30 ml'],['50','50 ml'],['100','100 ml']];
        select(sizes);
        if (sizes.some(([value]) => value === previous)) variant.value = previous;
    }
    if (content.mode === 'export') {
        quantityInput.min = item[3];
        updateQuantityHint();
    }
}
function updateQuantityHint() {
    const hint = document.getElementById('minimum-quantity');
    const belowMinimum = quantityInput.validity.rangeUnderflow;
    hint.textContent = (belowMinimum ? pair('Enter at least ', 'Vui lòng nhập ít nhất ') : pair('Minimum order: ', 'Đặt tối thiểu: ')) + quantityInput.min + pair(' units.', ' sản phẩm.');
    if (belowMinimum) quantityInput.setAttribute('aria-invalid', 'true');
    else quantityInput.removeAttribute('aria-invalid');
}
function renderExportQuote() {
    const item = content[language].items[Number(options.value)];
    const destination = document.getElementById('destination').value.trim();
    const packaging = document.getElementById('packaging').selectedOptions[0].textContent;
    const details = item[0] + ' · ' + quantityInput.value + pair(' units', ' sản phẩm') + ' · ' + packaging;
    result.textContent = details + (destination ? ' · ' + destination : '') + '. ' + pair('Demo only. Nothing was sent or charged.', 'Chỉ là bản thử. Chưa gửi yêu cầu hay tính phí.');
}
function itemPrice(item, size) {
    return size === 'sample' ? item[2] : item[2] + (Number(size) - 30) * .9;
}
function renderBasket() {
    if (!basket) return;
    basket.replaceChildren();
    if (!cart.size) return;
    const title = document.createElement('h3');
    title.textContent = pair('Demo basket', 'Giỏ hàng mẫu');
    const list = document.createElement('ul');
    let total = 0;
    for (const [key, quantity] of cart) {
        const [index, size] = key.split(':');
        const item = content[language].items[Number(index)];
        total += itemPrice(item, size) * quantity;
        const entry = document.createElement('li');
        entry.textContent = item[0] + ' · ' + (size === 'sample' ? '3 × 2 ml' : size + ' ml') + ' × ' + quantity + ' ';
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = pair('Remove', 'Xóa');
        remove.addEventListener('click', () => { cart.delete(key); renderBasket(); clearResult(); });
        const lineTotal = element('strong', money(itemPrice(item, size) * quantity));
        entry.append(lineTotal, document.createTextNode(' '), remove);
        list.append(entry);
    }
    const subtotal = document.createElement('p');
    subtotal.textContent = pair('Sample total: ', 'Tổng tiền mẫu: ') + money(total);
    basket.append(title, list, subtotal);
}
filter?.addEventListener('change', render);
options.addEventListener('change', () => { updateSelection(); clearResult(); });
if (content.mode === 'export') quantityInput.addEventListener('input', updateQuantityHint);
form.addEventListener('input', clearResult);
document.getElementById('download')?.addEventListener('click', () => {
    const heading = pair('Product,Specifications,Minimum quantity', 'Sản phẩm,Thông số,Số lượng tối thiểu');
    const entries = content[language].items.map(([name, description, , minimum]) => [name, description, minimum].map(value => '"' + String(value).replaceAll('"', '""') + '"').join(','));
    const url = URL.createObjectURL(new Blob(['\uFEFF' + [heading, ...entries].join('\r\n')], {type:'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meridian-sample-catalogue-' + language + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});
form.addEventListener('submit', event => {
    event.preventDefault();
    const item = content[language].items[Number(options.value)];
    const quantity = Number(document.getElementById('quantity')?.value || 1);
    let details = item[0];
    if (content.mode === 'stay') {
        const nights = (Date.parse(dates[1].value) - Date.parse(dates[0].value)) / 86400000;
        if (nights < 1) {
            result.textContent = pair('Check-out must be after check-in.', 'Ngày trả phòng phải sau ngày nhận phòng.');
            return;
        }
        details += ' · ' + nights + pair(' night(s) · estimated ', ' đêm · dự kiến ') + money(nights * item[2]);
    } else if (content.mode === 'store') {
        const key = options.value + ':' + variant.value;
        cart.set(key, (cart.get(key) || 0) + quantity);
        renderBasket();
        details += pair(' added to the demo basket', ' đã thêm vào giỏ hàng mẫu');
    } else if (content.mode === 'home') {
        details += ' · ' + document.getElementById('project').value.trim();
        if (!document.getElementById('project').value.trim()) { result.textContent = pair('Describe your project first.', 'Vui lòng mô tả công việc.'); return; }
    } else if (content.mode === 'export') {
        renderExportQuote();
        return;
    }
    result.textContent = details + '. ' + pair('Demo only. Nothing was sent or charged.', 'Chỉ là bản thử. Chưa gửi yêu cầu hay tính phí.');
});
document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => {
    language = button.dataset.lang;
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    history.replaceState(null, '', url);
    render();
}));
render();
