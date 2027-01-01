import {traceStockNarutoAirJumpJ} from "./stock-cpu-naruto-air-decision.mjs";
// Native bounded first-form Mode22 decision loop. Not a full AI port or a
// reconstruction of the original shared Flash RNG.
import { traceStockLevel6Neutral } from "./stock-level6-neutral.mjs";
import {arcadeSourceDifficultyThreshold} from "./stock-arcade-difficulty-thresholds.mjs";
import { readOriginalNarutoNeutralRange } from "./stock-cpu-opening-trial.mjs";
import { readIchigoNarutoJ1TargetBody } from "./stock-naruto-j.mjs";
import {readIchigoSecondJFrame} from "./stock-second-j.mjs";
import { readStockFirstJFrame } from "./stock-first-j.mjs";
import { intersectStockBodies } from "./stock-body-push.mjs";
import { ICHIGO_GUARD_PROFILE, readStockGuardBody, isZeroHpGuardSurvivor, hasFirstIchigoGuardGrant } from "./stock-guard.mjs";
import { STOCK_WALK_PROFILES } from "./stock-walk.mjs";

import { isStockIchigoGroundUAction, STOCK_ICHIGO_GROUND_U } from "./stock-ichigo-ground-u.mjs";
import { XIANSHI_STAGE } from "./xianshi-stage.mjs";

const idle=Object.freeze({left:false,right:false,attack:false});
const attacks=["attack","skill1","skill2","zhao1","zhao2","zhao3"];
const idleSkills=attacks.slice(1);
const walkSkills=["skill2","zhao1","zhao3"];
const guardSkills=["skill1","zhao2"];
const ranges=attacks.map(key=>[key,readOriginalNarutoNeutralRange(key)]);
const superRanges=["bisha","bishaUp","bishaSuper"].map(key=>[key,readOriginalNarutoNeutralRange(key)]);
const breaksDefense=Object.freeze({skill1:true,skill2:false,zhao1:false,zhao2:false,zhao3:false,bisha:true,bishaUp:false,bishaSuper:true});
const place=(r,a)=>({...r,x:a.x+(a.facing===1?r.x:-r.x-r.width),y:a.y+r.y});
const actor=a=>({id:a.id,state:a.actionState,pose:a.pose,alive:a.alive,inAir:!!a.inAir,
  x:a.x,y:a.y,facing:a.facing,energy:a.energy,qi:a.qi??0});
const warm=(a,unshifted=true,expectedBodyFrame=a?.frame)=>a?.active==="move"&&a.actionState===0&&a.alive===true&&!a.inAir&&
  (a.pose==="idle"||a.pose==="walk")&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&
  a.cachedBodyFrame===expectedBodyFrame&&(!unshifted||a.renderX===a.x)&&!(a.hitGap>0)&&a.canBeHit!==false;

const guarded=a=>a?.active==="guard"&&a.actionState===20&&a.alive===true&&!a.inAir&&
  a.pose==="guard"&&a.cachedBodyFrame===a.frame;
const firstJ=a=>a?.active==="attack"&&a.actionState===10&&a.actionLabel==="砍1"&&
  a.alive===true&&!a.inAir&&a.cachedBodyFrame===a.frame&&
  readStockFirstJFrame("ichigo",a.frame)?.body!=null;
const secondJ=a=>a?.active==="attack"&&[10,40].includes(a.actionState)&&a.actionLabel==="砍2"&&
  a.alive===true&&!a.inAir&&a.cachedBodyFrame===a.frame&&a.frame>=144&&a.frame<=161&&
  a.actionState===(a.frame>=160?40:10)&&readIchigoSecondJFrame(a.frame)?.body!=null;
const naturalJump=a=>a?.active==="move"&&a.actionState===14&&a.alive===true&&
  a.inAir===true&&a.grounded===false&&a.canBeHit!==false&&!(a.hitGap>0)&&a.pose==="jump"&&
  a.cachedBodyFrame===a.frame&&[59,64].includes(a.frame)&&a.move?.jumpState?.jumpTimes===1&&
  ["rise","midair","descent"].includes(a.move.jumpState.phase);

// FighterAILogic.updateDefenseAI, first-form Level6, ordinary grounded
// fighter target only. A held defense samples before any new-start draw.
export function stockLevel6GroundDefenseThreshold(targetState,dx,held=false){
 return arcadeSourceDifficultyThreshold(held?"heldDefense":"defense",{level:6,state:targetState,dist:dx});
}

