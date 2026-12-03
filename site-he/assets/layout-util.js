/* ==========================================================================
   Shared UI helpers for layout modules. Owned by: foundation agent.
   Overlay manager: one modal layer at a time, focus trap, Esc, scroll lock,
   returns focus to the opener.
   ========================================================================== */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function esc(str = "") {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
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
