# 05 · במאי תמונות: רשימת צילומים לדף MEYLI MAX™

תאריך: 6.12.2026. תפקיד: ארט דיירקשן, צילום מוצר והפקת תמונות AI.
שלב תכנון. עשיתי 2 בדיקות יצירה בלבד (פירוט בסעיף 0). לא נגעתי בקבצי האתר.

**קרדיטים ב-Creative Claw:** 96 בתחילת העבודה, **72 עכשיו** (2 תמונות × 12).
Nano Banana 2 ב-2K עולה 12 קרדיטים לתמונה. כלומר 72 = 6 תמונות בלבד. לסט המלא צריך בערך 700-900 קרדיטים (ראו סעיף 5). הבריף אומר "בלי הגבלת תקציב", אז צריך לטעון קרדיטים לפני ההפקה.

---

## 0. תוצאות שתי הבדיקות (בכנות)

קבצים מקומיים: `research/pdp-rebuild/meeting/img-tests/`.

### בדיקה 1: יד מחזיקה, מים זורמים (שחור), 4:5, 2K
- URL: https://cdn.creativeclaw.co/u/5347c0db/images/58a0a999-834a-44d2-8f43-cc3bb5c15d1d.jpg
- קובץ: `img-tests/test1-inhand-spray-black.jpg`
- מודל: `image/nano-banana-2`, רפרנס 1 = התמונה האמיתית `IMG_9823.JPG`, רפרנס 2 = `imagery/05-branded/master-black-studio.png`.
- **מה עבד:** הראש האובלי עם החור באמצע נכון. טבעת קרם עם 2 שורות נקבים נכונה. ידית ישרה, גריפ עם גומות, יחסים נכונים. הזרם יוצא רק מהטבעת, והחור נשאר ריק. יד טבעית עם 5 אצבעות. אור ואווירה של ספא, ברמה של המותג המוביל.
- **מה נכשל:**
  1. מעטפת הראש יצאה **אפורה-כסופה** בחלק העליון, לא שחור מט כמו הידית. זו טעות צבע.
  2. **האגודל מכסה את סוף הלוגו** (רואים "MEYLI" בלי האות האחרונה והקו מעליה). הלוגו עצמו בגודל ובמיקום נכונים, כסוף.
- **תיקון:** עריכה אחת ממוקדת על אותה תמונה (לא יצירה מחדש): "make the whole head shell the same matte black as the handle" + להזיז את היד למטה, אל הגריפ בלבד. אם הלוגו עדיין חלקי: למחוק אותו ולהדביק מחדש עם `brand_logo.py` (הידית כמעט חזיתית, אז זה אפשרי).
- **ציון:** 7.5/10. אחרי תיקון אחד זו תמונת גלריה 2.

### בדיקה 2: תמונה ראשית לבנה על טרוורטין + מחסנית, 1:1, 2K
- URL: https://cdn.creativeclaw.co/u/5347c0db/images/bcd1906a-fbf7-4d52-afa7-bda7da346083.jpg
- קובץ: `img-tests/test2-hero-white-travertine.jpg`
- מודל: `image/nano-banana-2`, רפרנס 1 = `master-white.png`, רפרנס 2 = `IMG_9823.JPG` (רק לאמת של הטבעת), רפרנס 3 = `supplier-cartridge-front.jpg`.
- **מה עבד, וזה חשוב:** התמונה תיקנה לבד את הטעות של הספק. הטבעת יצאה **קרם עם 2 שורות נקבים** (לא כסופה וצפופה כמו ברנדר של הספק). הגריפ **כסוף עם גומות**, הברגה כסופה, הלוגו **"MEYLĪ" חד, נכון, עם הקו מעל ה-I**, כסוף, ממורכז, מעל התפר. מעטפת לבנה מט. זו התמונה הכי טובה של המוצר הלבן שיש לנו בפרויקט.
- **מה נכשל:**
  1. המחסנית **קצרה ועבה מדי**: בערך 0.55 מאורך הידית, צריך בערך 0.9. גם הנקבים גדולים מדי.
  2. הראש עומד על ההברגה. זה מקובל בפרסום, אבל לא יציב במציאות.
- **תיקון:** עריכה אחת: "make the cartridge longer and slimmer: 0.9 of the handle length, narrower than the handle, finer perforation". או להחליף את המחסנית בגזיר אמיתי (`imagery/01-source-assets/filter-cartridge/derived-cartridge-cutout.png`) עם PIL.
- **ציון:** 8.5/10. אחרי תיקון המחסנית זו תמונת גלריה 1 בלבן.

