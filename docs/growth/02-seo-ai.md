# 02 · SEO וחיפוש AI (Google, Google Shopping, ChatGPT, Perplexity, AI Overviews)

נכתב ב-3.12.2026. הבדיקה נעשתה על האתר החי https://malinvo.com (תבנית "MEYLI v1"), על קוד המקור ב-`site-he/` ועל `scripts/build_theme.py`.
שיטה: קוד מקור גולמי ו-DOM מרונדר דרך דפדפן Playwright נקי, robots.txt, sitemap.xml, נתוני המוצרים (`/products/<handle>.js`), ו-Google Trends לישראל (HasData, 12 חודשים ו-5 שנים).
המסמך הוא מחקר בלבד. לא שיניתי קבצים באתר.

---

## תקציר בשורה אחת

לגוגל ול-AI כמעט אין מה לאנדקס היום: 6 מתוך 9 עמודי התוכן מוגדרים כ-canonical של דף הבית (בגלל כתובות ה-`/?view=`), עמוד הפילטרים מסומן `noindex`, במפת האתר יש 10 כתובות שמחזירות 404, אין אף שורה של נתונים מובנים, ותיאורי המוצר ב-Shopify (שמזינים את Google Shopping, את קטלוג Meta ואת סוכני ה-AI) עדיין כוללים "MALINVO Nova" וטענות אסורות.
**המעבר ל-meyli.co.il צריך לקרות לפני כל עבודת SEO אחרת.** לאתר אין כמעט היסטוריה, אז זה הזמן הכי זול לעבור.

---

## 1. אבחון

### 1.1 מה מצאתי באתר החי

| # | בעיה | ראיה | חומרה |
|---|---|---|---|
| A | **כל עמודי ה-`/?view=` מצביעים ב-canonical לדף הבית** | `/?view=faq`, `learn`, `about`, `collection`, `policies`, `quiz` מחזירים כולם `<link rel="canonical" href="https://malinvo.com/">`. גוגל יראה בהם עותקים של דף הבית ולא יאנדקס אותם. השאלות הנפוצות והמדריכים, שהם בדיוק התוכן שמנועי AI מצטטים, לא קיימים מבחינת גוגל. | קריטית |
| B | **כל הקישורים הפנימיים מובילים לכתובות שאינן canonical** | התפריט והפוטר מקשרים ל-`/?view=...` (נבדק ב-DOM). הסמכות של האתר זורמת לכתובות שגוגל ממזג לדף הבית. | גבוהה |
| C | **`/products/filters-3` מסומן `noindex,nofollow`** | `<meta name="robots" content="noindex,nofollow">` בקוד הגולמי. הוא גם לא מופיע ב-sitemap של המוצרים. הסיבה הסבירה: המוצר במצב Unlisted, או שיש לו metafield `seo.hidden`. (ב-`year-pack-addon` ה-noindex נכון ויש להשאיר אותו.) | גבוהה |
| D | **ב-sitemap יש 10 כתובות 404** | `sitemap_pages_1.xml` מפרט את `/pages/contact`, `faq`, `about`, `accessibility`, `refund-policy`, `shipping-policy`, `privacy-policy`, `terms-of-service`, `track`, וכולן מחזירות 404. גם `/collections/frontpage` ו-`/collections/all` מחזירים 404. הסיבה: העמודים קיימים בחנות מהתבנית הישנה, אבל לתבנית החדשה אין `page` או `collection` template. ב-Search Console זה יופיע כ"Submitted URL not found". | גבוהה |
| E | **אין נתונים מובנים בכלל** | 0 בלוקים של `application/ld+json` בכל העמודים, גם אחרי רינדור JS. אין Product, Offer, Organization או BreadcrumbList. ה-layouts הם HTML סטטי, ולכן לא מקבלים את מה שתבנית כמו Dawn מוסיפה אוטומטית. | גבוהה |
| F | **title ו-description סטטיים בעמוד המוצר** | בקוד הגולמי של `/products/filters-3` כתוב `<title>ראש המקלחת המסנן | MEYLI</title>`, ה-description של הראש וגם `<h1>ראש המקלחת המסנן</h1>`. ה-JS מתקן את זה רק אחרי הטעינה. גם ה-H2 בעמוד הפילטרים מדברים על הראש ("ראש המקלחת מקרוב", "השוואה מהירה"). | בינונית-גבוהה |
| G | **תיאורי המוצר ב-Shopify ישנים ומפרים את כללי הטענות** | `shower-head`: "כלור שיורי", "גם בבתים עם לחץ מים נמוך", "יוני כסף". `filters-3`: "פילטר רזרבי ל-**MALINVO Nova**", "מומלץ להחליף כל **2-3 חודשים**". הטקסט הזה מזין את Google Merchant Center, את קטלוג Meta, את `agents.md` ואת ה-UCP של Shopify, כלומר את מה שסוכני AI קוראים. | קריטית (מותג ומשפט) |
| H | **שם החנות עדיין MALINVO** | `https://malinvo.com/llms.txt` ו-`/agents.md` (Shopify מייצר אותם אוטומטית) נפתחים ב-"Agent Instructions - MALINVO". | גבוהה ל-AI |
| I | **SKU ו-GTIN** | ה-SKU הם UUID (`5b868450-...`). ה-barcode `7445036687697` ו-`313103455463` לא נראים כמו GTIN רשום של המותג. ב-Merchant Center זה יגרום לשגיאות "Invalid GTIN" או לדחייה. | בינונית |
| J | **Placeholders גלויים** | בשאלות הנפוצות מופיע "מה המידות והמפרט?" עם `{{מידות}}`, `{{משקל}}` וכו'. זה פוגע באמון, ומנועי AI ומודלים עלולים לצטט את זה. | בינונית |
| K | **ההדר והפוטר נבנים ב-JS** | ב-HTML הגולמי יש רק `<div data-site-header></div>`. בדף הבית יש 6 קישורי `<a>` בקוד הגולמי. גוגל מרנדר JS, אבל רוב סורקי ה-AI (GPTBot, ClaudeBot, PerplexityBot) לא מריצים JS, ולכן לא רואים את הניווט. התוכן העיקרי כן נמצא ב-HTML, וזה טוב. | בינונית |
| L | **H1 של דף הבית בלי מילת חיפוש** | "טיפוח שמתחיל מהמים". אין "ראש מקלחת", "דוש" או "פילטר". | בינונית |
| M | **עמוד 404 באנגלית** | `lang="en"`, "Not Found". הסיבה: אין `templates/404`. | נמוכה |
| N | **og:url חסר**, תמונת OG אחת לכל העמודים | | נמוכה |
| O | **בוטים של AI אולי נחסמים** | curl עם User-Agent של `OAI-SearchBot` ושל דפדפן רגיל קיבל **403 (אתגר Cloudflare של Shopify)**, ו-Googlebot קיבל 200. מ-IP לא רשמי הבדיקה לא מכריעה, כי בוטים אמיתיים מאומתים לפי IP. צריך לאמת מול ChatGPT ו-Perplexity עצמם (משימה T-22). | לבדיקה |
| P | **מחירים מחוקים בעמוד המוצר** | ב-DOM של עמוד המוצר מופיעים `₪ 499`, `₪ 698`, `₪ 699`, `₪ 1047` מתוך ווידג'ט BundleUp. צריך לוודא שאין מחיר מחוק או מחיר "לפני" שלא נמכר בפועל: זה סותר את CONTENT-BRIEF, ו-Merchant Center בודק התאמת מחיר מול עמוד הנחיתה. | לבדיקה (בתיאום עם CRO) |

**מה תקין:** HTTPS. http, www ו-myshopify מפנים ב-301 אחד ל-`https://malinvo.com/`. `lang="he" dir="rtl"`. robots.txt הוא ברירת המחדל של Shopify ופתוח לכל הסורקים. ה-301 מ-`/products/malinvo-nova` ל-`/products/shower-head` עובד. ל-`?variant=` יש canonical נקי. התמונות ב-WebP עם width/height, `fetchpriority="high"` על תמונת ה-hero ו-lazy loading לשאר. ה-alt בעברית תיאורי (חסר רק ב-3-5 אייקונים דקורטיביים).

**Core Web Vitals (מעבדה, דסקטופ, רשת מהירה):** LCP בין 0.4 ל-1.2 שניות (דף הבית: `hand-stream-black-wide.webp`, 51KB). TTFB בין 20 ל-220 מילישניות. **אבל** יש 190-290 בקשות לעמוד ו-41-51 סקריפטים (מודולי ES לא מאוחדים ועוד Shopify ואפליקציות). במובייל על 4G זה הסיכון העיקרי ל-INP ול-LCP. לאתר חדש אין נתוני שדה (CrUX), ולכן מודדים ב-PageSpeed Insights במובייל אחרי המעבר לדומיין.

