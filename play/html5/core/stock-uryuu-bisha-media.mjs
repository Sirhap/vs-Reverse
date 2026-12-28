// Original #387 ground and air cut-ins, source face bitmaps and native cues.
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createUryuuBishaPlayback(entry,{getSfxGain}={}){
 const ground=entry?.uryuuGroundBisha,air=entry?.uryuuAirBisha,gPainter=createStockBishaCutInPainter(entry?.uryuuCutIn,ground),aPainter=createStockBishaCutInPainter(entry?.uryuuCutIn,air);
 if(!gPainter||!aPainter)return null;
 const sounds={8:getOriginalKonAudioBuffers(entry.uryuuBishaAudio)[8],533:ground.sound(533),552:ground.sound(552),607:air.sound(607),621:air.sound(621),634:air.sound(634)},player=createLocalRoundAudio(sounds,Object.keys(sounds).map(Number),{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality()),starts=[];let cut=null,last=null,shine=0,painter=gPainter;
 const cue=f=>{starts.push(f);player.play(f);};
 return Object.freeze({unlock:player.unlock,dispose:player.destroy,hidden:()=>cut!==null,drawBack:ctx=>cut&&painter.draw(ctx,cut),
  advance(animation,a,b,camera){if(cut)cut=advanceStockBishaCutIn(cut);shine=Math.max(0,shine-stockShineLoss(quality,animation));const s=a.uryuuBisha;if(!s){last=null;cut=null;return;}if(s.frame===last)return;last=s.frame;
   if(s.frame===526||s.frame===611){painter=s.kind==="air"?aPainter:gPainter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);cue(8);}
   if(s.frame===550||s.frame===630)cut=null;if(s.soundFrame)cue(s.soundFrame);if(s.shine)shine=20;
  },drawFlash(ctx){if(!shine)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},read:()=>({face:cut?.frame??null,starts:[...starts],shine})});
}
