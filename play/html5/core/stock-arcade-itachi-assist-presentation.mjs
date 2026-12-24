import {isOriginalArcadeItachiAssist} from "./original-arcade-itachi-assist-resources.mjs";
import {isOriginalArcadeGroundU} from "./original-arcade-ground-u.mjs";
import {drawItachiAssistTimeline,drawItachiAssistShines,readItachiAssistTimelineAudio} from "./stock-itachi-assist-paint.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {paintNarutoZhao3} from "./local-naruto-zhao3.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createArcadeItachiAssistPresentation(pack,{getSfxGain,groundU}={}){
 if(!isOriginalArcadeItachiAssist(pack)||!isOriginalArcadeGroundU(groundU))return null;
 const common=readItachiAssistTimelineAudio(pack);
 if(!common)return null;
 const bus=createLocalRoundAudio({...common,2:pack.fly.audio[2],16:groundU.audio[16],22:groundU.audio[22],485:pack.fly.audio[485],495:pack.fly.audio[495]},
  [8,10,34,43,3,27,2,16,22,485,495],{getSfxGain});
 const floor=createStockHitEffectTrack(e=>groundU.readFloor(e.source,e.age),{spliceOnExpiry:true});
 const media={media:pack.actor,magic:pack.magic,common:pack.common,light:pack.light};
 return Object.freeze({
  unlock:e=>{if(e?.isTrusted)bus.unlock();},
  consume:r=>{for(const e of r?.events??[])if(e.sound)bus.play(e.sound);},
  advanceVictim(v,{animation,worldRan=true}={}){
   floor.advance(animation);
   if(!worldRan||v?.id!=="ichigo"||v.active!=="zhao3-fly"||v.itachiAssistHurtId!=="atm3")return;
   for(const e of v.zhao3Events??[]){
    if(e.type==="victim-voice"||e.type==="breakfall-sound"){bus.play(e.soundId);continue;}
    if(e.type==="normal-floor"||e.type==="low-floor"){bus.play(e.soundId);floor.mark({source:e.symbol,x:e.x,y:e.y,age:0});floor.startShake(e.shakeY??0,400);}
   }
  },
  drawVictim:(ctx,v)=>paintNarutoZhao3(ctx,v,null,pack.fly),
  draw(ctx,state){drawItachiAssistTimeline(ctx,state,media);floor.draw(ctx);},
  drawShines:drawItachiAssistShines,shiftY:floor.shiftY,dispose:()=>bus.destroy(),
 });
}
