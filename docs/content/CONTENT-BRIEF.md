# CONTENT BRIEF: MEYLI site content (10-agent team)

Goal: fill the site in `site-he/` with **excellent, minimal, premium Hebrew copy** and **real product images**,
so it sells. The site should feel premium, elegant, clean, orderly and clear. Quality over speed.
Layout and design stay as built (modeled on the benchmark brand). Read `docs/build/BRIEF.md` (v2 + v3 offer) too.

## Owner facts (approved 2026-12-03). The ONLY facts you may state
- Business/brand: **MEYLI** (Latin, wrap in `<bdi>`). The product itself has **no name yet**. Write "ראש המקלחת"
  / "ראש המקלחת המסנן של MEYLI". Never invent a product name. **No "MALINVO" and no "Nova" anywhere** (text, alt, file names, meta, comments).
- Product: filtered handheld shower head, oval head, matte finish, replaceable filter inside the handle.
  In the box: shower head + hose + holder + 1 filter.
- Colors: **שחור מט** and **לבן מט** only.
- Business address (on the site, policies only): פרופ' הלל וחנן אופנהיימר 4, רחובות.
- מספר עוסק: 327466751. **In the policy documents only** (terms/policies page and Shopify Terms of Service + Contact information policies). Nowhere else: not the footer, header, product page, emails or other pages (owner confirmed with a professional, 2026-12-03).
- WhatsApp: no real number yet. Do NOT publish the dummy 0540000000. `WHATSAPP = ""` in site-he/assets/layout-util.js switches WhatsApp links on once a real number is set.
- Install: screws onto the existing shower hose, no tools, no plumber, about a minute.
- Offer (v3): 1 head ₪349 · 2 heads ₪599 (חוסכים ₪99) · 3 heads ₪849 (חוסכים ₪198). ערכת שנה = +3 filters per head in
  the same box: ₪449 / ₪799 / ₪1,149. Filters later: ערכת 3 פילטרים ₪149. No subscription, no recurring charges.
- Shipping: **free, from stock in Israel, up to 7 business days** (changed 2026-12-03; never mention a pickup point).
- Returns: **30 days to decide, also after installing**.
- Filter replacement interval: not fixed, depends on the home's water. No number.
- Lab tests: **none. Do not mention testing at all**, no percentages, no "נבדק", no "מעבדה", no certifications.

## Claim line
Allowed (plain words only): catches sand, rust and sediment from the pipes · reduces chlorine taste and smell ·
full, pleasant stream · installs in a minute without tools · a cleaner-feeling shower routine.
Never: softening/limescale (ריכוך, אבנית), heavy metals, bacteria, any medical/skin/hair-loss/eczema promise,
percentages, "tested", certifications, invented reviews or ratings, sales counts, timers, fake scarcity,
strike-through prices. Hair/skin may be mentioned only as feel ("תחושה נעימה יותר אחרי המקלחת"), never as an outcome promise.
Stats and reviews sections: keep the visible placeholders (XX% / —) OR replace the section with honest content.
Never fill them with invented data.

## Voice (the voice lead will expand this in docs/content/voice.md, follow it once it exists)
Minimal, calm, confident, warm. Israeli Hebrew, written, not translated. Plural address ("אתם") or infinitive buttons.
Short lines, one idea each. No exclamation marks, no clichés ("חוויה בלתי נשכחת", "פורץ דרך", "מהפכה"), no AI patterns
("זה לא X, זה Y", triple lists of "בלי X, בלי Y, בלי Z"). Hyphen `-` only, never em/en dash. ״ ׳ for Hebrew punctuation.
Less text beats more text: every sentence must earn its place.

