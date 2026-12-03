# LOGO SPEC: MEYLI handle print

Owner: Expert 2. Version 1, 2026-12-03. Sources:
- `00-brand-reference/meyli-black-logo-reference.jpg` (2560x4556 render, team reference). Measured with code, not by eye.
- Owner's print spec sheet: `01-source-assets/other/owner-logo-print-spec-sheet.png` ("Logo printing specification, Selected placement B, Matte black showerhead").
- Owner's real-unit mock-up: `01-source-assets/packshots-black/owner-real-black-on-marble_logo-mockup.png`.
- Official vector artwork: `Downloads/Meyli.zip` → folder `07C — thicker M` (Black/White .svg, .pdf, @4x.png) = the spec's "Artwork MEYLI 07". A copy is in `05-branded/tools/MEYLI-07C-Black.svg` and `MEYLI-07C-Black@4x.png`.

## 1. Text and letterforms
- Text: **MEYLİ**. Five capital letters, M-E-Y-L-I. The I carries a **small crescent/wedge accent above it** (a curved "boat" shape, wider than the stem, sitting just above the I with a small gap). It is a custom mark, not a typed `İ` dot, not an acute, not a caron.
- Typeface look: a high-contrast **transitional/Didone-like serif in caps**. Hairline thins, bracketed wedge serifs, a wide M whose left stroke is a hairline. The E has a long lower arm that flicks up at the end. The L has a sweeping lower arm. The Y has a thin left arm. Generous letter-spacing: about 0.35 of the cap height between letters.
- Proportions of the artwork (vector viewBox 806 × 180): width : height ≈ **4.5 : 1** including the accent. Cap height ≈ 0.86 of the total height. The accent takes the top ≈ 14%.
- The "07C thicker M" is the approved file. The reference render's letters look a hair thinner, which is render softness and not a different logo.

## 2. Placement (front of handle)
- **Centred** on the handle axis (reference: logo centre 1375.5 px vs handle centre 1372 px, so 0.75% of handle width; treat as dead centre).
- Horizontal, reading left to right, upright when the head is up. It sits on the front face, the same side the spray plate faces.
- **Vertical: just above the seam** between the smooth handle and the dimpled filter section.

## ✅ OWNER DECISION (2026-12-03), this overrides sections 3, 4 and 7 below
- **Size: 0.50 × visible handle width** (the reference size, made a little bigger). **Gap: 0.27 × handle width** from the logo bottom to the seam (unchanged). Centred.
- **Ink: METALLIC SILVER on both black and white.** Not white ink, not flat grey, not dark grey. It must look like real metallic print: a mid silver `#D4D6DA` with a soft diagonal specular sheen up to `#F8F9FB`, and a subtle darker rim along the glyph edges (`#7C7E84`). The rim is stronger on the white body so the logo reads on white. Matte surround, no emboss, no foil-mirror chrome, no glow.
- Tool defaults updated: `brand_logo.composite(...)` now defaults to `ink_rgb='metallic'`, `w_ratio=0.50`, `gap_ratio=0.27`. `make_masters.py` rebuilds the masters only; the `alt-spec3cm_*` files are frozen (`REBUILD_ALT = False`).
- Reject window (sizes): logo width **0.46-0.54 W**, gap 0.22-0.32 W. The ink has to read as silver metal on both colours.

## 3. Size and gap: the conflict (historical; settled above)

| Source | Logo width ÷ visible handle width | Gap (logo bottom → seam) ÷ handle width | Implied real size (handle ≈ 4.1 cm) |
|---|---|---|---|
| **Reference render** (`meyli-black-logo-reference.jpg`) | **0.447** (210 / 470 px) | **0.27** (127 / 470 px) | ≈ 1.9 cm wide, ≈ 1.1 cm above the seam |
| Owner mock-up on the real photo | 0.73 (133 / 182 px) | 0.37 (67 / 182 px) | ≈ 3.0 cm, ≈ 1.5 cm |
| **Owner print spec sheet** (text) | 3.0 cm print width (≈ 0.67 projected on the cylinder) | **2.0 cm** | 3.0 × 0.70 cm, 2.0 cm above the seam |

The reference is the most recent file the team was given (today 14:38 vs spec 10:31), and it is clearly smaller and closer to the seam than the spec sheet. **Production and imagery must use the same numbers.** So:
- `05-branded/master-*.png` follow the **reference** (0.447 W, gap 0.27 W).
- `05-branded/alt-spec3cm_*.png` follow the **spec sheet** (0.67 W projected ≈ 3.0 cm arc, gap 0.49 W ≈ 2.0 cm).
- **Owner decision needed:** which one goes to the factory. If it's the spec sheet, swap the `alt-` files in as masters (same pipeline, one parameter).

## 4. Ink colour
| Body | Reference / spec says | Sampled | Use in imagery |
|---|---|---|---|
| Matte black | spec: "Solid white"; brief: "silver-grey" | reference print core **#E8E8E8** (232,232,232); soft edge falls to the body grey | **#E8E8E8 → #F0F0F0** (reads light silver-grey/near-white on matte black). Not pure #FFFFFF, not metallic foil, no glow |
| Matte white | not specified (white ink on white would be invisible) | n/a | **#A0A2A6 silver-grey** (sits between the white body and the silver grip tone). ⚠ Pending owner confirmation. The supplier must also confirm the ink |

Finish: flat pad-print or silk-screen ink, matte, **no emboss, no deboss, no gloss, no metallic foil, no shadow**. It follows the cylinder's shading (slightly darker toward the edges). The edges are crisp, with a sub-pixel softness only.

## 5. Curvature
The print wraps a cylinder. Its projected width is the chord of a 3.0 cm (or ~1.9 cm) arc. Letters near the ends are slightly narrower (foreshortened). In a 3/4 view the logo moves off-centre with the handle's front face and compresses on the turning side. It never stays flat-on in a rotated shot. The masters apply x = r·sin(u/r) for this.

## 6. Site vector vs handle print
- `site-he/assets/img/meyli-logo-dark.svg` / `meyli-logo-white.svg` are **the same glyphs** as the official 07C vector. Path coordinates match to ±0.05 units after rounding to 1 decimal, as a single merged path with fill `#1d1d1f` / `#fff`. So the website wordmark and the handle print are the same logo. ✅
- Differences: the site file is a rounded, merged path (fine for web). For print, use the original `07C — thicker M/*.svg|pdf` from `Downloads/Meyli.zip`. The site version has no clip-path, so the bounding box is the same 806 × 180.
- `Downloads/White.svg` = `07C/White.svg` (identical hash).

## 7. Reject if
- Spelling or case wrong; accent missing or the wrong shape; letters spaced tight or bold; a sans-serif or script face.
- Off-centre by more than ~3% of W; tilted; vertical; on the head, the grip or the upper handle.
- Bigger than ~0.75 W or smaller than ~0.4 W (with the reference size chosen: 0.40-0.50 W; with the spec: 0.62-0.72 W).
- Gap to the seam outside the chosen spec by more than ±0.08 W.
- Glossy, metallic, embossed, black-on-black, gold; a halo; a logo on both sides; extra text.

## 8. Tools
`05-branded/tools/brand_logo.py` (cylindrical wrap + shaded ink composite) and `make_masters.py` (rebuilds every master). Pipeline validation: `05-branded/validation/`. The logo was erased from the reference and re-printed by the pipeline. Position matches to ≤ 5 px on a 470 px handle, and the size matches to 1.4% (213 vs 210 px).
