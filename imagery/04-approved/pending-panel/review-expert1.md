# Pending-panel review: Expert 1 (Art Director / sales), 2026-12-03

Each file is judged on two questions: is it better than the live file, and is it good enough to ship?

## 1. head-black-square.webp → **SHIP-AFTER-FREE-FIX**
- Clearly better than live: pure white, a reflection like the benchmark brand's, logo in place, neutral black. This is the gallery #1 the owner asked for.
- **Fix: the nozzle plate is near-white with no visible dots, so the ring reads as a glowing LED ring light** at gallery and thumbnail size. That could create a "lights up?" expectation and returns.
  - Tone the plate down to warm light grey/cream (about #E6E2DA) with a soft top-to-bottom gradient.
  - Sharpen or overlay the dot rows so it reads as nozzles.
- The slight softness from the 3x upscale is acceptable at 1200. Don't serve this source at 2048.

## 2. head-white-square.webp → **SHIP**
- Better than live, clean and premium, and the grey edge shadow keeps it from vanishing on white.
- Plate colour (silver vs cream): Expert 2's call on truth. Art-wise it reads premium and consistent with real footage of the white unit, where the inner ring looks silver.

## 3. year-kit-black-square.webp → **SHIP-AFTER-FREE-FIX**
- Same plate fix as #1, so the two images stay consistent.
- Filter scale and spacing are good.

## 4. year-kit-white-square.webp → **SHIP**
- The black/white width misalignment is minor. The home.js swap fades at 25% opacity, so a small shift is invisible.

## 5. filter-in-hand-square.webp / -4x3.webp → **SHIP-AFTER-FREE-FIX (interim), conditional on usage rights**
- Truth beats beauty: the live one shows the wrong filter, a ship-blocker. This shows the real filter going into the real handle.
- But it's low-end: grey striped mosaic tile, dim phone light, red nails, shower rail in frame.
- **Fixes:**
  - Crop tighter to the hands, the filter and the white handle mouth. Lose most of the mosaic strip and the rail: crop about x 120-600, y 60-560 of the square, then rescale.
  - Lift exposure about +0.3EV, warm it to 5400K, desaturate the tile and add slight local contrast on the filter.
- **If the owner can't confirm rights to the video: HOLD.** Show step 3 with year-kit-black (head + 3 filters) instead.
- Replace later with a real white-sheet or window-light photo of the same action (M6).

## 6. box-contents-black-square.webp / -4x5.webp / overview-box.webp → **SHIP-AFTER-FREE-FIX**
- Far better than live: it kills the bronze head and the olive-and-copper props, and reads like the benchmark brand.
- **Fixes:**
  - At 100% there's a lighter rectangular halo around the filter's top cap (the cutout edge). Re-mask or feather it and match the paper tone inside the old bounding box.
  - Then check the head's shadow and the filter's shadow fall in the same direction and softness. The filter's shadow is currently fainter.
- **Copy and alt must match the image:**
  - `overview-box` alt "כפי שהם מגיעים בקופסה" and the about pillar imply the full box. Change the alt to "ראש המקלחת והפילטר".
  - Home step 1 "מבריגים ביד" still doesn't show installing. It's acceptable as an interim product shot, but this image is not an install image.

## 7. stream-white-shower-wide / -3x2 / -square / overview-white-shower → **HOLD**
- It's truthful (no chrome rail), but **not better as a selling image.**
  - A handheld shower standing upright on its thread with no hose, alone on a ledge, reads like a trophy, not "in use".
  - It's small: about 25% of the height in the wide crop.
  - It's evenly lit against a raking light beam, so it looks pasted in.
  - It fails "100% real or it doesn't ship".
- Where they're actually used: `-wide` = the collection band and the quiz backdrop (under a dark overlay with centered text, so the product would sit under the headline). `-3x2` = the about pillar. `-square` and `overview-white-shower` aren't referenced in the HTML.
- **Free alternatives that ship now:**
  - **Bands (collection, quiz):** use the empty Seedream niche plate with no product (honest atmosphere; the text is the subject). Crop it to the wide ratio, light beam on one side.
  - **About pillar (3:2):** the white packshot (#2) recomposed on warm paper #F5F4F1 with a soft shadow, or the box flat lay (#6).
- Revisit an in-shower white image only with a real photo, or a composite where the head hangs from its hose with the light matched.
