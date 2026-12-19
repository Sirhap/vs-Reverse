// Independent original map UI chrome: exact source leaves plus all decoded
// frames from the three movieclip cadences. No runtime SWF or visual fallback.
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";

const base = new URL("../original-assets/map-select-chrome/", import.meta.url);
const pin = "36d91ecb8a17f4d779ec286bbc6c838c77af7541bcbad02778b28652afa4d2b8";
const originals = Object.freeze({
  "map-label": [89, 183, 32],
  "map-background": [92, 486, 286],
  "map-arrow": [95, 47, 50],
  "map-frame": [98, 458, 248],
  "map-background-frames": [93, 1464, 288],
  "map-arrow-frames": [96, 590, 312],
  "map-frame-frames": [99, 3220, 1750],
});
const frameBounds = Object.freeze({
  "map-background": [63, 486, 286],
  "map-arrow": [60, 57, 50],
  "map-frame": [60, 458, 248],
});
const admitted = new WeakSet();
const unavailable = () => Object.freeze({state: "unavailable"});
function frozen(value) {
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) frozen(item);
    Object.freeze(value);
  }
  return value;
}

export function isVerifiedOriginalMapSelectChrome(pack) {
  return admitted.has(pack);
}

export async function loadOriginalMapSelectChrome() {
  if (base.origin !== globalThis.location?.origin || !globalThis.crypto?.subtle) return unavailable();
  const images = Object.create(null);
  try {
    const fetch = (path, mime, bytes) => readWinnerAssetBytes(new URL(path, base), mime, bytes);
    const data = await fetch("manifest.json", "application/json", 32000);
    if (await winnerDigest(data) !== pin) return unavailable();
    const manifest = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(data));
    const {layout, assets, view, source} = manifest;
    if (manifest.schema !== "bvn33-stock-map-select-chrome/v1" ||
        view.width !== 800 || view.height !== 600 || source.mainBinaryId !== 2210 ||
        source.rootSymbolId !== 100 || layout.layers.length !== 6 || layout.timelines.fps !== 30 ||
        layout.timelines.backgroundAlpha256.length !== 63 || layout.timelines.arrowDXTwips.length !== 60 ||
        layout.timelines.greenBlueAdd.length !== 60 ||
        Object.keys(assets).length !== Object.keys(originals).length ||
        Object.keys(layout.animatedFrames).length !== Object.keys(frameBounds).length) return unavailable();
    for (const [id, [length, frameW, frameH]] of Object.entries(frameBounds)) {
      const {assetId, frames} = layout.animatedFrames[id];
      if (assetId !== id + "-frames" || frames.length !== length) return unavailable();
      const [, width, height] = originals[assetId];
      if (frames.some(row => {
        const [x, y, w, h] = row;
        return row.length !== 4 || !Number.isInteger(x) || !Number.isInteger(y) ||
          w !== frameW || h !== frameH || x < 0 || y < 0 || x + w > width || y + h > height;
      })) return unavailable();
    }
    for (const [id, [symbol, width, height]] of Object.entries(originals)) {
      const asset = assets[id];
      if (asset.symbolId !== symbol || asset.path !== id + ".png" ||
          asset.width !== width || asset.height !== height) throw new Error("Map chrome shape registration changed");
      const buffer = await fetch(asset.path, "image/png", id.endsWith("-frames") ? 1200000 : 256000);
      if (await winnerDigest(buffer) !== asset.sha256) throw new Error("Map chrome shape bytes changed");
      const bitmap = images[id] = await createImageBitmap(new Blob([buffer], {type: "image/png"}));
      if (bitmap.width !== width || bitmap.height !== height) throw new Error("Map chrome shape extent changed");
    }
    const pack = Object.freeze({state: "verified", manifest: frozen(manifest), images: Object.freeze(images)});
    admitted.add(pack);
    return pack;
  } catch {
    for (const image of Object.values(images)) image.close();
    return unavailable();
  }
}
