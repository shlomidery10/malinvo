/* PDP lower sections: video tabs, press slider, comparison table, reviews widget,
   accordions, review dialog. Owned by: product agent. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const SVG = {
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/><path d="M19.5 9.5c.7.7.7 2.3 0 3M21.5 8c1.5 1.6 1.5 5.4 0 7"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01"/>',
  hand: '<path d="M12 3v9M8.5 5v8M15.5 5.5V13M5.5 9v5a6.5 6.5 0 0 0 13 0V9"/>',
  hose: '<path d="M6 4h6a3 3 0 0 1 3 3v2M15 9a6 6 0 0 1-6 6H7a3 3 0 0 0 0 6h11"/>',
  wall: '<path d="M4 3v18M4 8h7a3 3 0 0 1 3 3v1"/><path d="M10 14h8l-1 3h-6z"/>',
  refill: '<path d="M4 12a8 8 0 0 1 13.7-5.6M20 12a8 8 0 0 1-13.7 5.6M18 3v4h-4M6 21v-4h4"/>',
  palette: '<circle cx="12" cy="12" r="8.5"/><circle cx="8.5" cy="10" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="15.5" cy="10" r="1"/><path d="M12 20.5c-1.5 0-2-1.2-1.3-2.2.8-1.1.2-2.3-1.2-2.3"/>',
  na: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
};
const ico = (name) => `<svg class="pdp-cmp__ico" viewBox="0 0 24 24" aria-hidden="true">${SVG[name]}</svg>`;

/* Rows: per device value { icon, title, sub } or { na: true }. */
const ROWS = [
  { head: { na: true }, 'head-pro': { icon: 'phone', title: 'מעקב חכם', sub: 'מראה מתי הגיע הזמן להחליף פילטר' }, rain: { na: true } },
  { head: { icon: 'calendar', title: 'החלפת פילטר לפי הצורך' }, 'head-pro': { icon: 'calendar', title: 'תזכורת אוטומטית להחלפה' }, rain: { icon: 'calendar', title: 'החלפת פילטר לפי הצורך' } },
  { head: { icon: 'hose', title: 'לצינור ידני' }, 'head-pro': { icon: 'hose', title: 'לצינור ידני' }, rain: { icon: 'wall', title: 'לזרוע קיר' } },
  { head: { icon: 'hand', title: 'התקנה ביד, בלי כלים' }, 'head-pro': { icon: 'hand', title: 'התקנה ביד, בלי כלים' }, rain: { icon: 'hand', title: 'התקנה ביד, בלי כלים' } },
  { head: { icon: 'refill', title: 'פילטר מתחלף, אחד כלול' }, 'head-pro': { icon: 'refill', title: 'פילטר מתחלף, אחד כלול' }, rain: { icon: 'refill', title: 'פילטר מתחלף, אחד כלול' } },
  { head: { icon: 'palette', title: 'ארבעה צבעים' }, 'head-pro': { icon: 'palette', title: 'ארבעה צבעים' }, rain: { icon: 'palette', title: 'ארבעה צבעים' } },
];