### 1.2 hreflang ושפה
האתר בשפה אחת ובשוק אחד, ולכן **לא צריך hreflang**. אין להוסיף אותו. מספיק `<html lang="he" dir="rtl">` (קיים). צריך לתקן רק את עמוד ה-404 (`lang="en"`).
Shopify Markets: לוודא שאין "International domain" או subfolder כמו `/en` פעיל. אם קיים, זה מייצר hreflang ועמודים כפולים.

### 1.3 ביקוש לחיפוש: מה באמת מחפשים בישראל
Google Trends, ישראל, 12 חודשים (נמשך היום; הערכים יחסיים זה לזה):

| מונח | ממוצע יחסי | פרשנות |
|---|---|---|
| חלודה | 66 | נפח אמיתי, אבל רובו לא קשור למים (רכב, ברזל). רלוונטי רק בצירוף כמו "חלודה במים" |
| **ראש מקלחת** | **27** | **הביקוש האמיתי היחיד בקטגוריה.** כוונת קנייה כללית |
| מתלה למקלחת | 1 | זנב ארוך |
| ריח כלור | 0 (מתחת לסף) | כמעט אין חיפוש, אבל זו השאלה שאנשים שואלים את ChatGPT ושנכנסת ל-AI Overview |
| ראש מקלחת עם פילטר | 0 (קפיצה בודדת באוגוסט 2026) | אין ביקוש קיים, כמו שכתוב ב-01-market |

**שאילתות קשורות ל"ראש מקלחת" (5 שנים):** דוש (100), **ראש דוש** (98), **ראש דוש מקלחת** (97), דוש מקלחת (96), ראש גשם (87), ראש מקלחת חמת (75), טוש / ראש טוש (56-59), צינור מקלחת (52), מוט מקלחת (55), מזלף (36).
**המסקנה החשובה:** ישראלים כותבים "**ראש דוש**" לפחות באותה תדירות כמו "ראש מקלחת". באתר המילה "דוש" לא מופיעה בכלל. צריך להכניס אותה ל-title, למשפט הפתיחה ולפיד של Shopping.

**השלכה ריאלית:** SEO אורגני על מילות "פילטר" לא יביא מכירות משמעותיות בשנה הראשונה. היעדים הם:
1. **Google Shopping (רשימות חינמיות + Performance Max בהמשך)** על "ראש דוש", "ראש מקלחת שחור" ו"ראש מקלחת לבן". שם יש ביקוש, ושם תמונה של ראש שחור מט מתבלטת מול ראשים כרומים ב-80 ₪.
2. **חיפושי מותג** שנוצרים ממודעות Meta ("MEYLI", "מיילי מקלחת"). צריך לוודא שמי שמחפש את המותג מוצא אותו מיד ורואה עמוד אמין.
3. **AI Overviews, ChatGPT ו-Perplexity** על שאלות הבעיה ("למה יש ריח כלור במקלחת", "חלודה במים מהברז", "צנרת ישנה"). הנפח נמוך, אבל כמעט אין מתחרים שעונים טוב בעברית, ומי שעונה ראשון הוא זה שמצוטט.

---

## 2. המלצות מדורגות (השפעה מול מאמץ)

| # | המלצה | השפעה | מאמץ | איך מודדים |
|---|---|---|---|---|
| 1 | **לעבור ל-meyli.co.il עכשיו**, לפני כל עבודת תוכן או קישורים (רשימת תיוג בסעיף 5) | גבוהה מאוד: כל סיגנל שנבנה מעכשיו נצבר בדומיין הסופי | נמוך (DNS ושתי שעות) | ב-GSC: הכתובות של meyli.co.il מאונדקסות. ב-malinvo.com: 301 בקפיצה אחת |
| 2 | **להחליף את `/?view=` בעמודי Shopify אמיתיים** (`/pages/faq`, `/pages/about`, `/blogs/guides`, `/collections/all`) עם templates, ולהגדיר canonical והפניה בכתובות הישנות | גבוהה: פותח לאינדוקס את כל התוכן שקיים כבר | בינוני (שינוי ב-build_theme.py ו-API) | GSC > Pages: "Indexed" לכל עמוד. 0 שגיאות 404 ב-sitemap |
| 3 | **לנקות את נתוני המוצר ב-Shopify**: תיאורים חדשים לפי כללי הטענות, שם החנות MEYLI, SKU אמיתיים, GTIN או `identifier_exists=no`, לבטל noindex ב-filters-3 | גבוהה: Shopping, Meta Catalog, סוכני AI, ומניעת סיכון משפטי | נמוך | Merchant Center: 0 מוצרים נדחים. `llms.txt` מציג MEYLI |
| 4 | **JSON-LD**: Product או ProductGroup עם Offer, משלוח והחזרות, Organization ו-WebSite, BreadcrumbList, ו-FAQPage ו-Article כשכבה סמנטית | גבוהה ל-Shopping ול-AI, בינונית לתוצאות עשירות | בינוני | Rich Results Test תקין. GSC > Merchant listings בלי שגיאות |
| 5 | **Google Merchant Center ו-Google & YouTube app**: רשימות חינמיות ופיד עם כותרות "ראש דוש עם פילטר" | גבוהה: הערוץ היחיד בגוגל שיש בו ביקוש | נמוך-בינוני (שלומי מאשר חשבון) | Merchant Center > Performance: חשיפות והקלקות חינמיות |
| 6 | **title, description ו-H1 לפי מפת המילים** (כולל "ראש דוש"), דינמיים מ-Liquid | בינונית | נמוך | CTR ב-GSC לפי עמוד |
| 7 | **6 מדריכים** על שאלות הבעיה, בבלוג Shopify `/blogs/guides` עם Article schema, תאריך וקישור למוצר | בינונית לטווח ארוך, גבוהה ל-AI | בינוני (תוכן) | חשיפות ב-GSC לשאילתות לא ממותגות. ציטוטים בבדיקת AI חודשית |
| 8 | **עמוד עובדות ל-AI** (`/pages/meyli-facts`) עם הפניה מ-`/llms.txt` אם אפשר, וניווט ב-HTML ולא ב-JS | בינונית ל-AI | נמוך | בדיקה חודשית: האם ChatGPT ו-Perplexity מתארים את MEYLI נכון |
| 9 | **ביצועים במובייל**: איחוד מודולי JS, דחיית אפליקציות שלא נדרשות מעל הקפל | בינונית | בינוני | PSI במובייל: LCP < 2.5 שניות, INP < 200 מילישניות |
| 10 | **נוכחות חיצונית** שמנועי AI קוראים: Zap (אם משתלם), קבוצות פייסבוק של שכירים ושיפוצים, ביקורות אמיתיות ב-Vouch | בינונית | מתמשך | אזכורים בבדיקת AI |

---

## 3. התיקון הטכני: מ-`/?view=` לעמודים אמיתיים

### 3.1 למה זה קורה
`build_theme.py` הופך כל עמוד ל-`templates/index.<page>.liquid`, כלומר וריאציה של דף הבית. Shopify מדפיס לכל וריאציה כזו canonical של `/`. בנוסף, **Shopify URL Redirects פועלים רק כשהכתובת מחזירה 404**, ולכן אי אפשר להפנות `/?view=faq` דרך האדמין, כי `/` תמיד קיים.

### 3.2 מבנה הכתובות החדש

```
/                           דף הבית (index.liquid → layout he-index)
├── /products/shower-head   ראש המקלחת המסנן (product.json → he-product)
├── /products/filters-3     ערכת 3 פילטרים (אותו layout, תוכן לפי handle)
├── /collections/all        כל המוצרים (collection.liquid → he-collection)
├── /pages/faq              שאלות נפוצות (page.faq.liquid → he-faq)       ← העמוד כבר קיים בחנות
├── /pages/about            עלינו (page.about.liquid → he-about)          ← כבר קיים
├── /pages/policies         תקנון ומדיניות (page.policies.liquid)         ← עמוד חדש
├── /pages/quiz             שאלון (page.quiz.liquid, noindex,follow)      ← עמוד חדש
├── /pages/meyli-facts      עובדות על MEYLI (ל-AI ולעיתונאים)             ← עמוד חדש
└── /blogs/guides           מדריכים (blog.liquid → he-learn)              ← בלוג חדש, handle "guides"
    ├── /blogs/guides/install-shower-head
    ├── /blogs/guides/chlorine-smell-in-shower
    └── ...
```

