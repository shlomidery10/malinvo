/* Product page (PDP) — v3 offer: color → number of heads → year filter pack.
   Owned by: product agent. Data: products.js (foundation). Cart: window.Store (layout.js). */
import { PRODUCTS, COLORS, SINGLE_PRICE, BEST_VALUE, priceFor, bundleLabel, getProduct, getColor } from './products.js';
import { initGallery } from './product-gallery.js';
import { initSections } from './product-sections.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (n) => (window.Store?.formatPrice ? window.Store.formatPrice(n) : `₪${Number.isInteger(n) ? n : Number(n).toFixed(2)}`);
const price = (n) => `<bdi dir="ltr">${fmt(n)}</bdi>`;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- v3 offer: prices come from products.js (priceFor / SINGLE_PRICE). ---- */
const OFFER = {
  id: 'head',
  title: 'ראש מקלחת מסנן',
  heads: [
    { n: 1, name: 'ראש <bdi>1</bdi>', sub: 'לחדר רחצה אחד' },
    { n: 2, name: '<bdi>2</bdi> ראשים', sub: 'לשני חדרי רחצה' },
    { n: 3, name: '<bdi>3</bdi> ראשים', sub: 'לשלושה חדרי רחצה' },
  ],
};
const SIMPLE_COPY = { 'filters-3': ['פילטרים מוכנים לשנה', 'שלושה פילטרים לראש המקלחת המסנן, במשלוח אחד. נכנסים לידית בלי כלים.'] };
const ALIAS = { 'refill-head': 'filters-3' };
const offerPrice = (n, y) => priceFor(n, !!y).price;
const offerSave = (n, y) => priceFor(n, !!y).save;
const single = (y) => (y ? SINGLE_PRICE.year : SINGLE_PRICE.base);

const COPY = {
  head: ['מים נקיים יותר בכל מקלחת', 'מסנן כלור ומשקעים ישר בראש המקלחת. מתברג לצינור הקיים בלי כלים. פילטר אחד כבר בפנים.'],
};

const form = $('[data-pdp-form]');
const status = $('[data-pdp-status]');
const galleryRoot = $('[data-gallery]');
const gallery = initGallery(galleryRoot);

/* ---------- state from URL ---------- */
const q = new URLSearchParams(location.search);
const clampN = (v) => (['1', '2', '3'].includes(v) ? Number(v) : 1);
let rawId = q.get('id') || q.get('device') || 'head';
rawId = ALIAS[rawId] || rawId;
const found = getProduct(rawId);
const mode = rawId === 'head' || !found ? 'offer' : found.comingSoon ? 'soon' : 'simple';
const state = {
  id: mode === 'offer' ? 'head' : rawId,
  color: (getColor(q.get('color')) || COLORS[0]).id,
  n: clampN(q.get('qty')),
  y: q.get('year') === '0' ? 0 : 1,
};

/* ---------- builders ---------- */
function buildSwatches() {
  $('[data-swatches]').innerHTML = COLORS.map((c) => `
    <label class="pdp-swatch" title="${c.title}">
      <input type="radio" name="color" value="${c.id}" aria-label="${c.title}">
      <span class="pdp-swatch__dot" style="--sw: ${c.swatch}" aria-hidden="true"></span>
    </label>`).join('');
}

function buildQtys() {
  $('[data-qtys]').innerHTML = OFFER.heads.map((h) => `
    <label class="pdp-qcard">
      <input type="radio" name="qty" value="${h.n}">
      <span class="pdp-qcard__card">
        <span class="pdp-qcard__badge" data-best hidden>הכי משתלם</span>
        <span class="pdp-qcard__thumbs" aria-hidden="true">${'<i></i>'.repeat(h.n)}</span>
        <span class="pdp-qcard__name">${h.name}</span>
        <span class="pdp-qcard__sub">${h.sub}</span>
        <span class="pdp-qcard__price" data-qprice></span>
        <span class="pdp-qcard__save" data-qsave></span>
      </span>
    </label>`).join('');
}

