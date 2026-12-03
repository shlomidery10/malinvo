# BRIEF v2 — Hebrew site modeled closely on the benchmark brand (supersedes v1 entirely)

The owner rejected v1: it looked generic and used facts/offer from the old project. v2 goal:
**the site must look and work as close as possible to the benchmark brand** — same layout, same section
order, same component designs, same proportions, same colors and the same BUSINESS MODEL —
in Hebrew, RTL (mirrored), with image placeholders. Written by us: own Hebrew wording, own code.

## Reference material (study it before coding)
- Screenshots: `docs/build/benchmark_ref/home-desktop.jpg` (1425w), `home-1440.jpg` (narrow/mobile-ish),
  `pdp-1440.jpg` (full PDP), `pdp-1440-fold.jpg` (PDP above the fold). Read them with the Read tool.
- Live site: the benchmark brand home page and PDP
  (Playwright: ALWAYS open your own tab with `browser_tabs action:new isolatedContext:<your-name>` —
  the browser is shared). Measure spacing, font sizes, radii, card ratios with browser_evaluate.
- `reference/ (benchmark CSS dump)` has their CSS — read it to learn values (sizes, radii, colors,
  breakpoints). Do not paste their code; write your own CSS that reproduces the look.

## Hard rules
1. **Nothing from `C:\Users\TZ06L4\Desktop\projects\shopify_research`.** No "Nova", no old prices,
   no "4 layers" naming, no "30 days", no "כמה מקלחות יש בבית", no old bundles 1/2/3. Delete any of it
   you find in your files.
2. No benchmark-brand name or app name in any text, no their logo, product names,
   images, or verbatim copy. Brand = `MEYLI` (Latin, `<bdi>`; owner chose it 2026-12-02). Product names are our own Hebrew.
3. No invented facts presented as real: stats are shown as `XX%` with a small caption
   `[נתון יוזן לאחר בדיקה]`; reviews are visibly placeholder ("שם הלקוח/ה", "כאן תופיע ביקורת");
   review counts/stars show `—`. Press logos are boxes labeled "לוגו מגזין". This keeps the benchmark brand's design
   while staying honest until real data exists.
4. Only edit files you own (table below). Local files only, never Shopify. No external runtime
   requests, no new dependencies, no build step.

