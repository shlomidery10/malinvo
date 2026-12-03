# MEYLI - images (agent 3, image curator)

Phase A output. No HTML/JS/CSS was edited. All files are in `site-he/assets/img/` (39 WebP, ~2.2 MB total, quality 82, max 1600px).
Product-card / thumbnail images: cutout on `#f5f4f1` with a soft shadow.

## 1. Sources: used vs. rejected

Used (clean, no logo or text, or text cropped away):
- `site_images_new/composite/nova_black_cutout.png`, `nova_white_cutout.png` (cutouts; the black one is rotated 55° so it stands upright)
- `site_images_new/composite/hero_black_shelf.jpg` (wordmark at the bottom cropped away), `hero1_clean.jpg`, `scene1_spotlight.png` (empty plinth, used for the year-kit composite)
- `site_images_new/hero_black_stream_A.png`, `hero_black_stream_B.png` (hand + stream, black)
- `site_images_new/gallery_4x5/src/*_g1, g2, g3, g4, g5` (only the lower part; the top headline and wordmark are cropped off)
- `malinvo_theme_yana/assets/malinvo-stream-nova.jpg` (white head + stream, clean)
- `malinvo_theme_yana/assets/mlv-ba-shower-l.jpg`, `mlv-ba-filter-r.jpg` (corner wordmark cropped; only 600px wide)
- `malinvo_theme_yana/assets/mlv-black-3filters.webp` (only the 3 filter cartridges, cut out)

Rejected:
- All `*_A_editorial / _B_icons / _C_chips / hero7_square_B / hero*_black / hero1_spotlight_white / hero4_stream_black / hero_filter_*`: headline, claims or the old wordmark burned in.
- `gallery_4x5/src/*_g6_compare`, `*_pipe_contaminants_sq`: old product name and banned claims (אבנית, מתכות כבדות, טריהלומתאנים).
- `compare/*` (old dirty chrome heads, compare boards with claims): competitor-style "before" imagery that reads as a claim. Not used.
- `real_stream_frames/malinvo_nova_stream_*`: wordmark on every frame. `supplier_ali_nova_*`: clean, but a grey, cluttered consumer bathroom that doesn't look premium. Not used.
- Theme `mlv-ba-*` before/after (hair, dandruff, dirty filter, crusted head): before/after outcome claims, the wordmark. `mlv-hero-canva`, `mlv-install*`, `mlv-filter-layers`, `mlv-lifestyle`, `mlv-stream.jpg`: burned-in Hebrew text and the wordmark. `mlv-white-01/03`: a third-party watermark. `mlv-logo-*`, `mlv-offer-*`: logo, a navy-glossy render that doesn't match.
- `hero4_clean`, `scene4_stream` (head on a river rock): premium but off-context (not a bathroom). Kept in reserve, not exported.
- Stone photos widened by stretching the edges (tested): visible smearing, so they were dropped.

## 2. Slot inventory and mapping

`--ar` = aspect ratio from inline style or CSS. "Full-bleed" = absolutely positioned, covers a box (desktop about 2.3:1, mobile portrait), so use `object-fit: cover`.

