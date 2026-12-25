import {isOriginalIchigoThirdJ} from "./original-stock-ichigo-third-j.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createIchigoThirdJMedia(pack,{getSfxGain,random=Math.random}={}){
 if(!isOriginalIchigoThirdJ(pack))return null;
 const track=createStockHitEffectTrack(e=>pack.impact.readImpact(e.age)),sound=createLocalRoundAudio({149:pack.swing,29:pack.impact.voice,1:pack.voice},[149,29,1],{getSfxGain});
 return Object.freeze({unlock:sound.unlock,dispose:sound.destroy,drawActor(ctx,a){return a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍3"&&pack.draw(ctx,a);},
 step(animation,receipt,battle){
  track.advance(animation);
  if(receipt.worldRan&&battle.p1.j3Sound===149){sound.play(149);track.cue(149);}
  for(const hit of receipt.contacts??[])if(hit.id==="k3"&&hit.attacker==="p1"&&hit.hitType===6){
   if(!sound.isPlaying(1)&&random()<=.5){sound.play(1);track.cue(1);}
   track.mark({source:507,...hit.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});
   sound.play(29);track.cue(29);track.flash();track.startShake(6,400);
  }
 },draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:track.witness});
}
