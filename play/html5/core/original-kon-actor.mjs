// Original BVN 3.3 Kon actor PNG only. Hidden ATM, runtime transitions,
// attacks, effects, and audio are deliberately not part of this art pack.
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";

const root = new URL("../original-assets/kon-actor/", import.meta.url);
const sourceSha = "1bd1f24764606358c1f64037d0881051fd1a2b98e8835c4a2c7f2a71538682fe";
const manifestPin = "e9ad675d49136bce7bf3926281d91b103fd2df69e3b48a70dbba500a646a312a";
const marker = /^[a-f0-9]{64}$/;
const owned = new WeakSet();
const unavailable = Object.freeze({state:"unavailable"});

const integer = (...values) => values.every(Number.isInteger);
const rest = [2,4,6,8];
const strike = [10,12,14,16,21,23,25,27,29,31,33,35,37,39,41,43,46,48,50];
// Independently walked the exact depth-1 SWF placement sequence. The
// numbered ATM marker at depth 2 is not user-visible and is never a cel.
function sourceShape(frame) {
  if (frame < 14) return rest[Math.floor((frame-2)/2) % 4];
  if (frame < 31) return 2;
  if (frame < 69) return strike[Math.floor((frame-31)/2)];
  return rest[Math.floor((frame-69)/2) % 4];
}

function verifyManifest(manifest) {
  const {schema,source,asset,frames} = manifest;
  if (schema !== "bvn33-stock-kon-actor/v1" ||
      source.game !== "BVN 3.3" || source.sha256 !== sourceSha ||
      source.member !== "assets/fighter/fz/kon.swf" || source.fps !== 30 ||
      source.rootFrames !== 102 || source.first !== 2 || source.last !== 100 ||
      source.remove !== 101 || source.facing !== "right" || source.documentClass !== "kon_fla.MainTimeline" ||
      source.rootSymbolId !== 0 || source.rootBlankFrames?.length !== 2 ||
      source.rootBlankFrames[0] !== 1 || source.rootBlankFrames[1] !== 102 || asset.path !== "actor.png" ||
      !marker.test(asset.sha256) || asset.width !== 187 || asset.height !== 1989 ||
      !Array.isArray(frames) || frames.length !== 99) return false;
  const shapeCrops = new Map();
  for (const [index,row] of frames.entries()) {
    const {frame,sx,sy,sw,sh,x,y,shapeId,bitmapId,rgbaSha256} = row;
    const restCel = shapeId <= 8;
    const expectedY = restCel ? 1 + rest.indexOf(shapeId)*41 : 165 + strike.indexOf(shapeId)*96;
    if (frame !== index+2 || shapeId !== sourceShape(frame) || !integer(sx,sy,sw,sh,shapeId,bitmapId) ||
        sx !== 1 || sy !== expectedY || sx+sw > asset.width || sy+sh > asset.height ||
        sw !== (restCel ? 30 : 185) || sh !== (restCel ? 40 : 95) ||
        x !== (restCel ? -13.85 : -43) || y !== (restCel ? -35.85 : -83) || bitmapId !== shapeId-1 ||
        !marker.test(rgbaSha256)) return false;
    const key = [bitmapId,sx,sy,sw,sh,rgbaSha256].join(":");
    if (shapeCrops.has(shapeId) && key !== shapeCrops.get(shapeId)) return false;
    shapeCrops.set(shapeId,key);
    Object.freeze(row);
  }
  if (shapeCrops.size !== 23 || new Set(shapeCrops.values()).size !== 23) return false;
  for (const record of [source.rootBlankFrames,source,asset,frames,manifest]) Object.freeze(record);
  return true;
}

export function isVerifiedOriginalKonActor(pack) {
  return owned.has(pack);
}

export function findOriginalKonActorCell(pack, frame) {
  return owned.has(pack) && Number.isInteger(frame) ? pack.manifest.frames[frame - 2] ?? null : null;
}

export async function loadOriginalKonActor() {
  if (!manifestPin || root.origin !== globalThis.location?.origin || !globalThis.crypto?.subtle) return unavailable;
  let image;
  try {
    const read = (path,type,max) => readWinnerAssetBytes(new URL(path,root),type,max);
    const raw = await read("manifest.json","application/json",65536);
    if (await winnerDigest(raw) !== manifestPin) return unavailable;
    const manifest = JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if (!verifyManifest(manifest)) return unavailable;
    const png = await read("actor.png","image/png",262144);
    if (await winnerDigest(png) !== manifest.asset.sha256) return unavailable;
    image = await createImageBitmap(new Blob([png],{type:"image/png"}));
    if (image.width !== manifest.asset.width || image.height !== manifest.asset.height) throw new Error("Kon atlas dimensions");
    const pack = Object.freeze({state:"verified",image,manifest,dispose(){
      if (owned.delete(pack)) image.close();
    }});
    owned.add(pack);
    return pack;
  } catch {
    image?.close();
    return unavailable;
  }
}
