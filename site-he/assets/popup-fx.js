/* ==========================================================================
   popup-fx.js - celebration effects for the welcome popup (MEYLI palette).
   No libraries. Canvas 2D + CSS keyframes (popup-fx.css, self-loaded once).

   API (ES module):
     burst(container, opts?) -> Promise<void>
       One confetti burst from the center of `container` (~1.4s, 40-70 pieces:
       rects, discs, thin ribbons). Draws on a temporary fixed canvas placed in
       opts.host || container.closest("dialog") || document.body, removed when done.
       opts: { count, palette: "mixed"|"light"|"dark"|string[], power, host, zIndex }
     rain(canvas, opts?) -> Promise<void>   +   stopRain(opts?) -> Promise<void>
       Gentle falling confetti on a caller-owned full-screen canvas that sits
       BEHIND the content (style it: position:fixed; inset:0; pointer-events:none).
       Runs opts.duration (default 5000ms), then the last pieces fall out and fade.
       opts: { duration, palette (default "dark" = for a dimmed backdrop), density }
       stopRain({ immediate }) fades out in 250ms (or clears at once).
     ringsIn(el, opts?) -> HTMLElement (the ring layer; call .remove() to drop it)
       Two large tilted elliptical rings that scale/draw in behind `el`'s content.
       Appended inside `el` (z-index:-1, so: above el's background, below its
       content). Colors: CSS vars --pfx-ring-thick / --pfx-ring-thin.
     ringsOut(el) -> fades the rings out (180ms) and removes them.
     celebrate(canvas, { rain }) / stopCelebrate()
       The old MALINVO popup confetti (corner cannons + pop; rain:true adds the
       endless gentle rain of the success step). Used by popup.js.

   Rules: prefers-reduced-motion -> no burst, no rain, rings fade only.
   pointer-events:none everywhere. rAF only while something moves; object pool;
   no DOM reads inside the frame loop; DPR capped (2, or 1.5 on low-end phones);
   rain pauses while the tab is hidden and adapts its count if frames run long.
   ========================================================================== */

const INK = "#1d1d1f", STONE = "#b9b1a4", STONE_L = "#d8d2c6", MINT = "#d9ffd7", WHITE = "#ffffff";
/* [fill, hairline stroke or null]; light colors get a hairline so they read on white */
const PALETTES = {
  mixed: [[INK, null], [INK, null], [STONE, null], [STONE, null], [STONE_L, "rgba(29,29,31,.22)"], [MINT, "rgba(29,29,31,.22)"], [MINT, "rgba(29,29,31,.22)"], [WHITE, "rgba(185,177,164,.9)"]],
  light: [[INK, null], [INK, null], [INK, null], [STONE, null], [STONE, null], [STONE_L, "rgba(29,29,31,.2)"], [MINT, "rgba(29,29,31,.22)"], [MINT, "rgba(29,29,31,.22)"]],
  dark: [[WHITE, null], [WHITE, null], [MINT, null], [MINT, null], [MINT, null], [STONE_L, null], [STONE, null]],
};
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
const mq = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
const reduced = () => !!(mq && mq.matches);
const lowEnd = () => {
  const n = navigator.hardwareConcurrency || 8, m = navigator.deviceMemory || 8;
  return n <= 4 || m <= 3;
};
const dprCap = () => Math.min(window.devicePixelRatio || 1, lowEnd() ? 1.5 : 2);
const palette = (p, dflt) => (Array.isArray(p) ? p.map((c) => (Array.isArray(c) ? c : [c, null])) : PALETTES[p] || PALETTES[dflt]);

/* ---------- CSS (rings) loaded once, unless the popup already imported it ---------- */
let cssDone = false;
function ensureCss() {
  if (cssDone) return;
  cssDone = true;
  try {
    if (getComputedStyle(document.documentElement).getPropertyValue("--pfx-css").trim()) return;
    if (document.querySelector('link[href*="popup-fx.css"]')) return;
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = new URL("./popup-fx.css", import.meta.url).href;
    document.head.appendChild(l);
  } catch { /* rings simply won't animate */ }
}

/* ---------- particle pool ---------- */
const pool = [];
const take = () => pool.pop() || {};
const give = (list) => { for (let i = 0; i < list.length; i++) pool.push(list[i]); list.length = 0; };

