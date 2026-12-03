# 03 — עיצוב ו-RTL

> מסמך תכנון בלבד. מבוסס על `site/styles.css` (270 שורות), `site/app.js` (258) ו-`site/index.html` (271).
> העיקרון: לא מוסיפים שכבת "תיקוני RTL" מעל CSS שנכתב ל-LTR. כותבים את ה-CSS מחדש **בתכונות לוגיות בלבד**, כך שאותו קובץ עובד ב-`dir="rtl"` וגם ב-`dir="ltr"` (אם תהיה גרסה אנגלית בעתיד).

## 0. החלטות יסוד

- `<html lang="he" dir="rtl">` (היום: `lang="en"`, שורה 2 ב-index.html). ב-Shopify נגזור את שניהם מ-`request.locale.iso_code`, כדי שגרסה באנגלית תישאר אפשרית.
- כל ה-CSS בתכונות לוגיות: `margin-inline-*`, `padding-inline-*`, `inset-inline-*`, `text-align: start/end`, `border-start-start-radius` וכן הלאה.
- נוסיף ל-lint את `stylelint-use-logical-spec` במצב error, כך שתכונה פיזית חדשה לא תיכנס לקוד בלי שישימו לב.
- לסלקטורים שתלויים בכיוון נשתמש ב-`[dir="rtl"]` ולא ב-`:dir(rtl)`. הסיבה: בדפדפני ה-in-app של פייסבוק ואינסטגרם יש גרסאות WebView ישנות.
- ב-JS יהיה מקור אמת אחד לכיוון: `const RTL = document.documentElement.dir === "rtl"; const SIGN = RTL ? -1 : 1;`

## 1. סקירת CSS: תכונות פיזיות והחלופה הלוגית

### 1.1 מה צריך לשנות

| שורה | סלקטור | היום | אחרי | הערה |
|---|---|---|---|---|
| 69 | `.nav__link::after` | `left:0; right:0` | `inset-inline:0` | סימטרי, ולכן לא נשבר. משנים בשביל עקביות |
| 71 | `.header__actions` | `margin-left:auto` | `margin-inline-start:auto` | **קריטי**: בלי זה האייקונים נצמדים לצד הלא נכון |
| 74 | `.cart-count` | `top:2px; right:0` | `inset-inline-end:0` | ב-RTL הבועה עוברת לפינה השמאלית-עליונה של האייקון, כמקובל |
| 79 | `.mega` | `left:0; right:0` | `inset-inline:0` | סימטרי |
| 90–92 | `.drawer--right` / `--left` | `right:0; translateX(100%)` / `left:0; translateX(-100%)` | `.drawer--start` / `.drawer--end` עם `inset-inline-start/end:0` וגם `--off: -100%` (start) או `100%` (end), שמתהפך תחת `[dir=rtl]` | `translateX` **לא** מתהפך לבד. ראו §2.4 |
| 119 | `.slider-dots` | `left:50%; translateX(-50%)` | `inset-inline:0; margin-inline:auto; width:max-content` | גם הגרסה הנוכחית סימטרית. הגרסה החדשה בלי transform עדיפה |
| 148 | `.badge` | `top:.7rem; left:.7rem` | `inset-block-start:.7rem; inset-inline-start:.7rem` | התגית עוברת לימין למעלה, לשם העין מסתכלת קודם |
| 165 | `.play` | `padding-left:4px` | **להשאיר פיזי** | זה מרכוז אופטי של ▶, והאייקון לא מתהפך (§3). מוסיפים הערה בקוד כדי שאיש לא "יתקן" |
| 177 | `.gauge` | `linear-gradient(90deg, רך→קשה)` | `[dir=rtl] .gauge { background: linear-gradient(270deg, …) }` | זו סקאלה איכותית עם תוויות בעברית, בלי מספרים, ולכן מתהפכת: "רך" בימין |
| 178 | `.gauge__fill` | `left:calc(var(--v)*1%)` + `translate(-50%,-50%)` + `transition:left` | `inset-inline-start:calc(var(--v)*1%)`; `margin-inline-start:-11px`; `translateY(-50%)` בלבד; `transition: inset-inline-start` | `translate(-50%)` אופקי היה דורש הפיכה. margin לוגי חוסך את זה |
| 242–243 | `.toast` | `left:50%; translate(-50%,…)` | `inset-inline:0; margin-inline:auto; width:max-content` | סימטרי. משנים לעקביות |
| 254 | `.logo` (מובייל) | `left:50%; translateX(-50%)` | `inset-inline-start:50%; translate: calc(-50% * var(--sign))`, או grid עם 3 עמודות בכותרת | עדיף להחליף ל-grid `1fr auto 1fr` ולוותר על absolute לגמרי |

