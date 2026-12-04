/* Website Techhomes (prototype) — viết lại theo bản demo của khách: docs/data/web/01_WEBSITE_BAN_HANG_DEMO.
   Mỗi trang HTML chỉ là vỏ: nạp proto.js (dữ liệu sản phẩm) + web.js, rồi gọi webPage('home'|'cat'|'product'|'checkout').
   Giỏ hàng, đơn hàng lưu localStorage của trình duyệt. Giá, phí trả góp là số minh hoạ; cổng thanh toán là mô phỏng.
   Bản thật là component Nuxt, giá lấy từ Bảng giá tổng hợp (xem admin-prices.html). */

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[.\-\s/]/g, '');
const money = n => n.toLocaleString('vi-VN') + ' ₫';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
const svg = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  order: '<rect x="5" y="4" width="14" height="16" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  bag: '<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  ok: '<path d="m5 12 5 5 9-10"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6l-8-3z"/><path d="m9 12 2 2 4-4"/>',
  truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
  back: '<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/>',
  chat: '<path d="M4 5h16v11H8l-4 4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
};

/* ---- dữ liệu ---- */
const IMGW = k => `assets/img/web/${k}.jpg`;
const SPACES = [
  { id: 'thiet-bi-bep', name: 'Thiết bị bếp', img: IMGW('bep'), note: 'Lò, bếp, hút mùi, máy rửa chén' },
  { id: 'phu-kien-tu-bep', name: 'Phụ kiện tủ bếp', img: IMGW('go'), note: 'Ray, tay nâng, giá bát, chia ngăn' },
  { id: 'chau-voi', name: 'Chậu, vòi & vệ sinh', img: IMGW('boxa1'), fit: true, note: 'Chậu rửa, vòi, sen, bồn cầu' },
  { id: 'cua-khoa', name: 'Cửa & khóa', img: IMGW('khoa1'), fit: true, note: 'Khóa điện tử, bản lề, cửa trượt' },
];
const SHOWROOMS = [
  { name: 'Showroom Phú Nhuận', addr: '132 Nguyễn Trọng Tuyển, phường Phú Nhuận, TP.HCM', open: 'Thứ 2 – Thứ 7 · 08:30 – 17:30' },
  { name: 'Showroom Hòa Hưng', addr: '283/57 Cách Mạng Tháng Tám, phường Hòa Hưng, TP.HCM', open: 'Thứ 2 – Thứ 7 · 08:30 – 17:30' },
  { name: 'Kho Quận 9', addr: 'Số 17 Đường B3, KĐT Đông Tăng Long, phường Long Phước, TP.HCM', open: 'Kho giao nhận · gọi trước khi ghé' },
];
const INS_MIN = 3000000, TERMS = [3, 6, 9, 12], FEE = { 3: 1.5, 6: 2.5, 9: 3.5, 12: 4.5 };   // biểu phí minh hoạ, thay bằng biểu phí Payoo
const BANKS = ['Vietcombank', 'Techcombank', 'VPBank', 'Sacombank', 'VIB', 'TPBank', 'HSBC', 'Shinhan', 'MB'];
const AREAS = [{ k: 'hcm1', l: 'TP.HCM · khu vực 1', days: '1 ngày', hcm: true }, { k: 'hcm2', l: 'TP.HCM · khu vực 2', days: '1–2 ngày', hcm: true }, { k: 'tinh', l: 'Tỉnh, thành khác', days: '2–3 ngày', hcm: false }];

/* Sản phẩm: 5 mã có bộ ảnh mới từ bản demo (nhiều ảnh, thông số) + các mã của proto.js (ảnh techhomes.vn). Trùng mã thì bản demo thắng. */
const slug = (b, c) => norm(b) + '-' + String(c).toLowerCase().replace(/[^a-z0-9]+/g, '-');
const BR = b => b === 'Hafele' ? 'Häfele' : b;
const DEMO = [
  { brand: 'Häfele', name: 'Lò vi sóng âm tủ Häfele HM-B38C', code: '538.01.111', model: 'HM-B38C', cat: 'thiet-bi-bep', type: 'Lò nướng & vi sóng', price: 10690000, old: 15990000, imgs: ['lovisong1', 'lovisong2', 'lovisong3'],
    specs: [['Dung tích', '32 lít'], ['Công suất vi sóng', '1000 W'], ['Công suất nướng', '1100 W'], ['Điều khiển', 'Cảm ứng']] },
  { brand: 'Blum', name: 'Bộ đẩy điện SERVO-DRIVE cho 3 ngăn kéo', code: '9458103', model: 'Servo-Drive', cat: 'phu-kien-tu-bep', type: 'Hệ điện SERVO-DRIVE', price: 6490000, imgs: ['servo1', 'servo2', 'servo3', 'servo4'],
    specs: [['Dùng cho', '3 ngăn kéo'], ['Mở', 'Chạm nhẹ là mở'], ['Đóng', 'Đóng êm BLUMOTION']] },
  { brand: 'Häfele', name: 'Khóa điện tử 3D Face ID PP9100', code: '912.20.697', model: 'PP9100', cat: 'cua-khoa', type: 'Khóa Face ID', price: 12900000, isNew: true, imgs: ['khoa1'],
    specs: [['Mở khóa', 'Khuôn mặt 3D, vân tay, mã số']] },
  { brand: 'Blum', name: 'Khay chia muỗng đũa AMBIA-LINE', code: '4497947', model: 'ZC7S500BS3', cat: 'phu-kien-tu-bep', type: 'Chia ngăn kéo', price: 890000, imgs: ['khay1'],
    specs: [['Mã đặt hàng', 'ZC7S500BS3']] },
  { brand: 'Häfele', name: 'Bộ xả chậu 2 hộc có xả tràn', code: '567.25.925', model: '', cat: 'chau-voi', type: 'Chậu & vòi rửa', price: 1150000, imgs: ['boxa1'],
    specs: [['Dùng cho', 'Chậu rửa 2 hộc'], ['Kèm theo', 'Ống xả tràn']] },
].map(p => ({ ...p, id: slug(p.brand, p.code), imgs: p.imgs.map(IMGW) }));
const CAT_OF = p => p.type === 'Chậu & vòi rửa' || p.cat === 'vesinh' ? 'chau-voi' : ({ bep: 'thiet-bi-bep', blum: 'phu-kien-tu-bep', noithat: 'phu-kien-tu-bep', cua: 'cua-khoa', khoa: 'cua-khoa' }[p.cat]);
const SHOP = [...DEMO, ...PRODUCTS.filter(p => !DEMO.some(d => d.code === p.code)).map(p => ({
  id: slug(p.brand, p.code), brand: BR(p.brand), name: p.name, code: p.code, model: '', cat: CAT_OF(p), type: p.type,
  price: p.price, old: p.old, isNew: p.tags.includes('Mới'), imgs: [p.img], specs: [['Loại', p.type]],
}))];
const prod = id => SHOP.find(p => p.id === id);
const qs = k => new URLSearchParams(location.search).get(k);

/* Tài khoản khách (tai-khoan.html): đăng nhập SĐT + OTP mô phỏng. Nhà thầu/đại lý đã duyệt thấy giá nhóm trên mọi trang.
   Mức giảm giả định, khớp admin-customers.html · chờ Techhomes xác nhận. Không cộng dồn: giá nhóm tính trên giá bán. */
const GROUPS = { 'Nhà thầu': { 'Häfele': 5 }, 'Đại lý': { 'Häfele': 10, Blum: 5 } };
let acct = store.get('th_acct', null);   // { name, phone, co, mst, want, status: 'retail'|'pending'|'ok', group, in }
const GOFF = acct?.in && acct.status === 'ok' ? GROUPS[acct.group] : null;
if (GOFF) SHOP.forEach(p => { const d = GOFF[p.brand]; if (d) { p.list = p.price; p.price = Math.round(p.price * (1 - d / 100) / 1000) * 1000; p.gd = d; } });
const grpTag = p => p.gd ? `<small class="grp">Giá ${acct.group} −${p.gd}%</small>` : '';

/* Biểu phí lắp đặt (khớp admin-install-calendar.html, số minh hoạ). 0 = không nhận lắp qua web. */
const FEE_INS = [[/Bếp/, 300000], [/hút mùi/i, 400000], [/rửa chén|Lò/, 350000], [/^Khóa/, 300000]];
const insFee = p => (FEE_INS.find(([r]) => r.test(p.type)) || [0, p.cat === 'phu-kien-tu-bep' ? 150000 : 0])[1];

/* ---- giỏ hàng, đơn hàng ---- */
let cart = store.get('th_cart', []).filter(c => prod(c.id));
let orders = store.get('th_orders', []);
const saveCart = () => { store.set('th_cart', cart); const n = $('#cartN'); if (n) n.textContent = cart.reduce((a, c) => a + c.q, 0); };
const cartTotal = () => cart.reduce((a, c) => a + prod(c.id).price * c.q, 0);
function addCart(id, q = 1, silent) { const it = cart.find(c => c.id === id); it ? it.q += q : cart.push({ id, q }); saveCart(); if (!silent) toast('Đã thêm vào giỏ hàng'); }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2400); }
const minMonthly = price => Math.ceil(price / 12 / 1000) * 1000;
const dmy = d => new Date(d).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

