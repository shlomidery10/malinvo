# 01 — Brand identity & design system audit (MEYLI)

Expert 1 of 5 · Phase A (audit only, no site code changed) · 2026-12-03
Scope: live https://meyli.co.il (theme t/34) + source `site-he/assets/*.css|js`.
Screenshots (first viewport, 1440 and 390): `docs/design/01-shots/*.jpg`. Full-page captures were taken in a private tab.

> Method note: there is no PRODUCT.md / DESIGN.md in the repo, so this audit treats the incumbent code as the design authority and the brief ("premium, calm, clean, on par with the benchmark brand; the benchmark brand layout/colors") as binding. No interview was possible from a sub-agent; direction is inferred from the brief.

---

## 1. Verdict

The bones are good. The token file is disciplined, the warm stone/travertine photography is beautiful and consistent, and the header, hero, and accordions read as calm and premium. On the hero and the about page, MEYLI already looks like the same league as the benchmark brand.

It does **not yet feel like one finished premium brand**. That is not because of the visual language. It is because of **trust leaks and drift at the edges**:

1. Unfilled template placeholders are live on 4 surfaces (`{{מספר וואטסאפ}}`, `{{טלפון}}`, `{{מידות}}`, …), plus a red "draft, for lawyer review" banner on /pages/policies. Nothing undoes "premium" faster than this.
2. The Shopify cookie banner (square corners, outlined boxes, bold 700 title) sits in the middle of every first visit. It is the most off-brand element on the site, and the first thing every visitor sees.
3. Each module owns a private mini token set (`--mp-*` in popup, `--mrv-*` in reviews). These have drifted: gold stars, a second black, 500-weight 84px headings, 10–11px Hebrew text.
4. The same decision ("pick how many heads") appears in **three different card designs**: home radio rows, PDP rows with thumbnails, collection horizontal tiles.
5. The type system has no voice that matches the logo. The wordmark is a high-contrast serif in caps; everything else is Heebo at 400. That is clean, but generic. It is the main reason MEYLI reads as "nice Shopify store" rather than "brand".

---

## 2. Findings

### 2.1 Tokens (`site-he/assets/tokens.css`)

| Area | Current | Assessment |
|---|---|---|
| Palette | white bg, paper `#f5f4f1`, paper-2 `#ecebe7`, ink `#1d1d1f`, ink-2 `#505050`, muted `#737373`, line `#e6e4df`, accent mint `#d9ffd7` / `#1f4d2a`, footer `#000` | The warm neutrals are right for the stone photography. Problems: two blacks (`--c-ink #1d1d1f` for the announcement bar and the reviews band vs `--c-footer #000`, plus a hard-coded `#000` and `#38383a` hover); ink-2 `#505050` is a cold grey on warm paper. Mint is an the benchmark brand holdover. It is fine as a "you save" signal, but today it is also used as quiz CTA fill, quiz progress, chat bubbles, `::selection`, and toast icon, which dilutes it. |
| Hard-coded colors outside tokens | **~40 unique hex values** in 10 CSS files (68× `#fff`, `#38383a`, `#ff9a9f`, `#f5b400`, `#b8ad9c`, `#c6efc3`, a dozen one-off greys `#8a8a8d…#d9d8d4`) | Token coverage is about 60%. Drift is starting. |
| Type family | Heebo variable 100–900, self-hosted (good: no FOUT from Google, Hebrew subset) | Competent, but the default Israeli e-com font. Nothing ties it to the serif wordmark. |
| Type scale | xs 12 / sm 14 / md 16 / lg 18 / xl 20 / h3 20–24 / h2 24–32 / h1 32–56 | The scale is OK. Adherence is poor: there are **20 raw font sizes** in CSS (10, 11, 12.5, 13, 13.5, 15, 17, 19px, .6em, .95rem, 1.625rem, 48px…). 18 declarations sit at **10–11px**, which is below the readable floor for Hebrew (Hebrew has a small x-height). |
| Weights | heading 400, med 500, "bold" 600 | Good restraint. Popup headings break it at 500 / 84px, and the cookie banner at 700. |
| Spacing | 4px grid s-1…s-10, fluid section-y 48–96 | Good. Desktop gutter is effectively **14px** on header and hero (`.header__bar` padding-inline 14px, `.container--wide`). The benchmark brand breathes at about 32–40px; at 1440 the nav sits 14px from the window edge. |
| Radii | sm 8 / md 12 / lg 20 / pill | **16 distinct radius values** are in use (2, 3, 4, 5, 6, 10, 12, 15, 16, 20, 22, 25, `calc(lg+4)`, 50%, pill, 999px). |
| Shadows | sm, md | **~20 distinct shadow recipes**, mostly hard-coded. Elevation is not a system. |
| Motion | well-specified eases and durations, reduced-motion handled | Best part of the file. Keep it. (Expert 3 covers motion.) |

