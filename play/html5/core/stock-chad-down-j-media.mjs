import {isChadDashReceipt} from "./stock-ground-dash.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {isOriginalChadThrow1,isOriginalChadThrow2,isOriginalChadDownJ,isOriginalChadUpJ,isOriginalChadUpU,isOriginalChadDownU,isOriginalChadGroundU} from "./original-stock-chad.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createChadDownJMedia(entry,{getSfxGain,slash,narutoFx}={}){
 if(entry?.id!=="chad"||!isOriginalChadDownJ(entry.chadDownJ)||!isOriginalChadUpJ(entry.chadUpJ)||!isOriginalStockGuardBreakEffects(entry.chadType5)||!isOriginalChadDownU(entry.chadDownU)||!isOriginalChadUpU(entry.chadUpU)||!isOriginalChadGroundU(entry.chadGroundU)||!isOriginalLaunchImpactMedia(entry.chadLaunch)||!isVerifiedOriginalFirstJFx(slash)||!isOriginalChadGuard(entry.chadGuard)||!entry.dash?.dust||!entry.dash.audio)return null;
 const th=entry.chadThrow1,th2=entry.chadThrow2;if(th&&(!isOriginalChadThrow1(th)||!isOriginalNarutoThrow1Contact(entry.chadCatchFx))||th2&&!isOriginalChadThrow2(th2))return null;
 const air=entry.chadAir,magic=entry.chadMagic,airAudio=air?Object.fromEntries([82,83,112,113,122].map(f=>[f,air.sound(f)])):{};
 const g=entry.chadDownJ,u=entry.chadUpJ,z=entry.chadGroundU,zu=entry.chadUpU,zd=entry.chadDownU,{floor,fly,steel}=entry.chadLaunch,impact=entry.chadType5,sound=createLocalRoundAudio({...entry.chadGuard.audio,...(th?{514:th.sound(514),5141:th.sound(5141),25:entry.chadCatchFx.audio}:{}),...(th2?{535:th2.sound(535),536:th2.sound(536)}:{}),...airAudio,...(air?{3:narutoFx.audio.hit}:{}),2:fly.audio[2],16:floor.audio[16],22:floor.audio[22],31:steel.audio,361:zd.sound(361),373:zd.sound(373),433:zu.sound(433),434:zu.sound(434),320:z.sound(320),321:z.sound(321),6:impact.audio,405:u.sound(405),4051:u.sound(4051),18:entry.dash.audio,269:g.sound(269),270:g.sound(270)},[2,6,14,16,18,22,26,31,269,270,320,321,405,4051,433,434,361,373,...(th?[25,514,5141]:[]),...(th2?[535,536]:[]),...(air?[3,82,83,112,113,122]:[])],{getSfxGain});
 const dashShadow=createStockGroundDashShadow({candidatePack:entry.dash,acceptReceipt:isChadDashReceipt}),dashDust=createStockHitEffectTrack(m=>m.source===365?entry.chadAirDashClip?.read(m.age):entry.dash.dust(m.age));let lastDash=null;
 const dust=createStockHitEffectTrack(m=>entry.dash.dust(m.age));const fx=createStockHitEffectTrack(m=>{
  if(m.source===397)return entry.chadCatchFx.read(m.age);
  if(m.source===679)return impact.read(m.age);
  if(m.source===690){const cell=magic?.frames[Math.max(0,m.age-1)];return cell?{image:magic.image,cell}:null;}
  if(m.guardType)return entry.chadGuard.frame(m.guardType,m.age);
  if(m.source===519){const cell=slash.frames[Math.max(0,m.age-1)];return cell?{image:slash.atlas,cell}:null;}
  return floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age);
 },{spliceOnExpiry:true});const quality=stockQualityProfile(loadStockQuality());let stamps=[],count=0,seen=null,gold=0;
 return {
  unlock:()=>sound.unlock(),
  step(animation,receipt,battle,previous){
   dashShadow.advance(animation,previous?.p2);dashDust.advance(animation);
   const dr=battle.p2.chadDash;if(receipt.worldRan&&isChadDashReceipt(dr)&&lastDash!==dr){lastDash=dr;dashShadow.consume(dr);
    for(const e of dr.events)if(e.type==="dash-launch"){dashDust.mark({source:e.airborne?365:386,...e,age:0});dashDust.cue(18);sound.play(18);}
   }
   const a=battle.p2,superMove=a.active==="chad-super-bisha",airborne=a.active==="chad-air",up=a.active==="chad-up-j",ground=a.active==="chad-ground-u",upperU=a.active==="chad-up-u",downU=a.active==="chad-down-u",src=superMove?a.chadSuperBisha:airborne?a.chadAir:downU?a.chadDownU:upperU?a.chadUpU:ground?a.chadGroundU:up?a.chadUpJ:a.active==="chad-down-j"?a.chadDownJ:null;
   fx.advance(animation);gold=Math.max(0,gold-stockShineLoss(quality,animation));for(const h of receipt.contacts)if(h.attacker==="p2"&&["kj2","zh1","zh3","tz","bs","sbs1","sbs","cbs1"].includes(h.id)&&h.hitType===5&&h.kind==="hit"){fx.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});fx.flash(.2);fx.startShake(6,400);sound.play(6);fx.cue(6);}
   else if(th&&h.attacker==="p2"&&["sh1","sh2"].includes(h.id)&&h.hitType===11){fx.mark({source:397,...h.hitCenter,age:0});sound.play(25);fx.cue(25);}
   else if(air&&h.attacker==="p2"&&h.id==="tz1"&&h.kind==="hit"&&h.hitType===4){fx.mark({source:690,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});sound.play(3);fx.cue(3);}
   else if((h.target==="p1"||h.target==="p2"&&h.effectType===2)&&(h.kind==="block"||h.kind==="break")){
    const type=h.effectType??h.hitType,heavy=type!==2&&type!==4;fx.mark({source:type===2?571:type===3?554:type===4?678:663,guardType:type,...h.hitCenter,age:0,add:true,facing:h.facing});
    const cue=heavy?26:14;sound.play(cue);fx.cue(cue);if(heavy){fx.flash(h.hitType===3?.1:.15);fx.startShake(6,400);}
    if(h.kind==="break"){fx.mark({source:679,...h.hitCenter,age:0,add:true,facing:battle[h.target].facing});fx.startShakeX(6,400);sound.play(6);fx.cue(6);}
   }
   else if(h.target==="p2"&&h.kind==="steel"){fx.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});fx.flash(.2);sound.play(31);fx.cue(31);}
   if(receipt.worldRan&&a.chadThrow?.cueFrame===514){sound.play(514);sound.play(5141);fx.cue(514);fx.cue(5141);}
   if(receipt.worldRan&&th2&&[535,536].includes(a.chadThrow?.cueFrame)){const n=a.chadThrow.cueFrame;sound.play(n);fx.cue(n);}
   if(receipt.worldRan)for(const e of battle.p1.zhao3Events??[]){
    if(e.type==="victim-voice"){if(!sound.isPlaying(2))sound.play(2);continue;}
    if(e.type==="normal-floor"||e.type==="low-floor"){fx.mark({source:e.symbol,x:e.x,y:e.y,age:0});fx.startShake(e.shakeY,500);sound.play(e.soundId);fx.cue(e.soundId);}
   }
   if(animation){
    dust.advance(true);
    stamps=stamps.map(s=>({...s,alpha:s.alpha-.1})).filter(s=>s.alpha>0);
    if(src?.shadow){if(++count>=3){count=0;stamps.push({superMove,airborne,up,ground,upperU,downU,child:src.childTick??src.childFrame??0,frame:a.frame,x:a.x,y:a.y,facing:a.facing,alpha:.8});}}else count=0;
   }
   if(!receipt.worldRan||!src||src===seen)return;seen=src;
   if(src.event==="floor-impact"){if(airborne)fx.startShake(10,0);else{gold=20;fx.startShake(6,0);}}
   if(src.event==="dash-shadow"||src.dashFx){sound.play(18);dust.cue(18);dust.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0,add:false});}
   if(superMove&&src.shakeCue)fx.startShake(20,0);
   if(src.soundFrame){sound.play(src.soundFrame);if(src.soundFrame===405)sound.play(4051);dust.cue(src.soundFrame);}
  },
  draw(ctx){for(const sh of dashShadow.read().paintOrder){ctx.save();try{ctx.globalAlpha*=sh.alpha;entry.dash.draw(ctx,sh,true);}finally{ctx.restore();}}for(const s of stamps){ctx.save();ctx.globalAlpha*=s.alpha;(s.superMove?entry.chadSuperBisha:s.airborne?air:s.downU?zd:s.upperU?zu:s.ground?z:s.up?u:g).draw(ctx,s.frame,s.x,s.y,s.facing,s.child,true);ctx.restore();}dust.draw(ctx);},
  drawReaction(ctx,a){
   if(a.slot!=="p1"||a.active!=="guard")return drawFirstFormLaunch(ctx,a,entry.chadLaunch);
   const c=findOriginalStockIchigoGuardCell(entry.ichigoGuard,a.frame);if(!c)return false;
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(entry.ichigoGuard.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}return true;
  },shiftX:fx.shiftX,drawImpact(ctx){fx.draw(ctx);dashDust.draw(ctx);},shine(ctx){fx.shine(ctx);if(gold>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=gold/100;ctx.fillStyle="#"+(15852727).toString(16);ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},shiftY:fx.shiftY,impactWitness:fx.witness,
  witness:()=>({gold,dash:lastDash?{frame:lastDash.frame,phase:lastDash.phase,events:lastDash.events,shadows:dashShadow.read().paintOrder.map(s=>s.frame),dust:dashDust.witness()}:null,stamps:stamps.map(s=>({...s})),...dust.witness()}),
  dispose(){dashShadow.clear();dashDust.reset();stamps=[];seen=null;sound.destroy();}
 };
}
