"""Screenshot site-he pages without a server (owner rule: agents never start servers).
Usage: python research/pdp-rebuild/tools/shot.py OUT.png [--w 390] [--h 844] [--full] [--sel CSS] [--page product.html] [--js "code to run first"]
Prints page JS errors. Run from the repo root."""
import argparse, mimetypes, pathlib
from playwright.sync_api import sync_playwright
a = argparse.ArgumentParser(); a.add_argument('out'); a.add_argument('--w', type=int, default=390); a.add_argument('--h', type=int, default=844)
a.add_argument('--full', action='store_true'); a.add_argument('--sel'); a.add_argument('--page', default='product.html'); a.add_argument('--js')
o = a.parse_args(); root = pathlib.Path('site-he')
def handler(route):
    path = route.request.url.split('http://local/')[1].split('?')[0].split('#')[0]
    f = root / path
    if f.is_file(): route.fulfill(body=f.read_bytes(), content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream')
    else: route.fulfill(status=404, body='')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': o.w, 'height': o.h}, device_scale_factor=2)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('http://local/**', handler); pg.goto('http://local/' + o.page); pg.wait_for_timeout(1200)
    pg.add_style_tag(content='[data-reveal]{opacity:1!important;transform:none!important}')
    if o.js: pg.evaluate(o.js); pg.wait_for_timeout(600)
    if o.sel:
        el = pg.locator(o.sel).first; el.scroll_into_view_if_needed(); pg.wait_for_timeout(500); el.screenshot(path=o.out)
    else: pg.screenshot(path=o.out, full_page=o.full)
    print('JS errors:', errs); b.close()
