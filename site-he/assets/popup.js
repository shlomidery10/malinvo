/* ==========================================================================
   popup.js - welcome offer popup: a 1:1 port of the MALINVO v22 offer popup
   (shopify_research/.../snippets/malinvo-offer-popup.liquid): same copy
   structure, layout, copper/cream palette, steps and animations, with the
   MEYLI offer: WELCOME30 = ₪30 off a first order from ₪349, once per customer
   (Shopify code discount gid://shopify/DiscountCodeNode/1501281648805).
   Loaded by layout.js (one import line). Styles: popup.css (lazy).
   Build note: the theme serves this file as popup.js.liquid (the live theme
   already has that name; Shopify refuses a plain popup.js beside it), which
   build_theme.py does for files that mention the image folder: assets/img/

   Exports subscribe() + nativeSubmit(), also used by the footer newsletter form.

   Steps (as v22)
   1 teaser: gift in a soft glow, "מחכה לכם הטבה / למקלחת הבאה"; rings scale in,
     the gift pops in, confetti cannons from both lower corners + a pop (420ms).
   2 the offer + email: "₪30 הנחה / על ההזמנה הראשונה".
   3 success: "הקוד בדרך אליכם" - the code is NOT shown on screen; it is emailed.
     Check draws, a small pop from the check, a confetti volley, then an endless
     gentle rain (phones included) until the popup closes.
   No sounds, no countdowns.

   How the code reaches the customer: the email is posted to Shopify's customer
   form (/contact, form_type=customer, contact[accepts_marketing]=true, tags
   newsletter + popup-welcome30). That subscribes the customer to email
   marketing, which triggers the Shopify Messaging automation "Welcome new
   subscribers with a discount email" (trigger: Customer subscribed to email
   marketing); that email carries WELCOME30. Same mechanism as v22.

   Rules (v22 timing)
   - Opens after 25s, or at 45% scroll, or on exit intent (desktop pointer, after
     15s on the page). Once per visit at most.
   - Never again after a close or after a signup (any form).
     Storage keys: meyli_popup {closed}, meyli_sub, meyli_popup_s.
   - Never on cart / checkout / challenge / account pages, or with ?utm_medium=email.
   - Waits (retries every 2s) while: another dialog or drawer is open (cart
     drawer, menu, search, app drawers), a field has focus, an add-to-cart click
     happened in the last 20s, or a buy box is on screen (product buy button /
     steps / BundleUp offers, the home offer box).
   - QA: ?popup=1 opens it after 1s and ignores the stored state.
         ?popup=3 opens straight on the success step (nothing is submitted or stored).

   Captcha: if Shopify answers the background post with its /challenge page
   (hCaptcha), the same form is posted natively in this tab (as v22 did); Shopify
   brings the visitor back with ?customer_posted=true and step 3 opens.
   Local (no window.Shopify): success is simulated.

   Motion: ./popup-fx.js (canvas confetti, no library) is fetched when the popup
   is about to open (a few seconds before the timer, at 30% scroll, or at the
   latest right before showModal), never on page load. The popup works without it.
   Reduced motion: the same steps with plain fades, no confetti, no pop.
   ========================================================================== */
import { isShopify, reducedMotion, currentOverlay } from "./layout-util.js";

export const WELCOME_CODE = "WELCOME30";
const STORE_KEY = "meyli_popup";      // { closed: ms } after a close
const SUB_KEY = "meyli_sub";          // "1" after any signup
const SESSION_KEY = "meyli_popup_s";  // shown in this visit
const POST_KEY = "meyli_popup_post";  // a native popup post is on its way (captcha)
/* v22 confetti colours: copper, dark copper, sand, gold, ink, blush, caramel */
const FX_COLORS = ["#b87a55", "#8f5434", "#e3b594", "#d9a441", "#0d1b1e", "#f0cbb0", "#c9935f"];
const DELAY_MS = 25000;       // old MALINVO: 25s
const SCROLL_AT = 0.45;       // old MALINVO: 45% of the page
const EXIT_AFTER_MS = 15000;  // exit intent counts only after 15s on the page
const FX_PREFETCH_MS = 4000;  // fetch the confetti module this long before the timer
const POPUP_TAGS = "newsletter,popup-welcome30";