**המסקנה מהבדיקות:** Nano Banana 2 עם התמונה האמיתית + מאסטר של הצבע כרפרנסים שומר על הגיאומטריה ועל הלוגו מספיק טוב לסצנות. הכשלים הם בפרטים קטנים (צבע מעטפת, יד על הלוגו, יחס מחסנית), ומתקנים אותם בעריכה ממוקדת אחת. לכן: **סצנות ב-AI, פאקשוטים על לבן נשארים גזירים אמיתיים** (סעיף 3).

---

## 1. עשר ההמלצות שלי (החשובה ראשונה)

1. **תמונה ראשית חדשה לכל צבע: המוצר על טרוורטין עם מחסנית לידו (C).** במובייל זו התמונה היחידה שרואים לפני גלילה. המחסנית לידו מסבירה "יש פילטר" בלי מילה. בדיקה 2 הוכיחה שזה עובד. הכוכבים (4.8 · 482) והחותם יבואו ב-HTML מעל התמונה, לא בתוך התמונה, כדי שהטקסט יהיה חד ונכון.
2. **להפעיל סוף סוף תמונות בגלריה.** היום `HEAD_PHOTOS = false` ב-`product-gallery.js`, כלומר הגלריה מציגה מסגרות ריקות. זה הדבר הכי זול ומשפיע לתקן.
3. **תמונת "ביד, עם מים" בכל צבע (C) כתמונה 2.** עונה על "איך זה נראה בשימוש ובאיזה גודל". בדיקה 1 הוכיחה שזה אפשרי.
4. **לזרוק שתי תמונות קיימות שהמוצר בהן שגוי:** `stream-black-closeup-*` ו-`hand-stream-black-*` מראות ראש עגול ומלא עם נקבים, בלי החור. זה לא המוצר שלנו. הן כרגע ברשימת הגלריה של השחור.
5. **פילטר משומש מול חדש: רק צילום אמיתי (D).** זו ההוכחה הכי חזקה בקטגוריה, ודווקא בגלל זה אסור לייצר אותה ב-AI. עד שיש צילום: תמונת הספק של המחסנית שלנו (A) עם הכיתוב "המחשה מהיצרן".
6. **שכבות הפילטר: עכשיו התמונה של הספק (A), אחר כך איור חתך שלנו (C), ובסוף רנדר תלת-ממד אמיתי (E).** התמונה של הספק מראה את המחסנית האמיתית שלנו, וזה עדיף על איור יפה של מחסנית אחרת.
7. **סט אחד, מראה אחד.** כל התמונות עם אותה שורת מראה: טרוורטין, חול, קרם, נחושת רכה, אור בוקר משמאל. כך הדף נראה כמו מותג ולא כמו אוסף.
8. **שתי גרסאות לכל תמונת מוצר: שחור ולבן.** כשבוחרים צבע, הגלריה מתחלפת. היום ללבן יש רק 3 תמונות. צריך שוויון.
9. **סרטונים אמיתיים (D) הם הפער הגדול.** UGC, התקנה ופתיחת קופסה דורשים צילום אמיתי. לא לייצר "לקוחות" ב-AI. עד שיש: מקום שמור, לא תמונות מתחרים עם אנשים שלהם.
10. **בקרת אמת לכל תמונה לפני שהיא עולה:** רשימת בדיקה קבועה (סעיף 3.1). תמונה יפה עם מוצר שגוי נפסלת.

---

## 2. רשימת הצילומים, מקום אחרי מקום

מקרא מקורות:
- **A** = תמונה קיימת בפרויקט (נתיב)
- **B** = תמונת מתחרה לשים כמו שהיא לבינתיים, ב-`site-he/assets/img/ref/`
- **C** = יצירה ב-Creative Claw (מודל + פרומפט מוכן)
- **D** = צריך צילום או וידאו אמיתי מהבעלים
- **E** = צריך כלי שאין לנו

גדלים: מאסטר תמיד 2K (2048 בצד הארוך). לאתר מייצאים WebP, 1200px לגלריה, 160px לתמונות ממוזערות, איכות 80.

### 2.1 הגלריה (ריבועי 1:1, כמו היום `--ar: 1/1`)

