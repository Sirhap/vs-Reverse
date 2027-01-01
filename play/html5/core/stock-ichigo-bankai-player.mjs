import {applyBankaiKonOwnerPower} from "./stock-kon-owner-power.mjs";
import {isStockIchigoWanjieDash} from "./stock-ichigo-wanjie-dash.mjs";
import {loadOriginalStockEnergyBurst} from "./original-stock-energy-burst.mjs";
import {stepBankaiBurstPlayer,resolveBankaiBurstContact,resolveBankaiBurstSteel} from "./stock-ichigo-bankai-burst.mjs";
import {advanceBankaiOwnGuard,resolveBankaiOwnGuard,finishBankaiOwnGuard,isBankaiOwnGuard} from "./stock-ichigo-bankai-own-guard.mjs";
import {advanceBankaiDash,finishBankaiDash} from "./stock-ichigo-bankai-dash-player.mjs";
import {loadOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {resolveBankaiBishaGuard} from "./stock-ichigo-bankai-bisha-guard.mjs";
import {loadBankaiFullPlayer,bankaiFullOwned,bankaiFullFrozen,pollBankaiFullPlayer,stepBankaiFullPlayer} from "./stock-ichigo-bankai-full-player.mjs";
import {advanceBankaiSuperBisha,bankaiSuperBishaFrozen,stepFrozenBankaiSuperBisha} from "./stock-ichigo-bankai-super-bisha-player.mjs";
import {readIchigoWanjieSuperBishaHitVO,bindBankaiSuperBishaHit} from "./stock-ichigo-wanjie-super-bisha.mjs";
import {advanceBankaiUpperBisha,resolveBankaiUpperBishaContact,bankaiUpperBishaFrozen,stepFrozenBankaiUpperBisha} from "./stock-ichigo-bankai-upper-bisha-player.mjs";
import {advanceBankaiThrow,resolveBankaiThrowContact,bankaiThrowTargetBody} from "./stock-ichigo-bankai-throw-player.mjs";
import {loadOriginalIchigoXuhuaHalfMotion,loadOriginalIchigoXuhuaHalfFirstJ,loadOriginalIchigoXuhuaHalfEncounter,isOriginalIchigoXuhuaHalfMotion,isOriginalIchigoXuhuaHalfFirstJ,isOriginalIchigoXuhuaHalfEncounter} from "./original-stock-ichigo-xuhua-half.mjs";
import {loadOriginalStockIchigoHalfTransform,isOriginalStockIchigoHalfTransform} from "./original-stock-ichigo-half-transform.mjs";
import {isIchigoDownTransform,pollIchigoDownTransform,stepIchigoDownTransform} from "./stock-ichigo-down-transform.mjs";
import {enterIchigoXuhuaHalfFirstJ,stepIchigoXuhuaHalfFirstJ,readIchigoXuhuaHalfFirstJHitVO} from "./stock-ichigo-xuhua-half-first-j.mjs";
import {enterIchigoWanjieSecondJ,stepIchigoWanjieSecondJ,isIchigoWanjieSecondJ,readIchigoWanjieSecondJHitVO} from "./stock-ichigo-wanjie-second-j.mjs";
import {advanceBankaiGroundBisha,bankaiGroundBishaFrozen,stepFrozenBankaiGroundBisha} from "./stock-ichigo-bankai-ground-bisha-player.mjs";
import {readIchigoWanjieGroundBishaHitVO,makeBankaiGroundBishaHit} from "./stock-ichigo-wanjie-ground-bisha.mjs";
import {advanceBankaiUpU} from "./stock-ichigo-bankai-up-u-player.mjs";
import {readIchigoWanjieUpUHitVO,makeBankaiUpUHit} from "./stock-ichigo-wanjie-up-u.mjs";
import {advanceBankaiDownU,advanceBankaiGroundU} from "./stock-ichigo-bankai-ground-player.mjs";
import {readIchigoWanjieGroundUHitVO} from "./stock-ichigo-wanjie-ground-u.mjs";
import {readIchigoWanjieDownUHitVO,makeBankaiDownUHit} from "./stock-ichigo-wanjie-down-u.mjs";
import {loadOriginalGroundDashClip,loadOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {advanceBankaiAirU} from "./stock-ichigo-bankai-air-player.mjs";
import {readIchigoWanjieAirUHitVO,makeBankaiAirUHit} from "./stock-ichigo-wanjie-air-u.mjs";
import {beginStockNarutoBankaiAirUFly} from "./stock-naruto-ground-u-fly.mjs";
import {advanceBankaiAirJ} from "./stock-ichigo-bankai-air-player.mjs";
import {readIchigoWanjieAirJHitVO} from "./stock-ichigo-wanjie-air-j.mjs";
import {advanceBankaiUpper} from "./stock-ichigo-bankai-upper-player.mjs";
import {readIchigoWanjieUpJHitVO} from "./stock-ichigo-wanjie-up-j.mjs";
import {enterIchigoWanjieDownJ,stepIchigoWanjieDownJ,readIchigoWanjieDownJHitVO} from "./stock-ichigo-wanjie-down-j.mjs";
import {applyStockGuardContact,stockGuardRearHit} from "./stock-guard.mjs";
import {enterIchigoWanjieThirdJ,stepIchigoWanjieThirdJ,isIchigoWanjieThirdJ,readIchigoWanjieThirdJHitVO} from "./stock-ichigo-wanjie-third-j.mjs";
// Source-owned P1 form transfer. A P2 Arcade seat or TEAM receipt cannot create this fighter.
import {loadOriginalIchigoWanjieSuperBisha,loadOriginalIchigoWanjieUpperBisha,loadOriginalIchigoWanjieThrow,loadOriginalIchigoWanjieGroundBisha,loadOriginalIchigoWanjieUpU,loadOriginalIchigoWanjieGroundU,loadOriginalIchigoWanjieDownU,loadOriginalIchigoWanjieAirU,loadOriginalIchigoWanjieAirJ,loadOriginalIchigoWanjieUpJ,loadOriginalIchigoWanjieDownJ,loadOriginalIchigoWanjieThirdJ,loadOriginalIchigoWanjieSecondJ,loadOriginalIchigoWanjieMotion,loadOriginalIchigoWanjieFirstJ,loadOriginalIchigoWanjieEncounter,isOriginalIchigoWanjieMotion,isOriginalIchigoWanjieFirstJ,isOriginalIchigoWanjieEncounter} from "./original-stock-ichigo-wanjie.mjs";
import {loadOriginalStockIchigoBankaiTransform,isOriginalStockIchigoBankaiTransform} from "./original-stock-ichigo-bankai-transform.mjs";
import {isIchigoNeutralBankai,stepIchigoNeutralBankai,pollIchigoNeutralBankai} from "./stock-ichigo-neutral-bankai.mjs";
import {enterIchigoWanjieFirstJ,stepIchigoWanjieFirstJ,readIchigoWanjieFirstJHitVO} from "./stock-ichigo-wanjie-first-j.mjs";
import {makeLocalStockStep,neutralActor,createLocalStockActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {advanceStockWalkPosition,createStockWalk} from "./stock-walk.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createJumpPreviewState,hasBankaiNeutralAir,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {intersectStockBodies,resolveStockTransformedBankaiBodyPush} from "./stock-body-push.mjs";
import {XIANSHI_STAGE,resolveStagePosition} from "./xianshi-stage.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
const F=Object.freeze,owned=new WeakSet(),move=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:[]}}),hits=new WeakSet();
export const isBankaiTrainingHit=h=>hits.has(h);
const bankai=F({id:"ichigo_wanjie",actor:1168,jFrame:145,hurt:826,loadCut:loadOriginalStockIchigoBankaiTransform,cut:isOriginalStockIchigoBankaiTransform,
 load:[loadOriginalIchigoWanjieMotion,loadOriginalIchigoWanjieFirstJ,loadOriginalIchigoWanjieEncounter],check:[isOriginalIchigoWanjieMotion,isOriginalIchigoWanjieFirstJ,isOriginalIchigoWanjieEncounter],
 action:isIchigoNeutralBankai,poll:pollIchigoNeutralBankai,step:stepIchigoNeutralBankai,first:enterIchigoWanjieFirstJ,stepJ:stepIchigoWanjieFirstJ,read:readIchigoWanjieFirstJHitVO});
