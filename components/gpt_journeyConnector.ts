type Rect = { left: number; top: number; width: number; height: number };
type Matrix = { a: number; b: number; c: number; d: number };

/** Viewport measurements must be mapped back through the label's skewed parent. */
export function connectorPlacement(home: Rect, slot: Rect, matrix: Matrix) {
  const dx = slot.left + slot.width / 2 - home.left - home.width / 2;
  const dy = slot.top + slot.height / 2 - home.top - home.height / 2;
  const determinant = matrix.a * matrix.d - matrix.b * matrix.c;
  return {
    x: (matrix.d * dx - matrix.c * dy) / determinant,
    y: (matrix.a * dy - matrix.b * dx) / determinant,
    scale: Math.min(slot.width / home.width, slot.height / home.height),
  };
}
