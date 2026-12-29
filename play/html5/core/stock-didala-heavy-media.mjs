import {isOriginalDidalaChain} from "./original-stock-didala.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Original EffectModel Type3 hit_qdj; same #651/9 and #642 normal-hurt voices.
export function createDidalaHeavyMedia(entry,{getSfxGain,random=Math.random}={}){
 const heavy=entry?.didalaHeavy,voice=entry?.didalaVoice;
 if(!isOriginalDidalaChain(entry?.didalaChain)||!isOriginalStockHeavyContact(heavy)||!isOriginalIchigoHurtVoice(voice))return null;
 const track=createStockHitEffectTrack(e=>{const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;});
 const audio=createLocalRoundAudio({9:heavy.audio[9],...voice.audio},[2,3,9],{getSfxGain});
 let decision=null;
 return Object.freeze({unlock:()=>audio.unlock(),step(animation,contacts){
  track.advance(animation);
  for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&h.hitType===3&&["k3","k4"].includes(h.id)){
   track.mark({source:651,...h.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});track.cue(9);audio.play(9);track.flash(.2);track.startShake(6,400);
   if(!audio.isPlaying(2)&&!audio.isPlaying(3)){const roll=random(),pick=roll<=.5?voice.order[Math.floor(random()*voice.order.length)]:null;decision={roll,voice:pick};if(pick){audio.play(pick);track.cue(pick);}}
  }
 },draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:()=>({...track.witness(),voiceDecision:decision}),dispose:()=>audio.destroy()});
}
