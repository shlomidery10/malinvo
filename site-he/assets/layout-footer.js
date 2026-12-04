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

const linkHtml = ([label, href, kind]) =>
  `<li><a href="${href}"${kind === "account" ? " data-account" : kind === "soon" ? " data-soon" : ""}>${label}</a></li>`;

function footerHtml() {
  const year = new Date().getFullYear();
  return `
  <footer class="site-footer">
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
          <a class="footer__mail" href="mailto:${SUPPORT_EMAIL}"><bdi dir="ltr">${SUPPORT_EMAIL}</bdi></a>
          <p class="footer__hours">א׳–ה׳ <bdi>9:00–18:00</bdi></p>
          <a class="footer__contact" href="faq.html#contact">יצירת קשר</a>
        </section>
      </div>
    </div>
    <div class="footer__bottom">
      <div class="footer__brand">
        <a class="footer__logo" href="index.html" aria-label="MEYLI, לדף הבית">${logoSvg()}</a>
        <p>© <bdi>${year}</bdi> <bdi>MEYLI</bdi>, מותג ישראלי</p>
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
}
