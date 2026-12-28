// Shared authentic hit effects applied only to #373 ground receipts.
import {isOriginalUlquiorraChain} from "./original-stock-ulquiorra.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createUlquiorraGroundMedia(entry,slash,{getSfxGain,rng=Math.random}={}){
 if(entry?.id!=="ulquiorra"||!isOriginalUlquiorraChain(entry.ulquiorraChain)||!isOriginalStockHeavyContact(entry.ulquiorraHeavy)||!isOriginalIchigoHurtVoice(entry.ulquiorraVoice)||!isVerifiedOriginalFirstJFx(slash))return null;
 const heavy=entry.ulquiorraHeavy,voice=entry.ulquiorraVoice,player=createLocalRoundAudio({1:slash.audio.hit,9:heavy.audio[9],...voice.audio},[1,9,2,3],{getSfxGain});
 const track=createStockHitEffectTrack(m=>{const pack=m.source===519?slash:heavy,c=pack.frames[Math.max(0,m.age-1)];return c?{image:m.source===519?pack.atlas:pack.image,cell:c}:null;});
 return {unlock:player.unlock,step(animation,contacts){track.advance(animation);
  for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&["k2","k3"].includes(h.id)){
   const hard=h.hitType===3;if(!hard&&h.hitType!==1)continue;const cue=hard?9:1;
   track.mark({source:hard?651:519,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});track.cue(cue);player.play(cue);
   if(hard){track.flash(.2);track.startShake(6,400);if(!player.isPlaying(3)&&!player.isPlaying(2)&&rng()<=.5)player.play(voice.order[Math.floor(rng()*voice.order.length)]);}
  }
 },draw:track.draw,shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:player.destroy};
}
