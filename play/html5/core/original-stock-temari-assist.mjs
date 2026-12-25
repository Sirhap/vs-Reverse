// Exact original fz/temari cels and two simultaneous PCM cues from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-temari-assist/",import.meta.url),pin="e3518ed3f452bf4604118a70b16d1ee11e1c89b9a98241285c7d069db24cb302",own=new WeakSet(),F=Object.freeze;
export const isOriginalTemariAssist=p=>own.has(p);
export async function loadOriginalTemariAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Temari original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="temari-assist/v1"||m.source!=="846c9f3441c5f4902b1fd90f0fa7ff5abe95a8bd6d5f9add58a5aa6d188dba59"||
   m.cues[38]?.join()!=="84,85"||Object.keys(m.cues).length!==1||m.sourceFrames!==80||m.remove!==79||m.atlas.width!==91||m.atlas.height!==7636||Object.keys(m.cells).length!==47||
   m.bullet?.symbol!==83||m.bullet.sourceFrames!==66||m.bullet.remove!==65||m.bullet.spawnFrame!==38||m.bullet.start!==20||m.bullet.hit!==1||m.bullet.hits!==-1||m.bullet.poses.length!==66)throw Error("Temari original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Temari image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Temari PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const bullet=F({...m.bullet,box:F(m.bullet.box),poses:F(m.bullet.poses)});
  const p=F({
   face:r=>images.get(r)??null,sounds:f=>F((m.cues[f]??[]).map(id=>F({id,buffer:sounds.get(id)}))),bullet:()=>own.has(p)?bullet:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.rows,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     for(const [id,[a,b,c,d,dx,dy]] of m.rows[f]){
      const [sx,sy,w,h,ox,oy]=m.cells[id];
      ctx.save();try{ctx.transform(a/65536,b/65536,c/65536,d/65536,dx/20,dy/20);ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}
     }
    }finally{ctx.restore();}return true;
   },
   drawBullet(ctx,f,x,y,direct){
    if(!own.has(p)||!Number.isInteger(f)||f<1||f>=bullet.remove||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    const [sx,sy,w,h,ox,oy]=m.cells[bullet.poses[f-1]];
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