### 1.2 מה כבר תקין, ולמה

- `margin-inline` (26), `border-block` (182), `scroll-snap-align:start` (189): כבר לוגיים.
- `justify-content: space-between` (94, 132, 191, 196, 204, 215, 239), סדר עמודות ב-grid (81, 141, 163, 211, 222), `flex` ו-`gap`: כולם מתהפכים אוטומטית לפי `dir`.
- `.line__right { align-items:end }` (229): `end` הוא ערך לוגי, ולכן תקין.
- `text-align:center` (28, 56, 125, 176, 228, 231): נייטרלי. **אין** בקוד `text-align:left/right`, וזה טוב.
- `.ship__fill` (221): רוחב של בלוק ממלא מכיוון ה-inline-start, כלומר מימין ב-RTL. זה בדיוק מה שרוצים.
- `.reviews` (187): `grid-auto-flow:column` עם `overflow-x` נפרש מימין לשמאל והגלילה מתחילה מימין. תקין, אבל ה-JS לא (§2.3).
- `border-radius` (כל הקובץ): בכל המקומות הערכים אחידים לארבע הפינות, אין פינות פיזיות. אם יתווספו (למשל טאב צמוד לקצה), נשתמש ב-`border-start-start-radius`.
- `background-position`: לא בשימוש. `translateY` בשורות 57, 79, 103, 143: אנכי, ולכן נייטרלי.
- מעברי ה-`.ph` (33–40, `135deg/120deg`): placeholders שיוחלפו בתמונות. **תמונות Hero אמיתיות** צריכות גרסת RTL של קומפוזיציה: הטקסט יושב ב-inline-start (מימין), ולכן מושא הצילום צריך להיות בשמאל. מבקשים חיתוכים נפרדים, ולא עושים `scaleX(-1)` לתמונה שמופיעים בה מוצר או לוגו.

## 2. בעיות כיוון ב-JS ובאינטראקציה

### 2.1 Hero slider (app.js 92–119)
- **שורה 106:** `translateX(-${i*100}%)`. ב-RTL ה-track (flex, שורה 113) נפרש מימין לשמאל, ולכן ההזזה צריכה להיות **חיובית**: `translateX(${-SIGN * i * 100}%)`. בלי התיקון, השקופית השנייה תוצג כמסך ריק.
- **שורה 116:** `dx < 0 ? 1 : -1`. ב-RTL "הבא" זו החלקה ימינה (`dx > 0`). מתקנים כך: `const fwd = RTL ? dx > 0 : dx < 0`.
- חסר `touch-action: pan-y` על `.hero`. בלעדיו pointer events מתנגשים בגלילה האנכית במובייל, וזה כואב במיוחד ב-WebView של מטא.
- **המלצה (חשיבה מחדש):** להחליף את מנגנון ה-transform ב-carousel של `overflow-x:auto` + `scroll-snap`. הכיוון מטופל נטיבית, ה-swipe נטיבי, ולא צריך SIGN. ה-dots יעבדו דרך `scrollIntoView({inline:"start"})` ו-`IntersectionObserver`.
- dots: הסדר ב-DOM נשאר 1→N. ב-RTL הנקודה הראשונה תופיע בימין. תקין.

### 2.2 Announcement bar (app.js 77–85, index.html 16, 22)
- ההחלפה ב-fade עם `translateY` נייטרלית לכיוון.
- הכפתורים: הסדר ב-DOM הוא prev, track, next. ב-RTL prev עובר לימין, אבל הגליף `‹` עדיין מצביע שמאלה, כלומר חץ בצד ימין שמצביע פנימה. **מחליפים את `‹ ›` ב-SVG chevron אחד** עם `.icon--dir` ו-`[dir=rtl] .icon--dir { transform: scaleX(-1) }`.
- `aria-label="Previous/Next"` הופכים ל-"הקודם/הבא".
- אם בעתיד יהיה marquee רץ: ב-RTL הטקסט נע משמאל לימין (מגיע מהצד השמאלי), כלומר keyframes הפוכים.

