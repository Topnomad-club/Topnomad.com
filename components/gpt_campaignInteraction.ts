export const CAMPAIGN_INTERVAL = 2000;
export const GALLERY_DRAG_THRESHOLD = 7;

export function campaignCanAutoplay(state: {
  visible: boolean; documentVisible: boolean; reduced: boolean; paused: boolean;
  hovered: boolean; focused: boolean; explicitPlay: boolean; chooserOpen: boolean; busy: boolean;
}) {
  return state.visible && state.documentVisible && !state.reduced && !state.paused
    && !state.hovered && (!state.focused || state.explicitPlay) && !state.chooserOpen && !state.busy;
}

export function wrapCampaign(index: number, count: number) {
  return count > 0 ? ((index % count) + count) % count : 0;
}

export function classifySwipe(dx: number, dy: number) {
  return Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.35
    ? (dx < 0 ? 1 : -1)
    : 0;
}

export function galleryBounds(x: number, y: number, width: number, height: number, count = 1) {
  const extent = count > 1 ? width * (width <= 700 ? .68 : .36) * (count - 1) / 2 : width * .28;
  return {
    x: Math.max(-extent, Math.min(extent, x)),
    y: Math.max(-height * 0.22, Math.min(height * 0.22, y)),
  };
}

export function viewerRect(ratio: number, width: number, height: number) {
  const fittedWidth = Math.min(width * (width < 700 ? 0.9 : 0.76), (height - 180) * ratio, 1280);
  const fittedHeight = fittedWidth / ratio;
  return { left: (width - fittedWidth) / 2, top: (height - fittedHeight) / 2 - 10, width: fittedWidth, height: fittedHeight };
}

export function readCampaignSession(key: string) {
  try { return window.sessionStorage.getItem(key); } catch { return null; }
}

export function writeCampaignSession(key: string, value: string) {
  try { window.sessionStorage.setItem(key, value); } catch { /* Storage is optional. */ }
}
