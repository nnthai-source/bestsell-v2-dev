(function (root) {
  'use strict';

  const DRAFT_KEY = 'an-nhien-spa-config-draft-v1';
  const LIVE_KEY = 'an-nhien-spa-config-live-v1';
  const BOOKING_KEY = 'an-nhien-demo-v1';

  const THEMES = {
    sage: { label: 'Xanh rêu An Nhiên', ink: '#1e352f', green: '#3d6356', sand: '#c69f6b', cream: '#f7f3ec', paper: '#fffdf9' },
    wood: { label: 'Nâu gỗ thảo mộc', ink: '#2d221b', green: '#6b4f3b', sand: '#c79e65', cream: '#f7f2ea', paper: '#fffdf9' },
    ocean: { label: 'Xanh biển tĩnh lặng', ink: '#183038', green: '#2c5e6b', sand: '#bfa06b', cream: '#f2f6f6', paper: '#fcfefe' },
    lavender: { label: 'Oải hương thư giãn', ink: '#2a2130', green: '#5a4663', sand: '#c7a477', cream: '#f7f3f7', paper: '#fffdfe' }
  };

  const DEFAULT_CONFIG = {
    version: 2,
    brand: {
      name: 'An Nhiên Spa',
      eyebrow: 'AN NHIÊN SPA · DƯỠNG SINH & CHĂM SÓC DA',
      heroTitle: 'Một buổi nghỉ\ncho riêng mình.',
      heroDesc: 'Hương thảo mộc, khăn ấm và nhịp tay chậm. Chọn điều bạn cần hôm nay, rồi dành cho mình một khoảng lặng.',
      needQuestion: 'Hôm nay bạn muốn được chăm sóc thế nào?',
      hotline: '0909 123 456',
      theme: 'sage'
    },
    schedule: {
      openMinutes: 540,
      closeMinutes: 1200,
      stepMinutes: 30,
      breakEnabled: false,
      breakStart: 720,
      breakEnd: 780,
      openDays: [0, 1, 2, 3, 4, 5, 6],
      branches: [
        { name: 'Quận 1', singleRooms: 3, coupleRooms: 2 },
        { name: 'Quận 3', singleRooms: 3, coupleRooms: 2 },
        { name: 'Thủ Đức', singleRooms: 2, coupleRooms: 1 }
      ]
    },
    pricing: {
      pack5Discount: 15,
      pack10Discount: 25,
      voucherPrice: 500000
    },
    needs: ['Thả lỏng vai gáy', 'Chăm sóc da dịu nhẹ', 'Thư giãn cuối ngày', 'Cặp đôi cuối tuần'],
    categories: ['Dưỡng sinh', 'Chăm sóc da', 'Body Massage', 'Combo'],
    staff: [
      { id: 'st-0', name: 'Thanh An', skills: [0, 2, 3], specialty: 'Giãn cơ vai gáy · Bấm huyệt dịu nhẹ', years: 8, color: '#b9c8ac', active: true, days: [0, 1, 2, 3, 4, 5, 6], branches: [0, 1, 2] },
      { id: 'st-1', name: 'Minh Châu', skills: [1, 0, 3], specialty: 'Phục hồi da nhạy cảm · Gội thảo mộc', years: 6, color: '#e5c6af', active: true, days: [0, 1, 2, 3, 4, 5, 6], branches: [0, 1, 2] },
      { id: 'st-2', name: 'Hải Yến', skills: [2, 0, 3], specialty: 'Đá ấm thư giãn · Tinh dầu thảo mộc', years: 7, color: '#c1c9d1', active: true, days: [0, 1, 2, 3, 4, 5, 6], branches: [0, 1, 2] },
      { id: 'st-3', name: 'Ngọc Mai', skills: [2, 1, 3], specialty: 'Liệu trình đôi · Chăm sóc da & tinh dầu', years: 5, color: '#d5c0b4', active: true, days: [0, 1, 2, 3, 4, 5, 6], branches: [0, 1, 2] }
    ],
    services: [
      { id: 'sv-0', name: 'Vai gáy thảo mộc', cat: 0, minutes: 60, price: 360000, need: 0, desc: 'Khăn ấm cùng nhịp day nhẹ vùng vai và lưng trên.', rating: '4,9', couple: false, active: true },
      { id: 'sv-1', name: 'Gội đầu an tĩnh', cat: 0, minutes: 60, price: 320000, need: 2, desc: 'Gội thảo mộc, chải tóc và massage da đầu.', rating: '4,8', couple: false, active: true },
      { id: 'sv-2', name: 'Dưỡng sinh lưng ấm', cat: 0, minutes: 90, price: 490000, need: 0, desc: 'Ủ ấm vùng lưng, thả lỏng dọc hai bên bả vai.', rating: '4,9', couple: false, active: true },
      { id: 'sv-3', name: 'Cấp ẩm làn da', cat: 1, minutes: 60, price: 450000, need: 1, desc: 'Làm sạch dịu nhẹ, đắp mặt nạ bổ sung độ ẩm.', rating: '4,9', couple: false, active: true },
      { id: 'sv-4', name: 'Chạm lụa dịu da', cat: 1, minutes: 90, price: 590000, need: 1, desc: 'Chăm sóc nhẹ tay với mặt nạ mát và khăn mềm.', rating: '4,8', couple: false, active: true },
      { id: 'sv-5', name: 'Massage tinh dầu', cat: 2, minutes: 60, price: 470000, need: 2, desc: 'Chọn hương yêu thích cho buổi massage toàn thân.', rating: '4,9', couple: false, active: true },
      { id: 'sv-6', name: 'Đá ấm thư giãn', cat: 2, minutes: 90, price: 650000, need: 2, desc: 'Nhịp lăn đá ấm đan xen với động tác vuốt dài.', rating: '4,9', couple: false, active: true },
      { id: 'sv-7', name: 'Gội đầu & dưỡng ẩm', cat: 3, minutes: 90, price: 720000, need: 1, desc: 'Kết hợp chăm sóc da đầu và chăm sóc da mặt.', rating: '4,8', couple: false, active: true },
      { id: 'sv-8', name: 'Một giờ bên nhau', cat: 3, minutes: 60, price: 890000, need: 3, desc: 'Hai khách cùng thư giãn với tinh dầu trong phòng đôi.', rating: '5,0', couple: true, active: true },
      { id: 'sv-9', name: 'Nghi thức đôi An Nhiên', cat: 3, minutes: 90, price: 1190000, need: 3, desc: 'Ủ chân và massage toàn thân cho hai người.', rating: '4,9', couple: true, active: true }
    ],
    products: [
      { id: 'pr-0', name: 'Tinh dầu sả chanh', price: 180000, mode: 'Nhận tại spa', isVoucher: false },
      { id: 'pr-1', name: 'Kem dưỡng ẩm', price: 290000, mode: 'Nhận tại spa', isVoucher: false },
      { id: 'pr-2', name: 'Dầu massage thảo mộc', price: 240000, mode: 'Nhận tại spa', isVoucher: false },
      { id: 'pr-3', name: 'E-Voucher An Nhiên', price: 500000, mode: 'Thẻ quà tặng điện tử', isVoucher: true }
    ],
    faqs: [
      { q: 'Gói nhiều buổi đặt lịch như thế nào?', a: 'Phiếu hẹn này giữ giờ cho buổi đầu. Tổng gói bao gồm tất cả các buổi của liệu trình. Những buổi còn lại sẽ được hẹn riêng.' },
      { q: 'Liệu trình đôi có giá cho mấy người?', a: 'Giá gói đôi tính cho hai khách, dùng phòng đôi và hai chuyên viên cùng lúc.' },
      { q: 'Tôi có thể ghi sở thích trước khi đến?', a: 'Điền lực tay và mùi hương trong phần ghi chú để chuyên viên chuẩn bị.' }
    ]
  };

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function safeHex(val, fallback) {
    return /^#[0-9a-f]{6}$/i.test(String(val || '').trim()) ? String(val).trim() : fallback;
  }

  function clampInt(val, min, max, fallback) {
    const n = Math.round(Number(val));
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function cleanIntList(list, min, max, fallback) {
    if (!Array.isArray(list)) return [...fallback];
    return [...new Set(list.map(Number).filter(n => Number.isInteger(n) && n >= min && n <= max))].sort((a, b) => a - b);
  }

  function formatTime(minutes) {
    const m = clampInt(minutes, 0, 1439, 540);
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  function parseTime(str, fallback) {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(str || '').trim());
    if (!match) return fallback;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h < 0 || h > 23 || m < 0 || m > 59) return fallback;
    return h * 60 + m;
  }

  function normalizeBranch(b, idx) {
    if (typeof b === 'string') {
      const name = b.trim().slice(0, 60);
      return name ? { name, singleRooms: 3, coupleRooms: 2 } : null;
    }
    if (b && typeof b === 'object') {
      const name = String(b.name || '').trim().slice(0, 60);
      if (!name) return null;
      return {
        name,
        singleRooms: clampInt(b.singleRooms, 1, 30, 3),
        coupleRooms: clampInt(b.coupleRooms, 0, 20, 2)
      };
    }
    return { name: 'Chi nhánh ' + (idx + 1), singleRooms: 3, coupleRooms: 2 };
  }

  function normalize(raw) {
    const d = clone(DEFAULT_CONFIG);
    if (!raw || typeof raw !== 'object') return d;

    const rb = raw.brand && typeof raw.brand === 'object' ? raw.brand : {};
    const brand = {
      name: String(rb.name || d.brand.name).trim().slice(0, 60) || d.brand.name,
      eyebrow: String(rb.eyebrow || d.brand.eyebrow).trim().slice(0, 80) || d.brand.eyebrow,
      heroTitle: String(rb.heroTitle || d.brand.heroTitle).trim().slice(0, 100) || d.brand.heroTitle,
      heroDesc: String(rb.heroDesc || d.brand.heroDesc).trim().slice(0, 260) || d.brand.heroDesc,
      needQuestion: String(rb.needQuestion || d.brand.needQuestion).trim().slice(0, 100) || d.brand.needQuestion,
      hotline: String(rb.hotline || d.brand.hotline).trim().slice(0, 30),
      theme: Object.hasOwn(THEMES, rb.theme) ? rb.theme : d.brand.theme
    };

    const rs = raw.schedule && typeof raw.schedule === 'object' ? raw.schedule : {};
    let openMinutes = clampInt(rs.openMinutes, 360, 1320, d.schedule.openMinutes);
    let closeMinutes = clampInt(rs.closeMinutes, 420, 1410, d.schedule.closeMinutes);
    if (closeMinutes <= openMinutes + 30) {
      openMinutes = d.schedule.openMinutes;
      closeMinutes = d.schedule.closeMinutes;
    }
    const stepMinutes = rs.stepMinutes === 15 ? 15 : 30;
    const breakEnabled = Boolean(rs.breakEnabled);
    let breakStart = clampInt(rs.breakStart, openMinutes, closeMinutes, d.schedule.breakStart);
    let breakEnd = clampInt(rs.breakEnd, openMinutes, closeMinutes, d.schedule.breakEnd);
    if (breakEnd <= breakStart) {
      breakStart = Math.max(openMinutes, 720);
      breakEnd = Math.min(closeMinutes, breakStart + 60);
    }
    const openDays = cleanIntList(rs.openDays, 0, 6, d.schedule.openDays);
    const branches = Array.isArray(rs.branches)
      ? rs.branches.map(normalizeBranch).filter(Boolean).slice(0, 12)
      : d.schedule.branches;
    const finalBranches = branches.length ? branches : d.schedule.branches;
    const allBranchIndices = finalBranches.map((_, i) => i);

    const rp = raw.pricing && typeof raw.pricing === 'object' ? raw.pricing : {};
    const pricing = {
      pack5Discount: clampInt(rp.pack5Discount, 0, 80, d.pricing.pack5Discount),
      pack10Discount: clampInt(rp.pack10Discount, 0, 80, d.pricing.pack10Discount),
      voucherPrice: clampInt(rp.voucherPrice, 50000, 20000000, d.pricing.voucherPrice)
    };

    const needs = Array.isArray(raw.needs) && raw.needs.length === 4
      ? raw.needs.map((n, i) => String(n || d.needs[i]).trim().slice(0, 50) || d.needs[i])
      : d.needs;

    const categories = Array.isArray(raw.categories) && raw.categories.length === 4
      ? raw.categories.map((c, i) => String(c || d.categories[i]).trim().slice(0, 40) || d.categories[i])
      : d.categories;

    const staff = Array.isArray(raw.staff) && raw.staff.length
      ? raw.staff.slice(0, 16).map((s, i) => {
          const defaultSkills = d.staff[i]?.skills || [0, 1, 2, 3];
          const skills = Array.isArray(s?.skills)
            ? cleanIntList(s.skills, 0, 3, defaultSkills)
            : defaultSkills;
          const staffBranches = Array.isArray(s?.branches)
            ? cleanIntList(s.branches, 0, finalBranches.length - 1, allBranchIndices)
            : allBranchIndices;
          return {
            id: String(s?.id || 'st-' + i).slice(0, 24),
            name: String(s?.name || '').trim().slice(0, 40) || ('Chuyên viên ' + (i + 1)),
            skills,
            specialty: String(s?.specialty || '').trim().slice(0, 80),
            years: clampInt(s?.years, 1, 40, 3),
            color: safeHex(s?.color, ['#b9c8ac', '#e5c6af', '#c1c9d1', '#d5c0b4'][i % 4]),
            active: s?.active !== false,
            days: cleanIntList(s?.days, 0, 6, [0, 1, 2, 3, 4, 5, 6]),
            branches: staffBranches
          };
        })
      : d.staff;

    const services = Array.isArray(raw.services) && raw.services.length
      ? raw.services.slice(0, 24).map((s, i) => ({
          id: String(s?.id || 'sv-' + i).slice(0, 24),
          name: String(s?.name || '').trim().slice(0, 60) || ('Liệu trình ' + (i + 1)),
          cat: clampInt(s?.cat, 0, 3, 0),
          minutes: clampInt(s?.minutes, 15, 240, 60),
          price: clampInt(s?.price, 50000, 50000000, 350000),
          need: clampInt(s?.need, 0, 3, 0),
          desc: String(s?.desc || '').trim().slice(0, 160),
          rating: String(s?.rating || '4,9').trim().slice(0, 6) || '4,9',
          couple: Boolean(s?.couple || Number(s?.need) === 3),
          active: s?.active !== false
        }))
      : d.services;

    const products = Array.isArray(raw.products) && raw.products.length
      ? raw.products.slice(0, 12).map((p, i) => ({
          id: String(p?.id || 'pr-' + i).slice(0, 24),
          name: String(p?.name || '').trim().slice(0, 60) || ('Sản phẩm ' + (i + 1)),
          price: p?.isVoucher ? pricing.voucherPrice : clampInt(p?.price, 10000, 20000000, 180000),
          mode: String(p?.mode || (p?.isVoucher ? 'Thẻ quà tặng điện tử' : 'Nhận tại spa')).trim().slice(0, 50),
          isVoucher: Boolean(p?.isVoucher)
        }))
      : d.products;

    if (!products.some(p => p.isVoucher)) {
      products.push({ id: 'pr-voucher', name: 'E-Voucher ' + brand.name, price: pricing.voucherPrice, mode: 'Thẻ quà tặng điện tử', isVoucher: true });
    } else {
      products.forEach(p => { if (p.isVoucher) p.price = pricing.voucherPrice; });
    }

    const faqs = Array.isArray(raw.faqs) && raw.faqs.length
      ? raw.faqs.slice(0, 8).map(f => ({
          q: String(f?.q || '').trim().slice(0, 120),
          a: String(f?.a || '').trim().slice(0, 320)
        })).filter(f => f.q && f.a)
      : d.faqs;

    return {
      version: 2,
      updatedAt: raw.updatedAt || null,
      brand,
      schedule: {
        openMinutes,
        closeMinutes,
        stepMinutes,
        breakEnabled,
        breakStart,
        breakEnd,
        openDays: openDays.length ? openDays : d.schedule.openDays,
        branches: finalBranches
      },
      pricing,
      needs,
      categories,
      staff,
      services,
      products,
      faqs: faqs.length ? faqs : d.faqs
    };
  }

  function validate(cfg) {
    const errors = [];
    if (!cfg?.brand?.name || !String(cfg.brand.name).trim()) errors.push('Tên spa không được để trống.');
    const sc = cfg?.schedule || {};
    const validBranches = (sc.branches || []).filter(b => b && String(typeof b === 'string' ? b : b.name).trim());
    if (!validBranches.length) errors.push('Cần có ít nhất 1 chi nhánh.');
    if (Number(sc.closeMinutes) <= Number(sc.openMinutes) + 30) {
      errors.push('Giờ đóng cửa phải sau giờ mở cửa ít nhất 30 phút.');
    }
    if (sc.breakEnabled && (Number(sc.breakEnd) <= Number(sc.breakStart) || Number(sc.breakStart) < Number(sc.openMinutes) || Number(sc.breakEnd) > Number(sc.closeMinutes))) {
      errors.push('Khung giờ nghỉ trưa phải nằm trong giờ mở cửa và kết thúc sau giờ bắt đầu.');
    }
    if (!Array.isArray(sc.openDays) || !sc.openDays.length) {
      errors.push('Cần chọn ít nhất 1 ngày mở cửa trong tuần.');
    }
    const activeStaff = (cfg?.staff || []).filter(s => s.active !== false && String(s.name || '').trim());
    if (!activeStaff.length) {
      errors.push('Cần có ít nhất 1 chuyên viên đang làm việc.');
    } else {
      activeStaff.forEach(s => {
        if (!Array.isArray(s.skills) || !s.skills.length) {
          errors.push('Chuyên viên "' + s.name + '" cần chọn ít nhất 1 chuyên môn.');
        }
        if (!Array.isArray(s.branches) || !s.branches.length) {
          errors.push('Chuyên viên "' + s.name + '" cần phụ trách ít nhất 1 chi nhánh.');
        }
        if (!Array.isArray(s.days) || !s.days.length) {
          errors.push('Chuyên viên "' + s.name + '" cần có ít nhất 1 ngày trực trong tuần.');
        }
      });
    }
    const activeServices = (cfg?.services || []).filter(s => s.active !== false && String(s.name || '').trim());
    if (!activeServices.length) errors.push('Cần có ít nhất 1 dịch vụ đang mở đặt lịch.');
    return errors;
  }

  function readKey(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeKey(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function loadDraft() {
    const raw = readKey(DRAFT_KEY) || readKey(LIVE_KEY);
    return normalize(raw);
  }

  function loadLive() {
    const raw = readKey(LIVE_KEY);
    return normalize(raw);
  }

  function saveDraft(cfg) {
    const normalized = normalize({ ...cfg, updatedAt: new Date().toISOString() });
    writeKey(DRAFT_KEY, normalized);
    return normalized;
  }

  function publishLive(cfg) {
    const normalized = normalize({ ...cfg, updatedAt: new Date().toISOString() });
    writeKey(DRAFT_KEY, normalized);
    writeKey(LIVE_KEY, normalized);
    return normalized;
  }

  function resetAll() {
    try {
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem(LIVE_KEY);
    } catch {}
    return clone(DEFAULT_CONFIG);
  }

  function loadForStorefront() {
    const params = new URLSearchParams(root.location ? root.location.search : '');
    const isPreview = params.get('preview') === '1';
    if (isPreview) {
      const raw = readKey(DRAFT_KEY) || readKey(LIVE_KEY);
      return { config: normalize(raw), mode: 'preview', hasCustomLive: Boolean(readKey(LIVE_KEY)) };
    }
    const live = readKey(LIVE_KEY);
    return { config: normalize(live), mode: 'live', hasCustomLive: Boolean(live) };
  }

  function readBookings() {
    try {
      const data = JSON.parse(localStorage.getItem(BOOKING_KEY) || '{}');
      return {
        selected: Array.isArray(data.selected) ? data.selected : [],
        extras: Array.isArray(data.extras) ? data.extras : [],
        history: Array.isArray(data.history) ? data.history : [],
        vouchers: Array.isArray(data.vouchers) ? data.vouchers : []
      };
    } catch {
      return { selected: [], extras: [], history: [], vouchers: [] };
    }
  }

  function saveBookings(data) {
    return writeKey(BOOKING_KEY, data);
  }

  root.AnNhienConfig = {
    DRAFT_KEY,
    LIVE_KEY,
    BOOKING_KEY,
    THEMES,
    DEFAULT_CONFIG: clone(DEFAULT_CONFIG),
    clone,
    formatTime,
    parseTime,
    normalize,
    validate,
    loadDraft,
    loadLive,
    saveDraft,
    publishLive,
    resetAll,
    loadForStorefront,
    readBookings,
    saveBookings
  };
})(typeof window !== 'undefined' ? window : globalThis);
