/* ==========================================================================
   Customer reviews section (heading on white + optional photo carousel + paged
   quote cards). Ported from the MALINVO mlv-reviews section, MEYLI palette.
   CONTENT INTEGRITY: names, texts and ratings are printed exactly as given.
   No "verified" marks, no counts, no aggregate score.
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

const MIN_PHOTOS = 4;
let seq = 0;

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stars = (r, cls = '') => {
  const n = Math.max(0, Math.min(5, Math.round(Number(r) || 0)));
  return n ? `<span class="mrv__stars ${cls}" role="img" aria-label="${n} מתוך 5 כוכבים" style="--n:${n}"></span>` : '';
};
const ICON_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg>';
const ICON_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>';

function photoMarkup(pics) {
  const total = pics.length;
  const cards = pics.map((p, i) => `
      <div class="mrv__card" role="group" aria-roledescription="שקופית" aria-label="${i + 1} מתוך ${total}">
        <button type="button" class="mrv__ph" aria-haspopup="dialog" data-mrv-open="${i}">
          <img class="mrv__img" src="${esc(cdnUrl(p.photo, 480))}"${srcsetAttrs(p.photo, 720, '(min-width: 990px) 20vw, (min-width: 750px) 220px, clamp(200px, 59vw, 260px)')} alt="${esc(p.alt || (p.name ? `תמונה ששיתף/ה ${p.name}` : 'תמונת לקוח'))}" width="720" height="960" loading="lazy" decoding="async">
          <span class="mrv__cap">${stars(p.rating)}${p.name ? `<span class="mrv__name">${esc(p.name)}</span>` : ''}</span>
        </button>
      </div>`).join('');
  return `
    <div class="mrv__photos" role="region" aria-roledescription="קרוסלה" aria-label="תמונות של לקוחות" data-mrv-photos>
      <div class="mrv__rail">
        <button type="button" class="c-arrow mrv__arrow mrv__arrow--prev" aria-label="הקודם" aria-disabled="true" data-mrv-pprev>${ICON_PREV}</button>
        <div class="mrv__track" tabindex="0" data-mrv-ptrack>${cards}
        </div>
        <button type="button" class="c-arrow mrv__arrow mrv__arrow--next" aria-label="הבא" data-mrv-pnext>${ICON_NEXT}</button>
      </div>
    </div>
    <dialog class="mrv__dlg" aria-label="חוות דעת של לקוח" data-mrv-dlg>
      <div class="mrv__dbox">
        <button type="button" class="mrv__dx" aria-label="סגירה" data-mrv-dx><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div class="mrv__dph"><img class="mrv__dimg" alt="" width="720" height="960" decoding="async" data-mrv-dimg></div>
        <div class="mrv__dinfo" data-mrv-dinfo></div>
      </div>
    </dialog>`;
}

function quoteMarkup(quotes) {
  const total = quotes.length;
  const slides = quotes.map((q, i) => `
        <figure class="mrv__q" role="group" aria-roledescription="שקופית" aria-label="${i + 1} מתוך ${total}" data-mrv-slide>
          ${stars(q.rating, 'mrv__qs')}
          <blockquote class="mrv__bq"><p class="mrv__qt" data-mrv-text>${esc(q.text)}</p></blockquote>
          <button type="button" class="mrv__more" aria-expanded="false" hidden data-mrv-more>קראו עוד</button>
          <figcaption class="mrv__qf">${q.name ? `<span class="mrv__qn">${esc(q.name)}</span>` : ''}</figcaption>
        </figure>`).join('');
  return `
    <div class="mrv__quotes" role="region" aria-roledescription="קרוסלה" aria-label="חוות דעת של לקוחות" data-mrv-quotes>
      <div class="mrv__qtrack" tabindex="0" aria-live="polite" data-mrv-qtrack>${slides}
      </div>${total > 1 ? `
      <div class="mrv__ctl">
        <button type="button" class="c-arrow mrv__qa mrv__qa--prev" aria-label="הקודם" aria-disabled="true" data-mrv-qprev>${ICON_PREV}</button>
        <div class="mrv__dots" data-mrv-dots></div>
        <button type="button" class="c-arrow mrv__qa mrv__qa--next" aria-label="הבא" data-mrv-qnext>${ICON_NEXT}</button>
      </div>` : ''}
    </div>`;
}

/**
 * Render the reviews section into `container` (its contents are replaced).
 * opts: { reviews, photos, heading, headingId }
 */
