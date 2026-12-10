/* Product page (PDP) - offer: color → number of heads → extra filters per head (none / +3 year pack).
   Owned by: product agent. Data: products.js (foundation). Cart: window.Store (layout.js). */
import { PRODUCTS, COLORS, SINGLE_PRICE, HEAD_WAS, BEST_VALUE, ADDONS, KITS, priceFor, bundleLabel, getProduct, getColor, getAddon, getKit, normAddon, addonFromQuery } from './products.js';
import { initGallery, gallerySet, colorSlide } from './product-gallery.js';
import { initSections } from './product-sections.js';
import { renderReviews } from './reviews.js';
import './ab-cta.js';
import { mountNotify, notifyFormHtml } from './notify.js';
/* Namespace imports: SHOPIFY_IDS / isShopify are added by the foundation agent. Reading them off the
   namespace never throws when they don't exist yet (a named import would break the module). */
import * as CATALOG from './products.js';
import * as UTIL from './layout-util.js';
/* Shared /cart/add.js payload builder (includes the _BU_main line property BundleUp reads). */
import * as SHOPLIB from './layout-shopify.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (n) => (window.Store?.formatPrice ? window.Store.formatPrice(n) : `₪${Number.isInteger(n) ? n : Number(n).toFixed(2)}`);
/* Full (struck) price of an add-on: what the same filters cost bought on their own (KITS), when that is
   more than the add-on price. Owner, 2026-12-06: the struck total is head 449 + filters 237, not 449 + 195. */
const addonFull = (o) => { const k = o && o.filters ? KITS.find((x) => x.n === o.filters) : null; return k && k.price > o.price ? k.price : (o ? o.price : 0); };
const price = (n) => `<bdi dir="ltr">${fmt(n)}</bdi>`;
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- v3 offer: prices come from products.js (priceFor / SINGLE_PRICE). ---- */
const OFFER = {
  id: 'head',
  title: 'MEYLI MAX™',
  titleHtml: '<bdi dir="ltr"><span class="pdp-name__brand">MEYLI</span> <span class="pdp-name__model">MAX</span><sup class="pdp-tm">™</sup></bdi>',
  heads: [
    { n: 1, name: 'ראש אחד', sub: 'לחדר רחצה אחד' },
    { n: 2, name: '<bdi>2</bdi> ראשים', sub: 'לשני חדרי רחצה' },
  ],
};
const SIMPLE_COPY = { 'filters-3': ['הפילטר הבא כבר בבית', '3 פילטרים לראש המקלחת המסנן, במשלוח אחד. מחליפים כשהזרם נחלש או כשריח הכלור חוזר.'] };
const ALIAS = { 'refill-head': 'filters-3' };
const offerPrice = (n, a) => priceFor(n, a).price;
const offerCompare = (n, a) => priceFor(n, a).compareAt;
/* Offer step: short labels for the step heading and the floating bar (ids match ADDONS in products.js). */
const OFFER_LABEL = { 0: 'ראש + פילטר', 3: 'ראש + 4 פילטרים' }; // owner, 2026-12-06: never "head only", the head always comes with a filter
/* One filter lasts about three months (owner): the days one filter covers, for the per-day line. */
const FILTER_DAYS = 90;

/* ---------- Shopify mode ----------
   On the live theme window.Shopify exists. Then: the product comes from window.__PRODUCT_HANDLE,
   add to cart posts to /cart/add.js (Cartify reacts), BundleUp's widget replaces our 1/2 cards,
   and the Vouch reviews section replaces our placeholder line. Locally nothing here runs. */
const onShopify = () => {
  try { const f = UTIL.isShopify || CATALOG.isShopify; return typeof f === 'function' ? !!f() : !!window.Shopify; } catch { return !!window.Shopify; }
};
const SHOP = onShopify();
const HANDLE_TO_ID = { 'meyli-max': 'head', 'shower-head': 'head', 'meyli-max-filters': 'filters-3', 'filters-3': 'filters-3' }; // shower-head and filters-3: the handles until 10.12.2026
/* Variant IDs from docs/build/SHOPIFY-INTEGRATION.md, used only when products.js has no SHOPIFY_IDS yet. */
const FALLBACK_IDS = { head: { black: '51241994158245', white: '51241994387621' }, 'filters-3': '51363569205413', kit: { 3: '51363569205413', 6: '51393086521509' }, addon: { 3: '51390781522085' } };
function variantId(key, color) {
  const ids = CATALOG.SHOPIFY_IDS || CATALOG.SHOPIFY || {};
  const pick = (v) => {
    if (v == null) return null;
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    if (color && v[color] != null) return pick(v[color]);
    if (color && v.variants?.[color] != null) return String(v.variants[color]);
    return v.variant != null ? String(v.variant) : v.variantId != null ? String(v.variantId) : null;
  };
  const alias = { head: ['head', 'shower-head'], 'filters-3': ['filters-3', 'filters3'] }[key] || [key];
  for (const k of alias) { const v = pick(ids[k]); if (v) return v; }
  return pick(FALLBACK_IDS[key]);
}

