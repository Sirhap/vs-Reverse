// Original P1 Sasuke J3 Type6 #507, #29 and Naruto #737 target voice.
// P2 candidate training's Ichigo hurt voice does not belong to this pair.
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createMode22SasukeChainMedia(entry,{getSfxGain}={}){
 if(!isOriginalMode22SasukePlayerEntry(entry))return null;
 const impact=entry.j3Impact,track=createStockHitEffectTrack(e=>impact.readImpact(e.age));
 const audio=createLocalRoundAudio({1:impact.floor.audio[1],29:impact.voice},[1,29],{getSfxGain});
 const mark=hit=>{
  if(hit.attacker!=="p1"||hit.id!=="k3"||hit.hitType!==6||!["hit","ko"].includes(hit.kind))return;
  // Source doHurt dispatches DIE first, skips the living heavy-hurt
  // voice, but still invokes doHitEffect after KO disabled freeze.
  if(hit.kind==="hit"&&!audio.isPlaying(1)&&Math.random()<=.5){audio.play(1);track.cue(1);}
  track.mark({source:507,...hit.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
  audio.play(29);track.cue(29);track.flash();track.startShake(6,400);
 };
 return Object.freeze({unlock:()=>audio.unlock(),advance(animation,contacts){
   track.advance(animation);for(const hit of contacts)if(hit.kind==="hit")mark(hit);
  },afterKo(contacts){for(const hit of contacts)if(hit.kind==="ko")mark(hit);},draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:track.witness,dispose:()=>audio.destroy()});
}
