# 03 · Motion & Animation system: MEYLI (meyli.co.il)

Design Expert 3 of 5, Motion lead. Phase A (audit and design only; no site code changed).
Repo state: commit `e4b0fe2` plus uncommitted work in `site-he/`. Live check: meyli.co.il home, 2026-12-03.
Method: the find-animation-opportunities, animate, choreograph, animation-performance and improve-animations skills (review-animations is not installed, so improve-animations stands in).

**The short version:** MEYLI already has a better motion foundation than most Shopify stores. It has strong easing tokens, a duration scale, drawer curves, press scales and reduced-motion handling. The goal is not more motion. The work is:
1. Fix six defects that make it feel slightly cheap: `scale(0)`, a price bump that toggles `display`, a dead add-to-cart gap while the request runs, ungated hover on touch, a close that snaps on the PDP accordion, and a reduced-motion rule that kills everything.
2. Add four missing moments: a pending state for add-to-cart and the hand-off to the cart drawer, a crossfade on color change in the gallery, a restrained scroll reveal on the home page only, and a "ready" cue for steps ①②③.
3. Add one water signature: a single **droplet ripple** from the press point on the main CTA when add-to-cart succeeds.

The benchmark brand feel to aim for: calm, nothing bouncy, nothing that loops, and motion that mostly confirms rather than decorates.

---

## 1. Inventory of current motion

