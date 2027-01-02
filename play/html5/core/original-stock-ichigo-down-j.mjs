// Original F2/#642 砍技1, independent source actor/body and mirrored effect layers.
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
const root=new URL("../assets/stock-ichigo-down-j/",import.meta.url),pin="979b3e473d4c23596c1b72704a6fcf077076e89e1e7634ba1635fc1b1693de14",owned=new WeakSet();
export const isOriginalIchigoDownJ=p=>owned.has(p);
export async function loadOriginalIchigoDownJ({signal}={}){
 let image=null,steelImage=null;
 async function bytes(path,mime,limit,sha){const v=await readWinnerAssetBytes(new URL(path,root),mime,limit,{signal});if(await winnerDigest(v)!==sha)throw Error("Ichigo S+J source pin");return v;}
 try{
  const raw=await bytes("manifest.json","application/json",12000,pin),m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(raw)),a=m.atlas;
  if(m.actor!==642||m.schema!=="ichigo-down-j/v1"||m.source!=="8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2"||m.outer.join()!=="65536,0,0,65536,20,-479")throw Error("Ichigo S+J identity");
  const [png,w1,w2]=await Promise.all([bytes(a.path,"image/png",120000,a.sha256),...([84,172].map(i=>bytes(m.audio[i].path,"audio/wav",m.audio[i].bytes,m.audio[i].sha256)))]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  const audio={};for(const [id,wav] of [[84,w1],[172,w2]]){
   const s=m.audio[id],mono=await new OfflineAudioContext(1,1,s.rate).decodeAudioData(wav.buffer);
   if(mono.sampleRate!==s.rate||mono.length!==s.count||mono.numberOfChannels!==1)throw Error("Original Ichigo S+J PCM");
   if(s.levels){const stereo=new AudioBuffer({length:mono.length,sampleRate:mono.sampleRate,numberOfChannels:2}),input=mono.getChannelData(0);
    s.levels.forEach((level,c)=>{const out=stereo.getChannelData(c);for(let i=0;i<out.length;i++)out[i]=input[i]*level/32768;});audio[id]=stereo;
   }else audio[id]=mono;
  }
  if(image.width!==a.width||image.height!==a.height||signal?.aborted)throw Error("Original Ichigo S+J dimensions");
  const pack=Object.freeze({audio:Object.freeze(audio),draw(ctx,actor){const f=actor?.frame,layers=m.frames[f];if(!owned.has(pack)||!Number.isInteger(f)||f<186||f>226||!layers||![1,-1].includes(actor.facing))return false;
    // SteelHitEffect.setTarget targets only this fighter; keep the signed bitmap
    // intact and reuse the derived +150 RGB atlas throughout the hitstop.
    const paint=actor.steelContactFlash===true?(steelImage??=makeStockShadowAtlas(image,[150,150,150],{allowPartialAlpha:true})):image;
    ctx.save();try{ctx.translate(actor.renderX??actor.x,actor.renderY??actor.y);ctx.scale(actor.facing,1);for(const [_sid,sx,sy,sw,sh,x,y,dir] of layers){ctx.save();try{ctx.translate(x,y);ctx.scale(dir,1);ctx.drawImage(paint,sx,sy,sw,sh,0,0,sw,sh);}finally{ctx.restore();}}}finally{ctx.restore();}return true;},dispose(){if(owned.delete(pack)){image.close();if(steelImage)steelImage.width=steelImage.height=0;}}});
  owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
