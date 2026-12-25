// Original #642 跳砍 placements and clipped #73 cue; loaded independently from ground attack.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-ichigo-air-j/",import.meta.url),pin="b0569e6d72812e49b232a58ecbfe9a6d82b7e3c512acf6154714d2e7f8a5f092",owned=new WeakSet();
export const isOriginalIchigoAirJ=p=>owned.has(p);
export async function loadOriginalIchigoAirJ({signal}={}){
 let image=null;
 async function bytes(path,mime,limit,sha){const v=await readWinnerAssetBytes(new URL(path,root),mime,limit,{signal});if(await winnerDigest(v)!==sha)throw Error("Ichigo air J source pin");return v;}
 try{
  const raw=await bytes("manifest.json","application/json",10000,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.atlas,s=m.audio;
  if(m.actor!==642||m.schema!=="ichigo-air-j/v1"||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||m.outer.join()!=="65536,0,0,65536,20,-479"||m.marker.join()!=="48976,0,0,80168,1,-319")throw Error("Ichigo air J identity");
  const [png,wav]=await Promise.all([bytes(a.path,"image/png",100000,a.sha256),bytes(s.path,"audio/wav",s.bytes,s.sha256)]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));const ctx=new OfflineAudioContext(1,1,s.rate),full=await ctx.decodeAudioData(wav.buffer);
  if(full.length!==8064||full.sampleRate!==44100||full.numberOfChannels!==1||s.inPoint!==5286||s.played!==2778||image.width!==a.width||image.height!==a.height||signal?.aborted)throw Error("Ichigo air J PCM/dimensions");
  const tail=ctx.createBuffer(1,s.played,s.rate);tail.copyToChannel(full.getChannelData(0).subarray(s.inPoint),0);
  const pack=Object.freeze({audio:tail,marker:Object.freeze(m.marker),draw(ctx,v){const f=v?.frame,c=m.frames[f];if(!owned.has(pack)||!Number.isInteger(f)||f<87||f>98||!c||![1,-1].includes(v.facing))return false;
   const [sx,sy,sw,sh,x,y]=c;ctx.save();try{ctx.translate(v.renderX??v.x,v.renderY??v.y);ctx.scale(v.facing,1);ctx.drawImage(image,sx,sy,sw,sh,x,y,sw,sh);}finally{ctx.restore();}return true;},dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