function initCompare({ products, colors, fmt, fromPrice }) {
  const root = $('[data-compare]');
  if (!root) return;
  const ids = ['head-pro', 'head', 'rain'];
  const list = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const price = (n) => `<bdi dir="ltr">${fmt(n)}</bdi>`;

  const head = list.map((p) => `
    <div class="pdp-cmp__head" data-col="${p.id}">
      <div class="ph ph--bare pdp-cmp__ph" style="--ar: 1/1" role="img" aria-label="${p.title}"></div>
      <h3 class="pdp-cmp__name">${p.titleHtml}</h3>
      <p class="pdp-cmp__sub">${p.subtitle}</p>
      <p class="pdp-cmp__price">${p.id === 'head' ? `החל מ-${price(fromPrice)}` : '<span class="badge badge--paper">בקרוב</span>'}</p>
      <p class="pdp-cmp__color">צבע: <span data-cmp-color>${colors[0].title}</span></p>
      <div class="pdp-cmp__sw" role="radiogroup" aria-label="צבע - ${p.title}">
        ${colors.map((c, i) => `<label><input type="radio" name="cmp-${p.id}" value="${c.title}" ${i ? '' : 'checked'} aria-label="${c.title}"><span style="--sw: ${c.swatch}"></span></label>`).join('')}
      </div>
    </div>`).join('');

  const rows = ROWS.map((r) => {
    const vals = list.map((p) => r[p.id]);
    const same = vals.every((v) => JSON.stringify(v) === JSON.stringify(vals[0]));
    return list.map((p) => {
      const v = r[p.id];
      const body = v.na
        ? `${ico('na')}<p class="pdp-cmp__na">לא זמין ב${p.title}</p>`
        : `${ico(v.icon)}<p class="pdp-cmp__t">${v.title}</p>${v.sub ? `<p class="pdp-cmp__s">${v.sub}</p>` : ''}`;
      return `<div class="pdp-cmp__cell${v.na ? ' is-na' : ''}"${same ? ' data-same' : ''}>${body}</div>`;
    }).join('');
  }).join('');

  const ctas = list.map((p) => (p.id === 'head'
    ? `<div class="pdp-cmp__cta"><button type="button" class="btn btn--primary btn--block" data-pick="${p.id}">לבחירת צבע וכמות</button></div>`
    : `<div class="pdp-cmp__cta"><button type="button" class="btn btn--light btn--block" data-notify-soon>עדכנו אותי</button></div>`)).join('');
  root.innerHTML = `<div class="pdp-cmp">${head}${rows}${ctas}</div>`;

  root.addEventListener('change', (e) => {
    const col = e.target.closest('[data-col]');
    if (col) $('[data-cmp-color]', col).textContent = e.target.value;
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (b) document.dispatchEvent(new CustomEvent('pdp:select-device', { detail: b.dataset.pick }));
    if (e.target.closest('[data-notify-soon]')) window.Store?.toast?.('נעדכן אתכם כשהמוצר יגיע');
  });

  const toggle = $('[data-diff-only]');
  const state = $('[data-diff-state]');
  const apply = () => {
    root.classList.toggle('is-diff', toggle.checked);
    state.textContent = toggle.checked ? 'פעיל' : 'כבוי';
  };
  toggle.addEventListener('change', apply);
  apply();
}

function initVideos() {
  const cards = $$('.pdp-video');
  cards.forEach((card) => {
    const btn = $('.pdp-video__btn', card);
    btn.addEventListener('click', () => {
      const play = !card.classList.contains('is-playing');
      cards.forEach((c) => {
        const on = c === card && play;
        c.classList.toggle('is-playing', on);
        $('.pdp-video__btn', c).setAttribute('aria-pressed', on ? 'true' : 'false');
        $('[data-v-label]', c).textContent = on ? 'השהיה' : 'ניגון';
      });
    });
  });
}

function initPress() {
  const track = $('[data-press]');
  if (!track) return;
  const items = $$('.pdp-quote', track);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('is-center', e.isIntersecting));
  }, { root: track, rootMargin: '0px -40% 0px -40%', threshold: 0 });
  items.forEach((i) => io.observe(i));
  // start centered on the 3rd quote, like a resting carousel
  requestAnimationFrame(() => {
    const target = items[2] || items[0];
    if (!target) return;
    const t = track.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    track.scrollLeft += (r.left + r.width / 2) - (t.left + t.width / 2);
  });
}

function initReviews() {
  const list = $('[data-reviews]');
  if (list) {
    const card = `
      <li class="pdp-rv">
        <div class="pdp-rv__who">
          <span class="pdp-rv__avatar" aria-hidden="true"></span>
          <div><strong>שם הלקוח/ה</strong><small>לקוח/ה מאומת/ת</small></div>
          <dl><div><dt>סוג המים:</dt><dd>—</dd></div><div><dt>מה הטריד:</dt><dd>—</dd></div><div><dt>מה השתנה:</dt><dd>—</dd></div></dl>
        </div>
        <div class="pdp-rv__main">
          <span class="pdp-stars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
          <h3>כותרת הביקורת</h3>
          <p>כאן תופיע ביקורת של לקוח/ה מאומת/ת.</p>
        </div>
        <div class="pdp-rv__side">
          <small>—</small>
          <div class="pdp-scale pdp-scale--sm"><h4>יעילות</h4><span class="pdp-scale__bar" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>
          <div class="pdp-scale pdp-scale--sm"><h4>שביעות רצון</h4><span class="pdp-scale__bar" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>
        </div>
      </li>`;
    list.innerHTML = card.repeat(6);
  }
  $$('.pdp-rv-filters .chip').forEach((c, _, all) => c.addEventListener('click', () => {
    all.forEach((o) => { o.classList.toggle('is-active', o === c); o.setAttribute('aria-pressed', o === c ? 'true' : 'false'); });
  }));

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
  initVideos();
  initPress();
  initReviews();
  initAccordions();
}
