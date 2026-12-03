# 02 · UI craft and polish audit (MEYLI)

Expert 2 of 5, UI craft and polish. **Phase A: audit only. No site code was changed.**
Audited live on https://meyli.co.il, 2026-12-03, at 1440x900 and 390x844: home, product (`/products/shower-head`), collection (`/collections/all`), Cartify drawer (empty and with 1 item, cleared with `/cart/clear.js` afterwards, `item_count: 0`), the welcome popup (`?popup=1`).
Lenses: `emil-design-eng` (states, motion, the small details) and `design-taste-frontend` (one system, equal edges, the product shown big, no templated tells).
Source of truth for fixes: `site-he/` (built into `theme-he/` by `scripts/build_theme.py`). `product.html` and `product.js` are being edited by another agent right now, so items that touch them say **coordinate**.

Screenshots: `docs/design/shots/02/` (file names below).

## Verdict in one paragraph

The base is good. Tokens are clean, every pressable has a `:active` scale, curves are custom (`--ease-out`), hover is gated behind `(hover: hover)`, reduced motion is handled, focus rings exist. What makes it read "templated" rather than "expensive" is **inconsistency between parts built at different times**: four price formats, three different designs for the same "how many heads" choice, four button families, five or six content edges per page, a floating CTA that lands on top of other CTAs, a placeholder string in the footer, and a few heavy hairlines and stock bullets. Most fixes are small CSS changes.

## Ranked fixes

Impact: H / M / L. Effort: S (under 30 min), M (1-3 h), L (half a day or more).

| # | Fix | Impact | Effort | Where |
|---|---|---|---|---|
| 1 | Placeholder `{{מספר וואטסאפ}}` visible on live pages | H | S | `layout-footer.js:62`, `layout-chat.js:46`, `product.html:102,299`, `faq.html:139,142`, `about.html:93`, `policies.html:61`, `track.html:55` |
| 2 | Floating CTA pill overlaps the buy box, other CTAs and body text | H | S | `product.js:451-459` (coordinate), `product.css:208-227` |
| 3 | One price format everywhere (`₪349`, `349 ₪`, `₪ 349.00`, `30₪`, `1,250₪` today) | H | M | BundleUp, Cartify settings, `popup.js`, comparison table in `product.html` |
| 4 | Orphan "צבע" label in the selected BundleUp card (card is 103px, the others 82px) | H | S | `product.css:253-257` |
| 5 | One design for the "how many heads" choice (home, PDP and collection each have their own) | H | M | `home.css .h-qty__*`, `product.css [data-bundleup-slot]`, `pages.css` collection cards |
| 6 | One content edge per page (today 14 / 73 / 89 / 118 / 130 / 325 px at 1440) | H | M | `base.css .wrap`, `product-sections.css .pdp-narrow`, `.pdp-overview` (photo strip), `home.css` |
| 7 | Chat bubble covers content at 390 (step copy, comparison table, footer ©) and stacks with the float pill | H | S | `layout.css:290-297` |
| 8 | Heading scale: PDP H1 (30px) is smaller than its own H2s (38px); H2 is 32, 36 or 38 by page | M | S | `product.css:66`, `product-sections.css:10`, `home.css:16,120,203,239,249` |
| 9 | Accordion hairlines are full ink (`#1d1d1f`), too heavy | M | S | `product-sections.css:15` |
| 10 | Bidi: `+1 פילטר`, `+3 פילטרים`, `+₪119` flip to `1+`, `3+` at 390 | M | S | step-3 cards in `product.js` (coordinate), `home.js` year row |
| 11 | Add-to-cart has no visible busy state; `.pdp-cta` has no `:disabled` style; hover on near-black is invisible | M | S | `product.css:187-196` |
| 12 | Four button families with four hover behaviours | M | M | `base.css .btn`, `home.css .h-btn`, `product.css .pdp-cta`, `popup.css .mpop__btn` |
| 13 | Three carousel-arrow styles (white disc with shadow, bare chevron, disc in a grey pill) | M | S | `reviews.css:99-108,200`, `product.css .pdp-gallery__nav` |
| 14 | Reviews: a full black band that holds only 5 stars and a heading | M | S | `reviews.css:53-60` |
| 15 | Default disc bullets in "יתרונות" | M | S | `product-sections.css` (`.pdp-bullets` in `.pdp-acc__body`) |
| 16 | Popup: weight, highlighter and decorative rings are off-brand | M | M | `popup.css`, `popup-fx.css` |
| 17 | Cartify: upsell thumbnail is an empty white square; `+` is a square button; prices show `.00` | M | S | Cartify admin plus `layout-cart.js` overrides |
| 18 | Hebrew punctuation: spaced hyphen as separator, `-` where maqaf belongs | M | S | copy in `home.js`, `product.js`, `products.js`, `pages.js` |
| 19 | Footer mobile: grey filled accordion boxes on black; "שירות לקוחות" is not one of them | M | S | `layout.css:412-413` |
| 20 | Footer desktop: link columns pushed left, an empty band in the middle | L | S | `layout.css:353-356, 399` |
| 21 | Comparison table: the highlighted column does not include its header | L | S | `product-sections.css` (`.pdp-cmp`) |
| 22 | Image placeholders under dark overlays show as flat mid-grey before load | L | S | `base.css:203-240`, collection quiz band |
| 23 | Two step-number styles (filled black ① on PDP, outline ① on home) | L | S | `product.css:83`, `home.css:220` |
| 24 | Inner-filter layer list (PDP) has 90px gaps at 390; text column floats in a void at 1440 | L | S | `product-sections.css` (`.pdp-water`) |
| 25 | Header: the black "לשאלון ההתאמה" pill competes with every hero CTA | L | S | `layout.css` `.quiz-btn` |
| 26 | Token drift: `--announce-h` is 30px in tokens and 36px in layout; `--fs-h2` says 24-32, pages use 36-38 | L | S | `tokens.css:79`, `layout.css:24` |

