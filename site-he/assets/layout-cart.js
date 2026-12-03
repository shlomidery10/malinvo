/* ==========================================================================
   Cart drawer, toast, and the window.Store API. Owned by: foundation agent.
   Cart persists in localStorage ("store.cart.v3"). `head` lines are bundles:
   qty = heads (1-3), yearPack true|false, price from priceFor() in products.js.
   ========================================================================== */
import { ICONS } from "./icons.js";
import { getProduct, getColor, priceFor, MAX_HEADS, YEAR_PACK } from "./products.js";
import { $, esc, formatPrice, openOverlay, closeOverlay, currentOverlay, initHidden } from "./layout-util.js";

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
/* Line shape: { id, title, variant (color title), qty, yearPack, unit, price, image }
   For bundle products (`head`) qty = number of heads (1-3) and `price` is the
   table price for the whole line (priceFor). Otherwise price = unit * qty. */
const isBundle = (id) => Boolean(getProduct(id)?.bundle);
const maxQty = (id) => (isBundle(id) ? MAX_HEADS : MAX_QTY);
function normalise(i) {
  const p = getProduct(i.id);
  const color = getColor(i.variant || "");
  const variant = color ? color.title : String(i.variant || "");
  const yearPack = Boolean(i.yearPack) && isBundle(i.id);
  const qty = Math.min(maxQty(i.id), Math.max(1, Math.round(Number(i.qty) || 1)));
  const unit = isBundle(i.id) ? priceFor(1, yearPack).price : (typeof i.unit === "number" ? i.unit : p?.price);
  const price = isBundle(i.id) ? priceFor(qty, yearPack).price : Math.round(unit * qty * 100) / 100;
  return { id: i.id, title: i.title || p?.title || i.id, variant, qty, yearPack, unit, price, image: i.image || p?.image || "" };
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(data) ? data.filter((i) => i && getProduct(i.id) && !getProduct(i.id).comingSoon && i.qty > 0).map(normalise) : [];
  } catch { return []; }
}
let items = load();
const keyOf = (i) => `${i.id}::${i.variant || ""}::${i.yearPack ? "y" : ""}`;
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

/* ---------- Drawer markup ---------- */
let drawer, body, foot, lastAddedKey = null;

const drawerHtml = () => `
  <aside class="drawer drawer--end" id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" data-cart>
    <div class="drawer__head">
      <h2 class="drawer__title" id="cart-title">הסל שלכם <span class="badge badge--paper" data-cart-badge>0</span></h2>
      <button class="icon-btn drawer__close" type="button" data-close-overlay aria-label="סגירת הסל">${ICONS.close}</button>
    </div>
    <div class="drawer__body" data-cart-body></div>
    <div class="drawer__foot" data-cart-foot></div>
  </aside>`;

/* "כרום מט · 2 ראשים · ערכת שנה · חוסכים ₪99" */
function metaLine(i) {
  const parts = [];
  if (i.variant) parts.push(esc(i.variant));
  if (isBundle(i.id)) {
    const { save } = priceFor(i.qty, i.yearPack);
    parts.push(i.qty === 1 ? "ראש אחד" : `${i.qty} ראשים`);
    if (i.yearPack) parts.push(YEAR_PACK.title);
    if (save) parts.push(`<span class="cart-item__save">חוסכים <bdi>${formatPrice(save)}</bdi></span>`);
  }
  return parts.length ? `<p class="cart-item__meta">${parts.join(" · ")}</p>` : "";
}

function itemHtml(i) {
  const k = keyOf(i);
  const dark = /שחור/.test(i.variant || "") ? " ph--dark" : "";
  const p = getProduct(i.id);
  const title = p?.titleHtml && p.title === i.title ? p.titleHtml : esc(i.title);
  const unitLabel = isBundle(i.id) ? "ראש" : "יחידה";
  return `
  <li class="cart-item${k === lastAddedKey ? " is-new" : ""}" data-key="${esc(k)}">
    <div class="ph ph--bare${dark}" role="img" aria-label="${esc(i.image || i.title)}"><span></span></div>
    <div>
      <div class="cart-item__top">
        <div>
          <p class="cart-item__title">${title}</p>
          ${metaLine(i)}
        </div>
        <span class="price small"><bdi>${formatPrice(i.price)}</bdi></span>
      </div>
      <div class="cart-item__row">
        <div class="qty" role="group" aria-label="${isBundle(i.id) ? "מספר ראשים" : "כמות"}">
          <button type="button" data-qty="+1" aria-label="הוספת ${unitLabel}"${i.qty >= maxQty(i.id) ? " disabled" : ""}>${ICONS.plus}</button>
          <output aria-live="polite">${i.qty}</output>
          <button type="button" data-qty="-1" aria-label="הפחתת ${unitLabel}">${ICONS.minus}</button>
        </div>
        <button class="cart-item__remove" type="button" data-remove>הסרה</button>
      </div>
    </div>
  </li>`;
}

