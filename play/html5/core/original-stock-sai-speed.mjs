import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-sai-speed/",import.meta.url),owned=new WeakSet();
const paths=[
 ["manifest.json","application/json",7762,"9384729993c1d49299658abbf48a4952e6c54c7651a33699b84bf0309ea2a8f8"],
 ["grant.png","image/png",99912,"390281ca6aa856dc7c77780db4e85d2cc568819fde1e8b6a7d79763cb1ea969c"],
 ["sustain.png","image/png",5587,"0b2d6d797e19857440902368ebbb7553577bfc194aff418b4e3a2d5b577a95a3"],
 ["face.png","image/png",1326,"f055ce8e7403d4c4cd7256e154320783b5f416da8bbca300f6ff0d9c0e060745"]];
export const isSaiSpeedMedia=p=>owned.has(p);
export async function loadSaiSpeedMedia({signal}={}){
 const opened=[];
 try{
  const data=await Promise.all(paths.map(async ([name,mime,bytes,pin])=>{
   const a=await readWinnerAssetBytes(new URL(name,base),mime,bytes,{signal});if(await winnerDigest(a)!==pin)throw Error(name);return a;
  }));
  const m=JSON.parse(new TextDecoder().decode(data[0]));
  for(const a of data.slice(1))opened.push(await createImageBitmap(new Blob([a],{type:"image/png"})));
  signal?.throwIfAborted();
  const p=Object.freeze({face:opened[2],draw(ctx,kind,age,x,y,facing=1){
   if(!owned.has(p)||!["grant","sustain"].includes(kind)||!Number.isInteger(age)||age<0)return false;
   const rec=m.effects[kind];if(kind==="grant"&&age>=rec.removeAtAnimateCallback)return false;
   const frame=kind==="grant"?Math.max(1,age):Math.max(0,age-1)%rec.loopPeriod+1;
   const c=rec.art.cells[rec.frameCells[frame-1]];
   ctx.save();try{ctx.translate(x,y);ctx.scale(kind==="grant"?1:facing,1);ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;
    ctx.drawImage(opened[kind==="grant"?0:1],c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
   }finally{ctx.restore();}return true;
  },dispose(){if(owned.delete(p))opened.splice(0).forEach(i=>i.close());}});owned.add(p);return p;
 }catch{opened.forEach(i=>i.close());return null;}
}
