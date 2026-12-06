"""Build the MEYLI Shopify theme from the static site in site-he/.

Each static page becomes its own layout (layout/he-<page>.liquid) used by a real
Shopify template (page.faq, page.about, page.policies, page.quiz, blog, collection,
product), so pages live at /pages/<handle>, /blogs/guides and /collections/all.
The old alternate home templates (templates/index.<page>.liquid, /?view=<page>)
are kept for old links: they print noindex + a canonical to the real URL and
redirect there once the real page exists in the store.

Per-page SEO (title, description, canonical, og:url) and JSON-LD are added here,
so site-he/ stays a plain static site. Theme-only source files live in theme-src/
and are copied over as they are.

Usage:  python scripts/build_theme.py [--view-urls]
        --view-urls  old behavior: internal links go to /?view=<page>
Output: theme-he/   (safe to delete and rebuild)
"""
import html as htmllib
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "site-he"
OUT = ROOT / "theme-he"
THEME_SRC = ROOT / "theme-src"  # theme-only files (snippets etc.), copied as they are
# Liquid that renders the theme's asset folder URL, e.g. //shop.com/cdn/shop/t/34/assets/
ASSET_BASE = "{{ 'tokens.css' | asset_url | split: 'tokens.css' | first }}"
import time
BUILD = str(int(time.time()))
PAGES = ["index", "product", "collection", "quiz", "learn", "about", "faq", "policies", "track"]


# Real Shopify URLs of the static pages. /pages/* and /blogs/guides only resolve once
# the page/blog exists in the store with the matching template (see PAGE_TEMPLATES).
PAGE_URLS = {"index": "/", "product": "/products/shower-head", "collection": "/collections/all",
             "faq": "/pages/faq", "about": "/pages/about", "policies": "/pages/policies",
             "quiz": "/pages/quiz", "learn": "/blogs/guides", "track": "/pages/track"}
VIEW_URLS = "--view-urls" in sys.argv

# Real template per page: (template file, Liquid condition that is true once the real URL works).
PAGE_TEMPLATES = {
    "faq": ("page.faq.liquid", "pages['faq'].template_suffix == 'faq'"),
    "about": ("page.about.liquid", "pages['about'].template_suffix == 'about'"),
    "policies": ("page.policies.liquid", "pages['policies'].template_suffix == 'policies'"),
    "quiz": ("page.quiz.liquid", "pages['quiz'].template_suffix == 'quiz'"),
    "track": ("page.track.liquid", "pages['track'].template_suffix == 'track'"),
    "learn": ("blog.liquid", "blogs['guides'].id != blank"),
    "collection": ("collection.liquid", "true"),
    "product": (None, "true"),  # product.json, built below
}

# Titles and descriptions from docs/growth/02-seo-ai.md section 4. crumb = BreadcrumbList name.
SEO = {
    "index": {"title": "ראש מקלחת עם פילטר בידית - פחות ריח כלור | MEYLI",
              "desc": "ראש מקלחת (ראש דוש) עם פילטר בתוך הידית, לזרם מלא ונעים ופחות ריח כלור. הפילטר תופס חול, חלודה ומשקעים מהצנרת. מתקינים בדקה, משלוח חינם ממלאי בארץ."},
    "collection": {"title": "ראש מקלחת עם פילטר ופילטרים להחלפה | MEYLI", "crumb": "המוצרים שלנו",
                   "desc": "ראש המקלחת המסנן של MEYLI בשחור או לבן מט, ופילטרים להחלפה. משלוח חינם ממלאי בארץ, עד 7 ימי עסקים."},
    "faq": {"title": "שאלות נפוצות: התקנה, פילטרים ומשלוח | MEYLI", "crumb": "שאלות נפוצות",
            "desc": "יתאים למקלחת שלי? צריך אינסטלטור? מתי מחליפים פילטר? תשובות קצרות על ראש המקלחת המסנן, משלוח חינם עד 7 ימי עסקים ו-30 יום להחליט."},
    "learn": {"title": "מדריכים: ריח כלור, חלודה וצנרת במקלחת | MEYLI", "crumb": "מדריכים",
              "desc": "מדריכים קצרים על המים במקלחת: למה יש ריח כלור, מאיפה מגיעים חול וחלודה, איך מחליפים ראש דוש בדקה ומתי מחליפים פילטר."},
    "about": {"title": "עלינו - מותג ישראלי, מלאי בארץ | MEYLI", "crumb": "עלינו",
              "desc": "MEYLI הוא מותג ישראלי לראש מקלחת עם פילטר בתוך הידית. מלאי בארץ, משלוח חינם עד 7 ימי עסקים, ו-30 יום להחליט גם אחרי ההתקנה."},
    "policies": {"title": "משלוחים, החזרות ותקנון | MEYLI", "crumb": "תקנון ומדיניות",
                 "desc": "משלוח חינם לכל הארץ עד 7 ימי עסקים, 30 יום להחליט, ביטול עסקה, תקנון, פרטיות ונגישות באתר MEYLI."},
    "track": {"title": "מעקב הזמנה | MEYLI", "crumb": "מעקב הזמנה",
              "desc": "איפה ההזמנה שלי? קישור למעקב נשלח ב-SMS ובמייל כשההזמנה יוצאת, ואפשר לראות את סטטוס ההזמנה באתר. משלוח חינם ממלאי בארץ, עד 7 ימי עסקים."},
    "quiz": {"title": "כמה ראשי מקלחת להזמין? | MEYLI", "crumb": "שאלון התאמה", "robots": "noindex,follow",
             "desc": "כמה שאלות קצרות והמלצה: כמה ראשי מקלחת להזמין, והאם להוסיף פילטרים לכל ראש."},
}
PRODUCT_SEO = {
    "shower-head": {"title": "ראש דוש עם פילטר, שחור או לבן מט | MEYLI",
                    "desc": "ראש מקלחת ידני עם פילטר מתחלף בידית, לזרם מלא ונעים ופחות ריח כלור. הברגה ½ אינץ׳, מתלה בלי קידוחים. ₪349, משלוח חינם ו-30 יום להחליט."},
    "filters-3": {"title": "פילטרים להחלפה לראש המקלחת המסנן | MEYLI",
                  "desc": "3 או 6 פילטרים להחלפה לראש המקלחת של MEYLI, פילטר עם פחם פעיל. פותחים את הידית, מחליפים וסוגרים, בלי כלים. מ-₪149, משלוח חינם ממלאי בארץ."},
}