// Grounded Ichigo J1 pressure and its release, without other live targets.
// FighterAILogic.render orders action candidates before move/jump/hurt/defense.
// Its held-defense check can short-circuit the fresh start draw. Native
// guard is admitted early only: the port doesn't implement late unblocked
// and guard-break interactions in this cohort.
function samplePressure({target,cpu,moveFrame,held,rng,level,groundU=false,chainJ=false,pressureZhao3=false}){
  const defensing=guarded(cpu),pressing=firstJ(target)||chainJ&&target.actionState===10;
  const dx=Math.abs(cpu.x-target.x);
  const local=chainJ?readIchigoSecondJFrame(target.frame).body:readStockFirstJFrame("ichigo",pressing?target.frame:1).body;
  const body=place(local,target);
  const draws=[];
  let valid=true;
  function sample(id,threshold){
    const value=rng();
    if(!(typeof value==="number"&&value>=0&&value<1))valid=false;
    const passed=valid&&value*10<threshold;
    draws.push(Object.freeze({id,threshold,value,passed}));
    return passed;
  }
  const canHit=target.canBeHit!==false;
  const sourceArgs={level,state:target.actionState,dist:dx,deltaY:cpu.y-target.y,energy:cpu.energy,
    opposite:cpu.facing!==target.facing,toward:cpu.facing===(target.x>cpu.x?1:-1)};
  const prob=(key,extra={})=>arcadeSourceDifficultyThreshold(key,{...sourceArgs,...extra});
  const dash=sample("dash",prob("dash"));
  const inRange=key=>Boolean(intersectStockBodies(place(readOriginalNarutoNeutralRange(key),cpu),body));
  const attack=!defensing&&canHit&&sample("attack",prob("attack"))&&inRange("attack");
  const skills=defensing?guardSkills:cpu.pose==="walk"?walkSkills:idleSkills;
  const competing=skills.filter(key=>sample(key,prob("skill",{breaks:breaksDefense[key]}))&&canHit&&inRange(key));
  const catch1=sample("catch1",prob("catch"))&&canHit;
  const catch2=sample("catch2",prob("catch"))&&canHit;
  const assist=sample("assist",prob("assist"));
  const selectedCatch=attack?null:catch1?"catch1":catch2?"catch2":null;
  const pursue=defensing?sample("move",prob("guardTurn")):moveFrame<60||sample("move",prob("move"));
  const keep=defensing?1:selectedCatch?15:40;
  const left=pursue&&cpu.x>target.x+keep,right=pursue&&cpu.x<target.x-keep;
  const nextMoveFrame=defensing?moveFrame:left||right?(moveFrame<60?moveFrame+1:0):60;
  const jump=sample("jump",prob("jump"));sample("jumpDown",prob("jumpDown"));sample("downJump",prob("downJump"));
  const stays=held&&sample("defense-hold",prob("heldDefense"));
  const down=stays||sample("defense-start",prob("defense"));
  if(!valid)return null;
  // Floor dispatch is catch, skill2, skill1, zhao3, zhao2, J, zhao1,
  // then defense and dash. A surviving early 招3 uses the same signed
  // Mode22 action/contact consumer as a neutral grant.
  const earlier=selectedCatch??["skill2","skill1","zhao3","zhao2"].find(key=>competing.includes(key));
  if(!assist&&pressureZhao3&&!defensing&&!held&&pressing&&earlier==="zhao3"){
    return {nextMoveFrame,boundary:null,pressure:Object.freeze({reason:"zhao3-counter",draws:Object.freeze(draws)}),
      commands:Object.freeze({left:false,right:false,attack:false,zhao3:true})};
  }
  const boundary=level!==6?(assist?"assist":earlier??(attack?"attack":competing.includes("zhao1")?"zhao1":!down&&dash?"dash":!down&&jump?"jump":null)):
    dash?"dash":attack?"attack":competing[0]??selectedCatch;
  const admit=down&&!boundary&&(stays||(!defensing&&(groundU||(chainJ?target.frame<=146:target.frame<=129))));
  const reason=boundary?"competing-action":admit?(stays?"hold":"start"):down?"late-start":pressing?
    (dx>=100?"distance":"roll"):"release";
  return {nextMoveFrame,boundary,pressure:Object.freeze({reason,draws:Object.freeze(draws)}),
    commands:admit?Object.freeze({left,right,attack:false,down:true}):idle};
}

