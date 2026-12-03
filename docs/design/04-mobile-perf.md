# 04 · Mobile UX & Performance audit (Phase A, audit only)

Audited live https://meyli.co.il on 3 Dec 2026, theme t/34. Flow: home → product → add to cart → Cartify drawer → collection → FAQ.
Viewports: 390×844 and 360×740 (iPhone UA, DPR 3, touch), plus a quick 768×1024 check.
Lab runs used Chrome with 4× CPU slowdown, 1.6 Mbps down, 150 ms RTT, and a cold cache. PageSpeed Insights (pagespeed.web.dev, Moto G Power, slow 4G) was run on the PDP. The PSI API had hit its daily quota, so the home page has no PSI result. No site code was edited.
Screenshots: `docs/design/shots/04/`.

---

## 1. Key metrics

| Page | LCP (lab) | LCP element | CLS | Long tasks at 4× CPU | JS transferred | Images | CSS (render-blocking files) | Page length |
|---|---|---|---|---|---|---|---|---|
| Home | **3.1 s** | hero `hand-stream-black-portrait.webp`, **205 KB**, 1213×1600 shown at 362×720 | 0 | 21 tasks / ~7.0 s over 50 ms (popup + FX fired at 12 s) | 735 KB (370 KB is the Shopify checkout prefetch, which starts after load) | 287 KB | 35 KB (6 files) | 5,121 px = **6.1 screens** |
| Product | **4.6 s** (PSI **4.3 s**) | gallery slide 1 `head-black-square.webp` | 0.0002 | 12 / ~2.1 s | 801 KB | **567 KB at load** (every gallery slide) | 43 KB (**8 files**) | 7,915 px = **9.4 screens** (10.7 at 360) |
| Collection | 2.5 s | `head-black-card.webp` (128 KB) | 0 | 15 / ~3.0 s | 867 KB | 292 KB | 30 KB (5 files) | 3.3 screens |
| FAQ | n/a | text | 0 | n/a | ~same shell | small | 5 files | 4.6 screens |

**PSI mobile, PDP:** Performance **80**, FCP 2.3 s, **LCP 4.3 s**, TBT 10 ms, CLS 0, SI 4.9 s, A11y 96, BP 100, SEO 100. There is no CrUX field data yet.
- "Improve image delivery" estimates **698 KiB** of savings. Every gallery image is 1200×1200 and is displayed at 289 px.
- LCP breakdown: TTFB 10 ms, **resource load delay 700 ms**, load 40 ms, **element render delay 1,590 ms**. The gallery is built by JS, so the LCP image is found late and painted late.
- Render-blocking requests: 8 CSS files, about 150 ms estimated savings.
- 14 non-composited animations (the `background-position-x` shimmer on `.ph` placeholders).

**TTFB** is good everywhere (160–640 ms). CLS is clean on every page. **The problem is bytes and late discovery, not layout shift.**

### Third-party / app cost (PDP, blocking each one and comparing)
| App / script | Size (gz / raw) | Measured effect |
|---|---|---|
| **BundleUp**: `bundleHandle.js` + `bundle-up-v1-bridge.js` + `BUFormDetection.js` + 2 CSS files | 39 KB / ~200 KB JS | Blocking it cut JS by 132 KB and long-task time by **~0.6 s** (4× CPU) |
| **Cartify**: `cartify-v2.js` + stub + CSS, loaded on **every** page | 32 KB JS + 12 KB CSS / 108 KB JS + 53 KB CSS raw | −98 KB JS. Main-thread time 106 ms for the stub (PSI). No measurable TBT gain beyond noise |
| **Sense RTL** `slideshow.js` | 0.5 KB | Patches Dawn's `SliderComponent`, which this theme does not have. **Dead code.** The app does nothing on this custom RTL theme |
| `canvas-confetti@1.9.3` from **cdn.jsdelivr.net** (on the PDP, injected by an app, not in our source) | 4 KB + one extra DNS/TLS connection | Loads on every PDP view even though confetti only plays after a purchase action |
| Shopify core: `/checkouts/internal/preloads.js` → `checkout-web/…6ec9a0fa.js` | **370 KB** | Prefetched after load on every page. Main-thread cost is low, but it uses mobile data. It is Shopify core, so no action |
| Shopify core: privacy-banner, perf-kit, webmcp, shop-js, wpm pixel | ~190 KB | Blocking them all cut JS to 105 KB and long-task time by ~0.4 s. These are not ours to remove |

