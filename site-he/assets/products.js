/* ==========================================================================
   Catalog (BRIEF v3 offer). Owned by: foundation agent.
   Final prices in ILS. Render with Store.formatPrice(n) -> "₪349" / "₪1,206"
   and wrap in <bdi>. Only `head` and `filters-3` are for sale.
   `rain` and `inline` are homepage teasers only (teaser + comingSoon, price null):
   they are NOT in PRODUCTS (so collection, menu and search skip them) but
   getProduct("rain") still finds them. ALL_PRODUCTS / TEASERS list them.
   ========================================================================== */

export const CATEGORIES = [
  { id: "all", title: "כל המוצרים", href: "collection.html" },
  { id: "filters", title: "פילטרים", href: "collection.html?c=filters" },
];

export const COLORS = [
  { id: "black", title: "שחור מט", display: "שחור לילה", swatch: "#2a2a2c" },
  { id: "white", title: "לבן מט", display: "לבן שיש", swatch: "#eeece7" },
];

/* Bundle table for `head`: heads 1-2 (BundleUp applies the 2-head price on Shopify).
   The compare-at price is the same heads bought one at a time (see priceFor). */
export const SINGLE_PRICE = { base: 349 };
/* Struck-through "before" price for one head, shown with the winter sale (owner, 2026-12-04).
   Keep in sync with the Shopify compare-at price of the shower-head variants. */
export const HEAD_WAS = 449;
export const BUNDLE_PRICES = [
  { qty: 1, price: 349 },
  { qty: 2, price: 499 },
];
export const MAX_HEADS = 2;

/* Step 3 add-on: extra filters PER HEAD (add-on line quantity = heads), same box.
   id = filters per head. Default is 0 (none). The +1 filter (₪49) was retired on 2026-12-03:
   only "none" or the year kit (+3 filters, ₪195 = ₪65 per filter; owner, 2026-12-06) remain. */
export const ADDONS = [
  { id: 0, filters: 0, price: 0,   title: "ללא",                  short: "",          note: "פילטר אחד, כבר בתוך הידית" },
  { id: 3, filters: 3, price: 195, title: "ערכת שנה: 3 פילטרים",  short: "ערכת שנה", note: "3 פילטרים נוספים לכל ראש, ₪65 לפילטר, באותה קופסה" },
];
/** Kept for old imports: the 3-filter add-on. */
export const YEAR_PACK = { title: ADDONS[1].short, note: ADDONS[1].note };
export const BEST_VALUE = { qty: 2, addon: 3, yearPack: true, badge: "הכי משתלם" };

/** normAddon(v) -> 0 | 3. Accepts the add-on id, or a legacy boolean (true = year pack = 3).
    The retired +1 filter (id 1, e.g. old links ?addon=1 or saved carts) maps to 0 (none): we never
    silently swap a shopper into the dearer year kit; step 3 still offers it one tap away. */
export function normAddon(v) {
  if (v === true) return 3;
  return Number(v) === 3 ? 3 : 0;
}
export function getAddon(v) { const id = normAddon(v); return ADDONS.find((a) => a.id === id) || ADDONS[0]; }
/** Add-on from a URL: ?addon=0|3 (legacy ?addon=1 -> 0), or legacy ?year=1 (= 3 filters). */
export function addonFromQuery(q) {
  if (q.has("addon")) return normAddon(q.get("addon"));
  return q.get("year") === "1" ? 3 : 0;
}

/** priceFor(qty, addon) -> { price, compareAt, perHead, addonTotal } for the `head` bundle (qty clamped 1-2).
    compareAt is the struck-through price: the same heads at the single price (plus the add-on at list).
    It is 0 for one head, where there is nothing to compare. perHead can have agorot (499 / 2 = 249.5).
    addon: 0 | 3 (or legacy boolean, true = 3). */
export function priceFor(qty = 1, addon = 0) {
  const n = Math.min(MAX_HEADS, Math.max(1, Math.round(Number(qty) || 1)));
  const row = BUNDLE_PRICES[n - 1];
  const addonTotal = getAddon(addon).price * n;
  const price = row.price + addonTotal;
  const compareAt = n > 1 ? n * SINGLE_PRICE.base + addonTotal : 0;
  return { qty: n, price, compareAt, addonTotal, perHead: Math.round((price / n) * 100) / 100 };
}

/** Hebrew bundle label: "2 ראשים, ערכת שנה" (no color, no savings). */
export function bundleLabel(qty, addon) {
  const { qty: n } = priceFor(qty, addon);
  return [n === 1 ? "ראש אחד" : `${n} ראשים`, getAddon(addon).short].filter(Boolean).join(", ");
}

