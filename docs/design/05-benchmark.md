# 05: Premium benchmark, the benchmark brand vs meyli.co.il

Design Expert 5 of 5 (premium benchmark critic). Phase A: audit only. No site code was changed.
Date: 2026-12-03. Both sites were captured live in separate, isolated browser contexts at 1440x900 (desktop) and 390x844 (mobile, touch).
HK serves the Israel storefront (prices in NIS). For the MEYLI captures I set the welcome popup to "already closed" so it would not cover the page. The popup is captured separately.

Screenshots are in `docs/design/shots/05/`:

| File | What |
|---|---|
| `hk-home-{d,m}-{fold,full}.jpg`, `my-home-...` | Home, first screen and full page |
| `hk-product-...`, `my-product-...` | Product page (HK Shower Head 2.0 / MEYLI shower-head) |
| `hk-collection-...`, `my-collection-...` | HK `/collections/filters` / MEYLI `/collections/all` |
| `hk-cart-d.jpg`, `my-cart-d.jpg`, `my-cart-m.jpg` | Cart drawer after adding to cart |
| `my-product-m-sticky.jpg` | MEYLI mobile floating buy button |
| `my-popup-m.jpg` | MEYLI welcome popup (`?popup=1`) |

---

## 0. Scores (1-10, scored against the benchmark brand today)

| Page | HK today | MEYLI today | What would get MEYLI to 9+ |
|---|---|---|---|
| Home | 9.0 | **7.0** | Fix the live placeholder (gap 1) and the cookie card (gap 2). Replace the dark reviews band with a calm rating summary (gap 4). Make the "coming soon" block editorial (gap 9). Show one announcement message, not five (gap 8). Add one short video moment (gap 6). |
| Product | 9.5 | **7.0** | Placeholder and cookie card (gaps 1-2). Stars and a review count under the H1 (gap 3). A real review summary block (gap 4). Remove the stray "צבע" (gap 5). Install/unboxing video tiles (gap 6). A proof stat band, only with real test data (gap 7). |
| Collection | 8.5 | **6.0** | Use HK's uniform product-card grid instead of a squeezed mini buy box (gap 10). Badges and a "price" pill on every card. Same imagery treatment on every card. |
| Cart (drawer) | 8.5 | **6.5** | Upsell tile has no image (gap 11). Prices as "₪349", not "349.00 ₪" (gap 12). Cookie card sits above the cart's dark overlay (gap 2). Add a trust line under checkout. |
| Accessibility (AA) | ~7 | **8.0** | MEYLI already beats HK on structure. Fix the remaining contrast, target-size and tab-stop items in section 3. |

Overall: about 7/10 against HK's 9. The structure, colour system, section order and buy flow are close to HK. The gap is mostly **finish and proof**:
- one live template bug that looks unfinished
- a heavy cookie card
- no review count or summary
- no video
- no quantified evidence
- a few rough third-party (app) surfaces

MEYLI is **better** than HK in these places:
- buy flow: steps ①②③ plus a quantity/bundle choice on the home page
- comparison versus things Israeli buyers already know (a regular head; a whole-house system with an installer)
- the 30-day guarantee block
- a cleaner, quieter first screen on mobile (HK leads with a seasonal campaign)
- accessibility basics: skip link, fieldset/legend, native details, native dialog, full reduced-motion support

---

## 1. Ranked gaps (most impact on "premium feel" first)

### Gap 1: Unfilled template text is live on every page (CRITICAL)
- **What:** the footer "Customer service" column reads `וואטסאפ {{מספר וואטסאפ}}` on every page. The product page's trust box repeats it: `שאלה לפני ההזמנה? וואטסאפ {{מספר וואטסאפ}}, א'-ה' 9:00-18:00`. Screen readers read it aloud too.
- **Why:** nothing breaks the premium feel faster than a visible template token. HK has nothing like it.
- **Status:** already fixed in the local source. `site-he/assets/layout-footer.js:62` now ships `[data-wa]` links that stay `hidden` until `WHATSAPP` is set (`layout-util.js:12-20`). `scripts/build_theme.py:371` has a placeholder guard. The **live theme has not received this yet**.
- **Fix:** rebuild with `scripts/build_theme.py` so the guard must pass, then push to the MEYLI theme the owner approves (see the publishing rule in MEMORY). Check the footer and the product page trust box (`product.js` trust list) after the push. If there is no WhatsApp number yet, drop the whole row; do not leave a WhatsApp link with no number.

