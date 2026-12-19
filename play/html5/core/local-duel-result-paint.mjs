// Authored source result cards. Omitted shapes in blank source frames are not
// substituted by DOM text or prior sprites.
export function createRoundResultPaint(ctx, pack, selector) {
  if (pack?.state !== "verified" || !pack.atlas || typeof selector !== "function") {
    throw new TypeError("Verified original result art required");
  }
  return function paint(card) {
    if (!card) return null;
    const row = selector(pack, card.kind, card.frame, { seat: card.seat, perfect: card.perfect });
    if (!row) throw new Error("Missing exact original result card selector");
    if (row.blank) return Object.freeze({ kind: card.kind, frame: card.frame, blank: true });
    ctx.drawImage(pack.atlas, row.sx, row.sy, row.sw, row.sh, row.x, row.y, row.width, row.height);
    return Object.freeze({ kind: card.kind, frame: card.frame, atlasWidth: pack.atlas.width,
      atlasHeight: pack.atlas.height, sx: row.sx, sy: row.sy, sw: row.sw, sh: row.sh });
  };
}