### 2.2 Logo usage

| Surface | Current | Assessment |
|---|---|---|
| Header | Inline SVG of official artwork, `--logo-h` 19px mobile / 24px desktop, centered, `#1d1d1f` | Correct artwork and placement. 19px on mobile is a little timid next to 24px icons; the dotless-İ swash is barely visible at that size. |
| Footer | Same SVG, 30px / 26px, `--c-paper` on `#000`. Bottom-left on desktop, **bottom of the stack on mobile** | Fine on desktop. On mobile the brand mark only appears after the newsletter, two accordions, and service. |
| Favicon | `favicon.svg`: "M" in a rounded `#1d1d1f` square, with a dark-mode inversion; PNG 32 + apple-touch | Good, and on-brand. |
| OG image | `og-meyli.jpg` 1200×630: **white** head on a plinth, dark spotlight, wordmark on near-black | Off-world. The site is warm daylight travertine with the **black** head leading; the OG is a moody dark showroom with the white head. Shared links preview a different brand. |
| Product | Silver serif caps on the head | Consistent with the wordmark. No action needed. |
| Wordmark vs type | Serif caps logo, sans everything else | No typographic echo anywhere (see 2.1). |

### 2.3 Consistency across surfaces (live, 1440 + 390)

| Surface | What's on-brand | What breaks |
|---|---|---|
| Home | Photo hero, calm white space, pill CTAs, accordion rhythm | Mobile: the cookie dialog covers the hero H1. Review carousel stars are **gold `#f5b400`**, while band stars are white and PDP stars are ink. Footer shows `{{מספר וואטסאפ}}`. |
| Product | Paper media card, clean summary, accordions | Selector cards differ from home and collection. Badges at 10–11px. The trust box reads "שאלה לפני ההזמנה? וואטסאפ {{מספר וואטסאפ}}". BundleUp/Cartify overrides need `!important` to look native. |
| Collection | Paper cards, ink + outline buttons | A **third** tier-card design (horizontal tiles with mint "save" chips). |
| FAQ | Search pill, chip tabs, hairline accordions: the most benchmark-like page | `{{מידות}} {{משקל}}…` in the spec answer; `wa.me/{{מספר וואטסאפ}}` button is a dead link. |
| About | Strong editorial photo pairs | `{{מספר וואטסאפ}}` in the closing help line. |
| Policies | Chip tabs, readable prose | A **red dashed "טיוטה - לבדיקת עורך דין לפני פרסום" banner is live**, plus `{{טלפון}} {{כתובת}} {{שם העסק}} {{מספר עוסק}}`. |
| Quiz | Full-bleed photo, chat bubbles | Mint is the **primary CTA fill** here ("להתחלה"), while ink is primary everywhere else. The image panel inset doesn't align with the hero frame behind it. |
| Learn | — | `/pages/learn` returns **404** live, although `site-he/learn.html` exists. Is it linked from anywhere? (Not in nav or footer today, so lower priority.) |
| Welcome popup | Paper radial bg, stone rings | Own token set; 500 weight at up to 84px; `#000` hover. It reads as a louder sibling brand. |
| Cart (Cartify) | — | Styled by app CSS (`cartify-v2.css`), so it needs token mapping. Not audited in depth (owned by the cart agent). |
| Cookie banner (Shopify `#shopify-pc__banner`) | — | Square, outlined 0-radius buttons, 700 title, centered modal on desktop, half-screen sheet on mobile. It is also the first `<h2>` on the home page. |

### 2.4 Comparison with the benchmark brand

The benchmark brand's recipe: one neutral sans, light large headings, one black, one accent used *only* for selection and savings, a pill-only button language, one card radius, almost no shadows, generous gutters.

MEYLI matches it on headings, pills, and paper cards. It falls short on the single black, accent discipline, card-radius discipline, gutters, the small-text floor, and no unfinished copy. MEYLI has one asset the benchmark brand doesn't: a distinctive serif wordmark plus warm stone photography. The system should lean into that instead of staying generic.

