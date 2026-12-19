// Source pack positions already include GameUI's forced Y=-50.
export function createRoundOpeningPaint(ctx, pack, selector) {
  if (pack?.state !== "verified" || !pack.atlas || typeof selector !== "function") {
    throw new TypeError("Verified round-opening art required");
  }
  return function paint(view) {
    if (!view || view.actionEnabled) return null;
    const { rootFrame } = view;
    const numeralWindow = rootFrame >= 27 && rootFrame <= 54;
    const row = selector(pack, rootFrame, numeralWindow ? view.round : 0);
    if (!row) throw new Error("Missing exact source round-opening selector");
    if (view.rootIntentionalBlank) {
      if (!(row.blank || row.sw === 0)) throw new Error("Opening pack must identify source blank frame");
      return null;
    }
    ctx.drawImage(pack.atlas, row.sx, row.sy, row.sw, row.sh, row.x, row.y, row.width, row.height);
    return Object.freeze({ rootFrame, atlasWidth: pack.atlas.width, atlasHeight: pack.atlas.height,
      sx: row.sx, sy: row.sy, sw: row.sw, sh: row.sh });
  };
}
