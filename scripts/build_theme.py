"""Build a preview-only Shopify theme from the static site in site-he/.

Each static page becomes its own layout (layout/he-<page>.liquid) and an
alternate home template (templates/index.<page>.liquid), so every page is
reachable on the preview with /?view=<page> without creating any store
content (no pages, products or menus are touched).

Usage:  python scripts/build_theme.py
Output: theme-he/   (safe to delete and rebuild)
"""
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "site-he"
OUT = ROOT / "theme-he"
PAGES = ["index", "product", "collection", "quiz", "learn", "about", "faq", "policies"]


def page_url(name: str) -> str:
    return "/" if name == "index" else f"/?view={name}"


def rewrite_links(text: str) -> str:
    """index.html -> /, product.html?x=1 -> /?view=product&x=1, faq.html#a -> /?view=faq#a"""
    def repl(m):
        name, sep = m.group(1), m.group(2) or ""
        base = page_url(name)
        if sep == "?":
            return base + ("?" if base == "/" else "&")
        return base + sep
    return re.sub(r"\b(" + "|".join(PAGES) + r")\.html([?#])?", repl, text)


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
            if f.suffix == ".js":
                t = rewrite_links(t)
                t = t.replace(
                    'data-search-form action="/?view=collection">',
                    'data-search-form action="/"><input type="hidden" name="view" value="collection">',
                )
            dest.write_text(t, encoding="utf-8")
        elif f.suffix in (".woff2", ".woff"):
            shutil.copy2(f, dest)

    # one layout + one template per page
    for name in PAGES:
        html = (SRC / f"{name}.html").read_text(encoding="utf-8")
        # {{placeholders}} in the copy are not Liquid: render them as literal braces
        html = html.replace("{{", "&#123;&#123;").replace("}}", "&#125;&#125;")
        html = html.replace("{%", "&#123;%").replace("%}", "%&#125;")
        html = re.sub(r'(href|src)="assets/([^"]+)"', lambda m: f'{m.group(1)}="{{{{ \'{m.group(2)}\' | asset_url }}}}"', html)
        html = rewrite_links(html)
        html = html.replace("</head>", "  {{ content_for_header }}\n</head>", 1)
        html = html.replace("</body>", '<div hidden>{{ content_for_layout }}</div>\n</body>', 1)
        (OUT / "layout" / f"he-{name}.liquid").write_text(html, encoding="utf-8")
        tpl = "index.liquid" if name == "index" else f"index.{name}.liquid"
        (OUT / "templates" / tpl).write_text(f"{{% layout 'he-{name}' %}}\n", encoding="utf-8")

    # minimum files a theme needs
    (OUT / "layout" / "theme.liquid").write_text(
        '<!doctype html><html lang="he" dir="rtl"><head>{{ content_for_header }}</head>'
        '<body>{{ content_for_layout }}</body></html>\n', encoding="utf-8")
    (OUT / "config" / "settings_schema.json").write_text(json.dumps([{
        "name": "theme_info", "theme_name": "MEYLI HE preview", "theme_version": "0.1.0",
        "theme_author": "MEYLI", "theme_documentation_url": "https://shopify.dev",
        "theme_support_url": "https://shopify.dev"}], indent=2), encoding="utf-8")
    (OUT / "config" / "settings_data.json").write_text('{"current": {}}', encoding="utf-8")
    (OUT / "locales" / "he.default.json").write_text("{}", encoding="utf-8")
    print(f"built {OUT} with {len(PAGES)} pages")


if __name__ == "__main__":
    build()
