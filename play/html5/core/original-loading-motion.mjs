// Optional original loading animation pair. F1 chrome admission is independent
// and preserved; absence or damage here never spoofs complete motion.
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";
import {isVerifiedOriginalLoadingChrome} from "./original-loading-chrome.mjs";

const base = new URL("../original-assets/loading-motion/", import.meta.url);
const pin = "101c6ce953ccff89c175782249c3a85f82f265fb3eddfce6188d2a2670ba80ae";
const registered = Object.freeze({
  background: [103, 4010, 1806, 800, 600],
  decoration: [96, 900, 66, 88, 20],
});
const loaded = new WeakSet();
const unavailable = () => Object.freeze({state:"unavailable"});
function freezeTree(node) {
  if (node && typeof node === "object") {
    Object.values(node).forEach(freezeTree);
    Object.freeze(node);
  }
  return node;
}

export function isVerifiedOriginalLoadingMotion(pack) {
  return loaded.has(pack);
}

export async function loadOriginalLoadingMotion(chrome) {
  if (!isVerifiedOriginalLoadingChrome(chrome) || base.origin !== globalThis.location?.origin ||
      !globalThis.crypto?.subtle) return unavailable();
  const images = Object.create(null);
  try {
    const fetch = (path, mime, limit) => readWinnerAssetBytes(new URL(path, base), mime, limit);
    const binary = await fetch("manifest.json", "application/json", 16000);
    if (await winnerDigest(binary) !== pin) return unavailable();
    const manifest = JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(binary));
    if (manifest.schema !== "bvn33-stock-loading-motion/v1" || manifest.view.width !== 800 ||
        manifest.view.height !== 600 || manifest.layout.fps !== 30 || manifest.source.mainBinaryId !== 229 ||
        manifest.source.rootSymbolId !== 104 || manifest.source.sha256 !== chrome.manifest.source.sha256 ||
        Object.keys(manifest.assets).length !== 2) return unavailable();
    for (const [key, [symbol, width, height, frameW, frameH]] of Object.entries(registered)) {
      const name = "loading-" + key + "-frames";
      const {assetId, frames} = manifest.layout[key];
      const item = manifest.assets[name];
      if (assetId !== name || item.symbolId !== symbol || item.path !== name + ".png" ||
          item.width !== width || item.height !== height || frames.length !== 30 ||
          frames.some(row => {
            const [x, y, w, h] = row;
            return row.length !== 4 || !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 ||
                w !== frameW || h !== frameH || x + w > width || y + h > height;
          })) throw new Error("Unexpected original loading movie registration");
      const contents = await fetch(item.path, "image/png", 2300000);
      if (await winnerDigest(contents) !== item.sha256) throw new Error("Unexpected original loading movie bytes");
      const image = images[name] = await createImageBitmap(new Blob([contents], {type:"image/png"}));
      if (image.width !== width || image.height !== height) throw new Error("Unexpected original loading movie extent");
    }
    const result = Object.freeze({state:"verified", manifest:freezeTree(manifest), images:Object.freeze(images)});
    loaded.add(result);
    return result;
  } catch {
    for (const image of Object.values(images)) image.close();
    return unavailable();
  }
}
