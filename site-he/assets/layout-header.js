/* ==========================================================================
   Header: announcement marquee, sticky header (3 nav links, no mega menu),
   search dropdown, mobile menu. Owned by: foundation agent.
   ========================================================================== */
import { ICONS } from "./icons.js";
import { PRODUCTS } from "./products.js";
import { $, $$, esc, formatPrice, openOverlay, closeOverlay, initHidden, phImg } from "./layout-util.js";

/* MEYLI wordmark (official artwork, assets/img/meyli-logo-*.svg), inlined so it
   takes the text color (currentColor) and needs no request. The drop above the
   "I" touches the top of the viewBox, so never crop it with overflow/clip. */
const LOGO_D = "M17.6 24.1C33.9 23.5 45.8 22.8 55.2 26.6C63.4 29.7 68.4 37.9 74.1 48.6L121.1 135.2L174.5 37.9C180.1 27.9 187 24.1 198.3 24.1H222.8C207.1 26.6 193.3 31 195.2 51.7L210.3 160.3C212.1 171.6 221.6 176.6 235.4 178.5H168.8C183.9 176 193.3 170.3 190.8 155.3L175.7 46.7L111.7 157.8L54.2 47.9L36 156.5C34.1 170.3 38.7 176.6 59.6 178.5H0C18.2 176.6 28.2 170.3 30.8 156.5L49 45.4C50.2 36 35.8 26 17.6 24.1ZM256.1 24.1H364L368.4 54.8C361.5 36.6 353.4 27.2 334.5 27.2H295V93.8H328.9C342.7 93.8 348.3 88.7 350.2 78.7V114.5C347.7 103.8 342.1 97.5 328.9 97.5H295V164.1C295 172.2 300 175.3 309.4 175.3H334.5C360.3 175.3 376.6 159 386 138.9L374.1 178.5H256.1C269.3 176 276.8 173.5 276.8 161.5V41.7C276.8 31 270.5 26.6 256.1 24.1ZM396.1 24.1H456.9C446.9 26.6 439.4 31.6 445.6 40.4L487.7 95.6L520.3 46.1C529.7 33.5 527.2 27.2 510.9 24.1H562.4C547.9 26.6 536 32.9 526 47.3L490.2 98.8V160.9C490.2 172.8 498.4 176.6 512.8 178.5H448.8C463.8 176 472 172.8 472 160.9V105.7C472 101.9 468.9 99.4 463.8 92.5L426.8 42.3C416.8 31 407.3 26.6 396.1 24.1ZM580.6 24.1H641.5C628.3 26.6 620.8 31 620.1 42.9V163.4C620.1 172.2 625.8 176 635.8 175.3H659.7C684.8 175.3 701.7 159 711.1 127.6L701.1 178.5H580C593.1 176 602.5 172.8 601.9 160.9V42.9C601.9 31.6 595 26.6 580.6 24.1ZM761.3 29.1C767.6 30.4 778.9 30.4 783.9 29.1C782.1 36.6 782.1 42.3 782.1 49.8V160.9C782.1 172.8 789.6 176.6 805.9 178.5H739.4C753.8 176 763.2 172.2 763.2 160.9V49.8C763.2 42.3 763.2 35.4 761.3 29.1ZM739.4 0C762 6.3 783.9 6.9 805.9 0C796.5 5 785.2 13.2 775.8 18.8C773.9 20.1 771.4 20.1 768.9 18.2C757.6 11.3 747.5 5 739.4 0Z";
export const logoSvg = (cls = "logo") =>
  `<svg class="${cls}" viewBox="0 0 806 180" width="806" height="180" aria-hidden="true" focusable="false"><path fill="currentColor" d="${LOGO_D}"/></svg>`;