---

### 1. Placeholder WhatsApp number on live pages (H, S)
Seen: footer on every page (`home-1440-y4100.png`, `home-390-y4800.png`), PDP perks box (`pdp-1440-y900.png`), PDP FAQ, FAQ page, policies, track. It is the most "unfinished" signal on the site.
Fix until the number exists: render nothing rather than a placeholder.

```js
// layout-util.js
export const WA = ""; // fill with "9725XXXXXXXX" when Shlomi gives the number
// layout-footer.js:62
${WA ? `<a class="footer__wa" href="https://wa.me/${WA}">${ICONS.whatsapp}<span>וואטסאפ <bdi dir="ltr">${WA_DISPLAY}</bdi></span></a>` : ""}
```
In static HTML (`product.html:102`, `faq.html`, `policies.html`, `about.html`, `track.html`) change "וואטסאפ `{{מספר וואטסאפ}}`" to "בוואטסאפ" with no number, and hide the FAQ WhatsApp button (`data-placeholder-link`) with `[data-placeholder-link]{display:none}` until the number is live.

### 2. Floating CTA pill lands on top of things (H, S, coordinate on product.js)
Seen: at 1440 the pill shows on first load while the whole buy box is on screen (`pdp-1440-fold.png`), covers the "מה קורה בתוך הידית" layer copy (`pdp-1440-y1800.png`), sits on the comparison table (`pdp-1440-y3600.png`) and on top of the guarantee CTA (`pdp-1440-y5400.png`). At 390 it covers the selected bundle card on the first screen (`pdp-390-fold.png`).
Cause: `updateFloat()` only watches `[data-add-main]`. Fix: also hide while the buy box or any other CTA is visible.

```js
// product.js, next to line 459
let buyVisible = false, otherCta = 0;
new IntersectionObserver(([e]) => { buyVisible = e.isIntersecting; updateFloat(); }, { rootMargin: '0px 0px -20% 0px' })
  .observe($('.pdp-buy'));
const ctaIO = new IntersectionObserver((es) => { es.forEach((e) => { otherCta += e.isIntersecting ? 1 : -1; }); otherCta = Math.max(0, otherCta); updateFloat(); });
document.querySelectorAll('.pdp-sec a.btn, .pdp-sec .pdp-cta, .pdp-sec [data-cta]').forEach((el) => ctaIO.observe(el));
// in updateFloat:
const show = !ctaVisible && !buyVisible && !otherCta && !nearEnd && float.dataset.disabled !== 'true';
```
Desktop: the benchmark brand uses a slim sticky bar, not a pill in mid-page. Either keep the pill but only below 960px, or at 960+ make it a full-width bar under the header (product thumb, name, chosen bundle, price, button). Minimum CSS if the pill stays on desktop: move it to the inline-end corner so it never sits over centred content:

