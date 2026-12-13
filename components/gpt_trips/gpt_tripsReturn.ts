export type TripReturn = { href: string; y: number; width: number; height: number; selector?: string; viewportY?: number; galleryPath?: string; campaignPath?: string };
const CATALOGUE_KEY = "gpt-trip-catalogue-return";
const GALLERY_KEY = "gpt-trip-gallery-return";
const CAMPAIGN_KEY = "gpt-trip-campaign-origin:";
const PLAN_KEY = "gpt-plan-origin";
const memory = new Map<string, TripReturn>();

function read(key: string): TripReturn | null {
  let value: TripReturn | undefined;
  try { value = JSON.parse(window.sessionStorage.getItem(key) ?? "null") ?? undefined; } catch { /* Optional storage. */ }
  value ??= memory.get(key);
  if (!value || !/^\/(?:(?:campaigns|services)(?:[/?#]|$)|plan(?:[?#]|$)|[?#]|$)/.test(value.href) || !Number.isFinite(value.y) || value.y < 0 || !Number.isFinite(value.width) || value.width <= 0 || !Number.isFinite(value.height) || value.height <= 0) return null;
  if (value.selector && !/^#[a-zA-Z][\w-]*$/.test(value.selector)) return null;
  return value;
}

function save(key: string, selector?: string, galleryPath?: string, campaignPath?: string) {
  const target = selector ? document.querySelector<HTMLElement>(selector) : null;
  const snapshot: TripReturn = {
    href: window.location.pathname + window.location.search + window.location.hash,
    y: window.scrollY, width: window.innerWidth, height: window.innerHeight,
    ...(target && selector ? { selector, viewportY: target.getBoundingClientRect().top } : {}),
    ...(galleryPath ? { galleryPath } : {}),
    ...(campaignPath ? { campaignPath } : {}),
  };
  memory.set(key, snapshot);
  try { window.sessionStorage.setItem(key, JSON.stringify(snapshot)); } catch { /* In-memory fallback. */ }
}

export const saveTripsReturn = (selector?: string) => save(CATALOGUE_KEY, selector);
export const saveGalleryReturn = (selector?: string, galleryPath?: string) => save(GALLERY_KEY, selector, galleryPath);
export const readTripsReturn = () => read(CATALOGUE_KEY);
export const readGalleryReturn = () => read(GALLERY_KEY);
export const savePlanReturn = (selector?: string) => save(PLAN_KEY, selector);
export const readPlanReturn = () => read(PLAN_KEY);
export function clearPlanReturn() { memory.delete(PLAN_KEY); try { window.sessionStorage.removeItem(PLAN_KEY); } catch { /* Optional. */ } }
export function saveCampaignReturn(campaignPath: string, selector?: string) {
  if (!/^\/campaigns\/[^/?#]+$/.test(campaignPath)) return;
  // Returning from a campaign's own gallery must not replace its original entry page.
  if (window.location.pathname === `${campaignPath}/gallery`) return;
  save(CAMPAIGN_KEY + campaignPath, selector, undefined, campaignPath);
}
export function readCampaignReturn(campaignPath: string) {
  const snapshot = read(CAMPAIGN_KEY + campaignPath);
  return snapshot?.campaignPath === campaignPath && snapshot.href.split(/[?#]/)[0] !== campaignPath ? snapshot : null;
}
export function clearTripsReturn() { memory.delete(CATALOGUE_KEY); try { window.sessionStorage.removeItem(CATALOGUE_KEY); } catch { /* Optional. */ } }
export function clearGalleryReturn() { memory.delete(GALLERY_KEY); try { window.sessionStorage.removeItem(GALLERY_KEY); } catch { /* Optional. */ } }
export function tripsDestination(href: string) {
  if (href === "/campaigns/singapore-thailand-december-2026") return "/campaigns/thailand-malaysia-singapore";
  if (href === "/campaigns/singapore-thailand-december-2026/gallery") return "/campaigns/thailand-malaysia-singapore/gallery";
  return href === "/campaigns" ? readTripsReturn()?.href ?? href : href;
}
