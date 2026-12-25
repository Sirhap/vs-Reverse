// Exact original fz/rangiku cels and two original raw PCM cues from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-rangiku-assist/",import.meta.url),pin="27bd50e19bce3ff2c99b35daea413caf20ea13ad031a67c63dcdb3e03e47b2c9",own=new WeakSet(),F=Object.freeze;
export const isOriginalRangikuAssist=p=>own.has(p);
export async function loadOriginalRangikuAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Rangiku original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="rangiku-assist/v1"||m.source!=="a05d8fb27ba12cbe962a6da57c215ec64a054f0dbb631bc97f365ab2927fbd06"||
   m.cues[37]?.join()!=="15"||m.cues[45]?.join()!=="31"||Object.keys(m.cues).length!==2||m.sourceFrames!==110||m.remove!==109||m.atlas.width!==106||m.atlas.height!==579||Object.keys(m.cells).length!==13||
   m.attacker?.symbol!==30||m.attacker.sourceFrames!==40||m.attacker.remove!==39||m.attacker.spawnFrame!==45||m.attacker.targetOffset.join()!=="0,-25"||m.attacker.applyG!==false||m.attacker.hits.length!==31||m.attacker.poses.length!==40)throw Error("Rangiku original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Rangiku image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Rangiku PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const spec=F({...m.attacker,box:F(m.attacker.box),targetOffset:F(m.attacker.targetOffset),hits:F(m.attacker.hits),poses:F(m.attacker.poses.map(p=>p?F([p[0],F(p[1]),p[2]]):null))});
  const p=F({
   face:r=>images.get(r)??null,sounds:f=>F((m.cues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),attacker:()=>own.has(p)?spec:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy]] of m.rows[f]){
      const [sx,sy,w,h,ox,oy]=m.cells[id];
      ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   drawAttacker(ctx,f,x,y,direct){
    if(!own.has(p)||!Number.isInteger(f)||f<1||f>=spec.remove||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const [id,[a,b,c,d,dx,dy],alpha]=spec.poses[f-1], [sx,sy,w,h,ox,oy]=m.cells[id];
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.globalAlpha*=alpha/256;ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