/* ---- khung trang: header, footer, sheet ---- */
function chrome(active) {
  document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#view">Bỏ qua đến nội dung</a>
  <header class="top"><div class="wrap">
    <div class="hrow">
      <a class="logo" href="home.html" aria-label="Techhomes, về trang chủ"><img src="${LOGO}" alt="Techhomes"></a>
      <div class="search" role="search">${svg(ICO.search)}
        <input id="q" type="search" placeholder="Tìm tên hoặc mã hàng, vd. 538.01.111" autocomplete="off" aria-label="Tìm sản phẩm">
        <div class="sugg" id="sugg" hidden></div></div>
      <div class="hact">
        <a class="hbtn" href="tai-khoan.html" title="Tài khoản">${svg(ICO.user)}<span class="t"><small>${acct?.in ? (GOFF ? 'Giá ' + acct.group : 'Tài khoản') : 'Nhà thầu, đại lý'}</small><b>${acct?.in ? esc(acct.name.split(' ').pop() || acct.phone) : 'Đăng nhập'}</b></span></a>
        <a class="hbtn" href="cart.html?don=all" title="Tra cứu đơn hàng">${svg(ICO.order)}<span class="t"><small>Theo dõi</small><b>Đơn hàng</b></span></a>
        <a class="hbtn" href="tel:${COMPANY.tel}">${svg(ICO.phone)}<span class="t"><small>Gọi mua hàng</small><b class="num">${COMPANY.phone}</b></span></a>
        <button class="hbtn" id="cartBtn" aria-label="Giỏ hàng">${svg(ICO.bag)}<span class="cartn num" id="cartN">0</span></button>
      </div>
    </div>
    <nav class="cats" aria-label="Danh mục">
      <a href="home.html" class="${active === 'home' ? 'on' : ''}">Trang chủ</a>
      ${SPACES.map(s => `<a href="category.html?c=${s.id}" class="${active === s.id ? 'on' : ''}">${s.name}</a>`).join('')}
      <a href="category.html" class="${active === 'tat-ca' ? 'on' : ''}">Tất cả</a>
      <button class="mm-btn" id="mmBtn" aria-expanded="false" aria-controls="mm">Ngành hàng &amp; thương hiệu</button>
      <a href="trang.html?p=du-an" class="${active === 'du-an' ? 'on' : ''}">Dự án</a><a href="trang.html?p=cua-hang" class="${active === 'cua-hang' ? 'on' : ''}">Showroom</a>
    </nav>
    <div class="mm" id="mm" hidden>
      ${SPACES.map(s => `<div><a class="mm-h" href="category.html?c=${s.id}">${s.name}</a>${[...new Set(SHOP.filter(p => p.cat === s.id).map(p => p.type))].map(t => `<a href="category.html?c=${s.id}&t=${encodeURIComponent(t)}">${esc(t)}</a>`).join('')}</div>`).join('')}
      <div><span class="mm-h">Thương hiệu</span>${[...new Set(SHOP.map(p => p.brand))].map(b => `<a href="category.html?b=${encodeURIComponent(b)}">${b}</a>`).join('')}</div>
    </div>
  </div></header>`);
  document.body.insertAdjacentHTML('beforeend', `
  <footer><div class="wrap">
    <div class="frow2">
      <div><img src="${LOGO}" alt="Techhomes" style="width:170px">
        <p class="seller">Công ty TNHH Techhomes Việt Nam · MST 0315289804<br>Giấy CNĐKDN <mark>số, ngày cấp, nơi cấp</mark><br>${SHOWROOMS[0].addr}</p></div>
      <div><h3>Mua hàng</h3><ul><li><a href="category.html">Tất cả sản phẩm</a></li><li><a href="trang.html?p=huong-dan">Hướng dẫn mua hàng</a></li><li><a href="trang.html?cs=thanh-toan">Trả góp 0% qua Payoo</a></li><li><a href="cart.html?don=all">Đơn hàng của tôi</a></li><li><a href="trang.html?kn=">Gửi khiếu nại</a></li></ul></div>
      <div><h3>Chính sách</h3><ul>${POL_ORDER.map(k => `<li><a href="trang.html?cs=${k}">${esc(polName(k))}</a></li>`).join('')}</ul></div>
      <div><h3>Techhomes</h3><ul><li><a href="trang.html?p=gioi-thieu">Giới thiệu</a></li><li><a href="trang.html?p=cam-ket">Cam kết chất lượng</a></li><li><a href="trang.html?p=du-an">Dự án</a></li><li><a href="trang.html?p=cua-hang">Showroom</a></li><li><a href="trang.html?p=tuyen-dung">Tuyển dụng</a></li></ul></div>
    </div>
    <div class="legal"><span class="num">Hotline ${COMPANY.phone} · ${COMPANY.phone2}</span><span>Prototype · giá và phí trả góp là số minh hoạ</span></div>
  </div></footer>
  <div class="dock"><button class="main" id="leadBtn">${svg(ICO.chat)}<span>Nhận báo giá</span></button><button id="cbBtn">${svg(ICO.phone)}<span>Gọi lại cho tôi</span></button><a href="https://zalo.me/${COMPANY.tel}" target="_blank" rel="noopener">${svg(ICO.chat)}<span>Zalo</span></a><a href="tel:${COMPANY.tel}">${svg(ICO.phone)}<span>Gọi</span></a></div>
  <div class="scrim" id="scrim"></div>
  <aside class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="shTitle">
    <div class="sh-h"><h2 id="shTitle"></h2><button class="x" id="shX" aria-label="Đóng">${svg(ICO.x)}</button></div>
    <div class="sh-b" id="shB"></div><div class="sh-f" id="shF"></div></aside>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <nav class="proto-bar" aria-label="Trang prototype">${[['index.html', 'Mục lục'], ['home.html', 'Trang chủ'], ['category.html?c=thiet-bi-bep', 'Danh mục'], ['product.html', 'Sản phẩm'], ['cart.html', 'Đặt hàng'], ['admin-prices.html', 'Quản trị']]
    .map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>`);
  saveCart();
  $('#cartBtn').onclick = openCart;
  $('#leadBtn').onclick = () => openLead();
  $('#cbBtn').onclick = openCallback;
  $('#mmBtn').onclick = () => { const m = $('#mm'), o = m.hidden; m.hidden = !o; $('#mmBtn').setAttribute('aria-expanded', o); };
  document.addEventListener('click', e => { if (!e.target.closest('#mm,#mmBtn')) { $('#mm').hidden = true; $('#mmBtn').setAttribute('aria-expanded', 'false'); } });
  $('#shX').onclick = closeSheet; $('#scrim').onclick = closeSheet;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  searchBox();
}

function searchBox() {
  const q = $('#q'), sg = $('#sugg');
  const hits = v => { const n = norm(v); return n.length < 2 ? [] : SHOP.filter(p => norm(p.name).includes(n) || norm(p.code).includes(n) || norm(p.brand).includes(n)); };
  q.value = qs('q') || '';
  q.oninput = () => {
    const h = hits(q.value); sg.hidden = !q.value.trim();
    sg.innerHTML = h.length ? h.slice(0, 6).map(p => `<a href="product.html?id=${p.id}"><img src="${p.imgs[0]}" alt=""><span>${esc(p.name)}<small>${p.brand} · Mã ${p.code}</small></span></a>`).join('')
      : `<div class="none">Không thấy "${esc(q.value)}". Thử mã hàng không dấu chấm, vd. 53801111.</div>`;
  };
  q.onkeydown = e => { if (e.key === 'Enter' && q.value.trim()) location.href = 'category.html?q=' + encodeURIComponent(q.value.trim()); };
  document.addEventListener('click', e => { if (!e.target.closest('.search')) sg.hidden = true; });
}

/* ---- sheet: giỏ, trả góp, form lấy khách ---- */
let lastFocus = null;
function openSheet(title, body, foot) { lastFocus = document.activeElement; $('#shTitle').textContent = title; $('#shB').innerHTML = body; $('#shF').innerHTML = foot || ''; $('#sheet').classList.add('on'); $('#scrim').classList.add('on'); setTimeout(() => $('#shX').focus(), 50); }
function closeSheet() { if (!$('#sheet').classList.contains('on')) return; $('#sheet').classList.remove('on'); $('#scrim').classList.remove('on'); lastFocus?.focus?.(); }

function openCart() {
  if (!cart.length) return openSheet('Giỏ hàng', `<div class="empty">Giỏ hàng đang trống.<br><a class="link" href="category.html">Xem sản phẩm</a></div>`);
  const t = cartTotal();
  openSheet('Giỏ hàng', cart.map(c => { const p = prod(c.id); return `<div class="citem"><img src="${p.imgs[0]}" alt=""><div><div style="font-weight:500;line-height:1.3">${esc(p.name)}</div><small>Mã ${p.code} · SL ${c.q}</small><button class="linkbtn" data-rm="${p.id}">Bỏ</button></div><b class="num">${money(p.price * c.q)}</b></div>`; }).join('')
    + `<div class="sum"><div><span>Tạm tính</span><b class="num">${money(t)}</b></div>${t >= INS_MIN ? `<div><small>Trả góp 0% từ</small><small class="num">${money(minMonthly(t))}/tháng</small></div>` : ''}</div>`,
    `<a class="btn red" href="cart.html">Đặt hàng</a>`);
  $('#shB').onclick = e => { const r = e.target.closest('[data-rm]'); if (!r) return; cart = cart.filter(c => c.id !== r.dataset.rm); saveCart(); openCart(); };
}

/* Trả góp từ trang sản phẩm: tính, rồi mang lựa chọn (ngân hàng, kỳ hạn) sang trang đặt hàng */
function openIns(amount, label, item) {
  const S = { bank: null, term: 12 };
  const draw = () => {
    const monthly = Math.ceil(amount / S.term / 1000) * 1000, fee = Math.round(amount * FEE[S.term] / 100 / 1000) * 1000;
    $('#shB').innerHTML = `<p class="hint">${esc(label)} · <b class="num">${money(amount)}</b></p>
      <div class="step"><div class="lab">Ngân hàng phát hành thẻ tín dụng</div><div class="banks">${BANKS.map(b => `<button class="seg" data-b="${b}" aria-pressed="${S.bank === b}">${b}</button>`).join('')}</div></div>
      <div class="step"><div class="lab">Kỳ hạn</div><div class="segs">${TERMS.map(t => `<button class="seg" data-t="${t}" aria-pressed="${S.term === t}"><b>${t}</b>tháng</button>`).join('')}</div></div>
      <div class="sum"><div class="big"><span>Góp mỗi tháng</span><span class="num">${money(monthly)}</span></div><div><small>Phí chuyển đổi (ví dụ ${String(FEE[S.term]).replace('.', ',')}%, thu một lần)</small><small class="num">${money(fee)}</small></div><div><small>Tổng phải trả</small><small class="num">${money(amount + fee)}</small></div></div>`;
    $('#shF').innerHTML = `<button class="btn red" id="iNext" ${S.bank ? '' : 'disabled'}>${S.bank ? 'Đặt hàng trả góp' : 'Chọn ngân hàng để tiếp tục'}</button>`;
    $('#iNext').onclick = () => { addCart(item.id, item.q, true); store.set('th_ins', { bank: S.bank, term: S.term }); location.href = 'cart.html'; };
  };
  openSheet('Tính trả góp 0%', ''); draw();
  $('#shB').onclick = e => { const o = e.target.closest('[data-b],[data-t]'); if (!o) return; if (o.dataset.b) S.bank = o.dataset.b; if (o.dataset.t) S.term = +o.dataset.t; draw(); };
}

/* Form lấy khách: "Nhận báo giá" (mặt bằng bếp, nhà thầu) — nguồn khách sang OFFICE · Tiếp nhận khách */
function openLead(product) {
  openSheet(product ? 'Nhận báo giá sản phẩm' : 'Nhận bố trí & báo giá trọn bộ', `
    <p class="hint">${product ? `${esc(product.name)} · mã ${product.code}. Giá theo số lượng, giá nhà thầu, phí lắp.` : 'Gửi mặt bằng hoặc ảnh căn bếp. Kiến trúc sư Techhomes chọn phụ kiện, gửi bố trí và báo giá trọn bộ.'} Sale gọi lại trong 15 phút giờ làm việc.</p>
    <div class="f2"><div class="field"><label for="lName">Họ tên</label><input id="lName" autocomplete="name"></div>
    <div class="field"><label for="lPhone">Số điện thoại</label><input id="lPhone" inputmode="tel" autocomplete="tel"><span class="err" hidden>Cần 10 chữ số, bắt đầu bằng 0.</span></div></div>
    <div class="field"><label for="lWho">Quý khách là</label><select id="lWho"><option>Chủ nhà đang làm bếp</option><option>Nhà thầu / công ty thi công</option><option>Kiến trúc sư / thiết kế</option><option>Xưởng tủ bếp</option></select></div>
    <div class="field"><label for="lNote">Cần gì (không bắt buộc)</label><textarea id="lNote" placeholder="Vd. bếp chữ L 3m2, cần tay nâng, giá bát, bếp từ…"></textarea></div>
    <div class="field"><label for="lFile">Mặt bằng, ảnh (không bắt buộc)</label><input id="lFile" type="file" accept="image/*,.pdf"></div>
    <label class="chk"><input type="checkbox" id="lOk"> <span>Tôi đồng ý cho Techhomes dùng số điện thoại này để tư vấn, báo giá.</span></label>`,
    `<button class="btn red" id="lSend">Gửi yêu cầu</button>`);
  $('#lSend').onclick = () => {
    const ph = $('#lPhone'), ok = /^0\d{9}$/.test(ph.value.replace(/\s/g, ''));
    ph.setAttribute('aria-invalid', !ok); ph.nextElementSibling.hidden = ok;
    if (!ok) return ph.focus();
    if (!$('#lOk').checked) return toast('Cần đồng ý để Techhomes gọi lại');
    $('#shB').innerHTML = `<div class="done"><div class="okc">${svg(ICO.ok)}</div><b style="font-size:18px">Đã nhận yêu cầu</b><p class="hint">Sale gọi lại trong 15 phút giờ làm việc. Ngoài giờ: gọi ${COMPANY.phone}.</p></div>`;
    $('#shF').innerHTML = '';
  };
}

/* ---- thẻ sản phẩm ---- */
function openCallback() {
  openSheet('Gọi lại cho tôi', `<p class="hint">Để lại số điện thoại, tư vấn viên gọi lại. Giờ làm việc: Thứ 2 – Thứ 7, 08:30 – 17:30.</p>
    <div class="field"><label for="cbPhone">Số điện thoại</label><input id="cbPhone" inputmode="tel" autocomplete="tel" value="${esc(acct?.phone || '')}"><span class="err" hidden>Cần 10 chữ số, bắt đầu bằng 0.</span></div>
    <div class="field"><label for="cbWhen">Gọi lúc</label><select id="cbWhen"><option>Càng sớm càng tốt</option><option>Trong hôm nay</option><option>Sáng mai</option><option>Chiều mai</option></select></div>
    <div class="field"><label for="cbAbout">Cần tư vấn về (không bắt buộc)</label><input id="cbAbout" placeholder="Vd. bếp từ, khóa vân tay, tủ bếp…"></div>`,
    `<button class="btn red" id="cbSend">Gọi lại cho tôi</button>`);
  $('#cbSend').onclick = () => {
    const ph = $('#cbPhone'), ok = /^0\d{9}$/.test(ph.value.replace(/\s/g, ''));
    ph.setAttribute('aria-invalid', !ok); ph.nextElementSibling.hidden = ok;
    if (!ok) return ph.focus();
    $('#shB').innerHTML = `<div class="done"><div class="okc">${svg(ICO.ok)}</div><b style="font-size:18px">Đã nhận số ${esc(ph.value)}</b><p class="hint">Tư vấn viên gọi lại ${$('#cbWhen').value.toLowerCase()}. Bản thật: yêu cầu báo về Telegram nhóm bán hàng.</p></div>`;
    $('#shF').innerHTML = '';
  };
}

function card(p) {
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  const badge = off ? `<span class="badge">−${off}%</span>` : (p.isNew ? `<span class="badge dark">Mới</span>` : '');
  const alt = p.imgs[1] ? `<img class="alt" src="${p.imgs[1]}" alt="" loading="lazy">` : '';
  return `<a class="card" href="product.html?id=${p.id}"><div class="ph"><img src="${p.imgs[0]}" alt="${esc(p.name)}" loading="lazy">${alt}${badge}</div>
    <div class="br">${p.brand}</div><div class="nm">${esc(p.name)}</div><div class="cd">Mã ${p.code}</div>
    <div class="pr"><b class="num">${money(p.price)}</b>${p.old ? `<s class="num">${money(p.old)}</s>` : ''}</div>${grpTag(p)}
    ${p.price >= INS_MIN ? `<div class="ins">Trả góp 0% từ <span class="num">${money(minMonthly(p.price))}</span>/tháng</div>` : ''}</a>`;
}

/* ===== TOÀN: trang chủ ===== */
function viewHome() {
  chrome('home');
  $('#view').innerHTML = `<div class="wrap">
    <section class="hero"><div><h1>Phụ kiện và thiết bị nội thất chính hãng</h1>
      <p>Nhà phân phối ủy quyền Häfele, Blum, Bosch và các thương hiệu châu Âu. Xem tận tay tại 2 showroom, trả góp 0% qua thẻ tín dụng.</p>
      <div class="ctas"><a class="btn" href="category.html">Xem sản phẩm</a><a class="btn ghost" href="trang.html?p=cua-hang">Ghé showroom</a></div></div>
      <figure><img src="${IMGW('hero')}" alt="Bếp và đảo bếp tông trắng do Techhomes thi công"><figcaption>Bếp căn hộ Đảo Kim Cương · Techhomes thiết kế, thi công</figcaption></figure></section>
    <div class="auth"><span>Ủy quyền phân phối</span>${['Häfele', 'Blum', 'Bosch', 'Malloca', 'Cleansui', 'Duravit', 'Smeg', 'Thermomix'].map(b => `<b>${b}</b>`).join('')}</div>
    <section class="blk"><div class="leadblk"><div><h2>Đang làm bếp? Gửi mặt bằng, nhận bố trí và báo giá trọn bộ</h2>
      <p>Miễn phí, không cần biết tên mã hàng. Kiến trúc sư Techhomes chọn phụ kiện theo kích thước tủ.</p>
      <ul><li>Bố trí phụ kiện theo từng khoang tủ</li><li>Báo giá trọn bộ, có giá nhà thầu</li><li>Lắp đặt bởi thợ Techhomes</li></ul></div>
      <div class="go"><button class="btn red" id="leadHero">Gửi mặt bằng, nhận báo giá</button><a class="link" href="tel:${COMPANY.tel}">Hoặc gọi ${COMPANY.phone}</a></div></div></section>
    <section class="blk" style="padding-top:0"><div class="blk-h"><div><h2>Chọn theo không gian</h2><p>Bắt đầu từ căn phòng bạn đang làm, không phải từ tên loại hàng.</p></div></div>
      <div class="spaces">${SPACES.map(s => `<a class="space${s.fit ? ' fit' : ''}" href="category.html?c=${s.id}"><img src="${s.img}" alt="" loading="lazy"><div><b>${s.name}</b><small>${s.note}</small></div></a>`).join('')}</div></section>
    <section class="blk" style="padding-top:0"><div class="blk-h"><div><h2>Đang được hỏi nhiều</h2></div><a class="link" href="category.html">Xem tất cả</a></div>
      <div class="tabs" role="tablist" id="htabs">${[['all', 'Tất cả'], ['Häfele', 'Häfele'], ['Blum', 'Blum'], ['ins', 'Trả góp 0%']].map(([f, t], i) => `<button class="tab" role="tab" aria-selected="${!i}" data-f="${f}">${t}</button>`).join('')}</div>
      <div class="grid" id="hgrid"></div></section>
    <section class="blk" style="padding-top:8px" id="du-an"><div class="story"><img src="${IMGW('ringer')}" alt="Thi công nhà hàng Ringer Hut 3" loading="lazy"><div>
      <h3>Ringer Hut 3, AEON Mall Tân Phú</h3><p>Thiết kế và thi công trọn gói nhà hàng Nhật Bản cho Acecook Việt Nam: từ bản vẽ 3D, hệ thống MEP, gas, PCCC đến nội thất.</p>
      <div class="facts"><div><b class="num">162,7 m²</b><span>diện tích</span></div><div><b class="num">86</b><span>chỗ ngồi</span></div><div><b class="num">2020</b><span>khai trương</span></div></div><a class="link" href="trang.html?p=du-an-1">Đọc dự án</a> &nbsp; <a class="link" href="trang.html?p=du-an">Tất cả dự án</a></div></div>
      <div class="projects" style="margin-top:28px">${PROJECTS.slice(1).concat([['du-an', 'bep', 'Xem tất cả dự án', 'Nhà hàng, căn hộ, bếp gia đình']])
        .map(([id, i, n, s]) => `<a class="proj" href="trang.html?p=${id}"><img src="${IMGW(i)}" alt="" loading="lazy"><b>${n}</b><span>${s}</span></a>`).join('')}</div></section>
    <section class="blk" style="padding-top:8px" id="showroom"><div class="blk-h"><div><h2>Xem tận tay trước khi mua</h2><p>Gọi trước để được tư vấn viên đúng nhóm sản phẩm.</p></div><a class="link" href="trang.html?p=cua-hang">Giờ mở cửa, chỉ đường</a></div>
      <div class="shops">${SHOWROOMS.map(s => `<div class="shop"><h3>${s.name}</h3><p>${s.addr}</p><p><a class="link" target="_blank" rel="noopener" href="https://maps.google.com/?q=${encodeURIComponent(s.addr)}">Chỉ đường ↗</a></p><p>${s.open}</p></div>`).join('')}</div>
      <div class="promise">${[['kiem-hang', 'Kiểm hàng rồi mới trả', 'Mở hộp, đối chiếu đơn khi nhận trong TP.HCM.'], ['doi-tra', 'Đổi mới trong 72 giờ', 'Khi lỗi kỹ thuật được hãng xác nhận.'], ['bao-hanh', 'Bảo hành theo hãng', 'Sửa từ 3 lần chưa xong thì đổi mới.'], ['thanh-toan', 'Trả góp 0%', 'Qua thẻ tín dụng, cổng Payoo.']]
        .map(([k, b, t]) => `<div><b><a href="trang.html?cs=${k}" style="text-decoration:none">${b}</a></b><span>${t}</span></div>`).join('')}</div></section>
  </div>`;
  const draw = f => { $('#hgrid').innerHTML = SHOP.filter(p => f === 'all' || p.brand === f || (f === 'ins' && p.price >= INS_MIN)).slice(0, 8).map(card).join(''); };
  draw('all');
  $('#htabs').onclick = e => { const b = e.target.closest('.tab'); if (!b) return; document.querySelectorAll('#htabs .tab').forEach(t => t.setAttribute('aria-selected', t === b)); draw(b.dataset.f); };
  $('#leadHero').onclick = () => openLead();
}

/* ===== TRUNG: danh mục (?c=mã không gian, ?q=từ khoá) ===== */
function bands(list) {
  const ps = list.map(p => p.price).sort((a, b) => a - b); if (ps.length < 3) return [];
  const r = v => v >= 1e6 ? Math.round(v / 1e6) + ' triệu' : Math.round(v / 1e3) + ' nghìn';
  const a = ps[Math.floor(ps.length / 3)], b = ps[Math.floor(ps.length * 2 / 3)];
  return [{ k: 'lo', l: `Dưới ${r(a)}`, f: p => p.price < a }, { k: 'mid', l: `${r(a)} – ${r(b)}`, f: p => p.price >= a && p.price < b }, { k: 'hi', l: `Từ ${r(b)}`, f: p => p.price >= b }];
}
function viewCat() {
  const id = qs('c'), q = qs('q'), sp = SPACES.find(s => s.id === id);
  chrome(sp ? id : 'tat-ca');
  const base = q ? SHOP.filter(p => [p.name, p.code, p.brand].some(v => norm(v).includes(norm(q)))) : sp ? SHOP.filter(p => p.cat === id) : SHOP;
  const types = [...new Set(base.map(p => p.type))], brands = [...new Set(base.map(p => p.brand))], bs = bands(base);
  const qb = qs('b'), qt = qs('t');
  const title = q ? `Kết quả cho "${esc(q)}"` : sp ? sp.name : qb ? `Thương hiệu ${esc(qb)}` : 'Tất cả sản phẩm';
  const chips = (k, list, label) => list.length > 1 ? `<div class="frow"><span>${label}</span>${list.map(t => `<button class="chip" data-k="${k}" data-v="${esc(t)}" aria-pressed="false">${esc(t)}<small>${base.filter(p => p[k] === t).length}</small></button>`).join('')}</div>` : '';
  $('#view').innerHTML = `<div class="wrap"><div class="crumb"><a href="home.html">Trang chủ</a><span>/</span><span>${title}</span></div>
    <div class="chead"><div><h1>${title}</h1><p><span class="num" id="cnt">${base.length}</span> sản phẩm</p></div></div>
    <div class="filters">${chips('type', types, 'Loại')}${chips('brand', brands, 'Thương hiệu')}
      <div class="frow">${bs.length ? `<span>Khoảng giá</span>${bs.map(b => `<button class="chip" data-k="band" data-v="${b.k}" aria-pressed="false">${b.l}</button>`).join('')}` : ''}
        <label class="sort">Sắp xếp <select id="sortSel"><option value="pop">Phổ biến</option><option value="asc">Giá thấp → cao</option><option value="desc">Giá cao → thấp</option></select></label></div></div>
    <div class="grid" id="cgrid"></div><div style="height:40px"></div></div>`;
  const F = { type: types.includes(qt) ? qt : null, brand: brands.includes(qb) ? qb : null, band: null, sort: 'pop' };
  document.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', F[x.dataset.k] === x.dataset.v));
  const draw = () => {
    let l = base.filter(p => (!F.type || p.type === F.type) && (!F.brand || p.brand === F.brand) && (!F.band || bs.find(b => b.k === F.band).f(p)));
    if (F.sort !== 'pop') l = [...l].sort((a, b) => F.sort === 'asc' ? a.price - b.price : b.price - a.price);
    $('#cnt').textContent = l.length;
    $('#cgrid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty" style="grid-column:1/-1">Không có sản phẩm khớp. <button class="link" id="clr">Bỏ lọc</button> hoặc <button class="link" id="ask">nhờ Techhomes tìm giúp</button></div>`;
    $('#clr')?.addEventListener('click', () => { F.type = F.brand = F.band = null; document.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', 'false')); draw(); });
    $('#ask')?.addEventListener('click', () => openLead());
  };
  $('.filters').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const k = b.dataset.k, v = b.dataset.v; F[k] = F[k] === v ? null : v; document.querySelectorAll(`.chip[data-k="${k}"]`).forEach(x => x.setAttribute('aria-pressed', F[k] === x.dataset.v)); draw(); };
  $('#sortSel').onchange = e => { F.sort = e.target.value; draw(); };
  draw();
}

/* ===== CẬN: chi tiết sản phẩm (?id=) ===== */
function viewProduct() {
  const p = prod(qs('id')) || SHOP[0], sp = SPACES.find(s => s.id === p.cat);
  chrome(p.cat);
  document.title = p.name + ' · Techhomes';
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  const frames = [...p.imgs, null];   // khung cuối: bản vẽ kích thước từ catalog hãng
  $('#view').innerHTML = `<div class="wrap"><div class="crumb"><a href="home.html">Trang chủ</a><span>/</span><a href="category.html?c=${p.cat}">${sp.name}</a><span>/</span><span>${esc(p.type)}</span></div>
    <section class="pd"><div class="gal"><div class="thumbs" id="thumbs">${frames.map((f, i) => f ? `<button data-i="${i}" aria-current="${!i}" aria-label="Ảnh ${i + 1}"><img src="${f}" alt=""></button>` : `<button data-i="${i}" aria-current="false" aria-label="Bản vẽ kích thước"><span class="ph4">Bản vẽ<br>kích thước</span></button>`).join('')}</div>
      <div class="mainimg" id="mainimg"><img src="${p.imgs[0]}" alt="${esc(p.name)}"></div></div>
      <div class="buy"><div class="br">${p.brand}</div><h1>${esc(p.name)}</h1>
        <div class="code">Mã hàng <b class="num">${p.code}</b>${p.model ? ` · Model ${p.model}` : ''}<button id="copyCode">Chép mã</button></div>
        <div class="price"><b class="num">${money(p.price)}</b>${p.old ? `<s class="num">${money(p.old)}</s><span class="off">−${off}%</span>` : ''}</div>
        ${p.gd ? `<div class="grpline">Giá nhóm <b>${esc(acct.group)}</b>: giá bán ${money(p.list)} − ${p.gd}% ${p.brand}</div>` : ''}
        <div class="vat">Giá đã gồm VAT · giá minh hoạ${GOFF ? '' : ' · <a href="tai-khoan.html">nhà thầu, đại lý đăng nhập để xem giá nhóm</a>'}</div>
        ${insFee(p) ? `<div class="vat">${svg(ICO.tool)} Nhận lắp đặt tận nơi · phí ${money(insFee(p))} · chọn ngày khi đặt hàng</div>` : ''}
        ${p.price >= INS_MIN ? `<div class="insline"><div><b>Trả góp 0% từ <span class="num">${money(minMonthly(p.price))}</span>/tháng</b><small>Qua thẻ tín dụng, 12 tháng · cổng Payoo</small></div><button class="btn ghost sm" id="insBtn">Tính trả góp</button></div>`
          : `<div class="insline"><div><b>Trả góp áp dụng cho đơn từ ${money(INS_MIN)}</b><small>Thêm sản phẩm khác vào giỏ để trả góp cả đơn</small></div></div>`}
        <div class="acts"><div class="qty"><button id="qm" aria-label="Bớt">−</button><input id="qv" value="1" inputmode="numeric" aria-label="Số lượng"><button id="qp" aria-label="Thêm">+</button></div>
          <button class="btn ghost" id="addBtn">Thêm vào giỏ</button><button class="btn red" id="buyBtn">Mua ngay</button></div>
        <div class="pd-lead">Mua số lượng, nhà thầu? <button class="link" id="leadP">Nhận báo giá riêng</button></div>
        <div class="assure"><div>${svg(ICO.shield)}<span>Hàng chính hãng ${p.brand} · <a href="trang.html?cs=bao-hanh">bảo hành theo hãng</a></span></div><div>${svg(ICO.truck)}<span>Giao TP.HCM 1–2 ngày · <a href="trang.html?cs=kiem-hang">kiểm hàng rồi mới trả</a></span></div><div>${svg(ICO.back)}<span><a href="trang.html?cs=doi-tra">Đổi mới trong 72 giờ</a> khi lỗi kỹ thuật</span></div></div>
      </div></section>
    <section class="specs"><h2>Thông số</h2><table>${[['Thương hiệu', p.brand], ['Mã hàng', p.code], ...p.specs].map(s => `<tr><td>${s[0]}</td><td>${esc(s[1])}</td></tr>`).join('')}<tr><td>Bảo hành</td><td><mark>thời hạn theo hãng</mark></td></tr></table></section>
    <section class="blk"><div class="blk-h"><h2>Xem thêm</h2><a class="link" href="category.html?c=${p.cat}">Xem ${sp.name.toLowerCase()}</a></div>
      <div class="grid">${SHOP.filter(x => x.id !== p.id && x.cat === p.cat).slice(0, 4).map(card).join('')}</div></section></div>`;
  $('#thumbs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const f = frames[+b.dataset.i];
    document.querySelectorAll('#thumbs button').forEach(x => x.setAttribute('aria-current', x === b));
    $('#mainimg').innerHTML = f ? `<img src="${f}" alt="${esc(p.name)}">` : `<div class="ph4">Bản vẽ kích thước · lấy từ catalog hãng<br>hình chiếu nét mảnh + W · H · D (mm)</div>`; };
  const qv = $('#qv'), q = () => Math.max(1, Math.min(99, parseInt(qv.value) || 1));
  $('#qm').onclick = () => qv.value = Math.max(1, q() - 1); $('#qp').onclick = () => qv.value = q() + 1;
  $('#addBtn').onclick = () => addCart(p.id, q());
  $('#buyBtn').onclick = () => { addCart(p.id, q(), true); location.href = 'cart.html'; };
  $('#insBtn')?.addEventListener('click', () => openIns(p.price * q(), p.name + (q() > 1 ? ` × ${q()}` : ''), { id: p.id, q: q() }));
  $('#leadP').onclick = () => openLead(p);
  $('#copyCode').onclick = () => navigator.clipboard?.writeText(p.code).then(() => toast('Đã chép mã ' + p.code), () => toast('Mã hàng: ' + p.code));
}

/* ===== ĐẶT HÀNG (cart.html) · ?don=<mã> xem đơn · ?don=all danh sách đơn ===== */
/* Đặt lịch lắp đặt: đặt kèm ở trang đặt hàng, hoặc đặt sau ở trang đơn. Yêu cầu vào Lịch lắp đặt, trạng thái Chờ xếp lịch. */
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };
function insForm(items, addr) {
  return `${items.filter(i => insFee(prod(i.id))).map(i => { const p = prod(i.id);
      return `<label class="chk"><input type="checkbox" class="insI" data-id="${p.id}" data-q="${i.q}" checked> <span>${esc(p.name)} × ${i.q} · <span class="num">${money(insFee(p) * i.q)}</span></span></label>`; }).join('')}
    ${addr != null ? `<div class="field"><label for="iAddr">Địa chỉ lắp</label><input id="iAddr" value="${esc(addr)}"><span class="err" hidden>Nhập địa chỉ lắp.</span></div>` : ''}
    <div class="f2"><div class="field"><label for="iDate">Ngày mong muốn</label><input id="iDate" type="date" min="${tomorrow()}" value="${tomorrow()}"><span class="err" hidden>Chọn từ ngày mai trở đi.</span></div>
      <div class="field"><label for="iSlot">Buổi</label><select id="iSlot"><option>Sáng 8:00 – 12:00</option><option>Chiều 13:00 – 17:00</option></select></div></div>
    <p class="hint">Phí theo biểu phí lắp đặt (số minh hoạ). Điều phối gọi chốt giờ trước 1 ngày; phát sinh như khoét đá, đi ống báo giá trước khi làm.</p>`;
}
const insPick = () => [...document.querySelectorAll('.insI:checked')].map(c => ({ id: c.dataset.id, q: +c.dataset.q, fee: insFee(prod(c.dataset.id)) * +c.dataset.q }));
function insRead(addr) {
  const lines = insPick(), d = $('#iDate'), okD = !!d.value && d.value >= tomorrow();
  d.setAttribute('aria-invalid', !okD); d.nextElementSibling.hidden = okD;
  if (!okD) return { err: d };
  if (!lines.length) { toast('Chọn ít nhất một sản phẩm cần lắp'); return { err: $('.insI') }; }
  return { lines, date: d.value, slot: $('#iSlot').value, addr, fee: lines.reduce((a, l) => a + l.fee, 0), st: 'Chờ xếp lịch' };
}

