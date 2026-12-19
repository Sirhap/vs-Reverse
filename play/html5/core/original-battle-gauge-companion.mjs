import { readWinnerAssetBytes,winnerDigest } from "./original-winner-actors.mjs";

const base=new URL("../original-assets/battle-gauge-companion/",import.meta.url);
const MANIFEST="0a8a6d52485be8b8a8e19a6d3a8f70cfdfc8b8a73931816dafa452937d17699e";
const ids=["assist-ready","energy-bleach-1","energy-bleach-2","energy-naruto-1","energy-naruto-2",
  "assist-face-kon","assist-face-garra","assist-face-yoruichi"];
const verified=new WeakSet();
const freeze=x=>{if(x&&typeof x==="object"){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};

export const isVerifiedOriginalBattleGaugeCompanion=pack=>verified.has(pack);
export async function loadOriginalBattleGaugeCompanion(){
  if(base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  const images=Object.create(null);
  try{
    const raw=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",8192);
    if(await winnerDigest(raw)!==MANIFEST)return null;
    const manifest=freeze(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)));
    if(manifest.schema!=="bvn33-battle-gauge-companion/v1"||manifest.assets.length!==ids.length) return null;
    for(const [i,id] of ids.entries()){
      const a=manifest.assets[i];
      if(a.id!==id||a.file!==id+".png")throw new Error("asset id");
      const png=await readWinnerAssetBytes(new URL(id+".png",base),"image/png",4096);
      if(await winnerDigest(png)!==a.sha256)throw new Error("asset digest");
      const image=images[id]=await createImageBitmap(new Blob([png],{type:"image/png"}));
      if(image.width!==a.width||image.height!==a.height)throw new Error("asset dimensions");
    }
    const pack=Object.freeze({state:"verified",manifest,images:Object.freeze(images),
      dispose(){if(verified.delete(pack))for(const image of Object.values(images))image.close();}});
    verified.add(pack);
    return pack;
  }catch{
    for(const image of Object.values(images))image.close();
    return null;
  }
}
