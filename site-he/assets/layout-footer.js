/* ==========================================================================
   Footer (dark): newsletter with explicit consent, link columns (accordions on
   mobile), a service block (WhatsApp + hours), social, copyright.
   Owned by: foundation agent.
   ========================================================================== */
import { ICONS } from "./icons.js";
import { $, SUPPORT_EMAIL } from "./layout-util.js";
import { logoSvg } from "./layout-header.js";
import { subscribe, nativeSubmit } from "./popup.js";

const COLS = [
  { title: "קישורים מהירים", links: [
    ["כל המוצרים", "collection.html"],
    ["מעקב הזמנה", "track.html"],
    ["החזרות", "policies.html#returns"],
    ["תקנון", "policies.html#terms"],
    ["מדיניות פרטיות", "policies.html#privacy"],
    ["ביטול עסקה", "policies.html#cancel"],
  ] },
  { title: "מידע", links: [
    ["עלינו", "about.html"],
    ["שאלות נפוצות", "faq.html"],
    ["התקנה", "faq.html#install"],
    ["שאלון ההתאמה", "quiz.html"],
  ] },
];

const linkHtml = ([label, href, kind]) =>
  `<li><a href="${href}"${kind === "account" ? " data-account" : kind === "soon" ? " data-soon" : ""}>${label}</a></li>`;

function footerHtml() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer">
    <div class="footer__top">
      <section class="footer__nl" aria-labelledby="nl-title">
        <h2 class="footer__nl-title" id="nl-title">עדכונים מ־<bdi>MEYLI</bdi></h2>
        <p class="footer__nl-sub">מוצרים חדשים וטיפים לשגרת המקלחת, מדי פעם.</p>
        <form novalidate data-newsletter>
          <div class="nl-field">
            <label class="visually-hidden" for="nl-email">כתובת מייל</label>
            <input id="nl-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="כתובת מייל" required aria-describedby="nl-error">
            <button type="submit">להרשמה</button>
          </div>
          <label class="nl-check">
            <input type="checkbox" name="consent" required aria-describedby="nl-error">
            <span>מאשרים לקבל מ־<bdi>MEYLI</bdi> דיוור פרסומי במייל ואת <a href="policies.html#privacy">מדיניות הפרטיות</a>. אפשר להסיר את עצמכם בכל עת, בקישור שבכל מייל.</span>
          </label>
          <p class="nl-error" id="nl-error" data-nl-error aria-live="polite"></p>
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
        <section class="footer__service" aria-labelledby="fc-svc">
          <h2 id="fc-svc">שירות לקוחות</h2>
          <a class="footer__wa" href="#" data-wa hidden target="_blank" rel="noopener">${ICONS.whatsapp}<span>וואטסאפ</span></a>
          <a class="footer__mail" href="mailto:${SUPPORT_EMAIL}"><bdi dir="ltr">${SUPPORT_EMAIL}</bdi></a>
          <p class="footer__hours">א׳–ה׳ <bdi>9:00–18:00</bdi></p>
          <a class="footer__contact" href="faq.html#contact">יצירת קשר</a>
        </section>
      </div>
    </div>
    <div class="footer__bottom">
      <div class="footer__brand">
        <a class="footer__logo" href="index.html" aria-label="MEYLI, לדף הבית">${logoSvg()}</a>
        <p>© <bdi>${year}</bdi> <bdi>MEYLI</bdi> · מותג ישראלי</p>
      </div>
      <div class="footer__social">
        <a href="#" data-soon aria-label="אינסטגרם">${ICONS.instagram}</a>
        <a href="#" data-soon aria-label="טיקטוק">${ICONS.tiktok}</a>
      </div>
    </div>
  </footer>`;
}

export function mountFooter(host, toast) {
  host.innerHTML = footerHtml();
  // Payment icons: on Shopify the layout holds them in a <template> (rendered from the store's
  // real payment methods). The local preview has none, so nothing is shown there.
  const pay = document.querySelector("template[data-pay-icons]");
  if (pay && pay.content.querySelector(".pay-icon")) $(".footer__brand", host).append(pay.content.cloneNode(true));
  // columns: open on desktop, accordions on mobile
  const mq = window.matchMedia("(min-width: 900px)");
  const sync = () => host.querySelectorAll("[data-fcol]").forEach((d) => { d.open = mq.matches; });
  sync();
  mq.addEventListener("change", sync);
  host.querySelectorAll("[data-fcol] > summary").forEach((s) => s.addEventListener("click", (e) => { if (mq.matches) e.preventDefault(); }));

  const form = $("[data-newsletter]", host);
  const email = form.elements.email;
  const consent = form.elements.consent;
  const err = $("[data-nl-error]", form);
  const clear = () => { err.textContent = ""; };
  email.addEventListener("input", () => { if (email.getAttribute("aria-invalid") === "true") { email.removeAttribute("aria-invalid"); clear(); } });
  consent.addEventListener("change", () => { if (consent.checked) { consent.removeAttribute("aria-invalid"); clear(); } });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    email.setAttribute("aria-invalid", String(!ok));
    if (!ok) { err.textContent = "נראה שחסר משהו בכתובת המייל."; email.focus(); return; }
    consent.setAttribute("aria-invalid", String(!consent.checked));
    if (!consent.checked) { err.textContent = "כדי להירשם, סמנו את האישור לקבלת דיוור."; consent.focus(); return; }
    clear();
    const data = { email: email.value.trim(), tags: "newsletter,src-footer", consent: true };
    const status = await subscribe(data);
    if (status === "error") { err.textContent = "משהו לא עבר. נסו שוב בעוד רגע."; return; }
    if (status === "challenge") { nativeSubmit(data); return; } // Shopify's captcha page, then back here
    form.reset();
    toast("תודה. נרשמתם לעדכונים מ־MEYLI.");
  });
}
