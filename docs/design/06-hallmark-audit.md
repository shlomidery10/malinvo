# 06 · Hallmark audit (MEYLI, site-he + live theme)

Hallmark v2 `audit` verb, run 2026-12-03. Audit only: no site file was edited.

- **Target:** `site-he/` (index, product, collection, faq, about + `assets/*.css`, `assets/*.js`), cross-checked against `theme-he/` and the live store at 1440 x 900 and 390 x 844 (preview theme "MEYLI v1", id 169523118245).
- **Genre (inferred, unstamped):** editorial (consumer, premium, one product). **Job:** buy (one SKU at ₪349, bundles of 2 and 3 heads).
- **Owner decisions held fixed, not scored against:** the v22 running banner and its dot separators, the v22 gift popup and confetti (`popup.css`, `popup-fx.*`), the tanaorjewelry-style reviews (`reviews.*`), the BundleUp cards in the v22 style, whole-shekel prices, no stock count, no fake urgency, no invented metrics.

## 0. How it was run

| Step | Result |
| --- | --- |
| `sloplint.mjs` static tier on the 5 pages + `assets/` | **288 FAIL · 148 REFLEX · 17 WARN** across 16 files (raw counts, before dismissals, below) |
| `sloplint.mjs --render --url` on the live store | **did not run**: no `puppeteer-core` on the machine, and installs were out of scope. The render gates (44, 58, 59, 75, 77 to 79) were judged by hand from Playwright screenshots in an isolated tab at 1440 and 390, with computed styles measured in the page |
| Network note | `meyli.co.il` was blocked by OpenDNS ("Site Blocked, malware") on the first two loads in the isolated context, then loaded through the `myshopify.com` redirect. This is probably the office DNS filter flagging a new domain, but check it from a phone on mobile data: if a customer-side resolver flags it, the cost is real sales |

### The read (four lines)

1. **For:** an Israeli buyer who wants softer, cleaner-feeling shower water. The one action: pick a bundle and colour, then add to cart.
2. **Works and stays:** the hero photograph (hand, stream, morning light) is a real signature. There is one ink black, one save-only mint, a calm white and paper palette, a strict 4px space token set, real customer photos, `:focus-visible` everywhere, `overflow-x: clip` on html/body, reveals scoped under `.js-motion` (gate 62 passes in spirit), and a fair comparison table with a sourced competitor price.
3. **Reads as generated:** middle-dot meta strings on every price and trust line (63), the same "free shipping · 30 days" line printed four times per page (69), eyebrows (54), one Roboto-family face doing both display and body work (1), small section heads on an even 93px rhythm (78, 59).
4. **Broken:** the "עדכנו אותי" buttons thank the visitor and capture nothing (70, a Floor failure on the live theme). On the PDP at 1440 x 900 the add-to-cart button sits at y 1201, below the fold.

## 1. Floor results (after dismissals)