export function renderReviews(container, opts = {}) {
  if (!container || container.__mrv) return;
  container.__mrv = true;
  const { reviews = REVIEWS, photos = PHOTO_REVIEWS, heading = 'מה הלקוחות אומרים', headingId = `mrv-h-${++seq}` } = opts;
  const quotes = reviews.filter((r) => r && r.text);
  const pics = photos.filter((p) => p && p.photo);
  const showPhotos = pics.length >= MIN_PHOTOS;
  if (!quotes.length && !showPhotos) { container.hidden = true; return; }

  container.innerHTML = `
  <div class="mrv" dir="rtl">
    <div class="mrv__head">
      <span class="mrv__stars mrv__stars--head" style="--n:5" aria-hidden="true"></span>
      <h2 class="mrv__h" id="${esc(headingId)}">${esc(heading)}</h2>
    </div>
    <div class="mrv__body">${showPhotos ? photoMarkup(pics) : ''}${quotes.length ? quoteMarkup(quotes) : ''}
    </div>
  </div>`;
  if (container.tagName === 'SECTION' && !container.hasAttribute('aria-labelledby')) container.setAttribute('aria-labelledby', headingId);

  const root = container.querySelector('.mrv');
  root.classList.add('is-js');
  init(root, pics);
}

function init(root, pics) {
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
      const other = b.parentNode.querySelector('button[aria-disabled="false"]:not([data-mrv-dot])');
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

  /* ---- photo carousel + popup ---- */
  const ph = root.querySelector('[data-mrv-photos]');
  if (ph) {
    const tr = ph.querySelector('[data-mrv-ptrack]');
    const pp = ph.querySelector('[data-mrv-pprev]');
    const pn = ph.querySelector('[data-mrv-pnext]');
    const step = () => {
      const c = tr.querySelector('.mrv__card');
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
    tr.querySelectorAll('.mrv__img').forEach((im) => {
      const done = () => im.closest('.mrv__ph').classList.add('is-loaded');
      if (im.complete) done(); else { im.addEventListener('load', done); im.addEventListener('error', done); }
    });

    const dlg = root.querySelector('[data-mrv-dlg]');
    if (dlg && dlg.showModal) {
      const dimg = dlg.querySelector('[data-mrv-dimg]');
      const dinfo = dlg.querySelector('[data-mrv-dinfo]');
      const html = document.documentElement;
      let opener = null, down = null;
      tr.addEventListener('click', (e) => {
        const b = e.target.closest('[data-mrv-open]');
        if (!b || dlg.open) return;
        const p = pics[Number(b.dataset.mrvOpen)];
        if (!p) return;
        opener = b;
        dinfo.innerHTML = `${p.name ? `<p class="mrv__dn">${esc(p.name)}</p>` : ''}${p.rating ? `<div class="mrv__ds">${stars(p.rating)}</div>` : ''}${p.text ? `<p class="mrv__dt">${esc(p.text)}</p>` : ''}`;
        const im = b.querySelector('.mrv__img');
        dimg.alt = im ? im.alt : '';
        dimg.src = p.photoFull || cdnUrl(p.photo, 720);
        if (window.innerWidth > html.clientWidth) html.style.scrollbarGutter = 'stable';
        html.style.overflow = 'hidden';
        dlg.showModal();
      });
      dlg.addEventListener('pointerdown', (e) => { down = e.target; });
      dlg.addEventListener('click', (e) => { if ((e.target === dlg && down === dlg) || e.target.closest('[data-mrv-dx]')) dlg.close(); });
      dlg.addEventListener('close', () => {
        html.style.overflow = ''; html.style.scrollbarGutter = '';
        dimg.removeAttribute('src');
        if (opener) opener.focus({ preventScroll: true });
        opener = null;
      });
    }
  }

  /* ---- quote cards: 3 visible at 990+, 2 at 750+, one card with a peek on phones.
     Arrows and dots move one page (= the cards in view) at a time. ---- */
  const qr = root.querySelector('[data-mrv-quotes]');
  if (qr) {
    const qt = qr.querySelector('[data-mrv-qtrack]');
    const slides = [...qt.querySelectorAll('[data-mrv-slide]')];
    const dotsEl = qr.querySelector('[data-mrv-dots]');
    const qp = qr.querySelector('[data-mrv-qprev]');
    const qn = qr.querySelector('[data-mrv-qnext]');
    const total = slides.length;
    let start = -1, per = 0, cur = -1;
    const gap = () => parseFloat(getComputedStyle(qt).columnGap) || 0;
    const slideW = () => (slides[0] ? slides[0].getBoundingClientRect().width + gap() : qt.clientWidth) || 1;
    const perView = () => Math.max(1, Math.min(total, Math.round((qt.clientWidth + gap()) / slideW())));
    const lastStart = () => Math.max(0, total - perView());
    const first = () => Math.max(0, Math.min(lastStart(), Math.round(pos(qt) / slideW())));
    const pages = () => Math.ceil(total / perView());
    const goStart = (i, instant) => go(qt, Math.max(0, Math.min(lastStart(), i)) * slideW(), instant);
    const qPrev = () => goStart(first() - perView());
    const qNext = () => goStart(first() + perView());
    const collapse = (s) => {
      const b = s.querySelector('[data-mrv-more]');
      s.classList.remove('is-open');
      if (b) { b.setAttribute('aria-expanded', 'false'); b.textContent = 'קראו עוד'; }
    };
    const measure = () => slides.forEach((s) => {
      const p = s.querySelector('[data-mrv-text]'), b = s.querySelector('[data-mrv-more]');
      if (!p || !b || s.classList.contains('is-open')) return;
      b.hidden = p.scrollHeight <= p.clientHeight + 1;
    });
    const buildDots = () => {
      if (!dotsEl) return;
      const n = pages();
      dotsEl.hidden = n < 2;
      dotsEl.innerHTML = Array.from({ length: n }, (_, k) =>
        `<button type="button" class="mrv__dot" aria-label="מעבר לעמוד ${k + 1} מתוך ${n}" data-mrv-dot="${k}"></button>`).join('');
      cur = -1;
    };
    const update = () => {
      const p = perView();
      if (p !== per) { per = p; buildDots(); start = -1; }
      const i = first();
      if (i === start) return;
      start = i;
      slides.forEach((s, n) => {
        const vis = n >= i && n < i + per;
        if (vis) s.removeAttribute('aria-hidden'); else { s.setAttribute('aria-hidden', 'true'); collapse(s); }
        const b = s.querySelector('[data-mrv-more]');
        if (b) b.tabIndex = vis ? 0 : -1;
      });
      const pg = i >= lastStart() ? pages() - 1 : Math.floor(i / per);
      if (pg !== cur && dotsEl) {
        cur = pg;
        dotsEl.querySelectorAll('[data-mrv-dot]').forEach((d, k) => { if (k === pg) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      }
      setOff(qp, i <= 0); setOff(qn, i >= lastStart());
    };
    click(qp, qPrev); click(qn, qNext);
    if (dotsEl) dotsEl.addEventListener('click', (e) => {
      const d = e.target.closest('[data-mrv-dot]');
      if (d) goStart(Number(d.dataset.mrvDot) * perView());
    });
    qt.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mrv-more]');
      if (!b) return;
      const s = b.closest('[data-mrv-slide]');
      if (s.classList.contains('is-open')) collapse(s);
      else { s.classList.add('is-open'); b.setAttribute('aria-expanded', 'true'); b.textContent = 'הצגה מקוצרת'; }
    });
    keys(qr, qt, qPrev, qNext);
    onScroll(qt, update);
    /* keep the same first card after a resize, then re-check which quotes are clamped */
    let rz = 0;
    window.addEventListener('resize', () => {
      clearTimeout(rz);
      rz = setTimeout(() => { goStart(Math.max(start, 0), true); update(); measure(); }, 120);
    });
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }
}
