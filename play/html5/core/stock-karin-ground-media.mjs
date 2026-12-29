import {isOriginalKarinChain} from "./original-stock-karin.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
// Main SWF EffectModel Type3 #651 and own target reaction; not a borrowed character.
export function createKarinGroundMedia(entry,{getSfxGain,rng=Math.random}={}){
 if(entry?.id!=="karin"||!isOriginalKarinChain(entry.karinChain)||!isOriginalStockHeavyContact(entry.karinHeavy)||!isOriginalIchigoHurtVoice(entry.karinVoice)||!isOriginalLaunchImpactMedia(entry.karinLaunch))return null;
 const heavy=entry.karinHeavy,voice=entry.karinVoice,launch=entry.karinLaunch;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;
 });
 const sound=createLocalRoundAudio({...voice.audio,9:heavy.audio[9],16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]},[2,3,9,16,22,23],{getSfxGain});
 return Object.freeze({unlock:sound.unlock,step(animation,contacts,battle,worldRan){
  track.advance(animation);
  for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&["k3","k4"].includes(h.id)&&h.hitType===3){
   track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(9);track.cue(9);track.flash(.2);track.startShake(6,400);
   if(!sound.isPlaying(2)&&!sound.isPlaying(3)&&rng()<=.5)sound.play(voice.order[Math.floor(rng()*voice.order.length)]);
  }
  if(worldRan)for(const e of battle.p1.zhao3Events??[]){
   if(e.type==="victim-voice"){if(!sound.isPlaying(23))sound.play(23);}
   else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);sound.play(e.soundId);track.cue(e.soundId);}
  }
 },draw:track.draw,drawReaction:(ctx,a)=>drawFirstFormLaunch(ctx,a,launch),shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:sound.destroy});
}