/* Announcement bar: one short benefit at a time (docs/design/05-benchmark.md gap 8).
   Confirmed facts only (docs/content/facts.md), max 3, each under ~30 characters so it
   never wraps or truncates at 320px.
   Motion (layout.css .ann__msg): the line rises out and the next rises in, 4.5s each.
   Pauses on mouse hover, on keyboard focus and while the tab is hidden. Reduced
   motion still rotates, as a plain cross-fade (no movement).
   A11y: all lines are a real list that screen readers read in full; rotation is
   visual only (aria-live="off"), so nothing is announced on each change. */
/* 1:1 copy of the MALINVO v22 running bar (owner request 2026-12-03): a continuous CSS marquee
   with an icon per message and a small copper dot between them. The v22 "price goes up on 1.1"
   line is intentionally left out (old prices, fake urgency). `x` = tail hidden on small screens
   under reduced motion, as in v22. */
const ANN_ICONS = {
  truck: '<path d="M1.5 4h8v6.5h-8zM9.5 6h2.6l2.4 2.2v2.3h-5"/><circle cx="4.6" cy="11.6" r="1.3"/><circle cx="11.6" cy="11.6" r="1.3"/>',
  cal: '<rect x="2.3" y="3.3" width="11.4" height="10.4" rx="1.6"/><path d="M2.3 6.8h11.4M5.6 1.9v2.6M10.4 1.9v2.6"/>',
  chat: '<path d="M3 3.5h10A1.5 1.5 0 0 1 14.5 5v4.5A1.5 1.5 0 0 1 13 11H7.3l-3.1 2.4v-2.4H3A1.5 1.5 0 0 1 1.5 9.5V5A1.5 1.5 0 0 1 3 3.5z"/>',
};
export const ANNOUNCEMENTS = [
  { icon: "cal", text: "מבצע חורף", x: " · ₪349 במקום ₪449" },
  { icon: "truck", text: "משלוח חינם", x: " מהמחסן באשדוד לכל הארץ" },
  { icon: "chat", text: "30 יום לנסות", x: ", בלי סיכון" },
];
const ANN_COPIES = 6; // the keyframe moves the track by 1/6 of its width (one copy) per loop

function announceHtml() {
  const sep = (end) => `<span aria-hidden="true" class="mlv-ann__sep${end ? " mlv-ann__sep--end" : ""}">·</span>`;
  const items = ANNOUNCEMENTS.map((a, i) =>
    `<span class="mlv-ann__it"><svg class="mlv-ann__ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ANN_ICONS[a.icon]}</svg><span>${esc(a.text)}${a.x ? `<span class="mlv-ann__x">${esc(a.x)}</span>` : ""}</span></span>${sep(i === ANNOUNCEMENTS.length - 1)}`).join("");
  const groups = Array.from({ length: ANN_COPIES }, (_, i) =>
    `<p class="mlv-ann__grp${i ? " mlv-ann__dup" : ""}"${i ? ' aria-hidden="true"' : ""}>${items}</p>`).join("");
  return `<div class="announce mlv-ann" role="note" data-announce><div class="mlv-ann__track">${groups}</div></div>`;
}

function initAnnounce() { /* CSS-only marquee (v22): nothing to start */ }

/* Main nav: only what is for sale, plus the FAQ (owner round 6). */
/* The product's name as the brand lockup (light MEYLI, bold MAX, small ™), same as the product page */
const LOCK = `<span class="brand-lock" dir="ltr"><span class="brand-lock__brand">MEYLI</span> <span class="brand-lock__model">MAX</span><sup class="brand-lock__tm">™</sup></span>`;
const NAV = [
  { key: "head", title: LOCK, href: "product.html?id=head" },
  { key: "filters", title: "פילטרים", href: "product.html?id=filters-3" },
  { key: "faq", title: "שאלות נפוצות", href: "product.html?id=head#faq" }, /* owner 10.12.2026: the FAQ at the bottom of the product page, not the FAQ page */
];
/* secondary links in the mobile sheet (smaller, under the main three). Owner 10.12.2026: they lead to
   sections of the product page, not to separate pages. Order tracking stays its own page (it is a form). */