/* ---------- storage (every access guarded) ---------- */
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
const ss = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } },
};
export const markSubscribed = () => ls.set(SUB_KEY, "1");
const isSubscribed = () => ls.get(SUB_KEY) === "1";
/* closed once = never again for this visitor (the old 14-day snooze is now permanent) */
function snoozed() {
  try { const o = JSON.parse(ls.get(STORE_KEY) || "{}"); return !!o.closed; } catch { return false; }
}

/* ---------- Shopify customer form ---------- */
const root = () => ((window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || "/").replace(/\/?$/, "/");
export const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim());

function fields({ email, tags, consent }) {
  const f = [["form_type", "customer"], ["utf8", "✓"], ["contact[email]", String(email).trim()], ["contact[tags]", tags]];
  if (consent) f.push(["contact[accepts_marketing]", "true"]);
  return f;
}

/**
 * subscribe({ email, tags, consent }) -> Promise<"ok" | "challenge" | "error">
 * Creates/updates the Shopify customer with the tags; marketing consent only when consent is true.
 */
export async function subscribe({ email, tags = "newsletter", consent = false }) {
  if (!isShopify()) {
    await new Promise((r) => setTimeout(r, 450)); // local demo: simulated success
    markSubscribed();
    return "ok";
  }
  try {
    const body = new URLSearchParams(fields({ email, tags, consent }));
    const res = await fetch(root() + "contact", {
      method: "POST", body, credentials: "same-origin", redirect: "follow",
      headers: { Accept: "text/html" },
    });
    const url = res.url || "";
    if (/\/challenge\b/.test(url)) return "challenge";
    if (!res.ok) return "error";
    if (/customer_posted=true/.test(url)) { markSubscribed(); return "ok"; }
    // Shopify re-renders the page with the form errors when it refuses the post.
    const html = await res.text();
    if (/customer_posted=true/.test(html) && !/class="[^"]*errors/.test(html)) { markSubscribed(); return "ok"; }
    return /\/challenge|h-captcha|hcaptcha/i.test(html) ? "challenge" : "error";
  } catch {
    return "error";
  }
}

/** nativeSubmit(data, target) - a real form POST (use from a click so a new tab isn't blocked). */
export function nativeSubmit(data, target = "_self") {
  const form = document.createElement("form");
  form.method = "post";
  form.action = root() + "contact";
  form.acceptCharset = "UTF-8";
  form.target = target;
  form.hidden = true;
  fields(data).forEach(([name, value]) => {
    const i = document.createElement("input");
    i.type = "hidden"; i.name = name; i.value = value;
    form.appendChild(i);
  });
  document.body.appendChild(form);
  form.submit();
  setTimeout(() => form.remove(), 0);
}

/* ---------- where it may show ---------- */
function blockedPage() {
  const p = location.pathname;
  const page = document.body?.dataset.page || "";
  if (/^\/(cart|checkout|checkouts|challenge|account|orders)\b/.test(p)) return true;
  if (/(^|\/)(cart|checkout)(\.html)?$/.test(p) || page === "cart" || page === "checkout") return true;
  if (/[?&]utm_medium=email\b/.test(location.search)) return true;
  return false;
}
const forcedStep = (location.search.match(/[?&]popup=([13])\b/) || [])[1];
const forced = !!forcedStep;

