# MEYLI - Shot list (Art Director, phase 1)

Written 2026-12-03 by Expert 1 (Art Director). No Creative Claw credits were spent.
Read with `STYLE-GUIDE.md` (how every image looks) and Expert 2's `PRODUCT-TRUTH.md` / `LOGO-SPEC.md` (what the product and logo look like). If this file and PRODUCT-TRUTH disagree on the product, PRODUCT-TRUTH wins.

Sources mapped: `site-he/*.html`, `site-he/assets/*.js|css` (the live theme at meyli.co.il is built 1:1 from `site-he/` by `scripts/build_theme.py`, so these are the live slots), plus Shopify product media (used by Cartify, Google Shopping and social).
References: `02-briefs/refs/` (benchmark-* = the benchmark brand, the main style target; il-competitors-* = SILQ / Care Filter, the Israeli competitors selling the same oval-ring product; product-truth-supplier-sheet = factory photos; meyli-current-* = everything on the site today).

---

## 0. Owner rules applied to every slot (from the DTC study the owner shared)

1. **Product gallery frame 1 is the product alone on a plain white background**, branded. Most top beauty brands open like this, and it's also what Shopify, Cartify, Google Shopping and Meta catalog thumbnails pick up.
2. **Hero and lifestyle images sell the promise, not the problem**: a soft, calm, fresh shower in a beautiful bathroom. No chlorine, rust, dirty water, brown sinks or dirty-filter "proof" in the hero or any lifestyle slot. The problem is told in copy, lower on the page.
3. **Compare against the "professional" option** (whole-house filtration system, salon treatment) so the price looks small. The image carries no numbers. The owner supplies prices later and they go in HTML text.
4. Whole-number prices: copy concern, already done. Never bake a price into an image.

## 1. Global findings on the current images (why most slots need replacing)

