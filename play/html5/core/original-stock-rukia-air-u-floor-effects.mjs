// Original heavy-down floor pair; this pack contains art only, not hit or sound authority.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";

const url=new URL("../original-assets/rukia-air-u-floor-effects/",import.meta.url);
const pin="44cb494916ab94d07fb208d71963f45df104eb7f1d8214003cb60f0c72873c23";
const source="4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc";
const specs=Object.freeze({
  "heavy-floor":{symbol:280,blendMode:"normal",w:868,h:201,cells:9},
  "floor-smoke":{symbol:246,blendMode:"lighten",w:1420,h:648,cells:14},
});
const present=new WeakSet();
const freeze=v=>{
  if(v&&typeof v==="object"){Object.values(v).forEach(freeze);Object.freeze(v);}
  return v;
};
export const isVerifiedOriginalRukiaAirUFloorEffects=pack=>present.has(pack);

export async function loadOriginalRukiaAirUFloorEffects(){
  if(url.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle)return null;
  const images=Object.create(null);
  try{
    const fetch=(file,mime,count)=>readWinnerAssetBytes(new URL(file,url),mime,count);
    const manifestBytes=await fetch("manifest.json","application/json",16384);
    if(await winnerDigest(manifestBytes)!==pin)return null;
    const manifest=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(manifestBytes));
    if(manifest.schema!=="bvn33-rukia-air-u-heavy-floor/v1"||manifest.effectSha256!==source||
       Object.keys(manifest.effects).length!==2)return null;
    for(const [key,s] of Object.entries(specs)){
      const f=manifest.effects[key];
      if(f.symbol!==s.symbol||f.blendMode!==s.blendMode||f.path!==key+".png"||
         f.width!==s.w||f.height!==s.h||f.sourceFrameCount!==18||f.removeAtAnimateCallback!==17||
         f.frameCells.length!==17||f.cells.length!==s.cells||
         f.frameCells.some(n=>!Number.isInteger(n)||n<0||n>=s.cells)||
         f.cells.some(c=>![c.sx,c.sy,c.sw,c.sh,c.frame,c.shape].every(Number.isInteger)||
           c.sx<0||c.sy<0||c.sw<=0||c.sh<=0||c.sx+c.sw>s.w||c.sy+c.sh>s.h||
           !Number.isFinite(c.x)||!Number.isFinite(c.y)))throw new Error("Invalid original floor-effect layout");
      const bytes=await fetch(f.path,"image/png",256000);
      if(await winnerDigest(bytes)!==f.sha256)throw new Error("Original floor-effect pixels changed");
      const image=images[key]=await createImageBitmap(new Blob([bytes],{type:"image/png"}));
      if(image.width!==s.w||image.height!==s.h)throw new Error("Invalid original floor-effect decode");
    }
    const pack=Object.freeze({manifest:freeze(manifest),images:Object.freeze(images),
      dispose(){if(present.delete(pack))Object.values(images).forEach(v=>v.close());}});
    present.add(pack);
    return pack;
  }catch{
    Object.values(images).forEach(v=>v.close());
    return null;
  }
}

// EffectView.paintEffect at entry and on the first animate both use source F1.
export function readOriginalRukiaAirUFloorEffectFrame(pack,kind,age){
  if(!present.has(pack)||!Object.hasOwn(specs,kind)||!Number.isSafeInteger(age)||age<0)return null;
  const f=pack.manifest.effects[kind];
  if(age>=f.removeAtAnimateCallback)return null;
  const frame=Math.max(1,age);
  return Object.freeze({symbol:f.symbol,frame,cell:f.cells[f.frameCells[frame-1]],
    image:pack.images[kind],blendMode:f.blendMode,smoothing:false});
}
