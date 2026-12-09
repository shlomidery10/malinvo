/* ==========================================================================
   Shopify mode for the cart (only when window.Shopify exists).
   Owned by: foundation agent. Our own drawer is NOT used here: Cartify is.
   - add():   POST /cart/add.js  (head: color variant x qty [+ add-on variant x qty],
              filters-3: the 3- or 6-filter variant), then refresh the count and open Cartify.
   - open():  Cartify API if exposed, else a click on a [data-open-cart]
              trigger (Cartify's trigger_selector), else location = /cart.
   - count(): cached from GET /cart.js; refreshed after add, on "cart:refresh",
              on page show and when the tab regains focus.
   Nothing here throws if Cartify is missing.
   ========================================================================== */
import { SHOPIFY_IDS, getColor, getProduct, normAddon, getKit } from "./products.js";

const root = () => (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || "/";
const url = (path) => root().replace(/\/?$/, "/") + path.replace(/^\//, "");

let state = { count: 0, subtotal: 0, items: [] };
let toastFn = () => {};

export const shopifyCart = {
  count: () => state.count,
  subtotal: () => state.subtotal,
  items: () => state.items.map((i) => ({ ...i })),
};

function paintCount() {
  const n = state.count;
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    const prev = Number(el.textContent) || 0;
    el.textContent = String(n);
    el.classList.toggle("has-items", n > 0);
    // soft bump (1 -> 1.15 -> 1) via WAAPI: retargets on rapid adds, no forced reflow
    if (n > prev && prev > 0 && el.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 280, easing: "cubic-bezier(.23, 1, .32, 1)" });
    }
  });
  document.querySelectorAll("[data-open-cart]").forEach((b) => b.setAttribute("aria-label", n ? `סל הקניות, ${n} פריטים` : "סל הקניות, ריק"));
}

/** GET /cart.js -> update badge + emit cart:change ({ items, count, subtotal }). */
export async function refreshCart() {
  try {
    const res = await fetch(url("cart.js"), { headers: { Accept: "application/json" }, credentials: "same-origin" });
    if (!res.ok) throw new Error(String(res.status));
    const c = await res.json();
    state = {
      count: Number(c.item_count) || 0,
      subtotal: (Number(c.total_price) || 0) / 100,
      items: (c.items || []).map((i) => ({
        id: i.handle, variantId: i.variant_id, title: i.product_title, variant: i.variant_title || "",
        qty: i.quantity, price: (Number(i.final_line_price) || 0) / 100, image: i.image || "",
      })),
    };
    paintCount();
    document.dispatchEvent(new CustomEvent("cart:change", { detail: { items: shopifyCart.items(), count: state.count, subtotal: state.subtotal } }));
  } catch (err) {
    console.warn("cart.js refresh failed", err);
  }
  return state;
}

/* ---------- Opening Cartify ---------- */
let hiddenTrigger = null;
function cartifyPresent() {
  return Boolean(window.Cartify || window.cartify || window.CARTIFY ||
    document.querySelector('[id*="cartify" i], [class*="cartify" i], script[src*="cartify" i]'));
}
function tryCartifyApi() {
  const api = window.Cartify || window.cartify || window.CARTIFY;
  if (!api) return false;
  for (const fn of ["open", "openCart", "openDrawer", "show", "toggle"]) {
    try { if (typeof api[fn] === "function") { api[fn](); return true; } } catch { /* try next */ }
  }
  return false;
}
export function openShopifyCart() {
  if (tryCartifyApi()) return;
  // generic events some cart apps listen to (harmless if nobody does)
  ["cartify:open", "cart:open", "cart-drawer:open", "theme:cart:open"].forEach((name) => {
    try { document.dispatchEvent(new CustomEvent(name, { bubbles: true })); } catch { /* ignore */ }
  });
  // click a trigger matching Cartify's trigger_selector ("[data-open-cart]")
  const trigger = hiddenTrigger || document.querySelector("[data-open-cart]");
  let handled = false;
  if (trigger) {
    const ev = new MouseEvent("click", { bubbles: true, cancelable: true, view: window });
    handled = !trigger.dispatchEvent(ev) || ev.defaultPrevented;
  }
  if (!handled && !cartifyPresent()) { window.location.href = url("cart"); return; }
  cartPageUnlessDrawer();
}

/* Cartify's script tag can be on the page without the drawer ever opening (blocked script, app
   outage). The shopper would see "added" and then nothing. So after asking for the drawer, look:
   if no cart drawer is open a moment later, go to the cart page, which always works. */
function drawerIsOpen() {
  return document.documentElement.classList.contains("cartify-drawer-open") ||
    Boolean(document.querySelector('dialog[class*="cartify" i][open], [class*="cartify-drawer" i][aria-hidden="false"]'));
}
let drawerCheck = 0;
function cartPageUnlessDrawer() {
  if (/\/cart\/?$/.test(window.location.pathname)) return; // already on the cart page
  clearTimeout(drawerCheck);
  // look every 300ms for 1.5s; once the drawer has been seen open we are done (closing it quickly must not navigate)
  let tries = 0;
  const look = () => {
    if (drawerIsOpen()) return;
    if (++tries >= 5) { window.location.href = url("cart"); return; }
    drawerCheck = setTimeout(look, 300);
  };
  drawerCheck = setTimeout(look, 300);
}

