// Original transformed actor #952. The swing samples are the same DefineSound
// #72 object as the earlier form; its timeline and every visible cel are not.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {loadOriginalStockRukiaJ1Audio} from "./original-stock-rukia-j1-audio.mjs";
import {loadOriginalStockRukiaShikaiChain} from "./original-stock-rukia-shikai-chain.mjs";
const base=new URL("../assets/stock-rukia-shikai-j1/",import.meta.url),owned=new WeakSet();
export const isOriginalStockRukiaShikaiJ1=p=>owned.has(p);
export async function loadOriginalStockRukiaShikaiJ1({signal}={}){
 if(signal?.aborted||base.origin!==globalThis.location?.origin||!globalThis.crypto?.subtle||!globalThis.createImageBitmap)return null;
 let image,chain;
 try{
   const raw=await readWinnerAssetBytes(new URL("manifest.json",base),"application/json",1024,{signal});
   if(await winnerDigest(raw)!=="e328b64d267e7368ae6b75be5566b47f01f60bc81217b628b628b29b3c5c0679")return null;
   const m=JSON.parse(new TextDecoder("utf8",{fatal:true}).decode(raw));
   const [png,sound]=await Promise.all([readWinnerAssetBytes(new URL("slash.png",base),"image/png",4434,{signal}),loadOriginalStockRukiaJ1Audio()]);
   if(!sound||await winnerDigest(png)!==m.sheet[2])return null;
   chain=await loadOriginalStockRukiaShikaiChain({signal});if(!chain)throw Error("Source transformed chain missing");
   image=await createImageBitmap(new Blob([png],{type:"image/png"}));
   if(signal?.aborted||image.width!==80||image.height!==277)throw Error("Unexpected transformed slash");
   const c=m.cells.map(([shape,sx,sy,sw,sh,x,y])=>Object.freeze({shape,sx,sy,sw,sh,x,y,width:sw,height:sh}));
   const pack=Object.freeze({image,chain,find(actor,frame){return owned.has(pack)&&actor===952&&Number.isInteger(frame)&&frame>=151&&frame<=170?c[Math.min(4,(frame-151)>>1)]:null;},
     cue(actor,frame){return owned.has(pack)&&actor===952&&frame===154?sound:null;},dispose(){if(owned.delete(pack)){image.close();chain.dispose();}}});
   owned.add(pack);return pack;
 }catch{image?.close();chain?.dispose();return null;}
}
