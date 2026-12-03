# Shopify integration: real cart, Cartify, BundleUp, Vouch (2026-12-03)

The site is LIVE as theme "MEYLI v1" (#169523118245) on fpevad-a6.myshopify.com (malinvo.com).
Goal: real products, real cart and checkout, with the store's existing apps. The static site in site-he/ must
keep working locally (no Shopify): every Shopify behavior is behind `window.Shopify` / a `SHOPIFY` flag with
the current demo behavior as the fallback.

## Store data (created/updated by the lead, owner-approved)
| Item | Product handle | Product ID | Variant IDs | Price |
|---|---|---|---|---|
| ראש המקלחת המסנן | shower-head | 10904722702501 | שחור מט 51241994158245 · לבן מט 51241994387621 | ₪349 |
| ערכת 3 פילטרים | filters-3 | 10936560287909 | 51363569205413 | ₪149 |
| תוספת ערכת שנה - 3 פילטרים (UNLISTED) | year-pack-addon | 10943374885029 | 51390781522085 | ₪100 per head |
Old URLs (/products/malinvo-nova, /products/malinvo-nova-spare-filter) redirect automatically.

## Pricing logic in the real cart
- Heads: qty N of the head variant (color). BundleUp applies the bundle price at checkout: 2 = ₪599, 3 = ₪849.
- Year pack: add the add-on variant with quantity N (= heads). ₪100 × N gives 449 / 799 / 1,149 together with BundleUp.
- Filter kit: its own variant, ₪149.

## Apps
- **Cartify** (cart drawer): app embed `shopify://apps/cartify/blocks/cart_v2/4c314cb2-c950-45ff-87e2-69eaa9d12b58`,
  settings {trigger_selector, hide_selector}. In Shopify mode our own cart drawer is NOT used: the cart icon gets the selector
  Cartify listens to (`[data-open-cart]`), and add to cart uses `fetch('/cart/add.js', {items})`; Cartify reacts to cart
  changes. After adding, open Cartify (dispatch a click on the cart trigger if Cartify doesn't open by itself). Cart count from `/cart.js`.
- **BundleUp** (quantity bundles): app embed `shopify://apps/bundleup/blocks/offers/5f0f0541-2e31-4959-b7a9-b27994885fe8`.
  It renders its widget (`#bundle-up`, cards `.bundle-offer-card`, radios `.bu-offer-radio`) inside/next to a real product form
  `<form action="/cart/add" ...><input name="id" value="{variant}"></form>`. In Shopify mode, the PDP step ② shows the BundleUp widget,
  styled to match our selector cards (the benchmark brand look; reference CSS: old theme sections/malinvo-product.liquid lines ~159-200).
  Our own 1/2/3 cards stay as the fallback when BundleUp isn't on the page. Step ③ (year pack) reads the selected quantity
  from BundleUp's checked radio.
- **Vouch** (reviews): app block `shopify://apps/vouch/blocks/review-widget/019c19f2-9a2e-7832-a209-16355608caa1`
  settings {"star_color":"#ffc043","primary_color":"#000000"} → we use primary #1d1d1f. App blocks render only inside a section,
  so the product template is JSON with a section `meyli-reviews` (schema allows @app blocks). The layout prints
  `{{ content_for_layout }}` at the reviews spot of the product page: the marker `<div data-shopify-sections></div>` in product.html.
  The old placeholder review UI is hidden when Vouch is present. Reviews are real (owner confirmed).
- Sense-RTL embed: keep as it was on v22 (all settings false).

## Build (lead): scripts/build_theme.py
- templates/product.json (layout he-product, section meyli-reviews with the Vouch block), templates/cart.liquid fallback.
- config/settings_data.json with the 3 app embeds enabled.
- Links: product.html?id=head → /products/shower-head (keep ?qty/&year/&color), product.html?id=filters-3 → /products/filters-3.
- In Shopify mode the PDP decides the product by `window.__PRODUCT_HANDLE` (printed by the layout), not ?id.
