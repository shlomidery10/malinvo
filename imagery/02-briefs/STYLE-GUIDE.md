# MEYLI - Image style guide

One visual system, so every image on meyli.co.il looks like it came from one shoot on one morning.
Style target: the benchmark brand (`refs/benchmark-*`). Palette: `site-he/assets/tokens.css`. Product truth: `PRODUCT-TRUTH.md` (Expert 2). Slot list: `SHOT-LIST.md`.

## 1. The idea in one line
**"A quiet Israeli morning in a warm stone bathroom."** Calm, warm, clean, expensive by restraint. We sell the feeling of the shower (soft, fresh, calm), never the fear of the water.

## 2. Two worlds only

| World | Used for | Background | Light |
|---|---|---|---|
| **A. Studio** | Packshots: gallery #1, buy box, year kit, filters, cart, thumbs, collection cards | Gallery / buy box / cart: pure white `#FFFFFF`. Collection cards, OG, popup: warm paper `#F5F4F1` (`--c-paper`). | Large soft top-front key, thin back rim, soft contact shadow + faint floor reflection (the benchmark brand signature). No hard shadows. |
| **B. Morning bathroom** | Hero, lifestyle, how-it-works, bands, about, learn | Warm light stone (Jerusalem stone / honed travertine / large-format warm-beige porcelain tile, the tiles common in new Israeli apartments), soft warm-paper walls, a frosted window | Low morning sun from one side or behind (backlight for water), soft bounce fill, a little visible steam in the beam |

Nothing else: no dark spotlight plinths, no black void studios, no green jungle, no grey Chinese showroom, no chrome rails. The dark backgrounds on the site come from CSS overlays, not from the photos.

## 3. Palette (in the image)
- **Whites:** warm, never blue. Paper `#F5F4F1`, highlights about `#FBFAF7`. Pure `#FFFFFF` only for the studio background.
- **Stone and wood:** sand / travertine `#D9CBB4` to `#C8B79C`, honed, not glossy marble. One set across all images.
- **Product black:** neutral matte `#1D1D1F` (`--c-ink`) to `#2A2A2C` in the lit areas. It must never go brown, bronze or blue (current F2 failure).
- **Product white:** matte warm white with real silver/grey inner ring and grip, per the real unit.
- **Water:** clear and bright white where backlit, never blue-tinted, never milky.
- **Accent:** mint `#D9FFD7` lives in the UI, not in photos. At most one muted green leaf, very rarely.
- Saturation is low overall. The only rich tones are warm stone and the black of the product.

## 4. Grade
- Soft contrast, lifted but not milky blacks in the environment; the **product black stays deep**.
- White balance about 5200-5600K (warm morning), not orange. Skin natural, no beauty-filter gloss.
- Very fine grain is allowed (the benchmark brand "Grain" files have it) and helps hide AI smoothness. No vignettes, no HDR halos, no bloom except natural window glow.
- One LUT / one look for all world-B images; Expert 3 locks it on the first approved hero and every later image is matched to it side by side.

## 5. Camera and composition
- Lens feel: 50-85mm (no wide-angle distortion on the product). Macro for detail. Eye level or slightly below; overhead only for flat-lays.
- Depth: product sharp, background soft (f/2.8-4 feel). Water frozen (fast-shutter look): fine straight jets plus individual droplets.
- **Negative space by design:** every world-B image is composed for its text zone (see SHOT-LIST S02/S14: right side on desktop RTL heroes, bottom on mobile, center quiet on bands). Product never sits under the headline.
- The product is the hero. One hand at most, one prop at most. Fewer things = more premium.
- Product scale in studio: 75-80% of the frame height (gallery), 85% (cart and thumb crops).

## 6. Product truth rules (non-negotiable)
- Silhouette identical to `00-brand-reference`: open oval ring, nozzles on the ring face, slim straight handle, knurled dotted grip at the bottom, G1/2 thread.
- Water comes out of the nozzle ring face. Nothing comes out of the hole.
- Filter = grey carbon-fiber cylinder with white end caps, lives inside the handle.
- Wall mount = adhesive holder (as shipped). No chrome slide bars or rail systems.
- Box contents = exactly what ships (head, hose, adhesive holder, filter, per PRODUCT-TRUTH).
- Colours offered: matte black and matte white only.
- If a generated product is even slightly off (ring depth, handle length, grip), it fails. Fix it by compositing a real cutout instead of rerolling more than 2-3 times.

## 7. People
- Allowed: hands; shoulders, back and wet hair; face turned away or eyes closed and partly out of frame. Natural, relaxed, not posed-beauty-ad.
- Hands: natural nails, no heavy jewellery, Israeli everyday look, light to olive skin tones across the set. Check five fingers and real knuckles at 200%.
- No faces that look like a specific person; no children; no nudity beyond shoulders and back.
- People appear only in world B and only to sell the feeling.

## 8. Props (strict)
- Allowed, one per image at most: a plain ceramic dish, a folded linen, a single bar of soap, one small bottle without a label, a frosted window, steam.
- **Banned:** olive branch + copper bowl combo (used in about 12 current images, now a visible AI tell), towels (competitor signature), branded bottles, plants as the main subject, candles, rose petals, rubber ducks.
- No product props that imply claims (no test strips, beakers, TDS meters, glasses of yellow water).

## 9. Claims and honesty
- No lab imagery or numbers, and no "% removed" or certificates in images.
- No before/after health, skin or hair imagery. No dirty-filter or brown-water "proof" unless it's a real photo of a real used MEYLI filter, approved by all three experts, placed low on the page, never in the hero.
- No fake reviews, customer photos or UGC. Never generate "customer" images.
- Comparison visuals contain no prices or numbers. HTML carries them, from the owner.

## 10. Typography and logo
- **Images contain no text.** Headlines, prices and badges are HTML (RTL, Heebo), so they stay editable, translatable and sharp.
- The MEYLİ logo appears **only** as the physical mark on the handle (per LOGO-SPEC: small, above the knurled grip, light on black / dark on white), composited from the official SVG, never AI-drawn. Exception: the OG image may carry the wordmark as a layout element.
- AI-generated text, letters or fake logos anywhere in the frame = automatic reject.

## 11. Technical delivery
- Masters: PNG/TIFF in `03-generated` → approved to `04-approved` → logo-composited to `05-branded`. Site exports: WebP q80-85, sRGB, long edge ≤ 2400 (heroes ≤ 3200), target ≤ 200 KB (hero ≤ 250 KB).
- Naming: `<subject>-<color>-<ratio>.webp`, matching current names so swaps don't need code changes (e.g. `hand-stream-black-wide.webp`).
- Each master is delivered with its crops (wide, 3:2, 4:3, 1:1, 4:5, 2:3, 9:16 as the slot needs). Check every crop in the live layout at 1440 and 390 before approval.
- Colour-switch pairs (black/white) must be pixel-aligned: same camera, position and scale.

## 12. Phase-2 approval checklist (all 3 experts, each image)
1. Product truth: shape, colour, filter, mount and box contents are correct (Expert 2 leads).
2. Logo per LOGO-SPEC, real SVG, sharp (Expert 2).
3. Looks like the same shoot as the approved hero: light, stone, grade (Expert 1).
4. Sells the promise; no problem/fear imagery in hero or lifestyle (Expert 1).
5. Text zone clear; works in the 1440 and 390 crops (Expert 1).
6. No AI tells at 200%: hands, water blobs, warped edges, repeated props, gibberish text (all).
7. No claims, numbers, fake reviews or competitor brands (all).
8. File specs, naming and weight (Expert 3).