const MENU_MORE = [
  ["עלינו", "product.html?id=head#mechanism"],
  ["התקנה", "product.html?id=head#install"],
  ["משלוחים והחזרות", "product.html?id=head#faq"],
  ["מעקב הזמנה", "track.html"],
];
function activeKey(page) {
  if (page === "faq") return "faq";
  if (page === "product") {
    const id = new URLSearchParams(location.search).get("id") || "head";
    return id === "filters-3" ? "filters" : id === "head" ? "head" : "";
  }
  return "";
}

function headerHtml(page) {
  const active = activeKey(page);
  const cur = (n) => (n.key === active ? ' aria-current="page"' : "");

  return `
  <a class="skip-link" href="#main">דילוג לתוכן הראשי</a>
  ${announceHtml()}

  <header class="site-header" data-header>
    <div class="header__bar">
      <div class="header__start">
        <button class="icon-btn header__mob" type="button" data-open-menu aria-label="פתיחת התפריט" aria-expanded="false" aria-controls="mobile-menu">${ICONS.menu}</button>
        <button class="icon-btn header__mob" type="button" data-open-search aria-label="חיפוש" aria-expanded="false" aria-controls="site-search">${ICONS.search}</button>
        <span class="icon-btn header__idle header__mob" aria-hidden="true">${ICONS.globe}</span>
        <nav class="header__nav" aria-label="ניווט ראשי">
          <ul class="nav__list">
            ${NAV.map((n) => `<li><a class="nav__link" href="${n.href}"${cur(n)}>${n.title}</a></li>`).join("")}
          </ul>
        </nav>
      </div>
      <a class="header__logo" href="index.html" aria-label="MEYLI, לדף הבית">${logoSvg()}</a>
      <div class="header__end">
        <span class="icon-btn header__idle header__desk" aria-hidden="true">${ICONS.globe}</span>
        <button class="icon-btn header__desk" type="button" data-open-search aria-label="חיפוש" aria-expanded="false" aria-controls="site-search">${ICONS.search}</button>
        <span class="icon-btn header__idle" aria-hidden="true">${ICONS.heart}</span>
        <a class="icon-btn header__account" href="track.html" aria-label="מעקב הזמנה">${ICONS.account}</a>
        <button class="icon-btn cart-btn" type="button" data-open-cart aria-label="סל הקניות, ריק" aria-expanded="false" aria-controls="cart-drawer">
          ${ICONS.bag}<span class="cart-btn__count" data-cart-count aria-hidden="true">0</span>
        </button>
      </div>
    </div>
  </header>

  <div class="search glass" id="site-search" role="dialog" aria-modal="true" aria-label="חיפוש באתר" data-search>
    <form class="search__bar" role="search" data-search-form action="collection.html">
      <label class="search__field">
        <span class="visually-hidden">חיפוש מוצר</span>
        ${ICONS.search}
        <input class="search__input" type="search" name="q" placeholder="מה תרצו למצוא?" autocomplete="off" data-search-input>
      </label>
      <button class="icon-btn drawer__close" type="button" data-close-overlay aria-label="סגירת החיפוש">${ICONS.close}</button>
    </form>
    <h2 class="search__h" data-search-heading aria-live="polite">המוצרים שלנו</h2>
    <ul class="search__results" data-search-results></ul>
  </div>

  <div class="scrim" data-scrim></div>
  <aside class="drawer drawer--start mmenu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="תפריט" data-menu>
    <div class="drawer__head">
      <button class="icon-btn mega__close" type="button" data-close-overlay aria-label="סגירת התפריט">${ICONS.close}</button>
      <a class="header__logo" href="index.html" aria-label="MEYLI, לדף הבית">${logoSvg()}</a>
      <span aria-hidden="true"></span>
    </div>
    <div class="drawer__body">
      <ul class="mnav">
        ${NAV.map((n) => `<li><a href="${n.href}"${cur(n)}><span>${n.title}</span>${ICONS.chevronEnd}</a></li>`).join("")}
      </ul>
      <ul class="mnav2">
        ${MENU_MORE.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join("")}
      </ul>
      <div class="mmenu__cta">
        <a class="btn btn--primary btn--lg btn--block" href="product.html?id=head">לבחירת ${LOCK}</a>
      </div>
      <ul class="mmenu__facts" aria-label="בקצרה">
        <li>${ICONS.truck}<span>משלוח חינם לכל הארץ</span></li>
        <li>${ICONS.return}<span>30 יום להחליט, גם אחרי התקנה</span></li>
        <li>${ICONS.mail}<span>מענה בעברית במייל, א׳-ה׳</span></li>
      </ul>
    </div>
  </aside>`;
}