| # | מקום | מטרה | יחס וגודל | צבעים | מקור |
|---|---|---|---|---|---|
| 1 | גלריה 1: תמונה ראשית | "זה מוצר יוקרתי, ויש בו פילטר" | 1:1, 2048 → 1200 | שחור + לבן | **C** (נבדק בלבן). גיבוי: A `imagery/04-approved/ready/head-black-square.webp`, `head-white-square.webp` (גזירים אמיתיים על לבן) |
| 2 | גלריה 2: ביד, מים זורמים | שימוש וגודל אמיתי | 1:1 (מייצרים 4:5 וחותכים) | שחור + לבן | **C** (נבדק בשחור) |
| 3 | גלריה 3: מקרו של הטבעת | החור באמצע, טבעת הקרם, 2 שורות נקבים. העיצוב הוא הסיבה לקנות | 1:1 | שחור + לבן | **C** |
| 4 | גלריה 4: הפילטר בתוך הידית | הידית פתוחה בתפר, המחסנית יוצאת. "מחליפים בלי כלים" | 1:1 | לבן קודם (יש וידאו אמיתי של לבן), אחר כך שחור | **C** עכשיו, **D** בהמשך. A `imagery/04-approved/needs-owner-rights/filter-in-hand-square.webp` אם הבעלים מאשר זכויות לווידאו |
| 5 | גלריה 5: מה בקופסה | מוריד "מה בדיוק אקבל?" | 1:1 | שחור (הלבן בהמשך) | **A** `site-he/assets/img/box-contents-black-square.webp` (רק ראש + פילטר). אחרי תשובת הבעלים על הצינור והמתלה (שאלות 2-3 ב-`facts.md`): **D** צילום אמיתי, או **C** עם רפרנס של הצינור והמתלה |
| 6 | גלריה 6: ערכת שנה | ראש + 3 מחסניות, מופיע כשבוחרים את התוספת | 1:1 | שחור + לבן | **A** `site-he/assets/img/year-kit-black-square.webp`, `year-kit-white-square.webp` (גזירים אמיתיים, טובים) |
| 7 | גלריה 7: פילטר משומש מול חדש | הוכחה פיזית | 1:1 | – | **D**. בינתיים **A** `imagery/01-source-assets/filter-cartridge/supplier-cartridge-colour-after-use.jpg` עם "המחשה מהיצרן" |
| 8 | גלריה 8: ביקורת כתמונה | מי שרק מדפדף רואה ביקורת | 1:1 | רקע אחד | **C**: `render_html_image` (לא AI, טקסט מדויק) עם ציטוט אמיתי מ-`reviews-data.js`, על רקע טקסטורת טרוורטין |
| 9 | גלריה 9: וידאו התקנה / פתיחת קופסה | "אצליח להתקין?" | 1:1 או 4:5, עד 20 שנ' | – | **D** |

סדר מומלץ בגלריה: 1, 2, 3, 4, 6 (רק עם ערכת שנה), 5, 7, 8, 9.
להוציא מהגלריה: `hand-stream-black-square`, `stream-black-closeup-square` (מוצר שגוי). `head-black-stone-shelf-square`, `head-filter-stone-square`, `head-black-detail-square`, `head-white-stone-square` הן AI ישן: מותר להשאיר רק עד שהחדשות מוכנות, כי הטבעת בהן לבנה-זוהרת והלוגו חסר.

**שכבה מעל תמונה 1 (HTML, לא בתמונה):** בצד ימין למעלה: כוכבים "4.8 · 482 ביקורות". בצד שמאל למטה: החותם `site-he/assets/img/seal-30-gold.webp` קטן (72px). לא יותר משני תגים. בלי "הנמכר ביותר" ובלי "כפי שנראה ב".

### 2.2 אזור הקנייה

| # | מקום | מטרה | יחס וגודל | מקור |
|---|---|---|---|---|
| 10 | עיגולי צבע (שחור/לבן) | בחירת צבע | 1:1, 160px | **A**: חיתוך של הראש מתוך `head-black-square.webp` / `head-white-square.webp` |
| 11 | תמונות קטנות בכרטיסי ההצעה (ראש בלבד / ראש + ערכת שנה) | מה מקבלים בכל אפשרות | 1:1, 160px, רקע לבן | **A** `site-he/assets/img/thumb-head-black.webp`, `thumb-head-white.webp`, `thumb-year-black.webp`, `thumb-year-white.webp`. אייקון "×3 מחסניות" ב-SVG |
| 12 | חותם 30 יום | ערבות | שקוף, 240px | **A** `site-he/assets/img/seal-30-gold.webp` (נשאר, הבעלים אישר) |
| 13 | לוגו תשלום | אמון | כמו היום | **A** `pay-*.webp` |