### 3.3 שינויים ב-`scripts/build_theme.py` (מפרט לביצוע)
1. `page_url()` צריך להחזיר כתובות אמיתיות:
   ```python
   PAGE_URLS = {"index": "/", "product": "/products/shower-head", "collection": "/collections/all",
                "faq": "/pages/faq", "about": "/pages/about", "policies": "/pages/policies",
                "quiz": "/pages/quiz", "learn": "/blogs/guides"}
   ```
2. לכל עמוד ליצור template מהסוג הנכון:
   `templates/page.faq.liquid`, `page.about.liquid`, `page.policies.liquid`, `page.quiz.liquid` (כל אחד `{% layout 'he-<name>' %}`), `templates/blog.liquid` (layout he-learn), `templates/collection.liquid` (layout he-collection), `templates/404.liquid` (layout he-index או layout 404 בעברית), `templates/article.liquid` (layout he-article חדש, ראו 7.3).
3. **לשמור את `index.<page>.liquid` לתקופת מעבר** (קישורים ישנים במודעות Meta), ובתוך ה-layout שלהם, רק כשמגיעים דרך `?view=`:
   ```liquid
   {%- if template.name == 'index' and template.suffix != blank -%}
     <meta name="robots" content="noindex,follow">
     <link rel="canonical" href="{{ shop.url }}/pages/faq">
     <script>location.replace('/pages/faq' + location.hash);</script>
   {%- endif -%}
   ```
   (הכתובת משתנה לפי העמוד. ב-learn: `/blogs/guides`, ב-collection: `/collections/all`.)
4. ב-`<head>` של כל layout להחליף את ה-title, ה-description וה-OG הסטטיים ב-Liquid, כך שהערכים יגיעו משדות ה-SEO באדמין:
   ```liquid
   <title>{{ page_title }}{% unless page_title contains 'MEYLI' %} | MEYLI{% endunless %}</title>
   {%- if page_description -%}<meta name="description" content="{{ page_description | escape }}">{%- endif -%}
   <link rel="canonical" href="{{ canonical_url }}">
   <meta property="og:url" content="{{ canonical_url }}">
   <meta property="og:title" content="{{ page_title | escape }}">
   <meta property="og:description" content="{{ page_description | escape }}">
   {%- if template.name == 'product' -%}<meta property="og:image" content="https:{{ product.featured_image | image_url: width: 1200 }}">{%- endif -%}
   ```
   האתר הסטטי המקומי ממשיך להשתמש ב-title הקיים (build מחליף אותו ב-regex רק בתבנית).
   לפני הוספת canonical: לבדוק ש-`content_for_header` לא מדפיס canonical משלו. אם כן, להשאיר רק אחד.
5. ב-`he-product.liquid` לרנדר בצד השרת את ה-H1, השורה המובילה והמחיר מ-`product` (`{{ product.title }}`, `{{ product.price | money }}`), ולא לחכות ל-JS.
6. ניווט: ב-`layout-header.js` ו-`layout-footer.js` להוסיף `<nav>` סטטי ב-HTML עם הקישורים העיקריים, כך שגם סורק בלי JS יראה אותם. ה-JS יכול להמשיך "לשדרג" את התפריט.
7. להקצות את ה-template לעמודים הקיימים (Admin GraphQL `pageUpdate(id, page:{templateSuffix:"faq"})`), ולמחוק או להפנות את השאר (טבלה 3.4).

### 3.4 הפניות 301 (Admin > Navigation > URL redirects, פועל כי הכתובות מחזירות 404)

| מ- | אל |
|---|---|
| /pages/contact | /pages/faq#contact |
| /pages/accessibility | /pages/policies#accessibility |
| /pages/refund-policy | /pages/policies#returns |
| /pages/shipping-policy | /pages/policies#shipping |
| /pages/privacy-policy | /pages/policies#privacy |
| /pages/terms-of-service | /pages/policies#terms |
| /pages/track | /pages/faq |
| /collections/frontpage | /collections/all |
| /products/malinvo-nova-spare-filter | /products/filters-3 (לאמת שקיים) |

