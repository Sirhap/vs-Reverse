// Mode12 original team duel. Reuses only the low-level two-actor world/contact
// source kernels; no training world, single-mode series or two-win result.
import {ownsStockTeamRukia,stockTeamRukiaBirth,createTeamRukiaLane} from "./stock-team-rukia-cpu.mjs";
import {isVerifiedOriginalFirstJPack} from "./original-first-j-pack.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {createStockTeamRosterProjection,projectStockTeamRoundTransition} from "./stock-team-round-rules.mjs";
import {createLocalDuel,stepLocalDuel} from "./local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "./local-duel-actors.mjs";
import {localStockWorldBody,pushLocalStockBodies,resolveLocalStockContacts} from "./local-duel-contact.mjs";
import * as narutoJ from "./stock-naruto-j.mjs";
import {isOwnedUryuuFirstArrow} from "./stock-uryuu-first-j.mjs";
import {isOriginalUryuuArrowCombat} from "./original-uryuu-arrow-combat.mjs";
import {advanceUryuuTrainingArrows} from "./stock-uryuu-training-arrow.mjs";
import {ownsBattleTimeout} from "./battle-clock.mjs";
import {ownsStockTeamNormalJKo} from "./stock-normal-j-ko.mjs";
import {stockLifeRates,resetStockFighterLife} from "./stock-fighter-life.mjs";
import {createStockCpuLiveNeutral} from "./stock-cpu-live-neutral.mjs";
import {createStockTeamCpuPursuit} from "./stock-team-cpu-pursuit.mjs";
import {createLocalStockKonRuntime} from "./local-stock-kon-runtime.mjs";
import {createStockTeamPlayerCandidate} from "./stock-team-player-candidate.mjs";
import {createStockTeamCandidateCpu,supportsStockTeamCandidateCpu,supportsStockTeamCandidateCpuId,createStockTeamBasePairCpu,createStockTeamRukiaCpu} from "./stock-team-candidate-neutral.mjs";
import {createStockTeamBasePairContacts,isStockTeamExtraBasePair} from "./stock-team-ichigo-mirror.mjs";
import {isTrainingCandidateEntry,supportsTeamPlayerCandidateEntry,supportsTeamPlayerCandidateId,createTrainingCandidateHooks} from "./stock-training-candidate-lane.mjs";
const f=Object.freeze,owned=new WeakMap(),outcomeOwners=new WeakMap(),swapOwners=new WeakMap(),exitOwners=new WeakMap(),completedTeamClocks=new WeakMap();
const caps=f({p1:f(["walk","jump","ground-j1","ground-j2"]),p2:f(["walk","jump","ground-j1","guard"])});
const pairHooks=makeLocalStockStep({narutoJ,capabilities:caps}),mirrorSteps=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
const kind=member=>member.pack.candidate??member.pack.stageTwo;
// IDs describe the same first-pair rules before the media exists. Only the
// battle-side call can attest the ownership of the actual signed packs.
const rukiaId=id=>id==="rukia"||id==="rukia_shijie";
function firstPair(a,b,{aRukia,bRukia,aCandidate,aPlayer,bCpu}){
 if(aRukia)return b==="naruto";
 if(a==="naruto")return isStockTeamExtraBasePair(a,b);
 if(a==="ichigo")return ["naruto","ichigo"].includes(b)||bRukia||bCpu;
 return aCandidate&&(aPlayer&&b==="naruto"||a==="lee"&&["ichigo","chad"].includes(b)||
   ["chad","lee","renji"].includes(a)&&b==="sasuke"&&bCpu);
}
const firstScene=(mapId,assists)=>mapId==="xianshi"&&assists?.[0]==="kon"&&assists?.[1]==="garra";
export function mayStockTeamFirstFight(a,b,mapId,assists){
 return firstScene(mapId,assists)&&firstPair(a,b,{aRukia:rukiaId(a),bRukia:rukiaId(b),
   aCandidate:supportsTeamPlayerCandidateId(a),aPlayer:supportsTeamPlayerCandidateId(a),bCpu:supportsStockTeamCandidateCpuId(b)});
}
export function supportsStockTeamFirstFight(resources){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||
    !firstScene(resources.map.scene,resources.assists.map(a=>a.id)))return false;
 const a=resources.teams[0][0],b=resources.teams[1][0];
 return firstPair(a.id,b.id,{aRukia:ownsStockTeamRukia(a),bRukia:ownsStockTeamRukia(b),
   aCandidate:isTrainingCandidateEntry(kind(a)),aPlayer:supportsTeamPlayerCandidateEntry(kind(a)),bCpu:supportsStockTeamCandidateCpu(kind(b))});
}
export const ownsStockTeamCombatOutcome=(receipt,battle)=>outcomeOwners.get(receipt)===battle;
export const ownsStockTeamSeriesExit=(receipt,resources)=>exitOwners.get(receipt)===resources&&ownsStockTeamReadyReceipt(resources,resources.receipt);
// GameCtrl keeps both private render dividers when GameRunDataVO resets.
const clockFields=["round","gameTime","gameTimeMax","displayTime","isTimerOver","renderTimeFrame","renderAnimateFrame","renderAnimateGap"];
export function createStockTeamSeriesClockLease(receipt,clock){
 const source=receipt?.clock,original=clock?.snapshot?.();
 const same=(a,b)=>Boolean(a&&b)&&clockFields.every(key=>a[key]===b[key]);
 if(receipt?.mode!==12||receipt.type!=="team-series-exit"||receipt.battleReady!==false||
    receipt.sourceRound+1!==receipt.round||receipt.round!==source?.round||!same(source,original))return null;
 let consumed=false;
 const read=value=>!consumed&&value===receipt&&same(original,clock.snapshot())?clock:null;
 return f({read,claim(value){const result=read(value);if(result)consumed=true;return result;}});
}
export const ownsStockTeamSwapReceipt=(receipt,resources)=>swapOwners.get(receipt)===resources&&ownsStockTeamReadyReceipt(resources,resources.receipt);
// Only this exact third round has verified the reversal: P1 Naruto retired,
// Lee defeated the retained P2 Ichigo on time, then P2 Naruto entered.
const leeReversals=new WeakSet();
export const ownsStockTeamFinalChad=(swap,resources)=>ownsStockTeamSwapReceipt(swap,resources)&&swap.round===4&&swap.winner===1&&swap.cause==="ko"&&
  swap.activeKeys.join(":")==="p1_lee:p2_chad"&&swap.retiredKeys.join(":")==="p1_naruto:p2_ichigo:p2_naruto"&&
  swap.swaps.length===1&&swap.swaps[0].seat===2&&swap.swaps[0].removed==="naruto"&&swap.swaps[0].added==="chad";
