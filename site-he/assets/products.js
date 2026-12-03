/* ==========================================================================
   Catalog (BRIEF v3 offer). Owned by: foundation agent.
   Final prices in ILS. Render with Store.formatPrice(n) -> "₪349" / "₪1,149"
   and wrap in <bdi>. Only `head` and `filters-3` are buyable; everything else
   has comingSoon: true and price: null (show badge "בקרוב", button "עדכנו אותי").
   ========================================================================== */

export const CATEGORIES = [
  { id: "all", title: "כל המוצרים", href: "collection.html" },
  { id: "filters", title: "פילטרים", href: "collection.html?c=filters" },
  { id: "hair", title: "שיער", href: "collection.html?c=hair" },
  { id: "body", title: "גוף", href: "collection.html?c=body" },
  { id: "accessories", title: "אביזרים", href: "collection.html?c=accessories" },
];

export const COLORS = [
  { id: "chrome", title: "כרום מט", swatch: "#a9a9ab" },
  { id: "beige", title: "בז׳", swatch: "#cfc6b8" },
  { id: "black", title: "שחור", swatch: "#2b2b2d" },
  { id: "clear-blue", title: "כחול שקוף", swatch: "#b9cfd9" },
];

/* Bundle table for `head`: heads 1-3, with/without the year pack
   (year pack = +3 filters per head, same box). `save` is vs. buying singles
   (₪349 / ₪449 each). */
export const SINGLE_PRICE = { base: 349, year: 449 };
export const BUNDLE_PRICES = [
  { qty: 1, price: 349, save: 0,   yearPrice: 449,  yearSave: 0 },
  { qty: 2, price: 599, save: 99,  yearPrice: 799,  yearSave: 99 },
  { qty: 3, price: 849, save: 198, yearPrice: 1149, yearSave: 198 },
];
export const MAX_HEADS = 3;
export const YEAR_PACK = { title: "ערכת שנה", note: "3 פילטרים נוספים לכל ראש, באותה קופסה" };
export const BEST_VALUE = { qty: 2, yearPack: true, badge: "הכי משתלם" };

/** priceFor(qty, yearPack) -> { price, save, perHead } for the `head` bundle (qty clamped 1-3). */
export function priceFor(qty = 1, yearPack = false) {
  const n = Math.min(MAX_HEADS, Math.max(1, Math.round(Number(qty) || 1)));
  const row = BUNDLE_PRICES[n - 1];
  const price = yearPack ? row.yearPrice : row.price;
  return { qty: n, price, save: yearPack ? row.yearSave : row.save, perHead: Math.round((price / n) * 100) / 100 };
}

/** Hebrew bundle label: "2 ראשים · ערכת שנה · חוסכים ₪99" (no color). */
export function bundleLabel(qty, yearPack) {
  const { qty: n, save } = priceFor(qty, yearPack);
  return [n === 1 ? "ראש אחד" : `${n} ראשים`, yearPack ? YEAR_PACK.title : "", save ? `חוסכים ₪${save}` : ""].filter(Boolean).join(" · ");
}

const SOON = { comingSoon: true, price: null };

export const PRODUCTS = [
  { id: "head", title: "ראש מקלחת מסנן", subtitle: "למקלחות עם צינור ידני", category: "filters", price: 349, priceYear: 449, colors: COLORS, defaultColor: "chrome", bundle: true, badge: "רב מכר", url: "product.html?id=head", image: "ראש מקלחת מסנן ידני" },
  { id: "filters-3", title: "ערכת 3 פילטרים לשנה", subtitle: "לראש המקלחת המסנן, במשלוח אחד", category: "filters", price: 149, colors: [], badge: "", url: "product.html?id=filters-3", image: "ערכת 3 פילטרים" },
  { id: "head-pro", title: "ראש מקלחת מסנן Pro", titleHtml: "ראש מקלחת מסנן <bdi>Pro</bdi>", subtitle: "עם מעקב חכם אחרי הפילטר", category: "filters", colors: COLORS, badge: "בקרוב", url: "product.html?id=head-pro", image: "ראש מקלחת מסנן Pro", ...SOON },
  { id: "rain", title: "ראש מקלחת גשם מסנן", subtitle: "למקלחות קיר", category: "filters", colors: COLORS, badge: "בקרוב", url: "product.html?id=rain", image: "ראש מקלחת גשם מסנן", ...SOON },
  { id: "inline", title: "פילטר מקלחת", subtitle: "מתחבר בין הקיר לראש הקיים", category: "filters", colors: COLORS, badge: "בקרוב", url: "product.html?id=inline", image: "פילטר מקלחת בין הקיר לראש", ...SOON },
  { id: "shampoo", title: "שמפו לחיזוק השיער", subtitle: "לשיער שבור ויבש", category: "hair", colors: [], badge: "בקרוב", url: "product.html?id=shampoo", image: "בקבוק שמפו", ...SOON },
  { id: "conditioner", title: "מרכך לשיער חלק", subtitle: "לשיער רך וקל לסירוק", category: "hair", colors: [], badge: "בקרוב", url: "product.html?id=conditioner", image: "בקבוק מרכך", ...SOON },
  { id: "scalp-serum", title: "סרום לקרקפת", subtitle: "טיפוח יומי לקרקפת", category: "hair", colors: [], badge: "בקרוב", url: "product.html?id=scalp-serum", image: "בקבוקון סרום", ...SOON },
  { id: "body-wash", title: "סבון גוף עדין", subtitle: "לשימוש יומיומי במקלחת", category: "body", colors: [], badge: "בקרוב", url: "product.html?id=body-wash", image: "בקבוק סבון גוף", ...SOON },
  { id: "holder", title: "מתלה קיר", subtitle: "מקום קבוע לראש המקלחת", category: "accessories", colors: [], badge: "בקרוב", url: "product.html?id=holder", image: "מתלה קיר", ...SOON },
].map((p) => ({ titleHtml: p.title, comingSoon: false, ...p }));

export const DEVICES = PRODUCTS.filter((p) => ["head", "head-pro", "rain", "inline"].includes(p.id));
export const BUYABLE = PRODUCTS.filter((p) => !p.comingSoon);

export function getProduct(id) { return PRODUCTS.find((p) => p.id === id) || null; }
export function getColor(id) { return COLORS.find((c) => c.id === id || c.title === id) || null; }
export function byCategory(cat) { return cat && cat !== "all" ? PRODUCTS.filter((p) => p.category === cat) : PRODUCTS; }

/* Deprecated (v2 plans removed). Empty stubs so old imports don't break. */
export const PLANS = [];
export const PLAN_NOTE = "";
export function getPlan() { return null; }

export default PRODUCTS;
