/* ==========================================================================
   Header: announcement marquee, sticky header, glass mega menu, search
   dropdown, full-screen mobile menu. Owned by: foundation agent.
   ========================================================================== */
import { ICONS } from "./icons.js";
import { PRODUCTS, CATEGORIES, COLORS, byCategory } from "./products.js";
import { $, $$, esc, formatPrice, openOverlay, closeOverlay, initHidden } from "./layout-util.js";

/* Promo lines for the marquee (edit freely; keep them true). */
export const ANNOUNCEMENTS = [
  { text: "ערכת שנה: 3 פילטרים נוספים לכל ראש, באותה קופסה", href: "product.html?id=head&year=1" },
  { text: "לא בטוחים מה מתאים לכם? שאלון התאמה קצר", href: "quiz.html" },
];

const PAGE_MAP = { collection: "all", product: "filters" };
const MEGA_CATS = CATEGORIES.filter((c) => c.id !== "all");
const SOON_TAG = '<span class="soon-tag">בקרוב</span>';

const cardHtml = (p, color) => p.comingSoon ? `
  <a class="mcard is-soon" href="${p.url}">
    <div class="ph" role="img" aria-label="${esc(p.title)}"><span>${esc(p.image)}</span><span class="badge badge--corner">בקרוב</span></div>
    <span class="mcard__title">${p.titleHtml}</span>
    <span class="btn btn--secondary">עדכנו אותי</span>
  </a>` : `
  <a class="mcard" href="${p.url}${color ? `&color=${color.id}` : ""}">
    <div class="ph${color && color.id === "black" ? " ph--dark" : ""}" role="img" aria-label="${esc(p.title + (color ? " - " + color.title : ""))}"><span>${esc(p.image)}</span></div>
    <span class="mcard__title">${color ? esc(color.title) : p.titleHtml}</span>
    <span class="btn btn--primary">לקנייה - <bdi>${formatPrice(p.price)}</bdi></span>
  </a>`;

function cardsFor(p, cat) {
  if (p && !p.comingSoon && p.colors?.length) return cardHtml(p, p.colors[0]) + cardHtml(p, p.colors[2] || p.colors[1]);
  if (p && p.comingSoon) return cardHtml(p) + cardHtml(PRODUCTS.find((x) => x.id === "head"), COLORS[0]);
  const list = byCategory(cat);
  const two = (list.length >= 2 ? list : [...list, ...PRODUCTS.filter((x) => x.id === "filters-3")]).slice(0, 2);
  return two.map((x) => cardHtml(x)).join("");
}

function megaPanel(cat) {
  const list = byCategory(cat.id);
  return `
  <div class="mega__panel" data-panel="${cat.id}" id="mega-${cat.id}">
    <div class="mega__side">
      <button class="icon-btn mega__close" type="button" data-mega-close aria-label="סגירת התפריט">${ICONS.close}</button>
      <ul class="mega__links">
        ${list.map((p) => `<li><a href="${p.url}" data-preview="${p.id}"${p.comingSoon ? ' aria-label="' + esc(p.title) + ' - בקרוב"' : ""}>${p.titleHtml}${p.comingSoon ? SOON_TAG : ""}</a></li>`).join("")}
        <li><a href="${cat.href}">כל ה${cat.title === "שיער" ? "מוצרים לשיער" : cat.title === "גוף" ? "מוצרים לגוף" : cat.title}</a></li>
      </ul>
      <div class="mega__foot"><button class="pill-select" type="button" data-locale><span>ישראל <bdi>ILS</bdi></span>${ICONS.chevron}</button></div>
    </div>
    <div class="mega__cards" data-cards>${cardsFor(list.find((p) => !p.comingSoon && p.colors?.length), cat.id)}</div>
  </div>`;
}