## Business model (mirror the benchmark brand)
Device + recurring filter refills (subscription), plus a care line. Catalog in `assets/products.js`
(owned by foundation) — exact ids so everyone can code against them now:
| id | Hebrew name | subtitle | category | price ₪ (placeholder) |
|---|---|---|---|---|
| `head` | ראש מקלחת מסנן | למקלחות עם צינור ידני | filters | 299 |
| `head-pro` | ראש מקלחת מסנן Pro | עם מעקב חכם אחרי הפילטר | filters | 479 |
| `rain` | ראש מקלחת גשם מסנן | למקלחות קיר | filters | 379 |
| `inline` | פילטר מקלחת | מתחבר בין הקיר לראש הקיים | filters | 249 |
| `refill-head` | מחסניות מילוי לראש המקלחת | | filters | 149 |
| `shampoo` | שמפו לחיזוק השיער | לשיער שבור ויבש | hair | 69 |
| `conditioner` | מרכך לשיער חלק | | hair | 69 |
| `scalp-serum` | סרום לקרקפת | | hair | 119 |
| `body-wash` | סבון גוף עדין | | body | 59 |
| `holder` | מתלה קיר | | accessories | 49 |
Colors for devices: `כרום מט`, `בז׳`, `שחור`, `כחול שקוף` (swatches: #a9a9ab, #cfc6b8, #2b2b2d, #b9cfd9).
Filter supply plans (PDP step ③), subscription with "ללא התחייבות, אפשר לדלג או לבטל בכל עת":
`3m` אספקה ל-3 חודשים ₪149 (₪149 למחסנית) · `6m` אספקה ל-6 חודשים ₪279 (₪139.50 למחסנית) badge
"הכי פופולרי" · `12m` אספקה ל-12 חודשים ₪519 (₪129.75 למחסנית) · `once` רכישה חד-פעמית ללא מנוי.
All prices are placeholders the owner will set. Price format: `₪299` / `₪139.50` in `<bdi>`.

## Visual system (the benchmark brand look — `assets/tokens.css`, owned by foundation, values below are binding)
- Text/ink `#1d1d1f`; secondary `#505050`; muted `#8c8c8c`; lines `#e6e4df`.
- Page bg `#ffffff`; product/media card bg `#f5f4f1`; announcement bar + footer bg `#1d1d1f`, white text.
- Accent mint `#d9ffd7` used sparingly (selected states/badges); sale red `#b3333a` only if needed.
- Font Heebo (local). Headings weight 400 (light, elegant, like the benchmark brand), never bold; body 400; small UI 500.
  Section titles centered ~28-32px desktop. No letter-spacing on Hebrew.
- Radii: media/hero cards 12-20px, selector cards 12px, buttons pill. Buttons: black pill, white text,
  compact (e.g. "לקנייה - ₪299" inside the button like the benchmark brand "Shop Now - price"); white pill on dark hero.
- Badges: small white pill on card top corner ("רב מכר").
- Layout mirrored for RTL (nav on the right, cart icons on the left, gallery on the right in PDP).

## Global layout (foundation)
- Announcement: thin black bar, white text, continuous marquee with a promo line repeated.
- Header (white, ~64px, sticky): start side nav: `כל המוצרים · פילטרים · שיער · גוף · אביזרים`
  (mega menu on hover with product cards); centered logo `BRAND`; end side: `למידה` link, black pill
  `לשאלון ההתאמה` (→ quiz.html), language/flag placeholder, search, account, cart icons.
  Mobile: burger + search on start, logo center, account + cart on end.
- Footer: black. Newsletter (title, pill email input with white "להרשמה" button inside, consent text,
  badge placeholder), two link columns (קישורים מהירים: כל המוצרים, ניהול המנוי, החזרות והחזרים,
  תוכנית שותפים, סיטונאות, צור קשר, תקנון, מדיניות פרטיות, ביטול עסקה · למידה: עלינו, מדריכים,
  שאלות נפוצות ותמיכה, התקנה), language and currency pill selectors (`עברית`, `ישראל ILS`),
  social icons, `© 2026 BRAND`. Mobile: link columns become accordions.
- Floating round chat button bottom-end corner (placeholder, opens a small panel with 3-4 quick
  question chips like the benchmark brand's assistant — UI only).
- Cart drawer supports subscription lines (shows "מנוי כל 3 חודשים" etc.).

## Contracts (unchanged names from v1 — keep them working)
`window.Store` {cart.add({id,title,variant,price,qty,image,plan}), open, close, count, toast,
formatPrice}, `cart:change` event, `initSlider(root, opts)`, `ICONS`/`icon()`, base classes
(`.container .section .btn .btn--primary .ph .badge .accordion` …). Foundation may restyle them.
Page skeleton: tokens.css + base.css + page css; `[data-site-header]`, `<main id="main">`,
`[data-site-footer]`; layout.js + page js modules. `<html lang="he" dir="rtl">`.

## Pages and ownership
| Agent | Owns | Model it on |
|---|---|---|
| 1 foundation | tokens.css, base.css, layout*.css/js, slider.js, products.js, icons.js | The benchmark brand header/footer/announcement/cart/chat |
| 2 home | index.html, home.css, home.js | The benchmark brand homepage, same section order: hero card → "רבי המכר שלנו" 4-col cards → story (centered text + large rounded video placeholder) → press quotes marquee (logo box + quote) → "עכשיו מוצג" video+text split → 2 image cards (לשפר את המים / עלינו) → reviews-widget strip |
| 3 product | product.html, product*.css/js | The benchmark brand PDP: gallery w/ dots pill + round arrows; buy box title (light), stars `—`, subtitle, ① בחירת מכשיר (device cards w/ thumb, name, subtitle, price), ② בחירת צבע (swatches + name), ③ בחירת אספקת פילטרים (plan cards), floating pill "להתחלה - ₪…"; then benefits collapsible list, stat bar (XX%), "המים עובדים נגדכם?" 4 numbered problems, video tabs (התקנה/פתיחת אריזה/החלפת מחסנית), product anatomy overview, benefits grid, press slider, comparison table of the 3 devices with "להציג הבדלים בלבד" toggle, FAQs, reviews widget |
| 4 pages | collection.html, quiz.html, learn.html, about.html, faq.html, policies.html, pages.css/js (delete water.html; quiz replaces it) | The benchmark brand collection grid + filters; benchmark-style quiz (step flow → recommendation); learn/blog grid; about; FAQ; policies with {{placeholders}} |
| 5 QA | docs/build/QA.md | side-by-side comparison vs benchmark_ref screenshots |

Hebrew: natural Israeli Hebrew, plural address, short. Hyphen `-` only. Logical CSS only.
Preview server already runs at http://localhost:5500/ (root = site-he). Test in your own tab.

## v3 OFFER (owner-approved 2026-12-03) — supersedes the subscription model above
Prices are FINAL for now (owner is osek patur; prices shown are what the customer pays). NO recurring subscription anywhere (remove 3m/6m/12m plans, "מנוי", "ללא התחייבות, אפשר לדלג או לבטל" from UI, cart, quiz, FAQ, policies).
Main product `head` (ראש מקלחת מסנן, includes 1 filter inside). PDP steps:
 ① בחירת צבע (swatches as before)
 ② כמה חדרי רחצה יש בבית? 1 / 2 / 3 (number of heads)
 ③ עם פילטרים לשנה? כן (ערכת שנה: +3 פילטרים לכל ראש, באותה קופסה) / לא
Price table (₪, savings vs real single price ₪349 / ₪449):
| heads | without year pack | with year pack |
| 1 | 349 | 449 |
| 2 | 599 (חוסכים ₪99) | 799 (חוסכים ₪99) |
| 3 | 849 (חוסכים ₪198) | 1,149 (חוסכים ₪198) |
Badge "הכי משתלם" may go on 2 heads + year pack as a design label (not a sales claim).
`refill-head` becomes `filters-3` "ערכת 3 פילטרים לשנה" ₪149 (one shipment). Single filters are not sold.
Other catalog items (head-pro, rain, inline, shampoo, conditioner, scalp-serum, body-wash, holder): keep them visible for the benchmark-like lineup but NOT purchasable: badge "בקרוב", button "עדכנו אותי" (toast), no price or price hidden.
Cart lines: id, variant=color, qty=heads, `yearPack: true|false`, price per the table. Show e.g. "2 ראשים · ערכת שנה · חוסכים ₪99".
Quiz: recommend number of heads (from bathrooms answer) + year pack yes/no; CTA to product.html?id=head&qty=N&year=1.
