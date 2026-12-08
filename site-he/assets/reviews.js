/* ==========================================================================
   Customer reviews section (product page, host [data-reviews]).
   Top to bottom: rating header -> video strip -> photo carousel (photo + caption).
   Every block renders only when the data for it exists, so the section grows
   by itself as reviews, photos and videos are added to reviews-data.js.
   CONTENT INTEGRITY: names, texts and photos are printed exactly as given.
   Data source: docs/content/reviews-real.json (copied verbatim).
   ========================================================================== */
import { cdnUrl, srcsetAttrs } from "./layout-util.js";

import { REVIEWS } from "./reviews-data.js";
export { REVIEWS };

/* Review summary for the header. Confirmed by the owner (README, "Pre-launch"):
   4.8 stars from 1,300 reviews. Set to null to hide the average and the count. */
export const REVIEW_SUMMARY = { average: 4.8, count: 482 };

let seq = 0;

const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rating = (r) => { const n = Number(r && r.rating); return n >= 1 && n <= 5 ? n : 5; };
const fmtCount = (n) => new Intl.NumberFormat("en-US").format(n);
const summary = () => {
  const s = REVIEW_SUMMARY;
  if (!s || !(Number(s.count) > 0) || !Number.isFinite(Number(s.average))) return null;
  return { avg: Number(s.average).toFixed(1), n: Number(s.average), count: fmtCount(Math.round(Number(s.count))) };
};
const stars = (n, cls = "") => `<span class="rv__stars${cls ? ` ${cls}` : ""}" style="--n:${n}" role="img" aria-label="${n} מתוך 5 כוכבים"></span>`;
const who = (r) => `${r.name ? `<span class="rv__nm">${esc(r.name)}</span>` : ""}${r.city ? `<span class="rv__city">${esc(r.city)}</span>` : ""}`;
const photoAlt = (r) => r.alt || "ראש המקלחת של מיילי";

const ICON = {
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5l7 7-7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5l-7 7 7 7"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path class="rv__ln" d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path class="rv__ln" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
};

/* ---------------- markup ---------------- */

