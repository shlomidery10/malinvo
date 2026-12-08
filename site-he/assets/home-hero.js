/* Home page: the reviews carousel and the hero that opens on a tap. Loaded by index.html. */
import { renderReviews } from "./reviews.js";
renderReviews(document.querySelector("[data-reviews]"), { head: false });

/* Hero: the photo eases out a little by itself (the filter peeks in), a tap opens it all the way
   and then goes to the product page. Without JS, or with reduced motion, it is a plain link. */
const open = document.querySelector("[data-open]");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let leaving = false;
if (!calm) setTimeout(() => { if (!leaving) open.classList.add("is-teased"); }, 900);
open.addEventListener("click", (e) => {
  if (calm || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (leaving) return;
  leaving = true;
  open.classList.add("is-open");
  setTimeout(() => { location.href = open.href; }, 560);
});
/* back from the product page (page restored from memory): start closed again */
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  leaving = false;
  open.classList.remove("is-open");
});
  
