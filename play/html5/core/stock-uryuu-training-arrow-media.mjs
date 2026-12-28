import {isOriginalUryuuArrowCombat} from "./original-uryuu-arrow-combat.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Original Type4 XG_mfdj #690 ADD, random rotation, snd_hit2 #3,
// 10 visible source cels and remove before F11, no heavy victim voice.
export function createUryuuTrainingArrowMedia(entry,narutoFx,{getSfxGain,random=Math.random}={}){
 if(entry?.id!=="uryuu"||!isOriginalUryuuArrowCombat(entry.arrowCombat)||!isVerifiedOriginalNarutoJ1Fx(narutoFx)||typeof random!=="function")return null;
 const {arrow,magic}=entry.arrowCombat,track=createStockHitEffectTrack(e=>{
  const c=magic.frames[Math.max(0,e.age-1)];return c?{image:magic.image,cell:c}:null;
 });
 const sound=createLocalRoundAudio({3:narutoFx.audio.hit},[3],{getSfxGain});
 return Object.freeze({
  unlock:()=>sound.unlock(),
  step(animation,contacts,battle,worldRan){
   track.advance(animation);
   if(worldRan&&(battle?.p2?.uryuuArrows??[]).some(a=>a.floorEvent))track.startShake(1,200);
   for(const c of contacts)if(c.attacker==="p2"&&c.detachedArrow===true&&c.hitType===4){
    track.mark({source:690,...c.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});
    sound.play(3);track.cue(3);
   }
  },
  drawArrows(ctx,battle){
   for(const a of battle?.p2?.uryuuArrows??[]){
    if(a.render){ctx.save();try{ctx.translate(a.x,a.y);ctx.scale(a.facing,1);ctx.rotate(a.render[2]*Math.PI/180);ctx.scale(a.render[0],a.render[1]);arrow.draw(ctx,a.frame,0,0,1);}finally{ctx.restore();}}
    else (a.kind==="k2"?entry.uryuuArrow2:arrow).draw(ctx,a.frame,a.x,a.y,a.facing);
   }
  },
  drawImpact:ctx=>track.draw(ctx),shiftY:track.shiftY,witness:track.witness,dispose:()=>sound.destroy(),
 });
}