/* kind: 0 rect, 1 disc, 2 ribbon. Draws with one setTransform per piece (no save/restore). */
function drawPiece(c, p, dpr, alpha) {
  if (alpha <= 0.01) return;
  const cs = Math.cos(p.rot), sn = Math.sin(p.rot), fl = Math.cos(p.tilt); /* fl: 3D flip */
  c.globalAlpha = alpha;
  if (p.kind === 2) {
    c.setTransform(cs * dpr, sn * dpr, -sn * dpr, cs * dpr, p.x * dpr, p.y * dpr);
    c.strokeStyle = p.fill;
    c.lineWidth = p.w;
    c.beginPath();
    c.moveTo(-p.h * 0.5, 0);
    c.quadraticCurveTo(0, Math.sin(p.tilt * 1.3) * p.h * 0.55, p.h * 0.5, 0);
    c.stroke();
    return;
  }
  const sy = fl < 0 ? Math.min(fl, -0.12) : Math.max(fl, 0.12);
  c.setTransform(cs * dpr, sn * dpr, -sn * sy * dpr, cs * sy * dpr, p.x * dpr, p.y * dpr);
  c.fillStyle = p.fill;
  if (p.kind === 1) {
    c.beginPath();
    c.arc(0, 0, p.w * 0.5, 0, TAU);
    c.fill();
    if (p.stroke) { c.strokeStyle = p.stroke; c.lineWidth = 0.8 / Math.abs(sy); c.stroke(); }
  } else {
    c.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
    if (p.stroke) { c.strokeStyle = p.stroke; c.lineWidth = 0.8; c.strokeRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h); }
  }
}

function sizeCanvas(cv, c) {
  const r = cv.getBoundingClientRect(), dpr = dprCap();
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if (cv.width !== w) cv.width = w;
  if (cv.height !== h) cv.height = h;
  c.setTransform(1, 0, 0, 1, 0, 0);
  return { W: r.width, H: r.height, L: r.left, T: r.top, dpr };
}

/* ======================================================================
   burst
   ====================================================================== */
const bursts = new Set();

export function burst(container, opts = {}) {
  if (reduced() || !container || !container.isConnected) return Promise.resolve();
  const box = container.getBoundingClientRect();
  if (!box.width && !box.height) return Promise.resolve();

  const host = opts.host || container.closest("dialog") || document.body;
  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = `position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:${opts.zIndex ?? 5};contain:strict`;
  host.appendChild(cv);
  const c = cv.getContext("2d");
  if (!c) { cv.remove(); return Promise.resolve(); }
  const S = sizeCanvas(cv, c);
  /* origin in canvas space (works even if an ancestor is transformed) */
  const ox = box.left + box.width / 2 - S.L, oy = box.top + box.height / 2 - S.T;
  const small = S.W < 600;
  const sc = small ? 0.9 : 1.1;
  const n = Math.max(40, Math.min(70, opts.count ?? (small ? 48 : 64)));
  const pow = (opts.power ?? 1) * (small ? 1 : 1.18);
  const pal = palette(opts.palette, "mixed");
  const ps = [];

  for (let i = 0; i < n; i++) {
    const p = take();
    const r = Math.random();
    p.kind = r < 0.1 ? 2 : r < 0.32 ? 1 : 0;
    /* 75% fan upward (+-~145deg), the rest anywhere: reads as a pop, not a fountain */
    const a = Math.random() < 0.75 ? -Math.PI / 2 + rnd(-1.25, 1.25) : rnd(0, TAU);
    const v = rnd(260, 820) * pow * (p.kind === 2 ? 0.8 : 1);
    const col = pick(pal);
    p.x = ox + Math.cos(a) * 6; p.y = oy + Math.sin(a) * 6;
    p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v;
    p.w = (p.kind === 2 ? rnd(1.6, 2.4) : p.kind === 1 ? rnd(5, 8) : rnd(5, 9)) * sc;
    p.h = (p.kind === 2 ? rnd(16, 26) : rnd(8, 14)) * sc;
    p.rot = rnd(0, TAU); p.vr = rnd(-9, 9);
    p.tilt = rnd(0, TAU); p.vt = rnd(6, 14);
    p.drag = p.kind === 2 ? 3.6 : p.kind === 1 ? 2.2 : 2.8;
    p.flut = p.kind === 1 ? 10 : rnd(20, 46);
    p.fill = col[0]; p.stroke = p.kind === 2 ? null : col[1];
    if (p.kind === 2 && p.fill === WHITE) p.fill = STONE;
    p.life = 0; p.max = rnd(0.95, 1.38); p.delay = Math.random() < 0.25 ? rnd(0, 0.07) : 0;
    ps.push(p);
  }
  /* group by color: fewer fillStyle switches */
  ps.sort((a, b) => (a.fill < b.fill ? -1 : a.fill > b.fill ? 1 : 0));

  return new Promise((resolve) => {
    let last = 0, raf = 0, done = false;
    const job = { stop: () => finish() };
    bursts.add(job);
    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      bursts.delete(job);
      give(ps);
      cv.remove();
      resolve();
    }
    function frame(now) {
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
      last = now;
      if (opts.stats) opts.stats.t0 = performance.now();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      let alive = 0;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (p.delay > 0) { p.delay -= dt; alive++; continue; }
        if (p.life >= p.max) continue;
        alive++;
        p.life += dt;
        const k = Math.exp(-p.drag * dt);
        p.vx *= k; p.vy = p.vy * k + 1500 * dt;
        /* terminal velocity: paper floats, it doesn't drop */
        if (p.vy > 420) p.vy = 420;
        p.tilt += p.vt * dt;
        p.x += (p.vx + Math.sin(p.tilt) * p.flut) * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        const t = p.life / p.max;
        const a = t < 0.06 ? t / 0.06 : t > 0.6 ? (1 - t) / 0.4 : 1;
        drawPiece(c, p, S.dpr, a);
      }
      c.globalAlpha = 1;
      if (opts.stats) (opts.stats.draw ||= []).push(performance.now() - opts.stats.t0);
      if (alive && !document.hidden) raf = requestAnimationFrame(frame);
      else finish();
    }
    raf = requestAnimationFrame(frame);
    setTimeout(finish, 2200); /* hard stop (hidden tab, throttled rAF) */
  });
}

