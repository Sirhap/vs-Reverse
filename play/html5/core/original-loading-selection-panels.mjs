// Original LoadingState #229's assist badge and AS3 mode-21 panel geometry.
// The already-certified selection portrait atlas and chrome remain separate.
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";

const base = new URL("../original-assets/loading-selection-panels/", import.meta.url);
const pin = "a25dcb6dba3ad3ef453296c0e8e28ea8ba1c4751b8a21af06259b6e791e362cd";
const owned = new WeakSet();
const unavailable = () => Object.freeze({state:"unavailable"});

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

export function isVerifiedOriginalLoadingSelectionPanels(pack) {
  return owned.has(pack);
}

export async function loadOriginalLoadingSelectionPanels() {
  let badge;
  try {
    const raw = await readWinnerAssetBytes(new URL("manifest.json", base), "application/json", 16384);
    if (await winnerDigest(raw) !== pin) return unavailable();
    const manifest = JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(raw));
    const entry = manifest.badge;
    if (manifest.schema !== "bvn33-loading-selection-panels/v1" || manifest.layout.mode !== 21 ||
        manifest.layout.order.length !== 4 || manifest.layout.orderArrow ||
        entry.path !== "assist-badge.png" || entry.symbolId !== 85 || entry.frame !== 4 ||
        entry.width !== 77 || entry.height !== 48) return unavailable();
    const bytes = await readWinnerAssetBytes(new URL(entry.path, base), "image/png", 65536);
    if (await winnerDigest(bytes) !== entry.sha256) return unavailable();
    badge = await createImageBitmap(new Blob([bytes], {type:"image/png"}));
    if (badge.width !== entry.width || badge.height !== entry.height) throw new Error("Assist badge dimensions");
    const pack = Object.freeze({state:"verified", manifest:deepFreeze(manifest), badge});
    owned.add(pack);
    return pack;
  } catch {
    badge?.close();
    return unavailable();
  }
}