### Gap 2: The cookie banner is a large card in the middle of the first screen (HIGH)
- **What:** Shopify's native privacy banner (it is not in our source) shows as a white card about 540px wide with three equal outlined buttons.
  - Desktop: it sits over the hero and the home buy box, and over the product gallery.
  - Mobile: it covers about 45% of the first screen on the home and product pages (`my-home-m-fold.jpg`, `my-product-m-fold.jpg`).
  - Cart: it sits **above** the cart drawer's dark overlay (`my-cart-d.jpg`), so it looks like a bug.
  - HK shows no banner on the first screen for IL visitors.
- **Fix:**
  - Admin > Settings > Customer privacy > Cookie banner: choose the **bottom bar** layout with the smallest footprint.
  - Make "מאשר" the filled primary button. Make "לא תודה" and "העדפות" text links, so the buttons no longer have equal weight.
  - In `layout.css`, lower the banner's z-index below `--z-overlay` (90) while a drawer is open. For example, a `html.is-locked #shopify-pc__banner { z-index: 80 }` rule, if the banner's id or class can be targeted. Check the live DOM for the exact id first.
  - Make sure the "העדפות" button has a visible focus ring. Today it has no outline and no shadow when focused.

### Gap 3: No stars or review count under the product title (HIGH)
- **What:** HK shows `★★★★★ 2703 Reviews` right under the H1, linked to the reviews (`hk-product-d-fold.jpg`). MEYLI's H1 block is title → subtitle → price. There is no rating line, so social proof only appears after about 3 screens.
- **Fix:** add a rating line under `h1` in the product page buy box (`product.html` / `product.js`):
  - `★★★★★ 4.9 · 9 ביקורות` as an anchor link to `#reviews`. Use the real average and count from `reviews.js`. Never inflate them.
  - 14px, `--c-ink-2`, stars in `--c-ink` like HK, not yellow.
  - Add the same line in the home buy box (`index.html`, the "כמה חדרי רחצה" section).

### Gap 4: The reviews section feels like a widget, not a premium proof block (HIGH)
- **What:**
  - MEYLI shows a full-width **black band** (`.mrv__band`, `reviews.css:56`), then 5 small photo tiles, then **one** quote at a time with yellow stars and 9 dots.
  - HK keeps the page white. Its review area has a 4.81 average, a 5→1 bar chart, "Effectiveness / Satisfaction" sliders, an AI summary, and a list of reviews with "Verified buyer" and attributes (water hardness, main concern).
  - Two things cheapen the look: the black slab breaks the white/paper rhythm (HK only uses black for the footer and for buttons), and the yellow stars (`--mrv-on-ink`/gold) clash with the monochrome palette.
- **Fix:**
  - Replace `.mrv__band` with a white section: centered `h2` "מה הלקוחות אומרים", a big average "4.9", monochrome stars and "מבוסס על N ביקורות".
  - Keep the photo tiles, but show 2-3 quotes at once as cards on desktop (grid, `--c-paper` background, name + "קנייה מאומתת" + city), not a 1-up carousel.
  - Make the stars `--c-ink`.
  - Add a "כתיבת ביקורת" outline button.
  - Files: `reviews.css` (lines 18-59, 120-140, 198-212), `reviews.js`.

### Gap 5: A stray "צבע" label inside the selected bundle card (MEDIUM, looks like a bug)
- **What:** BundleUp renders `<span class="bundle-option-name">צבע</span>` with no control next to it (×3, one per offer). It shows in the selected card's bottom corner (`my-product-d-fold.jpg`). It also ends up in the radio's accessible name: "ראש אחד למקלחת שלכם ₪349 צבע".
- **Fix:** in `product.css`, next to line 251: `[data-bundleup-slot] #bundle-up .bundle-option-name { display: none !important; }`. Better: hide the whole BundleUp per-item option row, because colour is already chosen in step ①.

### Gap 6: No video anywhere (MEDIUM-HIGH for premium feel)
- **What:**
  - HK uses video as a signature: a looping video in the story section, "HKTV" episodes on the home page, and three tiles on the product page ("Install / Unboxing / Refill") with play/pause pills.
  - MEYLI is all stills. The "מתקינים בדקה" section (home) and "מה קורה בתוך הידית" (product page) are the natural places for it.
