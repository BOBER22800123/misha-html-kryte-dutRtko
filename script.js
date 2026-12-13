const STORAGE_KEY = 'impuls_cart';

const PRODUCTS = [
  { id: 'pulse-k75', title: 'Pulse K75', cat: 'клавіатури', filter: 'Клавіатури', desc: 'Бездротова механіка', price: 3499, badge: 'ХІТ РИНКУ', media: 'm-warm' },
  { id: 'wave-anc', title: 'Wave ANC', cat: 'аудіо', filter: 'Аудіо', desc: 'Навушники з ANC', price: 4299, badge: 'ХІТ', media: 'm-warm' },
  { id: 'glide-x1', title: 'Glide X1', cat: 'миші', filter: 'Миші', desc: 'Бездротова, 59 г', price: 1699, badge: '', media: 'm-sage' },
  { id: 'frame-q27', title: 'Frame Q27', cat: 'монітори', filter: 'Монітори', desc: '27" · QHD · 165 Гц', price: 10999, badge: '', media: 'm-cool' },
  { id: 'link-dock-7', title: 'Link Dock 7', cat: 'аксесуари', filter: 'Аксесуари', desc: 'USB-C · 7 портів', price: 1899, badge: '', media: 'm-warm' },
  { id: 'mini-beat', title: 'Mini Beat', cat: 'аудіо', filter: 'Аудіо', desc: 'Портативна колонка', price: 2199, badge: '', media: 'm-cool' }
];

const SVG_ART = {
  'pulse-k75': `<svg width="144" height="80" viewBox="0 0 150 84" fill="none"><g transform="rotate(-11 75 42)"><rect x="14" y="14" width="122" height="56" rx="9" fill="#3a4538"/><rect x="19" y="19" width="112" height="46" rx="6" fill="#232922"/><rect x="24" y="24" width="11" height="9" rx="2" fill="#d8f348"/><rect x="38" y="24" width="9" height="9" rx="2" fill="#4f594e"/><rect x="50" y="24" width="9" height="9" rx="2" fill="#4f594e"/><rect x="62" y="24" width="9" height="9" rx="2" fill="#4f594e"/><rect x="74" y="24" width="9" height="9" rx="2" fill="#4f594e"/><rect x="86" y="24" width="9" height="9" rx="2" fill="#4f594e"/><rect x="24" y="36" width="14" height="9" rx="2" fill="#5e695c"/><rect x="41" y="36" width="9" height="9" rx="2" fill="#4f594e"/><rect x="53" y="36" width="9" height="9" rx="2" fill="#6d786a"/><rect x="24" y="48" width="18" height="9" rx="2" fill="#5e695c"/><rect x="45" y="48" width="44" height="9" rx="2" fill="#4f594e"/><rect x="106" y="48" width="20" height="9" rx="2" fill="#d8f348"/></g></svg>`,
  'wave-anc': `<svg width="106" height="92" viewBox="0 0 110 96" fill="none"><path d="M27 56V41C27 25.5 39.5 13 55 13C70.5 13 83 25.5 83 41V56" stroke="#232822" stroke-width="6.5" stroke-linecap="round"/><rect x="19" y="44" width="18" height="33" rx="8" fill="#2a3129" transform="rotate(-7 28 60)"/><rect x="73" y="44" width="18" height="33" rx="8" fill="#2a3129" transform="rotate(7 82 60)"/></svg>`,
  'glide-x1': `<svg width="96" height="100" viewBox="0 0 100 104" fill="none"><g transform="rotate(14 50 52)"><rect x="25" y="14" width="50" height="76" rx="24" fill="#394437"/><rect x="46.5" y="25" width="7" height="14" rx="3.5" fill="#d8f348"/><path d="M50 61L46.5 67H50.5L48.5 73L54 65.5H49.8L50 61Z" fill="#d8f348"/></g></svg>`,
  'frame-q27': `<svg width="132" height="92" viewBox="0 0 136 96" fill="none"><rect x="22" y="14" width="92" height="56" rx="5" fill="#2b332a"/><rect x="27" y="19" width="82" height="44" rx="2" fill="#465244"/><path d="M27 49L49 36L69 47L91 29L109 41V63H27V49Z" fill="#5e6c5b"/><rect x="61" y="70" width="14" height="11" fill="#394338"/><rect x="46" y="80" width="44" height="4" rx="2" fill="#2b332a"/></svg>`,
  'link-dock-7': `<svg width="134" height="80" viewBox="0 0 140 84" fill="none"><rect x="18" y="26" width="82" height="32" rx="7" transform="rotate(-11 59 42)" fill="#495448"/><rect x="34" y="45" width="9" height="4" rx="1" transform="rotate(-11 38 47)" fill="#d8f348"/></svg>`,
  'mini-beat': `<svg width="124" height="82" viewBox="0 0 128 86" fill="none"><rect x="24" y="22" width="80" height="44" rx="22" fill="#2c352b"/><rect x="30" y="27" width="68" height="34" rx="17" fill="#3a4538"/><rect x="55" y="24" width="18" height="3" rx="1.5" fill="#d8f348"/></svg>`
};

