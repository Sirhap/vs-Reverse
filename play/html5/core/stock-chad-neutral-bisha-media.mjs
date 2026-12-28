import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createChadNeutralBishaPlayback(entry,{getSfxGain}={}){
 const pack=entry?.chadNeutralBisha;if(!pack)return null;
 const painter=createStockBishaCutInPainter(entry.chadBishaCutIn,pack);if(!painter)return null;
 const audio=createLocalRoundAudio({8:getOriginalKonAudioBuffers(entry.chadBishaAudio)[8],572:pack.sound(572),578:pack.sound(578)},[8,572,578],{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality());let cut=null,last=null,starts=[],blue=0,white=0;
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>cut!==null,
 advance(animation,a,b,camera){if(cut)cut=advanceStockBishaCutIn(cut);const loss=stockShineLoss(quality,animation);blue=Math.max(0,blue-loss);white=Math.max(0,white-loss);const s=a.chadNeutralBisha;if(!s){cut=null;last=null;return;}if(last===s.frame)return;last=s.frame;
  if(s.frame===562){cut=startStockBishaCutIn(a.x,b.x,camera.zoom);starts.push(8);audio.play(8);}
  if(s.frame===575)cut=null;
  for(const cue of s.cues){starts.push(cue);audio.play(cue);}
  if(s.shine){blue=20;white=30;}
 },
 drawBack:ctx=>cut&&painter.draw(ctx,cut),drawShots(ctx,a){for(const s of a.chadBishaShots??[])if(s.phase!=="done")pack.drawProjectile(ctx,s.frame,s.x,s.y,s.facing);},
 drawFlash(ctx){if(!blue&&!white)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=blue/100;ctx.fillStyle="#1bc0fc";ctx.fillRect(0,0,800,600);ctx.globalAlpha=white/100;ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},
 read:()=>({face:cut?.frame??null,starts:[...starts],blue,white})
 });
}
