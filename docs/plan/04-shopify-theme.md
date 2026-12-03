# 04 — ארכיטקטורת תבנית Shopify ובטיחות

> **כלל בטיחות קריטי (קודם לכל דבר אחר)**
>
> חנות MALINVO **חיה ומוכרת כרגע**. התבנית החדשה תועלה **אך ורק כ-theme חדש ולא מפורסם (UNPUBLISHED)**.
>
> - אסור לפרסם (publish) את התבנית. לעולם. הפרסום נעשה ידנית ע"י בעל החנות בממשק Admin, אחרי אישור מפורש.
> - אסור `shopify theme push` ל-theme הראשי (role = `main`/live).
> - אסור לערוך קבצים או הגדרות של ה-theme החי (כולל דרך Theme Editor, `theme pull` + `push`, או API).
> - אסור `shopify theme publish`, `shopify theme delete` על theme חי, ואסור `--live` / `--allow-live` בשום פקודה.
> - התיקייה `malinvo_theme_yana` היא לקריאה בלבד (לימוד הגדרות חנות). אין להעתיק ממנה קוד ואין לדחוף ממנה.

---

## 1. פרוטוקול בטיחות — תהליך שבו טעות אינה אפשרית

עקרון: **שכבות הגנה בלתי תלויות**. כל שכבה לבדה מספיקה לעצור טעות.

### שכבה 1 — יצירה ראשונה: רק `--unpublished`
```powershell
# פעם אחת בלבד. יוצר theme חדש, לא מפורסם, בשם ברור.
shopify theme push --unpublished --theme "MALINVO-HE-DRAFT-2026-12" --path theme --store <store>.myshopify.com
```
- הפלט מחזיר `theme ID`. שומרים אותו בקובץ `theme/.draft-theme-id` (בתוך `.gitignore`? לא — ראו שכבה 3; הקובץ מכיל רק מספר ולא סוד, ומוכנס ל-git כדי שיהיה משותף).
- בדיקה מיידית ב-Admin: Online Store > Themes — ה-theme מופיע תחת "Theme library", לא כ-"Current theme".

### שכבה 2 — כל push הבא: `--theme <ID>` מפורש בלבד
```powershell
shopify theme push --theme <DRAFT_ID> --path theme --store <store>.myshopify.com
```
- אסור להשתמש ב-`--live`, ב-`--development` ללא ID, וגם לא ב-push בלי `--theme` (כי הוא מציג בחירה אינטראקטיבית שבה אפשר לטעות).
- `--allow-live` אסור לחלוטין.

### שכבה 3 — סקריפט שומר (guard) יחיד: `scripts/safe-push.ps1`
כל דחיפה נעשית **רק** דרך הסקריפט; אין להריץ `shopify theme push` ידנית. הלוגיקה:
1. קורא `DRAFT_ID` מ-`theme/.draft-theme-id`. אם חסר או ריק — עצירה.
2. מריץ `shopify theme list --store <store> --json` ובודק את ה-theme עם ה-ID הזה.
3. **אם `role` שונה מ-`unpublished` (למשל `main`, `live`, `demo`) — עצירה מיידית (`exit 1`)** ללא דחיפה.
4. **אם `DRAFT_ID` שווה ל-ID של ה-theme בעל role `main` — עצירה.**
5. בודק ששם ה-theme מתחיל ב-`MALINVO-HE-DRAFT` (הגנה כפולה).
6. מדפיס: שם, ID, role, ומבקש הקלדה ידנית של `PUSH <ID>` (לא Y/N).
7. רק אז מריץ `shopify theme push --theme <ID> --path theme --store <store>` (בלי `--live`, בלי `--allow-live`).
8. הסקריפט מכיל **רשימה שחורה** של דגלים: אם הארגומנטים כוללים `--live`, `-l`, `--allow-live`, `publish` — עצירה.

