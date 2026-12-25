// Original #642 招3 body and exact shape310 clipped bitmap path; source #107 marker is consumed by its detached projectile host.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-ichigo-up-u/",import.meta.url),pin="1cbeb8e5eddaafe4a0aa11dc8eb248babd0d0a82c392c40b4033971ebff44ca1",owned=new WeakSet();
export const isOriginalIchigoUpU=p=>owned.has(p);
export async function loadOriginalIchigoUpU({signal}={}){
 let image=null;
 async function bytes(path,mime,limit,sha){const v=await readWinnerAssetBytes(new URL(path,root),mime,limit,{signal});if(await winnerDigest(v)!==sha)throw Error("Ichigo W+U source pin");return v;}
 try{
  const raw=await bytes("manifest.json","application/json",12000,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.atlas;
  if(m.actor!==642||m.schema!=="ichigo-up-u/v1"||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||m.outer.join()!=="65536,0,0,65536,20,-479"||m.bullet!==107||m.marker.join()!=="36420,-53915,-53915,-36420,1105,-1302")throw Error("Ichigo W+U identity");
  const [png,w1,w2]=await Promise.all([bytes(a.path,"image/png",100000,a.sha256),...([84,87].map(i=>bytes(m.audio[i].path,"audio/wav",m.audio[i].bytes,m.audio[i].sha256)))]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));const audio={};for(const [id,wav] of [[84,w1],[87,w2]]){
   const s=m.audio[id],b=await new OfflineAudioContext(1,1,s.rate).decodeAudioData(wav.buffer);if(b.sampleRate!==s.rate||b.length!==s.count||b.numberOfChannels!==1)throw Error("Original Ichigo W+U PCM");audio[id]=b;
  }
  if(image.width!==a.width||image.height!==a.height||signal?.aborted||typeof Path2D!=="function")throw Error("Original Ichigo W+U dimensions");
  const clip=new Path2D(m.clip310),pack=Object.freeze({audio:Object.freeze(audio),marker:Object.freeze(m.marker),draw(ctx,v){const f=v?.frame,c=m.frames[f];if(!owned.has(pack)||!Number.isInteger(f)||f<368||f>390||!c||![1,-1].includes(v.facing))return false;
    const [sid,sx,sy,sw,sh,x,y,dx,dy]=c;ctx.save();try{ctx.translate(v.renderX??v.x,v.renderY??v.y);ctx.scale(v.facing,1);ctx.translate(x,y);if(sid===310)ctx.clip(clip);ctx.drawImage(image,sx,sy,sw,sh,dx,dy,sw,sh);}finally{ctx.restore();}return true;},dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
