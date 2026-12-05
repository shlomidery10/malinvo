/* ==========================================================================
   Footer (dark): link columns (accordions on
   mobile), a service block (WhatsApp + hours), social, copyright.
   Owned by: foundation agent.
   ========================================================================== */
import { ICONS } from "./icons.js";
import { $, SUPPORT_EMAIL } from "./layout-util.js";
import { logoSvg } from "./layout-header.js";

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

/* Social profiles. OWNER-TODO: swap "#" + data-soon for the real profile URLs. */
const SOCIAL = [["instagram", "אינסטגרם"], ["tiktok", "טיקטוק"], ["facebook", "פייסבוק"], ["youtube", "יוטיוב"], ["pinterest", "פינטרסט"]];

const linkHtml = ([label, href, kind]) =>
  `<li><a href="${href}"${kind === "account" ? " data-account" : kind === "soon" ? " data-soon" : ""}>${label}</a></li>`;

/* Trust strip at the top of the footer: the three promises a buyer looks for, in Hebrew. */
const TRUST = [
  ['<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/>', "משלוח חינם", "לכל הארץ, עם מעקב"],
  ['<path d="M12 3l7 3v5.5c0 4.2-2.9 7.9-7 9.5-4.1-1.6-7-5.3-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>', "30 יום לנסות", "כסף בחזרה אם לא מתאים"],
  ['<rect x="5" y="10.5" width="14" height="10" rx="2.2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/>', "תשלום מאובטח", "חיבור מוצפן"],
];
const trustHtml = () => `
    <ul class="footer__trust" role="list">${TRUST.map(([d, t, s]) => `
      <li><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg><span><strong>${t}</strong><small>${s}</small></span></li>`).join("")}
    </ul>`;

/* Local preview only: on Shopify the layout holds the store's real payment icons in a <template>.
   (Path split so the build does not treat this module as an asset-path file.) */
const PAY_LOCAL = ["visa", "mastercard", "isracard", "applepay", "googlepay"];
const payLocalHtml = () => `<div class="pay-trust pay-trust--icons"><ul class="pay-trust__icons" role="list" aria-label="אמצעי תשלום">${PAY_LOCAL.map((b) =>
  `<li><img class="pay-icon" src="${"assets/" + "img"}/pay-${b}.webp" alt="${b}" width="44" height="28" loading="lazy" decoding="async"></li>`).join("")}</ul></div>`;

function footerHtml() {
  return `
  <footer class="site-footer">${trustHtml()}
    <div class="footer__top">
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
          <a class="footer__mail" href="mailto:${SUPPORT_EMAIL}">
            <span class="footer__mail-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></svg></span>
            <span class="footer__mail-txt"><strong>כתבו לנו במייל</strong><small><bdi dir="ltr">${SUPPORT_EMAIL}</bdi></small></span>
          </a>
          <p class="footer__hours">עונים בימים א׳–ה׳, בין <bdi>9:00</bdi> ל־<bdi>18:00</bdi></p>
        </section>
      </div>
    </div>
    <div class="footer__bottom">
      <div class="footer__brand">
        <a class="footer__logo" href="index.html" aria-label="MEYLI, לדף הבית">${logoSvg()}</a>
        <p class="footer__tag">עשר הדקות הכי טובות שלכם ביום, עכשיו עם מים מסוננים.</p>
      </div>
      <section class="footer__follow" aria-labelledby="fc-follow">
        <h2 id="fc-follow">עקבו אחרינו</h2>
        <ul class="footer__social" role="list">${SOCIAL.map(([k, label]) => `
          <li><a href="#" data-soon aria-label="${label}" title="${label}">${ICONS[k]}</a></li>`).join("")}
          <li><a href="#" data-wa hidden target="_blank" rel="noopener" aria-label="וואטסאפ" title="וואטסאפ">${ICONS.whatsapp}</a></li>
        </ul>
      </section>
      <section class="footer__payblock" aria-labelledby="fc-pay">
        <h2 id="fc-pay">תשלום מאובטח</h2>
        <div class="footer__pay" data-footer-pay></div>
      </section>
    </div>
    <div class="footer__legal">
      <p class="footer__copy">© <bdi>MEYLI</bdi> · מותג ישראלי · נוסדה ב־<bdi>2017</bdi></p>
      <ul class="footer__legal-links" role="list">
        <li><a href="policies.html#terms">תקנון</a></li>
        <li><a href="policies.html#privacy">פרטיות</a></li>
        <li><a href="policies.html#returns">החזרות</a></li>
      </ul>
      <button type="button" class="footer__top-btn" data-to-top><span>חזרה למעלה</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6.5 11.5 12 6l5.5 5.5"/></svg></button>
    </div>
  </footer>`;
}

export function mountFooter(host, toast) {
  host.innerHTML = footerHtml();
  // Payment icons: on Shopify the layout holds them in a <template> (rendered from the store's
  // real payment methods); the local preview uses the same five brand images.
  const slot = $("[data-footer-pay]", host);
  const pay = document.querySelector("template[data-pay-icons]");
  if (pay && pay.content.querySelector(".pay-icon")) slot.append(pay.content.cloneNode(true));
  else if (!window.Shopify) slot.innerHTML = payLocalHtml();
  $("[data-to-top]", host).addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  // columns: open on desktop, accordions on mobile
  const mq = window.matchMedia("(min-width: 900px)");
  const sync = () => host.querySelectorAll("[data-fcol]").forEach((d) => { d.open = mq.matches; });
  sync();
  mq.addEventListener("change", sync);
  host.querySelectorAll("[data-fcol] > summary").forEach((s) => s.addEventListener("click", (e) => { if (mq.matches) e.preventDefault(); }));
}
