import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
// Shared authentic hit effects applied only to #373 ground receipts.
import {isOriginalUlquiorraChain} from "./original-stock-ulquiorra.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createUlquiorraGroundMedia(entry,slash,{getSfxGain,rng=Math.random,magicAudio}={}){
 if(entry?.id!=="ulquiorra"||!isOriginalUlquiorraChain(entry.ulquiorraChain)||!isOriginalStockHeavyContact(entry.ulquiorraHeavy)||!isOriginalIchigoHurtVoice(entry.ulquiorraVoice)||!isVerifiedOriginalFirstJFx(slash))return null;
 const heavy=entry.ulquiorraHeavy,voice=entry.ulquiorraVoice,launch=entry.ulquiorraLaunch,magic=entry.ulquiorraMagic,type6=entry.ulquiorraType6,heavyFloor=entry.ulquiorraAirHeavyFloor;
 const hasThrow=!!entry.ulquiorraThrow1;if(hasThrow&&!isOriginalNarutoThrow1Contact(entry.ulquiorraCatchFx))return null;
 const guard=entry.ulquiorraGuard;if(guard&&!isOriginalChadGuard(guard))return null;
 const player=createLocalRoundAudio({...(heavyFloor?{19:heavyFloor.audio}:{}),...(guard?{...guard.audio,"guard-1":entry.ulquiorraSlashGuard.audio,"guard-6":entry.ulquiorraHeavySlashGuard.audio}:{}),...(hasThrow?{25:entry.ulquiorraCatchFx.audio,458:entry.ulquiorraThrow1.sound(458),430:entry.ulquiorraThrow2.sound(430),4301:entry.ulquiorraThrow2.voice("throw2-second")}:{}) ,1:slash.audio.hit,9:heavy.audio[9],...voice.audio,...(launch?{6:launch.impact.audio,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]}:{}),...(magic?{4:magicAudio}:{}),...(type6?{29:type6.voice}:{})},[...(heavyFloor?[19]:[]),1,9,2,3,...(guard?[14,26,"guard-1","guard-6"]:[]),...(hasThrow?[25,458,430,4301]:[]),...(launch?[6,16,22,23]:[]),...(magic?[4]:[]),...(type6?[29]:[])],{getSfxGain});
 const track=createStockHitEffectTrack(m=>{
  if(m.guardType===1)return entry.ulquiorraSlashGuard.read(m.age);if(m.guardType===6)return entry.ulquiorraHeavySlashGuard.read(m.age);if(m.guardType)return guard.frame(m.guardType,m.age);
  if(m.source===397)return entry.ulquiorraCatchFx.read(m.age);
  if(m.source===679)return launch.impact.read(m.age);
  if(m.source===507)return type6.readImpact(m.age);
  if(m.source===280||m.source===246)return readOriginalRukiaAirUFloorEffectFrame(heavyFloor.floor,m.source===280?"heavy-floor":"floor-smoke",m.age);
  if(m.source===543||m.source===261)return launch.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age);
  const pack=m.source===519?slash:m.source===690?magic:heavy,c=pack.frames[Math.max(0,m.age-1)];return c?{image:m.source===519?pack.atlas:pack.image,cell:c}:null;});
 let green=0,lastShineState=null,lastThrowCue=null;const quality=stockQualityProfile(loadStockQuality());
 return {unlock:player.unlock,step(animation,contacts,battle,worldRan=true){track.advance(animation);green=Math.max(0,green-stockShineLoss(quality,animation));
  const th=battle?.p2.ulquiorraThrow;if(worldRan&&th?.cueFrame!=null&&lastThrowCue!==th){lastThrowCue=th;player.play(th.cueFrame);track.cue(th.cueFrame);if(th.cueFrame===430){player.play(4301);track.cue(4301);}}
  const source=battle?.p2.ulquiorraGround;if(source?.shine===38656&&lastShineState!==source){green=20;lastShineState=source;}
  for(const h of contacts)if(guard&&["block","break"].includes(h.kind)){const type=h.effectType??h.hitType,heavy=![1,2,4].includes(type);track.mark({source:type===1?603:type===2?571:type===3?554:type===4?678:type===6?602:663,guardType:type,...h.hitCenter,age:0,add:true,facing:h.facing});const cue=type===1?2:type===6?28:heavy?26:14;player.play(type===1?"guard-1":type===6?"guard-6":cue);track.cue(cue);if(heavy){track.flash(h.hitType===3?.1:.15);track.startShake(6,400);}if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,add:true,facing:battle[h.target].facing});track.startShakeX(6,400);player.play(6);track.cue(6);}}
  for(const h of contacts)if(hasThrow&&h.attacker==="p2"&&h.kind==="hit"&&["sh1","sh2"].includes(h.id)&&h.hitType===11){track.mark({source:397,...h.hitCenter,age:0});player.play(25);track.cue(25);}
  for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&["tz","tk","k2","k3","kj1","kj12","kj2","zh1","zh2","zh3","bs","sh22","sbs","sbs1","kbs","kbs1","cbs","cbs1"].includes(h.id)){
   const src={1:519,3:651,4:690,5:679,6:507}[h.hitType],cue={1:1,3:9,4:4,5:6,6:29}[h.hitType];if(!src)continue;
   track.mark({source:src,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});track.cue(cue);player.play(cue);
   if([3,5,6].includes(h.hitType)){track.flash(.2);track.startShake(6,400);if(h.hitType!==5&&!player.isPlaying(3)&&!player.isPlaying(2)&&rng()<=.5)player.play(voice.order[Math.floor(rng()*voice.order.length)]);}
  }
  if(worldRan&&launch)for(const e of battle?.p1.zhao3Events??[]){if(e.type==="victim-voice"){if(!player.isPlaying(23))player.play(23);}else if(e.type==="heavy-floor"&&heavyFloor){track.mark({source:280,x:e.x,y:e.y,age:0});track.mark({source:246,x:e.x,y:e.y,age:0,blendMode:"lighten"});track.startShake(2*e.shakeY,500);track.cue(19);player.play(19);}else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);track.cue(e.soundId);player.play(e.soundId);}}
 },draw:track.draw,drawReaction(ctx,a){if(guard&&a.slot==="p1"&&a.active==="guard"){const c=findOriginalStockIchigoGuardCell(entry.ichigoGuard,a.frame);if(!c)return false;ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(entry.ichigoGuard.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}return true;}return launch?drawFirstFormLaunch(ctx,a,launch):false;},shine(ctx){track.shine(ctx);if(green){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=green/100;ctx.fillStyle="#009700";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},shiftY:track.shiftY,witness:()=>({...track.witness(),green}),dispose:player.destroy};
}