function headerHtml(page) {
  const activeCat = PAGE_MAP[page] || "";
  const marqueeGroup = (hidden) => `<div class="announce__group"${hidden ? ' aria-hidden="true"' : ""}>${
    [...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((a) => `<p class="announce__item"><a href="${a.href}"${hidden ? ' tabindex="-1"' : ""}>${a.text}</a></p>`).join("")}</div>`;

  return `
  <a class="skip-link" href="#main">דילוג לתוכן הראשי</a>
  <div class="announce" role="region" aria-label="הודעות האתר">
    <div class="announce__track">${marqueeGroup(false)}${marqueeGroup(true)}</div>
  </div>

  <header class="site-header" data-header>
    <div class="header__bar">
      <div class="header__start">
        <button class="icon-btn header__mob" type="button" data-open-menu aria-label="פתיחת התפריט" aria-expanded="false" aria-controls="mobile-menu">${ICONS.menu}</button>
        <button class="icon-btn header__mob" type="button" data-open-search aria-label="חיפוש" aria-expanded="false" aria-controls="site-search">${ICONS.search}</button>
        <nav class="header__nav" aria-label="ניווט ראשי">
          <ul class="nav__list">
            <li><a class="nav__link" href="collection.html"${activeCat === "all" ? ' aria-current="page"' : ""}>כל המוצרים</a></li>
            ${MEGA_CATS.map((c) => `<li><a class="nav__link" href="${c.href}" data-mega-trigger="${c.id}" aria-expanded="false" aria-controls="mega-${c.id}" aria-haspopup="true">${c.title}</a></li>`).join("")}
          </ul>
        </nav>
      </div>
      <a class="header__logo" href="index.html" aria-label="MEYLI - לדף הבית"><bdi>MEYLI</bdi></a>
      <div class="header__end">
        <a class="learn-link header__desk" href="learn.html">למידה</a>
        <a class="btn btn--primary quiz-btn header__desk" href="quiz.html">לשאלון ההתאמה</a>
        <button class="lang-btn header__desk" type="button" data-locale aria-label="שפה ומטבע: עברית, ישראל">${ICONS.globe}</button>
        <button class="icon-btn header__desk" type="button" data-open-search aria-label="חיפוש" aria-expanded="false" aria-controls="site-search">${ICONS.search}</button>
        <button class="icon-btn" type="button" data-account aria-label="החשבון שלי">${ICONS.user}</button>
        <button class="icon-btn cart-btn" type="button" data-open-cart aria-label="סל הקניות, 0 פריטים" aria-expanded="false" aria-controls="cart-drawer">
          ${ICONS.bag}<span class="cart-btn__count" data-cart-count aria-hidden="true">0</span>
        </button>
      </div>
    </div>
    <div class="mega glass" data-mega>${MEGA_CATS.map(megaPanel).join("")}</div>
  </header>
  <div class="page-scrim" data-page-scrim></div>

  <div class="search glass" id="site-search" role="dialog" aria-modal="true" aria-label="חיפוש באתר" data-search>
    <form class="search__bar" role="search" data-search-form action="collection.html">
      <label class="search__field">
        <span class="visually-hidden">מה מחפשים?</span>
        ${ICONS.search}
        <input class="search__input" type="search" name="q" placeholder="מה מחפשים?" autocomplete="off" data-search-input>
      </label>
      <button class="icon-btn drawer__close" type="button" data-close-overlay aria-label="סגירת החיפוש">${ICONS.close}</button>
    </form>
    <h2 class="search__h" data-search-heading aria-live="polite">מוצרים פופולריים</h2>
    <ul class="search__results" data-search-results></ul>
  </div>

  <div class="scrim" data-scrim></div>
  <aside class="drawer drawer--start mmenu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="תפריט" data-menu>
    <div class="drawer__head">
      <button class="icon-btn mega__close" type="button" data-close-overlay aria-label="סגירת התפריט">${ICONS.close}</button>
      <a class="header__logo" href="index.html" aria-label="MEYLI - לדף הבית"><bdi>MEYLI</bdi></a>
      <span style="inline-size:34px"></span>
    </div>
    <div class="drawer__body">
      <ul class="mnav">
        <li><a href="collection.html"><span>כל המוצרים</span></a></li>
        ${MEGA_CATS.map((c) => `
        <li><details>
          <summary><span>${c.title}</span>${ICONS.chevron}</summary>
          <ul class="mnav__sub">
            ${byCategory(c.id).map((p) => `<li><a href="${p.url}"><span>${p.titleHtml}${p.comingSoon ? SOON_TAG : ""}</span></a></li>`).join("")}
            <li><a href="${c.href}"><span>לכל המוצרים בקטגוריה</span></a></li>
          </ul>
        </details></li>`).join("")}
        <li><a href="learn.html"><span>למידה</span></a></li>
      </ul>
      <div class="mmenu__cta">
        <a class="btn btn--primary btn--lg btn--block" href="quiz.html">לשאלון ההתאמה</a>
        <button class="btn btn--secondary btn--lg btn--block" type="button" data-account>${ICONS.user}החשבון שלי</button>
      </div>
      <div class="mmenu__foot">
        <button class="pill-select" type="button" data-locale><span>עברית</span>${ICONS.chevron}</button>
        <button class="pill-select" type="button" data-locale><span>ישראל <bdi>ILS</bdi></span>${ICONS.chevron}</button>
      </div>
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

/* ---------- Mega menu ---------- */
function initMega(header) {
  const mega = $("[data-mega]", header);
  const triggers = $$("[data-mega-trigger]", header);
  const scrim = $("[data-page-scrim]");
  let openT, closeT, current = null;
  const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

  const show = (id) => {
    clearTimeout(openT); clearTimeout(closeT);
    current = id;
    $$(".mega__panel", mega).forEach((p) => p.classList.toggle("is-active", p.dataset.panel === id));
    triggers.forEach((t) => t.setAttribute("aria-expanded", String(t.dataset.megaTrigger === id)));
    const on = Boolean(id);
    mega.classList.toggle("is-open", on);
    scrim.classList.toggle("is-on", on);
  };
  const hide = () => show(null);

  triggers.forEach((t) => {
    t.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" || !isDesktop()) return;
      clearTimeout(closeT);
      openT = setTimeout(() => show(t.dataset.megaTrigger), current ? 0 : 80);
    });
    t.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { clearTimeout(openT); closeT = setTimeout(hide, 220); } });
    t.addEventListener("click", (e) => { if (current !== t.dataset.megaTrigger) { e.preventDefault(); show(t.dataset.megaTrigger); } });
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); show(t.dataset.megaTrigger); $(".mega__panel.is-active .mega__links a", mega)?.focus(); }
    });
  });
  mega.addEventListener("pointerenter", () => clearTimeout(closeT));
  mega.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") closeT = setTimeout(hide, 220); });
  $$("[data-mega-close]", mega).forEach((b) => b.addEventListener("click", () => {
    const t = triggers.find((x) => x.dataset.megaTrigger === current); hide(); t?.focus();
  }));
  // hovering a product name previews it in the cards area
  mega.addEventListener("pointerover", (e) => {
    const a = e.target.closest("[data-preview]");
    if (!a) return;
    const p = PRODUCTS.find((x) => x.id === a.dataset.preview);
    const panel = a.closest(".mega__panel");
    const box = $("[data-cards]", panel);
    if (box.dataset.shown !== p.id) { box.dataset.shown = p.id; box.innerHTML = cardsFor(p, panel.dataset.panel); }
  });
  header.addEventListener("focusout", (e) => { if (current && !header.contains(e.relatedTarget)) hide(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && current) { const t = triggers.find((x) => x.dataset.megaTrigger === current); hide(); t?.focus(); }
  });
  scrim.addEventListener("click", hide);
  window.addEventListener("resize", () => { if (!isDesktop() && current) hide(); });
  return { close: hide };
}

/* ---------- Search ---------- */
function initSearch(mega) {
  const panel = $("[data-search]");
  const input = $("[data-search-input]", panel);
  const results = $("[data-search-results]", panel);
  const heading = $("[data-search-heading]", panel);
  initHidden(panel);

  const render = (q = "") => {
    const term = q.trim();
    const list = term ? PRODUCTS.filter((p) => `${p.title} ${p.subtitle} ${CATEGORIES.find((c) => c.id === p.category)?.title}`.includes(term)) : [...PRODUCTS.filter((p) => !p.comingSoon), ...PRODUCTS.filter((p) => p.comingSoon)].slice(0, 4);
    heading.textContent = term ? (list.length ? `תוצאות עבור ״${term}״` : `לא מצאנו תוצאות עבור ״${term}״`) : "מוצרים פופולריים";
    results.innerHTML = list.length
      ? list.map((p) => `
        <li><a class="search__result" href="${p.url}">
          <div class="ph ph--bare" role="img" aria-label="${esc(p.image)}"><span></span></div>
          <span class="search__result-title">${p.titleHtml}${p.subtitle ? `<span class="search__result-sub">${esc(p.subtitle)}</span>` : ""}</span>
          ${p.comingSoon ? SOON_TAG : `<span class="price small"><bdi>${formatPrice(p.price)}</bdi></span>`}
        </a></li>`).join("")
      : `<li class="search__empty">אפשר לנסות מילה אחרת, או <a class="link" href="collection.html">לראות את כל המוצרים</a>.</li>`;
  };
  render();
  input.addEventListener("input", () => render(input.value));
  $$("[data-open-search]").forEach((btn) => btn.addEventListener("click", () => {
    mega.close();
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
  const mega = initMega(header);
  initSearch(mega);
  initMenu();
  $$("[data-close-overlay]", host).forEach((b) => b.addEventListener("click", () => closeOverlay()));
  $("[data-scrim]", host).addEventListener("click", () => closeOverlay());
}