def page_url(name: str) -> str:
    if VIEW_URLS:
        return "/" if name == "index" else f"/?view={name}"
    return PAGE_URLS[name]


# Real Shopify product pages (handles in the store). product.html?id=<key> links go there.
PRODUCT_HANDLES = {"head": "shower-head", "filters-3": "filters-3"}

# Store apps, enabled as app embeds (same block types as on the old live theme v22).
APP_EMBEDS = {
    "cartify": {"type": "shopify://apps/cartify/blocks/cart_v2/4c314cb2-c950-45ff-87e2-69eaa9d12b58",
                "disabled": False, "settings": {"trigger_selector": "[data-open-cart]", "hide_selector": ""}},
    "bundleup": {"type": "shopify://apps/bundleup/blocks/offers/5f0f0541-2e31-4959-b7a9-b27994885fe8",
                 "disabled": False, "settings": {}},
    "sense_rtl": {"type": "shopify://apps/sense-rtl/blocks/sense-rtl/0048f14b-b7b8-430f-9cb5-12c4a6a11802",
                  "disabled": False, "settings": {"rtl": False, "ignore_ltr": False, "font": False,
                                                  "button_buy_now": False, "custome_css": False,
                                                  "footer_banners": False, "payment_banners": False}},
}
VOUCH_WIDGET = "shopify://apps/vouch/blocks/review-widget/019c19f2-9a2e-7832-a209-16355608caa1"


def rewrite_links(text: str) -> str:
    """index.html -> /, product.html?id=head&x=1 -> /products/shower-head?x=1,
    product.html?x=1 -> /products/shower-head?x=1, faq.html#a -> /pages/faq#a
    (with --view-urls: /?view=product&x=1, /?view=faq#a)"""
    def prod(m):
        handle = PRODUCT_HANDLES[m.group(1)]
        rest = m.group(2) or ""
        return f"/products/{handle}" + ("?" if rest.startswith("&") else rest)
    text = re.sub(r"\bproduct\.html\?id=(" + "|".join(map(re.escape, PRODUCT_HANDLES)) + r")(?![\w-])(&amp;|&|#)?",
                  prod, text)

    def repl(m):
        name, sep = m.group(1), m.group(2) or ""
        base = page_url(name)
        if sep == "?":
            return base + ("&" if "?" in base else "?")
        return base + sep
    return re.sub(r"\b(" + "|".join(PAGES) + r")\.html([?#])?", repl, text)


def esc(t: str) -> str:
    return htmllib.escape(t, quote=True)