const COPY = {
  // Moldavsky AIDA (1:09): name + benefit, then pain -> curiosity -> mechanism -> life after
  head: ['עשר הדקות הכי טובות שלכם ביום, עכשיו עם מים מסוננים', 'כל טיפה שנוגעת בכם עוברת קודם דרך פילטר שמסתתר בתוך הידית. פתחו אותו אחרי חודש ותבינו מה נשפך לכם על הראש עד היום. וכל זה בגימור מט אלגנטי, עם זרם מלא שהופך כל מקלחת לרגע של פינוק.'],
};
/* The same subtitle with one emphasis: the hook strong, "הכי טובות" highlighted, the benefit quieter below */
const LEAD_HTML = '<span class="pdp-lead__hook">עשר הדקות <mark>הכי טובות</mark> שלכם ביום,</span> <span class="pdp-lead__sub">עכשיו עם מים מסוננים</span>';

const form = $('[data-pdp-form]');
const status = $('[data-pdp-status]');
const galleryRoot = $('[data-gallery]');
const gallery = initGallery(galleryRoot);

/* ---------- state from URL ---------- */
const q = new URLSearchParams(location.search);
let rawId = (SHOP && HANDLE_TO_ID[window.__PRODUCT_HANDLE]) || q.get('id') || q.get('device') || 'head';
rawId = ALIAS[rawId] || rawId;
// Coming-soon products (rain head, inline filter) have no page of their own for now (owner, 9.12.2026):
// their address shows the shower head, the product that can be bought.
if (getProduct(rawId)?.comingSoon) {
  rawId = 'head';
  if (!SHOP) { q.set('id', 'head'); history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`); }
}
const found = getProduct(rawId);
const mode = rawId === 'head' || !found ? 'offer' : found.comingSoon ? 'soon' : 'simple';
const state = {
  id: mode === 'offer' ? 'head' : rawId,
  color: (getColor(q.get('color')) || COLORS[0]).id,
  n: 1, // the quantity step is hidden for now (owner): always one head
  a: addonFromQuery(q), // extra filters per head: 0 | 3, none by default
  kit: q.get('kit') === '6' || q.get('variant') === FALLBACK_IDS.kit[6] ? 6 : 3,
};

/* ---------- builders ---------- */
function buildSwatches() {
  $('[data-swatches]').innerHTML = COLORS.map((c) => `
    <label class="pdp-swatch" title="${c.display || c.title}">
      <input type="radio" name="color" value="${c.id}" aria-label="${c.display || c.title}">
      <span class="pdp-swatch__dot" style="--sw: ${c.swatch}" aria-hidden="true"></span>
    </label>`).join('');
}

function buildQtys() {
  // Pack photos live in Shopify Files (Content > Files); the Liquid layout prints their URLs.
  const packs = document.querySelector('[data-pack-imgs]')?.dataset || {};
  const packImg = (n) => {
    const u = packs[`p${n}`];
    return u && /^(https?:)?\/\//.test(u) ? `<img class="pdp-opt__img" src="${u}" alt="" width="64" height="64" loading="lazy" decoding="async">` : '';
  };
  $('[data-qtys]').innerHTML = OFFER.heads.map((h) => `
    <label class="pdp-qcard pdp-opt">
      <input type="radio" name="qty" value="${h.n}">
      <span class="pdp-opt__card">
        <span class="pdp-opt__badge" data-best hidden></span>
        <span class="pdp-opt__dot" aria-hidden="true"></span>
        ${packImg(h.n)}
        <span class="pdp-opt__text">
          <span class="pdp-opt__name">${h.name}</span>
          <span class="pdp-opt__sub">${h.sub}</span>
        </span>
        <span class="pdp-opt__prices">
          <span class="pdp-opt__price" data-qprice></span>
          <span class="pdp-opt__aside">
            <s class="pdp-opt__was" data-qwas hidden></s>
            <span class="pdp-opt__per" data-qper></span>
          </span>
        </span>
      </span>
    </label>`).join('');
}

function filterThumbs(k) {
  return k ? '<i></i>'.repeat(k) : '<b></b>';
}
/* Offer step: two choice cards (the head alone / the head + year kit) are written in product.html,
   so they paint with the page. Here their numbers are filled from products.js: card prices, the struck
   winter price, the per-filter price, and "less than a shekel a day" only while that is true
   (price per filter / the ~90 days one filter lasts). */
function buildYears() {
  const kit = getAddon(3);
  ADDONS.forEach((o) => {
    const now = $(`[data-oprice="${o.id}"]`);
    const was = $(`[data-owas="${o.id}"]`);
    if (now) now.textContent = fmt(offerPrice(1, o.id));
    if (was) was.textContent = fmt(HEAD_WAS + addonFull(o));
  });
  const per = kit.filters ? kit.price / kit.filters : 0;
  const aper = $('[data-aper]');
  /* The saving is real: the same 3 filters bought later on their own cost KITS[0].price (owner, 2026-12-06).
     No gap between the two prices -> no struck price and no saving line. */
  const alone = KITS[0] && kit.filters === KITS[0].n ? KITS[0].price : 0;
  const save = alone > kit.price ? alone - kit.price : 0;
  if (aper && per) aper.innerHTML = `${price(Math.round(per))} לפילטר${save ? ` <s class="pdp-ocard__perwas">${price(Math.round(alone / kit.filters))}</s>` : ''}`;
  const aplus = $('[data-aplus]');
  if (aplus) aplus.textContent = fmt(kit.price);
}
function buildKits() {
  $('[data-kits]').innerHTML = KITS.map((k) => `
    <label class="pdp-qcard pdp-acard">
      <input type="radio" name="kit" value="${k.n}" aria-label="${k.title}">
      <span class="pdp-qcard__card">
        <span class="pdp-qcard__thumbs pdp-acard__thumbs" aria-hidden="true">${filterThumbs(k.n)}</span>
        <span class="pdp-qcard__name"><bdi>${k.n}</bdi> פילטרים</span>
        <span class="pdp-qcard__price">${price(k.price)}</span>
        <span class="pdp-qcard__per"></span>
      </span>
    </label>`).join('');
}

/* ---------- render ---------- */
function headLabel() {
  return state.n === 1 ? 'ראש אחד' : `${state.n} ראשים`;
}

/* A changed price dips and settles (opacity .35 -> 1, 3px -> 0, 200ms ease-out) via WAAPI:
   no class toggle, no forced reflow, retargets on rapid clicks (docs/design/03-motion.md 3.7). */
function setTotal(v) {
  $$('[data-price-total]').forEach((el) => {
    const t = fmt(v);
    if (el.textContent === t) return;
    el.textContent = t;
    if (reduce() || !el.animate) return;
    el.getAnimations().forEach((a) => a.cancel());
    el.animate([{ opacity: 0.35, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23, 1, .32, 1)' });
  });
}

/* Polite live line for screen readers (replaces the visible summary table). */
function sumSR(t) {
  const el = $('[data-sum-sr]');
  if (el && el.textContent !== t) el.textContent = t;
}

function render() {
  const color = getColor(state.color) || COLORS[0];
  const soonP = mode === 'soon' ? getProduct(state.id) : null;
  const simple = mode === 'simple' ? getProduct(state.id) : null;

  // head copy
  const title = mode === 'offer' ? OFFER.title : (simple || soonP).title;
  $('[data-p-title]').innerHTML = soonP ? soonP.titleHtml : mode === 'offer' ? OFFER.titleHtml : title;
  document.title = `${title} | MEYLI`;
  const [lead, text] = mode === 'offer' ? COPY.head : simple ? (SIMPLE_COPY[simple.id] || [simple.subtitle || '', '']) : [soonP.subtitle || '', ''];
  const leadEl = $('[data-p-lead]');
  if (mode === 'offer') leadEl.innerHTML = LEAD_HTML; else leadEl.textContent = lead;
  $('[data-p-text]').textContent = text;
  $('[data-p-text]').hidden = !text;
  const moreBtn = $('[data-p-more]');
  if (moreBtn) moreBtn.hidden = !text;
  const priceLine = $('[data-p-price]');
  priceLine.hidden = mode !== 'simple'; // the head offer shows its prices in the quantity cards
  // The price stands alone: shipping and the 30 days are said once, in the perks under the CTA (Hallmark #4).
  if (mode === 'offer') priceLine.innerHTML = `<span class="pdp-price__from">${price(SINGLE_PRICE.base)}</span>`;
  if (simple) priceLine.innerHTML = `<span class="pdp-price__from">${price(simplePrice(simple))}</span>`;

  // head-only sections show only for the shower head; the kit gets its own short section
  $$('[data-head-only]').forEach((el) => { el.hidden = mode !== 'offer'; });
  $$('[data-kit-only]').forEach((el) => { el.hidden = !(simple && simple.id === 'filters-3'); });
  galleryRoot.hidden = mode === 'soon';

  // which blocks show
  form.hidden = mode === 'soon';
  $('[data-soon]').hidden = mode !== 'soon';
  ['[data-step-color]', '[data-step-year]'].forEach((s) => { $(s).hidden = mode !== 'offer'; });
  $('[data-step-qty]').hidden = true; // quantity cards removed for now (owner)
  $('[data-step-kit]').hidden = !(simple && simple.id === 'filters-3');
  $('[data-float]').dataset.disabled = mode === 'soon' ? 'true' : 'false';

  if (mode === 'offer') {
    const total = offerPrice(state.n, state.a);
    const addon = getAddon(state.a);
    $$('input[name="color"]', form).forEach((i) => { i.checked = i.value === state.color; });
    $$('input[name="qty"]', form).forEach((i) => { i.checked = Number(i.value) === state.n; });
    $$('input[name="addon"]', form).forEach((i) => { i.checked = normAddon(i.value) === state.a; });
    $('[data-color-label]').textContent = color.display || color.title;
    $$('[data-device-img]').forEach((im) => { im.hidden = im.dataset.deviceImg !== state.color; });
    // what is selected: the step heading, and the floating bar (thumb with or without the kit, colour, offer)
    const offerLabel = OFFER_LABEL[state.a] || OFFER_LABEL[0];
    const ol = $('[data-offer-label]');
    if (ol) ol.textContent = offerLabel;
    $$('[data-offer-img]').forEach((el) => { el.hidden = normAddon(el.dataset.offerImg) !== state.a; });
    const sel = $('[data-float-sel]');
    if (sel) sel.textContent = `${color.display || color.title} · ${offerLabel}`;
    setVariantInput(variantId('head', color.id), state.n);

    // step 2 cards show the heads only; the add-on is its own line below
    $$('.pdp-qcard', $('[data-qtys]')).forEach((card, idx) => {
      const n = idx + 1;
      const was = offerCompare(n, 0);
      $('[data-qprice]', card).innerHTML = price(offerPrice(n, 0));
      $('[data-qwas]', card).innerHTML = was ? price(was) : '';
      $('[data-qwas]', card).hidden = !was;
      $('[data-qper]', card).innerHTML = perLine(n);
      const best = $('[data-best]', card);
      best.hidden = n !== BEST_VALUE.qty;
      best.textContent = BEST_VALUE.badge;
    });
    // The CTA label carries the total; the old summary table is gone (Hallmark #6). Screen readers
    // still hear the choice and the total, politely, when it changes.
    sumSR(`${headLabel()}${addon.price ? `, ${addon.short}` : ''}. סה״כ ${fmt(total)}`);
    setTotal(total);
    // winter sale: the struck "before" price follows the add-on (₪449 + kit)
    const was = HEAD_WAS * state.n + addonFull(addon);
    $$('[data-price-was]').forEach((el) => { el.textContent = fmt(was); el.hidden = false; });
    // the badge says what the two prices next to it say: struck price minus the price (100 for the head, 142 with the year kit)
    $$('[data-price-save]').forEach((el) => { el.textContent = fmt(was - total); });
    $$('[data-price-savewrap]').forEach((el) => { el.hidden = was <= total; });
  } else if (simple) {
    $$('[data-price-was]').forEach((el) => { el.hidden = true; });
    $$('[data-price-savewrap]').forEach((el) => { el.hidden = true; }); // no struck price here, so no saving badge
    const p = simplePrice(simple);
    const kit = simple.id === 'filters-3' ? getKit(state.kit) : null;
    $$('input[name="kit"]', form).forEach((i) => { i.checked = Number(i.value) === state.kit; });
    setVariantInput(kit ? variantId('kit', String(kit.n)) : variantId(simple.id), 1);
    sumSR(`${kit ? `${simple.title}, ${kit.title}` : simple.title}. סה״כ ${fmt(p)}`);
    setTotal(p);
  }

  // gallery: one shared set for the shower head (owner, 2026-12-08). The product or the mode
  // rebuilds it; a colour change only moves it to that colour's first photo.
  const gKey = `${state.id}|${mode}`;
  galleryRoot.style.setProperty('--tone', mode === 'offer' ? color.swatch : 'var(--c-muted)');
  gallery.setTone(mode === 'offer' ? state.color : '');
  const shared = state.id === 'head' && mode !== 'soon';
  if (render.gKey !== gKey) {
    const first = !render.gKey;
    render.gKey = gKey;
    render.gColor = state.color;
    const label = shared ? '' : mode === 'offer' ? (color.display || color.title) : '';
    const set = mode === 'soon' ? null : gallerySet(state.id, state.color, false);
    // first paint builds directly (the LCP photo never fades); later changes crossfade
    if (first || !gallery.swap) gallery.build(title, label, set); else gallery.swap(title, label, set);
    // arriving with a colour already chosen (?color=white): open on that colour's photo
    if (shared && set && colorSlide(state.color) > 0) requestAnimationFrame(() => gallery.goTo(colorSlide(state.color), true));
  } else if (shared && render.gColor !== state.color) {
    render.gColor = state.color;
    galleryRoot.dispatchEvent(new Event('pointerdown')); // a choice was made: load the lazy photos, stop the autoplay
    gallery.goTo(colorSlide(state.color), true);
  }
  syncBundleUp();
  updateFloat();
}

/* Per-unit line under the struck compare price on a bundle card ("₪249.50 ליחידה", owner's call). */
function perLine(n) {
  if (n < 2) return '';
  const { price: total, perHead } = priceFor(n, 0);
  const unit = Number.isInteger(perHead) ? price(perHead) : `<bdi dir="ltr">₪${perHead.toFixed(2)}</bdi>`;
  return `${unit} ליחידה`;
}

function simplePrice(p) { return p.id === 'filters-3' ? getKit(state.kit).price : p.price; }

function setVariantInput(id, qty) {
  const input = $('[data-variant-id]');
  if (input && id && input.value !== id) { input.value = id; input.dispatchEvent(new Event('change', { bubbles: true })); }
  const qInput = $('[data-qty-input]');
  if (qInput) qInput.value = String(qty || 1);
}

function syncUrl() {
  if (mode === 'simple' && state.id === 'filters-3') {
    const u = new URL(location.href);
    u.searchParams.delete('variant');
    if (state.kit === 6) u.searchParams.set('kit', '6'); else u.searchParams.delete('kit');
    history.replaceState(null, '', u);
    return;
  }
  if (mode !== 'offer') return;
  const u = new URL(location.href);
  u.searchParams.delete('device');
  if (SHOP) u.searchParams.delete('id'); else u.searchParams.set('id', 'head');
  u.searchParams.set('color', state.color);
  u.searchParams.set('qty', state.n);
  u.searchParams.delete('year');
  u.searchParams.set('addon', state.a);
  history.replaceState(null, '', u);
}

/* ---------- cart ---------- */
function announce(msg) { if (status) { status.textContent = ''; setTimeout(() => { status.textContent = msg; }, 30); } }

function openCartDrawer() {
  const store = window.Store;
  const open = store?.cart?.open || store?.open;
  if (typeof open === 'function') open.call(store.cart?.open ? store.cart : store);
  else document.querySelector('[data-open-cart]')?.click();
}

/* Quantity per variant id currently in the cart (to undo a partial add). */
async function cartQtys() {
  const res = await fetch('/cart.js', { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
  const cart = await res.json();
  const map = {};
  (cart.items || []).forEach((it) => { map[it.variant_id] = (map[it.variant_id] || 0) + it.quantity; });
  return map;
}

function linesForState() {
  if (mode === 'offer') {
    const input = { id: 'head', variant: state.color, qty: state.n, addon: state.a };
    let lines = typeof SHOPLIB.cartLinesFor === 'function' ? SHOPLIB.cartLinesFor(input) : null;
    if (!lines || !lines.length) {
      // _BU_main = the head's product ID: the line property BundleUp's discount reads
      lines = [{ id: Number(variantId('head', state.color)), quantity: state.n, properties: { _BU_main: '10904722702501' } }];
      if (state.a) lines.push({ id: Number(variantId('addon', String(state.a))), quantity: state.n });
    }
    // state.n is the one source of truth for the number of heads
    lines.forEach((l) => { l.quantity = state.n; });
    // add-on first: if it is refused (e.g. 422 out of stock), nothing after it gets added
    return lines.slice().sort((a, b) => (a.properties ? 1 : 0) - (b.properties ? 1 : 0));
  }
  if (mode === 'simple') {
    const kit = state.id === 'filters-3' ? state.kit : undefined;
    const lines = typeof SHOPLIB.cartLinesFor === 'function' ? SHOPLIB.cartLinesFor({ id: state.id, qty: 1, kit }) : [];
    return lines.length ? lines : [{ id: Number(kit ? variantId('kit', String(kit)) : variantId(state.id)), quantity: 1 }];
  }
  return [];
}

/* ---------- add-to-cart feedback (docs/design/03-motion.md 3.1 + 3.8, 02-ui-polish #11) ----------
   Each add button gets three stacked labels in one grid cell (idle / busy dots / "נוסף לסל ✓"),
   so its width never changes. While busy it looks enabled but ignores clicks (aria-busy +
   pointer-events, never `disabled`, which greys it out). The dots show only if the request is
   still pending at 120ms; on success: ✓ + one droplet ripple, the cart drawer opens 180ms later
   so the ✓ registers, and the label returns after 1400ms. On error: back to idle at once. */
const addButtons = () => [$('[data-add-main]'), $('[data-add-float]')].filter(Boolean);
function stackLabel(btn) {
  if (!btn || btn.querySelector('.cta__stack')) return;
  const stack = document.createElement('span');
  stack.className = 'cta__stack';
  const idle = document.createElement('span');
  idle.className = 'cta__lbl cta__lbl--idle';
  idle.append(...btn.childNodes);
  stack.append(idle);
  stack.insertAdjacentHTML('beforeend', '<span class="cta__lbl cta__lbl--busy" aria-hidden="true"><i></i><i></i><i></i></span><span class="cta__lbl cta__lbl--done" aria-hidden="true">נוסף לסל ✓</span>');
  btn.append(stack);
}
const isBusy = () => addButtons().some((b) => b.getAttribute('aria-busy') === 'true');
function setCtaState(s) {
  addButtons().forEach((b) => {
    clearTimeout(b._revert);
    if (s) b.dataset.state = s; else delete b.dataset.state;
    if (s === 'busy' || s === 'pending') { b.setAttribute('aria-busy', 'true'); b.setAttribute('aria-disabled', 'true'); }
    else { b.removeAttribute('aria-busy'); b.removeAttribute('aria-disabled'); }
  });
}
function ctaSuccess(btn, open) {
  setCtaState('done');
  ripple(btn);
  if (open) setTimeout(open, reduce() ? 0 : 180);
  addButtons().forEach((b) => { b._revert = setTimeout(() => { if (b.dataset.state === 'done') delete b.dataset.state; }, 1400); });
}
let lastPointer = null;
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest?.('[data-add-main], [data-add-float]');
  if (b) lastPointer = { b, x: e.clientX, y: e.clientY };
}, { passive: true });
function ripple(btn) {
  if (!btn || reduce() || !btn.animate) return;
  const old = btn.querySelector('.cta-ripple');
  if (old) old.remove();
  const r = btn.getBoundingClientRect();
  const p = lastPointer?.b === btn ? lastPointer : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const x = p.x - r.left;
  const y = p.y - r.top;
  const size = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  const drop = document.createElement('span');
  drop.className = 'cta-ripple';
  drop.setAttribute('aria-hidden', 'true');
  drop.style.cssText = `--s:${size}px;--x:${x}px;--y:${y}px`;
  btn.append(drop);
  const end = () => drop.remove();
  drop.animate([{ transform: 'scale(.04)', opacity: 1 }, { opacity: 1, offset: 0.3 }, { transform: 'scale(1)', opacity: 0 }],
    { duration: 640, easing: 'cubic-bezier(.22, .61, .36, 1)' }).finished.then(end, end);
}

async function addToCartShopify(btn) {
  if (isBusy()) return;
  const items = linesForState();
  if (!items.length || items.some((i) => !i.id)) return;
  setCtaState('pending');
  const busyT = setTimeout(() => setCtaState('busy'), 120);
  let ok = false;
  let before = null;
  try { before = await cartQtys(); } catch { before = null; }
  try {
    const res = await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ items }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const label = mode === 'offer' ? `${OFFER.title}, ${bundleLabel(state.n, state.a)}` : simpleLabel();
    announce(`${label}, נוסף לסל`);
    document.dispatchEvent(new CustomEvent('cart:refresh'));
    ok = true;
    track(mode === 'offer' ? (state.a === 3 ? 'add_to_cart_with_year_kit' : 'add_to_cart_head_only') : 'add_to_cart_filters');
    clearTimeout(busyT);
    ctaSuccess(btn, openCartDrawer);
  } catch {
    clearTimeout(busyT);
    setCtaState('');
    // All or nothing: undo anything that did get in, then say so calmly
    if (before) {
      try {
        const after = await cartQtys();
        const updates = {};
        items.forEach((l) => { if ((after[l.id] || 0) > (before[l.id] || 0)) updates[l.id] = before[l.id] || 0; });
        if (Object.keys(updates).length) {
          await fetch('/cart/update.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, credentials: 'same-origin', body: JSON.stringify({ updates }) });
          document.dispatchEvent(new CustomEvent('cart:refresh'));
        }
      } catch { /* keep the message */ }
    }
    const msg = 'לא הצלחנו להוסיף לסל. נסו שוב בעוד רגע, או כתבו לנו במייל support.meyli@gmail.com.';
    if (window.Store?.toast) window.Store.toast(msg);
    announce(msg);
  } finally {
    clearTimeout(busyT);
    if (!ok) setCtaState('');
  }
}

function simpleLabel() {
  const p = getProduct(state.id);
  if (!p) return '';
  return p.id === 'filters-3' ? `${p.title}, ${getKit(state.kit).title}` : p.title;
}

function addToCart(btn) {
  if (isBusy()) return;
  if (SHOP) { addToCartShopify(btn); return; }
  const store = window.Store;
  if (!store?.cart?.add) { announce('הסל עוד נטען. נסו שוב בעוד רגע.'); return; }
  if (mode === 'offer') {
    const color = getColor(state.color);
    const head = getProduct('head');
    store.cart.add({ id: OFFER.id, title: OFFER.title, variant: color?.title || '', qty: state.n, addon: state.a, price: offerPrice(state.n, state.a), image: head?.image || '' }, { open: false });
    announce(`${OFFER.title}, ${bundleLabel(state.n, state.a)}, נוסף לסל`);
  } else if (mode === 'simple') {
    const s = getProduct(state.id);
    const kit = s.id === 'filters-3' ? state.kit : undefined;
    store.cart.add({ id: s.id, title: s.title, variant: '', kit, qty: 1, price: simplePrice(s), image: s.image }, { open: false });
    announce(`${simpleLabel()} נוסף לסל`);
  }
  ctaSuccess(btn, () => store.cart.open?.());
}

/* ---------- events ---------- */
/* Microsoft Clarity custom events (live theme only; no-op when Clarity is not loaded). */
const track = (name) => { try { window.clarity?.('event', name); } catch { /* ignore */ } };
document.addEventListener('click', (e) => { if (e.target.closest?.('[name="checkout"], a[href*="/checkout"], [data-checkout]')) track('checkout_click'); }, true);

form.addEventListener('change', (e) => {
  if (e.target.matches?.('[data-variant-id]')) return;
  if (e.target.closest?.('#bundle-up')) { readBundleQty(); return; }
  const { name, value } = e.target;
  if (name === 'color') { state.color = value; track(`color_${value}`); }
  if (name === 'qty') state.n = 1; // one head only (owner)
  if (name === 'addon') {
    state.a = e.target.type === 'checkbox' ? (e.target.checked ? 3 : 0) : normAddon(value);
    if (state.a === 3) showKitSlide();
    track(state.a === 3 ? 'year_kit_selected' : 'year_kit_removed');
  }
  if (name === 'kit') state.kit = value === '6' ? 6 : 3;
  if (!chosen) { chosen = true; setFloatLabel(); }
  render(); syncUrl();
});
form.addEventListener('submit', (e) => { e.preventDefault(); addToCart($('[data-add-main]')); });
/* The year-kit photo is one of the gallery slides: bring it up when the kit card is chosen.
   A synthetic pointerdown on the gallery loads its lazy photos and stops its autoplay (as a real
   touch would). scrollTo (an end position), not scrollBy: the slides use scroll-snap-stop, which
   halts a directional scroll at the next slide. The gallery's own observer marks the active thumbnail. */
function showKitSlide() {
  if (mode !== 'offer') return;
  const track = $('[data-gallery-track]', galleryRoot);
  const set = gallerySet(state.id, state.color, false) || [];
  const i = set.findIndex(([file]) => file === `pdp-year-kit-${state.color}`);
  const slide = track?.children[i];
  if (i < 0 || !slide) return;
  galleryRoot.dispatchEvent(new Event('pointerdown'));
  track.scrollTo({ left: track.scrollLeft + slide.getBoundingClientRect().left - track.getBoundingClientRect().left, behavior: 'instant' });
}
/* On Shopify, apps (BundleUp) hook the add button inside .product-form__buttons and may add their own
   selection. Catch the click first (window, capture phase), stop it there and add exactly state.n ourselves. */
if (SHOP) {
  window.addEventListener('click', (e) => {
    const btn = e.target.closest?.('[data-add-main]');
    if (!btn || btn.disabled) return;
    if (isBusy()) { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); return; }
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    addToCart(btn);
  }, true);
}
/* Floating button: until a package was chosen it reads "לבחירת חבילה" and takes people to step 1
   (no blind add); after any choice (or a ?qty link) it adds the current selection. */
let chosen = q.has('qty') || mode !== 'offer';
function scrollToSteps() {
  const target = matchMedia('(max-width: 959px)').matches ? $('[data-step-color]') : $('.pdp');
  (target || $('.pdp')).scrollIntoView({ behavior: reduce() ? 'auto' : 'smooth', block: 'start' });
}
// "קרא עוד" under the 2-line paragraph on phones
$('[data-p-more]')?.addEventListener('click', (e) => {
  const open = $('[data-p-text]').classList.toggle('is-open');
  e.currentTarget.textContent = open ? 'פחות' : 'קרא עוד';
  e.currentTarget.setAttribute('aria-expanded', open ? 'true' : 'false');
});
// "לרכישה עכשיו" after each persuasion block (Moldavsky 2:10) jumps back to the buy steps
$$('[data-buynow]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); chosen = true; setFloatLabel(); scrollToSteps(); }));
function setFloatLabel() {
  const el = $('[data-float-label]');
  if (el) el.textContent = 'לרכישה עכשיו'; // same words before and after a choice (owner); the click still adds once chosen
}
$('[data-add-float]').addEventListener('click', (e) => {
  if (!chosen) { chosen = true; setFloatLabel(); scrollToSteps(); return; }
  addToCart(e.currentTarget);
});
setFloatLabel();
// Coming-soon items: a real Shopify customer signup tagged notify-<slug> (notify.js), never a fake thanks.
if (mode === 'soon') {
  const slot = $('[data-notify-slot]');
  if (slot) { slot.innerHTML = notifyFormHtml(state.id, getProduct(state.id)?.title || ''); mountNotify(slot); }
}

/* Floating bar: shows only after the main add-to-cart button has scrolled out of view above the
   screen (never before the shopper has reached it), so the selection and the add button stay one tap
   away further down the page. Hidden while another in-section CTA is on screen, after the FAQ
   (the [data-float-stop] sentinel, so it never covers the footer) and for coming-soon items. */
const float = $('[data-float]');
let ctaPassed = false;
let nearEnd = false;
const otherCtas = new Set();
function updateFloat() {
  const show = ctaPassed && !otherCtas.size && !nearEnd && float.dataset.disabled !== 'true';
  float.classList.toggle('is-visible', show);
  float.setAttribute('aria-hidden', show ? 'false' : 'true');
  float.toggleAttribute('inert', !show);
}
/* "passed" = the button's bottom edge is above the sticky header line. Measured on scroll (one read
   per frame), not with an IntersectionObserver: a jump link or a fast fling can take the button from
   below the screen to above it without it ever intersecting, and the observer would stay silent. */
const mainCta = $('[data-add-main]');
const stop = $('[data-float-stop]') || $('[data-site-footer]');
let floatTick = false;
function checkCtaPassed() {
  floatTick = false;
  const r = mainCta.getBoundingClientRect();
  const passed = r.height > 0 && r.bottom < 72;
  // "near the end" is measured here too, for the same reason: an instant jump from the footer back
  // up takes the sentinel from above the screen to below it without it ever intersecting.
  const end = stop ? stop.getBoundingClientRect().top < window.innerHeight : false;
  if (passed !== ctaPassed || end !== nearEnd) { ctaPassed = passed; nearEnd = end; updateFloat(); }
}
const queueCtaCheck = () => { if (!floatTick) { floatTick = true; requestAnimationFrame(checkCtaPassed); } };
window.addEventListener('scroll', queueCtaCheck, { passive: true });
window.addEventListener('resize', queueCtaCheck, { passive: true });
checkCtaPassed();
const ctaIO = new IntersectionObserver((es) => {
  es.forEach((e) => { if (e.isIntersecting) otherCtas.add(e.target); else otherCtas.delete(e.target); });
  updateFloat();
});
$$('.pdp-sec a.btn, .pdp-sec .pdp-cta, .pdp-sec [data-cta], .pdp-sec .h-btn').forEach((el) => ctaIO.observe(el));

/* From the comparison table: jump back to the buy box (on a phone, straight to step 1). */
document.addEventListener('pdp:select-device', (e) => {
  const a = e.detail?.addon;
  if (mode === 'offer' && a != null) { state.a = normAddon(a); render(); syncUrl(); }
  scrollToSteps();
});

/* ---------- BundleUp (Shopify only) ----------
   BundleUp attaches its widget (#bundle-up) to the /cart/add form. We move it into step 2, hide our own
   cards, and read the number of heads from its checked offer. If it never shows up, our cards stay. */
function bundleRadios() {
  const root = $('[data-bundleup-slot] #bundle-up') || $('#bundle-up');
  return root ? $$('.bu-offer-radio', root) : [];
}
/* Offers are configured in order 1 / 2 heads: the checked radio's INDEX is the quantity.
   (Data attributes and card text hold other numbers: prices, percentages, BundleUp's own quantities.) */
function bundleQty() {
  const radios = bundleRadios();
  const idx = radios.findIndex((x) => x.checked);
  return idx < 0 ? null : Math.min(2, idx + 1);
}
/* Our state -> BundleUp: keep its checked card equal to state.n. */
let syncing = false;
function syncBundleUp() {
  if (!SHOP || mode !== 'offer' || syncing) return;
  const r = bundleRadios()[state.n - 1];
  if (!r || r.checked) return;
  syncing = true;
  try { r.click(); } finally { syncing = false; }
}
function readBundleQty() {
  if (syncing) return;
  // One head only (owner): if BundleUp's hidden widget switches to 2, switch it back
  if (bundleQty() && bundleQty() !== 1) syncBundleUp();
}
/* BundleUp prints prices with agorot ("₪ 499.00", "₪249.50 לראש"). Owner rule: whole shekels only.
   Rewrite its visible text: drop ".00", and replace a per-head price with agorot by the bundle total
   (card order = 1 / 2 heads). Idempotent, so the observer that calls it never loops. */
function wholePrices(root) {
  // each offer's card = the radio's nearest ancestor that holds an .offer-price
  const cards = $$('.bu-offer-radio', root).map((r) => {
    let e = r.parentElement;
    while (e && e !== root && !e.querySelector('.offer-price')) e = e.parentElement;
    return e && e !== root ? e : null;
  });
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const edits = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const v = node.nodeValue;
    if (!v || !v.includes('₪') || node.parentElement?.closest('script, style')) continue;
    let out = v.replace(/₪\s?(\d[\d,]*)\.00\b/g, '₪$1');
    if (/₪\s?\d[\d,]*\.\d{2}\s*לראש/.test(out)) {
      const idx = cards.findIndex((c) => c && c.contains(node));
      const n = idx >= 0 ? idx + 1 : 2;
      const total = fmt(priceFor(n, 0).price);
      out = out.replace(/₪\s?\d[\d,]*\.\d{2}\s*לראש/, n === 2 ? `${total} לזוג` : `${total} ל־${n} ראשים`);
    }
    if (out !== v) edits.push([node, out]);
  }
  edits.forEach(([node, out]) => { node.nodeValue = out; });
}
function attachBundleUp(widget) {
  const slot = $('[data-bundleup-slot]');
  if (!slot || slot.contains(widget)) return;
  // BundleUp may re-render and insert a fresh widget: keep only the newest one, inside the slot
  $$('#bundle-up', slot).forEach((old) => { if (old !== widget) old.remove(); });
  slot.appendChild(widget);
  // Our cards stay visible; BundleUp's widget is kept off-screen and only mirrors state.n for its cart discount
  $('[data-step-qty]').classList.add('has-bundleup');
  // our state wins on attach (it holds ?qty= from links and the quiz), then BundleUp clicks update it
  syncBundleUp();
  wholePrices(widget);
  new MutationObserver(() => wholePrices(widget)).observe(widget, { childList: true, subtree: true, characterData: true });
  widget.addEventListener('click', () => setTimeout(readBundleQty, 0));
  widget.addEventListener('change', () => setTimeout(readBundleQty, 0));
}
function watchBundleUp() {
  if (!SHOP || mode !== 'offer') return;
  const slot = $('[data-bundleup-slot]');
  // BundleUp can insert (and re-insert) its widget before the form at any time while it loads,
  // so keep moving any #bundle-up that sits outside the slot for the first 20 seconds.
  const sweep = () => {
    $$('#bundle-up').forEach((w) => { if (slot && !slot.contains(w)) attachBundleUp(w); });
  };
  sweep();
  let queued = false;
  const mo = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; sweep(); });
  });
  mo.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), 20000);
}

/* ---------- Vouch reviews (Shopify only): hide our placeholder once the real widget renders ---------- */
function watchReviews() {
  if (!SHOP) return;
  const sec = $('#reviews');
  if (!sec) return;
  const check = () => {
    if (!$('.review-widget', sec)) return false;
    $$('[data-rv-placeholder]', sec).forEach((el) => { el.hidden = true; });
    return true;
  };
  if (check()) return;
  const mo = new MutationObserver(() => { if (check()) mo.disconnect(); });
  mo.observe(sec, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), 20000);
}

/* ---------- init ---------- */
addButtons().forEach(stackLabel);
buildSwatches();
buildQtys();
buildYears();
buildKits();
render();
watchBundleUp();
watchReviews();
renderReviews(document.querySelector('[data-reviews]'), { headingId: 'reviews-title', heading: '1,278 בתים כבר עברו למקלחת מסוננת' });
initSections({ products: PRODUCTS, colors: COLORS, fmt, fromPrice: SINGLE_PRICE.base });

/* Arriving from the home hero (#mechanism): the page above settles after the browser's own jump
   (gallery, buy box), so land on the section once more when everything has loaded. */
if (['#mechanism', '#faq', '#install'].includes(location.hash)) {
  const id = location.hash.slice(1);
  const land = () => document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
  requestAnimationFrame(land);
  window.addEventListener('load', land, { once: true });
}
/* The header's FAQ link while already on this page: the hash alone does not change the page, so scroll to it */
window.addEventListener('hashchange', () => {
  const id = location.hash.slice(1);
  if (['mechanism', 'faq', 'install'].includes(id)) document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