| # | Problem | Files | Severity |
|---|---|---|---|
| F1 | **Wrong filter.** It shows a black perforated mesh tube with no white caps. The real filter is a grey carbon-fiber cylinder with white end caps (see `refs/product-truth-supplier-sheet.jpg`). | `filter-in-hand-square/4x3` (home step 3) | Ship-blocker |
| F2 | **Color drift.** The "black" head reads as dark bronze/brown. | `box-contents-black-*`, `overview-box` | Ship-blocker |
| F3 | **Shape drift (AI).** The handle is too short and thick, the ring is too deep, and the knurled grip is missing or misplaced. | `heads-black-white-stone-*`, `head-white-stone-square`, `stream-black-closeup-*`, `head-black-detail-square` | High |
| F4 | **Wrong mount.** The white head is shown on a chrome slide bar, but the product ships with an adhesive wall holder (QA.md #6). | `stream-white-shower-*`, `overview-white-shower` | High |
| F5 | **Off-system look.** It uses a dark spotlight on a plinth, which doesn't match the benchmark brand's light, warm-paper world. | `head-white-spotlight-*`, `year-kit-spotlight-*`, `og-meyli.jpg`, learn band | Medium |
| F6 | **AI tells.** The olive branch and copper bowl repeat in about 12 images, the plant shadows look generated, the hands are waxy, and the water fans read as CG. The same stage props in every shot read as AI. | most stone/travertine set | Medium |
| F7 | **Too few, too small.** Packshots run 15-19 KB at 1200px (fine), but there is no 2x master, and lifestyle images are only 1200-1600px wide. Hero masters must be at least 3200px wide. | all | Medium |
| F8 | **Home step 1 "screw on by hand"** shows box contents, not hands installing it. | `box-contents-black-square` in step 1 | Medium |
| F9 | **Review photos** (`review-photo-*.webp`, from `old-review-photos/`) are real-customer-style phone shots of the white unit. Not in my scope, but phase 2 must confirm each one is a genuine customer photo with permission. If not, remove it. Never generate one. | reviews.js | Must verify |

What is good and reusable: the white-background packshots `head-black-square`, `head-white-square`, `year-kit-*-square`, `filters-3-*` (right shape, right filter, clean). They need a white background + logo pass + a 2048px master, not a reshoot. The real stream footage of the white unit (`refs/meyli-real-stream-frames.jpg`) is genuine, but it was shot in a grey bathroom, is watermarked and the framing is weak. Use it as a truth reference, not as a site image.

## 2. Hero image set (fewer, stronger)

Every slot below is filled from **9 masters**. Make these 9 excellent, then crop them everywhere.

| Master | What | Path | Feeds slots |
|---|---|---|---|
| **M1** | Packshot, head alone, white bg, branded: black + white | Real (supplier photo retouch + logo) | S01, S03, S10, S13, S16, S20 |
| **M2** | Packshot, head + 3 filters (year kit), white bg: black + white | Real composite | S03, S05, S13 |
| **M3** | Packshot, filters x3 and x6, white bg | Real composite | S06, S13, S15 |
| **M4** | Hero lifestyle: hand + backlit stream, morning bathroom, black | Generate | S02, S04, S12, S17, S18, S19 |
| **M5** | Promise/model: soft-shower moment, person (no face or face turned away) | Generate | S02-alt, S09, S17 |
| **M6** | "Filter in the handle": grip opened, filter half out | Real photo preferred, else generate | S07, S08-3, S11, S17 |
| **M7** | Installed on the wall, adhesive holder, Israeli bathroom: white + black | Generate | S08-1, S09, S10, S14 |
| **M8** | Duo: black + white heads together, warm stone / paper | Real composite of M1 cutouts | S09, S14, S21 |
| **M9** | Comparison visual: pro option vs MEYLI | Composite (generate the pro side, no brands) | S12 |

---

## 3. Slots, ordered by sales impact

Sizes: "renders at" = CSS box at 1440 desktop / 390 mobile (CSS px). "Min master" = what to deliver (2x the largest render, rounded up).
B/W = black and white variants needed. Logo = MEYLİ mark visible on the handle per LOGO-SPEC (small, above the knurled grip, as on `00-brand-reference`).

### S01 - PDP gallery frame 1 (packshot) - also the Shopify featured image
- **Where:** `product.html` gallery, `product-gallery.js` SETS[*][0]; Shopify product media #1 (feeds Cartify, Google Shopping, Meta catalog, OG on product links).
- **Renders at:** 1:1. Desktop about 640x640 (sticky column), mobile 390x390 (76% slide on tablet). **Min master 2048x2048.**
- **Goal:** the first thing a buyer judges. Exact product, premium, unmistakable silhouette (the open oval ring is the hook).
- **Shot:** product alone, upright, front 3/4 (about 15° turn so the ring shows depth and the knurled grip catches light), centered, product height about 78% of the frame. Pure white background `#FFFFFF`, a soft contact shadow and a very faint floor reflection (the benchmark brand signature: `refs/benchmark-01`), no props. Light: large softbox from top-front, a thin rim from behind to separate the matte black edge from white. Black: true matte black, nozzle ring white/light grey as in the real unit. White: matte white body with silver inner ring and silver knurled grip. Add a soft grey edge shadow so it doesn't vanish on white.
- **B/W:** both. **Logo:** yes. **Path:** zero credits. Supplier `sku_black.jpg` / `sku_white.jpg` / current `head-*-square` → clean cutout, color-correct, rebuild the shadow, composite the logo (Expert 2's branded master).
- **Accept:** silhouette matches `00-brand-reference` exactly (ring proportions, handle length, grip length, thread). Black reads neutral black (a* and b* within ±2), no bronze. Edges clean at 200% zoom. Logo crisp and to spec. Readable as a thumbnail at 64px.

### S02 - Home hero (first screen)
- **Where:** `index.html` `.h-hero__media`. Desktop `hand-stream-black-wide`, mobile `hand-stream-black-portrait` (preloaded, LCP).
- **Renders at:** desktop full-bleed card about 1412 x 560-720 (**about 2.2:1**); headline, text and button sit on the **right 540px** (RTL) over a dark gradient from the right. Mobile card about 362 x 560-720 (**about 1:1.9**); text sits on the **bottom 45%** over a dark gradient from the bottom. **Min masters: desktop 3200x1400, mobile 1290x2400.** Shoot or generate wide and crop both from one image if possible.
- **Goal:** sell the promise: "a shower that feels cleaner, softer, calmer." Premium bathroom, morning light, beautiful water. No problem imagery.
- **Shot (M4):** matte black MEYLI head held in a relaxed hand entering from the left edge (desktop: product in the left 55% of the frame, the right 40% calm and darker for text). The head tilts about 25° down and the spray fans diagonally toward bottom-right. **Backlight** from a frosted window behind the water so every jet and droplet glows (`refs/il-competitors` #1 is the right energy; benchmark-level restraint). Warm Israeli morning sun, light Jerusalem-stone / travertine wall, a little steam in the light beam, a thin window frame. One prop at most (a blurred ceramic dish, no olive branch, no copper bowl). 50mm feel, f/2.8, droplets frozen, shallow depth. Grade per STYLE-GUIDE (warm whites, deep neutral blacks). Mobile crop: product and stream in the top 55%, quiet stone below for the text.
- **Alt to test (M5):** back/shoulder of a woman under the spray, wet hair, eyes closed, warm light, the MEYLI head visible in the top third. The promise of feeling, as in the benchmark brand model shots. Generate both and A/B them.
- **B/W:** black (it reads best against light stone). The white hero variant isn't needed now.
- **Logo:** visible if it naturally faces the camera; never added as a large overlay. **Path:** generate (we have no real black stream footage). Use the M1 black cutout as the product reference.
- **Accept:** product shape exact (ring hole open, nozzles on the ring face, water leaves the ring face, not the hole). The hand has 5 fingers and natural nails, no waxy skin. Water looks photographed: fine straight jets, no blobs. Text side stays calm (contrast check with the white headline). No repeated F6 props. Passes "would the benchmark brand post this?"

### S03 - Home buy box image (h-offer) + recommender cards
- **Where:** `index.html` `.h-offer__ph` (`home.js` swaps head/year x black/white); `pages.js` recommender `rec__media` (same 4 files).
- **Renders at:** desktop 1:1 cover, about 560x560; mobile 4:3 box with `contain`, about 362x272. **Min master 2048x2048**, product kept inside the central 4:3-safe area (height ≤ 70%).
- **Goal:** confirm exactly what you get for the price you're looking at.
- **Shot:** M1 (head) and M2 (head + 3 filters) on white, same light and scale. On colour switch the image changes and nothing else moves, so the head sits at the identical position, scale and angle in all 4 files.
- **B/W:** both. **Logo:** yes. **Path:** zero credits (M1/M2).
- **Accept:** the 4 files overlay perfectly (head pixel-aligned). Nothing important gets cut by the 4:3 contain or the 1:1 cover.

### S04 - PDP gallery frame 2: the stream in hand
- **Where:** gallery `hand-stream-black-square` (now frame 4); move it to frame 2.
- **Renders at:** 1:1, **min 2048.** **Goal:** show scale + the beautiful dense spray in one look. **Shot:** square crop of M4, product larger (about 55% of frame). White variant: the same scene with the white head and the stone wall a shade darker so white separates.
- **B/W:** both (the white gallery has no stream frame today). **Path:** crop of M4 + one white generation.

### S05 - Year kit packshot (head + 3 filters)
- **Where:** gallery YEAR frame, buy box, recommender, collection hover, Cartify line image for the bundle variant, `thumb-year-*` (500x600, used for variant thumbs in BundleUp/Admin).
- **Renders at:** 1:1 (and a 5:6 crop for the thumbs). **Min master 2048.** **Goal:** make "a year of filters" look generous and orderly. **Shot:** head upright on the left, 3 filters standing in a row on the right, evenly spaced, the same light as M1. Filters at true scale vs the head (from PRODUCT-TRUTH dims).
- **B/W:** both. **Logo:** on the head. **Path:** zero credits (current `year-kit-*-square` re-graded to white + logo).

### S06 - Filter kit packshots: 3 and 6
- **Where:** `filters-3` product gallery (`filters-3-square`), collection card (`filters-3-card` 4:5), learn feature (`filters-3-4x3`).
- **Renders at:** 1:1 gallery, 4:5 card, 4:3 feature. **Min master 2048x2048**, built so the 4:5 and 4:3 crops work.
- **Goal:** easy reorder; look like a premium consumable (the benchmark brand `refs/benchmark-06`, the benchmark brand refill shots with reflection).
- **Shot:** 3-pack: three filters upright in a row, white caps on top, slight 3/4 angle, mirror reflection. 6-pack: two neat rows of 3 (front row lower), or a 2x3 overhead flat-lay as an alternative (the benchmark brand `refs/benchmark-04` overhead pattern). **Path:** zero credits (composite from the real filter cutout `sku_filter.jpg`). No logo on the filters unless PRODUCT-TRUTH says they're printed.
- **Accept:** filter colour and caps match the real filter. The 6-pack visibly shows 6.

### S07 - PDP gallery frame 3: "the filter lives in the handle"
- **Where:** gallery `head-filter-stone-square` (frame 3) → replace.
- **Renders at:** 1:1, **min 2048.** **Goal:** the differentiator: no bulky inline cartridge, the filter hides in the handle and changes in seconds.
- **Shot (M6):** head lying on white/paper at a slight angle, knurled grip section unscrewed and pulled about 3cm away, the grey filter half slid out between them. Top-down 3/4, soft light, clean. A white-background version for the gallery and a warm-paper version for the editorial slots.
- **B/W:** black first (the grey filter reads better against black). **Logo:** yes. **Path:** best is a real photo of the actual unit (the owner's phone on a white sheet by a window is enough, then retouch). Otherwise generate from M1 + the filter cutout, and Expert 2 must confirm how the handle actually opens.
- **Accept:** the opening point matches the real product (thread location). Filter scale is correct.

### S08 - Home "how it works" (3 steps)
- **Where:** `index.html` `.h-step__ph` x3.
- **Renders at:** mobile 4:5 (about 362x452), desktop 1:1 (about 440x440). **Min master 1600x2000 (4:5)**, keep the center square safe.
- **Step 1 "screw on by hand"** (currently wrong, F8): close-up of two hands screwing the MEYLI head onto a standard silver shower hose, tiled wall soft behind, warm light. Generate (M7 set). Alt: the adhesive holder being pressed onto tile.
- **Step 2 "turn on the water":** M4 square crop or M7 with water running (the head on its adhesive holder, spray on).
- **Step 3 "change the filter"** (currently wrong filter, F1): crop of M6 with a hand sliding the filter in.
- **B/W:** black. **Logo:** where it naturally shows. **Accept:** the hose thread is believable (G1/2). The three images look like one shoot (same light, wall and grade).

### S09 - Home closer "30 days to decide" + About close
- **Where:** `index.html` `.h-close__media` (desktop fills about 700x460+, about 3:2; mobile 4:3); `about.html` `.about-close__media` (1:1 desktop).
- **Min master 3000x2000**, center-weighted so 4:3 and 1:1 crops work.
- **Goal:** reassurance and desire at the decision point. Calm, owned, "this belongs in my bathroom."
- **Shot (M8):** black and white heads together, one lying and one leaning, on a honed warm-stone shelf against a soft warm-paper wall, low morning side light, long soft shadow. No olive branch, no copper (F6). Built from the M1 real cutouts on a photographed or generated empty stone set, so the shape is exact (fixes F3).
- **B/W:** both in one frame. **Logo:** yes, on both.

### S10 - PDP overview strip (4 portrait cards)
- **Where:** `product.html` `.pdp-overview` (horizontal snap strip): `overview-black-shelf`, `head-white-card`, `overview-stream-black`, `overview-box`.
- **Renders at:** about 2:3 portrait (808x1200 now), about 300-340px wide. **Min master 1400x2100.**
- **Set:** (1) black head leaning on a stone shelf (crop of M8 solo). (2) white head installed on the wall with the adhesive holder (M7 white). (3) stream (M4 portrait crop). (4) **what's in the box**: head + hose + adhesive holder + filter laid out flat on warm paper, overhead, neatly spaced (replaces bronze `overview-box`, F2). Box-contents is a real composite of real cutouts (zero credits) once Expert 2 has cutouts of the hose and holder.
- **Accept:** box contents exactly match what ships (PRODUCT-TRUTH list). No item that isn't in the box.

### S11 - PDP "water" section image
- **Where:** `product.html` `.pdp-water__media` (portrait, about 1052x1388, renders about 520px wide desktop).
- **Min 1400x1850.** **Goal:** next to the "what the filter catches" copy: show the filter, calmly. **Shot:** M6 warm-paper version, portrait crop. No dirty water, no lab look.

### S12 - Comparison visual (NEW, owner rule 3)
- **Where:** new block on PDP (after the water section) and/or home, beside an HTML comparison table. Proposed size 4:3 desktop (about 1200x900), 4:5 mobile. **Min 2400x1800.**
- **Goal:** anchor the price against the expensive professional route, honestly.
- **Shot (M9), two calm panels in one grade:** left (the pro option): a generic, unbranded whole-house / under-sink filtration unit with pipes and a technician's toolbox on a utility-room floor, slightly cooler and busier; or a generic salon wash basin for the "salon treatment" version. Right: the MEYLI head in a hand in the warm bathroom (M4 crop). The divider and all labels and prices are HTML, not in the image. Two separate images side by side are also fine and easier to swap.
- **Rules:** no competitor brand, no invented numbers, no "lab" look. The pro side must not look dirty or ugly. It's simply bigger, more installation, more cost. The difference is effort and price, not fear.
- **Path:** generate the left panel (no product truth needed); the right panel reuses M4.

### S13 - Collection cards
- **Where:** `collection.html` `.shop-card__media` (main card 4:5 desktop / 1:1 mobile, black/white swap on hover); filters side card 1:1 desktop / 4:5 mobile.
- **Min 1600x2000** (4:5), product centered with the 1:1 safe area marked. **Shot:** M1 on a warm-paper `#F5F4F1` background (the card colour; the benchmark brand cards are on paper, not white), with a faint reflection. The same image in black and white, pixel-aligned for the hover swap. Filters card: M3 3-pack.
- **Path:** zero credits (re-background M1/M3).

### S14 - Collection band + quiz backdrop + FAQ contact band (wide atmosphere)
- **Where:** `collection.html` `.band--shop` (`stream-white-shower-wide`), `quiz.html` `.quiz__backdrop` (same), `faq.html` `.faq-contact__media` (`hand-stream-black-wide`).
- **Renders at:** full-width bands about 1400x320-420 (**about 3.5:1** desktop) under a 18-42% dark overlay with white centered text; mobile about 362x320. **Min 3200x1000**, subject off-center, quiet middle.
- **Shot:** M7 white wide: the white head on its adhesive holder on a warm Israeli tiled wall, water running, steam, soft light. Fixes F4 (no chrome bar). FAQ: M4 wide crop. **B/W:** white for collection/quiz (balance), black for FAQ.

### S15 - Cartify upsell / cart line thumbnail
- **Where:** the Cartify drawer pulls Shopify product media #1 (filters-3 product, and head product for the line item). Renders about 64-80px square.
- **Min 1200x1200.** **Shot:** M3 3-pack cropped tight (filters fill about 85% of the frame), white background. For the head: M1 with the product filling about 85% height. A dedicated tight crop is needed: the gallery's 78% is too small at 64px.
- **Accept:** recognisable at 64px on a phone.

### S16 - OG / social share image
- **Where:** `og-meyli.jpg`, all pages (`og:image` 1200x630). Currently a dark spotlight plinth (F5).
- **Min 2400x1260** (export 1200x630). **Shot:** M8 duo or M1 black + white side by side on warm paper `#F5F4F1`, product in the left half, MEYLİ wordmark (official SVG, ink `#1D1D1F`) on the right half. The **only** slot where the logo is laid out as type. No slogan text, no price. Safe area: keep everything inside the central 1000x520 (WhatsApp/Facebook crop to a square).

### S17 - About page
- Hero `hero-card__media` (full-bleed about 1400x560, white centered text on it, **min 3200x1300**): M5 promise/model shot wide, or M4 wide. Story `split__media` (portrait 3:4, `stream-black-closeup-portrait`, **min 1350x1800**): M4 portrait crop. Pillars x3 (3:2, about 380px wide, **min 1200x800**): M6 paper / M7 white installed / M1 detail macro of the ring and nozzle face (macro of the real ring texture: benchmark-style beauty detail). Close: S09.
- Replace `stream-white-shower-3x2` (F4) and `head-filter-stone-3x2` (F3).

### S18 - Learn page (guides)
- Hero `stream-water-wide` (full-bleed, **min 3200x1300**): macro of the jets only, backlit, no product, abstract and premium (crop M4 or a dedicated water-macro generation; easy for AI because there's no product truth). Features (3:2 / 4:3 about 640px wide, **min 1600x1067**): M4 / M3 / M6. Band (`head-white-spotlight-band`, F5): replace with M7 white wide.
- Learn is low traffic: fill it entirely from reuse, no new spend.

### S19 - Popup (email / offer)
- **Where:** `popup.js`, logo only today (`meyli-logo-dark.svg`). Recommend adding an image panel: 4:5 left panel desktop / 16:9 top strip mobile, **min 1200x1500.** **Shot:** M1 black packshot on warm paper, or an M4 crop. Sells the product the discount is for. Optional; no new asset needed.

### S20 - Variant / swatch thumbnails
- `thumb-head-black|white`, `thumb-year-black|white` (500x600, 5:6). Used by BundleUp / variant pickers in Shopify. Crops of M1/M2 on white, product 85% height. Zero credits.

### S21 - Detail / design frame (gallery frame 6) + filter macro
- `head-black-detail-square` (F3, wrong proportions). **Shot:** macro of the ring face: nozzle dots, the hole edge, matte texture, water beads, raking light. 1:1, **min 2048.** **Path:** real macro photo of the actual unit is ideal. Generated macros drift on the nozzle pattern, so Expert 2 must check the dot pattern against the real face.

---

## 4. Final PDP gallery order (per colour)

| # | Black | White | Master |
|---|---|---|---|
| 1 | Packshot on white, branded | same, white | M1 |
| 2 | Stream in hand | white stream, darker wall | M4 |
| 3 | Filter in handle (opened) | same (white unit) or shared | M6 |
| 4 | Installed on wall, adhesive holder | same | M7 |
| 5 | What's in the box (flat lay) | same, white head | real composite |
| 6 | Ring-face macro | - | S21 |
| 7 | Year kit (inserted at 2 when year kit selected) | same | M2 |

The white gallery today has 3 frames. It must reach at least 5 so it doesn't look like the lesser option.

## 5. Video (noted, not in this phase)
Placeholders remain for install, unboxing and filter change (`.pdp-video__ph` 440/658, `.h-story`, `.tv`). Every still above is framed so the same set (M4/M6/M7) can be shot or animated into 6-8 s loops later. The hero could later become a 6 s M4 loop (water moving, product still) with the still as poster.

## 6. Credit plan summary (for Expert 3)
- **Zero credits (real photo / composite / retouch):** M1, M2, M3, M8 (cutouts on a set), S10-box, S13, S15, S16, S20 = about 60% of slots.
- **Generate:** M4 (hero, highest priority: 2 variants x desktop/mobile crops from one wide), M5 (promise model, A/B), M7 (installed: black + white), M9 left panel, S08 step-1 hands, water macro. M6 and S21 only if no real photo is possible.
- Always generate wide (≥ 3:2 at max resolution) and crop, never generate per slot.