function headMarkup({ heading, headingId }) {
  const s = summary();
  // The "with video / with photos" jump chips were removed (owner, 2026-12-04)
  return `
    <header class="rv__head">
      <h2 class="rv__h" id="${esc(headingId)}">${esc(heading)}</h2>${s ? `
      <div class="rv__score">
        ${stars(s.n, "rv__stars--lg").replace(/aria-label="[^"]*"/, `aria-label="דירוג ממוצע ${s.avg} מתוך 5"`)}
        <span class="rv__avg" aria-hidden="true">${s.avg}</span>
        <span class="rv__count">מתוך <bdi>5</bdi> · <bdi>${s.count}</bdi> ביקורות</span>
      </div>` : ""}
    </header>`;
}

function videoStrip(vids, uid) {
  if (!vids.length) return "";
  const cards = vids.map((r, i) => `
        <li class="rv__vcard">
          <video class="rv__vmedia" muted loop playsinline preload="none" poster="${esc(cdnUrl(r.poster || "", 480))}" aria-hidden="true" tabindex="-1" data-src="${esc(r.video)}"></video>
          <span class="rv__vscrim" aria-hidden="true"></span>
          <span class="rv__vcap" aria-hidden="true">${stars(rating(r), "rv__stars--sm rv__stars--light")}<span class="rv__vnm">${esc(r.name || "")}</span></span>
          <span class="rv__vplay" aria-hidden="true">${ICON.play}</span>
          <button type="button" class="rv__vopen" aria-haspopup="dialog" aria-label="צפייה בסרטון של ${esc(r.name || "לקוח")}, עם סאונד" data-rv-vid="${i}"></button>
        </li>`).join("");
  return `
    <section class="rv__block rv__block--vid" id="${uid}-vid" aria-label="סרטונים של לקוחות">
      <ul class="rv__vrow" role="list" data-rv-vrow>${cards}
      </ul>
    </section>`;
}

/* Photo reviews: one swipeable row. A phone shows one card with the next one peeking in;
   wider screens show several. Each card is the photo with its caption under it (owner, 2026-12-08:
   no topic tabs, no "more" button, just photos and text). */
function photoSlide(r, i, total) {
  return `
        <li class="rv__cslide" data-rv-slide aria-label="ביקורת ${i + 1} מתוך ${total}">
          <figure class="rv__card">
            <div class="rv__cph"><img class="rv__pimg" src="${esc(cdnUrl(r.photo, 480))}"${srcsetAttrs(r.photo, 720, "(min-width: 750px) 280px, 78vw")} alt="${esc(photoAlt(r))}" width="720" height="960" loading="lazy" decoding="async"></div>
            <figcaption class="rv__ccap">
              ${stars(rating(r), "rv__stars--sm")}${r.text ? `
              <p class="rv__cq">${esc(r.text)}</p>` : ""}
              <p class="rv__who">${who(r)}</p>
            </figcaption>
          </figure>
        </li>`;
}

function photoGrid(pics, uid) {
  if (!pics.length) return "";
  const n = pics.length;
  return `
    <section class="rv__block rv__block--pic" id="${uid}-pic" aria-label="ביקורות עם תמונות" aria-roledescription="קרוסלה">
      <ul class="rv__crow" role="list" tabindex="0" aria-label="ביקורות לקוחות, אפשר לגלול לצדדים" data-rv-crow>${pics.map((r, i) => photoSlide(r, i, n)).join("")}
      </ul>${n > 1 ? `
      <div class="rv__cnav" data-rv-cnav>
        <button type="button" class="rv__cbtn" aria-label="הביקורת הקודמת" data-rv-cprev>${ICON.prev}</button>
        <p class="rv__cpos" aria-hidden="true" data-rv-cpos><bdi>1</bdi> / <bdi>${n}</bdi></p>
        <button type="button" class="rv__cbtn" aria-label="הביקורת הבאה" data-rv-cnext>${ICON.next}</button>
      </div>` : ""}
    </section>`;
}

const viewerMarkup = () => `
    <dialog class="rv__viewer" aria-label="סרטון של לקוח" data-rv-viewer>
      <div class="rv__stage" data-rv-stage>
        <video class="rv__vbig" playsinline loop preload="auto" data-rv-vbig></video>
        <button type="button" class="rv__vtoggle" aria-label="השהיה" data-rv-vtoggle>${ICON.pause}</button>
        <div class="rv__vbar">
          <button type="button" class="rv__vbtn" aria-label="השתקה" data-rv-vmute>${ICON.sound}</button>
          <p class="rv__vpos" aria-live="polite" data-rv-vpos></p>
          <button type="button" class="rv__vbtn" aria-label="סגירה" data-rv-close>${ICON.x}</button>
        </div>
        <div class="rv__vinfo" data-rv-vinfo></div>
        <button type="button" class="rv__vnav rv__vnav--prev" aria-label="הסרטון הקודם" data-rv-vprev>${ICON.prev}</button>
        <button type="button" class="rv__vnav rv__vnav--next" aria-label="הסרטון הבא" data-rv-vnext>${ICON.next}</button>
      </div>
    </dialog>`;

/**
 * Render the reviews section into `container` (its contents are replaced).
 * opts: { reviews, heading, headingId, head }  (head: false = no heading and rating, the page has its own)
 */
export function renderReviews(container, opts = {}) {
  if (!container || container.__rv) return;
  container.__rv = true;
  const { reviews = REVIEWS, heading = "מה הלקוחות אומרים", headingId = `rv-h-${++seq}`, head = true } = opts;
  const list = reviews.filter((r) => r && (r.photo || r.video));
  if (!list.length && !summary()) { container.hidden = true; return; }
  const uid = `rv${seq}${Math.random().toString(36).slice(2, 6)}`;
  const vids = list.filter((r) => r.video);
  const pics = list.filter((r) => r.photo);

  container.innerHTML = `
  <div class="rv" dir="rtl">${head ? headMarkup({ heading, headingId, nVid: vids.length, nPic: pics.length, uid }) : ""}${videoStrip(vids, uid)}${photoGrid(pics, uid)}${vids.length ? viewerMarkup() : ""}
  </div>`;
  if (head && container.tagName === "SECTION" && !container.hasAttribute("aria-labelledby")) container.setAttribute("aria-labelledby", headingId);

  const root = container.querySelector(".rv");
  root.classList.add("is-js");
  initCarousel(root);
  initPhotoLoad(root);
  initVideos(root, vids);
}

/* ---------------- behaviour ---------------- */

const rm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const html = document.documentElement;
function lock() {
  if (window.innerWidth > html.clientWidth) html.style.scrollbarGutter = "stable";
  html.style.overflow = "hidden";
}
function unlock() { html.style.overflow = ""; html.style.scrollbarGutter = ""; }

/* Carousel: native scroll-snap does the swiping; the arrows step one card, the counter and the
   disabled states follow the scroll position. RTL: "next" scrolls toward the left. */
function initCarousel(root) {
  const row = root.querySelector("[data-rv-crow]");
  const nav = root.querySelector("[data-rv-cnav]");
  if (!row || !nav) return;
  const slides = [...row.querySelectorAll("[data-rv-slide]")];
  const prev = nav.querySelector("[data-rv-cprev]");
  const next = nav.querySelector("[data-rv-cnext]");
  const pos = nav.querySelector("[data-rv-cpos] bdi");
  const current = () => {
    const box = row.getBoundingClientRect();
    const edge = box.right - parseFloat(getComputedStyle(row).paddingInlineStart || 0);
    let best = 0, d = Infinity;
    // the current card is the one whose start (right) edge sits closest to the row's start edge
    slides.forEach((el, i) => {
      const dist = Math.abs(el.getBoundingClientRect().right - edge);
      if (dist < d) { d = dist; best = i; }
    });
    return best;
  };
  const sync = () => {
    const max = row.scrollWidth - row.clientWidth;
    const x = Math.abs(row.scrollLeft);
    nav.hidden = max < 8;
    prev.disabled = x < 8;
    next.disabled = x > max - 8;
    if (pos) pos.textContent = String(current() + 1);
  };
  const go = (dir) => {
    const i = Math.max(0, Math.min(slides.length - 1, current() + dir));
    slides[i].scrollIntoView({ behavior: rm() ? "auto" : "smooth", block: "nearest", inline: "start" });
  };
  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  row.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); go(-1); }
  });
  row.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
  sync();
}