/* recommendation: the filter kit if a head is in the cart, otherwise the head */
function recsHtml() {
  const ids = items.map((i) => i.id);
  const rec = ids.includes("head") ? "filters-3" : "head";
  const p = getProduct(rec);
  if (!p || p.comingSoon || ids.includes(rec)) return "";
  return `
  <div class="cart-recs">
    <h3 class="cart-recs__title">אולי תאהבו גם</h3>
    <div class="upsell">
      <div class="ph ph--bare" role="img" aria-label="${esc(p.image)}"><span></span></div>
      <div><p class="upsell__title">${p.titleHtml}</p><p class="price small muted"><bdi>${formatPrice(p.price)}</bdi></p></div>
      <button class="btn btn--secondary btn--sm" type="button" data-upsell="${p.id}">להוספה</button>
    </div>
  </div>`;
}

function render() {
  const n = count();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    const prev = Number(el.textContent);
    el.textContent = String(n);
    el.classList.toggle("has-items", n > 0);
    if (n > prev) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  });
  document.querySelectorAll("[data-open-cart]").forEach((b) => b.setAttribute("aria-label", `סל הקניות, ${n} פריטים`));
  if (!drawer) return;
  $("[data-cart-badge]", drawer).textContent = String(n);

  if (!items.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <p class="h3">הסל שלכם ריק</p>
        <a class="btn btn--primary" href="product.html?id=head">לראש המקלחת המסנן</a>
        <div class="cart-empty__login">
          <p>יש לכם חשבון?</p>
          <p><a href="#" data-account>התחברו</a> כדי לסיים הזמנה מהר יותר.</p>
        </div>
      </div>`;
    foot.hidden = true;
    return;
  }
  foot.hidden = false;
  body.innerHTML = `<ul class="cart-items">${items.map(itemHtml).join("")}</ul>${recsHtml()}`;
  foot.innerHTML = `
    <div class="cart-sum"><span>סכום ביניים</span><span class="price"><bdi>${formatPrice(subtotal())}</bdi></span></div>
    <div style="block-size:14px"></div>
    <button class="btn btn--primary btn--block btn--lg" type="button" data-checkout>לתשלום - <bdi>${formatPrice(subtotal())}</bdi></button>`;
  lastAddedKey = null;
}

/* ---------- Mutations ---------- */
/* add({ id, variant, qty, yearPack, title?, price?, image? }) - price is optional;
   for `head` it always comes from the bundle table. */
function add(input = {}, { open = true } = {}) {
  const p = getProduct(input.id);
  if (!p) { console.warn("Store.cart.add: unknown id", input.id); return; }
  if (p.comingSoon) { toast("המוצר הזה יגיע בקרוב", { icon: "info" }); return; }
  const line = normalise({ ...input, unit: isBundle(p.id) ? undefined : (typeof input.price === "number" ? input.price : p.price) });
  const k = keyOf(line);
  const found = items.find((i) => keyOf(i) === k);
  if (found) Object.assign(found, normalise({ ...found, qty: found.qty + line.qty }));
  else items.push(line);
  lastAddedKey = k;
  emit();
  if (open) openCart();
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
      removeKey(li.dataset.key); closeBtn().focus(); toast("הפריט הוסר מהסל");
    } else if (t.matches("[data-upsell]")) {
      add({ id: t.dataset.upsell }, { open: false }); closeBtn().focus();
    } else if (t.matches("[data-checkout]")) {
      toast("הקופה תחובר בשלב Shopify", { icon: "info" });
    }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open-cart]");
    if (b) { e.preventDefault(); openCart(b); }
  });
  window.addEventListener("storage", (e) => { if (e.key === KEY) { items = load(); emit(); } });
  render();
}

export const cart = {
  add,
  open: () => openCart(),
  close: closeCart,
  count,
  subtotal,
  items: snapshot,
  setQty: (id, variant, qty, yearPack = false) => setQtyKey(keyOf(normalise({ id, variant, yearPack })), qty),
  remove: (id, variant, yearPack = false) => removeKey(keyOf(normalise({ id, variant, yearPack }))),
  clear,
};

export function emitInitial() {
  document.dispatchEvent(new CustomEvent("cart:change", { detail: detail() }));
}