/* ---------- markup ---------- */
const X_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const GIFT_ICON = `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="10" y="29" width="44" height="27" rx="4" fill="#fffaf4"/><rect x="6" y="20" width="52" height="10" rx="3" fill="#eccdb4"/><path d="M32 20v36" stroke="#b87a55" stroke-width="7"/><path d="M32 20C24 20 15 17 17 10.5 19 5 29 8 32 20zM32 20c8 0 17-3 15-9.500C45 5 35 8 32 20z" fill="#fbf3ec"/></svg>`;
const CHECK_ICON = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="c" cx="32" cy="32" r="28" pathLength="1"/><path class="t" d="M20 33l8 8 17-18" pathLength="1"/></svg>' +
  /* the old small pop from the check (CSS only) */
  '<i style="--x:-70px;--y:-62px;--r:200deg"></i><i style="--x:64px;--y:-70px;--r:-160deg"></i><i style="--x:84px;--y:6px;--r:240deg"></i><i style="--x:58px;--y:68px;--r:-200deg"></i>' +
  '<i style="--x:-12px;--y:82px;--r:140deg"></i><i style="--x:-76px;--y:46px;--r:-240deg"></i><i style="--x:-90px;--y:-8px;--r:180deg"></i><i style="--x:10px;--y:-90px;--r:-120deg"></i>';
const ils = (n) => `<bdi dir="ltr">₪${n}</bdi>`;

function html() {
  return `
  <i class="mpop__ring mpop__ring--a" aria-hidden="true"></i>
  <i class="mpop__ring mpop__ring--b" aria-hidden="true"></i>
  <button type="button" class="mpop__x" data-mpop-close aria-label="סגירה">${X_ICON}</button>
  <canvas class="mpop__fx" aria-hidden="true" data-mpop-fx></canvas>
  <div class="mpop__stage" data-mpop-stage>

    <section class="mpop__step" data-s="1">
      <div class="mpop__ico mpop__r" style="--i:0" aria-hidden="true">${GIFT_ICON}</div>
      <h2 class="mpop__h" id="mpop-h1" tabindex="-1"><span class="mpop__r" style="--i:1">מחכה לכם הטבה</span><span class="mpop__r mpop__acc" style="--i:2">למקלחת הבאה</span></h2>
      <p class="mpop__p mpop__r" style="--i:3" id="mpop-d1">רוצים לגלות מה זה?</p>
      <button type="button" class="mpop__btn mpop__r" style="--i:4" data-mpop-next>כן, מגלים!</button>
      <button type="button" class="mpop__no mpop__r" style="--i:5" data-mpop-close>לא תודה, אוותר על ההטבה</button>
    </section>

    <section class="mpop__step" data-s="2">
      <h2 class="mpop__h" id="mpop-h2" tabindex="-1"><span class="mpop__r" style="--i:0">${ils(30)} הנחה</span><span class="mpop__r mpop__acc" style="--i:1">על ההזמנה הראשונה</span></h2>
      <p class="mpop__p mpop__p--sm mpop__r" style="--i:2" id="mpop-d2">הקוד נשלח אליכם למייל ומזינים אותו בקופה. בהזמנה מ-${ils(349)}, פעם אחת ללקוח.</p>
      <form class="mpop__form mpop__r" style="--i:3" novalidate data-mpop-form>
        <input class="mpop__in" id="mpop-email" name="email" type="email" dir="ltr" inputmode="email" autocomplete="email" enterkeyhint="send" placeholder="המייל שלכם" aria-label="המייל שלכם" required aria-describedby="mpop-err">
        <p class="mpop__err" id="mpop-err" role="status" aria-live="polite" data-mpop-err></p>
        <button type="submit" class="mpop__btn" data-mpop-submit><span>לקבלת ההנחה</span></button>
        <p class="mpop__consent">בהשארת המייל אתם מאשרים קבלת עדכונים והצעות מ-<bdi>MEYLI</bdi> במייל. אפשר להסיר את עצמכם בכל רגע.</p>
      </form>
      <button type="button" class="mpop__no mpop__r" style="--i:4" data-mpop-close>לא תודה, אוותר על ההטבה</button>
    </section>

    <section class="mpop__step" data-s="3">
      <div class="mpop__ok" aria-hidden="true">${CHECK_ICON}</div>
      <h2 class="mpop__h mpop__r" style="--i:1" id="mpop-h3" tabindex="-1"><span>הקוד בדרך אליכם</span></h2>
      <p class="mpop__p mpop__p--sm mpop__r" style="--i:2" id="mpop-d3">שלחנו אותו למייל. אם הוא לא בתיבה הראשית, שווה להציץ בספאם או בקידומים.</p>
      <button type="button" class="mpop__btn mpop__r" style="--i:3" data-mpop-close>ממשיכים לקנות</button>
    </section>

  </div>`;
}

