import {isOriginalIchigoZeroGroundProjectiles} from "./original-stock-ichigo-zero.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createZeroProjectileMedia(entry,{getSfxGain,slash}={}){
 const pack=entry?.zeroGroundProjectiles,m=entry?.zeroProjectileLaunch;
 if(!isOriginalIchigoZeroGroundProjectiles(pack)||!isOriginalLaunchImpactMedia(m))return null;
 const d=entry.zeroDownU,air=entry.zeroAirJ,throws=entry.zeroThrows,frames=[232,236,310,313],sound=createLocalRoundAudio({...Object.fromEntries(frames.map(f=>[f,pack.sound(f)])),...(air?{83:air.sound(83)}:{}),...(throws?{350:throws.sound(350),1350:throws.sound(1350),376:throws.sound(376),1376:throws.sound(1376),25:entry.zeroCatchFx.audio,9:entry.zeroThrowImpact.audio[9],29:entry.zeroHeavy.voice}:{}),...(d?{266:d.sound(266),271:d.sound(271),31:m.steel.audio,3:entry.zeroHurtVoice.audio[3]}:{}),2:m.fly.audio[2],6:m.impact.audio,16:m.floor.audio[16],22:m.floor.audio[22]},[...frames,...(air?[83]:[]),...(throws?[350,1350,376,1376,25,9,29]:[]),...(d?[266,271,31,3]:[]),2,6,16,22],{getSfxGain}),profile=stockQualityProfile(loadStockQuality());
 const track=createStockHitEffectTrack(e=>e.source===397?entry.zeroCatchFx.read(e.age):e.source===651?entry.zeroThrowImpact.frames[Math.max(0,e.age-1)]&&e.age<15?{image:entry.zeroThrowImpact.image,cell:entry.zeroThrowImpact.frames[Math.max(0,e.age-1)]}:null:e.source===507?entry.zeroHeavy.readImpact(e.age):e.source===679?m.impact.read(e.age):e.source===519?slash?.frames[e.age-1]?{image:slash.atlas,cell:slash.frames[e.age-1]}:null:m.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 let flashes=[],shots=[];const play=id=>{track.cue(id);sound.play(id);};
 return Object.freeze({unlock:sound.unlock,step(animation,contacts,battle,prior){
  track.advance(animation);shots=battle.p2.zeroShots??[];
  const loss=stockShineLoss(profile,animation);if(loss)flashes=flashes.map(f=>({...f,alpha:f.alpha-loss})).filter(f=>f.alpha>5);
  const q=battle.p2.zeroGroundProjectile;if(q&&q!==prior?.p2.zeroGroundProjectile){
   if(q.cue)play(q.cue);if(q.shine)flashes.push({color:q.shine,alpha:20});
  }
  const airAction=battle.p2.zeroAirJ;if(airAction&&airAction!==prior?.p2.zeroAirJ&&airAction.cue)play(airAction.cue);
  const th=battle.p2.zeroThrow;if(th&&th!==prior?.p2.zeroThrow&&th.cueFrame){play(th.cueFrame);play(th.cueFrame+1000);}
  const low=battle.p2.zeroDownU;if(low&&low!==prior?.p2.zeroDownU&&low.cue)play(low.cue);
  if(battle.p1!==prior?.p1&&!battle.p1.neixuFireHit&&!battle.p1.neixuProjectileHit)for(const e of battle.p1.zhao3Events??[]){
   if(e.type==="victim-voice"){if(!sound.isPlaying(2))play(2);continue;}
   if(e.type!=="normal-floor"&&e.type!=="low-floor")continue;
   track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);play(e.soundId);
  }
  for(const h of contacts)if(th&&battle.p2.actorSymbol!==729&&h.attacker==="p2"&&["sh1","sh2"].includes(h.id)&&h.hitType===11){track.mark({source:397,...h.hitCenter,age:0});play(25);}
  else if(throws&&h.attacker==="p2"&&h.id==="sh12"&&h.hitType===3){track.mark({source:651,...h.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});play(9);flashes.push({color:16777215,alpha:20});track.startShake(6,400);if(h.hpAfter>0&&!sound.isPlaying(2)&&!sound.isPlaying(3)&&Math.random()<=.5)play(Math.random()<.5?3:2);}
  else if(throws&&h.attacker==="p2"&&(h.id==="sh22"||entry.zeroGroundBisha&&h.id==="bs2")&&h.hitType===6){track.mark({source:507,...h.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});play(29);flashes.push({color:16777215,alpha:20});track.startShake(6,400);}
  else if(h.attacker==="p2"&&![496,518].includes(h.detachedSymbol)&&([108,129].includes(h.detachedSymbol)||h.id==="zh2"||entry.zeroUpperBisha&&h.id==="sbs"||entry.zeroGroundBisha&&["bs1","bs"].includes(h.id))&&h.hitType===5){
   track.mark({source:679,...h.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});play(6);flashes.push({color:16777215,alpha:20});track.startShake(6,400);
   if(h.id==="zh2"&&h.hpAfter>0&&!sound.isPlaying(2)&&!sound.isPlaying(3)&&Math.random()<=.5)play(Math.random()<.5?3:2);
  }else if(h.target==="p2"&&h.kind==="steel"&&d){track.mark({source:519,...h.hitCenter,rotation:Math.trunc(Math.random()*360),age:0,add:true});play(31);flashes.push({color:16777215,alpha:20});}
 },draw(ctx){for(const shot of shots)pack.drawBullet(ctx,shot);track.draw(ctx);},drawReaction:(ctx,a)=>drawFirstFormLaunch(ctx,a,m),
 shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const f of flashes){ctx.globalAlpha=f.alpha/100;ctx.fillStyle="#"+f.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
 shiftY:track.shiftY,witness:()=>({...track.witness(),shots:shots.map(s=>({...s})),flashes}),dispose:sound.destroy});
}