---

## 3. Ranked change list

Impact: H/M/L on perceived premium and trust. Effort: S (< 1h), M (half day), L (1+ day). All paths are relative to `site-he/assets/` unless noted; the live theme is built from `site-he` via `scripts/build_theme.py`.

| # | Change | Impact | Effort | Exact files / selectors | Before → After |
|---|---|---|---|---|---|
| 1 | **Kill every live placeholder and the draft banner** | H | S | `../about.html:93`, `../faq.html:64,139,142`, `../policies.html:61,77,98-101,115`, `layout-footer.js` (WhatsApp line), PDP trust row in `product.js` / `product-sections.js`, policies draft notice | `{{מספר וואטסאפ}}` etc. → real values. Until the owner supplies them, hide the line (`[data-placeholder]{display:none}`) instead of printing braces. Remove the red "טיוטה" box. Add a build-time guard in `scripts/build_theme.py` that fails if `{{` followed by a Hebrew letter appears in output. |
| 2 | **Re-skin the Shopify cookie banner to the system** | H | S | Admin › Settings › Customer privacy › banner: position = bottom, colors ink / paper. CSS in `base.css`: `#shopify-pc__banner`, `.shopify-pc__banner__btns button`, `#shopify-pc__banner h2` | Centered square modal, outlined 0-radius buttons, 700 title → a bottom-docked bar, `background: var(--c-paper)`, `border-radius: var(--r-lg)` (inset 12px), buttons `border-radius: var(--r-pill)`, "מאשר" = `.btn--primary` look, "לא תודה" = outline, title `font-weight: var(--fw-med); font-size: var(--fs-md)`. Mobile height ≤ 40% of the viewport. |
| 3 | **One black** | H | S | `tokens.css --c-footer`, `--c-dark`; `base.css:154` and `home.css:35` `#38383a`; `popup.css:196` `#000` | `--c-footer: #000` → `var(--c-ink)`. Add `--c-ink-hover: #3a3936` and use it for all primary hovers. Footer, announcement bar, and reviews band become the same ink, so the page stops showing two blacks stacked. |
| 4 | **Give type a brand voice: serif display that echoes the wordmark** | H | M | `tokens.css` (@font-face + `--font-display`), `base.css .h1, .h2, .section-title, h1, h2`, `home.css` hero H1, `reviews.css` quote | Heebo 400 everywhere → **Frank Ruhl Libre** (OFL, Hebrew + Latin, variable 300–900; self-host the woff2 subset like Heebo) at **weight 400** for H1/H2/section titles and the review quote. Heebo stays for body, UI, prices, and buttons. Keep H3 and below in Heebo. Alternative if a serif feels too editorial for ads traffic: Heebo **300** for ≥ 32px display (benchmark-style light headings). Ship one as a 50/50 A/B on the home H1 first (see `ab-cta.js` infra). |
| 5 | **Unify the package/tier selector into one component** | H | M | `home.css` (home buy box rows), `product.css .pdp-qcard*`, `pages.css .tier*` (collection) | 3 designs → 1 `.tier-card`: row layout, radio at the start, title 16/500, sub 13 muted, price at the end tabular, save chip `.badge--save` (mint, 12px), selected = `inset 0 0 0 1.5px var(--c-ink)` + paper bg, radius `--r-md`. The PDP thumbnail is an optional slot. *(Coordinate: another agent is editing product.html/js now, so apply to home and collection first and hand the spec to the PDP owner.)* |
| 6 | **Small-text floor: nothing under 12px Hebrew** | M | S | 18 declarations: `base.css:116,194`, `home.css:159`, `layout.css:86,239,284`, `pages.css:121,123,315`, `product-sections.css:12,37,66`, `product.css:83,111,115,162,169,284,293` | 10–11px → `var(--fs-xs)` (12px). Cart count badge stays at 10px (numerals only). Add `--fs-2xs: 0.6875rem` only for numerals inside 16px circles. |
| 7 | **Mint = savings only; ink = action** | M | S | `pages.css:338 .quiz__bar i`, `:352 .bubble--user`, `:376 .opt[aria-pressed]`, quiz start CTA, `layout.css:334 .toast .icon`, `base.css:45 ::selection` | Quiz CTA mint → `.btn--primary` (ink). Progress bar → ink. User bubble → `--c-paper-2`. Selected option → ink outline + paper. Toast icon → `--c-on-dark`. Mint is kept only for `.badge--save`, `.tier__save`, `.pdp-qcard__save`, `.pdp-plan__badge`. |
| 8 | **Stars in one color** | M | S | `reviews.css:9 --mrv-star: #f5b400` | Gold → `var(--c-ink)` on light and `var(--c-on-dark)` on the dark band, matching PDP stars and the benchmark brand. Gold is the "Amazon / AliExpress" signal. |
| 9 | **Fold module token sets into tokens.css** | M | M | `popup.css` `--mp-*` (lines 10–18), `reviews.css` `--mrv-*` (7–14), popup headings `popup.css:95` (`font-weight:500`) | Map `--mp-ink` etc. directly to `--c-*` (drop the fallback hexes; tokens.css always loads first). `--mp-stone #b8ad9c` → new `--c-stone`. Popup H `500` → `var(--fw-heading)`, max 4rem. Reviews skeleton greys → `--c-paper` / `--c-paper-2`. |
| 10 | **Radius and shadow scale cleanup** | M | M | All CSS: the 16 radius values and ~20 shadow recipes (see grep in §2.1) | Radii → `--r-xs 4` (chips inside cards, swatches), `--r-sm 8`, `--r-md 12`, `--r-lg 20`, `--r-pill`, 50%. Shadows → `--shadow-sm` (1px hairline lift), `--shadow-md` (popovers / drawer), `--shadow-lg 0 20px 50px rgb(29 29 31 / .10)` (dialogs). Delete the rest. Rings and focus stay inset. |
| 11 | **Desktop gutter** | M | S | `layout.css .header__bar` (padding-inline 14px), `base.css .container--wide` (14px) | 14px → `clamp(14px, 2.2vw, 32px)`. The hero frame and the header align to the same edge, the nav stops kissing the window edge, and the hero reads as a framed photograph. |
| 12 | **OG image in the site's world** | M | S | `img/og-meyli.jpg` (all pages' `og:image`) | Dark spotlight + white head → 1200×630 crop of `hand-stream-black-wide.webp` (warm travertine), with the `meyli-logo-white.svg` wordmark at about 120px high on a soft left-side scrim. *(Generate from existing site assets; don't touch `imagery/`.)* |
| 13 | **Logo size on mobile; brand first in mobile footer** | L | S | `layout.css:79 .header__logo { --logo-h: 19px }`; `layout.css` mobile footer order `.footer__brand` | 19 → 21px (the swash on the İ needs ~21px to read). Mobile footer: move `.footer__brand` to the top (`order:-1`) at 30px, so the footer opens with the wordmark like the benchmark brand. |
| 14 | **Warm the secondary greys** | L | S | `tokens.css --c-ink-2 #505050`, `--c-muted #737373` | → `#4f4d49` / `#716e68` (same contrast, AA 4.6:1+ on white and on paper), so text greys belong to the travertine palette instead of reading as default Material greys. |
| 15 | **/pages/learn 404** | L | S | Shopify page "learn" + `templates/page.learn` from `../learn.html` | Publish it, or remove `learn.html` from the build so no stray link can ever 404. |
| 16 | **Third-party skins: map to tokens** | L | M | `product.css:251–293` (`[data-bundleup-slot] #bundle-up … !important`), `cartify-v2.css` | Keep the overrides, but have them reference only tokens (they mostly do). Add the cart drawer and BundleUp to the visual QA list for every token change. |

---

## 4. Proposed refined token set

Drop-in for `site-he/assets/tokens.css`. Names are backward compatible; new tokens are marked `NEW`.

```css
/* Display serif — self-host like Heebo (Frank Ruhl Libre, OFL) */
@font-face {
  font-family: "Frank Ruhl Libre";
  src: url("fonts/frank-ruhl-libre-hebrew-wght.woff2") format("woff2-variations");
  font-weight: 300 900; font-display: swap;
  unicode-range: U+0307-0308, U+0590-05FF, U+200C-2010, U+20AA, U+25CC, U+FB1D-FB4F;
}
@font-face {
  font-family: "Frank Ruhl Libre";
  src: url("fonts/frank-ruhl-libre-latin-wght.woff2") format("woff2-variations");
  font-weight: 300 900; font-display: swap;
  unicode-range: U+0000-00FF, U+2000-206F, U+20AA;
}

:root {
  /* ---- Color: warm neutrals, one black, one accent ---- */
  --c-bg: #ffffff;
  --c-paper: #f5f4f1;
  --c-paper-2: #ecebe7;
  --c-stone: #b8ad9c;          /* NEW: travertine accent lines, popup rings */
  --c-ink: #1d1d1f;
  --c-ink-hover: #3a3936;      /* NEW: replaces #38383a and #000 hovers */
  --c-ink-2: #4f4d49;          /* was #505050 (warmed) */
  --c-muted: #716e68;          /* was #737373 (warmed, AA on white + paper) */
  --c-line: #e6e4df;
  --c-line-strong: #c9c6bf;    /* NEW: unselected card borders, inputs */
  --c-accent: #d9ffd7;         /* mint: SAVINGS ONLY */
  --c-accent-ink: #1f4d2a;
  --c-sale: #b3333a;
  --c-error-on-dark: #ff9a9f;  /* NEW: newsletter errors on the footer */
  --c-focus: #2f6fde;
  --c-dark: var(--c-ink);
  --c-footer: var(--c-ink);    /* was #000 */
  --c-on-dark: #ffffff;
  --c-on-dark-2: #a8a8a8;
  --c-dark-line: #3a3a3c;
  --c-star: currentColor;      /* NEW: stars follow text color */

  /* ---- Type ---- */
  --font: "Heebo", system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
  --font-display: "Frank Ruhl Libre", "Heebo", Georgia, serif;  /* NEW */
  --fw-light: 300; --fw-reg: 400; --fw-med: 500; --fw-bold: 600;
  --fw-heading: 400;
  --fs-2xs: 0.6875rem;  /* 11: NEW, numerals in badges only */
  --fs-xs: 0.75rem;     /* 12: floor for Hebrew text */
  --fs-sm: 0.875rem;    /* 14 */
  --fs-md: 1rem;        /* 16 */
  --fs-lg: 1.125rem;    /* 18 */
  --fs-xl: 1.25rem;     /* 20 */
  --fs-h3: clamp(1.25rem, 1.1rem + .5vw, 1.5rem);     /* 20–24, Heebo */
  --fs-h2: clamp(1.625rem, 1.25rem + 1.2vw, 2.25rem); /* 26–36, display */
  --fs-h1: clamp(2.125rem, 1.4rem + 2.8vw, 3.75rem);  /* 34–60, display */
  --fs-quote: clamp(1.25rem, 1.1rem + .6vw, 1.625rem); /* NEW: review quote, display */
  --lh-tight: 1.15; --lh-body: 1.6;

  /* ---- Space ---- */
  --s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 24px;
  --s-6: 32px; --s-7: 48px; --s-8: 64px; --s-9: 96px; --s-10: 128px;
  --section-y: clamp(56px, 2.5rem + 3.5vw, 112px);   /* slightly more air */
  --container: 1400px;
  --gutter: clamp(16px, 2.5vw, 40px);
  --edge: clamp(14px, 2.2vw, 32px);                    /* NEW: header + full-bleed frames */

  /* ---- Shape ---- */
  --r-xs: 4px;    /* NEW */
  --r-sm: 8px;
  --r-md: 12px;
  --r-lg: 20px;
  --r-pill: 999px;
  --bw: 1px; --bw-selected: 1.5px;                     /* NEW */

  /* ---- Elevation (three, no more) ---- */
  --shadow-sm: 0 1px 2px rgb(29 29 31 / .05);
  --shadow-md: 0 8px 30px rgb(29 29 31 / .08);
  --shadow-lg: 0 20px 50px rgb(29 29 31 / .10);      /* NEW: dialogs, cookie bar */

  /* chrome, motion, layers: unchanged */
}

/* usage */
h1, h2, .h1, .h2, .section-title, .mrv-quote { font-family: var(--font-display); font-weight: var(--fw-heading); }
```

Contrast check on the proposed values: ink-2 `#4f4d49` on `#fff` is about 8.3:1; muted `#716e68` on `#fff` is about 4.9:1 and on paper `#f5f4f1` about 4.5:1 (AA). Mint chip text `#1f4d2a` on `#d9ffd7` is about 9:1.

---

## 5. Hand-offs

- **PDP owner** (editing product.html/js now): items 1 (trust-row placeholder), 5 (tier card spec), and 6 (10–11px badges in `product.css`).
- **Motion (expert 3):** tokens unchanged; the popup's `--mp-ease` should alias `--ease-out`.
- **Owner input needed:** the WhatsApp number, phone, business name, עוסק number, and address (item 1), and approval to A/B the serif display (item 4).
