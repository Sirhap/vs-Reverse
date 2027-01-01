import {ownsStockSasukeRenjiUpJHurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {readRenjiDirectionJHitVO} from "./stock-renji-direction-j.mjs";
import {readRenjiGroundUHitVO} from "./stock-renji-ground-u.mjs";
// Mode12 actual player-side candidate actors. Source-only grounded ordinary J
// against the original Naruto or signed Sasuke CPU; not a seat-swapped training or Arcade world.
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {createTrainingCandidateHooks} from "./stock-training-candidate-lane.mjs";
import {makeLocalStockStep,applyLocalStockHurt} from "./local-duel-actors.mjs";
import * as narutoJ from "./stock-naruto-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {readRenjiJ23HitVO} from "./stock-renji-first-j.mjs";
import {readChadFirstJHitVO} from "./stock-chad-first-j.mjs";
import {readSasukeFirstJHit} from "./stock-sasuke-first-j.mjs";
import {readArcadeCandidateNeutralGrant,readArcadeBleachFirstNeutralGrant,readStockTeamExtraNeutralGrant} from "./stock-arcade-candidate-ai.mjs";
import {resolveStockTeamPlayerCandidateBodyPush,resolveStockTeamDualCandidateBodyPush,intersectStockBodies} from "./stock-body-push.mjs";
import {readOriginalNarutoNeutralRange} from "./stock-cpu-opening-trial.mjs";
import {beginStockTeamLeeVictoryKo,beginStockTeamPlayerCandidateGroundKo,supportsTeamPlayerOrdinaryDefeat} from "./stock-normal-j-ko.mjs";
import {createStockTeamSasukeSuperLane} from "./stock-team-sasuke-super-lane.mjs";
import {createStockTeamRenjiDownULane} from "./stock-team-renji-down-u-lane.mjs";
import {createStockTeamSasukeBishaLane} from "./stock-team-sasuke-bisha-lane.mjs";
import {traceStockLevel6Neutral} from "./stock-level6-neutral.mjs";
import {readStockTeamCpuPursuit,advanceStockTeamCpuPursuit} from "./stock-team-cpu-pursuit.mjs";
const fatalContacts=new WeakMap();
export function claimStockTeamPlayerCandidateContact(hit,resources,member,opponent,entry,attacker,victim){
 const receipt=fatalContacts.get(hit);
 if(!receipt||receipt.resources!==resources||receipt.member!==member||receipt.opponent!==opponent||receipt.entry!==entry||
    receipt.attacker!==attacker||receipt.victim!==victim)return false;
 fatalContacts.delete(hit);return true;
}
const f=Object.freeze,idle=f({left:false,right:false,attack:false});
// Bounded active windows and mass; the signed actor hook supplies its real
// symbol, hurt timeline and J-state witness, never a seat-swapped HitVO.
const profiles=f({ichigo_zero:[102,103,3],gaara:[128,129,4],temari:[180,182,3],killerbee:[147,148,5],lee:[150,151,3],neji:[124,125,3],kakashi:[143,144,3],chad:[165,166,5],renji:[135,136,3],sasuke:[167,169,3]});
const place=(r,a)=>r&&({x:a.x+(a.facing===1?r.x:-r.x-r.width),y:a.y+r.y,width:r.width,height:r.height});
const ready=a=>a.alive===true&&a.grounded===true&&!a.inAir&&a.y===570&&a.cachedBodyFrame===a.frame&&(a.hitGap??0)===0&&a.canBeHit!==false;
const neutral=a=>ready(a)&&a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
const view=a=>({...a,state:a.actionState,x:a.renderX,y:a.renderY});
const steps=makeLocalStockStep({narutoJ,capabilities:{p1:[],p2:["walk","jump","ground-j1"]}});
export function createStockTeamPlayerCandidate({resources,member,opponent,p1Identity,p2Identity,rng=Math.random,pursuit=null}={}){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[0].includes(member)||!resources.teams[1].includes(opponent)||
    !Object.hasOwn(profiles,member.id)||!(opponent.id==="naruto"||member.id==="lee"&&["ichigo","chad"].includes(opponent.id)||["chad","lee","renji"].includes(member.id)&&opponent.id==="sasuke")||typeof p1Identity!=="symbol"||typeof p2Identity!=="symbol"||p1Identity===p2Identity)return null;
 const [first,last,heavy]=profiles[member.id],id=member.id,entry=member.pack.stageTwo??member.pack.candidate,hooks=createTrainingCandidateHooks(entry,{teamResources:resources,teamMember:member,teamPlayer:true});
 const opponentId=opponent.id,ichigoCpu=opponentId==="ichigo",chadCpu=opponentId==="chad",dual=chadCpu||opponentId==="sasuke",opponentEntry=dual?opponent.pack.candidate??opponent.pack.stageTwo:null;
 const opponentHooks=dual?createTrainingCandidateHooks(opponentEntry,{teamResources:resources,teamMember:opponent}):null;
 if(!hooks||dual&&!opponentHooks?.body)return null;
 const pair=(a,b)=>a?.id===id&&a.slot==="p1"&&a.teamActorKey===member.cacheKey&&a.teamActorIdentity===p1Identity&&b?.id===opponentId&&b.slot==="p2"&&b.teamActorKey===opponent.cacheKey&&b.teamActorIdentity===p2Identity;
 const baseBody=a=>a.cachedBodyFrame===a.frame?place(a.active==="hurt"?(ichigoCpu?narutoJ.readIchigoNarutoJ1TargetBody(a.frame):readNarutoSecondJTargetBody(a.frame)):
    readStockFirstJFrame(opponentId,a.frame)?.body??(a.pose==="walk"?readStockFirstJFrame(opponentId,1).body:null),a):null;
 const playerBody=a=>{
   if((a.zhao3Victim?.lee||a.zhao3Victim?.renji||a.leeSuperHurtSource||a.renjiSuperHurtSource)&&a.cachedBodyFrame===a.frame)
     return (a.active==="xz-hurt-fall"||a.active==="xz-hurt-land"?entry.movement:entry.reactions).bodyArea(a.frame,a.x,a.y,a.facing);
   return hooks.body(a);
 };
 const bisha=["lee","renji"].includes(id)&&opponentId==="sasuke"?createStockTeamSasukeBishaLane(opponentEntry,entry,playerBody):null;
 const superLane=bisha?createStockTeamSasukeSuperLane(opponentEntry,entry,playerBody):null;
 const highQi=a=>Boolean(bisha&&a?.id==="sasuke"&&a.qi>=100&&(a.qi<300||a.qi===300&&superLane));
 const renjiU=id==="renji"&&opponentId==="sasuke"?createStockTeamRenjiDownULane(resources,member,opponent):null;
 const opponentBody=a=>renjiU?.ownsHurt(a)?renjiU.body(a):a.active==="sasuke-super"?superLane?.body(a):a.active==="sasuke-bisha"?bisha?.body(a):dual?opponentHooks.body(a):baseBody(a);
 const props=(a,body,id,symbol,heavy)=>({...a,body,fighterId:id,actorSymbol:symbol,heavy,speedPlus:.5,isTouchSide:a.isTouchSide===true,isCross:false,destroyed:false});
 let bodyPushCount=0,lastBodyPush=null;
 function pushBodies(a,b){
  if(!pair(a,b))return {p1:a,p2:b};
  const aa=props(a,playerBody(a),id,hooks.symbol,heavy),bb=props(b,opponentBody(b),opponentId,chadCpu?541:dual?548:ichigoCpu?642:737,chadCpu?5:3),opts={renderHit:true,gameSpeedPlus:.5};
  const p=dual?resolveStockTeamDualCandidateBodyPush(aa,bb,opts,entry,opponentEntry):resolveStockTeamPlayerCandidateBodyPush(aa,bb,opts,entry);
  if(p){bodyPushCount++;lastBodyPush=f({dxA:p.dxA,dxB:p.dxB,overlap:p.overlap,actors:f([a.id,b.id])});}
  return p?{p1:{...a,x:p.xA},p2:{...b,x:p.xB}}:{p1:a,p2:b};
 }
 function resolveContacts(a,b,w){
  if(w.mode!==12||!w.animation||!pair(a,b))return {p1:a,p2:b};
  const contacts=[];
  // Original signed Renji J2/J3 intervals are admitted only for this
  // ordered pair. A ready ordinary hurt body can receive the next strike.
  const playerChain=id==="renji"&&opponentId==="sasuke"&&entry.renjiChain&&ready(a)&&a.active==="candidate-j"&&["砍2","砍3"].includes(a.actionLabel);
  const chainVo=playerChain&&readRenjiJ23HitVO(entry.renjiChain,a.candidateJ);
  const chainRect=chainVo&&entry.renjiChain.attackArea(a.frame,a.x,a.y,a.facing);
  const ordinaryPlayer=a.active==="candidate-j"&&ready(a)&&a.frame>=first&&a.frame<=last&&hooks.activeHit(a.candidateJ);
  const groundVo=renjiU&&ready(a)&&a.active==="renji-ground-u"?readRenjiGroundUHitVO(entry.renjiU,a.renjiGroundU):null;
  const groundRect=groundVo&&entry.renjiU.attackArea(a.frame,a.x,a.y,a.facing);
  const directionVo=renjiU&&ready(a)&&a.active==="renji-direction-j"?readRenjiDirectionJHitVO(entry.renjiDirection,a.renjiDirectionJ):null;
  const directionRect=directionVo&&entry.renjiDirection.attackArea(a.frame,a.x,a.y,a.facing);
  const playerAttackRect=directionVo?directionRect:groundVo?groundRect:playerChain?chainRect:ordinaryPlayer&&entry.firstJ.attackArea(a.frame,a.x,a.y,a.facing);
  if(superLane&&(b.active==="sasuke-super"||b.sasukeSuperFire)){
   if(b.sasukeSuper?.casterOnly)return {p1:a,p2:b};
   if(renjiU?.sample(a,b,w,opponentBody)||playerAttackRect&&intersectStockBodies(playerAttackRect,opponentBody(b)))
      return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   let victim=a,caster=b,freeze=0;
   const resolve=h=>{
     if(!h)return true;
     const next=superLane.receive(victim,h);if(!next)return false;
     victim={...next,qi:Math.min(300,victim.qi+Math.min(20,h.rawDamage*.08))};
     if(h.detachedSymbol===401)caster={...caster,qi:Math.min(300,caster.qi+h.rawDamage*.13)};
     contacts.push(h);freeze=Math.max(freeze,[6,7,9].includes(h.hitType)?24:3);return true;
   };
   if(!resolve(superLane.sample(victim,b)))return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   if(!resolve(superLane.sample(victim,b,true)))return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   if(b.active==="sasuke-super"||contacts.length)return {p1:victim,p2:caster,contacts:f(contacts),freeze};
   // When the parent has returned to ordinary movement, a live independent
   // fire with no hit must not suppress the original ordinary J solver.
  }
  if(bisha&&b.active==="sasuke-bisha"){
   // No fabricated ordinary attack when a super was actually sampled.
   if(b.sasukeBisha.casterOnly)return {p1:a,p2:b};
   if(renjiU?.sample(a,b,w,opponentBody)||playerAttackRect&&intersectStockBodies(playerAttackRect,opponentBody(b)))
     return {p1:a,p2:b,teamPlayerLethalBoundary:true}; // actual steel/counter boundary
   const hit=bisha.sample(a,b);
   if(!hit)return {p1:a,p2:b};
   const victim=bisha.receive(a,hit);
   if(!victim)return {p1:a,p2:b,teamPlayerLethalBoundary:true}; // nonlethal grounded slice only
   return {p1:{...victim,qi:Math.min(300,a.qi+Math.min(20,hit.rawDamage*.08))},p2:b,contacts:f([hit]),freeze:24};
  }
  const sasukeStrike=(actor,target)=>{const dx=actor.x-actor.candidateJ?.x;if(!target||!Number.isFinite(dx)||actor.actionLabel!=="砍1")return null;
   const hit=readSasukeFirstJHit(actor.candidateJ,{left:target.x-dx,top:target.y,right:target.x-dx+target.width,bottom:target.y+target.height});
   return hit?{hitVO:hit.hitVO,rect:{...hit.rect,x:hit.rect.x+dx}}:null;};
  const playerSasukeHit=id==="sasuke"&&ready(a)&&a.active==="candidate-j"&&a.frame>=first&&a.frame<=last&&neutral(b)?sasukeStrike(a,opponentBody(b)):null;
  const playerVo=directionVo??groundVo??playerSasukeHit?.hitVO??(playerChain?chainVo:hooks.activeHit&&ready(a)&&a.active==="candidate-j"&&a.frame>=first&&a.frame<=last&&hooks.activeHit(a.candidateJ)),
    baseVo=!dual&&ready(b)&&b.active==="attack"&&(ichigoCpu?[131,132]:[132,133]).includes(b.frame)&&readStockFirstJHitVO(opponentId);
  // GameMainLogicCtrler.checkHit snapshots BOTH source hit/body intersections
  // before either beHit. Ordinary J is not an invulnerability state.
  const counter=["lee", "neji", "kakashi", "gaara", "temari", "killerbee","ichigo_zero"].includes(id)||id==="renji"&&opponentId==="sasuke",ordinary=(v,isCandidate)=>ready(v)&&v.isAllowBeHit!==false&&v.actionLabel==="砍1"&&
    (isCandidate?v.active==="candidate-j"&&Boolean(hooks.activeHit?.(v.candidateJ)):dual?v.active==="candidate-j"&&v.candidateJ?.frame===v.frame&&Boolean(opponentHooks.body(v)):v.active==="attack"&&Boolean(readStockFirstJFrame(opponentId,v.frame)));
  const chainTarget=(playerChain||groundVo)&&ready(b)&&b.active==="candidate-hurt"&&b.frame>=798&&b.frame<=805&&b.isAllowBeHit!==false;
  const directionContinuation=directionVo?.id==="kj2"&&ownsStockSasukeRenjiUpJHurt(b)&&b.active==="hurt"&&b.inAir===true&&!b.grounded&&b.frame>=798&&b.frame<=805&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit===true&&b.isAllowBeHit===true;
  const directionTarget=directionVo&&a.renjiDirectionChain===true&&ready(b)&&b.active==="candidate-hurt"&&b.frame>=798&&b.frame<=805&&b.isAllowBeHit!==false;
  const fromPlayer=playerSasukeHit?.rect??(playerVo&&(neutral(b)||counter&&ordinary(b,false)||chainTarget||directionContinuation||directionTarget)&&playerAttackRect&&intersectStockBodies(playerAttackRect,opponentBody(b)));
  const fromBase=baseVo&&(neutral(a)||counter&&ordinary(a,true))&&intersectStockBodies(place(readStockFirstJFrame(opponentId,b.frame).attack,b),hooks.body(a));
  // Sasuke's signed actor-local strike state predates body push; transform the
  // actual target by that displacement, then restore the world hit center.
  let opponentHit=null;
  if(dual&&!chadCpu&&ready(b)&&b.active==="candidate-j"&&b.actionLabel==="砍1"&&[167,168,169].includes(b.frame)&&(neutral(a)||counter&&ordinary(a,true)||renjiU&&["renji-ground-u","renji-direction-j"].includes(a.active)&&ready(a))){
   opponentHit=sasukeStrike(b,hooks.body(a));
  }
  if(chadCpu&&ready(b)&&b.active==="candidate-j"&&b.actionLabel==="砍1"&&[165,166].includes(b.frame)&&(neutral(a)||ordinary(a,true))){
    const hitVO=readChadFirstJHitVO(opponentEntry.firstJ,b.candidateJ);
    const rect=hitVO&&intersectStockBodies(opponentEntry.firstJ.attackArea(b.frame,b.x,b.y,b.facing),hooks.body(a));
    if(rect)opponentHit={hitVO,rect};
  }
  if(opponentHit&&renjiU&&["renji-ground-u","renji-direction-j"].includes(a.active))return {p1:a,p2:b,teamPlayerLethalBoundary:true};
  const detached=renjiU?.sample(a,b,w,opponentBody);
  if(detached){
   // Two independently sampled collisions need their actual order, not a
   // fabricated simultaneous hit. This first admission is isolated remote.
   if(fromPlayer||fromBase||opponentHit)return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   const victim=renjiU.receive(b,detached);
   if(!victim)return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   return {p1:{...a,qi:Math.min(300,a.qi+detached.rawDamage*.13)},p2:{...victim,qi:Math.min(300,b.qi+Math.min(20,detached.rawDamage*.08))},contacts:f([detached]),freeze:24};
  }
  if(directionVo&&fromPlayer){
   if(!neutral(b)&&!directionContinuation&&!directionTarget)return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   const hit=f({...makeHit(a,b,directionVo,fromPlayer),hurtVelocity:f(directionVo.id==="kj1"?{x:directionVo.hitx*a.facing,y:-8}:{x:0,y:directionContinuation?-10:-13})});
   const victim=renjiU.receive(b,hit);
   if(!victim)return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   return {p1:{...a,qi:Math.min(300,a.qi+directionVo.power*.17)},p2:{...victim,qi:Math.min(300,b.qi+directionVo.power*.08)},contacts:f([hit]),freeze:3};
  }
  if(opponentHit&&a.hp<=opponentHit.hitVO.power)return {p1:a,p2:b,teamPlayerLethalBoundary:true};
  function makeHit(attacker,victim,hitVO,rect,lethal=false){
   return f({id:hitVO.id,kind:lethal?"ko":"hit",attacker:attacker.slot,target:victim.slot,sourceFrame:attacker.frame,hitVO,hitType:hitVO.hitType,
      targetFrame:victim.frame,targetActionLabel:victim.actionLabel,hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-hitVO.power),rawDamage:hitVO.power,hitRect:f(rect),
      hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:f({x:hitVO.hitx*attacker.facing,y:0})});
  }
  if(fromPlayer&&b.hp<=playerVo.power){
   if(id!=="lee"||opponentId!=="naruto"||fromBase||!w.allowOrdinaryGroundKo)return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   const hit=makeHit(a,b,playerVo,fromPlayer,true);
   fatalContacts.set(hit,{resources,member,opponent,entry,attacker:a,victim:b});
   const death=beginStockTeamLeeVictoryKo({resources,member,opponent,entry,attacker:a,victim:b,hit});
   return death?{p1:a,p2:{...applyLocalStockHurt(b,hit),alive:false,koDeath:death},contacts:f([hit]),freeze:0,ko:death}:
     {p1:a,p2:b,teamPlayerLethalBoundary:true};
  }
  if(fromBase&&a.hp<=baseVo.power){
   if(opponentId!=="naruto"||fromPlayer||!supportsTeamPlayerOrdinaryDefeat(id)||a.hp<=0||!w.allowOrdinaryGroundKo)return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   const hit=makeHit(b,a,baseVo,fromBase,true);
   fatalContacts.set(hit,{resources,member,opponent,entry,attacker:b,victim:a});
   const death=beginStockTeamPlayerCandidateGroundKo({resources,member,opponent,entry,attacker:b,victim:a,hit});
   if(!death)return {p1:a,p2:b,teamPlayerLethalBoundary:true};
   return {p1:{...applyLocalStockHurt(a,hit),alive:false,candidateJ:null,active:"candidate-hurt",frame:hooks.hurtFrame,koDeath:death},p2:b,contacts:f([hit]),freeze:0,ko:death};
  }
  function receive(attacker,victim,hitVO,rect){
   const hit=makeHit(attacker,victim,hitVO,rect);
   contacts.push(hit);
   const n=applyLocalStockHurt(victim,hit);
   return {...n,...(victim.id===id?{candidateJ:null,active:"candidate-hurt",frame:hooks.hurtFrame}:dual&&victim.id===opponentId?{candidateJ:null,active:"candidate-hurt",frame:chadCpu?859:798}:{}),qi:Math.min(300,n.qi+hitVO.power*.08)};
  }
  if(fromPlayer||fromBase||opponentHit){
   let p1=a,p2=b;
   if(fromPlayer){p2=receive(a,b,playerVo,fromPlayer);p1={...p1,qi:Math.min(300,p1.qi+playerVo.power*.17)};}
   if(fromBase){p1=receive(b,p1,baseVo,fromBase);p2={...p2,qi:Math.min(300,p2.qi+baseVo.power*.17)};}
   if(opponentHit){p1=receive(b,p1,opponentHit.hitVO,opponentHit.rect);p2={...p2,qi:Math.min(300,p2.qi+opponentHit.hitVO.power*.17)};}
   return {p1,p2,contacts:f(contacts),freeze:groundVo&&fromPlayer&&groundVo.hitType===6?24:3};
  }
  return {p1:a,p2:b};
 }
 const keys=["attack","skill1","skill2","zhao1","zhao2","zhao3",...(bisha?["bisha","bishaUp","bishaSuper"]:[])],ranges=Object.fromEntries(keys.map(k=>[k,chadCpu?readArcadeBleachFirstNeutralGrant(opponentId,k):dual?readArcadeCandidateNeutralGrant(opponentId,k):ichigoCpu?readStockTeamExtraNeutralGrant(opponentId,k):{body:readOriginalNarutoNeutralRange(k),breaks:k==="skill1"}]));
 if(keys.some(k=>!ranges[k]))return null;
 const breaksDefense=Object.fromEntries(keys.map(k=>[k,ranges[k].breaks]));
 let commands=idle,commandsUsed=idle,moveFrame=0,lastDecision=null,phase="waiting",contacts=0;
 const cpu=f({next({enabled}){if(!enabled||pursuit&&readStockTeamCpuPursuit(pursuit)===null)commands=idle;commandsUsed=commands;return commandsUsed;},
  afterWorld(state,previous,enabled){
   const a=state.p1,b=state.p2;
   if(!enabled||state.tick===previous.tick||state.freeze>0||state.phase!=="battle"||pursuit&&readStockTeamCpuPursuit(pursuit,b)===null||!pair(a,b)||!neutral(a)||!neutral(b)||
     a.facing!==-b.facing||b.facing!==Math.sign(a.x-b.x)){commands=idle;phase="waiting";return;}
   if((b.qi??0)>=100&&!highQi(b)){commands=idle;phase="unsupported-high-qi";return;}
   if(!state.animation)return;
   const target=hooks.body({...a,x:a.renderX,y:a.renderY});
   if(!target){commands=idle;return;}
   const at={...b,x:b.renderX,y:b.renderY},inRange=Object.fromEntries(keys.map(k=>[k,Boolean(intersectStockBodies(place(ranges[k].body,at),target))]));
   const moveFrameBefore=pursuit?readStockTeamCpuPursuit(pursuit,b):moveFrame;
   const r=traceStockLevel6Neutral({cpu:view(b),target:view(a),moveFrame:moveFrameBefore,rng,fixture:{level:6,otherTargets:0,defenseWasHeld:false,
     targetCanBeHit:true,exactAuthoredGeometry:true,inRange,breaksDefense,ordinarySasukeHighQi:highQi(b)}});
   const admittedBisha=highQi(b)&&["bisha","bishaUp",...(superLane?["bishaSuper"]:[])].includes(r?.boundary);
   commands=admittedBisha?f({...idle,super:true,up:r.boundary==="bishaUp",down:r.boundary==="bishaSuper"}):r?.commands??idle;
   if(r){if(pursuit)advanceStockTeamCpuPursuit(pursuit,b,r);else moveFrame=r.nextMoveFrame;}
   phase=admittedBisha?"original-bisha":r?.boundary?"unsupported-decision":r?"neutral":"waiting";
   lastDecision=r?f({type:"source-level6-candidate-neutral",id:opponentId,target:id,tick:state.outerTick,moveFrameBefore,moves:r.nextMoveFrame,draws:r.draws,boundary:r.boundary,commands}):null;
  },
  read:()=>f({scope:"bounded-team-level6-opponent-vs-player-candidate",target:id,id:opponentId,sourceLevel:6,sourcePursuit:pursuit?readStockTeamCpuPursuit(pursuit):moveFrame,controlledTape:false,aiCertified:false,phase,commandsUsed,contacts,lastDecision,bodyPushCount,lastBodyPush})});
 let lethalBoundary=false;
 return f({cpu,highQi,cutIn:(battle,animation)=>superLane?.cutIn(battle,animation)??bisha?.cutIn(battle,animation),stepActor(a,b,input,w){
   if(a.slot==="p1"?!pair(a,b):!pair(b,a))throw TypeError("Active Mode12 player/CPU identity mismatch");
   if(a.slot==="p1"){
     const prior=a;let acted=null;
     if(superLane?.ownsHurt(a))acted=superLane.stepHurt(a,w);
     else if(bisha&&a.zhao3Victim?.[id])acted=bisha.stepActor(a,b,input,w);
     else if(bisha&&a.zhao3HurtResume)a=bisha.stepActor(a,b,input,w);
     acted??=renjiU?.step(a,input,w)??hooks.stepActor(a,b,input,w);
     return renjiU?renjiU.after(prior,acted,b,w):acted;
   }
   // Advance an existing independent #401 before its parent action,
   // exactly once on each world animation. A just-spawned F1 must not tick twice.
   if(superLane)a=superLane.tickFire(a,w);
   let acted=null;
   if(renjiU?.ownsHurt(a))acted=renjiU.stepHurt(a,w);
   else if(superLane&&(a.active==="sasuke-super"||input.super&&input.down&&highQi(a)))acted=superLane.step(a,b,input,w);
   else if(bisha&&(a.sasukeBisha||input.super&&!input.down&&highQi(a)))acted=bisha.stepActor(a,b,input,w);
   acted??=dual?opponentHooks.stepActor(a,b,input,w):steps(a,b,input,w);
   return acted;},
   pushBodies,resolveContacts(a,b,w){const result=resolveContacts(a,b,w);lethalBoundary=result.teamPlayerLethalBoundary===true;contacts+=result.contacts?.filter(c=>c.attacker==="p2").length??0;return result;},
   lethalBoundary:()=>lethalBoundary});
}
