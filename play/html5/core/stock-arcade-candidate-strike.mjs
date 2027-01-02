import {ownsArcadeSasukeDownJ} from "./stock-arcade-sasuke-down-j.mjs";
import {isOriginalStockSakuraJ3} from "./original-stock-sakura-j3.mjs";
import {claimArcadeSasukeZhao1Hit,claimArcadeSasukeZhao3Hit,ownsArcadeSasukeZhao3,ownsArcadeSasukeZhao1} from "./stock-arcade-sasuke-zhao1.mjs";
import {isOriginalSakuraZhao1} from "./original-stock-sakura-zhao1.mjs";
import {beginSakuraZhao1,stepSakuraZhao1,isSakuraZhao1,spawnSakuraZhao1Shot,sampleSakuraZhao1Shot,isSakuraZhao1Shot,canInterruptSakuraZhao1BeforeThrow,retireSakuraZhao1BeforeThrow} from "./stock-sakura-zhao1.mjs";
import {isOriginalStockSasukeGuard} from "./original-stock-sasuke-guard.mjs";
import {beginSakuraZhao2,beginSakuraZhao2FromHurt,beginSakuraZhao2FromGuard,stepSakuraZhao2,readSakuraZhao2Hit,isSakuraZhao2,canInterruptSakuraZhao2GuardStartup,retireSakuraZhao2GuardStartup} from "./stock-sakura-zhao2.mjs";
import {isOriginalSakuraZhao2} from "./original-stock-sakura-zhao2.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {payNormalGroundSteel} from "./stock-arcade-naruto-down-j.mjs";
import {ownsArcadeIchigoGroundBisha} from "./stock-arcade-ichigo-ground-bisha.mjs";
import {enterIchigoDownJ,advanceIchigoDownJ,ownsIchigoDownJState,readIchigoDownJBody,readIchigoDownJSourceMarker} from "./stock-ichigo-down-j.mjs";
import {isOriginalIchigoDownJ} from "./original-stock-ichigo-down-j.mjs";
import {enterIchigoUpJ,advanceIchigoUpJ,ownsIchigoUpJState,readIchigoUpJBody,readIchigoUpJSourceMarker} from "./stock-ichigo-up-j.mjs";
import {isOriginalIchigoUpJCombat} from "./stock-ichigo-up-j-media.mjs";
import {ownsArcadeVillageKon,ownsArcadeVillageKonBuff} from "./stock-arcade-one-tail-kon.mjs";
import {readStockKonAttackRect} from "./stock-kon-assist-contact.mjs";
import {STOCK_KON_ASSIST_HIT} from "./stock-kon-assist-state.mjs";
import {ownsArcadeIchigoAirJ,claimArcadeIchigoAirJOverlap} from "./stock-arcade-ichigo-air-j.mjs";
import {readIchigoAirJHitVO} from "./stock-ichigo-air-j.mjs";
import {ownsArcadeIchigoFloorDash,ownsArcadeIchigoAirDash,isArcadeIchigoDashBrake} from "./stock-ground-dash.mjs";
import {enterIchigoThirdJ,stepIchigoThirdJ,readIchigoThirdJBody,readIchigoThirdJAttack} from "./stock-ichigo-third-j.mjs";
import {isOriginalIchigoThirdJ} from "./original-stock-ichigo-third-j.mjs";
import {ICHIGO_ARCADE_J3_HIT} from "./stock-arcade-ichigo-j3.mjs";
import {beginStockSakuraSkill2,beginStockSakuraAirJFromJump,stepStockSakuraSkill2,readStockSakuraSkill2Hit,isStockSakuraSkill2State,canEnterStockSakuraSkill2AirJ,canInterruptStockSakuraSkill2Startup,retireStockSakuraSkill2Startup} from "./stock-sakura-skill2.mjs";
import {isOriginalStockSakuraAirJ} from "./original-stock-sakura-air-j.mjs";
import {isOriginalStockSakuraSkill2} from "./original-stock-sakura-skill2.mjs";
// Isolated original neutral J1 vs a genuinely rendered standing opponent, no trades or KO owner.
// Input, a real mission draw, a signed matching fighter pack and hit gates must all agree.
import {isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage,isStockArcadeWinnerFourthStage,isStockArcadeWinnerFifthStage,isStockArcadeWinnerSixthStage,isStockArcadeWinnerSeventhStage,isStockArcadeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {enterLeeFirstJ,stepLeeFirstJ,readLeeFirstJHitVO} from "./stock-lee-first-j.mjs";
import {enterKakashiFirstJ,stepKakashiFirstJ,readKakashiFirstJHitVO} from "./stock-kakashi-first-j.mjs";
import {enterNejiFirstJ,stepNejiFirstJ,readNejiFirstJHitVO} from "./stock-neji-first-j.mjs";
import {STOCK_WALK_PROFILES,advanceStockWalkPosition} from "./stock-walk.mjs";
import {takeArcadeSakuraNativeAirJGrant,takeArcadeSasukeWalkSkill} from "./stock-arcade-candidate-ai.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {readStockJAction,enterStockJAction,advanceStockJPosition,advanceStockJAction} from "./stock-j-action.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {isVerifiedOriginalSecondJPack} from "./original-second-j-pack.mjs";
import {ICHIGO_GUARD_PROFILE,isStockArcadeEnemyGuard,readStockGuardBody,stockHitWallRecoil} from "./stock-guard.mjs";
import {readStockJChainAction,enterStockJChainAction,advanceStockJChainAction} from "./stock-j-chain-action.mjs";
import {readIchigoSecondJFrame,readIchigoSecondJHitVO,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {enterStockSakuraJ1,enterStockSakuraLandingJ1,stepStockSakuraJ1,readStockSakuraJ1Hit,enterStockSakuraJ2,stepStockSakuraJ2,readStockSakuraJ2Hit,ownsStockSakuraJ2State,enterStockSakuraJ3,stepStockSakuraJ3,readStockSakuraJ3Hit,ownsStockSakuraJ3State,ownsStockSakuraJ1InterruptionState} from "./stock-sakura-j1.mjs";
import {isOriginalSasukeSecondJ} from "./original-stock-sasuke-second-j.mjs";
import {isOriginalSasukeThirdJ} from "./original-stock-sasuke-third-j.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalSasukeUpJ} from "./original-stock-sasuke-up-j.mjs";
import {enterSasukeUpJ,stepSasukeUpJ,readSasukeUpJGeometry,readSasukeUpJHit} from "./stock-sasuke-up-j.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJHit,readSasukeFirstJGeometry,ownsStockSasukeJ2,ownsStockSasukeJ3,readSasukeJ2HitWindow} from "./stock-sasuke-first-j.mjs";
const f=Object.freeze,live=new WeakSet(), flat=a=>({x:a.left,y:a.top,width:a.right-a.left,height:a.bottom-a.top}),
  edges=a=>({left:a.x,top:a.y,right:a.x+a.width,bottom:a.y+a.height});
import {enterGaaraFirstJ,stepGaaraFirstJ,readGaaraFirstJHitVO} from "./stock-gaara-first-j.mjs";
import {enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO} from "./stock-rooftop-rival-first-j.mjs";
import {enterKarinFirstJ,stepKarinFirstJ,readKarinFirstJHitVO} from "./stock-karin-first-j.mjs";
import {enterSasukeXzFirstJ,stepSasukeXzFirstJ,readSasukeXzFirstJHitVO} from "./stock-sasuke-xz-first-j.mjs";
import {enterJuggoFirstJ,stepJuggoFirstJ,readJuggoFirstJHitVO} from "./stock-juggo-first-j.mjs";
import {enterItachiFirstJ,stepItachiFirstJ,readItachiFirstJHitVO} from "./stock-itachi-first-j.mjs";
import {enterNarutoXianrenFirstJ,stepNarutoXianrenFirstJ,readNarutoXianrenFirstJHitVO} from "./stock-naruto-xianren-first-j.mjs";
import {enterJiraiyaFirstJ,stepJiraiyaFirstJ,readJiraiyaFirstJHitVO} from "./stock-jiraiya-first-j.mjs";
import {enterOrochimaruFirstJ,stepOrochimaruFirstJ,readOrochimaruFirstJHitVO} from "./stock-orochimaru-first-j.mjs";
import {enterPainFirstJ,stepPainFirstJ,readPainFirstJHitVO} from "./stock-pain-first-j.mjs";
import {enterKonanFirstJ,stepKonanFirstJ,readKonanFirstJHitVO} from "./stock-konan-first-j.mjs";
import {enterMadaraFirstJ,stepMadaraFirstJ,readMadaraFirstJHitVO} from "./stock-madara-first-j.mjs";
import {isOriginalStockSakuraGuard} from "./original-stock-sakura-guard.mjs";
import {isOriginalStockSakuraJ2} from "./original-stock-sakura-j2.mjs";
const sasukeUpJAuthorities=new WeakMap();
export function ownsArcadeSasukeUpJ(a,mission){
 const o=sasukeUpJAuthorities.get(a?.sasukeUpJ);return !!o&&o.mission===mission&&a.id==="sasuke"&&a.slot==="p2"&&a.actorSymbol===548&&a.active==="sasuke-up-j"&&o.current(a.frame,a.facing);
}
const sasukeJ3Authorities=new WeakMap(),sasukeJ2Authorities=new WeakMap(),sakuraJ2Authorities=new WeakMap(),sakuraJ3Authorities=new WeakMap(),ichigoJ3Authorities=new WeakMap(),ichigoUpJAuthorities=new WeakMap(),ichigoDownJAuthorities=new WeakMap();
export function ownsArcadeIchigoDownJStrike(a,mission){const o=ichigoDownJAuthorities.get(a?.strike);return !!o&&live.has(a.strike)&&o.mission===mission&&a.id==="ichigo"&&a.actorSymbol===642&&a.active==="ichigo-down-j"&&a.actionLabel==="砍技1"&&o.current(a.frame);}
export function ownsArcadeIchigoUpJStrike(a,mission){const o=ichigoUpJAuthorities.get(a?.strike);return !!o&&live.has(a.strike)&&o.mission===mission&&a.id==="ichigo"&&a.actorSymbol===642&&a.actionLabel==="砍技2"&&a.active==="ichigo-up-j"&&o.current(a.frame);}
export function ownsArcadeIchigoJ3Strike(a,mission){const o=ichigoJ3Authorities.get(a?.strike);return !!o&&live.has(a.strike)&&o.mission===mission&&a.id==="ichigo"&&a.actorSymbol===642&&a.actionLabel==="砍3"&&o.current(a.frame);}
export function ownsArcadeSasukeJ3Strike(strike,mission,frame){const o=sasukeJ3Authorities.get(strike);return !!o&&live.has(strike)&&o.mission===mission&&Number.isInteger(frame)&&o.current(frame);}
export function ownsArcadeSasukeJ2Strike(strike,mission,frame){
 const o=sasukeJ2Authorities.get(strike);return !!o&&live.has(strike)&&o.mission===mission&&Number.isInteger(frame)&&o.current(frame);
}
export function ownsArcadeSakuraJ2Strike(strike,mission,frame){
 const o=sakuraJ2Authorities.get(strike);return !!o&&live.has(strike)&&o.mission===mission&&Number.isInteger(frame)&&o.current(frame);
}
export function ownsArcadeSakuraJ3Strike(strike,mission,frame){
 const o=sakuraJ3Authorities.get(strike);return !!o&&live.has(strike)&&o.mission===mission&&Number.isInteger(frame)&&o.current(frame);
}
// Narrow source sampler; only the live mission strike below can consume a contact.
export function readArcadeSakuraJ1Steel(s,v,attacker){
 if(!s||!v||!attacker||attacker.id!=="sakura"||attacker.actorSymbol!==629||attacker.slot!=="p2"||attacker.pose!=="j1"||attacker.frame!==s.frame||attacker.cachedBodyFrame!==s.frame||attacker.facing!==s.facing||
    v.id!=="ichigo"||v.actorSymbol!==642||v.slot!=="p1"||v.active!=="ichigo-down-j"||v.actionState!==11||v.steel!==true||v.frame<190||v.frame>198||v.cachedBodyFrame!==v.frame||
    v.defending!==false||v.hurtOverride!==false||v.flatDefense!==0||v.defenseRate!==1||v.energyOverLoad!==false||!(v.energy>=12)||!(v.hp>19.5&&v.hp<=v.hpMax)||attacker.attackRate!==1||
    v.hitGap!==0||v.isAllowBeHit!==true||v.y!==attacker.y||![v,attacker].every(a=>a.alive&&a.grounded===true&&a.inAir===false&&a.isTouchBottom===true&&a.isTouchSide===false&&[a.x,a.y,a.qi].every(Number.isFinite)))return null;
 const local=stockSecondJWorldRect(readIchigoDownJBody(v.frame),v);if(!local)return null;
 // Body-push may have moved the live attacker after sampling its action state.
 const dx=attacker.x-s.x,body={...flat(local),x:local.left-dx};
 const h=readStockSakuraJ1Hit(s,body,{animationTick:true,opposed:true,hitGap:0,previousContact:false});
 if(!h)return null;
 return payNormalGroundSteel(v,h.hit,{...h.rect,x:h.rect.x+dx},s.facing,s.frame,{sourceAction:"sakura-j1-on-ichigo-steel"},{steelContactFlash:true});
}
const contacts=new WeakMap(),forestActs={madara:[enterMadaraFirstJ,stepMadaraFirstJ,readMadaraFirstJHitVO],pain:[enterPainFirstJ,stepPainFirstJ,readPainFirstJHitVO],konan:[enterKonanFirstJ,stepKonanFirstJ,readKonanFirstJHitVO],naruto_xianren:[enterNarutoXianrenFirstJ,stepNarutoXianrenFirstJ,readNarutoXianrenFirstJHitVO],jiraiya:[enterJiraiyaFirstJ,stepJiraiyaFirstJ,readJiraiyaFirstJHitVO],orochimaru:[enterOrochimaruFirstJ,stepOrochimaruFirstJ,readOrochimaruFirstJHitVO],itachi:[enterItachiFirstJ,stepItachiFirstJ,readItachiFirstJHitVO],karin:[enterKarinFirstJ,stepKarinFirstJ,readKarinFirstJHitVO],sasuke_xz:[enterSasukeXzFirstJ,stepSasukeXzFirstJ,readSasukeXzFirstJHitVO],juggo:[enterJuggoFirstJ,stepJuggoFirstJ,readJuggoFirstJHitVO],gaara:[enterGaaraFirstJ,stepGaaraFirstJ,readGaaraFirstJHitVO],temari:[enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO],killerbee:[enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO],lee:[enterLeeFirstJ,stepLeeFirstJ,readLeeFirstJHitVO],kakashi:[enterKakashiFirstJ,stepKakashiFirstJ,readKakashiFirstJHitVO],neji:[enterNejiFirstJ,stepNejiFirstJ,readNejiFirstJHitVO]};
const owned=e=>isOriginalArcadeCandidateEntry(e)||isOriginalArcadeSecondFighter(e);
const onPlatform=(a,map,floor=a?.platformContact)=>a?.platformContact===floor&&!!floor&&map.stage.floors.includes(floor)&&a.isTouchBottom===false&&a.inAir===false&&a.y===floor.y&&a.x>floor.xFrom&&a.x<floor.xTo;
export function ownsArcadeCandidateHit(hit,mission,entry,victim,sampleWall,ownerStrike){const b=contacts.get(hit);return !!b&&b.mission===mission&&b.entry===entry&&b.victim===victim&&owned(entry)&&(sampleWall===undefined||b.sampleWall===sampleWall)&&(ownerStrike===undefined||b.strike===ownerStrike);}
export function claimArcadeCandidateHit(hit,mission,entry,victim){if(!ownsArcadeCandidateHit(hit,mission,entry,victim))return false;contacts.delete(hit);return true;}
function isGroundRole(a,id){return a?.id===id&&a.actorSymbol===STOCK_WALK_PROFILES[id]?.sprite&&a.grounded===true&&a.alive===true&&
  [a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing);}
function neutral(a,id){return isGroundRole(a,id)&&a.actionState===0&&a.vecY===0&&
  (a.pose==="idle"&&a.frame===1&&a.vecX===0||a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<STOCK_WALK_PROFILES[id].loopFrame&&a.vecX===STOCK_WALK_PROFILES[id].speed*a.facing);}
// Only the signed witnessed interrupted startup uses this normal hurt body.
function interruptedSakuraBody(v,entry,resources,mission,owner,attackerX,guardStartup=false,skill2Startup=false){
 const stage=resources?.map?.stage,wall=!guardStartup&&!skill2Startup;
 if(!stage||!ownsArcadeSakuraSpecial(v,mission))return null;
 const s=v.skill2.read();
 if(v.active!==(skill2Startup?"sakura-skill2":guardStartup?"sakura-zhao2":"sakura-zhao1")||v.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||
  v.actionState!==11||v.cachedBodyFrame!==v.frame||!v.alive||!v.grounded||v.inAir||!v.isTouchBottom||v.y!==stage.playerBottom||
  v.isTouchSide!==wall||v.hp<=40||v.hitGap!==0||v.isAllowBeHit!==true||v.defending||v.steel||v.hurtOverride||v.defenseRate!==1||v.flatDefense!==0||
  !(skill2Startup?canInterruptStockSakuraSkill2Startup(s):guardStartup?canInterruptSakuraZhao2GuardStartup(s):canInterruptSakuraZhao1BeforeThrow(entry.sakuraZhao1,s))||
  s.frame!==v.frame||s.facing!==v.facing||s.isTouchSide!==wall||
  (skill2Startup&&(v.vecX!==s.vecX||v.vecY!==s.vecY))||
  owner.id!=="ichigo"||owner.actionLabel!=="砍1"||!(wall?[131,132].includes(owner.frame):owner.frame===131)||owner.facing!==-v.facing||Math.sign(v.x-attackerX)!==owner.facing||
  (wall&&Math.abs(v.x-(owner.facing===1?stage.right-10:stage.left+10))>8.5))return null;
 const b=v.skill2.body();if(!b)return null;
 const dx=v.x-s.x,dy=v.y-s.y;return {left:b.left+dx,right:b.right+dx,top:b.top+dy,bottom:b.bottom+dy};
}
function liveBody(v,entry,tiered=false,resources,mission=resources?.mission,prethrow=null){
  if(v.cachedBodyFrame!==v.frame)return null;
  if(prethrow)return interruptedSakuraBody(v,entry,resources,mission,prethrow.owner,prethrow.attackerX,prethrow.guardStartup,prethrow.skill2Startup);
  if(v.id==="ichigo"){
    if(ownsArcadeIchigoGroundBisha(v,resources))return stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(1),v);
    if(ownsArcadeIchigoDownJStrike(v,mission))return stockSecondJWorldRect(readIchigoDownJBody(v.frame),v);
    if(ownsArcadeIchigoUpJStrike(v,mission))return stockSecondJWorldRect(readIchigoUpJBody(v.frame),v);
    if(ownsArcadeIchigoJ3Strike(v,mission))return stockSecondJWorldRect(readIchigoThirdJBody(v.frame),v);
    if(tiered&&(v.pose==="jump"||isArcadeIchigoDashBrake(v,resources)))return stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(1),v);
    if(v.active==="guard"&&v.guardProfile===ICHIGO_GUARD_PROFILE)return stockSecondJWorldRect(readStockGuardBody(v.frame,ICHIGO_GUARD_PROFILE),v);
    const bound=v.active==="shikamaru-bind"&&v.actionState===21&&v.frame===777;
    const allowed=neutral(v,"ichigo")||bound||v.pose==="hurt"&&v.actionState===21&&v.frame>=778&&v.frame<=784||
      v.pose==="attack"&&(v.actionState===10&&v.actionLabel==="砍1"&&v.frame>=127&&v.frame<=138||
      v.actionLabel==="砍2"&&v.frame>=144&&v.frame<=161&&v.actionState===(v.frame<160?10:40));
    const skill=v.active==="ground-u"&&v.actionLabel==="招1"&&v.frame>=274&&v.frame<=298&&v.actionState===(v.frame<284?11:40);
    return allowed||skill?stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(skill?1:bound?778:v.frame),v):null;
  }
  const sak=entry.id==="sakura";let raw;
  if(!sak&&ownsArcadeSasukeUpJ(v,mission)){
    const p=v.sasukeUpJ.read(),b=v.sasukeUpJ.body();
    return b?{left:b.left+v.x-p.x,right:b.right+v.x-p.x,top:b.top+v.y-p.y,bottom:b.bottom+v.y-p.y}:null;
  }
  if(tiered&&v.pose==="jump")raw=sak?entry.movement.body({...v,child:0}):entry.movement.bodyArea(v.frame,v.x,v.y,v.facing);
  else if(neutral(v,entry.id)){
    if(v.pose==="idle"&&!(Number.isInteger(v.child)&&v.child>=1&&v.child<=entry.idleFrames))return null;
    raw=sak?entry.movement.body(v):entry.movement.bodyArea(v.frame,v.x,v.y,v.facing);
  }else if(sak&&isStockArcadeEnemyGuard(v)&&isOriginalArcadeCandidateEntry(entry,"sakura")&&isOriginalStockSakuraGuard(entry.sakuraGuard))return stockSecondJWorldRect(readStockGuardBody(v.frame,v.guardProfile),v);
  else if(isStockArcadeEnemyGuard(v)&&v.id==="sasuke"&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&isOriginalStockSasukeGuard(entry.ownGuard))return stockSecondJWorldRect(entry.ownGuard.body(v.frame),v);
  else if(isStockArcadeEnemyGuard(v)&&isOriginalArcadeSecondFighter(entry))raw=entry.reactions.bodyArea(v.frame,v.x,v.y,v.facing);
  else if(v.pose==="dash"&&v.actionState===0&&v.frame>=entry.dash?.brake&&v.frame<entry.dash?.idle)raw=entry.dash.body(v);
  else if(v.pose==="hurt"&&v.actionState===21&&isOriginalArcadeSecondFighter(entry))raw=entry.reactions.bodyArea(v.frame,v.x,v.y,v.facing);
  else if(v.pose==="hurt"&&v.actionState===21)raw=sak?entry.actor.reactions?.body(v):entry.actor.bodyArea(v.frame,v.x,v.y,v.facing);
  else if(v.pose==="j1"||v.pose==="j3"&&(sak?ownsArcadeSakuraJ3Strike(v.strike,mission,v.frame):v.id==="sasuke"&&ownsArcadeSasukeJ3Strike(v.strike,mission,v.frame))||v.pose==="j2"&&(sak||v.id==="sasuke"&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&ownsArcadeSasukeJ2Strike(v.strike,mission,v.frame))||v.id==="naruto_xianren"&&v.pose==="recover"){const b=v.strike?.body?.();if(!b)return null;const dx=v.x-v.strike.read().x;return {...b,left:b.left+dx,right:b.right+dx};}
  return raw?edges(raw):null;
}
export function readArcadeVillageKonOverlap(kon,v,body,resources,receipts){
 if(!ownsArcadeVillageKon(kon,resources,receipts)||!kon.hitActive||kon.cinematic||!v?.alive||v.hitGap!==0||v.isAllowBeHit!==true||!body)return null;
 return stockSecondJIntersection(stockSecondJWorldRect(readStockKonAttackRect(kon.frame),{x:kon.x,y:kon.y,facing:kon.direct}),edges(body));
}
export function readArcadeVillageKonContact({kon,victim:v,mission,entry,resources,receipts,animation,sampleWall}={}){
 if(animation!==true||resources?.mission!==mission||resources.p2?.candidate!==entry||!isStockArcadeCandidateFirstStage(mission)||
    !isOriginalArcadeCandidateEntry(entry,mission.p2.fighter)||!ownsArcadeVillageKon(kon,resources,receipts)||
    !v?.alive||v.slot!=="p2"||v.id!==entry.id||!v.grounded||v.inAir||!v.isTouchBottom||v.y!==resources.map.stage.playerBottom||
    v.isTouchSide!==false||v.active==="guard"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||
    !["idle","walk","hurt"].includes(v.pose)||!Number.isFinite(v.hp)||v.hp<=10)return null;
 const b=liveBody(v,entry,false,resources);if(!b)return null;
 const rect=readArcadeVillageKonOverlap(kon,v,flat(b),resources,receipts);if(!rect)return null;
 const vo=STOCK_KON_ASSIST_HIT,hit=f({sourceAction:"kon-assist",wall:false,recoil:null,attacker:"kon",target:v.id,frame:kon.frame,rect,hitVO:vo,
   power:vo.power,hpBefore:v.hp,hpAfter:v.hp-vo.power,pushX:vo.hitx*kon.direct,hurtTime:vo.hurtTime});
 contacts.set(hit,{mission,entry,victim:v,sampleWall});return hit;
}
export function readArcadeIchigoAirJContact({attacker:a,victim:v,mission,entry,resources,receipts,animation,sampleWall}={}){
 if(animation!==true||resources?.mission!==mission||resources.p2?.candidate!==entry||!isStockArcadeCandidateFirstStage(mission)||mission.p2.fighter!=="sakura"||
    !isOriginalArcadeCandidateEntry(entry,"sakura")||!ownsStockBattleLoadingReceipts(resources,receipts)||!ownsArcadeIchigoAirJ(a,resources)||
    v?.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||!v.alive||!v.grounded||v.inAir||!v.isTouchBottom||v.y!==resources.map.stage.playerBottom||
    v.isTouchSide!==false||v.active==="guard"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||
    v.hitGap!==0||v.isAllowBeHit!==true||!["idle","walk"].includes(v.pose)||!Number.isFinite(v.hp)||v.hp<=30)return null;
 const b=liveBody(v,entry,false,resources);if(!b)return null;
 const rect=claimArcadeIchigoAirJOverlap(a,v,flat(b),resources);if(!rect)return null;
 const vo=readIchigoAirJHitVO(),hit=f({sourceAction:"ichigo-air-j",wall:false,recoil:null,attacker:"ichigo",target:v.id,frame:a.frame,rect,
   hitVO:vo,power:vo.power,hpBefore:v.hp,hpAfter:v.hp-vo.power,pushX:vo.hitx*a.facing,hurtTime:vo.hurtTime});
 contacts.set(hit,{mission,entry,victim:v,sampleWall});return hit;
}
// Original first-stage P2 ordinary ground W+J. The native source clock
// and signed marker/media are shared with the established training actor.
export function openArcadeSasukeUpJStrike({resources,receipts,mission,entry,attacker:a,position=a,target,command,enabled}={}){
 const pack=entry?.arcadeSasukeUpJ,valid=()=>resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&
   isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sasuke"&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&
   ownsStockBattleLoadingReceipts(resources,receipts)&&isVerifiedOriginalMode40MuyecunPack(resources.map)&&isOriginalSasukeUpJ(pack);
 if(!valid()||enabled!==true||command?.action!=="skill2"||a?.slot!=="p2"||a.active!=="move"||!(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<23)||
   a.actionState!==0||a.cachedBodyFrame!==a.frame||a.hitGap!==0||a.isAllowBeHit!==true||!a.alive||!a.grounded||a.inAir||!a.isTouchBottom||
   a.y!==resources.map.stage.playerBottom||a.vec2X||a.vec2Y)return null;
 const walking=a.pose==="walk";
 if(walking&&(!position||position.id!==a.id||position.actorSymbol!==a.actorSymbol||position.slot!==a.slot||position.frame!==a.frame||
    position.x!==a.x||position.y!==a.y||position.facing!==a.facing||position.isTouchSide!==false||position.vecX!==a.vecX||position.vecY!==a.vecY||
    !takeArcadeSasukeWalkSkill(a,target,command,mission,resources.map,"skill2")))return null;
 // BaseGameSprite.renderVelocity has already owed this world its old
 // walk vector. Only then does doSkill -> doAction clear primary velocity.
 const start=walking?advanceStockWalkPosition(position):a;
 let s=enterSasukeUpJ(pack,start,{attack:true,up:true},{enabled,alive:true,grounded:true}),animation=false;
 if(!s)return null;
 const spent=new Set(),live=()=>sasukeUpJAuthorities.has(lane)&&valid();
 const lane=f({read:()=>s,body(){return live()?readSasukeUpJGeometry(pack,s)?.body:null;},
   step(position,t,constrainedX){if(!live()||!ownsArcadeSasukeUpJ(position,mission)||!Number.isFinite(constrainedX))return null;
     animation=t.animation;s=stepSasukeUpJ(pack,s,{animation,constrainedX});return s;},
   contact(v,owner,sampleWall){
     if(!live()||!animation||!ownsArcadeSasukeUpJ(owner,mission)||owner.cachedBodyFrame!==s.frame||
       v?.slot!=="p1"||v.id!=="ichigo"||v.actorSymbol!==642||!v.alive||v.hitGap!==0||v.isAllowBeHit!==true||v.cachedBodyFrame!==v.frame)return null;
     const b=liveBody(v,entry,true,resources,mission);if(!b)return null;
     const dx=owner.x-s.x,dy=owner.y-s.y,h=readSasukeUpJHit(pack,s,{left:b.left-dx,right:b.right-dx,top:b.top-dy,bottom:b.bottom-dy});
     if(!h||spent.has(h.window))return null;spent.add(h.window);
     const vo=h.hitVO,recoil=stockHitWallRecoil(owner,v,vo),hit=f({sourceAction:"sasuke-up-j",window:h.window,attacker:"sasuke",target:"ichigo",
       frame:s.frame,power:vo.power,hitVO:vo,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-vo.power),pushX:vo.hitx*s.facing,hurtTime:vo.hurtTime,
       wall:v.isTouchSide===true,recoil:recoil?.x??null,...(recoil?{recoilDamping:recoil.dampingX}:{}),rect:f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy})});
     contacts.set(hit,{mission,entry,victim:v,strike:lane,sampleWall});return hit;
   },retire(){sasukeUpJAuthorities.delete(lane);}});
 sasukeUpJAuthorities.set(lane,{mission,current:(frame,face)=>live()&&s.frame===frame&&s.facing===face&&s.pose==="attack"});
 return lane;
}
export function openArcadeCandidateStrike(args={}){return openStrike({...args,landing:null},false);}
export function openArcadeSakuraLandingJStrike({resources,receipts,mission,entry,attacker,target,position,command,enabled,camera}={}){
 if(!ownsArcadeSakuraSkill2(attacker,mission)||attacker.id!=="sakura"||attacker.actorSymbol!==629||attacker.slot!=="p2"||!attacker.alive||!attacker.grounded||attacker.inAir||attacker.pose!=="jump"||attacker.actionState!==0||attacker.cachedBodyFrame!==attacker.frame||attacker.y!==resources?.map?.stage?.playerBottom||attacker.isTouchBottom!==true||command?.action!=="landing-j"||!camera?.targetRect||!Number.isFinite(camera.zoom)||!neutral(target,"ichigo")||target.slot!=="p1"||target.y!==attacker.y||target.isTouchBottom!==true)return null;
 // The host has already sampled exactly this stage clamp and secondary vector.
 const fixed=resolveStagePosition(attacker,{stage:resources.map.stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
 if(!position||position.x!==fixed.x+(attacker.vec2X??0)*.5||position.y!==fixed.y)return null;
 // Source body push can separate a stationary landing owner by at most the
 // 5*gameSpeedPlus overlap move and the opponent's one primary velocity.
 const maxPush=(5*.5+Math.abs(target.vecX))*.5;
 return openStrike({resources,receipts,mission,entry,seat:2,attacker:position,input:{attack:true},enabled,preempted:false,landing:{owner:attacker,command,maxPush}},false);
}
export function openArcadeForestStrike(args={}){
 const {resources,receipts,mission,entry,attacker}=args;
 const tiered=isStockArcadeWinnerFourthStage(mission)||(isStockArcadeWinnerFifthStage(mission)||isStockArcadeWinnerSixthStage(mission)||isStockArcadeWinnerSeventhStage(mission));
 if(!(isStockArcadeWinnerNextStage(mission)||isStockArcadeWinnerThirdStage(mission)||isStockArcadeWinnerEighthStage(mission)||tiered)||resources?.mission!==mission||entry!==resources.p2?.stageTwo||!isOriginalArcadeSecondFighter(entry,mission.p2.fighter)||
   !ownsStockBattleLoadingReceipts(resources,receipts)||!(tiered?readArcadeTieredSurface(attacker,resources.map):onPlatform(attacker,resources.map)))return null;
 return openStrike({...args,landing:null},true);
}
function openStrike({mission,entry,seat,attacker,input,enabled,preempted,resources,receipts,landing=null},forest){
  const villageJump=!forest&&isStockArcadeCandidateFirstStage(mission)&&resources?.mission===mission&&resources.p2?.candidate===entry&&ownsStockBattleLoadingReceipts(resources,receipts)&&isVerifiedOriginalMode40MuyecunPack(resources.map);
  const ichigoDownJ=()=>villageJump&&seat===1&&entry.id==="sakura"&&isOriginalIchigoDownJ(resources.p1.arcadeDownJ);
  const ichigoUpJ=()=>villageJump&&seat===1&&entry.id==="sakura"&&isOriginalIchigoUpJCombat(resources.p1.arcadeUpJ);
  if(!forest&&(!isStockArcadeCandidateFirstStage(mission)||!isOriginalArcadeCandidateEntry(entry,mission.p2.fighter))||mission.attackRate!==1||mission.hpRate!==1||
    ![1,2].includes(seat)||!(landing?villageJump&&seat===2&&entry.id==="sakura"&&isGroundRole(attacker,"sakura"):neutral(attacker,seat===1?"ichigo":entry.id))||enabled!==true||preempted!==false||
    input?.attack!==true||["left","right","jump","dash","skill","super","assist","guard","catch"].some(k=>input[k])||input.up&&!ichigoUpJ()||input.down&&(!ichigoDownJ()||input.up))return null;
  const id=attacker.id;if(forest&&id!=="ichigo"&&!forestActs[id])return null;const flags={fromWalk:attacker.pose==="walk",alive:true,grounded:true,preempted:false,enabled:true};
  let s=landing?sakuraSpecialAuthority.get(landing.owner.skill2)?.takeLandingJ(landing.owner,attacker,landing.command,enabled,landing.maxPush):id==="ichigo"?(input.down&&ichigoDownJ()?enterIchigoDownJ(attacker,input,{enabled}):input.up&&ichigoUpJ()?enterIchigoUpJ(attacker,input,{enabled}):readStockJAction(attacker,input,flags)==="砍1"?enterStockJAction(attacker):null):
    forest?forestActs[id][0](attacker,input,flags):id==="sakura"?enterStockSakuraJ1(attacker,input,flags):enterSasukeFirstJ(attacker,input,flags);
  if(!s)return null;
  const tiered=forest&&(isStockArcadeWinnerFourthStage(mission)||(isStockArcadeWinnerFifthStage(mission)||isStockArcadeWinnerSixthStage(mission)||isStockArcadeWinnerSeventhStage(mission)));
  let contacted=false,animation=false,upJLastContactFrame=null;const sasukeJ2Spent=new Set();
  const downJ=()=>ichigoDownJ()&&ownsIchigoDownJState(s);
  const upJ=()=>ichigoUpJ()&&ownsIchigoUpJState(s);
  const sasukeChain=()=>villageJump&&seat===2&&id==="sasuke"&&attacker.slot==="p2"&&resources.mission===mission&&resources.p2?.candidate===entry&&ownsStockBattleLoadingReceipts(resources,receipts)&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&isOriginalSasukeSecondJ(entry.j2);
  const sasukeJ3Chain=()=>sasukeChain()&&resources.mode===20&&mission.index===0&&isOriginalSasukeThirdJ(entry.j3)&&isOriginalTentenType6(entry.j3Impact)&&isOriginalIchigoHurtVoice(entry.j3HurtVoice);
  const sasukeJ3=()=>sasukeJ3Chain()&&ownsStockSasukeJ3(s);
  const sasukeJ2=()=>sasukeChain()&&ownsStockSasukeJ2(s);
  const alreadyContacted=()=>upJ()?upJLastContactFrame===s.frame:sasukeJ2()?sasukeJ2Spent.has(readSasukeJ2HitWindow(s)):contacted;
  const sakuraChain=()=>!forest&&seat===2&&id==="sakura"&&isStockArcadeCandidateFirstStage(mission)&&isOriginalArcadeCandidateEntry(entry,"sakura")&&resources?.mission===mission&&resources.p2?.candidate===entry&&ownsStockBattleLoadingReceipts(resources,receipts)&&isOriginalStockSakuraJ2(entry.sakuraJ2);
  const sakuraJ3Chain=()=>sakuraChain()&&resources.mode===20&&attacker.slot==="p2"&&isOriginalStockSakuraJ3(entry.sakuraJ3)&&isOriginalStockSakuraSkill2(entry.sakuraSkill2);
  const sakuraJ3=()=>sakuraJ3Chain()&&ownsStockSakuraJ3State(s);
  const ichigoJ3=()=>villageJump&&seat===1&&entry.id==="sakura"&&isOriginalIchigoThirdJ(resources.p1.ichigoJ3);
  const ichigoFrame=()=>downJ()?{body:readIchigoDownJBody(s.frame),attack:readIchigoDownJSourceMarker(s)?.attack}:upJ()?{body:readIchigoUpJBody(s.frame),attack:readIchigoUpJSourceMarker(s)?.attack}:s.actionLabel==="砍3"&&ichigoJ3()?{body:readIchigoThirdJBody(s.frame),attack:readIchigoThirdJAttack(s.frame)}:s.actionLabel==="砍2"?readIchigoSecondJFrame(s.frame):readStockFirstJFrame("ichigo",s.frame);
  const strike=f({read:()=>f({...s}),body(){if(!live.has(strike)||!owned(entry)||ownsStockSasukeJ2(s)&&!sasukeJ2()||ownsStockSasukeJ3(s)&&!sasukeJ3())return null;if(forest&&seat===2){const b=entry.firstJ.bodyArea(s.frame,s.x,s.y,s.facing);return b?edges(b):null;}return id==="ichigo"?stockSecondJWorldRect(ichigoFrame()?.body,s):id==="sakura"?(ownsStockSakuraJ3State(s)?(sakuraJ3()?entry.sakuraJ3.body(s):null):ownsStockSakuraJ2State(s)?(sakuraChain()?entry.sakuraJ2.body(s):null):entry.firstJ.body(s)):readSasukeFirstJGeometry(s)?.body??null;},step({animationTick,worldRan,constrainedX=s.x,input={}}={}){
    if(!live.has(strike)||!owned(entry)||typeof animationTick!=="boolean"||typeof worldRan!=="boolean")return null;
    animation=animationTick&&worldRan;if(!worldRan)return s.frame;
    if(id==="ichigo"){
      s=advanceStockJPosition({...s,x:constrainedX});
      const upper=ichigoUpJ()?enterIchigoUpJ(s,input,{enabled:true}):null;
      const lower=!upper&&ichigoDownJ()?enterIchigoDownJ(s,input,{enabled:true}):null;
      const third=!upper&&!lower&&ichigoJ3()?enterIchigoThirdJ(s,input,{enabled:true}):null;
      if(upper){s=upper;contacted=false;upJLastContactFrame=null;ichigoUpJAuthorities.set(strike,{mission,current:frame=>upJ()&&s.frame===frame});}
      else if(lower){s=lower;contacted=false;ichigoDownJAuthorities.set(strike,{mission,current:frame=>downJ()&&s.frame===frame});}
      else if(third){s=third;contacted=false;ichigoJ3Authorities.set(strike,{mission,current:frame=>ichigoJ3()&&s.actionLabel==="砍3"&&s.frame===frame});}
      else if(readStockJChainAction(s,input,{grounded:true,alive:true})==="砍2"){
        if(!ownsStockBattleLoadingReceipts(resources,receipts)||resources.mission!==mission||
          (forest?resources.p2.stageTwo:resources.p2.candidate)!==entry||!isVerifiedOriginalSecondJPack(resources.p1.chain))return null;
        s=enterStockJChainAction(s);contacted=false;
      }
      s=(downJ()?advanceIchigoDownJ:upJ()?advanceIchigoUpJ:s.actionLabel==="砍3"?stepIchigoThirdJ:s.actionLabel==="砍2"?advanceStockJChainAction:advanceStockJAction)(s,{animation});
    }else if(!forest&&id==="sakura"){
      if(ownsStockSakuraJ3State(s)){
        if(!sakuraJ3()||input.attack)return null;
        s=stepStockSakuraJ3(s,{animation,worldRan:true,constrainedX});
      }else if(ownsStockSakuraJ2State(s)){
        if(!sakuraChain()||input.attack===true&&!sakuraJ3Chain())return null;
        s=stepStockSakuraJ2(s,{animation,worldRan:true,constrainedX,input:input.attack===true?{attack:true}:{}});
        if(s?.pose==="handoff"){
          if(!sakuraJ3Chain()||s.next!=="砍3")return null;
          s=enterStockSakuraJ3(s);if(!s)return null;contacted=false;
          sakuraJ3Authorities.set(strike,f({mission,current:frame=>sakuraJ3()&&s.frame===frame}));
        }
      }else{
        s=stepStockSakuraJ1(s,input?.attack===true&&sakuraChain()?{attack:true}:{},{animation,worldRan:true,constrainedX});
        if(s?.pose==="handoff"){
          if(!sakuraChain()||s.next!=="砍2")return null;
          s=enterStockSakuraJ2(s);if(!s)return null;contacted=false;
          sakuraJ2Authorities.set(strike,f({mission,current:frame=>sakuraChain()&&ownsStockSakuraJ2State(s)&&s.frame===frame}));
        }
      }
    }else if(!forest&&id==="sasuke"){
      const wasJ2=ownsStockSasukeJ2(s),wasJ3=ownsStockSasukeJ3(s);
      if((wasJ2||input.attack===true)&&!sasukeChain())return null;
      if(wasJ3&&(!sasukeJ3()||input.attack)||wasJ2&&input.attack===true&&!sasukeJ3Chain())return null;
      s=stepSasukeFirstJ(s,{animation,worldRan:true,constrainedX,input:input.attack===true?{attack:true}:{},chainPack:sasukeChain()?entry.j2:null,j3Pack:sasukeJ3Chain()?entry.j3:null});
      if(!wasJ3&&ownsStockSasukeJ3(s)){
        contacted=false;sasukeJ3Authorities.set(strike,f({mission,current:frame=>sasukeJ3()&&s.frame===frame}));
      }
      if(!wasJ2&&ownsStockSasukeJ2(s)){
        contacted=false;sasukeJ2Spent.clear();
        sasukeJ2Authorities.set(strike,f({mission,current:frame=>sasukeJ2()&&s.frame===frame}));
      }
    }else s=forestActs[id][1](s,{animation,worldRan:true,constrainedX});
    if(!s)return null;
    if(s.pose==="idle")live.delete(strike);
    return s.frame;
  },
  sakuraJ1InterruptionState(v,currentMission){
    // Only the actual, still-live J1 that already consumed its one contact.
    // Do not authorize a forged pose, a stale clone, another mission or J2.
    return villageJump&&seat===2&&id==="sakura"&&entry.id==="sakura"&&currentMission===mission&&live.has(strike)&&owned(entry)&&
      contacted&&animation&&v.strike===strike&&ownsStockSakuraJ1InterruptionState(s,v)?s:null;
  },
  downJWouldHit(v,attackerX){
    if(!live.has(strike)||!downJ()||!animation||alreadyContacted()||v.hitGap!==0||v.isAllowBeHit!==true)return false;
    const target=liveBody(v,entry,tiered,resources),marker=readIchigoDownJSourceMarker(s);
    return !!(target&&marker&&stockSecondJIntersection(stockSecondJWorldRect(marker.attack,{...s,x:attackerX}),target));
  },
  steelContact(v,attacker){
    if(!villageJump||seat!==2||id!=="sakura"||!live.has(strike)||attacker.strike!==strike||!owned(entry)||!animation||alreadyContacted()||!ownsArcadeIchigoDownJStrike(v,mission))return null;
    const paid=readArcadeSakuraJ1Steel(s,v,attacker);if(paid)contacted=true;
    return paid;
  },
  unsupportedSakuraShot(shot,attackerX=s.x){
    if(seat!==1||entry.id!=="sakura"||!live.has(strike)||!animation||alreadyContacted()||!isSakuraZhao1Shot(entry.sakuraZhao1,shot)||shot.phase!=="flight")return false;
    const own=ichigoFrame()?.attack,target=entry.sakuraZhao1.bulletBody(shot);
    return !!(own&&target&&stockSecondJIntersection(stockSecondJWorldRect(own,{...s,x:attackerX}),target));
  },
  unsupportedSasukeZhao1(v,attackerX=s.x){
    if(seat!==1||!live.has(strike)||!animation||alreadyContacted()||!(ownsArcadeSasukeZhao1(v,mission)||ownsArcadeSasukeZhao3(v,mission)||ownsArcadeSasukeDownJ(v,mission))||v.hitGap!==0||v.isAllowBeHit!==true)return false;
    const lane=v.sasukeZhao3??v.sasukeU??v.sasukeDownJ,own=ichigoFrame()?.attack,b=lane.body(),p=lane.read();
    return !!(own&&b&&stockSecondJIntersection(stockSecondJWorldRect(own,{...s,x:attackerX}),{left:b.left+v.x-p.x,right:b.right+v.x-p.x,top:b.top+v.y-p.y,bottom:b.bottom+v.y-p.y}));
  },
  unsupportedSakuraSpecial(v,attackerX=s.x){
    if(seat!==1||!live.has(strike)||!animation||alreadyContacted()||!ownsArcadeSakuraSpecial(v,mission)||v.hitGap!==0||v.isAllowBeHit!==true)return false;
    const own=stockSecondJWorldRect(ichigoFrame()?.attack,s),b=v.skill2.body(),dx=attackerX-s.x,tx=v.x-v.skill2.read().x,ty=v.y-v.skill2.read().y;
    return !!(own&&b&&stockSecondJIntersection(own,{left:b.left+tx-dx,right:b.right+tx-dx,top:b.top+ty,bottom:b.bottom+ty}));
  },
  unsupportedHit(v,attackerX=s.x){
    // Airborne reaction/landing grants are separate source actions. Do not
    // silently eat a real geometry overlap when this bounded ground lane
    // cannot own its hit outcome, and do not manufacture overlap if no body.
    if(!(tiered||villageJump)||!live.has(strike)||!animation||alreadyContacted()||v.pose!=="jump"&&!isArcadeIchigoDashBrake(v,resources)&&!((upJ()||downJ())&&v.inAir===true&&v.pose==="hurt")&&!(ownsArcadeIchigoDownJStrike(v,mission)&&v.steel===true)||v.hitGap!==0||v.isAllowBeHit!==true)return false;
    const target=liveBody(v,entry,true,resources);if(!target)return false;
    const delta=attackerX-s.x,b={...target,left:target.left-delta,right:target.right-delta};
    if(seat===1)return !!stockSecondJIntersection(stockSecondJWorldRect(ichigoFrame()?.attack,s),b);
    if(!forest&&id==="sakura"){const opts={animationTick:true,opposed:true,hitGap:0,previousContact:false};return !!(ownsStockSakuraJ3State(s)?sakuraJ3()&&readStockSakuraJ3Hit(s,flat(b),opts):ownsStockSakuraJ2State(s)?sakuraChain()&&readStockSakuraJ2Hit(s,flat(b),opts):readStockSakuraJ1Hit(s,flat(b),opts));}
    if(!forest)return (!ownsStockSasukeJ2(s)||sasukeJ2())&&(!ownsStockSasukeJ3(s)||sasukeJ3())&&!!readSasukeFirstJHit(s,b);
    const a=entry.firstJ.attackArea(s.frame,s.x,s.y,s.facing);return !!(a&&stockSecondJIntersection(edges(a),b));
  },contact(v,{hitEnabled,simultaneous,earlierContact,attackerX=s.x,sampleWall,konBuff,sakuraZhao1Interruption=false,sakuraZhao2Interruption=false,sakuraSkill2Interruption=false}={}){
    if(!live.has(strike)||!owned(entry)||!animation||alreadyContacted()||hitEnabled!==true||simultaneous!==false||earlierContact!==false||
      !isGroundRole(v,seat===1?entry.id:"ichigo")||villageJump&&(v.pose==="jump"||ownsArcadeIchigoFloorDash(v,resources)||ownsArcadeIchigoAirDash(v,resources))||forest&&!(tiered?readArcadeTieredSurface(v,resources.map)&&v.pose!=="jump":onPlatform(v,resources.map,attacker.platformContact))||v.cachedBodyFrame!==v.frame||!tiered&&v.y!==s.y||v.hitGap!==0||v.isAllowBeHit!==true||
      (v.defending!==false&&!(seat===2&&v.active==="guard"&&v.guardProfile===ICHIGO_GUARD_PROFILE||seat===1&&isStockArcadeEnemyGuard(v)))||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||
      !Number.isFinite(v.hp)||v.hp<=0||!Number.isFinite(v.hpMax)||v.hp>v.hpMax)return null;
    if((sakuraZhao1Interruption||sakuraZhao2Interruption||sakuraSkill2Interruption)&&(!villageJump||seat!==1||entry.id!=="sakura"||!ownsStockBattleLoadingReceipts(resources,receipts)||!isStockArcadeCandidateFirstStage(mission)))return null;
    if((sakuraZhao2Interruption||sakuraSkill2Interruption)&&([sakuraZhao1Interruption,sakuraZhao2Interruption,sakuraSkill2Interruption].filter(Boolean).length!==1||mission.aiLevel!==1||!Number.isInteger(sampleWall)))return null;
    const original=liveBody(v,entry,tiered,resources,mission,sakuraZhao1Interruption||sakuraZhao2Interruption||sakuraSkill2Interruption?{owner:s,attackerX,guardStartup:sakuraZhao2Interruption,skill2Startup:sakuraSkill2Interruption}:null),b=original?{...original}:null;if(!b||!Number.isFinite(attackerX))return null;
    const delta=attackerX-s.x;b.left-=delta;b.right-=delta;
    let rect,vo;
    if(seat===1){
      const a=ichigoFrame()?.attack;rect=a&&stockSecondJIntersection(stockSecondJWorldRect(a,s),b);vo=downJ()?readIchigoDownJSourceMarker(s)?.hitVO:upJ()?readIchigoUpJSourceMarker(s)?.hitVO:s.actionLabel==="砍3"?ICHIGO_ARCADE_J3_HIT:s.actionLabel==="砍2"?readIchigoSecondJHitVO():readStockFirstJHitVO("ichigo");
    }else if(forest){
      const a=entry.firstJ.attackArea(s.frame,s.x,s.y,s.facing);rect=a&&stockSecondJIntersection(edges(a),b);vo=forestActs[id][2](entry.firstJ,s);
    }else if(id==="sakura"){
      const options={animationTick:true,opposed:true,hitGap:0,previousContact:false};
      const h=ownsStockSakuraJ3State(s)?(sakuraJ3()?readStockSakuraJ3Hit(s,flat(b),options):null):ownsStockSakuraJ2State(s)?(sakuraChain()?readStockSakuraJ2Hit(s,flat(b),options):null):readStockSakuraJ1Hit(s,flat(b),options);rect=h?.rect;vo=h?.hit;
    }else{
      const h=(!ownsStockSasukeJ2(s)||sasukeJ2())&&(!ownsStockSasukeJ3(s)||sasukeJ3())?readSasukeFirstJHit(s,b):null;rect=h?.rect;vo=h?.hitVO;
    }
    if(!rect||!vo)return null;
    if(upJ())upJLastContactFrame=s.frame;else if(sasukeJ2())sasukeJ2Spent.add(readSasukeJ2HitWindow(s));else contacted=true;
    // FighterMcCtrler.beHit applies a second velocity to the owner before the ordinary hurt path.
    const wall=v.isTouchSide===true,recoil=wall&&Math.abs(v.x-attackerX)<100?Math.max(-20,Math.min(20,-vo.hitx*s.facing*1.4)):null;
    const buffed=seat===1&&ownsArcadeVillageKonBuff(konBuff,resources,receipts);
    const damage=buffed?Math.trunc(vo.power*konBuff.attackRate):vo.power;
    const powerBoundary=buffed&&(s.actionLabel!=="砍1"&&s.actionLabel!=="砍2"||v.active==="guard"||v.hp<=damage);
    const hit=f({...(sakuraZhao1Interruption?{sourceAction:"sakura-zhao1-interruption",interruptedFrame:v.frame,recoilDamping:stockHitWallRecoil({...s,x:attackerX},v,vo)?.dampingX}:sakuraZhao2Interruption?{sourceAction:"sakura-zhao2-interruption",interruptedFrame:v.frame}:sakuraSkill2Interruption?{sourceAction:"sakura-skill2-interruption",interruptedFrame:v.frame}:{}),...(sasukeJ3()?{sourceAction:"sasuke-j3"}:{}),...(sakuraJ3()?{sourceAction:"sakura-j3"}:{}),...(sasukeJ2()?{sourceAction:"sasuke-j2",window:readSasukeJ2HitWindow(s)}:{}),...(seat===1&&downJ()?{sourceAction:"ichigo-down-j"}:seat===1&&upJ()?{sourceAction:"ichigo-up-j"}:seat===1&&s.actionLabel==="砍3"?{sourceAction:"ichigo-j3"}:{}),wall,recoil,attacker:id,target:v.id,frame:s.frame,rect:f({...rect,x:rect.x+delta}),hitVO:vo,power:vo.power,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-damage),...(buffed?{damage,ownerAttackRate:konBuff.attackRate,powerBoundary}:{}),
      pushX:vo.hitx*s.facing,hurtTime:vo.hurtTime});
    contacts.set(hit,{mission,entry,victim:v,sampleWall,strike,...(sakuraZhao1Interruption?{prethrow:v.skill2}:sakuraZhao2Interruption?{guardStartup:v.skill2}:sakuraSkill2Interruption?{skill2Startup:v.skill2}:{})});return hit;
  },retire:()=>live.delete(strike)});
  live.add(strike);if(downJ())ichigoDownJAuthorities.set(strike,{mission,current:frame=>downJ()&&s.frame===frame});if(upJ())ichigoUpJAuthorities.set(strike,{mission,current:frame=>upJ()&&s.frame===frame});return strike;
}

// Mode20 Sakura #629 only; no fallback to generic J or unsigned training.
const sakuraSpecialAuthority=new WeakMap(),liftAuthority=new WeakMap(),lockedSakuraSkill2Contacts=new WeakMap();
export const ownsArcadeSakuraSpecial=(a,mission)=>{const o=sakuraSpecialAuthority.get(a?.skill2);return !!o&&o.mission===mission&&o.current(a.frame)&&a.active===o.sourceAction;};
export function ownsArcadeSakuraZhao1InterruptionHit(hit,mission,entry,v){
 const r=contacts.get(hit);return !!r?.prethrow&&r.prethrow===v.skill2&&ownsArcadeCandidateHit(hit,mission,entry,v)&&ownsArcadeSakuraSpecial(v,mission)&&hit.interruptedFrame===v.frame&&canInterruptSakuraZhao1BeforeThrow(entry.sakuraZhao1,v.skill2.read());
}
export function ownsArcadeSakuraZhao2InterruptionHit(hit,mission,entry,v){
 const r=contacts.get(hit);return !!r?.guardStartup&&r.guardStartup===v.skill2&&ownsArcadeCandidateHit(hit,mission,entry,v)&&
  ownsArcadeSakuraSpecial(v,mission)&&hit.sourceAction==="sakura-zhao2-interruption"&&hit.interruptedFrame===415&&v.frame===415&&
  hit.frame===131&&hit.hitVO.id==="k1"&&hit.power===40&&hit.wall===false&&hit.recoil===null&&canInterruptSakuraZhao2GuardStartup(v.skill2.read());
}
export function ownsArcadeSakuraSkill2InterruptionHit(hit,mission,entry,v){
 const r=contacts.get(hit);return !!r?.skill2Startup&&r.skill2Startup===v.skill2&&ownsArcadeCandidateHit(hit,mission,entry,v)&&
  ownsArcadeSakuraSpecial(v,mission)&&hit.sourceAction==="sakura-skill2-interruption"&&hit.interruptedFrame===313&&v.frame===313&&
  hit.frame===131&&hit.hitVO.id==="k1"&&hit.power===40&&hit.wall===false&&hit.recoil===null&&canInterruptStockSakuraSkill2Startup(v.skill2.read());
}
export const ownsArcadeSakuraSkill2=(a,mission)=>a?.active==="sakura-skill2"&&ownsArcadeSakuraSpecial(a,mission);
export const ownsArcadeSakuraLift=(a,mission)=>liftAuthority.get(a?.sakuraLift)?.mission===mission&&!!mission&&a.id==="ichigo"&&["suigetsu-hurt","suigetsu-fall","suigetsu-land"].includes(a.active);
export function ownsArcadeSakuraZhao2AirJTarget(v,mission,map){
 const r=liftAuthority.get(v?.sakuraLift);
 return ownsArcadeSakuraLift(v,mission)&&r.sourceAction==="sakura-zhao2"&&r.window===425&&
  v.actorSymbol===642&&v.slot==="p1"&&v.alive===true&&v.hp>40&&v.active==="suigetsu-hurt"&&v.pose==="hurt"&&v.actionState===21&&
  v.frame===784&&v.cachedBodyFrame===784&&v.hurtAge>=7&&v.hurtAge<24&&v.suigetsuHurtHold===24&&v.hitGap===0&&v.isAllowBeHit===true&&
  v.inAir===true&&!v.grounded&&v.isTouchSide===true&&v.x<=map.stage.left+10&&v.facing===1&&!v.steel&&!v.defending&&!v.hurtOverride;
}
// Keep exact source wall receipts distinct. W+J F315 rightwall chase
// and its signed F323/F329 airborne followups; 招2 uses warm F1.
export function ownsArcadeSakuraSpecialWallHit(hit,mission,entry,victim,owner){
 const record=contacts.get(hit);
 if(!record?.wallKind||!ownsArcadeCandidateHit(hit,mission,entry,victim)||sakuraSpecialAuthority.get(record.strike)?.current(hit.frame)!==true||
   owner&&(owner.skill2!==record.strike||!ownsArcadeSakuraSpecial(owner,mission)))return false;
 if(record.wallKind==="skill2-first-sameface-right")return hit.sourceAction==="sakura-skill2"&&hit.window===315&&hit.frame===315;
 if(["skill2-middle","skill2-middle-sameface-right","skill2-final"].includes(record.wallKind)){
  const prior=liftAuthority.get(victim?.sakuraLift),middle=record.wallKind!=="skill2-final";
  return hit.sourceAction==="sakura-skill2"&&hit.window===(middle?323:329)&&record.strike===prior?.strike&&prior.mission===mission&&prior.entry===entry&&prior.sourceAction==="sakura-skill2"&&prior.window===(middle?315:323)&&
   (!middle||(record.wallKind==="skill2-middle-sameface-right")===(prior.wallKind==="skill2-first-sameface-right"));
 }
 return record.wallKind==="zhao2-ground"&&hit.sourceAction==="sakura-zhao2"&&hit.window===425;
}
// Exact second-window fatal following this cast's already-paid F315 lift.
export function ownsArcadeSakuraSkill2MiddleFatalHit(hit,mission,entry,v,owner){
 const r=contacts.get(hit),prior=liftAuthority.get(v?.sakuraLift);
 return !!r&&ownsArcadeCandidateHit(hit,mission,entry,v)&&r.strike===owner?.skill2&&
  ownsArcadeSakuraSkill2(owner,mission)&&r.strike.read().frame===323&&owner.frame===323&&owner.cachedBodyFrame===323&&
  owner.id==="sakura"&&owner.actorSymbol===629&&owner.slot==="p2"&&owner.alive===true&&owner.actionState===11&&
  owner.grounded===true&&owner.inAir===false&&owner.isTouchBottom===true&&owner.isTouchSide===false&&owner.y===570&&
  v.id==="ichigo"&&v.actorSymbol===642&&v.slot==="p1"&&v.alive===true&&ownsArcadeSakuraLift(v,mission)&&v.active==="suigetsu-hurt"&&v.pose==="hurt"&&
  v.actionState===21&&v.frame===784&&v.cachedBodyFrame===784&&v.hurtAge===8&&v.suigetsuHurtHold===15&&v.hitGap===0&&v.isAllowBeHit===true&&
  v.inAir===true&&v.grounded===false&&v.isTouchBottom===false&&v.isTouchSide===false&&v.y<owner.y&&
  v.defending===false&&v.steel===false&&v.hurtOverride===false&&v.defenseRate===1&&v.flatDefense===0&&
  owner.facing===-v.facing&&Math.sign(v.x-owner.x)===owner.facing&&
  prior?.mission===mission&&prior.entry===entry&&prior.sourceAction==="sakura-skill2"&&prior.window===315&&prior.strike===r.strike&&
  hit.sourceAction==="sakura-skill2"&&hit.frame===323&&hit.window===323&&hit.hitVO.id==="kj21"&&hit.power===30&&hit.hitVO.hitType===2&&
  hit.hitVO.hitx===6&&hit.hitVO.hity===-1&&hit.hitVO.hurtType===0&&hit.hurtTime===400&&hit.hitVO.isBreakDef===false&&
  hit.hpBefore===v.hp&&v.hp>0&&v.hp<=30&&hit.hpAfter===0&&hit.wall===false&&hit.recoil===null&&hit.pushX===6*owner.facing;
}
// The sample belongs to the still-executing source cast and exact warm
// KO actor snapshots. Merely copying a geometry/VO result has no authority.
export function claimArcadeSakuraSkill2LockedFinalHit(hit,mission,entry,v,owner){
 const r=lockedSakuraSkill2Contacts.get(hit);
 if(!r||r.mission!==mission||r.entry!==entry||r.victim!==v||r.owner!==owner||
    r.strike!==owner?.skill2||!ownsArcadeSakuraSkill2(owner,mission)||!r.take())return false;
 lockedSakuraSkill2Contacts.delete(hit);return true;
}
export function openArcadeSakuraSpecialStrike({resources,receipts,mission,entry,attacker,target,command,enabled,camera,speedPlus=.5}={}){
 const zhao2=command?.action==="zhao2",zhao1=command?.action==="zhao1",nativeAirJ=command?.action==="attackAIR";
 const sourceAction=zhao1?"sakura-zhao1":zhao2?"sakura-zhao2":nativeAirJ?"sakura-air-j":"sakura-skill2",pack=zhao1?entry?.sakuraZhao1:zhao2?entry?.sakuraZhao2:nativeAirJ?entry?.sakuraAirJ:entry?.sakuraSkill2;
 const signed=zhao1?isOriginalSakuraZhao1:zhao2?isOriginalSakuraZhao2:nativeAirJ?isOriginalStockSakuraAirJ:isOriginalStockSakuraSkill2;
 const begin=zhao1?(a,k,c)=>beginSakuraZhao1(pack,a,k,c):zhao2?beginSakuraZhao2:beginStockSakuraSkill2,step=zhao1?(a,c)=>stepSakuraZhao1(pack,a,c):zhao2?stepSakuraZhao2:stepStockSakuraSkill2;
 const readHit=zhao1?()=>null:zhao2?readSakuraZhao2Hit:readStockSakuraSkill2Hit,isState=zhao1?a=>isSakuraZhao1(pack,a):zhao2?isSakuraZhao2:isStockSakuraSkill2State;
 const valid=()=>resources?.mode===20&&isStockArcadeCandidateFirstStage(mission)&&resources.mission===mission&&resources.p2?.candidate===entry&&mission.p2.fighter==="sakura"&&isOriginalArcadeCandidateEntry(entry,"sakura")&&signed(pack)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!valid())return null;
 if(nativeAirJ&&(enabled!==true||!camera?.targetRect||!takeArcadeSakuraNativeAirJGrant(attacker,target,command,mission,resources.map)))return null;
 let s=nativeAirJ?beginStockSakuraAirJFromJump(attacker,command,{stage:resources.map.stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},speedPlus,enabled}):zhao2&&attacker.active==="guard"?beginSakuraZhao2FromGuard(attacker,command,{enabled,mission,entry}):zhao2&&attacker.justHurtResume?beginSakuraZhao2FromHurt(attacker,command,{enabled,mission,entry}):begin(attacker,command,{enabled});if(!s)return null;
 let animation=false,spent=[],finalPaid=false;
 function takeLandingJ(owner,position,command,enabled,maxPush){
  if(!valid()||!ownsArcadeSakuraSkill2(owner,mission)||owner.skill2!==strike||owner.frame!==s.frame||owner.cachedBodyFrame!==s.frame||position?.id!==owner.id||position.actorSymbol!==owner.actorSymbol||position.slot!==owner.slot||position.y!==resources.map.stage.playerBottom||position.facing!==owner.facing||!Number.isFinite(maxPush)||Math.abs(owner.x-s.x)>maxPush+1e-8)return null;
  const next=enterStockSakuraLandingJ1(s,command,{enabled,position});if(next)strike.retire();return next;
 }
 const strike=f({read:()=>s,spawn(){return zhao1&&sakuraSpecialAuthority.has(strike)&&valid()?spawnSakuraZhao1Shot(pack,s):null;},body(){if(!sakuraSpecialAuthority.has(strike)||!valid()||!isState(s))return null;const b=["attack","air-j"].includes(s.phase)?null:entry.movement.body({...s,child:0});return s.phase==="attack"?pack.body(s):s.phase==="air-j"?entry.sakuraAirJ.body(s):b?edges(b):null;},
 step(position,t,airMove=null){if(!sakuraSpecialAuthority.has(strike)||!valid()||!isState(s))return null;if(airMove?.action==="attackAIR"&&(!canEnterStockSakuraSkill2AirJ(s)||!isOriginalStockSakuraAirJ(entry.sakuraAirJ)||position.skill2!==strike||position.frame!==63||position.cachedBodyFrame!==63||position.actionState!==0||position.pose!=="jump"||!position.inAir||position.grounded||position.facing!==s.facing))return null;animation=t.animation;s=step(s,{stage:resources.map.stage,camera:{zoom:t.camera.zoom,autoZoomMin:1,screenRect:t.camera.targetRect},animation,speedPlus:t.speedPlus??.5,position,...(!zhao1&&!zhao2?{airMove,enabled:t.actionEnabled!==false}:{})});return s;},
 unsupportedAirHit(v,position){
  if(!sakuraSpecialAuthority.has(strike)||!valid()||!isState(s)||!animation||!(v?.pose==="jump"&&v.jumpTrack?.jumpState||ownsArcadeIchigoAirJ(v,resources)||isArcadeIchigoDashBrake(v,resources)||ownsArcadeIchigoDownJStrike(v,mission)&&v.steel===true)||v.hitGap!==0||v.isAllowBeHit!==true)return false;
  const b=liveBody(v,entry,true,resources);if(!b)return false;
  const dx=position.x-s.x,dy=position.y-s.y;return !!readHit(s,{left:b.left-dx,right:b.right-dx,top:b.top-dy,bottom:b.bottom-dy},{animation,opposingPair:true,spent});
 },
 contact(v,position){
  if((sourceAction==="sakura-skill2"||nativeAirJ)&&s.phase==="air-j"){
   if(!sakuraSpecialAuthority.has(strike)||!valid()||!isState(s)||!isOriginalStockSakuraAirJ(entry.sakuraAirJ)||!animation||
      !v?.alive||v.hitGap!==0||v.isAllowBeHit!==true)return null;
   const b=liveBody(v,entry,true,resources);if(!b)return null;
   const dx=position.x-s.x,dy=position.y-s.y,h=readHit(s,{left:b.left-dx,right:b.right-dx,top:b.top-dy,bottom:b.bottom-dy},{animation,opposingPair:true,spent});
   if(!h)return null;
   if(nativeAirJ)return f({boundary:"sakura-air-j-contact-boundary",frame:h.frame,hitVO:h.hitVO});
   const stage=resources.map.stage;
   // Original checkHit tests the marker rectangle, not which side of
   // the owner the target is on; checkDirect is only used for guarding.
   // The actual F85 cohort has the caster on the left wall and a warm
   // neutral ground target behind her, itself NOT touching the wall.
   const ground=v.id==="ichigo"&&v.actorSymbol===642&&v.slot==="p1"&&v.grounded===true&&!v.inAir&&v.isTouchBottom===true&&v.y===stage.playerBottom&&
     v.isTouchSide===false&&v.facing===1&&v.cachedBodyFrame===1&&v.frame===1&&v.pose==="idle"&&v.steel===false&&v.defending===false&&v.hurtOverride===false&&v.defenseRate===1&&v.flatDefense===0&&v.hp>40&&neutral(v,"ichigo")&&!v.strike&&!v.hurt;
   const owner=position.skill2===strike&&position.id==="sakura"&&position.actorSymbol===629&&position.slot==="p2"&&position.actionState===10&&position.pose==="attack"&&
     position.frame===s.frame&&position.cachedBodyFrame===s.frame&&position.facing===-1&&position.x<=stage.left+12&&position.isTouchSide===true&&
     position.y===stage.playerBottom&&position.grounded===true&&!position.inAir&&position.isTouchBottom===true&&s.facing===-1&&s.airJStarted===true&&finalPaid&&v.x>position.x;
   if(!ground||!owner||stockHitWallRecoil(position,v,h.hitVO))return f({boundary:"sakura-air-j-contact-boundary"});
   const hit=f({sourceAction:"sakura-air-j",window:h.window,wall:false,recoil:null,attacker:"sakura",target:"ichigo",frame:h.frame,
    rect:f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}),hitVO:h.hitVO,power:40,hpBefore:v.hp,hpAfter:v.hp-40,pushX:-4,hurtTime:500});
   spent.push(h.window);contacts.set(hit,{mission,entry,victim:v,strike,airJReceipt:true});return hit;
  }
  if(!sakuraSpecialAuthority.has(strike)||!valid()||!isState(s)||!animation||v?.id!=="ichigo"||v.actorSymbol!==642||v.slot!=="p1"||!v.alive||v.hitGap!==0||v.isAllowBeHit!==true||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hp<=0)return null;
  const signedLift=ownsArcadeSakuraLift(v,mission)&&v.active==="suigetsu-hurt"&&v.cachedBodyFrame===v.frame;
  if(!signedLift&&(!v.grounded||v.inAir||v.isTouchBottom!==true))return null;
  const b=signedLift?stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v):liveBody(v,entry,false,resources);
  if(!b)return null;
  const dx=position.x-s.x,dy=position.y-s.y;const h=readHit(s,{left:b.left-dx,right:b.right-dx,top:b.top-dy,bottom:b.bottom-dy},{animation,opposingPair:true,spent});
  if(!h)return null;spent.push(h.window);
  const vo=h.hitVO,prior=liftAuthority.get(v.sakuraLift),stage=resources.map.stage;
  const side=s.facing===-1?v.x<=stage.left+10:v.x>=stage.right-10;
  const wallOwner=v.isTouchSide===true&&v.defending===false&&v.hp>vo.power&&side&&
   position.skill2===strike&&position.id==="sakura"&&position.actorSymbol===629&&position.slot==="p2"&&position.frame===s.frame&&position.cachedBodyFrame===s.frame&&position.facing===s.facing&&Math.sign(v.x-position.x)===s.facing;
  const firstWall=wallOwner&&sourceAction==="sakura-skill2"&&h.window===315&&h.frame===315&&s.facing===1&&s.vecX===6&&s.vecY===0&&s.shadow===true&&
   position.actionState===11&&position.grounded===true&&!position.inAir&&position.isTouchBottom===true&&position.y===stage.playerBottom&&position.isTouchSide===false&&position.vecX===6&&position.vecY===0&&
   v.active==="move"&&v.pose==="walk"&&v.facing===1&&v.cachedBodyFrame===v.frame&&neutral(v,"ichigo")&&v.y===stage.playerBottom&&!v.hurt&&!v.strike;
  const airborneWall=wallOwner&&sourceAction==="sakura-skill2"&&signedLift&&prior?.mission===mission&&prior.entry===entry&&prior.sourceAction===sourceAction&&prior.strike===strike&&
   v.inAir===true&&v.grounded===false&&v.isTouchBottom===false&&v.y<stage.playerBottom&&v.actionState===21&&v.pose==="hurt"&&v.suigetsuHurtHold===15&&
   Number.isInteger(v.hurtAge)&&v.hurtAge>=4&&v.hurtAge<=15&&v.frame===777+Math.min(v.hurtAge,7);
  const finalWall=airborneWall&&h.window===329&&prior.window===323;
  const rightSamefaceMiddle=prior?.wallKind==="skill2-first-sameface-right"&&prior.firstFacing===1&&prior.hpAfter===v.hp&&h.frame===323&&s.facing===1&&
   v.facing===1&&v.frame===784&&v.hurtAge===8&&position.vecX===6&&position.vecY===0;
  const middleWall=airborneWall&&h.window===323&&prior.window===315&&position.actionState===11&&position.grounded===true&&position.inAir===false&&
   position.isTouchBottom===true&&position.y===stage.playerBottom&&position.isTouchSide===false&&
   (prior.wallKind==="skill2-first-sameface-right"?rightSamefaceMiddle:v.facing===-s.facing);
  const groundZhao2Wall=wallOwner&&sourceAction==="sakura-zhao2"&&h.window===425&&s.steel===true&&position.steel===true&&position.grounded===true&&!position.inAir&&position.isTouchBottom===true&&position.y===stage.playerBottom&&
   v.pose==="idle"&&neutral(v,"ichigo")&&v.cachedBodyFrame===1&&!v.inAir&&v.isTouchBottom===true&&v.y===stage.playerBottom&&!v.hurt&&!v.strike;
  const recoil=firstWall||middleWall||finalWall||groundZhao2Wall?stockHitWallRecoil(position,v,vo):null;
  const hit=f({sourceAction,window:h.window,wall:v.isTouchSide===true,recoil:recoil?.x??null,...(recoil?{recoilDamping:recoil.dampingX}:{}),attacker:"sakura",target:"ichigo",frame:h.frame,rect:f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}),hitVO:vo,power:vo.power,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-vo.power),pushX:vo.hitx*s.facing,hurtTime:vo.hurtTime});
  contacts.set(hit,{mission,entry,victim:v,strike,wallKind:recoil?(firstWall?"skill2-first-sameface-right":middleWall?(rightSamefaceMiddle?"skill2-middle-sameface-right":"skill2-middle"):finalWall?"skill2-final":"zhao2-ground"):null});return hit;
 },lockedFatalFollowup(v,position){
  if(!sakuraSpecialAuthority.has(strike)||!valid()||sourceAction!=="sakura-skill2"||!isState(s)||!animation||s.frame<329||s.frame>330||
    !spent.includes(315)||!spent.includes(323)||v?.id!=="ichigo"||v.actorSymbol!==642||v.slot!=="p1"||v.hp!==0||v.alive!==false||
    v.actionState!==21||v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.isAllowBeHit!==true||position.skill2!==strike||position.frame!==s.frame)return null;
  const b=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(v.frame),v);if(!b)return null;
  const dx=position.x-s.x,dy=position.y-s.y;
  const h=readHit(s,{left:b.left-dx,right:b.right-dx,top:b.top-dy,bottom:b.bottom-dy},{animation,opposingPair:true,spent});
  if(!h)return null;
  const hit=f({...h,rect:f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}),sourceAction:"sakura-skill2",attacker:"sakura",target:"ichigo",
    power:h.hitVO.power,pushX:h.hitVO.hitx*s.facing,wall:v.isTouchSide===true,hpBefore:0,hpAfter:0});
  lockedSakuraSkill2Contacts.set(hit,{mission,entry,victim:v,owner:position,strike,take(){
    if(!valid()||!sakuraSpecialAuthority.has(strike)||!isState(s)||!animation||s.frame!==h.frame||spent.includes(h.window))return false;
    spent.push(h.window);return true;
  }});
  return hit;
 },retireBeforeThrow(){
  if(!zhao1||!sakuraSpecialAuthority.has(strike)||!valid()||!retireSakuraZhao1BeforeThrow(pack,s))return false;
  sakuraSpecialAuthority.delete(strike);return true;
 },retireGuardStartup(){
  if(!zhao2||!sakuraSpecialAuthority.has(strike)||!valid()||!retireSakuraZhao2GuardStartup(s))return false;
  sakuraSpecialAuthority.delete(strike);return true;
 },retireSkill2Startup(){
  if(zhao1||zhao2||!sakuraSpecialAuthority.has(strike)||!valid()||spent.length||!retireStockSakuraSkill2Startup(s))return false;
  sakuraSpecialAuthority.delete(strike);return true;
 },retire(){sakuraSpecialAuthority.delete(strike);}});
 sakuraSpecialAuthority.set(strike,{mission,sourceAction,current:frame=>valid()&&isState(s)&&s.frame===frame,takeLandingJ,markFinalPaid:()=>{if(valid()&&sourceAction==="sakura-skill2"&&[329,330].includes(s.frame)&&spent.includes(329))finalPaid=true;}});return strike;
}
// Detached #249/#259 retain their own source owner after the caster leaves 招1.
export function readArcadeSakuraZhao1ShotContact({resources,receipts,mission,entry,shot,victim,body,animation,sampleWall}={}){
 const pack=entry?.sakuraZhao1;
 if(resources?.mode!==20||resources.mission!==mission||resources.p2?.candidate!==entry||!isStockArcadeCandidateFirstStage(mission)||
  !isOriginalArcadeCandidateEntry(entry,"sakura")||!ownsStockBattleLoadingReceipts(resources,receipts)||!isSakuraZhao1Shot(pack,shot)||
  animation!==true||!victim?.alive||victim.hitGap!==0||victim.isAllowBeHit!==true)return null;
 const h=sampleSakuraZhao1Shot(pack,shot,body,{wall:victim.isTouchSide===true});if(!h)return null;
 if(victim.id!=="ichigo"||victim.actorSymbol!==642||victim.slot!=="p1"||victim.cachedBodyFrame!==victim.frame||!victim.grounded||victim.inAir||!victim.isTouchBottom||
  victim.defending||victim.steel||victim.hurtOverride||victim.defenseRate!==1||victim.flatDefense!==0||victim.hp<=30||!["idle","walk","hurt"].includes(victim.pose))return f({boundary:true});
 const vo=h.hitVO,hit=f({sourceAction:"sakura-zhao1",attacker:"sakura",target:"ichigo",frame:shot.frame,cloneSymbol:shot.symbol,wall:victim.isTouchSide===true,recoil:null,
  rect:h.contact,hitVO:vo,power:vo.power,hpBefore:victim.hp,hpAfter:victim.hp-vo.power,pushX:vo.hitx*shot.facing,hurtTime:vo.hurtTime});
 contacts.set(hit,{mission,entry,victim,sampleWall});return f({hit,updated:h.updated});
}
// Exact live F460 first-hurt receipt of the same signed Sasuke cast.
// A different cast, copied token or warmed body alone cannot authorize F468.
export function readArcadeSasukeZhao3FirstLiftKind(v,mission,entry,owner){
 const o=liftAuthority.get(v?.sakuraLift);
 if(!o||o.mission!==mission||o.entry!==entry||o.sourceAction!=="sasuke-zhao3"||o.window!==460||o.firstFrame!==460||
  o.strike!==owner?.sasukeZhao3||!ownsArcadeSasukeZhao3(owner,mission)||!ownsArcadeSakuraLift(v,mission)||
  v.active!=="suigetsu-hurt"||v.currentHurtDamage!==50||v.hp!==o.hpAfter||v.facing!==o.firstFacing)return null;
 return o.wall===false?"open":o.wall===true&&["rightwall-idle","rightwall-walk"].includes(o.firstKind)?o.firstKind:null;
}
export const ownsArcadeSasukeZhao3FirstLift=(v,mission,entry,owner)=>!!readArcadeSasukeZhao3FirstLiftKind(v,mission,entry,owner);
export function retireArcadeSasukeZhao3FirstLift(v,mission,entry,owner){
 return ownsArcadeSasukeZhao3FirstLift(v,mission,entry,owner)&&liftAuthority.delete(v.sakuraLift);
}
export function beginArcadeSakuraLift({hit,mission,entry,victim}){
 const sasuke=hit?.sourceAction==="sasuke-zhao1"&&hit.hitVO?.id==="zh1"&&hit.hitVO.hurtType===0,
   sasuke3=hit?.sourceAction==="sasuke-zhao3"&&hit.hitVO?.id==="zh3"&&hit.hitVO.hurtType===0;
 const record=contacts.get(hit),wallFollow=hit?.wall&&ownsArcadeSakuraSpecialWallHit(hit,mission,entry,victim);
 if(hit?.sourceAction==="sakura-air-j"&&(!record?.airJReceipt||hit.wall||hit.window!==85||sakuraSpecialAuthority.get(record.strike)?.current(hit.frame)!==true))return null;
 if(!(sasuke||sasuke3||["sakura-skill2","sakura-zhao2","sakura-air-j"].includes(hit?.sourceAction))||hit.hpAfter<=0||hit.wall&&!wallFollow&&!sasuke3||hit.hpBefore!==victim.hp)return null;
 const paid=sasuke?claimArcadeSasukeZhao1Hit(hit,mission,entry,victim):sasuke3?claimArcadeSasukeZhao3Hit(hit,mission,entry,victim):claimArcadeCandidateHit(hit,mission,entry,victim);
 if(!paid)return null;
 if(hit.sourceAction==="sakura-skill2"&&hit.window===329)sakuraSpecialAuthority.get(record?.strike)?.markFinalPaid();
 const {hitVO:vo}=hit,token=f({});liftAuthority.set(token,{mission,entry,sourceAction:hit.sourceAction,window:hit.window,strike:sasuke3?paid.strike:record?.strike,
   ...(sasuke3?{firstFrame:hit.frame,firstFacing:victim.facing,hpAfter:hit.hpAfter,wall:hit.wall,firstKind:paid.firstKind}: {}),
   ...(record?.wallKind==="skill2-first-sameface-right"?{wallKind:record.wallKind,firstFacing:victim.facing,hpAfter:hit.hpAfter}:{})});
 if(wallFollow)liftAuthority.delete(victim.sakuraLift);
 return {...victim,sakuraLift:token,hp:hit.hpAfter,active:"suigetsu-hurt",pose:"hurt",actionState:21,actionLabel:"被打",frame:777,cachedBodyFrame:null,
  ...(sasuke||sasuke3?{currentHurtDamage:hit.power}:{}),hurt:null,strike:null,hurtAge:0,suigetsuHurtHold:Math.round(vo.hurtTime/1000*30)+3,hitGap:4,canBeHit:false,isAllowBeHit:false,
  defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,justDefenseFrames:0,
  vecX:hit.pushX,vecY:vo.hity-(victim.inAir&&vo.hity<=0?3:!victim.inAir&&vo.hity<0?6:0),vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
  gravity:victim.gravity??4,isFighter:true,isAlive:true,isApplyG:true,platformContact:victim.platformContact??null};
}
