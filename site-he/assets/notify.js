/* ==========================================================================
   "עדכנו אותי" on coming-soon products (home teasers + the PDP "בקרוב" state).
   A real signup, never a fake thanks (Hallmark gate 70, docs/design/06-hallmark-audit.md #1).

   Each form is a plain Shopify customer form, so it also works with scripting off:
     <form data-notify-form="rain" action="/contact" method="post"> form_type=customer,
     contact[email], contact[tags]=notify-<slug>, contact[accepts_marketing]=true only when
     the visitor ticks the consent box.
   With scripting on it posts in the background (same pattern as popup.js subscribe()):
     2xx + customer_posted=true -> the thanks line replaces the form;
     Shopify's /challenge page (hCaptcha) -> the same form is posted natively in this tab, and on
       the way back (?customer_posted=true) the thanks line shows on that form;
     anything else -> an inline error, the form stays.
   It does not mark the visitor as subscribed for the welcome popup (that is a different offer).
   Static preview (no window.Shopify): nothing is sent and no thanks is shown.
   ========================================================================== */
import { isShopify } from "./layout-util.js";

const POST_KEY = "meyli_notify_post"; // slug of a native post on its way (captcha)
const ss = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } },
  del(k) { try { sessionStorage.removeItem(k); } catch { /* private mode */ } },
};
const root = () => ((window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || "/").replace(/\/?$/, "/");
const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || "").trim());

const MSG = {
  invalid: "נראה שיש טעות בכתובת. אפשר לבדוק שוב?",
  error: "משהו השתבש ולא נרשמתם. אפשר לנסות שוב?",
  local: "ההרשמה פועלת רק בחנות עצמה.",
  thanks: "תודה, נעדכן אתכם במייל כשהמוצר יגיע.",
};

/** The fields Shopify's customer form expects, read from the form itself. */
function fields(form) {
  const email = form.elements["contact[email]"].value.trim();
  const f = [["form_type", "customer"], ["utf8", "✓"], ["contact[email]", email], ["contact[tags]", form.elements["contact[tags]"].value]];
  if (form.elements["contact[accepts_marketing]"]?.checked) f.push(["contact[accepts_marketing]", "true"]);
  return f;
}

/** post(form) -> "ok" | "challenge" | "error" | "local" */
async function post(form) {
  if (!isShopify()) return "local";
  try {
    const res = await fetch(root() + "contact", {
      method: "POST", body: new URLSearchParams(fields(form)), credentials: "same-origin", redirect: "follow",
      headers: { Accept: "text/html" },
    });
    const url = res.url || "";
    if (/\/challenge\b/.test(url)) return "challenge";
    if (!res.ok) return "error";
    if (/customer_posted=true/.test(url)) return "ok";
    const html = await res.text();
    if (/customer_posted=true/.test(html) && !/class="[^"]*errors/.test(html)) return "ok";
    return /\/challenge|h-captcha|hcaptcha/i.test(html) ? "challenge" : "error";
  } catch {
    return "error";
  }
}

function thank(form) {
  const p = document.createElement("p");
  p.className = "notify__done";
  p.setAttribute("role", "status");
  p.tabIndex = -1;
  p.textContent = MSG.thanks;
  form.replaceWith(p);
  p.focus({ preventScroll: true });
}

function wire(form) {
  if (form.dataset.notifyReady) return;
  form.dataset.notifyReady = "1";
  const email = form.elements["contact[email]"];
  const btn = form.querySelector('[type="submit"]');
  const msg = form.querySelector("[data-notify-msg]");
  const setMsg = (t) => { if (msg) { msg.textContent = t; msg.hidden = !t; } };

  email.addEventListener("input", () => {
    if (email.getAttribute("aria-invalid") === "true") { email.removeAttribute("aria-invalid"); setMsg(""); }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (btn.getAttribute("aria-busy") === "true") return;
    if (!validEmail(email.value)) {
      email.setAttribute("aria-invalid", "true"); setMsg(MSG.invalid); email.focus(); return;
    }
    setMsg("");
    btn.setAttribute("aria-busy", "true");
    btn.disabled = true;
    const status = await post(form);
    btn.removeAttribute("aria-busy");
    btn.disabled = false;
    if (status === "ok") { thank(form); return; }
    if (status === "challenge") {
      // Shopify's captcha page, then back here with ?customer_posted=true (the thanks shows then)
      ss.set(POST_KEY, form.dataset.notifyForm || "1");
      HTMLFormElement.prototype.submit.call(form);
      return;
    }
    setMsg(status === "local" ? MSG.local : MSG.error);
  });
}

/** mountNotify(scope) wires every [data-notify-form] inside scope (default: the document). */
export function mountNotify(scope = document) {
  scope.querySelectorAll("[data-notify-form]").forEach(wire);
  // back from a native post (captcha): thank on the form that was sent
  const slug = ss.get(POST_KEY);
  if (slug && /[?&]customer_posted=true/.test(location.search)) {
    const form = scope.querySelector(`[data-notify-form="${CSS.escape(slug)}"]`);
    if (form) {
      ss.del(POST_KEY);
      try { history.replaceState(null, "", location.pathname + location.search.replace(/([?&])customer_posted=true&?/, "$1").replace(/[?&]$/, "") + location.hash); } catch { /* ignore */ }
      thank(form);
    }
  }
}

/** notifyFormHtml(slug, name) -> the form markup (for JS-built "בקרוב" states). */
export function notifyFormHtml(slug, name = "") {
  const id = `notify-${slug}`;
  return `<form class="notify" action="/contact" method="post" accept-charset="UTF-8" data-notify-form="${slug}" novalidate>
    <input type="hidden" name="form_type" value="customer"><input type="hidden" name="utf8" value="✓">
    <input type="hidden" name="contact[tags]" value="notify-${slug}">
    <div class="notify__row">
      <label class="visually-hidden" for="${id}-email">המייל שלכם${name ? `, לעדכון על ${name}` : ""}</label>
      <input class="notify__in" id="${id}-email" name="contact[email]" type="email" dir="ltr" inputmode="email" autocomplete="email" placeholder="המייל שלכם" required aria-describedby="${id}-msg">
      <button class="notify__btn" type="submit">עדכנו אותי</button>
    </div>
    <label class="notify__consent"><input type="checkbox" name="contact[accepts_marketing]" value="true"><span>אפשר לשלוח לי גם עדכונים והטבות במייל</span></label>
    <p class="notify__msg" id="${id}-msg" role="alert" data-notify-msg hidden></p>
  </form>`;
}
