import {isOriginalJuggoChain} from "./original-stock-juggo.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Ordinary heavy fist Type3, not the training default Type2 spark.
export function createJuggoChainMedia(entry,{getSfxGain,rng=Math.random}={}){
 const {juggoHeavy:heavy,juggoVoice:voice}=entry??{};
 if(entry?.id!=="juggo"||!isOriginalJuggoChain(entry.juggoChain)||!isOriginalStockHeavyContact(heavy)||!isOriginalIchigoHurtVoice(voice))return null;
 const track=createStockHitEffectTrack(e=>{const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;});
 const audio=createLocalRoundAudio({9:heavy.audio[9],...voice.audio},[9,...voice.order],{getSfxGain});
 return Object.freeze({unlock:audio.unlock,step(animation,contacts){
  track.advance(animation);
  for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&h.id==="k3"&&h.hitType===3){
   track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});audio.play(9);track.cue(9);track.flash(.2);track.startShake(6,400);
   if(!audio.isPlaying(2)&&!audio.isPlaying(3)&&rng()<=.5){const id=voice.order[Math.floor(rng()*voice.order.length)];audio.play(id);track.cue(id);}
  }
 },draw:track.draw,shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:audio.destroy});
}
