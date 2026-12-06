# Build brief: premium MEYLI MAX™ product page (round 2, 2026-12-06)

You are one expert on a team of three building the product page `site-he/product.html` for MEYLI MAX™, a filtered shower head sold in Israel (Hebrew, RTL, mobile first, traffic from Meta ads). The team lead integrates and commits your work. The owner's goal in his words: maximum accuracy, maximum sales, "premium premium", and results that make a visitor say "wow".

## Read first
1. `research/pdp-rebuild/meeting/00-brief.md`: product, fixed facts, claims rules.
2. `research/pdp-rebuild/PLAN.md`: the agreed page plan (section order, design direction "stone, morning light, silver").
3. `research/pdp-rebuild/meeting/03-copy.md` (Hebrew copy written for every section), `02-cro.md`, `04-design.md`, `01-moldavsky.md`: read the parts about your sections.
4. `docs/design/*.md`: the current design system. `site-he/assets/tokens.css`, `base.css`, `product.css`, `product-sections.css`: existing tokens and components. Reuse tokens and existing classes (`pdp-sec`, `pdp-h2`, `btn`, `ph`, `data-reveal`); never hardcode a colour or font that a token covers.
5. `research/pdp-rebuild/images/INDEX.md`: every generated image, by slot number, in `research/pdp-rebuild/images/out/NN-name/`. `research/pdp-rebuild/images/approved/` holds the owner-approved ones.

## Skills
Before you design or write, invoke the skills named in your task with the Skill tool and apply them. This is an explicit owner requirement ("use the right skills"). If a skill asks questions, answer them yourself from the files above; do not stop to ask.

## Owner decisions (override anything older in the files above)
- Year kit of 3 extra filters costs **₪195** everywhere (₪65 per filter). Any other number anywhere (for example ₪149 in the cart) is a bug.
- Head price ₪349, struck ₪449 ("מבצע חורף"). 4.8 from 482 reviews, 1,278 families. Free shipping from the warehouse in Ashdod, up to 7 business days. 30-day home trial. One head per order. Founded in 2017.
- The ₪30-off popup stays on the product page.
- There is no WhatsApp number yet: do not add WhatsApp links or copy (existing hidden `[data-wa]` links stay as they are).
- The year kit is **not** pre-selected.
- Heebo stays the only font. No serif headings.
- No fake urgency: no timers, no "almost sold out".
- No medical or unverified claims (no hair loss, eczema, hormones, heavy metals, "clinically proven", percentages of what is filtered). "שיער רך", "עור נעים", "מים מסוננים", "זרם מלא" are fine.
- Filter life: "בערך כל שלושה חודשים".
- Not "מתקינים בדקה" in new copy: use "מסובבים את הישן, מבריגים את החדש".
- Never write the name of the benchmark brand (starts with "Hello K") or competitor brand names anywhere.
- Hebrew copy: short, plain, warm, second person plural. No em dashes. No text inside images.
- Only black-head real footage exists; images come in `black` and `white` versions. Where a section shows the product, follow the selected colour if the page already exposes it (`[data-device-img="black|white"]` elements are toggled by product.js), otherwise use black.

## Working rules
- **Stay inside the files your task gives you.** Two other experts are editing other files at the same time. If you need a change in a file you do not own, describe it in your report instead of making it.
- No git commands that change anything (no add, commit, stash, checkout, reset). No servers, no `shopify` CLI, no push. No Creative Claw or other paid generation.
- Hebrew files: write with the Write/Edit tools or Python with `encoding="utf-8"`. Never PowerShell Get-Content/Set-Content.
- Images for the site go in `site-he/assets/img/` as `.webp` (convert with Python PIL, quality 84, longest side 1200 for section images), named `pdp-<section>-<what>[-black|-white].webp`. Give every `<img>` width, height, `loading="lazy"`, `decoding="async"` and a Hebrew `alt`.
- Mobile first at 390px wide, then check 1280px. Tap targets at least 44px. Respect `prefers-reduced-motion`. Keyboard and screen-reader friendly (real buttons, `aria-` where needed).
- **Verify by looking.** Screenshot your work with `python research/pdp-rebuild/tools/shot.py OUT.png --sel "<css selector>"` (flags: `--w 1280`, `--full`, `--js "<code>"`; run from the repo root; it also prints JS errors). Save screenshots to `research/pdp-rebuild/build/shots/`. Read them, fix what looks wrong, and repeat until it looks premium at both widths. Do not report done before you have looked.
- The build to Shopify (`scripts/build_theme.py`) rewrites `assets/img/...` paths; keep image paths in that exact form.

## Your report (your final message)
Plain and short: what you built, the files you changed or created, the exact copy decisions you made and why (one line each), anything you could not do, and anything the team lead must do to integrate it (for example a snippet to paste and where).
