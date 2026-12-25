// Original F2/#642 砍技2, original actor and its two registered effect transforms.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-ichigo-up-j/",import.meta.url),pin="2a4eca44429da1fb2e59716ad4ab8761ec6816213f05b2fcb89b16adb9a1fd2a",owned=new WeakSet();
export const isOriginalIchigoUpJ=p=>owned.has(p);
export async function loadOriginalIchigoUpJ({signal}={}){
 let image=null;
 async function bytes(path,mime,limit,sha){const v=await readWinnerAssetBytes(new URL(path,root),mime,limit,{signal});if(await winnerDigest(v)!==sha)throw Error("Ichigo W+J source pin");return v;}
 try{
  const raw=await bytes("manifest.json","application/json",12000,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.atlas;
  if(m.actor!==642||m.schema!=="ichigo-up-j/v1"||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||m.outer.join()!=="65536,0,0,65536,20,-479")throw Error("Ichigo W+J identity");
  const [png,w1,w2]=await Promise.all([bytes(a.path,"image/png",120000,a.sha256),...([221,230].map(i=>bytes(m.audio[i].path,"audio/wav",m.audio[i].bytes,m.audio[i].sha256)))]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  const audio={};for(const [id,wav] of [[221,w1],[230,w2]]){
   const s=m.audio[id],mono=await new OfflineAudioContext(1,1,s.rate).decodeAudioData(wav.buffer);
   if(mono.sampleRate!==s.rate||mono.length!==s.count||mono.numberOfChannels!==1)throw Error("Original Ichigo W+J PCM");
   audio[id]=mono;
  }
  if(image.width!==a.width||image.height!==a.height||signal?.aborted)throw Error("Original Ichigo W+J dimensions");
  const pack=Object.freeze({audio:Object.freeze(audio),draw(ctx,actor){const f=actor?.frame,layers=m.frames[f];if(!owned.has(pack)||!Number.isInteger(f)||f<238||f>264||!layers||![1,-1].includes(actor.facing))return false;
    ctx.save();try{ctx.translate(actor.renderX??actor.x,actor.renderY??actor.y);ctx.scale(actor.facing,1);for(const [_sid,sx,sy,sw,sh,x,y,scaleX,scaleY] of layers){ctx.save();try{ctx.translate(x,y);ctx.scale(scaleX,scaleY);ctx.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);}finally{ctx.restore();}}}finally{ctx.restore();}return true;},dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
