// Original fz/nemu branch, separate check marker and strike marker.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-nemu-assist/",import.meta.url),pin="0b30dfa1b0df11a7d60be9121304aca58898edf4c2e83e0143bb38e91cea994b",own=new WeakSet(),F=Object.freeze;
export const isOriginalNemuAssist=p=>own.has(p);
export async function loadOriginalNemuAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(file,mime,limit,digest){const raw=await readWinnerAssetBytes(new URL(file,base),mime,limit,{signal});if(await winnerDigest(raw)!==digest)throw Error("Nemu source pin "+file);return raw;}
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="nemu-assist/v1"||m.source!=="d7e901d782d574fef01b4a0181802e97395ce837122f521143965beb31b3db09"||
   m.sourceFrames!==101||m.missRemove!==72||m.remove!==100||m.branch!==50||m.combo!==75||m.atlas.width!==53||m.atlas.height!==708||Object.keys(m.cells).length!==17||
   Object.keys(m.hit).join()!=="51,52,53,57,58,59,84,85,86"||Object.keys(m.check).length!==18||m.child.length!==8||m.shadow.offset.join()!=="100,-50,100"||m.audio[17].outPoint44!==5286)throw Error("Nemu source identity");
  for(const [role,row] of Object.entries({actor:m.atlas,shadow:m.shadow,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",100000,row.sha256)],{type:"image/png"}));images.set(role,im);
   if(im.width!==row.width||im.height!==row.height)throw Error("Nemu source dimensions");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const a=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(a.length!==row.count||a.sampleRate!==row.hz||a.numberOfChannels!==1)throw Error("Nemu source PCM");sounds.set(+id,a);
  }
  signal?.throwIfAborted();
  const markers=rows=>Object.fromEntries(Object.entries(rows).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const hit=Object.fromEntries(Object.entries(m.hit).map(([f,[id,x,y,width,height]])=>[f,F({id,x,y,width,height})])),check=markers(m.check);
  function matrix(ctx,[a,b,c,d,x,y]){ctx.transform(a/65536,b/65536,c/65536,d/65536,x/20,y/20);}
  function paint(ctx,image,id,tm){const [sx,sy,w,h,x,y]=m.cells[id];ctx.save();try{matrix(ctx,tm);ctx.drawImage(image,sx,sy,w,h,x,y,w,h);}finally{ctx.restore();}}
  const pack=F({face:r=>images.get(r)??null,sounds:f=>F((m.cues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),hit:f=>own.has(pack)?hit[f]??null:null,check:f=>own.has(pack)?check[f]??null:null,
   drawActor(ctx,f,x,y,direct,shadow=false){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const image=images.get(shadow?"shadow":"actor");ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,tm] of m.rows[f])if(id!==11)paint(ctx,image,id,tm);else{const [sym,child]=m.child[(f-31)%8];ctx.save();try{matrix(ctx,tm);paint(ctx,image,sym,child);}finally{ctx.restore();}}
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
