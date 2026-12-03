/* ==========================================================================
   slider.js - scroll-snap slider, RTL aware. Owned by: foundation agent.

   Markup (class names styled in base.css; data-attrs are what JS looks for):
   <div class="slider" data-slider>
     <div class="slider__track" data-slider-track>  <article>…</article> …  </div>
     <div class="slider__controls">
       <div class="slider__dots" data-slider-dots></div>
       <div class="slider__arrows">
         <button class="icon-btn icon-btn--outline" data-slider-prev></button>
         <button class="icon-btn icon-btn--outline" data-slider-next></button>
       </div>
     </div>
   </div>
   Slide width: set --slide-w on .slider (e.g. 80%, 340px, calc((100% - 3*16px)/4)).
   Arrow buttons left empty get chevron icons + Hebrew labels automatically.

   const s = initSlider(root, {
     track, prev, next, dots   // selectors or elements (defaults: data-attrs above)
     loop: false,              // next at end goes back to start
     autoplay: 0,              // ms; pauses on hover/focus/hidden tab; off with reduced motion
     label: "גלריה",           // aria-label for the region
     drag: true,               // mouse drag (touch uses native scroll)
     onChange: (index) => {}
   });
   s.next(); s.prev(); s.goTo(i); s.index; s.destroy();
   Fires "slider:change" on root with { detail: { index, count } }.
   ========================================================================== */

const CHEV_START = '<svg class="icon i-dir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 6.5-5.5 5.5 5.5 5.5"/></svg>';
const CHEV_END = '<svg class="icon i-dir" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 6.5 5.5 5.5-5.5 5.5"/></svg>';

const pick = (root, v, fallback) =>
  v instanceof Element ? v : root.querySelector(v || fallback);

