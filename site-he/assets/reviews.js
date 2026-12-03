/* ==========================================================================
   Customer reviews section. Two layouts, one data set:
   - "carousel" (home): a colored band with the heading, a rounded photo
     carousel, then one large quote at a time.
   - "grid" (product page, host has data-reviews-layout="grid"): a heading bar,
     a masonry of white review cards (photo cards show the photo on top) and an
     "עוד ביקורות" button.
   CONTENT INTEGRITY: names, texts, ratings and photos are printed exactly as given.
   No "verified" marks. No count and no average until REVIEW_SUMMARY is set.
   Data source: docs/content/reviews-real.json (copied verbatim).
   ========================================================================== */

/* Real customer reviews, verbatim. Order: the ones that answer a worry come first
   (stream, install, filter change, looks), then repeat purchase, then general thanks. */
import { cdnUrl, srcsetAttrs } from "./layout-util.js";

export const REVIEWS = [
  {"name": "איתי כ׳", "rating": 5, "text": "יש לי ילדים קטנים ורציתי שיהיה לנו פילטר במקלחת. בינתיים ממש מרוצים, גם הזרם מעולה."},
  {"name": "תמר א׳", "rating": 5, "text": "התקנתי לבד בלי שום בעיה. באמת עניין של דקה."},
  {"name": "מאיה ר׳", "rating": 5, "text": "החלפתי עכשיו פילטר בפעם הראשונה אחרי שלושה חודשים. ממש פשוט, לא צריך להחליף את כל הראש שזה נחמד."},
  {"name": "מיכל א׳", "rating": 5, "text": "נראה אפילו יותר טוב מבתמונות. השחור ממש יפה באמבטיה שלנו"},
  {"name": "מעיין ש׳", "rating": 5, "text": "אהבנו את הראשון אז הזמנתי עוד אחד להורים שלי :)"},
  {"name": "בר ב'", "rating": 5, "text": "ממליץ בחום, קנייה חשובה וטובה לשמירה על העור"},
  {"name": "יעל י'", "rating": 5, "text": "ליאנה ולצוות מיילי, תודה רבה! כיף לראות אנשים שבאמת אכפת להם מהמוצר שהם מוכרים. מאחלת לכם המון הצלחה ❤️"},
  {"name": "שירה פ׳", "rating": 5, "text": "שווה לגמרי"},
  {"name": "תומר א׳", "rating": 5, "text": "אחלה מוצר"}
];

/* Customer photos: { name, photo, text?, rating?, alt? }. The photo row shows only
   when there are at least 4 entries. Real customer photos only, never generated. */
// Owner confirmed (2026-12-03) these are real photos sent by these customers. The 3 AI-generated
// images from the old site (איתי כ׳, דניאל מ׳, שירה פ׳) are deliberately NOT included.
export const PHOTO_REVIEWS = [
  { name: 'נועה ל׳', photo: 'assets/img/review-photo-noa.webp', rating: 5 },
  { name: 'מיכל א׳', photo: 'assets/img/review-photo-michal.webp', rating: 5 },
  { name: 'יעל י', photo: 'assets/img/review-photo-yael.webp', rating: 5 },
  { name: 'אור ב׳', photo: 'assets/img/review-photo-or.webp', rating: 5 },
  { name: 'רועי ב׳', photo: 'assets/img/review-photo-roi.webp', rating: 5 },
  { name: 'מאיה ר׳', photo: 'assets/img/review-photo-maya.webp', rating: 5 },
  { name: 'תמר א׳', photo: 'assets/img/review-photo-tamar.webp', rating: 5 },
];

/* Review summary (average + count) for the heading. DISABLED ON PURPOSE.
   Pending the owner's decision about the review photos, no number is shown.
   While this is null the section renders no average and no count anywhere.
   To enable later: { average: 4.9, count: 23 } (real figures only). */
export const REVIEW_SUMMARY = null;

