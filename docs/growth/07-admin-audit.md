# 07 · ביקורת Shopify Admin (fpevad-a6 / malinvo.com) · 3.12.2026

> מקורות: Shopify Admin (UI, בלשונית shopadmin) + Admin GraphQL (קריאה בלבד) + בדיקה ב-storefront (`/products/*.js`, `/cart/add.js`, הסל נוקה אחרי הבדיקה).
> צילומי מסך: `docs/growth/shots/admin/`.
> מקרא: ✅ בוצע על ידי · ⏳ דורש אישור של שלומי (אני יכול לבצע) · 🔒 רק שלומי (תשלומים, משפטי, אבטחה)

---

## מה שיניתי (שלב 2, אושר מראש) ואומת

| שדה | לפני | אחרי | אימות |
|---|---|---|---|
| Store name | MALINVO | **MEYLI** | ✅ API: `shop.name = MEYLI`. צילום `11-store-contact-after.png` |
| Store email (הודעות Shopify לבעלים) | support.malinvo@gmail.com | **support.meyli@gmail.com** | ✅ API: `shop.email` |
| Sender email (ממנו יוצאים מיילים ללקוחות, ומופיע בתחתית כל מייל) | hello@malinvo.com (דומיין מאומת) | **support.meyli@gmail.com** | ✅ API: `contactEmail`. סטטוס: **Unverified** עד שלוחצים על הקישור במייל האימות שנשלח לתיבה. צילום `12-sender-email-after.png` |
| Brand (לוגו, צבעים, סלוגן, תיאור קצר) | ריק לגמרי | לא נגעתי, אין בו MALINVO | - |

**שימו לב:** Gmail לא תומך בשליחה בשם הדומיין. Shopify ישלח מ-`store+85996208293@shopifyemail.com` עם reply-to ל-support.meyli@gmail.com. כשיהיה דומיין MEYLI, להחליף ל-`hello@<דומיין>` ולאמת SPF/DKIM.
**לא שיניתי:** "שם העסק: MALINVO" בכתובת העסק ובמדיניות (מופיע כפרטי עוסק פטור, עניין משפטי).

---

## 1. חוסם רכישה: ערכת השנה "אזלה מהמלאי" 🔴

| מצב נוכחי | בעיה | שינוי מומלץ מדויק | מי |
|---|---|---|---|
| `year-pack-addon` ב-Admin: Unlisted, מפורסם ל-Online Store, 9,999 יח׳ ב-"Jo Amar 7. Kfar Saba", מכירה גם כשאין מלאי = On, `availableForSale: true`. ב-storefront: `available: false`, ו-`/cart/add.js` מחזיר **422 "המוצר 'תוספת ערכת שנה - 3 פילטרים' כבר אזל מהמלאי"** | **הסיבה:** החנות עברה ל"Shipping in Markets". בשוק Israel יש 5 אפשרויות משלוח, וכולן משויכות רק למיקומים של אפליקציות דרופשיפינג (AutoDS, CJ, Zendrop, Dropshipper-ai). **למיקום Kfar Saba אין שום אפשרות משלוח לישראל**, אז מוצר שכל המלאי שלו שם נחשב "לא ניתן למשלוח" ומוצג כאזל. ראש המקלחת וערכת 3 הפילטרים עובדים כי יש להם מלאי ב-AutoDS. צילום `09-israel-shipping-options-no-kfar-saba.png` | **אפשרות A (מומלצת):** Markets → Israel → Shipping → "משלוח חינם עד הבית" → ⋯ → Edit → Locations: להוסיף את **Jo Amar 7. Kfar Saba**. מחיר נשאר Free. **אפשרות B:** להעביר את מלאי ערכת השנה (Stock at location) גם ל-AutoDS prod-zmeezkig. אחרי התיקון לבדוק שוב `/products/year-pack-addon.js` → `available: true` | ⏳ |
| האפשרות "משלוח חינם עד הבית": **Free · 10–15 business days** | זה הטקסט "10-15 ימי עסקים" שמופיע בקופה (F5 ב-03-cro). העובדה של שלומי: 1-4 ימי עסקים | באותו מסך: זמן משלוח (transit) = **1-4 business days**. ב-Shipping and delivery → Delivery estimates (כרגע Off): להשאיר Off או להפעיל רק אחרי שהזמנים נכונים | ⏳ |
| עוד 4 אפשרויות משלוח פעילות בשוק Israel (CJ, Zendrop, AutoDS "Free Shipping", Dropshipper-ai) | ייתכן שבקופה יופיעו שמות משלוח באנגלית/כפולים ("Free Shipping", "[Free Shipping]") | להשאיר אפשרות אחת בשם עברי ("משלוח חינם עד הבית, 1-4 ימי עסקים") לכל המיקומים שבשימוש; לכבות את השאר | ⏳ |
| פרופיל "General profile" הישן (Kfar Saba): "רגיל" ₪35, ו-₪0 מעל ₪250 | ב-Markets הוא לא מופיע כאפשרות פעילה, אבל עדיין קיים ב-API. אם יחזור ("Switch back") ערכת 3 פילטרים לבד (₪149) תחויב ₪35, בניגוד ל"משלוח חינם" | לא לעשות Switch back. לנקות את הפרופילים הישנים (General shipping profile, Zendrop, Dropshipper-AI) אחרי תיקון A | ⏳ |

