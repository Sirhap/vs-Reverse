import {isJuggoThrow} from "./stock-juggo-throws.mjs";
import {isOriginalJuggoThrows} from "./original-stock-juggo.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {isJuggoAirDashReceipt} from "./stock-ground-dash.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {startStockAttachedFire,stepStockAttachedFire,drawStockAttachedFire} from "./stock-attached-fire.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isOriginalJuggoNeutralU,isOriginalJuggoChain,isOriginalJuggoDirectionJ} from "./original-stock-juggo.mjs";
import {isJuggoUpU} from "./stock-juggo-up-u.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {isOriginalJuggoUpU} from "./original-stock-juggo.mjs";
import {isJuggoDirectionJ} from "./stock-juggo-direction-j.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
const rgb=[100,40,0];
// Source direction shadows capture the actual root cel and nested child, not a dash actor.
function directionShadows(direction,up){
 const cache=new Map();let rows=[],count=0,captures=0;
 function capture(a,q,pack){
  const child=q.frame>=195&&q.frame<209?q.frame-195:0,key=q.frame+":"+child;
  if(!cache.has(key)){
   const img=new OffscreenCanvas(512,512),ctx=img.getContext("2d",{willReadFrequently:true});
   if(!pack.draw(ctx,q.frame,256,256,1,child))throw Error("Missing original #505 shadow");
   const rgba=ctx.getImageData(0,0,512,512);rgba.data.set(tintStockGroundDashShadowPixels(rgba.data,rgb));ctx.putImageData(rgba,0,0);cache.set(key,img);
  }
  return {image:cache.get(key),x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8};
 }
 return {advance(a){
   rows=rows.map(q=>({...q,alpha:q.alpha-.1})).filter(q=>q.alpha>0);
   const u=a?.active==="juggo-up-u"&&isJuggoUpU(up,a.juggoUpU),q=u?a.juggoUpU:a?.juggoDirectionJ;
   if((u||a?.active==="juggo-direction-j"&&isJuggoDirectionJ(direction,q))&&q.shadow){if(++count===3){count=0;captures++;rows.push(capture(a,q,u?up:direction));}}else count=0;
  },draw(ctx){for(const q of [...rows].reverse()){ctx.save();try{ctx.globalAlpha*=q.alpha;ctx.translate(q.x,q.y);ctx.scale(q.facing,1);ctx.drawImage(q.image,-256,-256);}finally{ctx.restore();}}},
  witness:()=>({captures,shadowCount:rows.length}),dispose(){cache.clear();rows=[];}};
}
// Ordinary heavy fist, directional capture/steel and real source victim floor.
export function createJuggoChainMedia(entry,{getSfxGain,rng=Math.random,slash,fist}={}){
 const {juggoHeavy:heavy,juggoVoice:voice,juggoDirectionJ:direction,juggoLaunch:launch,juggoCatch:catchFx,juggoFire:fire,juggoMagic:magic,juggoU:u,juggoUpU:up,juggoFloor:floor,juggoDownU:down,dash,juggoAirDashClip:airDash,juggoThrows:throws}=entry??{};
 if(entry?.id!=="juggo"||!isOriginalJuggoChain(entry.juggoChain)||!isOriginalJuggoNeutralU(u)||!isOriginalJuggoUpU(up)||!isOriginalNarutoAirUFloor(floor)||!isOriginalStockFireImpact(fire)||!magic||!isVerifiedOriginalNarutoJ1Fx(fist)||!isOriginalStockHeavyContact(heavy)||!isOriginalIchigoHurtVoice(voice)||
    !isOriginalJuggoDirectionJ(direction)||!isOriginalLaunchImpactMedia(launch)||!isOriginalNarutoThrow1Contact(catchFx)||!isVerifiedOriginalFirstJFx(slash)||!isOriginalArcadeCandidateDash(dash,"juggo")||!isOriginalAirDashClip(airDash)||!isOriginalJuggoThrows(throws))return null;
 const dashShadow=createStockGroundDashShadow({candidatePack:dash,acceptReceipt:r=>isJuggoAirDashReceipt(dash,r)});let lastDash=null,dashLaunches=0;
 const shadows=directionShadows(direction,up);let seen=null,dustCues=0,attached=null,yellow=0,shots=[],children=[];const quality=stockQualityProfile(loadStockQuality());
 const track=createStockHitEffectTrack(e=>{
  if(e.source===280||e.source===246)return readOriginalRukiaAirUFloorEffectFrame(floor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age);
  if(e.source===690){const cell=magic.frames[Math.max(0,e.age-1)];return cell?{image:magic.image,cell}:null;}
  if(e.source===825)return fire.read(825,Math.max(0,e.age-1));
  if(e.source===386)return dash.dust(e.age);
  if(e.source===365)return airDash.read(e.age);
  if(e.source===397)return catchFx.read(e.age);
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  const p=e.source===519?slash:heavy,cell=p.frames[Math.max(0,e.age-1)];return cell?{image:p.image??p.atlas,cell}:null;
 });
 const audio=createLocalRoundAudio({365:down.sound(365),375:down.sound(375),378:down.sound(378),424:down.sound(424),467:up.sound(467),471:up.sound(471),19:floor.audio,4:fist.audio.hit,15:fire.voice,160:u.sound(160),172:throws.sound(172),66:throws.sound(66),67:throws.sound(67),9:heavy.audio[9],...voice.audio,18:dash.audio,25:catchFx.audio,31:launch.steel.audio,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]},[365,375,378,424,467,471,19,4,15,160,172,66,67,9,...voice.order,18,25,31,16,22,23],{getSfxGain});
 const play=id=>{audio.play(id);track.cue(id);},rotate=()=>Math.trunc(rng()*360);
 return Object.freeze({unlock:audio.unlock,step(animation,contacts,battle,prior,worldRan){
  track.advance(animation);if(animation)shadows.advance(prior.p2);dashShadow.advance(animation,prior.p2);
  attached=stepStockAttachedFire(attached,animation,battle.p1);yellow=Math.max(0,yellow-stockShineLoss(quality,animation));
  const a=battle.p2,q=a.juggoDirectionJ;
  if(worldRan&&a.active==="juggo-throw"&&a.juggoThrow!==prior.p2.juggoThrow&&isJuggoThrow(throws,a.juggoThrow))for(const id of a.juggoThrow.cueFrames)play(id);
  const r=a.juggoDash;if(worldRan&&r!==lastDash&&isJuggoAirDashReceipt(dash,r)){lastDash=r;dashShadow.consume(r);for(const e of r.events)if(e.type==="dash-launch"&&e.airborne){dashLaunches++;track.mark({source:365,x:e.x,y:e.y,facing:e.facing,age:0});play(18);}}shots=a.juggoShots??[];children=a.juggoAttackers??[];
  if(worldRan&&a.active==="juggo-down-u"&&a.juggoDownU!==prior.p2.juggoDownU&&a.juggoDownU?.cue)play(a.juggoDownU.cue);
  if(worldRan)for(const v of children)if(v.cue===160)play(160);
  if(worldRan&&a.active==="juggo-up-u"&&a.juggoUpU!==prior.p2.juggoUpU&&a.juggoUpU?.soundFrame)play(a.juggoUpU.soundFrame);
  if(worldRan&&a.active==="juggo-u"&&a.juggoU!==prior.p2.juggoU&&a.juggoU?.soundFrame)play(172);
  if(worldRan)for(const s of shots){if(s.phase==="hit"&&prior.p2.juggoShots?.find(old=>old.id===s.id)?.phase!=="hit")play(160);}
  if(worldRan&&q!==seen&&isJuggoDirectionJ(direction,q)){seen=q;if(q.dustCue){dustCues++;track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});play(18);}}
  for(const h of contacts){
   if(h.attacker==="p2"&&h.kind==="hit"&&(h.detachedSymbol===171||h.detachedSymbol===220&&h.id==="zh22")){
    const burn=h.hitType===7;track.mark({source:burn?825:690,...h.hitCenter,age:0,rotation:burn?0:rotate(),add:true});play(burn?15:4);
    if(burn){yellow=20;track.startShake(6,400);attached=startStockAttachedFire(battle.p1,h.hitCenter);}
   }else if(h.attacker==="p2"&&h.kind==="hit"&&(["k3","kj1","zh3","tz","sh12","sh22"].includes(h.id)||h.detachedSymbol===213&&h.id==="zh2")&&h.hitType===3){
    track.mark({source:651,...h.hitCenter,age:0,rotation:rotate(),add:true});play(9);track.flash(.2);track.startShake(6,400);
    if(!audio.isPlaying(2)&&!audio.isPlaying(3)&&rng()<=.5)play(voice.order[Math.floor(rng()*voice.order.length)]);
   }else if(h.attacker==="p2"&&h.kind==="hit"&&["kj2","sh1","sh2"].includes(h.id)&&h.hitType===11){
    track.mark({source:397,...h.hitCenter,age:0});play(25);
   }else if(h.attacker==="p1"&&h.target==="p2"&&h.kind==="steel"&&h.id==="k1"&&h.hitType===1){
    track.mark({source:519,...h.hitCenter,age:0,rotation:rotate(),add:true});play(31);track.flash(.2);
   }
  }
  if(worldRan)for(const event of battle.p1.zhao3Events??[]){
   if(event.type==="victim-voice"&&!audio.isPlaying(23))play(23);
   if(event.type==="heavy-floor"){track.mark({source:280,x:event.x,y:event.y,age:0});track.mark({source:246,x:event.x,y:event.y,age:0,blendMode:"lighten"});track.startShake(2*event.shakeY,500);play(19);}
   if(event.type==="normal-floor"||event.type==="low-floor"){track.mark({source:event.symbol,x:event.x,y:event.y,age:0});track.startShake(event.shakeY,500);play(event.soundId);}
  }
 },draw(ctx){for(const q of children)down.drawAttacker(ctx,q.symbol,q.frame,q.x,q.y,q.facing,q.childAge);for(const s of shots)u.drawShot(ctx,s.frame,s.x,s.y,s.facing);track.draw(ctx);drawStockAttachedFire(ctx,fire,attached);},drawShadows(ctx){shadows.draw(ctx);for(const row of dashShadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=row.alpha;dash.draw(ctx,row,true);}finally{ctx.restore();}}},
 drawReaction(ctx,a){ctx.save();try{if(a.slot==="p1"&&attached&&!attached.finished)ctx.filter="brightness(0)";return drawFirstFormLaunch(ctx,a,launch);}finally{ctx.restore();}},
 shine(ctx){track.shine(ctx);if(yellow>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=yellow/100;ctx.fillStyle="#ffff67";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},shiftY:track.shiftY,
 witness:()=>({...track.witness(),...shadows.witness(),dashLaunches,dashShadow:dashShadow.read(),attached:attached?{...attached}:null,fireShine:yellow>5?yellow/100:0,dustCues}),dispose(){audio.destroy();shadows.dispose();dashShadow.clear();}});
}
