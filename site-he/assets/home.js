/* ==========================================================================
   Home page behaviour. Owned by: home agent.
   - Offer box: color + number of heads + year pack (+3 filters per head) -> live price,
     picture and a link to the product page with the same choice (?qty&addon&color).
     Prices come from products.js (priceFor), the single source of truth.
   - "Coming soon" notify buttons.
   - Customer reviews (reviews.js).
   ========================================================================== */
import { priceFor, BEST_VALUE, getColor } from './products.js';
import { renderReviews } from './reviews.js';
import { cdnUrl, cdnSrcset } from './layout-util.js';

const fmt = (n) => (window.Store?.formatPrice ? window.Store.formatPrice(n) : `₪${Number(n).toLocaleString('en-US')}`);
const IMG = {
  black: { base: 'assets/img/head-black-square.webp', year: 'assets/img/year-kit-black-square.webp' },
  white: { base: 'assets/img/head-white-square.webp', year: 'assets/img/year-kit-white-square.webp' },
};
const ALT = {
  base: (c) => `ראש המקלחת ב${c}`,
  year: (c) => `ראש המקלחת ב${c} ושלושה פילטרים להחלפה`,
};

/* A price that changed dips and settles (opacity .35 -> 1, 3px -> 0, 200ms): readable at once,
   no display flip, no forced reflow, retargets on rapid clicks (docs/design/03-motion.md 3.7). */
function setPrice(el, text) {
  if (!el || el.textContent === text) return;
  const first = !el.textContent.trim();
  el.textContent = text;
  if (first || !el.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.getAnimations().forEach((a) => a.cancel());
  el.animate([{ opacity: 0.35, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23, 1, .32, 1)' });
}

function initOffer() {
  const box = document.querySelector('[data-offer]');
  if (!box) return;
  const img = document.querySelector('[data-offer-img]');
  const cta = box.querySelector('[data-offer-cta]');
  const total = box.querySelector('[data-offer-total]');
  const colorName = box.querySelector('[data-color-name]');
  const best = box.querySelector('[data-best]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // warm the cache so a swap never shows an empty frame
  // (same srcset/sizes as the <img>, so the browser warms the file it will really use)
  const setSrc = (el, src) => { const set = cdnSrcset(src, 1200); if (set) { el.sizes = img?.sizes || '90vw'; el.srcset = set; } else if (el.hasAttribute('srcset')) el.removeAttribute('srcset'); el.src = cdnUrl(src, 900); };
  const warm = () => Object.values(IMG).forEach((o) => Object.values(o).forEach((src) => setSrc(new Image(), src)));
  box.addEventListener('pointerenter', warm, { once: true });
  box.addEventListener('focusin', warm, { once: true });

  let lastSrc = img?.getAttribute('src')?.split('?')[0]; // the build adds ?width=
  const update = () => {
    const color = box.querySelector('input[name="h-color"]:checked')?.value || 'black';
    const qty = Number(box.querySelector('input[name="h-qty"]:checked')?.value || 1);
    const year = !!box.querySelector('input[name="h-year"]')?.checked;
    const c = getColor(color);
    const { price } = priceFor(qty, year ? 3 : 0);

    if (colorName && c) colorName.textContent = c.title;
    box.querySelectorAll('[data-tier-thumb]').forEach((t) => {
      const c2 = color === 'white' ? 'white' : 'black';
      if ((t.dataset.color || 'black') === c2) return;
      t.dataset.color = c2;
      if (t.hasAttribute('srcset')) t.removeAttribute('srcset');
      t.src = cdnUrl(`assets/img/thumb-head-${c2}.webp`, 120);
    });
    [1, 2, 3].forEach((n) => setPrice(box.querySelector(`[data-price="${n}"]`), fmt(priceFor(n, year ? 3 : 0).price)));
    if (best) best.hidden = !(year && BEST_VALUE.addon === 3);
    setPrice(total, fmt(price));
    if (cta) cta.href = `product.html?id=head&qty=${qty}&addon=${year ? 3 : 0}&color=${color}`;

    const src = IMG[color]?.[year ? 'year' : 'base'];
    if (img && src && src.split('?')[0] !== lastSrc) { // the build adds ?v=<hash>
      lastSrc = src.split('?')[0];
      const swap = () => { setSrc(img, src); img.alt = ALT[year ? 'year' : 'base'](c?.title || ''); };
      if (reduced.matches) { swap(); return; }
      img.classList.add('is-swapping');
      const pre = new Image();
      setSrc(pre, src);
      const done = () => { swap(); requestAnimationFrame(() => img.classList.remove('is-swapping')); };
      (pre.decode ? pre.decode() : Promise.resolve()).then(done, done);
    }
  };
  box.addEventListener('change', update);
  update();
}

function initSoon() {
  document.querySelectorAll('[data-notify]').forEach((btn) => btn.addEventListener('click', () => {
    if (window.Store?.toast) window.Store.toast('תודה, נעדכן אתכם כשהמוצר יהיה זמין.');
    btn.textContent = 'נעדכן אתכם';
    btn.disabled = true;
  }));
}

initOffer();
initSoon();
renderReviews(document.querySelector('[data-reviews]'));
