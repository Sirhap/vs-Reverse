// Isolated original neutral J1 vs a genuinely rendered standing opponent, no trades or KO owner.
// Input, a real mission draw, a signed matching fighter pack and hit gates must all agree.
import {isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage,isStockArcadeWinnerFourthStage,isStockArcadeWinnerFifthStage,isStockArcadeWinnerSixthStage,isStockArcadeWinnerSeventhStage,isStockArcadeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {enterLeeFirstJ,stepLeeFirstJ,readLeeFirstJHitVO} from "./stock-lee-first-j.mjs";
import {enterKakashiFirstJ,stepKakashiFirstJ,readKakashiFirstJHitVO} from "./stock-kakashi-first-j.mjs";
import {enterNejiFirstJ,stepNejiFirstJ,readNejiFirstJHitVO} from "./stock-neji-first-j.mjs";
import {STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {readStockJAction,enterStockJAction,advanceStockJPosition,advanceStockJAction} from "./stock-j-action.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {isVerifiedOriginalSecondJPack} from "./original-second-j-pack.mjs";
import {ICHIGO_GUARD_PROFILE,isStockArcadeEnemyGuard,readStockGuardBody} from "./stock-guard.mjs";
import {readStockJChainAction,enterStockJChainAction,advanceStockJChainAction} from "./stock-j-chain-action.mjs";
import {readIchigoSecondJFrame,readIchigoSecondJHitVO,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {enterStockSakuraJ1,stepStockSakuraJ1,readStockSakuraJ1Hit,enterStockSakuraJ2,stepStockSakuraJ2,readStockSakuraJ2Hit,ownsStockSakuraJ2State} from "./stock-sakura-j1.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJHit,readSasukeFirstJGeometry} from "./stock-sasuke-first-j.mjs";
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
const sakuraJ2Authorities=new WeakMap();
export function ownsArcadeSakuraJ2Strike(strike,mission,frame){
 const o=sakuraJ2Authorities.get(strike);return !!o&&live.has(strike)&&o.mission===mission&&Number.isInteger(frame)&&o.current(frame);
}
const contacts=new WeakMap(),forestActs={madara:[enterMadaraFirstJ,stepMadaraFirstJ,readMadaraFirstJHitVO],pain:[enterPainFirstJ,stepPainFirstJ,readPainFirstJHitVO],konan:[enterKonanFirstJ,stepKonanFirstJ,readKonanFirstJHitVO],naruto_xianren:[enterNarutoXianrenFirstJ,stepNarutoXianrenFirstJ,readNarutoXianrenFirstJHitVO],jiraiya:[enterJiraiyaFirstJ,stepJiraiyaFirstJ,readJiraiyaFirstJHitVO],orochimaru:[enterOrochimaruFirstJ,stepOrochimaruFirstJ,readOrochimaruFirstJHitVO],itachi:[enterItachiFirstJ,stepItachiFirstJ,readItachiFirstJHitVO],karin:[enterKarinFirstJ,stepKarinFirstJ,readKarinFirstJHitVO],sasuke_xz:[enterSasukeXzFirstJ,stepSasukeXzFirstJ,readSasukeXzFirstJHitVO],juggo:[enterJuggoFirstJ,stepJuggoFirstJ,readJuggoFirstJHitVO],gaara:[enterGaaraFirstJ,stepGaaraFirstJ,readGaaraFirstJHitVO],temari:[enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO],killerbee:[enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO],lee:[enterLeeFirstJ,stepLeeFirstJ,readLeeFirstJHitVO],kakashi:[enterKakashiFirstJ,stepKakashiFirstJ,readKakashiFirstJHitVO],neji:[enterNejiFirstJ,stepNejiFirstJ,readNejiFirstJHitVO]};
const owned=e=>isOriginalArcadeCandidateEntry(e)||isOriginalArcadeSecondFighter(e);
const onPlatform=(a,map,floor=a?.platformContact)=>a?.platformContact===floor&&!!floor&&map.stage.floors.includes(floor)&&a.isTouchBottom===false&&a.inAir===false&&a.y===floor.y&&a.x>floor.xFrom&&a.x<floor.xTo;
export function claimArcadeCandidateHit(hit,mission,entry,victim){const b=contacts.get(hit);if(!b||b.mission!==mission||b.entry!==entry||b.victim!==victim||!owned(entry))return false;contacts.delete(hit);return true;}
function isGroundRole(a,id){return a?.id===id&&a.actorSymbol===STOCK_WALK_PROFILES[id]?.sprite&&a.grounded===true&&a.alive===true&&
  [a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing);}
function neutral(a,id){return isGroundRole(a,id)&&a.actionState===0&&a.vecY===0&&
  (a.pose==="idle"&&a.frame===1&&a.vecX===0||a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<STOCK_WALK_PROFILES[id].loopFrame&&a.vecX===STOCK_WALK_PROFILES[id].speed*a.facing);}
function liveBody(v,entry,tiered=false){
  if(v.cachedBodyFrame!==v.frame)return null;
  if(v.id==="ichigo"){
    if(tiered&&v.pose==="jump")return stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(1),v);
    if(v.active==="guard"&&v.guardProfile===ICHIGO_GUARD_PROFILE)return stockSecondJWorldRect(readStockGuardBody(v.frame,ICHIGO_GUARD_PROFILE),v);
    const bound=v.active==="shikamaru-bind"&&v.actionState===21&&v.frame===777;
    const allowed=neutral(v,"ichigo")||bound||v.pose==="hurt"&&v.actionState===21&&v.frame>=778&&v.frame<=784||
      v.pose==="attack"&&(v.actionState===10&&v.actionLabel==="砍1"&&v.frame>=127&&v.frame<=138||
      v.actionLabel==="砍2"&&v.frame>=144&&v.frame<=161&&v.actionState===(v.frame<160?10:40));
    const skill=v.active==="ground-u"&&v.actionLabel==="招1"&&v.frame>=274&&v.frame<=298&&v.actionState===(v.frame<284?11:40);
    return allowed||skill?stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(skill?1:bound?778:v.frame),v):null;
  }
  const sak=entry.id==="sakura";let raw;
  if(tiered&&v.pose==="jump")raw=entry.movement.bodyArea(v.frame,v.x,v.y,v.facing);
  else if(neutral(v,entry.id)){
    if(v.pose==="idle"&&!(Number.isInteger(v.child)&&v.child>=1&&v.child<=entry.idleFrames))return null;
    raw=sak?entry.movement.body(v):entry.movement.bodyArea(v.frame,v.x,v.y,v.facing);
  }else if(sak&&isStockArcadeEnemyGuard(v)&&isOriginalArcadeCandidateEntry(entry,"sakura")&&isOriginalStockSakuraGuard(entry.sakuraGuard))return stockSecondJWorldRect(readStockGuardBody(v.frame,v.guardProfile),v);
  else if(isStockArcadeEnemyGuard(v)&&isOriginalArcadeSecondFighter(entry))raw=entry.reactions.bodyArea(v.frame,v.x,v.y,v.facing);
  else if(v.pose==="dash"&&v.actionState===0&&v.frame>=entry.dash?.brake&&v.frame<entry.dash?.idle)raw=entry.dash.body(v);
  else if(v.pose==="hurt"&&v.actionState===21&&isOriginalArcadeSecondFighter(entry))raw=entry.reactions.bodyArea(v.frame,v.x,v.y,v.facing);
  else if(v.pose==="hurt"&&v.actionState===21)raw=sak?entry.actor.reactions?.body(v):entry.actor.bodyArea(v.frame,v.x,v.y,v.facing);
  else if(v.pose==="j1"||sak&&v.pose==="j2"||v.id==="naruto_xianren"&&v.pose==="recover"){const b=v.strike?.body?.();if(!b)return null;const dx=v.x-v.strike.read().x;return {...b,left:b.left+dx,right:b.right+dx};}
  return raw?edges(raw):null;
}
export function openArcadeCandidateStrike(args={}){return openStrike(args,false);}
export function openArcadeForestStrike(args={}){
 const {resources,receipts,mission,entry,attacker}=args;
 const tiered=isStockArcadeWinnerFourthStage(mission)||(isStockArcadeWinnerFifthStage(mission)||isStockArcadeWinnerSixthStage(mission)||isStockArcadeWinnerSeventhStage(mission));
 if(!(isStockArcadeWinnerNextStage(mission)||isStockArcadeWinnerThirdStage(mission)||isStockArcadeWinnerEighthStage(mission)||tiered)||resources?.mission!==mission||entry!==resources.p2?.stageTwo||!isOriginalArcadeSecondFighter(entry,mission.p2.fighter)||
   !ownsStockBattleLoadingReceipts(resources,receipts)||!(tiered?readArcadeTieredSurface(attacker,resources.map):onPlatform(attacker,resources.map)))return null;
 return openStrike(args,true);
}
function openStrike({mission,entry,seat,attacker,input,enabled,preempted,resources,receipts},forest){
  if(!forest&&(!isStockArcadeCandidateFirstStage(mission)||!isOriginalArcadeCandidateEntry(entry,mission.p2.fighter))||mission.attackRate!==1||mission.hpRate!==1||
    ![1,2].includes(seat)||!neutral(attacker,seat===1?"ichigo":entry.id)||enabled!==true||preempted!==false||
    input?.attack!==true||["left","right","up","down","jump","dash","skill","super","assist","guard","catch"].some(k=>input[k]))return null;
  const id=attacker.id;if(forest&&id!=="ichigo"&&!forestActs[id])return null;const flags={fromWalk:attacker.pose==="walk",alive:true,grounded:true,preempted:false,enabled:true};
  let s=id==="ichigo"?(readStockJAction(attacker,input,flags)==="砍1"?enterStockJAction(attacker):null):
    forest?forestActs[id][0](attacker,input,flags):id==="sakura"?enterStockSakuraJ1(attacker,input,flags):enterSasukeFirstJ(attacker,input,flags);
  if(!s)return null;
  const tiered=forest&&(isStockArcadeWinnerFourthStage(mission)||(isStockArcadeWinnerFifthStage(mission)||isStockArcadeWinnerSixthStage(mission)||isStockArcadeWinnerSeventhStage(mission)));
  let contacted=false,animation=false;
  const sakuraChain=()=>!forest&&seat===2&&id==="sakura"&&isStockArcadeCandidateFirstStage(mission)&&isOriginalArcadeCandidateEntry(entry,"sakura")&&resources?.mission===mission&&resources.p2?.candidate===entry&&ownsStockBattleLoadingReceipts(resources,receipts)&&isOriginalStockSakuraJ2(entry.sakuraJ2);
  const ichigoFrame=()=>s.actionLabel==="砍2"?readIchigoSecondJFrame(s.frame):readStockFirstJFrame("ichigo",s.frame);
  const strike=f({read:()=>f({...s}),body(){if(!live.has(strike)||!owned(entry))return null;if(forest&&seat===2){const b=entry.firstJ.bodyArea(s.frame,s.x,s.y,s.facing);return b?edges(b):null;}return id==="ichigo"?stockSecondJWorldRect(ichigoFrame()?.body,s):id==="sakura"?(ownsStockSakuraJ2State(s)?(sakuraChain()?entry.sakuraJ2.body(s):null):entry.firstJ.body(s)):readSasukeFirstJGeometry(s)?.body??null;},step({animationTick,worldRan,constrainedX=s.x,input={}}={}){
    if(!live.has(strike)||!owned(entry)||typeof animationTick!=="boolean"||typeof worldRan!=="boolean")return null;
    animation=animationTick&&worldRan;if(!worldRan)return s.frame;
    if(id==="ichigo"){
      s=advanceStockJPosition({...s,x:constrainedX});
      if(readStockJChainAction(s,input,{grounded:true,alive:true})==="砍2"){
        if(!ownsStockBattleLoadingReceipts(resources,receipts)||resources.mission!==mission||
          (forest?resources.p2.stageTwo:resources.p2.candidate)!==entry||!isVerifiedOriginalSecondJPack(resources.p1.chain))return null;
        s=enterStockJChainAction(s);contacted=false;
      }
      s=(s.actionLabel==="砍2"?advanceStockJChainAction:advanceStockJAction)(s,{animation});
    }else if(!forest&&id==="sakura"){
      if(ownsStockSakuraJ2State(s)){
        if(!sakuraChain())return null;
        s=stepStockSakuraJ2(s,{animation,worldRan:true,constrainedX});
      }else{
        s=stepStockSakuraJ1(s,input?.attack===true&&sakuraChain()?{attack:true}:{},{animation,worldRan:true,constrainedX});
        if(s?.pose==="handoff"){
          if(!sakuraChain()||s.next!=="砍2")return null;
          s=enterStockSakuraJ2(s);if(!s)return null;contacted=false;
          sakuraJ2Authorities.set(strike,f({mission,current:frame=>sakuraChain()&&ownsStockSakuraJ2State(s)&&s.frame===frame}));
        }
      }
    }else s=forest?forestActs[id][1](s,{animation,worldRan:true,constrainedX}):stepSasukeFirstJ(s,{animation,worldRan:true,constrainedX});
    if(!s)return null;
    if(s.pose==="idle")live.delete(strike);
    return s.frame;
  },
  unsupportedHit(v,attackerX=s.x){
    // Airborne reaction/landing grants are separate source actions. Do not
    // silently eat a real geometry overlap when this bounded ground lane
    // cannot own its hit outcome, and do not manufacture overlap if no body.
    if(!tiered||!live.has(strike)||!animation||contacted||v.pose!=="jump"||v.hitGap!==0||v.isAllowBeHit!==true)return false;
    const target=liveBody(v,entry,true),a=seat===1?ichigoFrame()?.attack:entry.firstJ.attackArea(s.frame,s.x,s.y,s.facing);
    const own=seat===1?stockSecondJWorldRect(a,s):a?edges(a):null;
    if(!target||!own)return false;
    const delta=attackerX-s.x;return !!stockSecondJIntersection(own,{...target,left:target.left-delta,right:target.right-delta});
  },contact(v,{hitEnabled,simultaneous,earlierContact,attackerX=s.x}={}){
    if(!live.has(strike)||!owned(entry)||!animation||contacted||hitEnabled!==true||simultaneous!==false||earlierContact!==false||
      !isGroundRole(v,seat===1?entry.id:"ichigo")||forest&&!(tiered?readArcadeTieredSurface(v,resources.map)&&v.pose!=="jump":onPlatform(v,resources.map,attacker.platformContact))||v.cachedBodyFrame!==v.frame||!tiered&&v.y!==s.y||v.hitGap!==0||v.isAllowBeHit!==true||
      (v.defending!==false&&!(seat===2&&v.active==="guard"&&v.guardProfile===ICHIGO_GUARD_PROFILE||seat===1&&isStockArcadeEnemyGuard(v)))||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||
      !Number.isFinite(v.hp)||v.hp<=0||!Number.isFinite(v.hpMax)||v.hp>v.hpMax)return null;
    const original=liveBody(v,entry,tiered),b=original?{...original}:null;if(!b||!Number.isFinite(attackerX))return null;
    const delta=attackerX-s.x;b.left-=delta;b.right-=delta;
    let rect,vo;
    if(seat===1){
      const a=ichigoFrame()?.attack;rect=a&&stockSecondJIntersection(stockSecondJWorldRect(a,s),b);vo=s.actionLabel==="砍2"?readIchigoSecondJHitVO():readStockFirstJHitVO("ichigo");
    }else if(forest){
      const a=entry.firstJ.attackArea(s.frame,s.x,s.y,s.facing);rect=a&&stockSecondJIntersection(edges(a),b);vo=forestActs[id][2](entry.firstJ,s);
    }else if(id==="sakura"){
      const options={animationTick:true,opposed:true,hitGap:0,previousContact:false};
      const h=ownsStockSakuraJ2State(s)?(sakuraChain()?readStockSakuraJ2Hit(s,flat(b),options):null):readStockSakuraJ1Hit(s,flat(b),options);rect=h?.rect;vo=h?.hit;
    }else{
      const h=readSasukeFirstJHit(s,b);rect=h?.rect;vo=h?.hitVO;
    }
    if(!rect||!vo)return null;
    contacted=true;
    // FighterMcCtrler.beHit applies a second velocity to the owner before the ordinary hurt path.
    const wall=v.isTouchSide===true,recoil=wall&&Math.abs(v.x-attackerX)<100?Math.max(-20,Math.min(20,-vo.hitx*s.facing*1.4)):null;
    const hit=f({wall,recoil,attacker:id,target:v.id,frame:s.frame,rect:f({...rect,x:rect.x+delta}),hitVO:vo,power:vo.power,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-vo.power),
      pushX:vo.hitx*s.facing,hurtTime:vo.hurtTime});
    contacts.set(hit,{mission,entry,victim:v});return hit;
  },retire:()=>live.delete(strike)});
  live.add(strike);return strike;
}
