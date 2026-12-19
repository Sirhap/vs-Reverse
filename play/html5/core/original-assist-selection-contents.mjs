// Original mode-21 assist board. Reuse the exact signed fighter selection
// audio and atlases by reference; changing board must not restart music.
import {isVerifiedOriginalSelectionContents} from "./original-selection-contents.mjs";
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";

const url = new URL("../original-assets/assist-select/grid.json", import.meta.url);
const pin = "d408cfea07bb31b179e3257d72878e5ab0ba2c5440c97367ea83235f4dd3ef01";
const own = new WeakSet();
const unavailable = () => Object.freeze({state: "unavailable"});

export function isVerifiedOriginalAssistSelectionContents(pack) {
  return own.has(pack);
}

export async function loadOriginalAssistSelectionContents(fighterContents) {
  if (!isVerifiedOriginalSelectionContents(fighterContents)) return unavailable();
  try {
    const bytes = await readWinnerAssetBytes(url, "application/json", 32768);
    if (await winnerDigest(bytes) !== pin) return unavailable();
    const grid = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes));
    if (grid.schema !== "bvn33-assist-grid/v1" || grid.mode !== 21 || grid.columns !== 10 || grid.rows !== 6 ||
        grid.slots.length !== 60 || grid.defaultSlots.length !== 2 ||
        grid.defaultSlots[0] !== 0 || grid.defaultSlots[1] !== 9 ||
        grid.slots[0].id !== "kon" || grid.slots[9].id !== "garra") return unavailable();
    const {boards: {assist}, portraits: tiles} = fighterContents.portraits;
    const ids = new Set();
    let randoms = 0;
    for (const slot of grid.slots) {
      if (slot.id !== null) {
        if (!Object.hasOwn(assist, slot.id) || ids.has(slot.id)) return unavailable();
        const face = assist[slot.id];
        if (face.id !== slot.id || face.name !== slot.name || face.comicType !== slot.comicType ||
            face.small !== slot.tile || (face.big ?? null) !== slot.panel || Boolean(slot.random) !== (slot.panel === null) ||
            !Object.hasOwn(tiles.small, face.small) || (face.big && !Object.hasOwn(tiles.big, face.big))) return unavailable();
        ids.add(slot.id);
        if (slot.random) randoms++;
      }
      Object.freeze(slot);
    }
    if (ids.size !== 37 || randoms !== 3 || ids.size !== Object.keys(assist).length) return unavailable();
    Object.freeze(grid.defaultSlots);
    Object.freeze(grid.slots);
    const pack = Object.freeze({state: "verified", grid: Object.freeze(grid),
      portraits: fighterContents.portraits, images: fighterContents.images, audio: fighterContents.audio});
    own.add(pack);
    return pack;
  } catch {
    return unavailable();
  }
}