```css
@media (min-width: 960px) {
  .pdp-float { inset-inline-start: auto; inset-inline-end: var(--s-6); translate: none; }
}
```

### 3. One price format (H, M)
Today: `₪349` (site), `349 ₪` (BundleUp at 390, `pdp-390-fold.png`), `₪ 349.00` (Cartify, `cart-1item-1440.png`), `30₪` (popup, `popup-1440.png`), `מ־1,250₪` (comparison table at 390, `pdp-390-y3750.png`).
Pick one. Recommendation: `₪349`, no space, no decimals, wrapped in `<bdi>` so it never reorders: that is what most of the site already uses and what the benchmark brand's equivalent (`$49`) looks like.
- Shopify admin, Settings > General > currency formatting: "HTML with currency" and "HTML without currency" to `₪{{amount_no_decimals}}`. That fixes Cartify, BundleUp and the email templates at once.
- `popup.js` headline: `₪30 הנחה`.
- Comparison table: `מ־₪1,250 + התקנה`.
- Add one helper in `layout-util.js` (`fmt(n) => '₪' + n.toLocaleString('he-IL')`) and use it in `products.js`, `home.js`, `product.js`.

### 4. Orphan "צבע" in the selected BundleUp card (H, S)
`span.bundle-option-name` inside `.bundle-option-selectors-container` renders the word "צבע" under the radio of the selected card (`pdp-1440-fold.png`, `pdp-390-fold.png`). It makes that card 21px taller than its siblings, so the list jumps when the selection changes. Colour is already chosen in step 1.

```css
/* product.css, add to the list at line 253 */
[data-bundleup-slot] #bundle-up .bundle-option-selectors-container { display: none !important; }
```

### 5. One design for the "how many heads" choice (H, M)
- Home: stacked rows, radio on the start side, price on the end side, no thumbnails, green "חוסכים" text (`home-1440-y700.png`).
- PDP: BundleUp rows with 56px thumbnails, mint saving pills, a black "לשתי מקלחות" tag (`pdp-1440-fold.png`).
- Collection: three columns, no radio, nothing selected (`collection-390-cards.png`).

The same decision in three costumes is the clearest template tell. Make the PDP version the master (it carries the most information), and reuse its markup and classes on home and collection: one card height (82px), thumbnail 56px with `--r-sm`, title 14/500, sub 12 `--c-ink-2`, saving pill `--c-accent` 11px, price 14/500 end-aligned, selected = `border-color: var(--c-ink-2); box-shadow: inset 0 0 0 1px var(--c-ink-2); background: var(--c-paper)`. On the collection page pre-select "ראש אחד" like the other two.

### 6. One content edge per page (H, M)
At 1440 the right content edge moves between sections. Home: hero 14px, buy box 118px, steps 73px, guarantee 73px. PDP: buy box 89px, accordions 325px (narrow column), photo strip 14px (`pdp-1440-y4500.png`), comparison 325px. Collection: 130px.
Rule: every section sits on `.wrap` (1400 max, `--gutter`). The two allowed exceptions: the home hero card and full-bleed bands. Narrow text sections (accordions, FAQ, comparison) keep their narrow measure **but start on the wrap's start edge** rather than centred, or are centred deliberately with a heading that is centred too (FAQ already does this; the "יתרונות" accordion under a start-aligned buy box does not).

```css
/* product-sections.css: the photo strip should sit on the wrap, like every other block */
.pdp-overview { max-inline-size: var(--container); margin-inline: auto; padding-inline: var(--gutter); }
```

### 7. Chat bubble covers content on phones (H, S)
At 390 the 48px bubble sits on body copy (`home-390-y2400.png`: step 2 text cut), the comparison table (`pdp-390-y3750.png`) and the footer copyright (`home-390-y4800.png`). On the PDP it stacks next to the float pill.

```css
/* layout.css */
@media (max-width: 767px) {
  .chat { inset-block-end: max(12px, env(safe-area-inset-bottom)); inset-inline-end: 12px; }
  .chat__btn { inline-size: 44px; block-size: 44px; }
  body:has(.pdp-float.is-visible) .chat { opacity: 0; pointer-events: none; transform: translateY(8px); }
  .footer { padding-block-end: 80px; } /* nothing under the bubble at the very end */
}
```

