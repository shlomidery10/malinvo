/* ==========================================================================
   MEYLI customer reviews: the only file to edit when adding a review.
   One line per review, in display order. Only reviews with a photo or a video are shown.
     name:   customer name (required), e.g. "דנה ל׳"
     text:   the line under the photo (optional)
     photo:  image URL. From Shopify: Content > Files > copy link (https://cdn.shopify.com/...)
     video:  video URL (vertical 9:16), optional
     poster: still image shown before the video plays (use with video)
     rating: 1-5, optional (default 5)
     city:   optional
     topic:  optional tab the review answers (Moldavsky "objection tabs"), e.g. "התקנה".
             Tabs appear above the photos once two or more topics are in use.
   Example:
     { name: "דנה ל׳", text: "התקנתי לבד תוך דקה", photo: "https://cdn.shopify.com/s/files/.../dana.jpg", topic: "התקנה" },
   ========================================================================== */
export const REVIEWS = [
  { name: "תמר א׳", text: "התקנתי לבד בלי שום בעיה. באמת עניין של דקה.", photo: "assets/img/review-photo-tamar.webp", topic: "התקנה" },
  { name: "מאיה ר׳", text: "החלפתי עכשיו פילטר בפעם הראשונה אחרי שלושה חודשים. ממש פשוט, לא צריך להחליף את כל הראש שזה נחמד.", photo: "assets/img/review-photo-maya.webp", topic: "החלפת פילטר" },
  { name: "מיכל א׳", text: "נראה אפילו יותר טוב מבתמונות. השחור ממש יפה באמבטיה שלנו", photo: "assets/img/review-photo-michal.webp", topic: "עיצוב" },
  { name: "יעל י'", text: "ליאנה ולצוות מיילי, תודה רבה! כיף לראות אנשים שבאמת אכפת להם מהמוצר שהם מוכרים. מאחלת לכם המון הצלחה ❤️", photo: "assets/img/review-photo-yael.webp", topic: "שירות" },
  { name: "נועה ל׳", photo: "assets/img/review-photo-noa.webp" },
  { name: "אור ב׳", photo: "assets/img/review-photo-or.webp" },
  { name: "רועי ב׳", photo: "assets/img/review-photo-roi.webp" },
];
