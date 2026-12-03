/* ==========================================================================
   Secondary pages: collection, quiz, learn, about, faq, policies.
   Owned by: agent 4. One module, branches on body[data-page].
   ========================================================================== */
import * as Catalog from "./products.js";

/* v3 offer: prices come from products.js (priceFor). FALLBACK is used only if that export is missing. */
const FALLBACK = { 1: [349, 449, 0, 0], 2: [599, 799, 99, 99], 3: [849, 1149, 198, 198] };
const priceFor = (n, year) => {
  if (Catalog.priceFor) { const r = Catalog.priceFor(n, !!year); return { price: r.price, save: r.save || 0 }; }
  const row = FALLBACK[n];
  return { price: row[year ? 1 : 0], save: row[year ? 3 : 2] };
};
const BEST = Catalog.BEST_VALUE || { qty: 2, yearPack: true, badge: "הכי משתלם" };
const CATEGORIES = Catalog.CATEGORIES || [];
const PRODUCTS = (Catalog.PRODUCTS || []).map((p) => {
  const soon = p.comingSoon ?? p.soon ?? !["head", "filters-3"].includes(p.id);
  return soon ? { ...p, soon: true, badge: "בקרוב" } : p;
});
const getProduct = (id) => PRODUCTS.find((p) => p.id === id) || null;

const page = document.body.dataset.page;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = (n) => (window.Store?.formatPrice ? window.Store.formatPrice(n) : "₪" + (Number.isInteger(n) ? n : n.toFixed(2)));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = (msg) => (window.Store?.toast ? window.Store.toast(msg) : console.info(msg));

/* "Coming soon" links (articles, contact placeholders). */
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-soon]");
  if (!a) return;
  e.preventDefault();
  toast(a.dataset.soon || "התוכן יעלה בקרוב");
});

/* Contact links that still hold {{placeholders}}: do not navigate. */
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-placeholder-link]");
  if (!a || !a.getAttribute("href").includes("{{")) return;
  e.preventDefault();
  toast("פרטי יצירת הקשר יתעדכנו לפני העלייה לאוויר");
});

/* "Notify me" on coming-soon products (UI only). */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-notify]");
  if (!b) return;
  toast(`נעדכן אתכם כש${b.dataset.notify} יגיע`);
});

/* Quick add for the 3-filter kit. */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add-kit]");
  if (!b) return;
  const k = getProduct("filters-3");
  if (k) window.Store?.cart?.add({ id: k.id, title: k.title, variant: "", price: k.price, qty: 1, image: k.image, yearPack: false });
});

/* ---------- Product card (shared by collection + about) ---------- */
function cardHTML(p) {
  const title = p.titleHtml || esc(p.title);
  let btn;
  if (p.soon) btn = `<button type="button" class="btn btn--secondary pcard__btn" data-notify="${esc(p.title)}">עדכנו אותי</button>`;
  else if (p.id === "filters-3") btn = `<button type="button" class="btn btn--primary pcard__btn" data-add-kit aria-label="להוספה לסל: ${esc(p.title)}, ${money(p.price)}">להוספה לסל - <bdi>${money(p.price)}</bdi></button>`;
  else btn = `<a class="btn btn--primary pcard__btn" href="${esc(p.url)}" aria-label="לבחירה: ${esc(p.title)}, ${money(p.price)}">לבחירה - <bdi>${money(p.price)}</bdi></a>`;
  return `<li class="pcard">
    <a class="pcard__media" href="${esc(p.url)}" tabindex="-1" aria-hidden="true">
      <div class="ph" style="--ar: 5/6"><span>תמונה: ${esc(p.image || p.title)}</span></div>
      ${p.badge ? `<span class="badge badge--corner">${esc(p.badge)}</span>` : ""}
    </a>
    <div class="pcard__info">
      <h3 class="pcard__name"><a href="${esc(p.url)}">${title}</a></h3>
      <p class="pcard__sub">${esc(p.subtitle || "")}</p>
      ${btn}
    </div>
  </li>`;
}

function initProductRows() {
  $$("[data-product-row]").forEach((ul) => {
    ul.innerHTML = ul.dataset.productRow.split(",").map(getProduct).filter(Boolean).map(cardHTML).join("");
  });
}