### 2.3 סקשנים בגוף הדף

| # | סקשן | מטרה | יחס וגודל | צבעים | מקור |
|---|---|---|---|---|---|
| 14 | סרטונים של אנשים (UGC) | "בנות כמוך" | 9:16, 1080×1920 | – | **D** בלבד (יוצרות תוכן אמיתיות בגילוי נאות). **לא B**: לשים פנים של לקוחות של מתחרה כאילו הם שלנו זו הטעיה. בינתיים: 2-3 סרטוני מוצר קצרים בלי אנשים (מס' 26) |
| 15 | הבעיה: מה יש במים | אישה חופפת שיער, תוויות בעברית מעל (כלור, אבנית) ב-HTML | 4:5, 1080×1350 | – | **C** (אישה AI כדוגמנית, לא כ"לקוחה") |
| 16 | הבעיה: כרטיסים (ראש ישן עם אבנית, זכוכית עם כתמים) | בעיה שרואים בעין | 1:1, 600 | – | **D** (צילום בבית בישראל, הכי אמין). בינתיים **B** `research/pdp-study/images/04-problem-water/3_carefilter.jpg`, או **C** (ראש כרום ישן עם אבנית, בלי המוצר שלנו) |
| 17 | המנגנון: שכבות הפילטר | למה זה שווה את המחיר | 4:5 במובייל, 3:2 בדסקטופ | ניטרלי | עכשיו **A** `imagery/01-source-assets/filter-cartridge/supplier-cartridge-4-layers-infographic.jpg` (המחסנית שלנו). בהמשך **C** איור חתך ב-`gpt-image-2.5-sunburst`, תוויות ב-HTML. בסוף **E** |
| 18 | המנגנון: הידית פתוחה | איפה הפילטר יושב | 1:1 | לבן + שחור | שימוש חוזר בגלריה 4 |
| 19 | פילטר משומש מול חדש (סליידר) | הוכחה | 1:1, שני מצבים | – | **D** (מחסנית MEYLI אחרי חודש בבית). בינתיים **A** תמונת הספק, או **B** `research/pdp-study/images/02-used-vs-new-filter/4_carefilter.jpg` |
| 20 | השוואה: תמונה | MEYLI ליד ראש ישן עם אבנית | 4:5 | שחור | **C** (הראש הישן מומצא, MEYLI מהרפרנסים). **D** עדיף. בינתיים **B** `research/pdp-study/images/07-comparison/9_lurevis.jpg` |
| 21 | השוואה: טבלה | ראש העמודה | 1:1, 160px | – | **A** חיתוך `head-black-square.webp` + אייקון ראש מקלחת רגיל ב-SVG |
| 22 | התקנה ב-3 שלבים | "בלי כלים" | 1:1 × 3 | – | **D** (ידיים אמיתיות, צינור ישראלי). אפשר **C** (3 פריימים מאותה סצנה, אותה יד). בינתיים **B** `research/pdp-study/images/11-install-steps/6_nuaqua.png` |
| 23 | מה בקופסה (סקשן, ממוספר) | רשימה + תמונה | 4:5, 960×1200 | שחור | **A** `site-he/assets/img/box-contents-black-4x5.webp`, מספרים ב-HTML. אחר כך כמו מס' 5 |
| 24 | ערבות 30 יום | רגש + ביטחון | 4:5 במובייל, 16:9 בדסקטופ | לבן (שחור בגרסה ב') | **C** (אישה בחלוק מחזיקה את MEYLI בחיוך, אור בוקר) + החותם (A) ב-HTML |
| 25 | פס לייף סטייל / ספא (בין סקשנים) | אווירת יוקרה, "10 הדקות הכי טובות" | 21:9 בדסקטופ 2560×1097, 4:5 במובייל | שחור + לבן | **C**. בסיס קיים לבן: `imagery/03-generated/white-niche-composite/plate_niche_seedream_2k.png` (נישה ריקה, AI, כבר אושרה) |
| 26 | וידאו לולאה: מים מהטבעת | תנועה בגלריה ובסקשן ספא | 4:5, 6 שנ', בלי קול | שחור | **C** וידאו: `generate_video` מפריים מאושר (בדיקה 1 אחרי תיקון). לפי Creative Claw: תמיד תמונה קודם |
| 27 | תמונות בביקורות | הוכחה חברתית | 1:1 | – | **D**. **לבדוק** את `site-he/assets/img/review-photo-*.webp`: אם אחת מהן AI או לא של לקוח אמיתי, להוריד אותה |
| 28 | כפתור סיום | תזכורת למוצר | 4:5 | לפי הצבע שנבחר | **A** שימוש חוזר בגלריה 1 |
| 29 | בר קנייה דביק | תמונה קטנה | 1:1, 96px | לפי צבע | **A** `thumb-head-*.webp` |
| 30 | עגלה (מגירה) | שורת מוצר | 1:1, 160px | לפי צבע | **A** `head-black-card.webp`, `head-white-card.webp`, `filters-3-card.webp` |
| 31 | תמונת שיתוף (OG) | שיתוף בוואטסאפ | 1200×630 | שחור | **A** חיתוך של גלריה 1 החדשה (במקום `og-meyli.jpg`) |
| 32 | סיבוב 360° / AR | לסובב את המוצר | 3D | – | **E**: מודל תלת-ממד אמיתי ב-Blender או KeyShot לפי מידות מהמוצר (אין לנו מידות בס"מ), ותצוגה עם `model-viewer`. `image_to_3d` של Creative Claw רק כניסוי: החור והטבעת כמעט תמיד יוצאים עקומים |
| 33 | חתך מחסנית אמיתי | שכבות בדיוק | 3:2 | – | **E**: רנדר KeyShot/Blender, או צילום מאקרו של מחסנית חתוכה (D). עד אז מס' 17 |

### 2.4 פרומפטים מוכנים לכל מקום C

**משפט המוצר. מדביקים אותו כמו שהוא בכל פרומפט.**

שחור:
> the MEYLI MAX handheld filter shower head in matte charcoal-black: a hollow upright stadium-shaped ring head with an empty through-hole in the middle you can see straight through, a flat pale cream satin spray ring with exactly two rows of tiny pin-hole nozzle dots, a thin warm-grey bezel outside and a grey inner rim inside the ring, the whole head shell the same matte black as the handle, a straight smooth cylindrical matte black handle with the small thin serif wordmark "MEYLĪ" printed in metallic silver, centred on the front of the handle just above the seam, then a matte black grip section covered in small round dimples, and a short black thread at the bottom; about 28 cm long; no buttons, no dial, no LED, no chrome

לבן:
> the MEYLI MAX handheld filter shower head in matte white: a hollow upright stadium-shaped ring head with an empty through-hole you can see straight through, a flat pale cream satin spray ring with exactly two rows of tiny pin-hole dots, a thin mid-grey bezel inside and outside the ring, a straight smooth matte white cylindrical handle with the small thin serif wordmark "MEYLĪ" printed in metallic silver centred on the front just above the seam, then a satin silver aluminium-look grip section covered in small round dimples, and a short silver thread at the bottom; about 28 cm long; no buttons, no dial, no LED

**שורת המראה (סוף כל פרומפט):**
> Shared look: soft warm morning daylight from the upper left, travertine sand, cream and soft copper tones, calm spa luxury.

**סוף קבוע לכל פרומפט:**
> Exactly one product. Keep shape, proportions, colours and the logo exactly as in Image 1; the logo stays the same small silver mark, never new words. No text, badges or watermarks anywhere except the logo on the product.

**רפרנסים (תמיד באותו סדר):**
- שחור: Image 1 = `research/product_images_with_our_logo/IMG_9823.JPG` (העלה: https://cdn.creativeclaw.co/u/5347c0db/images/6b8a244f-6745-430b-85fd-9c278629efec.jpg), Image 2 = `imagery/05-branded/master-black-studio.png` (https://cdn.creativeclaw.co/u/5347c0db/images/c378e0fa-8053-4835-9a0c-9b6ee672373e.png).
- לבן: Image 1 = `imagery/05-branded/master-white.png` (https://cdn.creativeclaw.co/u/5347c0db/images/773e8dc1-d7d6-4807-a69c-981959978d3e.png), Image 2 = `IMG_9823.JPG` "only as truth for the cream spray ring with two dot rows".
- מחסנית: `imagery/01-source-assets/filter-cartridge/supplier-cartridge-front.jpg` (https://cdn.creativeclaw.co/u/5347c0db/images/a31529bd-217b-4c64-b999-15b3455250ba.jpg), עם המשפט: "a slim light-grey speckled cylinder with a fine regular perforation and white end caps, narrower than the handle, about 0.9 of the handle length (length to diameter about 5.5 : 1)".

הגדרות ברירת מחדל: `image/nano-banana-2`, `extras.resolution: "2K"`, `extras.thinking_level: "high"`, תמונה אחת לכל קריאה.

| # | פרומפט (אחרי "Image 1 is ... Image 2 is ..." ומשפט המוצר) |
|---|---|
| 1 גלריה ראשית | Advertising hero photograph, first image of a premium beauty product page. The shower head stands upright and level, head up, on a warm honed travertine plinth, filling about 70% of the frame height, front view turned very slightly to the right. Beside it on the plinth, lying horizontally at the right, one replacement filter cartridge exactly as in Image 3 [משפט המחסנית]. Softly graded warm sand-to-cream backdrop with open space above. One big soft light from the upper left, a thin line of light along the right edge of the handle, one soft contact shadow. Long lens at mid height, all sharp. Ratio 1:1. (נבדק בלבן) |
| 2 ביד עם מים | One adult woman's hand, five natural fingers, bare wrist, no jewellery, holds the handle low on the dimpled grip only, below the logo, so the front of the handle and the full silver "MEYLĪ" logo face the camera uncovered. The head is angled slightly down and forward; fine soft streams of water come only from the cream nozzle ring, an oval curtain of thin streams, the centre hole stays empty and open. Calm spa bathroom, warm travertine wall softly out of focus, a little steam, window light from the left. Ratio 4:5. (נבדק בשחור. התיקונים כבר בפנים) |
| 3 מקרו טבעת | Close-up macro product photograph of the head only, three-quarter view from slightly above, filling the frame. Show the depth of the head and its inner wall, the empty stadium-shaped hole with soft travertine light behind it, the pale cream satin spray ring with two neat rows of tiny pin-hole dots, a few water droplets on the matte shell. Shallow depth of field, the dots in sharp focus. Handle top only, logo not in frame. Ratio 1:1. |
| 4 ידית פתוחה | Product photograph on a travertine surface. The shower head lies diagonally; the grip section is unscrewed at the seam and pulled 4 cm away from the handle, and the filter cartridge [משפט המחסנית] slides halfway out of the open handle tube. Clean, dry, no water. Top-down at 30 degrees, soft daylight. Logo visible on the handle above the seam. Ratio 1:1. רפרנס נוסף: `imagery/01-source-assets/video-frames/white-filter-change_t02.40s_sharp33.png` "for how the handle opens only". |
| 15 בעיה: חפיפה | Beauty photograph: a woman in her early 30s with long dark wavy hair rinses her hair in a warm travertine shower, eyes closed, calm, seen from the side at shoulder height; the MEYLI MAX in her raised hand is partly visible, water falling. Lots of soft steam, open space on the left for labels. No text in the image. Ratio 4:5. (רפרנס המוצר כמו בשחור) |
| 20 השוואה | Two shower heads lie side by side on a folded cream towel on travertine, top-down: on the left an old round chrome shower head with white limescale crust around its nozzles and dull water spots; on the right the MEYLI MAX, clean, front facing up, logo readable. Even soft daylight, honest documentary look. Exactly these two objects. Ratio 4:5. |
| 24 ערבות | Lifestyle photograph: a woman in a soft white robe stands in a bright travertine bathroom in morning light and holds the white MEYLI MAX at chest height in one hand, front and logo toward the camera, relaxed genuine smile, looking at the product. Plain wall on the right half for the seal and text. No text. Ratio 4:5 (ועוד 16:9). |
| 25 פס ספא | Wide interior photograph: a recessed travertine shower niche with a narrow stone shelf, morning sun beam from the left, light steam; the MEYLI MAX hangs on a slim wall holder at the right third, front view, water off, a small copper bowl and an olive branch on the shelf. Large calm empty area on the left for a headline. Ratio 21:9 (ועוד 4:5 למובייל). עריכה על `plate_niche_seedream_2k.png` כ-Image 1 במקום יצירה מאפס |
| 17 שכבות (C) | מודל `image/gpt-image-2.5-sunburst`: Clean technical illustration in a photographic style: the filter cartridge [משפט המחסנית] shown as a cut-away roll, a quarter removed, revealing four wrapped layers from outside to inside, each a slightly different texture: a thin silver-grey mesh, a white non-woven fabric, a black activated carbon fibre layer, a soft white cotton core. Warm cream background, soft shadow. No text, no labels, no numbers. Ratio 4:5. התוויות (שמות "סט B" מ-`facts.md`) ב-HTML. בלי אחוזים |
| 8 ביקורת | `render_html_image`: ציטוט אמיתי אחד, שם פרטי, 5 כוכבים, על רקע טרוורטין. טקסט בעברית בדיוק מילה במילה |
| 26 וידאו | `generate_video` לפי workflow `product-video`: פריים = מס' 2 המאושר, "water streams flow gently from the ring, slow drift of steam, camera still", 6 שנ', 4:5 |

---

## 3. איך שומרים על המוצר והלוגו מדויקים בכל התמונות

1. **רפרנסים קבועים, באותו סדר, בכל קריאה** (סעיף 2.4). התמונה האמיתית `IMG_9823.JPG` היא האמת לטבעת, לגומות ולצבע. המאסטרים ב-`imagery/05-branded/` הם האמת ללוגו ולצבעים של הלבן.
2. **אותו משפט מוצר מילה במילה** בכל פרומפט. כולל מה שאין: כפתורים, LED, כרום. לציין "the whole head shell the same matte black as the handle" (נכשל בבדיקה 1).
3. **עריכה ולא יצירה מחדש.** כשפרט אחד שגוי: עריכה ממוקדת אחת על אותה תמונה ב-`nano-banana-2` ("Keep everything unchanged. Only ..."). לא מתחילים מאפס, כי כל יצירה חדשה מגרילה טעויות חדשות.
4. **הלוגו:**
   - בגודל גלריה, לוגו של AI מתקבל רק אם עבר את הבדיקה (5 אותיות, קו מעל ה-I, כסוף, ממורכז, מעל התפר). בבדיקה 2 הוא עבר.
   - אם הוא שגוי, או בכל צילום קרוב שהלוגו בו רחב מ-60px: מוחקים אותו (עריכה: "remove the print from the handle, plain matte surface") ומדביקים את הקובץ הרשמי עם `imagery/05-branded/tools/brand_logo.py` (`composite(...)`: רוחב 0.50 מרוחב הידית, רווח 0.27 מעל התפר, דיו `metallic`). צריך לסמן ידנית ציר ידית, רוחב וגובה התפר לכל תמונה.
   - `brand_logo.py` עוטף על גליל חזיתי. לכן **בוחרים זוויות שבהן הידית פונה למצלמה**. בזווית חדה (מס' 3, 4) עדיף שהלוגו לא יהיה במסגרת.
   - יד אף פעם לא על הלוגו: מחזיקים בגריפ בלבד.
5. **פאקשוט על לבן ותמונות קטנות באזור הקנייה = גזירים אמיתיים (A), לא AI.** כך החליט הפאנל הקודם ("Products are never AI" ב-`imagery/04-approved/ready/MAPPING.md`). אני ממליץ לשנות את הכלל **רק לסצנות** (גלריה 1-4, סקשנים), כי הבדיקות עברו. זו החלטה של הבעלים.
6. **מחסנית:** לציין יחס 0.9 מהידית ו-5.5:1. אם יוצאת שגויה, להדביק את הגזיר האמיתי `derived-cartridge-cutout.png` עם PIL ולא לנסות שוב ושוב.
7. **שמירה ב-Creative Claw:** כל תמונה מאושרת מקבלת שם ותגית `meyli-pdp` + מס' המקום + צבע. כך הווידאו והמודעות משתמשים בדיוק באותו פריים.

### 3.1 רשימת בדיקה לכל תמונה (מ-`imagery/02-briefs/PRODUCT-TRUTH.md`)
- החור באמצע ריק, בצורת אצטדיון (צדדים ישרים), לא אליפסה.
- טבעת קרם סאטן, 2 שורות נקבים. לא כרום, לא כסוף צפוף, לא זוהר.
- שחור: מעטפת, ידית וגריפ באותו שחור מט. לבן: מעטפת לבנה, **גריפ והברגה כסופים**.
- ידית ישרה, תפר אחד, גומות עגולות (לא חריצים).
- לוגו "MEYLĪ" כסוף, ממורכז, מעל התפר, לא מכוסה.
- מוצר אחד, יד עם 5 אצבעות, צל במקום שהמוצר נוגע.
- בלי טקסט בתוך התמונה. כל טקסט ב-HTML.

---

## 4. מה אני צריך מהמומחים האחרים

- **קופי:** כותרות קצרות לשכבות HTML (תוויות בעיה, שמות שכבות, "המחשה מהיצרן", 3 שלבי התקנה). ציטוט ביקורת אמיתי אחד לגלריה 8.
- **עיצוב:** אישור יחסים: גלריה 1:1, סקשנים 4:5 במובייל. מקום ומידה לתגים מעל תמונה 1 (כוכבים + חותם). רכיב סליידר "חדש / אחרי חודש". הפעלת `HEAD_PHOTOS`.
- **הצעה (offer):** האם הכרטיס "ערכת שנה" מציג 3 מחסניות (כמו היום, A). לא לשנות את התמונה בלי לשנות את ההצעה.
- **מהבעלים (D):**
  1. מחסנית MEYLI אחרי כחודש שימוש + אחת חדשה, צילום בטלפון באור יום (הכי חשוב).
  2. צילום של כל מה שבקופסה, מלמעלה, על שולחן בהיר. ותשובה: איזה צינור ואיזה מתלה (שאלות 2-3).
  3. וידאו קצר: פותחים את הידית ומוציאים את המחסנית. ואישור זכויות לווידאו הלבן הקיים.
  4. 3 צילומי התקנה בידיים במקלחת אמיתית.
  5. ראש מקלחת ישן עם אבנית מבית בישראל (להשוואה ולבעיה).
  6. 2-3 יוצרות תוכן לסרטוני UGC.
  7. מידות אמיתיות בס"מ (בשביל רנדר תלת-ממד, E).
- **קרדיטים:** טעינה של Creative Claw לכ-900 קרדיטים.

---

## 5. סיכונים ומה לא הייתי עושה

- **לא** לייצר ב-AI פילטר משומש, לפני/אחרי של שיער או עור, או "לקוחות". זו הטעיה, וזה גם מסוכן מול Meta.
- **לא** לשים תמונות UGC של מתחרים (פנים של אנשים אחרים עם מוצר אחר) כאילו הן שלנו. תמונות B מתאימות רק לסקשנים "טכניים" (התקנה, השוואה, אבנית) ורק לבינתיים.
- **לא** להעלות תמונות B שיש בהן טענות שאין לנו (FDA, 200% לחץ, אחוזים). הקבצים שהצעתי ב-B נבחרו בלי טענות כאלה, אבל יש בהם טקסט באנגלית או לוגו של המתחרה. עדיף לחתוך את הלוגו לפני שמעלים.
- **לא** לכתוב טקסט בתוך תמונות AI. עברית במודל יוצאת שגויה, וטקסט בתמונה לא נגיש ולא מתורגם.
- **סיכון קרדיטים:** 72 קרדיטים = 6 תמונות. הערכה לסט: בערך 15 מקומות C × 2 צבעים × 1.5 ניסיונות ≈ 45-50 תמונות ≈ 600 קרדיטים, ועוד וידאו ≈ 100-300. בלי טעינה אי אפשר להפיק.
- **סיכון עקביות:** כל יצירה מגרילה פרטים. הפתרון: עריכה ממוקדת, רשימת בדיקה, והדבקת לוגו ומחסנית בקוד כשצריך.
- **סיכון תלת-ממד:** סיבוב 360° מ-AI (image_to_3d) ייצא עם חור וטבעת עקומים. עדיף בלי 360 מאשר 360 שגוי.

---

## נספח: כמה מקומות מכל מקור (מקור ראשי)

| מקור | מספר | מקומות |
|---|---|---|
| A קיים | 12 | 5, 6, 10, 11, 12, 13, 21, 23, 28, 29, 30, 31 |
| B מתחרה (רק זמני) | 0 ראשי, 4 זמניים | 16, 19, 20, 22 |
| C Creative Claw | 11 | 1, 2, 3, 4, 8, 15, 17, 20, 24, 25, 26 (+ 18 שימוש חוזר ב-4) |
| D צילום אמיתי | 7 | 7, 9, 14, 16, 19, 22, 27 |
| E כלי חסר | 2 | 32, 33 |

(מס' 20 הוא C עם D עדיף. מס' 18 הוא שימוש חוזר במס' 4. כל מקום C שהוא תמונת מוצר נעשה פעמיים: שחור ולבן.)
