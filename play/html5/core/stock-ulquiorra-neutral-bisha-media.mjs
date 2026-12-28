import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createUlquiorraNeutralBishaPlayback(entry,{getSfxGain}={}){
 const pack=entry?.ulquiorraNeutralBisha;if(!pack)return null;
 const painter=createStockBishaCutInPainter(entry.ulquiorraCutIn,pack);if(!painter)return null;
 const audio=createLocalRoundAudio({8:getOriginalKonAudioBuffers(entry.ulquiorraBishaAudio)[8],477:pack.sound(477),498:pack.sound(498)},[8,477,498],{getSfxGain});
 let cut=null,last=null,red=0;const starts=[],quality=stockQualityProfile(loadStockQuality());
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>cut!==null,drawBack:ctx=>cut&&painter.draw(ctx,cut),
 advance(animation,a,b,camera){if(cut)cut=advanceStockBishaCutIn(cut);red=Math.max(0,red-stockShineLoss(quality,animation));const s=a.ulquiorraNeutralBisha;if(!s){cut=null;last=null;return;}if(s.frame===last)return;last=s.frame;
 if(s.frame===476){cut=startStockBishaCutIn(a.x,b.x,camera.zoom);starts.push(8);audio.play(8);}if(s.frame===499)cut=null;for(const cue of s.cues){starts.push(cue);audio.play(cue);}if(s.shine===0xff0000)red=20;},
 drawFlash(ctx){if(red){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=red/100;ctx.fillStyle="#f00";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
 read:()=>({face:cut?.frame??null,starts:[...starts],red})});
}
