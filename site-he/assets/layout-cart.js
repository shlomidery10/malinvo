/* ==========================================================================
   Cart drawer, toast, and the window.Store API. Owned by: foundation agent.
   Cart persists in localStorage ("store.cart.v3"). The `head` line is one head per order
   (owner, 2026-12-06): qty is always 1, addon 0|3 (the year kit, same box), price from
   priceFor() in products.js. A new head add replaces the head already in the cart.
   `filters-3` lines carry kit 3|6 (filters per kit) and keep a quantity stepper.
   This drawer is the static-site cart. On Shopify the cart is the Cartify app (layout-shopify.js).
   ========================================================================== */
import { ICONS } from "./icons.js";
import { getProduct, getColor, priceFor, getAddon, normAddon, getKit, HEAD_WAS } from "./products.js";
import { SHIP_DAYS, HOLIDAYS } from "./cutoff.js";
import { $, esc, formatPrice, openOverlay, closeOverlay, currentOverlay, initHidden, phImg, isShopify } from "./layout-util.js";
import { shopifyCart, shopifyAdd, openShopifyCart, mountShopifyCart, refreshCart } from "./layout-shopify.js";

const KEY = "store.cart.v3";
const MAX_QTY = 10;
try { localStorage.removeItem("store.cart.v1"); localStorage.removeItem("store.cart.v2"); } catch { /* ignore */ }

/* ---------- Toast ---------- */
let toastRegion;
export function toast(message, { icon = "check", duration = 3200 } = {}) {
  if (!toastRegion) {
    toastRegion = document.createElement("div");
    toastRegion.className = "toasts";
    toastRegion.setAttribute("role", "status");
    toastRegion.setAttribute("aria-live", "polite");
    document.body.append(toastRegion);
  }
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = `${ICONS[icon] || ""}<span>${esc(message)}</span>`;
  toastRegion.append(t);
  while (toastRegion.children.length > 2) toastRegion.firstElementChild.remove();
  setTimeout(() => { t.classList.add("is-leaving"); setTimeout(() => t.remove(), 300); }, duration);
}

/* ---------- State ---------- */
/* Line shape: { id, title, variant (color title), qty, addon, kit, unit, price, image }
   The `head` line: qty is always 1 and `price` is head + year kit (priceFor). Otherwise price = unit * qty. */
const ONE_HEAD = 1; // one head per order (owner)
const SUPPORT = "support.meyli@gmail.com";
const isBundle = (id) => Boolean(getProduct(id)?.bundle);
const maxQty = (id) => (isBundle(id) ? ONE_HEAD : MAX_QTY);
function normalise(i) {
  const p = getProduct(i.id);
  const color = getColor(i.variant || "");
  const addon = isBundle(i.id) ? normAddon(i.addon != null ? i.addon : Boolean(i.yearPack)) : 0;
  const kit = i.id === "filters-3" ? getKit(i.kit || parseInt(i.variant, 10) || 3) : null;
  const variant = kit ? kit.title : color ? color.title : String(i.variant || "");
  const qty = Math.min(maxQty(i.id), Math.max(1, Math.round(Number(i.qty) || 1)));
  const unit = isBundle(i.id) ? priceFor(1, addon).price : kit ? kit.price : (typeof i.unit === "number" ? i.unit : p?.price);
  const price = isBundle(i.id) ? priceFor(qty, addon).price : Math.round(unit * qty * 100) / 100;
  return { id: i.id, title: i.title || p?.title || i.id, variant, qty, addon, kit: kit ? kit.n : undefined, yearPack: addon === 3, unit, price, image: i.image || p?.image || "" };
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    const list = Array.isArray(data) ? data.filter((i) => i && getProduct(i.id) && !getProduct(i.id).comingSoon && i.qty > 0).map(normalise) : [];
    let seenHead = false; // carts saved before the one-head rule: keep the first head only
    return list.filter((i) => !isBundle(i.id) || (!seenHead && (seenHead = true)));
  } catch { return []; }
}
let items = load();
const keyOf = (i) => `${i.id}::${i.variant || ""}::${i.addon || ""}`;
const count = () => items.reduce((n, i) => n + i.qty, 0);
const subtotal = () => Math.round(items.reduce((s, i) => s + i.price, 0) * 100) / 100;
const snapshot = () => items.map((i) => ({ ...i }));
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode */ } };
const detail = () => ({ items: snapshot(), count: count(), subtotal: subtotal() });

