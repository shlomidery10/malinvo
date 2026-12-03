/* A/B test (ended): icon on the add-to-cart buttons (product page main + floating button).
   A = control (text only), B = cart emoji before the label (was). Each visitor keeps one variant (localStorage).
   The variant is written to the cart as the hidden attribute `_ab_cta` (underscore = not shown at
   checkout), so every order records which version the buyer saw: Admin → order → Additional details.
   Test ENDED (owner, 2026-12-03): FORCE = 'B'. The emoji is gone; product.css draws a line bag icon
   on the add-to-cart buttons for everyone. The _ab_cta cart tag keeps running (always "B"). */
const KEY = 'meyli_ab_cta';
const FORCE = 'B'; // test ended: B (cart icon) for everyone; the CSS bag icon now shows for all visitors

export function abVariant() {
  if (FORCE) return FORCE;
  let v = null;
  try { v = localStorage.getItem(KEY); } catch (_) { /* private mode */ }
  if (v !== 'A' && v !== 'B') {
    v = Math.random() < 0.5 ? 'A' : 'B';
    try { localStorage.setItem(KEY, v); } catch (_) { /* ignore */ }
  }
  return v;
}

const variant = abVariant();
document.documentElement.dataset.abCta = variant;

/* Tag the cart after every successful add-to-cart, from any button or app (only on the real store).
   We watch fetch() for /cart/add responses instead of button clicks, so home/collection/BundleUp/Cartify
   adds are covered too. The update is idempotent, so re-sending is harmless. */
const onShopify = !!(window.Shopify && window.Shopify.shop);
if (onShopify && typeof window.fetch === 'function' && !window.__abCtaFetch) {
  window.__abCtaFetch = true;
  const origFetch = window.fetch.bind(window);
  let pending = 0;
  const tag = () => {
    clearTimeout(pending);
    pending = setTimeout(() => {
      origFetch('/cart/update.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ attributes: { _ab_cta: variant } }),
      }).catch(() => { /* non-critical */ });
    }, 400);
  };
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    const p = origFetch(input, init);
    if (/\/cart\/add(\.js)?(\?|$)/.test(url)) p.then((r) => { if (r && r.ok) tag(); }).catch(() => {});
    return p;
  };
}