const MIN_PHOTOS = 4;
const GRID_FIRST = 8;        /* cards shown before "עוד ביקורות" (2+ columns) */
const GRID_FIRST_ONE = 4;    /* the same on a one-column phone layout */
const GRID_MIN_COL = 240;    /* narrowest masonry column */
let seq = 0;

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stars = (r, cls = '') => {
  const n = Math.max(0, Math.min(5, Math.round(Number(r) || 0)));
  return n ? `<span class="rv__stars ${cls}" role="img" aria-label="${n} מתוך 5 כוכבים" style="--n:${n}"></span>` : '';
};
const summary = () => {
  const s = REVIEW_SUMMARY;
  if (!s || !(Number(s.count) > 0) || !Number.isFinite(Number(s.average))) return null;
  return { avg: Number(s.average).toFixed(1), count: Math.round(Number(s.count)) };
};
const ICON_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5l7 7-7 7"/></svg>';
const ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5l-7 7 7 7"/></svg>';
const photoAlt = (p) => p.alt || (p.name ? `תמונה ששיתף/ה ${p.name}` : 'תמונת לקוח');

const dialogMarkup = () => `
    <dialog class="rv__dlg" aria-label="חוות דעת של לקוח" data-rv-dlg>
      <div class="rv__dbox">
        <button type="button" class="rv__dx" aria-label="סגירה" data-rv-dx><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div class="rv__dph"><img class="rv__dimg" alt="" width="720" height="960" decoding="async" data-rv-dimg></div>
        <div class="rv__dinfo" data-rv-dinfo></div>
      </div>
    </dialog>`;

/* ---------------- carousel layout (home) ---------------- */

function photoRail(pics) {
  const total = pics.length;
  const cards = pics.map((p, i) => `
      <div class="rv__pcard" role="group" aria-roledescription="שקופית" aria-label="${i + 1} מתוך ${total}">
        <button type="button" class="rv__ph" aria-haspopup="dialog" data-rv-open="${i}">
          <img class="rv__img" src="${esc(cdnUrl(p.photo, 480))}"${srcsetAttrs(p.photo, 720, '(min-width: 1140px) 213px, (min-width: 750px) 19vw, clamp(200px, 59vw, 260px)')} alt="${esc(photoAlt(p))}" width="720" height="960" loading="lazy" decoding="async">
          <span class="rv__cap">${p.name ? `<span class="rv__name">${esc(p.name)}</span>` : ''}${stars(p.rating, 'rv__stars--cap')}</span>
        </button>
      </div>`).join('');
  return `
    <div class="rv__photos" role="region" aria-roledescription="קרוסלה" aria-label="תמונות של לקוחות" data-rv-photos>
      <div class="rv__rail">
        <button type="button" class="rv__parrow rv__parrow--prev" aria-label="הקודם" aria-disabled="true" data-rv-pprev>${ICON_PREV}</button>
        <div class="rv__track" tabindex="0" data-rv-ptrack>${cards}
        </div>
        <button type="button" class="rv__parrow rv__parrow--next" aria-label="הבא" data-rv-pnext>${ICON_NEXT}</button>
      </div>
    </div>`;
}

function quoteRail(quotes) {
  const total = quotes.length;
  const slides = quotes.map((q, i) => `
        <figure class="rv__q" role="group" aria-roledescription="שקופית" aria-label="${i + 1} מתוך ${total}" data-rv-slide>
          <blockquote class="rv__bq"><p class="rv__qt">${esc(q.text)}</p></blockquote>
          <figcaption class="rv__qf">${stars(q.rating, 'rv__stars--q')}${q.name ? `<span class="rv__qn">${esc(q.name)}</span>` : ''}</figcaption>
        </figure>`).join('');
  return `
    <div class="rv__quotes" role="region" aria-roledescription="קרוסלה" aria-label="חוות דעת של לקוחות" data-rv-quotes>
      <div class="rv__qwrap">${total > 1 ? `
        <button type="button" class="rv__qa rv__qa--prev" aria-label="הקודם" aria-disabled="true" data-rv-qprev>${ICON_PREV}</button>` : ''}
        <div class="rv__qtrack" tabindex="0" aria-live="polite" data-rv-qtrack>${slides}
        </div>${total > 1 ? `
        <button type="button" class="rv__qa rv__qa--next" aria-label="הבא" data-rv-qnext>${ICON_NEXT}</button>` : ''}
      </div>${total > 1 ? `
      <div class="rv__dots" data-rv-dots></div>` : ''}
    </div>`;
}

function carouselMarkup({ quotes, pics, showPhotos, heading, headingId }) {
  const s = summary();
  return `
  <div class="rv rv--carousel" dir="rtl">
    <div class="rv__band">
      <span class="rv__stars rv__stars--band" style="--n:5" aria-hidden="true"></span>
      <h2 class="rv__h" id="${esc(headingId)}">${esc(heading)}</h2>${s ? `
      <p class="rv__sum">(<bdi>${s.count}</bdi> ביקורות · <bdi>${s.avg}</bdi> מתוך 5)</p>` : ''}
    </div>${showPhotos ? photoRail(pics) : ''}${quotes.length ? quoteRail(quotes) : ''}${showPhotos ? dialogMarkup() : ''}
  </div>`;
}