## 2. תשלומים וקופה 🔴

| מצב נוכחי | בעיה | שינוי מומלץ מדויק | מי |
|---|---|---|---|
| Payments: אין ספק ראשי ("Choose a provider"). ב-"More ways to pay": **PayPlus - Payment Gateway: Active** (Visa, Mastercard, Amex +4), ו-PayPal. עמלת צד שלישי של Shopify: 2% | הקופה כנראה יכולה לגבות דרך PayPlus, אבל לא אומת בעסקה אמיתית. 2% עמלה נוספת על כל הזמנה (מסלול Basic) | הזמנת בדיקה אמיתית בכרטיס של שלומי + ביטול/החזר (D0 ב-06). לבדוק שהחשבונית של PayPlus Invoice Connect יוצאת בשם הנכון | 🔒 |
| Checkout: לוגו MALINVO (לפי 03-cro, צילום 08) | מותג ישן בקופה. הכותרת הטקסטואלית נלקחת משם החנות ועכשיו תהיה MEYLI | Checkout → Customize → Logo: להעלות לוגו MEYLI (קובץ שאין לי). צבעי מותג: #1d1d1f | ⏳ (צריך קובץ לוגו) |
| Customer contact method: **Email בלבד** | אין אפשרות להשאיר טלפון בלבד; מעקב משלוח לפי העובדות הוא ב-SMS | לשקול "Phone number or email" (דורש אפליקציית SMS לשליחת עדכונים). טלפון למשלוח: Required ✓ | ⏳ |
| Marketing opt-in: תיבת מייל "קבלת חדשות ומבצעים בדוא"ל" בקופה בלבד, **סימון מראש רק בארה"ב** (Automated); SMS ו-WhatsApp: Don't show | תקין לחוק הספאם (לא מסומן מראש בישראל) ✓ | להשאיר. לשקול להוסיף "פרסומת" לנוסח? לא נדרש בתיבה, נדרש בנושא המיילים | - |
| Customer accounts URL: `shopify.com/85996208293/account`, דף סטטוס ההזמנה על shopify.com | לא חוסם | אחרי דומיין MEYLI: Change domain ל-account.<דומיין> | ⏳ |
| Add-to-cart limit: On · Tipping: כבוי · Checkout rules: אין | תקין ✓ | - | - |

## 3. מדיניות (Policies) 🟠 טקסט ישן מול הלקוח

| מצב נוכחי | בעיה | שינוי מומלץ מדויק | מי |
|---|---|---|---|
| **Refund policy:** "אנחנו סומכים על MALINVO Nova", "שם העסק: MALINVO", support.malinvo@gmail.com, "אחריות לפגמי ייצור: 30 יום", דמי ביטול עד 5%/₪100 | Nova + MALINVO; **אחריות 30 יום סותרת את העובדה "אין אחריות מוצהרת"**; "אין דמי ביטול" (תשובות שלומי סבב 1) סותר את הסעיף; חסר "פילטרים = מכירה סופית" והחזר ₪349 בערכת שנה | להחליף בטקסט ההחזרות של `site-he/policies.html` (שכבר מאושר) | 🔒 (משפטי) + ⏳ (הדבקה) |
| **Shipping policy:** "1-3 ימי טיפול + עד 15 ימי עסקים", "עיכובים ממכס", מעקב במייל | סותר "1-4 ימי עסקים, מהמלאי בארץ, מעקב ב-SMS" | להחליף בטקסט המשלוחים מ-policies.html | 🔒 + ⏳ |
| **Terms of service:** "כ-2–4 שבועות מרגע ההזמנה", "התשלום דרך PayPlus או PayPal", MALINVO, malinvo.com | זמן אספקה שגוי, שם ישן | להחליף בתקנון מ-policies.html | 🔒 + ⏳ |
| **Privacy policy:** "MALINVO מפעילה חנות...", support.malinvo@gmail.com | שם ומייל ישנים | להחליף MALINVO→MEYLI והמייל → support.meyli@gmail.com (אם השם המשפטי של העוסק נשאר, לכתוב "MEYLI (שם העוסק: ...)") | 🔒 |
| **Contact information:** "שם העסק: MALINVO", עוסק פטור 327466751, support.malinvo@gmail.com, "שעות מענה א׳-ה׳" | מייל ישן, אין וואטסאפ ושעות 9:00-18:00 | שם עסק לפי החלטה משפטית; מייל support.meyli@gmail.com; וואטסאפ {{מספר}} א׳-ה׳ 9:00-18:00 | 🔒 |

