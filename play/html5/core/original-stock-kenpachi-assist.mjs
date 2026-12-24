// Exact uploaded fz/kenpachi movie. Atlas rows retain source affine/opacity.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-kenpachi-assist/",import.meta.url),pin="3d2ae3ff0a9dfef5ba4b3ef18bca61f7fded97528c9713dc67ebbc9c6d2ca69c",own=new WeakSet(),F=Object.freeze;
export const isOriginalKenpachiAssist=p=>own.has(p);
export async function loadOriginalKenpachiAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Kenpachi original asset pin "+file);
  return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="kenpachi-assist/v1"||m.source!=="485964d481a66b353fee4fe1dcec3aa0db766c6f0efc12e7e4e729a53fab99c0"||
     m.sourceFrames!==104||m.remove!==103||m.atlas.width!==512||m.atlas.height!==7844||
     Object.keys(m.cells).length!==37||Object.keys(m.hit).join()!=="71,72,73,74,75,76,77")throw Error("Kenpachi original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const image=await createImageBitmap(new Blob([await bytes(row.path,"image/png",200000,row.sha256)],{type:"image/png"}));
   images.set(role,image);if(image.width!==row.width||image.height!==row.height)throw Error("Kenpachi source image extent");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,11025).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==11025||sound.numberOfChannels!==1)throw Error("Kenpachi source PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const marks=Object.fromEntries(Object.entries(m.hit).map(([f,[x,y,width,height]])=>[f,F({x,y,width,height})]));
  const p=F({
   face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,hit:f=>own.has(p)?marks[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy],alpha] of m.rows[f]){
      const [sx,sy,w,h,ox,oy]=m.cells[id];
      ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.globalAlpha*=alpha/256;
       ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);
      }finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const o of images.values())o.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const image of images.values())image.close();return null;}
}
