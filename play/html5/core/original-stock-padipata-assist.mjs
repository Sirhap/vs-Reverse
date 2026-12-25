// Exact original fz/ichigo_padipata cels, Flash color transforms and PCM from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-padipata-assist/",import.meta.url),pin="06f28aae4a48594480431d913f8caa1503d129032b4c0135edea93520cd3c396",own=new WeakSet(),F=Object.freeze;
export const isOriginalPadipataAssist=p=>own.has(p);
export async function loadOriginalPadipataAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Padipata original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="padipata-assist/v1"||m.source!=="8cebcbfa2fe1407574f9eb62f7e50f636288cb5c1981571155a1d6762c0b25d3"||
   m.sourceFrames!==68||m.remove!==60||m.atlas.width!==314||m.atlas.height!==1839||Object.keys(m.cells).length!==14||
   Object.keys(m.hit).length!==7||m.black?.join()!=="15,22,26,28,30,32"||m.cues[33]!==18||m.childTimeline?.join()!=="2,2,2,4,4,4,6,6,6,8,8,8")throw Error("Padipata original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Padipata image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Padipata PCM identity");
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