/* ---------------- grid layout (product page) ---------------- */

/* Spread the photo cards evenly between the text cards, keeping each list's order. */
function interleave(quotes, pics) {
  const items = [];
  const nq = quotes.length, np = pics.length;
  let qi = 0, pi = 0;
  while (qi < nq || pi < np) {
    if (qi < nq && (pi >= np || qi * np <= pi * nq)) items.push({ type: 'q', d: quotes[qi++] });
    else items.push({ type: 'p', d: pics[pi], i: pi++ });
  }
  return items;
}

function gridCard(it) {
  const d = it.d;
  const name = d.name ? `<p class="rv__cn">${esc(d.name)}</p>` : '';
  if (it.type === 'p') {
    return `
      <article class="rv__card rv__card--photo">
        <button type="button" class="rv__cimg" aria-haspopup="dialog" aria-label="הגדלת ${esc(photoAlt(d))}" data-rv-open="${it.i}">
          <img class="rv__img" src="${esc(cdnUrl(d.photo, 480))}"${srcsetAttrs(d.photo, 720, '(min-width: 1140px) 256px, (min-width: 600px) 45vw, 92vw')} alt="${esc(photoAlt(d))}" width="720" height="960" loading="lazy" decoding="async">
        </button>
        <div class="rv__cbody">${name}${stars(d.rating, 'rv__stars--card')}${d.text ? `<p class="rv__ct">${esc(d.text)}</p>` : ''}</div>
      </article>`;
  }
  return `
      <article class="rv__card">
        <div class="rv__cbody">${name}${stars(d.rating, 'rv__stars--card')}<p class="rv__ct">${esc(d.text)}</p></div>
      </article>`;
}

function gridMarkup({ items, pics, heading, headingId }) {
  const s = summary();
  return `
  <div class="rv rv--grid" dir="rtl">
    <div class="rv__bar">
      <h2 class="rv__gh" id="${esc(headingId)}">${esc(heading)}</h2>${s ? `
      <p class="rv__gsum"><span class="rv__stars rv__stars--sum" style="--n:${Math.round(Number(s.avg))}" aria-hidden="true"></span><span><bdi>${s.count}</bdi> ביקורות · <bdi>${s.avg}</bdi> מתוך 5</span></p>` : ''}
    </div>
    <div class="rv__grid" data-rv-grid></div>
    <template data-rv-cards>${items.map(gridCard).join('')}</template>
    <div class="rv__morewrap" hidden data-rv-morewrap><button type="button" class="rv__loadmore" data-rv-loadmore>עוד ביקורות</button></div>${pics.length ? dialogMarkup() : ''}
  </div>`;
}

/**
 * Render the reviews section into `container` (its contents are replaced).
 * opts: { reviews, photos, heading, headingId, layout: 'carousel' | 'grid' }
 * The layout can also come from the host: data-reviews-layout="grid".
 */
export function renderReviews(container, opts = {}) {
  if (!container || container.__rv) return;
  container.__rv = true;
  const {
    reviews = REVIEWS, photos = PHOTO_REVIEWS, heading = 'מה הלקוחות אומרים', headingId = `rv-h-${++seq}`,
    layout = container.dataset.reviewsLayout === 'grid' ? 'grid' : 'carousel',
  } = opts;
  const quotes = reviews.filter((r) => r && r.text);
  const pics = photos.filter((p) => p && p.photo);
  const showPhotos = pics.length >= MIN_PHOTOS;
  if (!quotes.length && !showPhotos) { container.hidden = true; return; }

  const usePics = showPhotos ? pics : [];
  container.innerHTML = layout === 'grid'
    ? gridMarkup({ items: interleave(quotes, usePics), pics: usePics, heading, headingId })
    : carouselMarkup({ quotes, pics, showPhotos, heading, headingId });
  if (container.tagName === 'SECTION' && !container.hasAttribute('aria-labelledby')) container.setAttribute('aria-labelledby', headingId);

  const root = container.querySelector('.rv');
  root.classList.add('is-js');
  const ctx = helpers(root);
  if (layout === 'grid') initGrid(root, ctx);
  else { initPhotos(root, ctx); initQuotes(root, ctx); }
  initDialog(root, usePics);
}

