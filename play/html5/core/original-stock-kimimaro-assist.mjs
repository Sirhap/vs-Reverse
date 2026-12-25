// Original fz/kimimaro branch, separate check marker and strike marker.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-kimimaro-assist/",import.meta.url),pin="6287a7bc65b17daf7db392d178dd2772136e0a4a0250160ca0e00be3c75a1fce",own=new WeakSet(),F=Object.freeze;
export const isOriginalKimimaroAssist=p=>own.has(p);
export async function loadOriginalKimimaroAssist({signal}={}){
 const images=new Map();
 async function bytes(file,mime,limit,digest){const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});if(await winnerDigest(raw)!==digest)throw Error("Kimimaro source pin "+file);return raw;}
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="kimimaro-assist/v1"||m.source!=="43bc607635ca483e483f5b9e44d106493dbd6b851f7bc8acc8177a60940c8425"||
   m.sourceFrames!==130||m.missRemove!==65||m.remove!==129||m.branch!==70||m.atlas.width!==310||m.atlas.height!==1579||Object.keys(m.cells).length!==10||
   Object.keys(m.hit).length!==31||Object.keys(m.check).length!==16||Object.keys(m.audio).length!==0||Object.keys(m.cues).length!==0)throw Error("Kimimaro source identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",500000,row.sha256)],{type:"image/png"}));images.set(role,im);
   if(im.width!==row.width||im.height!==row.height)throw Error("Kimimaro source dimensions");
  }
  signal?.throwIfAborted();
  const markers=rows=>Object.fromEntries(Object.entries(rows).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const hit=markers(m.hit),check=markers(m.check);
  function matrix(ctx,[a,b,c,d,x,y]){ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);}
  function paint(ctx,image,id,tm){const [sx,sy,w,h,x,y]=m.cells[id];ctx.save();try{matrix(ctx,tm);ctx.drawImage(image,sx,sy,w,h,x,y,w,h);}finally{ctx.restore();}}
  const pack=F({face:r=>images.get(r)??null,hit:f=>own.has(pack)?hit[f]??null:null,check:f=>own.has(pack)?check[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const image=images.get("actor");ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,tm,alpha] of m.rows[f]){if(alpha===0)continue;ctx.save();try{ctx.globalAlpha*=alpha/256;paint(ctx,image,id,tm);}finally{ctx.restore();}}
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