/* ======================================================================
   rain
   ====================================================================== */
let R = null; /* the one running rain */

export function rain(canvas, opts = {}) {
  stopRain({ immediate: true });
  if (reduced() || !canvas || !canvas.getContext) return Promise.resolve();
  const c = canvas.getContext("2d");
  if (!c) return Promise.resolve();
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.pointerEvents = "none";

  const duration = Math.max(1500, opts.duration ?? 5000);
  const pal = palette(opts.palette, "dark");
  let S = sizeCanvas(canvas, c);
  if (S.W < 2 || S.H < 2) return Promise.resolve();

  const target = () => {
    const base = Math.round((S.W * S.H) / 12000 * (opts.density ?? 1));
    const cap = lowEnd() ? 48 : S.W < 600 ? 60 : 110;
    return Math.max(18, Math.min(cap, base));
  };
  let want = target();
  const ps = [];
  const spawn = (p, first) => {
    const z = Math.random(); /* depth: 0 far (small, slow, faint) .. 1 near */
    const s = 0.55 + z * 0.75, sc = S.W < 600 ? 0.9 : 1.1;
    const r = Math.random();
    p.kind = r < 0.08 ? 2 : r < 0.3 ? 1 : 0;
    const col = pick(pal);
    p.fill = col[0]; p.stroke = p.kind === 2 ? null : col[1];
    p.w = (p.kind === 2 ? rnd(1.3, 2) : rnd(5, 9)) * sc * s;
    p.h = (p.kind === 2 ? rnd(14, 22) : rnd(8, 14)) * sc * s;
    p.x = rnd(-10, S.W + 10);
    p.y = first ? -rnd(10, S.H * 0.9) : -rnd(14, 60);
    p.vy = (38 + z * 70) * (S.H > 900 ? 1.15 : 1);
    p.sw = rnd(0, TAU); p.sa = rnd(14, 34) * s; p.sv = rnd(0.7, 1.5);
    p.rot = rnd(0, TAU); p.vr = rnd(-1.6, 1.6);
    p.tilt = rnd(0, TAU); p.vt = rnd(1.4, 3.4);
    p.a = 0.45 + z * 0.5;
    p.dead = false;
    return p;
  };
  for (let i = 0; i < want; i++) ps.push(spawn(take(), true));

  return new Promise((resolve) => {
    const st = {
      raf: 0, last: 0, t: 0, fade: 1, fadeOut: 0, done: false, slow: 0, frames: 0,
      stop(immediate) {
        if (st.done) return;
        if (immediate) return st.end();
        st.fadeOut = st.fadeOut || 0.25; /* seconds */
        st.fadeLeft = st.fadeOut;
        st.kick();
      },
      end() {
        if (st.done) return;
        st.done = true;
        cancelAnimationFrame(st.raf);
        document.removeEventListener("visibilitychange", st.vis);
        removeEventListener("resize", st.rz);
        clearTimeout(st.rzT);
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, canvas.width, canvas.height);
        give(ps);
        if (R === st) R = null;
        resolve();
      },
      kick() { if (!st.raf && !st.done && !document.hidden) { st.last = 0; st.raf = requestAnimationFrame(frame); } },
      vis() { if (document.hidden) { cancelAnimationFrame(st.raf); st.raf = 0; } else st.kick(); },
      rz() {
        clearTimeout(st.rzT);
        st.rzT = setTimeout(() => {
          if (st.done) return;
          const oW = S.W;
          S = sizeCanvas(canvas, c);
          const q = S.W / (oW || S.W);
          for (let i = 0; i < ps.length; i++) ps[i].x *= q;
          want = Math.min(want, target());
        }, 150);
      },
    };
    R = st;
    document.addEventListener("visibilitychange", st.vis);
    addEventListener("resize", st.rz, { passive: true });

    const spawnUntil = (duration - 1200) / 1000; /* stop respawning, let the sky clear */
    const ramp = 0.6;

    function frame(now) {
      st.raf = 0;
      const raw = st.last ? (now - st.last) / 1000 : 1 / 60;
      const dt = Math.min(raw, 1 / 20);
      st.last = now;
      st.t += dt;
      /* adaptive: if frames keep running long (>22ms), shed a third of the pieces once or twice */
      if (st.last && raw > 0.022) st.slow++;
      if (++st.frames % 45 === 0) {
        if (st.slow > 20 && want > 18) want = Math.max(18, Math.round(want * 0.66));
        st.slow = 0;
      }
      if (opts.stats) opts.stats.t0 = performance.now();

      let g = Math.min(1, st.t / ramp); /* fade in */
      const endFade = (duration / 1000) - st.t; /* final 0.9s fade */
      if (endFade < 0.9) g *= Math.max(0, endFade / 0.9);
      if (st.fadeLeft !== undefined) { st.fadeLeft -= dt; g *= Math.max(0, st.fadeLeft / st.fadeOut); }

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      const respawn = st.t < spawnUntil;
      const W = S.W, H = S.H, dpr = S.dpr;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (p.dead) continue;
        p.sw += p.sv * dt;
        p.tilt += p.vt * dt;
        p.rot += p.vr * dt;
        p.y += p.vy * dt;
        const x = p.x + Math.sin(p.sw) * p.sa;
        if (p.y > H + 30) {
          if (respawn && i < want) spawn(p, false);
          else { p.dead = true; continue; }
        }
        alive++;
        if (p.y < -30) continue;
        let o = p.a * g;
        if (p.y > H - 90) o *= Math.max(0, (H + 30 - p.y) / 120); /* soft floor */
        const px = p.x; p.x = x; drawPiece(c, p, dpr, o); p.x = px;
      }
      c.globalAlpha = 1;
      if (opts.stats) (opts.stats.draw ||= []).push(performance.now() - opts.stats.t0);
      if (!alive || g <= 0 && st.t > ramp) return st.end();
      if (!document.hidden) st.raf = requestAnimationFrame(frame);
    }
    st.kick();
  });
}