export function createStockCpuLiveNeutral({rng=Math.random,level=6,narutoZhao3=false,narutoGroundU=false,narutoAirJ=false,narutoGroundBisha=false,pressureGuard=false,groundedJump=false,meleeEvidence=false,guardTarget=false,groundUGuard=false,groundUGuardBreak=false,groundUGuardZeroHpBreak=false,groundUGuardLethal=false,ordinaryAssist=false,ordinaryGroundDash=false}={}){
  if(!Number.isInteger(level)||level<1||level>6)throw RangeError("Invalid stock mission AI level");
  let moveFrame=0,commands=idle,commandsUsed=idle,lastDecision=null,contacts=0,phase="waiting";
  let held=false,roundSeen=null;
  // Both proofs can share this controller. The pressure branch below owns
  // any active guard and never hands held defense to the airborne cohort.
  const trackJump=groundedJump;
  function reset(){
    commands=idle;phase="waiting";held=false;
    if(narutoZhao3||lastDecision?.pressure||lastDecision?.jump||lastDecision?.attack)lastDecision=null;
  }
  return Object.freeze({
    next({enabled,round}){
      if(narutoZhao3&&Number.isInteger(round)){
        if(roundSeen!==null&&roundSeen!==round){reset();moveFrame=0;contacts=0;}
        roundSeen=round;
      }
      if(!enabled){
        if(narutoZhao3||pressureGuard||groundUGuard||trackJump||meleeEvidence||guardTarget)reset();
        else commands=idle;
      }
      commandsUsed=commands;
      return commandsUsed;
    },
    afterWorld(state,previous,enabled,groundUUnassisted=true,terminalReady=false,assistContext=null){
      const ran=enabled&&state.phase==="battle"&&state.tick>previous.tick;
      if(ran&&state.contacts.some(c=>c.attacker==="p2"&&c.target==="p1"&&c.id==="k1"))contacts++;
      if(!ran||state.freeze>0||level!==6&&state.mode!==22){reset();return;}
      const a=state.p1,b=state.p2;
      // FighterAILogic.updateDefenseAI starts and holds S at 10/10 against
      // opponent state 11. This lane covers only early close frontal contact:
      // from endAct (F284) the state-40 / separate Bullet policy is different.
      const gap=Math.abs(a.renderX-b.renderX);
      const groundU=groundUGuard&&groundUUnassisted&&a.slot==="p1"&&b.slot==="p2"&&isStockIchigoGroundUAction(a)&&
        a.actionState===11&&a.pose==="ground-u"&&a.frame>=STOCK_ICHIGO_GROUND_U.entry&&
        a.frame<STOCK_ICHIGO_GROUND_U.endAct&&a.cachedBodyFrame===a.frame&&
        a.alive===true&&!a.inAir&&a.canBeHit!==false&&!(a.hitGap>0)&&gap>=65&&gap<=110&&
        b.x>XIANSHI_STAGE.floors[0].xTo&&b.x<XIANSHI_STAGE.floors[1].xFrom&&
        (b.qi??0)+6.4<100;
      const chainJ=narutoZhao3&&guardTarget&&state.mode===22&&groundUUnassisted&&assistContext?.opposingActive===false&&secondJ(a)&&a.canBeHit!==false;
      // Canonical Mode22 has the signed 招3 and target guard resources but
      // does not enable the older diagnostic-only pressureGuard option.
      const firstJCounter=narutoZhao3&&guardTarget&&state.mode===22&&groundUUnassisted&&
        assistContext?.opposingActive===false&&firstJ(a)&&a.frame<=129;
      if(groundU||chainJ||firstJCounter||pressureGuard&&(firstJ(a)||held||guarded(b))){
        // The command can enter F1015 on the intervening world callback.
        // The genuine body cache still reflects the prior pose until the
        // animator runs; carry only our previous S, never sample that wall.
        const coldGuardEntry=!state.animation&&held&&commandsUsed.down===true&&
          previous.p2?.active==="move"&&b?.active==="guard"&&b.actionState===20&&
          b.alive===true&&!b.inAir&&b.pose==="guard"&&b.frame===1015&&b.cachedBodyFrame===previous.p2.frame;
        const fresh=!held&&!guarded(b);
        // doDefense/renderDefenseAnimate have no stamina or overload gate.
        // Only admit the insufficient-stamina outcome on the branch whose
        // native break contact and sound/graphics are installed by the host.
        const breakLane=groundU&&groundUGuardBreak;
        const breaks=breakLane&&b.energy<16;
        // The initial 5% chip may dispatch DIE before doDefenseHit ever
        // checks stamina. Admit that outcome only when its host can play it.
        const lethalChip=groundU&&groundUGuardLethal&&b.hp>0&&b.hp<=4;
        if(state.mode!==22||a?.id!=="ichigo"||b?.id!=="naruto"||
          !(groundU||firstJ(a)||chainJ||warm(a,false))||!(warm(b,false)||guarded(b)||coldGuardEntry)||
          a.grounded!==true||b.grounded!==true||a.y!==570||b.y!==570||
          ![a.x,a.renderX,b.x,b.renderX].every(Number.isFinite)||
          !Number.isFinite(b.energy)||b.energy<(breaks||lethalChip?0:chainJ?20:groundU?16:18)||
          (!lethalChip&&!(b.hp>(breaks&&!groundUGuardZeroHpBreak?12:chainJ?5:groundU?4:4.5)))||
          (!breakLane&&!lethalChip&&b.energyOverLoad)||
          (fresh&&((!groundU&&!(b.hp>40))||a.isTouchSide||b.isTouchSide||
            a.x<=145||a.x>=855||b.x<=145||b.x>=855||Math.abs(a.x-b.x)<8))||
          !(Number.isFinite(b.qi??0)&&(b.qi??0)>=0&&(b.qi??0)<100)||
          a.facing!==-b.facing||b.facing!==Math.sign(a.x-b.x)){
          reset();return;
        }
        if(!state.animation){if(!held)commands=idle;return;}
        // Source AI sees the fighter pair before body resolution. The clock
        // adapter records those render positions separately from pushed x.
        const sampled=samplePressure({target:{...a,x:a.renderX},cpu:{...b,x:b.renderX},moveFrame,held,rng,level,groundU,chainJ,
          pressureZhao3:narutoZhao3&&groundUUnassisted&&assistContext?.opposingActive===false&&
            !groundU&&a.hp>90&&b.hp>50&&!a.isTouchSide&&!b.isTouchSide&&
            (chainJ?a.frame<=146:a.frame<=129)});
        if(!sampled){reset();return;}
        moveFrame=sampled.nextMoveFrame;
        // Do not broaden the old first-J defense admission merely because
        // the pressure candidate was sampled to support 招3.
        const withheldDefense=firstJCounter&&!pressureGuard&&sampled.commands.down===true;
        const boundary=withheldDefense?"defense":sampled.boundary??null;
        commands=withheldDefense?idle:sampled.commands;held=commands.down===true;
        phase=boundary?"unsupported-decision":"pressure";
        lastDecision=Object.freeze({tick:state.outerTick,boundary,
          commands,pressure:sampled.pressure});
        return;
      }
      // Ordinary native jumping/fall owner, not a move-label guess. The
      // original AIR attack is granted by setAirAllAct once launch occurs.
      const j=b.move?.jumpState,airOwner=narutoAirJ&&state.mode===22&&a.id==="ichigo"&&b.id==="naruto"&&
        a.slot==="p1"&&b.slot==="p2"&&b.active==="move"&&b.pose==="jump"&&b.inAir===true&&
        b.grounded===false&&b.alive===true&&b.airJSpent!==true&&b.canBeHit!==false&&!(b.hitGap>0)&&
        b.cachedBodyFrame===b.frame&&j?.fighter==="naruto"&&j.frame===b.frame&&
        [59,64,69].includes(b.frame)&&[0,14].includes(b.actionState)&&["rise","midair","descent","fall"].includes(j.phase)&&
        !a.isTouchSide&&!b.isTouchSide&&a.hp>30&&b.hp>40&&groundUUnassisted&&assistContext?.opposingActive===false&&
        assistContext.ownGroundShot!==true&&Number.isFinite(b.qi??0)&&(b.qi??0)<100;
      const airGround=airOwner&&warm(a)&&a.grounded===true&&a.y===570;
      const airPeer=airOwner&&naturalJump(a)&&a.renderX===a.x;
      if(airGround||airPeer){
        if(!state.animation)return;
        const local=readStockFirstJFrame("ichigo",a.frame)?.body??readStockFirstJFrame("ichigo",1).body;
        const target=place(local,a);
        const sample=key=>Boolean(intersectStockBodies(place(readOriginalNarutoNeutralRange(key),b),target));
        const d=traceStockNarutoAirJumpJ({cpu:actor(b),target:actor(a),moveFrame,rng,level,attackRange:sample("attackAIR"),
          skillRange:sample("skillAIR"),groundTarget:airGround});
        if(!d){reset();return;}
        moveFrame=d.nextMoveFrame;commands=d.commands??idle;held=false;phase=d.boundary?"unsupported-decision":"native-air";
        lastDecision=Object.freeze({tick:state.outerTick,boundary:d.boundary,commands,airJ:d});
        return;
      }
      const airborneTarget=trackJump&&state.mode===22&&naturalJump(a)&&b?.grounded===true&&
        b.y===570&&a.y<=b.y&&a.renderX===a.x&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&
        b.move?.jumpState===null&&!b.move?.releaseRequired&&!a.isTouchSide&&!b.isTouchSide;
      const roof=a=>XIANSHI_STAGE.floors.includes(a.platformContact)&&a.grounded===true&&!a.inAir&&a.y===a.platformContact.y&&a.x>a.platformContact.xFrom+8&&a.x<a.platformContact.xTo-8;
      const hurtTarget=narutoZhao3&&state.mode===22&&groundUUnassisted&&assistContext?.opposingActive===false&&a?.slot==="p1"&&b?.slot==="p2"&&a.active==="hurt"&&a.pose==="hurt"&&a.actionState===21&&a.alive===true&&a.grounded===true&&!a.inAir&&a.hitGap===0&&a.canBeHit!==false&&a.isAllowBeHit!==false&&
        a.frame>=777&&a.frame<=784&&a.cachedBodyFrame===a.frame&&a.y===570&&b.y===570&&!a.isTouchSide&&!b.isTouchSide&&a.renderX===a.x;
      const verticalPair=trackJump&&state.mode===22&&warm(a)&&warm(b)&&!a.isTouchSide&&!b.isTouchSide&&b.move?.jumpState===null&&!b.move?.releaseRequired&&groundUUnassisted;
      const roofTarget=verticalPair&&roof(a)&&b.y===570,
        lowerTarget=verticalPair&&roof(b)&&a.y===570&&b.pose==="idle"&&b.vecX===0&&b.vecY===0;
      // Held ground S only: native #642 cached hold, not a startup frame,
      // recovery, airborne, struck, or an unrelated actor with a state20 tag.
      const warmGuardTarget=guardTarget&&state.mode===22&&a?.slot==="p1"&&b?.slot==="p2"&&
        a.guardProfile===ICHIGO_GUARD_PROFILE&&guarded(a)&&a.frame===ICHIGO_GUARD_PROFILE.hold&&
        a.defenseActive===true&&a.canBeHit===true&&a.hitGap===0&&a.grounded===true&&
        a.y===570&&b.y===a.y&&a.renderX===a.x&&Number.isFinite(a.x)&&!a.isTouchSide&&!b.isTouchSide;
      // Additional *alive* opposing targets can require extra
      // updateDefenseAI draws. A source-excluded Assister is not such a
      // target; the caller's TeamVO membership receipt distinguishes them.
      if(ordinaryAssist&&warmGuardTarget&&assistContext?.opposingActive===true){
        commands=idle;phase="unsupported-decision";
        lastDecision=Object.freeze({tick:state.outerTick,boundary:"additional-opposing-target",commands,
          assist:Object.freeze({boundary:"additional-opposing-target",requested:false})});
        return;
      }
      // A retreating player can share the CPU's facing, including at the
      // authored wall clamp. Source updateMoveAI has no side-contact veto;
      // specialized pressure/vertical/assist lanes retain their own gates.
      const sameFacingTarget=state.mode===22&&warm(a)&&a.grounded===true&&b.grounded===true&&
        a.y===570&&b.y===570&&!a.platformContact&&!b.platformContact&&
        groundUUnassisted&&assistContext?.opposingActive!==true&&a.facing===b.facing;
      // Native F10 entry can precede the animator's body-cache update. Carry
      // only the previous source pursuit through that one world, never resample.
      const coldWalkEntry=((airborneTarget||roofTarget)&&phase==="higher-target"||warmGuardTarget&&phase==="guard-target"||sameFacingTarget&&phase==="neutral")&&
        !state.animation&&
        lastDecision?.tick===previous.outerTick&&commandsUsed===commands&&
        !commands.attack&&!commands.jump&&commands.left!==commands.right&&
        previous.p2?.pose==="idle"&&warm(previous.p2)&&
        b.pose==="walk"&&b.frame===STOCK_WALK_PROFILES.naruto.walkStart&&
        b.vecX===STOCK_WALK_PROFILES.naruto.speed*(commands.left?-1:1);
      // Only the signed ordinary Mode22 pair on the same main floor. Higher
      // Qi adds granted specials; it is not a blanket veto of ordinary J.
      const highQiGuard=warmGuardTarget&&hasFirstIchigoGuardGrant(a)&&ordinaryAssist&&Number.isFinite(assistContext?.fzqi);
      const highQi=b.qi>=100&&b.qi<=300&&narutoZhao3&&state.mode===22&&
        a.slot==="p1"&&b.slot==="p2"&&a.grounded===true&&b.grounded===true&&
        a.y===570&&b.y===570&&!a.platformContact&&!b.platformContact&&(warm(a)||highQiGuard)&&
        a.facing===-b.facing&&groundUUnassisted&&assistContext?.opposingActive===false;
      if(a?.id!=="ichigo"||b?.id!=="naruto"||!(airborneTarget||warmGuardTarget||roofTarget||lowerTarget||hurtTarget||(warm(a)&&a.y===b.y))||
        !warm(b,true,coldWalkEntry?previous.p2.frame:b?.frame)||
        !Number.isFinite(b.energy)||b.energy<0||!Number.isFinite(b.qi??0)||(b.qi??0)<0||((b.qi??0)>=100&&!highQi)||
        (!sameFacingTarget&&a.facing!==-b.facing)||b.facing!==Math.sign(a.x-b.x)){
        reset();return;
      }
      if(!state.animation)return;
      // Canonical Ichigo sprite #642 hidden bdmn in launched F59/F64 is
      // identical to F1: sprite #16, matrix 19817,0,0,72356,-231,-406.
      const local=hurtTarget?readIchigoNarutoJ1TargetBody(a.frame):warmGuardTarget?readStockGuardBody(a.frame,a.guardProfile):
        readStockFirstJFrame(a.id,a.frame)?.body??
        (a.pose==="walk"||airborneTarget?readStockFirstJFrame(a.id,1).body:null);
      if(!local){reset();return;}
      const target=place(local,a);
      const inRange=Object.fromEntries((highQi?[...ranges,...superRanges]:ranges).map(([key,range])=>
        [key,Boolean(intersectStockBodies(place(range,b),target))]));
      const sampled=traceStockLevel6Neutral({cpu:actor(b),target:actor(a),moveFrame,rng,
        fixture:{level,ordinaryInheritedDifficulty:level!==6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,
          inRange,breaksDefense,ordinaryNarutoHighQi:highQi,ordinaryNarutoHighQiGuard:highQiGuard,
          ordinaryGroundBisha:narutoGroundBisha&&highQi&&!highQiGuard&&a.hp>340&&b.hp>50&&!a.isTouchSide&&!b.isTouchSide&&assistContext.ownGroundShot!==true,ordinarySameFacingTarget:sameFacingTarget,
          ordinaryZhao1:narutoGroundU&&state.mode===22&&!sameFacingTarget&&(warm(a)||hurtTarget)&&a.slot==="p1"&&b.slot==="p2"&&
            a.y===570&&b.y===570&&!a.platformContact&&!b.platformContact&&!a.isTouchSide&&!b.isTouchSide&&
            a.hp>60&&b.hp>40&&groundUUnassisted&&assistContext?.opposingActive===false&&assistContext.ownGroundShot!==true,
          ordinaryZhao3:narutoZhao3&&state.mode===22&&!airborneTarget&&!warmGuardTarget&&!hurtTarget&&
            !a.isTouchSide&&!b.isTouchSide&&(a.hp>90||terminalReady===true&&(a.hp>0||isZeroHpGuardSurvivor(a)))&&b.hp>50&&groundUUnassisted,ordinaryJumpTarget:airborneTarget,ordinaryGuardTarget:warmGuardTarget,ordinaryRoofTarget:roofTarget,ordinaryLowerTarget:lowerTarget,ordinaryHurtTarget:hurtTarget,
          ordinaryAssist:ordinaryAssist&&assistContext?.opposingActive===false&&Number.isFinite(assistContext.fzqi),
          ordinaryGroundJump:trackJump&&state.mode===22,ordinaryGroundDash:ordinaryGroundDash&&state.mode===22&&a.pose==="idle"&&b.pose==="idle"&&a.frame===1&&b.frame===1&&
            a.vecX===0&&b.vecX===0&&a.vecY===0&&b.vecY===0&&!a.platformContact&&!b.platformContact&&a.y===570&&b.y===570&&
            (b.energy>=20||!b.energyOverLoad)&&!a.isTouchSide&&!b.isTouchSide&&groundUUnassisted}});
      // Against an ordinary airborne target, keep the source pursuit and K.
      // An earlier J candidate still prevents both without substituting a hit.
      commands=(airborneTarget||roofTarget||lowerTarget)&&sampled?.commands?.attack?idle:sampled?.commands??idle;
      phase=sampled?.boundary?"unsupported-decision":sampled?(hurtTarget?"hurt-target":lowerTarget?"lower-target":airborneTarget||roofTarget?"higher-target":warmGuardTarget?"guard-target":"neutral"):"waiting";
      const height=b.y-a.y;
      const jump=trackJump&&sampled?Object.freeze({height,draws:sampled.draws,
        reason:sampled.boundary||sampled.commands?.attack?"competing-action":commands.jump?"accepted":height>50?"roll":"height"}):null;
      const attackDraw=(meleeEvidence||warmGuardTarget)&&state.mode===22&&!airborneTarget?sampled?.draws.find(d=>d.id==="attack"):null;
      const attack=attackDraw?Object.freeze({inRange:inRange.attack,rollPassed:attackDraw.passed,
        threshold:attackDraw.threshold,value:attackDraw.value,accepted:commands.attack===true}):null;
      const assistDraw=ordinaryAssist&&assistContext?.opposingActive===false?sampled?.draws.find(d=>d.id==="assist"):null;
      const assist=assistDraw?Object.freeze({threshold:assistDraw.threshold,value:assistDraw.value,passed:assistDraw.passed,
        requested:commands.assist===true,fzqi:assistContext.fzqi,meterReady:assistContext.fzqi>=100}):
        ordinaryAssist&&assistContext?.opposingActive===true?Object.freeze({boundary:"additional-opposing-target",requested:false}):null;
      const dashDraw=ordinaryGroundDash?sampled?.draws.find(d=>d.id==="dash"):null;
      const dash=dashDraw?Object.freeze({threshold:dashDraw.threshold,value:dashDraw.value,passed:dashDraw.passed,
        requested:commands.dash===true,distance:Math.abs(a.x-b.x),energy:b.energy}):null;
      const targetFilter=ordinaryAssist&&assistContext?.konExcluded===true?Object.freeze({
        target:"ichigo",konVisibleButNotAlive:true,otherTargets:assistContext.opposingActive===false?0:null}):null;
      const uDraw=narutoGroundU?sampled?.draws.find(d=>d.id==="zhao1"):null;
      const remoteU=uDraw?Object.freeze({...uDraw,inRange:inRange.zhao1}):null;
      const supers=highQi&&sampled?Object.freeze(sampled.draws.filter(d=>d.id.startsWith("bisha")).map(d=>
        Object.freeze({...d,inRange:inRange[d.id]}))):null;
      lastDecision=sampled?Object.freeze({tick:state.outerTick,boundary:sampled.boundary,commands,...(supers?{supers}:{}),...(remoteU?{remoteU}:{}),
        ...(jump?{jump}:{}),...(attack?{attack}:{}),...(assist?{assist}:{}),...(targetFilter?{targetFilter}:{}),...(dash?{dash}:{})}):null;
      if(sampled)moveFrame=sampled.nextMoveFrame;
    },
    read:()=>Object.freeze({scope:"bounded-live-neutral",phase,commandsUsed,contacts,lastDecision,
      sourceLevel:level,controlledTape:false,aiCertified:false}),
  });
}
