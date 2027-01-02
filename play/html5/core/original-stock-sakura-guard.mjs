// Exact authored Sakura F2/#629 guard, not a recycled pose from another fighter.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const live=new WeakSet(),root=new URL("../assets/stock-sakura-guard/",import.meta.url),f=Object.freeze;
export const isOriginalStockSakuraGuard=p=>live.has(p);
export async function loadOriginalStockSakuraGuard({signal}={}){
 let image;
 const read=async(path,type,max,sha)=>{const b=await readWinnerAssetBytes(new URL(path,root),type,max,{signal});if(await winnerDigest(b)!==sha)throw Error("Original Sakura guard digest");return b;};
 try{
  const m=JSON.parse(new TextDecoder().decode(await read("manifest.json","application/json",4096,"2f04ed44f3e91623a5c7963862212efc58cb4111b042f3af5f230464e37dabad")));
  const a=m.atlas;image=await createImageBitmap(new Blob([await read(a.path,"image/png",a.bytes,a.sha256)],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height||signal?.aborted)throw Error("Original Sakura guard atlas");
  const supports=frame=>live.has(pack)&&Number.isInteger(frame)&&frame>=m.start&&frame<=m.end;
  const pack=f({draw(ctx,frame,x,y,d){
    if(!supports(frame)||![x,y].every(Number.isFinite)||![1,-1].includes(d))return false;
    const c=m.cells[m.frames[frame-m.start]];ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);ctx.drawImage(image,...c.crop,...c.dest);}finally{ctx.restore();}return true;
  },dispose(){if(live.delete(pack))image.close();}});
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
