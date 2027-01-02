import {traceStockNarutoAirJumpJ} from "./stock-cpu-naruto-air-decision.mjs";
import {isVerifiedOriginalJumpPack,findOriginalJumpCell} from "./original-jump-pack.mjs";
import {isVerifiedOriginalStockAirJumpFx} from "./original-stock-ground-jump-fx.mjs";
import {issueStockArcadeCpuNarutoGroundU,ownsStockArcadeCpuNarutoGroundU} from "./stock-arcade-naruto-ground-u.mjs";
import {isOriginalNarutoGroundU} from "./original-naruto-ground-u.mjs";
import {issueStockArcadeCpuNarutoUpJ,ownsStockArcadeCpuNarutoUpJ,isStockArcadeCpuNarutoUpJRecovery} from "./stock-arcade-naruto-up-j.mjs";
import {isOriginalNarutoUpJ} from "./original-naruto-up-j.mjs";
import {isOriginalNarutoJChain,isOriginalNarutoJ4} from "./original-naruto-j-chain.mjs";
import {ownsStockArcadeCpuNarutoChain,ownsStockArcadeCpuNarutoJ4Victim,isStockArcadeCpuNarutoJ4Recovery} from "./stock-arcade-naruto-j-chain.mjs";
// FighterAILogicBase.getAIResult. Ground-floor Naruto vs first-form Ichigo;
// never coerce an unsupported roll into another attack, nor use the VS CPU level-six AI.
import {readOriginalNarutoNeutralRange} from "./stock-cpu-opening-trial.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readIchigoNarutoJ1TargetBody,STOCK_NARUTO_J1_ICHIGO_HURT} from "./stock-naruto-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {arcadeSourceDifficultyThreshold} from "./stock-arcade-difficulty-thresholds.mjs";
import {ownsStockArcadeNarutoDash} from "./stock-ground-dash.mjs";
import {ownsStockNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
import {ownsCpuNarutoZhao3ForContext} from "./stock-cpu-naruto-zhao3.mjs";
import {ownsZhao3InterruptedHurt} from "./stock-naruto-zhao3-counter.mjs";
import {STOCK_WALK_PROFILES} from "./stock-walk.mjs";
const still=Object.freeze({left:false,right:false,attack:false});
const stand=["skill1","skill2","zhao1","zhao2","zhao3"],walk=["skill2","zhao1","zhao3"];
const place=(r,a)=>({...r,x:a.renderX+(a.facing===1?r.x:-r.x-r.width),y:a.renderY+r.y});
const signed=new WeakMap(),roofDropRequests=new WeakMap();
// Only the actual sampled, previously authenticated roof controller can issue
// this one-use request. A matching position or a raw S+K is not a CPU grant.
export function consumeArcadeNarutoRoofDrop(cpu,a,input,ctx){
 const r=roofDropRequests.get(input?.narutoRoofDropRequest);
 if(!r||!ownsArcadeFirstStageContact(cpu,r.mission,r.map)||ctx.mode!==20||ctx.arcadeMission!==r.mission||ctx.stage!==r.map.stage||
    ctx.actionEnabled===false||!input.jump||!input.down||input.left||input.right||input.attack||
    a.id!=="naruto"||a.slot!=="p2"||a.move!==r.move||a.x!==r.x||a.y!==r.floor.y||a.platformContact!==r.floor||
    a.active!=="move"||a.pose!=="idle"||a.frame!==1||a.cachedBodyFrame!==1||a.inAir||a.isTouchBottom!==false||!a.grounded)return false;
 roofDropRequests.delete(input.narutoRoofDropRequest);return true;
}
export function ownsArcadeFirstStageContact(cpu,mission,map){const own=signed.get(cpu);return !!own&&own.mission===mission&&own.map===map;}
export function createArcadeLevelOneFirstContact({rng=Math.random}={}){return create(rng);}
export function createArcadeFirstStageContact({mission,map,level=mission?.aiLevel,rng=Math.random,narutoZhao3=false,chain=null,j4Pack=null,upJ=null,groundU=null,jumpPack=null,jumpFx=null}={}){
 if(!isStockArcadeNarutoFirstStage(mission)||mission.attackRate!==1||mission.hpRate!==1||level!==mission.aiLevel||
    !Number.isInteger(level)||level<1||level>6||!isVerifiedOriginalMode40MuyecunPack(map)||typeof rng!=="function")return null;
 const cpu=create(rng,level,mission,map,narutoZhao3===true,isOriginalNarutoJChain(chain)?chain:null,isOriginalNarutoJ4(j4Pack)?j4Pack:null,isOriginalNarutoUpJ(upJ)?upJ:null,isOriginalNarutoGroundU(groundU)?groundU:null,isVerifiedOriginalJumpPack(jumpPack)&&isVerifiedOriginalStockAirJumpFx(jumpFx)?jumpPack:null);signed.set(cpu,{mission,map});return cpu;
}
function create(rng,level=1,mission=null,map=null,narutoZhao3=false,chain=null,j4Pack=null,upJ=null,groundU=null,jumpPack=null){
 const high=level!==1,signedDash=mission!==null;
 let moveFrame=0,commands=still,phase="neutral",reason=null,decision=null,contact=null,contacts=0,round=0,jumpFlight=false,jumpRoof=null;
 const stop=why=>{reason=why;phase="boundary";commands=still;};
 return Object.freeze({next:({enabled})=>enabled&&!reason?commands:still,
   afterWorld(s,prev,enabled){
    if(!enabled||reason||s.tick===prev.tick)return;
    const which=s.clock?.snapshot().round??1;
    if(which!==round){moveFrame=0;round=which;commands=still;jumpFlight=false;jumpRoof=null;}
    if(s.contacts.length){contact=s.contacts[0];contacts++;}
    if(s.phase!=="battle"||s.freeze>0){commands=still;return;}
    if(!s.animation)return;
    const a=s.p1,b=s.p2;
    if(signedDash&&(s.mode!==20||s.arcadeMission!==mission||s.stage!==map.stage||a?.id!=="ichigo"||a.slot!=="p1"||b?.id!=="naruto"||b.slot!=="p2")){stop("actor-state");return;}
    const js=b.move?.jumpState;
    const jumpCell=jumpPack&&js?.fighter==="naruto"&&b.active==="move"&&b.pose==="jump"&&js.frame===b.frame&&
      b.cachedBodyFrame===b.frame&&findOriginalJumpCell(jumpPack,"naruto",b.frame,b.move.evidence.childFrame);
    const ownJump=jumpFlight&&!!jumpCell;
    const jumpTransition=ownJump&&["windup","landing"].includes(js.phase);
    if(jumpFlight&&!ownJump){
      if(!js&&b.active==="move"&&b.frame===1&&b.move?.evidence?.event==="idle"){
        jumpFlight=false;
        if(b.y!==map.stage.playerBottom){
          const floor=b.platformContact,land=prev.p2?.move?.jumpState;
          if(!floor||!map.stage.floors.includes(floor)||land?.phase!=="landing"||land.platformContact!==floor||b.move.actor.platformContact!==floor||
             b.y!==floor.y||b.grounded!==true||b.inAir||b.isTouchBottom!==false||b.x<=floor.xFrom||b.x>=floor.xTo||b.cachedBodyFrame!==1){
            stop("naruto-jump-roof-ownership");return;
          }
          jumpRoof=floor;
        }
      }else{stop("naruto-jump-ownership");return;}
    }
    const jumpRoofActive=!!jumpRoof&&b.platformContact===jumpRoof&&map.stage.floors.includes(jumpRoof)&&
      b.move?.actor?.platformContact===jumpRoof&&b.y===jumpRoof.y&&b.x>jumpRoof.xFrom&&b.x<jumpRoof.xTo&&b.grounded===true&&!b.inAir&&b.isTouchBottom===false&&
      !b.move.jumpState&&b.active==="move"&&b.actionState===0&&["idle","walk"].includes(b.pose)&&b.cachedBodyFrame===b.frame;
    if(jumpRoof&&!jumpRoofActive){stop("naruto-jump-roof-ownership");return;}
    if((ownJump||jumpRoofActive)&&(!(a.alive&&a.active==="move"&&a.actionState===0&&a.grounded&&!a.inAir&&a.y===map.stage.playerBottom&&["idle","walk"].includes(a.pose)&&
       a.cachedBodyFrame===a.frame&&a.canBeHit!==false&&a.isAllowBeHit!==false&&!(a.hitGap>0)&&b.alive&&(b.qi??0)<100&&[a,b].every(x=>Number.isFinite(x.renderX)&&Number.isFinite(x.renderY))))){
      stop("naruto-jump-target-state");return;
    }
    if(ownJump&&!jumpTransition){
      const dropPending=js.phase==="drop"&&b.frame===69&&!b.inAir&&js.jumpTimes===0;
      if(dropPending){commands=still;phase="naruto-jump";return;}
      const launchPending=js.phase==="rise"&&b.frame===59&&!b.inAir,air=b.inAir&&["rise","midair","descent","fall"].includes(js.phase);
      if(!air&&!launchPending){stop("naruto-jump-phase");return;}
      const target=place(readStockFirstJFrame("ichigo",1).body,a);
      const inRange=k=>!!intersectStockBodies(place(readOriginalNarutoNeutralRange(k),b),target);
      const actor=v=>({id:v.id,state:v.actionState,x:v.renderX,y:v.renderY,energy:v.energy,facing:v.facing,inAir:v.inAir});
      const d=traceStockNarutoAirJumpJ({cpu:actor(b),target:actor(a),moveFrame,rng,level,attackRange:inRange("attackAIR"),
        skillRange:inRange("skillAIR"),groundTarget:true,jumpGranted:js.jumpGranted&&js.jumpTimes>0,launchPending});
      if(!d){stop("naruto-jump-air-state");return;}
      moveFrame=d.nextMoveFrame;
      const blocked=d.boundary??(d.commands?.airJ?"air-j":null);
      decision=Object.freeze({tick:s.outerTick,moveFrame,draws:Object.freeze(d.draws.map(v=>Object.freeze({id:v.id,threshold:v.threshold,roll:v.value,ok:v.passed}))),action:blocked??"naruto-jump-air"});
      if(blocked){stop("naruto-jump-"+blocked);return;}
      commands=Object.freeze({...still,left:d.commands.left,right:d.commands.right});phase="naruto-jump";return;
    }
    const skillContext={mode:s.mode,arcadeMission:s.arcadeMission,stage:s.stage,arcadeZhao3Map:map};
    const ownSkill=narutoZhao3&&b.active==="zhao3"&&ownsCpuNarutoZhao3ForContext(b.zhao3State,skillContext);
    const ownInterrupted=narutoZhao3&&ownsZhao3InterruptedHurt(b);
    const ownVictim=narutoZhao3&&ownsStockNarutoZhao3Victim(a),j4Recovery=isStockArcadeCpuNarutoJ4Recovery(a,mission,map),j4Victim=ownsStockArcadeCpuNarutoJ4Victim(a,mission,map);
    const upJRecovery=isStockArcadeCpuNarutoUpJRecovery(a,mission,map,upJ);
    const signedFlight=ownVictim||j4Recovery||upJRecovery;
    const groundUCasting=groundU&&ownsStockArcadeCpuNarutoGroundU(b,mission,map,groundU);
    if(upJ&&ownsStockArcadeCpuNarutoUpJ(b,mission,map,upJ)){commands=still;phase="naruto-up-j";return;}
    if(ownSkill||ownInterrupted){commands=still;phase=ownSkill?"zhao3":"zhao3-interrupted";return;}
    // GameLogic retains the exact FloorVO, not a guessed y-plane. The source
    // idle after this signed skill can be on the village roof rather than
    // the main floor. Do not accept an arbitrary elevated idle/forged floor.
    const elevatedVictim=(ownVictim||jumpRoofActive)&&signedDash&&b.y!==map.stage.playerBottom;
    const roof=elevatedVictim&&b.grounded===true&&!b.inAir&&b.isTouchBottom===false&&
      map.stage.floors.includes(b.platformContact)&&b.y===b.platformContact.y;
    if(elevatedVictim&&(!roof||b.active!=="move"||!["idle","walk"].includes(b.pose))){stop("actor-state");return;}
    if(ownVictim&&signedDash&&(!["zhao3-hurt","zhao3-fly"].includes(a.active)||
      !Number.isInteger(a.frame)||a.frame<777||a.frame>831)){stop("target-body");return;}
    if(high&&(s.mode!==20||s.arcadeMission!==mission||s.stage!==map.stage||a?.id!=="ichigo"||a.slot!=="p1"||
      b?.id!=="naruto"||b.slot!=="p2"||(!signedFlight&&(!a.grounded||a.y!==map.stage.playerBottom||b.y!==a.y))||!b.grounded||
      !Number.isFinite(b.energy)||b.energy<0||!Number.isFinite(b.qi??0)||(b.qi??0)<0||(b.qi??0)>300)){stop("actor-state");return;}
    const dashing=signedDash&&b.active==="dash"&&ownsStockArcadeNarutoDash(b,mission,map)&&b.frame>=34&&b.frame<49&&b.actionState===(b.frame<44?15:0);
    const firstJ=b.active==="attack"&&b.actionLabel==="砍1",signedChain=ownsStockArcadeCpuNarutoChain(b,mission,map,chain,j4Pack),secondJ=signedChain&&b.actionLabel==="砍2",thirdJ=signedChain&&b.actionLabel==="砍3",fourthJ=signedChain&&b.actionLabel==="砍4",attacking=firstJ||secondJ||thirdJ||fourthJ,hurt=b.active==="hurt"&&b.actionState===21;
    if(!(groundUCasting||dashing||attacking||hurt||jumpTransition||b.active==="move"&&b.actionState===0&&(!high||["idle","walk"].includes(b.pose)))||b.inAir||!signedFlight&&!jumpTransition&&!jumpRoofActive&&(a.inAir||a.y!==b.y)||s.stage.id!=="muyecun"||
       ![a,b].every(x=>x.alive&&Number.isFinite(x.renderX)&&Number.isFinite(x.renderY))){stop("actor-state");return;}
    const attack=a.actionState===10&&a.active==="attack"&&["砍1","砍2"].includes(a.actionLabel),targetHurt=a.actionState===21&&(a.active==="hurt"||ownVictim);
    const recovery=a.actionState===40&&a.active==="attack"&&["砍1","砍2"].includes(a.actionLabel);
    if(!(attack||targetHurt||recovery||ownVictim||a.active==="move"&&a.actionState===0)){stop("target-state");return;}
    const local=(j4Recovery||upJRecovery)?(a.cachedBodyFrame===a.frame?readStockFirstJFrame("ichigo",1)?.body:null):ownVictim?(a.frame>=777&&a.frame<=789&&a.cachedBodyFrame===a.frame?readIchigoNarutoJ1TargetBody(778):null):
      high||targetHurt?readIchigoNarutoJ1TargetBody(a.frame):readStockFirstJFrame("ichigo",1)?.body;
    if(high&&!local&&!ownVictim){stop("target-body");return;}
    const bounds=local?place(local,a):null,dx=Math.abs(a.renderX-b.renderX),draws=[];
    function sample(id,threshold){const roll=rng();if(!(roll>=0&&roll<1))throw RangeError("Invalid AI draw");
      const ok=roll*10<threshold;draws.push(Object.freeze({id,threshold,roll,ok}));return ok;}
    const inRange=k=>!!bounds&&!!intersectStockBodies(place(readOriginalNarutoNeutralRange(k),b),bounds);
    const ready=!jumpTransition&&!groundUCasting&&!attacking&&!hurt&&!dashing,landingJ=jumpTransition&&js.landingAttackGranted,follow=firstJ&&b.frame>=134&&b.frame<=139&&(!signedDash||b.actionGrants?.attack==="砍2")||secondJ&&b.frame>=154&&b.frame<=162&&b.actionGrants?.attack==="砍3"||thirdJ&&b.frame>=178&&b.frame<185&&b.actionGrants?.attack==="砍4";
    const canHit=!(signedDash||high||signedFlight)||a.canBeHit!==false&&a.isAllowBeHit!==false&&!(a.hitGap>0);
    const cont=attacking&&b.actionState===10||groundUCasting&&b.actionState===11;
    const prob=(key,legacy,extra={})=>!high?legacy:arcadeSourceDifficultyThreshold(key,{level,state:a.actionState,
      cont,dist:dx,deltaY:b.renderY-a.renderY,energy:b.energy,opposite:b.facing!==a.facing,toward:b.facing===Math.sign(a.renderX-b.renderX),...extra});
    const dash=sample("dash",prob("dash",!attack&&b.energy>=40&&dx>200&&b.facing!==a.facing?.5:0));
    const j=(ready||follow||landingJ)&&canHit&&sample("attack",prob("attack",attack?.5:cont?1:.5))&&(attacking||inRange("attack"));
    const fourthGranted=fourthJ&&b.frame>=204&&b.frame<212;
    const groundUFollow=groundUCasting&&b.frame>=411&&b.frame<420;
    const skills=(groundUFollow?["zhao2"]:ready?(b.pose==="walk"?walk:stand):follow?(thirdJ?["skill1","zhao2"]:secondJ?["skill2","zhao1"]:["zhao1"]):fourthGranted?["zhao3"]:[]).filter(k=>
      sample(k,prob("skill",attack?0:thirdJ&&k==="skill1"&&cont?.1:k==="skill1"||cont?0:.1,{breaks:k==="skill1"}))&&canHit&&inRange(k));
    // With enough Qi a real super can preempt normals. Do not silently substitute a J.
    const supers=[];
    const dashBisha=dashing&&b.frame>=35&&b.frame<44;
    if((ready||follow||dashBisha||fourthGranted||groundUFollow)&&(b.qi??0)>=100){
      if(!thirdJ&&!fourthJ&&sample("bisha",prob("super",attack?0:follow||groundUFollow?0:.1,{breaks:true}))&&canHit&&inRange("bisha"))supers.push("bisha");
      if((ready||dashBisha||fourthGranted)&&sample("bishaUp",prob("super",attack?0:.2,{breaks:false}))&&canHit&&inRange("bishaUp"))supers.push("bishaUp");
      if((ready&&b.pose==="idle"||dashBisha||thirdJ&&follow)&&b.qi>=300&&sample("bishaSuper",prob("super",attack||thirdJ?0:.1,{breaks:true}))&&canHit&&inRange("bishaSuper"))supers.push("bishaSuper");
    }
    let catch1=false,catch2=false;
    // FighterAILogic.updateCache returns before either random draw for
    // states 21/22/23; state24 (bounce) deliberately does not share this rule.
    if(!(targetHurt||ownVictim&&[21,22,23].includes(a.actionState))){catch1=sample("catch1",prob("catch",0))&&canHit;catch2=sample("catch2",prob("catch",0))&&canHit;}
    const assist=sample("assist",prob("assist",0));
    const selectedCatch=high&&!j?(catch1?"catch1":catch2?"catch2":null):null;
    const pursue=moveFrame<60||sample("move",prob("move",attack?2:3));
    const keep=selectedCatch?15:40;
    let left=pursue&&b.renderX>a.renderX+keep,right=pursue&&b.renderX<a.renderX-keep;
    moveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
    if(!left&&!right&&a.facing===b.facing){left=b.x>a.x;right=!left;}
    const jump=sample("jump",prob("jump",cont?(targetHurt?0:1):b.renderY-a.renderY>50?2:.01));
    const jumpDown=sample("jump-down",prob("jumpDown",b.renderY-a.renderY< -50?2:.01));sample("down-jump",prob("downJump",0));
    // Original doJumpDown returns at the map bottom even if its AI lottery won.
    const defense=sample("defense",prob("defense",attack?.5:0));
    const competing=["skill2","skill1","zhao3","zhao2",...(j?[]:["zhao1"])].find(k=>skills.includes(k));
    const earlier=high&&ready?(assist?"assist":selectedCatch):null;
    // FighterMcCtrler checks supers, skill2/skill1/zhao3/zhao2, then
    // attack, then zhao1. Preserve unsupported earlier actions as boundaries.
    // renderFloorAction performs dash, move and K before jumpDown. From
    // idle doMove/setMoveAction clears the drop grant; walk itself has no
    // drop grant. Preserve an actual winning request; only the own signed
    // prior-jump roof path may hand it to the common jump-down controller.
    // doDash only consumes its grant if hasEnergy(20,true); an overloaded,
    // insufficient-stamina roll cannot erase the subsequent K/drop decision.
    const dashEligible=dash&&(!roof||b.energy>=20||!b.energyOverLoad);
    const roofDrop=roof&&ready&&b.pose==="idle"&&!left&&!right&&!jump&&!dashEligible&&jumpDown;
    const chainRequest=follow&&(firstJ||secondJ||thirdJ&&isOriginalNarutoJ4(j4Pack))&&j&&isOriginalNarutoJChain(chain)&&!signedFlight&&a.grounded&&b.grounded&&!a.inAir&&!b.inAir&&a.y===map.stage.playerBottom&&b.y===a.y?(thirdJ?"naruto-j4":secondJ?"naruto-j3":"naruto-j2"):null;
    const blocked=earlier??supers.at(-1)??competing??(jumpRoofActive&&j?"roof-attack":fourthGranted&&dashEligible?"naruto-j4-dash":follow&&j&&!chainRequest?(thirdJ?"naruto-j4":secondJ?"naruto-j3":"naruto-j2"):
      ready&&!j&&defense?"defense":!signedDash&&ready&&!j&&dashEligible?"dash":ready&&!j&&!dashEligible&&jump?"jump":
      ready&&!j&&roof&&dashEligible?"roof-dash":ready&&!j&&roofDrop?"roof-drop":null);
    if(jumpTransition){
      decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws),action:landingJ&&j?"landing-j":"naruto-jump-"+js.phase});
      if(landingJ&&j){stop("naruto-jump-landing-j");return;}
      commands=still;phase="naruto-jump";return;
    }
    const groundJump=blocked==="jump"&&level===1&&jumpPack&&ready&&a.active==="move"&&a.actionState===0&&b.active==="move"&&
      [a,b].every(v=>v.alive&&v.grounded&&!v.inAir&&!v.isTouchSide&&v.y===map.stage.playerBottom&&v.cachedBodyFrame===v.frame&&["idle","walk"].includes(v.pose))&&
      !b.move?.jumpState&&!b.move?.releaseRequired&&b.canBeHit!==false&&!(b.hitGap>0)&&(b.qi??0)<100;
    if(groundJump){
      commands=Object.freeze({...still,left,right,jump:true});jumpFlight=true;phase="naruto-jump-grant";
      decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws),action:"jump"});return;
    }
    if(blocked==="roof-drop"&&jumpRoofActive&&level===1&&jumpPack&&!b.move.releaseRequired&&b.frame===1&&b.canBeHit!==false&&!(b.hitGap>0)){
      const request=Object.freeze({});roofDropRequests.set(request,{mission,map,move:b.move,x:b.x,floor:jumpRoof});
      commands=Object.freeze({...still,down:true,jump:true,narutoRoofDropRequest:request});
      jumpRoof=null;jumpFlight=true;phase="naruto-jump-roof-drop-grant";
      decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws),action:"roof-drop"});return;
    }
    if(groundUCasting){
      decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws),action:blocked??"naruto-ground-u"});
      if(blocked){stop(blocked);return;}
      commands=still;phase="naruto-ground-u";return;
    }
    const groundURequest=blocked==="zhao1"&&ready&&groundU?issueStockArcadeCpuNarutoGroundU(mission,map,groundU,b,a):null;
    if(groundURequest){
      commands=Object.freeze({...still,zhao1:true,narutoGroundURequest:groundURequest});phase="naruto-ground-u-grant";
      decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws),action:"zhao1"});return;
    }
    const upJRequest=blocked==="skill2"&&ready&&upJ?issueStockArcadeCpuNarutoUpJ(mission,map,upJ,b,a):null;
    if(upJRequest){
      commands=Object.freeze({...still,up:true,attack:true,narutoUpJRequest:upJRequest});phase="naruto-up-j-grant";
      decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws),action:"skill2"});
      return;
    }
    // Original getSkillAI applies the default target-state column to ordinary
    // state21. Only the observed warm #642 J1-class F784 cohort is added;
    // the signed zhao3 motion and subsequent hit sampling remain unchanged.
    const warmOrdinaryHurt=signedDash&&level===1&&a.active==="hurt"&&a.pose==="hurt"&&a.actionState===21&&
      a.actionLabel===STOCK_NARUTO_J1_ICHIGO_HURT.label&&a.frame===STOCK_NARUTO_J1_ICHIGO_HURT.lastFrame&&
      Number.isInteger(a.hurtAge)&&a.hurtAge>=STOCK_NARUTO_J1_ICHIGO_HURT.advanceCount&&a.hurtAge<=a.hurtHold&&
      a.hurtHold===STOCK_NARUTO_J1_ICHIGO_HURT.initialHold&&a.currentHurtDamage===20&&a.hitGap===0&&
      (a.actorSymbol==null||a.actorSymbol===642)&&(b.actorSymbol==null||b.actorSymbol===737)&&
      a.isTouchBottom===true&&b.isTouchBottom===true&&!a.steel&&!a.hurtOverride&&!a.defenseActive&&!a.defending&&
      !a.downJGuardBreak&&!a.bankaiBishaGuardBreak&&a.vecY===0&&!a.inAir&&!b.inAir&&
      b.pose==="idle"&&b.frame===1&&a.facing===-b.facing&&Math.sign(a.renderX-b.renderX)===b.facing;
    // setMoveAction also grants zhao3 against a stationary target. The
    // original winning forward-range sample does not require target walking.
    const walkProfile=STOCK_WALK_PROFILES.naruto;
    const stationaryAhead=signedDash&&a.pose==="idle"&&a.frame===1&&a.vecX===0&&a.vecY===0&&
      a.isTouchBottom===true&&b.isTouchBottom===true&&!a.steel&&!a.hurtOverride&&!a.defenseActive&&!a.defending&&
      (a.actorSymbol==null||a.actorSymbol===642)&&(b.actorSymbol==null||b.actorSymbol===737)&&
      b.frame>=walkProfile.walkStart&&b.frame<walkProfile.loopFrame&&b.vecX===b.facing*walkProfile.speed&&b.vecY===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0);
    const zhao3Grant=narutoZhao3&&blocked==="zhao3"&&ready&&(a.active==="move"&&a.actionState===0||warmOrdinaryHurt)&&
      a.grounded&&b.grounded&&a.y===map.stage.playerBottom&&b.y===a.y&&
      (a.facing===-b.facing||level===1&&(a.pose==="walk"||stationaryAhead)&&b.pose==="walk"&&a.facing===b.facing&&b.facing===Math.sign(a.renderX-b.renderX))&&
      a.hp>90&&b.hp>80&&a.canBeHit!==false&&a.isAllowBeHit!==false&&!(a.hitGap>0)&&!a.isTouchSide&&!b.isTouchSide&&a.cachedBodyFrame===a.frame&&b.cachedBodyFrame===b.frame;
    if(zhao3Grant){
      commands=Object.freeze({...still,zhao3:true});phase="zhao3-grant";
      decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws),action:"zhao3"});
      return;
    }
    const dashRequest=signedDash&&ready&&!j&&dashEligible&&!blocked;
    decision=Object.freeze({tick:s.outerTick,moveFrame,inAttackRange:inRange("attack"),draws:Object.freeze(draws),
      ...(jumpRoofActive?{action:blocked??(left||right?"roof-walk":"roof-idle")}:{}),
      ...((high||chainRequest)?{action:blocked?"boundary":chainRequest?chainRequest:dashRequest?"dash":dashing?"dashing":j?"attack":left||right?"walk":"idle"}:{})});
    if(blocked){stop(blocked);return;}
    if(signedFlight&&j){stop(upJRecovery?"naruto-up-j-hurt-followup:attack":j4Victim?"naruto-j4-hurt-followup:attack":"zhao3-hurt-followup:attack");return;}
    phase=jumpRoofActive?"naruto-jump-roof-neutral":dashing?"dashing":hurt?"hurt":fourthJ?"fourth-j":thirdJ?"third-j":secondJ?"second-j":firstJ?"first-j":"neutral";
    commands=ready?Object.freeze({left,right,attack:!!j,...(dashRequest?{dash:true}:{})}):chainRequest?Object.freeze({...still,attack:true}):still;
   },read:()=>Object.freeze({level,reason,phase,decision,commands,contact,contacts})});
}
