export type NavigationSnapshot = {
  href: string; y: number; width: number; height: number; selector?: string; viewportY?: number;
};

const memory = new Map<string, NavigationSnapshot>();
const key = (kind: "page" | "origin", path: string) => `gpt-v1-navigation:${kind}:${path}`;
const internal = (href: unknown): href is string => typeof href === "string" && /^\/(?!\/)[^\\\s]*$/.test(href);

function read(name: string): NavigationSnapshot | null {
  let value: NavigationSnapshot | undefined;
  try { value = JSON.parse(window.sessionStorage.getItem(name) ?? "null") ?? undefined; } catch { /* Storage is optional. */ }
  value ??= memory.get(name);
  if (!value || !internal(value.href) || !Number.isFinite(value.y) || value.y < 0 ||
    !Number.isFinite(value.width) || value.width <= 0 || !Number.isFinite(value.height) || value.height <= 0) return null;
  if (value.selector && !/^#[a-zA-Z][\w-]*$/.test(value.selector)) return null;
  if (value.viewportY !== undefined && !Number.isFinite(value.viewportY)) return null;
  return value;
}

function write(name: string, snapshot: NavigationSnapshot) {
  memory.set(name, snapshot);
  try { window.sessionStorage.setItem(name, JSON.stringify(snapshot)); } catch { /* In-memory fallback. */ }
}

export function saveNavigationDeparture(destination: string, selector?: string, returning = false) {
  if (!internal(destination)) return;
  const target = selector && /^#[a-zA-Z][\w-]*$/.test(selector) ? document.querySelector<HTMLElement>(selector) : null;
  const snapshot: NavigationSnapshot = {
    href: window.location.pathname + window.location.search + window.location.hash,
    y: Math.max(0, window.scrollY), width: window.innerWidth, height: window.innerHeight,
    ...(target ? { selector, viewportY: target.getBoundingClientRect().top } : {}),
  };
  write(key("page", window.location.pathname), snapshot);
  const path = destination.split(/[?#]/)[0];
  if (!returning && /^\/campaigns\/[^/]+$/.test(path)) write(key("origin", path), snapshot);
}

export const readPageReturn = (path: string) => read(key("page", path));
export function readCampaignReturn(path: string) {
  if (!/^\/campaigns\/[^/]+$/.test(path)) return null;
  const snapshot = read(key("origin", path));
  return snapshot && snapshot.href.split(/[?#]/)[0] !== path ? snapshot : null;
}

export function navigationReturnTop(snapshot: NavigationSnapshot, width: number, height: number, anchorTop?: number) {
  const sameViewport = Math.abs(snapshot.width - width) <= 2 && Math.abs(snapshot.height - height) <= 2;
  return Math.max(0, !sameViewport && anchorTop !== undefined && snapshot.viewportY !== undefined
    ? anchorTop - snapshot.viewportY : snapshot.y);
}
