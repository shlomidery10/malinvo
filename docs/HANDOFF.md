# MEYLI: handoff for a new AI session

Read this first, then `README.md` ("Working agreements") and `research/moldavsky_4h/tips.md`.

## Who and what
- Owner: Shlomi (writes in Hebrew, answer in Hebrew, short). Store: **MEYLI**, Israel, Hebrew RTL.
- Product: **MEYLI MAX™**, a shower head with a filter inside the handle. One product only (one head per order).
- Repo: `C:\Users\TZ06L4\Desktop\projects\helloklean_clone`, branch `meyli-2026-12-03`.
- Static site in `site-he\` (HTML + `site-he\assets\*.css|js`). `scripts\build_theme.py` turns it into a Shopify theme in `theme-he\`.
- Shopify store `fpevad-a6.myshopify.com` (→ meyli.co.il), live theme "MEYLI v1" #169523118245. Site is **pre-launch**.
- Current focus: **the product page only** (`site-he\product.html`).

## How the owner wants to work
- Fast, no arguing, one task at a time. When he asks "give me N examples", give the list and **do not change files** until he picks.
- Copy and design decisions follow **Daniel Moldavsky's tips** (`research/moldavsky_4h/tips.md`, timestamps point into `transcript.txt`) and the skills in `.claude/skills` (impeccable for design/typography, copywriting / product-copy for copy).
- Goal is to sell. Only limit: no medical claims that could get Meta ads or the store banned ("שיער רך", "עור נעים" are fine; "מונע נשירה" is not).
- **Local preview only:** owner runs `python scripts\serve.py` → `http://localhost:8000/product.html` (no-cache server), refreshes with Ctrl+Shift+R. No build needed for local work.
- **The owner runs terminal commands and pushes to Shopify himself.** Don't run servers, `shopify theme dev`, or pushes. Don't use `sleep`. Never push to git origin. Commit locally after each change (English message + `Co-authored-by` trailer is the current habit).
- No browser tests unless asked.

## Gotchas (learned the hard way)
- **Hebrew encoding:** never rewrite files with PowerShell `Get-Content`/`Set-Content` (PS 5.1 corrupts UTF-8 Hebrew into `×ž...`). Use the editor tool, or Python with `encoding="utf-8"`. Don't put Hebrew inside a PowerShell→Python pipe (it turns into `?`).
- A JS file that contains the literal text `assets/img/` is built as `.js.liquid`; switching a file between `.js` and `.js.liquid` breaks Shopify pushes ("Cannot overwrite generated asset").
- Liquid in HTML must be injected via marker replacement in `build_theme.py` (the build escapes `{{`).
- Payment icons: locally `product.html` shows static images; on Shopify the build swaps `<div class="pay-trust" data-pay-trust>` for `theme-src/snippets/meyli-payment-icons.liquid` (Visa, Mastercard, Isracard, Apple Pay, Google Pay; **no PayPal, no bit**).
- BundleUp app is still installed (hidden); quantity is forced to 1.

## Product page now (top to bottom)
1. **Head:** H1 `MEYLI MAX™` (centered) → stars + "1,278 משפחות כבר מתקלחות אחרת" (one line) → subtitle "עשר הדקות **הכי טובות** שלכם ביום, / עכשיו עם מים מסוננים" (gold highlighter on "הכי טובות") → paragraph (2 lines + "קרא עוד" on mobile):
   "כל טיפה שנוגעת בכם עוברת קודם דרך פילטר שמסתתר בתוך הידית. פתחו אותו אחרי חודש ותבינו מה נשפך לכם על הראש עד היום. וכל זה בגימור מט אלגנטי, עם זרם מלא שהופך כל מקלחת לרגע של פינוק."
   The text lives in BOTH `product.html` and `COPY.head` / `LEAD_HTML` in `assets/product.js`; change both.
2. **Gallery:** thumbnails under the main image, LTR order, autoplay 4s, arrows only on the thumbnail strip. Real photos are OFF (`HEAD_PHOTOS = false` in `product-gallery.js`): 7 placeholder frames per color (dark for black, light for white): מבט מלא, מבט מהצד, מה קורה בתוך הידית, טבלת השוואה, הידית והפילטר, הזרם במקלחת, במקלחת. Owner will supply per-color photos.
3. **Buy box:**
   - Step 1 "המכשיר שלכם:": card with "★ הנמכר ביותר שלנו" badge (top right), MEYLI MAX™, "מסנן כלור, חול וחלודה · מותקן תוך דקה", **₪349** ~~₪449~~, "מבצע חורף · חוסכים ₪100", "יוצא ₪0.96 ליום לשנה אחת".
   - Step 2 color: "שחור לילה" / "לבן שיש" (display names only; Shopify variants are still "שחור מט"/"לבן מט").
   - Step 3 "להוסיף פילטרים לשנה שלמה?": premium switch card, "מומלץ" tag, "ערכת שנה: 3 פילטרים", +₪195, "₪65 לפילטר", ✓ באותה קופסה ✓ בלי מנוי. Off by default; does not change the gallery.
   - CTA "🛒 אני רוצה מקלחת נקייה | ₪349 ~~₪449~~" (struck price follows the add-on). Floating mobile button "לרכישה עכשיו | ₪349 ~~₪449~~".
   - Under CTA: "תשלום מאובטח" + card icons → gold 30-day seal card ("30 יום לנסות בבית", returns link) → pinned review (Tamar) → shipping + email lines.
4. "ככה זה נראה בבית שלכם" (3 video slots; video files not supplied yet; keep the section).
5. Reviews: heading "1,278 בתים כבר עברו למקלחת מסוננת", 4.8 from **482** reviews, photo grid with topic tabs. Reviews data: `site-he/assets/reviews-data.js` (owner edits; `topic` field drives the tabs).
6. FAQ (6 questions) → footer (trust strip, Hebrew service block, centered bottom, "נוסדה ב־2017").
   Removed on purpose: guarantee section, mechanism section, comparison table, closing section, quantity (2 heads), "with 7 photos" chip, Hanukkah gift line, PayPal.

## Prices and offers
- Head ₪349, struck ₪449 ("מבצע חורף"), constant `HEAD_WAS` in `assets/products.js`. Announcement bar: "מבצע חורף · ₪349 במקום ₪449 · משלוח חינם · 30 יום לנסות".
- Year kit 3 filters ₪195 (₪65/filter). Separate kits: 3 for ₪149, 6 for ₪259 (inconsistent with ₪195; owner aware, undecided).
- Returns (real terms): 30 days, ₪349 back within 14 days, return shipping on customer, filters not returnable.

## Open items
- Shopify admin (owner): compare-at ₪449 done; phone + first/last name required at checkout; test purchase with a 100% code; abandoned-cart flow; cost per item; invoices; rename variants to שחור לילה / לבן שיש; set the year-pack variant price to ₪195.
- Cartify: upsell title set to "השלימו את השנה הראשונה: 3 פילטרים, ₪65 לפילטר", PayPal removed. Still open: cheap add-on item and a reward tier (need a product to give, e.g. single filter ₪49).
- Assets the owner will supply: per-color gallery photos (incl. inside-the-handle and comparison image), the 3 videos, more review photos/videos.
- Nothing from this session has been pushed to Shopify yet; the owner pushes with `--only <file>` per changed file (see README "Shopify deploy").