## Images
Allowed source: `C:\Users\TZ06L4\Desktop\projects\shopify_research\site_images_new\` (and its subfolders) and
`...\shopify_research\malinvo_theme_yana\assets\`. Most images have "MALINVO"/"NOVA" logos or Hebrew text and claims
burned in. Use ONLY clean versions (e.g. composite/*_clean.jpg, composite/nova_*_cutout.png, gallery_4x5/src/*,
real_stream_frames/*) or crop the text out. Never ship an image showing MALINVO, NOVA, אבנית, מתכות etc.
Output to `site-he/assets/img/` as optimized WebP (and keep a fallback JPG only if needed), named in English by
content (e.g. `head-black-stone.webp`). No old brand words in file names.

## Team, phases and file ownership
Phase A (parallel): 1 voice lead · 2 facts steward · 3 image curator · 4 legal/policies writer
Phase B (after A): 5 home copy · 6 product-page copy · 7 secondary pages copy · 8 microcopy & UI text
Phase C: 3 image curator places images into the pages
Phase D: 9 Hebrew editor (final language pass) · 10 QA/CRO/compliance reviewer
| Agent | Writes |
|---|---|
| 1 voice | docs/content/voice.md |
| 2 facts | docs/content/facts.md (single source of truth + open questions) |
| 3 images | site-he/assets/img/*, docs/content/images.md; in phase C the `<img>`/`.ph` swaps in all pages |
| 4 legal | policies.html content, docs/content/legal-notes.md |
| 5 home | index.html, home.js text |
| 6 product | product.html, product*.js text |
| 7 pages | collection, about, learn, faq, quiz html + pages.js text |
| 8 microcopy | layout*.js, products.js (titles, subtitles, colors), meta titles/descriptions of all pages, toasts, empty states |
| 9 editor | language edits across all files (phase D only, alone) |
| 10 QA | docs/content/QA.md (report only) |
Only edit your own files in your phase. Keep all existing classes, structure and JS behavior. Change words and images, not layout.

## Questions for the owner
You cannot talk to the owner directly. When something is unknown: use a clear `{{placeholder}}` and add the question to
your final report under "שאלות לשלומי" (short, with 2-3 suggested answers). The lead relays and returns answers.
Never guess a fact.

Preview server: http://localhost:5500/ (root = site-he). Test in your own fresh Playwright context or your own Python Playwright.

## Owner answers, round 1 (2026-12-03)
- Return shipping within 30 days: defective or faulty item → we pay; changed mind → customer pays. Say this ONLY in the policies page (returns section), not prominently elsewhere. Elsewhere just say "30 יום להחליט, גם אחרי התקנה".
- Warranty: none stated. Do not promise a warranty period anywhere (legal rights only, in policies).
- Delivery coverage: all of Israel.
- Cancellation fee: none.

## Owner answers, round 2 (2026-12-03): now confirmed facts
- Filter: **4 layers, named**: שכבת כסף · בד סינון כפול · פחם פעיל · שכבת ליטוש. Never give the silver layer a function (no antibacterial wording).
- Holder: **adhesive, no drilling** ("בלי קידוחים" is allowed).
- Fit: **standard ½ inch thread, fits most showers in Israel** (allowed exactly like that).
- Time to replace the filter: **when the flow gets weaker or the chlorine smell comes back**.
- Spray: **one mode**, a full, even stream.
- Service channel: **WhatsApp** (number = {{מספר וואטסאפ}}).
- "מותג ישראלי" is allowed.
- FAQ only: an honest answer that the filter does not soften water or remove limescale. Never mention it anywhere else.
- Lead decision: the year pack may show its real saving vs buying the 3-filter kit separately (₪449 vs ₪349+₪149 = חוסכים ₪49 per head), on the PDP only.
- Still unknown, keep as {{placeholders}}: dimensions, weight, hose length, flow rate, materials.

## Owner answers, round 3 (2026-12-03)
- Product renders in site-he/assets/img are approved for now (real photos will replace them later).
- Sections with no honest image (team, advisors, customer before/after photos, face close-up) are REMOVED. The image agent removes their markup in phase C; the owning copywriter makes sure the remaining text still flows.
- Homepage keeps 2 coming-soon products (rain head, inline filter) next to the head and the filter kit.
- Install video: the owner will shoot it. Keep the section with a placeholder and a clean caption.

## Owner answers, round 4 (2026-12-03): confirmed facts
- Hose: either works. "אפשר להבריג לצינור הקיים או להשתמש בצינור שבקופסה".
- The filter arrives pre-installed in the handle, ready to use.
- Do NOT mention running water before first use.
- Replacing the filter: "פותחים את הידית, מחליפים פילטר וסוגרים", no tools.
- Shipping tracking: link by SMS. WhatsApp answered Sun-Thu 9:00-18:00 (א׳-ה׳ 9:00-18:00).
- About page: no founder/personal line. Remove it.
- Remove the coming-soon item `head-pro` everywhere (catalog, menus, comparison, cards). Coming soon = rain head + inline filter (+ care items where they already appear).

## Owner answers, round 5 (2026-12-03)
- Filters (year pack or 3-filter kit) are final sale, subject to legal rights. Stated in policies/returns only.
- The "doesn't soften water / limescale" answer is NOT on the site at all (removed from faq.html and the product FAQ). It lives only in docs/content/support-notes.md for customer service and returns.
- 2026-12-03 ~10:50: the owner chose to make MEYLI v1 the LIVE theme now, knowing checkout isn't connected yet. Old theme "MALINVO v22" stays as unpublished backup (#169257369765).

## Owner answers, round 6 (2026-12-03): after final QA (docs/content/QA.md)
- Year pack is NOT pre-selected on the product page (default = without year pack).
- Returning a head bought with a year pack refunds ₪349 (head only); filters are final sale. Policies only.
- Collection and menus show ONLY what's for sale: the shower head + the 3-filter kit. Remove the care items (shampoo, conditioner, serum, body wash) and the holder from the catalog. Rain head and inline filter stay in the catalog ONLY as the homepage's 2 coming-soon teasers (not in collection, menu or search).
- Main nav: ראש המקלחת · פילטרים · שאלות נפוצות (+ the existing quiz pill).
- Remove the white-head-on-chrome-rail image(s) (the holder is adhesive).
- No fake-looking review cards: remove the placeholder review cards, filters and sort controls; keep at most one honest line that reviews will appear after the first orders.
- Remove "בלי אותיות קטנות" (it contradicts the policies).
- Empty video frames: keep ONLY the install-video placeholder; remove the rest.
