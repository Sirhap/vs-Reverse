// Exact original multi-hit fz/tsuchikage movie, including authored white cels
// and frame-specific sound envelopes/outPoints from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-tsuchikage-assist/",import.meta.url),pin="a9b041117b018f789502d56889efa2d52a3111982a6187d1023264cb72106d95",own=new WeakSet(),F=Object.freeze;
export const isOriginalTsuchikageAssist=p=>own.has(p);
export async function loadOriginalTsuchikageAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Tsuchikage original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="tsuchikage-assist/v1"||m.source!=="a5d8862da86c861a0118d4d3f31f72ccd947bec57280644cdcafc3468cd8f846"||
   m.sourceFrames!==66||m.remove!==65||m.atlas.width!==306||m.atlas.height!==4368||Object.keys(m.cells).length!==27||
   Object.keys(m.hit).length!==19||m.cues[32]?.join()!=="18,19"||m.cues[50]?.join()!=="42")throw Error("Tsuchikage original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Tsuchikage image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Tsuchikage PCM identity");
   if(!row.envelope){sounds.set(+id,sound);continue;}
   const levels=row.envelope;if(levels.join()!==({19:[20369,20665],42:[15941,16236]}[id]??[]).join())throw Error("Tsuchikage source envelope");
   const stereo=new AudioBuffer({length:sound.length,sampleRate:sound.sampleRate,numberOfChannels:2});
   for(const [ch,gain] of levels.entries()){
    const raw=sound.getChannelData(0),out=stereo.getChannelData(ch);
    for(let i=0;i<out.length;i++)out[i]=raw[i]*gain/32768;
   }sounds.set(+id,stereo);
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
