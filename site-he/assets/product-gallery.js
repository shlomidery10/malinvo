/* PDP gallery - square scroll-snap slider with a thumbnail strip below; round arrows over the
   photo on desktop. RTL aware. Owned by: product agent. */

import { cdnUrl, cdnSrcset } from './layout-util.js';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Rendered slide width: the full phone width minus gutters (product.css), the gallery column on desktop. */
const SIZES = '(max-width: 959px) 92vw, min(633px, 52vw)';
const escA = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const VIEWS = ['מבט מלא', 'מבט מהצד', 'מה קורה בתוך הידית', 'טבלת השוואה', 'הידית והפילטר', 'הזרם במקלחת', 'במקלחת'];
/* Owner, 2026-12-04: the shower-head photos are being reshot per color. Until then the head shows
   7 placeholder frames per color (dark for black, light for white) with the color name inside.
   Set HEAD_PHOTOS = true to bring the real photo sets below back. */
const HEAD_PHOTOS = true;

/* Real photo sets: [file in assets/img (without .webp), view label, size]. Views without a photo are skipped.
   Owner-approved gallery, 2026-12-06 (research/pdp-rebuild/images/approved/).
   Slot 2: real footage of the head running (owner's own video, black only). An entry with
   { video: true } plays assets/img/<file>.mp4 muted on loop, with <file>.webp as poster and thumb. */
const WATER = { black: ['pdp-water-black', 'הזרם מכל הטבעת', 1080, { video: true }] };
/* Temporary home (owner, 2026-12-06): moves to the install section once it is built. */
const INSTALL = { black: ['pdp-install-black', 'התקנה: מסובבים את הישן, מבריגים את החדש', 1080, { video: true }] };
const pdpSet = (c) => [
  [`pdp-hero-${c}`, 'הראש והפילטר'],
  ...(WATER[c] ? [WATER[c]] : []),
  [`pdp-underwater-${c}`, 'עיצוב'],
  [`pdp-ring-macro-${c}`, 'הטבעת מקרוב'],
  [`pdp-filter-in-handle-${c}`, 'הפילטר בתוך הידית'],
  [`pdp-comparison-${c}`, 'לעומת ראש מקלחת רגיל'],
  [`pdp-year-kit-${c}`, 'ערכת שנה: עוד 3 פילטרים'],
  [`pdp-review-card-${c}`, 'מה הלקוחות אומרים'],
  ...(INSTALL[c] ? [INSTALL[c]] : []),
];
const SETS = {
  black: pdpSet('black'),
  white: pdpSet('white'),
  'filters-3': [['filters-3-square', 'פילטרים להחלפה', 800]],
};
const YEAR = { black: ['year-kit-black-square', 'עם ערכת שנה'], white: ['year-kit-white-square', 'עם ערכת שנה'] };

/** Photo list for a product / color, or null when there are no photos (placeholders stay). */
export function gallerySet(id, color, year) {
  if (id === 'head' && !HEAD_PHOTOS) return null;
  const base = id === 'head' ? SETS[color] : SETS[id];
  if (!base) return null;
  const list = [...base];
  if (id === 'head' && year && YEAR[color]) list.splice(1, 0, YEAR[color]);
  return list;
}