### 1.1 Tokens (`site-he/assets/tokens.css:79-101`): good, keep them

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.23, 1, .32, 1)` | enter, exit, press release |
| `--ease-in-out` | `cubic-bezier(.77, 0, .175, 1)` | on-screen movement (currently unused) |
| `--ease-drawer` | `cubic-bezier(.32, .72, 0, 1)` | sheets and drawers on enter |
| `--t-press` 120 · `--t-fast` 160 · `--t-med` 240 · `--t-sheet` 280 · `--t-exit` 200 · `--t-slow` 280 | ms | |

Reduced motion sets every `--t-*` to `0ms` (tokens.css:99-101), and `base.css:19-22` also forces `animation-duration: 1ms !important; transition-duration: 1ms !important` on `*`.

### 1.2 What exists, by surface

| Surface | Where | What it does | Verdict |
|---|---|---|---|
| Buttons `.btn`, `.h-btn`, `.icon-btn` | base.css:139-169, home.css:27-30 | press `scale(.97)` / `.92` at 60ms, release `--t-press` ease-out | **Good.** |
| PDP CTA `.pdp-cta` / float button | product.css:188-196 | press `scale(.98)`, hover background | Good. |
| Home hero | home.css:68-77 | image `scale(1.04)→1` over 1400ms; text `h-rise` 12px over 760ms, staggered 0/80/150/210/260ms | Good choreography. LCP is the image and is not hidden (live LCP 884ms, CLS 0.003). The stagger is uniform-ish; see §3.2. |
| Announcement marquee | layout.css:33-44 | 32s linear loop, pauses on focus or tap, static when reduced | OK (constant motion is linear, pausable). |
| Header nav underline, mega menu, search | layout.css:116-131, 263-286 | scaleX underline; fade+translate panel; search grows from its icon (`transform-origin` at the trigger) | Good. |
| Drawers (cart demo, mobile menu) | layout.css:172-221 | enter 280ms `--ease-drawer`, exit 200ms ease-out; the menu staggers its body children 60→150ms | Good. |
| Cart badge `.cart-btn__count` | layout.css:88-92 | **`scale(0)` → 1**, then `bump` to 1.35 | **Defect** (`scale(0)`, overshoot 1.35 is toy-like). |
| Toast | layout.css:332-336 | keyframe in, transition out (same edge) | Good. |
| Chat bubble, chat questions | layout.css:295-321 | yield/hide on overlap; questions stagger 40ms | Good. |
| Accordions (`.accordion`, `details.acc`, footer, mobile nav) | base.css:331-356 | `::details-content` block-size transition + `interpolate-size`, plus a 4px fade on open | Good (Chromium 131+, elsewhere it opens instantly). |
| **PDP accordions `.pdp-acc`** | product-sections.css:20-32 | open: 4px fade only. **Not in the `::details-content` list**, so close snaps and open jumps in height | **Gap.** |
| PDP gallery | product-gallery.js, product.css:20-62 | native scroll-snap, smooth `scrollBy`, dots and arrows; **a color change rebuilds `innerHTML`, so the photo swaps hard** | Gap (no bridge on color change). |
| Home offer image swap | home.js:51-63, home.css:117-118 | decode first, then dip to opacity .25 and back over 260ms | Good pattern. Reuse it on the PDP. |
| Steps ①②③ cards and swatches | product.css:92-176 | border and inset-ring change at 160ms; press `scale(.985)`; plan "selected" chip fades in 4px | Mostly fine. Hover `scale(1.06)` on swatches/arrows/dots is **not gated** to pointer devices. No signal that "all three are done". |
| Price total `[data-price-total]` | product.js:151-158, product.css:197-198 | `.is-bump`: opacity .3 + translateY(3px), restarted via `void el.offsetWidth` | **Defect:** the class also sets `display: inline-block`, so the box type flips on every change, and the restart forces a reflow. |
| Add to cart | product.js:340-404, product.css:199-200 | on **success** (after the network round trip) a `pdp-press` keyframe to `.97`, then `openCartDrawer()` (Cartify on live) | **Gap:** 300-900ms of nothing while fetching (only `disabled`). The press keyframe plays late and repeats the press the user already felt. |
| Floating buy pill | product.css:208-224 | fade+24px rise in/out via IO | Good. |
| Welcome popup + popup-fx | popup.css, popup-fx.{css,js} | tilted elliptical rings scale/draw in; confetti (canvas) on success; spinner | Rare moment, so the delight budget is fine. Uses built-in `ease-out` in places (popup.css:28-70). Minor. |
| Lazy image shimmer | base.css:243-250, reviews.css:85 | `background-position` infinite loop | Paint every frame, low cost but avoidable. |
| Reviews dots | reviews.css:155-158 | `inline-size` transition 8→20px | Layout property; small. |
| Quiz bubbles | pages.css:338-359 | bubble-in, typing dots | Fine (rare surface). |
| Cutoff timer | cutoff.css | none on purpose; tabular-nums keeps the width fixed | Correct, keep it still. |

### 1.3 What feels cheap or janky (ranked)

1. **Dead air on add-to-cart** (product.js:344-361). The button only goes `disabled` (looks greyed or broken) for the whole fetch, then a second "press" plays. This is the single most felt moment on the site.
2. **The color change hard-cuts the gallery** (product-gallery.js:49-55). The PDP's most-touched control produces a hard cut, while the home offer, by contrast, already crossfades.
3. **The price bump flips `display`** (product.css:197) and forces a reflow (product.js:156). It can nudge the baseline of the summary row and jitters on fast clicks.
4. **The cart badge appears from `scale(0)` and pops to 1.35** (layout.css:88-92). That reads as toy-like, not premium.
5. **Ungated hover scale on touch** (`.pdp-round:hover`, `.pdp-dot:hover`, `.pdp-swatch:hover`, product.css:51,60,173). On a phone, the tapped swatch stays enlarged ("sticky hover").
6. **PDP accordions snap shut** (product-sections.css:31). Every other accordion on the site animates its height; these don't.
7. **Reduced motion is a sledgehammer** (base.css:21). Every opacity fade becomes 1ms, so state changes (toast, drawer, popup step) teleport, which is the opposite of the spec's "gentler, not zero". It also makes the careful reduced-motion fallbacks in popup.css:223-229, product.css:221-224 and popup-fx.css:45-48 dead code.

### 1.4 What is missing

- Any **scroll reveal**. The home page below the hero is fully static, while the benchmark brand uses soft rise-ins on section heads and media.
- A **pending → success** sequence for add-to-cart and a deliberate **hand-off** to the drawer.
- A **completion cue** when ①②③ are all chosen.
- A **signature moment** tied to water. The rings exist only in the popup; nothing on the buying path says "water".

---

## 2. The motion system

### 2.1 Tokens: extend, don't fork

Keep every existing token. Add only these to `tokens.css` `:root`:

```css
/* Motion: additions (03-motion.md) */
--t-reveal: 560ms;          /* scroll reveal: marketing tier, seen once per visit */
--t-ripple: 640ms;          /* CTA droplet ripple (signature) */
--rise-sm: 6px;             /* support elements */
--rise-md: 12px;            /* lead elements (matches h-rise) */
--ease-water: cubic-bezier(.22, .61, .36, 1); /* softer out-curve for ripples and reveals: less "snap", more "settle" */
```

Rules that every implementation follows:

| Rule | Value |
|---|---|
| Enter / exit | `--ease-out`; exits faster than enters (`--t-exit`) |
| On-screen move (gallery slide, ring travel) | `--ease-in-out` |
| Color / background / border | `ease`, `--t-fast` |
| Press | `scale(.97)` buttons, `.985` large cards, 60ms down, `--t-press` up |
| UI ceiling | 300ms. Only reveals (560ms), the ripple (640ms) and the hero are longer, and all are once-per-visit or once-per-action |
| Properties | `transform`, `opacity` only. Sanctioned exceptions: `block-size` on accordions via `::details-content`, `clip-path` on the glint |
| Never | `transition: all`, `scale(0)`, `ease-in`, bounce/overshoot on the buying path, loops other than the marquee and shimmers |
| Hover motion | Only inside `@media (hover: hover) and (pointer: fine)` |
| Reduced motion | Keep opacity, drop translate and scale, no delays, no ripple/glint/confetti |

### 2.2 Reduced-motion fix (foundation, do first)

Replace the global kill in `base.css:19-22` and `tokens.css:99-101` with "short opacity, no travel":

```css
/* tokens.css */
@media (prefers-reduced-motion: reduce) {
  :root {
    --t-press: 0ms; --t-slow: 160ms; --t-sheet: 160ms; --t-exit: 120ms; --t-med: 160ms; --t-fast: 120ms;
    --rise-sm: 0px; --rise-md: 0px; --t-reveal: 200ms;
  }
}
/* base.css: drop the `*` !important rule; keep only: */
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
```

Every keyframe that moves must then read `--rise-*` or carry its own reduced block (most already do). Before removing the `*` rule, audit with `grep -n "@keyframes"`: anything that translates or scales without a reduced block gets one. Drawers under reduced motion should fade instead of slide:

```css
@media (prefers-reduced-motion: reduce) {
  .drawer--start, .drawer--end { transform: none; opacity: 0; transition: opacity var(--t-exit) ease, visibility 0s linear var(--t-exit); }
  .drawer.is-open { opacity: 1; transition: opacity var(--t-sheet) ease, visibility 0s; }
}
```

**Priority: P0** (accessibility correctness, and it un-deadens existing fallbacks).

---

## 3. Animation specs

The format for each spec is: purpose · trigger · properties · duration/easing · interruption · code · priority.
Priorities: **P0** ship first (defect or the money moment), **P1** high value, **P2** polish, **P3** optional.

### 3.1 Add-to-cart: pending → success → drawer hand-off (P0)

- **Purpose:** feedback, then spatial consistency (the item "goes" to the cart).
- **Trigger:** click on `[data-add-main]` / `[data-add-float]`.
- **Choreography:**

| t | Element | Role | Motion |
|---|---|---|---|
| 0 | CTA | Lead | native `:active` press `.98` (already there) |
| 0 → 120ms | CTA label | Support | **only if the request is still pending at 120ms:** the label crossfades to a 3-dot "water level" loader (opacity 160ms). Fast responses never flash a loader |
| success | CTA | Lead | label crossfades to "נוסף ✓" (160ms) + **droplet ripple** (§3.8) from the press point |
| success + 180ms | Cart drawer | Lead (hand-off) | `openCartDrawer()`. Delay so the ✓ registers; total wait under 300ms |
| success + 1400ms | CTA label | Support | crossfade back to the default label |
| error | CTA | | label back to default instantly, toast explains (no shake: shake is gimmicky here) |

- **Properties:** `opacity` on two stacked label spans (no width change: the button keeps its width because both spans are in one grid cell), `transform`/`opacity` on the ripple.
- **Interruption:** the button stays enabled-looking but ignores clicks while `aria-busy` (use `pointer-events: none` + `aria-disabled`, **not** `disabled`, which greys it out). A second success before 1400ms restarts the revert timer (`clearTimeout`). The labels are transitions, not keyframes, so they retarget.
- **Remove** `.is-added` / `pdp-press` (product.css:199-200, product.js:359,403). The press already happened.

```html
<!-- inside .pdp-cta -->
<span class="cta__stack">
  <span class="cta__lbl cta__lbl--idle">הוספה לסל · <span data-price-total>…</span></span>
  <span class="cta__lbl cta__lbl--busy" aria-hidden="true"><i></i><i></i><i></i></span>
  <span class="cta__lbl cta__lbl--done" aria-hidden="true">נוסף לסל ✓</span>
