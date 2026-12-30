/** The visitor's cookie choice, kept per domain. Nothing optional runs until analytics is true.
 * Raise VERSION when a new optional tool is added, so everyone is asked again. */
const KEY = "gpt_cookie_choice";
const VERSION = 1;
const CHANGED = "gpt:consent";
export const OPEN_COOKIE_SETTINGS = "gpt:cookie-settings";

export type Consent = { version: number; analytics: boolean; advertising: boolean };

let blockedStorageChoice: Consent | null = null;

export function readConsent(): Consent | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (value?.version === VERSION && typeof value.analytics === "boolean" && typeof value.advertising === "boolean") return value;
  } catch { /* Storage can be blocked or edited: ask again. */ }
  return blockedStorageChoice;
}

export function saveConsent(choice: { analytics: boolean; advertising: boolean }) {
  const value = { version: VERSION, ...choice };
  blockedStorageChoice = null;
  try { localStorage.setItem(KEY, JSON.stringify(value)); } catch { blockedStorageChoice = value; }
  window.dispatchEvent(new Event(CHANGED));
}

export const analyticsConsented = () => typeof window !== "undefined" && readConsent()?.analytics === true;

export function onConsentChange(listener: () => void) {
  // "storage" fires in the other open tabs, so withdrawing in one stops them all.
  const other = (event: StorageEvent) => { if (event.key === KEY || event.key === null) listener(); };
  window.addEventListener(CHANGED, listener);
  window.addEventListener("storage", other);
  return () => { window.removeEventListener(CHANGED, listener); window.removeEventListener("storage", other); };
}