### שכבה 4 — חסימות נוספות
- **אין `theme publish`** בשום סקריפט, README או alias. Pre-commit hook (`.githooks/pre-commit`) עושה grep על `theme publish|--allow-live|--live` בקבצי סקריפט ונכשל אם נמצא.
- **הרשאות**: משתמש/אפליקציה ייעודי לפיתוח עם הרשאת Themes. אם אפשר — Staff account ללא הרשאת "Publish themes" (Admin > Settings > Users > Permissions > Themes). זו ההגנה החזקה ביותר: גם טעות CLI לא תפרסם.
- **`.shopifyignore`**: מוציא `config/settings_data.json` מדחיפות (ראו 7) כדי לא לדרוס הגדרות Editor.
- **Dry-run ראשון**: `shopify theme check` + `shopify theme push --theme <ID> --json` נבדקים; אין `--nodelete` מיותר — אבל `--nodelete` מומלץ כברירת מחדל כדי לא למחוק קבצים שנוצרו ב-Editor של ה-draft.
- **גיבוי**: לפני כל עבודה — `shopify theme pull --theme <LIVE_ID> --path backup/live-<date>` (קריאה בלבד, תיקייה מחוץ ל-git). מותר pull, אסור push.
- **פרסום**: מחוץ לתהליך הפיתוח. צ'קליסט Go-Live נפרד (QA מלא, תצוגה מקדימה במובייל, בדיקת checkout, בדיקת אפליקציות) ואישור בעל החנות, ופרסום ידני ב-Admin בשעה שקטה.

---

## 2. בחירת גישה: מאפס או על בסיס Theme נקי

| קריטריון | מאפס (from scratch) | על בסיס Dawn / Horizon |
|---|---|---|
| התאמה לעיצוב הסטטי (helloklean) | מלאה, בלי פשרות | דורשת עקיפת הרבה CSS/מבנה |
| משקל וביצועים | קל, רק מה שצריך | נושא קוד מיותר (variants, predictive search, מנגנוני Web Components) |
| פונקציונליות מסחר (עגלה, checkout, product form, predictive search, a11y) | צריך לבנות ולבדוק | מוכן ומנוסה |
| RTL | שליטה מלאה, logical properties מההתחלה | Dawn תומך RTL בסיסי; Horizon תומך אך עם הנחות LTR בחלק מה-CSS |
| זמן פיתוח | ארוך יותר | קצר יותר |
| סיכון באגים בעגלה/תשלום | גבוה יותר | נמוך |

**המלצה: על בסיס Dawn נקי (גרסה עדכנית מ-github.com/Shopify/dawn), לא Horizon ולא מאפס מוחלט.**

