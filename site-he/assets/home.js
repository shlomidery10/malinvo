/* ==========================================================================
   Home page behaviour (BRIEF v2). Owned by: home agent.
   Hero crossfade, bestseller cards from products.js, video placeholder
   controls, press quote marquee (centre item emphasised). RTL aware.
   ========================================================================== */
import { getProduct } from './products.js';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const isRTL = () => document.documentElement.dir !== 'ltr';
const price = (n) => (window.Store?.formatPrice ? window.Store.formatPrice(n) : `₪${Number.isInteger(n) ? n : n.toFixed(2)}`);
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Hero: autoplay crossfade ---------- */
function initHero() {
  const card = document.querySelector('[data-hero]');
  if (!card) return;
  const slides = [...card.querySelectorAll('.h-hero__slide')];
  const dots = [...card.querySelectorAll('.h-hero__dot')];
  const DELAY = 6500;
  let index = 0, timer = 0, paused = false;

  const go = (i) => {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, n) => {
      const on = n === index;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', String(!on));
      s.querySelectorAll('a, button').forEach((el) => { el.tabIndex = on ? 0 : -1; });
    });
    dots.forEach((d, n) => {
      d.classList.toggle('is-active', n === index);
      d.setAttribute('aria-selected', String(n === index));
    });
    schedule();
  };
  const schedule = () => {
    clearTimeout(timer);
    if (!reduced.matches && !paused && slides.length > 1) timer = setTimeout(() => go(index + 1), DELAY);
  };
  const pause = (p) => { paused = p; p ? clearTimeout(timer) : schedule(); };

  dots.forEach((d, n) => d.addEventListener('click', () => go(n)));
  card.addEventListener('mouseenter', () => pause(true));
  card.addEventListener('mouseleave', () => pause(false));
  card.addEventListener('focusin', () => pause(true));
  card.addEventListener('focusout', (e) => { if (!card.contains(e.relatedTarget)) pause(false); });
  document.addEventListener('visibilitychange', () => pause(document.hidden));

  // Swipe: in RTL a swipe toward the left shows the next slide
  let x0 = null;
  card.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  card.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(index + ((dx < 0) === isRTL() ? 1 : -1));
  });
  card.addEventListener('pointercancel', () => { x0 = null; });

  go(0);
}

/* ---------- Bestsellers from products.js ----------
   v3 offer: only `head` is purchasable; the rest are "coming soon".
   OFFER is a local fallback until products.js carries the v3 fields. */
const OFFER = {
  head: { price: 349, badge: 'רב מכר', soon: false },
};

function renderBestsellers() {
  const grid = document.querySelector('[data-bestsellers]');
  if (!grid) return;
  const ids = (grid.dataset.ids || '').split(',').map((s) => s.trim()).filter(Boolean);
  grid.innerHTML = ids.map(getProduct).filter(Boolean).map((p) => {
    const o = OFFER[p.id] || {};
    const soon = p.id in OFFER ? !!o.soon : true;
    const name = p.titleHtml || esc(p.title);
    const label = soon ? 'בקרוב' : (o.badge ?? p.badge);
    const badge = label ? `<span class="h-card__badge">${esc(label)}</span>` : '';
    const media = `
        <div class="h-card__media">
          ${badge}
          <div class="ph" role="img" aria-label="${esc(p.image || p.title)}"><span>תמונה: ${esc(p.image || p.title)}</span></div>
        </div>
        <h3 class="h-card__name">${name}</h3>
        <p class="h-card__sub">${esc(p.subtitle || '')}</p>`;
    if (soon) {
      return `
      <div class="h-card h-card--soon" data-id="${esc(p.id)}">${media}
        <button class="h-card__btn h-card__btn--soon" type="button" data-notify>עדכנו אותי</button>
      </div>`;
    }
    return `
      <a class="h-card" href="${esc(p.url || `product.html?id=${p.id}`)}">${media}
        <span class="h-card__btn">לקנייה - <bdi>${price(o.price ?? p.price)}</bdi></span>
      </a>`;
  }).join('');

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-notify]');
    if (!btn) return;
    const msg = 'תודה! נעדכן אתכם כשהמוצר יהיה זמין.';
    if (window.Store?.toast) window.Store.toast(msg);
    btn.textContent = 'נעדכן אתכם';
    btn.disabled = true;
  });
}

/* ---------- Video placeholders: play/pause + mute toggles (UI only) ---------- */
function initVideos() {
  document.querySelectorAll('[data-video]').forEach((v) => {
    const play = v.querySelector('[data-video-play]');
    const mute = v.querySelector('[data-video-mute]');
    play?.addEventListener('click', () => {
      const playing = play.getAttribute('aria-pressed') !== 'true';
      play.setAttribute('aria-pressed', String(playing));
      play.setAttribute('aria-label', playing ? 'השהיית הסרטון' : 'הפעלת הסרטון');
    });
    mute?.addEventListener('click', () => {
      const muted = mute.getAttribute('aria-pressed') !== 'true';
      mute.setAttribute('aria-pressed', String(muted));
      mute.setAttribute('aria-label', muted ? 'הפעלת קול' : 'השתקה');
    });
  });
}

/* ---------- Press quotes: endless marquee, centre item emphasised ---------- */
function initPress() {
  const track = document.querySelector('[data-press]');
  if (!track) return;
  const originals = [...track.children];
  const n = originals.length;
  if (n < 2) return;
  // three copies so there is always content on both sides of the centre
  const before = originals.map((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); return c; });
  const after = originals.map((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); return c; });
  track.prepend(...before);
  track.append(...after);
  const items = [...track.children];
  let index = n + Math.floor(n / 2);
  let timer = 0;

  const place = (jump = false) => {
    const vp = track.parentElement.getBoundingClientRect();
    const it = items[index];
    track.classList.toggle('is-jump', jump);
    // distance from the item centre to the viewport centre, measured without the current transform
    const cur = new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
    const r = it.getBoundingClientRect();
    const delta = (vp.left + vp.width / 2) - (r.left + r.width / 2);
    track.style.transform = `translateX(${cur + delta}px)`;
    items.forEach((el, i) => el.classList.toggle('is-active', i === index));
    if (jump) { void track.offsetWidth; track.classList.remove('is-jump'); }
  };

  const step = () => {
    index += 1; // next quote enters from the inline-end side (left in RTL)
    place();
    if (index >= 2 * n) {
      setTimeout(() => { index -= n; place(true); }, 950);
    }
  };
  const start = () => { stop(); if (!reduced.matches) timer = setInterval(step, 3800); };
  const stop = () => clearInterval(timer);

  place(true);
  start();
  track.addEventListener('mouseenter', stop);
  track.addEventListener('mouseleave', start);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  let rz = 0;
  window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => place(true)); });
}

initHero();
renderBestsellers();
initVideos();
initPress();
