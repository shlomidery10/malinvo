# 05-branded: exact branded masters (zero AI)

Made with `tools/make_masters.py`: PIL/numpy only, using the official vector artwork MEYLI 07C. Rules are in `../02-briefs/LOGO-SPEC.md`.

| File | Base (real image) | Logo |
|---|---|---|
| `master-black.png` | Owner's REAL photo of the black unit (mock-up logo erased by per-column interpolation) | **owner decision: 0.50 W, gap 0.27 W, METALLIC SILVER ink** |
| `master-black-studio.png` | Supplier studio packshot, head only, navy tint neutralised to charcoal, 3x Lanczos | same |
| `master-white.png` | Supplier 1440 px white front (DGFLIPS mark + cartridge cropped out), 2x Lanczos | same: 0.50 W, gap 0.27 W, same metallic silver ink |
| `master-white-3q.png` | Supplier white 3/4-head packshot, 3x Lanczos | same |
| `alt-spec3cm_*.png` | same bases | FROZEN (not rebuilt), old flat ink; spec sheet size: 3.0 cm (0.67 W projected), 2.0 cm (0.49 W) above the seam |
| `base_owner-real-black_logo-removed.png` | owner photo, unbranded | none |
| `comparison-sheet.jpg` | side-by-side vs the reference | |
| `validation/` | reference with the logo erased → re-printed by the pipeline (position ≤5 px, size within 1.4%) | |

Caveats:
- The supplier white render draws the spray plate silver with dense dots. The real plate is pale cream with 2 dot rows (PRODUCT-TRUTH §3). In generations, use `master-black.png` (real photo) for plate and dot truth, and the white masters for colour blocking and the logo only.
- The owner photo is 1122x1402, so the logo there is only ~84 px wide. It is accurate but small. Use `master-black-studio.png` when a model needs a larger, crisper logo reference.
- Size and ink were settled by the owner on 2026-12-03 (LOGO-SPEC, top). Tool defaults: `ink_rgb='metallic'`, `w_ratio=0.50`, `gap_ratio=0.27`.
