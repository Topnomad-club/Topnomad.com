export const BLOG_INTERVAL_MS = 3800;
export const BLOG_MOVE_MS = 640;

export function blogStep(index: number, direction: 1 | -1, count: number) {
  const logical = (index + direction + count) % count;
  // There are two decorative trailing clones. A backward wrap starts at the
  // first clone, then slides back to the last real preview without a long sweep.
  return { logical, from: direction === -1 && index === 0 ? count : index,
    to: direction === 1 ? index + 1 : index === 0 ? count - 1 : index - 1 };
}

export function blogCanAutoplay(state: {
  reduced: boolean; enhanced: boolean; visible: boolean; documentVisible: boolean;
  hovered: boolean; focused: boolean; paused: boolean;
}) {
  return state.enhanced && state.visible && state.documentVisible &&
    !state.reduced && !state.hovered && !state.focused && !state.paused;
}
