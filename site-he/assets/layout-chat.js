/* ==========================================================================
   Floating chat assistant (UI placeholder). Owned by: foundation agent.
   Round button bottom-end; opens a stack of quick-question chips.
   Answers use confirmed facts only (docs/content/facts.md).
   ========================================================================== */
import { ICONS } from "./icons.js";
import { WHATSAPP, SUPPORT_EMAIL, waUrl } from "./layout-util.js";

const QUESTIONS = [
  { q: "יתאים למקלחת שלי?", a: "ראש המקלחת מתברג להברגה סטנדרטית של ½ אינץ׳, שמתאימה לרוב המקלחות בישראל. בלי כלים, בערך בדקה.", href: "faq.html#install" },
  { q: "צריך לקדוח בשביל המתלה?", a: "לא. המתלה נדבק לקיר, בלי קידוחים.", href: "faq.html#install" },
  { q: "מתי מחליפים פילטר?", a: "כשהזרם נחלש או כשריח הכלור חוזר. הקצב תלוי במים בבית.", href: "faq.html#filters" },
  { q: "איך עוקבים אחרי המשלוח?", a: "כשההזמנה יוצאת, נשלח לכם קישור למעקב ב־SMS. המשלוח חינם, עד 7 ימי עסקים.", href: "faq.html#shipping" },
  { q: "אפשר להחזיר?", a: "כן. יש 30 יום להחליט, גם אחרי ההתקנה.", href: "policies.html#returns" },
];

export function mountChat() {
  const root = document.createElement("div");
  root.className = "chat";
  root.innerHTML = `
    <div class="chat__panel" id="chat-panel" hidden data-chat-panel>
      ${QUESTIONS.map((x, i) => `<button class="chat__q" type="button" data-q="${i}">${x.search ? ICONS.sparkSearch : ""}${x.q}</button>`).join("")}
    </div>
    <button class="chat__btn" type="button" aria-expanded="false" aria-controls="chat-panel" aria-label="שאלות מהירות" data-chat-toggle>
      ${ICONS.chat.replace('class="icon"', 'class="icon icon--bubble"')}${ICONS.close.replace('class="icon"', 'class="icon icon--x"')}
    </button>`;
  document.body.append(root);
  const panel = root.querySelector("[data-chat-panel]");
  const btn = root.querySelector("[data-chat-toggle]");
  const chips = () => QUESTIONS.map((x, i) => `<button class="chat__q" type="button" data-q="${i}">${x.search ? ICONS.sparkSearch : ""}${x.q}</button>`).join("");

  const set = (open) => {
    root.classList.toggle("is-open", open);
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    if (open) panel.innerHTML = chips();
  };
  btn.addEventListener("click", () => set(panel.hidden));
  panel.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (!b) return;
    const item = QUESTIONS[Number(b.dataset.q)];
    if (item.search) { set(false); document.querySelector("[data-open-search]:not([hidden])")?.click(); return; }
    panel.innerHTML = `
      <button class="chat__q" type="button" aria-disabled="true">${item.q}</button>
      <div class="chat__answer" role="status">${item.a} <a class="link" href="${item.href}">לכל השאלות</a></div>
      <p class="chat__answer small">שאלה אחרת? ${WHATSAPP ? `<a class="link" href="${waUrl()}" target="_blank" rel="noopener">וואטסאפ</a> או ` : ""}מייל <a class="link" href="mailto:${SUPPORT_EMAIL}"><bdi dir="ltr">${SUPPORT_EMAIL}</bdi></a>, א׳–ה׳ <bdi>9:00–18:00</bdi></p>
      <button class="chat__q" type="button" data-back>חזרה לשאלות</button>`;
    panel.querySelector("[data-back]").addEventListener("click", () => { panel.innerHTML = chips(); });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
  initYield(root, btn);
}

/* ---------- Never cover a call to action ----------
   While the page scrolls, sample the area under the bubble. If a button, field
   or small link sits there, the bubble steps aside (.is-yielding) and returns
   when the area is clear. Cheap: one rAF-throttled elementsFromPoint pass. */
const TARGETS = 'a[href], button, input, select, textarea, label, summary, [role="button"], [role="radio"], [tabindex="0"]';
function initYield(root, btn) {
  let ticking = false;
  const covers = () => {
    if (root.classList.contains("is-open")) return false;
    const r = root.getBoundingClientRect(); // untransformed (the button itself shifts while yielding)
    if (!r.width) return false;
    const pad = 6;
    const pts = [
      [r.left + r.width / 2, r.top + r.height / 2],
      [r.left - pad, r.top + r.height / 2], [r.right + pad, r.top + r.height / 2],
      [r.left + r.width / 2, r.top - pad], [r.left + r.width / 2, r.bottom + pad],
    ];
    for (const [x, y] of pts) {
      for (const el of document.elementsFromPoint(x, y)) {
        if (root.contains(el)) continue;
        const t = el.closest(TARGETS);
        if (!t || root.contains(t)) continue;
        // a whole-card link (large area) stays tappable around the bubble; controls of any size count
        const b = t.getBoundingClientRect();
        if (t.tagName === "A" && b.width * b.height > 30000) continue;
        return true;
      }
    }
    return false;
  };
  const update = () => { ticking = false; root.classList.toggle("is-yielding", covers()); };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue, { passive: true });
  document.addEventListener("cart:change", queue);
  // content rendered by page modules after load
  setTimeout(queue, 400);
  window.addEventListener("load", queue, { once: true });
}