function helpers(root) {
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sign = getComputedStyle(root).direction === 'rtl' ? -1 : 1;
  const pos = (t) => Math.abs(t.scrollLeft);
  const max = (t) => Math.max(0, t.scrollWidth - t.clientWidth);
  const go = (t, x, instant) => t.scrollTo({ left: sign * Math.max(0, Math.min(x, max(t))), behavior: instant || rm.matches ? 'auto' : 'smooth' });
  const onScroll = (t, fn) => {
    let q = 0;
    const run = () => { if (!q) q = requestAnimationFrame(() => { q = 0; fn(); }); };
    t.addEventListener('scroll', run, { passive: true });
    window.addEventListener('resize', run);
    fn();
  };
  const setOff = (b, v) => {
    if (!b) return;
    if (v && document.activeElement === b) {
      const other = b.parentNode.querySelector(`button[aria-disabled="false"]:not([data-rv-dot])`);
      if (other && other !== b) other.focus({ preventScroll: true });
    }
    b.setAttribute('aria-disabled', v ? 'true' : 'false');
  };
  /* RTL: ArrowLeft = next, ArrowRight = previous */
  const keys = (el, t, prev, next) => el.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'Home') { e.preventDefault(); go(t, 0); }
    else if (k === 'End') { e.preventDefault(); go(t, max(t)); }
    else if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); ((k === 'ArrowLeft') === (sign < 0) ? next : prev)(); }
  });
  const click = (b, fn) => b && b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') !== 'true') fn(); });
  return { pos, max, go, onScroll, setOff, keys, click };
}

function markLoaded(scope) {
  scope.querySelectorAll('.rv__img').forEach((im) => {
    const box = im.parentElement;
    const done = () => box.classList.add('is-loaded');
    if (im.complete && im.naturalWidth) done(); else { im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); }
  });
}

/* ---- photo carousel: one page (= the cards in view) per arrow press ---- */
function initPhotos(root, { pos, max, go, onScroll, setOff, keys, click }) {
  const ph = root.querySelector('[data-rv-photos]');
  if (!ph) return;
  const tr = ph.querySelector('[data-rv-ptrack]');
  const pp = ph.querySelector('[data-rv-pprev]');
  const pn = ph.querySelector('[data-rv-pnext]');
  const step = () => {
    const c = tr.querySelector('.rv__pcard');
    if (!c) return tr.clientWidth;
    const w = c.getBoundingClientRect().width + (parseFloat(getComputedStyle(tr).columnGap) || 0);
    return Math.max(1, Math.floor((tr.clientWidth + 1) / w)) * w;
  };
  const pPrev = () => go(tr, pos(tr) - step());
  const pNext = () => go(tr, pos(tr) + step());
  click(pp, pPrev); click(pn, pNext);
  keys(tr, tr, pPrev, pNext);
  onScroll(tr, () => {
    const m = max(tr), p = pos(tr);
    pp.parentNode.classList.toggle('is-scrollable', m > 1);
    setOff(pp, p < 2); setOff(pn, p > m - 2);
  });
  markLoaded(tr);
}

