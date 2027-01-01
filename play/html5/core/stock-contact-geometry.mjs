// Flash Rectangle.intersection().isEmpty(): only positive finite overlap.
export function stockSecondJIntersection(a, b) {
  if (!a || !b) return null;
  const x = Math.max(a.left, b.left);
  const y = Math.max(a.top, b.top);
  const width = Math.min(a.right, b.right) - x;
  const height = Math.min(a.bottom, b.bottom) - y;
  return width > 0 && height > 0 && [x, y, width, height].every(Number.isFinite)
    ? Object.freeze({ x, y, width, height }) : null;
}