---

## 2. Ranked fixes

Impact: H/M/L. Effort: S (under 1 h), M (half a day), L (more than a day). "Exact change" lists the file and edit. Items that touch `product.html` / `product.js` are flagged ⚠ because another agent is editing those files now. Hand those over; don't merge blindly.

### #1 Responsive images through Shopify's CDN `?width=` (H impact, S–M effort)
I verified that theme assets accept `?width=`. The CDN then serves AVIF or WebP:
- hero: 205 KB → **57 KB** at `width=750`
- `head-filter-stone-square.webp`: 116 KB → **65 KB** at `width=820`

Right now no `<img>` on the site has `srcset`.

**Change:**
- `site-he/assets/layout-util.js` → `phImg()`. Add the srcset and sizes after `src`:
  ```js
  const set = [400, 600, 900, 1200].map(w => `${esc(s)}?width=${w} ${w}w`).join(", ");
  return `<img class="ph__img" src="${esc(s)}?width=900" srcset="${set}" sizes="${opts.sizes || "(max-width: 767px) 80vw, 45vw"}" …>`;
  ```
  The runtime src has no `?v=`. If it ever does, use `&`.
- `scripts/build_theme.py`. In the same pass that rewrites `assets/img/`, give every static `<img src="assets/img/X.webp">` and `<source srcset=…>` a width-based srcset: `{{ 'X.webp' | asset_url }}&width=N`. `asset_url` already adds `?v=`, so append with `&`.
- Hero `<source media="(max-width: 989px)">`: `srcset` at 600/750/900/1080 widths with `sizes="100vw"`. Also update the matching `<link rel=preload … imagesrcset imagesizes>` in `index.html:18`. If you don't, the preload and the image become two separate downloads.
- Mobile-menu thumbnails (`head-black-square` / `filters-3-square`, 1200 px shown at 51 px, 80 KB on every page): `?width=160`.
- Review photos (720×960 shown at 230×307): `?width=480`.
- BundleUp offer thumbnails (`mlv-pack-nova-*.png`, 280 px shown at 56 px): re-upload them as 168 px WebP in BundleUp.

**Expected result:** about −500 to −700 KB on the PDP and about −150 KB on home. Home LCP should drop below 2.5 s.

### #2 ⚠ PDP LCP: the first gallery image is invisible to the preload scanner (H impact, S effort)
`product.html:43` renders `<div class="pdp-gallery__viewport" data-gallery-track>` empty, and `product-gallery.js` fills it later. That is why PSI shows 700 ms load delay and 1.59 s render delay.

**Change:** in the product template head, add:
```html
<link rel="preload" as="image" fetchpriority="high"
      href="{{ 'head-black-square.webp' | asset_url }}&width=900"
      imagesrcset="…&width=600 600w, …&width=900 900w" imagesizes="80vw">
```
Better still, server-render slide 1's `<img … loading="eager" fetchpriority="high">` inside the track and let JS hydrate it. **Target LCP is 2.5 s or less.** This also drops 2 of the 8 render-blocking CSS files (see #9).

### #3 ⚠ Gallery downloads all 8 slides at once (H impact, S effort)
The slides sit side by side in a horizontal scroller (`flex: 0 0 76%`), inside Chrome's lazy-load distance. So `loading="lazy"` has no effect: box-contents (158 KB), stream-closeup (116 KB), head-filter (114 KB) and the rest all load at start. That is 567 KB of images on first paint, and they compete with the LCP image.

**Change** in `product-gallery.js`:
- Render slides 3 and later with `data-src` / `data-srcset` and no `src`.
- Promote them to real attributes when the track first scrolls (`scroll` or `pointerdown`), or when the slide before them becomes visible (IntersectionObserver on the track root).
- Keep slides 1–2 real.

