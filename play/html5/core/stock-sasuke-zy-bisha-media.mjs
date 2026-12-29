import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createSasukeZyBishaPlayback(entry,{getSfxGain}={}){
 const p=entry?.zyGroundBisha,q=entry?.zyUpperBisha,g=createStockBishaCutInPainter(entry?.zyBishaCutIn,p),u=createStockBishaCutInPainter(entry?.zyBishaCutIn,q);
 const hit=getOriginalKonAudioBuffers(entry?.zyBishaAudio);if(!g||!u||!hit?.[8])return null;
 const sounds={8:hit[8],...Object.fromEntries([519,534,551,553].map(f=>[f,p.sound(f)])),...Object.fromEntries([629,630].map(f=>[f,q.sound(f)]))},audio=createLocalRoundAudio(sounds,Object.keys(sounds).map(Number),{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality());let cut=null,painter=null,last=null,ink=0,color=0,cues=[];
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>!!cut,
  advance(animation,a,b,camera){
   if(cut)cut=advanceStockBishaCutIn(cut);ink=Math.max(0,ink-stockShineLoss(quality,animation));const s=a.zyBisha;
   if(!s){cut=null;last=null;return;}if(last===s.frame)return;last=s.frame;
   if(s.bishaEvent==="start"){painter=s.kind==="ground"?g:u;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);}
   if(s.bishaEvent==="end")cut=null;
   for(const f of s.cues){audio.play(f);cues.push(f);}if(s.shine!=null){ink=20;color=s.shine;}
  },
  drawBack:ctx=>cut&&painter.draw(ctx,cut),drawFlash(ctx){if(!ink)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=ink/100;ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},
  read:()=>({face:cut?.frame??null,cues:[...cues],ink,color})
 });
}
