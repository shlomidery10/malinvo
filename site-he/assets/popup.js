/* ==========================================================================
   popup.js - welcome offer popup: full-screen 3-step dialog (teaser -> email ->
   code), ported from the MALINVO offer popup and adapted to MEYLI.
   WELCOME30 = ₪30 off, order from ₪349, once per customer
   (Shopify code discount gid://shopify/DiscountCodeNode/1501281648805).
   Loaded by layout.js (one import line). Styles: popup.css (loaded lazily, so
   nothing on the page moves before the popup opens).

   Exports subscribe() + nativeSubmit(), also used by the footer newsletter form.

   Rules
   - Shows once: after 12s, or 50% scroll, or exit intent (desktop pointer).
     Phones: a bottom sheet (popup.css), opened on the 2nd page view of the visit
     or after 30s on the first one (no scroll trigger); never in the first 5s.
   - Never again for 14 days after a close; never after a signup (any form).
   - Never on cart / checkout / challenge / account pages, or with ?utm_medium=email.
   - Waits while: another dialog or drawer is open, a field has focus, an
     add-to-cart click happened in the last 20s, or a buy box is on screen
     (product page buy button / steps / BundleUp offers, the home offer box).
   - QA: ?popup=1 opens it after 1s and ignores the stored state.

   Shopify mode: POST /contact (form_type=customer). If Shopify answers with its
   /challenge page (hCaptcha), the code is shown anyway and a button submits the
   same form natively in a new tab, where the captcha can be solved.
   Local (no window.Shopify): success is simulated.

   Motion (optional module ./popup-fx.js, loaded with a guarded dynamic import
   only after a signup succeeds, so a normal visit never downloads it; the popup
   works fully without it; the rings on open are CSS only). Calls made here:
     ringsIn(dialogEl)          on open; the module adds its ring layer inside the
                                dialog (our CSS rings [data-mpop-ring] hide then;
                                without the module they animate in by CSS).
     burst(okIconEl, { palette: "mixed" })     step 3; confetti from the check
                                icon, on a temporary canvas inside the dialog.
     rain(canvas, { palette: "mixed", duration })  step 3, after the burst, on
                                [data-mpop-fx] (full-screen, behind the text).
                                Not on phones.
     stopRain() / stopAll()     on step change / close.
   Reduced motion: none of the fx calls are made.
   ========================================================================== */
import { isShopify, reducedMotion, currentOverlay } from "./layout-util.js";

