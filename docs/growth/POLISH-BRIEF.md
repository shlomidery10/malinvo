# POLISH BRIEF: make the MEYLI site a perfect seller (implementation team)

Goal: the best-converting, most premium-feeling Hebrew RTL shower-head store possible. Elegant, clean, clear, fast,
mobile-first (most traffic comes from Meta ads on phones). Study and LEARN from top DTC sites, e.g. the benchmark brand (our model),
jolieskinco.com, aesop.com, dyson.com, ourplace.com, glossier.com, apple.com product pages, allbirds.com. Take their patterns
(hierarchy, rhythm, trust placement, microinteractions, copy brevity), never their text, images, logos or code.

Read first: docs/content/CONTENT-BRIEF.md (owner facts + claim rules, BINDING), docs/content/voice.md (voice + word bank),
docs/build/BRIEF.md (design system), docs/build/SHOPIFY-INTEGRATION.md (DO NOT break: product form action="/cart/add",
the `.product-form__buttons` wrapper around the submit button, [data-bundleup-slot], [data-shopify-sections], `_BU_main` line
property, window.__PRODUCT_HANDLE logic, Store.cart API, isShopify fallbacks).

Rules: only the files you own. Keep RTL, logical CSS, tokens, Heebo, the MEYLI logo, accessibility (focus, labels, contrast AA),
reduced-motion. No invented claims/data/reviews. Hebrew: natural, short, plural address, hyphen only. Measure before/after
(screenshots at 390 and 1440 into docs/growth/shots/<agent>-*, Lighthouse-ish: CLS ~0, no console errors).
Local preview: python -m http.server <your port> -d site-he (own port), your own Playwright context. The lead deploys.
Final report: what you changed and why (which pattern from which site inspired it), before/after screenshots paths.
