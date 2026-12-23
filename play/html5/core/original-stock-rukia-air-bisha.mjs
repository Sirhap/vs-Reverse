// Independent #499 空中必杀 art; only first-form portrait and four already verified sounds are shared.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {isOriginalStockRukiaGroundBisha} from "./original-stock-rukia-ground-bisha.mjs";
const root=new URL("../assets/stock-rukia-air-bisha/",import.meta.url),owners=new WeakSet();
export const isOriginalStockRukiaAirBisha=p=>owners.has(p);
export async function loadOriginalStockRukiaAirBisha({signal}={}){
 if(signal?.aborted||root.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
 let image;
 try{
   const read=(name,mime,max)=>readWinnerAssetBytes(new URL(name,root),mime,max,{signal});
   const raw=await read("manifest.json","application/json",4000);
   if(await winnerDigest(raw)!=="8f66a648ba72bfc50238e5589ee3ec81210b557b81a919756759e489154be84f")throw Error("air bisha trace");
   const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw));
   if(m.schema!=="bvn33-stock-rukia-air-bisha/v1"||m.actor!==499||m.outerFrame!==2||m.label!=="空中必杀"||
      m.first!==635||m.last!==699||m.idleCallback!==700||m.frames.length!==65||m.cells.length!==9||
      m.art.width!==268||m.art.height!==2467||m.art.file!=="rukia.png")throw Error("air bisha pose identity");
   const png=await read("rukia.png","image/png",120000);
   if(await winnerDigest(png)!==m.art.sha256)throw Error("air bisha art");
   image=await createImageBitmap(new Blob([png],{type:"image/png"}));
   if(signal?.aborted||image.width!==268||image.height!==2467)throw Error("air bisha dimensions");
   const cells=m.cells.map(c=>Object.freeze({...c,width:c.sw,height:c.sh}));
   const pack=Object.freeze({image,find:f=>owners.has(pack)&&Number.isInteger(f)&&f>=635&&f<=699?cells[m.frames[f-635]]:null,
     dispose(){if(owners.delete(pack))image.close();}});
   owners.add(pack);return pack;
 }catch{image?.close();return null;}
}
export function readStockRukiaAirBishaCues(air,shared,f){
 if(!owners.has(air)||!isOriginalStockRukiaGroundBisha(shared))return null;
 const sounds=f===637?[284,8]:f===675?[285]:f===680?[82]:[];
 return sounds.map(id=>[id,shared.sound(id)]);
}