/* ---------- Sticky shadow ---------- */
function initSticky(header) {
  let ticking = false;
  const update = () => { header.classList.toggle("is-scrolled", window.scrollY > 4); ticking = false; };
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* ---------- Search ---------- */
function initSearch() {
  const panel = $("[data-search]");
  const input = $("[data-search-input]", panel);
  const results = $("[data-search-results]", panel);
  const heading = $("[data-search-heading]", panel);
  initHidden(panel);

  const render = (q = "") => {
    const term = q.trim();
    const buyable = PRODUCTS.filter((p) => !p.comingSoon && !p.teaser);
    const list = term ? buyable.filter((p) => `${p.title} ${p.subtitle || ""} פילטר ראש מקלחת`.includes(term)) : buyable;
    heading.textContent = term ? (list.length ? `תוצאות עבור ״${term}״` : `לא מצאנו משהו עבור ״${term}״`) : "המוצרים שלנו";
    results.innerHTML = list.length
      ? list.map((p) => `
        <li><a class="search__result" href="${p.url}">
          ${phImg(p.image, "", { square: true, sizes: "52px" }) ? `<div class="ph ph--bare has-img">${phImg(p.image, "", { square: true, sizes: "52px" })}</div>` : `<div class="ph ph--bare" role="img" aria-label="${esc(p.image)}"><span></span></div>`}
          <span class="search__result-title">${p.titleHtml}${p.subtitle ? `<span class="search__result-sub">${esc(p.subtitle)}</span>` : ""}</span>
          <span class="price small"><bdi>${formatPrice(p.price)}</bdi></span>
        </a></li>`).join("")
      : `<li class="search__empty">אצלנו יש כרגע ראש מקלחת וערכת פילטרים. אפשר לנסות ״פילטר״, או <a class="link" href="collection.html">לכל המוצרים</a>.</li>`;
  };
  render();
  input.addEventListener("input", () => render(input.value));
  $$("[data-open-search]").forEach((btn) => btn.addEventListener("click", () => {
    panel.style.insetBlockStart = `${Math.max(0, $("[data-header]").getBoundingClientRect().bottom) + 8}px`;
    openOverlay(panel, { scrim: $("[data-scrim]"), opener: btn, initialFocus: "[data-search-input]" });
  }));
}

/* ---------- Mobile menu ---------- */
function initMenu() {
  const drawer = $("[data-menu]");
  initHidden(drawer);
  const btn = $("[data-open-menu]");
  btn.addEventListener("click", () => openOverlay(drawer, { scrim: $("[data-scrim]"), opener: btn }));
  drawer.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (a && a.getAttribute("href") !== "#") closeOverlay({ restoreFocus: false });
  });
  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1024px)").matches && drawer.classList.contains("is-open")) closeOverlay({ restoreFocus: false });
  });
}

export function mountHeader(host, page) {
  host.innerHTML = headerHtml(page);
  const header = $("[data-header]", host);
  initSticky(header);
  initAnnounce();
  initSearch();
  initMenu();
  $$("[data-close-overlay]", host).forEach((b) => b.addEventListener("click", () => closeOverlay()));
  $("[data-scrim]", host).addEventListener("click", () => closeOverlay());
}