/* ---------- css (lazy) + optional fx module ---------- */
const versioned = (file) => {
  const u = new URL(file, import.meta.url);
  u.search = new URL(import.meta.url).search; // same build version as this file
  return u.href;
};
let cssReady = null;
function loadCss() {
  if (cssReady) return cssReady;
  cssReady = new Promise((resolve) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = versioned("./popup.css");
    link.onload = () => resolve(true);
    link.onerror = () => resolve(false);
    document.head.appendChild(link);
  });
  return cssReady;
}
let fxReady = null;
function loadFx() {
  if (!fxReady) fxReady = import(versioned("./popup-fx.js")).catch(() => null);
  return fxReady;
}
let fx = null; // the module, once loaded (or null)
/* fetch the module, but never make the popup wait more than `cap` ms for it */
function fxIn(cap) {
  if (reducedMotion()) return Promise.resolve(null);
  return Promise.race([loadFx(), new Promise((r) => setTimeout(r, cap, null))]).then((m) => { if (m) fx = m; return fx; });
}
function fxCall(name, ...args) {
  if (!fx || typeof fx[name] !== "function" || reducedMotion()) return;
  try { fx[name](...args); } catch { /* motion is decoration: never break the popup */ }
}

/* ---------- dialog ---------- */
let dlg = null;
let stage = null;
let shown = false;
let lastFocus = null;
let done = false; // signed up in this popup
let fxTimer = 0;

function build() {
  dlg = document.createElement("dialog");
  dlg.className = "mpop";
  dlg.dir = "rtl";
  dlg.lang = "he";
  dlg.dataset.step = "1";
  dlg.setAttribute("aria-labelledby", "mpop-h1");
  dlg.setAttribute("aria-describedby", "mpop-d1");
  dlg.innerHTML = html();
  document.body.appendChild(dlg);
  stage = dlg.querySelector("[data-mpop-stage]");

  const form = dlg.querySelector("[data-mpop-form]");
  const email = form.elements.email;
  const err = dlg.querySelector("[data-mpop-err]");
  const btn = dlg.querySelector("[data-mpop-submit]");
  const setErr = (msg) => { err.textContent = msg || ""; };

  email.addEventListener("input", () => { if (email.getAttribute("aria-invalid") === "true") { email.removeAttribute("aria-invalid"); setErr(""); } });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (btn.getAttribute("aria-busy") === "true") return;
    const ok = validEmail(email.value);
    if (!ok) { email.setAttribute("aria-invalid", "true"); setErr("נראה שיש טעות בכתובת. אפשר לבדוק שוב?"); email.focus(); return; }
    email.removeAttribute("aria-invalid");
    setErr("");
    btn.setAttribute("aria-busy", "true");
    btn.disabled = true;
    const data = { email: email.value.trim(), tags: POPUP_TAGS, consent: true };
    const status = await subscribe(data);
    btn.removeAttribute("aria-busy");
    btn.disabled = false;
    if (status === "challenge") {
      // Shopify's captcha page, then back here with ?customer_posted=true (step 3 opens then)
      ss.set(POST_KEY, "1");
      done = true; close(); nativeSubmit(data, "_self");
      return;
    }
    if (status === "error") { setErr("משהו השתבש. אפשר לנסות שוב?"); return; }
    showDone();
  });

  dlg.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest("[data-mpop-close]")) { close(); return; }
    if (t.closest("[data-mpop-next]")) { swap(2); }
  });
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); }); // Esc
  dlg.addEventListener("keydown", trapTab);
}