export function stopRain(opts = {}) {
  if (!R) return Promise.resolve();
  const st = R;
  return new Promise((res) => {
    const check = () => (st.done ? res() : setTimeout(check, 50));
    st.stop(!!opts.immediate || reduced() || document.hidden);
    check();
  });
}

/* ======================================================================
   rings
   ====================================================================== */
export function ringsIn(el, opts = {}) {
  if (!el) return null;
  ensureCss();
  let layer = el.querySelector(":scope > .pfx-rings");
  if (layer) layer.remove();
  layer = document.createElement("div");
  layer.className = "pfx-rings";
  layer.setAttribute("aria-hidden", "true");
  if (opts.tilt != null) layer.style.setProperty("--pfx-tilt", `${opts.tilt}deg`);
  /* thick soft ring (scale + fade) and a thin ring that draws itself (svg stroke) */
  layer.innerHTML =
    '<i class="pfx-rings__thick"></i>' +
    '<svg class="pfx-rings__thin" viewBox="0 0 200 132" preserveAspectRatio="none">' +
    '<ellipse cx="100" cy="66" rx="99" ry="65" pathLength="1" vector-effect="non-scaling-stroke"/></svg>';
  try { if (getComputedStyle(el).position === "static") el.style.position = "relative"; } catch { /* ignore */ }
  el.prepend(layer);
  return layer;
}

