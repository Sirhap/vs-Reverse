// Verified base Sasuke F2/#548 J2 atlas. Voice events reuse the signed J1 buffers.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sasuke-second-j/",import.meta.url),live=new WeakSet();
const pin="2972d13d86780729bde3aaa3fc1a1214fa5c4cef597b1fc8239175b49e84bcc3";
export const isOriginalSasukeSecondJ=pack=>live.has(pack);
async function verified(path,type,max,hash){
 const bytes=await readWinnerAssetBytes(new URL(path,base),type,max);
 if(await winnerDigest(bytes)!==hash)throw Error("Sasuke J2 asset pin "+path);
 return bytes;
}
export async function loadOriginalSasukeSecondJ(){
 let image=null;
 try{
  const m=JSON.parse(new TextDecoder().decode(await verified("manifest.json","application/json",8192,pin)));
  const a=m.atlas,png=await verified(a.path,"image/png",64000,a.sha256);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  if(image.width!==a.width||image.height!==a.height)throw Error("Sasuke J2 atlas size");
  const pack=Object.freeze({
   draw(ctx,frame,x,y,facing){
    const shape=Number.isInteger(frame)?m.shapes[frame-m.start]:null;
    if(!image||!shape||![1,-1].includes(facing)||!Number.isFinite(x)||!Number.isFinite(y))return false;
    const c=m.cells[shape];
    ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(image,...c.crop,c.x,c.y,c.width,c.height);ctx.restore();
    return true;
   },
   dispose(){if(live.delete(pack)){image?.close();image=null;}}
  });
  live.add(pack);return pack;
 }catch{image?.close();return null;}
}