const ST = { new: ['new', 'Chờ gọi xác nhận'], cancel: ['fail', 'Đã huỷ'], 'bank-wait': ['wait', 'Chờ chuyển khoản QR'], 'pay-wait': ['wait', 'Chờ thanh toán Payoo'], paid: ['paid', 'Đã thanh toán · chờ giao'], 'pay-fail': ['fail', 'Thanh toán chưa thành công'] };
const PAYNAME = { cod: 'Tiền mặt khi nhận', bank: 'Chuyển khoản QR', ins: 'Trả góp qua Payoo' };
function viewCheckout() {
  chrome('');
  const don = qs('don');
  if (don === 'all') return viewOrders();
  if (don) return viewOrder(don);
  if (!cart.length) { $('#view').innerHTML = `<div class="wrap"><div class="result"><h1>Giỏ hàng đang trống</h1><p class="hint">Chọn sản phẩm trước khi đặt hàng.</p><p><a class="btn" href="category.html">Xem sản phẩm</a></p></div></div>`; return; }
  const pick = store.get('th_ins', null); store.set('th_ins', null);
  const S = { area: 'hcm1', pay: pick ? 'ins' : 'cod', bank: pick?.bank || null, term: pick?.term || 12 };
  const fld = (id, label, attrs, err) => `<div class="field"><label for="${id}">${label}</label><input id="${id}" ${attrs}>${err ? `<span class="err" hidden>${err}</span>` : ''}</div>`;
  $('#view').innerHTML = `<div class="wrap"><div class="crumb"><a href="home.html">Trang chủ</a><span>/</span><span>Đặt hàng</span></div>
  <section class="co"><form id="coForm" novalidate><h1>Đặt hàng</h1><div class="formerr" id="coErr" hidden></div>
    <fieldset class="fs"><legend>Người nhận</legend>
      <div class="f2">${fld('fName', 'Họ tên', `autocomplete="name" value="${esc(acct?.in ? acct.name : '')}"`, 'Nhập họ tên người nhận.')}${fld('fPhone', 'Số điện thoại', `inputmode="tel" autocomplete="tel" value="${esc(acct?.in ? acct.phone : '')}"`, 'Cần 10 chữ số, bắt đầu bằng 0.')}</div>
      ${fld('fEmail', 'Email (không bắt buộc)', 'type="email" autocomplete="email"', 'Email chưa đúng dạng.')}</fieldset>
    <fieldset class="fs"><legend>Giao hàng</legend>
      <div class="field"><label for="fArea">Khu vực</label><select id="fArea">${AREAS.map(a => `<option value="${a.k}">${a.l} · ${a.days}</option>`).join('')}</select></div>
      ${fld('fAddr', 'Địa chỉ', 'autocomplete="street-address" placeholder="Số nhà, đường, phường/xã"', 'Nhập địa chỉ nhận hàng.')}
      ${fld('fNote', 'Ghi chú (không bắt buộc)', 'placeholder="Giờ nhận, thang hàng…"')}</fieldset>
    ${cart.some(c => insFee(prod(c.id))) ? `<fieldset class="fs"><legend>Lắp đặt</legend>
      <label class="chk"><input type="checkbox" id="fIns"> <span>Đặt lịch lắp đặt luôn · thợ Techhomes lắp tại địa chỉ giao hàng</span></label>
      <div id="insBox" class="insbox" hidden>${insForm(cart)}</div></fieldset>` : ''}
    <fieldset class="fs"><legend>Thanh toán</legend><div class="pm" id="pm" role="radiogroup"></div><div id="pmDetail"></div></fieldset>
    <fieldset class="fs"><legend>Hóa đơn và đồng ý</legend>
      <label class="chk"><input type="checkbox" id="fInv"> Xuất hóa đơn công ty</label>
      <div id="invBox" hidden class="f2">${fld('fCo', 'Tên công ty', '', 'Nhập tên công ty.')}${fld('fTax', 'Mã số thuế', 'inputmode="numeric"', 'Mã số thuế gồm 10 hoặc 13 chữ số.')}</div>
      <label class="chk"><input type="checkbox" id="fConsent"> <span>Tôi đồng ý cho Techhomes xử lý dữ liệu cá nhân để giao hàng, xuất hóa đơn, bảo hành theo <a href="trang.html?cs=bao-mat" target="_blank">Chính sách bảo vệ dữ liệu cá nhân</a>.</span></label>
      <span class="err" id="eConsent" hidden style="color:var(--red);font-size:14px">Cần đồng ý để Techhomes giao được hàng.</span></fieldset>
  </form><aside class="osum" id="osum"></aside></section></div>`;
  const pmDraw = () => {
    const area = AREAS.find(a => a.k === S.area), t = cartTotal();
    const opts = [
      { k: 'cod', t: 'Tiền mặt khi nhận', d: 'Kiểm hàng rồi mới trả.', ok: area.hcm, why: 'Chỉ áp dụng trong TP.HCM.' },
      { k: 'bank', t: 'Chuyển khoản QR', d: 'Quét mã VietQR bằng app ngân hàng bất kỳ. Tiền về là đơn tự xác nhận.', ok: true },
      { k: 'ins', t: 'Trả góp qua Payoo', d: 'Phí chuyển đổi theo ngân hàng, hiện trước khi đặt.', ok: t >= INS_MIN, why: `Đơn từ ${money(INS_MIN)}.` },
    ];
    if (!opts.find(o => o.k === S.pay).ok) S.pay = 'bank';
    $('#pm').innerHTML = opts.map(o => `<button type="button" class="opt" role="radio" aria-checked="${S.pay === o.k}" aria-disabled="${!o.ok}" data-k="${o.k}"><span class="dot"></span><span><b>${o.t}</b><small>${o.ok ? o.d : o.why}</small></span></button>`).join('');
    const monthly = Math.ceil(t / S.term / 1000) * 1000, fee = Math.round(t * FEE[S.term] / 100 / 1000) * 1000;
    $('#pmDetail').innerHTML = S.pay === 'ins' ? `<div class="step" style="margin-top:6px"><div class="lab">Ngân hàng phát hành thẻ</div><div class="banks">${BANKS.map(b => `<button type="button" class="seg" data-b="${b}" aria-pressed="${S.bank === b}">${b}</button>`).join('')}</div>
        <div class="lab">Kỳ hạn</div><div class="segs">${TERMS.map(x => `<button type="button" class="seg" data-t="${x}" aria-pressed="${S.term === x}"><b>${x}</b>tháng</button>`).join('')}</div>
        <div class="sum"><div class="big"><span>Góp mỗi tháng</span><span class="num">${money(monthly)}</span></div><div><small>Phí chuyển đổi (ví dụ ${String(FEE[S.term]).replace('.', ',')}%)</small><small class="num">${money(fee)}</small></div></div></div>`
      : S.pay === 'bank' ? `<p class="hint" style="margin-top:4px">Sau khi đặt, trang xác nhận hiện <b>mã VietQR</b> đã điền sẵn số tiền và nội dung là mã đơn.</p>` : '';
    sumDraw();
  };
  const sumDraw = () => {
    const area = AREAS.find(a => a.k === S.area), t = cartTotal(), ifee = $('#fIns')?.checked ? insPick().reduce((a, l) => a + l.fee, 0) : 0;
    $('#osum').innerHTML = `<h2>Đơn hàng</h2>${cart.map(c => { const p = prod(c.id); return `<div class="citem"><img src="${p.imgs[0]}" alt=""><div><div style="font-weight:500;line-height:1.3">${esc(p.name)}</div><small>Mã ${p.code}</small>
        <div class="qty" style="margin-top:4px"><button type="button" data-d="-1" data-id="${p.id}" aria-label="Bớt" style="height:30px;width:30px">−</button><input value="${c.q}" readonly aria-label="Số lượng" style="width:28px"><button type="button" data-d="1" data-id="${p.id}" aria-label="Thêm" style="height:30px;width:30px">+</button></div></div><b class="num">${money(p.price * c.q)}</b></div>`; }).join('')}
      <div class="sum"><div><span>Tạm tính</span><span class="num">${money(t)}</span></div><div><span>Phí giao (${area.days})</span><span>${area.hcm ? '<mark>theo chính sách</mark>' : 'Báo khi xác nhận'}</span></div>${ifee ? `<div><span>Lắp đặt</span><span class="num">${money(ifee)}</span></div>` : ''}<div class="big"><span>Tổng</span><span class="num">${money(t + ifee)}</span></div><small>Giá đã gồm VAT · giá minh hoạ</small></div>
      <button class="btn red" id="placeBtn">${S.pay === 'ins' ? 'Đặt hàng và sang cổng Payoo' : 'Đặt hàng'}</button>
      <p class="hint">Techhomes gọi xác nhận trước khi giao. <a href="trang.html?cs=doi-tra" target="_blank">Đổi trả</a> · <a href="trang.html?cs=van-chuyen" target="_blank">Vận chuyển</a></p>`;
    $('#placeBtn').onclick = place;
  };
  $('#coForm').addEventListener('click', e => {
    const o = e.target.closest('.opt'); if (o) { if (o.getAttribute('aria-disabled') === 'true') return toast(o.querySelector('small').textContent); S.pay = o.dataset.k; return pmDraw(); }
    const b = e.target.closest('[data-b]'); if (b) { S.bank = b.dataset.b; return pmDraw(); }
    const tm = e.target.closest('[data-t]'); if (tm) { S.term = +tm.dataset.t; return pmDraw(); }
  });
  $('#osum').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return;
    const it = cart.find(c => c.id === b.dataset.id); it.q += +b.dataset.d; if (it.q < 1) cart = cart.filter(c => c !== it); saveCart();
    if ($('#insBox')) $('#insBox').innerHTML = insForm(cart);
    cart.length ? pmDraw() : location.reload(); });
  $('#fArea').onchange = e => { S.area = e.target.value; pmDraw(); };
  $('#fInv').onchange = e => { $('#invBox').hidden = !e.target.checked; };
  $('#fIns')?.addEventListener('change', e => { $('#insBox').hidden = !e.target.checked; sumDraw(); });
  $('#insBox')?.addEventListener('change', e => { if (e.target.matches('.insI')) sumDraw(); });
  pmDraw();
  function place() {
    const errs = [], val = id => $('#' + id).value.trim();
    const chk = (id, ok) => { const el = $('#' + id); el.setAttribute('aria-invalid', !ok); el.parentElement.querySelector('.err').hidden = ok; if (!ok) errs.push(el); };
    chk('fName', val('fName').length >= 2); chk('fPhone', /^0\d{9}$/.test(val('fPhone').replace(/\s/g, '')));
    chk('fEmail', !val('fEmail') || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('fEmail'))); chk('fAddr', val('fAddr').length >= 6);
    if ($('#fInv').checked) { chk('fCo', val('fCo').length >= 3); chk('fTax', /^(\d{10}|\d{13})$/.test(val('fTax').replace(/[\s-]/g, ''))); }
    const cs = $('#fConsent').checked; $('#eConsent').hidden = cs; if (!cs) errs.push($('#fConsent'));
    if (S.pay === 'ins' && !S.bank) { errs.push($('#pm')); toast('Chọn ngân hàng phát hành thẻ'); }
    let ins = null;
    if ($('#fIns')?.checked) { ins = insRead(val('fAddr')); if (ins.err) { errs.push(ins.err); ins = null; } }
    if (errs.length) { $('#coErr').hidden = false; $('#coErr').textContent = `Còn ${errs.length} chỗ cần sửa trước khi đặt hàng.`; return errs[0].focus(); }
    const d = new Date(), id = 'TH' + d.toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
    const o = { id, at: Date.now(), items: cart.map(c => ({ ...c, price: prod(c.id).price })), total: cartTotal() + (ins?.fee || 0), install: ins, pay: S.pay, bank: S.bank, term: S.term,
      name: val('fName'), phone: val('fPhone').replace(/\s/g, ''), addr: val('fAddr'), status: S.pay === 'ins' ? 'pay-wait' : S.pay === 'bank' ? 'bank-wait' : 'new' };
    orders.unshift(o); store.set('th_orders', orders); cart = []; saveCart();
    if (S.pay === 'ins') openGateway(o); else location.href = 'cart.html?don=' + o.id;
  }
}

