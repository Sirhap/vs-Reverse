// Role-local ownership, shared original EffectCtrl and #642 fly/floor media.
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {loadOriginalGroundKoArt,isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {loadOriginalNarutoAirUFloor,isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
const owned=new WeakSet();
export const isOriginalGaaraAirUImpact=p=>owned.has(p);
export async function loadGaaraAirUImpact({signal}={}){
 const [impact,fly,ko,heavyFloor]=await Promise.all([loadOriginalStockGuardBreakEffects({signal}),loadOriginalIchigoZhao3Hurt({signal}),loadOriginalGroundKoArt(),loadOriginalNarutoAirUFloor({signal})]);
 const close=()=>{impact?.dispose();fly?.dispose();heavyFloor?.dispose();for(const im of Object.values(ko?.images??{}))im.close();};
 if(signal?.aborted||!isOriginalStockGuardBreakEffects(impact)||!isVerifiedOriginalIchigoZhao3Hurt(fly)||!isVerifiedOriginalGroundKoArt(ko)||!isOriginalNarutoAirUFloor(heavyFloor)){close();return null;}
 const p=Object.freeze({impact,fly,ko,heavyFloor,dispose(){if(owned.delete(p))close();}});owned.add(p);return p;
}
export function createGaaraAirUMedia(entry,{getSfxGain,random=Math.random}={}){
 const p=entry?.gaaraAirUImpact;if(entry?.id!=="gaara"||!isOriginalGaaraAirUImpact(p))return null;
 const track=createStockHitEffectTrack(e=>e.source===679?p.impact.read(e.age):readOriginalRukiaAirUFloorEffectFrame(p.heavyFloor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age));
 const sound=createLocalRoundAudio({6:p.impact.audio,19:p.heavyFloor.audio,23:p.fly.audio[2]},[6,19,23],{getSfxGain});
 const play=id=>{sound.play(id);track.cue(id);};
 return Object.freeze({unlock:()=>sound.unlock(),step(animation,receipt,battle){
  track.advance(animation);
  for(const h of receipt.contacts??[])if(h.id==="tz"&&h.hitType===5&&h.kind==="hit"&&h.attacker==="p2"&&h.target==="p1"){
   track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});track.flash(.2);
   // EffectModel Type5 specifies shake.pow, but the actual EffectCtrl reads
   // only x/y/time. Retiming the existing oscillators is correct, adding
   // a new six-pixel oscillator is not.
   track.startShake(0,400);play(6);
  }
  if(receipt.worldRan&&battle.p1.gaaraAirUVictim)for(const e of battle.p1.zhao3Events??[]){
   if(e.type==="victim-voice"){if(!sound.isPlaying(23))play(23);}
   else if(e.type==="heavy-floor"){track.mark({source:280,x:e.x,y:e.y,age:0});track.mark({source:246,x:e.x,y:e.y,age:0,blendMode:"lighten"});track.startShake(e.shakeY*2,500);play(19);}
  }
 },drawReaction:(ctx,a)=>a.gaaraAirUVictim===true&&drawFirstFormLaunch(ctx,a,p),draw:track.draw,shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:()=>sound.destroy()});
}
