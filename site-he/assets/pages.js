/* ==========================================================================
   Secondary pages: collection, quiz, learn, about, faq, policies.
   Owned by: agent 4. One module, branches on body[data-page].
   ========================================================================== */
import * as Catalog from "./products.js";
import { icon } from "./icons.js";

/* v3 offer: prices come from products.js (priceFor). FALLBACK is used only if that export is missing. */
/* addon = extra filters per head: 0 | 1 (+₪49) | 3 (+₪119). */
const FALLBACK = { 1: [349, 0], 2: [599, 99], 3: [849, 198] };
const ADDON_PRICE = { 0: 0, 1: 49, 3: 119 };
const priceFor = (n, addon = 0) => {
  if (Catalog.priceFor) { const r = Catalog.priceFor(n, addon); return { price: r.price, save: r.save || 0 }; }
  const row = FALLBACK[n];
  return { price: row[0] + (ADDON_PRICE[addon] || 0) * n, save: row[1] };
};
const BEST = Catalog.BEST_VALUE || { qty: 2, addon: 3, badge: "הכי משתלם" };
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
  toast(`נעדכן אתכם כש״${b.dataset.notify}״ יעלה לאתר`);
});

/* Quick add for the filter kit: data-add-kit="3" | "6". */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add-kit]");
  if (!b) return;
  const k = getProduct("filters-3");
  const kit = Number(b.dataset.addKit) === 6 ? 6 : 3;
  const kp = (Catalog.KITS || []).find((x) => x.n === kit);
  if (k) window.Store?.cart?.add({ id: k.id, title: k.title, variant: "", kit, price: kp ? kp.price : k.price, qty: 1, image: k.image });
});