export function ringsOut(el) {
  const layer = el && el.querySelector(":scope > .pfx-rings");
  if (!layer) return Promise.resolve();
  return new Promise((res) => {
    layer.classList.add("is-out");
    setTimeout(() => { layer.remove(); res(); }, reduced() ? 0 : 200);
  });
}

/* ======================================================================
   celebrate - the MALINVO popup confetti, ported 1:1 (same physics, counts and
   timing), in the MEYLI palette.
     celebrate(canvas, { rain, colors })   canvas: caller-owned full-screen canvas.
       colors: optional list of fills (or [fill, stroke]); default MEYLI palette.
       Two cannons from the lower corners + a round pop from the upper middle.
       rain:true (success step): a smaller volley, then an endless gentle rain
       (depth: far pieces small/slow/faint) until stopCelebrate(). The rain
       pauses while the tab is hidden and re-fits on resize.
     stopCelebrate()  clears the canvas and stops the loop.
   ====================================================================== */
/* ink, travertine, light stone, mint (2 tones), white; the light ones get a hairline */
const CEL_COLS = [[INK, null], [INK, null], ["#b8ad9c", null], ["#b8ad9c", null], [STONE_L, "rgba(29,29,31,.25)"],
  [MINT, "rgba(29,29,31,.28)"], [MINT, "rgba(29,29,31,.28)"], ["#a9e3a6", null], [WHITE, "rgba(184,173,156,.95)"]];
let CEL = null;

export function stopCelebrate() {
  const s = CEL;
  CEL = null;
  if (!s) return;
  cancelAnimationFrame(s.raf);
  clearTimeout(s.rzT);
  document.removeEventListener("visibilitychange", s.vis);
  removeEventListener("resize", s.rz);
  try { s.c.setTransform(1, 0, 0, 1, 0, 0); s.c.clearRect(0, 0, s.cv.width, s.cv.height); } catch { /* ignore */ }
}

