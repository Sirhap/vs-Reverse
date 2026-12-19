// Private original first-form entrance art. The idle callback is not an atlas pose.
import { readWinnerAssetBytes, winnerDigest } from "./original-winner-actors.mjs";

const base = new URL("../original-assets/intro-actors/", import.meta.url);
const MANIFEST = "75d8bbda12ce6f9199815ead173019f95c13f63230e77580edae93214d845d58";
const actors = Object.freeze({
  ichigo: {start:861, width:131, height:1347, scaleY:1, actor:642,
    sha256:"dac3a32f67d12432b2539513346b306b6361b130cb89f541701949dc442c52a1"},
  naruto: {start:1118, width:172, height:2737, scaleY:65582/65536, actor:737,
    sha256:"865005192327753f557b39157ad5c6029cb1ff9c01a1ef6e36719eabae106d43"},
});
const good = new WeakSet();

export const isVerifiedOriginalIntroActors = pack => good.has(pack);
export function findOriginalIntroActorRow(pack,id,frame){
  if(!good.has(pack)||!Object.hasOwn(actors,id)||!Number.isInteger(frame))return null;
  return pack.layout.fighters[id][frame-actors[id].start]??null;
}

export async function loadOriginalIntroActors(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  const images=Object.create(null), fighters=Object.create(null);
  try{
    const bytes=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",65536);
    if(await winnerDigest(bytes)!==MANIFEST) return null;
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(manifest.game!=="BVN 3.3"||Object.keys(manifest.fighters).length!==2) return null;
    for(const [id,p] of Object.entries(actors)){
      const a=manifest.fighters[id];
      if(a.firstFrame!==p.start||a.idleCallbackFrame!==p.start+61||a.actor!==p.actor||a.fps!==30||
        a.asset.file!==id+".png"||a.asset.sha256!==p.sha256||
        a.asset.width!==p.width||a.asset.height!==p.height||a.cells.length!==61)throw new Error("intro asset identity");
      fighters[id]=Object.freeze(a.cells.map((r,i)=>{
        if(r.frame!==p.start+i||!Number.isInteger(r.shape)||!r.rgbaSha256.match(/^[0-9a-f]{64}$/)||
          ![r.sx,r.sy,r.sw,r.sh].every(Number.isInteger)||r.sx<0||r.sy<0||r.sw<=0||r.sh<=0||
          r.sx+r.sw>p.width||r.sy+r.sh>p.height||![r.x,r.y].every(Number.isFinite)||
          r.width!==r.sw||r.height!==r.sh*p.scaleY)throw new Error("intro layout row");
        return Object.freeze(r);
      }));
      const raw=await readWinnerAssetBytes(new URL(id+".png",base),"image/png",4*1024*1024);
      if(await winnerDigest(raw)!==p.sha256)throw new Error("intro atlas digest");
      images[id]=await createImageBitmap(new Blob([raw],{type:"image/png"}));
      if(images[id].width!==p.width||images[id].height!==p.height)throw new Error("intro atlas bounds");
    }
    const pack=Object.freeze({state:"verified",images:Object.freeze(images),
      layout:Object.freeze({fighters:Object.freeze(fighters)}),
      dispose(){if(good.delete(pack))for(const image of Object.values(images))image.close();}});
    good.add(pack);
    return pack;
  } catch {
    for(const image of Object.values(images))image.close();
    return null;
  }
}