function emit() {
  save();
  render();
  document.dispatchEvent(new CustomEvent("cart:change", { detail: detail() }));
}

/* ---------- Delivery date ----------
   The shipping policy said as a date, same rule as the product page (product.js shipEtaHtml):
   up to 7 business days (Sun-Thu, minus HOLIDAYS in cutoff.js) from today in Israel. */
const SHIP_MAX_DAYS = 7;
const IL_DAY_NAMES = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
function shipBy() {
  const p = {};
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" });
  for (const { type, value } of fmt.formatToParts(new Date())) p[type] = value;
  const d = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
  const shipDay = (x) => SHIP_DAYS.includes(x.getUTCDay()) && !HOLIDAYS.includes(x.toISOString().slice(0, 10));
  for (let left = SHIP_MAX_DAYS; left > 0;) { d.setUTCDate(d.getUTCDate() + 1); if (shipDay(d)) left--; }
  return `יום ${IL_DAY_NAMES[d.getUTCDay()]}, <bdi dir="ltr">${d.getUTCDate()}.${d.getUTCMonth() + 1}</bdi>`;
}

/* ---------- Drawer markup ---------- */
let drawer, body, foot, lastAddedKey = null, kitJustAdded = false;

const drawerHtml = () => `
  <aside class="drawer drawer--end" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" data-cart>
    <div class="drawer__head">
      <h2 class="drawer__title" id="cart-title">הסל שלכם <span class="badge badge--paper" data-cart-badge>0</span></h2>
      <button class="icon-btn drawer__close" type="button" data-close-overlay aria-label="סגירת הסל">${ICONS.close}</button>
    </div>
    <div class="drawer__body" data-cart-body></div>
    <div class="drawer__foot" data-cart-foot></div>
  </aside>`;

const icon = (name) => ICONS[name] || "";
const thumbImg = (file) => `<div class="ph ph--bare has-img"><img class="ph__img" src="assets/img/${file}" alt="" width="240" height="240" loading="lazy" decoding="async"></div>`;
const price = (n) => `<bdi dir="ltr">${formatPrice(n)}</bdi>`;

/* The head: one per order, so no stepper. The year kit (addon) is its own row right under it. */
function headHtml(i) {
  const k = keyOf(i);
  const color = getColor(i.variant || "") || getColor("black");
  const p = getProduct(i.id);
  const title = p?.titleHtml && p.title === i.title ? p.titleHtml : esc(i.title);
  const kit = getAddon(i.addon);
  const isNew = k === lastAddedKey && !kitJustAdded;
  return `
  <li class="cart-item${isNew ? " is-new" : ""}" data-key="${esc(k)}">
    ${thumbImg(`pdp-thumb-${color.id}.webp`)}
    <div>
      <div class="cart-item__top">
        <div>
          <p class="cart-item__title">${title}</p>
          <p class="cart-item__meta"><span class="cart-item__fact">${esc(color.display || color.title)}</span></p>
        </div>
        <span class="cart-item__price"><span class="price small">${price(priceFor(1, 0).price)}</span><s class="cart-item__was">${price(HEAD_WAS)}</s></span>
      </div>
      <div class="cart-item__row">
        <span class="cart-one">ראש אחד</span>
        <button class="cart-item__remove" type="button" data-remove aria-label="הסרת ${esc(i.title)} מהסל">הסרה</button>
      </div>
    </div>
  </li>${i.addon ? `
  <li class="cart-item cart-item--kit${kitJustAdded || isNew ? " is-new" : ""}" data-key="${esc(k)}">
    ${thumbImg("filters-3-square.webp")}
    <div>
      <div class="cart-item__top">
        <div>
          <p class="cart-item__title">${esc(kit.title)}</p>
          <p class="cart-item__meta"><span class="cart-item__fact">${price(KIT_EACH)} לפילטר, באותה קופסה</span></p>
        </div>
        <span class="price small">${price(kit.price)}</span>
      </div>
      <div class="cart-item__row cart-item__row--end">
        <button class="cart-item__remove" type="button" data-kit-remove aria-label="הסרת ערכת השנה מהסל">הסרה</button>
      </div>
    </div>
  </li>` : ""}`;
}