- **Fix:**
  - Add a 3-tile video row on the product page after the accordions: הרכבה / מה בקופסה / החלפת פילטר. Make them 6-10s muted loops with a poster image, `preload="none"`, a pause button (WCAG 2.2.2) and no autoplay under reduced motion.
  - Reuse the same clips in the home page's "מתקינים בדקה" cards.
  - Assets: new short clips (not from `imagery/`).

### Gap 7: No quantified evidence (MEDIUM; needs real data first)
- **What:** HK has a "Clinical Results 88% / 85% / 79%" stat band on the product page and "98% chlorine reduction, NSF-177" on the collection page. MEYLI's proof is qualitative ("מה קורה בתוך הידית").
- **Fix:** do **not** invent numbers. Get a lab test of the cartridge (for example free chlorine reduction at a stated flow and volume) or run a customer survey with a stated sample size. Then add a `--c-paper` stat band with 3 numbers and footnotes, styled like HK. Until then, a "מה בתוך הפילטר" spec band (KDF / activated carbon / sediment layer, certified materials) gives some of the same feel.

### Gap 8: The announcement bar is busy (MEDIUM)
- **What:** MEYLI scrolls 5 different messages with icons and bullets (free shipping, Hebrew WhatsApp support, extra filters in the same box, 30 days...). HK shows **one** message ("Use GIFT15 at checkout for 15% off") repeated. A premium bar is calm.
- **Fix:** in `layout-header.js` / `layout.css` (`.announce`, `.ann__*`), show one message at a time, 13px, centered, rotating every 5s with a fade (static under reduced motion), and no icons. Suggested order: "משלוח חינם · 30 יום להחליט" first. Move the WhatsApp support message into the trust box.

### Gap 9: The "בקרוב ב-MEYLI" block reads as unfinished (MEDIUM)
- **What:** two text rows with outlined "עדכנו אותי" buttons and a lot of empty space before the footer (`my-home-d-2.jpg`). HK ends its home page with a 2-up editorial row ("Optimise your water / About Us"), each card with a large rounded photo, a title, two lines of text and an underlined link.
- **Fix:** the owner keeps this block (comment at `index.html:173`), so restyle it rather than remove it:
  - Make `.h-soon` 2 cards with a photo (blurred or silhouetted teaser), the name, the subtitle and a "עדכנו אותי" text link.
  - Or add an editorial 2-up after it: "איך זה עובד" → `/pages/learn` and "עלינו" → `/pages/about`.
  - Files: `index.html` (section 7), `home.css`.

### Gap 10: The collection page is a squeezed buy box, not a catalogue (MEDIUM)
- **What:**
  - MEYLI `/collections/all` shows a mini version of the product page's buy box: 3 quantity cards at about 12px text, tight on desktop. Then a filters card, a trust strip and a quiz banner. Only 2 products, total height about 2400px.
  - HK uses a **uniform 4-column grid**: every card is a `--c-paper` tile with the product centred, a corner badge ("Bestseller" / "New"), the title, a one-line "for ..." and a black pill "Shop Now - 298.74 NIS". Under the grid come the proof stats and the before/after images.
- **Fix:** in `collection.html` + `pages.css`, build a 3-4 card grid with HK's card anatomy:
  - ראש מקלחת · שחור מט
  - ראש מקלחת · לבן מט
  - 3 פילטרים
  - 6 פילטרים

  Use the same square photos on `--c-paper`, badges ("הכי נמכר", "חדש"), and a pill "לרכישה - ₪349". Keep the trust strip and the quiz banner under the grid. On mobile, 2 columns like HK.

### Gap 11: The cart upsell tile has no image (MEDIUM)
- **What:** in the Cartify drawer, the "הפילטר הבא כבר בבית" upsell shows an empty white square where the filter image should be (`my-cart-d.jpg`, `my-cart-m.jpg`). HK's "Complete your routine with" card has a full product photo.
- **Fix:** in Cartify admin, set the upsell's image (or give the filters product a featured image in Shopify). Check that the `+` add button is at least 44x44 on mobile.

### Gap 12: Price format is not the same everywhere (LOW-MEDIUM)
- **What:** the site shows `₪349`, but the cart shows `349.00 ₪` and `₪ 49.00`. The trailing `.00` and the switch in symbol position look unpolished. HK uses one format everywhere ("298.74 NIS").
- **Fix:** Shopify Admin > Settings > General > Store currency > Change formatting: set "HTML with currency" and "HTML without currency" to `₪{{amount_no_decimals}}`. Check Cartify's own money format setting too.

