// Original fz/obito.swf, not the independent playable fighter SWF.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-obito-assist/",import.meta.url),pin="310aea29c546240d577b238ed2f481b82c70420aee70baecb3c77e4d0c571874";
const own=new WeakSet(),F=Object.freeze;
export const isOriginalObitoAssist=p=>own.has(p);
export async function loadOriginalObitoAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 async function bytes(path,mime,size,digest){
  const b=await readWinnerAssetBytes(new URL(path,base),mime,size,{signal});if(await winnerDigest(b)!==digest)throw Error("Obito assist original digest");return b;
 }
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="obito-assist/v1"||m.source!=="13881d6ea244b376d8f13ec3d4df071584cc6a6a5ed88419ba4eb4459749beb7"||
   m.sourceFrames!==76||m.remove!==75||m.atlas.width!==252||m.atlas.height!==3430||Object.keys(m.cells).length!==19||m.child.length!==12||
   Object.keys(m.hit).join()!=="47,48,49")throw Error("Obito assist original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",500000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Obito assist original image");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const mono=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(mono.length!==row.count||mono.sampleRate!==row.hz||mono.numberOfChannels!==1)throw Error("Obito assist source PCM");
   if(row.levels){
    if(row.outPoint44*row.hz/44100!==row.count)throw Error("Obito sound envelope outpoint");
    const stereo=new AudioBuffer({length:mono.length,sampleRate:row.hz,numberOfChannels:2});
    row.levels.forEach((gain,i)=>{const raw=mono.getChannelData(0),out=stereo.getChannelData(i);for(let j=0;j<out.length;j++)out[j]=raw[j]*gain/32768;});
    sounds.set(+id,stereo);
   }else sounds.set(+id,mono);
  }
  signal?.throwIfAborted();
  const hit=Object.fromEntries(Object.entries(m.hit).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const matrix=(ctx,[a,b,c,d,dx,dy])=>ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);
  function paint(ctx,id,tm){
   const [sx,sy,w,h,x,y]=m.cells[id];ctx.save();try{matrix(ctx,tm);ctx.drawImage(images.get("actor"),sx,sy,w,h,x,y,w,h);}finally{ctx.restore();}
  }
  const pack=F({face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,hit:f=>own.has(pack)?hit[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(pack)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,tm] of m.rows[f]){
      if(id!==9){paint(ctx,id,tm);continue;}
      const [sym,child]=m.child[(f-4)%12];ctx.save();try{matrix(ctx,tm);paint(ctx,sym,child);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(pack)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(pack);return pack;
 }catch{for(const im of images.values())im.close();return null;}
}
