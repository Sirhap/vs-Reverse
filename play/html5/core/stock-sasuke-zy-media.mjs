// #966 K3 uses the original shared Type3 #651 and sound9; the first two
// ordinary Type2 impacts retain the existing authentic fist contact.
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isOriginalSasukeZyChain,isOriginalSasukeZyDownJ} from "./original-stock-sasuke-zy.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createSasukeZyJ3Media(entry,{getSfxGain,rng=Math.random}={}){
 if(entry?.id!=="sasuke_zy"||!isOriginalSasukeZyChain(entry.zyChain)||!isOriginalStockHeavyContact(entry.zyHeavy)||!isOriginalIchigoHurtVoice(entry.zyVoice))return null;
 const heavy=entry.zyHeavy,voice=entry.zyVoice,launch=entry.zyLaunch,down=isOriginalSasukeZyDownJ(entry.zyDownJ)&&isOriginalLaunchImpactMedia(launch),sound=createLocalRoundAudio({...voice.audio,9:heavy.audio[9],...(down?{6:launch.impact.audio}:{})},[2,3,9,...(down?[6]:[])],{getSfxGain});
 const track=createStockHitEffectTrack(e=>{if(e.source===679)return launch.impact.read(e.age);const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;});
 return Object.freeze({unlock:sound.unlock,step(animation,contacts,battle,prior){track.advance(animation);
  if(down&&battle?.p2.zyDownJ!==prior?.p2.zyDownJ&&battle?.p2.zyDownJ?.shine===16777215)track.flash(.2);
  for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&h.id==="k3"&&h.hitType===3){
   track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(9);track.cue(9);track.flash(.2);track.startShake(6,400);
   if(!sound.isPlaying(2)&&!sound.isPlaying(3)&&rng()<=.5)sound.play(voice.order[Math.floor(rng()*voice.order.length)]);
  }else if(down&&h.attacker==="p2"&&h.kind==="hit"&&h.id==="kj1"&&h.hitType===5){track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(6);track.cue(6);track.flash(.2);track.startShake(6,400);}
 },draw:track.draw,shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:sound.destroy});
}