### Gap 13: The welcome popup is a full-screen takeover (LOW-MEDIUM)
- **What:** a full-viewport takeover with a gift icon on a green glow, a mint highlighter behind the headline and animated rings (`my-popup-m.jpg`). It is well built for accessibility (native `dialog`, labelled, focus returns, honours reduced motion). But the look is "promo" more than "premium". HK puts its code in the announcement bar and the hero instead.
- **Fix:**
  - On desktop, make it a centered card about 560px wide with a product photo half; keep full-screen on phones only.
  - Remove the mint marker and the glow.
  - Make the confetti/rain on step 3 a single short burst, not a 120s rain (`RAIN_MS` in `popup.js:49`).
  - Files: `popup.css`, `popup-fx.js`.

### Gap 14: Typography and spacing polish (LOW)
- HK uses a custom grotesk at tight tracking with light, large headings, and very consistent spacing between sections (about 96-120px).
- MEYLI's Heebo 400 is the right choice for Hebrew, but section titles jump between 32, 36 and 38px across pages (fonts sampled: 30/32/36/38/52), and sections sit at uneven distances.
- **Fix:** use only `--fs-h2` for every section `h2` (no local overrides), and use `--section-y` for every section's vertical padding. Check `home.css`, `product-sections.css` and `reviews.css` for hard-coded sizes.

### Gap 15: Two tables in a row on the product page feel like a spreadsheet (LOW)
- The "vs whole-house system" table and the "what changes in the shower" checklist come one after another. HK's single comparison uses product photos per column, icon rows and a "Display differences only" toggle.
- **Fix:** keep the content (MEYLI wins here) but add a product thumbnail in the MEYLI column header, use icons instead of "–" dashes, and put the photo row between the two tables (this already happens; make it smaller).

---

## 2. Section-by-section comparison

### Home (desktop 1440 / mobile 390)

| # | HK | MEYLI | Verdict |
|---|---|---|---|
| Announcement | 1 message, black | 5 rotating messages + icons | HK better: calm (gap 8) |
| Header | 5 categories, logo centre, "Learn", black quiz pill, flag/search/account/cart | 3 links, serif MEYLĪ centre, black quiz pill, search, cart | Matches HK. Fine for one product. |
| Hero | Rounded full-width campaign photo, left text, white pill CTA, no price | Rounded full-width photo of the head under water, right-side text, price line "₪349 לראש · 2 ראשים ב-₪599", white pill | Matches HK. MEYLI's photo is more product-led (good). The price line is a bit dense for a hero; keep it, but make it 14px `--c-on-dark-2`. |
| Hero + 0 | "Shop Bestsellers" 4-card grid | 4-icon benefit strip + **buy box on the home page** | Owner's choice (one product). The buy box is well made. |
| Story | "Story of Skin Filter" text + large video | none | Gap 6 |
| Proof | Press-quote carousel (Cosmopolitan, Glamour...) + Trustpilot widget | Black band + photo tiles + 1-up quote | Gap 4. Don't fake press logos; use real reviews. |
| How it works | HKTV video section | "מתקינים בדקה" 3 photo cards with ①②③ | MEYLI clearer. Add loops (gap 6). |
| Guarantee | none on home | "30 יום להחליט" split card with checklist + CTA | **MEYLI better** |
| End of page | 2-up editorial (Optimise water / About) | "בקרוב ב-MEYLI" text rows | Gap 9 |
| Footer | Black, newsletter + GDPR badge, links, language/currency | Black, newsletter with consent checkbox, 3 link columns, social | Matches HK, apart from the placeholder (gap 1) |

Mobile: MEYLI's first screen shows the full photo hero plus headline, which matches HK. The cookie banner hides half of it (gap 2). The buy box stacks well. The floating "לבחירת חבילה - ₪349" pill matches HK's "Start now - 298.74 NIS".

### Product page

