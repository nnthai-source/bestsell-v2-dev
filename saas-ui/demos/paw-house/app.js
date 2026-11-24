(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
  const vnd = amount => money.format(amount);
  const weightLabels = ['Dưới 5 kg', '5–10 kg', '10–20 kg', 'Trên 20 kg'];
  const packages = [
    { name: 'Tắm vệ sinh 7 bước', price: 150000, minutes: 45, icon: '🛁', description: 'Tắm hai lượt, sấy khô và chải lông.' },
    { name: 'Tắm + Cắt tỉa tạo kiểu', price: 260000, minutes: 75, icon: '✂️', description: 'Tỉa theo giống và kiểu lông của từng bé.' },
    { name: 'Spa thư giãn phục hồi lông', price: 290000, minutes: 80, icon: '🫧', description: 'Ủ dưỡng, massage nhẹ và chải lông mềm.' },
    { name: 'Gói chăm sóc toàn diện', price: 390000, minutes: 105, icon: '🐾', description: 'Tắm, tỉa, ủ dưỡng, vệ sinh tai và mài móng.' }
  ];
  const extras = [
    { name: 'Cắt mài móng', price: 35000, minutes: 10 },
    { name: 'Vệ sinh tai', price: 30000, minutes: 10 },
    { name: 'Cạo lông bàn chân / bụng', price: 45000, minutes: 10 },
    { name: 'Đánh răng', price: 40000, minutes: 10 },
    { name: 'Gỡ rối lông', price: 65000, minutes: 20 },
    { name: 'Nhuộm tai / đuôi an toàn', price: 120000, minutes: 25 }
  ];
  const rooms = [
    { name: 'Phòng Standard', price: 200000, description: 'Nệm riêng, vệ sinh và ăn theo lịch của bé.' },
    { name: 'Phòng VIP có camera 24/7', price: 350000, description: 'Phòng rộng có camera để sen theo dõi.' },
    { name: 'Phòng Mèo tầng cao', price: 250000, description: 'Khu riêng yên tĩnh với bục leo và ổ ngủ.' }
  ];
  const products = [
    { name: 'Hạt gà & gạo lứt 1 kg', price: 185000, species: 'dog', icon: '🥣', description: 'Hạt cỡ nhỏ cho cún trưởng thành.' },
    { name: 'Pate cá ngừ 85 g', price: 35000, species: 'cat', icon: '🐟', description: 'Pate mềm, dễ trộn cùng hạt.' },
    { name: 'Sữa tắm yến mạch 250 ml', price: 145000, species: 'both', icon: '🧴', description: 'Hương dịu, dùng cho cún hoặc mèo.' },
    { name: 'Lược chải lông đầu tròn', price: 95000, species: 'both', icon: '🪮', description: 'Chải lông và gỡ rối nhẹ tại nhà.' },
    { name: 'Cát đậu nành 6 lít', price: 120000, species: 'cat', icon: '📦', description: 'Cát vón cục, tiện dọn hằng ngày.' },
    { name: 'Snack ức gà sấy 70 g', price: 65000, species: 'dog', icon: '🦴', description: 'Miếng nhỏ dùng làm phần thưởng.' },
    { name: 'Hạt cá hồi 1 kg', price: 210000, species: 'cat', icon: '🥣', description: 'Hạt nhỏ dùng cho mèo trưởng thành.' },
    { name: 'Pate gà và bí đỏ 100 g', price: 42000, species: 'dog', icon: '🥫', description: 'Khẩu phần mềm dùng kèm bữa chính.' }
  ];
  const taxis = {
    none: { name: 'Tự đưa bé', price: 0 },
    oneway: { name: 'Pet Taxi đón 1 chiều', price: 40000 },
    roundtrip: { name: 'Pet Taxi đưa đón 2 chiều', price: 70000 }
  };
  const storageKey = 'bestsell:paw-house:v1';
  const defaultOrder = () => ({ spa: null, stay: null, extras: [], products: {}, taxi: 'none', delivery: false, subscription: false });
  const state = { profile: { species: 'dog', weight: 0, coat: 'short' }, order: defaultOrder(), ticket: null };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved === 'object') Object.assign(state, saved);
  } catch {
    // Continue with the initial demo state when storage is unavailable.
  }

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {
      // Booking remains usable in this tab with storage disabled.
    }
  }

  function packageQuote(item) {
    const { species, weight, coat } = state.profile;
    return {
      price: item.price + [0, 45000, 90000, 150000][weight] + (species === 'cat' ? 40000 : 0) + (coat === 'long' ? 55000 : 0),
      minutes: item.minutes + [0, 10, 20, 35][weight] + (species === 'cat' ? 10 : 0) + (coat === 'long' ? 20 : 0)
    };
  }

  function stayQuote(index, nights) {
    const total = rooms[index].price * nights;
    const saving = nights >= 4 ? total * .1 : 0;
    return { price: total - saving, saving };
  }

  function orderLines() {
    const { spa, stay, extras: selectedExtras, products: selectedProducts, subscription } = state.order;
    const lines = [];
    if (spa !== null) lines.push({ key: 'spa', name: packages[spa].name, ...packageQuote(packages[spa]) });
    if (stay) lines.push({ key: 'stay', name: rooms[stay.index].name + ' · ' + stay.nights + ' đêm', ...stayQuote(stay.index, stay.nights) });
    for (const index of selectedExtras) lines.push({ key: 'extra-' + index, ...extras[index] });
    for (const [index, quantity] of Object.entries(selectedProducts)) {
      const product = products[index];
      lines.push({ key: 'product-' + index, name: product.name + ' × ' + quantity, price: product.price * quantity * (subscription ? .9 : 1) });
    }
    return lines;
  }

  function renderPackages() {
    const { species, weight, coat } = state.profile;
    $('#price-profile').textContent = (species === 'dog' ? 'Cún' : 'Mèo') + ' · ' + weightLabels[weight] + ' · ' + (coat === 'short' ? 'Lông ngắn' : 'Lông dài');
    $('#spa-list').innerHTML = packages.map((item, index) => {
      const quote = packageQuote(item);
      const selected = state.order.spa === index;
      return `<article class="card"><span class="icon" aria-hidden="true">${item.icon}</span><h3>${item.name}</h3><p>${item.description}</p><div class="card-data"><strong>${vnd(quote.price)}</strong><span>${quote.minutes} phút</span></div><button type="button" class="button ${selected ? 'mint' : 'outline'}" data-spa="${index}" aria-pressed="${selected}">${selected ? '✓ Đã chọn gói' : '+ Chọn gói'}</button></article>`;
    }).join('');
  }

  function renderExtras() {
    $('#addon-list').innerHTML = extras.map((item, index) =>
      `<label><input type="checkbox" data-extra="${index}"><span>${item.name}<small>${vnd(item.price)} · ${item.minutes} phút</small></span></label>`
    ).join('');
    syncExtras();
  }

  function syncExtras() {
    for (const control of $('#addon-list').querySelectorAll('input')) {
      control.checked = state.order.extras.includes(Number(control.dataset.extra));
    }
  }

  function selectedRoom() {
    return Number($('input[name=room]:checked').value);
  }

  function renderRooms() {
    const index = state.order.stay?.index ?? 0;
    $('#room-list').innerHTML = rooms.map((room, roomIndex) =>
      `<label class="card"><input type="radio" name="room" value="${roomIndex}" ${index === roomIndex ? 'checked' : ''}><div><h3>${room.name}</h3><p>${room.description}</p><strong>${vnd(room.price)} / đêm</strong></div></label>`
    ).join('');
    $('#stay-nights').value = state.order.stay?.nights ?? 1;
    renderStayQuote();
  }

  function renderStayQuote() {
    const input = $('#stay-nights');
    const valid = input.validity.valid;
    $('#stay-add').disabled = !valid;
    if (!valid) {
      $('#stay-price').textContent = 'Chọn từ 1–30 đêm';
      $('#stay-saving').textContent = '';
      return;
    }
    const quote = stayQuote(selectedRoom(), Number(input.value));
    $('#stay-price').textContent = vnd(quote.price);
    $('#stay-saving').textContent = quote.saving ? 'Tiết kiệm ' + vnd(quote.saving) : '';
  }

  function renderShop() {
    const filter = $('input[name=shopFilter]:checked').value;
    $('#shop-list').innerHTML = products.map((item, index) => {
      if (item.species !== filter && item.species !== 'both') return '';
      const quantity = state.order.products[index] ?? 0;
      const price = state.order.subscription ? item.price * .9 : item.price;
      return `<article class="card"><span class="icon" aria-hidden="true">${item.icon}</span><h3>${item.name}</h3><p>${item.description}</p><div class="card-data"><strong>${vnd(price)}</strong>${quantity ? '<span>Đã chọn ' + quantity + '</span>' : ''}</div><button type="button" class="button outline" data-product="${index}" aria-label="Thêm ${item.name}">+ Thêm vào đơn</button></article>`;
    }).join('');
  }

  function renderOrder() {
    const lines = orderLines();
    const taxi = lines.length ? taxis[state.order.taxi] : taxis.none;
    const needsAddress = taxi.price > 0;
    $('#taxi-location').hidden = !needsAddress;
    $('#taxi-address').disabled = !needsAddress;
    $('#taxi-address').required = needsAddress;
    const total = lines.reduce((sum, line) => sum + line.price, taxi.price);
    const taxiNote = $('#taxi-note');
    const hasProducts = Object.keys(state.order.products).length > 0;
    taxiNote.hidden = !state.order.delivery || !hasProducts;
    taxiNote.textContent = state.order.taxi === 'roundtrip'
      ? 'Sản phẩm sẽ đi cùng chuyến Pet Taxi khi trả bé.'
      : 'Chọn Pet Taxi đưa đón 2 chiều để nhận sản phẩm cùng chuyến trả bé.';
    document.querySelectorAll('[data-count]').forEach(node => {
      node.textContent = lines.length;
    });
    $('#mobile-name').textContent = lines[0]?.name ?? 'Lịch của bé';
    $('#mobile-total').textContent = vnd(total);
    $('#order-lines').innerHTML = lines.length ? lines.map(line =>
      `<div class="order-line"><span>${line.name}${line.minutes ? ' · ' + line.minutes + ' phút' : ''}</span><strong>${vnd(line.price)}</strong><button type="button" data-remove="${line.key}" aria-label="Bỏ ${line.name}">Bỏ</button></div>`
    ).join('') : '<p class="muted">Chưa có mục nào. Chọn gói, phòng hoặc dịch vụ cho bé để tiếp tục.</p>';
    if (taxi.price) $('#order-lines').insertAdjacentHTML('beforeend', `<div class="order-line"><span>${taxi.name}</span><strong>${vnd(taxi.price)}</strong></div>`);
    $('#order-total').textContent = vnd(total);
    $('#booking-form button[type=submit]').disabled = !lines.length;
    return { lines, total };
  }

  const calculator = $('#tinh-gia');
  const dialog = $('#booking');
  const bookingForm = $('#booking-form');
  const ticketPanel = $('#ticket');
  const dateInput = $('#booking-date');
  const timeInput = $('#booking-time');
  const weightInput = $('#booking-weight');

  function syncProfile() {
    for (const [key, value] of Object.entries(state.profile)) {
      calculator.querySelectorAll('input[name="' + key + '"]').forEach(control => {
        control.checked = control.value === String(value);
      });
    }
    weightInput.value = state.profile.weight;
  }

  function updateProfile(key, value) {
    state.profile[key] = key === 'weight' ? Number(value) : value;
    syncProfile();
    renderPackages();
    refreshOrder();
  }

  const pad = number => String(number).padStart(2, '0');
  function localDate(date) {
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }
  function timeOfDay(minutes) {
    return pad(Math.floor(minutes / 60)) + ':' + pad(minutes % 60);
  }
  const dateLabel = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  function groomingMinutes(lines) {
    return lines.reduce((sum, line) => sum + (line.minutes ?? 0), 0);
  }

  function renderTimeSlots() {
    const previous = timeInput.value;
    const now = new Date();
    const duration = groomingMinutes(orderLines());
    const day = dateInput.value;
    const options = ['<option value="">Chọn khung giờ</option>'];
    if (day) {
      for (let start = 9 * 60; start <= 18 * 60; start += 30) {
        const time = timeOfDay(start);
        const past = day === localDate(now) && start <= now.getHours() * 60 + now.getMinutes();
        const tooLate = start + duration > 19 * 60;
        const disabled = past || tooLate;
        const note = past ? ' · Đã qua' : tooLate ? ' · Không đủ thời gian' : '';
        options.push(`<option value="${time}" ${disabled ? 'disabled' : ''}>${time}${note}</option>`);
      }
    }
    timeInput.innerHTML = options.join('');
    if (Array.from(timeInput.options).some(option => option.value === previous && !option.disabled)) timeInput.value = previous;
  }

  function refreshOrder() {
    renderOrder();
    renderTimeSlots();
    persist();
  }

  let feedbackTimer;
  function feedback(message) {
    const toast = $('#feedback');
    clearTimeout(feedbackTimer);
    toast.textContent = message;
    toast.hidden = false;
    feedbackTimer = setTimeout(() => { toast.hidden = true; }, 2300);
  }
  function clearError() {
    $('#booking-error').hidden = true;
  }
  function bookingError(message) {
    const error = $('#booking-error');
    error.textContent = message;
    error.hidden = false;
  }

  function openBooking() {
    dateInput.min = localDate(new Date());
    if (!dateInput.value || dateInput.value < dateInput.min) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.value = localDate(tomorrow);
    }
    $('#taxi').value = state.order.taxi;
    $('#last-ticket').hidden = !state.ticket;
    bookingForm.hidden = false;
    ticketPanel.hidden = true;
    clearError();
    renderOrder();
    renderTimeSlots();
    dialog.showModal();
  }

  function renderTicket(ticket) {
    bookingForm.hidden = true;
    ticketPanel.hidden = false;
    ticketPanel.replaceChildren();
    const title = document.createElement('h3');
    title.textContent = 'Thẻ hẹn Paw House · ' + ticket.code;
    title.tabIndex = -1;
    const details = document.createElement('dl');
    details.className = 'ticket-details';
    const rows = [
      ['Bé cưng', ticket.pet + ' · ' + ticket.breed],
      ['Cân nặng', ticket.weight],
      ['Đón / nhận bé', ticket.start],
      ['Dự kiến đón về', ticket.end],
      ['Tiêm phòng', ticket.vaccinated ? 'Đã tiêm phòng' : 'Chưa xác nhận'],
      ['Lưu ý cho thợ', ticket.behavior.join(', ') || 'Không có'],
      ['Giao sản phẩm', ticket.fulfillment],
      ['Tổng dự kiến', vnd(ticket.total)]
    ];
    for (const [label, value] of rows) {
      const term = document.createElement('dt');
      const data = document.createElement('dd');
      term.textContent = label;
      data.textContent = value;
      details.append(term, data);
    }
    const list = document.createElement('ul');
    for (const item of ticket.items) {
      const row = document.createElement('li');
      row.textContent = item;
      list.append(row);
    }
    const note = document.createElement('p');
    note.className = 'muted';
    note.textContent = 'Thẻ minh họa được lưu trên trình duyệt này.';
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'button primary';
    reset.textContent = 'Đặt lịch mới';
    reset.addEventListener('click', () => {
      dialog.close();
      $('#spa').scrollIntoView();
    });
    ticketPanel.append(title, details, list, note, reset);
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
  }

  calculator.addEventListener('submit', event => event.preventDefault());
  calculator.addEventListener('change', event => updateProfile(event.target.name, event.target.value));
  weightInput.addEventListener('change', () => updateProfile('weight', weightInput.value));
  $('#spa-list').addEventListener('click', event => {
    const button = event.target.closest('[data-spa]');
    if (!button) return;
    const index = Number(button.dataset.spa);
    state.order.spa = state.order.spa === index ? null : index;
    renderPackages();
    $('#spa-list').querySelector('[data-spa="' + index + '"]').focus({ preventScroll: true });
    refreshOrder();
    feedback(state.order.spa === null ? 'Đã bỏ gói Spa.' : 'Đã thêm gói Spa vào lịch.');
  });
  $('#addon-list').addEventListener('change', event => {
    const index = Number(event.target.dataset.extra);
    state.order.extras = event.target.checked
      ? [...state.order.extras, index]
      : state.order.extras.filter(value => value !== index);
    refreshOrder();
  });
  $('#room-list').addEventListener('change', renderStayQuote);
  $('#stay-nights').addEventListener('input', renderStayQuote);
  $('#stay-add').addEventListener('click', () => {
    state.order.stay = { index: selectedRoom(), nights: Number($('#stay-nights').value) };
    refreshOrder();
    feedback('Đã thêm phòng vào lịch của bé.');
  });
  $('#shop-filters').addEventListener('change', renderShop);
  $('#shop-list').addEventListener('click', event => {
    const button = event.target.closest('[data-product]');
    if (!button) return;
    const index = button.dataset.product;
    state.order.products[index] = (state.order.products[index] ?? 0) + 1;
    renderShop();
    $('#shop-list').querySelector('[data-product="' + index + '"]').focus({ preventScroll: true });
    refreshOrder();
    feedback('Đã thêm sản phẩm vào đơn.');
  });
  $('#shop-subscription').addEventListener('change', event => {
    state.order.subscription = event.target.checked;
    renderShop();
    refreshOrder();
  });
  $('#ship-with-taxi').addEventListener('change', event => {
    state.order.delivery = event.target.checked;
    refreshOrder();
  });
  $('#order-lines').addEventListener('click', event => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    const [kind, index] = button.dataset.remove.split('-');
    if (kind === 'spa') state.order.spa = null;
    if (kind === 'stay') state.order.stay = null;
    if (kind === 'extra') state.order.extras = state.order.extras.filter(value => value !== Number(index));
    if (kind === 'product') delete state.order.products[index];
    renderPackages();
    syncExtras();
    renderRooms();
    renderShop();
    refreshOrder();
    $('#order-lines').querySelector('button')?.focus({ preventScroll: true });
  });
  $('#taxi').addEventListener('change', event => {
    state.order.taxi = event.target.value;
    refreshOrder();
  });
  dateInput.addEventListener('change', renderTimeSlots);
  document.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', openBooking));
  $('#close-booking').addEventListener('click', () => dialog.close());
  $('#last-ticket').addEventListener('click', () => renderTicket(state.ticket));

  bookingForm.addEventListener('input', clearError);
  bookingForm.addEventListener('submit', event => {
    event.preventDefault();
    clearError();
    const fields = new FormData(bookingForm);
    const pet = fields.get('pet').trim();
    const breed = fields.get('breed').trim();
    const digits = fields.get('phone').replace(/[\s().-]/g, '');
    const { lines, total } = renderOrder();
    const selectedTime = timeInput.selectedOptions[0];
    if (lines.length && state.order.taxi !== 'none' && !fields.get('taxiAddress')?.trim()) {
      bookingError('Nhập địa chỉ đón/trả bé để dùng Pet Taxi.');
      $('#taxi-address').focus();
      return;
    }
    if (!pet || !breed || !/^\+?\d{9,12}$/.test(digits)) {
      bookingError('Nhập tên bé, giống và số điện thoại hợp lệ.');
      return;
    }
    if (!lines.length || !selectedTime?.value || selectedTime.disabled) {
      bookingError('Chọn ít nhất một mục và khung giờ còn trống.');
      return;
    }
    const [hour, minute] = selectedTime.value.split(':').map(Number);
    const start = new Date(fields.get('date') + 'T' + selectedTime.value + ':00');
    const end = new Date(start);
    end.setDate(end.getDate() + (state.order.stay?.nights ?? 0));
    if (!state.order.stay) end.setMinutes(end.getMinutes() + groomingMinutes(lines));
    const lastCode = state.ticket?.code;
    let code;
    do {
      code = 'PW-' + (1000 + Math.floor(Math.random() * 9000));
    } while (code === lastCode);
    const hasProducts = Object.keys(state.order.products).length > 0;
    const delivery = state.order.delivery && state.order.taxi === 'roundtrip';
    const fulfillment = hasProducts
      ? (delivery ? 'Giao chung chuyến trả bé' : 'Nhận tại cửa hàng') + (state.order.subscription ? ' · Đăng ký giao định kỳ mỗi tháng' : '')
      : 'Không có sản phẩm';
    state.ticket = {
      code, pet, breed, weight: weightLabels[state.profile.weight],
      start: timeOfDay(hour * 60 + minute) + ' · ' + dateLabel.format(start),
      end: (hasProducts && !state.order.stay && !groomingMinutes(lines) ? 'Nhận đơn lúc ' : '')
        + timeOfDay(end.getHours() * 60 + end.getMinutes()) + ' · ' + dateLabel.format(end),
      behavior: fields.getAll('behavior'), vaccinated: fields.has('vaccinated'), fulfillment, total,
      items: [...lines.map(line => line.name), ...(state.order.taxi !== 'none' ? [taxis[state.order.taxi].name] : [])]
    };
    state.order = defaultOrder();
    bookingForm.reset();
    $('#ship-with-taxi').checked = false;
    $('#shop-subscription').checked = false;
    syncProfile();
    renderPackages();
    syncExtras();
    renderRooms();
    renderShop();
    refreshOrder();
    renderTicket(state.ticket);
  });

  syncProfile();
  $('#ship-with-taxi').checked = state.order.delivery;
  $('#shop-subscription').checked = state.order.subscription;
  renderPackages();
  renderExtras();
  renderRooms();
  renderShop();
  renderOrder();
})();
