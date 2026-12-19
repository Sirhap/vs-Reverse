// Authentic original loading entrance chrome. The text field and resource
// progress are driven by the host; no placeholder or baked queue appears here.
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";

const base = new URL("../original-assets/loading-chrome/", import.meta.url);
const pin = "655ff7425c27e5d6f0e01db301dcdf36fb1e12f361e234de5f27bffc4c9e839c";
const dimensions = Object.freeze({
  "loading-background": [103, 800, 600],
  "loading-bar-track": [87, 764, 15],
  "loading-bar-fill": [89, 760, 5],
  "loading-decoration": [96, 88, 20],
});
const own = new WeakSet();
const unavailable = () => Object.freeze({state: "unavailable"});
const freeze = object => {
  if (object && typeof object === "object") {
    Object.values(object).forEach(freeze);
    Object.freeze(object);
  }
  return object;
};

export function isVerifiedOriginalLoadingChrome(pack) {
  return own.has(pack);
}

export async function loadOriginalLoadingChrome() {
  if (base.origin !== globalThis.location?.origin || !globalThis.crypto?.subtle) return unavailable();
  const images = Object.create(null);
  try {
    const read = (path, mime, limit) => readWinnerAssetBytes(new URL(path, base), mime, limit);
    const data = await read("manifest.json", "application/json", 16000);
    if (await winnerDigest(data) !== pin) return unavailable();
    const manifest = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(data));
    if (manifest.schema !== "bvn33-stock-loading-chrome/v1" || manifest.view.width !== 800 ||
        manifest.view.height !== 600 || manifest.source.mainBinaryId !== 229 ||
        manifest.source.rootSymbolId !== 104 || manifest.layout.background.frame !== 1 ||
        Object.keys(manifest.assets).length !== Object.keys(dimensions).length) return unavailable();
    for (const [key, [id, width, height]] of Object.entries(dimensions)) {
      const asset = manifest.assets[key];
      if (asset.symbolId !== id || asset.width !== width || asset.height !== height ||
          asset.path !== key + ".png") throw new Error("Unexpected loading symbol registration");
      const contents = await read(asset.path, "image/png", 512000);
      if (await winnerDigest(contents) !== asset.sha256) throw new Error("Unexpected loading image bytes");
      const image = images[key] = await createImageBitmap(new Blob([contents], {type: "image/png"}));
      if (image.width !== width || image.height !== height) throw new Error("Unexpected loading image dimensions");
    }
    const pack = Object.freeze({state:"verified", manifest:freeze(manifest), images:Object.freeze(images)});
    own.add(pack);
    return pack;
  } catch {
    for (const image of Object.values(images)) image.close();
    return unavailable();
  }
}
