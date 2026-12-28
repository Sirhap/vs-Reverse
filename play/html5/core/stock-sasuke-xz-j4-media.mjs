import {isOriginalIchigoZeroChain} from "./original-stock-ichigo-zero.mjs";
import {isOriginalSasukeXzJ4} from "./original-stock-sasuke-xz.mjs";
import {isOriginalSasukeThirdJ} from "./original-stock-sasuke-third-j.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Original shared Type6 #507/#29; victim #642's two ordinary hurt voices are not #737's.
export function createSasukeXzJ4Media(entry,{getSfxGain}={}){
 if(!isOriginalSasukeXzJ4(entry?.j4)||!isOriginalTentenType6(entry?.j4Impact))return null;
 return createHeavyMedia(entry.j4Impact,{2:entry.j4.sound(2),3:entry.j4.sound(3)},"k4",{getSfxGain});
}
export function createSasukeJ3Media(entry,{getSfxGain}={}){
 if(!isOriginalSasukeThirdJ(entry?.j3)||!isOriginalTentenType6(entry?.j3Impact)||!isOriginalIchigoHurtVoice(entry?.j3HurtVoice))return null;
 return createHeavyMedia(entry.j3Impact,entry.j3HurtVoice.audio,"k3",{getSfxGain,catchFx:entry.throwHit,superFinish:!!entry.superEntry});
}
export function createZeroJ3Media(entry,{getSfxGain}={}){
 if(entry?.id!=="ichigo_zero"||!isOriginalIchigoZeroChain(entry.zeroChain)||!isOriginalTentenType6(entry.zeroHeavy)||!isOriginalIchigoHurtVoice(entry.zeroHurtVoice))return null;
 return createHeavyMedia(entry.zeroHeavy,entry.zeroHurtVoice.audio,"k3",{getSfxGain});
}
function createHeavyMedia(impact,voice,strike,{getSfxGain,catchFx,superFinish=false}){
 const track=createStockHitEffectTrack(e=>e.source===397?catchFx.read(e.age):impact.readImpact(e.age));
 const sound=createLocalRoundAudio({...voice,29:impact.voice,...(catchFx?{25:catchFx.audio}:{})},[2,3,29,...(catchFx?[25]:[])],{getSfxGain});
 let voiceDecision=null;
 function playHurtVoice(){
  if(!sound.isPlaying(2)&&!sound.isPlaying(3)){
   const roll=Math.random(),voice=roll>.5?null:Math.random()<.5?3:2;
   voiceDecision={roll,voice};if(voice!==null){sound.play(voice);track.cue(voice);}
  }else voiceDecision={busy:true};
  return voiceDecision;
 }
 return Object.freeze({playHurtVoice,unlock:()=>sound.unlock(),step(animation,contacts){
  track.advance(animation);
  for(const hit of contacts)if(catchFx&&hit.attacker==="p2"&&(hit.id==="sh1"||hit.id==="sh2")&&hit.hitType===11){
   track.mark({source:397,...hit.hitCenter,age:0});sound.play(25);track.cue(25);
  }else if(hit.attacker==="p2"&&(hit.id===strike||catchFx&&hit.id==="sh12"||superFinish&&hit.id==="cbs3")&&hit.hitType===6){
   playHurtVoice();
   track.mark({source:507,...hit.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
   sound.play(29);track.cue(29);track.flash();track.startShake(6,400);
  }
 },playFlyVoice(){if(sound.isPlaying(2)||sound.isPlaying(3)||Math.random()>1)return false;sound.play(2);return true;},draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:()=>({...track.witness(),voiceDecision}),dispose:()=>sound.destroy()});
}