### 2.3 Reviews carousel (app.js 243–245, index.html 205)
- `scrollBy({left: ±step})`: ב-RTL `scrollLeft` שלילי (ההתנהגות התקנית בכל הדפדפנים המודרניים). "הבא" ב-RTL הוא גלילה **שמאלה**, כלומר `left: -step`. התיקון: `left: step() * SIGN` עבור next, ו-`-step() * SIGN` עבור prev.
- עדיף ובלתי תלוי בכיוון: לחשב את הכרטיס הבא ולקרוא ל-`el.scrollIntoView({inline:"start", block:"nearest", behavior:"smooth"})`.
- `+ 16` בשורה 243 הוא gap קשיח. קוראים אותו מ-`getComputedStyle(rev).columnGap`.
- הגליפים `‹ ›` בשורה 205: אותו טיפול כמו ב-2.2.

### 2.4 Drawers (styles 90–93, index.html 74, 249)
- **הקונבנציה בישראל:** ההמבורגר בימין ותפריט המובייל נפתח **מימין** (inline-start). העגלה נפתחת **משמאל** (inline-end). מחליפים את השמות ל-`drawer--start` (תפריט) ו-`drawer--end` (עגלה) במקום left/right.
- ה-CSS: `.drawer--start { inset-inline-start:0; --off:-100% } .drawer--end { inset-inline-end:0; --off:100% } [dir=rtl] .drawer { --off: calc(var(--off) * -1) }` (בפועל נכתוב שני ערכים מפורשים, כי calc על אותו משתנה יוצר מעגליות). ואז `transform: translateX(var(--off))`.
- **החלקה לסגירה** (מומלץ להוסיף במובייל): סוגרים את העגלה בגרירה שמאלה ואת התפריט בגרירה ימינה, עם אותה לוגיקת SIGN.
- Search (שורה 103) יורד מלמעלה, ולכן נייטרלי.

### 2.5 נוסף ב-JS
- `money` (שורה 7) מחזיר `"$"+n`. מחליפים ב-`Intl.NumberFormat("he-IL",{style:"currency",currency:"ILS",maximumFractionDigits:0})`. **שימו לב:** הפלט מכיל תווי RLM, ולכן לא משווים אותו כמחרוזת. בתצוגה עוטפים ב-`<bdi>`. התצוגה המקובלת בישראל היא `89 ₪` או `₪89`, בלי אגורות כשהמחיר עגול.
- `toLocaleString()` (שורה 135): מעבירים `"he-IL"` במפורש.
- גרשיים `“…”` (שורות 223, 241) מסתדרים ב-bidi בצורה מבלבלת. בעברית משתמשים ב-`"…"` ישרים או ב-`״`.
- שדה ה-ZIP (index 182, app 228–236) לא רלוונטי בישראל. מיקוד ישראלי הוא 7 ספרות, אבל הכי טבעי להחליף ב-**בחירת עיר** (קשיות המים ידועה לפי אזור), עם `maxlength` מתאים.
- מקשי חצים (אם יתווספו לקרוסלות): ב-RTL `ArrowLeft` הוא "הבא".

## 3. מה לא מתהפך

