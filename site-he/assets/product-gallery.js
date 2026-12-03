/* PDP gallery — square scroll-snap slider, dots inside a pill, round arrows below.
   RTL aware. Owned by: product agent. */

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const VIEWS = ['מבט מלא', 'מבט מהצד', 'הידית והפילטר', 'הזרם במקלחת', 'ההתקנה', 'תכולת האריזה', 'פרט עיצוב', 'במקלחת'];

export function initGallery(root) {
  if (!root) return null;
  const track = root.querySelector('[data-gallery-track]');
  const dotsWrap = root.querySelector('[data-gallery-dots]');
  const prev = root.querySelector('[data-gallery-prev]');
  const next = root.querySelector('[data-gallery-next]');
  let slides = [];
  let dots = [];
  let current = 0;
  let io = null;

  const isRtl = () => getComputedStyle(track).direction === 'rtl';

  function build(device, colorName) {
    track.innerHTML = VIEWS.map((v, i) => `
      <div class="pdp-gallery__slide" role="group" aria-roledescription="שקופית" aria-label="${i + 1} מתוך ${VIEWS.length}">
        <div class="ph" style="--ar: 1/1" role="img" aria-label="${device}${colorName ? ` ${colorName}` : ''} - ${v}"><span>תמונה: ${device}${colorName ? ` · ${colorName}` : ''} - ${v}</span></div>
      </div>`).join('');
    dotsWrap.innerHTML = VIEWS.map((v, i) => `<button type="button" class="pdp-dot" role="tab" aria-label="תמונה ${i + 1}: ${v}"></button>`).join('');
    slides = [...track.children];
    dots = [...dotsWrap.children];
    dots.forEach((d, n) => d.addEventListener('click', () => goTo(n)));
    io?.disconnect();
    io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(slides.indexOf(e.target)); });
    }, { root: track, threshold: 0.6 });
    slides.forEach((s) => io.observe(s));
    track.scrollLeft = 0;
    setActive(0);
  }

  // Align the slide's start edge with the track's start edge.
  function goTo(i) {
    const idx = Math.max(0, Math.min(slides.length - 1, i));
    const s = slides[idx].getBoundingClientRect();
    const t = track.getBoundingClientRect();
    track.scrollBy({ left: isRtl() ? s.right - t.right : s.left - t.left, behavior: reduceMotion() ? 'auto' : 'smooth' });
    setActive(idx);
  }

  function setActive(idx) {
    if (idx < 0) return;
    current = idx;
    dots.forEach((d, n) => { d.classList.toggle('is-active', n === idx); d.setAttribute('aria-selected', n === idx ? 'true' : 'false'); });
    prev.disabled = idx === 0;
    next.disabled = idx === slides.length - 1;
  }

  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));
  track.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: isRtl() ? 1 : -1, ArrowRight: isRtl() ? -1 : 1 }[e.key];
    if (step) { e.preventDefault(); goTo(current + step); }
    if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    if (e.key === 'End') { e.preventDefault(); goTo(slides.length - 1); }
  });

  return { build, goTo, setTone(color) { root.dataset.color = color; } };
}