def faq_schema(html: str):
    """FAQPage JSON-LD from the visible accordions of faq.html, so it always matches the page.
    Questions whose text still holds a {{placeholder}} are skipped. Returns (script, count)."""
    def clean(t):
        t = re.sub(r"\s+", " ", htmllib.unescape(re.sub(r"<[^>]+>", " ", t))).strip()
        return re.sub(r"\s+([?.,!:])", r"\1", t)
    items = []
    for q, a in re.findall(r'<details class="acc[^"]*"[^>]*>\s*<summary[^>]*>(.*?)</summary>\s*<div class="acc__body"[^>]*>(.*?)</div>\s*</details>',
                           html, re.S):
        if any(m in q + a for m in ("{{", "}}", "{%", "%}")):
            continue
        q, a = clean(q), clean(a)
        if q and a:
            items.append({"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}})
    if not items:
        return "", 0
    data = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": items},
                      ensure_ascii=False, indent=1).replace("</", "<\\/")
    return f'<script type="application/ld+json">\n{data}\n</script>\n', len(items)


def view_redirect_js(name: str) -> str:
    """JS for /?view=<name>: go to the real URL, keep the other query params and the hash."""
    if name == "product":
        handles = json.dumps(PRODUCT_HANDLES)
        return ("<script>(function(){var p=new URLSearchParams(location.search);p.delete('view');"
                f"var h={handles}[p.get('id')||'head']||'shower-head';p.delete('id');var q=p.toString();"
                "location.replace('/products/'+h+(q?'?'+q:'')+location.hash);})();</script>")
    url = PAGE_URLS[name]
    return ("<script>(function(){var p=new URLSearchParams(location.search);p.delete('view');var q=p.toString();"
            f"location.replace('{url}'+(q?'?'+q:'')+location.hash);}})();</script>")


def seo_head(name: str) -> str:
    """Per-page <title>, description, canonical, og:url/title/description, robots and JSON-LD."""
    out = []
    if name == "product":
        cases = "".join(
            f"\n    when '{h}'\n      assign seo_t = '{v['title']}'\n      assign seo_d = '{v['desc']}'"
            for h, v in PRODUCT_SEO.items())
        out.append("  {%- liquid\n    assign seo_t = page_title\n    assign seo_d = page_description\n"
                   f"    case product.handle{cases}\n    endcase\n  -%}}\n")
        out.append("  <title>{{ seo_t | escape }}{% unless seo_t contains 'MEYLI' %} | MEYLI{% endunless %}</title>\n"
                   "  {%- if seo_d != blank %}\n  <meta name=\"description\" content=\"{{ seo_d | escape }}\">\n"
                   "  <meta property=\"og:description\" content=\"{{ seo_d | escape }}\">{% endif %}\n"
                   "  <meta property=\"og:title\" content=\"{{ seo_t | escape }}\">\n")
        crumb = "{% render 'meyli-schema', crumb_name: product.title, crumb_url: product.url, description: seo_d %}"
    else:
        v = SEO[name]
        out.append(f"  <title>{esc(v['title'])}</title>\n  <meta name=\"description\" content=\"{esc(v['desc'])}\">\n"
                   f"  <meta property=\"og:title\" content=\"{esc(v['title'])}\">\n"
                   f"  <meta property=\"og:description\" content=\"{esc(v['desc'])}\">\n")
        if name == "index":
            crumb = "{% render 'meyli-schema' %}"
        else:
            crumb = f"{{% render 'meyli-schema', crumb_name: '{v['crumb']}', crumb_url: '{PAGE_URLS[name]}' %}}"
    if name == "index":
        out.append("  <link rel=\"canonical\" href=\"{{ canonical_url }}\">\n"
                   "  <meta property=\"og:url\" content=\"{{ canonical_url }}\">\n"
                   f"  {crumb}\n")
        return "".join(out)
    real, ready = PAGE_URLS[name], PAGE_TEMPLATES[name][1]
    # template.name is 'index' only when the page was reached through /?view=<name> (old links):
    # noindex, and once the real page exists: canonical to it + redirect.
    out.append("  {%- if template.name == 'index' %}\n"
               "  <meta name=\"robots\" content=\"noindex,follow\">\n"
               f"  {{%- if {ready} %}}\n"
               f"  <link rel=\"canonical\" href=\"{{{{ shop.url }}}}{real}\">\n"
               f"  <meta property=\"og:url\" content=\"{{{{ shop.url }}}}{real}\">\n"
               f"  {view_redirect_js(name)}\n"
               "  {%- endif %}\n"
               "  {% render 'meyli-schema' %}\n"
               "  {%- else %}\n")
    if name == "collection":
        # Only /collections/all is the product list; any other collection URL points at it.
        out.append("  {%- if collection.handle != 'all' %}<meta name=\"robots\" content=\"noindex,follow\">{% endif %}\n"
                   "  <link rel=\"canonical\" href=\"{{ shop.url }}/collections/all\">\n"
                   "  <meta property=\"og:url\" content=\"{{ shop.url }}/collections/all\">\n")
    else:
        robots = SEO.get(name, {}).get("robots")
        if robots:
            out.append(f"  <meta name=\"robots\" content=\"{robots}\">\n")
        out.append("  <link rel=\"canonical\" href=\"{{ canonical_url }}\">\n"
                   "  <meta property=\"og:url\" content=\"{{ canonical_url }}\">\n")
    out.append(f"  {crumb}\n")
    if name == "faq":
        out.append("  {%- if template.name == 'page' %}{% render 'meyli-faq-schema' %}{% endif %}\n")
    out.append("  {%- endif %}\n")
    return "".join(out)


def strip_static_seo(html: str, name: str) -> str:
    """Drop the static title/description/og text (seo_head prints them per page)."""
    html = re.sub(r"[ \t]*<title>.*?</title>\n?", "", html, count=1, flags=re.S)
    html = re.sub(r'[ \t]*<meta (?:name="description"|name="robots"|property="og:(?:title|description|url)")[^>]*>\n?', "", html)
    html = re.sub(r'[ \t]*<link rel="canonical"[^>]*>\n?', "", html)
    if name == "product":
        html = html.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="product">')
        html = re.sub(r'<meta property="og:image" content="([^"]*)">\s*<meta property="og:image:width"[^>]*>(?:<meta property="og:image:height"[^>]*>)?',
                      lambda m: ("{%- if product.featured_image %}<meta property=\"og:image\" content=\"https:{{ product.featured_image | image_url: width: 1200 }}\">"
                                 "<meta property=\"og:image:width\" content=\"1200\">{% else %}"
                                 f"<meta property=\"og:image\" content=\"{m.group(1)}\">{{% endif %}}"), html, count=1)
    return html


# ---------- Responsive images (docs/design/04-mobile-perf.md #1) ----------
# Theme assets on Shopify's CDN accept ?width=N and come back resized, as AVIF/WebP.
# ASSET_BASE has no ?v=, so the width goes after "?".
IMG_WIDTHS = [360, 480, 600, 750, 900, 1080, 1200, 1600]
# Rendered width per file (stem), where the default below is wrong.
IMG_SIZES = {
    # home hero, mobile: full width (object-fit cover; 100vw keeps it sharp at DPR 2-3)
    "hand-stream-black-portrait": "100vw",
}


def img_sizes(stem: str) -> str:
    if stem in IMG_SIZES:
        return IMG_SIZES[stem]
    if re.search(r"-(wide|band)$", stem):
        return "100vw"  # full-bleed bands
    return "(max-width: 767px) 92vw, 50vw"


def img_srcset(path: str, max_w: int) -> str:
    ws = [w for w in IMG_WIDTHS if w < max_w * 0.95] + [max_w]  # skip near-duplicates of the full width
    return ", ".join(f"{path}?width={w} {w}w" for w in ws)


IMG_FILE_RE = r"assets/img/([\w.-]+)\.(?:webp|jpe?g|png)"


def responsive_images(html: str) -> str:
    """Give every static <img src="assets/img/X"> and single-URL <source srcset="assets/img/X">
    a width-based srcset + sizes, and give the matching <link rel=preload as=image> the same
    imagesrcset/imagesizes (otherwise the preload and the image are two downloads)."""
    known = {}  # path -> (srcset, sizes), for the preload links

    def tag(m):
        t = m.group(0)
        if " srcset=" in t and t.startswith("<img"):
            return t  # already responsive
        w = re.search(r'\swidth="(\d+)"', t)
        if not w:
            return t
        if t.startswith("<img"):
            src = re.search(r'\ssrc="(' + IMG_FILE_RE + r')"', t)
        else:
            src = re.search(r'\ssrcset="(' + IMG_FILE_RE + r')"', t)
        if not src:
            return t
        path, stem = src.group(1), src.group(2)
        own = re.search(r'\ssizes="([^"]+)"', t)  # a sizes written in the page wins
        sset, sizes = img_srcset(path, int(w.group(1))), (own.group(1) if own else img_sizes(stem))
        known[path] = (sset, sizes)
        if t.startswith("<img"):
            if own:
                return t.replace(src.group(0), f'{src.group(0)} srcset="{sset}"', 1)
            return t.replace(src.group(0), f'{src.group(0)} srcset="{sset}" sizes="{sizes}"', 1)
        return t.replace(src.group(0), f' srcset="{sset}" sizes="{sizes}"', 1)

    html = re.sub(r"<(?:img|source)\b[^>]*>", tag, html)

    def preload(m):
        t = m.group(0)
        href = re.search(r'\shref="(' + IMG_FILE_RE + r')"', t)
        if not href or href.group(1) not in known or "imagesrcset" in t:
            return t
        sset, sizes = known[href.group(1)]
        return t.replace(href.group(0), f'{href.group(0)} imagesrcset="{sset}" imagesizes="{sizes}"', 1)

    return re.sub(r'<link rel="preload" as="image"[^>]*>', preload, html)


# ---------- CSS bundles (docs/design/04-mobile-perf.md #9) ----------
# Source files stay separate in site-he/assets; the theme gets core.css (tokens + layout +
# base, which @imports layout) plus one bundle of the page's own files.
CORE_CSS = ["tokens.css", "base.css"]
FONT_PRELOAD = ('  <link rel="preload" as="font" type="font/woff2" crossorigin '
                # same URL as tokens.css's url("heebo-…") (relative to the asset folder, no ?v=)
                "href=\"{{ 'heebo-hebrew-wght-normal.woff2' | asset_url | split: '?' | first }}\">\n")


def css_text(fname: str) -> str:
    """Built asset text with base.css's @import of layout.css inlined (layout first, as before)."""
    t = (OUT / "assets" / fname).read_text(encoding="utf-8")

    def inline(m):
        return f"/* ---- {m.group(1)} ---- */\n" + css_text(m.group(1)) + "\n"
    return re.sub(r"""@import\s+url\(\s*["']?([\w.-]+\.css)(?:\?[^"')]*)?["']?\s*\)\s*;""", inline, t)


def write_bundle(name: str, files) -> None:
    parts = [f"/* ==== {f} (generated by scripts/build_theme.py, edit site-he/assets/{f}) ==== */\n{css_text(f)}"
             for f in files]
    (OUT / "assets" / name).write_text("\n".join(parts), encoding="utf-8")


def bundle_css(html: str, name: str) -> str:
    links = re.findall(r'[ \t]*<link rel="stylesheet" href="assets/([\w.-]+\.css)">\n?', html)
    if not links:
        return html
    core = [f for f in links if f in CORE_CSS]
    rest = [f for f in links if f not in CORE_CSS]
    out = []
    if core:
        if not (OUT / "assets" / "core.css").exists():
            write_bundle("core.css", CORE_CSS)
        out.append("core.css")
    if len(rest) == 1:
        out.append(rest[0])
    elif rest:
        write_bundle(f"bundle-{name}.css", rest)
        out.append(f"bundle-{name}.css")
    new = FONT_PRELOAD + "".join(f'  <link rel="stylesheet" href="assets/{f}">\n' for f in out)
    first = True

    def repl(m):
        nonlocal first
        if first:
            first = False
            return new
        return ""
    return re.sub(r'[ \t]*<link rel="stylesheet" href="assets/[\w.-]+\.css">\n?', repl, html)


_IMG_VER = {}


def img_ver(name: str) -> str:
    """Short content hash of site-he/assets/img/<name>: changes whenever the file changes."""
    if name not in _IMG_VER:
        import hashlib
        p = SRC / "assets" / "img" / name
        _IMG_VER[name] = hashlib.md5(p.read_bytes()).hexdigest()[:8] if p.is_file() else ""
    return _IMG_VER[name]


def version_images(text: str) -> str:
    """assets/img/X.webp[?width=N] -> assets/img/X.webp?v=<hash>[&width=N]. Image files keep their
    names when swapped, and the CDN keeps serving a cached copy of a bare URL, so every image URL
    carries its content hash (same idea as ?v= on CSS/JS)."""
    def rep(m):
        v = img_ver(m.group(1))
        if not v:
            return m.group(0)
        return f"assets/img/{m.group(1)}?v={v}" + ("&width=" if m.group(2) else "")
    return re.sub(r"assets/img/([\w.-]+\.(?:webp|jpe?g|png|svg))(\?width=)?", rep, text)


def strip_html_comments(html: str) -> str:
    """Drop <!-- ... --> notes from page markup. Leaves <script>/<style> bodies (JSON-LD,
    inline JS) and IE conditional comments (<!--[if ...]>) untouched. Source files stay as they are."""
    parts = re.split(r"(<(script|style)\b[^>]*>.*?</\2\s*>)", html, flags=re.S | re.I)
    out = []
    for i, part in enumerate(parts):
        if i % 3 == 2:      # the captured tag name from the split group: drop it
            continue
        if i % 3 == 1:      # a whole <script>/<style> element: keep as is
            out.append(part)
            continue
        part = re.sub(r"[ \t]*<!--(?!\[if|<!|\s*\[endif).*?-->[ \t]*\n?", "", part, flags=re.S)
        out.append(part)
    return "".join(out)


def build():
    if OUT.exists():
        shutil.rmtree(OUT)
    for d in ["assets", "layout", "templates", "config", "locales", "sections", "snippets"]:
        (OUT / d).mkdir(parents=True)

    # assets (flat): css/js rewritten, fonts copied
    for f in (SRC / "assets").rglob("*"):
        if f.is_dir():
            continue
        dest = OUT / "assets" / f.name
        if f.suffix in (".css", ".js"):
            t = f.read_text(encoding="utf-8")
            t = t.replace('url("fonts/', 'url("').replace("url('fonts/", "url('").replace("url(fonts/", "url(")
            if f.suffix == ".css":
                # CSS @import of a sibling file gets no ?v= either: the CDN would keep serving a stale copy.
                t = re.sub(r"""(@import\s+url\(\s*["']?)([\w.-]+\.css)(["']?\s*\))""",
                           lambda m: f"{m.group(1)}{m.group(2)}?v={BUILD}{m.group(3)}", t)
            if f.suffix == ".js":
                t = rewrite_links(t)
                t = t.replace(
                    'data-search-form action="/?view=collection">',
                    'data-search-form action="/"><input type="hidden" name="view" value="collection">',
                )
            if f.suffix == ".js":
                # Relative module imports get no ?v= from Shopify, so the CDN serves stale
                # copies after a push. Add a build version to every relative import.
                t = re.sub(r"""((?:from|import)\s*\(?\s*["'])\./([\w.-]+\.js)(["'])""",
                           lambda m: f"{m.group(1)}./{m.group(2)}?v={BUILD}{m.group(3)}", t)
            if f.suffix == ".js" and "assets/img/" in t:
                t = version_images(t)  # content hash on literal image paths (CDN cache-busting)
                # Image paths in JS must point at the theme's asset CDN. Serve the file as
                # .js.liquid (Shopify renders it to .js) with the rest of the code kept raw.
                t = "{% raw %}" + t.replace("assets/img/", "{% endraw %}" + ASSET_BASE + "{% raw %}") + "{% endraw %}"
                dest = dest.with_name(f.name + ".liquid")
            dest.write_text(t, encoding="utf-8")
        elif f.suffix in (".woff2", ".woff", ".webp", ".jpg", ".png", ".svg", ".mp4"):
            shutil.copy2(f, dest)  # assets are flat: assets/img/x.webp -> assets/x.webp

    # theme-only source files (snippets for JSON-LD etc.), copied as they are
    if THEME_SRC.exists():
        for f in THEME_SRC.rglob("*"):
            if f.is_file():
                dest = OUT / f.relative_to(THEME_SRC)
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(f, dest)

    # one layout per page, used by the real template and by the old /?view= template
    for name in PAGES:
        html = (SRC / f"{name}.html").read_text(encoding="utf-8")
        html = strip_html_comments(html)  # internal notes (OWNER-TODO etc.) never reach the live source
        if name == "faq":
            schema, n_faq = faq_schema(html)
            (OUT / "snippets" / "meyli-faq-schema.liquid").write_text(
                "{% doc %}\nFAQPage JSON-LD, generated by scripts/build_theme.py from site-he/faq.html. Do not edit.\n{% enddoc %}\n"
                + schema, encoding="utf-8")
            print(f"FAQPage: {n_faq} questions")
        # {{placeholders}} in the copy are not Liquid: render them as literal braces
        html = html.replace("{{", "&#123;&#123;").replace("}}", "&#125;&#125;")
        html = html.replace("{%", "&#123;%").replace("%}", "%&#125;")
        # Payment trust row: the static marker (lock line only) becomes the Liquid snippet, which
        # adds the icons of the payment methods the store really accepts (shop.enabled_payment_types).
        html = re.sub(r'<div class="pay-trust" data-pay-trust>.*?</div>', "{% render 'meyli-payment-icons' %}", html, flags=re.S)
        # Option-card pack photos live in Shopify Files (Content > Files)
        html = html.replace("<template data-pack-imgs></template>",
                            "<template data-pack-imgs data-p1=\"{{ 'mlv-pack-nova-1.png' | file_url }}\""
                            " data-p2=\"{{ 'mlv-pack-nova-2.png' | file_url }}\"></template>", 1)
        # Footer (built by layout-footer.js): the icons wait in a <template> the footer JS copies in.
        html = html.replace("<div data-site-footer></div>",
                            "<div data-site-footer></div>\n  <template data-pay-icons>"
                            "{% render 'meyli-payment-icons', icons_only: true %}</template>", 1)
        html = responsive_images(html)  # srcset/sizes through the CDN's ?width= (perf doc #1)
        if name == "product":
            # The server-rendered gallery slide 1 is the shower head's photo; the filter kit
            # page keeps the JS-built gallery.
            html = re.sub(r'(<div class="pdp-gallery__slide"[^>]*data-gallery-ssr="[^"]*">.*?</div></div>)',
                          lambda m: "{%- unless product.handle == 'filters-3' -%}" + m.group(1) + "{%- endunless -%}",
                          html, count=1, flags=re.S)
        html = bundle_css(html, name)   # ~2 render-blocking CSS files per page + font preload (perf doc #9)
        html = version_images(html)  # ?v=<content hash> on every image URL (swapped files bust the CDN)
        html = html.replace("assets/img/", ASSET_BASE)  # images (src, srcset, inline styles)
        # Share images (og:image / twitter:image) need an absolute https URL; asset_url starts with //
        html = html.replace('content="' + ASSET_BASE, 'content="https:' + ASSET_BASE)
        html = re.sub(r'(href|src)="assets/([^"]+)"', lambda m: f'{m.group(1)}="{{{{ \'{m.group(2)}\' | asset_url }}}}"', html)
        html = rewrite_links(html)
        html = strip_static_seo(html, name)
        # per-page SEO goes right after the charset/viewport line
        html = re.sub(r'(<meta name="viewport"[^>]*>\n)', lambda m: m.group(1) + seo_head(name), html, count=1)
        head_extra = "  {{ content_for_header }}\n  {% render 'meyli-clarity' %}\n"  # Microsoft Clarity, live theme only (theme-src/snippets/meyli-clarity.liquid)
        if name == "product":
            # Real product pages: tell the JS which product this is.
            # No stock levels in the page source (owner rule: the store always keeps selling).
            head_extra = ("  <script>window.__PRODUCT_HANDLE = {{ product.handle | json }};</script>\n"
                          + head_extra)
        html = html.replace("</head>", head_extra + "</head>", 1)
        marker = "<div data-shopify-sections></div>"
        if marker in html:
            # Theme sections (e.g. the Vouch reviews block) render at this spot of the page.
            html = html.replace(marker, "<div data-shopify-sections>{{ content_for_layout }}</div>", 1)
        else:
            html = html.replace("</body>", '<div hidden>{{ content_for_layout }}</div>\n</body>', 1)
        (OUT / "layout" / f"he-{name}.liquid").write_text(html, encoding="utf-8")
        tpl = "index.liquid" if name == "index" else f"index.{name}.liquid"
        (OUT / "templates" / tpl).write_text(f"{{% layout 'he-{name}' %}}\n", encoding="utf-8")
        real_tpl = PAGE_TEMPLATES.get(name, (None,))[0]
        if real_tpl:
            (OUT / "templates" / real_tpl).write_text(f"{{% layout 'he-{name}' %}}\n", encoding="utf-8")

    # minimum files a theme needs (theme.liquid also wraps the Hebrew 404 page)
    (OUT / "layout" / "theme.liquid").write_text(
        '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width, initial-scale=1">'
        '<title>{{ page_title }}{% unless page_title contains \'MEYLI\' %} | MEYLI{% endunless %}</title>'
        '{{ content_for_header }}</head>'
        '<body>{{ content_for_layout }}</body></html>\n', encoding="utf-8")
    (OUT / "templates" / "404.liquid").write_text(
        '<main dir="rtl" style="max-width:640px;margin:80px auto;padding:0 16px;font-family:Heebo,Arial,sans-serif;text-align:center">'
        '<h1 style="font-weight:400">העמוד לא נמצא</h1>'
        '<p>יכול להיות שהקישור ישן. אפשר להמשיך מכאן:</p>'
        f'<p><a href="/">לדף הבית</a> · <a href="{page_url("product")}">לראש המקלחת</a> · '
        f'<a href="{page_url("faq")}">לשאלות נפוצות</a></p></main>\n', encoding="utf-8")
    (OUT / "config" / "settings_schema.json").write_text(json.dumps([{
        "name": "theme_info", "theme_name": "MEYLI HE preview", "theme_version": "0.1.0",
        "theme_author": "MEYLI", "theme_documentation_url": "https://shopify.dev",
        "theme_support_url": "https://shopify.dev"}], indent=2), encoding="utf-8")
    (OUT / "config" / "settings_data.json").write_text(
        json.dumps({"current": {"blocks": APP_EMBEDS}}, ensure_ascii=False, indent=2), encoding="utf-8")

    # Real product template: our product layout + a section holding the Vouch reviews app block.
    (OUT / "sections" / "meyli-reviews.liquid").write_text(
        '<div class="meyli-reviews">{%- for block in section.blocks -%}'
        '<div {{ block.shopify_attributes }}>{% render block %}</div>{%- endfor -%}</div>\n'
        '{% schema %}{"name": "MEYLI reviews", "blocks": [{"type": "@app"}]}{% endschema %}\n',
        encoding="utf-8")
    product_tpl = json.dumps({
        "layout": "he-product",
        "sections": {"reviews": {"type": "meyli-reviews", "blocks": {"vouch": {
            "type": VOUCH_WIDGET, "settings": {"star_color": "#ffc043", "primary_color": "#1d1d1f"}}},
            "block_order": ["vouch"]}},
        "order": ["reviews"]}, ensure_ascii=False, indent=2)
    (OUT / "templates" / "product.json").write_text(product_tpl, encoding="utf-8")
    # filters-3 is assigned the old theme's template suffix "refill" in Admin: same template.
    (OUT / "templates" / "product.refill.json").write_text(product_tpl, encoding="utf-8")

    # Fallback cart page (Cartify normally shows the cart as a drawer).
    (OUT / "templates" / "cart.liquid").write_text(
        '<main dir="rtl" style="max-width:640px;margin:40px auto;padding:0 16px;font-family:Heebo,Arial,sans-serif">'
        '<h1 style="font-weight:400">הסל שלכם</h1>'
        '{%- if cart.item_count == 0 -%}<p>הסל ריק. <a href="/products/shower-head">לראש המקלחת</a></p>{%- else -%}'
        '<form action="/cart" method="post">{%- for item in cart.items -%}'
        '<p>{{ item.product.title }}{% unless item.variant.title contains "Default" %} · {{ item.variant.title }}{% endunless %}'
        ' × {{ item.quantity }} · {{ item.final_line_price | money }}</p>{%- endfor -%}'
        '<p><strong>סה״כ: {{ cart.total_price | money }}</strong></p>'
        '<button type="submit" name="checkout" style="padding:12px 28px;border-radius:999px;border:0;background:#1d1d1f;color:#fff;font:inherit">לתשלום</button>'
        '</form>{%- endif -%}</main>\n', encoding="utf-8")
    (OUT / "locales" / "he.default.json").write_text("{}", encoding="utf-8")
    print(f"built {OUT} with {len(PAGES)} pages")


# Unfilled content placeholders such as {{מספר וואטסאפ}} must never reach customers.
# Liquid's own {{ var }} uses Latin names, so only flag {{ followed by Hebrew text
# (also HTML-escaped braces).
PLACEHOLDER_RE = re.compile(r"(?:\{\{|&#123;&#123;|&#x7[bB];&#x7[bB];|&lbrace;&lbrace;)\s*[֐-׿]")


def check_placeholders() -> int:
    hits = []
    for f in sorted(OUT.rglob("*")):
        if f.is_dir() or f.suffix not in (".html", ".js", ".liquid", ".json"):
            continue
        for n, line in enumerate(f.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            for m in PLACEHOLDER_RE.finditer(line):
                hits.append(f"  {f.relative_to(ROOT)}:{n}: {line[max(0, m.start() - 40):m.end() + 40].strip()}")
    if hits:
        try:  # Windows consoles default to cp1252, which cannot print Hebrew
            sys.stderr.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
        print(f"PLACEHOLDER GUARD FAILED: {len(hits)} unfilled Hebrew placeholder(s) in the built theme:", file=sys.stderr)
        print("\n".join(hits), file=sys.stderr)
        return 1
    print("placeholder guard: ok")
    return 0


def sync_dir(src: Path, dst: Path) -> int:
    """Mirror src into dst touching only changed files, so `shopify theme dev` (which
    watches dst) never sees the layouts deleted and re-created mid-build."""
    changed = 0
    for f in src.rglob("*"):
        if f.is_dir():
            continue
        d = dst / f.relative_to(src)
        if d.exists() and d.read_bytes() == f.read_bytes():
            continue
        d.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, d)
        changed += 1
    for d in sorted(dst.rglob("*"), reverse=True):
        rel = d.relative_to(dst)
        if not (src / rel).exists():
            if d.is_dir():
                shutil.rmtree(d)
            else:
                d.unlink()
            changed += 1
    return changed


if __name__ == "__main__":
    FINAL = OUT
    OUT = ROOT / ".theme-he-build"
    build()
    status = check_placeholders()
    FINAL.mkdir(exist_ok=True)
    print(f"synced {sync_dir(OUT, FINAL)} changed file(s) into {FINAL}")
    shutil.rmtree(OUT)
    sys.exit(status)