### 8. Heading scale (M, S)
PDP H1 `.pdp-buy__title` is 30px; the PDP section H2s are 38px. Home H2s are 32 (`.h-title`) and 36 (`.h-offer__title`, `.h-close__title`, `.mrv__h`). Tokens say H2 is 24-32.
One scale: H1 product title 36px at 1440 (28 at 390), H2 sections 36px (26 at 390), H3 18px. Set it once:

```css
/* tokens.css */
--fs-h2: clamp(1.625rem, 1.25rem + 1vw, 2.25rem);   /* 26-36 */
--fs-pdp-title: clamp(1.75rem, 1.4rem + .9vw, 2.25rem); /* 28-36 */
/* product.css:66 */  .pdp-buy__title { font-size: var(--fs-pdp-title); }
/* product-sections.css:10 */ .pdp-h2 { font-size: var(--fs-h2); }
/* home.css: remove the 2.25rem overrides at 203 and 249, use var(--fs-h2) in .h-title */
```
Also drop the lone `letter-spacing: -0.36px` on `.mrv__h` (only heading on the site with tracking), or apply it to all H2s.

### 9. Accordion hairlines too heavy (M, S)
`.pdp-acc details { border-block-end: 1px solid var(--c-ink) }` draws black rules (`pdp-1440-y900.png`, `pdp-1440-y6300.png`). The benchmark brand uses a light line.

```css
.pdp-acc details { border-block-end: 1px solid var(--c-line); }
.pdp-acc details:first-child { border-block-start: 1px solid var(--c-line); }
.pdp-acc summary { padding-block: 20px; }
```

### 10. Bidi on "+1", "+3", "+₪119" (M, S, coordinate)
A leading `+` in an RTL run has no strong direction and flips: at 390 the cards read "1+ פילטר" and "3+ פילטרים לכל ראש" (`pdp-390-y750.png`), at 1440 "+1". Wrap every signed number:

```html
<bdi dir="ltr">+1</bdi> פילטר
<bdi dir="ltr">+₪119</bdi> לראש
```
Same for the home year row ("להוסיף ערכת שנה +₪119 לראש").

### 11. Add-to-cart states (M, S)
`addToCartShopify` sets `disabled` and `aria-busy`, but nothing changes on screen, so a slow `/cart/add.js` feels like a dead button. `color-mix(ink 80%, black)` as the hover of a near-black button is almost invisible.

```css
/* product.css */
.pdp-cta:hover, .pdp-float__btn:hover { background: #38383a; }            /* same as .btn--primary:hover */
.pdp-cta:disabled, .pdp-float__btn:disabled { cursor: default; }
.pdp-cta[aria-busy="true"], .pdp-float__btn[aria-busy="true"] { color: transparent; position: relative; }
.pdp-cta[aria-busy="true"]::after, .pdp-float__btn[aria-busy="true"]::after {
  content: ""; position: absolute; inset: 0; margin: auto; inline-size: 18px; block-size: 18px;
  border: 2px solid rgb(255 255 255 / .35); border-block-start-color: #fff; border-radius: 50%;
  animation: pdp-spin 600ms linear infinite;
}
@keyframes pdp-spin { to { transform: rotate(360deg); } }
```

### 12. One button system (M, M)
Four families: `.btn` (base.css), `.h-btn` (home.css, lifts 1px with a shadow on hover), `.pdp-cta` (product.css, darkens), `.mpop__btn` (popup.css, has a resting shadow). Sizes in use: 32, 40, 44, 48, 50, 56px.
Keep `.btn` as the only family: sizes `--sm` 36 / default 44 / `--lg` 52. One hover (`#38383a`, no lift, no shadow; the lift on `.h-btn` is the only place the site moves a button on hover). One press (`scale(.97)`, 120ms `--ease-out`). Map `.h-btn--dark` to `.btn--primary btn--lg`, `.h-btn--light` to `.btn--light btn--lg`, `.pdp-cta` to `.btn--primary btn--lg btn--block`. The FAQ "לכל השאלות" (32px, `pdp-1440-y6300.png`) becomes a default 44px `.btn--secondary`.

### 13. Carousel arrows (M, S)
Review photos: white disc with shadow, positioned `inset-inline-start: -22px` so it overlaps the first card (`home-1440-y1550.png`). Review quotes: bare chevrons, the disabled one greyed instead of hidden. PDP gallery: discs beside a grey dot pill.
One arrow: 40px white disc, `box-shadow: 0 0 0 1px var(--c-line)`, no drop shadow, 18px chevron, outside the rail (`inset-inline-start: -56px` at 1440, hidden under 960), disabled = `visibility: hidden` (as `.mrv__arrow` already does). Drop the grey pill behind the PDP dots.

