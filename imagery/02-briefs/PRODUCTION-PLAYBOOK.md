# MEYLI imagery: production playbook (Expert 3, Producer / AI image lead)

Status: phase 1, written 2026-12-03. Section 6 is mapped to Expert 1's `SHOT-LIST.md` (M1–M9 / S01–S21) and `STYLE-GUIDE.md`. Still pending from Expert 2: `PRODUCT-TRUTH.md`, `LOGO-SPEC.md` and the `05-branded` masters. When they land, the product sentence (§3b) is updated to match PRODUCT-TRUTH word-for-word and then frozen.

Tool: Creative Claw MCP. Everything below comes from live `find_workflows` -> `get_workflow("product-photoshoot")`, `get_model_params` and `estimate_generation` calls made today. None of it is from memory.

---

## 1. Model choice

**Production model: `image/nano-banana-2` (Nano Banana 2) at 2K, one image per call.**

Why:
1. **Fidelity proven on our product.** test-01 (section 8) kept the hollow oval, the white nozzle ring with its rows of holes, the grey rings, the dimpled grip and the black threaded connector, in a 3/4 view it was never shown. Those are exactly the details the old Runway / Nano Banana Pro set got wrong: it made a glowing LED ring with water pouring out of the hole, a navy body and a chrome connector.
2. **Creative Claw's own product-photoshoot workflow is written for it.** The product photo goes in `image_url` as Image 1, more references in `extras.image_urls`. Up to 14 references are allowed, with "practical specialization" up to 10 object references.
3. **Flat price.** 12 credits at 1K or at 2K, 24 at 4K. 2K costs the same as 1K, so never generate at 1K.
4. Strong at targeted edits of an existing result, which is our fix path.

**Escalation model: `image/gpt-image-2.6-sunburst`, quality `high`.** Creative Claw calls it "our highest-quality choice", strong at product detail and exact text. Use it only when NB2 fails the same slot twice, or for a layout/position fix (moving or rescaling an element), which NB2 tends to ignore. It is billed by tokens: about 11 credits at 1024px with high quality, **about 18 at 1648x2048 with 3 references**. It is also the only model with a real `mask_url` for regional edits.

**Cheap preview/A-B model (optional): `image/seedream-5.5`.** 4 credits at 1K, 7 at 2K, up to 10 references, native transparent PNG. Untested on our product. I'd spend one 7-credit A/B on it only if the owner wants to stretch budget. If it matches NB2 fidelity, the cost per final drops about 40%.

**Not used:** `nano-banana-pro` (30 credits at 2K, which is what the old Runway attempt used, and it failed fidelity anyway), `nano-banana-lite` (1K only, 5 credits, too soft for heroes), and all FLUX/Recraft models (generate-only or illustration).

### Cost table (live estimates, 2026-12-03)
| Option | Credits / image | Use |
|---|---|---|
| NB2 1K or 2K | **12** | all finals and fixes |
| NB2 4K | 24 | not needed (site max width is 1600px) |
| Seedream 5.5 1K / 1.5K / 2K | 4 / ? / 7 | optional cheap preview or A-B |
| GPT Image 2.6 Sunburst low / medium / high (1024px) | ~4 / ~7 / ~11 | high = escalation |
| GPT Image 2.6 Sunburst high, 1648x2048, 3 refs | ~18 | escalation at full size |
| GPT Image 2.6 Flare (high) | ~9 | not planned |
| Nano Banana Pro 2K | 30 | no |
| Upscale `upscale/recraft-crisp` | 2 | only if a source must exceed 2K. Source must be ≤ 4,194,304 px, so an NB2 2K 4:5 frame (1856x2304 = 4.28 MP) **must be downscaled ~1% locally first** |
| Upscale `upscale/aura-sr` (4x) | 8 | no |
| Upscale `upscale/clarity` | ~80 | never |
| Background removal `background-removal/bria-rmbg-3` | small fixed price (not covered by estimate_generation; check `manage_account` after first use) | product cutouts if Expert 2 can't do them locally. `birefnet` is cheaper |

