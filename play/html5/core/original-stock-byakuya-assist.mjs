// Original fz/byakuya branch, separate check marker and strike marker.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-byakuya-assist/",import.meta.url),pin="3c7620828ee1c97ca9de908e1100cb7a242769945e675744df73594bf3dc7dad",own=new WeakSet(),F=Object.freeze;
export const isOriginalByakuyaAssist=p=>own.has(p);
export async function loadOriginalByakuyaAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(file,mime,limit,digest){const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});if(await winnerDigest(raw)!==digest)throw Error("Byakuya source pin "+file);return raw;}
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="byakuya-assist/v1"||m.source!=="c6a3108642df3438eb821b2b996c2a72d8aa59b2144a8282178842ad166247f3"||
   m.sourceFrames!==85||m.remove!==84||m.explicitFinish!==85||m.branch!==52||m.missBranch!==53||m.childStop!==9||m.childEnd!==10||m.childRemove!==14||m.childExplicitRemove!==15||
   m.atlas.width!==614||m.atlas.height!==1243||Object.keys(m.cells).length!==5||Object.keys(m.hit).join()!=="5,6,7,8"||
   Object.keys(m.check).join()!=="50"||Object.keys(m.child).length!==14||m.mask.shape!==1||m.mask.rect.join()!=="-292.05,-263,37.05,68.75")throw Error("Byakuya source identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",2000000,row.sha256)],{type:"image/png"}));images.set(role,im);
   if(im.width!==row.width||im.height!==row.height)throw Error("Byakuya source dimensions");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const a=await new OfflineAudioContext(2,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+4*row.count,row.sha256)).buffer);
   if(a.length!==row.count||a.sampleRate!==row.hz||a.numberOfChannels!==2)throw Error("Byakuya source PCM");sounds.set(+id,a);
  }
  signal?.throwIfAborted();
  const markers=rows=>Object.fromEntries(Object.entries(rows).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const hit=markers(m.hit),check=markers(m.check);
  function matrix(ctx,[a,b,c,d,x,y]){ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);}
  function paint(ctx,image,id,tm,alpha=1){const [sx,sy,w,h,x,y]=m.cells[id];ctx.save();try{matrix(ctx,tm);ctx.globalAlpha*=alpha;ctx.drawImage(image,sx,sy,w,h,x,y,w,h);}finally{ctx.restore();}}
  function place(ctx,x,y,direct,fn){ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;fn();}finally{ctx.restore();}}
  const pack=F({face:r=>images.get(r)??null,sounds:f=>F((m.cues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),childSounds:f=>F((m.childCues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),
   hit:f=>own.has(pack)?hit[f]??null:null,check:f=>own.has(pack)?check[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const [clip,art]=m.rows[f],r=m.mask.rect;
    place(ctx,x,y,direct,()=>{ctx.beginPath();ctx.rect(r[0]*clip[0]/65536+clip[4]/20,r[1]*clip[3]/65536+clip[5]/20,r[2]*clip[0]/65536,r[3]*clip[3]/65536);ctx.clip();paint(ctx,images.get("actor"),3,art);});
    return true;
   },
   drawAttacker(ctx,f,x,y,direct){
    if(!own.has(pack)||!Object.hasOwn(m.child,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const [id,tm,alpha]=m.child[f];if(alpha===0)return true;place(ctx,x,y,direct,()=>paint(ctx,images.get("actor"),id,tm,alpha));return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
