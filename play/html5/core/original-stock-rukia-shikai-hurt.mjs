// Signed #952 被打. The original normal hurt only advances seven callbacks;
// keep the remaining three timeline shapes available for independent checks.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-rukia-shikai/",import.meta.url),owned=new WeakSet(),pin="326b35800d6fd653113bb8adebb54a7ecd747d386f42bf5a87d5e26b532db74e";
export const isOriginalStockRukiaShikaiHurt=p=>owned.has(p);
export async function loadOriginalStockRukiaShikaiHurt({signal}={}){
 if(signal?.aborted||!globalThis.crypto?.subtle||!globalThis.createImageBitmap||root.origin!==globalThis.location?.origin)return null;
 let image;
 try{
  const meta=await readWinnerAssetBytes(new URL("hurt.json",root),"application/json",440,{signal});if(await winnerDigest(meta)!==pin)throw Error("hurt registrations");
  const m=JSON.parse(new TextDecoder().decode(meta)),b=await readWinnerAssetBytes(new URL("hurt.png",root),"image/png",3144,{signal});
  if(await winnerDigest(b)!==m.sheet[2])throw Error("hurt pixels");
  image=await createImageBitmap(new Blob([b],{type:"image/png"}));if(image.width!==54||image.height!==124||signal?.aborted)throw Error("hurt decode");
  const poses=new Map(m.cells.map(([id,sx,sy,sw,sh,x,y])=>[id,Object.freeze({sx,sy,sw,sh,x,y,width:sw,height:sh})]));
  const pack=Object.freeze({image,find(frame){return owned.has(pack)&&Number.isInteger(frame)?poses.get(m.frameIds[frame-950])??null:null;},dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