### index.html
| # | Section / slot | --ar | Current caption | Image | Alt (he) |
|---|---|---|---|---|---|
| H1 | `.h-hero` slide 1 `.h-hero__media` (ph--dark) | full-bleed | סט מוצרי המותג על במות... | `head-white-spotlight-hero.webp` (desktop 2.3:1, product on the left, text side dark) + `head-white-spotlight-hero-mobile.webp` (3:4) | ראש המקלחת בלבן מט על במת אבן, תאורה חמה ורקע כהה |
| H2 | slide 2 (ערכת שנה) | full-bleed | קופסה פתוחה עם ראש ושלושה פילטרים | `year-kit-spotlight-hero.webp` + `year-kit-spotlight-hero-mobile.webp` (a composite: white head + 3 filters on the plinth. No real box photo) | ראש המקלחת ושלושה פילטרים להחלפה על במת אבן |
| H3 | slide 3 (quiz) | full-bleed | מקלחת באור בוקר | `hand-stream-black-wide.webp` (16:9) + `hand-stream-black-portrait.webp` (mobile) | יד אוחזת ראש מקלחת בשחור מט, זרם מים באור בוקר |
| H4 | `.h-best` cards (home.js L82) | 337/409 | p.image | head: `head-black-card.webp` / `head-white-card.webp` (by color). filters-3: `filters-3-card.webp`. Coming-soon items: **keep placeholder** | ראש המקלחת המסנן בשחור מט / בלבן מט · שלושה פילטרים להחלפה |
| H5 | `.h-story` video | 4:3 | סרטון: תקריב פנים | **keep placeholder - needs video** (no face/hair footage we may use) | - |
| H6 | `.h-now` video | 1:1 / 4:3 desktop | אנשים ליד כיור במעבדה | **keep placeholder - needs video.** Note: the "lab" caption and copy conflict with the brief (no lab mentions) | - |
| H7 | `.h-news` card 1 (לשפר את המים) | 1:1 mobile, 3:2 desktop | יד עם ראש, מים זורמים | `hand-stream-black-square.webp` / `hand-stream-black-3x2.webp` | יד אוחזת ראש מקלחת בשחור מט, מים זורמים |
| H8 | `.h-news` card 2 (עלינו) | 1:1 / 3:2 | כיור וברז על קיר טרצו | `head-black-stone-shelf-square.webp` / `heads-black-white-stone-3x2.webp` | ראש המקלחת בשחור מט ובלבן מט על משטח אבן |

