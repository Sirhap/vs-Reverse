import {openArcadeSasukeDownJ,ownsArcadeSasukeDownJ} from "./stock-arcade-sasuke-down-j.mjs";
import {releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {createArcadeSakuraBisha,ownsArcadeSakuraBisha,ownsArcadeSakuraBishaVictim,stepArcadeSakuraBishaVictim,ownsArcadeSakuraBishaFatal} from "./stock-arcade-sakura-bisha-host.mjs";
import {createArcadeSasukeBisha,ownsArcadeSasukeBisha,ownsArcadeSasukeBishaFatal,ownsArcadeSasukeBishaVictim,stepArcadeSasukeBishaVictim} from "./stock-arcade-sasuke-bisha-host.mjs";
import {createSasukeShockMedia} from "./stock-sasuke-xz-air-j-media.mjs";
import {beginArcadeSasukeDownJFly,beginArcadeSasukeUpJFly,ownsArcadeSasukeUpJFly,stepArcadeSasukeUpJFly} from "./stock-arcade-sasuke-up-j-fly.mjs";
import {openArcadeSasukeZhao1,ownsArcadeSasukeZhao1,openArcadeSasukeZhao3,ownsArcadeSasukeZhao3,resumeArcadeSasukeZhao1Fall,beginArcadeSasukeZhao1Fly,beginArcadeSasukeZhao3Fly,ownsArcadeSasukeZhao1Fly,stepArcadeSasukeZhao1Fly,releaseArcadeSasukeZhao1Fly} from "./stock-arcade-sasuke-zhao1.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {advanceSakuraZhao1Shot} from "./stock-sakura-zhao1.mjs";
import {ownsArcadeIchigoAirU,stepArcadeIchigoAirU,ownsArcadeIchigoAirUHurt} from "./stock-arcade-ichigo-air-u.mjs";
import {createArcadeIchigoGroundBisha,ownsArcadeIchigoGroundBisha,ownsArcadeIchigoBishaHurt} from "./stock-arcade-ichigo-ground-bisha.mjs";
import {isOriginalIchigoDownJ} from "./original-stock-ichigo-down-j.mjs";
import {beginArcadeIchigoUpJHurt,ownsArcadeIchigoUpJHurt} from "./stock-arcade-ichigo-up-j.mjs";
import {isOriginalIchigoUpJCombat} from "./stock-ichigo-up-j-media.mjs";
import {createArcadeVillageKon,ownsArcadeVillageKonBuff} from "./stock-arcade-one-tail-kon.mjs";
import {addStockSingleArcadeHitScore} from "./stock-single-arcade-score.mjs";
import {stepStockSakuraOrdinaryHurt} from "./stock-arcade-sakura-ordinary-hurt.mjs";
import {ownsArcadeIchigoAirJ,stepArcadeIchigoAirJ,readArcadeIchigoAirJOverlap,ownsArcadeIchigoAirJHurt,beginArcadeIchigoAirJGroundHurt} from "./stock-arcade-ichigo-air-j.mjs";
import {createArcadeIchigoFloorDash} from "./stock-arcade-ichigo-floor-dash.mjs";
import {ownsArcadeIchigoFloorDash,ownsArcadeIchigoAirDash,isArcadeIchigoDashBrake} from "./stock-ground-dash.mjs";
import {beginArcadeIchigoJ3Lift,ownsArcadeIchigoJ3Lift} from "./stock-arcade-ichigo-j3.mjs";
import {isOriginalIchigoThirdJ} from "./original-stock-ichigo-third-j.mjs";
import {stockHitEffectFreezeFrames,stockContactEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
import {resolveArcadeSakuraJ1Trade} from "./stock-arcade-sakura-j1-trade.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
// Source-grounded playable prefix. Local P1 only; signed first-stage P2 uses the mission's difficulty.
// An unimplemented *selected* action stops that encounter, never picks another opponent or retries RNG.
import {advanceArcadeTieredMovement,readArcadeTieredSurface,ownsArcadeTieredJumpTrack} from "./stock-arcade-tiered-movement.mjs";
import {createArcadeItachiAssistHost,stepItachiAssistVictim} from "./stock-arcade-itachi-assist-host.mjs";
import {createArcadeItachiAssistPresentation} from "./stock-arcade-itachi-assist-presentation.mjs";
import {createArcadeTsunateHost,stepTsunateAssistVictim} from "./stock-arcade-tsunate-host.mjs";
import {createArcadeTsunatePresentation} from "./stock-arcade-tsunate-presentation.mjs";
import {createArcadeObitoHost,stepObitoAssistVictim} from "./stock-arcade-obito-host.mjs";
import {createArcadeObitoPresentation} from "./stock-arcade-obito-presentation.mjs";
import {findOriginalJumpCell} from "./original-jump-pack.mjs";
import {isVerifiedOriginalStockAirJumpFx} from "./original-stock-ground-jump-fx.mjs";
import {createStockGroundJumpFx} from "./stock-ground-jump-fx.mjs";
import {createArcadeSuigetsuHost,createArcadeSuigetsuPresentation,stepSuigetsuVictim} from "./stock-arcade-suigetsu-host.mjs";
import {createArcadeShikamaruHost,createArcadeShikamaruPresentation,stepShikamaruVictim} from "./stock-arcade-shikamaru-host.mjs";
import {advanceArcadeGroundUFly,staysOnArcadeFlyFloor,startStockArcadeIchigoDownJFly} from "./stock-arcade-ground-u-fly.mjs";
import {createArcadeGroundU} from "./stock-arcade-ground-u.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {createArcadeCandidateDash} from "./stock-arcade-candidate-dash.mjs";
import {createArcadePlayerGuard,createArcadeEnemyGuard} from "./stock-arcade-player-guard.mjs";
import {stepStockGuardEnergyAnimation,ICHIGO_GUARD_PROFILE,isStockArcadeEnemyGuard,readStockGuardBody} from "./stock-guard.mjs";
import {beginArcadeCandidateGroundKo,refreshStockSakuraSkill2LockedHurt} from "./stock-normal-j-ko.mjs";
import {drawCandidateRoundActor} from "./stock-arcade-candidate-round-actors.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {sampleArcadeForestNeutral,sampleArcadeRooftopNeutral,sampleArcadeWaterfallNeutral,sampleArcadeUchihaNeutral,sampleArcadeHotSpringsNeutral,sampleArcadeFiveKageNeutral,sampleArcadeMadaraNeutral,sampleArcadeCandidateNeutral} from "./stock-arcade-candidate-ai.mjs";
import {openArcadeSasukeUpJStrike,ownsArcadeSasukeUpJ,openArcadeSakuraSpecialStrike,readArcadeSakuraZhao1ShotContact,openArcadeSakuraLandingJStrike,ownsArcadeSakuraSkill2,ownsArcadeSakuraSpecial,ownsArcadeSakuraLift,ownsArcadeSakuraSpecialWallHit,beginArcadeSakuraLift,readArcadeIchigoAirJContact,readArcadeVillageKonOverlap,readArcadeVillageKonContact,openArcadeForestStrike,openArcadeCandidateStrike,claimArcadeCandidateHit,ownsArcadeIchigoDownJStrike,ownsArcadeSasukeJ2Strike,ownsArcadeSasukeJ3Strike,ownsArcadeSakuraJ3Strike} from "./stock-arcade-candidate-strike.mjs";
import {beginArcadeForestHurt,beginArcadeCandidateHurt,readArcadeSasukeJ3WallRehit} from "./stock-arcade-candidate-hurt.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {stepLocalDuel} from "./local-duel-state.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {STOCK_WALK_PROFILES,stepStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {intersectStockBodies,resolveStockForestBodyPush,resolveStockVillageBodyPush} from "./stock-body-push.mjs";
import {createArcadeFootstepVoice} from "./original-stock-footsteps.mjs";
import {findOriginalSecondJCell} from "./original-second-j-pack.mjs";
import {findOriginalFirstJCell} from "./original-first-j-pack.mjs";
import {findOriginalLocal2pCell} from "./original-local-2p-pack.mjs";
import {findOriginalWalkCell} from "./original-walk-pack.mjs";
const f=Object.freeze, flat=r=>r?{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top}:null;
const compact=a=>({id:a.id,...(a.sasukeBishaVictim?{sasukeBishaVictim:true,active:a.active,actionState:a.actionState,bodyFrame:a.cachedBodyFrame,vecX:a.vecX,vecY:a.vecY,currentHurtDamage:a.currentHurtDamage,inAir:a.inAir,grounded:a.grounded}:{}),...(a.sasukeBishaState?{sasukeBishaState:a.sasukeBishaState,active:a.active,actionState:a.actionState,bodyFrame:a.cachedBodyFrame,vecX:a.vecX,vec2X:a.vec2X,grounded:a.grounded}:{}),...(a.sasukeZhao3?{active:a.active,actionState:a.actionState,bodyFrame:a.cachedBodyFrame,vecX:a.vecX,vecY:a.vecY,vec2X:a.vec2X,dampingX:a.dampingX,dampingY:a.dampingY,grounded:a.grounded,inAir:a.inAir,shadow:a.sasukeZhao3.read().shadow}:{}),...(a.sasukeDownJ?{active:a.active,actionState:a.actionState,bodyFrame:a.cachedBodyFrame,vecX:a.vecX,vec2X:a.vec2X,isTouchSide:a.isTouchSide,grounded:a.grounded,steel:a.steel,shadow:a.sasukeDownJ.read().shadow}:{}),...(a.sasukeUpJ?{active:a.active,actionState:a.actionState,bodyFrame:a.cachedBodyFrame,vecX:a.vecX,vec2X:a.vec2X,isTouchSide:a.isTouchSide,grounded:a.grounded}:{}),x:a.x,y:a.y,frame:a.frame,child:a.child,pose:a.pose,hp:a.hp,qi:a.qi,energy:a.energy,fzqi:a.fzqi,cross:!!a.isCross,hittable:a.isAllowBeHit,facing:a.facing,age:a.age??0,hitGap:a.hitGap,...(a.id==="sasuke"&&["j2","j3"].includes(a.pose)?{active:a.pose==="j2"?"sasuke-j2":"sasuke-j3",actionState:a.actionState,bodyFrame:a.cachedBodyFrame,vecX:a.vecX}:{}),...(a.id==="sakura"&&(a.hurt||a.justHurtResume)?{bodyFrame:a.cachedBodyFrame,justHurtResume:a.justHurtResume,retainedGrant:a.retainedGrant,retainedGrantFrame:a.retainedGrantFrame}:{}),...(a.skill2||a.sakuraLift||a.sasukeU||a.sasukeUFly||a.sasukeUpJFly||a.sasukeDownJFly||a.sakuraBishaVictim||a.j3Lift||a.airJHurt||a.bishaHurt||a.upJHurt?{active:a.active,vecX:a.vecX,vecY:a.vecY,inAir:a.inAir,grounded:a.grounded,bodyFrame:a.cachedBodyFrame,hurtAge:a.sakuraBishaVictim||a.sasukeUFly?a.zhao3Victim?.age:a.hurtAge,isTouchSide:a.isTouchSide,...(a.sasukeUFly||a.sasukeDownJFly?{actionState:a.actionState,childFrame:a.childFrame,currentHurtDamage:a.currentHurtDamage}:{}),hurtHold:a.suigetsuHurtHold??a.hurtHold,...(a.active==="sakura-zhao2"?{steel:a.steel}:{})}:{}),...(a.active==="ichigo-down-j"?{active:a.active,steel:a.steel,vec2X:a.vec2X,damping2X:a.damping2X,energyCooldown:a.energyCooldown}:a.active==="ground-u-fly"?{active:a.active,flyPhase:a.flyPhase,flyLeft:a.flyLeft,downLeft:a.downLeft,vecX:a.vecX,vecY:a.vecY,actionState:a.actionState}:{}),...(a.jumpTrack?{jump:a.jumpTrack.evidence,inAir:a.inAir,grounded:a.grounded}:{}),...(a.sakuraBishaState&&a.active==="sakura-bisha"?{active:a.active,casterOnly:a.sakuraBishaState.casterOnly,checker:a.sakuraBishaState.checker,actionState:a.actionState,bodyFrame:a.cachedBodyFrame,vecX:a.vecX,vec2X:a.vec2X,branch:a.sakuraBishaState.branch}:{}),...(a.bishaState&&a.active==="ichigo-ground-bisha"?{active:a.active,casterOnly:a.bishaState.casterOnly,energyCooldown:a.energyCooldown}:{}),...((a.arcadeAirJ||a.arcadeAirU||a.arcadeAirUHurt)?{active:a.active,inAir:a.inAir,grounded:a.grounded,vecX:a.vecX,vecY:a.vecY,airJSpent:a.airJSpent}:{}),...(a.arcadeIchigoDash?{airDash:!!a.airDash,inAir:a.inAir,grounded:a.grounded,vecY:a.vecY,jumpTimes:a.move?.jumpState?.jumpTimes,isApplyG:a.isApplyG,vecX:a.vecX,dampingX:a.dampingX,energyCooldown:a.energyCooldown,energyOverLoad:a.energyOverLoad}:{}),...(a.active==="guard"?{defenseActive:a.defenseActive,guardHold:a.defenseHold,energyCooldown:a.energyCooldown,vecX:a.vecX,dampingX:a.dampingX}:a.hurt&&a.guardBreakHold!=null?{guardBreakHold:a.guardBreakHold,energyCooldown:a.energyCooldown,vecX:a.vecX,dampingX:a.dampingX}:{})});
// The timer closes input before the actor/body world. Preserve the verified
// clear lane and separately admit the original signed Sakura wall pursuit:
// BaseGameSprite.render spends old velocity, then FighterMcCtrler idles
// the walk; GameMainLogic still pushes the actual ground bodies.
export function canFinishArcadeCandidateTimeout({p1:a,p2:b,stage,camera,mode,phase,arcadeMission:m},{body,tiered=false,forest=false,resources,receipts,pending=false}){
   const position=v=>resolveStagePosition(v,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
   const clear=v=>{
     const next=position(advanceStockWalkPosition(v));
     return v.alive&&["idle","walk"].includes(v.pose)&&!v.strike&&!v.hurt&&!v.inAir&&!v.isTouchSide&&
       v.actionState===0&&!v.vec2X&&v.vecY===0&&!next.isTouchSide&&!next.inAir&&
       (tiered?readArcadeTieredSurface(v,resources.map)&&readArcadeTieredSurface(v,resources.map)===readArcadeTieredSurface(next,resources.map):forest?v.platformContact&&v.platformContact===a.platformContact&&next.platformContact===v.platformContact:next.isTouchBottom);
   };
   if((a.pose==="walk"||b.pose==="walk")&&clear(a)&&clear(b)){
     const aa=body(advanceStockWalkPosition(a)),bb=body(advanceStockWalkPosition(b));
     if(aa&&bb&&(aa.x+aa.width<=bb.x||bb.x+bb.width<=aa.x))return true;
   }
   // Keep the unrelated timeout boundaries closed. Only the first-stage
   // Ichigo walking toward a stationary original Sakura on a true map wall.
   if(pending||forest||tiered||mode!==20||phase!=="battle"||m!==resources?.mission||
       !isStockArcadeCandidateFirstStage(m)||m.aiLevel!==1||m.hpRate!==1||m.attackRate!==1||
       stage!==resources.map.stage||!isVerifiedOriginalMode40MuyecunPack(resources.map)||
       !ownsStockBattleLoadingReceipts(resources,receipts)||!isOriginalArcadeCandidateEntry(resources.p2.candidate,"sakura")||
       a.slot!=="p1"||a.id!=="ichigo"||a.actorSymbol!==642||b.slot!=="p2"||b.id!=="sakura"||b.actorSymbol!==629)return false;
   const neutral=v=>v.active==="move"&&v.alive===true&&v.hp>0&&v.grounded===true&&v.inAir===false&&
     v.isTouchBottom===true&&v.actionState===0&&!v.strike&&!v.hurt&&!v.isCross&&!v.vec2X&&!v.vec2Y&&v.vecY===0&&
     v.hitGap===0&&v.isAllowBeHit===true&&v.cachedBodyFrame===v.frame;
   const direction=a.facing;
   if(!neutral(a)||!neutral(b)||![1,-1].includes(direction)||b.facing!==-direction||
       a.pose!=="walk"||a.actionLabel!=="走"||a.frame<10||a.frame>25||a.vecX!==6*direction||a.isTouchSide!==false||
       b.pose!=="idle"||b.actionLabel!=="站立"||b.frame!==1||b.vecX!==0||b.isTouchSide!==true||
       b.x!==(direction===1?stage.right-10:stage.left+10))return false;
   const fixedA=position(a),fixedB=position(b),moved=advanceStockWalkPosition(fixedA);
   if(fixedA.x!==a.x||fixedB.x!==b.x||fixedA.isTouchSide||!fixedB.isTouchSide||
       !fixedA.isTouchBottom||!fixedB.isTouchBottom||fixedA.inAir||fixedB.inAir||
       (fixedB.x-moved.x)*direction<=0)return false;
   // At the zero animation callback the old walk stops before body push;
   // #642 walk/standing share the signed body. Never use visual bounds.
   const overlap=intersectStockBodies(body(moved),body(fixedB));
   return !!overlap; // <=2px is the original valid no-push branch.
}
export function createArcadeCandidateGround({resources,receipts,cast,camera,clock,controls,context,getSfxGain,playBuffer,playCandidateBuffer,isCandidateVoiceBusy,koPack,resultPack,winnerArt,effect1,effect2,createFx,rng=Math.random}={}){
 const m=resources?.mission,forest=!!resources?.p2?.stageTwo,rooftop=forest&&m?.index===2,waterfall=forest&&m?.index===3,uchiha=forest&&m?.index===4,hotSprings=forest&&m?.index===5,fiveKage=forest&&m?.index===6,madara=forest&&m?.index===7,tiered=waterfall||uchiha||hotSprings||fiveKage,e=forest?resources.p2.stageTwo:resources?.p2?.candidate;
 const villageDifficulty=!forest&&resources?.mode===20&&isStockArcadeCandidateFirstStage(m)&&
   m.attackRate===1&&m.hpRate===1&&isVerifiedOriginalMode40MuyecunPack(resources.map)&&
   ownsStockBattleLoadingReceipts(resources,receipts)&&Number.isInteger(m.aiLevel)&&m.aiLevel>=1&&m.aiLevel<=6;
 const jumpCapable=tiered||villageDifficulty;
 if(!(forest?isOriginalArcadeSecondFighter(e,m?.p2.fighter)&&ownsStockBattleLoadingReceipts(resources,receipts):isStockArcadeCandidateFirstStage(m)&&isOriginalArcadeCandidateEntry(e,m.p2.fighter))||m.aiLevel!==1&&!villageDifficulty||jumpCapable&&!isVerifiedOriginalStockAirJumpFx(resources.p1?.arcadeJumpFx)||!e.steps||!effect1||!effect2||typeof createFx!=="function"||
    !koPack?.api||!resultPack?.props||!winnerArt||!controls||!clock||cast?.[0]?.id!=="ichigo"||cast[1]?.id!==e.id)return null;
 const j3Pack=!forest&&e.id==="sakura"&&isOriginalIchigoThirdJ(resources.p1?.ichigoJ3)?resources.p1.ichigoJ3:null;
 const downJPack=!forest&&e.id==="sakura"&&isOriginalIchigoDownJ(resources.p1?.arcadeDownJ)?resources.p1.arcadeDownJ:null;
 const upJPack=!forest&&e.id==="sakura"&&isOriginalIchigoUpJCombat(resources.p1?.arcadeUpJ)?resources.p1.arcadeUpJ:null;
 const upJFx=upJPack?createStockHitEffectTrack(r=>{const cell=upJPack.m.frames[Math.max(0,r.age-1)];return cell?{image:upJPack.m.image,cell}:null;},{spliceOnExpiry:true}):null;
 let upJShine=0,sasukeUpJShine=0;const shineQuality=stockQualityProfile(loadStockQuality());
 const sasukeJ3Impact=!forest&&e.id==="sasuke"?e.j3Impact:null;
 const j3Impact=j3Pack?.impact??sasukeJ3Impact;
 const j3Fx=j3Impact?createStockHitEffectTrack(r=>j3Impact.readImpact(r.age),{spliceOnExpiry:true}):null;
 const foot=createArcadeFootstepVoice({pack:e.steps,context,getSfxGain,random:rng});if(!foot)return null;
 const make=(a,i)=>({...a,id:a.id,slot:i?"p2":"p1",actorSymbol:STOCK_WALK_PROFILES[a.id].sprite,heavy:a.id==="konan"?1:a.id==="sakura"?2:["killerbee","juggo"].includes(a.id)?5:["gaara","itachi","jiraiya","madara"].includes(a.id)?4:3,x:a.x,y:a.y,renderX:a.x,renderY:a.y,
   facing:a.facing,vecX:0,vecY:0,...(jumpCapable?{gravity:4,isApplyG:true,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0}:{}),child:a.child,pose:"idle",active:"move",frame:1,actionState:0,actionLabel:"站立",alive:true,grounded:true,inAir:false,isTouchBottom:forest?a.isTouchBottom:true,
   isTouchSide:false,isAllowBeHit:true,hitGap:0,cachedBodyFrame:1,energy:100,energyMax:100,energyCooldown:0,energyOverLoad:false,qi:0,fzqi:100,attackRate:1,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,idleFacingTicks:0,justDefenseFrames:0});
 let [p1,p2]=cast.map(make),battle={mode:20,stage:resources.map.stage,arcadeMission:m,clock,camera,p1,p2,tick:0,outerTick:0,freeze:0,phase:"battle",contacts:[],result:null};
 let command=f({action:"idle",left:false,right:false}),moveFrame=0,defense=false,reason=null,score=m.score,closed=false;
 const spawn=(id,pos)=>{const i=id==="ichigo"?0:id===e.id?1:-1;if(i<0)throw Error("Unqualified candidate");
   const actor={...cast[i],...pos,child:2};return make(forest?resolveStagePosition({...actor,platformContact:null},{stage:resources.map.stage}):actor,i);};
 const uMedia=resources.p1?.arcadeGroundU,jumpMedia=jumpCapable?resources.p1.arcadeJumpFx:null;
 const jumpFx=jumpMedia?createStockGroundJumpFx(jumpMedia,{play:id=>playBuffer(jumpMedia.audio[id])}):null;
 const ko=koPack.api.createLocalKoRuntime({...koPack,candidateEntry:e,playCandidateBuffer,isCandidateVoiceBusy,random:rng,arcadeGetsuga:uMedia?{contactMedia:{readImpact:uMedia.readImpact,readFloor:(kind,age)=>uMedia.readFloor(kind==="normal-floor"?543:261,age)},audio:{play:id=>playBuffer(uMedia.audio[id])}}:null,afterSakuraSkill2KoWorld(winner,victim,death,animation,tick){
    if(death.sakuraSkill2Middle!==true||death.phase!=="beaten")return {winner,victim};
    const pushed=pushBodies(victim,winner),a=pushed.p2,v=pushed.p1;
    const hit=animation&&ownsArcadeSakuraSkill2(a,m)&&a.skill2.lockedFatalFollowup(v,a);
    if(!hit)return {winner:a,victim:v};
    // Original checkHit still runs against a warm corpse after the HP lock.
    // Only the authentic remaining F329 nonwall window may reset its hurt.
    const d=sakuraHeavy&&refreshStockSakuraSkill2LockedHurt(death,hit,a,v);
    if(!d){reason="sakura-skill2-locked-contact-boundary";return {winner:a,victim:v};}
    const row={round:clock.snapshot().round,tick,kind:"hit",sourceAction:"sakura-skill2",hpLocked:true,window:329,attacker:"p2",target:"p1",frame:329,
      hpBefore:0,hpAfter:0,hitType:3,hitVO:hit.hitVO,wall:false,recoil:null,hurtVelocity:d.hurtVelocity,
      hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
    // Original doHurt suppresses the ordinary heavy-hurt voice on a corpse.
    sakuraHeavy.mark({source:651,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sakuraHeavy.flash(.2);sakuraHeavy.startShake(6,400);sakuraHeavy.cue(9);playBuffer(e.sakuraHeavy.audio[9]);
    record(contacts,row,48);
    return {winner:{...a,qi:Math.min(300,a.qi+10.2)},
      victim:{...v,frame:d.frame,cachedBodyFrame:null,actionState:21,phase:d.phase,hitGap:4,canBeHit:false,isAllowBeHit:false,
        vecX:d.hurtVelocity.x,vecY:d.hurtVelocity.y,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,isApplyG:true,qi:Math.min(300,v.qi+4.8)},
      death:d,freeze:stockHitEffectFreezeFrames(3),contact:row};
  },afterSakuraBishaKoRender(winner,death,tick){
    if(reason||!death.early||!sakuraBisha)return;
    const {p1:v,p2:a}=pushBodies(death.actor,winner);
    const c=sakuraBisha.lockedContact(a,death,v,body(v),{tick,round:clock.snapshot().round});
    if(c?.boundary){reason=c.boundary;return;}
    if(c?.hit){record(contacts,c.hit,48);return c;}
  },advanceCandidateWinner(a,b,t){
    if(!a.alive||a.pose==="hurt")return null;const next=stepActor(a,b,{},t);if(b.active==="ground-u-fly"&&!b.alive)groundU?.advanceKoShots({animation:t.animation,stage:battle.stage,speedPlus:t.speedPlus});return {...next,renderX:next.x,renderY:next.y};
  }});
 const result=resultPack.createStockRematchTimeResult({...resultPack.props,mode:20,mission:m,resources,receipts,candidateEntry:e,arcadeActors:spawn,arcadeActorRetain:villageDifficulty?(fresh,values,old)=>({...fresh,...values,fzqi:old.fzqi,attackRate:old.attackRate??1}):null,playCandidateBuffer,ko});
 const dash=createArcadeCandidateDash({mission:m,resources,receipts,pack:e.dash,play:playBuffer});if(!dash)return null;
 const playerDash=villageDifficulty?createArcadeIchigoFloorDash({resources,receipts,play:playBuffer}):null;if(villageDifficulty&&!playerDash)return null;
 const kon=villageDifficulty?createArcadeVillageKon(resources,receipts,{getSfxGain}):null;if(villageDifficulty&&!kon)return null;
 const sakuraBisha=villageDifficulty&&m.aiLevel===1&&e.id==="sakura"?createArcadeSakuraBisha({resources,receipts,play:playBuffer,playVoice:playCandidateBuffer,effect2,rng}):null;
 if(villageDifficulty&&m.aiLevel===1&&e.id==="sakura"&&!sakuraBisha)return null;
 const sasukeBisha=villageDifficulty&&m.aiLevel===1&&e.id==="sasuke"?createArcadeSasukeBisha({resources,receipts,play:playBuffer,enhancedBackground:koPack.enhancedBackground??null}):null;
 if(villageDifficulty&&m.aiLevel===1&&e.id==="sasuke"&&!sasukeBisha)return null;
 const bisha=villageDifficulty&&e.id==="sakura"?createArcadeIchigoGroundBisha({resources,receipts,play:playBuffer,rng,voiceBusy:isCandidateVoiceBusy}):null;
 if(villageDifficulty&&e.id==="sakura"&&!bisha)return null;
 const guard=createArcadePlayerGuard(resources,e,playBuffer),enemyGuard=createArcadeEnemyGuard(resources,e,playBuffer,receipts);
 let shikamaru=rooftop?createArcadeShikamaruHost({resources,receipts}):null;
 const shikamaruMedia=rooftop?createArcadeShikamaruPresentation(resources.enemyShikamaru,{getSfxGain}):null;
 if(rooftop&&(!shikamaru||!shikamaruMedia))return null;
 let suigetsu=waterfall?createArcadeSuigetsuHost({resources,receipts,clock}):null;
 const suigetsuMedia=waterfall?createArcadeSuigetsuPresentation(resources.enemySuigetsu,{getSfxGain}):null;
 if(waterfall&&(!suigetsu||!suigetsuMedia))return null;
 let itachiAssist=uchiha?createArcadeItachiAssistHost({resources,receipts}):null;
 const itachiAssistMedia=uchiha?createArcadeItachiAssistPresentation(resources.enemyItachi,{groundU:resources.p1.arcadeGroundU,getSfxGain}):null;
 if(uchiha&&(!itachiAssist||!itachiAssistMedia))return null;
 let tsunate=hotSprings?createArcadeTsunateHost({resources,receipts}):null;
 const tsunateMedia=hotSprings?createArcadeTsunatePresentation(resources.enemyTsunate,{groundU:resources.p1.arcadeGroundU,getSfxGain}):null;
 if(hotSprings&&(!tsunate||!tsunateMedia))return null;
 let obito=fiveKage||madara?createArcadeObitoHost({resources,receipts,clock}):null;
 const obitoMedia=fiveKage||madara?createArcadeObitoPresentation(resources.enemyObito,{getSfxGain,rng}):null;
 if((fiveKage||madara)&&(!obito||!obitoMedia))return null;
 const groundU=tiered||madara?null:createArcadeGroundU(resources.p1?.arcadeGroundU,playBuffer,e,rng,{playVoice:playCandidateBuffer,voiceBusy:isCandidateVoiceBusy,resources,receipts,mission:m});
 let sakuraShadows=[],shadowCounter=0,sakuraShots=[];
 const heavy=e.sakuraHeavy??e.arcadeSasukeUHeavy;
 const sakuraHeavy=heavy?createStockHitEffectTrack(r=>{const pack=r.source===662?effect2:heavy,cell=pack.frames[Math.max(0,r.age-1)];return cell?{cell,image:r.source===662?effect2.atlas:pack.image}:null;},{spliceOnExpiry:true}):null;
 const sasukeUpJShock=!forest&&e.arcadeSasukeUpJShock?createSasukeShockMedia(e.arcadeSasukeUpJShock,{playFlyVoice(){if(isCandidateVoiceBusy())return false;playCandidateBuffer(e.arcadeSasukeUFly.audio[2],"hurtFly");return true;}},["kj1","kj2","bs"],{getSfxGain,fly:true,attackerSeat:"p2"}):null;
 const contacts=[],steps=[],decisions=[],jumpEvents=[],record=(log,a,n)=>{log.push(f({...a}));if(log.length>n)log.shift();};
 function body(a){if(a.cachedBodyFrame!==a.frame)return null;
   if(a.active==="guard")return isStockArcadeEnemyGuard(a)?(!forest?flat(stockSecondJWorldRect(readStockGuardBody(a.frame,a.guardProfile),a)):e.reactions.bodyArea(a.frame,a.x,a.y,a.facing)):flat(stockSecondJWorldRect(readStockGuardBody(a.frame,ICHIGO_GUARD_PROFILE),a));
   if(a.pose==="ground-u-fly")return forest?e.reactions.bodyArea(a.frame,a.x,a.y,a.facing):e.id==="sasuke"?e.actor.bodyArea(a.frame,a.x,a.y,a.facing):e.actor.reactions.body(a);
   if(a.pose==="dash")return (ownsArcadeIchigoFloorDash(a,resources)||ownsArcadeIchigoAirDash(a,resources))?flat(stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(1),a)):e.dash.body(a);
   if((ownsArcadeIchigoJ3Lift(a,m)||ownsArcadeIchigoAirJHurt(a,m)||ownsArcadeIchigoUpJHurt(a,m)||ownsArcadeIchigoBishaHurt(a,m))&&a.pose==="hurt")return e.actor.reactions.body(a);
   if(a.hurt){const b=a.hurt.body();return b?{...b,x:b.x+a.x-a.hurt.read().x}:null;}
   if(ownsArcadeSasukeBisha(a,m))return sasukeBisha.body(a);
   if(ownsArcadeSakuraBisha(a,m))return flat(sakuraBisha.body(a));
   if(ownsArcadeSasukeUpJ(a,m)||ownsArcadeSasukeDownJ(a,m)){const lane=a.sasukeDownJ??a.sasukeUpJ,b=flat(lane.body()),p=lane.read();return b?{...b,x:b.x+a.x-p.x,y:b.y+a.y-p.y}:null;}
   if(ownsArcadeSasukeZhao3(a,m)||ownsArcadeSasukeZhao1(a,m)){const lane=a.sasukeZhao3??a.sasukeU,b=flat(lane.body()),p=lane.read();return b?{...b,x:b.x+a.x-p.x,y:b.y+a.y-p.y}:null;}
   if(ownsArcadeSakuraSpecial(a,m)){const b=flat(a.skill2.body()),p=a.skill2.read();return b?{...b,x:b.x+a.x-p.x,y:b.y+a.y-p.y}:null;}
   if(a.strike){const b=flat(a.strike.body());return b?{...b,x:b.x+a.x-a.strike.read().x}:null;}
   if(a.id==="ichigo")return flat(stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(ownsArcadeIchigoGroundBisha(a,resources)||a.active==="ground-u"||jumpCapable&&a.pose==="jump"?1:a.active==="shikamaru-bind"&&a.frame===777?778:a.frame),a));
   return e.id==="sakura"?e.movement.body(a.pose==="jump"?{...a,child:0}:a):e.movement.bodyArea(a.frame,a.x,a.y,a.facing);
 }
 function pushBodies(a,b){
   const props=a=>({...a,fighterId:a.id,body:body(a),destroyed:false,isCross:!!a.isCross,heavy:a.id==="konan"?1:a.id==="sakura"?2:["killerbee","juggo"].includes(a.id)?5:["gaara","itachi","jiraiya","madara"].includes(a.id)?4:3,speedPlus:.5});
   const v=(forest?resolveStockForestBodyPush:resolveStockVillageBodyPush)(props(a),props(b),{renderHit:true,gameSpeedPlus:.5},e);
   return v?{p1:{...a,x:v.xA},p2:{...b,x:v.xB}}:{p1:a,p2:b};
 }
 function active(id,k){return id==="ichigo"?k.pose==="attack"&&["砍1","砍2","砍3","砍技2","砍技1"].includes(k.actionLabel):k.pose==="j1"||id==="sakura"&&["j2","j3"].includes(k.pose)||k.pose==="attack";}
 function sampleCpu(v,other,t,resumePrior){
   if(t.animation&&t.actionEnabled!==false){
     const next=(madara?sampleArcadeMadaraNeutral:fiveKage?sampleArcadeFiveKageNeutral:hotSprings?sampleArcadeHotSpringsNeutral:uchiha?sampleArcadeUchihaNeutral:waterfall?sampleArcadeWaterfallNeutral:rooftop?sampleArcadeRooftopNeutral:forest?sampleArcadeForestNeutral:sampleArcadeCandidateNeutral)({mission:m,map:resources.map,entry:e,level:m.aiLevel,cpu:v,target:other,moveFrame,resumePrior,otherTargets:bisha?[...(groundU?.targets()??[]),...bisha.targets()]:groundU?.targets()??0,defenseWasHeld:defense,rng});
     if(next){command=next;moveFrame=next.nextMoveFrame;defense=next.defense;const assist=next.draws.find(d=>d.key==="assist").roll;if(shikamaru)shikamaru.sample(other,assist);if(suigetsu)suigetsu.sample(other,assist);if(itachiAssist)itachiAssist.sample(other,assist);if(tsunate)tsunate.sample(other,assist);if(obito)obito.sample(other,assist);record(decisions,{wall:t.outerTick,action:next.action,rolls:next.draws.length,...(ownsArcadeSakuraSpecial(v,m)||ownsArcadeSasukeBisha(v,m)||ownsArcadeSasukeUpJ(v,m)||ownsArcadeSasukeDownJ(v,m)||ownsArcadeSasukeZhao1(v,m)||ownsArcadeSasukeZhao3(v,m)||ownsArcadeSasukeJ2Strike(v.strike,m,v.frame)||ownsArcadeSasukeJ3Strike(v.strike,m,v.frame)||ownsArcadeSakuraJ3Strike(v.strike,m,v.frame)||ownsArcadeIchigoJ3Lift(v,m)||ownsArcadeIchigoAirJHurt(v,m)||ownsArcadeIchigoUpJHurt(v,m)||ownsArcadeIchigoBishaHurt(v,m)||bisha?.targets().some(s=>s.phase==="flight")?{sourceFrame:v.frame,drawKeys:next.draws.map(d=>d.key),...(next.action==="air-move"&&ownsArcadeSakuraSkill2(v,m)?{left:next.left,right:next.right}:{})}:{})},24);}
     else{reason="ai-cohort";}
   }
 }
 function stepActor(a,other,h,t){
   if(reason)return a;
   if(ownsArcadeIchigoJ3Lift(a,m)||ownsArcadeIchigoAirJHurt(a,m)||ownsArcadeIchigoUpJHurt(a,m)||ownsArcadeIchigoBishaHurt(a,m)){
     if(t.actionEnabled!==false&&a.pose==="jump"&&!["hurt",a.active].includes(command.action)){reason=a.active+"-"+command.action;return a;}
     const v=stepStockSakuraOrdinaryHurt(a,t,battle.stage);if(!v){reason=a.active;return a;}sampleCpu(v,other,t);return v;
   }
   if(a.sakuraOrdinaryResume&&t.animation)a={...a,sakuraOrdinaryResume:false,justHurtResume:false,canBeHit:true,isAllowBeHit:true};
   if(ownsArcadeSakuraBishaVictim(a,m)){
     const n=stepArcadeSakuraBishaVictim(a,{...t,stage:battle.stage},m);if(!n){reason="sakura-bisha-victim";return a;}
     for(const ev of n.zhao3Events??[])if(ev.type==="floor"||ev.type==="low-floor"||ev.type==="normal-floor")groundU?.floor(ev.symbol,n,ev.soundId);
     return n;
   }
   if(e.id==="sakura"&&a.slot==="p1"&&a.zhao3HurtResume&&t.animation)a=releaseNarutoZhao3HurtResume(a,true);
   if(ownsArcadeSasukeBishaVictim(a,m)){
     const n=stepArcadeSasukeBishaVictim(a,{...t,dashJump:t.actionEnabled!==false&&h?.dash===true&&h?.jump===true},m);
     if(!n){reason="sasuke-bisha-victim";return a;}
     for(const ev of n.zhao3Events??[])if(ev.type==="floor"||ev.type==="low-floor"||ev.type==="normal-floor")groundU?.floor(ev.symbol,n,ev.soundId);
     return n;
   }
   if(ownsArcadeSasukeUpJFly(a,m)){
     const n=stepArcadeSasukeUpJFly(a,t);if(!n){reason="sasuke-up-j-fly";return a;}
     for(const ev of n.zhao3Events??[])if(ev.type==="floor"||ev.type==="low-floor"||ev.type==="normal-floor")groundU?.floor(ev.symbol,n,ev.soundId);
     return n;
   }
   if(ownsArcadeSasukeZhao1Fly(a,m)){
     const n=stepArcadeSasukeZhao1Fly(a,t);if(!n){reason="sasuke-zhao1-fly";return a;}
     for(const ev of n.zhao3Events??[])if(ev.type==="floor"||ev.type==="low-floor"||ev.type==="normal-floor")groundU?.floor(ev.symbol,n,ev.soundId);
     return n;
   }
   if(e.id==="sasuke"&&a.slot==="p1"&&a.zhao3HurtResume&&t.animation)a=releaseArcadeSasukeZhao1Fly(a,true);
   if(ownsArcadeSakuraLift(a,m)){const v=stepSuigetsuVictim(a,t);return v.active==="move"?{...v,sakuraLift:null}:v;}
   if((e.id==="sakura"||e.id==="sasuke")&&a.suigetsuResume&&t.animation)a={...a,suigetsuResume:false,canBeHit:true,isAllowBeHit:true};
   if(waterfall&&a.slot==="p1"&&["suigetsu-hurt","suigetsu-fall","suigetsu-land"].includes(a.active))return stepSuigetsuVictim(a,t);
   if(waterfall&&a.slot==="p1"&&a.suigetsuResume&&t.animation)a={...a,suigetsuResume:false,canBeHit:true,isAllowBeHit:true};
   if(uchiha&&a.slot==="p1"&&(a.active==="itachi-assist-hurt"||a.active==="zhao3-fly"&&a.itachiAssistHurtId==="atm3")){
     const v=stepItachiAssistVictim(a,t);if(!v){reason="itachi-assist-victim";return a;}return v;
   }
   if(uchiha&&a.slot==="p1"&&(a.itachiAssistResume||a.zhao3HurtResume)&&t.animation)a={...a,itachiAssistResume:false,zhao3HurtResume:false,canBeHit:true,isAllowBeHit:true};
   if(hotSprings&&a.slot==="p1"&&a.active==="zhao3-fly"&&a.tsunateAssistHurtId==="atm1"){
     const v=stepTsunateAssistVictim(a,t);if(!v){reason="tsunate-assist-victim";return a;}return v;
   }
   if(hotSprings&&a.slot==="p1"&&a.zhao3HurtResume&&t.animation)a={...a,zhao3HurtResume:false,canBeHit:true,isAllowBeHit:true};
   if((fiveKage||madara)&&a.slot==="p1"&&a.active==="obito-hurt"){const v=stepObitoAssistVictim(a,t);if(!v){reason="obito-assist-victim";return a;}return v;}
   if((fiveKage||madara)&&a.slot==="p1"&&a.obitoResume&&t.animation)a={...a,obitoResume:false,canBeHit:true,isAllowBeHit:true};
   const i=a.slot==="p2"?2:1;let key=t.actionEnabled===false?{}:i===1?h:command;
   if(i===1&&a.dashUsed&&!key.dash&&t.actionEnabled!==false)a={...a,dashUsed:false};
   const constrained=resolveStagePosition(a,{stage:battle.stage,camera:{zoom:t.camera.zoom,autoZoomMin:1,screenRect:t.camera.targetRect}});
   const vx=a.vec2X??0,fixed={...constrained,...(jumpCapable?{grounded:!constrained.inAir,platformProbeX:constrained.x,platformProbeFloor:constrained.platformContact,...(!constrained.inAir?{gravity:4}:{})}:{}),x:constrained.x+vx*.5,vec2X:Math.sign(vx)*Math.max(0,Math.abs(vx)-.9)};
   const anim=t.animation;
   if(a.steelContactFlash)fixed.steelContactFlash=false; // first resumed world callback
   if(anim&&a.active==="ichigo-down-j"&&a.hitGap>0){fixed.hitGap=a.hitGap-1;fixed.canBeHit=fixed.isAllowBeHit=fixed.hitGap===0;}
   let v={...fixed},guardStepped=false;
   if(forest&&!tiered&&a.pose!=="ground-u-fly"&&(fixed.inAir||fixed.isTouchBottom||!fixed.platformContact)){reason="forest-platform-edge";return a;}
   if(bisha&&i===1&&(ownsArcadeIchigoGroundBisha(a,resources)||key.super&&a.grounded&&!a.inAir&&a.isTouchBottom&&a.active==="move"&&["idle","walk"].includes(a.pose))){
     if(ownsArcadeIchigoGroundBisha(a,resources)){const v=bisha.step(a,other,t,constrained.x);if(!v){reason="bisha-source-state";return a;}return anim?stepStockGuardEnergyAnimation(v):v;}
     if(a.qi<100)key={...key,super:false};
     else if(kon&&(kon.state()?.active||kon.buff()&&!kon.buff().finished)){reason="kon-bisha-entry";return a;}
     else if(!key.up&&!key.down&&(!(key.left||key.right)||!key.attack&&!key.skill)){
       const v=bisha.enter({...a,x:constrained.x},key,t,other);if(!v){reason="bisha-entry";return a;}return anim?stepStockGuardEnergyAnimation(v):v;
     }else {reason="bisha-direction-priority";return a;}
   }
   if(bisha&&i===1&&key.super&&a.qi>=100){reason="bisha-action-boundary";return a;}
   const jumpState=a.jumpTrack?.jumpState;
   const airJGranted=a.pose==="jump"&&a.inAir&&["rise","midair","descent","fall"].includes(jumpState?.phase)&&jumpState.jumpDelay===0&&!a.airJSpent;
   const airUGranted=e.id==="sakura"&&(airJGranted&&!key.attack&&key.skill||ownsArcadeIchigoAirJ(a,resources)&&a.frame>=94&&a.frame<98&&a.airJSkill&&key.skill);
   if(villageDifficulty&&i===1&&(ownsArcadeIchigoAirU(a,resources)||airUGranted)){
     if(ownsArcadeIchigoAirU(a,resources)&&a.frame===109&&anim&&ownsArcadeVillageKonBuff(kon?.buff(),resources,receipts)){reason="kon-power-air-u-entry";return a;}
     const next=stepArcadeIchigoAirU(a,key,t,{resources,receipts});if(!next||!groundU.airCue(next,t)){reason="village-air-u-entry";return a;}
     const ev=next.jumpTrack?.evidence;if(ev?.event)record(jumpEvents,{round:clock.snapshot().round,seat:1,...ev},48);
     return anim?stepStockGuardEnergyAnimation(next):next;
   }
   if(villageDifficulty&&i===1&&(ownsArcadeIchigoAirJ(a,resources)||airJGranted&&key.attack)){
     if(ownsArcadeIchigoAirJ(a,resources)&&key.skill&&a.frame>=94){reason="village-air-j-to-u";return a;}
     const next=stepArcadeIchigoAirJ(a,key,t,{resources,receipts});if(!next){reason="village-air-j-entry";return a;}
     if(next.airJCue===73)playBuffer(resources.p1.arcadeAirJ.audio);
     const ev=next.jumpTrack?.evidence;if(ev?.event)record(jumpEvents,{round:clock.snapshot().round,seat:1,...ev},48);
     return anim?stepStockGuardEnergyAnimation(next):next;
   }
   if(playerDash&&i===1&&(ownsArcadeIchigoAirDash(a,resources)||a.pose==="jump"&&key.dash&&!key.attack&&!key.skill&&!key.super&&!key.assist)){
     if(!ownsArcadeIchigoAirDash(a,resources)&&(key.down||!a.inAir&&ownsArcadeTieredJumpTrack(a.jumpTrack,a,resources.map)&&["windup","landing"].includes(jumpState?.phase)))key={...key,dash:false};
     else{
       const d=playerDash.stepAir(a,key,t);if(!d){reason="village-player-air-dash-entry";return a;}
       if(d.dash){const ev=d.actor.jumpTrack?.evidence;if(ev?.event)record(jumpEvents,{round:clock.snapshot().round,seat:1,...ev},48);return d.actor;}
       if(d.blocked)key={...key,dash:false}; // source resource/K priority denial preserves genuine movement
     }
   }
   if(villageDifficulty&&i===1&&a.pose==="jump"&&key.attack&&!airJGranted&&(jumpState?.phase!=="landing"||!jumpState.landingAttackGranted))key={...key,attack:false};
   const jumpInput=i===1?!!key.jump:key.action==="jump"||key.action==="jump-down";
   const nativeSakuraAirJ=i===2&&!forest&&e.id==="sakura"&&a.active==="jump"&&key.action==="attackAIR";
   let jumpStepped=false;
   if(jumpCapable&&!nativeSakuraAirJ&&!ownsArcadeSakuraSpecial(a,m)&&!ownsArcadeSasukeZhao1(a,m)&&!ownsArcadeSasukeZhao3(a,m)&&(a.pose==="jump"||["idle","walk"].includes(a.pose)&&(fixed.inAir||jumpInput))){
     if(i===1&&(key.attack||key.skill||key.up||key.assist||key.dash)||i===2&&!["idle","walk","jump","jump-down","jump-motion"].includes(key.action??"idle")){
       reason=i===1?(!forest?"village-air-action":fiveKage?"five-kage-air-action":hotSprings?"hot-springs-air-action":uchiha?"uchiha-air-action":"waterfall-air-action"):key.action;return a;
     }
     const input={left:key.left,right:key.right,jump:jumpInput,down:i===1?key.down:key.action==="jump-down"};
     const air=advanceArcadeTieredMovement(a,input,{map:resources.map,targetX:other.x,world:t.outerTick,animation:anim,
       camera:t.camera,enabled:t.actionEnabled!==false,speedPlus:t.speedPlus??.5});
     if(air){v=air.pose==="idle"?{...air,airJSpent:false}:air;jumpStepped=true;const event=air.jumpTrack.evidence;if(event.event)record(jumpEvents,{round:clock.snapshot().round,seat:i,...event},48);}
     else if(fixed.inAir||a.pose==="jump"){reason=(!forest?"village-air-state":fiveKage?"five-kage-air-state":hotSprings?"hot-springs-air-state":uchiha?"uchiha-air-state":"waterfall-air-state");return a;}
     else if(jumpInput&&input.down&&fixed.isTouchBottom){key={...key,jump:false,down:false,action:i===2?"idle":key.action};}
     else if(jumpInput){reason=(!forest?"village-jump-entry":fiveKage?"five-kage-jump-entry":hotSprings?"hot-springs-jump-entry":uchiha?"uchiha-jump-entry":"waterfall-jump-entry");return a;}
   }
   if((tiered||villageDifficulty&&!ownsArcadeSakuraSpecial(a,m)&&!ownsArcadeSasukeZhao1(a,m)&&!ownsArcadeSasukeZhao3(a,m)&&a.pose!=="ground-u-fly")&&fixed.inAir&&!jumpStepped&&!nativeSakuraAirJ){reason=(!forest?"village-active-edge":fiveKage?"five-kage-active-edge":hotSprings?"hot-springs-active-edge":uchiha?"uchiha-active-edge":"waterfall-active-edge");return a;}
   if(!jumpStepped&&i===2&&["catch1","catch2"].includes(key.action)&&["idle","walk"].includes(a.pose)){
     const moved=advanceStockWalkPosition(fixed),own=body(moved),target=body(other);
     if(other.actionState!==21&&(!own||!target||stockJAllowsCatch(moved,{attackerBody:own,targetBody:target,targetY:other.y,targetActionState:other.actionState}))){
       reason=key.action;return a;
     }
     if(!key.afterCatch){reason="ai-catch-boundary";return a;}
     key={...key,action:key.afterCatch};
   }
   if(playerDash&&i===1&&!jumpStepped&&(ownsArcadeIchigoFloorDash(a,resources)||key.dash&&["idle","walk"].includes(a.pose)&&!key.attack&&!key.jump&&!key.up&&!key.down&&!key.skill&&!key.super&&!key.assist)){
     const d=playerDash.step(a,key,t);
     if(!d){reason="village-player-dash-entry";return a;}
     if(d.dash){return d.actor;} // the source dash clock owns this wall's energy callback.
     if(d.blocked)key={...key,dash:false};
   }
   if(!jumpStepped&&i===2&&sasukeBisha&&(ownsArcadeSasukeBisha(a,m)||t.actionEnabled!==false&&key.action==="bisha"&&a.pose==="idle")){
     const existing=ownsArcadeSasukeBisha(a,m);
     if(existing&&t.actionEnabled!==false&&key.action!=="sasuke-bisha-active"){reason=key.action;return a;}
     if(!existing&&(groundU?.targets().length||kon?.cinematic()||kon&&(kon.state()?.active||kon.buff()&&!kon.buff().finished))){reason="sasuke-bisha-entry-competing";return a;}
     const n=existing?sasukeBisha.step(fixed,other,t,constrained.x,body(other)):sasukeBisha.enter(fixed,other,key,t,constrained.x);
     if(!n){reason="sasuke-bisha-entry";return a;}
     command=f({action:n.active==="move"?"idle":"sasuke-bisha-active",left:false,right:false});
     v=anim?stepStockGuardEnergyAnimation(n):n;
     if(!sasukeBisha.cinematic())sampleCpu(v,other,t);
     return v;
   }
   if(!jumpStepped&&i===2&&sakuraBisha&&(ownsArcadeSakuraBisha(a,m)||t.actionEnabled!==false&&key.action==="bisha"&&["idle","walk"].includes(a.pose))){
     const existing=ownsArcadeSakuraBisha(a,m),cb=body(other),target=cb&&{left:cb.x,top:cb.y,right:cb.x+cb.width,bottom:cb.y+cb.height};
     if(existing&&t.actionEnabled!==false&&key.action!=="sakura-bisha-active"){reason=key.action;return a;}
     if(!existing&&(bisha?.hasPending()||sakuraShots.length||groundU?.targets().length||kon?.cinematic()||bisha?.cinematic())){reason="sakura-bisha-entry-competing";return a;}
     const n=existing?sakuraBisha.step(a,other,t,constrained.x,target):sakuraBisha.enter(a,other,key,t,constrained.x);
     if(!n){reason="sakura-bisha-entry";return a;}
     command=f({action:n.active==="move"?"idle":"sakura-bisha-active",left:false,right:false});
     v=n;
     if(anim)v=stepStockGuardEnergyAnimation(v);
     if(!sakuraBisha.cinematic())sampleCpu(v,other,t);
     return v;
   }
   let skillContext=t;
   if(!jumpStepped&&i===1&&groundU&&t.actionEnabled&&key.skill&&!key.attack&&!key.up&&!key.down&&!key.jump&&!key.dash&&!key.assist&&
      ["idle","walk"].includes(a.pose)&&!a.strike&&!a.hurt&&(key.left||key.right)){
     // Walking and standing both grant catch2 ahead of 招1. Only a
     // definitely rejected source body relation admits horizontal U here.
     const moved=advanceStockWalkPosition(fixed),own=body(moved),target=["idle","walk"].includes(other.pose)?body(other):null;
     if(other.actionState!==21&&(!own||!target||stockJAllowsCatch(moved,{attackerBody:own,targetBody:target,targetY:other.y,targetActionState:other.actionState}))){
       reason="direction-u-catch";return a;
     }
     skillContext={...t,allowDirectionalU:true};
   }
   let landingStrike=null;
   if(!jumpStepped&&i===2&&!forest&&e.id==="sakura"&&ownsArcadeSakuraSkill2(a,m)&&key.action==="landing-j"&&t.actionEnabled!==false){
     landingStrike=openArcadeSakuraLandingJStrike({resources,receipts,mission:m,entry:e,attacker:a,target:other,position:fixed,command:key,enabled:true,camera:t.camera});
     if(!landingStrike){reason="sakura-landing-j-entry";return a;}
     // The 30 Hz CPU decision may span two 60 Hz worlds. doAction consumed
     // the landing grant now; retain its decision log, not a second command.
     command=f({action:"j1",left:false,right:false});key={...key,action:"attack"};
   }
   if(!landingStrike&&!jumpStepped&&i===2&&!forest&&e.id==="sasuke"&&(ownsArcadeSasukeZhao3(a,m)||key.action==="zhao3"&&["idle","walk"].includes(a.pose))){
     const existing=ownsArcadeSasukeZhao3(a,m),lane=existing?a.sasukeZhao3:openArcadeSasukeZhao3({resources,receipts,mission:m,entry:e,attacker:a,target:other,command:key,enabled:t.actionEnabled,camera:t.camera});
     if(!lane||existing&&t.actionEnabled!==false&&key.action!=="sasuke-zhao3-active"&&!(a.frame===454&&key.action==="zhao3")){reason=existing?key.action:"sasuke-zhao3-entry";return a;}
     const n=existing?lane.step(a,t):lane.read();if(!n){reason="sasuke-zhao3-state";return a;}
     v={...a,...n,active:"sasuke-zhao3",sasukeZhao3:lane,strike:null,child:0,grounded:!n.inAir,cachedBodyFrame:anim?n.frame:a.cachedBodyFrame,qi:Math.min(300,a.qi+n.qiDelta)};
     for(const id of n.soundIds)playBuffer(e.arcadeSasukeUpU.sound(id));
     if(n.pose==="idle"||n.pose==="handoff"){
       lane.retire();v=n.pose==="handoff"?resumeArcadeSasukeZhao1Fall(v,t,{sourceFrame:477,event:"up-u-fall"}):{...v,active:"move",sasukeZhao3:null,child:3,idleFacingTicks:1};
       command=f({action:n.pose==="handoff"?"jump-motion":"idle",left:false,right:false});
     }else if(!existing)command=f({action:"sasuke-zhao3-active",left:false,right:false});
   }else if(!landingStrike&&!jumpStepped&&i===2&&!forest&&e.id==="sasuke"&&(ownsArcadeSasukeDownJ(a,m)||key.action==="skill1"&&a.pose==="idle")){
     const existing=ownsArcadeSasukeDownJ(a,m),lane=existing?a.sasukeDownJ:openArcadeSasukeDownJ({resources,receipts,mission:m,entry:e,attacker:a,target:other,command:key,enabled:t.actionEnabled});
     if(!lane||existing&&t.actionEnabled!==false&&key.action!=="sasuke-down-j-active"){reason=existing?key.action:"sasuke-down-j-entry";return a;}
     const n=existing?lane.step(a,t,fixed.x):lane.read();if(!n){reason="sasuke-down-j-state";return a;}
     v={...fixed,...n,active:"sasuke-down-j",sasukeDownJ:lane,strike:null,child:0,steel:n.steelBody,cachedBodyFrame:anim?n.frame:a.cachedBodyFrame,qi:Math.min(300,a.qi+n.qiDelta)};
     if(n.soundId)playBuffer(e.arcadeSasukeDownJ.sound(n.soundId));if(n.shine)sasukeUpJShine=20;
     if(n.pose==="idle"){lane.retire();v={...v,active:"move",sasukeDownJ:null,steel:false,child:3,idleFacingTicks:1};command=f({action:"idle",left:false,right:false});}
     else if(!existing)command=f({action:"sasuke-down-j-active",left:false,right:false});
   }else if(!landingStrike&&!jumpStepped&&i===2&&!forest&&e.id==="sasuke"&&(ownsArcadeSasukeUpJ(a,m)||key.action==="skill2"&&["idle","walk"].includes(a.pose))){
     const existing=ownsArcadeSasukeUpJ(a,m),lane=existing?a.sasukeUpJ:openArcadeSasukeUpJStrike({resources,receipts,mission:m,entry:e,attacker:a,position:fixed,target:other,command:key,enabled:t.actionEnabled});
     if(!lane||existing&&t.actionEnabled!==false&&key.action!=="sasuke-up-j-active"&&!(a.frame===306&&key.action==="skill2")){reason=existing?key.action:"sasuke-up-j-entry";return a;}
     const n=existing?lane.step(a,t,fixed.x):lane.read();if(!n){reason="sasuke-up-j-state";return a;}
     v={...fixed,...n,active:"sasuke-up-j",sasukeUpJ:lane,strike:null,child:0,cachedBodyFrame:anim?n.frame:a.cachedBodyFrame,qi:Math.min(300,a.qi+n.qiDelta)};
     for(const id of n.soundIds)playBuffer(e.arcadeSasukeUpJ.sound(id));if(n.shine)sasukeUpJShine=20;
     if(n.pose==="idle"){lane.retire();v={...v,active:"move",sasukeUpJ:null,child:3,idleFacingTicks:1};command=f({action:"idle",left:false,right:false});}
     else if(!existing&&a.pose==="walk")command=f({action:"sasuke-up-j-active",left:false,right:false});
   }else if(!landingStrike&&!jumpStepped&&i===2&&!forest&&e.id==="sasuke"&&(ownsArcadeSasukeZhao1(a,m)||key.action==="zhao1"&&["idle","walk"].includes(a.pose))){
     const existing=ownsArcadeSasukeZhao1(a,m),lane=existing?a.sasukeU:openArcadeSasukeZhao1({resources,receipts,mission:m,entry:e,attacker:a,command:key,enabled:t.actionEnabled,camera:t.camera});
     if(!lane||existing&&t.actionEnabled!==false&&key.action!=="sasuke-zhao1-active"&&!(a.frame===360&&key.action==="zhao1")){reason=existing?key.action:"sasuke-zhao1-entry";return a;}
     const n=existing?lane.step(a,t,other):lane.read();if(!n){reason="sasuke-zhao1-state";return a;}
     v={...a,...n,slot:"p2",actorSymbol:548,active:"sasuke-zhao1",sasukeU:lane,strike:null,grounded:!n.inAir,child:0,cachedBodyFrame:anim?n.frame:a.cachedBodyFrame,qi:Math.min(300,a.qi+n.qiDelta)};
     if(n.soundId)playBuffer(e.arcadeSasukeU.sound(n.soundId));
     if(n.pose==="idle"||n.pose==="handoff"){
       lane.retire();v=n.pose==="handoff"?resumeArcadeSasukeZhao1Fall(v,t):{...v,active:"move",sasukeU:null,child:3,idleFacingTicks:1};
       // The source callback has moved to a new lane. Discard the stale
       // active command while preserving the just-recorded AI decision.
       command=f({action:n.pose==="handoff"?"jump-motion":"idle",left:false,right:false});
     }
   }else if(!landingStrike&&!jumpStepped&&i===2&&!forest&&e.id==="sakura"&&(nativeSakuraAirJ||ownsArcadeSakuraSpecial(a,m)||key.action==="skill2"&&["idle","walk"].includes(a.pose)||key.action==="zhao2"&&(a.pose==="idle"||a.active==="guard")||key.action==="zhao1"&&["idle","walk"].includes(a.pose))){
     const existing=ownsArcadeSakuraSpecial(a,m),skill2=existing?a.skill2:openArcadeSakuraSpecialStrike({resources,receipts,mission:m,entry:e,attacker:nativeSakuraAirJ?a:advanceStockWalkPosition(fixed),target:other,command:key,enabled:t.actionEnabled,camera:t.camera,speedPlus:t.speedPlus??.5});
     const airGrant=existing&&(ownsArcadeSakuraSkill2(a,m)||a.active==="sakura-air-j")&&a.frame===63&&a.cachedBodyFrame===63&&a.actionState===0&&a.inAir&&!a.grounded&&
       a.pose==="jump"&&skill2.read().phase==="fall"&&t.actionEnabled!==false;
     const airMove=airGrant&&key.action==="air-move"&&!!key.left!==!!key.right;
     const airJ=airGrant&&ownsArcadeSakuraSkill2(a,m)&&key.action==="attackAIR"&&!skill2.read().airJStarted;
     if(!skill2||existing&&t.actionEnabled!==false&&key.action!==a.active+"-active"&&!airMove&&!airJ&&!(a.frame===309&&key.action==="skill2"||a.frame===411&&key.action==="zhao2"||a.frame===358&&key.action==="zhao1")){reason=existing?key.action:"sakura-"+key.action+"-entry";return a;}
     const r=existing?skill2.step(a,t,airMove||airJ?key:null):skill2.read();if(!r){reason=a.active+"-state";return a;}
     if(nativeSakuraAirJ||(airMove||airJ)&&r.phase!=="fall")command=f({action:r.active+"-active",left:false,right:false});
     const zhao2=r.active==="sakura-zhao2",zhao1=r.active==="sakura-zhao1",busy=zhao1||zhao2||r.active==="sakura-skill2"||r.active==="sakura-air-j";v={...a,...(nativeSakuraAirJ?{jumpTrack:null,airJSpent:true}:a.active==="sakura-air-j"&&!busy?{airJSpent:false}:{}),...(zhao2||a.active==="sakura-zhao2"?{steel:r.steel}:{}),...(r.recoveredFromHurt?{hurt:null,isAllowBeHit:r.isAllowBeHit,canBeHit:r.canBeHit,justHurtResume:r.justHurtResume}:{}),...(!existing&&r.fromGuard?{defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseDelay:0,guardAdvance:0,recoveryDelay:0,canBeHit:r.canBeHit,isAllowBeHit:r.isAllowBeHit,isCross:false}:{}),...Object.fromEntries(["x","y","frame","pose","active","actionState","actionLabel","facing","vecX","vecY","vec2X","vec2Y","dampingX","dampingY","damping2X","damping2Y","gravity","isApplyG","inAir","grounded","isTouchBottom","isTouchSide","platformContact"].map(k=>[k,r[k]])),skill2:busy?skill2:null,strike:null,qi:Math.min(300,a.qi+r.qiDelta),child:busy?0:3,cachedBodyFrame:!existing&&r.fromGuard&&!anim?null:anim?r.frame:a.cachedBodyFrame,idleFacingTicks:busy?0:1};
     if(existing)for(const id of r.sounds??[])playBuffer(r.phase==="air-j"?e.sakuraAirJ.sound(id):(zhao2?e.sakuraZhao2:e.sakuraSkill2).audio[id]);
     if(zhao1&&r.spawn){const shot=skill2.spawn();if(!shot){reason="sakura-zhao1-spawn";return a;}sakuraShots.push(shot);playBuffer(e.sakuraZhao1.audio[r.cue]);}
     if(zhao2&&r.shake)sakuraHeavy.startShake(r.shake,500);
     if(!busy)skill2.retire();
   }else if(jumpStepped){
     // Already rendered the original jump/fall/land controller for this wall.
   }else if(i===1&&a.active==="shikamaru-bind"){
     v=stepShikamaruVictim(fixed,t);
   }else if(i===2&&a.pose==="ground-u-fly"){
     v=advanceArcadeGroundUFly(a,t,battle.stage,groundU.floor);
     if(ownsArcadeIchigoAirUHurt(a,resources)&&v.active==="move")v={...v,arcadeAirUHurt:null};
     if(forest&&!staysOnArcadeFlyFloor(a,v)){reason="forest-platform-edge";return a;}
   }else if(i===2&&(a.pose==="dash"||key.action==="dash"&&["walk","idle"].includes(a.pose))){
     if(a.pose==="dash"&&["bisha","bishaUp","bishaSuper"].includes(key.action)){reason=key.action;return a;}
     v=a.pose==="dash"?dash.step(fixed,anim):dash.enter(fixed,key,anim);if(!v){reason="dash-entry";return a;}
   }else if(a.hurt){
     const r=a.hurt.step({worldRan:true,animation:anim,constrainedX:fixed.x});if(!r){reason="hurt-state";return a;}
     v={...v,...r,pose:r.actionState===21?"hurt":"idle",active:r.actionState===21?"hurt":"move",actionLabel:r.actionState===21?"被打":"站立",...(["sakura-zhao1-prethrow","sakura-zhao2-guard-startup","sakura-skill2-startup"].includes(a.retainedGrant)?{canBeHit:r.isAllowBeHit}: {})};
     if(r.finished){a.hurt.retire();v.hurt=null;delete v.guardBreakHold;v.idleFacingTicks=1;}
   }else if(i===2&&enemyGuard?.accepts(a,key,t)){
     if(!["guard","defense"].includes(key.action)&&t.actionEnabled!==false){reason=key.action;return a;}
     v=enemyGuard.step(fixed,key,t);guardStepped=true;
   }else if(i===1&&guard?.accepts(a,key,t)){
     if(key.attack||key.up||key.jump||key.skill||key.assist||key.dash){reason="guard-follow";return a;}
     v=guard.step(fixed,key,t);guardStepped=true;
   }else if(i===1&&groundU?.accepts(a,key,skillContext)){
     if(a.active==="ground-u"&&a.frame===280&&anim&&ownsArcadeVillageKonBuff(kon?.buff(),resources,receipts)){reason="kon-power-ground-u-entry";return a;}
     v=groundU.step(fixed,key,skillContext);
   }else{
     if(i===1&&other.pose==="ground-u-fly"&&key.attack){reason="ground-u-fly-follow";return a;}
     const simultaneousJ=i===1&&["idle","walk"].includes(a.pose)&&key.attack&&key.skill;
     const upperInput=i===1&&upJPack&&(a.active==="ichigo-up-j"||key.up&&key.attack&&!key.left&&!key.right&&(["idle","walk"].includes(a.pose)||a.actionLabel==="砍2"));
     const lowerInput=i===1&&downJPack&&(a.active==="ichigo-down-j"||key.down&&key.attack&&!key.up&&!key.left&&!key.right&&(["idle","walk"].includes(a.pose)||a.actionLabel==="砍3"&&a.frame>=173&&a.frame<=183));
     if(i===1&&(key.up&&!upperInput||key.down&&!lowerInput||key.jump||key.dash||key.skill&&!simultaneousJ&&!groundU?.pendingJ1(a,key)||key.assist)){reason="player-action";return a;}
     const sakuraFollow=i===2&&!forest&&e.id==="sakura"&&a.strike&&key.action==="follow-j",sasukeFollow=i===2&&!forest&&e.id==="sasuke"&&a.strike&&key.action==="follow-j";
     const sakuraJ3Follow=sakuraFollow&&a.pose==="j2"&&a.frame>=188&&a.frame<194,sasukeJ3Follow=sasukeFollow&&a.pose==="j2"&&a.frame>=203&&a.frame<210&&ownsArcadeSasukeJ2Strike(a.strike,m,a.frame);
     if(sakuraJ3Follow&&!(m.index===0&&e.sakuraJ3)||sasukeFollow&&a.pose==="j2"&&!(sasukeJ3Follow&&m.index===0&&e.j3&&sasukeJ3Impact&&e.j3HurtVoice)){reason="follow-j";return a;}
     if(t.actionEnabled!==false&&i===2&&!sakuraFollow&&!sasukeFollow&&!["walk","idle","attack","hurt","j1","j3","recover"].includes(key.action)){reason=key.action;return a;}
     if(i===1&&a.strike&&a.actionLabel==="砍2"&&a.frame>=152&&a.frame<160&&key.attack&&!j3Pack){reason="ichigo-j3";return a;}
     let strike=landingStrike??a.strike;
     if(!strike&&(i===1?key.attack:key.action==="attack")){
       // Actual controller pays preceding walk velocity before ground input, then doAction stops it.
       const moved=advanceStockWalkPosition(fixed);
       if(i===1&&(key.left||key.right)){
         // If allowCatch is false even a freshly buffered horizontal J selects ordinary 砍1.
         // Action state 21 rejects catch before geometry. Other ambiguous/eligible grabs remain unsupported.
         const own=body(moved),target=["idle","walk"].includes(other.pose)?body(other):null;
         if(other.actionState!==21&&(!own||!target||stockJAllowsCatch(moved,{attackerBody:own,targetBody:target,targetY:other.y,targetActionState:other.actionState}))){
           reason="direction-j-catch";return a;
         }
       }
       strike=(forest?openArcadeForestStrike:openArcadeCandidateStrike)({resources,receipts,mission:m,entry:e,seat:i,attacker:moved,input:{attack:true,...(upperInput&&key.up?{up:true}:{}),...(lowerInput&&key.down?{down:true}:{})},enabled:true,preempted:false});
       if(!strike){reason="strike-entry";return a;}v.x=moved.x;
     }
     if(strike){
       const old=a.strike||landingStrike?fixed.x:v.x;
       if(strike.step({worldRan:true,animationTick:anim,constrainedX:old,input:i===1?key:((sakuraFollow||sasukeFollow)&&a.pose==="j1"||sakuraJ3Follow||sasukeJ3Follow)?{attack:true}:{}})===null){reason="strike-entry";return a;}
       const r=strike.read(),sakuraJ3=i===2&&e.id==="sakura"&&ownsArcadeSakuraJ3Strike(strike,m,r.frame),sasukeJ2=i===2&&e.id==="sasuke"&&ownsArcadeSasukeJ2Strike(strike,m,r.frame),sasukeJ3=i===2&&e.id==="sasuke"&&ownsArcadeSasukeJ3Strike(strike,m,r.frame),attacking=active(a.id,r),recovering=a.id==="naruto_xianren"&&r.pose==="recover",busy=attacking||recovering;
       v={...v,x:r.x,y:r.y,facing:r.facing,vecX:r.vecX,vecY:0,frame:r.frame,pose:recovering?"recover":attacking?(i===1?"attack":sakuraJ3||sasukeJ3?"j3":(e.id==="sakura"&&r.pose==="j2"||sasukeJ2)?"j2":"j1"):"idle",
         active:busy?["ichigo-up-j","ichigo-down-j"].includes(r.active)?r.active:"attack":"move",...(i===1&&(r.active==="ichigo-down-j"||a.active==="ichigo-down-j")?{steel:r.active==="ichigo-down-j"&&r.steelBody===true}:{}),strike:busy?strike:null,child:busy?(a.id==="gaara"?r.child:0):3,actionLabel:recovering?"收":attacking?(i===1||e.id==="sakura"&&r.pose==="j2"||sakuraJ3||sasukeJ2||sasukeJ3?r.actionLabel:"砍1"):"站立",actionState:r.actionState,
         ...(landingStrike?{skill2:null}:{}),cachedBodyFrame:anim?r.frame:a.cachedBodyFrame,idleFacingTicks:busy?0:1};
       if(sasukeFollow&&a.pose==="j1"&&sasukeJ2)command=f({action:"j1",left:false,right:false});
       if(sakuraJ3Follow&&sakuraJ3||sasukeJ3Follow&&sasukeJ3)command=f({action:"j3",left:false,right:false});
       if(anim){
         if(i===1&&r.active==="ichigo-down-j"&&downJPack){if(r.frame===187)v.qi=Math.min(300,a.qi+10);if(r.downJCue)playBuffer(downJPack.audio[r.downJCue]);if(r.downJShake)sakuraHeavy.startShake(2,500);}
         if(i===1&&r.active==="ichigo-up-j"&&upJPack){if(r.upJCue===221){v.qi=Math.min(300,a.qi+10);playBuffer(upJPack.a.audio[221]);}else if(r.upJCue===230)playBuffer(upJPack.a.audio[230]);if(r.upJShine)upJShine=20;}
         const buffer=i===1&&r.j3Sound===149&&j3Pack?j3Pack.swing:i===1&&r.swingFrame?effect1.audio.swing:i===2&&e.id==="sakura"&&r.cue?(sakuraJ3?e.sakuraSkill2.audio[r.cue]:e.firstJ.swing(r.pose==="j2"?160:r.frame)):
           i===2&&e.id==="sasuke"&&r.soundId?(sasukeJ3?e.j3:e.firstJ).sound(r.soundId):null;if(buffer)playBuffer(buffer);if(forest&&i===2&&r.soundFrame){for(const b of e.id==="neji"?e.firstJ.sounds(r.frame):[e.firstJ.sound(r.frame)])if(b)playBuffer(b);}
       }
     }else{
       const r=stepStockWalk(advanceStockWalkPosition(fixed),{left:key.left,right:key.right,animate:anim,targetX:other.x});
       const nestedWalk=tiered&&["sasuke_xz","itachi","pain"].includes(a.id)&&r.pose==="walk",adv=Number(a.pose!=="walk")+Number(anim)+Number(anim&&a.frame===STOCK_WALK_PROFILES[a.id].loopFrame-1&&r.frame===10);
       const child=nestedWalk?(Math.max(1,a.pose==="walk"?a.child:1)-1+adv)%12+1:r.pose==="walk"?0:(a.pose==="walk"?(anim?3:2):anim?a.child%(i===1?12:e.idleFrames)+1:a.child);
       v={...v,...r,child,pose:r.pose,actionState:0,actionLabel:r.pose==="walk"?"走":"站立",cachedBodyFrame:anim?r.frame:a.cachedBodyFrame};
       const step=foot.step(v,{seat:i,world:t.outerTick,animation:anim});if(step)record(steps,step,16);
     }
   }
   if(jumpCapable&&!jumpStepped&&v.jumpTrack&&!v.jumpTrack.jumpState&&!jumpInput)v={...v,jumpTrack:null};
   if(i===1&&!guardStepped){
     v.justDefenseFrames=v.pose==="idle"&&a.pose!=="idle"?6:Math.max(0,(a.justDefenseFrames??0)-1);
     if(anim)v=stepStockGuardEnergyAnimation(v);
   }
   if(i===2&&!guardStepped){
     v.justDefenseFrames=v.pose==="idle"&&a.pose!=="idle"?6:Math.max(0,(a.justDefenseFrames??0)-1);
     if(anim)v=stepStockGuardEnergyAnimation(v);
   }
   if(i===2)sampleCpu(v,other,t,a.pose==="hurt"&&v.justHurtResume?a:undefined);
   return v;
 }
 function resolveContacts(a,b,t){
   if(kon&&!reason){const attackRate=kon.worldStep(a,t);if(attackRate!==a.attackRate)a={...a,attackRate};if(kon.cinematic())return {p1:a,p2:b};}
   if(reason||t.suppressContacts)return {p1:a,p2:b};
   if(sakuraShots.length)sakuraShots=sakuraShots.map(q=>advanceSakuraZhao1Shot(e.sakuraZhao1,q,t.animation,t.stage,{speedPlus:t.speedPlus??.5})).filter(Boolean);
   if(!t.animation)return {p1:a,p2:b};
   const airOverlap=readArcadeIchigoAirJOverlap(a,b,body(b),resources);
   const konOverlap=kon?readArcadeVillageKonOverlap(kon.state(),b,body(b),resources,receipts):null;
   if(ownsArcadeSasukeBisha(b,m)){
     const competing=!!a.strike||airOverlap||konOverlap||!!groundU?.targets().length;
     const special=sasukeBisha.contact(b,a,body(a),t,{competing,round:clock.snapshot().round});
     if(special?.boundary){reason=special.boundary;return {p1:a,p2:b};}
     if(special?.hit){const row=special.ko?special.hit:{...special.hit,tick:t.outerTick,round:clock.snapshot().round};record(contacts,row,48);return {p1:special.p1,p2:special.p2,freeze:special.freeze,contacts:[row],...(special.ko?{ko:special.ko}:{})};}
     if(competing){reason="sasuke-bisha-competing";return {p1:a,p2:b};}
   }
   if(ownsArcadeSakuraBisha(b,m)){
     const special=sakuraBisha.contact(b,a,body(a),t,{competing:!!a.strike||airOverlap||konOverlap||sakuraShots.length||groundU?.targets().length||bisha?.hasPending(),round:clock.snapshot().round});
     if(special?.boundary){reason=special.boundary;return {p1:a,p2:b};}
     if(special?.hit){const row=special.ko?special.hit:{...special.hit,tick:t.outerTick,round:clock.snapshot().round};record(contacts,row,48);
       return {p1:special.p1,p2:special.p2,freeze:special.freeze,contacts:[row],...(special.ko?{ko:special.ko}:{})};}
   }
   const flags={hitEnabled:true,simultaneous:false,earlierContact:false,sampleWall:t.outerTick,konBuff:kon?.buff()};
   const unsupportedOne=jumpCapable&&a.strike?.unsupportedHit(b,a.x),unsupportedTwo=jumpCapable&&b.strike?.unsupportedHit(a,b.x);
   if(unsupportedTwo&&!unsupportedOne&&ownsArcadeIchigoDownJStrike(a,m)&&a.steel&&e.sakuraSteelAudio&&sakuraHeavy&&
      !t.timeoutHpLocked&&!konOverlap&&!airOverlap&&!groundU?.targets().length&&!bisha?.hasPending()&&
      !a.strike.downJWouldHit(b,a.x)){
     const paid=b.strike.steelContact(a,b);
     if(paid){
       const {actor,hit}=paid,row={...hit,tick:t.outerTick,round:clock.snapshot().round};
       sakuraHeavy.mark({source:662,...hit.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});
       sakuraHeavy.flash(.2);sakuraHeavy.cue(31);playBuffer(e.sakuraSteelAudio.audio);
       record(contacts,row,48);
       return {p1:actor,p2:{...b,qi:Math.min(300,b.qi+hit.hitVO.power*.17)},freeze:stockContactEffectFreezeFrames(hit),contacts:[row]};
     }
   }
   if(unsupportedOne||unsupportedTwo){reason=(ownsArcadeIchigoDownJStrike(a,m)&&a.steel?"ichigo-down-j-steel-contact":airOverlap?"village-air-j-trade":isArcadeIchigoDashBrake(a,resources)?"village-player-dash-brake-hit":!forest?"village-air-hit":fiveKage?"five-kage-air-hit":hotSprings?"hot-springs-air-hit":uchiha?"uchiha-air-hit":"waterfall-air-hit");return {p1:a,p2:b};}
   // Bullet-vs-attack and simultaneous detached weapons are separate AS3 hitTarget paths.
   if(sakuraShots.some(q=>q.phase==="flight")&&
      (sakuraShots.some(q=>a.strike?.unsupportedSakuraShot(q,a.x))||groundU?.targets().some(q=>q.phase==="flight")||ownsArcadeIchigoAirJ(a,resources))){
     reason="sakura-zhao1-projectile-clash";return {p1:a,p2:b};
   }
   if(ownsArcadeSasukeZhao3(b,m)){
     const hit=b.sasukeZhao3.sample(b,a,body(a));
     if(a.strike?.unsupportedSasukeZhao1(b,a.x)||hit&&(airOverlap||konOverlap||groundU?.targets().length||bisha?.hasPending()||t.timeoutHpLocked)){
       reason="sasuke-zhao3-competing-contact";return {p1:a,p2:b};
     }
     if(hit?.boundary){reason=hit.boundary;return {p1:a,p2:b};}
     if(hit){
       const fly=hit.hitVO.hurtType===1,
         lift=fly?beginArcadeSasukeZhao3Fly({hit,mission:m,entry:e,victim:a,attacker:b}):beginArcadeSakuraLift({hit,mission:m,entry:e,victim:a});
       if(!lift||!sakuraHeavy){reason=fly?"sasuke-zhao3-followup-boundary":"sasuke-zhao3-lift";return {p1:a,p2:b};}
       const v={...lift,qi:Math.min(300,a.qi+hit.power*.08)},o={...b,qi:Math.min(300,b.qi+hit.power*.17),...(hit.wall?{vec2X:hit.recoil,vec2Y:0,damping2X:hit.recoilDamping,damping2Y:0}:{})};
       const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:"sasuke-zhao3",window:hit.window,attacker:"p2",target:"p1",frame:hit.frame,
         hitVO:hit.hitVO,hpBefore:hit.hpBefore,hpAfter:hit.hpAfter,hitType:3,wall:hit.wall,recoil:hit.recoil,...(hit.wall?{recoilDamping:hit.recoilDamping}:{}),
         hurtVelocity:hit.hurtVelocity,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
       if(fly){if(!isCandidateVoiceBusy()&&rng()<=1)playCandidateBuffer(e.arcadeSasukeUFly.audio[2],"hurtFly");}
       else if(!isCandidateVoiceBusy()&&rng()<=.5){const p=e.j3HurtVoice;playCandidateBuffer(p.audio[p.order[Math.floor(rng()*p.order.length)]],"hurt");}
       sakuraHeavy.mark({source:651,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sakuraHeavy.flash(.2);sakuraHeavy.startShake(6,400);sakuraHeavy.cue(9);playBuffer(e.arcadeSasukeUHeavy.audio[9]);
       record(contacts,row,48);return {p1:v,p2:o,freeze:stockHitEffectFreezeFrames(3),contacts:[row]};
     }
   }
   if(ownsArcadeSasukeDownJ(b,m)){
     const contact=b.sasukeDownJ.contact(b,a,body(a));
     if(a.strike?.unsupportedSasukeZhao1(b,a.x)||airOverlap||konOverlap){reason="sasuke-down-j-competing-contact";return {p1:a,p2:b};}
     if(contact){
       if(contact.boundary||!sasukeUpJShock||groundU?.targets().length||bisha?.hasPending()||t.timeoutHpLocked){reason="sasuke-down-j-contact-boundary";return {p1:a,p2:b};}
       const fly=beginArcadeSasukeDownJFly({hit:contact,mission:m,entry:e,victim:a,attacker:b,timeoutHpLocked:t.timeoutHpLocked});
       if(!fly){reason="sasuke-down-j-contact-boundary";return {p1:a,p2:b};}
       a.hurt?.retire();a.strike?.retire();
       const v={...fly,qi:Math.min(300,a.qi+Math.min(20,contact.power*.08))},o={...b,qi:Math.min(300,b.qi+Math.min(15,contact.power*.17))};
       const row={round:clock.snapshot().round,tick:t.outerTick,kind:"hit",sourceAction:contact.sourceAction,id:contact.hitVO.id,window:contact.window,
         attacker:"p2",target:"p1",frame:contact.frame,hpBefore:contact.hpBefore,hpAfter:contact.hpAfter,hitType:9,hitVO:contact.hitVO,wall:false,recoil:null,
         hurtVelocity:contact.hurtVelocity,hitCenter:{x:contact.rect.x+contact.rect.width/2,y:contact.rect.y+contact.rect.height/2}};
       record(contacts,row,48);return {p1:v,p2:o,freeze:stockHitEffectFreezeFrames(9),contacts:[row]};
     }
   }
   const sasukeSkill=ownsArcadeSasukeZhao1(b,m);
   if(sasukeSkill&&a.strike?.unsupportedSasukeZhao1(b,a.x)){reason="sasuke-zhao1-interruption";return {p1:a,p2:b};}
   const sasukeHit=sasukeSkill?b.sasukeU.sample(b,a,body(a),t):null;
   const sasukeUpper=ownsArcadeSasukeUpJ(b,m),sasukeUpperHit=sasukeUpper?b.sasukeUpJ.contact(a,b,t.outerTick):null;
   const skill=ownsArcadeSakuraSpecial(b,m);
   if(skill&&b.skill2.unsupportedAirHit(a,b)){reason=ownsArcadeIchigoDownJStrike(a,m)&&a.steel?"ichigo-down-j-steel-contact":airOverlap?"village-air-j-trade":isArcadeIchigoDashBrake(a,resources)?"village-player-dash-brake-hit":b.active+"-air-hit";return {p1:a,p2:b};}
   const twoSkill=skill?b.skill2.contact(a,b):null;
   if(twoSkill?.boundary){reason=twoSkill.boundary;return {p1:a,p2:b};}
   let interruption=null;
   if(skill&&a.strike?.unsupportedSakuraSpecial(b,a.x)){
     if(!twoSkill&&["sakura-zhao1","sakura-zhao2","sakura-skill2"].includes(b.active)&&!t.timeoutHpLocked&&!konOverlap&&!airOverlap&&!sakuraShots.length&&!groundU?.targets().length&&!bisha?.hasPending()&&!ownsArcadeVillageKonBuff(kon?.buff(),resources,receipts))
       interruption=a.strike.contact(b,{...flags,attackerX:a.x,sakuraZhao1Interruption:b.active==="sakura-zhao1",sakuraZhao2Interruption:b.active==="sakura-zhao2",sakuraSkill2Interruption:b.active==="sakura-skill2"});
     if(!interruption){reason=twoSkill?b.active+"-trade":b.active+"-interruption";return {p1:a,p2:b};}
   }
   if(airOverlap&&ownsArcadeVillageKonBuff(kon?.buff(),resources,receipts)){reason="kon-power-air-j";return {p1:a,p2:b};}
   const one=interruption??(airOverlap?readArcadeIchigoAirJContact({attacker:a,victim:b,mission:m,entry:e,resources,receipts,animation:t.animation,sampleWall:t.outerTick}):a.strike?.contact(b,{...flags,attackerX:a.x})),two=sasukeUpperHit??sasukeHit??twoSkill??b.strike?.contact(a,{...flags,attackerX:b.x});
   if(sasukeUpper&&(one||airOverlap||konOverlap||sasukeUpperHit&&(groundU?.targets().length||bisha?.hasPending()))){reason="sasuke-up-j-contact-boundary";return {p1:a,p2:b};}
   if(airOverlap&&!one){reason="village-air-j-contact";return {p1:a,p2:b};}
   if(sakuraShots.length){
     const target=body(a),edges=target&&{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height};
     const overlaps=sakuraShots.map((shot,index)=>({index,result:readArcadeSakuraZhao1ShotContact({resources,receipts,mission:m,entry:e,shot,victim:a,body:edges,animation:t.animation,sampleWall:t.outerTick})})).filter(q=>q.result);
     if(overlaps.length){
       const {index,result}=overlaps[0];
       if(overlaps.length>1||one||two||konOverlap||airOverlap||groundU?.targets().length||bisha?.hasPending()||t.timeoutHpLocked||result.boundary){reason="sakura-zhao1-contact-boundary";return {p1:a,p2:b};}
       const {hit,updated}=result,h=beginArcadeCandidateHurt({resources,receipts,hit,entry:e,mission:m,victim:a});if(!h){reason="sakura-zhao1-hurt";return {p1:a,p2:b};}
       a.hurt?.retire();a.strike?.retire();sakuraShots[index]=updated;
       const v={...a,...h.read(),pose:"hurt",active:"hurt",actionLabel:"被打",strike:null,hurt:h,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,
         retainedGrant:a.pose==="hurt"?a.retainedGrant:a.pose,retainedGrantFrame:a.pose==="hurt"?a.retainedGrantFrame:a.frame,qi:Math.min(300,a.qi+2.4)};
       const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:hit.sourceAction,attacker:"p2",target:"p1",frame:hit.frame,bulletSymbol:hit.cloneSymbol,hitVO:hit.hitVO,remaining:updated.left,hpBefore:a.hp,hpAfter:v.hp,hitType:hit.hitVO.hitType,wall:hit.wall,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
       record(contacts,row,48);return {p1:v,p2:{...b,qi:Math.min(300,b.qi+3)},freeze:stockHitEffectFreezeFrames(1),contacts:[row]};
     }
   }
   if(konOverlap){
     if(one||two){reason="kon-simultaneous-hit";return {p1:a,p2:b};}
     const hit=readArcadeVillageKonContact({kon:kon.state(),victim:b,mission:m,entry:e,resources,receipts,animation:t.animation,sampleWall:t.outerTick});
     if(!hit||t.timeoutHpLocked){reason="kon-contact-boundary";return {p1:a,p2:b};}
     const hurt=beginArcadeCandidateHurt({resources,receipts,hit,entry:e,mission:m,victim:b});if(!hurt){reason="kon-hurt-boundary";return {p1:a,p2:b};}
     b.hurt?.retire();b.strike?.retire();
     const v={...b,...hurt.read(),pose:"hurt",active:"hurt",actionLabel:"被打",strike:null,hurt,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,retainedGrant:b.pose==="hurt"?b.retainedGrant:b.pose,retainedGrantFrame:b.pose==="hurt"?b.retainedGrantFrame:b.frame,qi:Math.min(300,b.qi+.8)};
     const o={...a,qi:Math.min(300,a.qi+1.5)};
     score=addStockSingleArcadeHitScore(score,{mode:20,keyMode:m.keyMode,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:21,hitVO:hit.hitVO});
     const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:hit.sourceAction,attacker:"kon",owner:"p1",target:"p2",frame:hit.frame,hpAfter:hit.hpAfter,hitType:2,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
     record(contacts,row,48);return {p1:o,p2:v,freeze:3,contacts:[row]};
   }
   if(one&&two){
     if(sasukeHit){reason="sasuke-zhao1-trade";return {p1:a,p2:b};}
     const trade=resolveArcadeSakuraJ1Trade({p1:a,p2:b,one,two,t,mission:m,entry:e,resources,receipts,round:clock.snapshot().round,score});
     if(!trade){reason="trade";return {p1:a,p2:b};}
     score=trade.score;for(const row of trade.contacts)record(contacts,row,48);return trade;
   }
   const hit=one||two;if(!hit)return {p1:a,p2:b};
   if(hit.powerBoundary){reason="kon-power-contact-boundary";return {p1:a,p2:b};}
   const owner=one?a:b,victim=one?b:a,where=one?"p2":"p1";
   const sasukeUpperBodyHit=hit.sourceAction==="sasuke-up-j";
   if(sasukeUpperBodyHit){
     if(hit.hitVO.hurtType===1){
       const v0=!one&&sasukeUpper&&sasukeUpJShock&&!groundU?.targets().length&&!bisha?.hasPending()&&!konOverlap&&beginArcadeSasukeUpJFly({resources,receipts,mission:m,entry:e,hit,victim,attacker:owner,sampleWall:t.outerTick,timeoutHpLocked:t.timeoutHpLocked});
       if(!v0){reason="sasuke-up-j-heavy-boundary";return {p1:a,p2:b};}
       victim.hurt?.retire();victim.strike?.retire();
       const v={...v0,qi:Math.min(300,victim.qi+hit.power*.08)},o={...owner,...(hit.wall?{vec2X:hit.recoil,vec2Y:0,damping2X:hit.recoilDamping,damping2Y:0}:{}),qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
       const row={round:clock.snapshot().round,tick:t.outerTick,kind:"hit",sourceAction:hit.sourceAction,id:hit.hitVO.id,window:hit.window,attacker:"p2",target:"p1",frame:hit.frame,hpBefore:hit.hpBefore,hpAfter:hit.hpAfter,hitType:9,hitVO:hit.hitVO,wall:hit.wall,recoil:hit.recoil,...(hit.wall?{recoilDamping:hit.recoilDamping}:{}),hurtVelocity:{x:v.vecX,y:v.vecY},hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
       record(contacts,row,48);return {p1:v,p2:o,freeze:stockHitEffectFreezeFrames(9),contacts:[row]};
     }
     if(one||!sasukeUpper||!victim.grounded||victim.inAir||!victim.isTouchBottom||victim.y!==battle.stage.playerBottom||
       !["idle","walk","hurt"].includes(victim.pose)||victim.defending!==false||victim.steel!==false||victim.hurtOverride!==false||
       victim.defenseRate!==1||victim.flatDefense!==0||hit.hpAfter<=0||t.timeoutHpLocked||hit.wall&&hit.recoil===null){
        reason="sasuke-up-j-contact-boundary";return {p1:a,p2:b};}
   }
   if(hit.sourceAction==="ichigo-down-j"){
     if(!one||!downJPack||t.timeoutHpLocked||victim.y!==battle.stage.playerBottom||!groundU||!sakuraHeavy){reason="ichigo-down-j-contact-boundary";return {p1:a,p2:b};}
     const interrupted=victim.strike?.sakuraJ1InterruptionState(victim,m);
     const v=startStockArcadeIchigoDownJFly(victim,hit,interrupted);
     if(!v||!claimArcadeCandidateHit(hit,m,e,victim)){reason="ichigo-down-j-contact-boundary";return {p1:a,p2:b};}
     victim.hurt?.retire();victim.strike?.retire();command=f({action:"hurt",left:false,right:false});
     const o={...owner,qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
     const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:hit.sourceAction,attacker:"p1",target:"p2",frame:hit.frame,hpAfter:v.hp,hitType:3,...(interrupted?{interruptedAction:"sakura-j1",interruptedFrame:interrupted.frame}:{}),hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
     if(!isCandidateVoiceBusy())rng();
     sakuraHeavy.mark({source:651,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sakuraHeavy.flash(.2);sakuraHeavy.startShake(6,400);sakuraHeavy.cue(9);playBuffer(e.sakuraHeavy.audio[9]);
     score=addStockSingleArcadeHitScore(score,{mode:20,keyMode:m.keyMode,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:22,hitVO:hit.hitVO});
     record(contacts,row,48);return {p1:o,p2:{...v,strike:null},freeze:stockHitEffectFreezeFrames(3),contacts:[row]};
   }
   if(hit.sourceAction==="ichigo-up-j"){
     if(!one||!upJPack||victim.active==="guard"||hit.wall||hit.hpAfter===0||t.timeoutHpLocked||!victim.isTouchBottom||victim.y!==battle.stage.playerBottom){reason="ichigo-up-j-contact-boundary";return {p1:a,p2:b};}
     if(hit.hitVO.hitType===4){
       const lift=beginArcadeIchigoUpJHurt({hit,victim,mission:m,entry:e,resources,receipts});if(!lift){reason="ichigo-up-j-hurt";return {p1:a,p2:b};}
       victim.hurt?.retire();victim.strike?.retire();command=f({action:"hurt",left:false,right:false});
       const v={...lift,qi:Math.min(300,victim.qi+Math.min(20,hit.power*.08))},o={...owner,qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
       const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:hit.sourceAction,attacker:"p1",target:"p2",frame:hit.frame,hpAfter:hit.hpAfter,hitType:4,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
       upJFx.mark({source:690,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});upJFx.cue(3);playBuffer(effect2.audio.hit);
       score+=hit.power*(m.keyMode===0?1:.8);record(contacts,row,48);return {p1:o,p2:v,freeze:stockHitEffectFreezeFrames(4),contacts:[row]};
     }
   }
   if(hit.sourceAction==="ichigo-j3"){
     if(!one||!j3Pack||victim.active==="guard"||hit.wall||hit.hpAfter===0||t.timeoutHpLocked){reason="ichigo-j3-contact-boundary";return {p1:a,p2:b};}
     const lift=beginArcadeIchigoJ3Lift({hit,victim,mission:m,entry:e,resources,receipts});if(!lift){reason="ichigo-j3-lift-admission";return {p1:a,p2:b};}
     victim.hurt?.retire();victim.strike?.retire();command=f({action:"hurt",left:false,right:false});
     const v={...lift,qi:Math.min(300,victim.qi+Math.min(20,hit.power*.08))},o={...owner,qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
     const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:hit.sourceAction,attacker:"p1",target:"p2",frame:hit.frame,hpAfter:hit.hpAfter,hitType:hit.hitVO.hitType,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
     // Source Sakura has no registered hurt voice. Its original heavy-hit
     // probability is still drawn before the empty voice list is observed.
     if(!isCandidateVoiceBusy())rng();
     j3Fx.mark({source:507,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});j3Fx.flash(.2);j3Fx.startShake(6,400);j3Fx.cue(29);playBuffer(j3Pack.impact.voice);
     score+=hit.power*(m.keyMode===0?1:.8);record(contacts,row,48);return {p1:o,p2:v,freeze:stockHitEffectFreezeFrames(row.hitType),contacts:[row]};
   }
   if(hit.sourceAction==="ichigo-air-j"){
     if(t.timeoutHpLocked){reason="village-air-j-timeout";return {p1:a,p2:b};}
     const h=beginArcadeIchigoAirJGroundHurt({hit,victim,mission:m,entry:e,resources,receipts});if(!h){reason="village-air-j-hurt";return {p1:a,p2:b};}
     victim.hurt?.retire();victim.strike?.retire();
     const v={...h,qi:Math.min(300,victim.qi+Math.min(20,hit.power*.08))},o={...owner,qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
     score+=hit.power*(m.keyMode===0?1:.8);
     const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:hit.sourceAction,attacker:"p1",target:"p2",frame:hit.frame,hpAfter:hit.hpAfter,hitType:hit.hitVO.hitType,
       hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
     record(contacts,row,48);return {p1:o,p2:v,freeze:3,contacts:[row]};
   }
   if(hit.sourceAction==="sasuke-zhao1"){
     const priorLift=ownsArcadeSakuraLift(victim,m)&&victim.active==="suigetsu-hurt",viable=(!victim.inAir&&victim.grounded&&victim.isTouchBottom&&["idle","walk","hurt"].includes(victim.pose)||priorLift);
     if(!viable||victim.defending||victim.steel||victim.hurtOverride||victim.defenseRate!==1||victim.flatDefense!==0||hit.wall||hit.hpAfter<=0||t.timeoutHpLocked||groundU?.targets().length||konOverlap||bisha?.hasPending()){reason="sasuke-zhao1-contact-boundary";return {p1:a,p2:b};}
     const fly=hit.hitVO.hurtType===1,v0=fly?beginArcadeSasukeZhao1Fly({hit,mission:m,entry:e,victim}):beginArcadeSakuraLift({hit,mission:m,entry:e,victim});
     if(!v0){reason="sasuke-zhao1-hurt";return {p1:a,p2:b};}
     victim.hurt?.retire();victim.strike?.retire();
     const v={...v0,qi:Math.min(300,victim.qi+hit.power*.08)},o={...owner,qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
     const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:hit.sourceAction,id:hit.id,attacker:"p2",target:"p1",frame:hit.frame,hpBefore:victim.hp,hpAfter:hit.hpAfter,hitType:hit.hitType,hurtVelocity:hit.hurtVelocity,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
     if(fly){
       playCandidateBuffer(e.arcadeSasukeUFly.audio[2],"hurtFly");
       sakuraHeavy.mark({source:651,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sakuraHeavy.flash(.2);sakuraHeavy.startShake(6,400);sakuraHeavy.cue(9);playBuffer(heavy.audio[9]);
     }
     record(contacts,row,48);return {p1:v,p2:o,freeze:stockHitEffectFreezeFrames(hit.hitType),contacts:[row]};
   }
   if(["sakura-skill2","sakura-zhao2","sakura-air-j"].includes(hit.sourceAction)){
     const wallFollow=hit.wall&&ownsArcadeSakuraSpecialWallHit(hit,m,e,victim,owner);
     if(hit.sourceAction==="sakura-skill2"&&hit.hpAfter===0&&!one&&!hit.wall&&!forest&&!t.timeoutHpLocked&&
        !sakuraShots.length&&!groundU?.targets().length&&!bisha?.hasPending()&&!konOverlap&&!(kon&&(kon.state()?.active||kon.buff()&&!kon.buff().finished))){
       const d=beginArcadeCandidateGroundKo({resources,receipts,mission:m,entry:e,hit,victim,attacker:owner,autoEndRoundAble:t.actionEnabled,endLocked:battle.phase!=="battle",isTimerOver:clock.snapshot().isTimerOver,allowLoseHPBefore:!t.timeoutHpLocked});
       if(d?.sakuraSkill2Middle===true){
         const v={...victim,hp:0,alive:false,isAlive:false,active:"hurt",pose:"ko-hurt",actionState:21,actionLabel:"被打",frame:d.frame,phase:d.phase,cachedBodyFrame:null,
           hitGap:4,isAllowBeHit:false,canBeHit:false,vecX:d.hurtVelocity.x,vecY:d.hurtVelocity.y,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
           isApplyG:true,sakuraLift:null,strike:null,hurt:null,qi:Math.min(300,victim.qi+2.4)};
         const o={...owner,qi:Math.min(300,owner.qi+5.1)};
         const row={round:clock.snapshot().round,tick:t.outerTick,kind:"ko",sourceAction:hit.sourceAction,window:hit.window,attacker:"p2",target:"p1",frame:hit.frame,
           hpBefore:hit.hpBefore,hpAfter:0,hitType:2,hitVO:hit.hitVO,wall:false,recoil:null,hurtVelocity:d.hurtVelocity,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
         record(contacts,row,48);return {p1:v,p2:o,ko:d,contacts:[row],freeze:3};
       }
     }
     if(hit.sourceAction==="sakura-air-j"&&(one||konOverlap||airOverlap||sakuraShots.length||groundU?.targets().length||bisha?.hasPending())||victim.active==="guard"||hit.wall&&!wallFollow||wallFollow&&(sakuraShots.length||groundU?.targets().length||bisha?.hasPending())||hit.hpAfter===0||t.timeoutHpLocked){reason=hit.sourceAction+"-contact-boundary";return {p1:a,p2:b};}
     const lift=beginArcadeSakuraLift({hit,mission:m,entry:e,victim});if(!lift){reason=hit.sourceAction+"-lift";return {p1:a,p2:b};}
     victim.hurt?.retire();victim.strike?.retire();const v={...lift,qi:Math.min(300,victim.qi+Math.min(20,hit.power*.08))},o={...owner,...(wallFollow?{vec2X:hit.recoil,vec2Y:0,damping2X:hit.recoilDamping,damping2Y:0}:{}),qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
     const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:hit.sourceAction,window:hit.window,attacker:"p2",target:"p1",frame:hit.frame,hpAfter:hit.hpAfter,hitType:hit.hitVO.hitType,...(wallFollow||hit.sourceAction==="sakura-air-j"?{wall:hit.wall,recoil:hit.recoil,...(hit.wall?{recoilDamping:hit.recoilDamping}:{}),hitVO:hit.hitVO,hpBefore:hit.hpBefore,hurtVelocity:{x:v.vecX,y:v.vecY}}:{}),hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
     if(row.hitType===3&&!isCandidateVoiceBusy()&&rng()<=.5){const p=e.sakuraHurtVoice;playCandidateBuffer(p.audio[p.order[Math.floor(rng()*p.order.length)]],"hurt");}
     if(row.hitType===3){sakuraHeavy.mark({source:651,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sakuraHeavy.flash(.2);sakuraHeavy.startShake(6,400);sakuraHeavy.cue(9);playBuffer(e.sakuraHeavy.audio[9]);}
     record(contacts,row,48);return {p1:v,p2:o,freeze:row.hitType===3?24:3,contacts:[row]};
   }
   const sakuraJ3Hit=hit.sourceAction==="sakura-j3";
   const sasukeJ3Hit=hit.sourceAction==="sasuke-j3";
   const sasukeJ3Wall=sasukeJ3Hit&&hit.wall&&!one&&!forest&&!t.timeoutHpLocked&&!groundU?.targets().length&&!bisha?.hasPending()&&!konOverlap&&
     readArcadeSasukeJ3WallRehit({resources,receipts,hit,entry:e,mission:m,victim,attacker:owner,sampleWall:t.outerTick});
   if(sasukeJ3Hit&&(one||forest||e.id!=="sasuke"||!ownsArcadeSasukeJ3Strike(owner.strike,m,owner.frame)||!sasukeJ3Impact||!e.j3HurtVoice||victim.active==="guard"||!["idle","walk","hurt"].includes(victim.pose)||!victim.grounded||victim.inAir||!victim.isTouchBottom||victim.y!==battle.stage.playerBottom||hit.wall&&!sasukeJ3Wall||hit.hpAfter<=0||t.timeoutHpLocked)){reason="sasuke-j3-contact-boundary";return {p1:a,p2:b};}
   if(sakuraJ3Hit&&(one||forest||e.id!=="sakura"||!ownsArcadeSakuraJ3Strike(owner.strike,m,owner.frame)||!sakuraHeavy||!e.sakuraHurtVoice||victim.active==="guard"||![ "idle","walk","hurt"].includes(victim.pose)||!victim.grounded||victim.inAir||!victim.isTouchBottom||victim.y!==battle.stage.playerBottom||hit.hpAfter<=0||t.timeoutHpLocked)){reason="sakura-j3-contact-boundary";return {p1:a,p2:b};}
   if(victim.active==="guard"){
     const block=(one?enemyGuard:guard)?.contact(victim,owner,hit,()=>(forest?beginArcadeForestHurt:beginArcadeCandidateHurt)({
       resources,receipts,hit,entry:e,mission:m,victim,guardBreak:true,attacker:owner}));
     if(!block||block.boundary){reason="guard-break-or-chip";return {p1:a,p2:b};}
     if(!block.unblocked){
       const o={...owner,...(hit.recoil===null?{}:{vec2X:hit.recoil}),qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
       const row={round:clock.snapshot().round,tick:t.outerTick,kind:block.receipt.kind,attacker:owner.slot,target:where,frame:hit.frame,hpAfter:block.actor.hp,
         energyAfter:block.actor.energy,chip:block.receipt.chip,...(block.receipt.kind==="guard-break"?{extraChip:block.receipt.extraChip}:{}),hitType:hit.hitVO.hitType,hitCenter:block.center};
       record(contacts,row,48);return {p1:one?o:block.actor,p2:one?block.actor:o,freeze:row.kind==="guard-break"?30:3,contacts:[row]};
     }
   }
   if(victim.pose==="dash")dash.interrupt(victim);
   if(hit.hpAfter===0){
     if(sakuraShots.length){reason="sakura-zhao1-round-transition";return {p1:a,p2:b};}
     if(bisha?.hasPending()){reason="bisha-round-transition";return {p1:a,p2:b};}
     if(kon&&(kon.state()?.active||kon.buff()&&!kon.buff().finished)){reason="kon-round-transition";return {p1:a,p2:b};}
     const d=beginArcadeCandidateGroundKo({resources,receipts,mission:m,entry:e,hit,victim,attacker:owner,autoEndRoundAble:t.actionEnabled,endLocked:battle.phase!=="battle",isTimerOver:clock.snapshot().isTimerOver,allowLoseHPBefore:!t.timeoutHpLocked});if(!d){reason="ground-ko";return {p1:a,p2:b};}
     victim.hurt?.retire();victim.strike?.retire();
     const dead={...victim,hp:0,alive:false,actionState:21,pose:"ko-hurt",frame:d.frame,phase:d.phase,vecX:d.hurtVelocity.x,vecY:0,strike:null,hurt:null,qi:Math.min(300,victim.qi+Math.min(20,hit.power*.08))};
     const o={...owner,...(hit.recoil===null?{}:{vec2X:hit.recoil}),qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
     if(one)score+=(hit.power+(owner.hp===owner.hpMax?20000:3000))*(m.keyMode===0?1:.8);
     const row={round:clock.snapshot().round,tick:t.outerTick,kind:"ko",wall:hit.wall,recoil:hit.recoil,attacker:owner.slot,target:where,frame:hit.frame,hpAfter:0,hitType:hit.hitVO.hitType,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}};
     record(contacts,row,48);return {p1:one?o:dead,p2:one?dead:o,ko:d,contacts:[row],freeze:3};
   }
   const h=(forest?beginArcadeForestHurt:beginArcadeCandidateHurt)({resources,receipts,hit,entry:e,mission:m,victim,attacker:owner,sampleWall:t.outerTick});if(!h){reason="hurt-boundary";return {p1:a,p2:b};}
   if(interruption){
     if(!(hit.sourceAction==="sakura-skill2-interruption"?victim.skill2.retireSkill2Startup():hit.sourceAction==="sakura-zhao2-interruption"?victim.skill2.retireGuardStartup():victim.skill2.retireBeforeThrow())){reason=hit.sourceAction+"-retire";return {p1:a,p2:b};}
     command=f({action:"hurt",left:false,right:false});
   }
   victim.hurt?.retire();victim.strike?.retire();const r=h.read();
   const v={...victim,...r,guardBreakHold:undefined,pose:"hurt",active:"hurt",actionLabel:"被打",strike:null,hurt:h,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,retainedGrant:victim.pose==="hurt"?victim.retainedGrant:victim.pose,retainedGrantFrame:victim.pose==="hurt"?victim.retainedGrantFrame:victim.frame,
     qi:Math.min(300,victim.qi+Math.min(20,hit.power*.08)),...(interruption?{skill2:null,retainedGrant:hit.sourceAction==="sakura-skill2-interruption"?"sakura-skill2-startup":hit.sourceAction==="sakura-zhao2-interruption"?"sakura-zhao2-guard-startup":"sakura-zhao1-prethrow",retainedGrantFrame:hit.interruptedFrame,canBeHit:false,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0}: {})},o={...owner,...(hit.recoil===null?{}:{vec2X:hit.recoil}),...(sasukeUpperBodyHit&&hit.wall?{damping2X:hit.recoilDamping,vec2Y:0,damping2Y:0}:sasukeJ3Wall?{damping2X:sasukeJ3Wall.dampingX,vec2Y:0,damping2Y:0}:interruption&&hit.wall?{damping2X:hit.recoilDamping,vec2Y:0,damping2Y:0}:{}),qi:Math.min(300,owner.qi+Math.min(15,hit.power*.17))};
   if(one)score+=hit.power*(m.keyMode===0?1:.8);
   const row={round:clock.snapshot().round,tick:t.outerTick,...(interruption?{sourceAction:hit.sourceAction,interruptedFrame:hit.interruptedFrame,recoilDamping:hit.recoilDamping,hitVO:hit.hitVO,hpBefore:hit.hpBefore,hurtVelocity:{x:hit.pushX,y:0}}:{}),...(hit.sourceAction==="ichigo-up-j"||hit.sourceAction==="sasuke-j2"||sakuraJ3Hit||sasukeJ3Hit?{sourceAction:hit.sourceAction,...(hit.sourceAction==="sasuke-j2"?{window:hit.window}: {}),...(sakuraJ3Hit||sasukeJ3Hit?{hitVO:hit.hitVO,hpBefore:hit.hpBefore,hurtVelocity:{x:hit.pushX,y:0}}:{})}:{}),wall:hit.wall,recoil:hit.recoil,...(sasukeUpperBodyHit?{sourceAction:hit.sourceAction,window:hit.window,hitVO:hit.hitVO,hpBefore:hit.hpBefore,hurtVelocity:{x:hit.pushX,y:0},...(hit.wall?{recoilDamping:hit.recoilDamping}:{})}:{}),...(sasukeJ3Wall?{recoilDamping:sasukeJ3Wall.dampingX}:{}),attacker:owner.slot,target:where,frame:hit.frame,hpAfter:hit.hpAfter,hitType:hit.hitVO.hitType,
     hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2},...(hit.ownerAttackRate?{ownerAttackRate:hit.ownerAttackRate,damage:hit.damage}:{})};
   if(sasukeJ3Hit){
     if(!isCandidateVoiceBusy()&&rng()<=.5){const p=e.j3HurtVoice;playCandidateBuffer(p.audio[p.order[Math.floor(rng()*p.order.length)]],"hurt");}
     j3Fx.mark({source:507,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});j3Fx.flash(.2);j3Fx.startShake(6,400);j3Fx.cue(29);playBuffer(sasukeJ3Impact.voice);
   }
   if(sakuraJ3Hit){
     if(!isCandidateVoiceBusy()&&rng()<=.5){const p=e.sakuraHurtVoice;playCandidateBuffer(p.audio[p.order[Math.floor(rng()*p.order.length)]],"hurt");}
     sakuraHeavy.mark({source:651,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sakuraHeavy.flash(.2);sakuraHeavy.startShake(6,400);sakuraHeavy.cue(9);playBuffer(e.sakuraHeavy.audio[9]);
   }
   record(contacts,row,48);return {p1:one?o:v,p2:one?v:o,freeze:sakuraJ3Hit||sasukeJ3Hit?stockHitEffectFreezeFrames(hit.hitVO.hitType):3,contacts:[row]};
 }
 const fx=[effect1,effect2].map((p,i)=>createFx({atlas:p.atlas,frames:p.frames,hitType:i+1,play:key=>playBuffer(p.audio[key]),random:rng}));
 function drawActor(ctx,a){
   const x=a.renderX??a.x,y=a.renderY??a.y;
   if(ownsArcadeSasukeBishaFatal(a.koDeath,m,e)&&drawFirstFormLaunch(ctx,{...a,renderX:x,renderY:y},{fly:e.arcadeSasukeUFly,ko:koPack.cardArt},ko?.tintedImage))return true;
   if(ownsArcadeSakuraBishaFatal(a.koDeath,m,e)&&drawFirstFormLaunch(ctx,{...a,renderX:x,renderY:y},{fly:e.sakuraBishaFly,ko:koPack.cardArt}))return true;
   if(a.timeline){
     if(a.id===e.id)return drawCandidateRoundActor(e,ctx,a);
     const role=a.timeline,frame=a.visualFrame;
     const cel=role==="victory"?winnerArt.find(winnerArt.pack,a.id,frame,a.childFrame):role==="ko-actor"?koPack.cardArt.actor.ichigo.find(c=>c.frame===frame):findOriginalLocal2pCell(resources.p1.reciprocal,"ichigo","hurt",frame);
     if(!cel)return false;const image=role==="victory"?winnerArt.pack.images.ichigo:role==="ko-actor"?koPack.cardArt.images.ichigo:resources.p1.reciprocal.images.ichigo;
     ctx.save();ctx.translate(x,y);ctx.scale(a.facing,1);ctx.drawImage(image,cel.sx,cel.sy,cel.sw,cel.sh,cel.x,cel.y,cel.width,cel.height);ctx.restore();return true;
   }
   if(a.id===e.id){
     if(villageDifficulty&&a.pose==="jump"&&!ownsArcadeSakuraSpecial(a,m))return e.id==="sakura"?e.movement.draw(ctx,{...a,x,y,child:0}):e.movement.draw(ctx,a.frame,a.child,x,y,a.facing);
     if(tiered&&(a.pose==="jump"||["sasuke_xz","itachi","pain"].includes(a.id)&&a.pose==="walk"))return e.movement.draw(ctx,a.frame,x,y,a.facing,Math.max(0,a.child-1));
     if(enemyGuard?.draw(ctx,a,x,y))return true;
     if(ownsArcadeSasukeDownJ(a,m))return e.arcadeSasukeDownJ.draw(ctx,a.frame,x,y,a.facing,{glow:a.sasukeDownJ.read().glow});
     if(ownsArcadeSasukeUpJ(a,m))return e.arcadeSasukeUpJ.draw(ctx,a.frame,x,y,a.facing);
     if(ownsArcadeSasukeZhao1(a,m))return e.arcadeSasukeU.draw(ctx,a.frame,x,y,a.facing);
     if(ownsArcadeSasukeZhao3(a,m))return e.arcadeSasukeUpU.draw(ctx,a.frame,x,y,a.facing);
     if(ownsArcadeSasukeBisha(a,m))return sasukeBisha.drawActor(ctx,{...a,x,y});
     if(ownsArcadeSakuraBisha(a,m))return sakuraBisha.drawActor(ctx,{...a,x,y});
     if(ownsArcadeSakuraSpecial(a,m))return a.active==="sakura-zhao1"?e.sakuraZhao1.drawActor(ctx,{...a,x,y}):a.active==="sakura-zhao2"?e.sakuraZhao2.draw(ctx,{...a,x,y}):a.skill2.read().phase==="air-j"?e.sakuraAirJ.draw(ctx,{...a,x,y}):a.frame>=309?e.sakuraSkill2.draw(ctx,{...a,x,y}):e.movement.draw(ctx,{...a,x,y,child:0});
     if(a.pose==="ground-u-fly"){
       if(e.id==="sakura")return e.actor.reactions.draw(ctx,{...a,x,y});
       if(forest)return e.reactions.draw(ctx,a.frame,x,y,a.facing,e.id==="neji"?0:Math.max(0,a.child-1));
       return e.actor.draw(ctx,a.frame,x,y,a.facing,Math.max(0,a.child-1));
     }
     if(forest){if(a.pose==="dash")return e.dash.draw(ctx,{...a,x,y});if(a.pose==="hurt")return e.reactions.draw(ctx,a.frame,x,y,a.facing,0);
       if(a.pose==="j1"||a.id==="naruto_xianren"&&a.pose==="recover")return e.firstJ.draw(ctx,a.frame,x,y,a.facing,a.id==="gaara"?a.strike?.read().child??0:0);return e.draw(ctx,{...a,x,y});}
     if(a.pose==="dash")return e.dash.draw(ctx,{...a,x,y});
     if(a.pose==="j2"&&e.id==="sakura")return e.sakuraJ2.draw(ctx,{...a,x,y});
     if(a.pose==="j3"&&e.id==="sasuke"&&ownsArcadeSasukeJ3Strike(a.strike,m,a.frame))return e.j3.draw(ctx,a.frame,x,y,a.facing);
     if(a.pose==="j3"&&e.id==="sakura"&&ownsArcadeSakuraJ3Strike(a.strike,m,a.frame))return e.sakuraJ3.draw(ctx,{...a,x,y});
     if(a.pose==="j2"&&e.id==="sasuke"&&ownsArcadeSasukeJ2Strike(a.strike,m,a.frame))return e.j2.draw(ctx,a.frame,x,y,a.facing);
     if(a.pose==="j1")return e.id==="sakura"?e.firstJ.draw(ctx,{...a,x,y}):e.firstJ.draw(ctx,a.frame,x,y,a.facing);
     if(a.pose==="hurt")return e.id==="sakura"?e.actor.reactions.draw(ctx,{...a,x,y}):e.actor.draw(ctx,a.frame,x,y,a.facing);
     return e.id==="sakura"?e.movement.draw(ctx,{...a,x,y}):e.movement.draw(ctx,a.frame,a.child,x,y,a.facing);
   }
   if(ownsArcadeSakuraBishaVictim(a,m)&&drawFirstFormLaunch(ctx,{...a,renderX:x,renderY:y},{fly:e.sakuraBishaFly,ko:koPack.cardArt}))return true;
   if((ownsArcadeSasukeUpJFly(a,m)||ownsArcadeSasukeBishaVictim(a,m))&&drawFirstFormLaunch(ctx,{...a,renderX:x,renderY:y},{fly:e.arcadeSasukeUFly,ko:koPack.cardArt},sasukeUpJShock?.tintedImage))return true;
   if(ownsArcadeSasukeZhao1Fly(a,m)&&drawFirstFormLaunch(ctx,{...a,renderX:x,renderY:y},{fly:e.arcadeSasukeUFly,ko:koPack.cardArt}))return true;
   if(itachiAssistMedia?.drawVictim(ctx,a)||tsunateMedia?.drawVictim(ctx,a))return true;
   if(ownsArcadeIchigoAirU(a,resources))return resources.p1.arcadeAirU.draw(ctx,{...a,renderX:x,renderY:y});
   if(ownsArcadeIchigoGroundBisha(a,resources))return bisha.drawActor(ctx,{...a,renderX:x,renderY:y});
   if(ownsArcadeIchigoAirJ(a,resources))return resources.p1.arcadeAirJ.draw(ctx,{...a,renderX:x,renderY:y});
   if(playerDash?.drawActor(ctx,a,x,y)||guard?.draw(ctx,a,x,y)||groundU?.drawActor(ctx,a,x,y))return true;
   if((jumpCapable||ownsArcadeSakuraLift(a,m))&&a.pose==="jump"){
     const p=resources.p1.jump,c=findOriginalJumpCell(p,"ichigo",a.frame,a.active==="suigetsu-fall"?a.childFrame:a.active==="suigetsu-land"?0:a.child);if(!c)return false;
     ctx.save();ctx.translate(x,y);ctx.scale(a.facing,1);ctx.drawImage(p.images.ichigo,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();return true;
   }
   if(a.active==="ichigo-down-j"&&downJPack){ctx.save();try{if(a.steel){ctx.shadowColor="white";ctx.shadowBlur=10;}return downJPack.draw(ctx,{...a,renderX:x,renderY:y});}finally{ctx.restore();}}
   if(a.active==="ichigo-up-j"&&upJPack)return upJPack.a.draw(ctx,{...a,renderX:x,renderY:y});
   if(a.actionLabel==="砍3"&&a.pose==="attack"&&j3Pack)return j3Pack.draw(ctx,{...a,renderX:x,renderY:y});
   const p=resources.p1,attack=a.pose==="attack",chain=attack&&a.actionLabel==="砍2",hurt=a.pose==="hurt";
   const cel=chain?findOriginalSecondJCell(p.chain,"ichigo",a.frame):attack?findOriginalFirstJCell(p.basic,"ichigo","attack",a.frame):hurt?findOriginalLocal2pCell(p.reciprocal,"ichigo","hurt",a.frame):
     findOriginalWalkCell(p.walk,"ichigo",a.pose==="walk"?"walk":"stand",a.pose==="walk"?a.frame:a.child);
   if(!cel)return false;
   ctx.save();ctx.translate(x,y);ctx.scale(a.facing,1);ctx.drawImage((chain?p.chain:attack?p.basic:hurt?p.reciprocal:p.walk).images.ichigo,cel.sx,cel.sy,cel.sw,cel.sh,cel.x,cel.y,cel.width,cel.height);ctx.restore();return true;
 }
 const ordinaryTimeoutCohort=state=>canFinishArcadeCandidateTimeout(state,{body,tiered,forest,resources,receipts,
   pending:!!(sakuraShots.length||groundU?.targets().length||bisha?.hasPending()||sakuraBisha?.cinematic()||sasukeBisha?.cinematic()||ownsArcadeSasukeBisha(battle.p2,m)||
     kon&&(kon.state()?.active||kon.buff()&&!kon.buff().finished))});
 let lastRound=1;
 return f({step(keys,world){if(reason||closed)return;const prev=battle;
   bisha?.advanceFx(world.animation);sakuraBisha?.advanceFx(world.animation);sasukeBisha?.advanceFx(world.animation,prev.p2);
   if(sasukeBisha?.cinematic()){
     const t={animation:world.animation,camera:prev.camera};let v=sasukeBisha.step(prev.p2,prev.p1,t,prev.p2.x,null);
     if(!v){reason="sasuke-bisha-cinema-source";return;}if(world.animation)v={...stepStockGuardEnergyAnimation(v),fzqi:Math.min(100,v.fzqi+.2)};
     battle={...prev,p2:{...v,renderX:v.x,renderY:v.y},outerTick:prev.outerTick+1,animation:false,contacts:f([])};return;
   }
   if(sakuraBisha?.cinematic()){
     const t={animation:world.animation,camera:prev.camera};let v=sakuraBisha.step(prev.p2,prev.p1,t,prev.p2.x,null);
     if(!v){reason="sakura-bisha-cinema-source";return;}if(world.animation)v={...stepStockGuardEnergyAnimation(v),fzqi:Math.min(100,v.fzqi+.2)};
     battle={...prev,p2:{...v,renderX:v.x,renderY:v.y},outerTick:prev.outerTick+1,animation:false,contacts:f([])};return;
   }
   if(bisha?.cinematic()){const t={animation:world.animation,camera:prev.camera};let v=bisha.step(prev.p1,prev.p2,t);if(!v){reason="bisha-cinema-source";return;}if(world.animation)v={...stepStockGuardEnergyAnimation(v),fzqi:Math.min(100,v.fzqi+.2)};battle={...prev,p1:{...v,renderX:v.x,renderY:v.y},outerTick:prev.outerTick+1,animation:false,contacts:f([])};return;}
   if(kon?.cinematic()){kon.effectStep(world.animation,prev.p1);battle={...prev,outerTick:prev.outerTick+1,animation:false,contacts:f([])};return;}
   const round=result?.beforeWorld(world,battle);
   upJFx?.advance(world.animation);upJShine=Math.max(0,upJShine-2);sasukeUpJShine=Math.max(0,sasukeUpJShine-stockShineLoss(shineQuality,world.animation));j3Fx?.advance(world.animation);sakuraHeavy?.advance(world.animation);if(world.animation&&(e.sakuraSkill2||e.arcadeSasukeUpU)){const a=battle.p2,active=ownsArcadeSasukeDownJ(a,m)?a.sasukeDownJ.read().shadow:ownsArcadeSasukeZhao3(a,m)?a.sasukeZhao3.read().shadow:(ownsArcadeSakuraSkill2(a,m)||a.active==="sakura-zhao1"&&ownsArcadeSakuraSpecial(a,m))&&a.skill2.read().shadow;if(active&&shadowCounter++>1){shadowCounter=0;sakuraShadows.push({kind:a.active,frame:a.frame,x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8});}for(let i=0;i<sakuraShadows.length;i++){sakuraShadows[i].alpha-=.1;if(sakuraShadows[i].alpha<=0)sakuraShadows.splice(i,1);}if(!active&&!sakuraShadows.length)shadowCounter=0;}jumpFx?.advanceEffectClock(world.animation);dash?.advance(world.animation,battle.p2);playerDash?.advance(world.animation,battle.p1);guard?.tick(world.animation);enemyGuard?.tick(world.animation);groundU?.stepShine(world.animation);
   if(clock.snapshot().round!==lastRound){sakuraShots=[];bisha?.clear();sakuraBisha?.clear();sasukeBisha?.clear();upJFx?.reset();upJShine=0;sasukeUpJShine=0;sasukeUpJShock?.reset();j3Fx?.reset();sakuraHeavy?.reset();sakuraShadows=[];shadowCounter=0;jumpFx?.clear();if(shikamaru){shikamaru.dispose();shikamaru=createArcadeShikamaruHost({resources,receipts});}if(suigetsu){suigetsu.dispose();suigetsu=createArcadeSuigetsuHost({resources,receipts,clock});}if(itachiAssist){itachiAssist.dispose();itachiAssist=createArcadeItachiAssistHost({resources,receipts});}if(tsunate){tsunate.dispose();tsunate=createArcadeTsunateHost({resources,receipts});}if(obito){obito.dispose();obito=createArcadeObitoHost({resources,receipts,clock});}dash?.clear();playerDash?.clear();guard?.reset();enemyGuard?.reset();groundU?.clear();lastRound=clock.snapshot().round;moveFrame=0;defense=false;command=f({action:"idle",left:false,right:false});}
   const lane=(shikamaru??suigetsu??itachiAssist??tsunate??obito)?.beginWall({controlsEnabled:battle.phase==="battle"&&!round?.starting,effectAnimation:world.animation});
   const actorStep=(a,b,key,t)=>{
     if(kon&&a.slot==="p1"){if(t.actionEnabled!==false&&key.assist&&a.grounded&&!a.inAir&&!a.isTouchBottom&&a.fzqi>=100&&(a.actionState===0||a.actionState===20&&!a.defenseHiting)){reason="kon-platform-entry";return a;}const poll=kon.poll(a,key,t);if(poll.spend)a={...a,fzqi:0};const v=stepActor(a,b,poll.keys,t);return {...v,fzqi:Math.min(100,v.fzqi+(t.animation?.2:0))};}
     return lane&&a.slot==="p2"?lane.afterOwner(stepActor(lane.beforeOwner(a),b,key,t),t.animation):stepActor(a,b,key,t);
   };
   const beforeContacts=lane?(pair,t)=>{const extra=lane.beforeContacts(pair,t);if(tsunate)pair.p2=lane.applyOwnerHeal(pair.p2);return extra;}:undefined;
   const pairContacts=(a,b,t)=>{const pair=resolveContacts(a,b,t);return lane?lane.afterContacts({...pair,contacts:pair.contacts??[]},t):pair;};
   battle=stepLocalDuel(battle,[keys,{}],{stepActor:actorStep,pushBodies,resolveContacts:pairContacts,beforeContacts,pauseWorld:lane?.pauseWorld===true,...(suigetsu||obito?{speedPlus:lane.speedPlus,cameraTween:lane.cameraTween}:{}),stepGroundProjectiles(_,rendered,pushed,pair,t){
     if(!groundU||reason||t.suppressContacts||kon?.cinematic()||bisha?.cinematic())return null;
     const contact=groundU.advance(pushed.p2,body(pushed.p2),pair,t,clock.snapshot().round,{rejectFatal:!!(bisha?.hasPending()||kon&&(kon.state()?.active||kon.buff()&&!kon.buff().finished))});
     if(contact?.boundary){reason=contact.air?"village-air-u-contact":"ichigo-ground-u-contact";return null;}
     if(contact?.row){record(contacts,contact.row,48);if(contact.row.sourceAction==="ichigo-air-u"){
       command=f({action:"hurt",left:false,right:false});
       score=addStockSingleArcadeHitScore(score,{mode:20,keyMode:m.keyMode,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:contact.pair.p2.actionState,hitVO:contact.row.hitVO});
     }else score+=(80+(contact.row.kind==="ko"?(contact.pair.p1.hp===contact.pair.p1.hpMax?20000:3000):0))*(m.keyMode===0?1:.8);}
     return contact?.pair??null;
   },stepBishaProjectiles(_,rendered,pushed,pair,t){
     if(!bisha||reason||t.suppressContacts||bisha.cinematic()||kon?.cinematic())return null;
     const contact=bisha.advanceShots(pushed.p2,body(pushed.p2),pair,t);if(contact?.boundary){reason=contact.boundary;return null;}
     if(!contact?.hit)return null;
     const h=contact.hit,next=contact.pair;
     score=addStockSingleArcadeHitScore(score,{mode:20,keyMode:m.keyMode,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:next.p2.actionState,hitVO:h.hitVO});
     const row={round:clock.snapshot().round,tick:t.outerTick,sourceAction:h.sourceAction,issuedAt:h.issuedAt,attacker:"p1",target:"p2",frame:h.frame,hpAfter:h.hpAfter,hitType:5,hitCenter:h.hitCenter};
     record(contacts,row,48);command=f({action:"hurt",left:false,right:false});return {...next,contacts:[row]};
   },continueOrdinaryTimeout:ordinaryTimeoutCohort,starting:round?.starting===true});
   if(jumpFx&&battle.tick>prev.tick){
   const actor=a=>({...a,move:a.jumpTrack?.evidence?.tick===battle.outerTick?{evidence:{...a.jumpTrack.evidence,tick:battle.tick}}:null});
   jumpFx.observe({...battle,p1:actor(battle.p1),p2:actor(battle.p2)},prev);
   }
   itachiAssistMedia?.advanceVictim(battle.p1,{animation:battle.animation,worldRan:battle.tick>prev.tick});
   tsunateMedia?.advanceVictim(battle.p1,{animation:battle.animation,worldRan:battle.tick>prev.tick});
   const assistEvidence=lane?.finish();if(assistEvidence){
     if(shikamaruMedia)shikamaruMedia.consume(assistEvidence);if(suigetsuMedia)suigetsuMedia.consume(assistEvidence,{animation:world.animation,worldRan:battle.tick>prev.tick});if(itachiAssistMedia)itachiAssistMedia.consume(assistEvidence);if(tsunateMedia)tsunateMedia.consume(assistEvidence);if(obitoMedia)obitoMedia.consume(assistEvidence,{battle,animation:world.animation,worldRan:battle.tick>prev.tick});
     for(const e of assistEvidence.events)if(["unsupported-spawn","unsupported-contact"].includes(e.type))reason=(obito?"obito-assist-":tsunate?"tsunate-assist-":itachiAssist?"itachi-assist-":suigetsu?"suigetsu-":"shikamaru-")+e.reason;
     for(const hit of assistEvidence.contacts)record(contacts,{round:clock.snapshot().round,tick:battle.outerTick,kind:"assist",...hit},48);
   }
   sasukeUpJShock?.step(world.animation,battle.tick>prev.tick?battle.contacts:[],battle);
   const first=battle.contacts[0];for(let i=0;i<2;i++){const hit=first?.sourceAction==="sakura-j1-trade"?battle.contacts.find(h=>h.attacker===(i?"p2":"p1")):first;fx[i].advance({animation:world.animation,contact:!["block","guard-break","steel"].includes(hit?.kind)&&hit?.hitType!==5&&hit?.hitType!==3&&!((hit?.sourceAction==="sasuke-up-j"||hit?.sourceAction==="sasuke-bisha")&&hit.hitType===9)&&hit?.sourceAction!=="sakura-bisha"&&hit?.sourceAction!=="sasuke-j3"&&hit?.sourceAction!=="ichigo-j3"&&!(hit?.sourceAction==="ichigo-up-j"&&hit.hitType===4)&&((hit?.sourceAction==="sakura-zhao1"||hit?.sourceAction==="sasuke-up-j")?i===0:hit?.sourceAction==="kon-assist"?i===1:hit?.attacker===(i?"p2":"p1"))?hit:null});}
   if(battle.phase==="time-over"){
     if(bisha?.hasPending()){reason="bisha-round-transition";return;}
     if(kon&&(kon.state()?.active||kon.buff()&&!kon.buff().finished)){reason="kon-round-transition";return;}
     // Other motion remains unsupported; never settle an unresolved world.
     if(sakuraShots.length||groundU?.targets().length||![battle.p1,battle.p2].every(a=>a.alive&&a.pose==="idle"&&!a.strike&&!a.hurt&&a.vecX===0&&!a.inAir)){reason="time-over";return;}
     if(!battle.ordinaryTimeoutWorld&&prev.phase==="time-over"&&world.animation){const idle=(a,limit)=>({...a,child:a.child%limit+1});battle={...battle,p1:idle(battle.p1,12),p2:idle(battle.p2,e.idleFrames)};}
   }
   if(result)battle=result.afterWorld(battle,world,battle.tick>prev.tick,prev);
 },claim:()=>result?.claimArcadeSeries(),state:()=>battle,opponentArea:()=>body(battle.p2),camera:()=>result?.camera()??battle.camera,
 cinematic:()=>!!(ko?.backgroundVisible()||kon?.cinematic()||bisha?.cinematic()||sakuraBisha?.cinematic()||sasukeBisha?.cinematic()),drawBack(ctx){if(ko?.backgroundVisible()){ko.drawBack(ctx);return;}if(sasukeBisha?.cinematic()){sasukeBisha.drawBack(ctx);return;}if(sakuraBisha?.cinematic()){sakuraBisha.drawBack(ctx);return;}if(bisha?.cinematic()){bisha.drawBack(ctx);return;}if(!kon?.cinematic())return;ctx.save();ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);ctx.restore();},
 draw(ctx){sasukeBisha?.drawShadows(ctx);dash?.drawShadows(ctx);playerDash?.drawShadows(ctx);for(const s of [...sakuraShadows].reverse()){ctx.save();try{ctx.globalAlpha=s.alpha;ctx.imageSmoothingEnabled=false;if(s.kind==="sakura-zhao1")e.sakuraZhao1.drawActor(ctx,s,true);else if(s.kind==="sasuke-down-j")e.arcadeSasukeDownJ.draw(ctx,s.frame,s.x,s.y,s.facing,{shadow:true});else if(s.kind==="sasuke-zhao3")e.arcadeSasukeUpU.draw(ctx,s.frame,s.x,s.y,s.facing,{shadow:true});else e.sakuraSkill2.draw(ctx,{...s,shadowed:true});}finally{ctx.restore();}}for(const [i,a] of [battle.p1,battle.p2].entries()){ctx.save();if(i===0&&obitoMedia?.tintActive(a))ctx.filter="brightness(0)";const drawn=drawActor(ctx,result?result.drawable(a,i,v=>v):a);ctx.restore();if(!drawn)throw Error("Candidate frame unavailable");}if(shikamaru)shikamaruMedia.draw(ctx,shikamaru.read().state);if(suigetsu)suigetsuMedia.draw(ctx,suigetsu.read().state);if(itachiAssist)itachiAssistMedia.draw(ctx,itachiAssist.read().state);if(tsunate)tsunateMedia.draw(ctx,tsunate.read().state);if(obito)obitoMedia.draw(ctx,obito.read().state);jumpFx?.draw(ctx);groundU?.drawShots(ctx);for(const s of sakuraShots)e.sakuraZhao1.drawBullet(ctx,s);groundU?.drawEffects(ctx);guard?.drawFx(ctx);enemyGuard?.drawFx(ctx);dash?.drawDust(ctx);playerDash?.draw(ctx);kon?.draw(ctx);bisha?.draw(ctx);sakuraBisha?.draw(ctx);sasukeBisha?.draw(ctx);for(const a of fx)a.draw(ctx);sakuraHeavy?.draw(ctx);j3Fx?.draw(ctx);sasukeUpJShock?.draw(ctx);upJFx?.draw(ctx);ko?.drawWorld(ctx);},
 shakeY:()=>((bisha?.shiftY()??0)+(sakuraBisha?.shiftY()??0)+(j3Fx?.shiftY()??0)+(sasukeUpJShock?.shiftY()??0)+(sakuraHeavy?.shiftY()??0)+(obitoMedia?.shiftY()??0)+(tsunateMedia?.shiftY()??0)+(itachiAssistMedia?.shiftY()??0)+(suigetsuMedia?.shiftY()??0)+(groundU?.shakeY()??0)+(["arcade-getsuga-fatal","sakura-bisha-fatal","sakura-bisha-early-fatal","sasuke-bisha-fatal"].includes(ko?.witness()?.source)?ko.shiftY():0)),shakeX:()=>((bisha?.shiftX()??0)+(guard?.shiftX()??0)+(["arcade-getsuga-fatal","sakura-bisha-fatal","sakura-bisha-early-fatal","sasuke-bisha-fatal"].includes(ko?.witness()?.source)?ko.shiftX():0)),beforeHud(ctx){bisha?.shine(ctx);sakuraBisha?.drawShine(ctx);sasukeBisha?.drawShine(ctx);if(sasukeUpJShine){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=sasukeUpJShine/100;ctx.fillStyle="#09e3e3";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}if(upJShine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#93f6f6";ctx.globalAlpha=upJShine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}j3Fx?.shine(ctx);sasukeUpJShock?.shine(ctx);sakuraHeavy?.shine(ctx);if(shikamaru)shikamaruMedia.drawShines(ctx,shikamaru.read().state);suigetsuMedia?.drawShines(ctx);if(itachiAssist)itachiAssistMedia.drawShines(ctx,itachiAssist.read().state);tsunateMedia?.shine(ctx);obitoMedia?.shine(ctx);groundU?.drawShine(ctx);ko?.drawShine(ctx);result?.paintCards();},afterHud(ctx){ko?.drawCard(ctx);result?.paintWinMarks();},overlay:()=>result?.paintOverlay(),
 unlock(event){sasukeUpJShock?.unlock(event);kon?.unlock(event);shikamaruMedia?.unlock(event);suigetsuMedia?.unlock(event);itachiAssistMedia?.unlock(event);tsunateMedia?.unlock?.(event);obitoMedia?.unlock?.(event);},read:()=>f({id:e.id,tick:battle.outerTick,round:clock.snapshot().round,phase:battle.phase,settle:result?.read()??null,score,reason,p1:{...compact(battle.p1),...(!forest&&e.id==="sakura"?{isTouchSide:battle.p1.isTouchSide,bodyFrame:battle.p1.cachedBodyFrame,actionState:battle.p1.actionState,vecX:battle.p1.vecX,vecY:battle.p1.vecY,grounded:battle.p1.grounded}:{}),...(kon?{attackRate:battle.p1.attackRate}:{})},p2:{...compact(battle.p2),...(!forest&&e.id==="sakura"?{isTouchSide:battle.p2.isTouchSide,bodyFrame:battle.p2.cachedBodyFrame,actionState:battle.p2.actionState,vecX:battle.p2.vecX,vecY:battle.p2.vecY,vec2X:battle.p2.vec2X,grounded:battle.p2.grounded}: {})},time:clock.snapshot().displayTime,
   shikamaru:shikamaru?.read()??null,...(waterfall?{suigetsu:suigetsu?.read(),suigetsuEffects:suigetsuMedia?.witness()}:{}),...(uchiha?{itachiAssist:itachiAssist?.read()}:{}),...(hotSprings?{tsunate:tsunate?.read()}:{}),...(fiveKage||madara?{obito:obito?.read()}:{}),...(jumpCapable?{jumpFx:jumpFx.read(),jumpEvents:[...jumpEvents],jump:[battle.p1.jumpTrack?.evidence??null,battle.p2.jumpTrack?.evidence??null]}:{}),guard:guard?.read()??null,enemyGuard:enemyGuard?.read()??null,groundU:groundU?.read()??null,dash:dash?.read()??null,kon:kon?.read()??null,ichigoBisha:bisha?.read()??null,sakuraBisha:sakuraBisha?.read()??null,sasukeBisha:sasukeBisha?.read()??null,playerDash:playerDash?{...playerDash.read(),energyCooldown:battle.p1.energyCooldown,overloaded:battle.p1.energyOverLoad}:null,contacts:[...contacts],steps:[...steps],decisions:[...decisions],effects:fx.map(x=>x.witness()),...(sasukeUpJShock?{sasukeUpJShock:sasukeUpJShock.witness()}:{}),...(upJFx?{ichigoUpJFx:{...upJFx.witness(),shine:upJShine}}:{}),...(j3Fx?{[sasukeJ3Impact?"sasukeJ3Fx":"ichigoJ3Fx"]:j3Fx.witness()}:{}),...(sakuraHeavy?{sakuraSkill2Heavy:sakuraHeavy.witness(),sakuraSkill2Body:ownsArcadeSakuraSpecial(battle.p2,m)?!!body(battle.p2):null,sakuraShadows:sakuraShadows.map(s=>({...s})),sakuraShots:sakuraShots.map(s=>({...s}))}:{}),freeze:battle.freeze}),reason:()=>reason,dispose(){closed=true;sasukeUpJShock?.dispose();bisha?.clear();sakuraBisha?.clear();sasukeBisha?.clear();kon?.destroy();jumpFx?.clear();playerDash?.clear();shikamaru?.dispose();shikamaruMedia?.dispose();suigetsu?.dispose();suigetsuMedia?.dispose();itachiAssist?.dispose();itachiAssistMedia?.dispose();tsunate?.dispose();tsunateMedia?.dispose();obito?.dispose();obitoMedia?.dispose();foot.dispose();ko?.reset();koPack.audio.destroy();resultPack.dispose();}});
}
