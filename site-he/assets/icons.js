/* ==========================================================================
   Inline SVG icon set. Owned by: foundation agent.
   24x24 grid, stroke-based, 1.5px, currentColor. Decorative by default
   (aria-hidden). Directional icons carry class "i-dir" and are mirrored in RTL
   by base.css, so "End" always points toward the inline end (left in Hebrew).

   import { ICONS, icon } from "./icons.js";
   el.innerHTML = ICONS.bag;              // raw string
   el.innerHTML = icon("bag", "icon--lg"); // with extra class
   ========================================================================== */

const svg = (body, extra = "") =>
  `<svg class="icon${extra ? " " + extra : ""}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;

const PATHS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
  user: '<circle cx="12" cy="8.5" r="3.75"/><path d="M4.75 20c.9-3.6 3.75-5.5 7.25-5.5s6.35 1.9 7.25 5.5"/>',
  bag: '<path d="M5.5 8.5h13l-1 11.25a1 1 0 0 1-1 .9h-9a1 1 0 0 1-1-.9z"/><path d="M9 10.5V7a3 3 0 0 1 6 0v3.5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 7.5h16M4 12h16M4 16.5h16"/>',
  chevron: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
  chevronUp: '<path d="m6.5 14.5 5.5-5.5 5.5 5.5"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  minus: '<path d="M5.5 12h13"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  truck: '<path d="M2.75 6.75h10.5v9.5H2.75z"/><path d="M13.25 9.75h4l3 3.25v3.25h-7z"/><circle cx="6.5" cy="17.5" r="1.75"/><circle cx="17" cy="17.5" r="1.75"/>',
  return: '<path d="M4.5 9.5h10.25a4.75 4.75 0 0 1 0 9.5H9"/><path d="m8 6-3.5 3.5L8 13"/>',
  drop: '<path d="M12 3.5s-6 6.4-6 10.75a6 6 0 0 0 12 0C18 9.9 12 3.5 12 3.5z"/><path d="M9.25 14.5a2.9 2.9 0 0 0 2.75 2.75"/>',
  filter: '<rect x="8" y="3" width="8" height="18" rx="4"/><path d="M8 8.5h8M8 12h8M8 15.5h8"/>',
  layers: '<path d="m12 4 8.5 4.25L12 12.5 3.5 8.25z"/><path d="m3.5 12 8.5 4.25L20.5 12"/><path d="m3.5 15.75 8.5 4.25 8.5-4.25"/>',
  shower: '<path d="M7 20.5v-8a5 5 0 0 1 10 0"/><path d="M13.5 12.5h7"/><path d="M15 15.5v.5M17 17v.5M19 15.5v.5M15 19v.5M19 19v.5"/>',
  wrench: '<path d="M15.5 4a4.5 4.5 0 0 0-4.3 5.8L4.6 16.4a2.1 2.1 0 0 0 3 3l6.6-6.6A4.5 4.5 0 0 0 20 8.5l-2.6 2.6-2.5-.5-.5-2.5L17 5.5A4.5 4.5 0 0 0 15.5 4z"/>',
  hand: '<path d="M8 11V5.75a1.25 1.25 0 0 1 2.5 0V10M10.5 9.5V4.75a1.25 1.25 0 0 1 2.5 0V10M13 9.75v-4a1.25 1.25 0 0 1 2.5 0v5M15.5 10.5a1.25 1.25 0 0 1 2.5 0V14a6.5 6.5 0 0 1-6.5 6.5h-.6a6 6 0 0 1-4.6-2.2L4 15.2a1.3 1.3 0 0 1 2-1.7L8 15.5V11"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  shield: '<path d="M12 3.5 5 6.25v5.5c0 4.3 3 7.6 7 8.75 4-1.15 7-4.45 7-8.75v-5.5z"/><path d="m9 12 2.25 2.25L15.5 10"/>',
  star: '<path d="m12 4 2.47 5.01 5.53.8-4 3.9.94 5.5L12 16.6l-4.94 2.6.94-5.5-4-3.9 5.53-.8z"/>',
  heart: '<path d="M12 19.5s-7.5-4.5-7.5-10A4.25 4.25 0 0 1 12 6.8a4.25 4.25 0 0 1 7.5 2.7c0 5.5-7.5 10-7.5 10z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.25a10 10 0 0 0 6.25 6.25L16.5 13l4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>',
  chat: '<path d="M12 4.5c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.9-.4L5 19.5l1.2-3.4A6.6 6.6 0 0 1 3.5 11.5c0-3.9 3.8-7 8.5-7z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" stroke-width="2.25"/>',
  sparkSearch: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m19 19-4.1-4.1"/><path d="M10.5 8v5M8 10.5h5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.2 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.2-3.5-8.5S9.6 5.9 12 3.5z"/>',
  repeat: '<path d="M4.5 11V9.5a3 3 0 0 1 3-3h11"/><path d="m15.5 3.5 3 3-3 3"/><path d="M19.5 13v1.5a3 3 0 0 1-3 3h-11"/><path d="m8.5 20.5-3-3 3-3"/>',
  play:'<path d="M8 5.5v13l10.5-6.5z"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  whatsapp: '<path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.4 18.6z"/><path d="M9.25 8.75c0 3.25 2.75 6 6 6l1-1.5-2-1-1 .75a4 4 0 0 1-2.25-2.25l.75-1-1-2z"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.75"/><path d="M16.75 7.25v.01"/>',
  facebook: '<path d="M13.5 20.5v-7h2.5l.5-3h-3V8.75c0-.9.4-1.5 1.6-1.5h1.5V4.6a14 14 0 0 0-2.3-.2c-2.3 0-3.8 1.4-3.8 3.9v2.2H8v3h2.5v7"/>',
  tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4a4.5 4.5 0 0 0 4.5 4.5"/>',
  youtube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.5 9.5v5l4-2.5z"/>',
  pinterest: '<circle cx="12" cy="12" r="8.5"/><path d="M10.6 20.2 12.4 13"/><path d="M11.4 14.6c.5.5 1.2.8 2 .8 2 0 3.3-1.8 3.3-4.1 0-2.4-2-4.1-4.6-4.1-2.9 0-4.6 2-4.6 4.2 0 1 .4 2 1.1 2.4"/>',
  /* directional: drawn pointing right (LTR end), mirrored in RTL via .i-dir */
  chevronEnd: '<path d="m9.5 6.5 5.5 5.5-5.5 5.5"/>',
  chevronStart: '<path d="m14.5 6.5-5.5 5.5 5.5 5.5"/>',
  arrowEnd: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  arrowStart: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
};

const DIRECTIONAL = new Set(["chevronEnd", "chevronStart", "arrowEnd", "arrowStart"]);

export const ICONS = Object.fromEntries(
  Object.entries(PATHS).map(([k, body]) => [k, svg(body, DIRECTIONAL.has(k) ? "i-dir" : "")])
);
/* convenient aliases */
ICONS.arrow = ICONS.arrowEnd;
ICONS.next = ICONS.chevronEnd;
ICONS.prev = ICONS.chevronStart;
ICONS.cart = ICONS.bag;
ICONS.account = ICONS.user;

/** icon("bag", "icon--lg") -> svg string with extra class names */
export function icon(name, extraClass = "") {
  const body = PATHS[name] ?? PATHS[{ arrow: "arrowEnd", next: "chevronEnd", prev: "chevronStart", cart: "bag", account: "user" }[name]];
  if (!body) return "";
  const cls = [DIRECTIONAL.has(name) || name === "arrow" || name === "next" || name === "prev" ? "i-dir" : "", extraClass].filter(Boolean).join(" ");
  return svg(body, cls);
}

export default ICONS;