const half=F({id:"ichigo_xuhua_half",actor:1855,jFrame:148,hurt:964,loadCut:loadOriginalStockIchigoHalfTransform,cut:isOriginalStockIchigoHalfTransform,
 load:[loadOriginalIchigoXuhuaHalfMotion,loadOriginalIchigoXuhuaHalfFirstJ,loadOriginalIchigoXuhuaHalfEncounter],check:[isOriginalIchigoXuhuaHalfMotion,isOriginalIchigoXuhuaHalfFirstJ,isOriginalIchigoXuhuaHalfEncounter],
 action:isIchigoDownTransform,poll:pollIchigoDownTransform,step:stepIchigoDownTransform,first:enterIchigoXuhuaHalfFirstJ,stepJ:stepIchigoXuhuaHalfFirstJ,read:readIchigoXuhuaHalfFirstJHitVO});
export const isBankaiPlayerPack=p=>owned.has(p)&&p.profile.cut(p.cut)&&p.profile.check.every((check,i)=>check([p.motion,p.j1,p.hurt][i]));
async function loadFormPlayer(profile,{signal}={}){
 const [motion,j1,hurt,j2,j3,downJ,upJ,airJ,airU,downU,downUDash,groundU,upU,groundBisha,throwPack,upperBisha,superBisha,full,dash,airDashClip,burst]=await Promise.all([...profile.load.map(fn=>fn({signal})),profile===bankai?loadOriginalIchigoWanjieSecondJ({signal}):null,profile===bankai?loadOriginalIchigoWanjieThirdJ({signal}):null,profile===bankai?loadOriginalIchigoWanjieDownJ({signal}):null,profile===bankai?loadOriginalIchigoWanjieUpJ({signal}):null,profile===bankai?loadOriginalIchigoWanjieAirJ({signal}):null,profile===bankai?loadOriginalIchigoWanjieAirU({signal}):null,profile===bankai?loadOriginalIchigoWanjieDownU({signal}):null,profile===bankai?loadOriginalGroundDashClip({signal}):null,profile===bankai?loadOriginalIchigoWanjieGroundU({signal}):null,profile===bankai?loadOriginalIchigoWanjieUpU({signal}):null,profile===bankai?loadOriginalIchigoWanjieGroundBisha({signal}):null,profile===bankai?loadOriginalIchigoWanjieThrow({signal}):null,profile===bankai?loadOriginalIchigoWanjieUpperBisha({signal}):null,profile===bankai?loadOriginalIchigoWanjieSuperBisha({signal}):null,profile===bankai?loadBankaiFullPlayer({signal}):null,profile===bankai?loadOriginalArcadeCandidateDash({id:"ichigo_wanjie",signal}):null,profile===bankai?loadOriginalAirDashClip({signal}):null,profile===bankai?loadOriginalStockEnergyBurst({signal}):null]),cut=await profile.loadCut(motion,{signal});
 if(!motion||!j1||!hurt||!cut){for(const p of [cut,motion,j1,hurt,j2,j3,downJ,upJ,airJ,airU,downU,downUDash,groundU,upU,groundBisha,throwPack,upperBisha,superBisha,full,dash,airDashClip,burst])p?.dispose();return null;}
 const p=F({profile,motion,j1,hurt,j2,j3,downJ,upJ,airJ,airU,downU,downUDash,groundU,upU,groundBisha,throw:throwPack,upperBisha,superBisha,full,dash,airDashClip,burst,cut,dispose(){if(owned.delete(p))for(const q of [cut,motion,j1,hurt,j2,j3,downJ,upJ,airJ,airU,downU,downUDash,groundU,upU,groundBisha,throwPack,upperBisha,superBisha,full,dash,airDashClip,burst])q?.dispose();}});owned.add(p);return p;
}
export const loadBankaiPlayerPack=o=>loadFormPlayer(bankai,o),loadHalfPlayerPack=o=>loadFormPlayer(half,o);
export const taggedForm=(p,a)=>isBankaiPlayerPack(p)&&a?.slot==="p1"&&p.profile.action(a.bankai,p.cut);
const tagged=taggedForm;
export {bankaiGroundBishaFrozen,stepFrozenBankaiGroundBisha,bankaiUpperBishaFrozen,stepFrozenBankaiUpperBisha,bankaiSuperBishaFrozen,stepFrozenBankaiSuperBisha,bankaiFullOwned,bankaiFullFrozen};
export const stepFrozenBankaiFullPlayer=(p,a,animation)=>stepBankaiFullPlayer(p,a,animation,false);
export const bankaiFrozen=(p,a)=>tagged(p,a)&&a.bankai.casterOnly;
function sync(p,a,s){
 if(s.pose==="idle"){
  const init=createLocalStockActor(p.profile.id,a);
  return {...a,...init,bankai:s,actorSymbol:p.profile.actor,hp:a.hp,hpMax:a.hpMax,qi:a.qi,fzqi:a.fzqi,energy:a.energy,energyMax:a.energyMax,energyCooldown:a.energyCooldown,energyOverLoad:a.energyOverLoad,
   canBeHit:true,isAllowBeHit:true,attackEvent:null,vec2X:s.vec2X,vec2Y:0,renderX:a.renderX,renderY:a.renderY};
 }
 return {...a,bankai:s,actorSymbol:s.actor,active:"bankai-transform",pose:s.pose,x:s.x,y:s.y,vecX:0,vec2X:s.vec2X,actionState:50,actionLabel:s.outer===2?(p.profile===half?"万解S":"万解"):"开场",canBeHit:false,isAllowBeHit:false,frame:s.frame,cachedBodyFrame:null,attackEvent:s.events[0]?.type==="request"?(p.profile===half?1101:1001):null,actionGrants:null};
}
export function stepFrozenBankai(p,a,animation){return sync(p,a,p.profile.step(p.cut,a.bankai,{animation,worldRan:false}));}
const place=(r,a)=>r&&({x:a.x+(a.facing===1?r.x:-r.x-r.width),y:a.y+r.y,width:r.width,height:r.height});
function bankaiBody(p,a){if(a.cachedBodyFrame!==a.frame)return null;if(a.active==="bankai-dash")return p.dash?.body(a)??null;const r=a.active==="bankai-super-bisha"?p.superBisha:a.active==="bankai-upper-bisha"?p.upperBisha:a.active==="bankai-throw"?p.throw:a.active==="bankai-ground-bisha"?p.groundBisha:a.active==="bankai-up-u"?p.upU:a.active==="bankai-ground-u"?p.groundU:a.active==="bankai-down-u"?p.downU:a.active==="bankai-air-u"?p.airU:a.active==="bankai-air-j"?p.airJ:a.active==="bankai-up-j"?p.upJ:a.active==="bankai-down-j"?p.downJ:a.active==="bankai-j3"?p.j3:a.active==="bankai-j2"?p.j2:a.active==="bankai-j"?p.j1:["bankai-hurt","bankai-guard"].includes(a.active)?p.hurt:p.motion;return r.bodyArea(a.frame,a.x,a.y,a.facing);}
const props=(a,body,fighterId,actorSymbol,heavy=3)=>({...a,body,fighterId,actorSymbol,heavy,speedPlus:.5,isTouchSide:a.isTouchSide===true,isCross:a.isCross===true,destroyed:false});
function hit(a,b,vo,rect){
 const h=F({id:vo.id,kind:"hit",hitType:vo.hitType,hitVO:vo,attacker:a.slot,target:b.slot,sourceFrame:a.frame,rawDamage:vo.power,hpBefore:b.hp,hpAfter:Math.max(0,b.hp-vo.power),hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:vo.hitx*a.facing,y:b.inAir&&vo.hity<=0?vo.hity-3:!b.inAir&&vo.hity<0?vo.hity-6:vo.hity})});hits.add(h);return h;
}
// The source floor guard consumes 90 for isBreakDef regardless of attack power.
function guardedDown(a,b,vo,r){
 const broken=b.energy<90,hpAfter=Math.max(0,b.hp-vo.power*(broken?.15:.05)),targetQi=Math.min(20,vo.power*.08),x=(broken?5:vo.hitx)*a.facing;
 const old=hit(a,b,vo,r),h=F({...old,kind:broken?"break":"block",hpAfter,hpLost:b.hp-hpAfter,energyBefore:b.energy,energyAfter:Math.max(0,b.energy-90),energyCost:90,vectorX:x,
  dampingX:broken?.1:1,victimQiGain:targetQi,effectFacing:a.facing,hitGap:4,holdAnimation:broken?42:7});hits.add(h);
 const target=broken?{...applyLocalStockHurt(b,h),energy:h.energyAfter,energyCooldown:24,energyOverLoad:false,vecX:x,vecY:0,hurtHold:42,hitGap:4,dampingX:.1,dampingY:0,qi:Math.min(300,b.qi+targetQi)}:applyStockGuardContact(b,h);
 return {p1:{...a,qi:Math.min(300,a.qi+vo.power*.17)},p2:target,contacts:F([h]),freeze:broken?30:24};
}
function contact(p,a,b,c){
 const burstContact=resolveBankaiBurstContact(p,a,b,c);if(burstContact)return burstContact;
 if(a.active==="bankai-throw")return resolveBankaiThrowContact(p,a,b,c);
 if(a.active==="bankai-upper-bisha")return resolveBankaiUpperBishaContact(p,a,b,c);
 const upper=a.active==="bankai-up-j",air=a.active==="bankai-air-j",dive=a.active==="bankai-air-u",downU=a.active==="bankai-down-u",groundU=a.active==="bankai-ground-u",upU=a.active==="bankai-up-u",groundBisha=a.active==="bankai-ground-bisha",superBisha=a.active==="bankai-super-bisha";
 const neutralAir=a.active==="move"&&hasBankaiNeutralAir(a.move)&&a.frame===a.move.actor.frame;
 const brakedAir=a.active==="bankai-dash"&&a.airDash&&isStockIchigoWanjieDash(a.bankaiDash)&&a.bankaiDash.airDash&&a.frame===a.bankaiDash.frame&&a.frame>=45&&a.frame<50&&a.move?.jumpState?.jumpTimes===0;
 const incomingAir=a.id==="ichigo_wanjie"&&a.actorSymbol===1168&&(neutralAir||brakedAir)&&a.inAir&&!a.grounded&&a.cachedBodyFrame===a.frame&&b.id==="naruto"&&b.grounded&&!b.inAir;
 if(!c.animation||!a.alive||!b.alive||!incomingAir&&!upU&&!upper&&!air&&(!a.grounded||!b.grounded||a.inAir||b.inAir))return {p1:a,p2:b};
 const down=a.active==="bankai-down-j",third=a.active==="bankai-j3",second=a.active==="bankai-j2",jab=superBisha?readIchigoWanjieSuperBishaHitVO(p.superBisha,a.bankaiSuperBisha):groundBisha?readIchigoWanjieGroundBishaHitVO(p.groundBisha,a.bankaiGroundBisha):upU?readIchigoWanjieUpUHitVO(p.upU,a.bankaiUpU):groundU?readIchigoWanjieGroundUHitVO(p.groundU,a.bankaiGroundU):downU?readIchigoWanjieDownUHitVO(p.downU,a.bankaiDownU):dive?readIchigoWanjieAirUHitVO(p.airU,a.bankaiAirU):air?readIchigoWanjieAirJHitVO(p.airJ,a.bankaiAirJ):upper?readIchigoWanjieUpJHitVO(p.upJ,a.bankaiUp):down?readIchigoWanjieDownJHitVO(p.downJ,a.bankaiDown):third?readIchigoWanjieThirdJHitVO(p.j3,a.bankaiJ3):second?readIchigoWanjieSecondJHitVO(p.j2,a.bankaiJ2):p.profile.read(p.j1,a.bankaiJ),marker=jab&&(superBisha?p.superBisha:groundBisha?p.groundBisha:upU?p.upU:groundU?p.groundU:downU?p.downU:dive?p.airU:air?p.airJ:upper?p.upJ:down?p.downJ:third?p.j3:second?p.j2:p.j1).attackArea(a.frame,a.x,a.y,a.facing),target=readIchigoProjectileTargetBody(b,{stableWall:true});
 const nMarker=b.active==="attack"&&[132,133].includes(b.frame)&&b.cachedBodyFrame===b.frame&&readStockFirstJFrame("naruto",b.frame)?.attack;
 const r1=(superBisha||groundBisha||upU||groundU||downU||dive||air||upper||down||third||second||a.active==="bankai-j")&&a.cachedBodyFrame===a.frame&&(b.active==="move"||(third||second||down||upper||groundBisha||superBisha)&&b.active==="hurt"||upper&&b.active==="ichigo-j3-hurt"||(down||groundBisha||superBisha)&&b.active==="guard")&&intersectStockBodies(marker,place(target,b));
 const r2=nMarker&&(a.active==="move"||a.active==="bankai-dash"&&a.frame>=45||a.active==="bankai-guard")&&a.canBeHit!==false&&(a.hitGap??0)===0&&intersectStockBodies(place(nMarker,b),bankaiBody(p,a));
 if(r1&&(groundBisha||superBisha)&&b.active==="guard"&&b.defenseActive&&!stockGuardRearHit(b,a)){const result=resolveBankaiBishaGuard(a,b,hit(a,b,jab,r1));if(result){hits.add(result.hit);return {p1:a,p2:result.target,contacts:F([result.hit]),freeze:result.freeze};}}
 if(r1&&down&&b.active==="guard"&&b.defenseActive&&!stockGuardRearHit(b,a))return guardedDown(a,b,jab,r1);
 if(r1&&(dive||downU||upU||groundBisha||superBisha)){
  const h=superBisha?bindBankaiSuperBishaHit(p.superBisha,a.bankaiSuperBisha,hit(a,b,jab,r1),b):groundBisha?makeBankaiGroundBishaHit(p.groundBisha,a,b,hit(a,b,jab,r1)):upU?makeBankaiUpUHit(p.upU,a,b,hit(a,b,jab,r1)):downU?makeBankaiDownUHit(p.downU,a,b,hit(a,b,jab,r1)):makeBankaiAirUHit(p.airU,a,b,hit(a,b,jab,r1)),fly=beginStockNarutoBankaiAirUFly(b,h);
  if(!fly)return {p1:a,p2:b};
  return {p1:{...a,qi:Math.min(300,a.qi+(groundBisha||superBisha?0:.17*jab.power))},p2:{...b,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,defenseHiting:false,qi:Math.min(300,b.qi+Math.min(20,.08*jab.power))},contacts:F([h]),freeze:24};
 }
 if(r1){
  const raw=hit(a,b,jab,r1);
  const h=p.profile===bankai&&(second||a.active==="bankai-j")?applyBankaiKonOwnerPower(raw,c.konOwnerBuff)??raw:raw;
  if(h!==raw)hits.add(h);
  const hurt=applyLocalStockHurt(b,h);
  // hurtType=0: ordinary signed Naruto hurt frames, with gravity; never the knockdown/bounce route.
  if(groundU||air||third||upper)Object.assign(hurt,{active:"ichigo-j3-hurt",canBeHit:false,isAllowBeHit:false,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:b.gravity??4,isApplyG:true,isFighter:true,isAlive:true,platformContact:b.platformContact??null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,justDefenseFrames:0});
  return {p1:{...a,qi:Math.min(300,a.qi+.17*jab.power)},p2:{...hurt,qi:Math.min(300,b.qi+.08*jab.power)},contacts:F([h]),freeze:groundU||down||upper&&jab.hitType===6?24:3};}
 if(r2){const vo=readStockFirstJHitVO("naruto"),raw=hit(b,a,vo,r2),h=brakedAir?F({...raw,victimFrame:a.frame,victimAction:"bankai-dash"}):raw;if(brakedAir)hits.add(h);const guarded=isBankaiOwnGuard(a,p.hurt)?resolveBankaiOwnGuard(p,a,b,h):null;if(guarded)return {p1:{...guarded.target,bankaiBurstHurt:null},p2:{...b,qi:Math.min(300,b.qi+.17*vo.power)},contacts:F([guarded.hit]),freeze:guarded.freeze};
  const steel=resolveBankaiBurstSteel(p,a,b,h);if(steel)return steel;
  const victim={...applyLocalStockHurt(a,h),active:"bankai-hurt",frame:p.profile.hurt,bankaiJ:null,bankaiBurstHurt:h,...(incomingAir?{bankaiAirHurt:true,dampingX:.1,dampingY:.5,gravity:0,isApplyG:true,canBeHit:false,isAllowBeHit:false}:{}),qi:Math.min(300,a.qi+.08*vo.power)};return {p1:finishBankaiOwnGuard(a,finishBankaiDash(p,a,victim,"hurt")),p2:{...b,qi:Math.min(300,b.qi+.17*vo.power)},contacts:F([h]),freeze:3};}
 return {p1:a,p2:b};
}
function advancePlayer(p,a,b,input,c){
 if(a.dashUsed&&!input.dash&&!a.bankaiDash)a={...a,dashUsed:false};
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}),j=a.bankaiJ;
 if(a.active==="bankai-hurt"){
  const age=a.hurtAge+Number(c.animation),m=a.bankaiAirHurt?stepStockJumpPhysics({...a.move.jumpState,...a},{stage:c.stage,camera,speedPlus:c.speedPlus??.5}):advanceStockWalkPosition({...a,...fixed});
  if(age>a.hurtHold){
   if(a.bankaiAirHurt&&m.inAir){const move=resumeJumpFromAction(a.move,m,c.tick,{fromFrame:a.frame,jumpTimes:a.move.jumpState.jumpTimes});return {...m,...move.actor,move,bankaiAirHurt:false,bankaiBurstHurt:null,active:"move",actionState:0,actionLabel:"落",grounded:false,canBeHit:true,isAllowBeHit:true,cachedBodyFrame:c.animation?move.actor.frame:null};}
   return neutralActor({...m,bankaiAirHurt:false,bankaiBurstHurt:null,canBeHit:true,isAllowBeHit:true},c.animation);
  }
  const frame=p.profile.hurt+Math.min(age,7);return {...m,grounded:!m.inAir,frame,hurtAge:age,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,hitGap:Math.max(0,4-age),vecX:a.bankaiAirHurt?m.vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};}
 if(a.bankaiGroundU){
  const fromU=p.profile.first(advanceStockWalkPosition({...a,...fixed}),input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,groundU:p.groundU,groundUAction:a.bankaiGroundU});
  if(fromU){const s=p.profile.stepJ(fromU,{animation:c.animation,constrainedX:fromU.x});return {...a,...s,bankaiGroundU:null,bankaiJ:s,isCross:false,active:"bankai-j",cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:145};}
 }
 const ultimate=advanceBankaiSuperBisha(p,a,input,c);if(ultimate)return finishBankaiOwnGuard(a,finishBankaiDash(p,a,ultimate,"cancel"));
 const highBisha=advanceBankaiUpperBisha(p,a,input,c);if(highBisha)return finishBankaiDash(p,a,highBisha,"cancel");
 const grab=advanceBankaiThrow(p,a,b,input,c);if(grab)return grab;
 const bisha=advanceBankaiGroundBisha(p,a,input,c);if(bisha)return finishBankaiDash(p,a,bisha,"cancel");
 const dash=advanceBankaiDash(p,a,input,c);if(dash)return dash;
 const neutralU=advanceBankaiGroundU(p,a,b,input,c);if(neutralU)return neutralU;
 const groundU=advanceBankaiDownU(p,a,input,c);if(groundU)return finishBankaiOwnGuard(a,groundU);
 const airU=advanceBankaiAirU(p,a,input,c);if(airU)return airU;
 const air=advanceBankaiAirJ(p,a,input,c);if(air)return air;
 const highU=advanceBankaiUpU(p,a,input,c);if(highU)return highU;
 const upper=advanceBankaiUpper(p,a,input,c);if(upper)return upper;
 const down=a.bankaiDown??(p.downJ&&(a.active==="move"||a.active==="bankai-guard")?enterIchigoWanjieDownJ(p.downJ,advanceStockWalkPosition({...a,...fixed}),input,{guardPack:p.hurt,enabled:c.actionEnabled!==false}):null);
 if(down){
  const s=a.bankaiDown?stepIchigoWanjieDownJ(p.downJ,down,{animation:c.animation,constrainedX:fixed.x}):down;
  if(s.pose==="idle")return neutralActor({...a,...s,qi:a.qi,bankaiDown:null},c.animation);
  return finishBankaiOwnGuard(a,{...a,...s,qi:Math.min(300,a.qi+(a.bankaiDown&&c.animation&&s.frame===205?10:0)),active:"bankai-down-j",bankaiDown:s,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:a.bankaiDown?null:204});
 }
 // Original setDefenseAction grants jumpDown while warm and not in hit-hold.
 if(isBankaiOwnGuard(a,p.hurt)&&a.pose==="guard"&&a.frame===805&&a.isDefensing&&a.defenseActive&&!a.defenseHiting&&a.actionState===20&&a.alive&&a.vecX===0&&a.vecY===0&&!fixed.inAir&&!fixed.isTouchBottom&&fixed.platformContact&&c.actionEnabled!==false&&input.down&&input.jump&&!input.attack&&!input.skill&&!input.super&&!input.dash&&!input.assist){
  const seed=finishBankaiOwnGuard(a,{...a,active:"move",move:createJumpPreviewState({...createStockWalk(a.id,fixed),actionState:20,platformContact:fixed.platformContact})});
  const drop=move(seed,b,input,{...c,bankaiAirJump:true});if(drop.move.evidence.event==="drop")return drop;
 }
 // setMoveAction grants defense but not skill1/zhao2. A down chord from
 // real walking therefore first enters guard rather than borrowing idle grants.
 const walkDown=a.active==="move"&&a.pose==="walk"&&input.down&&!input.up&&Boolean(input.attack)!==Boolean(input.skill)&&!input.jump&&!input.super&&!input.assist&&!input.dash;
 const guardInput=walkDown?{...input,attack:false,skill:false}:input;
 const guard=b.id==="naruto"?advanceBankaiOwnGuard(p,a,guardInput,c,fixed):null;if(guard)return guard;
 const j2=a.bankaiJ2??(j&&p.j2?enterIchigoWanjieSecondJ(p.j1,p.j2,j,input,{enabled:c.actionEnabled!==false,constrainedX:fixed.x}):null);
 const j3=a.bankaiJ3??(j2&&p.j3?enterIchigoWanjieThirdJ(p.j2,p.j3,j2,input,{enabled:c.actionEnabled!==false,constrainedX:fixed.x}):null);
 if(j3&&isIchigoWanjieThirdJ(j3,p.j3)){
  const s=a.bankaiJ3?stepIchigoWanjieThirdJ(p.j3,j3,{animation:c.animation,constrainedX:fixed.x}):j3;
  return s.pose==="idle"?neutralActor({...a,...s,bankaiJ:null,bankaiJ2:null,bankaiJ3:null},c.animation):{...a,...s,active:"bankai-j3",bankaiJ:null,bankaiJ2:null,bankaiJ3:s,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:a.bankaiJ3?null:182};
 }
 if(j2&&isIchigoWanjieSecondJ(j2,p.j2)){
  const s=a.bankaiJ2?stepIchigoWanjieSecondJ(p.j2,j2,{animation:c.animation,constrainedX:fixed.x}):j2;
  return s.pose==="idle"?neutralActor({...a,...s,bankaiJ:null,bankaiJ2:null},c.animation):{...a,...s,active:"bankai-j2",bankaiJ:null,bankaiJ2:s,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:a.bankaiJ2?null:162};
 }
 const old=j??(a.active==="move"&&!a.move.jumpState&&c.actionEnabled!==false?p.profile.first(advanceStockWalkPosition({...a,...fixed}),input,{alive:a.alive,grounded:a.grounded,fromWalk:a.pose==="walk"}):null);
 if(!old)return move(a,b,input,{...c,bankaiAirJump:p.profile===bankai&&isOriginalIchigoWanjieMotion(p.motion)||p.profile.actor===2310});
 const s=p.profile.stepJ(old,{animation:c.animation,constrainedX:j?fixed.x:old.x});
 return s.pose==="idle"?neutralActor({...a,...s,bankaiJ:null},c.animation):{...a,...s,active:"bankai-j",bankaiJ:s,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:!j?p.profile.jFrame:null};
}
export function wrapBankaiPlayerWorld(world,p,prior,{allowEntry=true,guardArt=null,konLane=null}={}){
 if(!isBankaiPlayerPack(p)||prior.mode!==40||prior.stage!==XIANSHI_STAGE)return world;
 return {...world,pauseWorld:world.pauseWorld||bankaiFrozen(p,prior.p1)||bankaiGroundBishaFrozen(p,prior.p1)||bankaiUpperBishaFrozen(p,prior.p1)||bankaiSuperBishaFrozen(p,prior.p1)||bankaiFullFrozen(p,prior.p1),
  stepActor(a,b,input,c){
   if(a.slot!=="p1")return world.stepActor(a,b,input,c);
   if(tagged(p,a)){
    c={...c,bankaiGuardArt:guardArt};
    if(a.bankai.pose!=="idle")return sync(p,a,p.profile.step(p.cut,a.bankai,{animation:c.animation,constrainedX:a.x}));
    if(bankaiFullOwned(p,a))return a.fullTransform.pose==="idle"?advancePlayer(p.full,a,b,input,c):stepBankaiFullPlayer(p,a,c.animation);
    const q=pollBankaiFullPlayer(p,a,input,c);if(q)return q.actor??move(a,b,{},c);
    // The signed clip changes, but FighterMain and its assist gauge still belong to P1.
    const owner=konLane?konLane.beforeActor(a,b,input):a;
    const stepped=stepBankaiBurstPlayer(p,owner,b,input,c,advancePlayer);
    return konLane?konLane.afterActor(stepped,c.animation):stepped;
   }
   if(allowEntry){const q=p.profile.poll(p.cut,a,input,{enabled:c.actionEnabled!==false,animation:c.animation});if(q)return q.state?{...sync(p,a,q.state),qi:0}:world.stepActor(a,b,{},c);}
   return world.stepActor(a,b,input,c);
  },
  pushBodies(a,b,c){
   if(!tagged(p,a))return world.pushBodies(a,b,c);const full=bankaiFullOwned(p,a),form=full?a.fullTransform:a.bankai,pack=full?p.full:p;if(form.pose!=="idle")return {p1:a,p2:b};
   const A=props(a,bankaiBody(pack,a),pack.profile.id,pack.profile.actor,pack.profile.heavy??3),B=props(b,place(bankaiThrowTargetBody(b),b),"naruto",737);
   const r=resolveStockTransformedBankaiBodyPush(A,B,{renderHit:true,gameSpeedPlus:.5},pack.cut,form);return r?{p1:{...a,x:r.xA},p2:{...b,x:r.xB}}:{p1:a,p2:b};
  },
  resolveContacts(a,b,c){
   if(!tagged(p,a))return world.resolveContacts(a,b,c);
   const full=bankaiFullOwned(p,a),form=full?a.fullTransform:a.bankai;
   if(form.pose!=="idle"||c.suppressContacts)return {p1:a,p2:b};
   const pair=contact(full?p.full:p,a,b,c);
   return konLane&&!full?konLane.afterContacts(pair,c):pair;
  }
 };
}
