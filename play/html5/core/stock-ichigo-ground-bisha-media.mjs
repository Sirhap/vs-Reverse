import {loadOriginalStockIchigoGuard,isVerifiedOriginalStockIchigoGuard,findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isFirstIchigoBurstFlyHit} from "./stock-ichigo-first-burst.mjs";
import {isBankaiBurstFlyHit} from "./stock-ichigo-bankai-burst.mjs";
import {isBankaiOwnGuardContact} from "./stock-ichigo-bankai-own-guard.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {createStockGroundDashShadow} from "./stock-ground-dash-shadow.mjs";
import {isStockIchigoWanjieDashReceipt} from "./stock-ichigo-wanjie-dash.mjs";
import {loadBankaiPlayerPack,loadHalfPlayerPack,isBankaiTrainingHit,taggedForm,isBankaiPlayerPack,bankaiFullOwned} from "./stock-ichigo-bankai-player.mjs";
// Signed whole effect: actor/shot, authentic boss-face movie, common flash and contact feedback.
import {loadOriginalIchigoSuperBisha} from "./original-stock-ichigo-super-bisha.mjs";
import {loadOriginalStockRukiaSuperEffects} from "./original-stock-rukia-super-effects.mjs";
import {isIchigoSuperBishaHit,isIchigoSuperBishaAction} from "./stock-ichigo-super-bisha.mjs";
import {loadOriginalIchigoUpperBisha} from "./original-stock-ichigo-upper-bisha.mjs";
import {isIchigoUpperBishaAction,isIchigoUpperBishaHit} from "./stock-ichigo-upper-bisha.mjs";
import {loadOriginalIchigoGroundBisha,isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {loadOriginalStockBishaCutIn,startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createIchigoGroundUShine} from "./stock-ichigo-ground-u-paint.mjs";
import {isIchigoGroundBishaShot,isIchigoGroundBishaAction,isIchigoGroundBishaHit} from "./stock-ichigo-ground-bisha.mjs";
const owned=new WeakSet(),cues={488:8,495:320,516:84,519:87,527:84,530:87,544:329,551:341,619:8,635:329,636:341};
export async function loadIchigoGroundBishaCombat(){
 const [art,cut,guard]=await Promise.all([loadOriginalIchigoGroundBisha(),loadOriginalStockBishaCutIn(),loadOriginalHeavyGuard()]);
 if(!art||!cut||!guard){for(const p of [art,cut,guard])p?.dispose?.();return null;}
 const [upper,superArt,superFx,bankai,half,firstGuard]=await Promise.all([loadOriginalIchigoUpperBisha(art),loadOriginalIchigoSuperBisha(),loadOriginalStockRukiaSuperEffects(),loadBankaiPlayerPack(),loadHalfPlayerPack(),loadOriginalStockIchigoGuard()]);
 const pack={art,upper,superArt,superFx,bankai,half,cut,guard,firstGuard,dispose(){if(owned.delete(pack))for(const p of [upper,superArt,superFx,bankai,half,art,cut,guard,firstGuard])p?.dispose();}};owned.add(pack);return Object.freeze(pack);
}
export function createIchigoGroundBishaMedia(p,{common,impactFrame,hitAudio,floor,getSfxGain,upperFx,heavyCut,lightHit,ownGuardArt}={}){
 if(!owned.has(p)||!isOriginalIchigoGroundBisha(p.art)||!isVerifiedOriginalKonEffects(common)||!floor?.audio[1]||!hitAudio||!impactFrame)return null;
 const lightGuard=isVerifiedOriginalNarutoGuardPack(ownGuardArt)?ownGuardArt:null,firstGuard=lightGuard&&isVerifiedOriginalStockIchigoGuard(p.firstGuard)?p.firstGuard:null;
 const {art,guard,upper,superFx}=p,superArt=superFx?p.superArt:null,superPainter=superArt?createStockBishaCutInPainter(p.cut,superArt):null,painter=createStockBishaCutInPainter(p.cut,art),shine=createIchigoGroundUShine(),track=createStockHitEffectTrack(e=>e.source===571?(lightGuard?.layout.contact[Math.max(0,e.age-1)]?{image:lightGuard.images.contact,cell:lightGuard.layout.contact[Math.max(0,e.age-1)]}:null):e.source===690?(upperFx?.m.frames[e.age-1]?{image:upperFx.m.image,cell:upperFx.m.frames[e.age-1]}:null):e.source===507?heavyCut?.impact.readImpact(e.age):e.source===841?superFx.sample(841,e.age):e.source===663?guard.readGuard(e.age):impactFrame(e.age),{spliceOnExpiry:true});
 if(!painter)return null;
 const bankai=isBankaiPlayerPack(p.bankai)&&superFx&&superArt?p.bankai:null,bankaiPainter=bankai?createStockBishaCutInPainter(p.cut,bankai.cut):null;
 const dashShadow=bankai?.dash?createStockGroundDashShadow({candidatePack:bankai.dash,candidateSeat:1,acceptReceipt:isStockIchigoWanjieDashReceipt}):null;
 const bankaiSuperPainter=bankai?.superBisha?createStockBishaCutInPainter(p.cut,bankai.superBisha):null;
 const bankaiUpperPainter=bankai?.upperBisha?createStockBishaCutInPainter(p.cut,bankai.upperBisha):null;
 const bankaiGroundPainter=bankai?.groundBisha?createStockBishaCutInPainter(p.cut,bankai.groundBisha):null;
 const half=isBankaiPlayerPack(p.half)&&superFx&&superArt?p.half:null,halfPainter=half?createStockBishaCutInPainter(p.cut,half.cut):null;
 let red=0,black=0,darkColor="#000000",holdY=0,dirY=1,offsetY=0;
 const sounds=Object.fromEntries(Object.values(cues).map(id=>[id,art.sound(id)]));Object.assign(sounds,{1:floor.audio[1],6:hitAudio,26:guard.audio[26]});if(lightGuard)sounds[14]=lightGuard.audio.contact;
 if(superArt){for(const [f,id] of [[674,4],[675,410],[695,432]])sounds[id]=superArt.cue(f);}
 if(bankai?.burst){sounds["burst-12"]=bankai.burst.sounds[12];sounds["burst-24"]=bankai.burst.sounds[24];}
 if(bankai){sounds[601]=bankai.cut.cue(642,1009);sounds[1134]=bankai.cut.cue(1168,938);sounds[703]=bankai.j1.sound(149);}
 if(bankai?.throw){for(const [f,l,id] of [[465,0,794],[465,1,319],[495,0,761],[496,0,867]])sounds["throw-"+id]=bankai.throw.sound(f,l);}
 if(bankai?.full){const pair=bankai.full.cut.sounds(990);sounds["full-1028"]=pair[0];sounds["full-2213"]=pair[1];sounds[1906]=bankai.full.j1.sound(130);}
 if(bankaiSuperPainter){sounds[1028]=bankai.superBisha.sound(722);sounds[1031]=bankai.superBisha.sound(725);}
 if(bankaiUpperPainter){sounds[937]=bankai.upperBisha.sound(616);}
 if(bankaiGroundPainter){sounds["bankai-bisha-794"]=bankai.groundBisha.sound(551);sounds[924]=bankai.groundBisha.sound(552);}
 if(bankai?.upU){sounds[761]=bankai.upU.sound(428);sounds[882]=bankai.upU.sound(434);}
 if(bankai?.groundU){sounds[716]=bankai.groundU.sound(276);sounds[794]=bankai.groundU.sound(294);sounds[319]=bankai.groundU.sound(295);}
 if(bankai?.dash)sounds[18]=bankai.dash.audio;
 if(bankai?.downU&&bankai?.downUDash){sounds[761]=bankai.downU.sound(349);sounds[867]=bankai.downU.sound(353);sounds[18]=bankai.downUDash.audio[18];}
 if(bankai?.airU){sounds[716]=bankai.airU.sound(111);sounds[721]=bankai.airU.sound(123);sounds[728]=bankai.airU.sound(127);sounds[319]=bankai.airU.sound(127,1);}
 if(bankai?.airJ)sounds["air-703"]=bankai.airJ.sound(96); // #703 with authored OutPoint44, unlike J1.
 if(bankai?.upJ&&upperFx?.m&&heavyCut?.impact&&lightHit){sounds[817]=bankai.upJ.sound(239);sounds[319]=bankai.upJ.sound(253);sounds[3]=lightHit;sounds[29]=heavyCut.impact.voice;}
 if(bankai?.downJ){sounds[791]=bankai.downJ.sound(212);sounds["down-j-794"]=bankai.downJ.sound(213);}
 if(bankai?.j3){sounds[761]=bankai.j3.sound(183);sounds[319]=bankai.j3.sound(184);}
 if(half){sounds[613]=half.cut.cue(642,1103);sounds[73]=half.j1.sound(152);}
 const audio=createLocalRoundAudio(sounds,Object.keys(sounds).map(id=>/^\d+$/.test(id)?Number(id):id),{getSfxGain});
 let face=null,noFace=false,flash=null,activePainter=painter,shadows=[],shadowCounter=0,dust=[];
 const dustFrame=q=>q.airborne?bankai.airDashClip?.read(q.age):q.pack?q.pack.dust(q.age):bankai.downUDash.read(q.age);
 const play=id=>{audio.play(id);track.cue(id);};
 return {art,upper,superArt,bankai,half,firstGuard,unlock:audio.unlock,dispose:audio.destroy,active:()=>!!face||noFace,
  step(anim,battle,prev){if(red)red=Math.max(0,red-2);if(black)black=Math.max(0,black-2);if(face)face=advanceStockBishaCutIn(face);if(flash&&anim&&++flash.age>=16)flash=null;track.advance(anim);if(anim&&holdY){offsetY=dirY*holdY;dirY*=-1;}
   const a=battle.p1,s=a.ichigoBisha,f=a.frame,advanced=prev.p1.frame!==f&&(a.active==="ichigo-ground-bisha"&&isIchigoGroundBishaAction(s,art)||a.active==="ichigo-upper-bisha"&&isIchigoUpperBishaAction(s,upper)||a.active==="ichigo-super-bisha"&&isIchigoSuperBishaAction(s,superArt));
   const chosen=taggedForm(bankai,a)?bankai:taggedForm(half,a)?half:null,full=bankaiFullOwned(bankai,a),form=chosen?a.bankai:null,formChanged=form&&form!==prev.p1.bankai;
   if((form||a.id==="ichigo")&&a.energyBurst!==prev.p1.energyBurst&&a.energyBurst?.playSound)audio.play("burst-"+a.energyBurst.playSound);
   let formShine=false;
   if(formChanged)for(const e of form.events){
    if(e.type==="cut-in"){activePainter=chosen===half?halfPainter:bankaiPainter;face=startStockBishaCutIn(a.x,battle.p2.x,prev.camera.zoom);track.mark({source:841,x:a.x,y:a.y-50,age:0,add:true});play(4);}
    if(e.type==="voice")play(e.id);if(e.type==="shine"){if(e.color===16711680)red=20;else formShine=true;}if(e.type==="shake")holdY=e.y;
    if(e.type==="end-shake"){holdY=offsetY=0;}if(e.type==="resume")face=null;
   }
   if(full&&a.fullTransform!==prev.p1.fullTransform)for(const e of a.fullTransform.events){
    if(e.type==="cut-in"){noFace=true;face=null;track.mark({source:841,x:a.x,y:a.y-50,age:0,add:true});play(4);}
    if(e.type==="voice"){audio.play("full-"+e.id);track.cue(e.id);}
    if(e.type==="shake")track.startShake(e.y,e.ms);if(e.type==="resume")noFace=false;
   }
   if(form&&a.active==="bankai-j"&&a.bankaiJ?.soundFrame&&prev.p1.frame!==a.frame)play(full?1906:chosen===half?73:703);
   if(form&&a.active==="bankai-j2"&&a.bankaiJ2?.soundFrame===166&&prev.p1.frame!==166)play(703);
   if(form&&a.active==="bankai-j3"&&a.bankaiJ3?.soundFrame&&prev.p1.frame!==f){play(f===183?761:319);if(a.bankaiJ3.blackShine){black=16;darkColor="#000000";}}
   dashShadow?.advance(anim,prev.p1.bankaiDash?{...prev.p1.bankaiDash,renderX:prev.p1.renderX,renderY:prev.p1.renderY}:null);
   if(anim){
    if((prev.p1.bankaiAirU?.shadow||prev.p1.bankaiDownU?.shadow||prev.p1.bankaiGroundU?.shadow||prev.p1.bankaiUpU?.shadow||prev.p1.bankaiGroundBisha?.shadow||prev.p1.bankaiThrow?.shadow||prev.p1.bankaiUpperBisha?.shadow||prev.p1.bankaiSuperBisha?.shadow)&&shadowCounter++>1){const old=prev.p1;shadowCounter=0;shadows.push({pack:old.bankaiSuperBisha?bankai.superBisha:old.bankaiUpperBisha?bankai.upperBisha:old.bankaiThrow?bankai.throw:old.bankaiGroundBisha?bankai.groundBisha:old.bankaiUpU?bankai.upU:old.bankaiGroundU?bankai.groundU:old.bankaiDownU?bankai.downU:bankai.airU,frame:old.frame,x:old.renderX??old.x,y:old.renderY??old.y,facing:old.facing,alpha:.8});}
    dust=dust.filter(q=>{q.age++;return dustFrame(q);});
    for(let i=0;i<shadows.length;i++){shadows[i].alpha-=.1;if(shadows[i].alpha<=0)shadows.splice(i,1);}
   }
   if(form&&a.active==="bankai-throw"&&a.bankaiThrow!==prev.p1.bankaiThrow)for(const id of a.bankaiThrow.cues){audio.play("throw-"+id);track.cue(id);}
   if(form&&a.bankaiDashReceipt!==prev.p1.bankaiDashReceipt&&isStockIchigoWanjieDashReceipt(a.bankaiDashReceipt)){const r=a.bankaiDashReceipt;dashShadow?.consume(r);for(const e of r.events)if(e.type==="dash-launch"){dust.push({x:e.x,y:e.y,facing:e.facing,age:0,pack:bankai.dash,airborne:e.airborne});play(18);}}
   if(form&&a.active==="bankai-super-bisha"&&a.bankaiSuperBisha!==prev.p1.bankaiSuperBisha){const v=a.bankaiSuperBisha;if(v.cutIn==="start"){activePainter=bankaiSuperPainter;face=startStockBishaCutIn(a.x,battle.p2.x,prev.camera.zoom);track.mark({source:841,x:a.x,y:a.y-50,age:0,add:true});}if(v.cutIn==="end")face=null;if(v.cue)play(v.cue);if(v.shake&&!prev.p1.bankaiSuperBisha?.shake)holdY=3;if(!v.shake&&prev.p1.bankaiSuperBisha?.shake){holdY=offsetY=0;}if(v.shine){formShine=true;black=16;darkColor="#"+v.dark.toString(16).padStart(6,"0");}}
   if(form&&a.active==="bankai-upper-bisha"&&a.bankaiUpperBisha!==prev.p1.bankaiUpperBisha){const u=a.bankaiUpperBisha;if(u.cutIn==="start"){activePainter=bankaiUpperPainter;face=startStockBishaCutIn(a.x,battle.p2.x,battle.camera.zoom);flash={age:0,x:a.x,y:a.y-50};}if(u.cutIn==="end")face=null;if(u.cue)play(u.cue);if(u.shine)formShine=true;}
   if(form&&a.active==="bankai-ground-bisha"&&a.bankaiGroundBisha!==prev.p1.bankaiGroundBisha){
    const v=a.bankaiGroundBisha;if(v.cutIn==="start"){activePainter=bankaiGroundPainter;face=startStockBishaCutIn(a.x,battle.p2.x,battle.camera.zoom);flash={age:0,x:a.x,y:a.y-50};}
    if(v.cutIn==="end")face=null;
    if(v.cue===794){audio.play("bankai-bisha-794");track.cue(794);}else if(v.cue)play(v.cue);
    if(v.shine){formShine=true;black=16;darkColor="#"+v.dark.toString(16).padStart(6,"0");}
   }
   if(form&&a.active==="bankai-up-u"&&a.bankaiUpU!==prev.p1.bankaiUpU){if(a.bankaiUpU.cue)play(a.bankaiUpU.cue);if(a.bankaiUpU.shine){black=16;darkColor="#000000";}}
   if(form&&a.active==="bankai-ground-u"&&a.bankaiGroundU!==prev.p1.bankaiGroundU&&a.bankaiGroundU.cue)play(a.bankaiGroundU.cue);
   if(form&&a.active==="bankai-down-u"&&a.bankaiDownU!==prev.p1.bankaiDownU){const s=a.bankaiDownU;if(s.cue)play(s.cue);if(s.shine){black=16;darkColor="#"+s.shine.toString(16).padStart(6,"0");}if(s.dashEffect){dust.push({x:a.x,y:a.y,facing:a.facing,age:0});play(18);}}
   if(form&&a.active==="bankai-air-u"&&a.bankaiAirU!==prev.p1.bankaiAirU){for(const id of a.bankaiAirU.cues)play(id);}
   if(form&&a.active==="bankai-air-j"&&a.bankaiAirJ.cue===703&&prev.p1.frame!==96){audio.play("air-703");track.cue(703);}
   if(form&&a.active==="bankai-up-j"&&prev.p1.frame!==f){if(a.bankaiUp.cue)play(f===239?817:319);if(a.bankaiUp.shine){black=16;darkColor="#"+a.bankaiUp.shine.toString(16).padStart(6,"0");}}
   if(form&&a.active==="bankai-down-j"&&prev.p1.frame!==f){if(a.bankaiDown.soundFrame){if(f===212)play(791);else{audio.play("down-j-794");track.cue(794);}}if(a.bankaiDown.shakeY)track.startShake(2*a.bankaiDown.shakeY,0);if(a.bankaiDown.shine){black=16;darkColor="#"+a.bankaiDown.shine.toString(16).padStart(6,"0");}}
   if(advanced&&f===674){activePainter=superPainter;face=startStockBishaCutIn(a.x,battle.p2.x,prev.camera.zoom);track.mark({source:841,x:a.x,y:a.y-50,age:0,add:true});}
   if(advanced&&(f===488||f===619)){activePainter=painter;face=startStockBishaCutIn(a.x,battle.p2.x,battle.camera.zoom);flash={age:0,x:a.x,y:a.y-50};}
   if(advanced&&(f===516||f===631||f===690))face=null;
   if(advanced&&cues[f])play(cues[f]);if(advanced&&s.sound&&a.active==="ichigo-super-bisha")play(s.sound);if(advanced&&s.shines)track.flash(.2);shine.step(formShine||advanced&&(s.shine||s.shines)?{type:"shine",alpha:.2}:null);
   for(const h of battle.contacts??[])if((isBankaiOwnGuardContact(h)||firstGuard&&h.attacker==="p2"&&h.target==="p1"&&h.guardFx?.symbolId===571&&["block","break"].includes(h.kind))&&lightGuard){track.mark({source:571,...h.hitCenter,age:0,rotation:0,facing:h.effectFacing,add:true});play(14);if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,rotation:0,facing:battle.p1.facing,add:true});play(6);track.startShakeX(6,400);}}
   for(const h of battle.contacts??[])if(isBankaiTrainingHit(h)&&(["kj21","kj2"].includes(h.id)||["tz","zh2","zh1","zh3"].includes(h.id)&&h.hitType===6)){
    const heavy=h.hitType===6;if(heavy&&!audio.isPlaying(1)&&Math.random()<=.5)play(1);track.mark({source:heavy?507:690,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play(heavy?29:3);if(heavy){track.flash();track.startShake(6,400);}
   }
   for(const h of battle.contacts??[])if(isFirstIchigoBurstFlyHit(h)||isBankaiBurstFlyHit(h)||isIchigoGroundBishaHit(h)||isIchigoUpperBishaHit(h)||isIchigoSuperBishaHit(h)||isBankaiTrainingHit(h)&&["kj1","bs","cbs"].includes(h.id)&&h.hitType===5){
    if(h.kind==="hit"){if(!audio.isPlaying(1)&&(!isBankaiTrainingHit(h)||Math.random()<=.5))play(1);track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play(6);track.flash();track.startShake(6,400);}
    else{track.mark({source:663,...h.hitCenter,age:0,rotation:0,facing:h.effectFacing,add:true});play(26);track.flash(.15);track.startShake(6,400);
     if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,rotation:0,facing:battle.p2.facing,add:true});play(6);track.startShakeX(6,400);}}
   }
  },
  drawActor(ctx,a){if(firstGuard&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="guard"){
   const c=findOriginalStockIchigoGuardCell(firstGuard,a.frame);if(!c)throw Error("Missing authentic first Ichigo guard");
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(firstGuard.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}return true;
  }const chosen=taggedForm(bankai,a)?bankai:taggedForm(half,a)?half:null;if(chosen){
   const x=a.renderX??a.x,y=a.renderY??a.y;if(bankaiFullOwned(bankai,a)){const source=bankai.full;if(a.fullTransform.pose!=="idle")return source.cut.draw(ctx,a.fullTransform,{x,y});return (a.active==="bankai-j"?source.j1:a.active==="bankai-hurt"?source.hurt:source.motion).draw(ctx,a.frame,x,y,a.facing,a.pose==="idle"?Math.max(0,(a.idleFrame??1)-1):Math.max(0,a.childFrame??0));}if(a.active==="bankai-dash")return chosen.dash.draw(ctx,{...a,x,y});if(a.bankai.pose!=="idle")return chosen.cut.draw(ctx,{...a,actor:a.bankai.actor,x,y});
   return (a.active==="bankai-super-bisha"?chosen.superBisha:a.active==="bankai-upper-bisha"?chosen.upperBisha:a.active==="bankai-throw"?chosen.throw:a.active==="bankai-ground-bisha"?chosen.groundBisha:a.active==="bankai-up-u"?chosen.upU:a.active==="bankai-ground-u"?chosen.groundU:a.active==="bankai-down-u"?chosen.downU:a.active==="bankai-air-u"?chosen.airU:a.active==="bankai-air-j"?chosen.airJ:a.active==="bankai-up-j"?chosen.upJ:a.active==="bankai-down-j"?chosen.downJ:a.active==="bankai-j3"?chosen.j3:a.active==="bankai-j2"?chosen.j2:a.active==="bankai-j"?chosen.j1:["bankai-hurt","bankai-guard"].includes(a.active)?chosen.hurt:chosen.motion).draw(ctx,a.frame,x,y,a.facing,a.pose==="idle"?Math.max(0,(a.idleFrame??1)-1):Math.max(0,a.childFrame??0));
  }if(a.active==="ichigo-super-bisha"&&isIchigoSuperBishaAction(a.ichigoBisha,superArt))return superArt.draw(ctx,{...a,x:a.renderX??a.x,y:a.renderY??a.y,overlayChild:a.ichigoBisha.overlayChild});if(a.active==="ichigo-upper-bisha"&&isIchigoUpperBishaAction(a.ichigoBisha,upper))return upper.draw(ctx,{...a,x:a.renderX??a.x,y:a.renderY??a.y,overlayChild:a.ichigoBisha.overlayChild});return a.active==="ichigo-ground-bisha"&&isIchigoGroundBishaAction(a.ichigoBisha,art)&&art.drawActor(ctx,{...a,x:a.renderX??a.x,y:a.renderY??a.y});},
  drawShadows(ctx){for(const q of dashShadow?.read().paintOrder??[]){ctx.save();try{ctx.globalAlpha=q.alpha;bankai.dash.draw(ctx,q,true);}finally{ctx.restore();}}for(const q of shadows){ctx.save();try{ctx.globalAlpha=q.alpha;q.pack.draw(ctx,q.frame,q.x,q.y,q.facing,0,true);}finally{ctx.restore();}}},
  drawBack(ctx){return activePainter.draw(ctx,face);},
  draw(ctx,shots){for(const q of dust){const r=dustFrame(q);if(r){const c=r.cell;ctx.save();try{ctx.translate(q.x,q.y);ctx.scale(q.facing,1);ctx.drawImage(r.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}}for(const s of shots??[])if(isIchigoGroundBishaShot(s,art))art.drawMissile(ctx,s);
   if(flash){const row=readOriginalKonEffectFrame(common,"flash",flash.age),c=row?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(row.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}
   track.draw(ctx);
  },shine(ctx){shine.draw(ctx);if(red>5||black>5){ctx.save();try{ctx.globalCompositeOperation=red>5?"lighter":"darken";ctx.globalAlpha=Math.max(red,black)/100;ctx.fillStyle=red>5?"#ff0000":darkColor;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}track.shine(ctx,0);},shiftX:track.shiftX,shiftY:()=>track.shiftY()+offsetY,
  witness:()=>({...track.witness(),face:face?[face.slot,face.frame]:null,noFace,bankaiDashShadow:dashShadow?.read()??null,flash:flash?.age??null})};
}