### #4 ⚠ The floating "לבחירת חבילה" pill covers the BundleUp cards (H impact, S effort)
- At 390 the pill sits at y=756–820, right on the first bundle card's radio and label (`390-product-atf.png`, `390-bundleup.png`, `360-bundleup-focus.png`).
- At 360 it hides the third card's price.
- It only hides while `[data-add-main]` is visible (`product.js` around line 450), so it stays up exactly when the user is choosing a bundle.

**Change:**
1. Observe the steps block (`.pdp-form` / `.bundle-offers`) too. Set `const inBuyBox = …isIntersecting` and use `show = !ctaVisible && !inBuyBox && !nearEnd`.
2. When it does show, make it a full-width bottom bar on phones, not a 201 px pill: `inset-inline: 12px; inset-block-end: max(12px, env(safe-area-inset-bottom))`. Then the price and the button sit in the thumb zone and nothing is half-covered.
3. Raise the chat button by the bar height when the bar is up. Today they are stacked bottom-left at y=706/756.

### #5 Visible placeholder `{{מספר וואטסאפ}}` on every page (H impact for trust, S effort)
It appears in the footer (`layout-footer.js:62`), the chat answer (`layout-chat.js:46`), the PDP trust list (`product.html:102`, `:299`), the FAQ contact card (`faq.html:139/142`, including a `wa.me/{{…}}` link), about, policies and track.

**Change:** put in the real number. Until then, remove the `<bdi>` and the link. A literal template token next to a checkout button undercuts a ₪349 purchase.

### #6 Popup is a full-screen interstitial on mobile, and its FX are heavy (H impact, M effort)
`popup.js` opens a 100%-height dialog after 12 s or at 50% scroll (`DELAY_MS = 12000`), with rain/confetti FX (`popup-fx.js`). On the cold home run it fired at 12 s and the page logged 21 long tasks (~7 s over budget at 4× CPU), against 9 tasks / ~1 s when it was suppressed. Google treats full-screen mobile interstitials on landing pages as intrusive, and on a PDP it interrupts the buy box.

**Change:**
1. On `max-width: 767px`, render the popup as a bottom sheet at most 45svh tall, with the close button 44×44 and inside thumb reach.
2. Never open it while `.pdp-form` / `.bundle-offers` or the Cartify drawer is in view (`is-locked` is already checked; add a buy-box check).
3. Mobile trigger: 2nd page view or 30 s, not 50% scroll.
4. Load `popup-fx.js` only after a signup succeeds. Today it is prefetched in `requestIdleCallback` at line 462. Respect `prefers-reduced-motion` and drop the 120 s "rain" on mobile.

### #7 Cartify drawer: small targets, English labels, broken upsell (M–H impact, S effort, in Cartify settings + custom CSS)
Screens: `390-cartify-drawer.png`, `360-cartify-drawer.png`. The drawer opens about 0.95 s after tapping add to cart. The checkout button is in the thumb zone, Esc closes the drawer, and focus moves into it. Those parts are good.

Problems:
- Tap targets: close ✕ **22×33**, qty −/+ **35×35**, remove **23×30**, upsell "+" **30×30**.
- aria-labels are English ("Close cart", "Decrease quantity", "Remove item", "Add …").
- The upsell thumbnail ("פילטרים נוספים לראש המקלחת") is an **empty grey box**.
- Prices read "₪ 349.00" in the drawer but "₪349" everywhere else.
- The product title wraps to 2 lines at 360.
- Payment row shows AMEX/PayPal/MC/VISA. Add Bit / Apple Pay / Google Pay if they are enabled, since those matter in Israel.

**Change:**
- Cartify custom CSS:
  ```css
  .cartify-drawer button, .cartify-drawer a { min-width: 44px; min-height: 44px; }
  ```
  Or target its close, qty and remove selectors specifically.
- In Cartify's language settings, set the Hebrew labels.
- Assign a featured image to the filters product.
- Set the money format to no decimals.