</span>
```
```css
.cta__stack { display: grid; }
.cta__lbl { grid-area: 1 / 1; transition: opacity var(--t-fast) ease, transform var(--t-fast) var(--ease-out); }
.cta__lbl--busy, .cta__lbl--done { opacity: 0; transform: translateY(var(--rise-sm)); }
.pdp-cta[data-state="busy"] .cta__lbl--idle, .pdp-cta[data-state="done"] .cta__lbl--idle { opacity: 0; transform: translateY(calc(-1 * var(--rise-sm))); }
.pdp-cta[data-state="busy"] .cta__lbl--busy, .pdp-cta[data-state="done"] .cta__lbl--done { opacity: 1; transform: none; }
.cta__lbl--busy { display: flex; gap: 5px; justify-content: center; align-items: center; }
.cta__lbl--busy i { inline-size: 5px; block-size: 5px; border-radius: 50%; background: currentColor; opacity: .35; animation: cta-drip 900ms var(--ease-in-out) infinite; }
.cta__lbl--busy i:nth-child(2) { animation-delay: 120ms; } .cta__lbl--busy i:nth-child(3) { animation-delay: 240ms; }
@keyframes cta-drip { 40% { opacity: 1; transform: translateY(2px); } }
.pdp-cta[aria-busy="true"] { pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .cta__lbl--busy i { animation: none; opacity: .7; } }
```
```js
// product.js (addToCartShopify), sketch
const setState = (s) => buttons.forEach((b) => b && (b.dataset.state = s));
const busyT = setTimeout(() => setState('busy'), 120);
// ...fetch ok:
clearTimeout(busyT); setState('done'); ripple(btn, lastPointer);
setTimeout(openCartDrawer, reduce() ? 0 : 180);
clearTimeout(btn._revert); btn._revert = setTimeout(() => setState(''), 1400);
// ...catch: clearTimeout(busyT); setState('');
```
Feel-check: throttle the network to "Fast 3G" and confirm the loader appears; on fast Wi-Fi, confirm it never flashes.

### 3.2 Hero entrance, home (P2: tune, don't rebuild)

- **Purpose:** first-impression delight (rare, once per visit).
- **Current:** good. Tune the stagger so it reads as a wave, not a metronome: shrinking gaps, a lighter treatment for support items, and decoration (trust line) as fade only.

| Element | Role | Start | Dur | Motion |
|---|---|---|---|---|
| Hero image | Lead (static-ish) | 0 | 1400ms | `scale(1.04)→1`, `--ease-out` (keep; **never** fade the LCP image) |
| Title | Lead | 0 | 760ms | fade + `--rise-md` |
| Text | Support | 90ms | 640ms | fade + 8px |
| Price | Support | 150ms | 560ms | fade + `--rise-sm` |
| CTA | Support | 190ms | 560ms | fade + `--rise-sm` |
| Trust line | Decoration | 220ms | 480ms | fade only |

```css
.h-hero__content > :nth-child(2) { animation-delay: 90ms;  animation-duration: 640ms; }
.h-hero__content > :nth-child(3) { animation-delay: 150ms; animation-duration: 560ms; }
.h-hero__content > :nth-child(4) { animation-delay: 190ms; animation-duration: 560ms; }
.h-hero__content > :nth-child(5) { animation: h-fade 480ms ease 220ms both; }
@keyframes h-fade { from { opacity: 0; } }
```
- **LCP/CLS:** the image is the LCP element (verified live) and is only transformed, never at opacity 0. The text is opacity-animated, which is fine as long as the image stays the LCP. If a future layout makes the title the LCP (e.g. a text-only hero on mobile), start `h-rise` from `opacity: .01`, not 0, so Chrome still counts first paint.
- **Interruption:** none needed; CSS runs on the compositor, and the CTA is clickable from frame 1.

### 3.3 Scroll reveals, home and learn pages only (P1)

- **Purpose:** prevent a flat, "static template" feel on a long marketing scroll. Marketing tier, seen once.
- **Gate:** **not** on the PDP buy box, the cart, the policies page, or anything the user reads to decide. Never on content above the fold at load.
- **Trigger:** an `IntersectionObserver` (rootMargin `0px 0px -10% 0px`, threshold 0) adds `.is-in` once, then unobserves.
- **What reveals:** one entrance per section container. Section heading = lead (`--rise-md`), media = support (fade + `scale(.985→1)`), cards in a row = a stagger of 60/50/40ms capped at 4 items, after which the rest arrive with the 4th.
- **No-JS / LCP / CLS safety:** content is hidden only when `html.js-motion` is set **and** the element is below the fold at init (anything already in view at script run gets `.is-in` immediately). Transforms don't affect layout, so CLS stays at 0.

```css
@media (prefers-reduced-motion: no-preference) {
  .js-motion [data-reveal]:not(.is-in) { opacity: 0; transform: translateY(var(--rise-md)); }
  .js-motion [data-reveal="media"]:not(.is-in) { transform: scale(.985); }
  .js-motion [data-reveal] { transition: opacity var(--t-reveal) var(--ease-water), transform var(--t-reveal) var(--ease-water); transition-delay: var(--d, 0ms); }
}
```
```js
// layout.js, sketch (runs after first paint)
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const els = [...document.querySelectorAll('[data-reveal]')];
  const vh = innerHeight;
  els.forEach((el) => { if (el.getBoundingClientRect().top < vh) el.classList.add('is-in'); }); // already visible: no hide
  document.documentElement.classList.add('js-motion');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  els.forEach((el) => !el.classList.contains('is-in') && io.observe(el));
  document.querySelectorAll('[data-reveal-group]').forEach((g) => [...g.querySelectorAll('[data-reveal]')].forEach((el, i) => el.style.setProperty('--d', `${[0, 60, 110, 150][Math.min(i, 3)]}ms`)));
}
```
(The rects are read once in a batch before any class writes, so there is no thrash.)
- **Interruption:** one-shot; fast scrolling just lands the items at their end state, since transitions retarget.

### 3.4 Gallery transitions, PDP (P1)

**(a) Color change → crossfade the visible slide** (instead of a hard `innerHTML` cut).
- **Purpose:** prevent a jarring change, plus state indication ("this is the white one").
- **Trigger:** `change` on the color swatch → `gallery.build(...)`.
- **Recipe:** reuse the home pattern. Decode the new first image, then dip the viewport's opacity to `.35` (120ms) → swap → back to 1 (200ms, `--ease-out`). Keep the slide at index 0. Do not slide sideways: color is not navigation.

```js
// product-gallery.js, build() wrapper, sketch
async function swapTo(device, colorName, set) {
  if (reduceMotion() || !track.children.length) return build(device, colorName, set);
  const first = new Image(); first.src = `assets/img/${set[0][0]}.webp`;
  track.style.transition = 'opacity 120ms ease'; track.style.opacity = '.35';
  await Promise.all([first.decode().catch(() => {}), new Promise((r) => setTimeout(r, 120))]);
  build(device, colorName, set);
  requestAnimationFrame(() => { track.style.transition = 'opacity 200ms cubic-bezier(.23,1,.32,1)'; track.style.opacity = ''; });
}
```
- **Interruption:** keep a `token` counter; if a newer swap starts, the older one returns before `build`. Opacity is a transition, so a rapid black→white→black retargets without a flash.
- **LCP:** the first gallery image is `fetchpriority="high"` and is never faded at load; only user-initiated swaps fade.

**(b) Slide navigation:** keep native scroll-snap plus smooth `scrollBy`. It is physical and interruptible by touch. Only the **active dot** gets motion: replace the background swap with a pill that stretches via `scaleX` (not `inline-size`):

```css
.pdp-dot { position: relative; }
.pdp-dot::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: var(--c-ink); transform: scaleX(0.001); opacity: 0; transition: transform var(--t-med) var(--ease-out), opacity var(--t-fast) ease; }
.pdp-dot.is-active::after { transform: none; opacity: 1; }
```
The same applies to `reviews.css:155-158` (swap the `inline-size` transition for a `scaleX` pseudo).
**Priority:** (a) P1, (b) P2.

### 3.5 Steps ①②③: selection feedback and a "ready" cue (P1)

- **Purpose:** feedback on each choice; state indication when the configuration is complete.
- **Frequency:** a handful of times per visit, so motion stays subtle (160ms) with no stagger.

| Moment | Motion |
|---|---|
| Card / plan / swatch press | keep `:active` `scale(.985)` (cards) and `.97` (swatches) |
| Card becomes checked | the border/ring transition already exists. **Add:** the step's `.pdp-step__num` disc fades to a ✓ (opacity crossfade of two glyphs, 160ms). Nothing else moves |
| `.pdp-step__value` text changes (e.g. color name) | opacity dip .4→1, 160ms (WAAPI, see §3.7). No slide |
| All three steps chosen (first time only) | the CTA gets the one-time **glint** (§3.9, P3), or nothing. Don't scroll the page for the user |

```css
.pdp-step__num { position: relative; }
.pdp-step__num::after { content: "✓"; position: absolute; inset: 0; display: grid; place-items: center; background: inherit; border-radius: inherit; opacity: 0; transform: scale(.8); transition: opacity var(--t-fast) ease, transform var(--t-fast) var(--ease-out); }
.pdp-step:has(input:checked) .pdp-step__num::after { opacity: 1; transform: none; }
```
(This relies on `:has`, which ships in all evergreen browsers; without it, the number simply stays.)

**Hover gating fix** (P0, a one-line change per rule):
```css
@media (hover: hover) and (pointer: fine) {
  .pdp-round:hover { transform: scale(1.06); }
  .pdp-dot:hover { transform: scale(1.2); }
  .pdp-swatch:hover .pdp-swatch__dot { transform: scale(1.06); }
  .pdp-qcard:hover .pdp-qcard__card { border-color: color-mix(in srgb, var(--c-muted) 55%, var(--c-bg)); }
}
```
Remove the ungated versions at product.css:51, 60, 173 and 101.

### 3.6 Cart badge and cart drawer hand-off (P0 for the badge)

- **Badge appear:** from `scale(.6)` + `opacity: 0`, never `scale(0)`. **Bump:** to `1.15`, not `1.35`, over 280ms `--ease-out`. Use WAAPI so it retargets without the `offsetWidth` reflow.

```css
.cart-btn__count { transform: scale(.6); opacity: 0; transition: transform var(--t-med) var(--ease-out), opacity var(--t-fast) ease; }
.cart-btn__count.has-items { transform: none; opacity: 1; }
```
```js
// layout-cart.js:151 / layout-shopify.js:32
if (n > prev && !reducedMotion()) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 280, easing: 'cubic-bezier(.23,1,.32,1)' });
```
- **Drawer hand-off:** live uses Cartify (third-party; its own slide). We control only the *timing* (open 180ms after the ✓, §3.1) and the badge bump, which should land **as the drawer starts opening**, not before, so that both read as one gesture. In the demo drawer (`layout.css:172-182`) the curve is already right, and `.cart-item.is-new` (6px rise, 280ms) is the right new-line cue. Keep it.
- **Don't** add a "fly-to-cart" thumbnail. It reads as gimmicky on benchmark-class stores, and the drawer already gives the spatial story.

### 3.7 Number / price change (P0)

- **Purpose:** state indication. The price must stay **readable**, so no digit-rolling odometer (people read the number; a roll makes them wait for it).
- **Trigger:** `setTotal()` when the formatted value differs.
- **Motion:** a quick dip-and-settle: opacity `.35→1` + `translateY(3px→0)`, 200ms `--ease-out`, via WAAPI (no class toggle, no forced reflow, no `display` flip). The element is permanently `display: inline-block; font-variant-numeric: tabular-nums`, so a width change from ₪199 to ₪1,199 doesn't jitter the row.

```css
[data-price-total] { display: inline-block; font-variant-numeric: tabular-nums; }
/* delete .is-bump + @keyframes pdp-bump (product.css:197-198) */
```
```js
function setTotal(v) {
  $$('[data-price-total]').forEach((el) => {
    const t = fmt(v);
    if (el.textContent === t) return;
    el.textContent = t;
    if (reduce()) return;
    el.getAnimations().forEach((a) => a.cancel());           // retarget on rapid clicks
    el.animate([{ opacity: .35, transform: 'translateY(3px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
  });
}
```
Apply the same to `[data-offer-total]` / `[data-price]` in home.js:47-49 (currently no feedback at all), and to "you save" values in the summary.

### 3.8 Signature: the droplet ripple on the CTA (P1)

- **Purpose:** feedback plus delight. It fires **only on a successful add-to-cart**, a few times per session at most, so it fits the delight budget. It is MEYLI's one water moment on the buying path.
- **Look:** a single thin ring (1.5px, `--c-on-dark` at 45% on the dark CTA) and a soft filled disc at 12%, both expanding from the press point to cover the button, then fading. It is one drop hitting still water: no repeat ripples, no splash.
- **Trigger:** success branch of §3.1, at the last `pointerdown` coordinates on the button (keyboard → center).
- **Properties:** `transform: scale()` + `opacity` on an absolutely positioned circle inside the button (`overflow: clip` on the button, `isolation: isolate`).
- **Duration/easing:** 640ms `--ease-water`; opacity holds at 1 for the first 30%, then fades out.
- **Interruption:** each call removes the previous ripple node first. WAAPI `finished` removes the node.
- **Reduced motion:** none. The ✓ label alone carries the feedback.

```css
.pdp-cta, .pdp-float__btn { position: relative; overflow: clip; isolation: isolate; }
.cta-ripple { position: absolute; z-index: -1; inline-size: var(--s); block-size: var(--s); inset-inline-start: var(--x); inset-block-start: var(--y); translate: -50% -50%; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, rgb(255 255 255 / .12) 0 55%, transparent 56%); box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / .45); }
[dir="rtl"] .cta-ripple { translate: 50% -50%; }
```
```js
let lastPointer = null;
document.addEventListener('pointerdown', (e) => { const b = e.target.closest('.pdp-cta, .pdp-float__btn'); if (b) lastPointer = { b, x: e.clientX, y: e.clientY }; }, { passive: true });
function ripple(btn) {
  if (!btn || reduce()) return;
  btn.querySelector('.cta-ripple')?.remove();
  const r = btn.getBoundingClientRect();
  const p = lastPointer?.b === btn ? lastPointer : { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const x = p.x - r.left, y = p.y - r.top;
  const s = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  const d = document.createElement('span'); d.className = 'cta-ripple';
  const isRtl = getComputedStyle(btn).direction === 'rtl';
  d.style.cssText = `--s:${s}px;--x:${isRtl ? r.width - x : x}px;--y:${y}px`;
  btn.append(d);
  d.animate([{ transform: 'scale(.04)', opacity: 1 }, { opacity: 1, offset: .3 }, { transform: 'scale(1)', opacity: 0 }],
    { duration: 640, easing: 'cubic-bezier(.22,.61,.36,1)' }).finished.then(() => d.remove(), () => d.remove());
}
```
(The rect is read once per success, never in a loop, so there is no layout thrash.)
Feel-check: at 0.25× speed in the DevTools Animations panel, the ring should feel like it *spreads*, not *pops*. If it pops, lower the start scale or lengthen the 30% hold.

### 3.9 Optional: ring glint (P3)

- **Purpose:** state indication ("you're ready"). Once per page view, when ①②③ are first all chosen, **only if** the CTA is in view.
- **Look:** a 20%-wide soft light band sweeping across the CTA once, along the same −18° tilt as the popup rings (brand tie-in), clipped to the pill.
- **Properties:** `transform: translateX()` on a pseudo-element with a linear-gradient; `--ease-in-out`, 900ms; no loop.
- **Gate:** if it ever fires more than once per view, or on page load, cut it. If the team finds it salesy, drop it. The ripple is the signature, and this is a garnish.

```css
.pdp-cta::before { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(-18deg, transparent 40%, rgb(255 255 255 / .16) 50%, transparent 60%); transform: translateX(110%); }
.pdp-cta.is-ready-glint::before { animation: glint 900ms var(--ease-in-out) 1; }
@keyframes glint { from { transform: translateX(110%); } to { transform: translateX(-110%); } }
@media (prefers-reduced-motion: reduce) { .pdp-cta.is-ready-glint::before { animation: none; } }
```

### 3.10 Accordions (P0 for PDP)

- **Purpose:** state indication / prevent a jarring change.
- **Fix:** add the PDP accordions to the existing `::details-content` block in base.css:347-356 so they get the same height transition, and give the close a matching fade:

```css
/* base.css selector lists: add */
.pdp-acc details::details-content { block-size: 0; overflow: clip; transition: block-size var(--t-med) var(--ease-out), content-visibility var(--t-med) allow-discrete; }
.pdp-acc details[open]::details-content { block-size: auto; }
```
- Keep the 4px `pdp-reveal` fade on open. The icon rotation (product-sections.css:24-27) is already right.
- **Interruption:** a native `<details>` toggle mid-transition retargets `block-size` (it's a transition). Safari/Firefox fall back to an instant toggle plus fade, which is acceptable.
- **Performance note:** `block-size` is a layout property, the one sanctioned exception. Bodies are short text, which is cheap. Don't put images inside an animating accordion body.

### 3.11 Micro-interactions (P2)

| Element | Change |
|---|---|
| `.btn` / `.pdp-cta` hover | Keep the color-only hover (`ease`, 160ms). No lift or scale on hover for buttons; the benchmark brand doesn't do it either |
| Product cards `.pcard` hover (pages.css:35) | Image `scale(1.03)` over 280ms `--ease-out`, gated to `(hover:hover) and (pointer:fine)`. Verify the gate |
| Links in body copy | Underline color fade (exists in the footer). Reuse it |
| Lazy shimmer (base.css:243-250, reviews.css:85) | Replace the `background-position` loop with a `transform: translateX()` on a pseudo-element (composited; no repaint per frame) |
| popup.css built-in `ease-out` (lines 28, 29, 52, 67, 70) | Swap to `var(--ease-out)`. Leave the popup's choreography as is (rare, already good) |

---

## 4. Priority roll-up and order of work

| # | Item | Priority | Files (Phase B) |
|---|---|---|---|
| 1 | Reduced-motion: gentle, not zero | P0 | tokens.css, base.css |
| 2 | Add-to-cart pending → ✓ → drawer hand-off | P0 | product.js, product.css, product.html (CTA markup) |
| 3 | Price change via WAAPI, no `display` flip | P0 | product.js:151-158, product.css:197-198, home.js |
| 4 | Gate hover motion to fine pointers | P0 | product.css |
| 5 | Cart badge: no `scale(0)`, softer bump | P0 | layout.css:88-92, layout-cart.js:151, layout-shopify.js:32 |
| 6 | PDP accordion height animation | P0 | base.css (selector list) |
| 7 | Droplet ripple on CTA success (signature) | P1 | product.js, product.css |
| 8 | Gallery color crossfade | P1 | product-gallery.js |
| 9 | Step ✓ discs | P1 | product.css |
| 10 | Scroll reveals (home/learn only) | P1 | layout.js, home.css, index.html (`data-reveal`) |
| 11 | Hero stagger tune | P2 | home.css:68-77 |
| 12 | Dots via `scaleX`, shimmer via transform | P2 | product.css, reviews.css, base.css |
| 13 | Ring glint "ready" cue | P3 | product.css, product.js |

Items 2, 3, 7, 8 and 9 touch `product.html` / `product.js`, which another agent is editing now. **Sequence them after that agent lands**, and rebase onto its version.

## 5. Deliberately *not* animated

- **Cutoff countdown** (cutoff.css): the ticking text is information. Motion would turn it into a pressure gimmick.
- **Fly-to-cart thumbnail:** redundant with the drawer, and reads as cheap.
- **Digit-rolling odometer prices:** delays reading the number the decision depends on.
- **Stagger inside the cart drawer or the mega menu:** one entrance per container; the panel carries its contents.
- **Hover lift or shadow on buttons:** color change is enough; a lift on a dark pill looks template-y.
- **Parallax on hero or sections:** scroll-linked JS on the main thread, no purpose, and a motion-sickness risk.

## 6. Performance and Core Web Vitals guardrails

- The LCP (home hero image, 884ms live) is only ever transformed, never opacity-hidden. The PDP's first gallery image is never faded at load.
- Reveals hide only below-the-fold elements, and only after JS confirms that position, so no-JS and above-the-fold content always paint.
- All new motion is `transform`/`opacity` (WAAPI or CSS, so it can run on the compositor). The exceptions are the accordion `block-size` (sanctioned) and the label crossfade, which is opacity.
- No new reflow forcing: drop both `void el.offsetWidth` restarts and batch rect reads before writes.
- No `will-change` added preemptively. Add it to `.pdp-float` only if a device recording shows a 1px hand-off shift.
- Verify on a mid-range Android over remote debugging: add-to-cart with Fast 3G, color swap ×5 rapidly, and scroll the home page at full speed. Check the Performance panel for dropped frames and the layout-shift track stays at 0.

## 7. Feel-checks that code can't settle

1. Ripple: spread vs. pop (play at 0.25×).
2. Gallery crossfade: whether the .35 dip reads as "same object, new color" or as a flicker. If it flickers, try .5.
3. Reveal rise of 12px at 560ms: calm on a 6" phone, or floaty? Try 8px if floaty.
4. Add-to-cart: do the ✓ and the drawer opening read as one gesture at 180ms? Try 120ms and 240ms side by side.
5. Look at everything again the next day with fresh eyes. Anything that's noticeable on the third visit gets cut.
