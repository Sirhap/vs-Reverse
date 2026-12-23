// First-form #499 super: the blue/white eruption is authored on top of the
// actor on depths 27,25,24; #3 is the linked bsface2, not normal I's #2.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const dir=new URL("../assets/stock-rukia-super-bisha/",import.meta.url),owners=new WeakSet();
export const isOriginalStockRukiaSuperBisha=p=>owners.has(p);
export async function loadOriginalStockRukiaSuperBisha({signal}={}){
 if(signal?.aborted||dir.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
 const images=[];
 try{
   const read=async(path,mime,max,pin)=>{const b=await readWinnerAssetBytes(new URL(path,dir),mime,max,{signal});if(await winnerDigest(b)!==pin)throw Error("super media digest");return b;};
   const b=await read("manifest.json","application/json",5000,"dba0ac7f6164759927ee746318172eb69ea44f95f253984bd66e4828e9342225");
   const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(b));
   if(m.schema!=="bvn33-stock-rukia-super-bisha/v1"||m.actor!==499||m.outerFrame!==2||m.label!=="超必杀"||
     m.first!==726||m.last!==822||m.idleCallback!==823||m.frames.length!==97||m.cells.length!==35||m.face.symbol!==3)throw Error("not original super");
   for(const [row,w,h] of [[m.art,991,1851],[m.face,169,120]]){
     const im=await createImageBitmap(new Blob([await read(row.file,"image/png",520000,row.sha256)],{type:"image/png"}));images.push(im);
     if(im.width!==w||im.height!==h)throw Error("super PNG dimensions");
   }
   if(signal?.aborted)throw Error("aborted");
   const cells=m.cells.map(({sx,sy,sw,sh,x,y})=>Object.freeze({sx,sy,sw,sh,x,y,width:sw,height:sh}));
   const pack=Object.freeze({image:images[0],face:images[1],find:f=>owners.has(pack)&&Number.isInteger(f)&&f>=726&&f<=822?cells[m.frames[f-726]]:null,
     dispose(){if(owners.delete(pack))images.forEach(i=>i.close());}});
   owners.add(pack);return pack;
 }catch{images.forEach(i=>i.close());return null;}
}
