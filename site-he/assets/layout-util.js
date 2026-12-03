/* ==========================================================================
   Shared UI helpers for layout modules. Owned by: foundation agent.
   Overlay manager: one modal layer at a time, focus trap, Esc, scroll lock,
   returns focus to the opener.
   ========================================================================== */

/** true on the live Shopify theme, false in the static demo */
export const isShopify = () => !!window.Shopify;

/* ---------- Contact ----------
   OWNER-TODO: WhatsApp number, international format, digits only (e.g. "9725XXXXXXXX").
   While it is "", every WhatsApp link ([data-wa], hidden in the markup) stays hidden and
   the copy points to email. Set it here once and the links appear on every page. */
export const WHATSAPP = "";
export const SUPPORT_EMAIL = "support.meyli@gmail.com";
export const waUrl = () => (WHATSAPP ? `https://wa.me/${WHATSAPP}` : "");
/** Reveal [data-wa] links once WHATSAPP is set (no-op while it is empty). */
export function initWhatsApp(root = document) {
  if (!WHATSAPP) return;
  root.querySelectorAll("[data-wa]").forEach((a) => { a.href = waUrl(); a.hidden = false; });
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function esc(str = "") {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- Product images ----------
   products.js `image` holds the 4:5 card file of the default color, e.g.
   "assets/img/head-black-card.webp". Other colors / the 1:1 version are
   sibling files: head-white-card.webp, head-black-square.webp. */
export const isImgPath = (s) => /\.(webp|jpe?g|png|avif)$/i.test(String(s || ""));
export function productImgSrc(src, { color = "", square = false } = {}) {
  if (!isImgPath(src)) return "";
  let s = String(src);
  if (color && /-(black|white)-/.test(s)) s = s.replace(/-(black|white)-/, `-${color}-`);
  if (square) s = s.replace("-card.", "-square.");
  return s;
}
/* ---------- Responsive images (Shopify CDN) ----------
   Files on Shopify's CDN (theme assets: //host/cdn/shop/t/N/assets/x.webp, product
   images: cdn.shopify.com/...) accept ?width=N and are then served resized, as AVIF/WebP.
   In the static demo (relative assets/img/ paths) nothing changes. */
export const IMG_WIDTHS = [160, 240, 360, 480, 600, 750, 900, 1080, 1200, 1600];
const onCdn = (s) => /\/cdn\/shop\/|cdn\.shopify\.com\//.test(String(s || ""));
/** URL of src at width w (unchanged when the file is not on the Shopify CDN). */
export function cdnUrl(src, w) {
  let s = String(src || "");
  if (!onCdn(s) || !w) return s;
  s = s.replace(/([?&])width=\d+(&|$)/, (m, a, b) => (b ? a : ""));
  return s + (s.includes("?") ? "&" : "?") + "width=" + w;
}
/** srcset for src at widths up to max (the file's own width); "" off the CDN. */
export function cdnSrcset(src, max = 1600, widths = IMG_WIDTHS) {
  if (!onCdn(src)) return "";
  const ws = widths.filter((w) => w < max * 0.95); // skip near-duplicates of the full width
  ws.push(max);
  return ws.map((w) => `${cdnUrl(src, w)} ${w}w`).join(", ");
}
/** ' srcset="…" sizes="…"' attributes (empty off the CDN). */
export function srcsetAttrs(src, max, sizes) {
  const set = cdnSrcset(src, max);
  return set ? ` srcset="${esc(set)}" sizes="${esc(sizes || "(max-width: 767px) 90vw, 45vw")}"` : "";
}

/** <img> that fills a .ph box (the box keeps ratio and radius). Returns "" when there is no image.
    opts.sizes: the rendered width (e.g. "64px" for menu / cart thumbnails). */
export function phImg(src, alt = "", opts = {}) {
  const s = productImgSrc(src, opts);
  if (!s) return "";
  const [w, h] = /-square\./.test(s) ? [1200, 1200] : [800, 1000];
  const fit = opts.contain ? ' style="object-fit: contain"' : "";
  return `<img class="ph__img" src="${esc(cdnUrl(s, Math.min(w, 900)))}"${srcsetAttrs(s, w, opts.sizes)} alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"${fit}>`;
}

export function formatPrice(n) {
  const num = Math.round((Number(n) || 0) * 100) / 100;
  return "₪" + num.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(num) ? 0 : 2, maximumFractionDigits: 2 });
}

const FOCUSABLE = 'a[href], area[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), summary';

function focusables(root) {
  return $$(FOCUSABLE, root).filter((el) => el.offsetParent !== null || el === document.activeElement);
}

/* ---------- Scroll lock (ref-counted) ---------- */
let locks = 0;
export function lockScroll() {
  locks += 1;
  document.documentElement.classList.add("is-locked");
}
export function unlockScroll() {
  locks = Math.max(0, locks - 1);
  if (!locks) document.documentElement.classList.remove("is-locked");
}

/* ---------- Overlay manager ---------- */
let current = null; // { el, scrim, opener, onClose }

/**
 * openOverlay(el, { scrim, opener, initialFocus, onClose })
 * el gets .is-open, aria-hidden=false and loses `inert`.
 */
export function openOverlay(el, opts = {}) {
  if (current && current.el === el) return;
  if (current) closeOverlay({ restoreFocus: false });
  current = { el, scrim: opts.scrim || null, opener: opts.opener || document.activeElement, onClose: opts.onClose };
  el.inert = false;
  el.removeAttribute("aria-hidden");
  el.classList.add("is-open");
  current.scrim?.classList.add("is-on");
  if (current.opener?.setAttribute && current.opener.hasAttribute("aria-expanded")) current.opener.setAttribute("aria-expanded", "true");
  lockScroll();
  const target = (opts.initialFocus && $(opts.initialFocus, el)) || focusables(el)[0] || el;
  // wait one frame so visibility transition has started (focus needs visible element)
  requestAnimationFrame(() => target.focus({ preventScroll: true }));
}

export function closeOverlay({ restoreFocus = true } = {}) {
  if (!current) return;
  const { el, scrim, opener, onClose } = current;
  current = null;
  el.classList.remove("is-open");
  el.setAttribute("aria-hidden", "true");
  el.inert = true;
  scrim?.classList.remove("is-on");
  if (opener?.hasAttribute?.("aria-expanded")) opener.setAttribute("aria-expanded", "false");
  unlockScroll();
  onClose?.();
  if (restoreFocus && opener && document.contains(opener)) opener.focus({ preventScroll: true });
}

export function currentOverlay() {
  return current?.el || null;
}

document.addEventListener("keydown", (e) => {
  if (!current) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeOverlay();
    return;
  }
  if (e.key === "Tab") {
    const items = focusables(current.el);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !current.el.contains(document.activeElement))) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !current.el.contains(document.activeElement))) {
      e.preventDefault(); first.focus();
    }
  }
});

/** Prepare a hidden overlay element (call once after injecting markup). */
export function initHidden(el) {
  el.setAttribute("aria-hidden", "true");
  el.inert = true;
}
