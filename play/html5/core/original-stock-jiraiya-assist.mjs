// Exact original fz/jiraiya cels, Flash color transforms and PCM from the uploaded archive.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const base=new URL("../assets/stock-jiraiya-assist/",import.meta.url),pin="23f77fe933aa79fde049bfb7e3760961fef2d0be0bf7edc85a40c2ed5ae6e92a",own=new WeakSet(),F=Object.freeze;
export const isOriginalJiraiyaAssist=p=>own.has(p);
export async function loadOriginalJiraiyaAssist({signal}={}){
 const images=new Map(),sounds=new Map();
 const bytes=async(file,mime,max,digest)=>{
  const raw=await readWinnerAssetBytes(new URL(file,base),mime,max,{signal});
  if(await winnerDigest(raw)!==digest)throw Error("Jiraiya original asset pin "+file);return raw;
 };
 try{
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",32768,pin)));
  if(m.schema!=="jiraiya-assist/v1"||m.source!=="97ccd80ab1161cc05afaaac50be523d35ac07799ac8d8df3e267942c438241c6"||
   m.sourceFrames!==86||m.remove!==85||m.atlas.width!==267||m.atlas.height!==3142||Object.keys(m.cells).length!==30||
   Object.keys(m.hit).length!==22||m.cues[41]!==21||m.poses[34]!==null)throw Error("Jiraiya original identity");
  for(const [role,row] of Object.entries({actor:m.atlas,...m.faces})){
   const im=await createImageBitmap(new Blob([await bytes(row.path,"image/png",1000000,row.sha256)],{type:"image/png"}));
   images.set(role,im);if(im.width!==row.width||im.height!==row.height)throw Error("Jiraiya image bounds");
  }
  for(const [id,row] of Object.entries(m.audio)){
   const sound=await new OfflineAudioContext(1,1,row.hz).decodeAudioData((await bytes(row.path,"audio/wav",44+2*row.count,row.sha256)).buffer);
   if(sound.length!==row.count||sound.sampleRate!==row.hz||sound.numberOfChannels!==1)throw Error("Jiraiya PCM identity");
   sounds.set(+id,sound);
  }
  signal?.throwIfAborted();
  const marks=Object.fromEntries(Object.entries(m.hit).map(([f,[id,x,y,width,height]])=>[f,F({id,x,y,width,height})]));
  const p=F({
   face:r=>images.get(r)??null,sound:f=>sounds.get(m.cues[f])??null,hit:f=>own.has(p)?marks[f]??null:null,
   drawActor(ctx,f,x,y,direct){
    if(!own.has(p)||!Object.hasOwn(m.poses,f)||![x,y].every(Number.isFinite)||![1,-1].includes(direct))return false;
    ctx.save();try{ctx.translate(x,y);ctx.scale(direct,1);ctx.imageSmoothingEnabled=false;
     const id=m.poses[f];if(id!==null){const [sx,sy,w,h,ox,oy]=m.cells[id];ctx.drawImage(images.get("actor"),sx,sy,w,h,ox,oy,w,h);}
    }finally{ctx.restore();}return true;
   },
   dispose(){if(own.delete(p)){for(const im of images.values())im.close();images.clear();sounds.clear();}},
  });own.add(p);return p;
 }catch{for(const im of images.values())im.close();return null;}
}