/* ---- one large quote at a time: side arrows on wider screens, dots on phones ---- */
function initQuotes(root, { pos, go, onScroll, setOff, keys, click }) {
  const qr = root.querySelector('[data-rv-quotes]');
  if (!qr) return;
  const qt = qr.querySelector('[data-rv-qtrack]');
  const slides = [...qt.querySelectorAll('[data-rv-slide]')];
  const dotsEl = qr.querySelector('[data-rv-dots]');
  const qp = qr.querySelector('[data-rv-qprev]');
  const qn = qr.querySelector('[data-rv-qnext]');
  const total = slides.length;
  let cur = -1;
  const w = () => qt.clientWidth || 1;
  const index = () => Math.max(0, Math.min(total - 1, Math.round(pos(qt) / w())));
  const goTo = (i, instant) => go(qt, Math.max(0, Math.min(total - 1, i)) * w(), instant);
  if (dotsEl) dotsEl.innerHTML = slides.map((_, k) =>
    `<button type="button" class="rv__dot" aria-label="מעבר לחוות דעת ${k + 1} מתוך ${total}" data-rv-dot="${k}"></button>`).join('');
  const update = () => {
    const i = index();
    if (i === cur) return;
    cur = i;
    slides.forEach((s, n) => { if (n === i) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
    if (dotsEl) dotsEl.querySelectorAll('[data-rv-dot]').forEach((d, k) => { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    setOff(qp, i <= 0); setOff(qn, i >= total - 1);
  };
  click(qp, () => goTo(index() - 1)); click(qn, () => goTo(index() + 1));
  if (dotsEl) dotsEl.addEventListener('click', (e) => {
    const d = e.target.closest('[data-rv-dot]');
    if (d) goTo(Number(d.dataset.rvDot));
  });
  keys(qr, qt, () => goTo(index() - 1), () => goTo(index() + 1));
  onScroll(qt, update);
  /* keep the same quote in view after a resize */
  let rz = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    const keep = cur;
    rz = setTimeout(() => { goTo(Math.max(keep, 0), true); cur = -1; update(); }, 120);
  });
}

/* ---- masonry grid: each card goes into the shortest column; "עוד ביקורות" adds
   the rest without moving the cards already placed. ---- */
function initGrid(root) {
  const grid = root.querySelector('[data-rv-grid]');
  const tpl = root.querySelector('[data-rv-cards]');
  const moreWrap = root.querySelector('[data-rv-morewrap]');
  const more = root.querySelector('[data-rv-loadmore]');
  const cards = [...tpl.content.children];
  tpl.remove();
  let cols = [], ncol = 0, shown = 0;
  const colCount = () => {
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    return Math.max(1, Math.min(4, Math.floor((grid.clientWidth + gap) / (GRID_MIN_COL + gap))));
  };
  const place = (list) => list.forEach((c) => {
    let best = cols[0];
    for (const col of cols) if (col.offsetHeight < best.offsetHeight - 1) best = col;
    best.appendChild(c);
  });
  const layout = () => {
    const n = colCount();
    if (n === ncol) return;
    ncol = n;
    shown = Math.max(shown, Math.min(cards.length, n > 1 ? GRID_FIRST : GRID_FIRST_ONE));
    grid.style.setProperty('--rv-cols', n);
    grid.replaceChildren();
    cols = Array.from({ length: n }, () => { const d = document.createElement('div'); d.className = 'rv__col'; return d; });
    grid.append(...cols);
    place(cards.slice(0, shown));
    moreWrap.hidden = shown >= cards.length;
  };
  layout();
  cards.forEach(markLoaded);
  more.addEventListener('click', () => {
    const next = cards.slice(shown);
    shown = cards.length;
    place(next);
    moreWrap.hidden = true;
    const first = next[0] && (next[0].querySelector('button') || next[0]);
    if (first) {
      if (!first.matches('button')) first.tabIndex = -1;
      first.focus({ preventScroll: true });
    }
  });
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
}

/* ---- photo popup (shared by both layouts) ---- */
function initDialog(root, pics) {
  const dlg = root.querySelector('[data-rv-dlg]');
  if (!dlg || !dlg.showModal) return;
  const dimg = dlg.querySelector('[data-rv-dimg]');
  const dinfo = dlg.querySelector('[data-rv-dinfo]');
  const html = document.documentElement;
  let opener = null, down = null;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rv-open]');
    if (!b || dlg.open) return;
    const p = pics[Number(b.dataset.rvOpen)];
    if (!p) return;
    opener = b;
    dinfo.innerHTML = `${p.name ? `<p class="rv__dn">${esc(p.name)}</p>` : ''}${p.rating ? `<div class="rv__ds">${stars(p.rating, 'rv__stars--card')}</div>` : ''}${p.text ? `<p class="rv__dt">${esc(p.text)}</p>` : ''}`;
    const im = b.querySelector('.rv__img');
    dimg.alt = im ? im.alt : '';
    dimg.src = p.photoFull || cdnUrl(p.photo, 720);
    if (window.innerWidth > html.clientWidth) html.style.scrollbarGutter = 'stable';
    html.style.overflow = 'hidden';
    dlg.showModal();
  });
  dlg.addEventListener('pointerdown', (e) => { down = e.target; });
  dlg.addEventListener('click', (e) => { if ((e.target === dlg && down === dlg) || e.target.closest('[data-rv-dx]')) dlg.close(); });
  dlg.addEventListener('close', () => {
    html.style.overflow = ''; html.style.scrollbarGutter = '';
    dimg.removeAttribute('src');
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  });
}
