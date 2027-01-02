import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sakura-j2/",import.meta.url),live=new WeakSet();
export const SAKURA_J2_PIN="a3b981f6848496e5be05fedfad6537e0409717595ef4019f1e7bef60933821dc";
const pngPin="36ba986d92178d3bb80315eb36932f6021375a6a680efb40ad91700542063b1c";
export const isOriginalStockSakuraJ2=p=>live.has(p);
export async function loadOriginalStockSakuraJ2({signal}={}){
 let image=null;try{
  const read=async(file,mime,bytes,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,bytes,{signal});if(b.length!==bytes||await winnerDigest(b)!==pin)throw Error("Sakura J2 source");return b;};
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",3842,SAKURA_J2_PIN)));
  if(m.actor!==629||m.schema!=="bvn33-sakura-j2/v1"||m.cells.length!==16||m.image.sha256!==pngPin||m.swing.frame!==186||m.swing.soundId!==45)throw Error("Sakura J2 layout");
  const png=await read("j2.png","image/png",2457,pngPin);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(signal?.aborted||image.width!==70||image.height!==285)throw Error("Sakura J2 atlas");
  const cell=f=>Number.isInteger(f)&&f>=182&&f<198?m.cells[f-182]:null;
  const pack=Object.freeze({draw(ctx,{frame,x,y,facing}){const r=cell(frame);if(!live.has(pack)||!r||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,...r.src,...r.dest);}finally{ctx.restore();}return true;},
   body({frame,x,y,facing}){if(!live.has(pack)||!cell(frame)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return null;const [l,t,w,h]=m.body;return {left:x+(facing===1?l:-l-w),top:y+t,right:x+(facing===1?l+w:-l),bottom:y+t+h};},
   dispose(){if(live.delete(pack))image?.close();image=null;}});
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
