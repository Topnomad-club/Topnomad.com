import { readCampaignSession, writeCampaignSession } from "./gpt_campaignInteraction";

export type HomeReturn = { y: number; width: number; height: number; selector?: string; viewportY?: number };
const KEYS = ["gpt-home-scroll-y", "gpt-home-focus-selector", "gpt-home-focus-viewport-y", "gpt-home-viewport"];
export const PAGE_FONT_WAIT_MS = 250;
export const HOME_RETURN_WAIT_MS = 1800;

/** Font swapping is preferable to an indefinitely opaque route cover. */
export function waitForPageFonts(fonts: { status: string; ready: Promise<unknown> }) {
  if (fonts.status === "loaded") return Promise.resolve();
  return new Promise<void>((resolve) => {
    const finish = () => { clearTimeout(timer); resolve(); };
    const timer = setTimeout(finish, PAGE_FONT_WAIT_MS);
    void fonts.ready.then(finish, finish);
  });
}

export function clearHomeReturn() {
  for (const key of KEYS) {
    try { window.sessionStorage.removeItem(key); } catch { /* Optional persistence. */ }
  }
}

export function saveHomeReturn(selector?: string): HomeReturn {
  const target = selector ? document.querySelector<HTMLElement>(selector) : null;
  const snapshot: HomeReturn = {
    y: window.scrollY, width: window.innerWidth, height: window.innerHeight,
    ...(target && selector ? { selector, viewportY: target.getBoundingClientRect().top } : {}),
  };
  // Never inherit a footer/gallery focus target from a previous departure.
  clearHomeReturn();
  writeCampaignSession(KEYS[0], String(snapshot.y));
  writeCampaignSession(KEYS[3], JSON.stringify({ width: snapshot.width, height: snapshot.height }));
  if (snapshot.selector) {
    writeCampaignSession(KEYS[1], snapshot.selector);
    writeCampaignSession(KEYS[2], String(snapshot.viewportY));
  }
  return snapshot;
}

export function readHomeReturn(): HomeReturn | null {
  const value = readCampaignSession(KEYS[0]);
  if (value === null || !Number.isFinite(Number(value)) || Number(value) < 0) return null;
  let viewport: { width?: number; height?: number } = {};
  try { viewport = JSON.parse(readCampaignSession(KEYS[3]) ?? "{}") ?? {}; } catch { /* Older snapshot. */ }
  const selector = readCampaignSession(KEYS[1]);
  const viewportY = readCampaignSession(KEYS[2]);
  return {
    y: Number(value), width: viewport.width ?? window.innerWidth, height: viewport.height ?? window.innerHeight,
    ...(selector ? { selector } : {}),
    ...(viewportY !== null && Number.isFinite(Number(viewportY)) ? { viewportY: Number(viewportY) } : {}),
  };
}

export function homeReturnTop(snapshot: HomeReturn, viewport: { width: number; height: number }, anchorTop?: number) {
  // A pinned/fixed button's document rect is not its original reading position.
  // In an unchanged viewport, the saved absolute scroll always takes precedence.
  if (snapshot.width === viewport.width && snapshot.height === viewport.height) return snapshot.y;
  return anchorTop !== undefined && snapshot.viewportY !== undefined
    ? Math.max(0, anchorTop - snapshot.viewportY * viewport.height / snapshot.height)
    : snapshot.y;
}

export function homeLayoutReady(reduced: boolean, returnY = Infinity) {
  // Pins and photographs below the first screen cannot move a hero return.
  // Deeper returns still wait for every owner that can affect saved geometry.
  if (returnY <= window.innerHeight) return true;
  if (document.fonts.status !== "loaded") return false;
  if (reduced) return true;
  const journey = document.querySelector<HTMLElement>(".gpt-jt-root");
  const process = document.querySelector<HTMLElement>(".gpt-process");
  return (!journey || journey.dataset.motion === "on" || (window.innerWidth <= 780 && window.innerHeight < 600)) &&
    (!process || window.innerWidth <= 900 || process.dataset.motionReady === "true") &&
    (!document.getElementById("where-next") || document.documentElement.dataset.chapterHolds === "ready");
}
