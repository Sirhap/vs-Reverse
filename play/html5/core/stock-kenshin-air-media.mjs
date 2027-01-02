import {ownsKenshinWankai,ownsKenshinBdz} from "./stock-training-kenshin-wankai.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {isKenshinBisha} from "./stock-kenshin-neutral-bisha.mjs";
import {isKenshinAirDashReceipt,isKenshinFloorDashReceipt} from "./stock-ground-dash.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {startStockAttachedFire,stepStockAttachedFire,drawStockAttachedFire} from "./stock-attached-fire.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {createStockPoseShadow} from "./stock-pose-shadow.mjs";
import {findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isOriginalKenshinAir,isOriginalKenshinDownJ,isOriginalKenshinUpU,isOriginalKenshinGuardMedia} from "./original-stock-kenshin.mjs";

// The landing shines are authored even on a miss. Only tz contact starts fire.
export function createKenshinAirMedia(entry,{getSfxGain,magicAudio}={}){
 if(!isOriginalKenshinAir(entry?.kenshinAir))return null;
 const {kenshinFire:fire,kenshinLaunch:launch}=entry;
 if(!isOriginalStockFireImpact(fire)||!isOriginalLaunchImpactMedia(launch))return null;
 const bisha=entry.kenshinBisha,upperBisha=entry.kenshinUpperBisha,superBisha=entry.kenshinSuperBisha,superFlash=entry.kenshinSuperFlash,bsCues=bisha?.sounds(542)??[],bs8=getOriginalKonAudioBuffers(entry.kenshinBishaAudio)?.[8];
 const track=createStockHitEffectTrack(e=>e.source===841?superFlash?.sample(e.age):e.source===842?readOriginalKonEffectFrame(entry.kenshinBishaFx,"flash",e.age):e.source===386?entry.dash.dust(e.age):e.source===365?entry.kenshinAirDashClip.read(e.age):e.source===825?fire.read(825,Math.max(0,e.age-1)):
  launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 const superCues=superBisha?{4:superFlash.audio,734:superBisha.sound(734),741:superBisha.sound(741),746:superBisha.sound(746),776237:superBisha.sounds(776)[0],776154:superBisha.sounds(776)[1],801:superBisha.sound(801)}:{};
 const bsAudio=bsCues.length===2&&bs8?createLocalRoundAudio({8:bs8,147:bsCues[0],184:bsCues[1],...(upperBisha?{434:upperBisha.sound(642),443:upperBisha.sound(645)}:{}),...superCues},[8,147,184,...(upperBisha?[434,443]:[]),...Object.keys(superCues).map(Number)],{getSfxGain}):null;
 const sound=createLocalRoundAudio({18:entry.dash.audio,15:fire.voice,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]},[15,16,18,22,23],{getSfxGain});
 const guard=isOriginalKenshinGuardMedia(entry.kenshinGuard)?entry.kenshinGuard:null;
 const guardTrack=guard?createStockHitEffectTrack(e=>{
  if(e.source===603)return guard.slash.read(e.age);
  if(e.source===602)return guard.heavySlash.read(e.age);
  if(e.source===802)return guard.fire.read(e.age);
  if(e.source===679)return guard.breakDef.read(e.age);
  if(e.source===690){const cell=entry.kenshinMagic?.frames[Math.max(0,e.age-1)];return cell?{image:entry.kenshinMagic.image,cell}:null;}
  if(e.source===651){const cell=guard.impact.frames[Math.max(0,e.age-1)];return cell?{image:guard.impact.image,cell}:null;}
  return guard.fist.frame(e.guardType,e.age);
 }):null;
 const guardAudio=guard?createLocalRoundAudio({2:guard.slash.audio,...guard.fist.audio,28:guard.heavySlash.audio,6:guard.breakDef.audio,9:guard.impact.audio[9],...(magicAudio?{3:magicAudio}:{})},[2,14,26,28,6,9,...(magicAudio?[3]:[])],{getSfxGain}):null;
 const hurtVoice=guard?createLocalRoundAudio(entry.kenshinHurtVoice.audio,[2,3],{getSfxGain}):null;
 const quality=stockQualityProfile(loadStockQuality());
 const seen=new WeakSet();
 const upperShadow=isOriginalKenshinUpU(entry.kenshinUpU)?createStockPoseShadow(a=>a?.active==="kenshin-up-u"&&a.kenshinUpU?.shadow===true,()=>0,(ctx,a)=>entry.kenshinUpU.draw(ctx,a.frame,a.x,a.y,a.facing,0,true)):null;
 const shadow=isOriginalKenshinDownJ(entry.kenshinDownJ)?createStockPoseShadow(
  a=>a?.active==="candidate-j"&&a.candidateJ?.shadow===true,()=>0,
  (ctx,a)=>entry.kenshinDownJ.draw(ctx,a.frame,a.x,a.y,a.facing,0,true)):null;
 const bsShadow=bisha?createStockPoseShadow(a=>a?.active==="kenshin-bisha"&&a.kenshinBisha?.shadow===true,a=>a.kenshinBisha.childTick,(ctx,a)=>bisha.draw(ctx,a.frame,a.x,a.y,a.facing,a.child,true)):null;
 const formAudio=entry.kenshinWankai?createLocalRoundAudio(Object.fromEntries([647,1404,1405,1382].map(id=>[id,entry.kenshinWankai.sound(id)])),[647,1404,1405,1382],{getSfxGain}):null;
 const formShadow=entry.kenshinWankai?createStockPoseShadow(a=>ownsKenshinBdz(entry,a)&&a.pose==="walk",a=>Math.max(0,(a.move?.evidence?.childFrame??1)-1),(ctx,a)=>entry.kenshinWankai.draw(ctx,1411,a.frame,a.x,a.y,a.facing,a.child,true)):null;
 let previousWankai=null,previousFormJ=null,formShake=0,previousBisha=null,attached=null,flashes=[],previous=null,previousJ=null,previousUpper=null,previousActor=null;
 const flash=(color,alpha)=>flashes.push({color,alpha});
 return Object.freeze({
  unlock(){sound.unlock();formAudio?.unlock();bsAudio?.unlock();guardAudio?.unlock();hurtVoice?.unlock();},
  step(animation,receipt,battle){
   const v=battle.p1,s=battle.p2.kenshinAir;
   track.advance(animation);guardTrack?.advance(animation);
   const dash=battle.p2.kenshinDash;
   if(receipt.worldRan&&isKenshinAirDashReceipt(dash,entry)&&!seen.has(dash)){
    seen.add(dash);
    for(const e of dash.events)if(e.type==="dash-effect"&&e.airborne&&e.frame===28){
     track.mark({source:365,x:e.x,y:e.y,facing:e.facing,age:0});sound.play(18);track.cue(18);
    }
   }
   const floor=battle.p2.kenshinFloorDash;
   if(receipt.worldRan&&isKenshinFloorDashReceipt(entry,floor)&&!seen.has(floor)){
    seen.add(floor);for(const e of floor.events)if(e.type==="dash-effect"&&e.frame===28){track.mark({source:386,x:e.x,y:e.y,facing:e.facing,age:0});sound.play(18);track.cue(18);}
   }
   attached=stepStockAttachedFire(attached,animation,v);
   const loss=stockShineLoss(quality,animation);
   if(loss)flashes=flashes.map(f=>({...f,alpha:f.alpha-loss})).filter(f=>f.alpha>5);
   if(receipt.worldRan&&s?.shine&&s!==previous){flash(0xffffff,30);flash(12605448,20);}
   previous=s;
   upperShadow?.advance(animation,previousActor);upperShadow?.observe(previousActor,battle.p2);
   const kt=ownsKenshinWankai(entry,battle.p2)?battle.p2.kenshinTransform:null;
   if(kt&&kt!==previousWankai){
    if(kt.event==="start"){track.mark({source:841,x:battle.p2.x,y:battle.p2.y-50,age:0,add:true});bsAudio?.play(4);track.cue(4);}
    if(kt.event==="shine"){flash(5259320,16);formShake=3;}
    if(kt.event==="opening-voice")for(const id of [1404,1405]){formAudio?.play(id);track.cue(id);}
    if(kt.event==="opening-end-voice"){formAudio?.play(1382);track.cue(1382);}
    if(kt.event==="end-shake")formShake=0;
   }
   if(!kt)formShake=0;
   else if(animation&&formShake!==0&&kt.event!=="shine")formShake=-formShake;
   previousWankai=kt;
   const fj=ownsKenshinBdz(entry,battle.p2)?battle.p2.kenshinBdzJ:null;
   if(receipt.worldRan&&fj&&fj!==previousFormJ&&fj.sound===647){formAudio?.play(647);track.cue(647);}
   previousFormJ=fj;
   formShadow?.advance(animation,previousActor);formShadow?.observe(previousActor,battle.p2);
   const bs=battle.p2.kenshinBisha;
   bsShadow?.advance(animation,previousActor);bsShadow?.observe(previousActor,battle.p2);
   if(bs&&isKenshinBisha(entry,bs)&&bs!==previousBisha){
    if(bs.cutInStart){const isSuper=bs.group==="super",id=isSuper?4:8;track.mark({source:isSuper?841:842,x:battle.p2.x,y:battle.p2.y-50,age:0,add:true});bsAudio?.play(id);track.cue(id);}
    if(bs.group==="super"&&bs.soundFrame){for(const id of bs.soundFrame===776?[776237,776154]:[bs.soundFrame]){bsAudio?.play(id);track.cue(id);}}
    if(bs.soundFrame===542){bsAudio?.play(147);bsAudio?.play(184);track.cue(147);track.cue(184);}
    if(bs.group==="upper"&&[642,645].includes(bs.soundFrame)){const id=bs.soundFrame===642?434:443;bsAudio?.play(id);track.cue(id);}
    if(bs.dashCue){track.mark({source:386,x:battle.p2.x,y:battle.p2.y,facing:battle.p2.facing,age:0});sound.play(18);track.cue(18);}
    if(bs.shine){if(bs.group==="super"){if(bs.frame!==778)flash(0xffffff,30);if(bs.frame!==776)flash(3408024,16);}else if(bs.group==="upper"){flash(0xffffff,30);flash(7360752,16);}else{flash(1085664,16);flash(0xffffff,30);}}
   }
   previousBisha=bs;
   const upper=battle.p2.kenshinUpU;
   if(receipt.worldRan&&upper!==previousUpper){if(upper?.dashCue){track.mark({source:386,x:battle.p2.x,y:battle.p2.y,facing:battle.p2.facing,age:0});sound.play(18);track.cue(18);}if(upper?.shine)flash(1085664,16);}
   previousUpper=upper;
   shadow?.advance(animation,previousActor);shadow?.observe(previousActor,battle.p2);previousActor=battle.p2;
   const j=battle.p2.candidateJ;
   if(receipt.worldRan&&j?.dashCue&&j!==previousJ){track.mark({source:386,x:j.x,y:j.y,facing:j.facing,age:0});sound.play(18);track.cue(18);}
   if(receipt.worldRan&&j?.shine&&j!==previousJ){const color=j.actionLabel==="砍技2"?j.shineColor:j.actionLabel==="砍技12"?4737096:4830463;flash(color,color===0xffffff?30:16);} // ShineEffectView darken multiplies 0.2 by 0.8
   previousJ=j;
   for(const h of receipt.contacts??[]){
    if(guard&&(h.attacker==="p2"&&h.target==="p1"||h.kenshinOwnGuard===true&&h.attacker==="p1"&&h.target==="p2")){
     if(["block","break"].includes(h.kind)){
      const type=h.effectType??h.hitType,source={1:603,2:571,3:554,4:678,5:663,6:602,7:802}[type],cue={1:2,2:14,3:26,4:14,5:26,6:28,7:26}[type];
      if(source){guardTrack.mark({source,guardType:type,...h.hitCenter,age:0,facing:type===3?1:h.facing,add:true});guardAudio.play(cue);guardTrack.cue(cue);}
      if(type===3||type===5||type===6||type===7){guardTrack.startShake(6,400);flash(type===7?16777063:0xffffff,type===7?20:type===5?15:10);}
      if(h.kind==="break"){guardTrack.mark({source:679,...h.hitCenter,age:0,facing:battle[h.target].facing,add:true});guardAudio.play(6);guardTrack.cue(6);guardTrack.startShakeX(6,400);}
      continue;
     }
     if(h.kind==="hit"&&h.id==="cbs"&&h.hitType===5){guardTrack.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});guardTrack.flash(.2);guardTrack.startShake(6,400);guardAudio.play(6);guardTrack.cue(6);}
     if(h.kind==="hit"&&h.id==="zh1"&&h.hitType===4&&entry.kenshinMagic&&magicAudio){
      guardTrack.mark({source:690,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});guardAudio.play(3);guardTrack.cue(3);
     }
     if(h.kind==="hit"&&h.id==="kj2"&&h.hitType===3){
      guardTrack.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});guardAudio.play(9);guardTrack.cue(9);guardTrack.flash();guardTrack.startShake(6,400);
      if(h.hpAfter>0&&!hurtVoice.isPlaying(2)&&!hurtVoice.isPlaying(3)&&Math.random()<=.5)hurtVoice.play(Math.random()<.5?3:2);
     }
    }
    if(h.kind!=="hit"||h.attacker!=="p2"||h.id!=="tz"||h.hitType!==7)continue;
    track.mark({source:825,...h.hitCenter,age:0,add:true});
    sound.play(15);track.cue(15);track.startShake(6,400);flash(16777063,20);
    attached=startStockAttachedFire(v,h.hitCenter);
   }
   if(receipt.worldRan)for(const e of v.zhao3Events??[]){
    if(e.type==="victim-voice"&&!sound.isPlaying(23))sound.play(23);
    if(e.type==="normal-floor"||e.type==="low-floor"){
     track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);
     sound.play(e.soundId);track.cue(e.soundId);
    }
   }
  },
  hidden:()=>previousBisha?.casterOnly===true||previousWankai?.casterOnly===true,drawShadows(ctx){shadow?.draw(ctx);upperShadow?.draw(ctx);bsShadow?.draw(ctx);formShadow?.draw(ctx);},witness:()=>({dash:track.witness(),shadow:shadow?.read(),upperShadow:upperShadow?.read(),bishaShadow:bsShadow?.read(),wankai:{shake:formShake,shadow:formShadow?.read()},guard:guardTrack?.witness()}),
  draw(ctx){track.draw(ctx);guardTrack?.draw(ctx);drawStockAttachedFire(ctx,fire,attached);},
  drawReaction(ctx,a){
   if(guard&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="guard"){
    const cell=findOriginalStockIchigoGuardCell(guard.fist.actor,a.frame);if(!cell)return false;
    ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(guard.fist.actor.image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.sw,cell.sh);}finally{ctx.restore();}return true;
   }
   if(a.slot!=="p1"||a.active!=="zhao3-fly")return false;
   ctx.save();try{
    if(attached&&!attached.finished)ctx.filter="brightness(0)";
    return drawFirstFormLaunch(ctx,a,launch);
   }finally{ctx.restore();}
  },
  shine(ctx){
   guardTrack?.shine(ctx,0);
   for(const {color,alpha} of flashes){
    ctx.save();try{
     ctx.globalCompositeOperation=color>0x7fffff?"lighter":"darken";ctx.globalAlpha=alpha/100;
     ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);
    }finally{ctx.restore();}
   }
  },
  shiftX:()=>guardTrack?.shiftX()??0,shiftY:()=>formShake+track.shiftY()+(guardTrack?.shiftY()??0),dispose(){sound.destroy();formAudio?.destroy();bsAudio?.destroy();guardAudio?.destroy();hurtVoice?.destroy();}
 });
}
