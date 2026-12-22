// Original assist ID sai, not a playable fighter. The detached ink timeline
// has four real empty active frames (23–26); it is not recycled at first blank.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sai-assist/",import.meta.url);
const files=[
 ["timeline.json","application/json",4568,"9e75e33f1fb86843e07cfbc1b61f491250647128ea2b20fba6efb14925929e45"],
 ["atlas.png","image/png",94556,"71f651b06a54db180ae86348c308f5dd15333090aae8871aa0c70154bbf5254f"],
 ["ink.wav","audio/wav",33308,"4d696661a8f363a97e04780fe7f41f6b43439f5e13e611bf1ad9384a348c81a8"]];
const owners=new WeakSet();
function lock(v){if(v&&typeof v==="object"){Object.values(v).forEach(lock);Object.freeze(v);}return v;}
export const isStockSaiMedia=p=>owners.has(p);
export async function loadStockSaiMedia({signal}={}){
 let atlas;
 try{
  const [data,png,wav]=await Promise.all(files.map(async ([path,type,n,pin])=>{
   const bytes=await readWinnerAssetBytes(new URL(path,base),type,n,{signal});
   if(bytes.length!==n||await winnerDigest(bytes)!==pin)throw Error("Unexpected Sai "+path);
   return bytes;
  }));
  const {cells,actor,ink}=JSON.parse(new TextDecoder().decode(data));
  atlas=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(atlas.width!==520||atlas.height!==1200)throw Error("Unexpected Sai atlas");
  signal?.throwIfAborted();
  const pack=Object.freeze({cells:lock(cells),frames:lock({actor,ink}),atlas,audio:Object.freeze({30:wav.buffer}),
   dispose:()=>{if(owners.delete(pack))atlas.close();}});owners.add(pack);return pack;
 }catch{atlas?.close();return null;}
}
export function paintStockSaiCel(ctx,pack,kind,frame,x,y,direct){
 if(!owners.has(pack)||!(kind==="actor"||kind==="ink")||!Number.isInteger(frame)||![1,-1].includes(direct))return false;
 const pose=pack.frames[kind][frame-(kind==="actor"?2:1)];if(!pose)return false;
 const cell=pack.cells[pose.id],[sx,sy,w,h]=cell.rect;
 ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.drawImage(pack.atlas,sx,sy,w,h,cell.xy[0]+pose.xy[0],cell.xy[1]+pose.xy[1],w,h);}
 finally{ctx.restore();}return true;
}