function itemHtml(i) {
  if (isBundle(i.id)) return headHtml(i);
  const k = keyOf(i);
  const p = getProduct(i.id);
  const title = p?.titleHtml && p.title === i.title ? p.titleHtml : esc(i.title);
  const thumb = phImg(i.image || p?.image, "", { square: true, sizes: "88px" });
  return `
  <li class="cart-item${k === lastAddedKey ? " is-new" : ""}" data-key="${esc(k)}">
    ${thumb ? `<div class="ph ph--bare has-img">${thumb}</div>` : `<div class="ph ph--bare" role="img" aria-label="${esc(i.image || i.title)}"><span></span></div>`}
    <div>
      <div class="cart-item__top">
        <div>
          <p class="cart-item__title">${title}</p>
          ${i.variant ? `<p class="cart-item__meta"><span class="cart-item__fact">${esc(i.variant)}</span></p>` : ""}
        </div>
        <span class="price small">${price(i.price)}</span>
      </div>
      <div class="cart-item__row">
        <div class="qty" role="group" aria-label="כמות">
          <button type="button" data-qty="+1" aria-label="הוספת יחידה"${i.qty >= maxQty(i.id) ? " disabled" : ""}>${ICONS.plus}</button>
          <output aria-live="polite">${i.qty}</output>
          <button type="button" data-qty="-1" aria-label="הפחתת יחידה"${i.qty <= 1 ? " disabled" : ""}>${ICONS.minus}</button>
        </div>
        <button class="cart-item__remove" type="button" data-remove aria-label="הסרת ${esc(i.title)} מהסל">הסרה</button>
      </div>
    </div>
  </li>`;
}

/* The one offer in the cart: the year kit, only when a head is in the cart without it and no
   filter kit is there already. Same honest framing as the product page: the price per filter
   and how long a filter lasts. Never pre-added. */
const KIT = getAddon(3);
const KIT_EACH = Math.round(KIT.price / KIT.filters);
function offerHtml() {
  const head = items.find((i) => isBundle(i.id));
  if (!head || head.addon || items.some((i) => i.id === "filters-3")) return "";
  return `
  <section class="cart-offer" aria-labelledby="cart-offer-title">
    ${thumbImg("filters-3-square.webp")}
    <div class="cart-offer__txt">
      <h3 class="cart-offer__title" id="cart-offer-title">שהפילטר הבא יחכה בבית?</h3>
      <p class="cart-offer__line">ערכת שנה: ${KIT.filters} פילטרים נוספים</p>
      <p class="cart-offer__line cart-offer__line--muted">פילטר מחזיק בערך שלושה חודשים. ${price(KIT_EACH)} לפילטר, מגיעים באותה קופסה.</p>
    </div>
    <button class="btn btn--secondary btn--block cart-offer__btn" type="button" data-kit-add><span>להוסיף להזמנה</span><bdi dir="ltr">+${formatPrice(KIT.price)}</bdi></button>
  </section>`;
}

