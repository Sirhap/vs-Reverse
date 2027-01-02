import {addStockSingleArcadeHitScore,addStockSingleArcadeLegacyScore} from "./stock-single-arcade-score.mjs";
import {createArcadeOneTailKon} from "./stock-arcade-one-tail-kon.mjs";
import {isOriginalStockNarutoReplacement} from "./original-stock-naruto-replacement.mjs";
import {ownsStockNarutoReplacement} from "./stock-naruto-replacement.mjs";
import {isOneTailUpperAction} from "./stock-arcade-naruto-one-tail-air-i.mjs";
import {isFourTailIBullet,advanceFourTailIBullet} from "./stock-arcade-naruto-four-tail-i.mjs";
import {createRukiaDownJClock} from "./stock-rukia-down-j-clock.mjs";
import {spawnFourTailClaw,stepFourTailClaw,sampleFourTailClaw} from "./stock-arcade-naruto-four-tail-wj.mjs";
import {isFourTailGroundShot,advanceFourTailGroundShot} from "./stock-arcade-naruto-four-tail-u.mjs";
import {createArcadeCandidateDash} from "./stock-arcade-candidate-dash.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockContactEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {spawnFourTailHand,stepFourTailHand,sampleFourTailHand} from "./stock-arcade-naruto-four-tail-j4.mjs";
import {withNarutoFormWinner} from "./stock-arcade-naruto-wankai-winner.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {spawnNarutoDownBishaChild,stepNarutoDownBishaChild} from "./stock-arcade-naruto-down-bisha-clock.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
import {isNarutoUpperClone,spawnNarutoUpperClone,stepNarutoUpperClone,sampleNarutoUpperClone} from "./stock-arcade-naruto-upper-bisha.mjs";
import {ownsArcadeNarutoBishaEarlyFatal,beginArcadeNarutoBishaEarlyFatal,sampleArcadeNarutoBishaLocked} from "./stock-arcade-naruto-bisha-early-death.mjs";
import {ownsArcadeNarutoThrow2Fatal,beginArcadeNarutoThrow2Fatal,sampleArcadeNarutoThrow2Locked} from "./stock-arcade-naruto-throw2-death.mjs";
import {ownsNarutoDownBishaFatal,beginNarutoDownBishaFatal,sampleNarutoDownBishaLocked} from "./stock-arcade-naruto-down-bisha-death.mjs";
import {ownsNarutoUpperBishaFatal,beginNarutoUpperBishaFatal,sampleNarutoUpperBishaLocked} from "./stock-arcade-naruto-upper-bisha-death.mjs";
import {createArcadeNarutoBishaPresentation} from "./stock-arcade-naruto-bisha-presentation.mjs";
import {isOriginalNarutoThrow2Combat} from "./original-naruto-throw2.mjs";
import {isOriginalNarutoThrow1,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {ownsArcadeNarutoThrow1Fatal,beginArcadeNarutoThrow1Fatal,ownsArcadeNarutoAirJFatal,beginArcadeNarutoAirJFatal} from "./stock-arcade-naruto-air-j-death.mjs";
import {ownsArcadeNarutoAirUFatal,beginArcadeNarutoAirUFatal} from "./stock-arcade-naruto-air-u-death.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {isOriginalNarutoAirU,isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {createNarutoAirUShadow} from "./stock-arcade-naruto-air-u.mjs";
import {isOriginalNarutoAirJ} from "./original-naruto-air-j.mjs";
import {ownsArcadeNarutoZhao3Fatal,beginArcadeNarutoZhao3Fatal,sampleArcadeNarutoZhao3Locked} from "./stock-arcade-naruto-zhao3-death.mjs";
import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {paintOriginalNarutoZhao3Frame} from "./local-naruto-zhao3.mjs";
import {isOriginalNarutoDownU} from "./original-naruto-down-u.mjs";
import {isArcadeNarutoDownShot,isNarutoDownShotActive,advanceNarutoDownShot,clashNarutoDownShotWithUryuuArrow} from "./stock-arcade-naruto-down-u.mjs";
import {ownsArcadeNarutoUpJFatal,beginArcadeNarutoUpJFatal,admitNarutoLastCloneWindow} from "./stock-arcade-naruto-up-j-death.mjs";
import {beginOneTailNeutralFinalFatal,beginOneTailUpperFatal,beginOneTailMaximumFatal,ownsArcadeNarutoType5Fatal,beginArcadeNarutoDownJFatal,beginArcadeNarutoGroundBishaFatal} from "./stock-arcade-naruto-down-j-death.mjs";
import {isOriginalNarutoUpJ} from "./original-naruto-up-j.mjs";
import {spawnNarutoClone,advanceNarutoClone,sampleNarutoClone} from "./stock-arcade-naruto-up-j.mjs";
import {isOriginalNarutoDownJCombat} from "./original-naruto-down-j.mjs";
import {createNarutoDownJFx,createNarutoDownJSteelFx} from "./stock-arcade-naruto-down-j-fx.mjs";
import {ownsArcadeNarutoJ4Fatal,beginArcadeNarutoJ4Fatal} from "./stock-arcade-naruto-j4-death.mjs";
import {isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {isOriginalNarutoJChain,isOriginalNarutoJ4,isOriginalNarutoJ4Floor} from "./original-naruto-j-chain.mjs";
import {isOriginalNarutoGroundU} from "./original-naruto-ground-u.mjs";
import {advanceNarutoGroundShot} from "./stock-arcade-naruto-ground-u.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {findOriginalJumpCell} from "./original-jump-pack.mjs";
import {isVerifiedOriginalStockAirJumpFx} from "./original-stock-ground-jump-fx.mjs";
import {createStockGroundJumpFx} from "./stock-ground-jump-fx.mjs";
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {isOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
// Original Naruto-vs-Uryuu first-stage ordinary ground world. The other two
// fighters and unavailable commands remain explicit, never substituted.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {createArcadeBleachNarutoStrike,isArcadeUryuuGuard,isArcadeUryuuZhao1,isArcadeUryuuSkill1,isArcadeUryuuSkill2} from "./stock-arcade-bleach-naruto-strike.mjs";
import {createArcadeUryuuSkill1Media} from "./stock-arcade-uryuu-skill1-media.mjs";
import {beginArcadeNarutoPlayer,stepArcadeNarutoPlayer,isArcadeNarutoPlayerUryuuFly,advanceOneTailReplacementWorld,readArcadeNarutoPlayerBody,readArcadeNarutoPlayerZhao3Hit,isArcadeNarutoPlayerZhao3,readArcadeNarutoPlayerAirJHit,isArcadeNarutoPlayerAirJ,readArcadeNarutoPlayerAirUHit,isArcadeNarutoPlayerAirU,readArcadeNarutoPlayerDrawable,captureArcadeNarutoRender,moveArcadeNarutoPush,receiveArcadeNarutoArrow,receiveArcadeNarutoUryuuSkill1,receiveArcadeNarutoUryuuSkill2,receiveArcadeNarutoMelee,receiveArcadeChadAirJ,retainArcadeNarutoGauges} from "./stock-arcade-naruto-player.mjs";
import {sampleArcadeBleachFirstNeutral} from "./stock-arcade-candidate-ai.mjs";
import {beginArcadeBleachGroundKo} from "./stock-normal-j-ko.mjs";
import {drawCandidateRoundActor} from "./stock-arcade-candidate-round-actors.mjs";
import {stepLocalDuel} from "./local-duel-state.mjs";
import {resolveStockBleachFirstBodyPush} from "./stock-body-push.mjs";
import {createArcadeOrihimeHost} from "./stock-arcade-orihime-host.mjs";
import {createArcadeOrihimePresentation} from "./stock-arcade-orihime-presentation.mjs";
import {createUryuuTrainingArrowMedia} from "./stock-uryuu-training-arrow-media.mjs";
import {findOriginalWalkCell} from "./original-walk-pack.mjs";
import {findOriginalLocal2pCell} from "./original-local-2p-pack.mjs";
import {findOriginalFirstJCell} from "./original-first-j-pack.mjs";
import {findOriginalNarutoGuardCell,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
const f=Object.freeze,flat=b=>b?{x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top}:null;
export function createArcadeBleachGround({resources,receipts,cast,camera,clock,effect1,effect2,createFx,playBuffer,playCandidateBuffer=playBuffer,isCandidateVoiceBusy=()=>false,getSfxGain,koPack,resultPack,winnerArt,rng=Math.random}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage,lane=createArcadeBleachNarutoStrike({resources,receipts});
 if(!lane||!isStockArcadeBleachFirstStage(mission)||!Number.isInteger(mission.aiLevel)||mission.aiLevel<1||mission.aiLevel>6||cast?.[0]?.id!=="naruto"||cast[1]?.id!==entry.id||!lane||!effect1||!effect2||!camera||!clock)return null;
 const build=(a,i)=>i?lane.beginTarget({...a,y:stage.playerBottom}):beginArcadeNarutoPlayer(mission,{...a,y:stage.playerBottom,slot:"p1"},a.hp);
 let battle={mode:20,arcadeMission:mission,stage,clock,camera,p1:build(cast[0],0),p2:build(cast[1],1),phase:"battle",tick:0,outerTick:0,freeze:0,contacts:f([])};
 if(!battle.p1||!battle.p2)return null;
 const dash=createArcadeCandidateDash({mission,resources,receipts,pack:entry.dash,play:playBuffer});if(!dash)return null;
 const skill1Media=entry.id==="uryuu"&&entry.uryuuDownJ?createArcadeUryuuSkill1Media({entry,mission,play:playBuffer}):null;
 let assist=createArcadeOrihimeHost({resources,receipts});const show=createArcadeOrihimePresentation(resources.enemyOrihime,{getSfxGain}),arrows=entry.id==="uryuu"?createUryuuTrainingArrowMedia(entry,effect2,{getSfxGain,random:rng}):null;
 if(!assist||!show||entry.id==="uryuu"&&!arrows)return null;
 let oneKon=createArcadeOneTailKon(resources,receipts,{getSfxGain});if(!oneKon)return null;
 const replacementPack=resources.p1?.narutoFormReplacement;if(!isOriginalStockNarutoReplacement(replacementPack))return null;
 const jumpMedia=resources.p1?.arcadeJumpFx;if(!isVerifiedOriginalStockAirJumpFx(jumpMedia))return null;
 const jumpFx=createStockGroundJumpFx(jumpMedia,{play:id=>playBuffer(jumpMedia.audio[id])},{seat:null});
 const guardPack=resources.p1?.guard,magicPack=resources.p1?.magicGuard,breakPack=resources.p1?.guardBreak;if(!isVerifiedOriginalNarutoGuardPack(guardPack)||!isOriginalStockLightMagicGuard(magicPack)||!isOriginalStockGuardBreakEffects(breakPack))return null;
 const magicGuard=createStockHitEffectTrack(e=>e.source===679?breakPack.read(e.age):magicPack.read(e.age),{spliceOnExpiry:true});
 const fx=[effect1,effect2].map((effect,i)=>createFx({atlas:effect.atlas,frames:effect.frames,guardAtlas:guardPack.images.contact,guardFrames:guardPack.layout.contact,guardBreakFrame:breakPack.read,hitType:i+1,play:key=>playBuffer(key==="contact"?guardPack.audio.contact:key==="break"?breakPack.audio:effect.audio[key]),random:rng}));
 const throw2=resources.p1.narutoThrow2,throw1=resources.p1.narutoThrow1,catchMedia=resources.p1.narutoThrow1Contact,u=resources.p1.narutoGroundU,chain=resources.p1.narutoChain,j4=resources.p1.narutoJ4,heavyMedia=resources.p1.narutoJ4Heavy,j4Floor=resources.p1.narutoJ4Floor,down=resources.p1.narutoDownJ,up=resources.p1.narutoUpJ,downU=resources.p1.narutoDownU,zhao3=resources.p1.narutoZhao3,airJ=resources.p1.narutoAirJ,airU=resources.p1.narutoAirU,airUFloor=resources.p1.narutoAirUFloor;if(!isOriginalNarutoThrow2Combat(throw2)||!isOriginalNarutoThrow1(throw1)||!isOriginalNarutoThrow1Contact(catchMedia)||!isOriginalNarutoAirUFloor(airUFloor)||!isOriginalNarutoAirU(airU)||!isOriginalNarutoAirJ(airJ)||!isOriginalNarutoZhao3(zhao3)||!isOriginalNarutoDownU(downU)||!isOriginalNarutoUpJ(up)||!isOriginalNarutoGroundU(u)||!isOriginalNarutoJChain(chain)||!isOriginalNarutoJ4(j4)||!isVerifiedOriginalStockHeavyHit(heavyMedia)||!isOriginalNarutoJ4Floor(j4Floor)||!isOriginalNarutoDownJCombat(down))return null;let shots=[],clones=[],cloneEvents=[],clashes=[];
 const bisha=resources.p1.narutoGroundBisha,upper=resources.p1.narutoUpperBisha,superPack=resources.p1.narutoDownBisha,cinema=createArcadeNarutoBishaPresentation(bisha,resources.p1.narutoCutIn,resources.kon,playBuffer,upper,superPack,resources.p1.narutoWankai,resources.p1.narutoFourTail,resources.p1.narutoFourWI,resources.p1.narutoFourI,resources.p1.narutoFourSI,resources.p1.narutoFormI,resources.p1.narutoFormWI,resources.p1.narutoFormSI);
 const fourJ4=resources.p1.narutoFourJ4,fourWJ=resources.p1.narutoFourWJ;
 const formSteps=getOriginalStockFootstepBuffers(entry.steps);if(!cinema||!formSteps)return null;
 const fourI=resources.p1.narutoFourI,fourU=resources.p1.narutoFourU,projectilePack=s=>isFourTailIBullet(s,mission)?fourI:isFourTailGroundShot(s)?fourU:isArcadeNarutoDownShot(s)?downU:u;
 const projectileActive=s=>s.phase==="flight"||isNarutoDownShotActive(s);
 const projectileArea=s=>projectilePack(s).bulletArea(s.x,s.y,s.facing);
 const advanceShots=ctx=>{shots=shots.map(s=>isFourTailIBullet(s,mission)?advanceFourTailIBullet(fourI,s,{...ctx,stage}):isFourTailGroundShot(s)?advanceFourTailGroundShot(fourU,s,ctx.animation,stage,{speedPlus:ctx.speedPlus??.5}):isArcadeNarutoDownShot(s)?advanceNarutoDownShot(downU,s,ctx.animation,stage,{speedPlus:ctx.speedPlus??.5}):advanceNarutoGroundShot(u,s,ctx.animation,stage,{speedPlus:ctx.speedPlus??.5})).filter(Boolean);};
 const upSound=(a,frame)=>{for(const cue of up.sounds(a,frame))playBuffer(cue);};
 function spawnClone(a,b){if(a.fourWJSpawn){const clone=spawnFourTailClaw(fourWJ,a,mission,b,entry);if(clone){clones.push(clone);cloneEvents.push({kind:"spawn",symbol:1612,frame:1,x:clone.x,y:clone.y,d:clone.facing});}else reason="naruto-four-tail-claw-spawn";return;}if(a.fourSpawn){const clone=spawnFourTailHand(fourJ4,a,mission,b,entry);if(clone){clones.push(clone);cloneEvents.push({kind:"spawn",symbol:1460,frame:1,x:clone.x,y:clone.y,d:clone.facing});}else reason="naruto-four-tail-hand-spawn";return;}if(a.active==="naruto-down-bisha"&&a.bishaState?.cue===991){const clone=spawnNarutoDownBishaChild(a.bishaState);if(clone){clones.push(clone);cloneEvents.push({kind:"spawn",symbol:581,frame:1,x:clone.x,y:clone.y,d:clone.facing});}return;}if(!a.upJSpawn&&a.bishaState?.cueFrame!==791)return;const clone=a.upJSpawn?spawnNarutoClone(up,a,mission):spawnNarutoUpperClone(upper,a,mission,b,entry);if(clone){clones.push(clone);cloneEvents.push({kind:"spawn",symbol:clone.symbol,x:clone.x,y:clone.y,d:clone.facing,frame:1});}}
 function stepClones(ctx){clones=clones.map(s=>{const isUpper=isNarutoUpperClone(upper,s),v=s.symbol===1612?stepFourTailClaw(fourWJ,s,ctx):s.symbol===1460?stepFourTailHand(fourJ4,s,ctx):s.symbol===581?stepNarutoDownBishaChild(s,ctx):(isUpper?stepNarutoUpperClone:advanceNarutoClone)(isUpper?upper:up,s,{animation:ctx.animation,stage,speedPlus:ctx.speedPlus??.5});if(v?.cue){if(isUpper){for(const snd of upper.sounds(518,v.cue))playBuffer(snd);}else upSound(v.symbol,v.cue);}if(!v)cloneEvents.push({kind:"remove",symbol:s.symbol,frame:s.frame+1});return v;}).filter(Boolean);}
 const steelFx=createNarutoDownJSteelFx(down,effect1,effect2,entry.arrowCombat,playBuffer,rng);if(!steelFx)return null;
 const airUShadow=createNarutoAirUShadow(airU),fourAirUShadow=createNarutoAirUShadow(resources.p1.narutoFourAirU),oneAirUShadow=createNarutoAirUShadow(resources.p1.narutoFormAirU);if(!airUShadow||!fourAirUShadow||!oneAirUShadow)return null;
 let slowClock=createRukiaDownJClock(),slowLeft=0;
 const formDashFx=createNarutoDownJFx(resources.p1.narutoFormDash,down.dash,playBuffer);if(!formDashFx)return null;
 const fourDashFx=createNarutoDownJFx(resources.p1.narutoFourDash,down.dash,playBuffer);if(!fourDashFx)return null;
 const sjFx=createNarutoDownJFx(resources.p1.narutoFourSJ,down.dash,playBuffer,true);if(!sjFx)return null;
 const downFx=createNarutoDownJFx(down.action,down.dash,playBuffer),downImpact=createStockHitEffectTrack(e=>e.source===679?down.impact.read(e.age):j4Floor.readFloor(e.source,e.age),{spliceOnExpiry:true});
 const heavyFloorFx=createStockHitEffectTrack(e=>readOriginalRukiaAirUFloorEffectFrame(airUFloor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age),{spliceOnExpiry:true});
 const throw2Fx=createStockHitEffectTrack(e=>{const c=throw2.magic.frames[Math.max(0,e.age-1)];return c?{image:throw2.magic.image,cell:c}:null;},{spliceOnExpiry:true});
 const catchFx=createStockHitEffectTrack(e=>catchMedia.read(e.age),{spliceOnExpiry:true});
 const slashFx=createStockHitEffectTrack(e=>superPack.slash.readImpact(e.age),{spliceOnExpiry:true});
 const heavyFx=createStockHitEffectTrack(e=>{const cell=heavyMedia.frames[Math.max(0,e.age-1)];return cell?{cell,image:heavyMedia.image}:null;},{spliceOnExpiry:true});
 let catch1Buffered=false,catchJHeld=false,catchJDelay=0,catch2Buffered=false,catchUHeld=false,catchUDelay=0;
 let playerHurtVoice=null,reason=null,closed=false,command=f({action:"idle",left:false,right:false}),moveFrame=0,defense=false,score=mission.score;
 const spawn=(id,pos)=>id==="naruto"?beginArcadeNarutoPlayer(mission,{...pos,y:stage.playerBottom,slot:"p1"},cast[0].hpMax??cast[0].hp):lane.beginTarget({...pos,y:stage.playerBottom,hp:cast[1].hpMax??cast[1].hp});
 const ko=koPack?.api?.createLocalKoRuntime({...koPack,narutoJ4Floor:j4Floor,narutoDownJ:down,narutoAirUFloor:airUFloor,candidateEntry:entry,playCandidateBuffer,isCandidateVoiceBusy,random:rng,advanceCandidateWinner(a,b,ctx){
   if(!a.alive)return null;const context={...ctx,narutoGroundU:u,narutoChain:chain,narutoJ4:j4,narutoDownJ:down.action,narutoUpJ:up,narutoDownU:downU,narutoZhao3:zhao3,narutoAirJ:airJ,narutoAirU:airU,narutoThrow1:throw1,narutoGroundBisha:bisha,narutoUpperBisha:upper,narutoDownBisha:superPack,resources,receipts,bishaJustHit:id=>ownsArcadeNarutoBishaEarlyFatal(b.koDeath)&&b.koDeath.phase==="beaten"&&b.koDeath.actor.lastHurtId===id,narutoThrow2:throw2.action,stage,mode:20,tick:ctx.outerTick,actionEnabled:false};
   if(a.slot==="p1"){const v=stepArcadeNarutoPlayer(a,mission,b,{},context);if(!v)return null;if(v.shot)shots.push(v.shot);if(["naruto-ground-bisha","naruto-upper-bisha","naruto-down-bisha","naruto-wankai","naruto-four-tail-wankai","naruto-yw-i","naruto-yw-wi","naruto-yw-air-i","naruto-yw-si"].includes(v.actor.active))cinema.consume(v.actor,b,ctx.camera);if(v.actor.active==="naruto-down-bisha"){spawnClone(v.actor,b);if(v.actor.bishaState.cue===989)jumpFx.landAt(v.actor,ctx.outerTick);if(v.actor.bishaState.cue===991)downImpact.startShake(5,500);}if(v.actor.active==="naruto-down-bisha-self")for(const e of v.actor.superFloorEvents??[])for(const f of e.effects??[]){downImpact.mark({source:f.symbol,x:e.x,y:e.y,age:0});downImpact.cue(f.soundId);playBuffer(j4Floor.audio[f.soundId]);}if(v.actor.active==="naruto-throw2"&&v.actor.throw2Cue)for(const cue of throw2.action.sounds(555))playBuffer(cue);if(v.actor.active==="naruto-throw1"&&v.actor.throw1Cue)for(const cue of throw1.sounds(525))playBuffer(cue);if(v.actor.active==="naruto-air-u"&&v.actor.airUSound)playBuffer(airU.sound);if(v.actor.active==="naruto-air-j"&&v.actor.airJSound)playBuffer(airJ.sound);if(v.actor.active==="naruto-zhao3"&&v.actor.zhao3Sound)playBuffer(zhao3.sound(v.actor.zhao3Sound));if(v.actor.active==="naruto-down-u"&&v.actor.downUCue)for(const cue of downU.sounds)playBuffer(cue);if(v.actor.active==="naruto-up-j"&&v.actor.upJCue)upSound(737,v.actor.upJCue);stepClones(ctx);if(v.actor.active==="naruto-u"&&v.actor.uCue)playBuffer(u.sound);if(v.actor.active==="naruto-down-j"&&v.actor.downJCue)for(const cue of down.action.sounds(v.actor.downJCue))playBuffer(cue);if(v.actor.active==="naruto-j-chain"&&v.actor.chainCue)for(const cue of (v.actor.chainCue===200?j4:chain).sounds(v.actor.chainCue))playBuffer(cue);advanceShots(ctx);return captureArcadeNarutoRender(v.actor,mission);}
   advanceShots(ctx);const v=lane.advance(a,b,{action:"idle",left:false,right:false},context);return v?lane.capture(v):null;
 },afterNarutoDownKoRender(a,death,voice){
   const c=clones.length<=1&&sampleNarutoDownBishaLocked(death,clones[0],a);if(!c)return null;const {hit}=c,qi=Math.min(300,a.qi+(hit.cloneSymbol?hit.power*.13:0)),winner=retainArcadeNarutoGauges(a,mission,{qi});
   const row=f({kind:"locked-hit",attacker:"p1",target:"p2",sourceId:hit.hitVO.id,...(hit.cloneSymbol?{cloneSymbol:581}:{}),frame:hit.frame,hpBefore:0,hpAfter:0,hitType:hit.hitVO.hitType,hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2}),qiBefore:a.qi,qiAfter:qi,victimQiBefore:death.actor.qi,victimQiAfter:c.death.actor.qi,freeze:c.final?24:3});
   if(c.final){voice();downStrikeEffect(row);}else if(row.hitType===4)throw2Effect(row);else if(row.hitType===6){slashFx.mark({source:507,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});slashFx.cue(29);playBuffer(superPack.slash.voice);}else fx[row.hitType-1].advance({animation:false,contact:row});score=addStockSingleArcadeLegacyScore(score,hit.power,mission.keyMode);retain(contacts,{...row,tick:battle.tick,outerTick:battle.outerTick,round:clock.snapshot().round});return {...c,winner};
 },afterNarutoUpperKoRender(a,death,voice){
   const c=clones.length===1&&sampleNarutoUpperBishaLocked(death,clones[0],a);if(!c)return null;
   const {hit}=c,qi=Math.min(300,a.qi+hit.power*.13),winner=retainArcadeNarutoGauges(a,mission,{qi}),row=f({kind:"locked-hit",attacker:"p1",target:"p2",cloneSymbol:518,frame:hit.frame,hpBefore:0,hpAfter:0,hitType:hit.hitVO.hitType,
    hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2}),qiBefore:a.qi,qiAfter:qi,victimQiBefore:death.actor.qi,victimQiAfter:c.death.actor.qi,freeze:3});
   if(c.final)voice();fx[row.hitType-1].advance({animation:false,contact:row});score=addStockSingleArcadeLegacyScore(score,hit.power,mission.keyMode);
   retain(contacts,{...row,tick:battle.tick,outerTick:battle.outerTick,round:clock.snapshot().round});return {...c,winner};
 },afterArcadeNarutoThrow2KoRender(a,death,voice){
   const earlyBisha=ownsArcadeNarutoBishaEarlyFatal(death),c=(earlyBisha?sampleArcadeNarutoBishaLocked:sampleArcadeNarutoThrow2Locked)(death,a);if(!c)return null;
   const {hit}=c,qi=earlyBisha?a.qi:Math.min(300,a.qi+hit.power*.17),winner=retainArcadeNarutoGauges(a,mission,{qi});
   const row=f({kind:"locked-hit",attacker:"p1",target:"p2",frame:hit.frame,hpBefore:0,hpAfter:0,hitType:hit.hitVO.hitType,hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2}),qiBefore:a.qi,qiAfter:qi,
    victimQiBefore:death.actor.qi,victimQiAfter:c.death.actor.qi,oldFrame:death.frame,freeze:hit.hitVO.hitType===5?24:3});
   if(c.final)voice();if(earlyBisha&&c.final)downStrikeEffect(row);else throw2Effect(row);score=addStockSingleArcadeLegacyScore(score,hit.power,mission.keyMode);
   retain(contacts,{...row,tick:battle.tick,outerTick:battle.outerTick,round:clock.snapshot().round});return {...c,winner};
 },afterArcadeNarutoZhao3KoRender(a,death,voice){
   const c=sampleArcadeNarutoZhao3Locked(death,a);if(!c)return null;
   const {hit}=c,qi=Math.min(300,a.qi+hit.power*.17),winner=retainArcadeNarutoGauges(a,mission,{qi});
   const row=f({kind:"locked-hit",attacker:"p1",target:"p2",frame:hit.frame,hpBefore:0,hpAfter:0,hitType:3,hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2}),qiBefore:a.qi,qiAfter:qi,
    victimQiBefore:death.actor.qi,victimQiAfter:c.death.actor.qi,oldFrame:death.frame,freeze:24});
   voice();heavyEffect(row,false);score=addStockSingleArcadeLegacyScore(score,hit.power,mission.keyMode);
   retain(contacts,{...row,tick:battle.tick,outerTick:battle.outerTick,round:clock.snapshot().round});return {...c,winner};
 },afterCandidateGroundKoRender(a,b,death){
   if(a.slot!=="p1"){const r=lane.body(a);if(r&&shots.some(s=>projectileActive(s)&&stockSecondJIntersection(projectileArea(s),r)))reason="naruto-post-ko-loss-contact";return null;}
   if(b.id!==entry.id||b.hitGap!==0)return null;
   const body=entry.reactions.bodyArea(b.frame,b.x,b.y,b.facing);if(!body)return null;
   let selected=null,index=-1;
   for(const [i,shot] of shots.entries()){
    if(!projectileActive(shot)||!stockSecondJIntersection(projectileArea(shot),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height}))continue;
    const c=lane.sampleLockedShot(a,b,shot,death);if(!c||selected){reason="naruto-post-ko-other-contact";return null;}selected=c;index=i;
   }
   if(!selected)return null;
   const {hit,shot}=selected;shots[index]=shot;const gain=Math.min(300,a.qi+hit.power*.1),victimQi=Math.min(300,b.qi+hit.power*.08);
   const winner=retainArcadeNarutoGauges(a,mission,{qi:gain});
   const row=f({kind:"locked-hit",attacker:"p1",target:"p2",frame:hit.frame,hpBefore:0,hpAfter:0,hitType:1,hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2}),qiBefore:a.qi,qiAfter:gain,victimQiBefore:b.qi,victimQiAfter:victimQi,shotLeft:shot.left,oldFrame:b.frame,freeze:3});
   fx[0].advance({animation:false,contact:row});score=addStockSingleArcadeLegacyScore(score,hit.power,mission.keyMode);
   retain(contacts,{...row,tick:battle.tick,outerTick:battle.outerTick,round:clock.snapshot().round});return {hit,winner,victimQi};
 }});
 const result=ko&&resultPack?.props&&winnerArt?resultPack.createStockRematchTimeResult({...resultPack.props,victory:withNarutoFormWinner(resultPack.props.victory,()=>battle.p1,mission,playCandidateBuffer),mode:20,mission,resources,receipts,candidateEntry:entry,arcadeActors:spawn,arcadeActorRetain(a,values,old){return a.slot==="p1"?retainArcadeNarutoGauges(a,mission,values,old):lane.retainGauges(a,values);},playCandidateBuffer,ko}):null;
 let lastRound=1,focus=null;
 const contacts=[],decisions=[];
 const retain=(rows,r)=>{rows.push(r);if(rows.length>64)rows.shift();};
 function actorStep(a,b,input,ctx){
  if(reason)return a;
  if(a.slot==="p1"){
   const summon=oneKon.poll(a,input,ctx);if(summon.spend)a=retainArcadeNarutoGauges(a,mission,{fzqi:0});input=summon.keys;
   const r=stepArcadeNarutoPlayer(a,mission,b,input,{...ctx,narutoGroundU:u,narutoChain:chain,narutoJ4:j4,narutoDownJ:down.action,narutoUpJ:up,narutoDownU:downU,narutoZhao3:zhao3,narutoAirJ:airJ,narutoAirU:airU,narutoThrow1:throw1,narutoGroundBisha:bisha,narutoUpperBisha:upper,narutoDownBisha:superPack,resources,receipts,bishaJustHit:id=>lane.justHit(b,id),narutoThrow2:throw2.action,catch1Buffered,catch2Buffered,downJTargetBody:lane.body(b)});if(!r||r.boundary){reason=r?.boundary??"naruto-first-player";return a;}if(r.shot)shots.push(r.shot);if(r.actor.narutoReplacement!==a.narutoReplacement&&r.actor.narutoReplacement?.playSound)playBuffer(replacementPack.sound);if((r.actor.active==="naruto-yw-air-j"||r.actor.active==="naruto-yw-air-u")&&r.actor.oneAirState?.cue)playBuffer(r.actor.oneAirPack.sound(r.actor.oneAirState.cue));if(r.actor.active==="naruto-sw-air-u"&&r.actor.fourAirUState?.cue===109)playBuffer(r.actor.fourAirU.sound(109));if(r.actor.active==="naruto-sw-air-j"&&r.actor.fourAirJState?.cue===92)playBuffer(r.actor.fourAirJ.sound(92));if(r.actor.sjEvents?.includes("slowDown")){slowClock.trigger();slowLeft=30;clock.setAnimateFps(20);}if(r.actor.active==="naruto-sw-u"&&r.actor.formCue===389)playBuffer(fourU.sound(389));if(r.actor.active==="naruto-sw-down-u"){if(r.actor.formCue===409)playBuffer(r.actor.fourDownU.sound(409));cinema.consume(r.actor,b,ctx.camera);}if(r.actor.active==="naruto-sw-j"&&r.actor.formCue)playBuffer((r.actor.formCut===4?r.actor.fourJ4:r.actor.fourJ).sound(r.actor.formCue));if(r.actor.active==="naruto-sw-wu"&&r.actor.formCue)playBuffer(r.actor.fourWU.sound(r.actor.formCue));if(r.actor.active==="naruto-sw-wj"&&r.actor.formCue)playBuffer(fourWJ.sound(r.actor.formCue));if(r.actor.fourSpawn||r.actor.fourWJSpawn)spawnClone(r.actor,b);if(isOneTailUpperAction(r.actor)&&r.actor.bishaState.cueFrame===613)downImpact.startShake(10,500);if(r.actor.active==="naruto-yw-up-u"){if([407,411,418].includes(r.actor.formCue))playBuffer(r.actor.formUpU.sound(r.actor.formCue));cinema.consume(r.actor,b,ctx.camera);}if(r.actor.active==="naruto-yw-up-j"){if([261,288].includes(r.actor.formCue))playBuffer(r.actor.formUpJ.sound(r.actor.formCue));cinema.consume(r.actor,b,ctx.camera);}if(r.actor.active==="naruto-yw-down-j"&&r.actor.formCue===229)for(const cue of r.actor.formDownJ.sounds(229))playBuffer(cue);if(r.actor.active==="naruto-yw-down-u"){if([370,372].includes(r.actor.formCue))playBuffer(r.actor.formDownU.sound(r.actor.formCue));cinema.consume(r.actor,b,ctx.camera);}if(r.actor.active==="naruto-yw-u"){if([341,346].includes(r.actor.formCue))playBuffer(r.actor.formU.sound(r.actor.formCue));cinema.consume(r.actor,b,ctx.camera);}if(r.actor.active==="naruto-yw-chain"&&r.actor.formCue)for(const snd of r.actor.formChain.sounds(r.actor.formCue))playBuffer(snd);if(r.actor.active==="naruto-yw-j"&&r.actor.formCue===134)playBuffer(r.actor.formJMedia.sound(134));if(r.actor.active==="naruto-yw-move"&&[18,22].includes(r.actor.footstepFrame)||r.actor.active==="naruto-sw-move"&&[18,24].includes(r.actor.footstepFrame))playBuffer(formSteps[Math.floor(rng()*3)]);if(["naruto-ground-bisha","naruto-upper-bisha","naruto-down-bisha","naruto-wankai","naruto-four-tail-wankai","naruto-sw-wi","naruto-sw-i","naruto-sw-si","naruto-yw-i","naruto-yw-wi","naruto-yw-air-i","naruto-yw-si"].includes(r.actor.active))cinema.consume(r.actor,b,ctx.camera);if(r.actor.active==="naruto-down-bisha-self")for(const e of r.actor.superFloorEvents??[])for(const v of e.effects??[]){downImpact.mark({source:v.symbol,x:e.x,y:e.y,age:0});downImpact.cue(v.soundId);playBuffer(j4Floor.audio[v.soundId]);}if(r.actor.active==="naruto-throw2"&&r.actor.throw2Cue)for(const cue of throw2.action.sounds(555))playBuffer(cue);if(r.actor.active==="naruto-throw1"&&r.actor.throw1Cue)for(const cue of throw1.sounds(525))playBuffer(cue);if(r.actor.active==="naruto-air-u"&&r.actor.airUSound)playBuffer(airU.sound);if(r.actor.active==="naruto-air-j"&&r.actor.airJSound)playBuffer(airJ.sound);if(r.actor.active==="naruto-zhao3"&&r.actor.zhao3Sound)playBuffer(zhao3.sound(r.actor.zhao3Sound));if(r.actor.active==="naruto-down-u"&&r.actor.downUCue)for(const cue of downU.sounds)playBuffer(cue);if(["naruto-upper-bisha","naruto-down-bisha"].includes(r.actor.active))spawnClone(r.actor,b);if(r.actor.active==="naruto-down-bisha"){if(r.actor.bishaState.cue===912)downFx.dustAt(r.actor);if(r.actor.bishaState.cue===989)jumpFx.landAt(r.actor,ctx.outerTick);if(r.actor.bishaState.cue===991)downImpact.startShake(5,500);}if(r.actor.active==="naruto-up-j"){spawnClone(r.actor,b);if(r.actor.upJCue)upSound(737,r.actor.upJCue);}if(r.actor.active==="naruto-u"&&r.actor.uCue)playBuffer(u.sound);if(r.actor.active==="naruto-down-j"&&r.actor.downJCue)for(const cue of down.action.sounds(r.actor.downJCue))playBuffer(cue);if(r.actor.active==="naruto-j-chain"&&r.actor.chainCue)for(const cue of (r.actor.chainCue===200?j4:chain).sounds(r.actor.chainCue))playBuffer(cue);if(isArcadeNarutoPlayerUryuuFly(r.actor,mission))for(const e of r.actor.groundUFlyEvents??[])for(const fx of e.effects??[]){
    downImpact.mark({source:fx.symbol,x:e.x,y:e.y,age:0});downImpact.startShake(2*e.shakeY,500);downImpact.cue(fx.soundId);playBuffer(j4Floor.audio[fx.soundId]);
   }return r.actor;
  }
  if(ctx.animation&&!isArcadeUryuuGuard(a,mission)&&(a.energyCooldown>0||a.energy<a.energyMax))a=lane.retainGauges(a,stepStockGuardEnergyAnimation(a));
  if(ctx.actionEnabled!==false&&ctx.animation&&a.pose!=="hurt"&&!["native-air-j","down-j-fly","zhao3-fly","throw2-fly","bisha-fly","upper-bisha-fly","air-u-heavy-down"].includes(a.active)){
   const next=sampleArcadeBleachFirstNeutral({mission,map:resources.map,level:mission.aiLevel,cpu:a,target:b,moveFrame,otherTargets:shots,defenseWasHeld:defense,rng});
   if(!next){reason="bleach-first-ai";return a;}
   command=next;moveFrame=next.nextMoveFrame;defense=next.defense;
   const assistRoll=next.draws.find(d=>d.key==="assist");if(assistRoll)assist.sample(b,assistRoll.roll);
   retain(decisions,{tick:ctx.tick,action:next.action,rolls:next.draws.length,...(isArcadeUryuuSkill2(a,mission)?{sourceFrame:a.frame,drawKeys:next.draws.map(d=>d.key),sourceSelection:next.draws.find(d=>d.key===next.action||next.action==="landing-j"&&d.key==="attack"||next.action==="air-dash"&&d.key==="dash"),...(next.action==="air-move"?{left:next.left,right:next.right}:{}),inRange:next.inRange}:{}),...(entry.id==="uryuu"&&next.action==="zhao1"?{zhao1Draw:next.draws.find(d=>d.key==="zhao1")}:{}),...(entry.id==="uryuu"&&next.action==="skill1"?{skill1Draw:next.draws.find(d=>d.key==="skill1")}:{}),...(entry.id==="uryuu"&&next.action==="skill2"?{skill2Draw:next.draws.find(d=>d.key==="skill2")}:{}),...(entry.id==="uryuu"&&["defense","guard"].includes(next.action)?{defenseDraws:next.draws.filter(d=>["defense","heldDefense","bulletDefense","guardTurn"].includes(d.key))}:{}),...(next.action==="jump"?{jumpDraw:next.draws.find(d=>d.key==="jump"),deltaY:a.y-b.y}:{}),...(next.action==="attackAIR"?{attackDraw:next.draws.find(d=>d.key==="attack"),inRange:next.inRange.attackAIR,cpuY:a.y,targetY:b.y}:{}),...(next.draws.some(d=>d.key==="dash")?{dashDraw:next.draws.find(d=>d.key==="dash"),energy:a.energy,gap:Math.abs(a.x-b.x)}:{})});
   if(!["walk","idle","attack","j1","hurt","dash","dashing",...(entry.id==="uryuu"?["defense","guard","zhao1","zhao1-active","skill1","skill1-active","skill2","skill2-active"]:[]),...(a.active==="j4-fall"?["jump-motion"]:a.active==="native-jump"?["jump","jump-motion",...(entry.id==="chad"&&entry.arcadeChadAir?["attackAIR"]:[])]:isArcadeUryuuSkill2(a,mission)&&a.uryuuUpJ.phase==="fall"&&a.frame===63&&a.inAir?["jump"]:["idle","walk"].includes(a.pose)?["jump"]:[])].includes(next.action)){reason="bleach-first-"+next.action;return a;}
  }
  if(a.pose==="dash"||a.active!=="native-jump"&&ctx.actionEnabled!==false&&command.action==="dash"){
   if(a.pose!=="dash"&&!["walk","idle"].includes(a.pose)){reason="bleach-first-dash-grant";return a;}
   const fixed=lane.retainGauges(a,resolveStagePosition({...a,isFighter:true},{stage,camera:{zoom:ctx.camera.zoom,autoZoomMin:1,screenRect:ctx.camera.targetRect}}));
   const moved=a.pose==="dash"?dash.step(fixed,ctx.animation,ctx.speedPlus??.5):dash.enter(fixed,command,ctx.animation,ctx.speedPlus??.5);
   if(!moved){reason="bleach-first-dash-entry";return a;}
   if(moved.pose==="idle")command=f({action:"idle",left:false,right:false});
   return lane.retainGauges(fixed,moved);
  }
  const v=lane.advance(a,b,ctx.actionEnabled===false?{action:"idle",left:false,right:false}:command,ctx);if(!v){reason="bleach-first-rival";return a;}if(ctx.animation&&v.candidateJ?.soundFrame)playBuffer(entry.firstJ.sound(v.candidateJ.soundFrame));if(ctx.animation&&isArcadeUryuuZhao1(v,mission)&&v.uryuuGroundU.soundFrame)playBuffer(entry.uryuuGroundU.sound(v.uryuuGroundU.soundFrame));if(isArcadeUryuuSkill1(v,mission)){if(v.uryuuDownJ.slowCue){slowClock.trigger();slowLeft=30;clock.setAnimateFps(20);}if(ctx.animation&&v.uryuuDownJ.soundFrame)playBuffer(entry.uryuuDownJ.sound(v.uryuuDownJ.soundFrame));}if(isArcadeUryuuSkill2(v,mission)&&ctx.animation&&v.uryuuUpJ.soundFrame)playBuffer(entry.uryuuUpJ.sound(v.uryuuUpJ.soundFrame));if(v.active==="native-air-j"&&v.chadAir.soundFrame)playBuffer(entry.arcadeChadAir.sound(v.chadAir.soundFrame));if(v.downJFloorEvents?.length)for(const e of v.downJFloorEvents){
    downImpact.mark({source:e.symbol,x:e.x,y:e.y,age:0});downImpact.startShake(e.symbol===543?6:2,500);downImpact.cue(e.sound);playBuffer(j4Floor.audio[e.sound]);
   }if(v.airUFloorEvents?.length)for(const e of v.airUFloorEvents){heavyFloorFx.mark({source:280,x:e.x,y:e.y,age:0});heavyFloorFx.mark({source:246,x:e.x,y:e.y,age:0,blendMode:"lighten"});heavyFloorFx.startShake(e.shakeY,500);heavyFloorFx.cue(19);playBuffer(airUFloor.audio);}
   return v;
 }
 function pushBodies(p1,p2,ctx){
  const props=(a,body)=>({...a,fighterId:a.id,body:flat(body),isCross:a.pose==="dash"&&a.isCross===true&&(a.slot==="p2"||a.active==="naruto-sw-dash"||a.active==="naruto-yw-dash"),destroyed:false,isTouchSide:a.isTouchSide===true,speedPlus:.5});
  const v=resolveStockBleachFirstBodyPush(props(p1,readArcadeNarutoPlayerBody(p1,mission)),props(p2,lane.body(p2)),{renderHit:true,gameSpeedPlus:.5},entry);
  return v?{p1:moveArcadeNarutoPush(p1,mission,v.xA),p2:lane.push(p2,v.xB)}:{p1,p2};
 }
 function downStrikeEffect(row){downImpact.mark({source:679,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});downImpact.flash(.2);downImpact.startShake(6,400);downImpact.cue(6);playBuffer(down.audio);}
 function throw2Effect(row){throw2Fx.mark({source:690,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});throw2Fx.cue(3);playBuffer(effect2.audio.hit);}
 function heavyEffect(row,alive){
   if(alive&&!isCandidateVoiceBusy()){
    let voice;if(entry.id==="ichigo_zero")voice=entry.reactions.voice("hurt",{rate:.5,random:rng});
    else if(rng()<=.5)voice=entry.id==="uryuu"?entry.reactions.voices("hurt")[Math.floor(rng()*2)]:entry.reactions.voice("hurt");
    if(voice)playCandidateBuffer(voice,"hurt");
   }
   heavyFx.mark({source:651,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});heavyFx.flash(.2);heavyFx.startShake(6,400);heavyFx.cue(9);playBuffer(heavyMedia.audio[9]);
 }
 function resolveContacts(p1,p2,ctx){
  if(reason)return {p1,p2};
  const rate=oneKon.worldStep(p1,ctx);if(rate!==p1.attackRate)p1=retainArcadeNarutoGauges(p1,mission,{attackRate:rate});
  if(oneKon.cinematic())return {p1,p2};
  p2=lane.moveArrows(p2,ctx.animation,ctx.speedPlus??.5);if(!p2){reason="uryuu-arrow-world";return {p1,p2:battle.p2};}
  advanceShots(ctx);stepClones(ctx);
  const events=[];let freeze=0;
  if(ctx.animation){
   for(let i=0;i<shots.length;i++){
    let s=shots[i];const rect=projectileArea(s),isDown=isArcadeNarutoDownShot(s);
    for(let j=0;j<(p2.uryuuArrows??[]).length;j++){
     const a=p2.uryuuArrows[j],b=a.kind==="zh1"&&a.bounds?{x:a.x+(a.facing===1?a.bounds[0]:-a.bounds[0]-a.bounds[2]),y:a.y+a.bounds[1],width:a.bounds[2],height:a.bounds[3]}:entry.arrowCombat.arrow.bulletArea(a.x,a.y,a.facing),ar={left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height};
     if(!stockSecondJIntersection(rect,ar))continue;
     if(a.kind==="zh1"&&projectileActive(s)&&a.phase==="flight"){reason="naruto-zhao1-arrow-clash";return {p1,p2};}
     if(!isDown){if(projectileActive(s)&&a.phase==="flight"){reason="naruto-shot-arrow-clash";return {p1,p2};}continue;}
     if(!projectileActive(s)&&a.phase!=="flight")continue;
     // Original opposing-pair order samples the fighters before their
     // detached-vs-detached pair. Do not emulate unknown simultaneous trades.
     if(projectileActive(s)&&p2.canBeHit&&p2.hitGap===0&&stockSecondJIntersection(rect,lane.body(p2))||
       a.phase==="flight"&&p1.canBeHit&&p1.hitGap===0&&stockSecondJIntersection(ar,readArcadeNarutoPlayerBody(p1,mission))){reason="naruto-down-u-clash-fighter-contact";return {p1,p2};}
     const c=clashNarutoDownShotWithUryuuArrow(downU,s,entry.arrowCombat.arrow,a),v=c&&lane.replaceArrow(p2,j,a,c.arrow,c);if(!v){reason="naruto-down-u-clash-proof";return {p1,p2};}
     retain(clashes,{tick:ctx.tick,round:clock.snapshot().round,downHpBefore:s.hp,downHpAfter:c.shot.hp,arrowHpBefore:a.hp,arrowHpAfter:c.arrow.hp,left:c.shot.left,downPhase:c.shot.phase,arrowPhase:c.arrow.phase});
     shots[i]=s=c.shot;p2=v;
    }
   }
   let hit=lane.sample(p1,p2,{animation:true,opposingPair:true});
   const diveHit=readArcadeNarutoPlayerAirUHit(p1,mission,airU);if(diveHit&&!hit&&p2.canBeHit&&p2.hitGap===0&&stockSecondJIntersection(diveHit.rect,lane.body(p2))){reason="naruto-air-u-contact";return {p1,p2};}
   const airHit=readArcadeNarutoPlayerAirJHit(p1,mission,airJ);if(airHit&&!hit&&p2.canBeHit&&p2.hitGap===0&&stockSecondJIntersection(airHit.rect,lane.body(p2))){reason="naruto-air-j-contact";return {p1,p2};}
   const zhaoHit=readArcadeNarutoPlayerZhao3Hit(p1,mission);if(zhaoHit&&!hit&&p2.canBeHit&&p2.hitGap===0&&stockSecondJIntersection(zhaoHit.rect,lane.body(p2))){reason="naruto-zhao3-contact";return {p1,p2};}
   if(hit?.airborneVictim&&hit.hpAfter===0){reason=p1.actorSymbol===1302?"naruto-one-tail-airborne-fatal":"naruto-four-tail-airborne-fatal";return {p1,p2};}
   if(!(hit&&p1.active==="naruto-sw-wu")&&lane.airborneContact(p1,p2,shots,{skipBody:hit?.airborneVictim===true||!!(hit&&p1.active==="naruto-yw-up-u")})){reason=isArcadeUryuuSkill2(p2,mission)?"uryuu-skill2-airborne-counter":isArcadeUryuuSkill1(p2,mission)?"uryuu-skill1-airborne-counter":p2.active==="native-jump"?"naruto-native-jump-contact":["naruto-sw-air-j","naruto-sw-air-u"].includes(p1.active)?"naruto-four-tail-airborne-contact":["naruto-yw-air-j","naruto-yw-air-u"].includes(p1.active)?"naruto-one-tail-airborne-contact":"naruto-j4-airborne-contact";return {p1,p2};}
   let detached=null,si=-1;
   for(const [i,s] of shots.entries()){const c=lane.sampleShot(p1,p2,s);if(c){if(hit||detached){reason="naruto-shot-trade";return {p1,p2};}detached=c;si=i;}}
   if(detached)hit=detached.hit;
   let cloneHit=null;
   if(!hit)for(const clone of clones){
    if(clone.symbol!==581&&p2.inAir&&p2.canBeHit&&p2.hitGap===0&&(clone.symbol===1612?sampleFourTailClaw(fourWJ,clone,lane.body(p2)):clone.symbol===1460?sampleFourTailHand(fourJ4,clone,lane.body(p2)):isNarutoUpperClone(upper,clone)?sampleNarutoUpperClone(upper,clone,lane.body(p2)):sampleNarutoClone(up,clone,lane.body(p2)))){reason="naruto-up-j-airborne-contact";return {p1,p2};}
    cloneHit=lane.sampleClone(p1,p2,clone);if(cloneHit){hit=cloneHit;break;}
   }
   // The newly restored dash's vulnerable brake is not silently given
   // the ordinary standing hurt/KO path; that contact is a separate receipt.
   if(p2.pose==="dash"&&hit){reason="bleach-first-dash-brake-contact";return {p1,p2};}
   let arrowHit=null,arrowIndex=-1;const airCounter=p2.active==="native-air-j"?receiveArcadeChadAirJ(p1,mission,entry,p2,{animation:true}):null,skill1Contact=isArcadeUryuuSkill1(p2,mission)?receiveArcadeNarutoUryuuSkill1(p1,mission,entry,p2,{animation:true,resources,receipts}):null,skill2Contact=isArcadeUryuuSkill2(p2,mission)?receiveArcadeNarutoUryuuSkill2(p1,mission,entry,p2,{animation:true,resources,receipts}):null,meleeHit=airCounter??skill1Contact??skill2Contact??(entry.id!=="uryuu"&&p2.candidateJ?receiveArcadeNarutoMelee(p1,mission,entry,p2.candidateJ,{animation:true,attacker:p2}):null);
   for(const [i,a] of (p2.uryuuArrows??[]).entries()){const v=receiveArcadeNarutoArrow(p1,mission,entry,a,{animation:true,attacker:p2,resources,receipts});if(v){arrowHit=v;arrowIndex=i;break;}}
   // The source order for simultaneous independent arrow and ground skill1 is not yet recovered.
   if((skill1Contact||skill2Contact)&&arrowHit){reason=skill2Contact?"uryuu-skill2-arrow-simultaneous":"uryuu-skill1-arrow-simultaneous";return {p1,p2};}
   if(["naruto-throw2","naruto-sw-throw2","naruto-yw-throw2"].includes(p1.active)&&(arrowHit||meleeHit)){reason="naruto-throw2-counter";return {p1,p2};}
   if(["naruto-throw1","naruto-sw-throw1","naruto-yw-throw1"].includes(p1.active)&&(arrowHit||meleeHit)){reason="naruto-throw1-counter";return {p1,p2};}
   if(p1.active==="naruto-air-u"&&(arrowHit||meleeHit)){reason="naruto-air-u-counter";return {p1,p2};}
   if(p1.active==="naruto-air-j"&&(arrowHit||meleeHit)){reason="naruto-air-j-counter";return {p1,p2};}
   if(p1.active==="naruto-zhao3"&&(arrowHit||meleeHit)&&![arrowHit,meleeHit].some(v=>v?.hit?.kind==="steel"||["naruto-zhao3-ground-counter","naruto-zhao3-air-counter"].includes(v?.hit?.sourceAction))){reason="naruto-zhao3-counter";return {p1,p2};}
   if(hit&&(arrowHit||meleeHit)){reason="bleach-first-trade";return {p1,p2};}
   const konHit=oneKon.state()&&!hit&&!arrowHit&&!meleeHit?lane.sampleKon(oneKon.state(),p2):null;
   if(konHit?.boundary){reason=konHit.boundary;return {p1,p2};}
   if(konHit)hit=konHit;
   // Source beHit checks guard first, before the raw damage is classified
   // as lethal. Retain chip / energy / original frame receipt, not raw HP.
   const guard=hit&&lane.beginGuardContact(hit,p2);
   if(guard?.boundary){reason=guard.boundary;return {p1,p2};}
   if(guard){
    p2=guard.actor;p1=retainArcadeNarutoGauges(p1,mission,{qi:Math.min(300,p1.qi+hit.power*.17)});
    const row=guard.row;
    score=addStockSingleArcadeHitScore(score,{mode:mission.mode,keyMode:mission.keyMode,ownerTeam:1,
     ownerIsFighter:p1.isFighter,targetIsFighter:p2.isFighter,targetActionState:p2.actionState,hitVO:hit.hitVO});
    retain(contacts,{...row,tick:ctx.tick,round:clock.snapshot().round});
    return {p1,p2,contacts:[row],freeze:stockContactEffectFreezeFrames(row)};
   }
   const fatal=hit?.hpAfter===0?hit:arrowHit?.fatal??meleeHit?.fatal;
   if(fatal){
   if(p2.pose==="dash"){reason="bleach-first-dash-locked-ko";return {p1,p2};}
     if(["sbs","sbs2"].includes(hit?.hitVO.id)&&shots.some(projectileActive)){reason="naruto-upper-bisha-fatal";return {p1,p2};}
     if(["bs1","bs3","bs"].includes(hit?.hitVO.id)&&(shots.some(projectileActive)||clones.length)){reason="naruto-ground-bisha-fatal";return {p1,p2};}
     if(["sh21","sh22"].includes(hit?.hitVO.id)&&(shots.some(projectileActive)||clones.length)){reason="naruto-throw2-fatal";return {p1,p2};}
     if(hit?.hitVO.id==="sh12"&&(shots.some(projectileActive)||clones.length)){reason="naruto-throw1-fatal";return {p1,p2};}
     if(hit?.hitVO.id==="tz"&&(shots.some(projectileActive)||clones.length)){reason="naruto-air-u-fatal";return {p1,p2};}
     if(hit?.hitVO.id==="tk"&&(shots.some(projectileActive)||clones.length)){reason="naruto-air-j-fatal";return {p1,p2};}
     if(["zh3","zh32"].includes(hit?.hitVO.id)&&(shots.some(projectileActive)||clones.length)){reason="naruto-zhao3-fatal";return {p1,p2};}
     if(detached?.hit===fatal&&isFourTailIBullet(detached.shot,mission)){reason="naruto-four-tail-i-fatal";return {p1,p2};}
     if(["naruto-sw-throw1","naruto-sw-throw2"].includes(p1.active)&&fatal===hit){reason="naruto-four-tail-throw"+(p1.active==="naruto-sw-throw2"?2:1)+"-fatal";return {p1,p2};}
     if(["naruto-yw-air-j","naruto-yw-air-u"].includes(p1.active)&&fatal===hit){reason="naruto-one-tail-native-air-fatal";return {p1,p2};}
     if(p1.active==="naruto-sw-air-u"&&fatal===hit){reason="naruto-four-tail-air-u-fatal";return {p1,p2};}
     if(p1.active==="naruto-sw-air-j"&&fatal===hit){reason="naruto-four-tail-air-j-fatal";return {p1,p2};}
     const oneMaximum=fatal===hit&&p1.active==="naruto-yw-si"&&!shots.some(projectileActive)&&!clones.length;
     if(p1.active==="naruto-yw-si"&&fatal===hit&&!oneMaximum){reason="naruto-one-tail-si-fatal-overlap";return {p1,p2};}
     const oneUpper=isOneTailUpperAction(p1)&&fatal===hit&&!shots.some(projectileActive)&&!clones.length;
     if(isOneTailUpperAction(p1)&&fatal===hit&&!oneUpper){reason="naruto-one-tail-upper-fatal-overlap";return {p1,p2};}
     const oneNeutral=fatal===hit&&p1.active==="naruto-yw-i"&&fatal.hitVO.id==="bs2"&&!shots.some(projectileActive)&&!clones.length;
     if(p1.active==="naruto-yw-i"&&fatal===hit&&(shots.some(projectileActive)||clones.length)){reason="naruto-one-tail-i-fatal-overlap";return {p1,p2};}
     if(p1.active==="naruto-sw-si"&&fatal===hit){reason="naruto-four-tail-si-fatal";return {p1,p2};}
     if(p1.active==="naruto-sw-wi"&&fatal===hit){reason="naruto-four-tail-wi-fatal";return {p1,p2};}
     if(p1.active==="naruto-sw-sj"&&fatal===hit){reason="naruto-four-tail-sj-fatal";return {p1,p2};}
     if(p1.active==="naruto-sw-wu"&&fatal===hit){reason="naruto-four-tail-wu-fatal";return {p1,p2};}
     if(cloneHit?.cloneSymbol===1612){reason="naruto-four-tail-wj-fatal";return {p1,p2};}
     if(detached?.hit===fatal&&isFourTailGroundShot(detached.shot)){reason="naruto-four-tail-u-fatal";return {p1,p2};}
     const downFatal=hit?.hitVO.id==="zh2"&&detached?.hit===fatal&&isArcadeNarutoDownShot(detached.shot);
     if(downFatal?shots.some((s,i)=>i!==si&&projectileActive(s))||!(p1.active==="naruto-down-u"&&p1.frame>=445||p1.active==="move"&&p1.pose==="idle"):hit?.hitVO.id==="zh2"||shots.some(s=>isNarutoDownShotActive(s))||p1.active==="naruto-down-u"){reason="naruto-down-u-fatal";return {p1,p2};}
     const superFatal=!oneMaximum&&hit===fatal&&fatal.hitVO.id.startsWith("cbs")&&!shots.some(projectileActive);
     const upperFatal=fatal===cloneHit&&["sbs","sbs2"].includes(fatal.hitVO.id);
     const lastClone=cloneHit===fatal&&admitNarutoLastCloneWindow(up,p1,fatal,clones);
     const fourHandFatal=fatal===cloneHit&&fatal.cloneSymbol===1460&&clones.length===1&&clones[0].symbol===1460&&p1.actorSymbol===1858;
     if((clones.length||p1.active==="naruto-up-j")&&!lastClone&&!upperFatal&&!superFatal&&!fourHandFatal){reason="naruto-up-j-fatal";return {p1,p2};}
     if(lastClone&&shots.some(s=>s.phase==="flight")){reason="naruto-up-j-fatal-shot";return {p1,p2};}
     if(hit?.hitVO.id==="kj1"&&shots.some(s=>s.phase==="flight")){reason="naruto-down-j-fatal-shot";return {p1,p2};}
     if(fatal===hit&&p1.actorSymbol===1858&&!fourHandFatal&&(![1,2,3].includes(p1.formCut)||shots.length||clones.length)){reason="naruto-four-tail-j-fatal";return {p1,p2};}
     if(fatal===hit&&p1.active==="naruto-yw-up-u"){reason="naruto-one-tail-up-u-fatal";return {p1,p2};}
     if(fatal===hit&&p1.active==="naruto-yw-throw2"){reason="naruto-one-tail-throw2-fatal";return {p1,p2};}
     if(fatal===hit&&p1.active==="naruto-yw-throw1"){reason="naruto-one-tail-throw1-fatal";return {p1,p2};}
     if(fatal===hit&&p1.active==="naruto-yw-up-j"){reason="naruto-one-tail-up-j-fatal";return {p1,p2};}
     if(fatal===hit&&p1.active==="naruto-yw-down-j"){reason="naruto-one-tail-down-j-fatal";return {p1,p2};}
     if(fatal===hit&&p1.active==="naruto-yw-down-u"){reason="naruto-one-tail-down-u-fatal";return {p1,p2};}
     if(fatal===hit&&p1.active==="naruto-yw-u"){reason="naruto-one-tail-u-fatal";return {p1,p2};}
     if(fatal===hit&&p1.active==="naruto-yw-chain"){reason="naruto-wankai-chain-fatal";return {p1,p2};}
     if(fatal===hit&&p1.actorSymbol===1302&&(shots.length||clones.length)){reason="naruto-wankai-j-fatal-overlap";return {p1,p2};}
     if(!result||(hit?.hitVO.hitType===3&&shots.some(s=>s.phase==="flight"))||hit?.hpAfter===0&&(p2.uryuuArrows??[]).some(a=>a.phase==="flight")){reason="bleach-first-fatal";return {p1,p2};}
     const player=hit===fatal,attacker=player?p1:p2,victim=player?p2:p1,d=(oneNeutral?beginOneTailNeutralFinalFatal:oneUpper?beginOneTailUpperFatal:oneMaximum?beginOneTailMaximumFatal:fourHandFatal?beginArcadeNarutoJ4Fatal:superFatal?beginNarutoDownBishaFatal:upperFatal?beginNarutoUpperBishaFatal:lastClone?beginArcadeNarutoUpJFatal:player&&["bs1","bs3"].includes(fatal.hitVO.id)?beginArcadeNarutoBishaEarlyFatal:player&&fatal.hitVO.id==="bs"?beginArcadeNarutoGroundBishaFatal:player&&fatal.hitVO.id==="kj1"?beginArcadeNarutoDownJFatal:player&&fatal.hitVO.id==="tz"?beginArcadeNarutoAirUFatal:player&&fatal.hitVO.id==="tk"?beginArcadeNarutoAirJFatal:player&&["sh21","sh22"].includes(fatal.hitVO.id)?beginArcadeNarutoThrow2Fatal:player&&fatal.hitVO.id==="sh12"?beginArcadeNarutoThrow1Fatal:player&&["zh3","zh32"].includes(fatal.hitVO.id)?beginArcadeNarutoZhao3Fatal:player&&fatal.hitVO.hitType===3&&p1.actorSymbol!==1858?beginArcadeNarutoJ4Fatal:beginArcadeBleachGroundKo)({mission,entry,resources,receipts,hit:fatal,victim,attacker,clones,...(downFatal?{downShot:detached.shot}:{}),autoEndRoundAble:ctx.actionEnabled,endLocked:battle.phase!=="battle",isTimerOver:clock.snapshot().isTimerOver});
     if(!d){reason="bleach-first-ko-proof";return {p1,p2};}
     if(player){if(detached)shots[si]=detached.shot;p1=retainArcadeNarutoGauges(p1,mission,{qi:Math.min(300,p1.qi+fatal.power*(oneNeutral||oneMaximum||oneUpper?0:["bs1","bs3","bs"].includes(fatal.hitVO.id)?0:superFatal&&!cloneHit?0:lastClone||upperFatal||superFatal||fourHandFatal ? .13:detached?.hit===fatal ? .1:.17))});}
     const dead=(ownsArcadeNarutoJ4Fatal(d)||ownsArcadeNarutoType5Fatal(d)||ownsArcadeNarutoUpJFatal(d)||ownsArcadeNarutoZhao3Fatal(d)||ownsArcadeNarutoAirUFatal(d)||ownsArcadeNarutoAirJFatal(d)||ownsArcadeNarutoThrow1Fatal(d)||ownsArcadeNarutoThrow2Fatal(d)||ownsArcadeNarutoBishaEarlyFatal(d)||ownsNarutoUpperBishaFatal(d)||ownsNarutoDownBishaFatal(d))?{...d.actor,koDeath:d}:{...victim, ...(player?{qi:Math.min(300,victim.qi+fatal.power*.08)}:{}),hp:0,alive:false,isAlive:false,actionState:21,active:"hurt",pose:"ko-hurt",frame:d.frame,phase:d.phase,vecX:d.hurtVelocity.x,vecY:0,candidateJ:null,uryuuArrows:f([])};
     if(player)score=addStockSingleArcadeLegacyScore(score,fatal.power+(attacker.hp===attacker.hpMax?20000:3000),mission.keyMode);
     const row=f({kind:"ko",attacker:player?"p1":"p2",target:player?"p2":"p1",frame:fatal.frame,...(oneNeutral||oneMaximum||oneUpper||p1.active==="naruto-yw-i"?{sourceId:fatal.hitVO.id}:superFatal?{sourceId:fatal.hitVO.id,...(cloneHit?{cloneSymbol:581}:{})}:upperFatal?{cloneSymbol:518}:lastClone?{cloneSymbol:249}:fourHandFatal?{cloneSymbol:1460}:{}),...(fatal.airJFollow?{airJFollow:true,victimYBefore:fatal.victimYBefore}:{}),hpAfter:0,hitType:fatal.hitVO.hitType,hitCenter:fatal.hitCenter??f({x:fatal.hitRect.x+fatal.hitRect.width/2,y:fatal.hitRect.y+fatal.hitRect.height/2})});
     if(oneUpper)heavyEffect(row,false);if(superFatal){if(!d.first)downStrikeEffect(row);else if(row.hitType===4)throw2Effect(row);else if(row.hitType===6){slashFx.mark({source:507,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});slashFx.cue(29);playBuffer(superPack.slash.voice);}}if(fourHandFatal){slashFx.mark({source:507,...row.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});slashFx.cue(29);playBuffer(superPack.slash.voice);}if(player&&p1.actorSymbol===1858&&p1.formCut===3||ownsArcadeNarutoJ4Fatal(d)&&!fourHandFatal||ownsArcadeNarutoUpJFatal(d)||ownsArcadeNarutoZhao3Fatal(d)&&!d.first||ownsArcadeNarutoAirUFatal(d)||ownsArcadeNarutoThrow1Fatal(d))heavyEffect(row,false);if(ownsArcadeNarutoThrow2Fatal(d)||ownsArcadeNarutoBishaEarlyFatal(d))throw2Effect(row);retain(contacts,{...row,tick:ctx.tick,round:clock.snapshot().round});return {p1:player?p1:dead,p2:player?dead:p2,ko:d,contacts:[row],freeze:player&&p1.actorSymbol===1858&&p1.formCut===3||superFatal&&!d.first||ownsArcadeNarutoJ4Fatal(d)&&!fourHandFatal||ownsArcadeNarutoType5Fatal(d)||ownsArcadeNarutoUpJFatal(d)||ownsArcadeNarutoZhao3Fatal(d)&&!d.first||ownsArcadeNarutoAirUFatal(d)||ownsArcadeNarutoThrow1Fatal(d)?24:3};
   }
   if(hit){
    // Only the exact direct ordinary #737 招3 sample already consumed by
    // the signed lane's beginHurt can use the corrected HIT_TARGET score.
    // Fatal/locked, other skills/assist and detached scoring remain separate.
    const signedZhaoScore=!!zhaoHit&&hit.hitVO===zhaoHit.hitVO&&hit.frame===zhaoHit.frame&&
      ["zh3","zh32"].includes(hit.hitVO.id)&&p1.actorSymbol===737&&isArcadeNarutoPlayerZhao3(p1,mission)&&!detached&&!cloneHit&&!konHit;
    const fourIHit=detached&&isFourTailIBullet(detached.shot,mission),fourSIHit=p1.active==="naruto-sw-si"&&!detached;
    if(detached)shots[si]=detached.shot;p1=retainArcadeNarutoGauges(p1,mission,{qi:Math.min(300,p1.qi+hit.power*(konHit?.attacker==="kon"?.15:fourIHit? .1 :p1.active==="naruto-yw-si"||isOneTailUpperAction(p1)||p1.active==="naruto-yw-i"||p1.active==="naruto-sw-wi"||["bs1","bs3","bs","cbs1","cbs2","cbs3"].includes(hit.hitVO.id)?0:cloneHit ? .13:detached ? .1:.17))});
    const damaged=lane.beginHurt(hit,p2);if(!damaged){reason="bleach-first-hit";return {p1,p2};}p2=lane.retainGauges(damaged,{qi:Math.min(300,damaged.qi+(p1.active==="naruto-yw-si"||isOneTailUpperAction(p1)||p1.active==="naruto-sw-wi"||fourSIHit?Math.min(20,hit.power*.08):hit.power*.08))});
    let scoreProof=null;
    if(signedZhaoScore){
      const before=score,vo=hit.hitVO;
      score=addStockSingleArcadeHitScore(score,{mode:mission.mode,keyMode:mission.keyMode,ownerTeam:p1.slot==="p1"?1:2,
        ownerIsFighter:p1.isFighter,targetIsFighter:p2.isFighter,targetActionState:p2.actionState,hitVO:vo});
      scoreProof=f({sourceId:vo.id,power:vo.power,hurtType:vo.hurtType,isBreakDef:vo.isBreakDef,
        targetActionState:p2.actionState,before,after:score});
    }else score=addStockSingleArcadeLegacyScore(score,hit.power,mission.keyMode);
    events.push(f({kind:"hit",attacker:konHit?"kon":"p1",target:"p2",frame:hit.frame,...(scoreProof?{sourceId:scoreProof.sourceId,scoreProof}:{}),...(fourIHit?{sourceId:hit.hitVO.id,bulletSymbol:1644}:hit.hitVO.id.startsWith("cbs")?{sourceId:hit.hitVO.id}:{}),...(cloneHit?{cloneSymbol:cloneHit.cloneSymbol}:{}),...(hit.airJFollow?{airJFollow:true,victimYBefore:hit.victimYBefore}:{}),...(hit.airborneVictim?{airborneVictim:true,victimYBefore:hit.victimYBefore,attackerInAir:hit.attackerInAir}:{}),hpAfter:hit.hpAfter,hitType:hit.hitVO.hitType,hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2})}));freeze=[3,5,11].includes(hit.hitVO.hitType)||["naruto-sw-throw1","naruto-yw-throw1"].includes(p1.active)&&hit.hitVO.hitType===6?24:3;
    if(["sh1","sh2"].includes(hit.hitVO.id)||p1.active==="naruto-yw-up-j"&&hit.hitVO.id==="kj2"){catchFx.mark({source:397,...events.at(-1).hitCenter,age:0});catchFx.cue(25);playBuffer(catchMedia.audio);}
    if(hit.hitVO.hitType===6){slashFx.mark({source:507,...events.at(-1).hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});slashFx.cue(29);playBuffer(superPack.slash.voice);if(["naruto-sw-throw1","naruto-yw-throw1"].includes(p1.active)){slashFx.flash(.2);slashFx.startShake(6,400);}if(p1.active==="naruto-sw-throw1"&&!isCandidateVoiceBusy()){let voice;if(entry.id==="ichigo_zero")voice=entry.reactions.voice("hurt",{rate:.5,random:rng});else if(rng()<=.5)voice=entry.id==="uryuu"?entry.reactions.voices("hurt")[Math.floor(rng()*2)]:entry.reactions.voice("hurt");if(voice)playCandidateBuffer(voice,"hurt");}}
    if(!["naruto-sw-throw2","naruto-yw-throw2"].includes(p1.active)&&!fourIHit&&!fourSIHit&&["bs1","bs3","sh21","sh22","cbs3","cbs4"].includes(hit.hitVO.id))throw2Effect(events.at(-1));
    if(hit.hitVO.hitType===3)heavyEffect(events.at(-1),p1.active!=="naruto-yw-up-j"&&p1.active!=="naruto-yw-down-j"&&!isOneTailUpperAction(p1)&&p1.active!=="naruto-sw-wi"&&!["naruto-sw-throw2","naruto-yw-throw2"].includes(p1.active)&&(!["tz","zh32"].includes(hit.hitVO.id)||["naruto-sw-air-u","naruto-yw-air-u"].includes(p1.active)));
    if(fourSIHit&&hit.hitVO.id==="cbs2"){if(!isCandidateVoiceBusy()){let voice;if(entry.id==="ichigo_zero")voice=entry.reactions.voice("hurt",{rate:.5,random:rng});else if(rng()<=.5)voice=entry.id==="uryuu"?entry.reactions.voices("hurt")[Math.floor(rng()*2)]:entry.reactions.voice("hurt");if(voice)playCandidateBuffer(voice,"hurt");}downStrikeEffect(events.at(-1));}
    if(isOneTailUpperAction(p1)?true:p1.active==="naruto-yw-i"?hit.hitVO.id==="bs2":p1.active==="naruto-yw-up-j"?hit.hitVO.id==="kj21":fourSIHit?hit.hitVO.id==="cbs3":fourIHit?hit.hitVO.id==="bs1":p1.active==="naruto-sw-wi"||(!["naruto-sw-air-u","naruto-yw-air-u"].includes(p1.active)||hit.hitVO.id!=="tz")&&["cbs","sbs2","bs","kj1","kj2","zh32","tz","sh22"].includes(hit.hitVO.id)||cloneHit?.cloneSymbol===1612||detached&&isFourTailGroundShot(detached.shot)||p1.actorSymbol===1858&&p1.active==="naruto-sw-down-u"||p1.active==="naruto-yw-down-u"){
     const row=events.at(-1);
     if(!isCandidateVoiceBusy()){
      let voice;if(entry.id==="ichigo_zero")voice=entry.reactions.voice("hurtFly",{rate:1,random:rng});
      else if(rng()<=1)voice=entry.id==="uryuu"?entry.reactions.voices("hurtFly")[0]:entry.reactions.voice("hurtFly");
      if(voice)playCandidateBuffer(voice,"hurtFly");
     }
     if(p1.active!=="naruto-yw-down-j"&&cloneHit?.cloneSymbol!==1612&&(p1.active==="naruto-yw-i"&&hit.hitVO.id==="bs2"||fourSIHit&&hit.hitVO.id==="cbs3"||fourIHit&&hit.hitVO.id==="bs1"||["cbs","bs","kj1","kj2"].includes(hit.hitVO.id)||p1.actorSymbol===1858&&p1.active==="naruto-sw-down-u")){downStrikeEffect(row);}
    }
   }else if(meleeHit){if(meleeHit.boundary){reason=meleeHit.boundary;return {p1,p2};}p1=meleeHit.actor;events.push(meleeHit.hit);if(airCounter){p2=lane.chadAirContact(p2,airCounter.hit);if(!p2){reason="chad-native-air-j-owner";return {p1,p2:battle.p2};}if(!playerHurtVoice&&rng()<=.5){const voice=playBuffer(entry.arcadeNarutoVoice);if(voice?.addEventListener){playerHurtVoice=voice;voice.addEventListener("ended",()=>{if(playerHurtVoice===voice)playerHurtVoice=null;},{once:true});}}heavyEffect(meleeHit.hit,false);freeze=24;}else if(skill2Contact){p2=lane.skill2Contact(p2,meleeHit.hit);if(!p2){reason="uryuu-skill2-credit";return {p1,p2:battle.p2};}if(!playerHurtVoice&&rng()<=.5){const voice=playBuffer(entry.arcadeUryuuNarutoVoice);if(voice?.addEventListener){playerHurtVoice=voice;voice.addEventListener("ended",()=>{if(playerHurtVoice===voice)playerHurtVoice=null;},{once:true});}}heavyEffect(meleeHit.hit,false);freeze=24;}else if(skill1Contact){p2=lane.skill1Contact(p2,meleeHit.hit);if(!p2){reason="uryuu-skill1-credit";return {p1,p2:battle.p2};}downStrikeEffect(meleeHit.hit);freeze=24;if(!playerHurtVoice&&rng()<=1){const voice=playBuffer(entry.arcadeUryuuNarutoVoice);if(voice?.addEventListener){playerHurtVoice=voice;voice.addEventListener("ended",()=>{if(playerHurtVoice===voice)playerHurtVoice=null;},{once:true});}}}else if(meleeHit.hit.kind==="steel"){steelFx.contact(meleeHit.hit);p2=lane.retainGauges(p2,{qi:Math.min(300,p2.qi+meleeHit.hit.hitVO.power*.17)});freeze=24;}else{if(["naruto-zhao3-ground-counter","naruto-zhao3-air-counter","naruto-wankai-hurt","naruto-four-tail-hurt","naruto-four-tail-air-hurt","naruto-one-tail-air-hurt","naruto-one-tail-guard","naruto-four-tail-guard"].includes(meleeHit.hit.sourceAction))p2=lane.retainGauges(p2,{qi:Math.min(300,p2.qi+meleeHit.hit.hitVO.power*.17)});freeze=meleeHit.hit.kind==="break"?30:3;}
   }else if(arrowHit){
    if(arrowHit.boundary){reason=arrowHit.boundary;return {p1,p2};}
    p1=arrowHit.actor;p2=lane.arrowContact(p2,arrowIndex,arrowHit.arrow);events.push(arrowHit.hit);if(arrowHit.hit.sourceAction==="uryuu-arcade-zhao1"){
     downStrikeEffect(arrowHit.hit);freeze=24;
     if(!playerHurtVoice&&rng()<=1){const voice=playBuffer(entry.arcadeUryuuNarutoVoice);if(voice?.addEventListener){playerHurtVoice=voice;voice.addEventListener("ended",()=>{if(playerHurtVoice===voice)playerHurtVoice=null;},{once:true});}}
    }else if(arrowHit.hit.kind==="steel"){steelFx.contact(arrowHit.hit);freeze=24;}else freeze=arrowHit.hit.kind==="break"?30:3;
   }
  }
  for(const row of events)retain(contacts,{...row,tick:ctx.tick,round:clock.snapshot().round});
  return {p1,p2,contacts:events,freeze};
 }
 function playerDraw(ctx,a){
  if(isArcadeNarutoPlayerUryuuFly(a,mission)&&a.frame!==1){
   const pack=[1046,1061].includes(a.frame)?entry.arcadeUryuuNarutoFly:entry.arcadeUryuuNarutoHurt,c=pack?.find(a.frame,a.childFrame??0);
   if(!c)return false;ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(pack.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  }
  if(a.active==="naruto-four-tail-wankai")return a.fourPack.draw(ctx,a.actorSymbol,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-guard")return a.formGuard.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,a.formChild);
  if(a.active==="naruto-sw-guard")return a.fourGuard.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,a.formChild);
  if(a.active==="naruto-yw-air-j"||a.active==="naruto-yw-air-u")return a.oneAirPack.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-air-u")return a.fourAirU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-air-j")return a.fourAirJ.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-jump")return a.fourJump.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,a.formChild);
  if(a.active==="naruto-yw-dash")return a.formDash.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,a.formDashState.child);
  if(a.active==="naruto-sw-dash")return a.fourDash.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,a.fourDashState.child);
  if(a.active==="naruto-sw-throw2")return a.fourThrow2.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-throw1")return a.fourThrow1.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-si"){ctx.save();try{if(a.superSteel){ctx.shadowColor=a.steelContactFlash?"white":"#ffff00";ctx.shadowBlur=10;}return a.fourSI.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}finally{ctx.restore();}}
  if(a.active==="naruto-yw-si"){ctx.save();try{if(a.superSteel){ctx.shadowColor=a.steelContactFlash?"white":"#ffff00";ctx.shadowBlur=10;}return a.formSI.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}finally{ctx.restore();}}
  if(a.active==="naruto-yw-i"||isOneTailUpperAction(a)){ctx.save();try{if(a.steel){ctx.shadowColor="white";ctx.shadowBlur=10;}return (isOneTailUpperAction(a)?a.formWI:a.formI).draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}finally{ctx.restore();}}
  if(a.active==="naruto-sw-i")return a.fourI.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-wi"){ctx.save();try{if(a.superSteel){ctx.shadowColor=a.steelContactFlash?"white":"#ffff00";ctx.shadowBlur=10;}return a.fourWI.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}finally{ctx.restore();}}
  if(a.active==="naruto-sw-sj")return a.fourSJ.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-wu")return a.fourWU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-wj")return a.fourWJ.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-u")return a.fourU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-down-u"){ctx.save();try{if(a.steel){ctx.shadowColor="white";ctx.shadowBlur=10;}return a.fourDownU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,{steelContactFlash:a.steelContactFlash===true});}finally{ctx.restore();}}
  if(a.active==="naruto-sw-j")return (a.formCut===4?a.fourJ4:a.fourJ).draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-sw-move"||a.active==="naruto-sw-hurt")return a.fourMotion.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,a.formChild);
  if(a.active==="naruto-wankai")return resources.p1.narutoWankai.draw(ctx,a.actorSymbol,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-hurt")return a.formReactions.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-up-u")return a.formUpU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-throw2")return a.formThrow2.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-throw1")return a.formThrow1.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-up-j")return a.formUpJ.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-down-j"){ctx.save();try{if(a.steel){ctx.shadowColor=a.steelContactFlash?"white":"#ffff00";ctx.shadowBlur=10;}return a.formDownJ.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}finally{ctx.restore();}}
  if(a.active==="naruto-yw-down-u"){ctx.save();try{if(a.steel){ctx.shadowColor="white";ctx.shadowBlur=10;}return a.formDownU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);}finally{ctx.restore();}}
  if(a.active==="naruto-yw-u")return a.formU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-chain")return a.formChain.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-j")return a.formJMedia.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-yw-move"||a.active==="naruto-yw-jump")return a.formMotion.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,a.formChild);
  if(a.active==="naruto-down-bisha")return superPack.draw(ctx,737,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,a.bishaState.nestedAge);
  if(a.active==="naruto-down-bisha-self")return superPack.recovery(ctx,a);
  if(a.active==="naruto-upper-bisha")return upper.draw(ctx,737,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-ground-bisha")return bisha.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-throw2")return throw2.action.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-throw1")return throw1.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(isArcadeNarutoPlayerAirU(a,mission))return airU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(isArcadeNarutoPlayerAirJ(a,mission)){
   if(a.airJState.phase==="air-j")return airJ.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
   const c=findOriginalJumpCell(resources.p1.jump,"naruto",a.frame,a.childFrame);if(!c)return false;
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(resources.p1.jump.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  }
  if(isArcadeNarutoPlayerZhao3(a,mission)){
   if(a.zhao3State.phase==="zhao3")return paintOriginalNarutoZhao3Frame(ctx,a,zhao3);
   const c=findOriginalJumpCell(resources.p1.jump,"naruto",a.frame,a.childFrame);if(!c)return false;
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(resources.p1.jump.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  }
  if(a.active==="naruto-down-u")return downU.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-up-j")return up.draw(ctx,737,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-down-j")return down.action.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,{steel:a.downJSteelTint===true});
  if(a.active==="naruto-j-chain")return (a.frame>=194?j4:chain).draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  if(a.active==="naruto-u")return u.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  const d=readArcadeNarutoPlayerDrawable(a,mission),pack=resources.p1,frame=d?.visualFrame,mode=d?.timeline;
  const pair=mode==="attack"?[pack.reciprocal,findOriginalLocal2pCell(pack.reciprocal,"naruto","attack",frame)]:mode==="hurt"?[pack.basic,findOriginalFirstJCell(pack.basic,"naruto","hurt",frame)]:mode==="guard"?[pack.guard,findOriginalNarutoGuardCell(pack.guard,frame)]:mode==="jump"?[pack.jump,findOriginalJumpCell(pack.jump,"naruto",frame,d.childFrame)]:[pack.walk,findOriginalWalkCell(pack.walk,"naruto",mode==="walk"?"walk":"stand",frame)];
  const [p,c]=pair;if(!c)throw Error("Unqualified Naruto first-stage drawable");ctx.save();ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(p.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();
 }
 function resultDraw(ctx,a){if((ownsArcadeNarutoJ4Fatal(a.koDeath)||ownsArcadeNarutoType5Fatal(a.koDeath)||ownsArcadeNarutoUpJFatal(a.koDeath)||ownsArcadeNarutoZhao3Fatal(a.koDeath)||ownsArcadeNarutoAirUFatal(a.koDeath)||ownsArcadeNarutoAirJFatal(a.koDeath)||ownsArcadeNarutoThrow1Fatal(a.koDeath)||ownsArcadeNarutoThrow2Fatal(a.koDeath)||ownsArcadeNarutoBishaEarlyFatal(a.koDeath)||ownsNarutoUpperBishaFatal(a.koDeath)||ownsNarutoDownBishaFatal(a.koDeath))&&a.timeline!=="victory")return entry.reactions.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,Math.max(0,(a.child??0)-1));if(!a.timeline)return a.id==="naruto"?playerDraw(ctx,a):rivalDraw(ctx,a);if(a.id===entry.id)return drawCandidateRoundActor(entry,ctx,a);
   const x=a.renderX??a.x,y=a.renderY??a.y,role=a.timeline,frame=a.visualFrame;
   if(role==="victory"&&a.actorSymbol===1858)return a.fourWinner.draw(ctx,frame,x,y,a.facing,Math.max(1,a.childFrame));
   if(role==="victory"&&a.actorSymbol===1302)return a.formReactions.draw(ctx,frame,x,y,a.facing,Math.max(0,a.childFrame-1));
   const cel=role==="victory"?winnerArt.find(winnerArt.pack,"naruto",frame,a.childFrame):role==="ko-actor"?koPack.cardArt.actor.naruto.find(c=>c.frame===frame):findOriginalFirstJCell(resources.p1.basic,"naruto","hurt",frame);
   if(!cel)return false;const image=role==="victory"?winnerArt.pack.images.naruto:role==="ko-actor"?koPack.cardArt.images.naruto:resources.p1.basic.images.naruto;
   ctx.save();ctx.translate(x,y);ctx.scale(a.facing,1);ctx.drawImage(image,cel.sx,cel.sy,cel.sw,cel.sh,cel.x,cel.y,cel.width,cel.height);ctx.restore();return true;
 }
 function rivalDraw(ctx,a){const x=a.renderX??a.x,y=a.renderY??a.y;
  if(["down-j-fly","zhao3-fly","throw2-fly","bisha-fly","upper-bisha-fly","air-u-heavy-down"].includes(a.active))return entry.reactions.draw(ctx,a.frame,x,y,a.facing,Math.max(0,(a.child??0)-1));
  if(a.pose==="dash")return entry.dash.draw(ctx,{...a,x,y});
  if(a.active==="native-air-j")return entry.arcadeChadAir.draw(ctx,a.frame,x,y,a.facing,a.child);
  if(a.active==="j4-fall"||a.active==="native-jump")return entry.movement.draw(ctx,a.frame,x,y,a.facing,a.child);
  if(isArcadeUryuuZhao1(a,mission))return entry.uryuuGroundU.draw(ctx,a.frame,x,y,a.facing,a.uryuuGroundU.childTick);
  if(isArcadeUryuuSkill1(a,mission))return (a.uryuuDownJ.phase==="attack"?entry.uryuuDownJ:entry.movement).draw(ctx,a.frame,x,y,a.facing,a.uryuuDownJ.childFrame);
  if(isArcadeUryuuSkill2(a,mission))return (a.uryuuUpJ.phase==="attack"?entry.uryuuUpJ:entry.movement).draw(ctx,a.frame,x,y,a.facing,a.uryuuUpJ.childFrame);
  if(a.pose==="j1")return entry.firstJ.draw(ctx,a.frame,x,y,a.facing);
  if(isArcadeUryuuGuard(a,mission)||a.pose==="hurt"&&a.frame!==1)return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
  return entry.draw(ctx,{...a,x,y});}
 return f({
  step(keys,world){if(closed||reason)return;const prior=battle,timing=slowClock.step(world.animation,prior.freeze<=1);
   if(slowLeft>0&&timing.slowLeft===0)clock.setAnimateFps(30);slowLeft=timing.slowLeft;
   world={...world,animation:timing.effectAnimation};sjFx.advance(world.animation,prior.p1);formDashFx.advance(world.animation,prior.p1);fourDashFx.advance(world.animation,prior.p1);
   cinema.advance(world.animation);dash.advance(world.animation,prior.p2);skill1Media?.advance(world.animation,prior.p2);
   if(oneKon.cinematic()){
    oneKon.effectStep(world.animation,prior.p1);battle={...prior,outerTick:prior.outerTick+1,animation:false,contacts:f([])};return;
   }
   if(prior.p1.narutoReplacement?.hold>0){
    const n=advanceOneTailReplacementWorld(prior.p1,mission,replacementPack,world.animation);if(!n){reason="naruto-one-tail-replacement-source";return;}
    battle={...prior,outerTick:prior.outerTick+1,p1:n,contacts:f([]),animation:false};return;
   }
   if(prior.p1.bishaState?.casterOnly){
    const a=prior.p1,b=prior.p2,r=stepArcadeNarutoPlayer(a,mission,b,{},{
      animation:world.animation,actionEnabled:false,camera:battle.camera,stage,narutoGroundBisha:bisha,narutoUpperBisha:upper,narutoDownBisha:superPack,resources,receipts,bishaJustHit:id=>lane.justHit(b,id)});
    if(!r||r.boundary){reason=r?.boundary??"naruto-ground-bisha-caster";return;}
    battle={...prior,outerTick:prior.outerTick+1,p1:captureArcadeNarutoRender(r.actor,mission),contacts:f([])};
    cinema.consume(battle.p1,b,prior.camera);if(battle.p1.active==="naruto-sw-wi"&&battle.p1.bishaState.cueFrame===742)downImpact.startShake(10,500);if(["naruto-wankai","naruto-four-tail-wankai","naruto-down-bisha","naruto-yw-si"].includes(battle.p1.active)){if(battle.p1.bishaState.casterOnly)focus=stepStockSingleFocus(focus??beginStockSingleFocus(prior.camera),battle.p1);else focus=null;}return;
   }
   catchJDelay=Math.max(0,catchJDelay-1);if(keys.attack&&!catchJHeld)catchJDelay=6;catchJHeld=!!keys.attack;catch1Buffered=catchJDelay>0;catchUDelay=Math.max(0,catchUDelay-1);if(keys.skill&&!catchUHeld)catchUDelay=6;catchUHeld=!!keys.skill;catch2Buffered=catchUDelay>0;throw2Fx.advance(world.animation);catchFx.advance(world.animation);heavyFx.advance(world.animation);slashFx.advance(world.animation);heavyFloorFx.advance(world.animation);downFx.advance(world.animation,prior.p1);airUShadow.advance(world.animation,prior.p1);fourAirUShadow.advance(world.animation,prior.p1);oneAirUShadow.advance(world.animation,prior.p1);downImpact.advance(world.animation);steelFx.advance(world.animation);
   const round=result?.beforeWorld(world,battle);
   if(clock.snapshot().round!==lastRound){shots=[];clones=[];cloneEvents=[];clashes=[];dash.clear();skill1Media?.clear();jumpFx.clear();throw2Fx.reset();catchFx.reset();heavyFx.reset();slashFx.reset();heavyFloorFx.reset();downFx.clear();sjFx.clear();formDashFx.clear();fourDashFx.clear();airUShadow.clear();fourAirUShadow.clear();oneAirUShadow.clear();downImpact.reset();steelFx.reset();oneKon.destroy();oneKon=createArcadeOneTailKon(resources,receipts,{getSfxGain});assist.dispose();assist=createArcadeOrihimeHost({resources,receipts});lastRound=clock.snapshot().round;moveFrame=0;defense=false;command=f({action:"idle",left:false,right:false});}
   const wall=assist.beginWall({controlsEnabled:battle.phase==="battle"&&!round?.starting,effectAnimation:world.animation});
   battle=stepLocalDuel(battle,[keys,{}],{stepActor(a,b,k,ctx){
    if(a.slot==="p2"){const before=wall.beforeOwner(a);if(before.hp!==a.hp||before.fzqi!==a.fzqi){reason="orihime-owner";return a;}const v=actorStep(a,b,k,slowLeft===30?{...ctx,speedPlus:.5/1.5}:ctx),after=wall.afterOwner(v,ctx.animation);if(after.hp!==v.hp||after.fzqi!==v.fzqi){reason="orihime-owner";return v;}return v;}
    return actorStep(a,b,k,ctx);},captureRenderedActor:(a,seat)=>seat===1?captureArcadeNarutoRender(a,mission):lane.capture(a),pushBodies,
    resolveContacts(p1,p2,ctx){return resolveContacts(p1,p2,slowLeft===30?{...ctx,speedPlus:.5/1.5}:ctx);},beforeContacts(pair,ctx){wall.beforeContacts(pair,ctx);if(wall.applyOwnerHeal(pair.p2).hp!==pair.p2.hp)reason="orihime-heal";},pauseWorld:wall.pauseWorld,speedPlus:timing.speedPlus,cameraTween:timing.cameraTween,starting:round?.starting===true});
   const ev=wall.finish();show.consume(ev);skill1Media?.observe(prior.p2,battle.p2);jumpFx.advanceEffectClock(world.animation);jumpFx.observe(battle,prior);downFx.observe(battle.p1,prior.p1);sjFx.observe(battle.p1,prior.p1);formDashFx.observe(battle.p1,prior.p1);fourDashFx.observe(battle.p1,prior.p1);airUShadow.observe(battle.p1);fourAirUShadow.observe(battle.p1);oneAirUShadow.observe(battle.p1);arrows?.step(world.animation,battle.contacts.filter(c=>!["block","break","steel"].includes(c.kind)));
   magicGuard.advance(world.animation);for(const c of battle.contacts)if(["block","break"].includes(c.kind)&&c.hitType===4){magicGuard.mark({source:678,...c.hitCenter,age:0,facing:c.effectFacing,add:true});playBuffer(guardPack.audio.contact);magicGuard.cue(14);if(c.kind==="break"){magicGuard.mark({source:679,...c.hitCenter,age:0,facing:c.breakFx.facing,add:true});playBuffer(breakPack.audio);magicGuard.cue(6);magicGuard.startShakeX(6,400);}}
   for(const [i,e] of fx.entries())e.advance({animation:world.animation,swing:i===1&&battle.tick>prior.tick&&battle.p1.swingFrame===132,contact:battle.contacts.find(c=>c.hitType===i+1&&c.kind!=="steel")});
   if(battle.phase==="time-over"){
    if(!(result&&battle.result?.outcome?.winner===1&&(battle.p1.actorSymbol===1302&&battle.p1.active==="naruto-yw-move"||battle.p1.actorSymbol===1858&&battle.p1.active==="naruto-sw-move")&&
      [battle.p1,battle.p2].every(a=>a.alive&&a.pose==="idle"&&!a.inAir&&a.vecX===0)&&!shots.length&&!clones.length&&!battle.p2.uryuuArrows?.length)){
     reason="bleach-first-time-over";return;
    }
    // The stopped result clock does not stop the grounded idle child movies.
    if(prior.phase==="time-over"&&world.animation)battle={...battle,
      p1:retainArcadeNarutoGauges(battle.p1,mission,{formChild:(battle.p1.formChild+1)%18}),
      p2:lane.retainGauges(battle.p2,{child:battle.p2.child%entry.idleFrames+1})};
   }
   if(result)battle=result.afterWorld(battle,world,battle.tick>prior.tick,prior);
  },claim:()=>result?.claimArcadeSeries()??null,state:()=>battle,camera:()=>focus??result?.camera()??battle.camera,opponentArea:()=>flat(lane.body(battle.p2)),
  cinematic:()=>oneKon.cinematic()||cinema.hidden()||battle.p1.narutoReplacement?.hold>0,drawBack:ctx=>{if(oneKon.cinematic()||battle.p1.narutoReplacement?.hold>0){ctx.save();ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);ctx.restore();return;}return cinema.drawBack(ctx);},
  draw(ctx){dash.drawShadows(ctx);skill1Media?.drawShadows(ctx);airUShadow.draw(ctx);fourAirUShadow.draw(ctx);oneAirUShadow.draw(ctx);downFx.drawShadows(ctx);sjFx.drawShadows(ctx);formDashFx.drawShadows(ctx);fourDashFx.drawShadows(ctx);for(const [i,a] of [battle.p1,battle.p2].entries()){const v=result?.drawable(a,i,x=>x)??a;if(resultDraw(ctx,v)===false)throw Error("Bleach first-stage original actor missing");}cinema.drawFlash(ctx);dash.drawDust(ctx);skill1Media?.drawDust(ctx);downFx.drawDust(ctx);sjFx.drawDust(ctx);formDashFx.drawDust(ctx);fourDashFx.drawDust(ctx);for(const s of shots){if(isFourTailIBullet(s,mission))fourI.drawBullet(ctx,s.frame,s.x,s.y,s.facing);else if(isFourTailGroundShot(s))fourU.drawBullet(ctx,s.frame,s.x,s.y,s.facing);else projectilePack(s).draw(ctx,s.frame,s.x,s.y,s.facing,true);}for(const clone of clones){if(clone.symbol===1612)fourWJ.drawChild(ctx,clone.frame,clone.x,clone.y,clone.facing);else if(clone.symbol===1460)fourJ4.drawChild(ctx,clone.frame,clone.x,clone.y,clone.facing);else (clone.symbol===581?superPack:isNarutoUpperClone(upper,clone)?upper:up).draw(ctx,clone.symbol,clone.frame,clone.x,clone.y,clone.facing);}jumpFx.draw(ctx);oneKon.draw(ctx);const replacement=battle.p1.narutoReplacement;
   if(replacement&&ownsStockNarutoReplacement(replacementPack,replacement))for(const [symbol,age] of [[470,replacement.firstAge],[467,replacement.secondAge]]){const frame=age==null?null:replacementPack.sample(symbol,age),q=frame?.cell;if(q){ctx.save();ctx.globalCompositeOperation="source-over";ctx.imageSmoothingEnabled=false;ctx.drawImage(frame.image,q.sx,q.sy,q.sw,q.sh,replacement.x+q.x,replacement.y+q.y,q.sw,q.sh);ctx.restore();}}
   arrows?.drawArrows(ctx,battle);arrows?.drawImpact(ctx);show.draw(ctx,assist.read().state);magicGuard.draw(ctx);catchFx.draw(ctx);throw2Fx.draw(ctx);heavyFx.draw(ctx);slashFx.draw(ctx);heavyFloorFx.draw(ctx);downImpact.draw(ctx);steelFx.draw(ctx);for(const e of fx)e.draw(ctx);ko?.drawWorld(ctx);},
  beforeHud(ctx){cinema.drawShine(ctx);heavyFx.shine(ctx);slashFx.shine(ctx);downImpact.shine(ctx);steelFx.shine(ctx);ko?.drawShine(ctx);result?.paintCards();},afterHud(ctx){ko?.drawCard(ctx);result?.paintWinMarks();},overlay:()=>result?.paintOverlay(),shakeX:()=> (ko?.shiftX()??0)+magicGuard.shiftX()+fx.reduce((n,e)=>n+e.shiftX(),0),shakeY:()=> cinema.shiftY()+(ko?.shiftY()??0)+heavyFx.shiftY()+slashFx.shiftY()+heavyFloorFx.shiftY()+downImpact.shiftY(),unlock(){oneKon.unlock();arrows?.unlock();show.unlock();},
  read:()=>f({reason,tick:battle.tick,camera:battle.camera,bisha:cinema.read(),shots:[...shots],clones:[...clones],cloneEvents:cloneEvents.slice(-64),clashes:[...clashes],round:clock.snapshot().round,phase:battle.phase,score,cpuDash:dash.read(),uryuuSkill1Media:skill1Media?.read()??null,p1:{...battle.p1},p2:{...battle.p2},contacts:[...contacts],decisions:[...decisions],orihime:assist.read(),oneKon:oneKon.read(),magicGuard:magicGuard.witness(),catchFx:catchFx.witness(),slashFx:slashFx.witness(),throw2Fx:throw2Fx.witness(),heavyFx:heavyFx.witness(),heavyFloorFx:heavyFloorFx.witness(),steelFx:steelFx.witness(),downFx:downFx.read(),sjFx:sjFx.read(),formDashFx:formDashFx.read(),fourDashFx:fourDashFx.read(),slowLeft,airUShadow:airUShadow.read(),fourAirUShadow:fourAirUShadow.read(),oneAirUShadow:oneAirUShadow.read(),downImpact:downImpact.witness(),jumpFx:jumpFx.read(),breakW:fx.map(e=>e.breakWitness()),freeze:battle.freeze,settle:result?.read()??null}),
  reason:()=>reason,dispose(){if(closed)return;closed=true;dash.clear();skill1Media?.clear();downFx.clear();sjFx.clear();formDashFx.clear();fourDashFx.clear();airUShadow.clear();fourAirUShadow.clear();oneAirUShadow.clear();downImpact.reset();throw2Fx.reset();catchFx.reset();heavyFx.reset();slashFx.reset();steelFx.reset();heavyFloorFx.reset();jumpFx.clear();oneKon.destroy();assist.dispose();show.dispose();arrows?.dispose();ko?.reset();koPack?.audio?.destroy();resultPack?.dispose();},
 });
}
