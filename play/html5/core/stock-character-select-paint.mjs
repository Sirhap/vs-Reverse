import {currentStockGridCandidate} from "./stock-random-select.mjs";
// BVN 3.3's native 800×600 display list: base, all tiles, P1 cursor/group,
// then P2 cursor/group. The fighter and assist lists share SelectFighterStage
// chrome, but each active board must have its own verified grid and pack.
import {isVerifiedOriginalCharacterSelect} from "./original-character-select.mjs";
import {isVerifiedOriginalSelectionContents} from "./original-selection-contents.mjs";
import {isVerifiedOriginalAssistSelectionContents} from "./original-assist-selection-contents.mjs";

const CENTER_X = 370, CENTER_Y = 270;
const CONSTRUCT_MS = 500, RISE_DELAY_MS = 50, RISE_MS = 100;
const cachedFlash = new WeakMap();
const unit = n => Math.max(0, Math.min(1, n));
const easeOut = t => 1 - (1 - t) ** 2;
const backEaseOut = t => {
  if (t <= 0 || t >= 1) return t;
  const p = t - 1;
  return p * p * (2.70158 * p + 1.70158) + 1;
};

function drawAtlas(ctx, image, crop, x, y, w, h) {
  ctx.drawImage(image, crop.sx, crop.sy, crop.sw, crop.sh, x, y, w, h);
}

function flashCursor(image, add) {
  if (!add) return image;
  let keyed = cachedFlash.get(image);
  if (!keyed) cachedFlash.set(image, keyed = new Map());
  if (keyed.has(add)) return keyed.get(add);
  const mask = new OffscreenCanvas(image.width, image.height);
  const text = mask.getContext("2d", {willReadFrequently: true});
  text.drawImage(image, 0, 0);
  const pixels = text.getImageData(0, 0, image.width, image.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    if (!pixels.data[i + 3]) continue;
    // ColorTransform offset applies to straight RGB. The alpha channel is
    // never changed; it is not a brightness filter or a scene-wide white wash.
    pixels.data[i] += add;
    pixels.data[i + 1] += add;
    pixels.data[i + 2] += add;
  }
  text.putImageData(pixels, 0, 0);
  keyed.set(add, mask);
  return mask;
}

export function drawOriginalSelectedPortraitPanel(ctx, chrome, contents, authored, slot, elapsed, position=null) {
  const {group, bigFace} = authored;
  const panel = chrome.images[group.panelAssetId];
  const progress = easeOut(unit((elapsed - CONSTRUCT_MS - RISE_DELAY_MS) / RISE_MS));
  const atlasLayout = contents.portraits;
  const crop = atlasLayout.portraits.big[slot.panel];
  ctx.save();
  try {
    ctx.translate(position?.x??group.x,position?.y??(group.y+(1-progress)*50));
    if(position?.scale!=null){ctx.globalAlpha*=position.alpha;ctx.scale(position.scale,position.scale);}
    if (crop) {
      ctx.save();
      try {
        ctx.translate(bigFace.x, bigFace.y);
        ctx.scale(bigFace.scaleX, 1);
        ctx.beginPath();
        bigFace.clipLocal.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
        ctx.closePath();
        ctx.clip();
        drawAtlas(ctx, contents.images.big, crop, 0, 0, bigFace.width, bigFace.height);
      } finally {
        ctx.restore();
      }
    }
    ctx.drawImage(panel, 0, 0);
    // Device text rather than an embedded font: Flash's format requests 黑体.
    // Use it when installed; fallback glyph raster/GlowFilter varies by host.
    ctx.font = '14px SimHei, "黑体", "Noto Sans CJK SC", sans-serif';
    ctx.textAlign = group.captionAlign;
    ctx.textBaseline = "top";
    ctx.fillStyle = "#fff";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 3;
    const isLeft = group.captionAlign === "left";
    ctx.fillText(slot.name, isLeft ? 12 : 241, panel.height - 23);
  } finally {
    ctx.restore();
  }
}