let activeCat = 'Усі';
let query = '';
let toastTimer;

const fmt = (n) => `${Number(n || 0).toLocaleString('uk-UA').replace(/,/g, ' ')} ₴`;

function getCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const map = new Map();
    for (const item of raw) {
      if (!item || typeof item.id !== 'string') continue;
      if (!PRODUCTS.some((p) => p.id === item.id)) continue;
      const qty = Math.floor(Number(item.qty));
      if (Number.isFinite(qty) && qty > 0) {
        map.set(item.id, (map.get(item.id) || 0) + qty);
      }
    }
    return Array.from(map.entries()).map(([id, qty]) => ({ id, qty }));
  } catch {
    return [];
  }
}

function setCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {}
  syncUI();
}

function updateHeader() {
  const label = document.getElementById('cart-label');
  if (!label) return;
  const qty = getCart().reduce((sum, item) => sum + item.qty, 0);
  label.textContent = `Кошик · ${qty}`;
}

function showToast(msg, duration = 2000) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), duration);
}

function addToCart(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  setCart(cart);
  showToast(`Додано до кошика: ${product.title}`);
}

function changeQty(id, delta) {
  const cart = getCart();
  const idx = cart.findIndex((x) => x.id === id);
  if (idx < 0) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  }
  setCart(cart);
}

function removeItem(id) {
  setCart(getCart().filter((x) => x.id !== id));
}