נימוקים:
1. Dawn הוא Theme ייחוס רשמי, קל ו-JS מינימלי; Horizon כבד יותר ועם מערכת בלוקים מורכבת שלא נחוצה לדף בית שיווקי.
2. הלוגיקה המסחרית (cart drawer/AJAX, product form, `/cart`, `/search`, 404, customer templates, password, gift card) נשארת מתוקנת ובדוקה — רק שכבת **התצוגה** מוחלפת.
3. כל ה-markup/CSS/JS של דף הבית הסטטי נבנה **מחדש כ-sections חדשים** (לא עורכים את ה-sections של Dawn), כך שהמראה הוא של helloklean ולא של Dawn.
4. `malinvo_theme_yana` (Horizon) משמש **רק ללמידה**: אילו מוצרים, אילו אפליקציות (ביקורות וכו'), אילו locale קיימים. לא מעתיקים ממנו קוד.
5. מוחקים מ-Dawn כל מה שלא בשימוש (sections/snippets מיותרים) כדי להישאר רזים.

תנאי: לתעד גרסת Dawn ותאריך משיכה ב-`theme/README.md`; לא לעדכן אוטומטית.

---

## 3. מבנה תיקיות ב-repo

```
helloklean_clone/
├─ site/                      # הסטטי המקורי (נשאר כמקור ייחוס, לא נוגעים)
├─ theme/                     # תבנית Shopify (שורש ה-CLI: --path theme)
│  ├─ assets/                 # base.css, malinvo.css (מ-styles.css), app.js (מודולרי), fonts, svg
│  ├─ config/                 # settings_schema.json, settings_data.json (לא נדחף - ראו 7)
│  ├─ layout/                 # theme.liquid, password.liquid
│  ├─ locales/                # he.default.json, he.default.schema.json, en.json (גיבוי)
│  ├─ sections/               # malinvo-*.liquid + header/footer-group
│  ├─ snippets/               # icon.liquid, rating-stars.liquid, product-card.liquid ...
│  ├─ templates/              # index.json, product.json, collection.json, page.*.json ...
│  ├─ .shopifyignore
│  └─ .draft-theme-id         # מספר ה-draft בלבד
├─ scripts/
│  ├─ safe-push.ps1           # הדרך היחידה לדחוף
│  ├─ dev.ps1                 # theme dev מוגבל ל-draft
│  └─ check.ps1               # theme check + בדיקת מחרוזות hard-coded
├─ .githooks/pre-commit
├─ docs/plan/                 # מסמכי התכנון (כולל זה)
└─ backup/                    # (ב-.gitignore) גיבויי pull של ה-live
```

---

## 4. מיפוי: סקשן סטטי ל-Shopify

| סקשן סטטי | קובץ Shopify | Blocks | Schema settings עיקריים |
|---|---|---|---|
| announcement-bar | `sections/malinvo-announcement-bar.liquid` (ב-header-group) | `message` (טקסט, קישור) | `enable`, `autoplay`, `speed`, `bg_color`, `text_color`, `show_close` |
| header + mega menu | `sections/malinvo-header.liquid` (header-group) | `menu_feature` (תמונה, כותרת, קישור) לפאנל פרסום במגה-מנו | `menu` (link_list), `logo`, `logo_width`, `sticky`, `show_search`, `show_cart_count`, `mega_menu_handles` |
| hero-slider | `malinvo-hero-slider.liquid` | `slide` (תמונה דסקטופ+מובייל, כותרת, טקסט, CTA, צבע) | `autoplay`, `delay`, `height_desktop/mobile`, `overlay_opacity`, `text_align` |
| trust-bar | `malinvo-trust-bar.liquid` | `item` (איקון, כותרת, תיאור) | `columns_desktop`, `bg_color`, `scroll_mobile` |
| shop-by-curation | `malinvo-curation.liquid` | `tile` (collection picker, תמונה חלופית, תווית) | `heading`, `columns`, `aspect_ratio`, `show_count` |
| how-it-works | `malinvo-how-it-works.liquid` | `step` (מספר, איקון/תמונה, כותרת, טקסט) | `heading`, `layout` (grid/timeline), `cta_label`, `cta_link` |
| water-checker | `malinvo-water-checker.liquid` | `result` (טווח קשיות, המלצה, `product` picker) | `heading`, `input_type`, `disclaimer` (טקסט חובה: אינדיקטיבי בלבד). JS בקובץ asset ייעודי, ללא שליחת נתונים לצד שלישי |
| press-strip | `malinvo-press-strip.liquid` | `logo` (תמונה, שם, קישור) | `heading`, `grayscale`, `marquee` |
| reviews-slider | `malinvo-reviews.liquid` | **אמיתי בלבד**: עדיפות לאפליקציית ביקורות (app block / metafields); fallback ידני `review` (שם, דירוג, טקסט, תאריך, מוצר) | `heading`, `source` (app/manual), `show_verified`, `autoplay`. לא להציג דירוג מצטבר שלא מגובה בנתונים |
| faq | `malinvo-faq.liquid` | `question` (שאלה, `richtext` תשובה) | `heading`, `open_first`, `emit_faq_schema` (JSON-LD FAQPage) |
| newsletter | `malinvo-newsletter.liquid` | — (או `text`) | `heading`, `subheading`, `button_label`, `success_message`. שימוש ב-`form 'customer'` (Shopify Email/Customer tags `newsletter`) + הסכמה לפי חוק הספאם הישראלי |
| footer | `malinvo-footer.liquid` (footer-group) | `menu_column` (link_list, כותרת), `social`, `payment_icons` | `logo`, `about_text`, `show_payment_icons`, `show_locale_selector`, `legal_links` (תקנון, פרטיות, החזרות, נגישות) |

הערות:
- `templates/index.json` מרכיב את הסקשנים לפי סדר; מרצדים/ערכי ברירת מחדל ב-`presets`.
- header/footer מוגדרים ב-`sections/header-group.json` ו-`footer-group.json`.
- כל תמונה: `image_picker` + `image_url` + `srcset`/`sizes`, `loading="lazy"` (חוץ מה-hero: `fetchpriority="high"`).
- כל סקשן כולל `padding_top/bottom` ו-`background` כהגדרות.
- דפים שחסרים בסטטי ונדרשים ל-MVP (חנות חיה): product, collection, cart, search, 404, page, blog/article (אופציונלי), customer/* — נשארים מ-Dawn ומוחלפים בסגנון.
- עמוד נגישות ותקנון: נדרשים בישראל (תקנות נגישות לאתרים, ת"י 5568 / WCAG 2.0 AA, והצהרת נגישות).

---

## 5. RTL ושפה: `lang`/`dir` ואסטרטגיית locales

### layout/theme.liquid
```liquid
<!doctype html>
<html lang="{{ request.locale.iso_code | default: 'he' }}" dir="{{ request.locale.direction | default: 'rtl' }}">
```
- אם בחנות רק עברית: אפשר להקשיח `lang="he" dir="rtl"`; ההמלצה — `request.locale` עם ברירת מחדל `he`/`rtl`, כך שאם תתווסף אנגלית בעתיד היא לא תישבר.
- `<meta name="viewport">`, `<link rel="canonical">`, `hreflang` דרך `{% render 'hreflang' %}` אם יש כמה שפות.
- ה-`password.liquid` מקבל אותו טיפול.

### CSS לרוחב RTL
- **רק logical properties**: `margin-inline-start`, `padding-inline`, `inset-inline-end`, `text-align: start`, `border-start-start-radius`. בלי `left`/`right` קבועים (חריג מתועד).
- איקונים כיווניים (חצים, slider prev/next): `transform: scaleX(-1)` תחת `[dir="rtl"]`, או SVG נפרד.
- Sliders: `direction` נשמר ו-scroll-snap עם `scrollLeft` שלילי ב-RTL — לבדוק ב-JS (`scrollIntoView` ולא חישוב ידני).
- פונט עברי: Heebo / Assistant / Rubik עם `font-display: swap`, מתארח עצמית ב-`assets/` (Latin+Hebrew subset) — ללא Google Fonts חיצוני (פרטיות וביצועים).
- מספרים/מחירים: `{{ product.price | money }}` עם `₪` מוגדר בחנות; לשים לב לכיוון (`unicode-bidi: isolate` על מחיר).

### מחרוזות: הכול ב-locale, אפס hard-coded
- `locales/he.default.json` — הקובץ **ברירת המחדל** (`.default`). ל-Shopify יש רק default אחד, ולכן נשנה את שם הקובץ מ-`en.default.json` ל-`he.default.json`.
- `locales/he.default.schema.json` — כל תוויות ה-schema (`"t:sections.hero.name"`) בעברית עבור ה-Editor.
- `locales/en.json` — גיבוי/עתיד (לא חובה בהשקה).
- מבנה מפתחות: `general.*`, `header.*`, `hero.*`, `trust.*`, `curation.*`, `how_it_works.*`, `water_checker.*`, `reviews.*`, `faq.*`, `newsletter.*`, `footer.*`, `cart.*`, `product.*`, `accessibility.*`, `errors.*`.
- שימוש: `{{ 'hero.cta_default' | t }}`; עם משתנים: `{{ 'cart.items_count' | t: count: cart.item_count }}` ועם pluralization (`one`/`other`; בעברית גם `two` ו-`many` לפי CLDR — להגדיר).
- **תוכן שמוזן ע"י הסוחר** (כותרות, שאלות FAQ) נשאר בהגדרות הסקשן, לא ב-locale; ברירות המחדל ב-`presets` מגיעות מ-locale.
- **בדיקה אוטומטית** (`scripts/check.ps1`): grep על תווים עבריים/אנגליים בתוך `sections/ snippets/ layout/` מחוץ ל-`{{ ... | t }}` ו-schema; `shopify theme check` עם כלל `TranslationKeyExists` ו-`MatchingTranslations`.
- מחרוזות של עגלה/checkout/אימייל של Shopify: מנוהלות ב-Admin (Content > Languages / Checkout & system) — לא בתבנית.

---

## 6. לוקליזציה ברמת החנות (Shopify Markets)

בצע ב-Admin (ידנית או דרך Admin API **רק בהסכמה**), בנפרד מהעלאת ה-theme. חשוב: שינוי Markets משפיע על החנות החיה — לבדוק מול בעל החנות מה כבר מוגדר (ייתכן שכבר מוגדר ישראל/₪).

1. **Settings > Markets**: שוק "Israel" כשוק ראשי: מדינה ישראל, מטבע **ILS (₪)**, שפה **עברית** כברירת מחדל.
2. **Languages**: Settings > Languages — עברית כשפת ברירת מחדל של החנות ושל השוק; להוסיף אנגלית רק אם נדרש (לא ב-MVP). אם עברית כבר ברירת מחדל — לא לשנות.
3. **שפת Checkout**: Settings > Checkout > Language / Checkout & system: עברית; לוודא טקסטים בעברית (כפתורי תשלום, שגיאות, אימיילי הזמנה/משלוח, התראות).
4. **מטבע ופורמט**: Settings > General > Currency display: `₪{{amount}}` ו-`{{amount}} ₪` — לבחור מבנה תקין ב-RTL. מע"מ: מחירים כוללים מע"מ (Settings > Taxes: "Include tax in prices").
5. **משלוח ותשלום**: אזורי משלוח לישראל, שיטות תשלום מקומיות (Bit, Apple Pay, כרטיס) — מחוץ לתבנית; לתעד בלבד.
6. **דומיין ו-URL**: ללא תת-נתיב שפה אם שפה אחת (`/he`); אם יתווספו שפות — subfolders.
7. **פורמט תאריך/טלפון**: טפסים עם `type="tel"` ו-`dir="ltr"` לשדות מספרים/אימייל בתוך עמוד RTL.
8. **תרגום אפליקציות**: לבדוק שהאפליקציות הקיימות (ביקורות, וכו') תומכות בעברית/RTL לפני החלפה; app blocks ב-theme מחייבים אפליקציות שתומכות ב-Online Store 2.0.

---

## 7. תהליך פיתוח (dev workflow)

עקרון: לעולם לא עובדים על ה-live. שתי אפשרויות, בסדר העדפה:

**א. חנות פיתוח נפרדת (מועדף)**: Dev store חינמית דרך Shopify Partners; מייבאים לשם מוצרים לדוגמה. `shopify theme dev --store <dev-store>` — אפס סיכון לחנות החיה. ל-dev store יש נתוני דמה; לבדוק בסוף גם על ה-draft בחנות האמיתית.

**ב. Draft theme בחנות החיה**: אחרי יצירת ה-draft לפי סעיף 1:
```powershell
# dev.ps1 עוטף: מאמת role=unpublished לפני ההרצה
shopify theme dev --theme <DRAFT_ID> --store <store>.myshopify.com --path theme
```
- `theme dev` עם `--theme` של ה-draft מסנכרן קבצים ל-draft ב-hot reload ומוסר קישור תצוגה מקדימה (`127.0.0.1:9292`) וקישור Share (`?preview_theme_id=<ID>`) לשיתוף עם בעל החנות.
- `dev.ps1` מבצע את אותה בדיקת role כמו safe-push. אין `theme dev` בלי `--theme`.
- **שיתוף לבדיקה**: קישור preview של ה-draft (`https://<store>.myshopify.com/?preview_theme_id=<ID>`) — פועל גם במובייל; אינו חשוף ללקוחות.

**`.shopifyignore`** (בתוך theme/):
```
config/settings_data.json
templates/*.json     # רק אם הסוחר עורך ב-Editor על ה-draft; אחרת מסירים
.draft-theme-id
```
שיקול: `settings_data.json` ו-`templates/*.json` מייצגים את מה שנערך ב-Editor; לא לדרוס אותם בדחיפה אחרי שהסוחר התחיל לערוך (ב-`theme pull` נתיישב לפני כל דחיפה).

**בדיקות לפני כל push**:
1. `shopify theme check` (ללא שגיאות).
2. `scripts/check.ps1` (אין מחרוזות hard-coded, אין `left/right` לא מתועד).
3. Lighthouse מובייל על ה-preview (יעד: LCP < 2.5s, CLS < 0.1, נגישות > 95).
4. בדיקה ידנית RTL: iPhone Safari + Android Chrome + דסקטופ; mega menu, sliders, cart, checkout.
5. בדיקת נגישות: מקלדת, ניגודיות, `aria-label` בעברית, `prefers-reduced-motion` לסליידרים/מרקי.

---

## 8. Git ו-branching

המצב: ה-repo ללא commits; קבצים לא מנוהלים (`site/`, `reference/`, `.agents/`, `.claude/`).

1. **Commit ראשוני על `main`** (לפני כל עבודה): `site/`, `docs/`, `.gitignore`. לא כולל `reference/` אם הוא כבד/זכויות יוצרים (לבדוק), לא כולל `.claude/` מקומי.
   - `.gitignore`: `backup/`, `.env`, `*.zip`, `node_modules/`, `.shopify/`, `theme/config/settings_data.json` (אם נשאר מחוץ ל-git — החלטה: מומלץ **להחזיק** אותו ב-git כ-snapshot רק בענף ה-draft).
2. ענפים:
   - `main` — יציב, מה שאושר לפרסום.
   - `develop` — אינטגרציה (אופציונלי למפתח יחיד; אפשר לוותר).
   - `feature/theme-base-dawn` — ייבוא Dawn נקי (commit נפרד שמתעד גרסה, כדי לראות diff מול המקור).
   - `feature/<section>` — סקשן אחד לכל ענף (`feature/hero-slider`, `feature/rtl-locale`, `feature/water-checker`).
   - `release/draft-<date>` — מה שנדחף ל-draft theme; תג `draft-YYYYMMDD-N` על כל push.
3. **כלל**: ענף נפתח לפני תחילת עבודה (`git switch -c feature/theme-base-dawn`) — אין עבודה ישירות על `main`.
4. הודעות commit: Conventional Commits (`feat(theme): add hero slider section`).
5. **דחיפה ל-Shopify רק מענף `release/*` או `feature/*` נקי** (סקריפט safe-push בודק `git status` נקי ושם הענף) — כך יש מעקב מה עלה.
6. אינטגרציית Shopify GitHub אינטגרציה (Connect to GitHub ב-Admin) — **לא להפעיל** על ה-live; אם משתמשים, רק על ה-draft/ענף ייעודי, כי היא מסנכרנת אוטומטית.

---

## 9. סדר ביצוע מוצע

1. Commit ראשוני + פתיחת ענפים.
2. גיבוי קריאה בלבד של ה-live (`theme pull`) + רישום ההגדרות (מוצרים, אפליקציות, locale) מ-`malinvo_theme_yana` ללמידה בלבד.
3. יצירת סקריפטים והגנות (`safe-push.ps1`, hook) ובדיקתם על dev store.
4. ייבוא Dawn נקי, המרה ל-RTL + `he.default.json`, ניקוי.
5. בניית הסקשנים לפי טבלה 4 בסדר: layout/header/footer, hero, trust, curation, how-it-works, reviews, faq, newsletter, water-checker, press.
6. יצירת draft theme ראשון (`--unpublished`), שיתוף קישור preview.
7. QA, אישור בעל החנות, פרסום ידני ע"י הבעלים (מחוץ לתהליך).
