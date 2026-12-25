// Mode12 original team duel. Reuses only the low-level two-actor world/contact
// source kernels; no training world, single-mode series or two-win result.
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {createStockTeamRosterProjection,projectStockTeamRoundTransition} from "./stock-team-round-rules.mjs";
import {createLocalDuel,stepLocalDuel} from "./local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "./local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "./local-duel-contact.mjs";
import * as narutoJ from "./stock-naruto-j.mjs";
import {ownsBattleTimeout} from "./battle-clock.mjs";
import {ownsStockTeamNormalJKo} from "./stock-normal-j-ko.mjs";
import {stockLifeRates,resetStockFighterLife} from "./stock-fighter-life.mjs";
import {createStockCpuLiveNeutral} from "./stock-cpu-live-neutral.mjs";
import {createStockTeamPlayerCandidate} from "./stock-team-player-candidate.mjs";
import {createStockTeamCandidateCpu,supportsStockTeamCandidateCpu} from "./stock-team-candidate-neutral.mjs";
import {isTrainingCandidateEntry,createTrainingCandidateHooks} from "./stock-training-candidate-lane.mjs";
const f=Object.freeze,owned=new WeakMap(),outcomeOwners=new WeakMap(),swapOwners=new WeakMap(),exitOwners=new WeakMap();
const caps=f({p1:f(["walk","jump","ground-j1","ground-j2"]),p2:f(["walk","jump","ground-j1","guard"])});
const pairHooks=makeLocalStockStep({narutoJ,capabilities:caps});
const kind=member=>member.pack.candidate??member.pack.stageTwo;
export function supportsStockTeamFirstFight(resources){
 return ownsStockTeamReadyReceipt(resources,resources?.receipt)&&resources.map.scene==="xianshi"&&
   resources.teams[0][0].id==="ichigo"&&resources.teams[1][0].id==="naruto"&&
   isTrainingCandidateEntry(kind(resources.teams[1][1]))&&resources.assists[0].id==="kon"&&resources.assists[1].id==="garra";
}
export const ownsStockTeamCombatOutcome=(receipt,battle)=>outcomeOwners.get(receipt)===battle;
export const ownsStockTeamSeriesExit=(receipt,resources)=>exitOwners.get(receipt)===resources&&ownsStockTeamReadyReceipt(resources,resources.receipt);
export const ownsStockTeamSwapReceipt=(receipt,resources)=>swapOwners.get(receipt)===resources&&ownsStockTeamReadyReceipt(resources,resources.receipt);
const frame=a=>f({id:a.id,hp:a.hp,hpMax:a.hpMax??1000,qi:a.qi??0});
export function createStockTeamBattleWorld(resources,{fightTime=60,life=1,rng=Math.random}={}){
 if(!supportsStockTeamFirstFight(resources)||![30,60,90,-1].includes(fightTime)||!stockLifeRates.includes(life))return null;
 const context={resources,roster:createStockTeamRosterProjection(resources.receipt),rng,cpu:createStockCpuLiveNeutral({rng}),playerHooks:null,active:true};
 const members=resources.teams.flat(),identity=new Map(members.map(m=>[m.cacheKey,Symbol(m.cacheKey)])),retired=new Set();
 const createActor=(id,pos)=>{
   const seat=pos.slot==="p1"?1:2,member=resources.teams[seat-1][context.roster.groups[seat-1].active];
   if(member.id!==id||retired.has(member.cacheKey))throw TypeError("Current team actor identity mismatch");
   return {...resetStockFighterLife(createLocalStockActor(id,pos),life),qi:0,fzqi:100,teamActorKey:member.cacheKey,teamActorIdentity:identity.get(member.cacheKey)};
 };
 let battle=createLocalDuel({createActor,mode:12,fightTime,stage:resources.map.stage});
 const memberAt=(seat,roster=context.roster)=>resources.teams[seat-1][roster.groups[seat-1].active];
 const seal=(state,phase,receipt=null,swap=null,seriesExit=null)=>{const s=f({battle:state,phase,roster:context.roster,receipt,swap,seriesExit,battleReady:phase==="active",mode:12});owned.set(s,context);return s;};
 let snapshot=seal(battle,"intro"),pending=null,closed=false;
 function live(){return !closed&&ownsStockTeamReadyReceipt(resources,resources.receipt);}
 function sample(keys,{starting=false}={}){
   if(!live()||pending||!["intro","active"].includes(snapshot.phase))return snapshot;
   const before=battle,playerCandidate=kind(memberAt(1)),entry=kind(memberAt(2)),second=Boolean(entry);
   const candidate=second?createTrainingCandidateHooks(entry,{teamResources:resources,teamMember:memberAt(2)}):null,
     hooks=context.playerHooks??candidate;
   // A freshly inherited >=100 Qi requires source-super decisions not yet
   // admitted for this candidate. Preserve that true boundary, not a fake AI.
   if(!starting&&(playerCandidate&&(!context.playerHooks||(before.p2.qi??0)>=100)||second&&(!supportsStockTeamCandidateCpu(entry)||(before.p2.qi??0)>=100)))
     return snapshot=seal(battle,"next-member-boundary",null,snapshot.swap);
   const cpu=context.cpu.next({enabled:!starting,round:before.clock.snapshot().round});
   battle=stepLocalDuel(battle,[keys??{},cpu],{starting,stepActor:hooks?.stepActor??pairHooks,
     pushBodies:hooks?.pushBodies??pushLocalStockBodies,
     resolveContacts:hooks?.resolveContacts??((a,b,c)=>resolveLocalStockContacts(a,b,{...c,teamResources:resources})),
     trackQi:true,allowOrdinaryGroundKo:!second||["chad","sasuke"].includes(entry?.id)});
   context.cpu.afterWorld(battle,before,!starting);
   if(context.playerHooks?.lethalBoundary())return snapshot=seal(battle,"player-lethal-boundary",null,snapshot.swap);
   if(battle.phase==="time-over"||battle.phase==="ko-result"){
     const clock=battle.clock.snapshot(),isTimeout=battle.phase==="time-over",actual=battle.result??battle.ko?.result;
     const winner=isTimeout?actual?.outcome?.winner:actual?.winner;
     if((isTimeout&&!ownsBattleTimeout(battle.clock,battle.result))||(!isTimeout&&!ownsStockTeamNormalJKo(battle.ko,resources))||
        !actual||(winner!==null&&![1,2].includes(winner))||starting){
       return snapshot=seal(battle,"unverified-combat-boundary");
     }
     const raw=f({cause:isTimeout?"time-over":"ko",winner,frames:f([frame(battle.p1),frame(battle.p2)]),
       gameTime:clock.gameTime,gameTimeMax:clock.gameTimeMax});
     const projection=projectStockTeamRoundTransition(context.roster,raw);
     if(!projection)return snapshot=seal(battle,"unverified-combat-boundary");
     pending=f({mode:12,cause:raw.cause,winner,raw,round:clock.round,clock:clock.displayTime,
       activeKeys:f([memberAt(1).cacheKey,memberAt(2).cacheKey]),source: isTimeout?battle.result:battle.ko,projection});
     outcomeOwners.set(pending,battle);return snapshot=seal(battle,"settlement",pending);
   }
   return snapshot=seal(battle,starting?"intro":"active",null,snapshot.swap);
 }
 function applySettlement(receipt,{presentationComplete=false}={}){
   if(!live()||!pending||receipt!==pending||!ownsStockTeamCombatOutcome(receipt,battle)||presentationComplete!==true)return null;
   const projection=pending.projection,oldRoster=context.roster,nextRoster=projection.result,old=battle;
   const targets=[memberAt(1,nextRoster),memberAt(2,nextRoster)];
   const swaps=projection.swaps.map(change=>f({...change,removedId:change.removed,addedId:change.added}));
   const baseSwap={mode:12,sourceRound:pending.round,round:pending.round+1,cause:pending.cause,winner:pending.winner,
      swaps:f(swaps),healing:projection.healing,continuation:projection.continuation,
      active:f(targets.map(member=>member.id)),battleReady:false,actualSwap:false};
   pending=null;
   if(projection.result.finished){
      context.roster=nextRoster;old.clock.nextRound();
      const final=f({mode:12,type:"team-series-exit",sourceRound:baseSwap.sourceRound,round:old.clock.snapshot().round,
       winnerTeam:nextRoster.winnerTeam,wins:nextRoster.wins,retiredKeys:f([...retired]),
       finalActive:f([old.p1.teamActorKey,old.p2.teamActorKey]),clock:f(old.clock.snapshot()),battleReady:false});
      exitOwners.set(final,resources);
      return snapshot=seal(old,"return-select",null,null,final);
   }
   // Keep the old signed battle and cache membership visible if its actual next
   // actor cannot be built. The source rule alone must not claim a media swap.
   const playerSwap=targets[1].id==="naruto"&&["chad","renji"].includes(targets[0].id)&&isTrainingCandidateEntry(kind(targets[0]));
   const dualDraw=baseSwap.winner===null&&swaps.length===2&&targets[0].id==="chad"&&targets[1].id==="sasuke"&&targets.every(m=>isTrainingCandidateEntry(kind(m)));
   if(!playerSwap&&!dualDraw&&(targets[0].id!=="ichigo"||!isTrainingCandidateEntry(kind(targets[1])))){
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
     return {...base,hp,qi:prev.qi??0,fzqi:prev.fzqi??100,energy:prev.energy??base.energy};
   };
   const fresh=createLocalDuel({createActor:newRosterActor,mode:12,fightTime,stage:resources.map.stage});
   const nextBattle={...fresh,clock:old.clock,tick:old.tick,outerTick:old.outerTick};
   const retained=[old.p1,old.p2].filter((a,i)=>!swaps.some(s=>s.seat===i+1));
   const retainedIdentity=retained.every(a=>[nextBattle.p1,nextBattle.p2].some(b=>b.teamActorIdentity===a.teamActorIdentity));
   const actualSwap=swaps.every(s=>retired.has(s.removedCacheKey)&&[nextBattle.p1,nextBattle.p2][s.seat-1].teamActorKey===s.addedCacheKey&&
      [nextBattle.p1,nextBattle.p2][s.seat-1].teamActorIdentity!==[old.p1,old.p2][s.seat-1].teamActorIdentity);
   if(!retainedIdentity||!actualSwap){context.roster=oldRoster;for(const change of swaps)retired.delete(change.removedCacheKey);return snapshot=seal(old,"unverified-swap-boundary",null,f(baseSwap));}
   old.clock.nextRound();battle=nextBattle;
   const swap=f({...baseSwap,actualSwap:true,retainedIdentity,retiredKeys:f([...retired]),activeKeys:f([battle.p1.teamActorKey,battle.p2.teamActorKey])});
   swapOwners.set(swap,resources);
   context.playerHooks=playerSwap?createStockTeamPlayerCandidate({resources,member:memberAt(1),opponent:memberAt(2),p1Identity:battle.p1.teamActorIdentity,p2Identity:battle.p2.teamActorIdentity,rng}):null;
   context.cpu=context.playerHooks?.cpu??createStockTeamCandidateCpu(kind(memberAt(2)),{rng})??createStockCpuLiveNeutral({rng});
   return snapshot=seal(battle,"intro",null,swap);
 }
 return f({snapshot:()=>snapshot,sample,applySettlement,dispose(){closed=true;context.active=false;if(pending)outcomeOwners.delete(pending);},
   playerCandidateReady:()=>Boolean(context.playerHooks),cpuEvidence:()=>context.cpu.read(),resources,ownsSnapshot:s=>owned.get(s)===context});
}
