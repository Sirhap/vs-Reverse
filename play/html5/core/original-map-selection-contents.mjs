// Authored 3.3 map menu thumbnails only, not live stages or stage audio.
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";

const base = new URL("../original-assets/", import.meta.url);
const pin = "8e753b3cf30376cef0d8873fdee0e345d090d8130a69564de3fa955250b00777";
const owned = new WeakSet();
const unavailable = () => Object.freeze({state:"unavailable"});

export function isVerifiedOriginalMapSelectionContents(pack) {
  return owned.has(pack);
}

export async function loadOriginalMapSelectionContents() {
  const images = Object.create(null);
  try {
    const bytes = await readWinnerAssetBytes(new URL("map-thumbnails/manifest.json", base), "application/json", 32768);
    if (await winnerDigest(bytes) !== pin) return unavailable();
    const manifest = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes));
    const {maps} = manifest;
    if (manifest.schema !== "bvn33-map-thumbnails/v1" || manifest.defaultIndex !== 0 ||
        maps.length !== 15 || maps[0].id !== "random") return unavailable();
    const ids = new Set();
    for (const [index, row] of maps.entries()) {
      const {id, name, thumbnail, width, height, sha256, random} = row;
      if (!/^[a-z]+$/.test(id) || ids.has(id) || !name || thumbnail !== "map-thumbnails/" + id + ".png" ||
          width !== 450 || height !== 240 || !/^[a-f0-9]{64}$/.test(sha256) || random !== (index === 0))
        return unavailable();
      ids.add(id);
      Object.freeze(row);
    }
    // Wait for all requests to settle before cleanup, so a late partial
    // decode cannot leave an orphaned bitmap if a neighboring one fails.
    const pending = await Promise.allSettled(maps.map(async ({id, thumbnail, width, height, sha256}) => {
      const bytes = await readWinnerAssetBytes(new URL(thumbnail, base), "image/png", 65536);
      if (await winnerDigest(bytes) !== sha256) throw new Error("Map thumbnail digest");
      const image = await createImageBitmap(new Blob([bytes], {type: "image/png"}));
      images[id] = image;
      if (image.width !== width || image.height !== height) throw new Error("Map thumbnail dimensions");
    }));
    if (pending.some(result => result.status !== "fulfilled")) throw new Error("Map thumbnails incomplete");
    const pack = Object.freeze({state:"verified", maps:Object.freeze(maps), images:Object.freeze(images)});
    owned.add(pack);
    return pack;
  } catch {
    for (const image of Object.values(images)) image.close();
    return unavailable();
  }
}