| רכיב | הנחיה |
|---|---|
| לוגו (`.logo`, `BRAND`) וכל טקסט מותג לטיני | לא מתהפך. עוטפים ב-`<span dir="ltr" lang="en">`. ה-`letter-spacing` שלו (שורה 65) נשאר |
| ▶ play (index 160, styles 165), pause, ציר זמן של וידאו | לא מתהפכים. נגני וידאו נשארים LTR |
| ✓ סימני וי, ✕ סגירה, + − ב-qty, ★ כוכבים | לא מתהפכים (ה-✓ בעברית זהה). בכוכבים ב-RTL המילוי יתחיל מימין, וזה תקין |
| מספרים, אחוזים (`Save 24%`, `4.8`), מחירים, תאריכים | הספרות תמיד LTR. בטקסט מעורב עוטפים ב-`<bdi>` כדי שהסימנים (₪, %, `-`) לא יקפצו לצד הלא נכון |
| מספרי טלפון ומיילים | `<a href="tel:+972…" dir="ltr">` בתוך `<bdi>`. ב-input: `type="tel" dir="ltr"` עם `text-align:end`, כך שהטקסט מיושר ימינה בטופס RTL ועדיין נקרא LTR |
| גרפים וסקאלות מספריות | ציר מספרי נשאר LTR. הסקאלה האיכותית של `.gauge` כן מתהפכת (§1.1) |
| אייקוני חיפוש, עגלה, משתמש (index 60–66) | לא מתהפכים |
| מתהפכים **כן** | חיצי prev/next, "חזרה", chevrons בתפריט, פס התקדמות למשלוח חינם (אוטומטי), כיוון drawers |
| תמונות מוצר עם טקסט או לוגו | אסור `scaleX(-1)`. מבקשים קומפוזיציה חלופית |

## 4. טיפוגרפיה עברית

### 4.1 גופנים (המלצה, לא העתקה מ-MALINVO)
התמה הישנה השתמשה ב-Rubik + Heebo. כדי לבדל את המותג החדש ולהתאים לקטגוריית wellness/spa שקטה:

| תפקיד | חינמי (מומלץ להתחלה) | פרימיום (שלב מותג) |
|---|---|---|
| כותרות | **Assistant** במשקל 700/800 (variable, 200–800, עברית ולטינית מתואמות), או Noto Sans Hebrew 600–700 | **Ploni** (AAA) 600–700, או **FbSpoiler** (Fontbit) למראה נקי-יוקרתי |
| גוף | **Assistant** 400/600, או Noto Sans Hebrew 400/500 | Ploni 400/500 |
| מספרים ומחירים | אותו גופן עם `font-variant-numeric: tabular-nums` בעגלה ובמחירים | — |

- מגבילים לשני משקלים בגוף ושניים בכותרות (או קובץ variable אחד) כדי לשמור על LCP במובייל.
- Heebo ו-Rubik עדיין אפשריים, אבל הם "הגופן של כל חנות דרופשיפינג ישראלית". Assistant ו-Noto נראים פחות גנריים.

### 4.2 תיקונים מספריים
- **אין `letter-spacing` ואין `text-transform:uppercase` על עברית.** אין בעברית אותיות רישיות, ו-tracking שובר את צורת המילה. השורות שצריך לאפס תחת `:lang(he)`: 22 (`h1–h4: -.01em`), 30 (`.eyebrow`), 83 (`.mega__col h4`), 145 (`.card__media::after`), 183 (`.press__inner`), 213 (`.footer__col h4`). שורות 65 ו-184 (לוגו ו-press logos בלטינית) נשארות, אבל בתוך `lang="en"`.
- במקום uppercase, מבדילים eyebrow או כותרת משנה דרך משקל (600), צבע (`--muted` או `--accent`) וגודל.
- `line-height`: כותרות 1.1 (שורה 22) עולות ל-**1.2–1.25**, כי בעברית יש ניקוד, ו-ל' עולה מעל השורה. גוף 1.5 (שורה 18) עולה ל-**1.65**.
- גודל: העברית נראית קטנה יותר באותו px. גוף 16px עולה ל-**17px**, וטקסט מיקרו לא יורד מ-**.85rem** (היום `.72rem` ו-`.78rem` בשורות 30, 83, 148, 213, 230 קטנים מדי).
- כותרות: `font-weight:500` (שורה 22) חלש בעברית. עוברים ל-**600–700**.
- `text-wrap: balance` לכותרות ו-`text-wrap: pretty` לפסקאות, כדי למנוע מילה בודדת בשורה האחרונה.
- `--font` (שורה 12): `"Assistant", "Noto Sans Hebrew", "Arial Hebrew", Arial, system-ui, sans-serif`. ב-fallback, Arial מכיל עברית סבירה בווינדוס ו-Arial Hebrew זמין ב-iOS.