### #8 ⚠ PDP above the fold has no image focus and no buy control (M–H impact, M effort)
At 390×844 the first screen shows:
- announce + header (92 px)
- title, subtitle, price and a 2-line description (y=108–300)
- a gallery slide **272 px wide** that starts at y=300, with the next slide peeking

Color is at about y=600, the bundle choice at y=750+, and **add to cart at y=1457** (1.7 screens down). Home works well by contrast: the hero CTA sits at y≈713–760, which is good thumb reach.

**Change:** on mobile, order the PDP as gallery first, then title/price, then steps.
- Make the gallery slide 88–92% wide and square, so the product fills the screen.
- Shorten or move the description paragraph below the steps.
- Then add to cart sits about 1 screen down, and #4's bar covers the gap.
- Pass this to the agent who owns product.html.

### #9 Render-blocking CSS: 6–8 separate files per page (M impact, S effort)
The PDP loads `tokens`, `base`, `product`, `product-sections`, `reviews`, `cutoff`, the Shopify `accelerated-checkout-backwards-compat` file and `layout`. Each is 1–6 KB. On slow 4G each costs a round trip (490–650 ms each per PSI).

**Change** in `build_theme.py`:
- Concatenate per template: `tokens + base + layout` → `core.css`, plus one page file, e.g. `product.css` with product-sections, reviews and cutoff merged in.
- Or inline `tokens.css` (1.3 KB) in `<head>`.
- `reviews.css` sits below the fold on home. Load it with `media="print" onload="this.media='all'"`.
- Preload the Hebrew Heebo subset, because the H1 is Hebrew:
  ```html
  <link rel="preload" as="font" type="font/woff2" crossorigin href="{{ 'heebo-hebrew-wght-normal.woff2' | asset_url }}">
  ```

### #10 Third-party trimming (M impact, S effort)
1. **Turn off the Sense RTL app embed** (or uninstall the app). Its only script patches a component this theme doesn't have.
2. Find which app injects `cdn.jsdelivr.net/npm/canvas-confetti` on the PDP (likely Cartify's gift/celebration or BundleUp's success effect) and turn that effect off. Our own `popup-fx.js` already draws confetti.
3. Cartify loads on every page, including FAQ and policies. Its stub runs for 106 ms. Leave it for now; it is needed for the drawer site-wide. Re-check after the next Cartify update.
4. BundleUp costs about 0.6 s of main thread at 4× CPU. Accept it only if the bundle UI earns that in conversion; the theme already has its own `qty` radios (hidden, 0×0).

### #11 Small text and small tap targets (M impact, S effort)
**Text below 13 px:**
- BundleUp "חוסכים ₪99/₪198" badges: **11 px**
- step numbers (`.pdp-step__num`): 11 px
- `.pdp-circ`: 10 px
- `.pdp-qcard__sub` / `__per`: 12 px
- collection `.tier__for` / `.tier__save`: **11 px**
- collection filter buttons "3 פילטרים - ₪149": 12 px
- FAQ contact note: 11 px
- hero / offer trust lines: 12 px

**Targets below 44 px:**
- review carousel dots: **24×24** ×9 on home and PDP
- inline accordion links: 20–23 px tall
- "לכל השאלות": 98×32
- collection "לפרטים": **45×22**
- FAQ tabs: 38 px tall
- newsletter submit: 40 px
- consent checkbox: 18×18 (its label is 275×37, so it is still tappable)
- header logo: 85×35
- footer links: 36 px tall
- policy link in the guarantee: 89×19

**Change:**
- Set a 13 px floor for meta/badge text (`--fs-xs: .8125rem`).
- Collection tier text and BundleUp badges: 12.5–13 px.
- `.mrv__dot`: give it a 44×44 hit area with a padding wrapper, keeping the visual dot at 8 px.
- `.tabs__btn`: `min-block-size: 44px`.
- `.footer a`: `min-block-size: 44px; display: inline-flex; align-items: center`.
- Inline links: `padding-block: 10px; margin-block: -10px`.