function buildYears() {
  const check = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16 9.7"/></svg>';
  const opts = [
    { y: 1, title: 'כן, עם ערכת שנה', bullets: ['<bdi>3</bdi> פילטרים נוספים לכל ראש', 'מגיעים באותה קופסה'] },
    { y: 0, title: 'לא, רק ראש המקלחת', bullets: ['פילטר אחד כבר בתוך הראש', 'אפשר להוסיף ערכת פילטרים בהמשך'] },
  ];
  $('[data-years]').innerHTML = opts.map((o) => `
    <label class="pdp-plan">
      <input type="radio" name="year" value="${o.y}">
      <span class="pdp-plan__card">
        <span class="pdp-plan__thumb ph ph--bare" aria-hidden="true"><span class="pdp-plan__sel">נבחר</span></span>
        <span class="pdp-plan__body">
          <span class="pdp-plan__top">
            <span class="pdp-plan__title">${o.title}</span>
            <span class="pdp-plan__price" data-yprice="${o.y}"></span>
          </span>
          <span class="pdp-plan__bullets">${o.bullets.map((b) => `<span>${check}<span>${b}</span></span>`).join('')}</span>
        </span>
      </span>
    </label>`).join('');
}

/* ---------- render ---------- */
function headLabel() {
  return `${state.n === 1 ? 'ראש אחד' : `${state.n} ראשים`}${state.y ? ' · ערכת שנה' : ''}`;
}

function setTotal(v) {
  $$('[data-price-total]').forEach((el) => {
    const t = fmt(v);
    if (el.textContent === t) return;
    el.textContent = t;
    el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump');
  });
}

function render() {
  const color = getColor(state.color) || COLORS[0];
  const soonP = mode === 'soon' ? getProduct(state.id) : null;
  const simple = mode === 'simple' ? getProduct(state.id) : null;

  // head copy
  const title = mode === 'offer' ? OFFER.title : (simple || soonP).title;
  $('[data-p-title]').innerHTML = soonP ? soonP.titleHtml : title;
  document.title = `${title} | BRAND`;
  const [lead, text] = mode === 'offer' ? COPY.head : simple ? (SIMPLE_COPY[simple.id] || [simple.subtitle || '', '']) : [soonP.subtitle || '', 'המוצר הזה יצטרף לליין בקרוב.'];
  $('[data-p-lead]').textContent = lead;
  $('[data-p-text]').textContent = text;

  // which blocks show
  form.hidden = mode === 'soon';
  $('[data-soon]').hidden = mode !== 'soon';
  ['[data-step-color]', '[data-step-qty]', '[data-step-year]', '[data-perks]'].forEach((s) => { $(s).hidden = mode !== 'offer'; });
  $('[data-float]').dataset.disabled = mode === 'soon' ? 'true' : 'false';

  if (mode === 'offer') {
    const total = offerPrice(state.n, state.y);
    const save = offerSave(state.n, state.y);
    $$('input[name="color"]', form).forEach((i) => { i.checked = i.value === state.color; });
    $$('input[name="qty"]', form).forEach((i) => { i.checked = Number(i.value) === state.n; });
    $$('input[name="year"]', form).forEach((i) => { i.checked = Number(i.value) === state.y; });
    $('[data-color-label]').textContent = color.title;

    $$('.pdp-qcard').forEach((card, idx) => {
      const n = idx + 1;
      const s = offerSave(n, state.y);
      $('[data-qprice]', card).innerHTML = price(offerPrice(n, state.y));
      $('[data-qsave]', card).innerHTML = s ? `חוסכים ${price(s)}` : '';
      $('[data-qsave]', card).hidden = !s;
      $('[data-best]', card).hidden = !(n === BEST_VALUE.qty && !!state.y === BEST_VALUE.yearPack);
    });
    const diff = offerPrice(state.n, 1) - offerPrice(state.n, 0);
    $('[data-yprice="1"]').innerHTML = `<bdi dir="ltr">+${fmt(diff)}</bdi><small>${state.n > 1 ? `${price(diff / state.n)} לראש` : 'לראש'}</small>`;
    $('[data-yprice="0"]').innerHTML = '<small>ללא תוספת</small>';

    $('[data-sum-label]').textContent = `${OFFER.title} · ${headLabel()}`;
    $('[data-sum-base]').textContent = fmt(single(state.y) * state.n);
    $('[data-sum-save-row]').hidden = !save;
    $('[data-sum-save]').textContent = `-${fmt(save)}`;
    $('[data-sum-total]').textContent = fmt(total);
    setTotal(total);
  } else if (simple) {
    $('[data-sum-label]').textContent = simple.title;
    $('[data-sum-base]').textContent = fmt(simple.price);
    $('[data-sum-save-row]').hidden = true;
    $('[data-sum-total]').textContent = fmt(simple.price);
    setTotal(simple.price);
  }

  // gallery
  const gKey = `${state.id}|${state.color}|${state.n}|${mode}`;
  galleryRoot.style.setProperty('--tone', mode === 'offer' ? color.swatch : 'var(--c-muted)');
  if (render.gKey !== gKey) {
    render.gKey = gKey;
    const label = mode === 'offer' ? `${color.title}${state.n > 1 ? ` · ${state.n} ראשים` : ''}` : '';
    gallery.build(title, label);
  }
  updateFloat();
}