export function initSlider(root, opts = {}) {
  if (!root) return null;
  if (root.__slider) return root.__slider;
  const o = { loop: false, autoplay: 0, drag: true, label: "", ...opts };
  const track = pick(root, o.track, "[data-slider-track], .slider__track");
  if (!track) return null;
  const prevBtn = pick(root, o.prev, "[data-slider-prev]");
  const nextBtn = pick(root, o.next, "[data-slider-next]");
  const dotsEl = pick(root, o.dots, "[data-slider-dots]");
  const isRTL = () => getComputedStyle(track).direction === "rtl";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const behavior = () => (reduced.matches ? "auto" : "smooth");
  const slides = () => Array.from(track.children).filter((el) => el.nodeType === 1 && !el.hidden);

  /* ---------- a11y ---------- */
  root.setAttribute("role", root.getAttribute("role") || "region");
  root.setAttribute("aria-roledescription", "קרוסלה");
  if (o.label && !root.hasAttribute("aria-label")) root.setAttribute("aria-label", o.label);
  if (!track.hasAttribute("tabindex")) track.tabIndex = 0;
  const labelSlides = () => {
    const list = slides();
    list.forEach((s, i) => {
      s.setAttribute("role", s.getAttribute("role") || "group");
      s.setAttribute("aria-roledescription", "שקופית");
      if (!s.hasAttribute("aria-label") || s.dataset.autoLabel) {
        s.setAttribute("aria-label", `${i + 1} מתוך ${list.length}`);
        s.dataset.autoLabel = "1";
      }
    });
  };
  if (prevBtn) {
    if (!prevBtn.innerHTML.trim()) prevBtn.innerHTML = CHEV_START;
    if (!prevBtn.hasAttribute("aria-label")) prevBtn.setAttribute("aria-label", "הקודם");
    prevBtn.type = "button";
  }
  if (nextBtn) {
    if (!nextBtn.innerHTML.trim()) nextBtn.innerHTML = CHEV_END;
    if (!nextBtn.hasAttribute("aria-label")) nextBtn.setAttribute("aria-label", "הבא");
    nextBtn.type = "button";
  }

  /* ---------- geometry (logical, works in RTL negative-scrollLeft model) ---------- */
  const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const pos = () => Math.abs(track.scrollLeft); // distance from inline start
  const padStart = () => {
    const cs = getComputedStyle(track);
    return parseFloat(cs.scrollPaddingInlineStart) || 0;
  };
  // distance (px, logical) from the track's snap line to the slide's start edge
  const offsetOf = (slide) => {
    const tr = track.getBoundingClientRect();
    const sr = slide.getBoundingClientRect();
    const rtl = isRTL();
    const delta = rtl ? tr.right - sr.right : sr.left - tr.left;
    return delta - padStart();
  };
  const logicalTarget = (slide) => Math.min(maxScroll(), Math.max(0, pos() + offsetOf(slide)));
  const scrollToLogical = (x, b = behavior()) => {
    track.scrollTo({ left: isRTL() ? -x : x, behavior: b });
  };

  // reachable "stops": slides whose snap target is distinct and within maxScroll
  const stops = () => {
    const list = slides();
    const max = maxScroll();
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const t = Math.min(max, Math.max(0, pos() + offsetOf(list[i])));
      if (!out.length || t - out[out.length - 1].t > 4) out.push({ i, t });
      if (t >= max - 1) break;
    }
    return out;
  };

  let index = 0;
  const currentStop = () => {
    const st = stops();
    const p = pos();
    if (p >= maxScroll() - 2) return st.length - 1;
    let best = 0, dist = Infinity;
    st.forEach((s, k) => { const d = Math.abs(s.t - p); if (d < dist) { dist = d; best = k; } });
    return best;
  };

  const goTo = (k, b) => {
    const st = stops();
    if (!st.length) return;
    let n = k;
    if (o.loop) n = ((k % st.length) + st.length) % st.length;
    else n = Math.max(0, Math.min(st.length - 1, k));
    scrollToLogical(st[n].t, b);
  };
  const next = () => {
    const st = stops();
    const k = currentStop();
    if (k >= st.length - 1 && o.loop) goTo(0); else goTo(k + 1);
  };
  const prev = () => {
    const st = stops();
    const k = currentStop();
    if (k <= 0 && o.loop) goTo(st.length - 1); else goTo(k - 1);
  };

  /* ---------- dots ---------- */
  let dots = [];
  const buildDots = () => {
    if (!dotsEl) return;
    const n = stops().length;
    if (dots.length === n) return;
    dotsEl.innerHTML = "";
    dotsEl.hidden = n <= 1;
    dots = Array.from({ length: n }, (_, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "slider__dot";
      b.setAttribute("aria-label", `מעבר לשקופית ${k + 1}`);
      b.addEventListener("click", () => goTo(k));
      dotsEl.append(b);
      return b;
    });
  };

  const update = () => {
    const k = currentStop();
    const p = pos();
    const atStart = p <= 2;
    const atEnd = p >= maxScroll() - 2;
    if (prevBtn) prevBtn.disabled = !o.loop && atStart;
    if (nextBtn) nextBtn.disabled = !o.loop && atEnd;
    const noScroll = maxScroll() <= 2;
    root.classList.toggle("is-static", noScroll);
    dots.forEach((d, i) => d.setAttribute("aria-current", i === k ? "true" : "false"));
    if (k !== index) {
      index = k;
      o.onChange?.(k);
      root.dispatchEvent(new CustomEvent("slider:change", { detail: { index: k, count: dots.length || stops().length } }));
    }
  };

  let raf = 0;
  const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
  track.addEventListener("scroll", onScroll, { passive: true });
  prevBtn?.addEventListener("click", () => { prev(); restartAutoplay(); });
  nextBtn?.addEventListener("click", () => { next(); restartAutoplay(); });

  /* ---------- keyboard ---------- */
  const onKey = (e) => {
    if (e.target.closest("input, textarea, select")) return;
    const rtl = isRTL();
    if (e.key === "ArrowRight") { e.preventDefault(); rtl ? prev() : next(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); rtl ? next() : prev(); }
    else if (e.key === "Home" && e.target === track) { e.preventDefault(); goTo(0); }
    else if (e.key === "End" && e.target === track) { e.preventDefault(); goTo(stops().length - 1); }
  };
  track.addEventListener("keydown", onKey);

  /* ---------- mouse drag ---------- */
  let drag = null, suppressClick = false;
  const onDown = (e) => {
    if (!o.drag || e.pointerType !== "mouse" || e.button !== 0) return;
    drag = { x: e.clientX, start: track.scrollLeft, moved: 0, lastX: e.clientX, lastT: performance.now(), v: 0 };
  };
  const onMove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    if (drag.moved > 5 && !track.classList.contains("is-dragging")) {
      track.classList.add("is-dragging");
      try { track.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    }
    if (track.classList.contains("is-dragging")) {
      const now = performance.now();
      drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);
      drag.lastX = e.clientX; drag.lastT = now;
      track.scrollLeft = drag.start - dx;
    }
  };
  const onUp = () => {
    if (!drag) return;
    const wasDragging = track.classList.contains("is-dragging");
    const v = drag.v;
    drag = null;
    if (!wasDragging) return;
    suppressClick = true;
    track.classList.remove("is-dragging");
    // flick: physical velocity -> logical direction
    const logicalV = isRTL() ? v : -v; // >0 means toward the end
    const p = pos();
    const st = stops();
    let k = currentStop();
    if (Math.abs(logicalV) > 0.3) {
      if (logicalV > 0) { k = st.findIndex((x) => x.t > p + 2); if (k < 0) k = st.length - 1; }
      else { k = 0; st.forEach((x, i) => { if (x.t < p - 2) k = i; }); }
    }
    goTo(k);
    setTimeout(() => { suppressClick = false; }, 0);
  };
  track.addEventListener("pointerdown", onDown);
  track.addEventListener("pointermove", onMove);
  track.addEventListener("pointerup", onUp);
  track.addEventListener("pointercancel", onUp);
  track.addEventListener("lostpointercapture", onUp);
  track.addEventListener("click", (e) => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } }, true);
  track.addEventListener("dragstart", (e) => e.preventDefault());

  /* ---------- autoplay ---------- */
  let timer = 0, hover = false, focus = false;
  const canPlay = () => o.autoplay > 0 && !reduced.matches && !hover && !focus && !document.hidden;
  function restartAutoplay() {
    clearInterval(timer);
    if (canPlay()) timer = setInterval(() => {
      const st = stops();
      if (currentStop() >= st.length - 1) goTo(0); else next();
    }, o.autoplay);
  }
  if (o.autoplay > 0) {
    root.addEventListener("pointerenter", () => { hover = true; restartAutoplay(); });
    root.addEventListener("pointerleave", () => { hover = false; restartAutoplay(); });
    root.addEventListener("focusin", () => { focus = true; restartAutoplay(); });
    root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) { focus = false; restartAutoplay(); } });
    document.addEventListener("visibilitychange", restartAutoplay);
    reduced.addEventListener?.("change", restartAutoplay);
  }

  /* ---------- resize ---------- */
  const refresh = () => { labelSlides(); buildDots(); update(); };
  const ro = new ResizeObserver(() => { buildDots(); update(); });
  ro.observe(track);
  refresh();
  restartAutoplay();

  const api = {
    next, prev, goTo,
    get index() { return currentStop(); },
    get count() { return stops().length; },
    refresh: () => { dots = []; refresh(); },
    destroy() {
      clearInterval(timer); ro.disconnect();
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("keydown", onKey);
      track.removeEventListener("pointerdown", onDown);
      track.removeEventListener("pointermove", onMove);
      track.removeEventListener("pointerup", onUp);
      delete root.__slider;
    },
  };
  root.__slider = api;
  return api;
}

/** Auto-init every [data-slider] not yet initialised (options via data-autoplay, data-loop). */
export function initAllSliders(scope = document) {
  return Array.from(scope.querySelectorAll("[data-slider]")).map((el) =>
    initSlider(el, { autoplay: Number(el.dataset.autoplay) || 0, loop: el.hasAttribute("data-loop"), label: el.dataset.label || "" })
  );
}

export default initSlider;
