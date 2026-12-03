# Replacement mapping, v2 after panel fixes (Expert 3, 2026-12-03)

**Ready to swap:** `imagery/04-approved/ready/`. Each file has the same name and pixel size as the live file in `site-he/assets/img/` (1:1 swap, no code change).
**Products are never AI.** All products are real photo cutouts. The only AI pixels are the empty niche plate (Seedream, no product).

| Site file (in ready/) | Size | Site slots that use it | What it is now | Panel fixes applied |
|---|---|---|---|---|
| `head-black-square.webp` | 1200² | PDP gallery frame 1 (black), home buy box (black base), recommender (`pages.js`) | real studio cutout on #FFFFFF, logo 0.50 W metallic, soft contact shadow + faint reflection | plate recoloured to pale cream #E9E3D8 with a soft gradient (no LED glow). Served at 1200 only |
| `head-white-square.webp` | 1200² | PDP gallery frame 1 (white), buy box (white base), recommender | real white cutout on #FFFFFF, grey edge shadow | silver plate recoloured to the same cream. Dots stay dense (supplier source); truth is 2 rows |
| `year-kit-black-square.webp`, `year-kit-white-square.webp` | 1200² | buy box year variant, PDP year frame, recommender | same head + 3 real filter cutouts at truth scale | cream plates; filter re-matted with a feathered edge and cylinder shading |
| `box-contents-black-square.webp` | 1200² | home "how it works" step 1 (`index.html` L139), about pillar 2 (`about.html` L67), PDP gallery "מה בקופסה" | flat lay on warm paper: real black head + real filter | filter feathered (no rectangle edge), same shadow model as the head, cream plate. **Shows head + filter only** (no real hose/holder photos exist) |
| `box-contents-black-4x5.webp` | 960×1200 | (4:5 variant of the above) | same | same |
| `overview-box.webp` | 808×1200 | PDP overview strip card 4 (`product.html` L256) | same flat lay, portrait | same |
| `stream-white-shower-wide.webp` | 1200×675 | collection band (`collection.html` L102), quiz backdrop (`quiz.html` L27) | the **empty** Seedream travertine niche plate, no product (morning beam, steam) | product version HELD per panel |
| `stream-white-shower-3x2.webp` | 1200×800 | about pillar (`about.html` L61, 4/3 cover) | real white packshot on warm paper #F5F4F1, centred so the 4/3 cover crop keeps it | replaces the chrome-bar image (F4) |
| `filter-in-hand-square.webp` (600²), `filter-in-hand-4x3.webp` (600×450) | as current | home "how it works" step 3 (`index.html` L149), learn article | **FALLBACK:** `year-kit-black-square` cropped to the slot (head + 3 real filters) | the old file showed a wrong black mesh filter (F1) |

**Needs owner rights (do NOT ship until the owner confirms rights to the video):** `imagery/04-approved/needs-owner-rights/filter-in-hand-square.webp`, `filter-in-hand-4x3.webp`. A real frame (t≈11.4 s) from `white-filter-change-real.mp4`: tight crop, +0.3 EV, 5400K, tile desaturated. If rights are confirmed, these replace the fallback above.

**Held / not shipping:**
- `03-generated/white-niche-composite/` product-in-niche versions (`overview-white-shower`, `stream-white-shower-square`). Neither is referenced in the current HTML anyway.

Masters and scripts:
- Packshots: `03-generated/packshots/` (`build_buybox.py`, `recolor_plate.py`, `cutout.py`, `compose_packshot.py`)
- Flat lay: `03-generated/box-flatlay/build_box.py`
- Niche plate: `03-generated/white-niche-composite/plate_niche_seedream_2k.png`
