// First-form Ichigo's five source poses. Naruto's ordinary-hit contact FX stays in its own pack.
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";

const ROOT = new URL("../original-assets/stock-ichigo-guard/", import.meta.url);
const MANIFEST = "079d54bb73961c7fb92ab67b409a6d2e455ed7ec6cbc9c7174d17fbcb8ec5a20";
const PNG = "1f885da4f3b9632f9b2529eca3fdd5094f49a13420f478f80191e99e9bb4366f";
const SOURCE = "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2";
const FRAMES = [753, 754, 755, 756, 759], ROWS = [1, 1, 60, 60, 1];
const owned = new WeakSet();

export const isVerifiedOriginalStockIchigoGuard = pack => owned.has(pack);

export function findOriginalStockIchigoGuardCell(pack, frame, child = 0) {
  return owned.has(pack) && child === 0 ? pack.frame(frame) ?? null : null;
}

export async function loadOriginalStockIchigoGuard({signal} = {}) {
  if (signal?.aborted || ROOT.origin !== globalThis.location?.origin || !globalThis.crypto?.subtle ||
      typeof globalThis.createImageBitmap !== "function") return null;
  let image;
  try {
    const manifest = await readWinnerAssetBytes(new URL("manifest.json", ROOT), "application/json", 8192, {signal});
    if (signal?.aborted || await winnerDigest(manifest) !== MANIFEST) return null;
    const {asset, layout, source} = JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(manifest));
    if (asset.path !== "stock-ichigo-guard/ichigo.png" || asset.sha256 !== PNG ||
        asset.width !== 64 || asset.height !== 119 || source.sha256 !== SOURCE || source.actorId !== 642 ||
        source.outerFrame !== 2 || source.defenseType !== 0 || source.fps !== 30 || source.facing !== "right" ||
        source.entryFrame !== 753 || source.holdFrame !== 756 || source.recoveryFrame !== 759 ||
        source.advanceCount !== 3 || !Array.isArray(layout.guard) || layout.guard.length !== FRAMES.length) return null;
    if (!layout.guard.every((row, i) => row.frame === FRAMES[i] && row.sx === 1 && row.sy === ROWS[i] &&
        row.sw === 62 && row.sh === 58 && row.x === -26 && row.y === -55.95 &&
        row.width === row.sw && row.height === row.sh)) return null;
    const frames = Object.freeze(layout.guard.map(Object.freeze));
    const raw = await readWinnerAssetBytes(new URL("ichigo.png", ROOT), "image/png", 4096, {signal});
    if (signal?.aborted || await winnerDigest(raw) !== PNG) return null;
    image = await createImageBitmap(new Blob([raw], {type:"image/png"}));
    if (signal?.aborted || image.width !== asset.width || image.height !== asset.height) {
      image.close();
      return null;
    }
    const pack = Object.freeze({state:"verified", image, frames,
      frame(n) { return owned.has(pack) ? frames[FRAMES.indexOf(n)] : undefined; },
      dispose() { if (owned.delete(pack)) image.close(); },
    });
    owned.add(pack);
    return pack;
  } catch {
    image?.close();
    return null;
  }
}
