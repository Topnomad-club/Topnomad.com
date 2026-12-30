/** Once per session, seven days after a dismissal, never again after signing up. */
const KEY = "gpt_newsletter";
const COOLDOWN = 7 * 24 * 60 * 60 * 1000;

export function newsletterPopupDue(now = Date.now()): boolean {
  try {
    if (sessionStorage.getItem(KEY)) return false;
    const saved = localStorage.getItem(KEY);
    return !saved || (saved !== "subscribed" && now - Number(saved) >= COOLDOWN);
  } catch { return false; } // Without storage we could not stop it repeating.
}

export function isSubscribed(): boolean {
  try { return localStorage.getItem(KEY) === "subscribed"; } catch { return false; }
}

export function rememberNewsletter(event: "shown" | "dismissed" | "subscribed", now = Date.now()) {
  try {
    sessionStorage.setItem(KEY, "1");
    if (event === "subscribed") localStorage.setItem(KEY, event);
    else if (event === "dismissed" && localStorage.getItem(KEY) !== "subscribed") localStorage.setItem(KEY, String(now));
  } catch { /* The popup stays off when storage is blocked. */ }
}
