/* ==========================================================================
   layout.js - entry point for site chrome. Owned by: foundation agent.
   Injects header (into [data-site-header]), footer (into [data-site-footer]),
   cart drawer, and exposes window.Store synchronously, before page modules run.

   window.Store = {
     cart: { add({id,variant,qty,addon,kit}), open(), close(), count(), refresh(),
             subtotal(), items(), setQty(id, variant, qty), remove(id, variant), clear() },
     toast(message), formatPrice(n) -> "₪299" / "₪139.50"
   }
   document event "cart:change" -> { detail: { items, count, subtotal } }
   (also fired once on DOMContentLoaded, after page modules have subscribed)

   Split into: layout-util.js, layout-header.js, layout-cart.js, layout-footer.js, layout-chat.js,
   layout-shopify.js (live store: /cart/add.js + /cart.js + Cartify; used when window.Shopify exists).
   ========================================================================== */
import { formatPrice, initWhatsApp } from "./layout-util.js";
import { mountHeader } from "./layout-header.js";
import { mountFooter } from "./layout-footer.js";
import { mountCart, cart, toast, emitInitial } from "./layout-cart.js";
import { mountChat } from "./layout-chat.js";

window.Store = Object.freeze({ cart, toast, formatPrice });

const page = document.body.dataset.page || "";
const headerHost = document.querySelector("[data-site-header]");
const footerHost = document.querySelector("[data-site-footer]");

if (headerHost) mountHeader(headerHost, page);
mountCart();
/* The footer is mounted after the page modules have rendered their content
   (DOMContentLoaded), so content injected by page JS never pushes an already
   painted footer down (layout shift on short pages such as collection). */
const mountLate = () => { if (footerHost) mountFooter(footerHost, toast); mountChat(); initWhatsApp(); };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountLate, { once: true });
else mountLate();

/* Lazy product images fade in over their paper placeholder once loaded
   (base.css hides only lazy .ph__img without .is-loaded, and only after js-ready). */
const markLoaded = (img) => img.classList.add("is-loaded");
document.addEventListener("load", (e) => { if (e.target.classList?.contains("ph__img")) markLoaded(e.target); }, true);
document.addEventListener("error", (e) => { if (e.target.classList?.contains("ph__img")) markLoaded(e.target); }, true);
const sweepImgs = () => document.querySelectorAll("img.ph__img:not(.is-loaded)").forEach((img) => { if (img.complete) markLoaded(img); });
sweepImgs();
document.addEventListener("DOMContentLoaded", sweepImgs, { once: true });

/* placeholders that are wired later in Shopify */
/* Listens on window (after document-level page handlers), so a page module
   that already handled a [data-soon] click (e.preventDefault()) wins and only
   one toast shows. */
window.addEventListener("click", (e) => {
  if (e.target.closest("[data-soon]") && !e.defaultPrevented) {
    e.preventDefault();
    toast("העמוד הזה ייפתח בקרוב", { icon: "info" });
  }
  if (e.target.closest("[data-locale]")) {
    toast("האתר זמין כרגע בעברית ובשקלים", { icon: "globe" });
  }
  const acc = e.target.closest("[data-account]");
  if (acc) {
    e.preventDefault();
    toast("האזור האישי ייפתח בקרוב", { icon: "user" });
  }
});

document.documentElement.classList.add("js-ready");

/* Scroll reveals (home + learn only: only they carry [data-reveal]). One entrance per block, once.
   Anything already on screen is marked .is-in BEFORE html.js-motion hides the rest, so nothing
   that has painted ever disappears. Rects are read in one batch before any class writes. */
(() => {
  const els = [...document.querySelectorAll("[data-reveal]")];
  if (!els.length || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const vh = window.innerHeight;
  const inView = els.map((el) => el.getBoundingClientRect().top < vh);
  els.forEach((el, i) => { if (inView[i]) el.classList.add("is-in"); });
  document.querySelectorAll("[data-reveal-group]").forEach((g) => {
    [...g.querySelectorAll("[data-reveal]")].forEach((el, i) => el.style.setProperty("--d", `${[0, 60, 110, 150][Math.min(i, 3)]}ms`));
  });
  document.documentElement.classList.add("js-motion");
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -10% 0px" });
  els.forEach((el) => { if (!el.classList.contains("is-in")) io.observe(el); });
})();
document.dispatchEvent(new CustomEvent("store:ready"));
// page modules execute after this module; DOMContentLoaded fires after all of them
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", emitInitial, { once: true });
else setTimeout(emitInitial, 0);

import "./popup.js"; // welcome popup (email signup + WELCOME30)