| Area | HK | MEYLI | Verdict |
|---|---|---|---|
| Gallery | Large rounded paper card, dots in a grey pill + round arrows | Same treatment, 7 images, dots + arrows | Matches HK. The dots are 10x10 (section 3). |
| Title block | H1, ★ 2703 Reviews, tagline, 2-line description | H1, subtitle, price + delivery line, description | Gap 3 (stars) |
| Steps | ① Device ② Colour ③ Filter supply (subscription cards with "Selected" chip, per-refill price, "No commitment") | ① Colour ② How many bathrooms (BundleUp offers, savings chips "חוסכים ₪99") ③ Extra filters (3 tiles) | Matches HK. MEYLI's savings chips are clear. The stray "צבע" (gap 5) and the BundleUp cards have slightly different radius and border weight from our own cards; align them to `--r-md` and a 1px `--c-line` border. |
| Summary + CTA | Device / supply / shipping / total with struck-through price, black pill | Line items + total + black pill "להוספה לסל - ₪349" | Matches HK |
| Trust under CTA | "Email reminder... · Express shipping · 100-day returns · Scheduled refills" (micro caps) | Paper box: shipping, 30 days, WhatsApp (placeholder!) | MEYLI box is more readable; fix gap 1 |
| Accordions | Benefits (open) + 6 | Benefits (open) + 5 | Matches HK |
| Evidence | Clinical stat band; "Is your water working against you?" with portrait | "מה קורה בתוך הידית" with 3 layers + still life | Gap 7. MEYLI's still-life photography is good. |
| Video | 3 video tiles | none | Gap 6 |
| UGC | Day 0 → Day 30 before/after strip | 5 customer photo tiles | Only with real, consented photos |
| Press | Logo + quote carousel | none | Don't fake it |
| Compare | Own range, photo per column, toggle | vs whole-house + vs regular head | MEYLI's content is better; styling gap 15 |
| Guarantee | none | 30-day paper card with ring seal | **MEYLI better** |
| FAQ | 20+ questions + "View all" | 7 + "לכל השאלות" | Matches HK |
| Reviews | Full widget (4.81, bar chart, attributes, verified) | Carousel only | Gap 4 |

### Collection
HK: a uniform card grid, then proof stats, then before/after. MEYLI: a mini buy box, filters card, trust strip, quiz banner. See gap 10.

### Cart drawer
- HK: slides in from the right, "Cart" title, line item with variant + plan, quantity stepper, "Complete your routine" carousel, black "Secure Checkout - price" with a lock, "Trusted by 500,000+ customers", and returns/shipping ticks.
- MEYLI (Cartify): slides in from the left (right for RTL), count bubble, free-shipping strip, line item, "הפילטר הבא כבר בבית" upsell (good copy), "לתשלום מאובטח · ₪349" pill and payment logos.
- Verdict: the structure matches HK. The finish needs work: gaps 11, 12 and 2. Add one line under the button: "30 יום להחליט · משלוח חינם · תשלום מאובטח".

---

## 3. Accessibility (WCAG 2.1 AA, plus 2.2 where noted)

**Summary:** 11 issues: 1 critical, 4 major, 6 minor. The foundations are strong:
- `lang="he" dir="rtl"`
- a skip link ("דילוג לתוכן הראשי")
- header/nav/main/footer landmarks
- one H1 per page with a clean H2/H3 outline
- every `<img>` has `alt` (3 decorative images use `alt=""`)
- fieldset/legend for each step
- native radios that are visually hidden but focusable, with a focus ring on the card (`product.css:104,146,158`; `home.css:150,177`)
- native `<details>` accordions and `aria-expanded` on footer toggles
- 3-4 `aria-live` regions
- the popup is a native `<dialog>` with `aria-labelledby`/`aria-describedby`, a labelled close button, focus returned on close and fx skipped under reduced motion
- with `prefers-reduced-motion: reduce`, **no** CSS animations were running on the product page and all `--t-*` tokens drop to 0ms

