// Native art only for original BVN 3.3 assist ID "garra". The standalone
// fighter and the detached strike's movement/physics are distinct.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const root = new URL("../original-assets/garra-assist/",import.meta.url);
const pin = "abf1a73965dcd3fa7990d7fe983c923f3e149666c88677bacd067a529b447147";
const specs = {
  actor: {first:2,last:83,remove:84,total:85,clip:0,count:27,w:62,h:1513,
    sha:"06f502327efac1fddb377f0e2d0f5b97db45b8fca062baf1e801632804e27357"},
  attacker: {first:1,last:29,remove:30,total:31,clip:50,count:9,w:108,h:802,
    sha:"514b77bbf33681c131181e25870ca38e1e6aaa2adca24db9c75efbdcd9263c09"},
};
const owner = new WeakSet();
const unavailable = Object.freeze({state:"unavailable"});
const digestPattern = /^[a-f0-9]{64}$/;
const arr = (a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const twip = x=>Number.isFinite(x)&&Math.abs(x*20-Math.round(x*20))<1e-8;
function deepFreeze(value) {
  if (value && typeof value==="object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

function verifyBranch(kind,branch,spec) {
  const {asset,frames}=branch;
  if (branch.clipId!==spec.clip||branch.first!==spec.first||branch.last!==spec.last||
      branch.remove!==spec.remove||branch.total!==spec.total||
      asset.path!==kind+".png"||asset.width!==spec.w||asset.height!==spec.h||asset.sha256!==spec.sha||
      !Array.isArray(frames)||frames.length!==spec.last-spec.first+1) return false;
  const layout = new Map();
  for (const [i,r] of frames.entries()) {
    const {frame,sx,sy,sw,sh,x,y,shapeId,bitmapId,rgbaSha256}=r;
    if (frame!==spec.first+i||![sx,sy,sw,sh,shapeId,bitmapId].every(Number.isInteger)||
        sx!==1||sy<1||sw<1||sh<1||sx+sw>=spec.w||sy+sh>=spec.h||
        !twip(x)||!twip(y)||shapeId<2||shapeId>77||shapeId===38||shapeId===39||shapeId===50||
        bitmapId!==shapeId-1||!digestPattern.test(rgbaSha256)) return false;
    const first=layout.get(shapeId);
    if (first && !["sx","sy","sw","sh","x","y","rgbaSha256"].every(k=>first[k]===r[k])) return false;
    if (!first) layout.set(shapeId,r);
  }
  let y=1;
  for (const r of [...layout.values()].sort((a,b)=>a.sy-b.sy)) {
    if (r.sy!==y) return false;
    y+=r.sh+1;
  }
  return layout.size===spec.count && y===spec.h;
}

function verifyManifest(m) {
  const {source,actor,attacker}=m;
  return m.schema==="bvn33-stock-garra-assist/v1"&&source.game==="BVN 3.3"&&source.id==="garra"&&
    source.display==="我爱罗"&&source.member==="assets/fighter/fz/gaara.swf"&&
    source.sha256==="505853112b576cfb3d13c0d49018d4c4ecceb197fda268151adb2ebfc047d3df"&&
    source.assistXmlSha256==="1a5c697bfac19292ad09e5694e560d5d46913c1be1f50b31f6934aa6dc156c51"&&
    source.documentClass==="gaara_fla.MainTimeline"&&source.facing==="right"&&source.fps===30&&
    arr(actor.rawBlankFrames,[1])&&arr(actor.rootPlacementTwips,[65536,0,0,65536,-373,-1240])&&
    arr(attacker.rawBlankFrames,[31])&&attacker.name==="atmmc"&&attacker.detachedOnActorFrame===44&&
    attacker.originalAttachment.first===44&&attacker.originalAttachment.last===47&&
    arr(attacker.originalAttachment.matrixTwips,[65536,0,0,65536,2877,-1783])&&
    attacker.marker.clipId===39&&attacker.marker.shapeId===38&&attacker.marker.name==="atm1"&&
    arr(attacker.marker.childFrames,[7,8,9])&&arr(attacker.marker.matrixTwips,[83410,0,0,139972,-798,175])&&
    arr(attacker.marker.leafBoundsTwips,[0,1319,0,810])&&
    Object.entries(specs).every(([kind,spec])=>verifyBranch(kind,m[kind],spec));
}

export function isVerifiedOriginalGarraAssist(pack) {
  return owner.has(pack);
}

export function findOriginalGarraAssistCell(pack,kind,frame) {
  if(!owner.has(pack)||!Object.hasOwn(specs,kind)||!Number.isInteger(frame))return null;
  return pack.manifest[kind].frames[frame-specs[kind].first]??null;
}

export async function loadOriginalGarraAssist() {
  if(root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return unavailable;
  const images=Object.create(null);
  try {
    const read=(path,mime,max)=>readWinnerAssetBytes(new URL(path,root),mime,max);
    const raw=await read("manifest.json","application/json",65536);
    if(await winnerDigest(raw)!==pin)return unavailable;
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
    if(!verifyManifest(manifest))return unavailable;
    for (const [kind,{w,h,sha}] of Object.entries(specs)) {
      const bytes=await read(kind+".png","image/png",262144);
      if(await winnerDigest(bytes)!==sha)throw new Error("Garra atlas digest");
      const image=images[kind]=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
      if(image.width!==w||image.height!==h)throw new Error("Garra atlas dimensions");
    }
    const pack=Object.freeze({state:"verified",manifest:deepFreeze(manifest),images:Object.freeze(images),
      dispose(){if(owner.delete(pack))for(const image of Object.values(images))image.close();}});
    owner.add(pack);
    return pack;
  } catch {
    for(const image of Object.values(images))image.close();
    return unavailable;
  }
}