export const ownsStockTeamFinalSasukeEntry=(swap,resources)=>ownsStockTeamSwapReceipt(swap,resources)&&swap.round===4&&swap.winner===1&&swap.cause==="ko"&&
  swap.activeKeys.join(":")==="p1_lee:p2_sasuke"&&swap.retiredKeys.join(":")==="p1_naruto:p2_ichigo:p2_naruto"&&
  swap.swaps.length===1&&swap.swaps[0].seat===2&&swap.swaps[0].removed==="naruto"&&swap.swaps[0].added==="sasuke";
export const ownsStockTeamFinalRenji=(swap,resources)=>ownsStockTeamSwapReceipt(swap,resources)&&swap.round===5&&swap.winner===2&&swap.cause==="time-over"&&
  swap.activeKeys.join(":")==="p1_renji:p2_sasuke"&&swap.retiredKeys.join(":")==="p1_naruto:p2_ichigo:p2_naruto:p1_lee"&&
  swap.swaps.length===1&&swap.swaps[0].seat===1&&swap.swaps[0].removed==="lee"&&swap.swaps[0].added==="renji";
export const ownsStockTeamLeeReversal=(swap,resources)=>leeReversals.has(swap)&&ownsStockTeamSwapReceipt(swap,resources);
const frame=a=>f({id:a.id,hp:a.hp,hpMax:a.hpMax??1000,qi:a.qi??0});
export function createStockTeamBattleWorld(resources,{fightTime=60,life=1,rng=Math.random,getSfxGain,completedSeriesExit=null}={}){
 if(!supportsStockTeamFirstFight(resources)||![30,60,90,-1].includes(fightTime)||!stockLifeRates.includes(life))return null;
 const previous=completedSeriesExit&&exitOwners.get(completedSeriesExit),lease=completedSeriesExit&&completedTeamClocks.get(completedSeriesExit);
 const eligible=()=>Boolean(previous&&previous!==resources&&!ownsStockTeamReadyReceipt(previous,previous.receipt)&&lease?.read(completedSeriesExit));
 if(completedSeriesExit&&!eligible())return null;
 const context={resources,roster:createStockTeamRosterProjection(resources.receipt),rng,cpu:null,playerHooks:null,active:true};
 const members=resources.teams.flat(),identity=new Map(members.map(m=>[m.cacheKey,Symbol(m.cacheKey)])),retired=new Set();
 const konOwner=identity.get(resources.teams[0][0].cacheKey),konOpponent=identity.get(resources.teams[1][0].cacheKey);
 const konPack=resources.assists[0].pack,konRuntime=createLocalStockKonRuntime(konPack.actor,konPack.audio,konPack.effects,
   {power:true,buffPack:konPack.buff,getSfxGain,independent:true,disposePacks:false});
 // The shared low-level pair factory emits its base placeholder roles;
 // actual Mode12 actors always come from the signed ordered team members.
 const createActor=(_baseRole,pos)=>{
   const seat=pos.slot==="p1"?1:2,member=resources.teams[seat-1][context.roster.groups[seat-1].active];
   if(!member||retired.has(member.cacheKey))throw TypeError("Current team actor identity mismatch");
   return {...resetStockFighterLife(stockTeamRukiaBirth(member,pos)??createLocalStockActor(member.id,pos),life),qi:0,fzqi:100,teamActorKey:member.cacheKey,teamActorIdentity:identity.get(member.cacheKey)};
 };
 let battle=createLocalDuel({createActor,mode:12,fightTime,stage:resources.map.stage});
 const memberAt=(seat,roster=context.roster)=>resources.teams[seat-1][roster.groups[seat-1].active];
 let pursuit=createStockTeamCpuPursuit(battle.p2);
 if(kind(memberAt(1))){
   context.playerHooks=createStockTeamPlayerCandidate({resources,member:memberAt(1),opponent:memberAt(2),
     p1Identity:battle.p1.teamActorIdentity,p2Identity:battle.p2.teamActorIdentity,rng,pursuit});
   if(!context.playerHooks){konRuntime.destroy();return null;}
 }
 const rukiaLane=createTeamRukiaLane(resources,memberAt(1),memberAt(2),pairHooks,battle),rukiaCpu=createStockTeamRukiaCpu(resources,memberAt(2),{rng,pursuit});
 if((ownsStockTeamRukia(memberAt(1))||ownsStockTeamRukia(memberAt(2)))&&(!rukiaLane||!rukiaCpu)){konRuntime.destroy();return null;}
 context.cpu=context.playerHooks?.cpu??rukiaCpu??createStockTeamCandidateCpu(kind(memberAt(2)),{rng,pursuit})??createStockTeamBasePairCpu(resources,memberAt(2),{rng,pursuit})??createStockCpuLiveNeutral({rng});
 const seal=(state,phase,receipt=null,swap=null,seriesExit=null)=>{const s=f({battle:state,phase,roster:context.roster,receipt,swap,seriesExit,battleReady:phase==="active",mode:12});owned.set(s,context);return s;};
 let snapshot=seal(battle,"intro"),pending=null,closed=false,retainedKonBuff=false,settlementArrow=null,clockHandoff=null;
 function live(){return !closed&&ownsStockTeamReadyReceipt(resources,resources.receipt);}
 const canUseKon=()=>live()&&battle.p1.id==="ichigo"&&battle.p1.teamActorIdentity===konOwner&&battle.p2.id==="naruto"&&battle.p2.teamActorIdentity===konOpponent;
 const kon=f({available:canUseKon,unlock:konRuntime.unlock,read:()=>canUseKon()?konRuntime.witness():null,
   beginKoTail(receipt,state,animation){
     if(!pending||receipt!==pending||receipt.cause!=="ko"||!ownsStockTeamCombatOutcome(receipt,battle)||!canUseKon()||
        konRuntime.witness().frame===null||
        state.p1.teamActorIdentity!==konOwner||state.p2.teamActorIdentity!==konOpponent)return null;
     const paused=konRuntime.beforeWorld({animation},state);
     return {paused,finish(next,worldRan,actorAnimation){
       if(receipt!==pending||!canUseKon())return null;
       if(!paused&&worldRan)konRuntime.advanceKoActor(next,actorAnimation);
       return konRuntime.witness();
     }};
   },
   retainedBuff:()=>live()&&retainedKonBuff?konRuntime.witness().buff:null,
   draw:g=>{if(canUseKon()||live()&&retainedKonBuff&&battle.p1.teamActorIdentity===konOwner)konRuntime.draw(g);},mapVisible:()=>!canUseKon()||konRuntime.mapVisible()});

 // Only the ordered ordinary #642 / #387 first-pair receipt may settle its
 // already detached #72 shots. Unsupported active actions and new births
 // remain outside this result slice.
 function arrowTailOwner(state){
   const target=memberAt(1),owner=memberAt(2),entry=kind(owner),[a,b]=[state.p1,state.p2];
   if(state.mode!==12||state.stage!==resources.map.stage||context.roster.groups.some(g=>g.active!==0)||
      resources.teams[1][1]?.id!=="sasuke"||!isTrainingCandidateEntry(kind(resources.teams[1][1]))||
      target.id!=="ichigo"||owner.id!=="uryuu"||
      !isOriginalUryuuArrowCombat(entry?.arrowCombat)||!isVerifiedOriginalFirstJPack(target.pack.basic)||
      a.id!==target.id||b.id!==owner.id||a.teamActorKey!==target.cacheKey||b.teamActorKey!==owner.cacheKey||
      a.teamActorIdentity!==identity.get(target.cacheKey)||b.teamActorIdentity!==identity.get(owner.cacheKey)||
      ![a,b].every(x=>x.alive&&x.grounded&&!x.inAir&&x.y===resources.map.stage.playerBottom)||
      !(a.hp>b.hp&&b.hp>0)||a.active!=="move"&&a.active!=="hurt"||
      !["move","candidate-j","candidate-hurt"].includes(b.active)||
      b.active==="candidate-j"&&(b.actionLabel!=="砍1"||b.frame<149||b.frame>166)||
      !(b.uryuuArrows??[]).every(x=>x.kind==null&&isOwnedUryuuFirstArrow(entry.arrowCombat.arrow,x)))return null;
   return entry;
 }
 const timeoutArrowStep=(entry,pair,c)=>advanceUryuuTrainingArrows(entry,pair,c,{
   sourceOwner:null,teamBoundary:true,settlementLocked:true,body:localStockWorldBody});
 function advanceSettlement(receipt){
   if(!live()||!pending||receipt!==pending||receipt!==settlementArrow?.receipt||
      !ownsStockTeamCombatOutcome(receipt,battle)||!ownsBattleTimeout(battle.clock,receipt.source)||
      arrowTailOwner(battle)!==settlementArrow.entry)return null;
   const hooks=createTrainingCandidateHooks(settlementArrow.entry,{teamResources:resources,teamMember:memberAt(2)});
   if(!hooks)return null;
   battle=stepLocalDuel(battle,[{},{}],{continueOrdinaryTimeout:true,stepActor:hooks.stepActor,pushBodies:hooks.pushBodies,
     resolveContacts:hooks.resolveContacts,trackQi:true,stepTimeoutProjectiles:(pair,c)=>timeoutArrowStep(settlementArrow.entry,pair,c)});
   outcomeOwners.set(pending,battle);
   return snapshot=seal(battle,"settlement",pending);
 }
 function beginSeries(){
   if(!live())return null;
   if(!completedSeriesExit)return snapshot;
   if(clockHandoff||snapshot.phase!=="intro"||battle.tick!==0||battle.outerTick!==0||!eligible())return null;
   const clock=lease.claim(completedSeriesExit);if(!clock)return null;
   const before=f(clock.snapshot());clock.reset({fightTime});
   battle={...battle,clock};clockHandoff=f({before,after:f(clock.snapshot()),sameClock:battle.clock===clock});
   return snapshot=seal(battle,"intro");
 }
 function sample(keys,{starting=false,animation=false}={}){
   if(!live()||completedSeriesExit&&!clockHandoff||pending||!["intro","active"].includes(snapshot.phase))return snapshot;
   const before=battle,playerCandidate=kind(memberAt(1)),entry=kind(memberAt(2)),second=Boolean(entry),mirror=isStockTeamExtraBasePair(before.p1.id,before.p2.id);
   const candidate=second?createTrainingCandidateHooks(entry,{teamResources:resources,teamMember:memberAt(2)}):null,
     hooks=context.playerHooks??(ownsStockTeamRukia(memberAt(1))||ownsStockTeamRukia(memberAt(2))?rukiaLane:null)??candidate,mirrorContacts=mirror?createStockTeamBasePairContacts(resources,memberAt(1),memberAt(2),before.p1.teamActorIdentity,before.p2.teamActorIdentity):null;
   // A freshly inherited >=100 Qi requires source-super decisions not yet
   // admitted for this candidate. Preserve that true boundary, not a fake AI.
   const highUnsupported=(before.p2.qi??0)>=100&&!context.playerHooks?.highQi?.(before.p2);
   if(!starting&&((ownsStockTeamRukia(memberAt(1))||ownsStockTeamRukia(memberAt(2)))&&(before.p2.qi??0)>=100||mirror&&(!mirrorContacts||(before.p2.qi??0)>=100)||playerCandidate&&(!context.playerHooks||highUnsupported)||second&&(!supportsStockTeamCandidateCpu(entry)||highUnsupported)))
     return snapshot=seal(battle,"next-member-boundary",null,snapshot.swap);
   // A surviving fighter keeps its own power, not the old assist actor. The
   // verified successor intro outlasts that tail; do not silently ignore a
   // still-live attack multiplier if a shorter, unverified intro is added.
   if(!starting&&retainedKonBuff&&!konRuntime.witness().buff.finished)return snapshot=seal(battle,"assist-settlement-boundary");
   const castOnly=context.playerHooks?.cutIn?.(before,animation);
   if(castOnly){battle=castOnly;return snapshot=seal(battle,"active",null,snapshot.swap);}
   const cpu=context.cpu.next({enabled:!starting,round:before.clock.snapshot().round}),konAvailable=canUseKon();
   const pauseWorld=konAvailable&&konRuntime.beforeWorld({animation},before);
   const arrowEntry=!starting&&before.p2.uryuuArrows?.length?arrowTailOwner(before):null;
   battle=stepLocalDuel(battle,[keys??{},cpu],{starting,pauseWorld,beforeContacts:konAvailable?(p,c)=>konRuntime.beforeContacts(p,c,keys??{},before.p1):null,stepActor:hooks?.stepActor??(mirror?mirrorSteps:pairHooks),
     pushBodies:hooks?.pushBodies??pushLocalStockBodies,
     resolveContacts:hooks?.resolveContacts??mirrorContacts?.resolve??((a,b,c)=>resolveLocalStockContacts(a,b,{...c,teamResources:resources})),
     ...(arrowEntry?{continueOrdinaryTimeout:()=>true,stepTimeoutProjectiles:(pair,c)=>timeoutArrowStep(arrowEntry,pair,c)}:{}),
     trackQi:true,allowOrdinaryGroundKo:(!mirror||before.p1.id==="naruto"&&before.p2.id==="ichigo")&&(!second||["chad","sasuke"].includes(entry?.id))});
   if(retainedKonBuff&&battle.p1.teamActorIdentity===konOwner)retainedKonBuff=konRuntime.advanceRetainedBuff(battle,animation,battle.tick>before.tick);
   if(konAvailable){
     battle=konRuntime.afterWorld(before,battle,keys??{},!starting,cpu);
     const fzqi=konRuntime.witness().fzqi;
     if(battle.p1.fzqi!==fzqi)battle={...battle,p1:{...battle.p1,fzqi}};
   }else if(battle.tick>before.tick&&battle.animation){
     for(const slot of ["p1","p2"])if((battle[slot].fzqi??100)<100)battle={...battle,[slot]:{...battle[slot],fzqi:Math.min(100,battle[slot].fzqi+.2)}};
   }
   if(battle.phase==="ko-result"&&ownsStockTeamNormalJKo(battle.ko,resources)){
     const d=battle.ko,won="p"+d.result.winner,lost="p"+d.result.loser;
     battle={...battle,[won]:{...battle[won],qi:d.winnerQiAfter},[lost]:{...battle[lost],qi:d.loserQiAfter}};
   }
   context.cpu.afterWorld(battle,before,!starting);
   if(rukiaLane?.lethalBoundary()||context.playerHooks?.lethalBoundary()||candidate?.lethalBoundary?.()||mirrorContacts?.lethalBoundary())return snapshot=seal(battle,"player-lethal-boundary",null,snapshot.swap);
   if(battle.phase==="time-over"||battle.phase==="ko-result"){
     const clock=battle.clock.snapshot(),isTimeout=battle.phase==="time-over",actual=battle.result??battle.ko?.result;
     const winner=isTimeout?actual?.outcome?.winner:actual?.winner;
     if((isTimeout&&!ownsBattleTimeout(battle.clock,battle.result))||(!isTimeout&&!ownsStockTeamNormalJKo(battle.ko,resources))||
        !actual||(winner!==null&&![1,2].includes(winner))||starting){
       return snapshot=seal(battle,"unverified-combat-boundary");
     }
     // FighterEventCtrl.onDie captures the defeated actor before beHit pays
     // its Qi; the surviving actor itself keeps the subsequent hit() award.
     const actors=arrowEntry&&isTimeout&&battle.ordinaryTimeoutWorld?[before.p1,before.p2]:[battle.p1,battle.p2],captured=!isTimeout&&Number.isFinite(battle.ko.loserQiAtDie);
     const raw=f({cause:isTimeout?"time-over":"ko",winner,frames:f(actors.map((a,i)=>
       frame(captured&&battle.ko.result.loser===i+1?{...a,qi:battle.ko.loserQiAtDie}:a))),
       gameTime:clock.gameTime,gameTimeMax:clock.gameTimeMax});
     const projection=projectStockTeamRoundTransition(context.roster,raw);
     if(!projection)return snapshot=seal(battle,"unverified-combat-boundary");
     pending=f({mode:12,cause:raw.cause,winner,raw,round:clock.round,clock:clock.displayTime,
       activeKeys:f([memberAt(1).cacheKey,memberAt(2).cacheKey]),openingSwap:snapshot.swap,source: isTimeout?battle.result:battle.ko,projection});
     outcomeOwners.set(pending,battle);
     if(arrowEntry&&isTimeout&&battle.ordinaryTimeoutWorld)settlementArrow={entry:arrowEntry,receipt:pending};
     return snapshot=seal(battle,"settlement",pending);
   }
   return snapshot=seal(battle,starting?"intro":"active",null,snapshot.swap);
 }
 function applySettlement(receipt,{presentationComplete=false}={}){
   if(!live()||!pending||receipt!==pending||!ownsStockTeamCombatOutcome(receipt,battle)||presentationComplete!==true)return null;
   const openingSwap=pending.openingSwap,projection=pending.projection,oldRoster=context.roster,nextRoster=projection.result,old=battle;
   const targets=[memberAt(1,nextRoster),memberAt(2,nextRoster)];
   const swaps=projection.swaps.map(change=>f({...change,removedId:change.removed,addedId:change.added}));
   const baseSwap={mode:12,sourceRound:pending.round,round:pending.round+1,cause:pending.cause,winner:pending.winner,
      swaps:f(swaps),healing:projection.healing,continuation:projection.continuation,
      active:f(targets.map(member=>member.id)),battleReady:false,actualSwap:false};
   pending=null;settlementArrow=null;
   if(projection.result.finished){
      context.roster=nextRoster;old.clock.nextRound();
      const final=f({mode:12,type:"team-series-exit",sourceRound:baseSwap.sourceRound,round:old.clock.snapshot().round,
       winnerTeam:nextRoster.winnerTeam,wins:nextRoster.wins,retiredKeys:f([...retired]),
       finalActive:f([old.p1.teamActorKey,old.p2.teamActorKey]),clock:f(old.clock.snapshot()),battleReady:false});
      exitOwners.set(final,resources);completedTeamClocks.set(final,createStockTeamSeriesClockLease(final,old.clock));
      return snapshot=seal(old,"return-select",null,null,final);
   }
   // Source Kon only admitted for the original first actor pair. A live
   // summon/buff may still animate during settlement; do not silently carry or
   // drop it into unverified candidate combat.
   // A live detached arrow has separate ownership; its cross-round source lifetime is not yet signed.
   if(old.p2.id==="uryuu"&&old.p2.uryuuArrows?.length||old.p1.renjiDownUShots?.length)return snapshot=seal(old,"projectile-settlement-boundary",null,f(baseSwap));
   let keptKonFz=null;
   if(canUseKon()){
     const assist=konRuntime.witness();
     const liveBuff=assist.buff&&!assist.buff.finished;
     if(assist.visible||liveBuff&&baseSwap.cause!=="ko")return snapshot=seal(old,"assist-settlement-boundary",null,f(baseSwap));
     keptKonFz=assist.fzqi;
   }
   // Keep the old signed battle and cache membership visible if its actual next
   // actor cannot be built. The source rule alone must not claim a media swap.
   const playerSwap=targets[1].id==="naruto"&&["chad","renji"].includes(targets[0].id)&&isTrainingCandidateEntry(kind(targets[0]));
   const dualDraw=baseSwap.winner===null&&swaps.length===2&&targets[0].id==="chad"&&targets[1].id==="sasuke"&&targets.every(m=>isTrainingCandidateEntry(kind(m)));
   const leeWin=(baseSwap.cause==="time-over"||baseSwap.cause==="ko"&&old.ko?.teamWinnerEntry===kind(memberAt(1,oldRoster)))&&baseSwap.winner===1&&swaps.length===1&&swaps[0].seat===2&&old.p1.id==="lee"&&(old.p2.id==="naruto"||old.p2.id==="ichigo"&&targets[1].id==="sasuke"&&baseSwap.cause==="time-over")&&targets[0].id==="lee"&&isTrainingCandidateEntry(kind(targets[0]))&&(targets[1].id==="sasuke"&&isTrainingCandidateEntry(kind(targets[1]))||baseSwap.cause==="ko"&&targets[1].id==="ichigo"&&isVerifiedOriginalFirstJPack(targets[1].pack.basic));
   const leeReversal=baseSwap.round===3&&retired.has("p1_naruto")&&baseSwap.cause==="time-over"&&baseSwap.winner===1&&
      swaps.length===1&&swaps[0].seat===2&&old.p1.id==="lee"&&old.p2.id==="ichigo"&&targets[0].id==="lee"&&
      isTrainingCandidateEntry(kind(targets[0]))&&targets[1].id==="naruto"&&isVerifiedOriginalFirstJPack(targets[1].pack.basic);
   const finalChad=baseSwap.round===4&&retired.has("p1_naruto")&&retired.has("p2_ichigo")&&baseSwap.cause==="ko"&&baseSwap.winner===1&&
     old.ko?.teamWinnerEntry===kind(memberAt(1,oldRoster))&&swaps.length===1&&swaps[0].seat===2&&
     old.p1.id==="lee"&&old.p2.id==="naruto"&&targets[0].id==="lee"&&targets[1].id==="chad"&&isTrainingCandidateEntry(kind(targets[1]));
   const finalRenji=ownsStockTeamFinalSasukeEntry(openingSwap,resources)&&baseSwap.round===5&&baseSwap.cause==="time-over"&&baseSwap.winner===2&&
     swaps.length===1&&swaps[0].seat===1&&old.p1.id==="lee"&&old.p2.id==="sasuke"&&
     targets[0].id==="renji"&&targets[1].id==="sasuke"&&targets.every(m=>isTrainingCandidateEntry(kind(m)));
   const baseRelay=baseSwap.cause==="ko"&&baseSwap.winner===1&&old.ko?.teamBaseWinner==="naruto"&&old.p2.id==="ichigo"&&
     swaps.length===1&&swaps[0].seat===2&&targets.every(m=>m.id==="naruto"&&isVerifiedOriginalFirstJPack(m.pack.basic))&&targets[0].pack!==targets[1].pack;
   const leafRecovery=baseSwap.cause==="ko"&&baseSwap.winner===2&&old.ko?.teamBaseWinner==="ichigo"&&old.p1.id==="naruto"&&
     swaps.length===1&&swaps[0].seat===1&&targets[0].id==="lee"&&isTrainingCandidateEntry(kind(targets[0]))&&targets[1].id==="ichigo"&&isVerifiedOriginalFirstJPack(targets[1].pack.basic);
   if(!playerSwap&&!dualDraw&&!leeWin&&!leeReversal&&!finalChad&&!finalRenji&&!baseRelay&&!leafRecovery&&(targets[0].id!=="ichigo"||!isTrainingCandidateEntry(kind(targets[1])))){
      return snapshot=seal(old,"unsupported-next-actor-boundary",null,f(baseSwap));
   }
   context.roster=nextRoster;
   const p1=old.p1,p2=old.p2;
   for(const change of swaps)retired.add(change.removedCacheKey);
   const newRosterActor=(ignored,pos)=>{
     const seat=pos.slot==="p1"?1:2,member=memberAt(seat),prev=seat===1?p1:p2;
     const base=createActor(member.id,pos),change=swaps.find(s=>s.seat===seat);
     if(change)return {...base,qi:change.inheritedQi??base.qi};
     const hp=seat===baseSwap.winner?projection.healing?.nextClampedHP??base.hp:base.hp;
     return {...base,hp,qi:prev.qi??0,fzqi:(seat===1?keptKonFz:null)??prev.fzqi??100,energy:prev.energy??base.energy};
   };
   const fresh=createLocalDuel({createActor:newRosterActor,mode:12,fightTime,stage:resources.map.stage});
   const nextBattle={...fresh,clock:old.clock,tick:old.tick,outerTick:old.outerTick};
   const retained=[old.p1,old.p2].filter((a,i)=>!swaps.some(s=>s.seat===i+1));
   const retainedIdentity=retained.every(a=>[nextBattle.p1,nextBattle.p2].some(b=>b.teamActorIdentity===a.teamActorIdentity));
   const actualSwap=swaps.every(s=>retired.has(s.removedCacheKey)&&[nextBattle.p1,nextBattle.p2][s.seat-1].teamActorKey===s.addedCacheKey&&
      [nextBattle.p1,nextBattle.p2][s.seat-1].teamActorIdentity!==[old.p1,old.p2][s.seat-1].teamActorIdentity);
   if(!retainedIdentity||!actualSwap){context.roster=oldRoster;for(const change of swaps)retired.delete(change.removedCacheKey);return snapshot=seal(old,"unverified-swap-boundary",null,f(baseSwap));}
   if(keptKonFz!==null){
     const keepsOwner=nextBattle.p1.teamActorIdentity===konOwner;
     retainedKonBuff=Boolean(keepsOwner&&konRuntime.witness().buff&&!konRuntime.witness().buff.finished);
     konRuntime.clearActor({releaseOwner:!keepsOwner,retireAudio:true});
   }
   old.clock.nextRound();battle=nextBattle;
   const swap=f({...baseSwap,actualSwap:true,retainedIdentity,retiredKeys:f([...retired]),activeKeys:f([battle.p1.teamActorKey,battle.p2.teamActorKey])});
   swapOwners.set(swap,resources);if(leeReversal)leeReversals.add(swap);
   pursuit=createStockTeamCpuPursuit(battle.p2,pursuit);
   context.playerHooks=playerSwap||dualDraw||leeWin||leeReversal||finalChad||finalRenji||leafRecovery?createStockTeamPlayerCandidate({resources,member:memberAt(1),opponent:memberAt(2),p1Identity:battle.p1.teamActorIdentity,p2Identity:battle.p2.teamActorIdentity,rng,pursuit}):null;
   context.cpu=context.playerHooks?.cpu??createStockTeamCandidateCpu(kind(memberAt(2)),{rng,pursuit})??createStockTeamBasePairCpu(resources,memberAt(2),{rng,pursuit})??createStockCpuLiveNeutral({rng});
   return snapshot=seal(battle,"intro",null,swap);
 }
 return f({snapshot:()=>snapshot,beginSeries,clockHandoff:()=>clockHandoff,sample,advanceSettlement,applySettlement,resetPauseInput(){if(live())context.cpu.next({enabled:false,round:battle.clock.snapshot().round});},dispose(){if(closed)return;closed=true;context.active=false;konRuntime.destroy();if(pending)outcomeOwners.delete(pending);},
   advanceKoWinner(a,b,options){
    if(!pending||pending.source!==battle.ko||!ownsStockTeamCombatOutcome(pending,battle)||
       !(battle.ko.teamBaseWinner||battle.ko.teamWinnerEntry&&battle.ko.teamWinnerEntry===kind(memberAt(1)))||
       a.teamActorIdentity!==battle["p"+pending.winner].teamActorIdentity||b.teamActorIdentity!==battle["p"+(3-pending.winner)].teamActorIdentity)return null;
    const advance=battle.ko.teamBaseWinner?mirrorSteps:context.playerHooks.stepActor;
    const out=advance(a,b,{}, {...options,stage:battle.stage,mode:12,actionEnabled:false});
    return {...out,renderX:out.x,renderY:out.y};
   },kon,playerCandidateReady:()=>Boolean(context.playerHooks),playerCandidateHighQi:()=>Boolean(context.playerHooks?.highQi?.(battle.p2)),cpuEvidence:()=>context.cpu.read(),resources,ownsSnapshot:s=>owned.get(s)===context});
}