## 4. שימור, מיילים וחוק הספאם 🟠

| מצב נוכחי | בעיה | שינוי מומלץ מדויק | מי |
|---|---|---|---|
| Shopify Messaging → Automations, 3 פעילות: "Upsell customers after their first purchase", "**Welcome new subscribers with a discount email**" (נשלח 2), "**Recover abandoned checkout**". צילום `04-messaging-automations.png` | לא בדקתי את התוכן (iframe). סביר שיש בהן MALINVO/הנחה ישנה (קודי NOVA10, MALINVO25 פגו). אוטומציות Messaging נשלחות לנרשמים בלבד, אבל אין "פרסומת" בנושא | לפתוח כל אחת: להחליף שם/לוגו ל-MEYLI, להסיר הנחה (04-retention ממליץ בלי הנחה בסל נטוש), להוסיף "פרסומת:" בתחילת הנושא, לוודא Recipients = subscribed only. עד אז: **להשהות את שלושתן** | ⏳ |
| Customer notifications: אין יותר "Abandoned checkout" ברשימה (עבר ל-Messaging). תבנית אישור הזמנה = ברירת מחדל, בלי MALINVO קשיח; שם החנות והמייל נלקחים מההגדרות (עכשיו MEYLI) | תקין ✓ | לבדוק Shipping confirmation/Shipping update שמזכירים "מעקב במייל" (ברירת מחדל) | ⏳ |
| "Remarketing with Shop": Cart reminder, Back in stock, Price drop, Browse abandonment | Shop שולח תזכורות למשתמשי Shop לפי הסכמה שלהם ב-Shop. מומלץ לבדוק מה מופעל | Settings → Notifications → Shopify Messaging → Remarketing: לכבות Browse abandonment ו-Price drop | ⏳ |
| Customer privacy: Double opt-in רק בארה"ב | לא חובה בישראל | להשאיר | - |

## 5. אפליקציות, ערוצים, פיקסלים 🟡

| מצב נוכחי | בעיה | שינוי מומלץ מדויק | מי |
|---|---|---|---|
| Apps מותקנות: Messaging, **Cartify** ($12/30 יום), **BundleUp** ($13.99/30 יום), Flow, Shopify ChatGPT MCP, Theme Access, PayPlus Invoice Connect, AutoDS, CJdropshipping, DSers, Translate & Adapt, Sense RTL, Printful, DropCommerce, Syncee, Dropshipper-ai, Shopify Claude Connector, Zendrop | **Vouch לא מותקנת**, ו-SHOPIFY-INTEGRATION.md מניח בלוק Vouch בדף המוצר. 7 אפליקציות דרופשיפינג מיותרות, שחלקן מוסיפות מיקומים, אפשרויות משלוח ופיקסלים | להתקין Vouch (או לעדכן את התבנית). להסיר: CJ, DSers, Printful, DropCommerce, Syncee, Dropshipper-ai, Zendrop (להשאיר AutoDS רק אם הוא מספק את ראש המקלחת) | ⏳ |
| Sales channels: Online Store, Google & YouTube, Facebook & Instagram, Point of Sale | POS לא בשימוש | להסיר POS; F&I להשאיר ל-Pixel/CAPI | ⏳ |
| Customer events: AutoDS (Web, **Always on**), Facebook & Instagram (Server+Web, Optimized), Google & YouTube, Printful. אין custom pixel ל-GA4 | AutoDS ו-Printful עוקפים את באנר העוגיות / לא נחוצים | יוסרו עם האפליקציות. להוסיף "MEYLI GA4" לפי 06 סעיף 3.4 | ⏳ |
| Cookie banner: "Visible in Afghanistan, Åland Islands and 235 other regions" | כנראה כולל את ישראל, לא אומת | לפתוח Customer privacy → Cookie banner ולוודא Israel | ⏳ |
| Shopify Network Intelligence: Enabled | החלטה עסקית | להשאיר או לכבות | 🔒 |

## 6. מוצרים ומלאי 🟡