/* Cổng thanh toán mô phỏng: không có ô nhập thẻ. Bản thật chuyển sang trang Payoo, Payoo gửi kết quả về. */
function openGateway(o) {
  openSheet('Cổng thanh toán (mô phỏng)', `<div class="gw"><span class="tagline">Mô phỏng · không phải trang Payoo</span>
    <p class="hint">Bản thật: khách sang trang Payoo, nhập thẻ, xác thực OTP. Payoo gửi kết quả về Techhomes, đơn tự đổi trạng thái.</p>
    <div class="kv"><span>Mã đơn</span><b class="num">${o.id}</b><span>Số tiền</span><b class="num">${money(o.total)}</b><span>Ngân hàng</span><b>${o.bank}</b><span>Kỳ hạn</span><b>${o.term} tháng</b></div></div>`,
    `<button class="btn" id="gwOk">Mô phỏng: thanh toán thành công</button><button class="btn ghost" id="gwFail">Mô phỏng: thất bại hoặc khách huỷ</button>`);
  const fin = st => { o.status = st; store.set('th_orders', orders); location.href = 'cart.html?don=' + o.id; };
  $('#gwOk').onclick = () => fin('paid'); $('#gwFail').onclick = () => fin('pay-fail');
}
function viewOrder(id) {
  const o = orders.find(x => x.id === id); if (!o) return viewOrders();
  const [cls, lab] = ST[o.status], gone = o.status === 'cancel', ok = o.status !== 'pay-fail' && !gone;
  const canCancel = ['new', 'bank-wait'].includes(o.status), canIns = ok && !o.install && o.items.some(i => prod(i.id) && insFee(prod(i.id)));
  const I = o.install;
  $('#view').innerHTML = `<div class="wrap"><div class="result">
    <div class="head"><div class="okc" style="${ok ? '' : 'background:var(--red-wash);color:var(--red)'}">${svg(ok ? ICO.ok : ICO.x)}</div><div><h1>${gone ? 'Đơn đã huỷ' : ok ? 'Đã nhận đơn hàng' : 'Thanh toán chưa thành công'}</h1><span class="status ${cls}">${lab}</span></div></div>
    ${ok || gone ? '' : `<p class="hint">Đơn vẫn được giữ, chưa bị trừ tiền. Thử lại với thẻ khác hoặc đổi sang chuyển khoản. Cần hỗ trợ: ${COMPANY.phone}.</p><div class="ctas"><button class="btn ghost" id="toBank">Đổi sang chuyển khoản</button></div>`}
    <div class="kv"><span>Mã đơn</span><b class="num">${o.id}</b><span>Ngày đặt</span><span style="color:var(--ink)">${dmy(o.at)}</span><span>Người nhận</span><span style="color:var(--ink)">${esc(o.name)} · ${esc(o.phone)}</span><span>Địa chỉ</span><span style="color:var(--ink)">${esc(o.addr)}</span><span>Thanh toán</span><span style="color:var(--ink)">${PAYNAME[o.pay]}${o.pay === 'ins' ? ` · ${o.bank} · ${o.term} tháng` : ''}</span><span>Tổng</span><b class="num">${money(o.total)}</b></div>
    ${o.status === 'bank-wait' ? `<div class="sum"><div><span>Mã VietQR</span><mark>tạo khi có tài khoản công ty</mark></div><div><span>Nội dung chuyển khoản</span><b class="num">${o.id.replace(/[^A-Za-z0-9]/g, '')}</b></div><div><span>Số tiền</span><b class="num">${money(o.total)}</b></div><small>Giữ nguyên nội dung để đơn tự xác nhận khi tiền về.</small></div><button class="btn ghost" id="markPaid">Mô phỏng: tiền về khớp nội dung</button>` : ''}
    ${ok ? `<div class="track"${I ? ' style="grid-template-columns:repeat(5,1fr)"' : ''}><div class="on">Đã đặt</div><div class="${o.status === 'paid' ? 'on' : ''}">Gọi xác nhận</div><div>Đang giao</div><div>Đã nhận</div>${I ? '<div>Đã lắp</div>' : ''}</div>` : ''}
    ${I ? `<div class="sum"><div><span>${svg(ICO.tool)} Lắp đặt</span><span class="status wait">${I.st}</span></div><div><span>Ngày mong muốn</span><b>${dmy(I.date)} · ${I.slot}</b></div><div><span>Thiết bị</span><span>${I.lines.map(l => `${esc(prod(l.id)?.name || l.id)} × ${l.q}`).join(', ')}</span></div><div><span>Địa chỉ</span><span>${esc(I.addr)}</span></div><div><span>Phí lắp</span><b class="num">${money(I.fee)}</b></div>
      <small>Điều phối gọi chốt giờ. Sau khi lắp xong, đây hiện tên thợ, ảnh nghiệm thu, biên bản có chữ ký và phiếu bảo hành điện tử theo số serial.</small></div>` : ''}
    <div class="ctas">${canIns ? `<button class="btn" id="insLater">${svg(ICO.tool)} Đặt lịch lắp đặt</button>` : ''}${canCancel ? '<button class="btn ghost" id="cancelBtn">Huỷ đơn</button>' : ''}
      <a class="btn ghost" href="cart.html?don=all">Tra cứu đơn khác</a>${gone ? '' : `<a class="btn ghost" href="trang.html?kn=${o.id}">Gửi khiếu nại về đơn này</a>`}</div>
    ${ok && !canCancel ? `<p class="hint">Đơn đã xác nhận nên không tự huỷ được trên web. Cần đổi, huỷ: gọi ${COMPANY.phone}.</p>` : ''}</div></div>`;
  const set = (st, pay) => { o.status = st; if (pay) o.pay = pay; store.set('th_orders', orders); viewOrder(id); };
  $('#cancelBtn')?.addEventListener('click', () => { if (confirm(`Huỷ đơn ${o.id}? Đơn còn chờ xác nhận nên huỷ được ngay.`)) { if (o.install) o.install.st = 'Đã huỷ'; set('cancel'); toast('Đã huỷ đơn ' + o.id); } });
  $('#insLater')?.addEventListener('click', () => {
    openSheet('Đặt lịch lắp đặt', `<p class="hint">Đơn ${o.id} · chọn thiết bị cần lắp, ngày và buổi.</p>${insForm(o.items.filter(i => prod(i.id)), o.addr)}`, `<button class="btn red" id="insSave">Gửi yêu cầu lắp đặt</button>`);
    $('#insSave').onclick = () => {
      const a = $('#iAddr'), okA = a.value.trim().length >= 6; a.setAttribute('aria-invalid', !okA); a.nextElementSibling.hidden = okA; if (!okA) return a.focus();
      const r = insRead(a.value.trim()); if (r.err) return r.err.focus();
      o.install = r; o.total += r.fee; store.set('th_orders', orders); closeSheet(); viewOrder(id); toast('Đã gửi yêu cầu lắp đặt · chờ xếp lịch');
    };
  });
  $('#toBank')?.addEventListener('click', () => set('bank-wait', 'bank'));
  $('#markPaid')?.addEventListener('click', () => { set('paid'); toast('Đơn đã chuyển "Đã thanh toán"'); });
}
function viewOrders() {
  $('#view').innerHTML = `<div class="wrap"><div class="crumb"><a href="home.html">Trang chủ</a><span>/</span><span>Đơn hàng</span></div>
    <div class="chead"><div><h1>Tra cứu đơn hàng</h1><p>Nhập mã đơn và số điện thoại đặt hàng. Không cần tạo tài khoản.</p></div></div>
    <form class="lookup" id="lkForm" novalidate><div class="field"><label for="lkId">Mã đơn</label><input id="lkId" placeholder="Vd. TH261201-1234" autocomplete="off"></div>
      <div class="field"><label for="lkPhone">Số điện thoại</label><input id="lkPhone" inputmode="tel" autocomplete="tel"></div>
      <button class="btn">Tra cứu</button><p class="err" id="lkErr" hidden role="alert"></p></form>
    <h2 style="font-size:22px;margin:28px 0 12px">Đơn đã đặt trên máy này</h2>
    <div style="display:grid;gap:12px;padding-bottom:56px">${orders.length ? orders.map(o => { const [c, l] = ST[o.status]; return `<a class="shop" href="cart.html?don=${o.id}" style="text-decoration:none"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><b class="num">${o.id}</b><span class="status ${c}">${l}</span></div><p>${dmy(o.at)} · ${o.items.reduce((a, i) => a + i.q, 0)} sản phẩm · ${PAYNAME[o.pay]}</p><b class="num">${money(o.total)}</b></a>`; }).join('')
      : `<div class="empty">Chưa có đơn nào. <a class="link" href="category.html">Xem sản phẩm</a></div>`}
      ${tickets.length ? `<h2 style="font-size:22px;margin-top:20px">Khiếu nại</h2>${tickets.map(t => `<div class="shop"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><b class="num">${t.id}</b><span class="status new">Đã gửi</span></div><p>${esc(t.type)} · ${t.order ? 'đơn ' + t.order + ' · ' : ''}${dmy(t.at)}</p><div class="kv"><span>Xác nhận tiếp nhận trước</span><b>${dmy(t.ack)}</b><span>Bắt đầu thương lượng trước</span><b>${dmy(t.neg)}</b></div></div>`).join('')}` : ''}</div></div>`;
  $('#lkForm').onsubmit = e => {
    e.preventDefault();
    const id = $('#lkId').value.trim().toUpperCase(), ph = $('#lkPhone').value.replace(/\s/g, ''), er = $('#lkErr');
    const o = orders.find(x => x.id.toUpperCase() === id && x.phone === ph);
    if (o) return location.href = 'cart.html?don=' + o.id;
    er.hidden = false; er.textContent = !id || !ph ? 'Nhập cả mã đơn và số điện thoại.' : 'Không thấy đơn khớp mã và số điện thoại này. Kiểm tra tin nhắn xác nhận đơn, hoặc gọi ' + COMPANY.phone + '.';
  };
}