### #12 Sticky chrome takes 11–18% of the screen (M impact, S effort)
- Announce (36) + header (56) = **92 px sticky**. That is 11% of 844 and **12.4% of 740**.
- FAQ adds the sticky `.faq-nav` (38): **130 px**.
- The announce bar is an infinite marquee (`ann-run 32s`) that never stops repainting.

**Change:**
- On `max-width: 767px`, make `.announce` non-sticky so it scrolls away, and shrink the header to 48 px when `.is-scrolled`.
- Pause the marquee once it has scrolled out of view (IntersectionObserver → `.is-paused`).

### #13 BundleUp widget polish (M impact, S effort, BundleUp settings/CSS)
- The selected first card shows an orphan "**צבע**" label with nothing next to it. Its color picker is off because color lives in step 1. Hide it with `.bundle-offer-card .variant-label{display:none}` or turn it off in BundleUp.
- Its prices read "₪ 349" with a space; the theme uses "₪349".
- The offer radios are 0×0, so keyboard focus has **no visible ring**. Add:
  ```css
  .bundle-offer-card:has(input:focus-visible) { outline: 2px solid var(--c-ink); outline-offset: 2px; }
  ```
- At 360, after tapping a card, the page was once seen shifted 26 px with the sticky bar detached (`360-bundleup-focus.png`). Likely scroll-into-view of the hidden radio. Verify, then give the input `position: absolute` inside the card.
- RTL direction, card widths (358/328 px) and overflow are correct, and nothing overflowed sideways.

### #14 Cookie banner covers about 60% of the first screen (M impact, S effort)
Shopify's privacy banner opens as a tall card with 3 stacked buttons over the gallery (seen on the PDP cold load).

**Change:** Shopify admin → Customer privacy → Banner → position **bottom, compact** ("Bar"). Keep accept and decline on one row.

### #15 Long pages (L–M impact, M effort)
- PDP: 9.4 screens at 390 and 10.7 at 360. Home: 6.1 screens.
- At 360×740, the PDP review block starts at about 5 screens.
- Suggestion for the product owner: collapse "מה קורה בתוך הידית" (1,000+ px of a 3-item list with large gaps at 390), and fold the comparison table into an accordion.

---

## 3. What held up
- **No horizontal overflow** on any page at 360, 390 or 768. `body { overflow-x: clip }`, and the only off-screen nodes are the intentional announce marquee track and the FAQ tab scroller.
- **CLS ≈ 0** everywhere. Images carry width/height, and the hero has a `<link rel=preload>` with `fetchpriority=high`.
- Form inputs are 16 px, so iOS doesn't zoom on focus.
- Header icon buttons are 44×44, the chat button is 48×48, and the main CTAs are 44–56 px tall and full width.
- Safe-area insets are used on the mobile menu, chat, popup and PDP float.
- `dir=rtl` is correct in the theme, BundleUp and Cartify.
- The Cartify drawer locks scroll, moves focus inside, and closes on Esc.
- Keyboard focus rings (1.6 px outline) show on theme controls and accordions.
- 768 renders a clean single column with no overflow (the float is visible there too, so the same fix as #4 applies).

## 4. Screenshots (`docs/design/shots/04/`)
- `390-home-atf/mid/full.png`: hero CTA in thumb reach; no sticky CTA on home after the hero.
- `390-product-atf.png`, `360-product-atf.png`: float pill over the BundleUp card; buy controls below the fold.
- `390-product-mid.png`: pill over content; 3-step list with large gaps.
- `390-bundleup.png`, `360-bundleup.png`, `*-bundleup-focus.png`: BundleUp cards, orphan "צבע", pill overlap, 26 px shift.
- `390-cartify-drawer.png`, `360-cartify-drawer.png`: drawer, empty upsell thumbnail, small controls.
- `390-collection-*.png`, `390-faq-*.png`: collection and FAQ (three sticky bars).
- `768-home/product/collection-atf.png`: tablet check.
- `psi-product-mobile.png`: PageSpeed Insights PDP result.

Test cart cleared after each run (`/cart/clear.js`, item_count 0).