/** Paint the active board using the caller's 800×600 world transform.
 * elapsed is ms since snapshot.entered, reset at the fighter→assist handoff.
 */
export function drawStockCharacterSelect(ctx, {chrome, contents, snapshot, elapsed}) {
  const fighter = isVerifiedOriginalSelectionContents(contents);
  const assist = isVerifiedOriginalAssistSelectionContents(contents);
  if (!isVerifiedOriginalCharacterSelect(chrome) || !(fighter || assist) ||
      snapshot?.grid !== contents.grid || !Number.isFinite(elapsed)) return false;
  const {layout} = chrome.manifest;
  const boardFading = snapshot.phase === "close";
  ctx.save();
  try {
    // Flash bitmap smoothing defaults off for fighters' loaded portrait bitmaps.
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    for (const {assetId, x, y} of layout.baseOrder) ctx.drawImage(chrome.images[assetId], x, y);
    // initAssist/initMap clear the old list completely. Until the next board
    // is admitted, only original shared chrome remains on display.
    if (snapshot.phase === "assist-pending" || snapshot.phase === "map-pending") return true;
    const {outline, portrait} = layout.tile;
    for (const tile of snapshot.tiles) {
      const slot = snapshot.grid.slots[tile.slot];
      const lifeMs = elapsed - ((snapshot.closeStart ?? snapshot.entered) - snapshot.entered);
      const scale = boardFading ? 1 - easeOut(unit((lifeMs - tile.exitDelay) / 200))
        : backEaseOut(unit((elapsed - tile.delay) / 300));
      if (scale <= 0) continue;
      const crop = contents.portraits.portraits.small[slot.tile];
      ctx.save();
      try {
        ctx.translate(CENTER_X + (slot.x - CENTER_X) * scale, CENTER_Y + (slot.y - CENTER_Y) * scale);
        ctx.scale(scale, scale);
        drawAtlas(ctx, contents.images.small, crop, portrait.x, portrait.y, portrait.width, portrait.height);
        ctx.drawImage(chrome.images[outline.assetId], outline.x, outline.y);
      } finally {
        ctx.restore();
      }
    }
    if (!snapshot.opened) return true;
    for (const id of layout.seatOrder) {
      const seat = snapshot.seats[id - 1];
      if (seat.hidden) continue;
      const slot = snapshot.grid.slots[seat.slot];
      const authored = layout.seats[id];
      const {assetId, x, y} = authored.cursor;
      const {start, addRGB} = layout.cursorConfirm;
      const color = seat.confirmFrame === null ? 0 : (addRGB[seat.confirmFrame - start] ?? 0);
      ctx.drawImage(flashCursor(chrome.images[assetId], color), slot.x + x, slot.y + y);
      const stack=seat.teamPicks?.slice(0,2)??[];
      const size=stack.length;
      const tween=size?easeOut(unit((snapshot.lastNow-stack.at(-1).at)/100)):1;
      for(const [i,pick] of stack.entries()){
        const older=size===2&&i===0;
        const from=older?[20,.7,.85]:[0,1,1],to=older?[40,.4,.7]:[size===2?23:20,.7,.85];
        const [dy,alpha,scale]=to.map((v,j)=>from[j]+(v-from[j])*tween);
        drawOriginalSelectedPortraitPanel(ctx,chrome,contents,authored,snapshot.grid.slots[pick.slot],elapsed,
          {x:authored.group.x,y:authored.group.y-dy,alpha,scale});
      }
      drawOriginalSelectedPortraitPanel(ctx, chrome, contents, authored, currentStockGridCandidate(snapshot.grid,seat)??slot,
        seat.panelEpoch==null?elapsed:elapsed-(seat.panelEpoch-snapshot.entered)+CONSTRUCT_MS);
    }
    return true;
  } finally {
    ctx.restore();
  }
}