### 14. Reviews band (M, S)
A 200px black band carries only five stars and "מה הלקוחות אומרים" (`home-1440-y1550.png`, `pdp-1440-y2700.png`). It splits the reviews from their own heading and adds a heavy dark block between two light sections. Put the heading on white above the photo rail, stars inline (16px, ink) with the real count if one exists. If the dark beat is wanted, let the photo rail sit inside the dark band so the band holds content.

```css
.mrv__band { background: transparent; color: var(--c-ink); padding-block: var(--section-y) var(--s-6); }
```

### 15. Bullets in "יתרונות" (M, S)
Browser disc bullets (`pdp-1440-y900.png`, `pdp-390-y1500.png`).

```css
.pdp-acc__body .pdp-bullets, .pdp-acc__body ul { list-style: none; padding: 0; display: grid; gap: 10px; }
.pdp-acc__body li { display: grid; grid-template-columns: 18px 1fr; gap: 10px; align-items: start; }
.pdp-acc__body li::before { content: ""; inline-size: 18px; block-size: 18px; margin-block-start: 2px;
  background: currentColor; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.6'%3E%3Cpath d='M5 12.5l4.5 4.5L19 7.5'/%3E%3C/svg%3E") center/contain no-repeat; }
```

### 16. Popup (M, M)
`popup-1440.png`, `popup-390.png`. The headline is ~80px at weight 500-600 with a mint highlighter under it, on a full screen of thin rings. Everywhere else the brand is light (400), quiet and photographic. It reads as a discount-app popup, not MEYLI.
- Headline weight `var(--fw-heading)` (400), max 56px at 1440, 36px at 390. Remove the highlighter (`.mpop__mark` background).
- A centred card (max 560px, `--r-lg`, white) over a `rgb(0 0 0 / .4)` scrim, not a full screen, with one product photo (`head-white-stone-square.webp`) on the start side at 1440.
- `₪30 הנחה על ההזמנה הראשונה` (format, fix 3).
- Keep the rings only as the step-3 success moment.

### 17. Cartify drawer (M, S)
`cart-1item-1440.png`, `cart-1item-390.png`, `cart-empty-1440.png`.
- Upsell "פילטרים נוספים לראש המקלחת" has an empty white thumbnail: set the filters product image (`filters-3-card.webp`) on the product in Shopify, or hide the thumb when empty.
- The `+` add button is a black 32px square with 6px radius; make it a 36px pill or circle to match the site.
- `₪ 349.00` and `349.00 ₪` in the checkout button: fixed by fix 3.
- Empty state is a grey line and a button in a white column. Add the two products as small cards (thumb, name, from-price) under the button so the empty drawer still sells.
- "סה"כ" uses ASCII `"`; use gershayim `סה״כ` as the PDP summary does.

### 18. Hebrew punctuation (M, S)
- Separator in buttons: "לקנייה - ₪349", "לבחירת חבילה - ₪349", "3 פילטרים - ₪149" use a spaced ASCII hyphen. Use the middle dot the rest of the site uses: "לבחירת חבילה · ₪349".
- Prefix + number: "ב-₪599", "ב-149" use a hyphen; the comparison table already uses the maqaf (`מ־1,250`). Use maqaf `־` (U+05BE) everywhere: "2 ראשים ב־₪599".
- Day ranges "א׳-ה׳ 9:00-18:00": use an en dash in the time (`9:00–18:00`) inside `<bdi>`.
- Keep geresh and gershayim (`א׳`, `סה״כ`, `אינץ׳`); never ASCII `'` and `"`.

### 19. Footer on phones (M, S)
`home-390-y4800.png`: "קישורים מהירים" and "מידע" are filled `#161616` boxes with a 12px radius on pure black, then "שירות לקוחות" is plain text. Use hairline rows like the PDP accordions, and fold "שירות לקוחות" in as a third row (or keep it open, but in the same row style).

```css
@media (max-width: 899px) {
  .footer__col { background: none; border-radius: 0; padding-inline: 0; border-block-end: 1px solid var(--c-dark-line); }
  .footer__col summary { padding-block: 16px; }
}
```

