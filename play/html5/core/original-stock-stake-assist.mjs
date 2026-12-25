// Exact original fz/stake cels, Flash color transforms and PCM from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-stake-assist/",import.meta.url),pin="df8ef7d305446a7cceab5105f8c06228086e762010a8e63674dce715aea2035b",own=new WeakSet(),F=Object.freeze;
export const isOriginalStakeAssist=p=>own.has(p);
export async function loadOriginalStakeAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Stake original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="stake-assist/v1"||m.source!=="e1b81c0880306cc1c7c44392afb8372450fa64b9269eec9f8ad30b90fca5bfb5"||
   m.sourceFrames!==84||m.remove!==83||m.atlas.width!==302||m.atlas.height!==5060||Object.keys(m.cells).length!==30||
   Object.keys(m.hit).length!==9)throw Error("Stake original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Stake image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Stake PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const marks=Object.fromEntries(Object.entries(m.hit).map(([f,[id,x,y,width,height]])=>[f,F({id,x,y,width,height})]));
  const p=F({
   face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,hit:f=>own.has(p)?marks[f]??null:null,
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