/* Standalone filter kits: one Shopify product (filters-3), two variants.
   Owner, 2026-12-06 (later the same day): bought on their own, 3 filters cost ₪237 (₪79 each);
   added with a head (ADDONS, the year kit) they cost ₪195 (₪65 each). That real gap is the saving the PDP shows.
   The Shopify variant price must match (it was ₪149). */
export const KITS = [
  { n: 3, price: 237, title: "3 פילטרים" },
];
export function getKit(n) { return KITS.find((k) => k.n === Number(n)) || KITS[0]; }

const SOON = { comingSoon: true, teaser: true, price: null };

export const ALL_PRODUCTS = [
  { id: "head", title: "MEYLI MAX™", subtitle: "פילטר בתוך הידית, מתברג לצינור הקיים", category: "filters", price: 349, colors: COLORS, defaultColor: "black", bundle: true, badge: "", url: "product.html?id=head", image: "assets/img/head-black-card.webp" },
  { id: "filters-3", title: "ערכת פילטרים", subtitle: "פילטרים להחלפה, לראש המקלחת המסנן", category: "filters", price: 237, kits: KITS, colors: [], badge: "", url: "product.html?id=filters-3", image: "assets/img/filters-3-card.webp" },
  { id: "rain", title: "ראש מקלחת גשם מסנן", subtitle: "לראש מקלחת קבוע בקיר", category: "filters", colors: COLORS, badge: "בקרוב", url: "product.html?id=rain", image: "ראש מקלחת גשם מסנן", ...SOON },
  { id: "inline", title: "פילטר מקלחת", subtitle: "מתחבר בין הקיר לראש הקיים", category: "filters", colors: COLORS, badge: "בקרוב", url: "product.html?id=inline", image: "פילטר מקלחת בין הקיר לראש", ...SOON },
].map((p) => ({ titleHtml: p.title, comingSoon: false, teaser: false, ...p }));

/** What is for sale and listed (collection, menu, search, cart): head + filters-3. */
export const PRODUCTS = ALL_PRODUCTS.filter((p) => !p.teaser);
export const TEASERS = ALL_PRODUCTS.filter((p) => p.teaser);

export const DEVICES = ALL_PRODUCTS.filter((p) => ["head", "rain", "inline"].includes(p.id));
export const BUYABLE = PRODUCTS.filter((p) => !p.comingSoon);

export function getProduct(id) { return ALL_PRODUCTS.find((p) => p.id === id) || null; }
export function getColor(id) { return COLORS.find((c) => c.id === id || c.title === id || c.display === id) || null; } // display = the Shopify variant name since 2026-12-06
export function byCategory(cat) { return cat && cat !== "all" ? PRODUCTS.filter((p) => p.category === cat) : PRODUCTS; }

/* ---------- Shopify (live store) ----------
   Variant IDs for /cart/add.js and product handles/URLs. Used only when
   window.Shopify exists (see layout-shopify.js); the static demo ignores them. */
export const SHOPIFY_IDS = {
  head: { black: 51241994158245, white: 51241994387621 },
  "filters-3": 51363569205413,                          /* 3 filters, ₪237 */
  kit: { 3: 51363569205413, 6: 51393086521509 },        /* filters-3 variants: ₪195 / ₪259 */
  addon: { 3: 51390781522085 },                         /* year-pack-addon: +3 ₪195, quantity = heads (+1 ₪49 variant 51393086488741 retired) */
};
export const SHOPIFY_HANDLES = { head: "meyli-max", "filters-3": "meyli-max-filters", addon: "year-pack-addon" };
export const SHOPIFY_URLS = { head: "/products/meyli-max", "filters-3": "/products/meyli-max-filters" };
/** shopifyUrl("head", "?qty=2&addon=3") -> "/products/meyli-max?qty=2&addon=3" */
export function shopifyUrl(id, query = "") { return (SHOPIFY_URLS[id] || "/collections/all") + (query || ""); }
/** shopifyVariantId("head", "white") -> 51241994387621 (color id or Hebrew title); ("filters-3", 6) -> 6-pack. */
export function shopifyVariantId(id, color = "") {
  if (id === "head") { const c = getColor(color); return SHOPIFY_IDS.head[c ? c.id : "black"]; }
  if (id === "filters-3") return SHOPIFY_IDS.kit[getKit(color || 3).n];
  return typeof SHOPIFY_IDS[id] === "number" ? SHOPIFY_IDS[id] : null;
}

/* Deprecated (v2 plans removed). Empty stubs so old imports don't break. */
export const PLANS = [];
export const PLAN_NOTE = "";
export function getPlan() { return null; }

export default PRODUCTS;