export function celebrate(cv, opts = {}) {
  stopCelebrate();
  if (reduced() || !cv || !cv.getContext) return;
  const c = cv.getContext("2d");
  if (!c) return;
  let W = cv.clientWidth, H = cv.clientHeight, r = dprCap();
  if (!W || !H) return;
  const mode = !!opts.rain;
  cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0);
  let sc = Math.max(0.75, Math.min(W / 900, 1.35));
  const P = [], Rn = [];
  const s = { cv, c, raf: 0, rzT: 0, vis: null, rz: null };
  CEL = s;

  function draw(p, o) {
    c.save(); c.globalAlpha = o; c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.c;
    if (p.k === 1) {
      c.beginPath(); c.arc(0, 0, p.w * 0.5, 0, 6.3); c.fill();
      if (p.s) { c.strokeStyle = p.s; c.lineWidth = 0.8; c.stroke(); }
    } else if (p.k === 2) {
      c.strokeStyle = p.s ? "#b8ad9c" : p.c; c.lineWidth = p.ls || 2.4 * sc; c.lineCap = "round";
      c.beginPath(); c.moveTo(-p.h * 0.7, 0); c.quadraticCurveTo(0, Math.sin(p.tilt) * p.h * 0.9, p.h * 0.7, 0); c.stroke();
    } else {
      c.scale(1, Math.cos(p.tilt)); c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      if (p.s) { c.strokeStyle = p.s; c.lineWidth = 0.8; c.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h); }
    }
    c.restore();
  }
  const COLS = Array.isArray(opts.colors) ? opts.colors.map((x) => (Array.isArray(x) ? x : [x, null])) : CEL_COLS;
  function col(p) { const k = pick(COLS); p.c = k[0]; p.s = k[1]; return p; }
  /* rain piece: z 0 = far (small, slow, faint) .. 1 = near */
  function spawn(p, first) {
    const z = Math.random(), m = 0.6 + z * 0.85;
    p.z = z; p.w = (5 + Math.random() * 6) * sc * m; p.h = (8 + Math.random() * 9) * sc * m;
    p.x = Math.random() * W; p.y = first ? -20 - Math.random() * H * 0.8 : -20 - Math.random() * H * 0.3;
    p.vy = 1 + z * 1.6; p.sw = Math.random() * 6.3; p.sa = 0.22 + Math.random() * 0.4; p.sv = 0.01 + Math.random() * 0.02;
    p.rot = Math.random() * 6.3; p.vr = (Math.random() - 0.5) * 0.045; p.tilt = Math.random() * 6.3; p.vt = 0.018 + Math.random() * 0.035;
    p.k = Math.random() < 0.2 ? 1 : (Math.random() < 0.18 ? 2 : 0); p.a = 0.5 + z * 0.45; p.ls = (1.4 + z * 1.2) * sc;
    return col(p);
  }
  function gun(x, y, ang, spread, n, pow) {
    for (let i = 0; i < n; i++) {
      const a = ang + (Math.random() - 0.5) * spread, v = pow * (0.45 + Math.random() * 0.75);
      P.push(col({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: (6 + Math.random() * 7) * sc, h: (9 + Math.random() * 9) * sc,
        rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 0.36, tilt: Math.random() * 6.3, vt: 0.08 + Math.random() * 0.14,
        k: Math.random() < 0.22 ? 1 : (Math.random() < 0.2 ? 2 : 0), life: 0, max: 150 + Math.random() * 90 }));
    }
  }
  const small = W < 600;
  const n = mode ? (small ? 30 : 50) : (small ? 44 : 74), pw = (small ? 15 : 21) * Math.sqrt(H / 800);
  gun(-10, H * 0.74, -1.02, 0.75, n, pw); gun(W + 10, H * 0.74, -2.12, 0.75, n, pw);
  gun(W / 2, H * 0.34, -1.57, 6.28, mode ? (small ? 16 : 26) : (small ? 26 : 40), pw * 0.42);
  const rainN = () => (W < 600 ? 78 : 130);
  let t0 = 0, last = 0;
  if (mode) {
    for (let j = rainN(); j > 0; j--) Rn.push(spawn({}, true));
    t0 = performance.now();
    s.rz = () => {
      clearTimeout(s.rzT);
      s.rzT = setTimeout(() => {
        if (CEL !== s) return;
        const nW = cv.clientWidth, nH = cv.clientHeight;
        if (!nW || !nH) return;
        const q = nW / W; r = dprCap();
        for (let i = 0; i < Rn.length; i++) Rn[i].x *= q;
        for (let i = 0; i < P.length; i++) P[i].x *= q;
        W = nW; H = nH; sc = Math.max(0.75, Math.min(W / 900, 1.35));
        cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0);
        const t = rainN();
        while (Rn.length > t) Rn.pop();
        while (Rn.length < t) Rn.push(spawn({}, false));
      }, 160);
    };
    s.vis = () => {
      if (CEL !== s) return;
      if (document.hidden) { cancelAnimationFrame(s.raf); s.raf = 0; } else if (!s.raf) { last = 0; tick(); }
    };
    addEventListener("resize", s.rz, { passive: true });
    document.addEventListener("visibilitychange", s.vis);
  }
  function tick() {
    if (CEL !== s) return;
    const now = performance.now(), k = last ? Math.min((now - last) / 16.7, 3) : 1;
    last = now;
    c.clearRect(0, 0, W, H);
    let alive = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (p.life > p.max) continue;
      alive++;
      p.life += k; p.vx *= Math.pow(0.985, k); p.vy = p.vy * Math.pow(0.985, k) + 0.34 * k;
      p.x += (p.vx + Math.sin(p.tilt) * 0.9) * k; p.y += p.vy * k; p.rot += p.vr * k; p.tilt += p.vt * k;
      let o = p.life > p.max - 40 ? (p.max - p.life) / 40 : 1;
      if (o < 0) o = 0;
      draw(p, o);
      if (p.y > H + 40) p.life = p.max + 1;
    }
    if (mode) {
      const ramp = Math.min(1, (now - t0) / 1600);
      for (let i = 0; i < Rn.length; i++) {
        const p = Rn[i];
        p.sw += p.sv * k; p.x += Math.sin(p.sw) * p.sa * k; p.y += p.vy * k; p.rot += p.vr * k; p.tilt += p.vt * k;
        if (p.y > H + 30) { spawn(p, false); continue; }
        if (p.x < -30) p.x = W + 30; else if (p.x > W + 30) p.x = -30;
        if (p.y < -20) continue;
        let o = p.a * ramp;
        if (p.y > H - 80) o *= Math.max(0, (H + 30 - p.y) / 110);
        draw(p, o);
      }
    }
    if (alive || mode) s.raf = (mode && document.hidden) ? 0 : requestAnimationFrame(tick);
    else { c.clearRect(0, 0, W, H); if (CEL === s) CEL = null; }
  }
  tick();
}

/* stop everything (e.g. on dialog close) */
export function stopAll() {
  stopCelebrate();
  bursts.forEach((b) => b.stop());
  return stopRain({ immediate: true });
}