הערה: גם עמודי המדיניות המובנים של Shopify (`/policies/refund-policy` וכו') מחזירים 200. **הטקסט שלהם (Settings > Policies) חייב להיות זהה לעמוד המדיניות באתר.** הוא מוצג ב-checkout, ו-Merchant Center קורא אותו.

---

## 4. title, meta description ו-H1 לכל עמוד (בעברית, לפי כללי הטענות)

היעד: title עד כ-60 תווים, description בין 120 ל-155 תווים. ל-H1 יש מגבלה: למוצר אין שם, ולכן "ראש המקלחת המסנן" נשאר.

| עמוד | URL | title | meta description | H1 (המלצה) |
|---|---|---|---|---|
| בית | / | `ראש מקלחת עם פילטר בידית - פחות ריח כלור | MEYLI` | `ראש מקלחת (ראש דוש) עם פילטר בתוך הידית. תופס חול, חלודה ומשקעים מהצנרת ומפחית טעם וריח של כלור. מתקינים בדקה, משלוח חינם ממלאי בארץ.` | להשאיר את הסלוגן כשורת eyebrow, וה-H1: **"ראש מקלחת עם פילטר בתוך הידית"** (החלטת CRO ו-copy) |
| ראש המקלחת | /products/shower-head | `ראש דוש עם פילטר, שחור או לבן מט | MEYLI` | `ראש מקלחת ידני עם פילטר מתחלף בידית. תופס חול וחלודה ומפחית ריח כלור. הברגה ½ אינץ׳, מתלה בלי קידוחים. ₪349, משלוח חינם ו-30 יום להחליט.` | ראש המקלחת המסנן (קיים). שורה מתחתיו: "ראש דוש ידני עם פילטר בתוך הידית" |
| ערכת פילטרים | /products/filters-3 | `ערכת 3 פילטרים לראש המקלחת המסנן | MEYLI` | `3 פילטרים להחלפה לראש המקלחת של MEYLI, 4 שכבות סינון. פותחים את הידית, מחליפים וסוגרים, בלי כלים. ₪149, משלוח חינם ממלאי בארץ.` | ערכת 3 פילטרים |
| כל המוצרים | /collections/all | `ראש מקלחת עם פילטר ופילטרים להחלפה | MEYLI` | `ראש המקלחת המסנן של MEYLI בשחור או לבן מט, וערכת 3 פילטרים להחלפה. משלוח חינם ממלאי בארץ, 1-4 ימי עסקים.` | המוצרים שלנו |
| שאלות נפוצות | /pages/faq | `שאלות נפוצות: התקנה, פילטרים ומשלוח | MEYLI` | `יתאים למקלחת שלי? צריך אינסטלטור? מתי מחליפים פילטר? תשובות קצרות על ראש המקלחת המסנן, משלוח חינם תוך 1-4 ימי עסקים ו-30 יום להחליט.` | שאלות נפוצות |
| מדריכים | /blogs/guides | `מדריכים: ריח כלור, חלודה וצנרת במקלחת | MEYLI` | `מדריכים קצרים על המים במקלחת: למה יש ריח כלור, מאיפה מגיעים חול וחלודה, איך מחליפים ראש דוש בדקה ומתי מחליפים פילטר.` | מדריכים למקלחת |
| עלינו | /pages/about | `עלינו - מותג ישראלי, מלאי בארץ | MEYLI` | `MEYLI הוא מותג ישראלי לראש מקלחת עם פילטר בתוך הידית. מלאי בארץ, משלוח חינם תוך 1-4 ימי עסקים, ו-30 יום להחליט גם אחרי ההתקנה.` | מתחילים מהמים |
| מדיניות | /pages/policies | `משלוחים, החזרות ותקנון | MEYLI` | `משלוח חינם לכל הארץ תוך 1-4 ימי עסקים, 30 יום להחליט, ביטול עסקה, תקנון, פרטיות ונגישות באתר MEYLI.` | תקנון ומדיניות |
| שאלון | /pages/quiz | `כמה ראשי מקלחת להזמין? | MEYLI` (noindex,follow) | `כמה שאלות קצרות והמלצה: כמה ראשי מקלחת להזמין, והאם להוסיף ערכת שנה עם פילטרים לכל ראש.` | שאלון התאמה |
| עובדות | /pages/meyli-facts | `MEYLI בקצרה: עובדות, מחירים ומדיניות` | `מה זה MEYLI, מה יש בקופסה, כמה זה עולה, איך מתקינים, מתי מחליפים פילטר, משלוח והחזרות. עמוד עובדות קצר ומעודכן.` | MEYLI בקצרה |

**איפה מגדירים:** title ו-description של דף הבית ב-Online Store > Preferences. של מוצרים ועמודים בשדה "Search engine listing" באדמין (או ב-GraphQL `seo{title,description}`). ה-Liquid מסעיף 3.3 קורא אותם.

**alt לתמונות המוצר (קיים וטוב):** להוסיף את המילה "דוש" לתמונה הראשית: "ראש דוש עם פילטר של MEYLI בשחור מט".

---

## 5. מעבר דומיין: malinvo.com ל-meyli.co.il (רשימת תיוג)

**עיקרון:** ב-Shopify, כשמגדירים דומיין ראשי חדש, כל דומיין מחובר אחר מפנה ב-301 לאותה כתובת בדומיין הראשי, כולל path ו-query. לכן לא צריך טבלת הפניות. צריך רק לשמור את malinvo.com מחובר ומחודש.

### לפני (יום 0)
- [ ] [דורש את שלומי] לרשום את meyli.co.il אצל רשם מוסמך של איגוד האינטרנט (נדרש רישום ישראלי) ולחדש את malinvo.com לשנתיים לפחות. נכון להיום meyli.co.il לא נפתר ב-DNS.
- [ ] [אני יכול לבצע באתר] לשמור רשימת כתובות חיות (sitemap ו-crawl) כבסיס להשוואה, כולל `/?view=*` ו-`/products/*`.
- [ ] [אני יכול לבצע באתר] לבדוק שאין כתובות מוחלטות של malinvo.com בקוד (נבדק: אין ב-site-he. קישור הפרטיות `https://malinvo.com/policies/privacy-policy` מגיע מבאנר העוגיות של Shopify ומתעדכן לבד). JSON-LD ו-llms נכתבים עם `{{ shop.url }}`.
- [ ] [דורש את שלומי] GSC: לפתוח **Domain property** לשני הדומיינים (DNS TXT), ול-malinvo.com לאמת כבר עכשיו כדי לראות בסיס.
- [ ] [דורש את שלומי] Bing Webmaster Tools: לייבא מ-GSC. Bing מזין את ChatGPT Search ואת Copilot.

### המעבר (יום 1)
- [ ] [דורש את שלומי] Shopify > Settings > Domains: לחבר את meyli.co.il ואת www.meyli.co.il (A ל-23.227.38.65, CNAME של www ל-shops.myshopify.com), לחכות ל-SSL, ואז **Set as primary**.
- [ ] [אני יכול לבצע באתר] לבדוק 301 בקפיצה אחת: `malinvo.com/` → `meyli.co.il/`. `malinvo.com/products/shower-head?color=black&qty=2` → אותה כתובת ב-meyli.co.il עם ה-query. `www.malinvo.com` → `meyli.co.il` (לא דרך malinvo.com). `/products/malinvo-nova` → `/products/shower-head` (שתי קפיצות מקובלות). `fpevad-a6.myshopify.com` → meyli.co.il.
- [ ] [אני יכול לבצע באתר] לוודא ש-canonical, og:url, sitemap.xml ו-robots.txt (שורת Sitemap) מציגים meyli.co.il.
- [ ] [דורש את שלומי] GSC: לשלוח `https://meyli.co.il/sitemap.xml`, ואז **Change of Address** מ-malinvo.com ל-meyli.co.il (הכלי דורש 301 בדף הבית ואימות של שני הנכסים).
- [ ] [דורש את שלומי] Merchant Center: לעדכן את כתובת האתר ל-meyli.co.il ו-**Claim** מחדש (דרך אפליקציית Google & YouTube זה כמעט אוטומטי). לוודא שכל ה-link בפיד בדומיין החדש ושאין דחיות "Landing page error".
- [ ] [דורש את שלומי] Meta Business: לאמת את דומיין meyli.co.il (DNS TXT), לעדכן את כתובות היעד בכל המודעות הפעילות (כדי לחסוך קפיצת הפניה וטעינה איטית) ואת ה-Catalog (הסנכרון של Shopify מתעדכן לבד, לוודא).
- [ ] [דורש את שלומי] Shopify Email ושולח מיילים: לאמת את דומיין השולח (SPF, DKIM, DMARC ל-meyli.co.il).
- [ ] [דורש את שלומי] לעדכן קישורים חיצוניים: ביו באינסטגרם ובפייסבוק, WhatsApp Business (קטלוג וקישור), חתימות, Vouch (כתובת חנות במיילי בקשת ביקורת), Cartify ו-BundleUp (לבדוק שאין דומיין קשיח בהגדרות).

### אחרי (ימים 2-30)
- [ ] [אני יכול לבצע באתר] בדיקה שבועית ב-GSC: Pages, Sitemaps, Crawl stats, ו-Change of Address במצב "Approved".
- [ ] [אני יכול לבצע באתר] בדיקת Rich Results ו-Merchant listings על הדומיין החדש.
- [ ] [דורש את שלומי] לא לנתק את malinvo.com משנה לפחות. ההפניה עובדת רק כל עוד הדומיין מחובר.

---

## 6. נתונים מובנים (JSON-LD), לביצוע

הקוד כתוב ב-Liquid, כך שהדומיין והמחירים נלקחים מהחנות ומתעדכנים לבד. מקום: `snippets/meyli-schema.liquid`, ו-`{% render 'meyli-schema' %}` לפני `</head>` בכל layout (build_theme.py יכול להזריק אותו יחד עם `content_for_header`).

**תנאים לפני העלאה:** (1) לתקן קודם את תיאורי המוצר (G), כי ה-`description` נלקח מהם. (2) SKU אמיתיים. (3) GTIN רק אם יש GTIN רשום. אחרת לא לכתוב `gtin`. (4) מספר וואטסאפ אמיתי.

### 6.1 Organization ו-WebSite (כל העמודים)
```liquid
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "{{ shop.url }}/#org",
      "name": "MEYLI",
      "url": "{{ shop.url }}/",
      "logo": "https:{{ 'meyli-logo-512.png' | asset_url }}",
      "description": "MEYLI הוא מותג ישראלי לראש מקלחת עם פילטר מתחלף בתוך הידית, שתופס חול, חלודה ומשקעים ומפחית טעם וריח של כלור.",
      "areaServed": "IL",
      "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "customer support",
        "telephone": "+972-XX-XXX-XXXX",
        "availableLanguage": ["he"],
        "areaServed": "IL",
        "hoursAvailable": {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
          "opens": "09:00",
          "closes": "18:00"
        }
      },
      "sameAs": [
        "https://www.facebook.com/XXXX",
        "https://www.instagram.com/XXXX"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "{{ shop.url }}/#website",
      "name": "MEYLI",
      "url": "{{ shop.url }}/",
      "inLanguage": "he-IL",
      "publisher": { "@id": "{{ shop.url }}/#org" }
    }
  ]
}
</script>
```
- `meyli-logo-512.png`: להמיר את `meyli-logo-dark.svg` ל-PNG בגודל 512×512 על רקע לבן (גוגל לא תמיד מקבל SVG כלוגו).
- `telephone` ו-`sameAs`: להשלים ({{מספר וואטסאפ}}, ופרופילים שעברו למותג MEYLI). אם הפרופיל עדיין ממותג MALINVO, לא לכלול אותו.
- אם לשלומי יש איות עברי רשמי למותג (למשל "מיילי"), להוסיף `"alternateName": "מיילי"`. זה עוזר כשמחפשים את השם ששמעו במודעה. (שאלה לשלומי.)

### 6.2 מוצר (template product): ProductGroup לראש (2 צבעים), Product לערכת הפילטרים
```liquid
{%- if template.name == 'product' and product.handle != 'year-pack-addon' -%}
{%- capture offer_common -%}
  "priceCurrency": "ILS",
  "itemCondition": "https://schema.org/NewCondition",
  "seller": { "@id": "{{ shop.url }}/#org" },
  "shippingDetails": {
    "@type": "OfferShippingDetails",
    "shippingRate": { "@type": "MonetaryAmount", "value": 0, "currency": "ILS" },
    "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "IL" },
    "deliveryTime": {
      "@type": "ShippingDeliveryTime",
      "businessDays": { "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Sunday","Monday","Tuesday","Wednesday","Thursday"] },
      "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
      "transitTime":  { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 4, "unitCode": "DAY" }
    }
  }
{%- endcapture -%}
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  {%- if product.variants.size > 1 %}
  "@type": "ProductGroup",
  "productGroupID": "{{ product.id }}",
  "variesBy": ["https://schema.org/color"],
  {%- else %}
  "@type": "Product",
  "sku": {{ product.selected_or_first_available_variant.sku | json }},
  "offers": {
    "@type": "Offer",
    "url": "{{ shop.url }}{{ product.url }}",
    "price": "{{ product.price | divided_by: 100.0 }}",
    "availability": "https://schema.org/{% if product.available %}InStock{% else %}OutOfStock{% endif %}",
    {{ offer_common }}
  },
  {%- endif %}
  "name": {{ product.title | json }},
  "description": {{ product.description | strip_html | strip_newlines | truncate: 300 | json }},
  "url": "{{ shop.url }}{{ product.url }}",
  "image": [{% for img in product.images limit: 5 %}"https:{{ img | image_url: width: 1200 }}"{% unless forloop.last %},{% endunless %}{% endfor %}],
  "brand": { "@type": "Brand", "name": "MEYLI" },
  "category": {{ product.type | json }}
  {%- if product.variants.size > 1 %},
  "hasVariant": [
    {%- for v in product.variants %}
    {
      "@type": "Product",
      "name": {{ product.title | append: ' - ' | append: v.title | json }},
      "sku": {{ v.sku | json }},
      {%- if v.barcode != blank and v.metafields.meyli.gtin_valid == true %}"gtin": {{ v.barcode | json }},{% endif %}
      "color": {{ v.option1 | json }},
      "image": "https:{{ v.image | default: product.featured_image | image_url: width: 1200 }}",
      "offers": {
        "@type": "Offer",
        "url": "{{ shop.url }}{{ v.url }}",
        "price": "{{ v.price | divided_by: 100.0 }}",
        "availability": "https://schema.org/{% if v.available %}InStock{% else %}OutOfStock{% endif %}",
        {{ offer_common }}
      }
    }{% unless forloop.last %},{% endunless %}
    {%- endfor %}
  ]
  {%- endif %}
}
</script>
{%- endif -%}
```
- **מדיניות החזרה:** מומלץ להגדיר אותה **ברמת החשבון ב-Merchant Center** (30 יום, החזרה בדואר) ולא בכל Offer. ראש המקלחת ניתן להחזרה, והפילטרים "final sale בכפוף לדין". סימון שגוי ב-schema מסוכן יותר מהשמטה. אם רוצים להוסיף אותה ב-schema, רק ל-shower-head ורק אחרי אישור של הסעיף המשפטי (03-legal), בפורמט:
  ```json
  "hasMerchantReturnPolicy": {
    "@type": "MerchantReturnPolicy",
    "applicableCountry": "IL",
    "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
    "merchantReturnDays": 30,
    "returnMethod": "https://schema.org/ReturnByMail",
    "returnFees": "https://schema.org/ReturnShippingFees"
  }
  ```
- **aggregateRating:** לא להוסיף ידנית. רק אם Vouch מרנדר את הביקורות ב-HTML באותו עמוד וחושף metafield של דירוג (`product.metafields.reviews.rating`). אז אפשר להוסיף `aggregateRating` מה-metafield. אסור להקליד מספרים ידנית.
- **Bundles (2 או 3 ראשים):** לא לסמן ב-schema. המחיר בסכמה הוא מחיר ראש בודד (₪349), כמו בפיד.

### 6.3 BreadcrumbList (מוצר, FAQ, מדריך)
```liquid
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "MEYLI", "item": "{{ shop.url }}/" },
    {%- if template.name == 'product' %}
    { "@type": "ListItem", "position": 2, "name": "המוצרים שלנו", "item": "{{ shop.url }}/collections/all" },
    { "@type": "ListItem", "position": 3, "name": {{ product.title | json }}, "item": "{{ shop.url }}{{ product.url }}" }
    {%- elsif template.name == 'article' %}
    { "@type": "ListItem", "position": 2, "name": "מדריכים", "item": "{{ shop.url }}/blogs/guides" },
    { "@type": "ListItem", "position": 3, "name": {{ article.title | json }}, "item": "{{ shop.url }}{{ article.url }}" }
    {%- else %}
    { "@type": "ListItem", "position": 2, "name": {{ page_title | json }}, "item": "{{ canonical_url }}" }
    {%- endif %}
  ]
}
</script>
```
(לא להדפיס בדף הבית.)

### 6.4 FAQPage (`/pages/faq` בלבד)
גוגל הפסיק להציג תוצאות עשירות של FAQ (מאי 2026), ולכן אין לצפות לתצוגה מיוחדת. הסכמה עדיין עוזרת ל-ChatGPT, Perplexity ו-Copilot לחלץ שאלה ותשובה. **לא לכתוב אותה ידנית.** `build_theme.py` יחלץ אוטומטית כל `<details class="acc"><summary>Q</summary><div class="acc__body">A</div></details>` מ-faq.html ויכניס JSON-LD ל-layout, כך שהסכמה תמיד תואמת את הטקסט הגלוי. **לדלג על שאלה שהתשובה שלה כוללת `{{`.** דוגמה לפלט:
```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "יתאים למקלחת שלי?",
      "acceptedAnswer": { "@type": "Answer", "text": "ראש המקלחת מתברג להברגה סטנדרטית של ½ אינץ׳, שמתאימה לרוב המקלחות בישראל. לא בטוחים? אפשר לשלוח לנו תמונה בוואטסאפ." } },
    { "@type": "Question", "name": "למה מרגישים כלור במקלחת?",
      "acceptedAnswer": { "@type": "Answer", "text": "מוסיפים כלור למים כדי לשמור עליהם בדרך אליכם. לכן יש להם לפעמים טעם וריח של כלור, גם במקלחת." } },
    { "@type": "Question", "name": "מתי מחליפים פילטר?",
      "acceptedAnswer": { "@type": "Answer", "text": "כשהזרם נחלש או כשריח הכלור חוזר. אין תאריך קבוע, כי הקצב תלוי במים בבית שלכם." } }
  ]
}
```
לא להוסיף FAQPage לעמוד המוצר. FAQ אחד באתר מספיק ומונע כפילות.

### 6.5 Article (כל מדריך ב-`/blogs/guides`)
```liquid
{%- if template.name == 'article' -%}
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": {{ article.title | json }},
  "description": {{ article.excerpt_or_content | strip_html | truncate: 160 | json }},
  "image": "https:{{ article.image | default: 'og-meyli.jpg' | image_url: width: 1200 }}",
  "datePublished": "{{ article.published_at | date: '%Y-%m-%dT%H:%M:%S%z' }}",
  "dateModified": "{{ article.updated_at | date: '%Y-%m-%dT%H:%M:%S%z' }}",
  "inLanguage": "he-IL",
  "author": { "@type": "Organization", "@id": "{{ shop.url }}/#org", "name": "MEYLI" },
  "publisher": { "@id": "{{ shop.url }}/#org" },
  "mainEntityOfPage": "{{ shop.url }}{{ article.url }}"
}
</script>
{%- endif -%}
```

---

## 7. מפת מילות מפתח (ריאלית) ותוכנית תוכן

### 7.1 מפת מילים לפי עמוד

| אשכול | שאילתות (עברית כפי שמחפשים) | ביקוש | עמוד יעד | ערוץ עיקרי |
|---|---|---|---|---|
| קטגוריה כללית | ראש דוש, ראש מקלחת, ראש דוש מקלחת, דוש מקלחת, ראש טוש, מזלף | **יש** (Trends 27, ו"ראש דוש" כמעט כמו "ראש מקלחת") | /products/shower-head | **Google Shopping** (כותרת בפיד). אורגני קשה מול KSP, ACE, חמת |
| עיצוב וצבע | ראש מקלחת שחור, ראש דוש שחור מט, ראש מקלחת לבן | נמוך עד בינוני (להעריך ב-Keyword Planner) | /products/shower-head (וריאנטים) | Shopping. מאפיין `color` בפיד |
| קטגוריית פילטר | ראש מקלחת עם פילטר, ראש מקלחת מסנן, פילטר למקלחת, מסנן מים למקלחת, מסנן כלור למקלחת | כמעט אפס (Trends) | /products/shower-head ודף הבית | AI Overview, ChatGPT. אורגני זול כי אין תחרות חזקה |
| חלקי חילוף | פילטר לראש מקלחת, פילטר להחלפה למקלחת, ערכת פילטרים MEYLI | אפס כללי, ממותג אצל לקוחות קיימים | /products/filters-3 | ממותג, מייל ו-SMS |
| בעיה: כלור | ריח כלור במקלחת, ריח כלור במים, למה יש ריח כלור במים מהברז, טעם כלור במים | נמוך מאוד, אבל שאלה טבעית ל-AI | מדריך 2 | ChatGPT, Perplexity, AIO |
| בעיה: צנרת | חלודה במים, מים חומים מהברז, חול במים מהברז, צנרת ישנה בדירה, משקעים בראש המקלחת | "חלודה" לבד: גבוה ולא רלוונטי. בצירוף "במים": נמוך | מדריכים 3, 4 | AIO, ChatGPT |
| התקנה | איך מחליפים ראש מקלחת, הברגה חצי אינץ׳ ראש מקלחת, ראש מקלחת בלי אינסטלטור | נמוך, כוונה מעשית | מדריך 1 | אורגני ו-YouTube (סרטון ההתקנה שבדרך) |
| שכירות | ראש מקלחת לדירה שכורה, מתלה למקלחת בלי קידוח, מתלה דוש דביק | נמוך ("מתלה למקלחת" 1) | מדריך 5 | אורגני |
| מותג | MEYLI, meyli, מיילי, מיילי ראש מקלחת | ייווצר מ-Meta | דף הבית ועמוד העובדות | Organization, sitelinks |
| **לא לטרגט** | אבנית, ריכוך מים, מים קשים, נשירת שיער, עור יבש | גבוה ("אבנית" 66) | אף עמוד | **אסור לפי כללי הטענות.** לא לכתוב תוכן שמנסה לתפוס את הביקוש הזה, גם לא "בעקיפין" |

**איך מאמתים נפחים:** Google Ads Keyword Planner (חינם עם חשבון Ads, גם בלי קמפיין), מיקום ישראל, שפה עברית, לרשימה שלמעלה. [דורש את שלומי: גישה לחשבון Google Ads.]

### 7.2 תוכנית מדריכים (בלוג `/blogs/guides`, 6 מדריכים ב-30-60 יום)

כל מדריך: 500 עד 900 מילים. פסקת תשובה ישירה (40-60 מילים) מיד אחרי ה-H1. H2 שנוסחו כשאלות. "עודכן: <תאריך>" גלוי. מקור רשמי אחד לפחות (משרד הבריאות, רשות המים, תאגיד המים) כשמסבירים למה יש כלור. קישור למוצר עם עוגן תיאורי. **טענות המוצר רק מהרשימה המותרת**, בלי בריאות, אחוזים או "נבדק".

| # | URL | H1 / title | כוונה | תשובה ישירה (פתיח) | קישור פנימי |
|---|---|---|---|---|---|
| 1 | /blogs/guides/install-shower-head | איך מחליפים ראש דוש בדקה, בלי אינסטלטור | התקנה | "מורידים את הראש הישן, מבריגים ביד את החדש להברגה הסטנדרטית של ½ אינץ׳, ומדביקים מתלה לקיר. בלי כלים ובלי קידוחים." | מוצר, FAQ |
| 2 | /blogs/guides/chlorine-smell-in-shower | ריח כלור במקלחת: למה זה קורה ומה אפשר לעשות | בעיה | "מוסיפים כלור למי השתייה בישראל כדי לשמור עליהם בדרך לבית (מקור: משרד הבריאות). לכן לפעמים מרגישים במקלחת טעם וריח של כלור. פילטר עם פחם פעיל בראש המקלחת מפחית את הטעם והריח." | מוצר |
| 3 | /blogs/guides/rust-sand-in-tap-water | חול וחלודה במים מהברז: מאיפה זה מגיע | בעיה | "חול, חלודה ומשקעים מגיעים בדרך כלל מהצנרת: צינורות ישנים בבניין או עבודות בקווי המים. אם המים חומים לאורך זמן, פונים לתאגיד המים. במקלחת, פילטר בידית תופס את מה שהצנרת מוסיפה." | מוצר, מדריך 4 |
| 4 | /blogs/guides/old-pipes-apartment | צנרת ישנה בדירה: מה זה עושה למקלחת, ומה אפשר לעשות בלי שיפוץ | בעיה, שכירות | תשובה ישירה בלי הבטחות בריאות | מוצר, מדריך 5 |
| 5 | /blogs/guides/rental-shower-head | ראש מקלחת לדירה שכורה: התקנה בלי קידוחים והחזרה למצב הקודם | שכירות | "מבריגים את הראש החדש לצינור הקיים ומדביקים מתלה בלי קידוחים. כשעוברים דירה, מבריגים בחזרה את הראש הישן." | מוצר |
| 6 | /blogs/guides/when-to-replace-shower-filter | מתי מחליפים פילטר בראש המקלחת | אחרי קנייה | "כשהזרם נחלש או כשריח הכלור חוזר. אין תאריך קבוע, כי הקצב תלוי במים בבית." | filters-3 |

את "התקנה", "החלפת פילטר" ו"מה בתוך הפילטר" שכבר ב-learn.html הופכים למדריכים 1 ו-6 ולסעיף במדריך 2, כדי לא לשכפל. דף `/blogs/guides` הוא דף ה-hub עם תקציר וקישור לכל מדריך. כל מדריך מקשר בחזרה ל-hub ולמוצר.
**מי כותב:** malinvo-copywriter לפי voice.md ו-CONTENT-BRIEF. העובדות על כלור במים בישראל נבדקות מול מקור רשמי לפני פרסום (01-market מציין שלא נמצאו ערכים מספריים, אז **לא לכתוב מספרים**).

### 7.3 Template למדריך
layout חדש `he-article` (מבוסס על learn.html) עם breadcrumb גלוי ("MEYLI › מדריכים › <כותרת>"), שורת "עודכן ב-", תוכן `{{ article.content }}`, בלוק מוצר קבוע בסוף ("ראש המקלחת המסנן · ₪349 · משלוח חינם · לעמוד המוצר"), ו-2 מדריכים קשורים.

---

## 8. Google Shopping ו-Merchant Center

1. [דורש את שלומי] להתקין את **Google & YouTube** (Shopify), לחבר Merchant Center ו-Google Ads, ולהפעיל **Free listings**. הרשימות החינמיות מופיעות בלשונית Shopping, וגם ב-AI Mode וב-AI Overviews על שאילתות מוצר.
2. [אני יכול לבצע באתר] שדות בפיד (דרך האפליקציה או metafields `mm-google-shopping`):
   - **title** (עד 150 תווים, המילה החשובה בהתחלה): `ראש דוש עם פילטר בידית, שחור מט - MEYLI` / `ראש דוש עם פילטר בידית, לבן מט - MEYLI` / `ערכת 3 פילטרים לראש המקלחת המסנן - MEYLI`
   - **description:** הטקסט החדש והתקני של המוצר (משימה T-3)
   - **google_product_category:** Hardware > Plumbing > Plumbing Fixtures > Shower > Shower Heads (לבחור מהטקסונומיה באפליקציה. לפילטרים: Shower Parts אם קיים, אחרת אותה קטגוריה)
   - **color:** שחור מט / לבן מט. **item_group_id:** אוטומטי
   - **brand:** MEYLI. **condition:** new
   - **gtin / identifier_exists:** אם ה-barcodes לא רשומים ב-GS1 על שם המותג, למחוק אותם ולסמן `identifier_exists = no` (Custom product)
   - **shipping:** חינם, IL, handling 0-1, transit 1-4 ימי עסקים (Merchant Center > Shipping)
   - **return policy:** 30 יום (Merchant Center > Returns), עם החריגים שבמדיניות
   - **product_highlight** (עד 10): "פילטר מתחלף בתוך הידית" · "תופס חול, חלודה ומשקעים" · "מפחית טעם וריח של כלור" · "הברגה סטנדרטית ½ אינץ׳" · "מתלה דביק, בלי קידוחים" · "משלוח חינם ממלאי בארץ"
3. [אני יכול לבצע באתר] התאמת מחיר: מחיר הנחיתה ב-HTML (₪349) חייב להיות זהה לפיד. לוודא שווידג'ט BundleUp לא מציג "מחיר מקורי" שגוגל יקרא כמחיר (ממצא P).
4. בהמשך, Performance Max או Standard Shopping בתקציב קטן על "ראש דוש" ו"ראש מקלחת שחור". זו החלטה של מומחה הפרסום. כאן רק מכינים את הפיד.

---

## 9. מוכנות לחיפוש AI (ChatGPT, Perplexity, Gemini, AI Overviews)

### 9.1 מה AI צריך כדי לתאר את MEYLI נכון
- **עובדות כטקסט, במקום אחד, בלי JS:** מחיר, מה בקופסה, התאמה (½ אינץ׳), החלפת פילטר, משלוח, החזרות. הכול כבר קיים ב-FAQ, אבל כרגע הוא לא מאונדקס (ממצא A).
- **שם עקבי:** היום המערכות של Shopify אומרות MALINVO (ממצאים G ו-H). מודל שיקרא את `agents.md` יגיד ש-MEYLI היא MALINVO ושהמוצר הוא "Nova".
- **נוכחות חיצונית:** אין כרגע אזכור של MEYLI מחוץ לאתר. מנועי AI ממליצים לפי קונצנזוס (ביקורות, פורומים, עיתונות).

### 9.2 llms.txt
Shopify מגיש כבר `/llms.txt` משלו (זהה ל-`agents.md`, ומיועד לסוכני קנייה). ב-Shopify אי אפשר לשים קובץ בשורש הדומיין. לכן:
1. [דורש את שלומי] **Settings > General > Store name = MEYLI**. כך `llms.txt`, `agents.md` ו-UCP יציגו את השם הנכון.
2. [אני יכול לבצע באתר] לפרסם את התוכן הבא כ-**`/pages/meyli-facts`** (HTML רגיל, מקושר מהפוטר ומ"עלינו"). אם Shopify יאפשר URL redirect מ-`/llms-full.txt` (כתובת שמחזירה היום 404), להפנות אותה לשם. אסור לגעת ב-`/llms.txt` של Shopify.

```markdown
# MEYLI

> MEYLI הוא מותג ישראלי. המוצר: ראש מקלחת ידני (ראש דוש) עם פילטר מתחלף בתוך הידית. עודכן: {{תאריך}}.

## המוצר
- ראש מקלחת ידני, ראש אובאלי, גימור מט. צבעים: שחור מט, לבן מט.
- בתוך הידית פילטר מתחלף עם 4 שכבות: שכבת כסף, בד סינון כפול, פחם פעיל, שכבת ליטוש.
- מה הפילטר עושה: תופס חול, חלודה ומשקעים מהצנרת, ומפחית טעם וריח של כלור. הזרם מלא ואחיד (מצב זרם אחד).
- מה הוא לא עושה: לא מרכך מים ולא נועד לטיפול בשיער או בעור.
- בקופסה: ראש מקלחת, צינור, מתלה דביק, ופילטר אחד שכבר מותקן בידית.
- התקנה: מתברג ביד להברגה סטנדרטית של ½ אינץ׳ (מתאים לרוב המקלחות בישראל). בלי כלים, בלי אינסטלטור, בלי קידוחים. בערך דקה.
- החלפת פילטר: כשהזרם נחלש או כשריח הכלור חוזר. פותחים את הידית, מחליפים, סוגרים.

## מחירים (₪, כולל מע"מ אם חל)
- ראש אחד: 349. שני ראשים: 599. שלושה ראשים: 849.
- ערכת שנה (עוד 3 פילטרים לכל ראש, באותה קופסה): 449 / 799 / 1,149.
- ערכת 3 פילטרים: 149. אין מנוי ואין חיובים חוזרים.

## משלוח והחזרות
- משלוח חינם לכל הארץ, ממלאי בישראל, 1-4 ימי עסקים. קישור מעקב ב-SMS.
- 30 יום להחליט, גם אחרי התקנה. פרטים: {{shop.url}}/pages/policies#returns

## שירות
- וואטסאפ, א׳-ה׳ 9:00-18:00: {{מספר וואטסאפ}}

## קישורים
- [ראש המקלחת]({{shop.url}}/products/shower-head)
- [ערכת 3 פילטרים]({{shop.url}}/products/filters-3)
- [שאלות נפוצות]({{shop.url}}/pages/faq)
- [מדריכים]({{shop.url}}/blogs/guides)
- [מדיניות]({{shop.url}}/pages/policies)
```
(הערה: "כולל מע"מ אם חל" צריך אישור, כי שלומי עוסק פטור. לנסח לפי 03-legal.)

### 9.3 בוטים
- robots.txt של Shopify פתוח לכולם, וזה טוב. אין להוסיף חסימות.
- [אני יכול לבצע באתר] בדיקה: לשאול את ChatGPT (עם Search) ואת Perplexity "סכם את https://meyli.co.il/pages/faq". אם עונים "לא הצלחתי לגשת", בוט ההגנה של Shopify חוסם. [דורש ספק/כלי חיצוני: פנייה לתמיכת Shopify] (ממצא O).

### 9.4 ניטור חודשי (בלי כלים בתשלום)
12 שאלות. כל שאלה רצה 3 פעמים ב-ChatGPT, ב-Perplexity וב-Google (AI Overview / AI Mode). רושמים: האם MEYLI הוזכר, מי צוטט, ומה נאמר.
1. ראש מקלחת עם פילטר מומלץ בישראל
2. למה יש ריח כלור במקלחת
3. איך להוריד ריח כלור מהמים במקלחת
4. יש חלודה במים מהברז, מה עושים
5. צנרת ישנה בדירה שכורה, איך לשפר את המים במקלחת
6. איך מחליפים ראש דוש בלי אינסטלטור
7. ראש דוש שחור מט עם פילטר
8. MEYLI ראש מקלחת ביקורות
9. MEYLI מחיר
10. האם פילטר למקלחת מרכך מים (לוודא שה-AI לא מייחס ל-MEYLI ריכוך)
11. ראש מקלחת עם פילטר או מסנן לכל הבית
12. כמה זמן מחזיק פילטר של ראש מקלחת

---

## 10. ביצועים (Core Web Vitals)
- [אני יכול לבצע באתר] באיחוד מודולים ב-build: `layout*.js` ו-`products.js` לקובץ אחד, ו-`product*.js` לקובץ אחד (esbuild בתוך build_theme.py). זה יוריד 10-15 בקשות. `<link rel="modulepreload">` לקובץ הראשי.
- [אני יכול לבצע באתר] preload לגופן Heebo העברי (`heebo-hebrew-wght-normal.woff2`) עם `font-display: swap` (לבדוק שקיים).
- [אני יכול לבצע באתר] ההדר נבנה ב-JS. לשמור לו גובה קבוע ב-CSS (`[data-site-header]{min-height:…}`) כדי שלא יהיה CLS.
- [אני יכול לבצע באתר] במובייל, תמונת ה-hero היא `hand-stream-black-portrait.webp` (1213×1600). להוסיף srcset של 800w ו-1200w.
- [דורש את שלומי] לבדוק אם Sense-RTL עדיין נחוץ (כל ההגדרות שלו false). אם לא, לכבות. כל app embed מוסיף JS.
- מדידה: PageSpeed Insights במובייל לדף הבית ולעמוד המוצר אחרי המעבר, ואחרי כן כל שבועיים.

---

## 11. Backlog לביצוע

| ID | משימה | תיוג | מפרט |
|---|---|---|---|
| T-1 | רישום meyli.co.il, חידוש malinvo.com, חיבור כדומיין ראשי | [דורש את שלומי] | סעיף 5 |
| T-2 | שינוי Store name ל-MEYLI | [דורש את שלומי] | Settings > General. משפיע על llms.txt, agents.md, UCP ומיילים |
| T-3 | תיאורי מוצר חדשים ב-Shopify ל-shower-head ול-filters-3 | [אני יכול לבצע באתר] | להסיר: MALINVO Nova, "כלור שיורי", "לחץ מים נמוך", "2-3 חודשים", "יוני כסף". לכתוב מ-facts.md (4 שכבות, ½ אינץ׳, "כשהזרם נחלש או כשריח הכלור חוזר"). כותב: malinvo-copywriter. עדכון דרך productUpdate |
| T-4 | לבטל noindex ב-filters-3 | [אני יכול לבצע באתר] | status ACTIVE, מפורסם ל-Online Store ול-Google channel, מחיקת metafield `seo.hidden` אם קיים. year-pack-addon נשאר מוסתר |
| T-5 | SKU אמיתיים | [אני יכול לבצע באתר] באישור [דורש את שלומי] | `MEYLI-HEAD-BLK`, `MEYLI-HEAD-WHT`, `MEYLI-FILTER-3`, `MEYLI-YEARPACK`. להחליף את ה-UUID (לוודא שלא מתנגש עם CJ או הספק) |
| T-6 | GTIN | [דורש את שלומי] | אם ה-barcode לא רשום ב-GS1 על שם MEYLI: למחוק ולסמן identifier_exists=no |
| T-7 | build_theme.py: templates אמיתיים, PAGE_URLS, 404 בעברית | [אני יכול לבצע באתר] | סעיף 3.3 |
| T-8 | הקצאת templateSuffix ל-/pages/faq ו-/pages/about, יצירת /pages/policies, /pages/quiz, /pages/meyli-facts ובלוג guides | [אני יכול לבצע באתר] | GraphQL pageUpdate, pageCreate, blogCreate |
| T-9 | הפניית /?view= (canonical, noindex, location.replace) | [אני יכול לבצע באתר] | סעיף 3.3, צעד 3 |
| T-10 | 9 הפניות URL redirect | [אני יכול לבצע באתר] | טבלה 3.4 |
| T-11 | title, description ו-OG דינמיים ב-Liquid, ומילוי שדות SEO | [אני יכול לבצע באתר] | סעיפים 3.3 ו-4 |
| T-12 | H1 ושורת "ראש דוש" | [אני יכול לבצע באתר] באישור copy ו-CRO | סעיף 4 |
| T-13 | snippet `meyli-schema.liquid` (Org, WebSite, Product, Breadcrumb, Article) | [אני יכול לבצע באתר] | סעיף 6. בדיקה ב-Rich Results Test ובוולידטור |
| T-14 | חילוץ FAQPage אוטומטי ב-build | [אני יכול לבצע באתר] | סעיף 6.4 |
| T-15 | הסרת שאלת "מידות ומפרט" עד שיש נתונים, או מילוי | [דורש את שלומי] (נתונים) או [אני יכול לבצע באתר] (הסרה) | ממצא J |
| T-16 | `<nav>` סטטי ב-HTML להדר ולפוטר | [אני יכול לבצע באתר] | ממצא K |
| T-17 | layout he-article ו-hub מדריכים | [אני יכול לבצע באתר] | סעיף 7.3 |
| T-18 | כתיבת 6 מדריכים | [אני יכול לבצע באתר] (copywriter) | סעיף 7.2. עובר בקרת טענות |
| T-19 | עמוד /pages/meyli-facts | [אני יכול לבצע באתר] | סעיף 9.2. דורש מספר וואטסאפ |
| T-20 | GSC (שני דומיינים), Bing WMT, Change of Address | [דורש את שלומי] | סעיף 5 |
| T-21 | Google & YouTube app, Merchant Center, free listings, שדות פיד | [דורש את שלומי] (חשבון), [אני יכול לבצע באתר] (שדות) | סעיף 8 |
| T-22 | בדיקת גישת בוטים של AI | [אני יכול לבצע באתר]. אם חסום: [דורש ספק/כלי חיצוני] (Shopify Support) | סעיף 9.3 |
| T-23 | אימות דומיין ב-Meta ועדכון URL במודעות | [דורש את שלומי] | סעיף 5 |
| T-24 | איחוד JS ו-modulepreload, גובה הדר, srcset ל-hero | [אני יכול לבצע באתר] | סעיף 10 |
| T-25 | השוואת טקסט המדיניות של Shopify (Settings > Policies) לעמוד המדיניות | [אני יכול לבצע באתר] באישור [דורש את שלומי] | סעיף 3.4 |
| T-26 | בדיקת מחירים מחוקים ב-BundleUp מול כללי התוכן ו-Merchant Center | [אני יכול לבצע באתר] | ממצא P |
| T-27 | Keyword Planner לרשימה 7.1 | [דורש את שלומי] (גישה ל-Ads) | |
| T-28 | ניטור AI חודשי (12 שאלות × 3 מנועים × 3 הרצות) | [אני יכול לבצע באתר] | סעיף 9.4. לשמור ב-docs/growth/ai-visibility-log |
| T-29 | לוגו PNG בגודל 512 ו-sameAs של פרופילים ממותגים | [אני יכול לבצע באתר] ו-[דורש את שלומי] (קישורי פרופילים) | סעיף 6.1 |
| T-30 | Zap ואתרי השוואת מחירים: בדיקת עלות לקליק והחלטה | [דורש את שלומי] | אחרי 30 יום, רק אם Shopping מראה ביקוש |

---

## 12. תוכנית 30 יום

**שבוע 1 (ימים 1-7): בסיס נקי ודומיין**
- T-2, T-3, T-4, T-5, T-15: נתוני מוצר ושם חנות תקינים. זה **לפני** חיבור Merchant Center, כדי שלא ייכנס לפיד טקסט עם טענות אסורות.
- T-1 ו-T-20: רישום meyli.co.il ואימות GSC ו-Bing. אם הדומיין מוכן, מעבר כבר בסוף השבוע.
- T-7, T-9, T-10, T-11: עמודים אמיתיים, canonical ו-404.
- **אבן דרך:** 0 כתובות 404 ב-sitemap. `/pages/faq` עם canonical עצמי. filters-3 ניתן לאינדוקס. `llms.txt` מציג MEYLI.

**שבוע 2 (ימים 8-14): נתונים מובנים ו-Shopping**
- T-13, T-14, T-29: schema. בדיקה ב-Rich Results Test.
- T-21, T-6, T-26: Merchant Center ו-free listings.
- T-23, T-22: Meta על הדומיין החדש, ובדיקת גישת בוטים.
- **אבן דרך:** 3 מוצרים (2 וריאנטים ופילטר) "Approved" ב-Merchant Center. Merchant listings ב-GSC בלי שגיאות. Change of Address הוגש.

**שבוע 3 (ימים 15-21): תוכן**
- T-17 ו-T-8: hub מדריכים ו-template.
- T-18: מדריכים 1, 2 ו-3 (התקנה, ריח כלור, חול וחלודה). T-19: עמוד עובדות.
- T-16, T-12: ניווט סטטי ו-H1.
- **אבן דרך:** 3 מדריכים חיים ומאונדקסים (Request indexing ב-GSC). ראשונה מתוך 12 בדיקות ה-AI תועדה (baseline).

**שבוע 4 (ימים 22-30): ביצועים ומדידה**
- T-24: ביצועים. PSI במובייל לפני ואחרי.
- T-18: מדריכים 4, 5 ו-6. T-25: התאמת מדיניות.
- T-27: Keyword Planner ועדכון מפת המילים לפי נפחים אמיתיים.
- **אבן דרך (יום 30):** כל 9 העמודים ו-6 המדריכים מאונדקסים. חשיפות Shopping חינמיות > 0. חשיפות ממותגות ב-GSC ("meyli") נמדדות. LCP במובייל < 2.5 שניות.

### מדדים (לדיווח חודשי)
| מדד | מקור | יעד 30 יום | יעד 90 יום |
|---|---|---|---|
| עמודים מאונדקסים | GSC > Pages | 15 | 15+ |
| חשיפות או הקלקות על שאילתות "meyli"/"מיילי" | GSC > Performance | baseline | מתואם עם תקציב Meta |
| חשיפות או הקלקות Shopping חינמי | Merchant Center | > 0 | 500+ חשיפות בחודש |
| חשיפות לא ממותגות (מדריכים) | GSC | baseline | 1,000 בחודש |
| הפניות מ-AI (chatgpt.com, perplexity.ai, gemini) | Shopify Analytics > Referrers | baseline | גדל חודש מול חודש |
| שיעור אזכור MEYLI ב-12 השאלות | יומן ניטור | baseline | 3/12 לפחות בשאלות 1, 7, 8, 9 |

---

## שאלות לשלומי
1. **איות עברי למותג?** ("מיילי" / "מֵילִי" / אחר.) ייכנס ל-`alternateName` ולעמוד העובדות. אפשר גם לא להגדיר עכשיו.
2. **מתי meyli.co.il יהיה רשום?** (א) השבוע, ואז עוברים מיד. (ב) תוך חודש, ואז מתקנים את כל השאר על malinvo.com עכשיו.
3. **ה-barcodes של המוצר** (`7445036687697`, `313103455463`): הם GTIN רשמי מהספק או מספר אקראי? (אם לא יודעים, מוחקים ומסמנים "ללא מזהה".)
4. **גישה ל-Google Ads ול-Merchant Center:** יש חשבון קיים מ-MALINVO? (עדיף לחבר את הקיים ולשנות את שם העסק ל-MEYLI.)
5. **מספר הוואטסאפ ופרופילי הרשתות** שעברו למותג MEYLI (ל-schema ולעמוד העובדות).