export function initGallery(root) {
  if (!root) return null;
  const track = root.querySelector('[data-gallery-track]');
  const dotsWrap = root.querySelector('[data-gallery-dots]');
  const prev = root.querySelector('[data-gallery-prev]');
  const next = root.querySelector('[data-gallery-next]');
  const thumbsWrap = root.querySelector('[data-gallery-thumbs]');
  const tPrev = root.querySelector('[data-thumbs-prev]');
  const tNext = root.querySelector('[data-thumbs-next]');
  let slides = [];
  let dots = [];
  let thumbs = [];
  let current = 0;
  let io = null;
  /* Slides 3+ get no src until the first swipe / arrow / dot / focus (perf doc #3): side by side
     in a scroller they sit inside the browser's lazy-load distance, so loading="lazy" alone
     downloads every photo at once and they compete with the LCP photo. */
  let primed = false;
  function prime() {
    if (primed) return;
    primed = true;
    track.querySelectorAll('img[data-src]').forEach((im) => {
      if (im.dataset.srcset) im.srcset = im.dataset.srcset;
      im.src = im.dataset.src;
      im.removeAttribute('data-src'); im.removeAttribute('data-srcset');
    });
  }
  ['scroll', 'pointerdown', 'focusin', 'keydown'].forEach((ev) => (ev === 'scroll' ? track : root).addEventListener(ev, prime, { passive: true }));

  function slideImg(file, alt, size, i) {
    const src = `assets/img/${file}.webp`;
    const url = escA(cdnUrl(src, Math.min(size, 900)));
    const set = escA(cdnSrcset(src, size));
    const dims = `alt="${escA(alt)}" width="${size}" height="${size}" decoding="async"`;
    if (i >= 2 && !primed) return `<img class="ph__img" data-src="${url}"${set ? ` data-srcset="${set}" sizes="${SIZES}"` : ''} ${dims} loading="lazy">`;
    return `<img class="ph__img" src="${url}"${set ? ` srcset="${set}" sizes="${SIZES}"` : ''} ${dims} ${i ? 'loading="lazy"' : 'loading="eager" fetchpriority="high"'}>`;
  }

  /* Short silent loop (real footage). It loads and plays only while its slide is the active one
     (see setActive), so it never competes with the first photo. Reduced motion: the poster stays. */
  function slideVideo(file, alt, size) {
    const poster = escA(cdnUrl(`assets/img/${file}.webp`, Math.min(size, 900)));
    const src = escA(`assets/img/${file}.mp4`);
    return `<video class="ph__img" src="${src}" poster="${poster}" width="${size}" height="${size}" muted loop playsinline preload="none" aria-label="${escA(alt)}"></video>`;
  }

  const isRtl = () => getComputedStyle(track).direction === 'rtl';

  function build(device, colorName, set) {
    if (set && set.length) return buildPhotos(device, colorName, set);
    const dark = root.dataset.color === 'black';
    track.innerHTML = VIEWS.map((v, i) => `
      <div class="pdp-gallery__slide" role="group" aria-roledescription="שקופית" aria-label="${i + 1} מתוך ${VIEWS.length}">
        <div class="ph pdp-ph${dark ? ' ph--dark' : ''}" style="--ar: 1/1" role="img" aria-label="${device}${colorName ? ` ${colorName}` : ''} - ${v}"><span><strong class="pdp-ph__color">${colorName || device}</strong><span class="pdp-ph__view">${v} · <bdi>${i + 1}</bdi>/<bdi>${VIEWS.length}</bdi></span></span></div>
      </div>`).join('');
    dotsWrap.innerHTML = VIEWS.map((v, i) => `<button type="button" class="pdp-dot" role="tab" aria-label="תמונה ${i + 1}: ${v}"></button>`).join('');
    if (thumbsWrap) thumbsWrap.innerHTML = VIEWS.map((v, i) => `<button type="button" class="pdp-thumb pdp-thumb--ph${dark ? ' is-dark' : ''}" role="tab" aria-label="תמונה ${i + 1}: ${v}"><bdi>${i + 1}</bdi></button>`).join('');
    wire();
  }

  function buildPhotos(device, colorName, set) {
    const name = `${device}${colorName ? `, ${colorName}` : ''}`;
    const slide = ([file, v, size = 1200, opt = {}], i) => `
      <div class="pdp-gallery__slide" role="group" aria-roledescription="שקופית" aria-label="${i + 1} מתוך ${set.length}">
        <div class="ph has-img" style="--ar: 1/1">${opt.video ? slideVideo(file, `${name} - ${v}`, size) : slideImg(file, `${name} - ${v}`, size, i)}</div>
      </div>`;
    // product.html renders slide 1 (the LCP photo) in the HTML: keep that node, add the rest
    const ssr = track.querySelector('[data-gallery-ssr]');
    if (ssr && ssr.dataset.gallerySsr === set[0][0]) {
      ssr.removeAttribute('data-gallery-ssr');
      ssr.setAttribute('aria-label', `1 מתוך ${set.length}`);
      const im = ssr.querySelector('img');
      if (im) im.alt = `${name} - ${set[0][1]}`;
      [...track.children].forEach((c) => { if (c !== ssr) c.remove(); });
      ssr.insertAdjacentHTML('afterend', set.slice(1).map((s, k) => slide(s, k + 1)).join(''));
    } else {
      track.innerHTML = set.map(slide).join('');
    }
    dotsWrap.innerHTML = set.map(([, v], i) => `<button type="button" class="pdp-dot" role="tab" aria-label="תמונה ${i + 1}: ${v}"></button>`).join('');
    if (thumbsWrap) thumbsWrap.innerHTML = set.map(([file, v], i) => `<button type="button" class="pdp-thumb" role="tab" aria-label="תמונה ${i + 1}: ${escA(v)}"><img src="${escA(cdnUrl(`assets/img/${file}.webp`, 160))}" alt="" width="80" height="80" loading="lazy" decoding="async"></button>`).join('');
    wire();
  }

  function wire() {
    slides = [...track.children];
    dots = [...dotsWrap.children];
    thumbs = thumbsWrap ? [...thumbsWrap.children] : [];
    dots.forEach((d, n) => d.addEventListener('click', () => goTo(n)));
    thumbs.forEach((t, n) => t.addEventListener('click', () => goTo(n)));
    io?.disconnect();
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(slides.indexOf(e.target)); });
    }, { root: track, threshold: 0.6 });
    slides.forEach((s) => io.observe(s));
    track.scrollLeft = 0;
    setActive(0);
  }

  // Align the slide's start edge with the track's start edge.
  function goTo(i) {
    prime();
    const idx = Math.max(0, Math.min(slides.length - 1, i));
    const s = slides[idx].getBoundingClientRect();
    const t = track.getBoundingClientRect();
    track.scrollBy({ left: isRtl() ? s.right - t.right : s.left - t.left, behavior: reduceMotion() ? 'auto' : 'smooth' });
    setActive(idx);
  }

  function setActive(idx) {
    if (idx < 0) return;
    current = idx;
    slides.forEach((sl, n) => {
      const v = sl.querySelector('video');
      if (!v) return;
      if (n === idx && !reduceMotion()) v.play().catch(() => {});
      else v.pause();
    });
    dots.forEach((d, n) => { d.classList.toggle('is-active', n === idx); d.setAttribute('aria-selected', n === idx ? 'true' : 'false'); });
    thumbs.forEach((t, n) => { t.classList.toggle('is-active', n === idx); t.setAttribute('aria-selected', n === idx ? 'true' : 'false'); });
    // Keep the active thumbnail visible inside the strip without scrolling the page
    const t = thumbs[idx];
    if (t) {
      const tb = t.getBoundingClientRect(), wb = thumbsWrap.getBoundingClientRect();
      const d = tb.left < wb.left ? tb.left - wb.left - 8 : tb.right > wb.right ? tb.right - wb.right + 8 : 0;
      if (d) thumbsWrap.scrollBy({ left: d, behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    prev.disabled = idx === 0;
    next.disabled = idx === slides.length - 1;
    if (tPrev) tPrev.disabled = prev.disabled;
    if (tNext) tNext.disabled = next.disabled;
  }

  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  tPrev?.addEventListener('click', () => goTo(current - 1));
  tNext?.addEventListener('click', () => goTo(current + 1));

  /* Autoplay: advance every 4s once the page has loaded (never competes with the LCP photo).
     Only while the gallery is on screen and the tab is visible; any touch, click, key or wheel
     on the gallery stops it for good. Off with reduced motion. */
  let auto = null, inView = true, stopped = reduceMotion();
  const stopAuto = () => { stopped = true; clearInterval(auto); auto = null; };
  ['pointerdown', 'keydown', 'wheel', 'focusin'].forEach((ev) => root.addEventListener(ev, stopAuto, { passive: true }));
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0.3 }).observe(root);
  const startAuto = () => {
    if (stopped || auto) return;
    auto = setInterval(() => {
      if (document.hidden || !inView || slides.length < 2) return;
      goTo((current + 1) % slides.length);
    }, 4000);
  };
  if (document.readyState === 'complete') startAuto(); else window.addEventListener('load', startAuto, { once: true });
  track.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: isRtl() ? 1 : -1, ArrowRight: isRtl() ? -1 : 1 }[e.key];
    if (step) { e.preventDefault(); goTo(current + step); }
    if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    if (e.key === 'End') { e.preventDefault(); goTo(slides.length - 1); }
  });

  /* Color change: crossfade instead of a hard innerHTML cut (docs/design/03-motion.md 3.4a).
     Decode the new first photo, dip the track to .35 (120ms), rebuild at slide 1, settle back
     (200ms ease-out). A newer swap cancels an older one (token); opacity is a transition, so a
     rapid black -> white -> black retargets without a flash. Never used for the first build (LCP). */
  let token = 0;
  let firstFile = null;
  function swap(device, colorName, set) {
    const nextFirst = set && set.length ? set[0][0] : null;
    const same = nextFirst === firstFile;
    firstFile = nextFirst;
    const my = ++token;
    if (same || !nextFirst || reduceMotion() || !track.children.length) {
      track.style.transition = ''; track.style.opacity = '';
      return build(device, colorName, set);
    }
    const img = new Image(); // the same candidate the new slide 1 will pick
    const firstSrc = `assets/img/${nextFirst}.webp`, firstSize = set[0][2] || 1200;
    const firstSet = cdnSrcset(firstSrc, firstSize);
    if (firstSet) { img.sizes = SIZES; img.srcset = firstSet; }
    img.src = cdnUrl(firstSrc, Math.min(firstSize, 900));
    track.style.transition = 'opacity 120ms ease';
    track.style.opacity = '.35';
    Promise.all([img.decode ? img.decode().catch(() => {}) : Promise.resolve(), new Promise((r) => setTimeout(r, 120))]).then(() => {
      if (my !== token) return;
      build(device, colorName, set);
      requestAnimationFrame(() => {
        if (my !== token) return;
        track.style.transition = 'opacity 200ms cubic-bezier(.23, 1, .32, 1)';
        track.style.opacity = '';
      });
    });
  }
  function buildFirst(device, colorName, set) {
    firstFile = set && set.length ? set[0][0] : null;
    return build(device, colorName, set);
  }

  return { build: buildFirst, swap, goTo, setTone(color) { root.dataset.color = color; } };
}