### about.html
| # | Slot | --ar | Caption | Image | Alt |
|---|---|---|---|---|---|
| A1 | `.hero-card--light` media | full-bleed (~2.3:1) | ראש המקלחת בתקריב על רקע בהיר | `heads-black-white-stone-3x2.webp` (cover keeps the middle band with both heads). The white centered title needs a light dark scrim | שני ראשי מקלחת, שחור מט ולבן מט, על משטח אבן |
| A2 | `.split__media` team | 3/4 | צוות המותג | **keep placeholder - needs new photo** | - |
| A3 | `.about-duo` 1 (נוסחאות) | 3/2 | קצף על כף היד | **keep placeholder** (about future care products that don't exist yet) | - |
| A4 | `.about-duo` 2 (פרט מהמכשיר) | 3/2 | פרט מהמכשיר | `head-black-detail-3x2.webp` (600px, slightly soft on retina) | תקריב של ראש המקלחת בשחור מט |
| A5 | `.tv__video` | 16/9 | סרטון המותג | **keep placeholder - needs video**. Optional poster: `stream-black-closeup-wide.webp` | - |
| A6 | board `.split__media` | 4/5 | יועץ/ת מקצועי/ת | **keep placeholder**. No advisors in the facts, so I'd remove the section | - |

### learn.html
| # | Slot | --ar | Caption | Image | Alt |
|---|---|---|---|---|---|
| L1 | `.hero-card` media (dark) | full-bleed | תקריב של זרם מים | `stream-black-closeup-wide.webp` | זרם מים מראש מקלחת בשחור מט, תקריב |
| L2 | `.feature__media` | 4/3 | כוס מים באור יום | **keep placeholder - needs new photo** | - |
| L3 | article: ברז במטבח (water) | 4/3 | | keep placeholder | - |
| L4 | article: טיפות על אריחים (water) | 4/3 | | keep placeholder | - |
| L5 | article: שלושה מכשירים (filters) | 4/3 | | `heads-black-white-stone-4x3.webp` | ראש המקלחת בשני הצבעים, שחור מט ולבן מט |
| L6 | article: פילטר להחלפה ביד (filters) | 4/3 | | `filter-in-hand-4x3.webp` (600px) | יד מחזיקה פילטר להחלפה ליד הכיור |
| L7-L10 | articles: hair x2, body x2 | 4/3 | | keep placeholder (future products) | - |
| L11-L13 | `.install` videos x3 | 16/10 | התקנת ראש ידני / גשם / פילטר | **keep placeholder - needs video** (rain and inline products are "בקרוב") | - |
| L14 | `.band__media` (dark, CTA) | full-bleed (~2.6:1) | ראש מקלחת בתקריב | `head-white-spotlight-band.webp` | ראש המקלחת בלבן מט באור רך על רקע כהה |

### faq.html
| # | Slot | --ar | Caption | Image | Alt |
|---|---|---|---|---|---|
| F1 | `.faq-contact__media` (dark, decorative, aria-hidden) | full-bleed | זרם מים בתקריב | `stream-water-wide.webp` | (decorative: `alt=""`) |

### product.html (static)
| # | Slot | --ar | Caption | Image | Alt |
|---|---|---|---|---|---|
| P1 | `.pdp-water__media` | 633/835 | תקריב פנים אחרי מקלחת | Alternative: `hand-stream-black-portrait.webp` (exact ratio). A face shot is missing | יד אוחזת ראש מקלחת בשחור מט, זרם מים מלא |
| P2-P4 | `.pdp-video__ph` x3 (התקנה, פתיחת אריזה, החלפת פילטר) | 440/658 | | **keep placeholder - needs videos**. Optional poster: `stream-black-closeup-portrait.webp` | - |
| P5-P8 | customer photos x4 with לפני/אחרי tags | 340/505 | תמונת לקוח/ה | **keep placeholder. Never fill with staged images.** Remove the section until there are real customer photos | - |
| P9 | `.pdp-anatomy` | 1397/605 (ph--dark) | מבנה המכשיר | `head-filters-anatomy-wide.webp` (light background, so phase C should drop the dark styling) | ראש המקלחת בשחור מט ולצידו שלושה פילטרים להחלפה |

### JS-rendered slots
| # | File / slot | --ar | Image | Alt |
|---|---|---|---|---|
| J1 | `product-gallery.js` 8 views, 1:1, per color | 1/1 | see the table below | |
| J2 | `product-sections.js` compare `.pdp-cmp__ph` | 1/1 | head: `head-black-square.webp` / `head-white-square.webp`. head-pro, rain: keep placeholder | ראש המקלחת המסנן בשחור מט |
| J3 | `product.js` `.pdp-plan__thumb` | 98/118 | 1 / 2 / 3 heads: `plan-1-heads.webp`, `plan-2-heads.webp`, `plan-3-heads.webp` (5:6). Year kit: `year-kit-black-square.webp` (1:1, contain) | ראש מקלחת אחד / שני ראשי מקלחת / שלושה ראשי מקלחת |
| J4 | `layout-cart.js` cart item (1:1) | 1/1 | head: `head-black-square.webp` / `head-white-square.webp` by variant. filters: `filters-3-square.webp` | as product title |
| J5 | `layout-cart.js` upsell | 1/1 | `filters-3-square.webp` | ערכת 3 פילטרים |
| J6 | `layout-header.js` mega-menu card | 4/5 | `head-black-card.webp` / `head-white-card.webp` / `filters-3-card.webp`. Coming soon: keep placeholder | |
| J7 | `layout-header.js` search results | 1/1 | `*-square.webp` as in J4 | |
| J8 | `pages.js` collection card | 5/6 | `*-card.webp` (4:5, safe to cover-crop) | |
| J9 | `pages.js` quiz `.rec__media` | 1/1 (16/10 mobile) | `head-black-square.webp`, or `year-kit-black-square.webp` when a year pack is recommended. Use `object-fit: contain` on the `#f5f4f1` background on mobile | |
| J10 | `home.js` cards | = H4 | | |

#### J1 - product gallery (VIEWS order)
| View | Black (שחור מט) | White (לבן מט) |
|---|---|---|
| מבט מלא | `head-black-square.webp` | `head-white-square.webp` |
| מבט מהצד | `head-black-stone-shelf-square.webp` | `head-white-stone-square.webp` |
| הידית והפילטר | `head-filter-stone-square.webp` | `filter-in-hand-square.webp` (600px) |
| הזרם במקלחת | `hand-stream-black-square.webp` | `stream-white-shower-square.webp` |
| ההתקנה | none (needs photo) | none (needs photo) |
| תכולת האריזה | `box-contents-black-square.webp` (head + filter only. The box also holds a hose + holder) | none (`year-kit-white-square.webp` only for the year kit) |
| פרט עיצוב | `head-black-detail-square.webp` (600px) or `head-black-stone-square.webp` | none |
| במקלחת | `stream-black-closeup-square.webp` | none (white in-shower photo missing) |

I suggest the gallery skips views that have no image, rather than showing placeholders.

Alt pattern for the gallery: `ראש המקלחת המסנן בשחור מט - מבט מלא` (color + view).

### Coverage
- Static HTML slots: 37. Filled: 14 (index 5/7, about 2/6, learn 4/14, faq 1/1, product 2/9). The other 23 are videos, people, future products or customer content.
- JS slot types: 10/10 have images for the live products (head, filters). Coming-soon products keep their placeholders.
- Gallery: black 7/8, white 5/8.

## 3. Notes for phase C
- Hero slides: use `<picture>` with a mobile 3:4 source (`*-hero-mobile` / `*-portrait`) and the desktop wide file. `object-fit: cover`.
- Light images under white text (A1) need a scrim. The existing `.h-hero__media::after` scrim covers H1-H3.
- The black product in the renders looks charcoal-brown under warm light. The ring is warm grey. It matches across the set, but check it against the real product.
- `products.js` still lists the color "כרום מט" (`defaultColor: "chrome"`). The product exists in black and white only. That's for the microcopy agent (8).

## 4. Shot list for the owner (missing images)
1. **Real product, both colors**, matte black and matte white, on a neutral stone/linen surface, daylight, front + 3/4 + side (replaces the renders, 1:1 and 4:5).
2. **What's in the box**: head + hose + holder + 1 filter laid out flat (top view, 1:1). Also the year kit: box + 3 extra filters.
3. **Installation**: 3-4 steps, hands screwing the head onto the existing hose (1:1 photos + a short vertical video, 440/658).
4. **Filter change**: opening the handle, sliding a filter in (photos + a short video).
5. **Unboxing**: short vertical video.
6. **White head in use**: hand + stream in a bright shower (1:1 and 3:4).
7. **Design detail, white**: ring and handle texture close-up (1:1).
8. **Brand/lifestyle**: towel, bathroom shelf, a glass of water by a window (4:3, for learn and about).
9. **Founder/team photo** (3:4), if the owner wants the "איך הכול התחיל" section.
10. **Brand video** (16:9) and an optional water-topic episode (4:3). No lab setting.
11. **Real customer photos** (with permission) before the customer-photos section returns.

## 5. Phase C: what was placed (final, supersedes section 2 where different)
- The copy team had already turned the team, advisors, before/after and face slots into honest product slots (about: "למה דווקא המים", "מותג ישראלי, מלאי בארץ"; PDP: "מה קורה בתוך הידית", "ראש המקלחת מקרוב"). Those slots are now filled with product photos, so no section markup had to be deleted. The founder line on about was removed (owner, round 4).
- index: hero 1 `hand-stream-black-wide` / mobile `hand-stream-black-portrait` (eager, fetchpriority high) · hero 2 `year-kit-spotlight-hero` (+mobile) · hero 3 `stream-white-shower-wide` / mobile `-square` · story `stream-black-closeup-4x3` · news `head-filter-stone-square|3x2`, `stream-white-shower-square|3x2` · cards head, filters-3 (rain and inline keep placeholders) · install video (h-now) stays a placeholder.
- about: hero `stream-white-shower-wide` (+ scrim) · why water `stream-black-closeup-portrait` · duo `heads-black-white-stone-3x2`, `head-filter-stone-3x2` · Israeli brand `box-contents-black-4x5` · TV video stays a placeholder.
- learn: hero `stream-water-wide` · feature `hand-stream-black-3x2` · articles: choosing `heads-black-white-stone-4x3`, filter change `filter-in-hand-4x3`, inside the filter `filters-3-4x3` (5 others keep placeholders) · install videos stay placeholders · band `head-white-spotlight-band`.
- faq: contact band `hand-stream-black-wide` (decorative, alt="").
- product: filter layers `head-filter-stone-portrait` · close-ups `overview-black-shelf`, `overview-white-shower`, `overview-stream-black`, `overview-box` · anatomy `head-filters-anatomy-wide` · 3 videos stay placeholders.
- JS: `products.js` image = `assets/img/head-black-card.webp` / `filters-3-card.webp`. `layout-util.js` `phImg()` derives color (`-black-`→`-white-`) and 1:1 (`-card`→`-square`) siblings. Used by home cards, mega menu, search, cart, upsell, collection/about cards. Gallery uses per-color sets (`product-gallery.js` `gallerySet`; year kit adds a slide). Plan thumbs `thumb-{head|year}-{color}`. Compare `head-*` / `year-kit-*-square` follow the column swatch. Quiz result head or year kit.
- CSS: `.ph.has-img`, `.ph__img` (absolute, cover) and a scrim for hero-card, band and faq-contact photos in `base.css`.