| # | Issue | WCAG | Severity | Fix |
|---|---|---|---|---|
| A1 | Template text `{{מספר וואטסאפ}}` is read aloud in the footer and the product trust box | 1.3.1 / 3.3.2 (meaningful content) | Critical | Gap 1: deploy the local fix |
| A2 | `.pdp-guar__fine` 13px `#737373` on `#f5f4f1` = **4.31:1** (link "מדיניות ההחזרות" too) | 1.4.3 | Major | Use `--c-ink-2` (#505050, about 7:1) on `--c-paper` surfaces, or darken `--c-muted` to `#6b6b6b` (4.8:1 on paper, 5.3:1 on white) in `tokens.css` |
| A3 | Gallery dots are 7 separate tab stops (`role="tab"` without `tabindex="-1"` on the inactive ones, `product-gallery.js:43,53`). Keyboard users press Tab 7 times to get past the gallery. | 2.4.3 / ARIA tabs pattern | Major | Roving tabindex: only the active dot has `tabindex="0"`; ←/→ move between dots (in RTL, ← = next). Add `role="tablist"` + `aria-label` on the wrapper and `aria-selected` on each dot. |
| A4 | The BundleUp radio's accessible name ends with an orphan "צבע"; the per-card colour row has no control | 4.1.2 / 1.3.1 | Major | Gap 5 CSS; or `aria-hidden` on `.bundle-option-name` |
| A5 | Cookie banner "העדפות" button: no visible focus (outline none, no shadow). The banner sits above the cart dialog overlay. | 2.4.7 / 2.4.11 (2.2) | Major | Theme the banner focus style; z-index fix (gap 2) |
| A6 | Gallery dots are 10x10px, and some inline links are about 20px tall in the footer | 2.5.8 Target size (2.2 AA, 24px) | Minor | Give `.pdp-dot` a 24x24 hit area (padding with the visible 10px dot inside via `::before`); footer links `padding-block: 4px` |
| A7 | Review tile names are white text on a photo with a gradient (`.mrv__name`). The audit sees 1:1 on white because the background is the image; the real contrast depends on the gradient. | 1.4.3 | Minor (verify) | Make sure the bottom gradient reaches at least `rgb(0 0 0 / .55)` behind the text, or add a `text-shadow` |
| A8 | Tab order: the cookie banner comes before the skip link | 2.4.3 | Minor | Acceptable for a consent dialog; make sure it closes with Esc |
| A9 | Focus order in RTL is logical: header right → left, then gallery (right column), then buy box (left column), then CTA, then accordions. No issue, noted as **pass**. | 2.4.3 | Pass | none |
| A10 | Floating mobile buy button (`[data-add-float]`) can cover the last line of content and the chat bubble | 2.4.11 Focus not obscured (2.2) | Minor | Add `scroll-padding-bottom: 96px` on `html` while the float is visible |
| A11 | 3 `<header>` elements on the product page (section headers). If any sits outside `<main>`, it counts as an extra banner landmark. | 1.3.1 | Minor | Use `<div>` for section heads, or make sure they sit inside `<section>`/`<main>` |
| A12 | Welcome popup: the mint highlight on the headline and the "לא עכשיו" link (grey on off-white) are close to the limit | 1.4.3 | Minor | Keep "לא עכשיו" at least `#5f5f5f`; drop the highlight (gap 13) |

**Custom controls:**
- Steps ①②③: pass. Fieldset/legend; legends read as "1 בחירת צבע: שחור מט". Mark the number circle `aria-hidden` so it is not read as "1" plus the step title.
- Gallery: `role="region"` + `aria-roledescription="גלריה"` and slides labelled "1 מתוך 7": good. Dots: A3/A6.
- Accordions: native `details`/`summary`, footer `button[aria-expanded]`: pass.
- Popup: pass, apart from the visual issues in A12.
- Reduced motion: pass. The ticker turns static, the popup fx are skipped, and the transition tokens drop to 0.

For comparison, HK: 1,042 images and 1 without `alt`, a skip link present, the custom grotesk font plus an Arial fallback, and several light-grey footnotes below 4.5:1. MEYLI is ahead of HK on accessibility.

---

## 4. Top 10, in order

1. Deploy the placeholder fix (footer + product trust box). *(gap 1, A1)*
2. Cookie banner: bottom bar, one primary button, below the cart overlay, visible focus. *(gap 2, A5)*
3. Stars and review count under the H1 on the product page and the home buy box. *(gap 3)*
4. Rebuild reviews as a white summary + multi-card section, monochrome stars. *(gap 4)*
5. Hide BundleUp's orphan "צבע". *(gap 5, A4)*
6. Add 3 install/unboxing/refill video loops on the product page (and reuse them on the home page). *(gap 6)*
7. Collection page: HK card grid. *(gap 10)*
8. Cart: upsell image, money format `₪{{amount_no_decimals}}`, trust line. *(gaps 11-12)*
9. Announcement: one message at a time. *(gap 8)*
10. Contrast: `--c-muted` on paper, gallery dots with roving tabindex and 24px targets. *(A2, A3, A6)*

After that: an evidence stat band once real test data exists (gap 7), the editorial "coming soon" block (gap 9), the popup moved to a card on desktop (gap 13), and the type/spacing tokens (gap 14).
