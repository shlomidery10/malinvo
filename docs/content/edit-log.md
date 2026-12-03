# Edit log - agent 9 (Hebrew editor), 2026-12-03

Words only. No classes, structure or logic changed.

## Round-4 facts applied
- Filter pre-installed: PDP "מה יש בקופסה" ("פילטר אחד, כבר בתוך הידית"), PDP install steps, year-pack "no" option bullet, FAQ "מה יש בקופסה?".
- Hose either: PDP install step, learn install card, FAQ "להשתמש בצינור הקיים או בזה שבקופסה?" (placeholder `{{המלצה לגבי הצינור}}` replaced).
- Filter replacement "פותחים את הידית, מחליפים פילטר וסוגרים": PDP accordion, FAQ "איך מחליפים?" (placeholder `{{שלבי ההחלפה}}` replaced), learn install card.
- SMS tracking: FAQ (placeholder `{{אופן מעקב המשלוח}}` replaced), PDP FAQ shipping answer, policies shipping (`{{דוא״ל / SMS}}` replaced; shipping questions now go to WhatsApp).
- WhatsApp hours א׳-ה׳ 9:00-18:00: FAQ contact note (`{{שעות מענה}}` replaced), PDP FAQ, about, policies shipping. The WhatsApp number is now wrapped in `<bdi>` in the footer and chat.
- Running water before first use: not mentioned anywhere. Alts that said "מים זורמים" were changed to "זרם מים" so that nothing reads as a pre-use instruction.
- No founder line and no head-pro found anywhere (checked).

## Consistency
- Catalog title "ראש מקלחת מסנן" -> "ראש המקלחת המסנן" (matches the PDP, cart and filter-kit subtitle).
- "מתברג על הצינור" -> "מתברג לצינור" (one form everywhere).
- Card CTA "לבחירה - ₪X" (collection/about) -> "לקנייה - ₪X" (matches home and the mega menu).
- "וידאו:" -> "סרטון:"; "סרטון עתידי" -> "סרטון"; "ללא תוספת" -> "בלי תוספת"; "המתקן" -> "המתלה" (policies); "ערכת פילטרים" -> "ערכת 3 פילטרים" (collection lead); year-pack saving line now matches the comparison table ("לעומת קנייה בנפרד").
- "או שריח" -> "או כשריח" (chat, quiz), to match the PDP and FAQ.
- `{{חומר}}` (FAQ) -> `{{חומרים}}` (same as the PDP spec).

## Language and cuts
- Removed "כלומר," (PDP year-pack FAQ), "וזה מה שאנחנו מבטיחים" (FAQ hair/skin), and the duplicate "הזמן" (FAQ stream answer).
- About TV heading shortened to "מבריגים ביד, בערך בדקה".
- Home slide 3 sub: "והמלצה כמה ראשים להזמין".
- Review card placeholder "שם הלקוח/ה" -> "שם" (no gendered slash).
- PDP filters-3 lead "פילטרים מוכנים בארון" -> "הפילטר הבא כבר בבית".

## Compliance sweep (clean)
No MALINVO/Nova/מלינבו, no product name, no heavy metals, bacteria, testing, labs, certifications, percentages as claims, "רב מכר", "!", or em/en dashes. Softening/limescale appears only in two FAQ answers: faq.html and the PDP's FAQ block. If the brief's "FAQ only" means faq.html alone, delete the PDP entry.
Policies keep legal wording such as "ת״י 5568", "WCAG" and "200%" for accessibility, and "רכז/ת נגישות".

## Tests
Python Playwright (Edge), 390 and 1440, all 8 pages plus product?id=filters-3 and ?id=rain: no page horizontal scroll and no JS errors. The only console 404 is /favicon.ico, which is not linked on product.html and was there before these edits. The only "clips" reported are visually-hidden labels, and the PDP video row scrolls sideways on mobile by design.

## Remaining placeholders
- `{{מספר וואטסאפ}}`: footer, chat, about, faq (x2 + wa.me link), product FAQ (x2), policies shipping.
- `{{מידות}} {{משקל}} {{אורך הצינור}} {{ספיקה}} {{חומרים}}`: product.html spec, faq.html "מה המידות והמפרט?".
- policies.html: business details (`{{שם העסק}} {{פטור / מורשה}} {{מספר עוסק}} {{כתובת}} {{טלפון}} {{דוא״ל}}`), VAT wording, payment methods and acquirer, receipt type, cancel form link, shipping company, invoicing tool, mailing service, analytics tools, retention period, privacy response days, jurisdiction city, dates, accessibility coordinator + browsers + known gaps + audit, cookie settings link, and `{{פילטרים נוספים שלא נפתחו / שנפתחו: האם אפשר להחזיר}}`.
