// Original #642 跳招 body and exact three clipped bitmap paths; source #107 marker is consumed by its detached projectile host.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-ichigo-air-u/",import.meta.url),pin="e96d0b693735080cf13a67a1a90b33303908b7c0f6bda16575456a5a095f7124",owned=new WeakSet();
export const isOriginalIchigoAirU=p=>owned.has(p);
export async function loadOriginalIchigoAirU({signal}={}){
 let image=null;
 async function bytes(path,mime,limit,sha){const v=await readWinnerAssetBytes(new URL(path,root),mime,limit,{signal});if(await winnerDigest(v)!==sha)throw Error("Ichigo air U source pin");return v;}
 try{
  const raw=await bytes("manifest.json","application/json",12000,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.atlas;
  if(m.actor!==642||m.schema!=="ichigo-air-u/v1"||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||m.outer.join()!=="65536,0,0,65536,20,-479"||m.bullet!==107||m.marker.join()!=="45114,46531,-46531,45114,633,673")throw Error("Ichigo air U identity");
  const [png,w1,w2]=await Promise.all([bytes(a.path,"image/png",100000,a.sha256),...([84,87].map(i=>bytes(m.audio[i].path,"audio/wav",m.audio[i].bytes,m.audio[i].sha256)))]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));const audio={};for(const [id,wav] of [[84,w1],[87,w2]]){
   const s=m.audio[id],b=await new OfflineAudioContext(1,1,s.rate).decodeAudioData(wav.buffer);if(b.sampleRate!==s.rate||b.length!==s.count||b.numberOfChannels!==1)throw Error("Original Ichigo air U PCM");audio[id]=b;
  }
  if(image.width!==a.width||image.height!==a.height||signal?.aborted||typeof Path2D!=="function")throw Error("Original Ichigo air U dimensions");
  const clips=Object.fromEntries(Object.entries(m.clips).map(([k,v])=>[k,new Path2D(v)])),pack=Object.freeze({audio:Object.freeze(audio),marker:Object.freeze(m.marker),draw(ctx,v){const f=v?.frame,c=m.frames[f];if(!owned.has(pack)||!Number.isInteger(f)||f<103||f>119||!c||![1,-1].includes(v.facing))return false;
    const [sid,sx,sy,sw,sh,x,y,dx,dy]=c;ctx.save();try{ctx.translate(v.renderX??v.x,v.renderY??v.y);ctx.scale(v.facing,1);ctx.translate(x,y);if(clips[sid])ctx.clip(clips[sid]);ctx.drawImage(image,sx,sy,sw,sh,dx,dy,sw,sh);}finally{ctx.restore();}return true;},dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
