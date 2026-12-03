/* ==========================================================================
   layout.js - entry point for site chrome. Owned by: foundation agent.
   Injects header (into [data-site-header]), footer (into [data-site-footer]),
   cart drawer, and exposes window.Store synchronously, before page modules run.

   window.Store = {
     cart: { add({id,title,variant,price,qty,image,plan}), open(), close(), count(),
             subtotal(), items(), setQty(id, variant, qty), remove(id, variant), clear() },
     toast(message), formatPrice(n) -> "₪299" / "₪139.50"
   }
   document event "cart:change" -> { detail: { items, count, subtotal } }
   (also fired once on DOMContentLoaded, after page modules have subscribed)

   Split into: layout-util.js, layout-header.js, layout-cart.js, layout-footer.js, layout-chat.js.
   ========================================================================== */
import { formatPrice } from "./layout-util.js";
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
if (footerHost) mountFooter(footerHost, toast);
mountChat();

/* placeholders that are wired later in Shopify */
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-soon]")) {
    e.preventDefault();
    toast("הקישור יתווסף בקרוב", { icon: "info" });
  }
  if (e.target.closest("[data-locale]")) {
    toast("בחירת שפה ומטבע תחובר בשלב Shopify", { icon: "globe" });
  }
  const acc = e.target.closest("[data-account]");
  if (acc) {
    e.preventDefault();
    toast("האזור האישי יחובר בשלב Shopify", { icon: "user" });
  }
});

document.documentElement.classList.add("js-ready");
document.dispatchEvent(new CustomEvent("store:ready"));
// page modules execute after this module; DOMContentLoaded fires after all of them
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", emitInitial, { once: true });
else setTimeout(emitInitial, 0);
