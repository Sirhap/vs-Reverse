// Authored Flash StartSound loop count is finite, contiguous playback, not
// four overlapping voices. Join original PCM ranges without resampling.
import {startStockBishaCutIn,createStockBishaCutInPainter,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {isSasukeWankaiClock} from "./stock-sasuke-wankai.mjs";
import {isSasukeCurseOpening} from "./stock-sasuke-curse-opening.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
function repeat(src,count){const out=new AudioBuffer({numberOfChannels:src.numberOfChannels,length:src.length*count,sampleRate:src.sampleRate});
 for(let ch=0;ch<src.numberOfChannels;ch++)for(let n=0;n<count;n++)out.copyToChannel(src.getChannelData(ch),ch,n*src.length);return out;}
export function createSasukeCurseMedia(e,getSfxGain){
 if(!e?.wankai||!e.curse||!e.curseFx)return null;
 const painter=createStockBishaCutInPainter(e.bishaCutIn,e.bisha),fx=createStockHitEffectTrack((v)=>e.curseFx.sample(841,v.age)),q=stockQualityProfile(loadStockQuality());
 if(!painter)return null;
 const clip=e.wankai.soundAt(1062),dual=e.curse.movement.sounds(902),sound=createLocalRoundAudio({115:e.wankai.soundAt(1059).pcm,517:repeat(clip.pcm,clip.loops),62:dual[0],684:dual[1]},[115,517,62,684],{getSfxGain});
 let face=null,shake=0,offset=0,power=0,color="#fff",last=null;
 return Object.freeze({unlock:()=>sound.unlock(),advance(animation){if(face)face=advanceStockBishaCutIn(face);fx.advance(animation);power=Math.max(0,power-stockShineLoss(q,animation));if(shake)offset=offset>0?-shake:shake;},
  consume(s,targetX,zoom){
   if(!s||s===last||!isSasukeWankaiClock(e.wankai,s)&&!isSasukeCurseOpening(e.curse.movement,s))return;
   last=s;const a=s.event;if(!a)return;
   if(a.type==="start-wankai"){face=startStockBishaCutIn(s.x,targetX,zoom);fx.mark({source:841,x:s.x,y:s.y-50,age:0,add:true});}
   if(a.type==="sound"||a.type==="sound-shake")sound.play(a.id);
   if(a.type==="sounds"){sound.play(62);sound.play(684);}
   if(a.type==="shake"||a.type==="sound-shake")shake=a.y;
   if(a.type==="end-shake")shake=offset=0;
   if(a.type==="shine"){power=20;color="#"+a.color.toString(16).padStart(6,"0");}
   if(a.type==="end-wankai")face=null;
  },hidden:()=>Boolean(face),back:ctx=>face?painter.draw(ctx,face):false,draw:ctx=>fx.draw(ctx),shiftY:()=>offset,
  shine(ctx){if(!power)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=power/100;ctx.fillStyle=color;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},
  dispose:()=>sound.destroy()});
}
