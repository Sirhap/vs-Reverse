import {isOriginalMayuriSecondJ} from "./original-stock-mayuri.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";

// EffectModel.Type3 XG_qdjx (#651), snd_qdj (#9), shared original Ichigo reaction voice.
export function createMayuriJ2Media(entry,{getSfxGain,rng=Math.random}={}){
 if(entry?.id!=="mayuri"||!isOriginalMayuriSecondJ(entry.mayuriJ2)||!isOriginalStockHeavyContact(entry.mayuriHeavy)||!isOriginalIchigoHurtVoice(entry.mayuriVoice))return null;
 const heavy=entry.mayuriHeavy,voice=entry.mayuriVoice;
 const track=createStockHitEffectTrack(e=>{
  const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;
 });
 const audio=createLocalRoundAudio({9:heavy.audio[9],...voice.audio},[9,...voice.order],{getSfxGain});
 return Object.freeze({unlock:audio.unlock,step(animation,contacts){
  track.advance(animation);
  for(const hit of contacts)if(hit.kind==="hit"&&hit.attacker==="p2"&&["k2","k3"].includes(hit.id)&&hit.hitType===3){
   track.mark({source:651,...hit.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});
   audio.play(9);track.cue(9);track.flash(.2);track.startShake(6,400);
   if(!voice.order.some(id=>audio.isPlaying(id))&&rng()<=.5)audio.play(voice.order[Math.floor(rng()*voice.order.length)]);
  }
 },draw:track.draw,shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:audio.destroy});
}
