/* Daily shipping-cutoff countdown (product page, under the add-to-cart button).
   Honest, evergreen urgency: it counts down to the real daily dispatch cutoff and renews by itself every
   ship day. Nothing about price or stock is implied.

   ⚠ OWNER MUST CONFIRM: the cutoff hour, ship days and holidays below are placeholders until the owner
   confirms the warehouse really ships same-day for orders placed before CUTOFF_HOUR:CUTOFF_MINUTE.
   When confirmed, set CUTOFF_CONFIRMED = true. */
export const CUTOFF_HOUR = 14;            // Israel time (Asia/Jerusalem), 24h clock
export const CUTOFF_MINUTE = 0;
export const SHIP_DAYS = [0, 1, 2, 3, 4]; // 0 = Sunday ... 4 = Thursday (Israel business days)
export const HOLIDAYS = [];               // ISO dates with no dispatch, e.g. ['2026-09-21', '2026-09-22']
export const CUTOFF_CONFIRMED = false;    // flip to true once the owner confirms the hour above
export const TZ = 'Asia/Jerusalem';

const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const fmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ, hourCycle: 'h23', weekday: 'short',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
});

/* Wall-clock parts of an instant in Israel. */
function israelParts(ms) {
  const p = {};
  for (const { type, value } of fmt.formatToParts(new Date(ms))) p[type] = value;
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour % 24, min: +p.minute, s: +p.second, wd: WD[p.weekday] };
}

/* Instant (ms) of a wall-clock time in Israel. Correct across DST: re-derives the offset at the result. */
function israelInstant(y, m, d, h, min) {
  const wall = Date.UTC(y, m - 1, d, h, min);
  let ms = wall;
  for (let i = 0; i < 3; i++) {
    const p = israelParts(ms);
    const offset = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s) - ms; // Israel minus UTC at `ms`
    const next = wall - offset;
    if (next === ms) break;
    ms = next;
  }
  return ms;
}

const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/* Pure: what to show at instant `now`. { msLeft, dayOffset, dayLabel } where dayOffset is calendar days
   from today (Israel) to the dispatch day. */
export function cutoffState(now = Date.now()) {
  const t = israelParts(now);
  for (let k = 0; k < 14; k++) {
    const cal = new Date(Date.UTC(t.y, t.m - 1, t.d + k)); // pure calendar arithmetic
    const y = cal.getUTCFullYear(), m = cal.getUTCMonth() + 1, d = cal.getUTCDate(), wd = cal.getUTCDay();
    if (!SHIP_DAYS.includes(wd) || HOLIDAYS.includes(iso(y, m, d))) continue;
    const at = israelInstant(y, m, d, CUTOFF_HOUR, CUTOFF_MINUTE);
    if (at <= now) continue;
    const dayLabel = k === 0 ? 'היום' : k === 1 ? 'מחר' : `ביום ${DAY_NAMES[wd]}`;
    return { msLeft: at - now, dayOffset: k, dayLabel, at };
  }
  return null; // no ship day in the next two weeks (e.g. a long holiday list): show nothing
}

const pad = (n) => String(n).padStart(2, '0');
export function formatLeft(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 3600)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

/* ---------- DOM ---------- */
const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

function mount(el) {
  // Never show a dispatch promise the owner hasn't confirmed.
  if (!CUTOFF_CONFIRMED) { el.hidden = true; return; }
  el.innerHTML =`${CLOCK}<span class="cutoff__text" aria-hidden="true">הזמינו בתוך <bdi class="cutoff__time" dir="ltr" data-cutoff-time></bdi> והמשלוח יוצא <span data-cutoff-day></span></span><span class="visually-hidden" aria-live="polite" data-cutoff-sr></span>`;
  const time = el.querySelector('[data-cutoff-time]');
  const day = el.querySelector('[data-cutoff-day]');
  const sr = el.querySelector('[data-cutoff-sr]');
  let lastMinute = null;
  let timer = 0;

  function render() {
    const st = cutoffState(Date.now());
    const hide = !st;
    if (el.hidden !== hide) el.hidden = hide;
    if (hide) { lastMinute = null; return; }
    const txt = formatLeft(st.msLeft);
    if (time.textContent !== txt) time.textContent = txt;
    if (day.textContent !== st.dayLabel) day.textContent = st.dayLabel;
    // Screen readers: announce only when the minute changes, never every second.
    const totalMin = Math.floor(st.msLeft / 60000);
    if (totalMin !== lastMinute) {
      lastMinute = totalMin;
      const h = Math.floor(totalMin / 60), mm = totalMin % 60;
      sr.textContent = `נותרו ${h} שעות ו-${mm} דקות להזמנה, והמשלוח יוצא ${st.dayLabel}`;
    }
  }

  function tick() {
    render();
    timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5); // land just after each second boundary
  }
  function stop() { clearTimeout(timer); timer = 0; }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (!timer) tick();
  });
  if (!document.hidden) tick(); else render();
}

function init() {
  document.querySelectorAll('[data-cutoff]').forEach((el) => { if (!el.dataset.cutoffReady) { el.dataset.cutoffReady = '1'; mount(el); } });
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
}