function renderCatalog() {
  const grid = document.getElementById('grid');
  const countEl = document.getElementById('count');
  if (!grid) return;

  const q = query.trim().toLowerCase();
  const filtered = PRODUCTS.filter((p) => {
    const matchCat = activeCat === 'Усі' || p.filter === activeCat;
    const matchQuery = !q || p.title.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  if (countEl) {
    countEl.textContent = `${filtered.length} товарів`;
  }

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">За запитом нічого не знайдено. Спробуй змінити фільтр або пошуковий запит.</div>`;
    return;
  }

  const isHome = Boolean(document.querySelector('.hero'));
  const HeadingTag = isHome ? 'h3' : 'h2';
  const btnClass = isHome ? 'btn-lime btn-sm' : 'btn-lime';

  grid.innerHTML = filtered.map((p) => `
    <article class="card">
      <div class="media ${p.media}" aria-hidden="true">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
        ${SVG_ART[p.id] || ''}
      </div>
      <div class="p-cat">${p.cat}</div>
      <${HeadingTag} class="p-title">${p.title}</${HeadingTag}>
      <p class="p-desc">${p.desc}</p>
      <div class="p-foot">
        <span class="p-price">${fmt(p.price)}</span>
        <button type="button" class="${btnClass}" data-add-id="${p.id}">У кошик &rsaquo;</button>
      </div>
    </article>
  `).join('');
}

function handleCheckout(e) {
  e.preventDefault();
  const nameInput = document.getElementById('cust-name');
  const phoneInput = document.getElementById('cust-phone');
  const errEl = document.getElementById('form-error');

  const name = nameInput.value.trim();
  const phoneDigits = phoneInput.value.replace(/\D/g, '');

  if (name.length < 2) {
    errEl.textContent = 'Вкажи ім’я (мінімум 2 символи).';
    nameInput.focus();
    return;
  }

  if (phoneDigits.length < 10) {
    errEl.textContent = 'Вкажи коректний номер телефону (мінімум 10 цифр).';
    phoneInput.focus();
    return;
  }

  errEl.textContent = '';
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
  syncUI();
  showToast(`Замовлення оформлено для ${name}!`, 2400);
}

function renderCart() {
  const box = document.getElementById('content');
  if (!box) return;

  const cart = getCart();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  const subEl = document.getElementById('sub');
  if (subEl) {
    subEl.textContent = `${totalQty} товарів у кошику`;
  }

  if (!cart.length) {
    box.innerHTML = `
      <div class="empty">
        <div class="empty-ico" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <h2 class="empty-t">Кошик поки порожній</h2>
        <p class="empty-s">Додай гаджети з каталогу — вони з'являться тут.</p>
        <a href="catalog.html" class="btn-lime">До каталогу &rarr;</a>
      </div>
    `;
    return;
  }

  let sum = 0;
  const rows = cart.map((item) => {
    const product = PRODUCTS.find((p) => p.id === item.id);
    if (!product) return '';
    const lineTotal = product.price * item.qty;
    sum += lineTotal;
    return `
      <div class="row" data-id="${product.id}">
        <div class="thumb" aria-hidden="true">${product.title.slice(0, 2).toUpperCase()}</div>
        <div class="row-meta">
          <div class="row-cat">${product.cat}</div>
          <div class="row-title">${product.title}</div>
          <div class="row-unit">${fmt(product.price)} за шт.</div>
        </div>
        <div class="row-actions">
          <div class="row-line">${fmt(lineTotal)}</div>
          <div class="controls">
            <div class="qty">
              <button type="button" data-action="dec" aria-label="Зменшити кількість ${product.title}">&minus;</button>
              <span class="qty-val">${item.qty}</span>
              <button type="button" data-action="inc" aria-label="Збільшити кількість ${product.title}">+</button>
            </div>
            <button type="button" class="del" data-action="del">Видалити</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  box.innerHTML = `
    <div class="layout">
      <div class="list" id="cart-list">${rows}</div>
      <aside class="summary">
        <h2 class="summary-title">Підсумок замовлення</h2>
        <div class="s-row"><span>Товари (${totalQty})</span><span>${fmt(sum)}</span></div>
        <div class="s-row"><span>Доставка по Україні</span><span>Безкоштовно</span></div>
        <div class="s-tot"><span>Разом до сплати</span><span>${fmt(sum)}</span></div>
        <form class="checkout-form" id="checkout-form" novalidate>
          <div>
            <label class="field-label" for="cust-name">Ім’я отримувача</label>
            <input class="field-input" id="cust-name" type="text" placeholder="Наприклад, Олександр" required>
          </div>
          <div>
            <label class="field-label" for="cust-phone">Телефон</label>
            <input class="field-input" id="cust-phone" type="tel" placeholder="+380 (XX) XXX-XX-XX" required>
          </div>
          <div class="error-msg" id="form-error" role="alert"></div>
          <button type="submit" class="btn-lime btn-full">Оформити замовлення &rarr;</button>
        </form>
      </aside>
    </div>
  `;

  document.getElementById('cart-list').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    const row = e.target.closest('.row[data-id]');
    if (!btn || !row) return;
    const id = row.dataset.id;
    if (btn.dataset.action === 'inc') changeQty(id, 1);
    if (btn.dataset.action === 'dec') changeQty(id, -1);
    if (btn.dataset.action === 'del') removeItem(id);
  });

  document.getElementById('checkout-form').addEventListener('submit', handleCheckout);
}

function syncUI() {
  updateHeader();
  renderCart();
}

function init() {
  const grid = document.getElementById('grid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-add-id]');
      if (btn) addToCart(btn.dataset.addId);
    });
  }

  document.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active');
      activeCat = btn.dataset.cat;
      renderCatalog();
    });
  });

  const searchInput = document.getElementById('search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value;
      renderCatalog();
    });
  }

  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) syncUI();
  });

  syncUI();
  renderCatalog();
}

document.addEventListener('DOMContentLoaded', init);