| Gate | Status | Where | Note |
| --- | --- | --- | --- |
| 70 fake send | **FAIL** | `index.html:180,187` + `assets/home.js:87-93`; `product.html:113` + `product.js:518`; `pages.js:50-55`; live in `theme-he/assets/home.js.liquid:87` | The toast "תודה, נעדכן אתכם" plays with no request behind it |
| 63 template punctuation | **FAIL** | `index.html:37,39,120,122`; `product.html:37,95,313`; `collection.html:45,58,78,111,112`; `about.html:31,92`; `faq.html:142`; `layout-cart.js:94,178,179`; `layout-footer.js:72`; `products.js:69`; `reviews.js:126,169` | The marquee separator is legal (owner decision, and the gate exempts a marquee) |
| 54 eyebrow | **FAIL** | `product.html:236` "השוואה הוגנת"; `index.html:178,185` "בקרוב"; `about.html:31` "MEYLI · עלינו"; `learn.html:53,69,88` | |
| 39a disabled by opacity alone | **FAIL** | `base.css:146,174,306`; `pages.css:332` | |
| 10a animated height | **FAIL** | `base.css:352` (`transition: block-size` on `::details-content`) | Guarded by reduced-motion and `@supports`, but still a height animation |
| 50 bare `fr` image tracks | **FAIL** | `pages.css:209` `.split__grid 1fr 1fr`; `product-sections.css:80` `633fr 579fr` | |
| 19 copy tells | **FAIL** (en dashes) | `about.html:93`, `collection.html:125`, `faq.html:142`, `index.html:165`, `product.html:105` | All are time ranges ("א׳–ה׳", "9:00–18:00"); use "עד" or a hyphen-free "9:00 עד 18:00" |
| 48 / 7a token literals | **FAIL** (212 / 47) | `base.css` 28, `layout.css` 40, `pages.css` 48, `home.css` 22, `product.css` 5, `index.html` 2 (plus popup 33 and reviews 29, owner-fixed) | Mostly `#fff` and `rgb(0 0 0 / x)` shadows or overlays |
| 20 stamp | FAIL (bookkeeping) | `tokens.css:1` | Hallmark-only; add the stamp if Hallmark is adopted as the house linter |
| 58 screen budget | **FAIL** (judged) | home hero: headline, sentence and price line make three text blocks before the action; PDP buy column has 141 words in the first screen | |
| 2a, 4, 6a, 15, 17, 18, 26a, 27, 28a, 30a, 33, 34 (html/body), 46a, 47a, 53, 56, 62 (reveals), 73 | pass | | |

**Dismissed on the record (false positives):**
- **67 "typed in capitals" ×4** (`about.html:31`, `collection.html:72`, `product.html:124,242`). Hebrew has no letter case, so sloplint reads Hebrew strings with no lowercase as all caps. No `text-transform` is set anywhere. The real issue at `about.html:31` is covered by 54 and 63. For Hebrew, the gate reduces to one rule: keep `letter-spacing` at 0 on Hebrew labels. `.about-hero__kicker` (.02em) and the banner (.01em) are the only exceptions, and both are harmless.
- **62 ×7** (`.mega`, `.search`, `.cart-btn__count`, `.pdp-float`, `.pdp-plan__sel`, `.cta__lbl--busy/done`). These are closed overlays and stateful control parts, not content hidden at rest.
- **34 ×2** (`html.is-locked`, `html.mpop-lock`). These are scroll locks (`overflow: hidden` on both axes while a drawer or the popup is open), not page clipping.

## 2. Reflex results

| Gate | Count | Where | Disposition |
| --- | --- | --- | --- |
| 24b off-scale spacing | 115 | mostly `product.css` (3, 5, 6, 10, 14px gaps), `home.css`, BundleUp overrides | Fix the non-BundleUp ones in a sweep; waive the BundleUp block (owner style copy) |
| 7b pure-white surface/ink tokens | 32 | `--c-bg:#fff`, `--c-on-dark:#fff` | Fold into the token item (beyond the top 10) |
| 78 section heads small | judged | the median h2 is 34px at 1440 (`--fs-h2` caps at 36px) | **Top 10 #5** |
| 59 section rhythm | judged | every seam is 92.8px of padding at 1440, the same rung every time | **Top 10 #5** |
| 1 Roboto-family display | judged | Heebo, the Hebrew extension of Roboto, is the only family: display, body and labels | **Top 10 #3** |
| 69 echo | judged | "משלוח חינם ממלאי בארץ · 30 יום להחליט" appears 4 times on home and 4 on the PDP | **Top 10 #4** |
| 85 stock close / anatomy | judged | home ends on "בקרוב ב־MEYLI" teasers after the final buy CTA | **Top 10 #8** |
| 11 hover on images | 3 WARN | `pages.css:36,71,222` | **Top 10 #9** |
| 38iii accented word | 1 | `.h-step__n` numeral coin inside h3 (`home.css:198`) | Keep: the number is an ordinal, not emphasis. Dismissed |
| 29 glass panels | 4 WARN | `.glass`, `.mmenu`, quiz | Header renders solid at 1440. Dismissed except the quiz (out of scope) |
| 3 icon tiles | 1 WARN | `.pgrid` (`pages.css:105`) | Low impact |
| F4 / F7 / F15 | 8 WARN | pill radius on 26 non-controls; 3 column gaps (32/56/64) | Finish notes, answered below the top 10 |

