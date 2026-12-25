// Original #642 ground 招2/招21: bitmap/JPEG3 layers and source-relative signed marker data.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-ichigo-down-u/",import.meta.url),pin="3ddb6d632b64e04d095a0c4fd3772270f605551c281c84a648a092adb55a0669",owned=new WeakSet();
export const isOriginalIchigoDownU=p=>owned.has(p);
export async function loadOriginalIchigoDownU({signal}={}){
 let image=null;
 async function bytes(path,mime,limit,sha){const v=await readWinnerAssetBytes(new URL(path,root),mime,limit,{signal});if(await winnerDigest(v)!==sha)throw Error("Ichigo S+U source pin");return v;}
 try{
  const raw=await bytes("manifest.json","application/json",12000,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.atlas,s=m.audio;
  if(m.actor!==642||m.schema!=="ichigo-down-u/v1"||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||m.outer.join()!=="65536,0,0,65536,20,-479"||m.skippedCue.inPoint44!==m.skippedCue.sourceSamples*2)throw Error("Ichigo S+U identity");
  const [png,wav]=await Promise.all([bytes(a.path,"image/png",180000,a.sha256),bytes(s.path,"audio/wav",s.bytes,s.sha256)]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));const audio=await new OfflineAudioContext(1,1,s.rate).decodeAudioData(wav.buffer);
  if(image.width!==a.width||image.height!==a.height||audio.sampleRate!==s.rate||audio.length!==s.count||audio.numberOfChannels!==1||signal?.aborted)throw Error("Original Ichigo S+U dimensions/PCM");
  const pack=Object.freeze({audio,draw(ctx,v){const f=v?.frame,layers=m.frames[f];if(!owned.has(pack)||!Number.isInteger(f)||f<306||f>340||!layers||![1,-1].includes(v.facing))return false;
    ctx.save();try{ctx.translate(v.renderX??v.x,v.renderY??v.y);ctx.scale(v.facing,1);for(const [_sid,sx,sy,sw,sh,x,y,scaleX,scaleY] of layers){ctx.save();try{ctx.translate(x,y);ctx.scale(scaleX,scaleY);ctx.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);}finally{ctx.restore();}}}finally{ctx.restore();}return true;},dispose(){if(owned.delete(pack))image.close();}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