/* ---------- Collection: 2 static cards (no layout shift), header search filters them ---------- */
function initCollection() {
  const grid = $("[data-grid]");
  if (!grid) return;
  const items = $$("[data-pid]", grid);
  const qNote = $("[data-q-note]");
  const params = new URLSearchParams(location.search);
  const state = { q: (params.get("q") || "").trim() };
  const norm = (s) => String(s).toLowerCase().replace(/[\u0591-\u05C7״׳"'.,?!-]/g, " ").replace(/\s+/g, " ").trim();
  /* Hebrew prefixes and plural endings should still match: "הפילטרים" finds "פילטר". */
  const stem = (w) => w.replace(/^[הלבוש](?=..)/, "").replace(/(ים|ות)$/, "");

  function render() {
    const words = norm(state.q).split(" ").filter(Boolean).map(stem);
    let n = 0;
    items.forEach((li) => {
      const hay = norm(li.dataset.search + " " + li.textContent);
      const hit = words.every((w) => hay.includes(w));
      li.hidden = !hit;
      if (hit) n++;
    });
    grid.hidden = !n;
    $("[data-empty]").hidden = !!n;
    $("[data-count]").textContent = state.q ? `${n} מוצרים` : "";
    qNote.hidden = !state.q;
    $("[data-q]", qNote).textContent = state.q;
  }
  const clear = () => {
    state.q = "";
    const url = new URL(location.href);
    url.searchParams.delete("q");
    history.replaceState(null, "", url.href);
    render();
  };
  $("[data-q-clear]").addEventListener("click", clear);
  $("[data-reset]").addEventListener("click", clear);
  render();
  initSwatches(grid);
  initCollChoices();
}

/* Collection choices: filter kit 3/6 (the add button follows the choice) and the
   "how many heads" tier cards (the CTA carries ?qty= to the product page). */
function initCollChoices() {
  const kitBtn = $("[data-kit-btn]");
  const syncKit = () => {
    const r = $('input[name="coll-kit"]:checked');
    if (!kitBtn || !r) return;
    const n = r.value === "6" ? 6 : 3;
    const kp = (Catalog.KITS || []).find((x) => x.n === n);
    const price = kp ? money(kp.price) : n === 6 ? "₪259" : "₪149";
    kitBtn.dataset.addKit = String(n);
    $("[data-kit-price]", kitBtn).textContent = price;
    kitBtn.setAttribute("aria-label", `להוספה לסל: ${n} פילטרים, ${price}`);
  };
  $$('input[name="coll-kit"]').forEach((r) => r.addEventListener("change", syncKit));
  syncKit();

  const box = $("[data-coll-qty]");
  if (!box) return;
  const cta = $("[data-qty-cta]", box);
  const syncQty = () => {
    const r = $('input[name="coll-qty"]:checked', box);
    if (!r || !cta) return;
    const n = Math.min(3, Math.max(1, Number(r.value) || 1));
    $("[data-qty-price]", cta).textContent = money(priceFor(n).price);
    cta.setAttribute("href", `product.html?id=head&qty=${n}`);
  };
  box.addEventListener("change", syncQty);
  syncQty();
  /* hide the heads choice when a search shows no head */
  const heads = $$('[data-pid^="head"]');
  new MutationObserver(() => { box.hidden = heads.every((h) => h.hidden); })
    .observe($("[data-grid]"), { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  box.hidden = heads.every((h) => h.hidden);
}

/* Color swatch on the main card: swaps the photo and carries ?color= into every link of the card. */
function initSwatches(root) {
  const card = $('[data-pid="head"]', root);
  if (!card) return;
  const links = $$("[data-color-link]", card);
  const imgs = $$("[data-swatch-imgs] img", card);
  const nameEl = $("[data-color-name]", card);
  const set = (input) => {
    const c = input.value;
    imgs.forEach((im) => {
      if (im.dataset.for === c) { im.loading = "eager"; im.classList.add("is-on"); } else im.classList.remove("is-on");
    });
    nameEl.textContent = input.dataset.name;
    links.forEach((a) => {
      const u = new URL(a.getAttribute("href"), location.href);
      u.searchParams.set("color", c);
      a.setAttribute("href", `product.html${u.search}`);
    });
  };
  $$('input[name="coll-color"]', card).forEach((r) => r.addEventListener("change", () => set(r)));
  const checked = $('input[name="coll-color"]:checked', card);
  if (checked && checked.value !== "black") set(checked);
}

/* ---------- Quiz (chat-style step flow) ---------- */
const STEPS = [
  { id: "start", stage: "היכרות", bot: ["שלום.", "3 שאלות קצרות על הבית שלכם, ובסוף המלצה עם מחיר: כמה ראשי מקלחת להזמין, והאם להוסיף פילטרים."], type: "start", cta: "להתחלה" },
  { id: "rooms", stage: "הבית שלכם", bot: ["נתחיל.", "כמה חדרי רחצה יש בבית?"], type: "single",
    options: [["1", "חדר רחצה אחד"], ["2", "2 חדרי רחצה"], ["3", "3 או יותר"]] },
  { id: "water", stage: "המים שלכם", bot: ["מה מוכר לכם מהמקלחת בבית? אפשר לבחור יותר מתשובה אחת."], type: "multi",
    options: [["chlorine", "ריח של כלור"], ["pipes", "צנרת ישנה בבניין"], ["rust", "מים עם חלודה אחרי הפסקת מים"], ["fine", "שום דבר מיוחד"]] },
  { id: "year", stage: "הפילטרים", bot: ["שאלה אחרונה: להוסיף פילטרים כבר עכשיו?", "בכל ראש יש פילטר אחד. אפשר להוסיף לכל ראש פילטר אחד, או ערכת שנה של 3 פילטרים, באותה קופסה."], type: "single",
    options: [["yes", "ערכת שנה: 3 פילטרים לכל ראש"], ["one", "פילטר אחד נוסף לכל ראש"], ["no", "לא, רק ראש המקלחת"], ["unsure", "עוד לא בטוחים"]] },
];

function recommend(s) {
  const qty = Math.min(3, Math.max(1, Number(s.rooms) || 1));
  const addon = s.year === "no" ? 0 : s.year === "one" ? 1 : 3;
  const water = s.water || [];
  const why = [];
  why.push(qty === 1 ? "ראש אחד לחדר הרחצה שלכם" : `ראש לכל אחד מ־${qty} חדרי הרחצה`);
  if (water.includes("chlorine")) why.push("ציינתם ריח של כלור. הפילטר מפחית טעם וריח של כלור");
  if (water.includes("pipes") || water.includes("rust")) why.push("הפילטר תופס חול, חלודה ומשקעים מהצנרת");
  if (s.year === "unsure") why.push("עם ערכת שנה, הפילטרים להחלפה כבר בבית כשהזרם ייחלש או כשריח הכלור יחזור");
  return { qty, addon, why };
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
  const barEl = $("[data-bar]");
  const questions = () => active().filter((st) => st.type !== "start").length;
  const setProgress = (done) => {
    const total = questions();
    const pct = Math.round((Math.min(total, Math.max(0, done - 1)) / total) * 100);
    pctEl.textContent = `${pct}%`;
    barEl?.style.setProperty("--p", pct / 100);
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
    stageEl.textContent = st.type === "start" ? st.stage : `שאלה ${i} מתוך ${questions()} · ${st.stage}`;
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
      input.innerHTML = `<button type="button" class="btn btn--primary quiz__go">${st.cta}</button>`;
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
      </div>${multi ? `<button type="button" class="btn btn--primary quiz__go" disabled>לשאלה הבאה</button>` : ""}`;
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
    setProgress(active().length + 1);
    stageEl.textContent = "ההמלצה שלכם";
    const r = recommend(state);
    await typing();
    bubble(state.name ? `${state.name}, הנה מה שהיינו בוחרים בשבילכם:` : "הנה מה שהיינו בוחרים בשבילכם:");
    await wait(250);
    const n = r.qty, a = r.addon, y = a === 3;
    const alt = a ? 0 : 3;
    const { price, save } = priceFor(n, a);
    const href = `product.html?id=head&qty=${n}&addon=${a}`;
    const altHref = `product.html?id=head&qty=${n}&addon=${alt}`;
    const IMG = (c) => `assets/img/${y ? "year-kit" : "head"}-${c}-square.webp`;
    const card = document.createElement("article");
    card.className = "rec";
    card.innerHTML = `
      <div class="rec__main">
        <div class="ph rec__media has-img" style="--ar: 1/1"><img class="ph__img" data-rec-img src="${IMG("black")}" alt="${y ? "ראש המקלחת ושלושה פילטרים להחלפה" : "ראש המקלחת המסנן"}" width="1200" height="1200" decoding="async" style="object-fit: contain">${n === BEST.qty && a === BEST.addon ? `<span class="badge badge--corner badge--accent">${esc(BEST.badge)}</span>` : ""}</div>
        <div class="rec__body">
          <p class="eyebrow">ההמלצה שלכם</p>
          <h2 class="rec__title">${n === 1 ? "ראש המקלחת" : `${n} ראשי מקלחת`}</h2>
          <p class="rec__sub">${a === 3 ? "עם ערכת שנה, הכול באותה קופסה" : a === 1 ? "עם פילטר נוסף לכל ראש, הכול באותה קופסה" : "בלי פילטרים נוספים. אפשר להזמין בהמשך"}</p>
          <ul class="rec__incl">
            <li>${n === 1 ? "ראש מקלחת, צינור, מתלה ופילטר אחד" : `${n} ראשי מקלחת, ולכל אחד צינור, מתלה ופילטר`}</li>
            ${a === 3 ? `<li>ערכת שנה: עוד 3 פילטרים לכל ראש (${3 * n} בסך הכול)</li>` : a === 1 ? `<li>עוד פילטר אחד לכל ראש${n > 1 ? ` (${n} בסך הכול)` : ""}</li>` : ""}
          </ul>
          ${r.why.length ? `<ul class="rec__why">${r.why.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}
          <p class="rec__price"><bdi>${money(price)}</bdi>${save ? ` <span class="badge badge--accent">חוסכים <bdi>${money(save)}</bdi></span>` : ""}</p>
          <fieldset class="shop-swatch rec__swatch">
            <legend class="shop-swatch__label">צבע: <span data-rec-color>שחור מט</span></legend>
            <label class="shop-swatch__opt" style="--sw: #2a2a2c"><input type="radio" name="rec-color" value="black" data-name="שחור מט" checked><span class="visually-hidden">שחור מט</span></label>
            <label class="shop-swatch__opt" style="--sw: #eeece7"><input type="radio" name="rec-color" value="white" data-name="לבן מט"><span class="visually-hidden">לבן מט</span></label>
          </fieldset>
          <a class="btn btn--primary btn--lg rec__cta" data-rec-link href="${href}&color=black">להמשך עם ההמלצה · <bdi>${money(price)}</bdi></a>
          <p class="rec__trust">משלוח חינם ממלאי בארץ · 30 יום להחליט</p>
          <a class="link rec__alt" data-rec-link href="${altHref}&color=black">${a ? "או בלי פילטרים נוספים" : "או עם ערכת שנה"} · <bdi>${money(priceFor(n, alt).price)}</bdi></a>
        </div>
      </div>
      <button type="button" class="quiz__skip rec__again" data-restart>להתחיל את השאלון מחדש</button>`;
    card.addEventListener("change", (e) => {
      const inp = e.target.closest('input[name="rec-color"]');
      if (!inp) return;
      $("[data-rec-img]", card).src = IMG(inp.value);
      $("[data-rec-color]", card).textContent = inp.dataset.name;
      $$("[data-rec-link]", card).forEach((a) => a.setAttribute("href", a.getAttribute("href").replace(/color=\w+/, `color=${inp.value}`)));
    });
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

/* ---------- FAQ: deep links open the answer; live search filters and opens matches ---------- */
function initFaq() {
  const open = () => {
    if (!location.hash) return;
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    const acc = t?.matches("details") ? t : t?.querySelector("details.acc");
    if (acc) acc.open = true;
  };
  open();
  window.addEventListener("hashchange", open);

  const input = $("[data-faq-q]");
  if (!input) return;
  const groups = $$(".faq-group");
  const accs = $$("details.acc");
  const nav = $(".faq-nav");
  const status = $("[data-faq-status]");
  const empty = $("[data-faq-empty]");
  const norm = (s) => String(s).toLowerCase().replace(/[\u0591-\u05C7״׳"'.,?!:-]/g, " ").replace(/\s+/g, " ").trim();
  const stem = (w) => w.replace(/^[הלבוש](?=..)/, "").replace(/(ים|ות)$/, "");
  const hay = new Map(accs.map((d) => [d, norm(d.textContent)]));
  let t;
  const run = () => {
    const words = norm(input.value).split(" ").filter((w) => w.length > 1).map(stem);
    const on = words.length > 0;
    let n = 0;
    accs.forEach((d) => {
      const hit = !on || words.every((w) => hay.get(d).includes(w));
      d.hidden = !hit;
      d.open = on && hit;
      if (on && hit) n++;
    });
    groups.forEach((g) => { g.hidden = on && !$$("details.acc:not([hidden])", g).length; });
    if (nav) nav.hidden = on;
    empty.hidden = !on || n > 0;
    status.textContent = on ? (n ? (n === 1 ? "נמצאה תשובה אחת" : `נמצאו ${n} תשובות`) : "") : "";
  };
  input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(run, 120); });
  input.addEventListener("keydown", (e) => { if (e.key === "Escape") { input.value = ""; run(); } });
  $("[data-faq-clear]")?.addEventListener("click", () => { input.value = ""; run(); input.focus(); });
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

({ collection: initCollection, quiz: initQuiz, faq: initFaq })[page]?.();
initSpy();
$$("[data-icon]").forEach((el) => { if (!el.firstChild) el.innerHTML = icon(el.dataset.icon); });
fixHashJump();