### 4.3 אירוח עצמי מול ה-CSP
- ה-CSP (index.html שורה 7) הוא `default-src 'self'` בלי `font-src`, ולכן **Google Fonts ייחסם**. זה מצוין: מארחים בעצמנו.
- מורידים woff2 (variable) ומחלקים ל-subset כפול: `hebrew` (U+0590–05FF, U+FB1D–FB4F, U+20AA) ו-`latin` בסיסי, עם `unicode-range` בכל `@font-face`. כל קובץ צריך להיות קטן מ-~35KB.
- `font-display: swap` + `<link rel="preload" as="font" type="font/woff2" crossorigin>` **רק** ל-subset העברי של משקל הגוף.
- `size-adjust` / `ascent-override` על `@font-face` של ה-fallback (Arial), כדי לצמצם CLS ב-swap.
- **ב-Shopify:** הקבצים יושבים ב-`assets/` ונטענים דרך `asset_url`, שמגיש מ-`/cdn/shop/...` על דומיין החנות (צריך לוודא בפועל). את ה-CSP הקשיח ב-meta כנראה נסיר בתמה, כי Shopify מזריקה סקריפטים משלה. ראו פרק 04. לגופנים פרימיום צריך רישיון web שמאפשר self-hosting.

## 5. מובייל קודם (תנועה ישראלית ממודעות מטא)

- **רוב הכניסות מגיעות מה-in-app browser של פייסבוק ואינסטגרם.** `78vh/70vh` (שורות 114, 260) קופצים כשסרגל הכתובת משתנה, ולכן עוברים ל-`svh`. בודקים בפועל בתוך WebView ולא רק ב-Chrome.
- סדר קריאה במובייל: הכותרת מיושרת ימינה, וה-CTA הראשי ברוחב מלא (`.btn--block`) מתחת לטקסט. לא מיישרים מרכז-מרכז סתם, כי פסקה מרוכזת בעברית קשה לקריאה.
- אזור האגודל: ההמבורגר בימין למעלה, העגלה בשמאל למעלה, ו**סרגל CTA דביק בתחתית** ("הוספה לסל · 89 ₪") שמופיע אחרי גלילה מעבר ל-Hero. כפתור WhatsApp צף (נפוץ ומצופה בישראל) ממוקם ב-inline-end (שמאל למטה) ולא חוסם את הסרגל הדביק.
- מטרות מגע לפחות **44px**. היום קטנים מדי: `.swatch` 18px (155), `.qty button` 30px (227), `.slider-dots button` בגובה 3px (120) ו-`.announcement__nav` (59). מגדילים את אזור הלחיצה עם padding או `::before`, בלי לשנות את הגודל הוויזואלי.
- inputs ב-16px לפחות, כדי ש-iOS לא יעשה zoom. `inputmode="tel"` לטלפון ו-`autocomplete` מתאים.
- אפקטים שתלויים ב-hover (mega menu 80, `.card__alt` 147) לא קיימים במגע. לא מסתירים מאחוריהם מידע.
- ביצועים: ה-LCP הוא תמונת ה-Hero, ולכן `fetchpriority="high"`, AVIF/WebP ו-`srcset`. גופן אחד ב-preload. בלי סליידר אוטומטי בשקופית הראשונה עד אינטראקציה, או לפחות `prefers-reduced-motion` (קיים בשורה 267).
- פס אמון מתחת ל-Hero (`.trust`, 2×2 במובייל): משלוח חינם, החזרה, תשלומים, שירות בעברית. זה מה שמשנה המרה בקהל ישראלי.

## 6. סדר ביצוע מוצע
1. `lang/dir`, גופנים ו-tokens טיפוגרפיים (§0, §4).
2. המרת CSS לוגית לפי הטבלה ב-§1.1 והגדרת stylelint.
3. drawers start/end, ‏SVG chevrons ו-`.icon--dir`.
4. JS: ‏SIGN בסליידר ובביקורות, או מעבר ל-scroll-snap. ‏`Intl` ל-₪ ו-`<bdi>`.
5. QA ידני: iPhone Safari, Android Chrome, Facebook in-app ו-Instagram in-app, וגם החלפה זמנית ל-`dir="ltr"` כדי לוודא שהקוד דו-כיווני.
