// Exact original fz/ino cels and two simultaneous PCM cues from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-ino-assist/",import.meta.url),pin="ff87cb393ca0bf517f9f1d5507dd4f1b5ff1c11df8d690048b91eff668cb4e9e",own=new WeakSet(),F=Object.freeze;
export const isOriginalInoAssist=p=>own.has(p);
export async function loadOriginalInoAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Ino original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="ino-assist/v1"||m.source!=="f42280e4831b5ec590a0519bafb9705c2cbab9d53315752cc44c2ab106fa9dad"||
   m.cues[38]?.join()!=="49,50"||Object.keys(m.cues).length!==1||m.sourceFrames!==73||m.remove!==72||m.atlas.width!==1574||m.atlas.height!==13276||Object.keys(m.cells).length!==39||
   Object.keys(m.hit).length!==2)throw Error("Ino original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Ino image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Ino PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const marks=Object.fromEntries(Object.entries(m.hit).map(([f,[id,x,y,width,height]])=>[f,F({id,x,y,width,height})]));
  const p=F({
   face:r=>images.get(r)??null,sounds:f=>F((m.cues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),hit:f=>own.has(p)?marks[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy]] of m.rows[f]){
      const [sx,sy,w,h,ox,oy]=m.cells[id];
      ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