function trapTab(e) {
  if (e.key !== "Tab") return;
  const f = Array.from(dlg.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])'))
    .filter((el) => el.getClientRects().length && !el.closest("[hidden]"));
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function setStep(n, focusEl) {
  dlg.dataset.step = String(n);
  dlg.setAttribute("aria-labelledby", "mpop-h" + n);
  dlg.setAttribute("aria-describedby", "mpop-d" + n);
  dlg.scrollTop = 0;
  const f = focusEl || dlg.querySelector("#mpop-h" + n);
  if (f) f.focus({ preventScroll: true });
  clearTimeout(fxTimer);
  if (n === 3) {
    // step 3: one volley, then the endless gentle rain behind the text (as the old popup)
    if (reducedMotion()) return;
    const t = performance.now();
    fxIn(2500).then(() => {
      fxTimer = setTimeout(() => {
        if (!dlg.open || dlg.dataset.step !== "3" || !fx) return;
        dlg.dataset.fx = "rain";
        fxCall("celebrate", dlg.querySelector("[data-mpop-fx]"), { rain: true, colors: FX_COLORS });
      }, Math.max(0, 300 - (performance.now() - t)));
    });
  } else if (dlg.dataset.fx === "rain") {
    delete dlg.dataset.fx;
    fxCall("stopCelebrate");
  }
}

function swap(n) {
  const focusEl = n === 2 ? dlg.querySelector("#mpop-email") : null;
  if (reducedMotion()) { setStep(n, focusEl); return; }
  stage.classList.add("is-out");
  setTimeout(() => { setStep(n, focusEl); stage.classList.remove("is-out"); }, 160);
}

function showDone() {
  done = true;
  markSubscribed();
  swap(3);
  window.dataLayer?.push?.({ event: "popup_submit", popup: "welcome30" });
}

async function open(step = 1) {
  if (shown) return;
  shown = true;
  // css + the confetti module (usually already fetched a few seconds earlier)
  await Promise.all([loadCss(), fxIn(1500)]);
  if (!dlg) build();
  if (typeof dlg.showModal !== "function") return;
  if (!forced) ss.set(SESSION_KEY, "1");
  lastFocus = document.activeElement;
  document.documentElement.classList.add("mpop-lock");
  dlg.showModal();
  setStep(step, dlg.querySelector("#mpop-h" + step));
  // step 1: corner cannons + pop once the gift has popped in (old timing: 420ms)
  if (step !== 3) fxTimer = setTimeout(() => { if (dlg.open) fxCall("celebrate", dlg.querySelector("[data-mpop-fx]"), { colors: FX_COLORS }); }, 420);
  window.dataLayer?.push?.({ event: "popup_view", popup: "welcome30" });
}

function close() {
  if (!dlg || !dlg.open || dlg.classList.contains("is-out")) return;
  if (!done && !isSubscribed() && !forced) ls.set(STORE_KEY, JSON.stringify({ closed: Date.now() }));
  clearTimeout(fxTimer);
  const finish = () => {
    fxCall("stopAll");
    delete dlg.dataset.fx;
    dlg.classList.remove("is-out");
    dlg.close();
    document.documentElement.classList.remove("mpop-lock");
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  };
  if (reducedMotion()) { finish(); return; }
  dlg.classList.add("is-out");
  setTimeout(finish, 200);
}

/* ---------- triggers ---------- */
function eligible() {
  if (forced) return true;
  return !blockedPage() && !isSubscribed() && !snoozed() && ss.get(SESSION_KEY) !== "1";
}

const t0 = performance.now();
let lastAdd = -Infinity;

