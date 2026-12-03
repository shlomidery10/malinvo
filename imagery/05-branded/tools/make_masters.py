import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
import brand_logo as BL

ROOT = 'C:/Users/TZ06L4/Desktop/projects/helloklean_clone/imagery/'
OUT = ROOT + '05-branded/'
LOGO = OUT + 'tools/MEYLI-07C-Black@4x.png'
SRC = ROOT + '01-source-assets/'
INK_ON_BLACK = 'metallic'           # owner 2026-12-03: metallic silver on both colours
INK_ON_WHITE = 'metallic'           # same silver ink as black (owner 2026-12-03)
REBUILD_ALT = False                 # alt-spec3cm_* files are frozen (owner: keep as they are)

def erase_rect(img, x0, y0, x1, y1, seed=3):
    """Remove an old mock-up print: per-column linear interpolation between the rows
    just above and below the box (+ matched grain). Handle is a smooth matte cylinder."""
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    top = a[y0 - 3:y0, x0:x1].mean(0); bot = a[y1:y1 + 3, x0:x1].mean(0)
    n = y1 - y0
    t = (np.arange(n, dtype=np.float32) + 0.5)[:, None, None] / n
    fill = top[None] * (1 - t) + bot[None] * t
    ref = a[y0 - 40:y0 - 5, x0:x1]
    sd = (ref - ref.mean(0, keepdims=True)).std()
    fill += np.random.default_rng(seed).standard_normal(fill.shape[:2])[..., None] * sd
    a[y0:y1, x0:x1] = fill
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def neutralize_navy(img, strength=0.85, max_lum=110):
    """Supplier black renders read navy. Pull dark, bluish pixels toward neutral charcoal
    (the real unit is neutral matte black - see owner photo). Light parts untouched."""
    a = np.asarray(img.convert('RGB')).astype(np.float32)
    lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    w = np.clip((max_lum - lum) / 40.0, 0, 1)[..., None] * strength
    gray = lum[..., None].repeat(3, 2)
    a = a * (1 - w) + gray * w
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def run(name, base, cx, hw, seam, ink, variant):
    if variant != 'ref' and not REBUILD_ALT:
        return None, None
    wr, gr = (0.50, 0.27) if variant == 'ref' else (0.67, 0.49)
    out, box = BL.composite(base, cx, hw, seam, ink, w_ratio=wr, gap_ratio=gr, logo_path=LOGO)
    out.save(OUT + name)
    return out, box

if __name__ == '__main__':
    results = {}
    # 0) VALIDATION: erase the logo on the reference render and re-print it with our pipeline
    ref = Image.open(ROOT + '00-brand-reference/meyli-black-logo-reference.jpg').convert('RGB')
    ref_clean = erase_rect(ref, 1262, 3134, 1490, 3198)
    ref_clean.save(OUT + 'validation/ref_logo-erased.png')
    v, box = BL.composite(ref_clean, 1372.5, 470, 3316, (240, 240, 240), 0.447, 0.27, logo_path=LOGO)  # pipeline check vs reference (flat ink, ref size)
    v.save(OUT + 'validation/ref_reprinted-by-pipeline.png')
    results['validation'] = box

    # 1) OWNER REAL PHOTO (black, on marble) - remove mock-up print, re-print to spec
    own = Image.open(SRC + 'packshots-black/owner-real-black-on-marble_logo-mockup.png').convert('RGB')
    own_clean = erase_rect(own, 476, 1006, 622, 1053)
    own_clean.save(OUT + 'base_owner-real-black_logo-removed.png')
    results['owner_ref'] = run('master-black.png', own_clean, 549, 182, 1113, INK_ON_BLACK, 'ref')[1]
    results['owner_spec'] = run('alt-spec3cm_master-black.png', own_clean, 549, 182, 1113, INK_ON_BLACK, 'spec')[1]

    # 2) SUPPLIER STUDIO BLACK (white bg) - crop head only, neutralise navy, 3x Lanczos
    b = Image.open(SRC + 'packshots-black/supplier-black-front_1filter_dg.jpg').convert('RGB')
    b = b.crop((190, 60, 470, 790)); b = neutralize_navy(b)
    k = 3; b = b.resize((b.width * k, b.height * k), Image.LANCZOS)
    # handle 270..358 (orig) -> crop offset 190 -> 80..168 -> x3
    cx, hw, seam = (80 + 168) / 2 * k, 88 * k, (609 - 60) * k
    results['studio_black_ref'] = run('master-black-studio.png', b, cx, hw, seam, INK_ON_BLACK, 'ref')[1]
    results['studio_black_spec'] = run('alt-spec3cm_master-black-studio.png', b, cx, hw, seam, INK_ON_BLACK, 'spec')[1]

    # 3) SUPPLIER WHITE front 1440 (largest real white) - crop off DGFLIPS mark + cartridge, 2x
    w = Image.open(SRC + 'packshots-white/supplier-white-front_filter_1440.jpg').convert('RGB')
    w = w.crop((580, 40, 1200, 1440)); k = 2; w = w.resize((w.width * k, w.height * k), Image.LANCZOS)
    cx, hw, seam = (883 - 580) * k, 176 * k, (1098 - 40) * k
    results['white_ref'] = run('master-white.png', w, cx, hw, seam, INK_ON_WHITE, 'ref')[1]
    results['white_spec'] = run('alt-spec3cm_master-white.png', w, cx, hw, seam, INK_ON_WHITE, 'spec')[1]
    # 4) SUPPLIER WHITE 3/4 head (800) - crop head only, 3x
    w2 = Image.open(SRC + 'packshots-white/supplier-white-front_1filter_dg.jpg').convert('RGB')
    w2 = w2.crop((190, 60, 470, 790)); k = 3; w2 = w2.resize((w2.width * k, w2.height * k), Image.LANCZOS)
    cx, hw, seam = (315 - 190) * k, 88 * k, (598 - 60) * k
    results['white34_ref'] = run('master-white-3q.png', w2, cx, hw, seam, INK_ON_WHITE, 'ref')[1]
    results['white34_spec'] = run('alt-spec3cm_master-white-3q.png', w2, cx, hw, seam, INK_ON_WHITE, 'spec')[1]
    print(results)
