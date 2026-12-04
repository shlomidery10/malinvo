/* PDP lower sections: comparison table, review dialog hooks, accordions. Owned by: product agent. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* One-glance comparison: a plain hand shower head vs ours. Facts only (CONTENT-BRIEF claim line).
   A two-column check table fits a phone without sideways scrolling (the old 3-column grid did not). */
const CMP_ROWS = [
  ['פילטר בתוך הידית', false, true],
  ['תופס חול, חלודה ומשקעים מהצנרת', false, true],
  ['מיועד להפחית טעם וריח של כלור', false, true],
  ['מחליפים רק את הפילטר, לא את הראש', false, true],
  ['מתברג לצינור הקיים, בלי כלים', true, true],
];
const YES = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.7 2.7L16 9.7"/></svg>';
const NO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12h8"/></svg>';

function initCompare({ fmt, fromPrice }) {
  const root = $('[data-compare]');
  if (!root) return;
  const cell = (v) => `<td class="${v ? 'is-yes' : 'is-no'}">${v ? YES : NO}<span class="visually-hidden">${v ? 'כן' : 'לא'}</span></td>`;
  root.innerHTML = `
    <table class="pdp-cmp">
      <thead><tr><td></td><th scope="col">ראש רגיל</th><th scope="col" class="is-ours">ראש המקלחת המסנן</th></tr></thead>
      <tbody>${CMP_ROWS.map(([t, a, b]) => `<tr><th scope="row">${t}</th>${cell(a)}${cell(b)}</tr>`).join('')}</tbody>
    </table>
    <p class="pdp-cmp__cta"><button type="button" class="btn btn--primary" data-pick="head">לבחירת צבע וכמות</button><span>ראש אחד <bdi dir="ltr">${fmt(fromPrice)}</bdi></span></p>`;
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-pick]')) document.dispatchEvent(new CustomEvent('pdp:select-device', { detail: { id: 'head' } }));
  });
}

function initReviews() {
  /* No placeholder review cards: the section shows one honest line until real reviews exist. */
  const dialog = $('[data-review-dialog]');
  $('[data-review-open]')?.addEventListener('click', () => dialog?.showModal?.());
  $('[data-review-close]')?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  $('[data-review-form]')?.addEventListener('submit', (e) => {
    const f = e.currentTarget;
    if (!f.checkValidity()) { e.preventDefault(); f.reportValidity(); return; }
    f.reset();
    window.Store?.toast?.('תודה. הביקורת תתפרסם אחרי אימות הרכישה.');
  });
}

function initAccordions() {
  $$('.pdp-acc').forEach((group) => {
    $$('details', group).forEach((d) => d.addEventListener('toggle', () => {
      if (d.open) $$('details', group).forEach((o) => { if (o !== d) o.open = false; });
    }));
  });
}

export function initSections(ctx) {
  initCompare(ctx);
  initReviews();
  initAccordions();
}
