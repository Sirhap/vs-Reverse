// Source LoadingState writes executed-job status into DefineEditText #97.
// Its layout is authored; device-font glyphs can vary as they did in Flash.
const FLASH_FIELD_GUTTER = 2;

export function drawStockLoadingStatusText(ctx, field, message) {
  if (field?.symbolId !== 97 || typeof message !== "string" || message.length === 0 ||
      field.align !== "right" || !Array.isArray(field.bounds) || field.bounds.length !== 4 ||
      ![field.x, field.y, field.fontSize, ...field.bounds].every(Number.isFinite)) return false;
  const [minX, minY, maxX, maxY] = field.bounds;
  if (maxX <= minX || maxY <= minY || field.fontSize <= 0) return false;
  const left = field.x + minX, top = field.y + minY;
  const right = field.x + maxX, bottom = field.y + maxY;
  ctx.save();
  try {
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    ctx.font = `${field.fontSize}px SimHei, "黑体", "Noto Sans CJK SC", sans-serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillStyle = field.color;
    ctx.fillText(message, right - FLASH_FIELD_GUTTER, top + FLASH_FIELD_GUTTER);
  } finally {
    ctx.restore();
  }
  return true;
}