/* ---------- Collection ---------- */
function initCollection() {
  const grid = $("[data-grid]");
  if (!grid) return;
  const tabs = $$("[data-cat]");
  const sortSel = $("[data-sort]");
  const titleEl = $("[data-coll-title]");
  const qNote = $("[data-q-note]");
  const ALIAS = { filters: "filters", heads: "filters", hair: "hair", body: "body", accessories: "accessories", all: "all" };
  const params = new URLSearchParams(location.search);
  const pick = () => ALIAS[location.hash.slice(1)] || ALIAS[params.get("cat")] || ALIAS[params.get("c")] || "all";
  const state = { cat: pick(), sort: "featured", q: (params.get("q") || "").trim() };
  const norm = (s) => String(s).toLowerCase().replace(/[֑-ׇ״׳"'.,?!-]/g, " ").replace(/\s+/g, " ").trim();

  function render() {
    let list = PRODUCTS.filter((p) => state.cat === "all" || p.category === state.cat);
    if (state.q) {
      const words = norm(state.q).split(" ").filter(Boolean);
      list = list.filter((p) => {
        const hay = norm(`${p.title} ${p.subtitle || ""} ${CATEGORIES.find((c) => c.id === p.category)?.title || ""}`);
        return words.every((w) => hay.includes(w));
      });
    }
    if (state.sort !== "featured") list = [...list].sort((a, b) => (a.soon - b.soon) || (state.sort === "price-asc" ? a.price - b.price : b.price - a.price));
    grid.innerHTML = list.map(cardHTML).join("");
    grid.hidden = !list.length;
    $("[data-empty]").hidden = !!list.length;
    $("[data-count]").textContent = `${list.length} מוצרים`;
    const cat = CATEGORIES.find((c) => c.id === state.cat);
    titleEl.textContent = cat ? cat.title : "כל המוצרים";
    document.title = `${titleEl.textContent} | MEYLI`;
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.cat === state.cat)));
    qNote.hidden = !state.q;
    $("[data-q]", qNote).textContent = state.q;
  }

  const setUrl = () => {
    const url = new URL(location.href);
    url.hash = "";
    url.searchParams.delete("c");
    if (state.cat === "all") url.searchParams.delete("cat");
    else url.searchParams.set("cat", state.cat);
    if (!state.q) url.searchParams.delete("q");
    history.replaceState(null, "", url.href.replace(/#$/, ""));
  };
  tabs.forEach((t) => t.addEventListener("click", () => { state.cat = t.dataset.cat; setUrl(); render(); }));
  sortSel.addEventListener("change", () => { state.sort = sortSel.value; render(); });
  window.addEventListener("hashchange", () => { state.cat = pick(); render(); });
  $("[data-q-clear]").addEventListener("click", () => { state.q = ""; setUrl(); render(); });
  $("[data-reset]").addEventListener("click", () => { state.q = ""; state.cat = "all"; setUrl(); render(); });
  render();
}

/* ---------- Quiz (chat-style step flow) ---------- */
const STEPS = [
  { id: "start", stage: "היכרות", bot: ["בואו נכיר את המקלחת שלכם", "כמה שאלות קצרות, ובסוף נמליץ כמה ראשי מקלחת להזמין והאם להוסיף ערכת שנה."], type: "start", cta: "בואו נתחיל" },
  { id: "name", stage: "היכרות", bot: ["קודם כל, איך קוראים לכם?"], type: "text", placeholder: "השם שלכם", cta: "המשך", skip: "מעדיפים לדלג" },
  { id: "rooms", stage: "הבית שלכם", bot: (s) => [s.name ? `נעים מאוד, ${s.name}!` : "נעים מאוד!", "כמה חדרי רחצה יש בבית?"], type: "single",
    options: [["1", "חדר רחצה אחד"], ["2", "שניים"], ["3", "שלושה או יותר"]] },
  { id: "water", stage: "המים שלכם", bot: ["מה אתם מרגישים במקלחת? אפשר לבחור כמה תשובות."], type: "multi",
    options: [["chlorine", "ריח של כלור"], ["marks", "כתמים לבנים על הברזים"], ["tight", "עור מתוח אחרי המקלחת"], ["hair", "שיער קשה לסירוק"], ["fine", "הכול מרגיש בסדר"]] },
  { id: "year", stage: "הפילטרים", bot: ["אחרונה: רוצים פילטרים לשנה כבר בהזמנה?", "ערכת שנה מוסיפה 3 פילטרים לכל ראש, באותה קופסה. תשלום אחד, בלי חיובים חוזרים."], type: "single",
    options: [["yes", "כן, עם ערכת שנה"], ["no", "לא, רק את הראש"], ["unsure", "לא בטוחים"]] },
];

function recommend(s) {
  const qty = Math.min(3, Math.max(1, Number(s.rooms) || 1));
  const year = s.year !== "no";
  const why = [];
  why.push(qty === 1 ? "ראש אחד לחדר הרחצה שלכם" : `ראש לכל אחד מ-${qty} חדרי הרחצה`);
  if (s.year === "unsure") why.push("עם ערכת שנה, הפילטרים להחלפה כבר אצלכם כשתצטרכו אותם");
  if ((s.water || []).includes("chlorine")) why.push("הזכרתם ריח של כלור במקלחת");
  return { qty, year, why };
}

function initQuiz() {
  const log = $("[data-log]");
  const input = $("[data-input]");
  if (!log) return;
  const pctEl = $("[data-pct]");
  const stageEl = $("[data-stage]");
  const state = {};
  let i = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));
  const active = () => STEPS.filter((st) => !st.when || st.when(state));
  const setProgress = (done) => {
    const total = active().length;
    pctEl.textContent = `${Math.round((done / total) * 100)}%`;
  };
  const bubble = (text, who = "bot", html = false) => {
    const el = document.createElement("div");
    el.className = `bubble bubble--${who}`;
    if (html) el.innerHTML = text; else el.textContent = text;
    log.appendChild(el);
    el.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
    return el;
  };
  const typing = async () => {
    const t = bubble("", "bot");
    t.classList.add("bubble--typing");
    t.innerHTML = "<i></i><i></i><i></i>";
    t.setAttribute("aria-hidden", "true");
    await wait(550);
    t.remove();
  };

  async function show() {
    const steps = active();
    const st = steps[i];
    input.innerHTML = "";
    if (!st) return result();
    stageEl.hidden = i === 0;
    stageEl.textContent = st.stage;
    setProgress(i);
    const lines = typeof st.bot === "function" ? st.bot(state) : st.bot;
    for (const line of lines) { await typing(); bubble(line); }
    renderInput(st);
  }

  function answer(st, value, label) {
    state[st.id] = value;
    bubble(label, "user");
    i += 1;
    show();
  }

  function renderInput(st) {
    if (st.type === "start") {
      input.innerHTML = `<button type="button" class="btn btn--accent quiz__go">${st.cta}</button>`;
      $("button", input).addEventListener("click", () => answer(st, true, st.cta));
    } else if (st.type === "text") {
      input.innerHTML = `<form class="quiz__text"><label class="visually-hidden" for="qz-name">${st.bot[0]}</label>
        <input id="qz-name" maxlength="30" autocomplete="given-name" placeholder="${st.placeholder}"><button class="btn btn--light" type="submit">${st.cta}</button></form>
        <button type="button" class="quiz__skip">${st.skip}</button>`;
      const f = $("form", input);
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        const v = $("input", f).value.trim().slice(0, 30);
        if (!v) return $("input", f).focus();
        answer(st, v, v);
      });
      $(".quiz__skip", input).addEventListener("click", () => answer(st, "", st.skip));
    } else {
      const multi = st.type === "multi";
      input.innerHTML = `<div class="quiz__opts" role="group" aria-label="${esc(st.bot.at ? st.bot.at(-1) : "")}">
        ${st.options.map(([v, l]) => `<button type="button" class="opt" data-v="${v}" aria-pressed="false">${esc(l)}</button>`).join("")}
      </div>${multi ? `<button type="button" class="btn btn--accent quiz__go" disabled>לשאלה הבאה</button>` : ""}`;
      const opts = $$(".opt", input);
      const exclusive = ["fine", "none"];
      opts.forEach((o) => o.addEventListener("click", () => {
        if (!multi) return answer(st, o.dataset.v, o.textContent);
        const on = o.getAttribute("aria-pressed") !== "true";
        if (on && exclusive.includes(o.dataset.v)) opts.forEach((x) => x.setAttribute("aria-pressed", "false"));
        if (on && !exclusive.includes(o.dataset.v)) opts.filter((x) => exclusive.includes(x.dataset.v)).forEach((x) => x.setAttribute("aria-pressed", "false"));
        o.setAttribute("aria-pressed", String(on));
        $(".quiz__go", input).disabled = !opts.some((x) => x.getAttribute("aria-pressed") === "true");
      }));
      if (multi) $(".quiz__go", input).addEventListener("click", () => {
        const sel = opts.filter((x) => x.getAttribute("aria-pressed") === "true");
        answer(st, sel.map((x) => x.dataset.v), sel.map((x) => x.textContent).join(", "));
      });
    }
    if (i > 0) $("button, input", input)?.focus({ preventScroll: true });
    input.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  }

  async function result() {
    setProgress(active().length);
    stageEl.textContent = "ההמלצה שלכם";
    const r = recommend(state);
    await typing();
    bubble(state.name ? `${state.name}, הנה מה שהיינו בוחרים בשבילכם:` : "הנה מה שהיינו בוחרים בשבילכם:");
    await wait(250);
    const n = r.qty, y = r.year;
    const { price, save } = priceFor(n, y);
    const href = `product.html?id=head&qty=${n}&year=${y ? 1 : 0}`;
    const altHref = `product.html?id=head&qty=${n}&year=${y ? 0 : 1}`;
    const d = getProduct("head");
    const card = document.createElement("article");
    card.className = "rec";
    card.innerHTML = `
      <div class="rec__main">
        <div class="ph rec__media" style="--ar: 1/1"><span>תמונה: ${esc(d?.image || "ראש מקלחת מסנן")}</span>${n === BEST.qty && y === BEST.yearPack ? `<span class="badge badge--corner badge--accent">${esc(BEST.badge)}</span>` : ""}</div>
        <div class="rec__body">
          <p class="eyebrow">ההמלצה שלכם</p>
          <h2 class="rec__title">${n === 1 ? "ראש מקלחת מסנן" : `${n} ראשי מקלחת מסננים`}</h2>
          <p class="rec__sub">${y ? "עם ערכת שנה, הכול באותה קופסה" : "כל ראש מגיע עם פילטר מותקן"}</p>
          <ul class="rec__incl">
            <li>${n === 1 ? "ראש מקלחת אחד" : `${n} ראשי מקלחת`}, ${n === 1 ? "עם פילטר מותקן" : "בכל אחד פילטר מותקן"}</li>
            ${y ? `<li>ערכת שנה: 3 פילטרים נוספים לכל ראש (${3 * n} בסך הכול)</li>` : ""}
          </ul>
          <p class="rec__price"><bdi>${money(price)}</bdi>${save ? ` <span class="badge badge--accent">חוסכים <bdi>${money(save)}</bdi></span>` : ""}</p>
          ${r.why.length ? `<ul class="rec__why">${r.why.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}
          <a class="btn btn--primary btn--lg rec__cta" href="${href}">להתחלה - <bdi>${money(price)}</bdi></a>
          <a class="link rec__alt" href="${altHref}">${y ? "או בלי ערכת שנה" : "או עם ערכת שנה"} - <bdi>${money(priceFor(n, !y).price)}</bdi></a>
        </div>
      </div>
      <button type="button" class="quiz__skip rec__again" data-restart>להתחיל את השאלון מחדש</button>`;
    log.appendChild(card);
    card.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-restart]")) {
        Object.keys(state).forEach((k) => delete state[k]);
        log.innerHTML = "";
        i = 0;
        show();
      }
    });
  }
  show();
}

/* ---------- Learn ---------- */
function initLearn() {
  const tabs = $$("[data-topic]", $("[data-learn-tabs]") || document.createElement("div"));
  const items = $$(".article, .feature");
  const set = (topic) => {
    let n = 0;
    items.forEach((it) => { const hit = topic === "all" || it.dataset.topic === topic; it.hidden = !hit; if (hit && it.classList.contains("article")) n++; });
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.topic === topic)));
    $("[data-learn-empty]").hidden = n > 0;
  };
  tabs.forEach((t) => t.addEventListener("click", () => set(t.dataset.topic)));
}

/* ---------- FAQ: deep links open the first answer in the target ---------- */
function initFaq() {
  const open = () => {
    if (!location.hash) return;
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const acc = t?.matches("details") ? t : t?.querySelector("details.acc");
    if (acc) acc.open = true;
  };
  open();
  window.addEventListener("hashchange", open);
}

/* ---------- Scroll-spy for in-page navs (policies, faq) ---------- */
function initSpy() {
  const nav = $("[data-policy-nav], [data-spy-nav]");
  if (!nav) return;
  const links = $$("a", nav);
  const secs = links.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  let ticking = false, lastId = "";
  const update = () => {
    ticking = false;
    const line = innerHeight * 0.3;
    let cur = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top <= line) cur = s;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) {
      const last = secs.at(-1);
      if (last.getBoundingClientRect().top < innerHeight) cur = last;
    }
    if (cur.id === lastId) return;
    lastId = cur.id;
    links.forEach((a) => {
      if (a.getAttribute("href") !== "#" + cur.id) return a.removeAttribute("aria-current");
      a.setAttribute("aria-current", "true");
      const ul = a.closest("ul");
      if (ul.scrollWidth > ul.clientWidth) {
        const ar = a.getBoundingClientRect(), ur = ul.getBoundingClientRect();
        ul.scrollBy({ left: ar.left + ar.width / 2 - (ur.left + ur.width / 2), behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

/* Re-apply hash jumps once the injected header/footer have settled the layout. */
function fixHashJump() {
  if (!location.hash || page === "collection") return;
  const go = () => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "start" });
  if (document.readyState === "complete") requestAnimationFrame(go);
  else addEventListener("load", () => requestAnimationFrame(go), { once: true });
}

({ collection: initCollection, quiz: initQuiz, learn: initLearn, faq: initFaq })[page]?.();
initSpy();
initProductRows();
fixHashJump();