/* ---------- Add ---------- */
/* BundleUp reads the line property `_BU_main` (= the head's PRODUCT id) to apply
   the 2-head bundle price. Every head line must carry it; the add-on (+3 filters)
   and filter-kit lines must not. */
export const BU_MAIN = "10904722702501";

/**
 * Shared /cart/add.js payload builder (home/collection quick-add, Store.cart.add,
 * and the PDP can import it too):
 * cartLinesFor({ id: "head", variant: "black"|"שחור מט", qty: 2, addon: 3 })
 *   -> [{ id: 51241994158245, quantity: 2, properties: { _BU_main: "10904722702501" } },
 *       { id: 51390781522085, quantity: 2 }]
 * addon: 0 | 3 filters per head (legacy yearPack: true = 3; retired 1 -> 0).
 * cartLinesFor({ id: "filters-3", kit: 6 }) -> [{ id: 51393086521509, quantity: 1 }]
 */
export function cartLinesFor({ id, variant = "", qty = 1, addon, yearPack = false, kit } = {}) {
  const n = Math.max(1, Math.round(Number(qty) || 1));
  if (id === "head") {
    const color = getColor(variant) || getColor(getProduct("head")?.defaultColor || "black");
    const vid = SHOPIFY_IDS.head[color?.id] || SHOPIFY_IDS.head.black;
    const lines = [{ id: vid, quantity: n, properties: { _BU_main: BU_MAIN } }];
    const a = normAddon(addon != null ? addon : yearPack);
    if (a && SHOPIFY_IDS.addon?.[a]) lines.push({ id: SHOPIFY_IDS.addon[a], quantity: n });
    return lines;
  }
  if (id === "filters-3") return [{ id: SHOPIFY_IDS.kit[getKit(kit || 3).n], quantity: n }];
  const vid = SHOPIFY_IDS[id];
  return typeof vid === "number" ? [{ id: vid, quantity: n }] : [];
}
const linesFor = cartLinesFor;

export async function shopifyAdd(input = {}, { open = true } = {}) {
  const items = linesFor(input);
  if (!items.length) { toastFn("המוצר הזה עוד לא זמין לרכישה", { icon: "info" }); return null; }
  try {
    const res = await fetch(url("cart/add.js"), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ items }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.description || data.message || String(res.status));
    await refreshCart();
    document.dispatchEvent(new CustomEvent("cart:refresh", { detail: { source: "store" } }));
    if (open) openShopifyCart();
    return data;
  } catch (err) {
    console.warn("cart/add.js failed", err);
    // never show Shopify's raw message (it can mention stock): owner rule
    toastFn("לא הצלחנו להוסיף לסל. נסו שוב בעוד רגע, או כתבו לנו במייל support.meyli@gmail.com.", { icon: "info" });
    return null;
  }
}

/* ---------- Mount ---------- */
export function mountShopifyCart(toast) {
  toastFn = toast || toastFn;
  // Header cart button -> real link to /cart (fallback if Cartify doesn't intercept)
  document.querySelectorAll("button[data-open-cart]").forEach((btn) => {
    const a = document.createElement("a");
    for (const { name, value } of Array.from(btn.attributes)) {
      if (!["type", "aria-expanded", "aria-controls"].includes(name)) a.setAttribute(name, value);
    }
    a.href = url("cart");
    a.innerHTML = btn.innerHTML;
    btn.replaceWith(a);
  });
  // invisible programmatic trigger for Store.cart.open()
  hiddenTrigger = document.createElement("button");
  hiddenTrigger.type = "button";
  hiddenTrigger.setAttribute("data-open-cart", "");
  hiddenTrigger.setAttribute("data-cart-trigger-proxy", "");
  hiddenTrigger.tabIndex = -1;
  hiddenTrigger.setAttribute("aria-hidden", "true");
  hiddenTrigger.style.cssText = "position:fixed;inline-size:1px;block-size:1px;opacity:0;pointer-events:none;inset-block-start:0;inset-inline-start:0";
  document.body.append(hiddenTrigger);

  let busy = false;
  document.addEventListener("cart:refresh", (e) => {
    if (e.detail && e.detail.source === "store") return; // we just refreshed
    if (busy) return;
    busy = true;
    refreshCart().finally(() => { busy = false; });
  });
  // a click on the header link: if Cartify is on the page it has opened the
  // drawer by now (window listeners run last), so cancel the /cart navigation.
  window.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[data-open-cart]");
    if (a && cartifyPresent()) { e.preventDefault(); cartPageUnlessDrawer(); }
  });
  window.addEventListener("pageshow", () => refreshCart());
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshCart(); });
  refreshCart();
}
