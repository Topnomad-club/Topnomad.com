/** Cover a frame with a source rectangle, without stretching the photo.
 * Position follows object-position (0 = start, 1 = end). Compensate the
 * right-center transform origin while keeping crop metadata independent
 * of viewport dimensions. The full master opens out of its band crop.
 */
export function journeyImageFit(
  plane: { width: number; height: number },
  frame: { width: number; height: number },
  position = { x: 0.5, y: 0.5 },
  crop = { x: 0, y: 0, width: 1, height: 1 },
) {
  const cropW = plane.width * crop.width;
  const cropH = plane.height * crop.height;
  const scale = Math.max(frame.width / cropW, frame.height / cropH);
  const x = (frame.width - cropW * scale) * (position.x - 0.5)
    + (0.5 - crop.x - crop.width / 2) * plane.width * scale;
  const y = (frame.height - cropH * scale) * (position.y - 0.5)
    + (0.5 - crop.y - crop.height / 2) * plane.height * scale;
  return {
    scale,
    xPercent: (scale - 1) * 50 + x / plane.width * 100,
    yPercent: y / plane.height * 100,
  };
}

/** Read the frame's actual scale, never tween between reciprocals.
 * lerp(1/a, 1/b) is not 1/lerp(a, b); separate tweens visibly deform
 * the photograph between their correctly proportioned endpoints.
 */
export function journeyCounterScale(scaleX: number, scaleY: number) {
  return { scaleX: 1 / scaleX, scaleY: 1 / scaleY };
}
