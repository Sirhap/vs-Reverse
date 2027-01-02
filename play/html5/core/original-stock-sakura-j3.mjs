import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sakura-j3/",import.meta.url),live=new WeakSet();
export const SAKURA_J3_PIN="63162880717471c42a7c3e1eb5cc09444e760bbf9c20e4d99ec1421958badf50";
const pngPin="8c1b2d2aa7189edaea59495846736fea41f92f43fca71b47e62ffe096752b111";
export const isOriginalStockSakuraJ3=p=>live.has(p);
export async function loadOriginalStockSakuraJ3({signal}={}){
 let image=null;try{
  const read=async(file,mime,bytes,pin)=>{const b=await readWinnerAssetBytes(new URL(file,base),mime,bytes,{signal});if(b.length!==bytes||await winnerDigest(b)!==pin)throw Error("Sakura J3 source");return b;};
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await read("manifest.json","application/json",6994,SAKURA_J3_PIN)));
  if(m.actor!==629||m.schema!=="bvn33-sakura-j3/v1"||m.cells.length!==33||m.image.sha256!==pngPin||m.cues[212]!==58||m.cues[218]!==137)throw Error("Sakura J3 layout");
  const png=await read("j3.png","image/png",4857,pngPin);image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(signal?.aborted||image.width!==78||image.height!==523)throw Error("Sakura J3 atlas");
  const cell=f=>Number.isInteger(f)&&f>=210&&f<243?m.cells[f-210]:null;
  const pack=Object.freeze({draw(ctx,{frame,x,y,facing}){const r=cell(frame);if(!live.has(pack)||!r||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return false;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,...r.src,...r.dest);}finally{ctx.restore();}return true;},
   body({frame,x,y,facing}){if(!live.has(pack)||!cell(frame)||![x,y].every(Number.isFinite)||![1,-1].includes(facing))return null;const [l,t,w,h]=m.body;return {left:x+(facing===1?l:-l-w),top:y+t,right:x+(facing===1?l+w:-l),bottom:y+t+h};},
   dispose(){if(live.delete(pack))image?.close();image=null;}});
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
