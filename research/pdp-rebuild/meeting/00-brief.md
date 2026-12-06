# Expert meeting brief: premium MEYLI MAX™ product page

Read this first. Every expert in the meeting gets the same brief.

## The goal
Rebuild the MEYLI MAX™ product page (`site-he/product.html`) so it is clearly more premium and more convincing than every competitor that sells the same shower head. Hebrew, RTL, Israeli market, mobile first, sold through Meta ads. Only the product page. This is the planning phase: write recommendations only, do not edit site files.

## The product
- MEYLI MAX™: handheld shower head with a hollow oval ring head, straight handle, replaceable filter inside the handle. Colours: matte black ("שחור לילה") and matte white ("לבן שיש").
- Logo on the product: the wordmark **MEYLĪ** (thin serif, line above the I), printed in **silver**, centred on the front of the handle, 3.0 × 0.7 cm, 2 cm above the filter-opening seam. Reference photos: `research/product_images_with_our_logo/`. Ready logo files: `imagery/05-branded/tools/MEYLI-07C-Black.svg` and `@4x.png`, helper `brand_logo.py`.

## Owner decisions that are fixed
- **Prices stay exactly as they are now**: head ₪349 shown with struck ₪449 ("מבצע חורף"), year kit of 3 filters +₪195 (₪65/filter). Do not redesign the price model.
- Review summary 4.8 from 482 reviews and "1,278" units/families are owner-confirmed.
- Free shipping, up to 7 business days, from the warehouse in Ashdod. 30-day home trial. One head per order.
- Competitor images may be placed on the page as-is. This is a local site; the owner accepts that. They will live in `site-he/assets/img/ref/`.
- Creative Claw (image/video generation) is available with no budget limit. If something needs a tool we do not have (e.g. a real 3D model), say so and leave a placeholder.
- No medical claims: no hair loss, eczema, hormones, heavy metals, "clinically proven", FDA. "שיער רך", "עור נעים", "מים מסוננים", "זרם מלא" are fine. Do not state unverified facts.
- Never write the name of the brand that starts with "Hello K"; it is called "the benchmark brand".

## Already approved by the owner on the current page (keep unless you have a strong reason, and then say why)
- H1 "MEYLI MAX™", subtitle "עשר הדקות **הכי טובות** שלכם ביום, / עכשיו עם מים מסוננים".
- Step 1 card subtitle "מים מסוננים מהשנייה הראשונה · מתאים לכל מקלחת".
- Main button "הוספה לסל" with a thin white shopping-bag icon, price capsule inside the button.
- Gold 30-day seal card under the button; shipping + contact trust block; reviews header; announcement bar "משלוח חינם מהמחסן באשדוד לכל הארץ".
- FAQ answers (short and simple, the owner chose each one).

## Research to use (read what is relevant to your role)
- `research/pdp-study/perfect-product-page.md`: 21-section spec of the ideal page, with reference screenshots in `research/pdp-study/screenshots/NN-section/`.
- `research/pdp-study/structure-analysis.md`: how 13 competitor pages are built.
- `research/pdp-study/image-brief.md` and `research/pdp-study/images/README.md`: 96 reference images in 16 types, in `research/pdp-study/images/`.
- `research/competitors/ads-analysis.md`, `insights-product-sales-israel.md`, `brands-to-learn-from.md`, ad media in `research/competitors/ads/`.
- `research/moldavsky_4h/tips.md` (and `transcript.txt`): Daniel Moldavsky's selling playbook.
- `docs/HANDOFF.md`, `README.md` (working rules), `docs/design/*.md` (current design system), `docs/content/facts.md`, `docs/content/ugc-scripts.md`.
- The current page: `site-he/product.html`, `site-he/assets/product.css`, `product.js`, `reviews.js`, `reviews.css`.

## Your output
Write your recommendations in Hebrew (plain, short sentences) to `research/pdp-rebuild/meeting/NN-role.md` (your file name is given in your task). Structure:
1. Your top 10 recommendations, most important first, each with the reason.
2. Section by section for the whole page (top to bottom): what to keep, change, add or remove, from your angle.
3. What you need from the other experts (copy, images, design, offer).
4. Risks and things you would not do.
Do not edit any file outside `research/pdp-rebuild/meeting/`. Do not git commit. Write Hebrew with the Write tool or Python `encoding="utf-8"`; never PowerShell Get-Content/Set-Content.
