import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isOriginalUryuuArrowCombat} from "./original-uryuu-arrow-combat.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Original Type4 XG_mfdj #690 ADD, random rotation, snd_hit2 #3,
// 10 visible source cels and remove before F11, no heavy victim voice.
export function createUryuuTrainingArrowMedia(entry,narutoFx,{getSfxGain,random=Math.random}={}){
 if(entry?.id!=="uryuu"||!isOriginalUryuuArrowCombat(entry.arrowCombat)||!isVerifiedOriginalNarutoJ1Fx(narutoFx)||typeof random!=="function")return null;
 const {arrow,magic}=entry.arrowCombat,launch=entry.uryuuLaunch,heavy=entry.uryuuHeavy,voice=entry.uryuuVoice,track=createStockHitEffectTrack(e=>{
  if(e.source===651){const c=heavy.frames[Math.max(0,e.age-1)];return c?{image:heavy.image,cell:c}:null;}
  if(e.source===679)return launch.impact.read(e.age);
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  const c=magic.frames[Math.max(0,e.age-1)];return c?{image:magic.image,cell:c}:null;
 });
 const sound=createLocalRoundAudio({3:narutoFx.audio.hit,...(launch?{6:launch.impact.audio,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]}:{}),...(heavy&&voice?{9:heavy.audio[9],31:voice.audio[2],32:voice.audio[3]}:{})},[3,...(launch?[6,16,22,23]:[]),...(heavy&&voice?[9,31,32]:[])],{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality());let gray=0,lastShine=null;
 return Object.freeze({
  unlock:()=>sound.unlock(),
  step(animation,contacts,battle,worldRan){
   track.advance(animation);gray=Math.max(0,gray-stockShineLoss(quality,animation));
   const source=battle?.p2?.uryuuUpU;if(source?.shine===11382189&&source!==lastShine){gray=20;lastShine=source;}
   if(worldRan&&(battle?.p2?.uryuuArrows??[]).some(a=>a.floorEvent))track.startShake(1,200);
   for(const c of contacts)if(c.attacker==="p2"&&c.detachedArrow===true&&c.hitType===4){
    track.mark({source:690,...c.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});
    sound.play(3);track.cue(3);
   }
   if(heavy&&voice)for(const c of contacts)if(c.attacker==="p2"&&c.kind==="hit"&&c.id==="kj2"&&c.hitType===3){
    track.mark({source:651,...c.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});track.cue(9);sound.play(9);track.flash(.2);track.startShake(6,400);
    if(!sound.isPlaying(31)&&!sound.isPlaying(32)&&random()<=.5)sound.play(voice.order[Math.floor(random()*voice.order.length)]===2?31:32);
   }
   if(launch)for(const c of contacts)if(c.attacker==="p2"&&c.kind==="hit"&&(c.id==="zh3"||c.id==="zh1"&&c.detachedArrow)&&c.hitType===5){
    track.mark({source:679,...c.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});track.cue(6);sound.play(6);track.flash(.2);track.startShake(6,400);
   }
   if(worldRan&&launch)for(const e of battle?.p1?.zhao3Events??[]){
    if(e.type==="victim-voice"){if(!sound.isPlaying(23))sound.play(23);}
    else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);track.cue(e.soundId);sound.play(e.soundId);}
   }
  },
  drawArrows(ctx,battle){
   for(const a of battle?.p2?.uryuuArrows??[]){
    if(a.render){ctx.save();try{ctx.translate(a.x,a.y);ctx.scale(a.facing,1);ctx.rotate(a.render[2]*Math.PI/180);ctx.scale(a.render[0],a.render[1]);(a.kind==="zh1"?entry.uryuuGroundArrow:arrow).draw(ctx,a.frame,0,0,1);}finally{ctx.restore();}}
    else (a.kind==="k2"?entry.uryuuArrow2:arrow).draw(ctx,a.frame,a.x,a.y,a.facing);
   }
  },
  drawImpact:ctx=>track.draw(ctx),drawReaction:(ctx,a)=>launch?drawFirstFormLaunch(ctx,a,launch):false,shiftY:track.shiftY,shine(ctx){track.shine(ctx);if(gray){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=gray/100;ctx.fillStyle="#adadad";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},witness:()=>({...track.witness(),gray}),dispose:()=>sound.destroy(),
 });
}