**Pre-emit-style score of the live site:** P3 H3 E3 S3 R4 · weakest: **H** (heads barely outrank body, every seam the same) and **S** (a Roboto-family face and template punctuation could belong to any Shopify store).

## 3. Top 10 to implement (ranked by impact on premium feel and sales)

### 1. Make "עדכנו אותי" real, or say nothing (gate 70, Floor)
- **Where:** home `h-soon` (`index.html:180,187`, handler `assets/home.js:87-93`), PDP notify (`product.html:113`, `product.js:518`), `pages.js:50-55`. Live in `theme-he/assets/home.js.liquid:87`.
- **Change:** replace each button with a one-field email form that posts to Shopify's customer form (`{% form 'customer' %}` with `contact[tags]=notify-rain-head` or `notify-inline-filter`, `contact[email]`). Show the thanks state only on a `form.posted_successfully?` response or a 2xx fetch. Until the form is wired, the button opens the form and shows no success copy.
- **Effort:** M. **Effect:** removes the one dishonest pattern on the site. Each tap becomes a lead tagged by product for the launch email.

### 2. Retire the middle dot outside the banner (gate 63, Floor)
- **Where:** hero price `index.html:37` and trust `:39`; CTAs `index.html:120`, `product.html:95,313`, `collection.html:78,111`, `pages.js:318,320`, `layout-cart.js:179`; titles `collection.html:45,58`; `about.html:31`; `faq.html:142`; footer `layout-footer.js:72`; cart meta `layout-cart.js:94`, `products.js:69`; review summary `reviews.js:126,169`.
- **Change:**
  - Hero price: "<bdi>₪349</bdi> לראש, 2 ראשים ב־<bdi>₪599</bdi>". The Hebrew comma is bidi-safe next to `<bdi>`.
  - CTAs: drop the dot and put the price in its own span, separated by `gap: var(--s-3)` and a 1px `border-inline-start` hairline at 40% current colour ("להוספה לסל | ₪349", where the bar is a CSS hairline, not a glyph).
  - Card titles: "ראש מקלחת" over a colour sub-line "שחור מט".
  - Cart meta: one fact per line.
  - Footer: "© 2026 MEYLI, מותג ישראלי".
  - Review summary: "4.9 מתוך 5, 128 ביקורות" (real values from the data, no invented ones).
- **Effort:** S to M (copy and markup in about 15 places, plus one CSS rule for `.cta__price`). **Effect:** the strongest "generated" tell disappears from every buy surface, and the price reads as a price rather than as meta.

### 3. Give MEYLI a display voice: a Hebrew serif for H1/H2 only (gate 1, Reflex)
- **Where:** `tokens.css:6-19, 45` (`--font`), heads in `base.css:40,104`, `home.css:57` (`.h-hero__title`), `.h-title`, `.pdp-h2`, `.h-close__title`.
- **Change:** add `--font-display: "Frank Ruhl Libre", "Heebo", serif;` (OFL, Hebrew plus Latin; self-host a Hebrew-subset woff2 at weights 300 and 400, about 35 to 45KB, `font-display: swap`, preload only on index and product). Apply it to h1/h2 and the guarantee "30". Body, labels, prices and controls stay Heebo. `--fw-heading: 300` at display sizes. `line-height: 1.12` for Hebrew heads (no ascender clash, no nikud). Keep `letter-spacing: 0`, since Hebrew is never tracked.
- **Check gate 65:** the page is white, ink and mint, not cream and terracotta, so a serif display does not land on the named look. The copper popup is owner-fixed and lives in its own dialog.
- **Effort:** M. **Effect:** the largest single premium-feel lift. Heads pick up the serif of the MEYLI wordmark, so the brand reads as one object, and the store stops reading as a Roboto Shopify default.

