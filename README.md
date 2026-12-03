# MEYLI

The new Hebrew (RTL) storefront for the Israeli market.

- `site-he/`: the site as static HTML/CSS/JS. Preview: `python -m http.server 5500 -d site-he`
- `scripts/build_theme.py`: builds a preview-only Shopify theme into `theme-he/`
- `docs/`: plans, the build brief, QA and market research

## Shopify safety
- There is **no automatic deploy** on this branch. The live store keeps running the old theme.
- Push only to the unpublished preview theme `#169523118245`:
  `python scripts/build_theme.py` → `shopify theme info --theme 169523118245` (role must be `unpublished`) → `shopify theme push --theme 169523118245 --path theme-he`
- Never use `--live`, `--allow-live` or `theme publish` from this repo.

## The old site
The previous MALINVO theme (live theme "MALINVO v22") is kept in full:
- branch `legacy/malinvo-main` and tag `legacy-malinvo-final`, which hold its main exactly as it was, including the auto-deploy workflow
- the branches `v22`, `redesign`, `feat/*` and the rest, untouched

To bring it back as main: `git checkout main && git reset --hard legacy-malinvo-final && git push --force-with-lease origin main`. Note that this also restores the workflow that deploys main to the live theme.