**Drafts vs finals.** NB2 has no cheaper draft tier: 1K costs the same 12 as 2K. So:
- The "draft" is the **2K render itself**. The panel reviews it, and if approved it ships as-is (1856x2304 at 4:5 is already above the site's 1600px max).
- **Composition is drafted for free before any credit is spent.** I write the prompt plus a layout sketch (ratio, crop-safe zones, where text sits) in the slot's brief, and the panel approves the words. Expert 1's shot list and the crop rules do this job.
- Upscaling is **not needed** for the website. Keep 2 credits (recraft-crisp) per image in reserve only for print or very wide heroes.

---

## 2. What comes from AI and what comes from compositing

| Element | Source | Why |
|---|---|---|
| Scene, light, surfaces, hands, water, mood | AI (NB2) | that's what AI is for |
| Product geometry, materials, colour | AI, locked by the real reference, then QA'd | test-01 shows NB2 holds this |
| **Wordmark / logo "MEYLĪ"** | **Composited from Expert 2's master (0 credits)** | the model gets the spelling right but letter weights and the macron wobble. A logo must be exact |
| On-image copy, badges, Hebrew text | **Never in the AI image.** Site HTML/CSS, or a local composite | workflow rule plus brand honesty. Generated Hebrew is unreliable |
| Packshot on white / product-card image | Expert 2's real-photo master (composite), not AI | the most-zoomed image must be the real product |

Prompt rule that follows from this (updated after reading STYLE-GUIDE §10: "AI-generated text, letters or fake logos anywhere in the frame = automatic reject"): **the AI renders the handle plain, with no wordmark.** The prompt explicitly says to leave the wordmark from Image 1 out. Then the official mark (`05-branded/tools/MEYLI-07C-Black.svg`: "MEYLI" in a high-contrast serif with a small downward **wedge accent above the final I**, not a dot and not a macron) is composited by Expert 2's `make_masters.py` / `brand_logo.py` at the LOGO-SPEC position (small, above the knurled grip, light on black / dark on white), warped to the handle's angle. A blank handle is also cleaner to composite onto than painting out an AI wordmark. test-01 asked for the wordmark and got near-correct letters with wobbly weights and the wrong accent, which confirms the rule.

---

## 3. Per-image pipeline

```
0. Brief      slot ID, ratio, crop-safe zones, use on site, shot description (from SHOT-LIST), honesty notes
1. Refs       pick reference set (3a); confirm URLs are uploaded Creative Claw assets
2. Prompt     fill the template (3b); save as prompt.md in the slot folder BEFORE generating
3. Generate   NB2, 2K, num_images 1, the slot's aspect ratio, output_format jpeg (png only if a cutout follows)
4. Self-QA    Expert 3 runs the QA checklist (section 7) at 100% + 200% crops vs the reference
              fail on product -> one targeted fix (3c) or one regeneration with the failed rule first; never both
5. Composite  real wordmark from 05-branded (Expert 2), seam/colour retouch, grade to the set LUT (local, 0 credits)
6. Panel      Expert 1 (art/style) + Expert 2 (product truth/logo) + Expert 3 (tech QA) -> all 3 approve
7. Ship       move to 04-approved/<slot>/, export WebP at site sizes, update sidecar status
```

**Folder and file rules.** `03-generated/<slot-id>/<slot-id>_v<n>_<model>_<res>.jpg`, next to a `.md` sidecar with: prompt (verbatim), model, settings, every reference (local path + CC asset URL + role), job ID, asset ID, output URL, credits, QA result, panel verdict. Download every output right away with `curl -o` from the CDN URL. Never rely on the CC library alone.

### 3a. Reference set per image (in this order; Image numbers matter)
| Image N | What | Required? |
|---|---|---|
| Image 1 (`image_url`) | **Real packshot**, front view, matching colour variant (from `01-source-assets`, or `00-brand-reference/meyli-black-logo-reference.jpg`) | always |
| Image 2 | **Branded master** from `05-branded` (exact logo placement), or a second real angle (side or back of the head), so the model doesn't have to invent the back shell | when it exists |
| Image 3 | **Style reference**: the first approved hero of the set (after it exists), or a style plate from STYLE-GUIDE. **Style only**, with an explicit "do not copy objects, people, text or layout from Image 3" | from slot 2 on |
| Image 4 | Filter cartridge photo (only for shots showing the filter) | slot-specific |

**Update (05-branded landed at the end of phase 1):** the best Image 1 for black is now **`05-branded/base_owner-real-black_logo-removed.png`**. It is the owner's *real* photo with the logo already removed, which fits the plain-handle rule exactly. Use `05-branded/master-black.png` only as a placement reference for the composite step, never as an AI input (it carries the logo). White: `05-branded/master-white.png` / `master-white-3q.png` (3/4 angle, useful as Image 2), with the logo removed first if possible. The real photo shows what the old reference hid: the ring face reads **warm champagne/cream** in warm light, the seam is a **narrow dark collar** (not silver), and the grip dimples are fairly large. The product sentence will be aligned to PRODUCT-TRUTH on these points before slot 1.

Keep it to **3 or 4 references max**. More is not better (NB2 guide), and an extra photo of a *different-looking* product (e.g. the white unit for a black shot) confuses identity. **Never** use a competitor frame (`shopify_research/site_image_refs`) as a reference image. Competitor frames are for the art director's eyes only.

**Uploading a local reference (free):** `get_upload_url` -> `curl --fail-with-body -X PUT -H "Content-Type: image/jpeg" -T <file> "<uploadUrl>"` -> `confirm_upload` -> use the returned `cdn.creativeclaw.co` URL. Upload each reference **once** and record its URL in `02-briefs/refs/REF-URLS.md` for reuse.

### 3b. Prompt template (NB2: natural sentences, roles first)
```
[PURPOSE] Premium ecommerce <lifestyle | hero | detail> photograph for a bathroom brand website, <slot use>.
[REFERENCES] Image 1 is the real product: {PRODUCT SENTENCE}. Image 2 is <role>. Image 3 is lighting, colour and mood reference only; do not copy its objects, people, text or layout.
[SCENE] <where, surfaces, props (max 2), what the product is doing>.
[COMPOSITION] <shot size, camera height/angle, lens feel, product position, negative space for copy, crop-safe zone>.
[LIGHT] <direction, quality, time of day>.
[LOCKS] Exactly one product. Keep its shape, proportions, hollow open centre, white nozzle ring with its small holes, grey rings, matte <black|white> finish, slim handle, dimpled grip and threaded connector exactly as in Image 1. The handle stays plain matte with no lettering. No text, letters, logos or watermarks anywhere in the image, and no other products.
[LOOK] Shared look: {SET LOOK LINE}.
```

**{PRODUCT SENTENCE}** (used in test-01, worked; Expert 2's PRODUCT-TRUTH may refine it, and then it is frozen for the whole set):
> the filtered handheld shower head in matte black. Its head is a hollow oval that is open straight through the middle like a ring; the front face is a flat white nozzle ring dotted with rows of small spray holes, framed by a thin light-grey inner ring around the open centre and a thin dark bezel outside; a straight, slim cylindrical matte black handle with a thin hairline seam about two thirds of the way down, below it a grip section covered in small round dimples, and a short black threaded connector at the bottom. The handle is plain, with no printed text or logo (leave out the small wordmark seen in Image 1). About 28 cm long. No chrome parts, no hose, no buttons, no lights.

(Changes from test-01: the wordmark is removed, see §2. "Thin silver seam line" becomes "thin hairline seam", because test-01 drew it as a wide bright band. "Slim" handle, because STYLE-GUIDE F3 flags short, thick AI handles. The length is an estimate until PRODUCT-TRUTH. Note: the owner's real photo `truth-crops/owner-real-black_head-front.jpg` shows the ring face reading warm off-white/cream under warm light. PRODUCT-TRUTH decides whether the sentence says "white" or "warm off-white".)

**{SET LOOK LINE}** (from STYLE-GUIDE §1–5; world B): `A quiet Israeli morning in a warm stone bathroom: low warm sun from one side through a frosted window, honed sand-travertine and warm-paper tones, warm never-blue whites, deep neutral matte black, low saturation, fine grain, calm and premium.`
World A (studio) is composited from real photos and needs no prompt. Banned props from STYLE-GUIDE §8 (olive branch, copper bowl, towels, candles, plants as subject, branded bottles) go in the brief, not the prompt. NB2 follows positive phrasing better ("one plain ceramic dish") than negative lists.

**benchmark-style studio shot** (from `refs/benchmark-00-contact-sheet.jpg`: product standing upright, centred, on a warm off-white seamless with a soft mirror reflection below, no props). This is the easiest and safest AI slot. Scene text:
> The shower head stands perfectly upright and level, centred, on a smooth glossy warm off-white surface that shows a soft, fading mirror reflection of it, in front of a seamless warm off-white backdrop (#EEEBE6-like). Even, soft, shadowless studio light, very slight top-light gradient. No props.
Expert 1's STYLE-GUIDE decides whether studio or lifestyle leads. Either way the template is the same.

**Water-stream shots (highest risk).** The old set showed water falling out of the hollow centre, which is physically wrong. Always add:
> Water comes only from the small holes in the white nozzle ring, as many fine parallel jets forming an oval curtain; the open centre of the ring stays empty, with no water coming from it.

Honesty: AI water is illustrative. If the shot list wants a "real performance" proof, the panel should prefer a real stream frame, if one exists without the old wordmark.

**Hands:** "one adult hand, five fingers, natural skin, short natural nails, no jewellery". Fingers wrap the handle below the wordmark so the logo stays visible.

**Banned in prompts and scenes** (carried over from the old project's honesty rules): no towels (competitor signature), no before/after, no dirty-filter "proof", no lab, no burned-in claims/text, no competitor-style beige head, no chrome.

### 3c. Fixing a wrong detail: edit, don't regenerate
If the scene is good and one product detail is wrong, **edit the result** instead of re-rolling the whole image:
- **Free first (0 credits):** wordmark, seam colour, small colour cast, a stray object or crop. Fix these locally by compositing (Expert 2's master) or retouching. Always try this first.
- **NB2 targeted edit (12 credits):** `image_url` = the generated image (Image 1), `extras.image_urls` = [real packshot (Image 2), optional close-up crop of the correct detail (Image 3)], same aspect ratio, 2K. Prompt shape:
  ```
  Keep the scene, camera, composition, lighting, surfaces, hands and every other element of Image 1 unchanged.
  Change only <the head of the shower head / the grip section / ...>: make it match Image 2 exactly — <specific defect fix, e.g. "the top of the head shell is deeper and rounder, as in Image 2">.
  Do not add new objects or text.
  ```
  Then **composite only the fixed region back into the original locally**. Per the NB2 guide, text instructions don't guarantee untouched pixels elsewhere.
- **Position/scale change** (move the product, make room for copy): NB2 tends to return the layout unchanged, so use Sunburst (~11–18 credits) with target positions as % of the canvas, or just crop locally if there's room.
- **Regenerate** only when the scene itself is wrong (bad composition, wrong mood), and put the failed rule as the first line of the new prompt.

### 3d. Keeping one look across the set
1. One frozen product sentence and one frozen look line, pasted unchanged into every prompt.
2. Generate the **anchor hero first**. Once approved, it becomes Image 3 (style only) for every later slot.
3. Same light direction across the set (key light from the left unless the shot list says otherwise), same surface family (travertine / warm stone), same lens vocabulary (85 mm for product, 50 mm for lifestyle).
4. Final grade locally: one shared curve/LUT plus the same light grain for every approved image, so small model-to-model colour differences disappear.
5. Black and white variants: each one gets **its own real packshot** as Image 1. Never recolour one into the other.

---

## 4. Ratios and sizes
NB2 ratios: auto, 21:9, 16:9, 3:2, 4:3, 5:4, 1:1, 4:5, 3:4, 2:3, 9:16, 4:1, 1:4, 8:1, 1:8. 2K at 4:5 = **1856x2304** (measured on test-01). 2K at 16:9 should be about 2752x1536 (verify on the first wide render). Seedream 5.5 has no 4:5 or 5:4.
- SHOT-LIST rule: **generate wide (3:2 or 16:9) and crop every slot from it.** Never generate one image per slot.
- **Hero masters need ≥ 3200 px wide** (S02 3200x1400, S14 3200x1000, S17 3200x1300), but NB2 2K is ~2752 wide. Path: downscale ~1% locally to ≤ 4,194,304 px (e.g. 2736x1528), upload, run `upscale/recraft-crisp` (**2 credits**), and you get a ≥ 3200 master. NB2 4K (24 credits) is the fallback only if crisp softens the jets.
- **S02 mobile (1290x2400, 1:1.9)** from the same 16:9 render: a centre strip of ~808x1536 must contain the hand + head + spray in its top 55%. So compose with the product at the boundary of the left 55% and centre third (Expert 1's brief) and check the strip before approval. If the strip fails, one NB2 **reframe edit** of the approved hero (Image 1 = the hero, `aspect_ratio 9:16`, "extend the same scene vertically; keep the product, hand, water, light identical") costs 12. It is budgeted as conditional.
- Portrait/gallery slots (S04, S08): generate 4:5 at 2K (1856x2304 gives a 1856 square crop). The 2048 square minimum then needs crisp (2 credits), or the panel accepts 1856.

---

## 5. Budget rules
- Balance after test-01: **88 credits**. Every call is `num_images: 1`. No "pick the best of 4".
- **Max attempts per slot: 1 generation + 1 paid fix** (an NB2 edit, or one regeneration). A second failure goes back to the panel with the image and the reason. Escalating to Sunburst needs team-lead approval.
- No extra takes, alternatives or "just to see" generations. Every paid call is pre-approved in the slot brief.
- Before every call: `estimate_generation` if the model or settings differ from the NB2 2K default. After each call, log the credits from the result in the sidecar and in `03-generated/CREDIT-LOG.md`.
- A lost or timed-out response is **not** a failure: `check_job` first, and never resubmit blindly.
- Stop and report when the balance drops below 12 (one NB2 image).

## 6. First-100-credit plan, mapped to SHOT-LIST.md (12 spent on test-01; 88 left)
SHOT-LIST §6 already moves about 60% of slots to zero credits: M1, M2, M3, M8 cutouts, S10-box, S13, S15, S16, S20 are real photos or composites by Expert 2. Credits go only to the masters that must be generated, ordered by sales impact. The first one (M4) is the style anchor for the rest.

**New saving:** frames with **no product in them** (M9 left panel, the learn water macro, an empty stone set for M8) don't need product fidelity. They go to `image/seedream-5.5` 2K at **7 credits** instead of 12, then get graded to the anchor.

| Order | Master / slot | Model, ratio | Refs (Image 1 / 2 / 3) | Credits | Cumulative |
|---|---|---|---|---|---|
| done | test-01 (fidelity test; possible S21/S17-pillar candidate after retouch) | NB2 2K 4:5 | ref packshot | 12 | 12 |
| 1 | **M4 hero**: hand + backlit stream, black, morning stone bathroom, product in left 55%, calm right side (S02, S12-right, S14-FAQ, S17, S18, S04-black crop) | NB2 2K 16:9 | black packshot / owner-real ring close-up (`truth-crops/owner-real-black_head-front.jpg`) / – | 12 | 24 |
| 1b | M4 upscale to ≥ 3200 | recraft-crisp | – | 2 | 26 |
| 2 | **M7 black installed**: head on its adhesive holder on warm tile, water on (S08-2, PDP gallery #4 black, S10) | NB2 2K 3:2 | black packshot / adhesive-holder photo (if Expert 2 has one) / M4 style-only | 12 | 38 |
| 3 | **M7 white wide**: white head on adhesive holder, water running, steam (S14 collection/quiz band, S10-2, S18 band, PDP gallery #4 white) | NB2 2K 16:9 | **white** packshot / holder / M4 style-only | 12 | 50 |
| 3b | M7 white upscale | recraft-crisp | – | 2 | 52 |
| 4 | **M4 white**: stream in hand, white head, stone a shade darker (S04 white gallery frame 2; the white gallery needs ≥ 5 frames) | NB2 2K 4:5 | white packshot / – / M4 style-only | 12 | 64 |
| 5 | **S08 step 1**: two hands screwing the head onto a silver hose (fixes F8) | NB2 2K 4:5 | black packshot / `owner-real-black_grip-thread.jpg` / M4 style-only | 12 | 76 |
| reserve | **One paid fix** (NB2 targeted edit or one regeneration, whichever slot fails QA first; most likely M4's water or hand) | NB2 | – | 12 | 88 |

**Total 88 → balance 0.** If no fix is needed, the 12-credit reserve buys **M9 left panel (7)** plus a Seedream **M8 empty stone set (7)** minus 2. Or it buys the conditional S02 mobile reframe (12).

**Needs the next top-up (in order):** M5 promise/model A/B (12), S02 mobile reframe if the crop fails (12), M9 left panel (Seedream 7), learn water macro (Seedream 7), M8 empty stone plate (Seedream 7), M6 filter-in-handle and S21 ring macro **only if** no real photo can be taken (12 each). The owner's phone photo is strongly preferred for both, because generated macros drift on the nozzle pattern (SHOT-LIST S21).

Notes:
- M6/S07 "filter in the handle": a real photo is preferred. `01-source-assets/videos/white-filter-change-real.mp4` exists, so Expert 2 can pull frames for free with `extract_frames` or ffmpeg before anyone spends credits.
- Black and white pairs that must be pixel-aligned (S03, S13) are composites (zero credits). Never try to get alignment from two generations.
- No faces. M5 uses back/shoulders only, per STYLE-GUIDE §7.

---

## 7. QA checklist (Expert 3 runs this before anything reaches the panel)
Inspect at 100% and with 200% crops of the head, the wordmark and the grip, side by side with Image 1.

**Product truth (any failure = reject)**
- [ ] One product, exactly. No duplicate heads, no ghost second handle
- [ ] Hollow oval head, open all the way through (the background is visible through the centre)
- [ ] White nozzle ring with visible rows of small holes. Not a glowing/LED ring, not a solid white plate
- [ ] Thin light-grey inner ring, thin dark outer bezel
- [ ] Matte black (or matte white) body. No navy/blue cast, no gloss, no chrome anywhere (connector included)
- [ ] Handle is straight and cylindrical; proportion is head height ≈ 0.4 of total length (allow for foreshortening)
- [ ] Hairline seam, then the dimpled grip section with round dimples (not lines or ribs)
- [ ] Short black threaded connector at the base, no hose unless the brief asks for one
- [ ] Back of the head: the shell is deeper and rounded at the top (where visible)
- [ ] Handle is plain: no AI letters or marks at all (the real MEYLI wedge-accent mark is composited afterwards at the LOGO-SPEC position). Any AI lettering that can't be cleanly retouched = reject
- [ ] Water (if present) comes **only** from the nozzle-ring holes, as fine parallel jets, and the open centre stays dry

**Image quality**
- [ ] No text, logo or watermark anywhere except the product's wordmark
- [ ] Hands: 5 fingers, natural nails and skin, natural grip, wordmark not covered
- [ ] Contact shadow where the product touches a surface; light direction consistent with the scene
- [ ] No melted/smeared detail, no tiling, no warped straight lines (tiles, ledges)
- [ ] Crop-safe: product and copy-space survive every crop the slot needs (overlay the site crop frames)
- [ ] Ratio and pixel size are correct (NB2 2K)

**Set consistency and brand**
- [ ] Matches the look line and the anchor hero (light direction, palette, surface family, grain)
- [ ] Honesty: no towels, no before/after, no lab, no claims, no competitor-looking product
- [ ] Sidecar `.md` is complete (prompt, model, settings, refs, job ID, URL, credits, QA notes)

Only an image that passes every "product truth" box goes to the panel. The panel sees it next to Image 1 and the QA notes.

---

## 8. Test result (phase 1)
`imagery/03-generated/test-01/test-01_nb2_2k_ledge.jpg` (sidecar alongside). NB2, 2K, 4:5, one front reference, 12 credits.
**Product geometry PASS**: hollow head, nozzle ring holes, grey rings, matte black, dimpled grip and black connector all correct in an unseen 3/4 view. **Two minor issues:** the seam is drawn as a wide bright silver band (prompt fixed to "hairline"; retouchable for 0 credits), and the AI wordmark is legible but drifts: letter weights wobble, and it drew a macron where the official mark has a wedge accent. So the AI now renders the handle blank and the real SVG is composited. The back shell of the head is slightly simplified. Verdict: the NB2 + real-reference pipeline is viable. Logos are always composited.

## 9. Lessons from the previous attempt (shopify_research)
- **The old set (Runway, Nano Banana Pro 2K, ~120 credits for 6 images)** failed fidelity because its reference was an 800px supplier cutout with a **blown-out white face (no nozzle holes visible)**. The model then invented a glowing cream ring, sent water out of the hollow centre, tinted the body navy and made the connector chrome. Lesson: **garbage-in, garbage-out. Image 1 must be a sharp, evenly lit packshot where the nozzle holes and the grip dimples are visible.** The current MEYLI reference qualifies.
- The earlier site pipeline (`site_images_new/composite/compose_hero.py`) generated **empty scene plates** with AI and composited the real cutout in Python (rotate, edge-clean, colour-match, rim light, contact + cast shadow, grain). It is safe for product truth, but the results look pasted-on in close shots. Keep it as the **fallback** for any slot where NB2 fails product truth twice. A plate generation costs the same 12 credits.
- Old rules worth keeping: no AI water in the "proof" role, no towels, no burned-in text or logos, matte black and matte white only, never recolour white to black, never pass competitor frames as references.
- The old account's Creative Claw generation history is not reachable from this account, so nothing is reused from it.
