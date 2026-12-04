/* ==========================================================================
   Home page behaviour. Owned by: home agent.
   - "Coming soon" notify forms: real Shopify customer signups (notify.js), never a fake thanks.
   - Customer reviews (reviews.js).
   ========================================================================== */
import { renderReviews } from './reviews.js';
import { mountNotify } from './notify.js';

mountNotify();
renderReviews(document.querySelector('[data-reviews]'));