function initPhotoLoad(root) {
  root.querySelectorAll(".rv__pimg").forEach((im) => {
    const box = im.parentElement;
    const done = () => box.classList.add("is-loaded");
    if (im.complete && im.naturalWidth) done();
    else { im.addEventListener("load", done, { once: true }); im.addEventListener("error", done, { once: true }); }
  });
}

/* Close a dialog on a backdrop click (press and release both on the backdrop). */
function backdropClose(dlg) {
  let down = null;
  dlg.addEventListener("pointerdown", (e) => { down = e.target; });
  dlg.addEventListener("click", (e) => {
    if ((e.target === dlg && down === dlg) || e.target.closest("[data-rv-close]")) dlg.close();
  });
}

/* ---- video strip (muted previews while in view) + fullscreen viewer with sound ---- */
function initVideos(root, vids) {
  const row = root.querySelector("[data-rv-vrow]");
  if (!row) return;
  const previews = [...row.querySelectorAll(".rv__vmedia")];
  const conn = navigator.connection;
  const auto = !rm() && !(conn && conn.saveData);
  const play = (v) => {
    if (!v.src) v.src = v.dataset.src;
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
  };
  if (auto && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      const v = en.target;
      if (en.isIntersecting && en.intersectionRatio >= 0.6) { play(v); v.closest(".rv__vcard").classList.add("is-playing"); }
      else { v.pause(); v.closest(".rv__vcard").classList.remove("is-playing"); }
    }), { threshold: [0, 0.6] });
    previews.forEach((v) => io.observe(v));
  }

  const dlg = root.querySelector("[data-rv-viewer]");
  if (!dlg || !dlg.showModal) return;
  const big = dlg.querySelector("[data-rv-vbig]");
  const info = dlg.querySelector("[data-rv-vinfo]");
  const pos = dlg.querySelector("[data-rv-vpos]");
  const tog = dlg.querySelector("[data-rv-vtoggle]");
  const mute = dlg.querySelector("[data-rv-vmute]");
  const prev = dlg.querySelector("[data-rv-vprev]");
  const next = dlg.querySelector("[data-rv-vnext]");
  const total = vids.length;
  let cur = 0, opener = null;
  dlg.classList.toggle("is-single", total < 2);

  const syncPlay = () => {
    const paused = big.paused;
    tog.innerHTML = paused ? ICON.play : ICON.pause;
    tog.setAttribute("aria-label", paused ? "הפעלה" : "השהיה");
    dlg.classList.toggle("is-paused", paused);
  };
  const syncMute = () => {
    mute.innerHTML = big.muted ? ICON.mute : ICON.sound;
    mute.setAttribute("aria-label", big.muted ? "הפעלת סאונד" : "השתקה");
  };
  const show = (i) => {
    cur = (i + total) % total;
    const r = vids[cur];
    big.poster = cdnUrl(r.poster || "", 900);
    big.src = r.video;
    info.innerHTML = `<p class="rv__who rv__who--light">${who(r)}</p>${stars(rating(r), "rv__stars--sm rv__stars--light")}${r.text ? `<p class="rv__vt">${esc(r.text)}</p>` : ""}`;
    pos.textContent = total > 1 ? `סרטון ${cur + 1} מתוך ${total}` : "";
    const p = big.play();
    if (p && p.catch) p.catch(() => { big.muted = true; syncMute(); big.play().catch(() => {}); });
  };

  row.addEventListener("click", (e) => {
    const b = e.target.closest("[data-rv-vid]");
    if (!b || dlg.open) return;
    opener = b;
    previews.forEach((v) => v.pause());
    big.muted = false;
    syncMute();
    lock();
    dlg.showModal();
    show(Number(b.dataset.rvVid));
    dlg.querySelector("[data-rv-close]").focus();
  });
  tog.addEventListener("click", () => { if (big.paused) big.play().catch(() => {}); else big.pause(); });
  mute.addEventListener("click", () => { big.muted = !big.muted; syncMute(); });
  big.addEventListener("play", syncPlay);
  big.addEventListener("pause", syncPlay);
  prev.addEventListener("click", () => show(cur - 1));
  next.addEventListener("click", () => show(cur + 1));
  /* RTL: ArrowLeft = next, ArrowRight = previous */
  dlg.addEventListener("keydown", (e) => {
    if (total < 2) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); show(cur + 1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); show(cur - 1); }
  });
  /* swipe: drag right or up = next clip (RTL), left or down = previous */
  const stage = dlg.querySelector("[data-rv-stage]");
  let sx = 0, sy = 0, tracking = false;
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || e.target.closest("button")) return;
    tracking = true; sx = e.clientX; sy = e.clientY;
  });
  stage.addEventListener("pointerup", (e) => {
    if (!tracking) return;
    tracking = false;
    if (total < 2) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx > 0 ? 1 : -1));
    else if (Math.abs(dy) > 64) show(cur + (dy < 0 ? 1 : -1));
  });
  stage.addEventListener("pointercancel", () => { tracking = false; });
  backdropClose(dlg);
  dlg.addEventListener("close", () => {
    big.pause();
    big.removeAttribute("src");
    big.load();
    unlock();
    if (opener) opener.focus({ preventScroll: true });
    opener = null;
  });
}