function busyNow() {
  if (currentOverlay()) return true; // our own drawers / menu / search
  if (document.querySelector("dialog[open]:not(.mpop)")) return true;
  if (document.documentElement.classList.contains("is-locked")) return true; // something holds the scroll (a drawer)
  if (openDrawer()) return true; // app cart drawers (Cartify etc.)
  const a = document.activeElement;
  if (a && a !== document.body && a.matches?.("input, textarea, select, [contenteditable]")) return true;
  if (performance.now() - lastAdd < 20000) return true;
  if (getComputedStyle(document.body).overflow === "hidden" || getComputedStyle(document.documentElement).overflowY === "hidden") return true;
  if (buyBoxOnScreen()) return true;
  return false;
}
/* a visible app cart drawer / side panel */
function openDrawer() {
  return Array.from(document.querySelectorAll('[id*="cartify" i][class*="open" i], [class*="cart-drawer" i][class*="open" i], [class*="cart-drawer" i][open], .drawer.is-open, [data-cart-drawer][open]'))
    .some((el) => { const r = el.getBoundingClientRect(); return r.width > 40 && r.height > 40 && r.right > 0 && r.left < innerWidth; });
}

/* A buy box on screen: the product buy button / steps / BundleUp offers, or the home offer box. */
const BUY_BOX = "[data-add-main], .pdp-form, .bundle-offers, .bundle-offer-card, [id^='bundle-up'], [data-offer]";
function buyBoxOnScreen() {
  return Array.from(document.querySelectorAll(BUY_BOX)).some((el) => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.width > 0 && r.bottom > 0 && r.top < innerHeight;
  });
}

let retry = 0;
function trigger() {
  if (shown || !eligible()) return;
  if (busyNow() && !forced) {
    loadFx(); // about to open: have the confetti ready
    clearTimeout(retry);
    retry = setTimeout(trigger, 2000);
    return;
  }
  teardown();
  open(forcedStep === "3" ? 3 : 1);
}

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (max <= 0) return;
  const f = scrollY / max;
  if (f >= 0.3 && !reducedMotion()) loadFx(); // getting close: fetch the confetti now
  if (f >= SCROLL_AT) trigger();
}
function onExit(e) {
  if (e.relatedTarget || e.clientY > 0) return;
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (performance.now() - t0 < EXIT_AFTER_MS) return;
  trigger();
}
function onAddClick(e) {
  if (e.target.closest?.('[data-add-main], [data-add-float], [name="add"], form[action*="/cart/add"] [type="submit"], #bundle-up button, [data-open-cart]')) lastAdd = performance.now();
}

let timer = 0;
let preTimer = 0;
function teardown() {
  clearTimeout(timer);
  clearTimeout(preTimer);
  removeEventListener("scroll", onScroll);
  document.removeEventListener("mouseout", onExit);
}

function init() {
  // back from a native popup post (captcha): show the success step once
  if (ss.get(POST_KEY) === "1" && /[?&]customer_posted=true/.test(location.search)) {
    try { sessionStorage.removeItem(POST_KEY); } catch { /* ignore */ }
    try { history.replaceState(null, "", location.pathname + location.search.replace(/([?&])customer_posted=true&?/, "$1").replace(/[?&]$/, "") + location.hash); } catch { /* ignore */ }
    markSubscribed(); done = true;
    open(3);
    return;
  }
  if (!eligible()) return;
  document.addEventListener("click", onAddClick, true);
  if (forced) { timer = setTimeout(trigger, 1000); return; }
  // the same rules on every screen size (old MALINVO): 25s, 45% scroll, exit intent
  timer = setTimeout(trigger, DELAY_MS);
  preTimer = setTimeout(() => { if (!reducedMotion()) loadFx(); }, DELAY_MS - FX_PREFETCH_MS);
  addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("mouseout", onExit);
  // fetch the (small) css when the browser is idle, so opening never waits on it.
  (window.requestIdleCallback || ((f) => setTimeout(f, 3000)))(() => { loadCss(); });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
else init();