| מצב נוכחי | בעיה | שינוי מומלץ מדויק | מי |
|---|---|---|---|
| ראש המקלחת: מלאי רק ב-"AutoDS prod-zmeezkig" (שחור 8, לבן 9), Sell when out of stock = On | ההבטחה "מהמלאי בארץ" תלויה במיקום דרופשיפינג; מכירה ללא הגבלה מעבר למלאי | לרשום את המלאי האמיתי במיקום Kfar Saba ולכבות "Sell when out of stock" אם המלאי בארץ סופי | 🔒 (החלטה תפעולית) |
| ערכת 3 פילטרים: 500 ב-Kfar Saba + 500 ב-AutoDS | מספרים לא אמיתיים (1,000) | לעדכן למלאי אמיתי | 🔒 |
| טיוטה "פילטר חלופי ל-MALINVO Nova" (Draft) | לא גלויה ללקוחות | למחוק/לארכב | ⏳ |
| שוק Israel: handle `united-states`, "3 products", כל המוצרים | קוסמטי | - | - |

## 7. הגדרות חנות ודומיין 🟡

| מצב נוכחי | בעיה | שינוי מומלץ מדויק | מי |
|---|---|---|---|
| Store address: "MALINVO, פרופ' הלל וחנן אופנהיימר 4, רחובות" | שם החברה MALINVO בכתובת | לשנות רק אם MALINVO אינו השם הרשום של העוסק | 🔒 |
| Domains: malinvo.com (Primary), www.malinvo.com, fpevad-a6.myshopify.com | אין דומיין MEYLI | לקנות/לחבר דומיין MEYLI, להגדיר Primary, malinvo.com כהפניה | 🔒 |
| Online Store → Preferences: Home page title **ריק** (מוצג placeholder "malinvo.com"), Meta description ריק, אין תמונת שיתוף. Private mode (סיסמה) **כבוי** ✓ | אם התבנית לא מגדירה title משלה, גוגל ושיתופים יציגו malinvo.com | Title: "MEYLI - ראש מקלחת עם פילטר בידית"; Meta: משפט מ-voice.md; תמונת שיתוף 1200×628 | ⏳ |
| מטבע ILS, אזור זמן Asia/Jerusalem, יחידות מטריות/ק"ג, מספור הזמנות #1001 | תקין ✓ | - | - |
| Taxes: Israel "Not collecting", המחירים כוללים מס (0%) | תקין לעוסק פטור ✓ | - | - |
| Languages: עברית ברירת מחדל, Published | תקין ✓ | - | - |
| Plan: Basic, $1 לחודש עד 4.2.2027 | אחרי זה $39 | לתכנן | 🔒 |
| Users: רק הבעלים, "Secure sign-in method is not required" | אין חובת 2FA | להפעיל אימות דו-שלבי בחשבון | 🔒 |
| Metaobjects "Knowledge Base Facts": הצעות לא מפורסמות על "Malinvo... Garment Steamer" | ידע ישן שעלול להגיע לערוץ Agentic | לדחות את ההצעות ב-Agentic → Knowledge base | ⏳ |
| Discounts: BundleUp (Active), 3 פגו: NOVA10, MALINVO25, "מפל: שני סטים ב-₪259.98" | הישנים לא פעילים | לארכב/למחוק את 3 הישנים | ⏳ |

## לא נבדק בסבב הזה
Billing (חשבוניות), Gift cards, Files, תוכן האוטומציות של Messaging (iframe), Checkout editor (צבעים/לוגו בפועל), הזמנת בדיקה אמיתית.

---

## אישורים שנדרשים משלומי (לפי סדר)
1. ⏳ להוסיף את מיקום Kfar Saba לאפשרות "משלוח חינם עד הבית" בשוק Israel (או להעביר את מלאי ערכת השנה ל-AutoDS) **ולשנות את זמן המשלוח ל-1-4 ימי עסקים.**
2. ⏳ לכבות את 4 אפשרויות המשלוח של אפליקציות הדרופשיפינג.
3. ⏳ להשהות את 3 האוטומציות ב-Messaging עד שיעודכנו.
4. 🔒 ללחוץ על קישור האימות שנשלח ל-support.meyli@gmail.com.
5. 🔒 הזמנת בדיקה אמיתית (PayPlus) + החזר.
6. 🔒/⏳ להחליף את 5 המדיניות בטקסט של policies.html (כולל החלטה על "שם העסק").
7. ⏳ להתקין Vouch; להסיר 7 אפליקציות דרופשיפינג + POS.
8. ⏳ לוגו MEYLI לקופה ול-Brand (צריך קובץ), Title ו-Meta של דף הבית.
9. 🔒 מלאי אמיתי בכל מיקום, דומיין MEYLI, 2FA.