function syncUrl() {
  if (mode !== 'offer') return;
  const u = new URL(location.href);
  u.searchParams.delete('device');
  u.searchParams.set('id', 'head');
  u.searchParams.set('color', state.color);
  u.searchParams.set('qty', state.n);
  u.searchParams.set('year', state.y);
  history.replaceState(null, '', u);
}

/* ---------- cart ---------- */
function announce(msg) { if (status) { status.textContent = ''; setTimeout(() => { status.textContent = msg; }, 30); } }

function addToCart(btn) {
  const store = window.Store;
  if (!store?.cart?.add) { announce('הסל עוד נטען. נסו שוב בעוד רגע.'); return; }
  if (mode === 'offer') {
    const color = getColor(state.color);
    const head = getProduct('head');
    store.cart.add({ id: OFFER.id, title: OFFER.title, variant: color?.title || '', qty: state.n, yearPack: !!state.y, price: offerPrice(state.n, state.y), image: head?.image || '' });
    announce(`${OFFER.title}, ${bundleLabel(state.n, !!state.y)}, נוסף לסל`);
  } else if (mode === 'simple') {
    const s = getProduct(state.id);
    store.cart.add({ id: s.id, title: s.title, variant: '', qty: 1, price: s.price, image: s.image });
    announce(`${s.title} נוסף לסל`);
  }
  if (btn) { btn.classList.add('is-added'); setTimeout(() => btn.classList.remove('is-added'), 700); }
}

/* ---------- events ---------- */
form.addEventListener('change', (e) => {
  const { name, value } = e.target;
  if (name === 'color') state.color = value;
  if (name === 'qty') state.n = clampN(value);
  if (name === 'year') state.y = value === '1' ? 1 : 0;
  render(); syncUrl();
});
form.addEventListener('submit', (e) => { e.preventDefault(); addToCart($('[data-add-main]')); });
$('[data-add-float]').addEventListener('click', (e) => addToCart(e.currentTarget));
$('[data-notify]').addEventListener('click', () => window.Store?.toast?.('נעדכן אתכם כשהמוצר יגיע'));

/* Floating pill: visible while the main CTA is off-screen, hidden near the footer and for coming-soon items. */
const float = $('[data-float]');
let ctaVisible = true;
let nearEnd = false;
function updateFloat() {
  const show = !ctaVisible && !nearEnd && float.dataset.disabled !== 'true';
  float.classList.toggle('is-visible', show);
  float.setAttribute('aria-hidden', show ? 'false' : 'true');
  float.toggleAttribute('inert', !show);
}
new IntersectionObserver(([e]) => { ctaVisible = e.isIntersecting; updateFloat(); }).observe($('[data-add-main]'));
const footer = $('[data-site-footer]');
if (footer) new IntersectionObserver(([e]) => { nearEnd = e.isIntersecting; updateFloat(); }).observe(footer);

/* From the comparison table: jump back to the buy box. */
document.addEventListener('pdp:select-device', () => {
  $('.pdp').scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth' });
});

/* ---------- init ---------- */
buildSwatches();
buildQtys();
buildYears();
render();
initSections({ products: PRODUCTS, colors: COLORS, fmt, fromPrice: SINGLE_PRICE.base });
