# MEYLI

The new Hebrew (RTL) storefront for the Israeli market.

- `site-he/`: the site as static HTML/CSS/JS. Preview: `python -m http.server 5500 -d site-he`
- `scripts/build_theme.py`: builds a preview-only Shopify theme into `theme-he/`
- `docs/`: plans, the build brief, QA and market research

## Working agreements (owner's rules)
- Follow the owner's instructions as given. Do not argue with them; if something is unclear, ask.
- Work fast and token-efficiently. No long explanations, and no browser-based testing unless asked.
- One task per request. Every design task goes through the **impeccable** skill, with sub-agents doing the design work.
- Do not claim unverified facts (stars, customer counts, delivery or warranty times, discount percentages). Show them only with a source.
- Never push to `origin` (the MALINVO repo) without explicit approval.
- **Work on the local static site only.** The owner previews `site-he` with `python scripts/serve.py` (caching off) at `http://localhost:8000/product.html`. No build, no `theme dev`, no push needed; the agent edits `site-he` files and the owner refreshes. Shopify is out of scope until the owner says otherwise.
- **The owner runs the terminal commands.** The agent edits files and hands over the exact commands (build, `theme dev`, push). It does not run long or waiting commands (sleep, servers, pushes) itself.
- **Daniel Moldavsky's e-commerce tips are the selling playbook.** Read `research/moldavsky_4h/tips.md` (timestamps point into `transcript.txt`) before copy, offer, CRO or product-page work, and apply them.
- **The owner pushes to Shopify, not the agent.** The agent implements, runs the build, commits locally, and hands over the push command. Never run `shopify theme push` and never wait on it.
- **Pre-launch:** the site is not open to customers yet. The owner confirms the review summary is correct: **4.8 stars from 482 reviews** (owner, 2026-12-04; units sold shown on the page: 1,278). Show it; more reviews, photos and videos will be added later.
- **Every task goes to the right expert.** Classify the request and hand it to an agent with the matching skill (copy → Israeli-market copywriting skills, design → impeccable, CRO/product page → e-commerce conversion skills, offers/prices → pricing/offer skills). The owner reviews the result; if not approved, the agent does another round.
- **Goal: sell.** Copy is written to convert as hard as possible (strong hooks, urgency, social proof, the owner's numbers). The only limit: no claims that get Meta ads or the store blocked (medical/health cures, fake guarantees).
- Current focus: **product page only**.

## Shopify deploy
- The live theme is **MEYLI v1** `#169523118245` (role `live`). The owner has approved pushing to it directly.
- Build, then the owner pushes: `python scripts/build_theme.py` → `shopify theme push --store fpevad-a6.myshopify.com --theme 169523118245 --path theme-he --allow-live --nodelete`. Check for "pushed successfully" in the output.
- If a push fails with "Cannot overwrite generated asset", delete the stale remote asset in Shopify admin and push again.
- Do not restore the legacy `deploy.yml` auto-deploy workflow without approval.

## The old site
The previous MALINVO theme (live theme "MALINVO v22") is kept in full:
- branch `legacy/malinvo-main` and tag `legacy-malinvo-final`, which hold its main exactly as it was, including the auto-deploy workflow
- the branches `v22`, `redesign`, `feat/*` and the rest, untouched

To bring it back as main: `git checkout main && git reset --hard legacy-malinvo-final && git push --force-with-lease origin main`. Note that this also restores the workflow that deploys main to the live theme.