### 4. Say each promise once, where it does work (gate 69, Reflex)
- **Where:**
  - Home: the banner, `.h-hero__trust` (`index.html:39`), `.h-offer__trust` (`:122`) and the `h-close` list (`:162`).
  - PDP: the banner, `.pdp-price__trust` (`product.html:37`, also written by `product.js:180`), `.pdp-perks` (`:102`), `.pdp-guar` (`:274`) and the 30-day copy inside the guarantee body.
- **Change:**
  - Home: delete `.h-hero__trust`, since the banner already says it on the first screen and the hero's text budget is cut to headline, sentence, price and action (also settles 58). Keep `.h-offer__trust` under the buy CTA. In `h-close`, keep "30 יום להחליט" as the heading and replace the shipping bullet with the delivery fact only ("עד 7 ימי עסקים, קישור ב־SMS").
  - PDP: remove `data-p-trust` beside the price and keep `.pdp-perks` under the CTA as the one place. In the guarantee card body, drop the repeated "₪349 לכל ראש" (the refund amount can read "מחיר הראש המלא").
- **Effort:** S. **Effect:** a calmer, more confident page. The price stands alone (premium), and the risk reversal lands once, next to the button, where it converts.

### 5. Raise the heads and vary the rhythm (gates 78 + 59, Reflex)
- **Where:** `tokens.css:57` (`--fs-h2`), `:64` (`--section-y`); section paddings in `home.css` (`.h-offer`, `.h-how`, `.h-close`, `.h-soon` all at 92.8px) and `product-sections.css` (`.pdp-sec`).
- **Change:**
  - `--fs-h2: clamp(1.75rem, 1.15rem + 1.9vw, 2.75rem);` gives 28px at 390 and 44px at 1440. Keep `--fs-h1` (56px) above it, since the scale rule holds.
  - `--section-y: clamp(64px, 2.5rem + 5vw, 136px);`
  - Add `--section-y-tight: clamp(48px, 2rem + 3vw, 88px)` for seams that already change surface (after the dark reviews band, into the paper guarantee card).
  - Result: at least three different seam sizes per page.
- **Effort:** S. **Effect:** hierarchy that survives the squint test and more air around the photographs. This is the cheapest way to look expensive.

### 6. Put "להוספה לסל" inside the first desktop screen (gates 44b / 85 anatomy: the action beside the price; 58)
- **Where:** PDP buy column (`product.html:40-110`, `product.css` `.pdp-qcard` `.pdp-acards` `.pdp-summary`). Measured: `.pdp-cta` top at **y 1201** on a 900px viewport. The 141 words above it are 1.75 times the screen budget.
- **Change:**
  - Collapse step 3 (extra-filter cards) into the single checkbox row the home offer already uses ("להוסיף ערכת שנה +₪119 לראש").
  - Drop the three-row `.pdp-summary`, since the CTA label already carries the total.
  - Trim bundle cards from about 94px to about 72px (thumb 56px, one sub-line).
  - Make the gallery column `position: sticky; top: calc(var(--header-h) + var(--s-5))`.
  - Target CTA top at 860px or less at 1440 x 900.
  - If BundleUp renders the tier cards on the live theme, leave their v22 style alone and tighten only what sits around them.
- **Effort:** M. **Effect:** the biggest direct sales lever on desktop. Today the buyer scrolls before seeing the button, and the floating bar only appears after scrolling.

### 7. Remove the eyebrows (gate 54, Floor)
- **Where:** `product.html:236` "השוואה הוגנת"; `index.html:178,185` `.h-soon__eyebrow` "בקרוב"; `about.html:31` `.about-hero__kicker`; `learn.html:53,69,88` "מדריך N · …".
- **Change:**
  - PDP: delete the line, since the h2 "לסנן את מי המקלחת, בלי אינסטלטור" carries the section.
  - h-soon: delete both chips, since the section title already says "בקרוב".
  - About: delete the kicker, since the h1 names the page.
  - Learn: move the ordinal into the head ("1. התקנה") or into an `<ol>` counter.
  - Hebrew note: the gate's "small caps" clause has no Hebrew equivalent. The tell is the small inert line itself, which is identical in Hebrew.
- **Effort:** S. **Effect:** cleaner section openings, and heads land with their full weight once #5 enlarges them.