### 20. Footer on desktop (L, S)
`.footer__cols { grid-template-columns: repeat(3, auto); justify-content: end; }` pushes the three link columns to the far left and leaves an empty middle (`home-1440-y4100.png`).

```css
@media (min-width: 900px) { .footer__top { grid-template-columns: minmax(0, 460px) 1fr; } .footer__cols { justify-content: space-between; } }

```

### 21. Comparison table (L, S)
The MEYLI column is shaded in the body rows only; its header "ראש המקלחת של MEYLI" sits on white (`pdp-1440-y3600.png`). Shade the header cell too, round the top corners (`--r-md`), and make its text `--fw-med`. Two comparison tables on one page ("לסנן את מי המקלחת" and "מה משתנה במקלחת") use different markers (✓ in circle and –): keep one marker set.

### 22. Placeholders under overlays (L, S)
Before a lazy image loads, `.ph` shows `--c-placeholder` and the dark overlay on top turns it into a flat `#aaa` slab (collection quiz band in `collection-1440.png`). Give hero-type `.ph` blocks an inline `background-color` sampled from the photo (warm sand `#cfc6b8` for the stone shots, `#d8d6d2` for the white shower) so the slab already looks like the picture.

### 23. Step numbers (L, S)
PDP steps ①②③ are 20px filled black circles (`.pdp-step__num`); home install steps are outline circles (`.h-step__n`). Pick the outline one (lighter, matches the type weight) for both, 22px, 1px `--c-ink`, 12px numerals with `font-variant-numeric: tabular-nums`.

### 24. Filter layers section (L, S)
At 390 the three layers ("בד סינון כפול", "פחם פעיל", "שכבת ליטוש") have ~90px between them (`pdp-390-y2250.png`); at 1440 the text column is vertically centred against a 900px image, leaving a void above the heading (`pdp-1440-y1800.png`). Use `gap: var(--s-5)` between layers and `align-self: start; position: sticky; top: calc(var(--header-h) + var(--announce-h) + 48px)` on the text column at 960+.

### 25. Header CTA (L, S)
The black 40px "לשאלון ההתאמה" pill in the header is the heaviest object in the header and repeats on every page next to a black hero or buy-box CTA (`home-1440-fold.png`). The benchmark brand keeps the header to nav and icons. Make it `.btn--secondary btn--sm` (outline) or move "שאלון התאמה" into the nav as a text link.

### 26. Token drift (L, S)
`tokens.css` says `--announce-h: 30px`, `layout.css:24` overrides it to 36px; `--fs-h2` says 24-32 while pages use 36-38 (fix 8). Make tokens tell the truth so the next agent does not build on the wrong numbers.

## What already feels expensive (keep)

- Motion tokens: custom `--ease-out`, sub-300ms UI, faster exits, reduced-motion zeroes them.
- `:active` scale on `.btn`, `.h-btn`, swatches, BundleUp cards, cart buttons.
- Hover gated behind `(hover: hover) and (pointer: fine)`.
- Announcement marquee pauses on hover and focus, and goes static under reduced motion.
- Real customer photos in the review rail; photographic install steps; the stone and olive art direction.
- Gershayim and geresh used correctly in most copy; `<bdi>` already used around times and numbers in many places.

## Screenshot index (`docs/design/shots/02/`)

| File | Shows |
|---|---|
| `home-1440-fold.png`, `home-1440-full.png`, `home-1440-y700..y4100.png` | Home at 1440, buy box, reviews band, steps, guarantee, footer placeholder |
| `home-390-fold.png`, `home-390-y800..y4800.png` | Home at 390, chat bubble over content, footer accordions |
| `pdp-1440-fold.png`, `pdp-1440-buybox-steps.png`, `pdp-1440-y900..y7200.png` | PDP at 1440, orphan "צבע", float pill overlaps, accordions, comparison, FAQ |
| `pdp-390-fold.png`, `pdp-390-y750..y3750.png` | PDP at 390, float over bundle card, bidi `1+`, price format `349 ₪`, `1,250₪` |
| `collection-1440.png`, `collection-390*.png` | Collection, third selector design, grey placeholder band |
| `cart-empty-1440.png`, `cart-1item-1440.png`, `cart-1item-390.png` | Cartify drawer, empty upsell thumb, `₪ 349.00` |
| `popup-1440.png`, `popup-390.png` | Welcome popup |
