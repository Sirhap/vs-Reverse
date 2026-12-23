// Original #952 F10–26 only; F27 is a loop callback, not a drawable pose.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-rukia-shikai/",import.meta.url),owned=new WeakSet();
export const isOriginalStockRukiaShikaiWalk=s=>owned.has(s);
export async function loadOriginalStockRukiaShikaiWalk({signal}={}){
 if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
 let image;
 try{
  const read=(name,mime,limit)=>readWinnerAssetBytes(new URL(name,dir),mime,limit,{signal});
  const json=await read("walk.json","application/json",1575);
  if(await winnerDigest(json)!=="a333d4fb0c29fb4a837a39a4e2b6a8e3b9f46a551e255389fe513a9f3ae34555")throw Error("walk registrations");
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(json)),png=await read("walk.png","image/png",6366);
  if(await winnerDigest(png)!==m.image.sha256)throw Error("walk pixels");
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==m.image.width||image.height!==m.image.height||signal?.aborted)throw Error("walk decode");
  const cells=new Map(m.cells.map(c=>[c.shape,Object.freeze({...c,width:c.sw,height:c.sh})]));
  const pack=Object.freeze({image,find(frame){return owned.has(pack)&&Number.isInteger(frame)?cells.get(m.frames[frame-10])??null:null;},
    dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
