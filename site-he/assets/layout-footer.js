/* ==========================================================================
   Footer (dark): newsletter, two link columns (accordions on mobile),
   language + currency pills, social, copyright. Owned by: foundation agent.
   ========================================================================== */
import { ICONS } from "./icons.js";
import { $ } from "./layout-util.js";

const COLS = [
  { title: "קישורים מהירים", links: [
    ["כל המוצרים", "collection.html"],
    ["ההזמנות שלי", "#", "account"],
    ["החזרות והחזרים", "policies.html#returns"],
    ["תוכנית שותפים", "#", "soon"],
    ["סיטונאות", "#", "soon"],
    ["יצירת קשר", "faq.html#contact"],
    ["תקנון", "policies.html#terms"],
    ["מדיניות פרטיות", "policies.html#privacy"],
    ["ביטול עסקה", "policies.html#cancel"],
  ] },
  { title: "למידה", links: [
    ["עלינו", "about.html"],
    ["מדריכים", "learn.html"],
    ["שאלות נפוצות ותמיכה", "faq.html"],
    ["התקנה", "learn.html#install"],
  ] },
];

const linkHtml = ([label, href, kind]) =>
  `<li><a href="${href}"${kind === "account" ? " data-account" : kind === "soon" ? " data-soon" : ""}>${label}</a></li>`;

function footerHtml() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer">
    <div class="footer__top">
      <section aria-labelledby="nl-title">
        <h2 class="footer__nl-title" id="nl-title">הניוזלטר של <bdi>MEYLI</bdi></h2>
        <form novalidate data-newsletter>
          <div class="nl-field">
            <label class="visually-hidden" for="nl-email">כתובת מייל</label>
            <input id="nl-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="כתובת מייל" required>
            <button type="submit">להרשמה</button>
          </div>
          <p class="nl-error" data-nl-error aria-live="polite"></p>
          <div class="nl-consent">
            <span class="nl-badge" aria-hidden="true">תג<br>אמינות</span>
            <p>מתעדכנים ראשונים. בהרשמה אתם מאשרים לקבל מאיתנו דיוור שיווקי ומסכימים ל<a href="policies.html#privacy" style="text-decoration:underline">מדיניות הפרטיות</a>. אפשר להסיר את עצמכם בכל רגע.</p>
          </div>
        </form>
      </section>
      <div class="footer__cols">
        ${COLS.map((c, i) => `
        <nav class="footer__col" aria-labelledby="fc-${i}">
          <details data-fcol>
            <summary><h2 id="fc-${i}">${c.title}</h2>${ICONS.plus}</summary>
            <ul>${c.links.map(linkHtml).join("")}</ul>
          </details>
        </nav>`).join("")}
      </div>
    </div>
    <div class="footer__locale">
      <button class="pill-select" type="button" data-locale><span>עברית</span>${ICONS.chevron}</button>
      <button class="pill-select" type="button" data-locale><span>ישראל <bdi>ILS</bdi></span>${ICONS.chevron}</button>
    </div>
    <div class="footer__bottom">
      <p>© <bdi>${year}</bdi> <bdi>MEYLI</bdi></p>
      <div class="footer__social">
        <a href="#" data-soon aria-label="אינסטגרם">${ICONS.instagram}</a>
        <a href="#" data-soon aria-label="טיקטוק">${ICONS.tiktok}</a>
      </div>
    </div>
  </footer>`;
}

export function mountFooter(host, toast) {
  host.innerHTML = footerHtml();
  // columns: open on desktop, accordions on mobile
  const mq = window.matchMedia("(min-width: 900px)");
  const sync = () => host.querySelectorAll("[data-fcol]").forEach((d) => { d.open = mq.matches; });
  sync();
  mq.addEventListener("change", sync);
  host.querySelectorAll("[data-fcol] > summary").forEach((s) => s.addEventListener("click", (e) => { if (mq.matches) e.preventDefault(); }));

  const form = $("[data-newsletter]", host);
  const email = form.elements.email;
  const err = $("[data-nl-error]", form);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    email.setAttribute("aria-invalid", String(!ok));
    if (!ok) { err.textContent = "צריך כתובת מייל תקינה."; email.focus(); return; }
    err.textContent = "";
    form.reset();
    toast("תודה! ההרשמה תחובר בשלב Shopify");
  });
}