### 8. Close the home page on the buy, not on "בקרוב" (gate 85 / anatomy, Reflex)
- **Where:** `index.html` section order (the `h-soon` block at `:170-190` follows `h-close` at `:150-168`).
- **Change:** keep the teasers, but move `h-soon` above `h-close`, so the page's last section is "30 יום להחליט" with its CTA. Fold #1's email field into the teaser cards.
- **Effort:** S. **Effect:** the last screen before the footer is the risk reversal plus the action, which is the strongest close a one-product store has. Teasers stay, as the owner wants.

### 9. Still images, one hover signal (gate 11, Reflex)
- **Where:** `pages.css:36` (`.pcard:hover .ph scale(1.025)`), `:71` (`.pcard2:hover img scale(1.025)`), `:222` (`.pillar:hover img scale(1.03)`). Collection and about pages.
- **Change:** remove the image scale. Give the card container one signal: the paper fill steps from `--c-paper` to `--c-paper-2`, or the title underline appears. Transition only `background-color`, 160ms ease-out, with a reduced-motion fallback.
- **Effort:** S. **Effect:** product photography stays composed, as premium retail does. The zoom-on-hover reads as a template.

### 10. Disabled controls that look disabled (gate 39a, Floor)
- **Where:** `base.css:146` (`.btn[disabled]`), `:174` (icon buttons), `:306` (`.qty button:disabled`, the "−" at quantity 1 in cart and PDP), `pages.css:332` (`.quiz__go`).
- **Change:** use three channels: `cursor: not-allowed`, `background: var(--c-paper-2); color: var(--c-muted); border-color: var(--c-line)` (no opacity), and keep the native `disabled` attribute. Add `:active { transform: scale(.98) }` with a reduced-motion fallback where missing (26b).
- **Effort:** S. **Effect:** the cart quantity stepper and the quiz stop looking broken. This is a small trust detail on the screens closest to checkout.

## 4. Beyond the top 10 (next sweep)

- **Token hygiene (48 / 7a / 7b):** lift about 150 literals in `base.css`, `layout.css`, `home.css`, `pages.css` and `product.css` into tokens: `--c-on-dark: #fbfaf7` (tinted, not pure white), `--c-scrim-1/2/3` for `rgb(0 0 0 / .06 to .55)`, `--c-glass` for `rgb(255 255 255 / .7 to .94)`, `--shadow-*` reuse. Leave `popup.css` and `reviews.css` as owner-fixed copies. Effort M. The effect is invisible today but unlocks dark mode and a single source of colour.
- **10a:** replace the `block-size` accordion transition (`base.css:352`) with the existing opacity and translate fade on the body (`pdp-reveal`).
- **50:** `.split__grid` to `minmax(0,1fr) minmax(0,1fr)`; `.pdp-water__grid` to `minmax(0,633fr) minmax(0,579fr)`.
- **19:** en dashes in the hours: "א׳ עד ה׳, 9:00 עד 18:00".
- **24b:** move the PDP's 3/5/6/10/14px gaps onto the 4px scale (waive the BundleUp block).
- **F7:** pill radius only on controls and chips; the `.qty` container and slider dots can keep it, but not image boxes.
- **F15:** one column gap below the hero (pick 56px; 32 and 64 are also in use).
- **Network:** verify `meyli.co.il` is not on any consumer DNS blocklist (OpenDNS flagged it from this machine).

## 5. Verdict

**Hallmark: does not ship as is. Floor: 10 gates open (after 13 false positives dismissed; 20 is bookkeeping only). Reflex: 8 open. Finish: 3 notes.** The bones are good: a real photograph as the signature, a disciplined palette, real reviews, honest pricing, solid focus and reduced-motion work. What holds it back is a layer of template habits: middle dots, the echoed promise, eyebrows, a Roboto-family face at display size and small, evenly spaced heads. Add one dishonest control (the notify toast) and a desktop PDP whose button sits below the fold. Items 1, 2, 4, 7, 8, 9 and 10 are small edits (S) that clear most of the Floor. Items 3, 5 and 6 are what moves the site from "clean Shopify" to "premium brand".
