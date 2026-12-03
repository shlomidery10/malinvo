"""MEYLI handle-logo compositor (zero AI). Deterministic PIL/numpy.

Places the official vector-derived logo (MEYLI 07C 'thicker M', Black@4x.png alpha)
onto the front of the cylindrical handle of a real packshot:
  * centred on the handle axis
  * width  = W_RATIO x visible handle width   (reference render: 0.447)
  * bottom of logo sits GAP_RATIO x handle width above the filter-section seam (ref: 0.27)
  * cylindrical wrap: flat arc-length u -> x = r*sin(u/r) (foreshortening toward edges)
  * ink takes the body's own shading (pad print on matte plastic), soft 0.5px edge,
    slight opacity + grain so it reads printed, not pasted.
"""
import numpy as np
from PIL import Image, ImageFilter

LOGO = None

def load_logo(path):
    a = Image.open(path).convert('RGBA')
    return np.asarray(a.getchannel('A')).astype(np.float32) / 255.0  # 1 = ink

def wrap_logo(alpha, logo_w_px, handle_w_px, ss=4):
    """Return wrapped alpha (h, w) in output pixels for a cylinder of diameter handle_w_px."""
    h0, w0 = alpha.shape
    r = handle_w_px / 2.0
    # flat (arc) width so that projected chord == logo_w_px
    half_chord = logo_w_px / 2.0
    half_arc = r * np.arcsin(min(half_chord / r, 0.999))
    flat_w = 2 * half_arc
    scale = flat_w / w0
    out_h = int(round(h0 * scale)) + 2
    out_w = int(np.ceil(logo_w_px)) + 2
    H, W = out_h * ss, out_w * ss
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    x_out = (xs + 0.5) / ss - out_w / 2.0          # projected x from axis
    y_out = (ys + 0.5) / ss - 1.0
    s = np.clip(x_out / r, -0.999, 0.999)
    u = r * np.arcsin(s)                            # arc length
    src_x = (u + half_arc) / scale
    src_y = y_out / scale
    valid = (src_x >= 0) & (src_x < w0 - 1) & (src_y >= 0) & (src_y < h0 - 1)
    sx = np.clip(src_x, 0, w0 - 1.001); sy = np.clip(src_y, 0, h0 - 1.001)
    x0 = sx.astype(int); y0 = sy.astype(int); fx = sx - x0; fy = sy - y0
    a = (alpha[y0, x0] * (1 - fx) * (1 - fy) + alpha[y0, x0 + 1] * fx * (1 - fy)
         + alpha[y0 + 1, x0] * (1 - fx) * fy + alpha[y0 + 1, x0 + 1] * fx * fy)
    a = np.where(valid, a, 0)
    # cosine falloff of ink brightness/coverage near the limb is handled by shading later
    img = Image.fromarray((a * 255).astype(np.uint8)).resize((out_w, out_h), Image.LANCZOS)
    return np.asarray(img).astype(np.float32) / 255.0

SILVER = dict(mid=(212, 214, 218), hi=(248, 249, 251), rim=(124, 126, 132))

def metallic_field(a, ink=SILVER, seed=7, rim_w=0.6):
    """Per-pixel metallic-silver ink colour for alpha mask a (h, w).
    - base mid silver with a soft diagonal specular sheen band
    - darker rim along glyph edges (reads as printed metal on a white body)"""
    h, w = a.shape
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    # diagonal coordinate 0..1, sheen centred at 0.42, soft gaussian width
    d = (xs / max(w, 1)) * 0.75 + (ys / max(h, 1)) * 0.25
    sheen = np.exp(-((d - 0.42) / 0.16) ** 2)
    # vertical micro-gradient: top a touch lighter (overhead light)
    vert = 1.0 - 0.10 * (ys / max(h, 1))
    mid = np.array(ink['mid'], np.float32); hi = np.array(ink['hi'], np.float32)
    col = (mid[None, None] * vert[..., None]) * (1 - sheen[..., None] * 0.85) + hi[None, None] * (sheen[..., None] * 0.85)
    # edge rim: where alpha is falling off (inner edge of glyph)
    soft = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32) / 255.0
    rim = np.clip((a - soft) * 3.0 + (1 - soft) * a * 1.2, 0, 1)
    rimc = np.array(ink['rim'], np.float32)
    col = col * (1 - rim[..., None] * rim_w) + rimc[None, None] * (rim[..., None] * rim_w)
    return col

def composite(base_rgb, cx, handle_w, seam_y, ink_rgb='metallic', w_ratio=0.50, gap_ratio=0.27,
              opacity=0.97, soften=0.32, shade_mix=0.22, grain=0.012, logo_path=None, seed=7):
    """ink_rgb='metallic' (DEFAULT, owner decision 2026-12-03): metallic silver on both colours.
    Pass an (r,g,b) tuple for flat ink. w_ratio default 0.50 x handle width, gap 0.27 x handle width."""
    global LOGO
    if LOGO is None:
        LOGO = load_logo(logo_path)
    img = np.asarray(base_rgb.convert('RGB')).astype(np.float32)
    lw = w_ratio * handle_w
    a = wrap_logo(LOGO, lw, handle_w)
    if soften > 0:
        a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(
            ImageFilter.GaussianBlur(soften))).astype(np.float32) / 255.0
    h, w = a.shape
    bottom = seam_y - gap_ratio * handle_w
    top = int(round(bottom - h + 1))
    left = int(round(cx - w / 2.0))
    region = img[top:top + h, left:left + w, :]
    lum = region.mean(2, keepdims=True)
    lum_n = lum / max(lum.mean(), 1.0)
    if isinstance(ink_rgb, str):
        bg = float(lum.mean()) / 255.0          # 0 dark body .. 1 white body
        ink = metallic_field(a, seed=seed, rim_w=0.15 + 0.65 * bg)
        # cylinder shading: darker toward the handle limbs
        xs = (np.arange(w, dtype=np.float32) + left - cx) / (handle_w / 2.0)
        cyl = (0.80 + 0.20 * np.sqrt(np.clip(1 - xs ** 2, 0, 1)))[None, :, None]
        ink = ink * cyl
        shade_mix = 0.12
    else:
        ink = np.array(ink_rgb, np.float32)[None, None, :]
    ink_shaded = ink * ((1 - shade_mix) + shade_mix * np.clip(lum_n, 0.6, 1.4))
    rng = np.random.default_rng(seed)
    ink_shaded = ink_shaded * (1 + grain * rng.standard_normal(ink_shaded.shape[:2])[..., None])
    al = (a * opacity)[..., None]
    region[:] = region * (1 - al) + np.clip(ink_shaded, 0, 255) * al
    img[top:top + h, left:left + w, :] = region
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)), (left, top, w, h)
