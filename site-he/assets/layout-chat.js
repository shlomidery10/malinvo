/* ==========================================================================
   Floating chat assistant (UI placeholder). Owned by: foundation agent.
   Round button bottom-end; opens a stack of quick-question chips.
   Answers are placeholders until a real assistant is connected.
   ========================================================================== */
import { ICONS } from "./icons.js";

const QUESTIONS = [
  { q: "כמה זמן מחזיק פילטר?", a: "התשובה המדויקת תתווסף כאן. בינתיים אפשר לקרוא בעמוד השאלות הנפוצות.", href: "faq.html" },
  { q: "זה מתאים לדוד חשמלי?", a: "התשובה המדויקת תתווסף כאן. בינתיים אפשר לקרוא בעמוד השאלות הנפוצות.", href: "faq.html" },
  { q: "איך מתקינים?", a: "יש לנו מדריך התקנה מסודר.", href: "learn.html#install" },
  { q: "מחפשים משהו מסוים?", a: "", search: true },
];

export function mountChat() {
  const root = document.createElement("div");
  root.className = "chat";
  root.innerHTML = `
    <div class="chat__panel" id="chat-panel" hidden data-chat-panel>
      ${QUESTIONS.map((x, i) => `<button class="chat__q" type="button" data-q="${i}">${x.search ? ICONS.sparkSearch : ""}${x.q}</button>`).join("")}
    </div>
    <button class="chat__btn" type="button" aria-expanded="false" aria-controls="chat-panel" aria-label="עזרה ושאלות" data-chat-toggle>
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
      <div class="chat__answer" role="status">${item.a} <a class="link" href="${item.href}">למידע נוסף</a></div>
      <button class="chat__q" type="button" data-back>חזרה לשאלות</button>`;
    panel.querySelector("[data-back]").addEventListener("click", () => { panel.innerHTML = chips(); });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { set(false); btn.focus(); } });
}