/* ===== TRANG NỘI DUNG (trang.html) · ?cs=<chính sách> · ?p=<trang thông tin | du-an | du-an-N> · ?kn=<mã đơn> khiếu nại ===== */
const POL_ORDER = ['kiem-hang', 'doi-tra', 'bao-hanh', 'van-chuyen', 'thanh-toan', 'bao-mat', 'khieu-nai', 'dieu-khoan'];
const PAGE_ORDER = ['gioi-thieu', 'cam-ket', 'cua-hang', 'huong-dan', 'doi-ngu', 'tuyen-dung'];
const PROJECTS = [['du-an-1', 'ringer', 'Nhà hàng Ringer Hut 3', 'AEON Mall Tân Phú · 162,7 m² · 86 chỗ'], ['du-an-2', 'go', 'Bếp căn hộ Orchard Parkview', 'Novaland · tông nâu, điểm đồng'], ['du-an-3', 'phongan', 'Bếp căn hộ Đảo Kim Cương', 'Tủ mở âm tường, gỗ và kính']];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const polName = k => cap(CONTENT.pols[k].title.replace('Chính sách ', ''));
/* ⟦…⟧ = chỗ Techhomes cần điền (vàng) · ⟦Đề xuất …⟧ = cam kết mới cần duyệt (xanh) */
const mk = s => esc(s).replace(/⟦((?:Đề xuất|đề xuất)[^⟧]*)⟧/g, '<mark class="prop">$1</mark>').replace(/⟦([^⟧]*)⟧/g, '<mark>$1</mark>');
function block([t, v]) {
  const li = a => a.map(x => `<li>${mk(x)}</li>`).join('');
  switch (t) {
    case 'lead': case 'note': case 'warn': case 'quote': return `<p class="${t}">${mk(v)}</p>`;
    case 'h': return `<h3>${mk(v)}</h3>`;
    case 'p': return `<p>${mk(v)}</p>`;
    case 'ul': return `<ul>${li(v)}</ul>`;
    case 'ol': return `<ol>${li(v)}</ol>`;
    case 'logos': return `<div class="logos">${v.map(x => `<span>${esc(x)}</span>`).join('')}</div>`;
    case 'stats': return `<div class="stats">${v.map(([a, c]) => `<div><b class="num">${mk(a)}</b><span>${mk(c)}</span></div>`).join('')}</div>`;
    case 'cols': return `<div class="cols">${v.map(([h, it]) => `<div><b>${esc(h)}</b><ul>${li(it)}</ul></div>`).join('')}</div>`;
    case 'cards': return `<div class="cards">${v.map(([h, it, btn]) => `<div><b>${mk(h)}</b>${it.map(x => `<p>${mk(x)}</p>`).join('')}${btn ? `<p><a class="btn ghost sm" target="_blank" rel="noopener" href="https://maps.google.com/?q=${encodeURIComponent(it[0])}">${esc(btn)}</a></p>` : ''}</div>`).join('')}</div>`;
    case 'steps': return `<ol class="steps">${v.map(([h, d]) => `<li><b>${mk(h)}</b><span>${mk(d)}</span></li>`).join('')}</ol>`;
    case 'timeline': return `<div class="tl">${v.map(([a, c]) => `<div><b>${esc(a)}</b><span>${esc(c)}</span></div>`).join('')}</div>`;
    case 'table': return `<div class="tw"><table>${v[0].some(x => x) ? `<thead><tr>${v[0].map(x => `<th>${mk(x)}</th>`).join('')}</tr></thead>` : ''}<tbody>${v.slice(1).map(r => `<tr>${r.map(x => `<td>${mk(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  return '';
}
const sideNav = active => `<nav class="side" aria-label="Trang thông tin"><b>Chính sách</b>${POL_ORDER.map(k => `<a href="trang.html?cs=${k}" class="${active === k ? 'on' : ''}">${esc(polName(k))}</a>`).join('')}
  <b>Techhomes</b>${PAGE_ORDER.map(k => `<a href="trang.html?p=${k}" class="${active === k ? 'on' : ''}">${esc(CONTENT.pages[k].title)}</a>`).join('')}<a href="trang.html?kn=" class="${active === 'gui-kn' ? 'on' : ''}">Gửi khiếu nại</a></nav>`;
const crumb = (...parts) => `<div class="crumb"><a href="home.html">Trang chủ</a>${parts.map(([t, h]) => `<span>/</span>${h ? `<a href="${h}">${t}</a>` : `<span>${t}</span>`}`).join('')}</div>`;

function viewDoc() {
  const cs = qs('cs'), p = qs('p');
  if (qs('kn') !== null) return viewComplaint(qs('kn'));
  if (p === 'du-an') return viewProjects();
  const d = cs ? CONTENT.pols[cs] : CONTENT.pages[p];
  const isProj = /^du-an-/.test(p || '');
  chrome(isProj ? 'du-an' : p === 'cua-hang' ? 'cua-hang' : '');
  if (!d) { $('#view').innerHTML = `<div class="wrap"><div class="result"><h1>Không tìm thấy trang</h1><p><a class="btn" href="home.html">Về trang chủ</a></p></div></div>`; return; }
  document.title = d.title + ' · Techhomes';
  const changed = d.changed ? `<details class="changed"><summary>Thay đổi so với bản cũ</summary><ul>${d.changed.map(x => `<li>${mk(x)}</li>`).join('')}</ul></details>` : '';
  const extra = cs === 'khieu-nai' ? `<p style="margin-top:18px"><a class="btn" href="trang.html?kn=">Gửi khiếu nại ngay</a></p>` : '';
  const body = `<article class="doc"><h1>${esc(d.title)}</h1>${d.law ? `<div class="lawline">Căn cứ: ${esc(d.law)} · cập nhật 09/11/2026</div>` : ''}${d.body.map(block).join('')}${extra}${changed}</article>`;
  $('#view').innerHTML = `<div class="wrap">${crumb(...(isProj ? [['Dự án', 'trang.html?p=du-an']] : []), [esc(d.title)])}
    ${cs ? `<p class="legend"><mark>Vàng</mark> = Techhomes cần điền · <mark class="prop">Xanh</mark> = cam kết mới cần duyệt · cuối trang có lý do sửa so với bản cũ</p>` : ''}
    <div class="doclayout${isProj ? ' solo' : ''}">${isProj ? '' : sideNav(cs || p)}${body}</div></div>`;
}

function viewProjects() {
  chrome('du-an');
  $('#view').innerHTML = `<div class="wrap">${crumb(['Dự án'])}<div class="chead"><div><h1>Dự án đã thi công</h1><p>Nhà hàng, căn hộ, bếp gia đình tại TP.HCM.</p></div></div>
    <div class="projects">${PROJECTS.map(([id, img, n, s]) => `<a class="proj" href="trang.html?p=${id}"><img src="${IMGW(img)}" alt="" loading="lazy"><b>${n}</b><span>${s}</span></a>`).join('')}</div><div style="height:56px"></div></div>`;
}

/* Khiếu nại: Luật BVQLNTD 2023 — xác nhận tiếp nhận trong 03 ngày làm việc (Đ31), thương lượng trong 07 ngày làm việc (Đ57) */
let tickets = store.get('th_tickets', []);
function workdays(from, n) { const d = new Date(from); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++; } return d; }
function viewComplaint(orderId) {
  chrome('');
  $('#view').innerHTML = `<div class="wrap">${crumb(['Gửi khiếu nại'])}
  <div class="doclayout">${sideNav('gui-kn')}<div class="doc"><h1>Gửi khiếu nại</h1><div class="lawline">Luật BVQLNTD 2023: xác nhận tiếp nhận trong 03 ngày làm việc (Đ31), thương lượng trong 07 ngày làm việc (Đ57).</div>
  <form id="knForm" novalidate class="fs" style="margin-top:12px">
    <div class="f2"><div class="field"><label for="kOrder">Mã đơn (nếu có)</label><select id="kOrder"><option value="">Không có / mua tại showroom</option>${orders.map(o => `<option ${o.id === orderId ? 'selected' : ''}>${o.id}</option>`).join('')}</select></div>
      <div class="field"><label for="kType">Vấn đề</label><select id="kType"><option>Đổi trả, hoàn tiền</option><option>Bảo hành</option><option>Giao hàng</option><option>Thanh toán, trả góp</option><option>Dữ liệu cá nhân</option><option>Khác</option></select></div></div>
    <div class="f2"><div class="field"><label for="kName">Họ tên</label><input id="kName" autocomplete="name"><span class="err" hidden>Nhập họ tên.</span></div>
      <div class="field"><label for="kPhone">Số điện thoại</label><input id="kPhone" inputmode="tel" autocomplete="tel"><span class="err" hidden>Cần 10 chữ số, bắt đầu bằng 0.</span></div></div>
    <div class="field"><label for="kText">Nội dung</label><textarea id="kText" placeholder="Sản phẩm gì, lỗi thế nào, Quý khách muốn Techhomes làm gì"></textarea><span class="err" hidden>Mô tả ít nhất 20 ký tự để Techhomes xử lý được ngay.</span></div>
    <label class="chk"><input type="checkbox" id="kConsent"> <span>Tôi đồng ý cho Techhomes dùng thông tin này để giải quyết khiếu nại, theo <a href="trang.html?cs=bao-mat" target="_blank">Chính sách bảo vệ dữ liệu cá nhân</a>.</span></label>
    <span class="err" id="kCe" hidden style="color:var(--red);font-size:14px">Cần đồng ý để Techhomes liên hệ lại.</span>
    <div><button class="btn red" type="submit">Gửi khiếu nại</button></div>
  </form></div></div></div>`;
  $('#knForm').onsubmit = e => {
    e.preventDefault();
    const errs = [], chk = (id, ok) => { const el = $('#' + id); el.setAttribute('aria-invalid', !ok); el.parentElement.querySelector('.err').hidden = ok; if (!ok) errs.push(el); };
    chk('kName', $('#kName').value.trim().length >= 2); chk('kPhone', /^0\d{9}$/.test($('#kPhone').value.replace(/\s/g, ''))); chk('kText', $('#kText').value.trim().length >= 20);
    const c = $('#kConsent').checked; $('#kCe').hidden = c; if (!c) errs.push($('#kConsent'));
    if (errs.length) return errs[0].focus();
    const now = Date.now(), t = { id: 'KN' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000), at: now, order: $('#kOrder').value, type: $('#kType').value, ack: workdays(now, 3).getTime(), neg: workdays(now, 7).getTime() };
    tickets.unshift(t); store.set('th_tickets', tickets);
    openSheet('Đã gửi khiếu nại', `<div class="done"><div class="okc">${svg(ICO.ok)}</div><b style="font-size:18px">Mã khiếu nại ${t.id}</b></div>
      <div class="kv"><span>Xác nhận tiếp nhận trước</span><b>${dmy(t.ack)}</b><span>Bắt đầu thương lượng trước</span><b>${dmy(t.neg)}</b></div>
      <p class="hint">Tính theo ngày làm việc (Thứ 2 – Thứ 6). Bản thật gửi mã này qua SMS / Zalo.</p>`, `<a class="btn" href="cart.html?don=all">Xem trong Đơn hàng</a>`);
    $('#knForm').reset();
  };
}

/* ===== TÀI KHOẢN (tai-khoan.html): khách lẻ mua không cần tài khoản; nhà thầu, đại lý đăng ký để thấy giá nhóm ===== */
const OTP_DEMO = '246810';
const saveAcct = a => { store.set('th_acct', a); location.reload(); };
function viewAccount() {
  chrome('');
  const okPhone = v => /^0\d{9}$/.test(v.replace(/\s/g, ''));
  const regForm = `<form class="acc-box" id="regForm" novalidate><h2>Đăng ký nhà thầu / đại lý</h2>
      <p class="hint">Dành cho nhà thầu, kiến trúc sư, xưởng tủ bếp, cửa hàng mua về bán lại. Techhomes duyệt trong giờ làm việc; được duyệt thì mọi trang hiện giá của nhóm.</p>
      <div class="f2"><div class="field"><label for="rName">Họ tên</label><input id="rName" autocomplete="name" value="${esc(acct?.name || '')}"><span class="err" hidden>Nhập họ tên.</span></div>
        <div class="field"><label for="rPhone">Số điện thoại</label><input id="rPhone" inputmode="tel" autocomplete="tel" value="${esc(acct?.phone || '')}"><span class="err" hidden>Cần 10 chữ số, bắt đầu bằng 0.</span></div></div>
      <div class="field"><label for="rCo">Công ty / cửa hàng</label><input id="rCo" autocomplete="organization"><span class="err" hidden>Nhập tên công ty hoặc cửa hàng.</span></div>
      <div class="f2"><div class="field"><label for="rMst">Mã số thuế (nếu có)</label><input id="rMst" inputmode="numeric"><span class="err" hidden>Mã số thuế gồm 10 hoặc 13 chữ số.</span></div>
        <div class="field"><label for="rWant">Quý khách là</label><select id="rWant"><option value="Nhà thầu">Nhà thầu, kiến trúc sư, xưởng tủ bếp</option><option value="Đại lý">Đại lý, cửa hàng bán lại</option></select></div></div>
      <label class="chk"><input type="checkbox" id="rOk"> <span>Tôi đồng ý cho Techhomes xử lý thông tin trên để duyệt tài khoản và báo giá, theo <a href="trang.html?cs=bao-mat" target="_blank">Chính sách bảo vệ dữ liệu cá nhân</a>.</span></label>
      <button class="btn red">Gửi đăng ký</button></form>`;
  if (!acct?.in) {
    $('#view').innerHTML = `<div class="wrap"><div class="crumb"><a href="home.html">Trang chủ</a><span>/</span><span>Tài khoản</span></div>
      <div class="chead"><div><h1>Tài khoản</h1><p>Khách lẻ mua hàng không cần tài khoản. Tra đơn ở <a class="link" href="cart.html?don=all">Tra cứu đơn hàng</a>.</p></div></div>
      <div class="acc"><form class="acc-box" id="loginForm" novalidate><h2>Đăng nhập</h2><p class="hint">Bằng số điện thoại, nhận mã OTP qua tin nhắn.</p>
        <div class="field"><label for="lgPhone">Số điện thoại</label><input id="lgPhone" inputmode="tel" autocomplete="tel"><span class="err" hidden>Cần 10 chữ số, bắt đầu bằng 0.</span></div>
        <div class="field" id="otpBox" hidden><label for="lgOtp">Mã OTP 6 số</label><input id="lgOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="6"><span class="err" hidden>Mã chưa đúng.</span><small class="hint">Mô phỏng: mã là <b>${OTP_DEMO}</b>. Bản thật gửi qua SMS/Zalo, hết hạn sau 5 phút.</small></div>
        <button class="btn" id="lgBtn">Gửi mã OTP</button></form>${regForm}</div><div style="height:56px"></div></div>`;
    $('#loginForm').onsubmit = e => {
      e.preventDefault();
      const ph = $('#lgPhone'), v = ph.value.replace(/\s/g, ''), ok = okPhone(v);
      ph.setAttribute('aria-invalid', !ok); ph.nextElementSibling.hidden = ok; if (!ok) return ph.focus();
      if ($('#otpBox').hidden) { $('#otpBox').hidden = false; $('#lgBtn').textContent = 'Đăng nhập'; $('#lgOtp').focus(); return toast('Đã gửi mã OTP tới ' + v); }
      const otp = $('#lgOtp'), good = otp.value === OTP_DEMO; otp.setAttribute('aria-invalid', !good); otp.nextElementSibling.hidden = good; if (!good) return otp.focus();
      saveAcct(acct?.phone === v ? { ...acct, in: true } : { name: '', phone: v, status: 'retail', in: true });
    };
  } else {
    const mine = orders.filter(o => o.phone === acct.phone);
    const stLine = { retail: ['new', 'Khách lẻ · giá bán chung'], pending: ['wait', `Chờ Techhomes duyệt vào nhóm ${acct.want}`], ok: ['paid', `Nhóm ${acct.group}`] }[acct.status];
    $('#view').innerHTML = `<div class="wrap"><div class="crumb"><a href="home.html">Trang chủ</a><span>/</span><span>Tài khoản</span></div>
      <div class="chead"><div><h1>${esc(acct.name || 'Tài khoản')}</h1><p>${esc(acct.phone)}${acct.co ? ' · ' + esc(acct.co) : ''} &nbsp;<span class="status ${stLine[0]}">${stLine[1]}</span></p></div>
        <button class="btn ghost" id="logout">Đăng xuất</button></div>
      ${acct.status === 'ok' ? `<div class="grpbox">Đang thấy giá nhóm <b>${esc(acct.group)}</b>: ${Object.entries(GROUPS[acct.group]).map(([b, d]) => `${b} −${d}%`).join(' · ')} trên giá bán. Khuyến mãi và giá nhóm không cộng dồn. <a class="link" href="category.html">Xem sản phẩm</a></div>` : ''}
      ${acct.status === 'pending' ? `<div class="grpbox">Đã nhận đăng ký${acct.co ? ' của ' + esc(acct.co) : ''}. Duyệt xong, quý khách nhận tin nhắn và thấy giá nhóm khi đăng nhập. Trong lúc chờ, giá hiện là giá bán chung.
        <div style="margin-top:10px"><button class="btn ghost" id="simOk">Mô phỏng: Techhomes duyệt vào nhóm ${esc(acct.want)}</button></div></div>` : ''}
      <div class="acc">
        <section class="acc-box"><h2>Đơn hàng</h2>${mine.length ? mine.map(o => { const [c, l] = ST[o.status];
          return `<div class="acc-row"><div><a class="link num" href="cart.html?don=${o.id}">${o.id}</a><small>${dmy(o.at)} · ${o.items.reduce((a, i) => a + i.q, 0)} sản phẩm · <span class="num">${money(o.total)}</span></small></div><span class="status ${c}">${l}</span><button class="btn ghost sm" data-re="${o.id}">Đặt lại</button></div>`; }).join('')
          : `<p class="hint">Chưa có đơn nào đặt bằng số ${esc(acct.phone)}.</p>`}</section>
        <section class="acc-box"><h2>Báo giá đã nhận</h2><p class="hint">Báo giá Techhomes gửi (PDF và link xem online) hiện ở đây; bấm đồng ý để chuyển thành đơn với đúng giá đã báo.</p><p><button class="link" id="askQ">Gửi yêu cầu báo giá</button></p>
          <h2 style="margin-top:18px">Hoá đơn &amp; phiếu bảo hành</h2><p class="hint">Hoá đơn điện tử và phiếu bảo hành theo số serial hiện sau khi đơn giao hoặc lắp xong.</p></section>
        ${acct.status === 'retail' ? regForm : ''}</div><div style="height:56px"></div></div>`;
    $('#logout').onclick = () => saveAcct({ ...acct, in: false });
    $('#simOk')?.addEventListener('click', () => saveAcct({ ...acct, status: 'ok', group: acct.want }));
    $('#askQ').onclick = () => openLead();
    $('#view').addEventListener('click', e => { const b = e.target.closest('[data-re]'); if (!b) return;
      const o = orders.find(x => x.id === b.dataset.re); o.items.filter(i => prod(i.id)).forEach(i => addCart(i.id, i.q, true)); location.href = 'cart.html'; });
  }
  $('#regForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => $('#' + id).value.trim(), errs = [];
    const chk = (id, ok) => { const el = $('#' + id); el.setAttribute('aria-invalid', !ok); el.parentElement.querySelector('.err').hidden = ok; if (!ok) errs.push(el); };
    chk('rName', v('rName').length >= 2); chk('rPhone', okPhone(v('rPhone'))); chk('rCo', v('rCo').length >= 3);
    chk('rMst', !v('rMst') || /^(\d{10}|\d{13})$/.test(v('rMst').replace(/[\s-]/g, '')));
    if (!$('#rOk').checked) { errs.push($('#rOk')); toast('Cần đồng ý để Techhomes duyệt tài khoản'); }
    if (errs.length) return errs[0].focus();
    saveAcct({ name: v('rName'), phone: v('rPhone').replace(/\s/g, ''), co: v('rCo'), mst: v('rMst'), want: v('rWant'), status: 'pending', in: true });
  });
}

function webPage(kind) { ({ home: viewHome, cat: viewCat, product: viewProduct, checkout: viewCheckout, doc: viewDoc, account: viewAccount })[kind](); }
