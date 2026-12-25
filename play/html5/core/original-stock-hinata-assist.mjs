// Exact original fz/hinata cels and two simultaneous PCM cues from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-hinata-assist/",import.meta.url),pin="b7c69091db82a437566ea53e711c597b19c400e21153e679a2c6cdccbf8adbff",own=new WeakSet(),F=Object.freeze;
export const isOriginalHinataAssist=p=>own.has(p);
export async function loadOriginalHinataAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Hinata original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="hinata-assist/v1"||m.source!=="2d61a48b450a1aa1b65064657bece82212d66cd48d6dfd53f024cd955fa3210d"||
   m.cues[29]?.join()!=="22,23"||Object.keys(m.cues).length!==1||m.sourceFrames!==66||m.remove!==65||m.atlas.width!==250||m.atlas.height!==2983||Object.keys(m.cells).length!==28||
   Object.keys(m.hit).length!==16||m.childTimeline?.join()!=="2,2,2,4,4,4,6,6,6,8,8,8")throw Error("Hinata original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Hinata image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Hinata PCM identity");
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