function render() {
  const n = count();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    const prev = Number(el.textContent);
    el.textContent = String(n);
    el.classList.toggle("has-items", n > 0);
    // soft bump (1 -> 1.15 -> 1) via WAAPI: retargets on rapid adds, no forced reflow
    if (n > prev && prev > 0 && el.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 280, easing: "cubic-bezier(.23, 1, .32, 1)" });
    }
  });
  document.querySelectorAll("[data-open-cart]").forEach((b) => b.setAttribute("aria-label", n ? `סל הקניות, ${n} פריטים` : "סל הקניות, ריק"));
  if (!drawer) return;
  $("[data-cart-badge]", drawer).textContent = String(n);

  if (!items.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <p class="h3">הסל עוד ריק</p>
        <p class="cart-empty__sub">ראש המקלחת מחכה לכם כאן.</p>
        <a class="btn btn--primary" href="product.html?id=head">לראש המקלחת</a>
        <div class="cart-empty__login">
          <p>יש שאלה לפני שמזמינים?</p>
          <p><a href="faq.html">לכל השאלות</a></p>
        </div>
      </div>`;
    foot.hidden = true;
    return;
  }
  foot.hidden = false;
  body.innerHTML = `<ul class="cart-items">${items.map(itemHtml).join("")}</ul>${offerHtml()}`;
  foot.innerHTML = `
    <div class="cart-ship">
      ${icon("truck")}
      <p><b>משלוח חינם מהמחסן באשדוד</b><span>צפוי להגיע עד ${shipBy()}</span></p>
    </div>
    <dl class="cart-totals">
      <div><dt>משלוח</dt><dd>חינם</dd></div>
      <div class="cart-totals__sum"><dt>סה״כ לתשלום</dt><dd class="price">${price(subtotal())}</dd></div>
    </dl>
    <button class="btn btn--primary btn--block btn--lg" type="button" data-checkout><span>לתשלום</span><span class="cta-price">${price(subtotal())}</span></button>
    <p class="cart-note">${icon("shield")}<span>30 יום לנסות בבית · תשלום מאובטח ומוצפן</span></p>`;
  lastAddedKey = null;
  kitJustAdded = false;
}

/* ---------- Mutations ---------- */
/* add({ id, variant, qty, addon (0|3), kit (3|6), title?, price?, image? }) - price is optional;
   for `head` it always comes from the price table. One head per order: adding a head when one is
   already in the cart replaces it with the new choice (colour / year kit) and says so. */
function add(input = {}, { open = true } = {}) {
  const p = getProduct(input.id);
  if (!p) { console.warn("Store.cart.add: unknown id", input.id); return; }
  if (p.comingSoon) { toast("המוצר הזה עוד לא זמין להזמנה", { icon: "info" }); return; }
  const line = normalise({ ...input, unit: isBundle(p.id) ? undefined : (typeof input.price === "number" ? input.price : p.price) });
  const k = keyOf(line);
  if (isBundle(p.id)) {
    const at = items.findIndex((i) => isBundle(i.id));
    if (at < 0) items.push(line);
    else {
      const same = keyOf(items[at]) === k;
      items[at] = line;
      toast(same ? `הראש כבר בסל. אפשר ראש אחד בהזמנה. צריכים יותר? כתבו לנו: ${SUPPORT}` : "אפשר ראש אחד בהזמנה, אז עדכנו את הסל לבחירה האחרונה שלכם.", { icon: "info", duration: 5000 });
    }
  } else {
    const found = items.find((i) => keyOf(i) === k);
    if (found) Object.assign(found, normalise({ ...found, qty: found.qty + line.qty }));
    else items.push(line);
  }
  lastAddedKey = k;
  emit();
  if (open) openCart();
}
/* The year kit rides on the head line (same as the product page: head + add-on, one box). */
function setKit(on) {
  const idx = items.findIndex((i) => isBundle(i.id));
  if (idx < 0) return;
  items[idx] = normalise({ ...items[idx], addon: on ? 3 : 0 });
  kitJustAdded = Boolean(on);
  if (on) lastAddedKey = keyOf(items[idx]);
  emit();
}
function setQtyKey(key, qty) {
  const idx = items.findIndex((i) => keyOf(i) === key);
  if (idx < 0) return;
  if (qty <= 0) items.splice(idx, 1);
  else items[idx] = normalise({ ...items[idx], qty });
  emit();
}
function removeKey(key) { items = items.filter((i) => keyOf(i) !== key); emit(); }
function clear() { items = []; emit(); }

function openCart(btn) {
  if (!drawer) return;
  const opener = btn || (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.querySelector("[data-open-cart]"));
  openOverlay(drawer, { scrim: document.querySelector("[data-scrim]"), opener, initialFocus: "[data-close-overlay]" });
}
function closeCart() { if (currentOverlay() === drawer) closeOverlay(); }

/* ---------- Mount ---------- */
export function mountCart() {
  if (isShopify()) { mountShopifyCart(toast); return; } // Cartify replaces our drawer
  document.body.insertAdjacentHTML("beforeend", drawerHtml());
  drawer = $("[data-cart]");
  body = $("[data-cart-body]", drawer);
  foot = $("[data-cart-foot]", drawer);
  initHidden(drawer);
  const closeBtn = () => $("[data-close-overlay]", drawer);

  drawer.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.matches("[data-close-overlay]")) return closeOverlay();
    const li = t.closest("[data-key]");
    if (t.matches("[data-qty]") && li) {
      const it = items.find((i) => keyOf(i) === li.dataset.key);
      setQtyKey(li.dataset.key, it.qty + Number(t.dataset.qty));
      const again = drawer.querySelector(`[data-key="${CSS.escape(li.dataset.key)}"] [data-qty="${t.dataset.qty}"]`);
      (again && !again.disabled ? again : closeBtn()).focus();
    } else if (t.matches("[data-remove]") && li) {
      removeKey(li.dataset.key); closeBtn().focus(); toast("הוסר מהסל");
    } else if (t.matches("[data-kit-add]")) {
      setKit(true);
      (drawer.querySelector("[data-kit-remove]") || closeBtn()).focus();
      toast("ערכת השנה נוספה להזמנה");
    } else if (t.matches("[data-kit-remove]")) {
      setKit(false);
      (drawer.querySelector("[data-kit-add]") || closeBtn()).focus();
      toast("ערכת השנה הוסרה מהסל");
    } else if (t.matches("[data-checkout]")) {
      toast("התשלום באתר ייפתח בקרוב. הסל שלכם שמור כאן.", { icon: "info" });
    }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open-cart]");
    if (b) { e.preventDefault(); openCart(b); }
  });
  window.addEventListener("storage", (e) => { if (e.key === KEY) { items = load(); emit(); } });
  render();
}

/* Same API in both modes; Shopify mode talks to /cart.js and Cartify. */
const S = () => isShopify();
export const cart = {
  add: (input, opts) => (S() ? shopifyAdd(input, opts) : add(input, opts)),
  open: () => (S() ? openShopifyCart() : openCart()),
  close: () => { if (!S()) closeCart(); },
  count: () => (S() ? shopifyCart.count() : count()),
  subtotal: () => (S() ? shopifyCart.subtotal() : subtotal()),
  items: () => (S() ? shopifyCart.items() : snapshot()),
  refresh: () => (S() ? refreshCart() : Promise.resolve(detail())),
  /* demo-only line edits (in Shopify mode Cartify edits the cart) */
  setQty: (id, variant, qty, addon = 0) => { if (!S()) setQtyKey(keyOf(normalise({ id, variant, addon })), qty); },
  remove: (id, variant, addon = 0) => { if (!S()) removeKey(keyOf(normalise({ id, variant, addon }))); },
  clear: () => { if (!S()) clear(); },
};

export function emitInitial() {
  if (isShopify()) return; // refreshCart() emits cart:change after /cart.js loads
  document.dispatchEvent(new CustomEvent("cart:change", { detail: detail() }));
}