export const WELCOME_CODE = "WELCOME30";
const STORE_KEY = "meyli_popup";      // { closed: ms } after a close
const SUB_KEY = "meyli_sub";          // "1" after any signup
const SESSION_KEY = "meyli_popup_s";  // shown in this visit
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;
const DELAY_MS = 12000;
const MOBILE_QUIET_MS = 5000;
const MOBILE_DELAY_MS = 30000;  // phones, 1st page view of the visit
const PV_KEY = "meyli_pv";        // page views in this visit
const POPUP_TAGS = "newsletter,popup-welcome30";
const FX_PALETTE = "mixed";   // popup-fx.js: ink, warm stone, mint, white (hairlines on the light ones)
const RAIN_MS = 120000;       // the rain keeps falling while the code is on screen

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
function snoozed() {
  try { const o = JSON.parse(ls.get(STORE_KEY) || "{}"); return !!o.closed && Date.now() - o.closed < SNOOZE_MS; } catch { return false; }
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
const forced = /[?&]popup=1\b/.test(location.search);
const isPhone = () => matchMedia("(max-width: 639px), (pointer: coarse) and (max-width: 899px)").matches;
const ON_PRODUCT = () => (document.body?.dataset.page || "") === "product";

/* ---------- markup ---------- */
const X_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const GIFT_ICON = `<svg viewBox="0 0 64 64" fill="none" stroke="#1d1d1f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
  <rect x="10" y="29" width="44" height="27" rx="4" fill="#ffffff"/>
  <rect x="6" y="20" width="52" height="10" rx="3" fill="#f5f4f1"/>
  <path d="M32 20v36" stroke="#d9ffd7" stroke-width="7"/>
  <path d="M28.5 20v36M35.5 20v36" stroke-width="1.6"/>
  <path d="M32 20C24 20 15 17 17 10.5 19 5 29 8 32 20zM32 20c8 0 17-3 15-9.5C45 5 35 8 32 20z" fill="#d9ffd7"/>
</svg>`;
const CHECK_ICON = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="c" cx="32" cy="32" r="28" pathLength="1"/><path class="t" d="M20 33l8 8 17-18" pathLength="1"/></svg>';
const ils = (n) => `<bdi dir="ltr">₪${n}</bdi>`;

function html() {
  const cta = ON_PRODUCT()
    ? '<button type="button" class="mpop__btn mpop__r" style="--i:4" data-mpop-close>לבחירת חבילה וצבע</button>'
    : '<a class="mpop__btn mpop__r" style="--i:4" href="product.html?id=head">לבחירת חבילה וצבע</a>';
  return `
  <i class="mpop__ring mpop__ring--a" data-mpop-ring aria-hidden="true"></i>
  <i class="mpop__ring mpop__ring--b" data-mpop-ring aria-hidden="true"></i>
  <canvas class="mpop__fx" aria-hidden="true" data-mpop-fx></canvas>
  <button type="button" class="mpop__x" data-mpop-close aria-label="סגירה">${X_ICON}</button>
  <div class="mpop__stage" data-mpop-stage>
    <img class="mpop__logo" src="assets/img/meyli-logo-dark.svg" alt="MEYLI" width="806" height="180" decoding="async">

    <section class="mpop__step" data-s="1">
      <div class="mpop__ico mpop__r" style="--i:0" aria-hidden="true">${GIFT_ICON}</div>
      <h2 class="mpop__h" id="mpop-h1" tabindex="-1">
        <span class="mpop__r" style="--i:1">${ils(30)} הנחה</span>
        <span class="mpop__r" style="--i:2"><span class="mpop__mark">על ההזמנה הראשונה</span></span>
      </h2>
      <p class="mpop__p mpop__r" style="--i:3" id="mpop-d1">השאירו מייל, והקוד יופיע כאן על המסך.</p>
      <button type="button" class="mpop__btn mpop__r" style="--i:4" data-mpop-next>לקבלת ההטבה</button>
      <button type="button" class="mpop__no mpop__r" style="--i:5" data-mpop-close>לא עכשיו</button>
    </section>

    <section class="mpop__step" data-s="2">
      <h2 class="mpop__h mpop__h--md" id="mpop-h2" tabindex="-1">
        <span class="mpop__r" style="--i:0">עוד צעד קטן,</span>
        <span class="mpop__r" style="--i:1"><span class="mpop__mark">והקוד אצלכם</span></span>
      </h2>
      <p class="mpop__p mpop__p--sm mpop__r" style="--i:2" id="mpop-d2">בהזמנה מ-${ils(349)}, פעם אחת ללקוח.</p>
      <form class="mpop__form mpop__r" style="--i:3" novalidate data-mpop-form>
        <label class="visually-hidden" for="mpop-email">כתובת מייל</label>
        <input class="mpop__in" id="mpop-email" name="email" type="email" dir="ltr" inputmode="email" autocomplete="email" enterkeyhint="send" placeholder="כתובת מייל" required aria-describedby="mpop-err">
        <label class="mpop__check">
          <input type="checkbox" name="consent" required aria-describedby="mpop-err">
          <span>אני מאשר/ת לקבל עדכונים ומבצעים מ-<bdi>MEYLI</bdi> במייל. אפשר להסיר בכל עת. <a href="policies.html#privacy">מדיניות הפרטיות</a></span>
        </label>
        <p class="mpop__err" id="mpop-err" aria-live="polite" data-mpop-err></p>
        <button type="submit" class="mpop__btn" data-mpop-submit><span>לקבלת הקוד</span></button>
      </form>
      <button type="button" class="mpop__no mpop__r" style="--i:4" data-mpop-close>לא עכשיו</button>
    </section>

    <section class="mpop__step" data-s="3">
      <div class="mpop__ok" aria-hidden="true">${CHECK_ICON}</div>
      <h2 class="mpop__h mpop__h--md mpop__r" style="--i:1" id="mpop-h3" tabindex="-1">הקוד שלכם</h2>
      <div class="mpop__code mpop__r" style="--i:2">
        <output dir="ltr" data-mpop-code>${WELCOME_CODE}</output>
        <button type="button" class="mpop__copy" data-mpop-copy aria-live="polite">העתקה</button>
      </div>
      <p class="mpop__p mpop__p--sm mpop__r" style="--i:3" id="mpop-d3">${ils(30)} הנחה בהזמנה מ-${ils(349)}, פעם אחת ללקוח. מזינים את הקוד בקופה.</p>
      <div class="mpop__confirm" data-mpop-confirm hidden>
        <p>כדי להשלים את ההרשמה לעדכונים, נדרש אישור קצר נגד ספאם בחלון חדש.</p>
        <button type="button" class="mpop__link" data-mpop-native>לאישור ההרשמה</button>
      </div>
      ${cta}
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
function fxCall(name, ...args) {
  if (!fx || typeof fx[name] !== "function" || reducedMotion()) return;
  try { fx[name](...args); } catch { /* motion is decoration: never break the popup */ }
}

/* ---------- dialog ---------- */
let dlg = null;
let stage = null;
let shown = false;
let lastFocus = null;
let lastData = null;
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
  const consent = form.elements.consent;
  const err = dlg.querySelector("[data-mpop-err]");
  const btn = dlg.querySelector("[data-mpop-submit]");
  const setErr = (msg) => { err.textContent = msg || ""; };

  email.addEventListener("input", () => { if (email.getAttribute("aria-invalid") === "true") { email.removeAttribute("aria-invalid"); setErr(""); } });
  consent.addEventListener("change", () => { if (consent.checked) { consent.removeAttribute("aria-invalid"); setErr(""); } });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (btn.getAttribute("aria-busy") === "true") return;
    const ok = validEmail(email.value);
    email.setAttribute("aria-invalid", String(!ok));
    if (!ok) { setErr("נראה שחסר משהו בכתובת המייל."); email.focus(); return; }
    consent.setAttribute("aria-invalid", String(!consent.checked));
    if (!consent.checked) { setErr("כדי לקבל את הקוד, סמנו את האישור לקבלת עדכונים במייל."); consent.focus(); return; }
    setErr("");
    btn.setAttribute("aria-busy", "true");
    btn.disabled = true;
    lastData = { email: email.value.trim(), tags: POPUP_TAGS, consent: true };
    const status = await subscribe(lastData);
    btn.removeAttribute("aria-busy");
    btn.disabled = false;
    if (status === "error") { setErr("משהו לא עבר. נסו שוב בעוד רגע."); return; }
    showDone(status === "challenge");
  });

  dlg.addEventListener("click", (e) => {
    const t = e.target;
    if (t.closest("[data-mpop-close]")) { close(); return; }
    if (t.closest("[data-mpop-next]")) { swap(2); return; }
    if (t.closest("[data-mpop-copy]")) { copyCode(t.closest("[data-mpop-copy]")); return; }
    if (t.closest("[data-mpop-native]") && lastData) {
      nativeSubmit(lastData, "_blank");
      markSubscribed();
      dlg.querySelector("[data-mpop-confirm]").hidden = true;
    }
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
    if (reducedMotion()) return;
    const t = performance.now();
    loadFx().then((mod) => {
      fx = mod;
      fxTimer = setTimeout(() => {
        if (!dlg.open || dlg.dataset.step !== "3") return;
        fxCall("burst", dlg.querySelector(".mpop__ok"), { palette: FX_PALETTE });
        if (isPhone()) return; // no long rain on phones
        dlg.dataset.fx = "rain";
        fxCall("rain", dlg.querySelector("[data-mpop-fx]"), { palette: FX_PALETTE, duration: RAIN_MS });
      }, Math.max(0, 260 - (performance.now() - t)));
    });
  } else {
    delete dlg.dataset.fx;
    fxCall("stopRain");
  }
}

function swap(n) {
  const focusEl = n === 2 ? dlg.querySelector("#mpop-email") : null;
  if (reducedMotion()) { setStep(n, focusEl); return; }
  stage.classList.add("is-out");
  setTimeout(() => { setStep(n, focusEl); stage.classList.remove("is-out"); }, 160);
}

function showDone(needsConfirm) {
  if (needsConfirm) markSubscribed(); // the code is shown, so it never comes back
  dlg.querySelector("[data-mpop-confirm]").hidden = !needsConfirm;
  swap(3);
  window.dataLayer?.push?.({ event: "popup_submit", popup: "welcome30" });
}

async function copyCode(btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(WELCOME_CODE); ok = true; } catch {
    const r = document.createRange();
    r.selectNodeContents(dlg.querySelector("[data-mpop-code]"));
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    try { ok = document.execCommand("copy"); } catch { ok = false; }
  }
  btn.textContent = ok ? "הועתק ✓" : "סמנו והעתיקו";
  btn.classList.toggle("is-done", ok);
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.textContent = "העתקה"; btn.classList.remove("is-done"); }, 2400);
}

async function open() {
  if (shown) return;
  shown = true;
  await loadCss(); // the fx module is loaded only after a signup (setStep 3)
  if (!dlg) build();
  if (typeof dlg.showModal !== "function") return;
  ss.set(SESSION_KEY, "1");
  lastFocus = document.activeElement;
  if (fx && typeof fx.ringsIn === "function" && !reducedMotion()) dlg.dataset.rings = "fx"; // module owns the rings
  document.documentElement.classList.add("mpop-lock");
  dlg.showModal();
  setStep(1, dlg.querySelector("#mpop-h1"));
  fxCall("ringsIn", dlg);
  window.dataLayer?.push?.({ event: "popup_view", popup: "welcome30" });
}

function close() {
  if (!dlg || !dlg.open || dlg.classList.contains("is-out")) return;
  if (!isSubscribed() && !forced) ls.set(STORE_KEY, JSON.stringify({ closed: Date.now() }));
  clearTimeout(fxTimer);
  const done = () => {
    fxCall("stopAll");
    delete dlg.dataset.fx;
    dlg.classList.remove("is-out");
    dlg.close();
    document.documentElement.classList.remove("mpop-lock");
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  };
  if (reducedMotion()) { done(); return; }
  dlg.classList.add("is-out");
  setTimeout(done, 200);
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
  const a = document.activeElement;
  if (a && a !== document.body && a.matches?.("input, textarea, select, [contenteditable]")) return true;
  if (performance.now() - lastAdd < 20000) return true;
  if (isPhone() && performance.now() - t0 < MOBILE_QUIET_MS) return true;
  if (getComputedStyle(document.body).overflow === "hidden") return true; // an app drawer (Cartify) holds the scroll
  if (buyBoxOnScreen()) return true;
  return false;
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
    clearTimeout(retry);
    retry = setTimeout(trigger, 2000);
    return;
  }
  teardown();
  open();
}

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (max > 0 && scrollY / max >= 0.5) trigger();
}
function onExit(e) {
  if (e.relatedTarget || e.clientY > 0) return;
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  trigger();
}
function onAddClick(e) {
  if (e.target.closest?.('[data-add-main], [data-add-float], [name="add"], form[action*="/cart/add"] [type="submit"], #bundle-up button, [data-open-cart]')) lastAdd = performance.now();
}

let timer = 0;
function teardown() {
  clearTimeout(timer);
  removeEventListener("scroll", onScroll);
  document.removeEventListener("mouseout", onExit);
}

function init() {
  if (!eligible()) return;
  document.addEventListener("click", onAddClick, true);
  if (forced) { timer = setTimeout(trigger, 1000); return; }
  if (isPhone()) {
    // phones: 2nd page view of the visit, or 30s on the first; no scroll trigger
    timer = setTimeout(trigger, pageViews >= 2 ? MOBILE_QUIET_MS + 1000 : MOBILE_DELAY_MS);
  } else {
    timer = setTimeout(trigger, DELAY_MS);
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onExit);
  }
  // fetch the (small) css when the browser is idle, so opening never waits on it.
  // The motion module is not fetched here: only after a signup.
  (window.requestIdleCallback || ((f) => setTimeout(f, 3000)))(() => { loadCss(); });
}

const pageViews = (() => { const n = Number(ss.get(PV_KEY) || 0) + 1; ss.set(PV_KEY, String(n)); return n; })();

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
else init();
