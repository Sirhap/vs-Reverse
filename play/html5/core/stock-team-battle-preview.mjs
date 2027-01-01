import {ownsStockTeamRenjiDownJFly} from "./stock-team-renji-down-u-lane.mjs";
// The first actual Mode12 battle host. Bounded to original Ichigo vs Naruto
// on Xianshi, with a real ordered second opponent, not the Mode40 host.
import {isStockTeamExtraBasePair} from "./stock-team-ichigo-mirror.mjs";
import {ownsStockTeamRukia,stockTeamRukiaPose} from "./stock-team-rukia-cpu.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {createStockTeamBattleWorld,supportsStockTeamFirstFight,ownsStockTeamCombatOutcome,ownsStockTeamFinalChad,ownsStockTeamFinalRenji,ownsStockTeamFinalSasukeEntry,ownsStockTeamLeeReversal,ownsStockTeamSwapReceipt,ownsStockTeamSeriesExit} from "./stock-team-battle-world.mjs";
import {supportsStockTeamCandidateCpu} from "./stock-team-candidate-neutral.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {localStockDrawable} from "./local-duel-actors.mjs";
import {findOriginalWalkCell} from "./original-walk-pack.mjs";
import {findOriginalJumpCell} from "./original-jump-pack.mjs";
import {findOriginalFirstJCell} from "./original-first-j-pack.mjs";
import {findOriginalSecondJCell} from "./original-second-j-pack.mjs";
import {findOriginalLocal2pCell} from "./original-local-2p-pack.mjs";
import {findOriginalNarutoGuardCell} from "./original-naruto-guard-pack.mjs";
import {createStockTeamSasukeSuperMedia} from "./stock-team-sasuke-super-media.mjs";
import {createStockTeamRenjiDownUMedia} from "./stock-team-renji-down-u-media.mjs";
import {createStockTeamSasukeBishaMedia} from "./stock-team-sasuke-bisha-media.mjs";
import {createUryuuTrainingArrowMedia} from "./stock-uryuu-training-arrow-media.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {candidateJAudio,drawTrainingCandidateActor} from "./stock-training-candidate-lane.mjs";
import {paintStagePlanes} from "./stage-paint.mjs";
import {createStockFighterOpticalAreas} from "./stock-fighter-optical-areas.mjs";
import {createStockTeamActiveGaugeHud} from "./stock-team-active-gauge-hud.mjs";
import {createLocalDuelHud} from "./local-duel-hud.mjs";
import * as hudArt from "./original-battle-hud.mjs";
import {loadOriginalBattleGaugeCompanion,isVerifiedOriginalBattleGaugeCompanion} from "./original-battle-gauge-companion.mjs";
import {createStockTrainingAssistHud} from "./stock-training-assist-hud.mjs";
import * as roundArt from "./original-round-opening.mjs";
import * as roundAudio from "./original-round-audio.mjs";
import * as resultArt from "./original-round-result.mjs";
import * as resultAudio from "./original-round-result-audio.mjs";
import * as introArt from "./original-intro-actors.mjs";
import * as introAudio from "./original-intro-actor-audio.mjs";
import * as winnerArt from "./original-winner-actors.mjs";
import * as winnerAudio from "./original-winner-audio.mjs";
import * as koArt from "./original-ground-ko-art.mjs";
import * as koFx from "./original-ground-ko-fx.mjs";
import * as j1Art from "./original-first-j-fx.mjs";
import * as j2Art from "./original-naruto-j1-fx.mjs";
import {createStockLiveIntroActors} from "./stock-live-intro-actors.mjs";
import {createCandidateRoundWinner,advanceCandidateRoundWinner,drawCandidateRoundActor} from "./stock-arcade-candidate-round-actors.mjs";
import {createStockWinnerPose,advanceStockWinnerPose} from "./stock-winner-pose.mjs";
import {createRoundOpeningPaint} from "./local-duel-opening-paint.mjs";
import {createRoundResultPaint} from "./local-duel-result-paint.mjs";
import {createStockResultTransition,applyStockResultTransitionCue,advanceStockResultTransition,createStockSettlementCamera,
  applyStockSettlementCameraCue,stepStockSettlementCamera} from "./stock-settlement-stage.mjs";
import * as introFlow from "./stock-first-round-intro.mjs";
import {createFirstJFx} from "./first-j-fx-playback.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createLocalKoRuntime} from "./local-duel-ko-runtime.mjs";
import {getOriginalFightBgmBuffer} from "./original-stock-fight-bgm.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";
import {loadStockOrdinaryPauseAssets} from "./stock-ordinary-pause.mjs";
const f=Object.freeze;
export async function loadStockTeamBattlePreviewAssets(){
 const [hud,round,roundSound,result,resultSound,intro,takes,winner,winnerSound,ko,koEffects,ichigoJ,narutoJ,gaugeCompanion,pause]=await Promise.all([
  hudArt.loadOriginalBattleHud({expectedManifestSha256:hudArt.ORIGINAL_BATTLE_HUD_MANIFEST_SHA256}),
  roundArt.loadOriginalRoundOpening({expectedManifestSha256:roundArt.ORIGINAL_ROUND_OPENING_MANIFEST_SHA256}),
  roundAudio.loadOriginalRoundAudio({expectedManifestSha256:roundAudio.ORIGINAL_ROUND_AUDIO_MANIFEST_SHA256}),
  resultArt.loadOriginalRoundResult({expectedManifestSha256:resultArt.ORIGINAL_ROUND_RESULT_MANIFEST_SHA256}),
  resultAudio.loadOriginalRoundResultAudio({expectedManifestSha256:resultAudio.ORIGINAL_ROUND_RESULT_AUDIO_MANIFEST_SHA256}),
  introArt.loadOriginalIntroActors(),introAudio.loadOriginalIntroActorAudio(),
  winnerArt.loadOriginalWinnerActors({expectedManifestSha256:winnerArt.ORIGINAL_WINNER_ACTOR_MANIFEST}),
  winnerAudio.loadOriginalWinnerAudio({expectedManifestSha256:"569372acf735cd2a298f3a2097d1b2d160929d1682fc932c95018ae8c8f6b992"}),
  koArt.loadOriginalGroundKoArt(),koFx.loadOriginalGroundKoFx(),
  j1Art.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"}),
  j2Art.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"}),
  loadOriginalBattleGaugeCompanion(),loadStockOrdinaryPauseAssets(),
 ]);
 const all=[hud,round,roundSound,result,resultSound,intro,takes,winner,winnerSound,ko,koEffects,ichigoJ,narutoJ,gaugeCompanion,pause];
 const guards=[hudArt.isVerifiedOriginalBattleHud,roundArt.isVerifiedOriginalRoundOpening,roundAudio.isVerifiedOriginalRoundAudio,
  resultArt.isVerifiedOriginalRoundResult,resultAudio.isVerifiedOriginalRoundResultAudio,introArt.isVerifiedOriginalIntroActors,introAudio.isVerifiedOriginalIntroActorAudio,
  winnerArt.isVerifiedOriginalWinnerActors,winnerAudio.isVerifiedOriginalWinnerAudio,koArt.isVerifiedOriginalGroundKoArt,koFx.isVerifiedOriginalGroundKoFx,
  j1Art.isVerifiedOriginalFirstJFx,j2Art.isVerifiedOriginalNarutoJ1Fx,isVerifiedOriginalBattleGaugeCompanion,Boolean];
 const dispose=()=>{for(const p of all){p?.dispose?.();if(!p?.dispose){p?.atlas?.close?.();for(const im of Object.values(p?.images??{}))im?.close?.();}}};
 if(!guards.every((check,i)=>check(all[i]))){console.warn("Mode12 required original battle resources rejected",guards.map((check,i)=>check(all[i])?null:[i,all[i]?.reason??all[i]?.state]));dispose();return null;}
 return f({hud,round,roundSound,result,resultSound,intro,takes,winner,winnerSound,ko,koEffects,ichigoJ,narutoJ,gaugeCompanion,pause,dispose});
}
function drawCell(world,image,cell,a){
 if(!cell||!image)return false;
 world.save();try{world.translate(a.renderX??a.x,a.renderY??a.y);world.scale(a.facing,1);
  world.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);}finally{world.restore();}
 return true;
}
function drawBase(world,a,pack){
 const {id,timeline,visualFrame,childFrame=0}=localStockDrawable(a),naruto=id==="naruto";
 const reciprocal=naruto&&timeline==="attack"||!naruto&&timeline==="hurt";
 const [p,cell]=timeline==="guard"?[pack.guard,findOriginalNarutoGuardCell(pack.guard,visualFrame,childFrame)]:
  timeline==="chain"?[pack.chain,findOriginalSecondJCell(pack.chain,id,visualFrame)]:
  timeline==="jump"?[pack.jump,findOriginalJumpCell(pack.jump,id,visualFrame,childFrame)]:
  reciprocal?[pack.reciprocal,findOriginalLocal2pCell(pack.reciprocal,id,timeline,visualFrame,childFrame)]:
  ["attack","hurt"].includes(timeline)?[pack.basic,findOriginalFirstJCell(pack.basic,id,timeline,visualFrame,childFrame)]:
  [pack.walk,findOriginalWalkCell(pack.walk,id,timeline,visualFrame)];
 return drawCell(world,p?.images[id],cell,a);
}
function makeAudio({getMusicGain,getSfxGain}){
 let ctx=null,music=null,track=null;
 return {unlock(){const AC=globalThis.AudioContext??globalThis.webkitAudioContext;if(AC){ctx??=new AC();void ctx.resume().catch(()=>{});}},
  play(buffer,offset=0,duration=null){if(!buffer||ctx?.state!=="running")return;const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffer;gain.gain.value=getSfxGain?.()??.7;
    src.connect(gain).connect(ctx.destination);src.onended=()=>{src.disconnect();gain.disconnect();};if(duration===null)src.start(0,offset);else src.start(0,offset,duration);},
  bgm(resources,id){const pack=resources.bgm.find(p=>p.id===id);const use=pack&&Math.random()<=pack.rate?pack:resources.bgm.find(p=>p.id==="map");
    if(!use||ctx?.state!=="running")return false;
    if(music){music.stop();music.disconnect();}const gain=ctx.createGain();music=ctx.createBufferSource();music.buffer=getOriginalFightBgmBuffer(use);music.loop=true;
    gain.gain.value=getMusicGain?.()??.7;music.connect(gain).connect(ctx.destination);music.onended=()=>gain.disconnect();music.start();track=use.id;return true;},
  read:()=>track,dispose(){if(music){music.stop();music.disconnect();music=null;}if(ctx&&ctx.state!=="closed")void ctx.close().catch(()=>{});ctx=null;}};
}
export function createStockTeamBattlePreview({assets,controls,canvas,ctx,getMusicGain,getSfxGain,paintTransition,returnToTitle,returnToSelect,ordinaryTitleReturn,onNotice}){
 if(!assets?.pause||!controls||!ordinaryTitleReturn)return null;
 const audio=makeAudio({getMusicGain,getSfxGain}),introVoice=createStockLiveIntroActors(assets.intro,assets.takes,{getSfxGain});
 const koSound=createLocalRoundAudio(assets.koEffects.audio,[2218,2216,22,4,1],{getSfxGain});
 let session=null,closed=false;
 const unlock=()=>{audio.unlock();introVoice.unlock();koSound.unlock();session?.unlock?.();};
 const dispose=()=>{if(closed)return;closed=true;session?.dispose();introVoice.dispose();koSound.destroy();audio.dispose();assets.dispose();};
 function open({resources,fightTime,life,onBuilt,onBattleBuilt,drawLoading,completedSeriesExit}){
  if(closed||session||!supportsStockTeamFirstFight(resources))return false;
  const world=createStockTeamBattleWorld(resources,{fightTime,life,getSfxGain,completedSeriesExit});if(!world)return false;
  const initialMembers=resources.teams.map(t=>t[0]),initialCandidates=initialMembers.map(m=>m.pack.candidate??m.pack.stageTwo??null);
  let uryuuMedia=initialCandidates[1]?.id==="uryuu"?createUryuuTrainingArrowMedia(initialCandidates[1],assets.narutoJ,{getSfxGain}):null;
  if(initialCandidates[1]?.id==="uryuu"&&!uryuuMedia){world.dispose();return false;}
  const initialMirror=isStockTeamExtraBasePair(initialMembers[0].id,initialMembers[1].id);
  let state=world.snapshot(),phase="loading-transition",intro=introFlow.createStockFirstRoundIntroController(initialMirror||initialMembers.some(ownsStockTeamRukia)||initialCandidates.some(Boolean)?
    {teamPair:initialMembers,teamResources:resources,round:1}:{}),introIdle=null,swapIntro=null;
  let overlay=applyStockResultTransitionCue(createStockResultTransition({fps:30}),{type:"transition-in"}).state,camera=null;
  let card=null,koVisual=null,sourceOutcome=null,winnerPose=null,winnerDelay=0,hold=0,settlementPhase=null,settlementStart=null,lastDeathKey=null;
  let rows=[],events=[],cpuSamples=[],painted=0,konPainted=0,hud=null,returning=false,roundActive=false,second=Boolean(initialCandidates[1]),playerCandidate=initialCandidates[0],disposed=false,hadBattle=false,retiredClock=null;
  const fieldSteps=["lee","neji","kakashi","gaara","temari","killerbee"].includes(playerCandidate?.id)?getOriginalStockFootstepBuffers(playerCandidate.steps):null;
  const control=new AbortController(),{signal}=control;
  let pauseOpen=false,pauseMenu=null,pausePaint=null,confirmPaint=null,quitRequested=false;
  const pauseToggle=document.querySelector("[data-training-pause-toggle]"),pauseAssets=assets.pause,
    pauseAudio=pauseAssets.audio(getSfxGain);
  let pauseTitleAudio=ordinaryTitleReturn.createAudio();
  const keyAllowed=()=>phase==="active"&&!pauseOpen&&!document.hidden;
  const touch=bindSampledTouchControls(controls,{enabled:keyAllowed,bufferTaps:false}),input=bindLocalDuelInput(window,{touch,enabled:keyAllowed,allowP2:false,p1Assist:true,p1Skill:true});
  const pauseController=pauseAssets.create({canvas,toggleButton:pauseToggle,isReady:()=>phase==="active"&&!document.hidden&&!disposed,
    resetCombatInput:()=>input.reset(),onPaused(open){
      world.resetPauseInput();pauseOpen=open;touch.setEnabled(keyAllowed());controls.toggleAttribute("data-training-paused",open);
      if(pauseToggle){pauseToggle.textContent=open?"继续":"暂停";pauseToggle.setAttribute("aria-label",open?"继续对战":"暂停对战");}
    },unlockAudio(){pauseAudio.unlock();void pauseTitleAudio?.unlock();},playCue:pauseAudio.play,
    onReturnTitle(){quitRequested=true;audio.dispose();pauseTitleAudio?.setMusicGain(getMusicGain());pauseTitleAudio?.setSfxGain(getSfxGain());pauseTitleAudio?.start();}
  });
  const skillButton=controls.querySelector('[data-key="KeyU"]');
  const assistButton=controls.querySelector('[data-key="KeyO"]');if(assistButton)assistButton.hidden=!world.kon.available();
  const jFx=[assets.ichigoJ,assets.narutoJ].map((p,i)=>createFirstJFx({atlas:p.atlas,frames:p.frames,play:name=>audio.play(p.audio[name]),hitType:i?2:1}));
  const makeEnemyBaseFx=(naruto)=>{const art=naruto?assets.narutoJ:assets.ichigoJ;
    return createFirstJFx({atlas:art.atlas,frames:art.frames,play:name=>audio.play(art.audio[name]),hitType:naruto?2:1});};
  let mirrorFx=makeEnemyBaseFx(initialMembers.every(m=>m.id==="naruto"));
  const opponentType1Fx=createFirstJFx({atlas:assets.ichigoJ.atlas,frames:assets.ichigoJ.frames,play:name=>audio.play(assets.ichigoJ.audio[name]),hitType:1});
  const chadFx=createFirstJFx({atlas:assets.narutoJ.atlas,frames:assets.narutoJ.frames,play:name=>audio.play(assets.narutoJ.audio[name]),hitType:2});
  const cardPaint=createRoundResultPaint(ctx,assets.result,resultArt.findOriginalRoundResultRow),openingPaint=createRoundOpeningPaint(ctx,assets.round,roundArt.findOriginalRoundOpeningRow);
  function playCandidateBuffer(buffer,role){
    audio.play(buffer);
    if(role==="die"&&buffer)record("team-candidate-death-voice",{id:state.battle.ko?.loserFighterId,samples:buffer.length});
  }
  const makeTeamKoRuntime=candidateEntry=>createLocalKoRuntime({fx:assets.koEffects,cardArt:assets.ko,audio:koSound,
    candidateEntry,playCandidateBuffer,advanceCandidateWinner:world.advanceKoWinner});
  let koRuntime=makeTeamKoRuntime(initialCandidates.every(Boolean)?null:initialCandidates.find(Boolean)??null);
  const mapLayers=resources.map.layers.map(row=>({...row,image:resources.map.images[row.assetId]})),optical=createStockFighterOpticalAreas();
  let hudPaint=createLocalDuelHud(assets.hud,playerCandidate?{playerCandidate,playerId:playerCandidate.id,candidate:initialCandidates[1],opponentId:initialMembers[1].id}:{playerId:initialMembers[0].id,playerFace:initialMembers[0].pack.rukia?.portrait,teamResources:resources,candidate:initialCandidates[1],opponentId:ownsStockTeamRukia(initialMembers[1])?initialMembers[1].id:initialMembers[1].id==="ichigo"?"ichigo":"naruto",opponentFace:initialMembers[1].pack.rukia?.portrait});
  const activeGauges=createStockTeamActiveGaugeHud(assets.hud,resources),assistHud=createStockTrainingAssistHud(assets.hud,assets.gaugeCompanion);if(!activeGauges||!assistHud)return false;
  const member=seat=>resources.teams[seat-1][state.roster.groups[seat-1].active];
  const stageActors=()=>koVisual??state.battle,shown=a=>({x:a.renderX??a.x,y:a.renderY??a.y});
  const record=(type,values={})=>events.push(f({type,...values}));
  const makeBishaMedia=(a,b)=>["lee","renji"].includes(a?.id)&&b?.id==="sasuke"&&b.bisha?createStockTeamSasukeBishaMedia(b,a,audio,{getSfxGain,record}):null;
  let sasukeBishaMedia=makeBishaMedia(initialCandidates[0],initialCandidates[1]);
  const makeSuperMedia=(a,b)=>["lee","renji"].includes(a?.id)&&b?.id==="sasuke"&&b.superEntry?createStockTeamSasukeSuperMedia(b,a,audio,{getSfxGain,record}):null;
  let sasukeSuperMedia=makeSuperMedia(initialCandidates[0],initialCandidates[1]);
  const makeRenjiUMedia=(a,b)=>a?.id==="renji"&&b?.id==="sasuke"?createStockTeamRenjiDownUMedia(a,b,audio,record):null;
  let renjiDownUMedia=makeRenjiUMedia(initialCandidates[0],initialCandidates[1]);if(skillButton)skillButton.hidden=!renjiDownUMedia;
  const playCandidateIntro=(entry,frame)=>{if([1,2].some(seat=>ownsStockTeamRukia(member(seat))&&member(seat).pack.rukiaIntro===entry)){for(const c of entry.cues(frame))audio.play(c.buffer,c.offset,c.duration);return;}for(const buffer of entry.sounds?.(frame)??[entry.sound?.(frame)].filter(Boolean))audio.play(buffer);};
  const act=e=>{
    record(e.type,e);
    if(e.type==="sound")audio.play(assets.roundSound.audio[e.soundId]);
    else if(e.type==="camera-focus-intro")camera=applyStockSettlementCameraCue(createStockSettlementCamera(state.battle.camera),{type:"camera-focus-winner",seat:e.seat});
    else if(e.type==="camera-resume-intro")camera=null;
    else if(e.type==="actor-intro"){
      const entry=member(e.seat).pack.candidate??member(e.seat).pack.stageTwo??member(e.seat).pack.rukiaIntro;
      if(entry){swapIntro={entry,seat:e.seat,frame:entry.start,id:entry.id};playCandidateIntro(entry,entry.start);}
      else if(!introVoice.start(e,{teamResources:resources,teamSwap:state.swap}))throw Error("Original team intro actor admission failed");
    }
    if(e.type==="round-open"){
      const entry=second?member(2).pack.candidate??member(2).pack.stageTwo:null;
      const playable=playerCandidate?world.playerCandidateReady()&&((state.battle.p2.qi??0)<100||world.playerCandidateHighQi()&&Boolean(sasukeBishaMedia)):!second||supportsStockTeamCandidateCpu(entry)&&(state.battle.p2.qi??0)<100;
      phase=playable?"active":"next-member-boundary";roundActive=playable;hadBattle=true;touch.setEnabled(keyAllowed());
      const scope=playerCandidate?.id==="lee"&&state.battle.p2.id==="ichigo"?"原李与一护的普通 J 已接入；此对的致死、援助和其它技能尚未验证。":playerCandidate?.id==="lee"&&state.battle.p2.id==="naruto"?"原李与鸣人的普通 J、独立致死、胜姿和指定继任者已接入；其它技能与整队路线尚未验证。":ownsStockTeamRukia(member(1))?"玩家露琪亚与电脑鸣人双方原普通J已接入；双方致死、其它技能与援助未接入。":state.battle.p1.id==="naruto"&&state.battle.p2.id==="naruto"?"双方各自原鸣人普通J已接入；双方致死、其它技能与援助未接入。":state.battle.p1.id==="naruto"&&state.battle.p2.id==="ichigo"?"鸣人与一护都可用原普通 J 击倒对方；仅已验证的下一位队员可继续。相杀、高气与其它技能未验证。":ownsStockTeamRukia(member(2))?"双方原普通J已接入；致死、援助和高气技能未接入。":initialMirror&&!second&&state.battle.p2.id==="ichigo"?"双方各自原一护普通J已接入；双方致死、援助和其它技能仍是边界。":playerCandidate?.id==="renji"&&state.battle.p2.id==="sasuke"&&renjiDownUMedia?"恋次与佐助普通J、恋次原S+U远程非致死及佐助100至不足300气I/W+I原非致死已接入；超必杀、致死与其余动作仍是边界。":playerCandidate?.id==="lee"&&state.battle.p2.id==="sasuke"&&sasukeBishaMedia?"小李和佐助原普通J、佐助100至不足300气的 I/W+I 与小李非致死飞倒已接入；超必杀、钢体反击和致死仍是边界。":playerCandidate&&second?"双候选原普通J已接入；双方未接入的致死、援助、其它技能与高气仍是边界。":
        ["sasuke","gaara","temari","killerbee","ichigo_zero"].includes(playerCandidate?.id)?"玩家和鸣人的原普通J已接入；双方致死、该阵容援助及其它技能仍是边界。":
        playerCandidate?"原玩家候选普通J及鸣人反向致死已接入；玩家候选胜者、该阵容援助与其它技能仍是边界。":
        second&&entry?.id==="uryuu"?"原石田雨龙远程普通J和一护原普通J已接入；双方致死、援助与其它技能仍是边界。":
        second&&["sakura","lee","neji","kakashi","gaara","temari","killerbee","renji","ichigo_zero","gaara","temari","killerbee","sasuke_xz","karin","juggo","itachi","naruto_xianren","jiraiya","orochimaru","pain","konan","madara","ichigo_wanjie","byakuya","kenpachi","ikkaku","toushirou","toushirou_wanjie","byakuya_wanjie","mayuri","ulquiorra","yin","aizen","didala","grimmjow","soifon","ichigo_neixu","ichigo_xuhua_half","kenshin","kakashi_sw","naruto_yw","sasuke_zy","obito","orihime"].includes(entry?.id)?"原候选及一护普通J已接入；双方致死、该阵容援助与高气技能仍是边界。":
        second?"原普通J及玩家致死候选已接入；候选反向致死、该阵容援助与高气技能仍是边界。":
        "原双方普通J、玩家魂援助已接入；其它技能与电脑援助仍是边界。";
      onNotice?.(playable?"小队对电脑第"+state.battle.clock.snapshot().round+"回合："+scope:
        playerCandidate&&second?"双方队员已真实换入并按原顺序开场；双候选的实际交战尚未接入。":"下一位队员真实换入并播放原开场；新玩家角色或电脑高气及其它原动作尚未接入。");
    }
  };
  const arrowEvents=step=>{intro=step.state;step.events.forEach(act);};
  function fireIntro(w){
    const a=introVoice.step({animation:w.animation});if(a){introIdle=a;record("team-intro-idle",{seat:a.seat,id:a.id,sourceFrame:a.sourceFrame,drained:a.drained});}
    if(swapIntro&&w.animation){
      const frame=swapIntro.frame+1;
      if(frame===swapIntro.entry.idle){introIdle=f({type:"intro-idle",seat:swapIntro.seat,id:swapIntro.id,sourceFrame:frame,drained:true});record("team-intro-idle",{seat:introIdle.seat,id:introIdle.id,sourceFrame:introIdle.sourceFrame,drained:introIdle.drained});swapIntro=null;}
      else{swapIntro={...swapIntro,frame};playCandidateIntro(swapIntro.entry,frame);}
    }
    arrowEvents(introFlow.advanceStockFirstRoundIntroUi(intro,{callback:"round-number"}));
    if(w.animation)arrowEvents(introFlow.advanceStockFirstRoundIntroUi(intro,{callback:"round-ui"}));
    const before=state.battle.tick;state=world.sample({},{starting:true,animation:w.animation});
    const live=introVoice.read(),actors=[state.battle.p1,state.battle.p2].map((a,i)=>({...a,actionState:live?.seat===i+1||swapIntro&&swapIntro.seat===i+1?60:a.actionState}));
    arrowEvents(introFlow.advanceStockFirstRoundIntroController(intro,{worldRan:state.battle.tick>before,actors,introIdle}));
    if(intro.waitingSeat===null)introIdle=null;
  }
  function recordArrowSettlement(before,next){
    if(!uryuuMedia||next.ordinaryTimeoutWorld!==true)return;
    const a=before.p2.uryuuArrows??[],b=next.p2.uryuuArrows??[],ran=next.tick!==before.tick;
    if(a.length||b.length||next.contacts.some(c=>c.detachedArrow)){
      const actor=x=>f({key:x.teamActorKey,hp:x.hp,qi:x.qi,frame:x.frame});
      const arrows=list=>f(list.map(({x,y,hold,frame,phase,hitTimes})=>f({x,y,hold,frame,phase,hitTimes})));
      record("team-uryuu-settlement-world",{round:next.clock.snapshot().round,tick:next.tick,outerTick:next.outerTick,
        animation:next.animation,worldRan:ran,clock:next.clock.snapshot().displayTime,p1:actor(next.p1),p2:actor(next.p2),
        before:arrows(a),after:arrows(b)});
      for(const hit of next.contacts)if(hit.detachedArrow===true&&hit.hpLocked===true){
        record("team-uryuu-settlement-hit",{round:next.clock.snapshot().round,tick:next.tick,ownerKey:next.p2.teamActorKey,targetKey:next.p1.teamActorKey,contact:hit});
        if(phase==="settlement")rows.push(f({tick:next.tick,round:next.clock.snapshot().round,clock:next.clock.snapshot().displayTime,contact:hit}));
      }
    }
  }
  function startSettlement(){
    sourceOutcome=state.receipt;phase="settlement";roundActive=false;settlementStart=state.battle.outerTick;camera=null;winnerPose=null;
    if(sourceOutcome.cause==="ko"){koVisual=state.battle;koRuntime.begin(koVisual);settlementPhase="ko";}
    else{card={kind:"timeOver",frame:220};settlementPhase="time-card";}
    record("team-round-outcome",{cause:sourceOutcome.cause,winner:sourceOutcome.winner,sourceOwned:ownsStockTeamCombatOutcome(sourceOutcome,state.battle),raw:sourceOutcome.raw});
  }
  function showWinner(){
    const seat=sourceOutcome.winner,a=seat===1?state.battle.p1:state.battle.p2;
    const lee=seat===1&&a.id==="lee"&&(sourceOutcome.cause==="time-over"&&(["naruto","ichigo","sasuke"].includes(state.battle.p2.id)||ownsStockTeamFinalChad(sourceOutcome.openingSwap,resources)&&state.battle.p2.id==="chad")||sourceOutcome.cause==="ko"&&sourceOutcome.source.teamWinnerEntry===playerCandidate&&state.battle.p2.id==="naruto")&&ownsStockTeamCombatOutcome(sourceOutcome,state.battle);
    if(lee)winnerPose=createCandidateRoundWinner(playerCandidate,{seat,resources,member:member(1)});
    const finalRenji=ownsStockTeamFinalRenji(sourceOutcome.openingSwap,resources)&&sourceOutcome.cause==="time-over"&&ownsStockTeamCombatOutcome(sourceOutcome,state.battle);
    if(seat===1&&a.id==="renji"&&finalRenji)winnerPose=createCandidateRoundWinner(playerCandidate,{seat,resources,member:member(1),teamSwap:sourceOutcome.openingSwap});
    const sasuke=seat===2&&a.id==="sasuke"&&sourceOutcome.cause==="time-over"&&(finalRenji||ownsStockTeamFinalSasukeEntry(sourceOutcome.openingSwap,resources)&&ownsStockTeamCombatOutcome(sourceOutcome,state.battle));
    if(sasuke)winnerPose=createCandidateRoundWinner(member(2).pack.candidate,{seat});
    if(!winnerPose&&!["ichigo","naruto"].includes(a.id)){phase="candidate-winner-boundary";onNotice?.("本回合真实结果已确定，候选胜者结算动作尚未接入。");return;}
    winnerPose??=createStockWinnerPose(a.id,seat);card={kind:"winner",frame:1,seat,perfect:a.hp>=a.hpMax};
    camera=applyStockSettlementCameraCue(createStockSettlementCamera(state.battle.camera),{type:"camera-focus-winner",seat});
    settlementPhase="winner";hold=180;record("team-winner-pose",{seat,id:a.id,heal:sourceOutcome.projection.healing});
  }
  function recordKon(kon,b,worldTick=b.tick){
    if(kon)for(const event of kon.events)record("team-kon-source",{...event,type:"team-kon-source",sourceType:event.type,round:b.clock.snapshot().round,clock:b.clock.snapshot().displayTime,
      worldTick,ownerKey:b.p1.teamActorKey,fzqi:kon.fzqi});
  }
  function settle(w){
    if(sourceOutcome.cause==="time-over"){
      const before=state.battle,settled=world.advanceSettlement(sourceOutcome);
      if(settled){
        state=settled;const next=state.battle,ran=next.tick!==before.tick;
        uryuuMedia?.step(w.animation,next.contacts,next,ran,before);
        recordArrowSettlement(before,next);
      }
    }
    const tail=sourceOutcome.cause==="ko"?world.kon.beginKoTail(sourceOutcome,koVisual,w.animation):null;
    const finishTail=(ran,anim)=>{
      const k=tail?.finish(koVisual,ran,anim);
      if(!k)return;
      if(koVisual.p1.fzqi!==k.fzqi)koVisual={...koVisual,p1:{...koVisual.p1,fzqi:k.fzqi}};
      recordKon(k,koVisual);
    };
    if(settlementPhase!=="ko"){
      finishTail(true,w.animation);
      if(tail?.paused)return;
    }
    if(settlementPhase==="time-card"&&w.animation){
      card={...card,frame:card.frame+1};if(card.frame===222)audio.play(assets.resultSound.audio[190]);
      if(card.frame===263){
        if(sourceOutcome.winner===null){card={kind:"draw",frame:267};settlementPhase="draw-card";record("team-draw-card-start",{frame:267});}
        else{winnerDelay=60;settlementPhase="winner-delay";}
      }
    }else if(settlementPhase==="draw-card"&&w.animation){
      card={...card,frame:card.frame+1};if(card.frame===268)audio.play(assets.resultSound.audio[193]);
      if(card.frame===309){settlementPhase="draw-complete";record("team-draw-card-complete",{frame:309});}
    }else if(settlementPhase==="draw-complete"){completeRound(false);}
    else if(settlementPhase==="ko"){
      koVisual={...koVisual,outerTick:koVisual.outerTick+1};const step=koRuntime.advance(koVisual,tail?.paused?{...w,pauseKoActors:true}:w);koVisual=step.state;
      finishTail(step.worldRan,step.actorAnimation===true);
      const loser=sourceOutcome.winner===1?koVisual.p2:koVisual.p1;
      const winner=sourceOutcome.winner===1?koVisual.p1:koVisual.p2,round=sourceOutcome.round;
      if(step.worldRan&&(koVisual.ko?.teamWinnerEntry||koVisual.ko?.teamBaseWinner)&&winner.active==="move"&&!events.some(e=>e.type==="team-ko-player-idle"&&e.round===round)){
        record("team-ko-player-idle",{round,id:winner.id,frame:winner.frame,qi:winner.qi,loserQiNow:loser.qi});
      }
      const witness=koRuntime.witness(),key=witness&&witness.phase+":"+witness.actorFrame+":"+witness.sourceFrame;
      if(key&&key!==lastDeathKey){lastDeathKey=key;record("team-death-source",{...witness,actionState:loser.actionState,round:state.battle.clock.snapshot().round,id:loser.id});}
      if(loser.actionState===30){winnerDelay=120;settlementPhase="winner-delay";}
    }else if(settlementPhase==="winner-delay"&&--winnerDelay<=0)showWinner();
    else if(settlementPhase==="winner"){
      if(["lee","sasuke","renji"].includes(winnerPose.id)){
        const previous=winnerPose.frame,entry=winnerPose.seat===1?playerCandidate:member(2).pack.candidate;
        winnerPose=advanceCandidateRoundWinner(entry,winnerPose,w.animation);
        if(winnerPose.sound)audio.play(winnerPose.sound);
        if(previous!==winnerPose.frame)record(winnerPose.seat===1?"team-player-victory-frame":"team-candidate-victory-frame",{id:winnerPose.id,seat:winnerPose.seat,round:sourceOutcome.round,frame:winnerPose.frame,samples:winnerPose.sound?.length??null});
      }else winnerPose=advanceStockWinnerPose(winnerPose,w.animation);
      if(winnerPose.soundId)audio.play(assets.winnerSound.audio[winnerPose.soundId]);
      if(card.frame<(card.perfect?56:29))card={...card,frame:card.frame+1};
      if(--hold<=0){settlementPhase="transition";overlay=applyStockResultTransitionCue(createStockResultTransition(),{type:"transition-in"}).state;}
    }else if(settlementPhase==="transition"){
      const t=advanceStockResultTransition(overlay);overlay=t.state;
      if(t.events.some(e=>e.type==="transition-complete")){
        completeRound(true);
      }
    }
  }
  function completeRound(hadIncoming){
    const next=world.applySettlement(sourceOutcome,{presentationComplete:true});
    if(!next){phase="unverified-swap-boundary";return;}
    state=next;
    if(next.seriesExit){
      const owned=ownsStockTeamSeriesExit(next.seriesExit,resources);
      phase="return-select";record("team-series-exit",{...next.seriesExit,owned});
      if(owned){
        const returned=returnToSelect?.(next.seriesExit,resources)===true;
        record("team-selector-return",{returned,oldMediaReleased:!ownsStockTeamSeriesExit(next.seriesExit,resources),mode:12});
      }
      return;
    }
    record("team-swap",{...next.swap,owned:ownsStockTeamSwapReceipt(next.swap,resources)});
    if(state.phase!=="intro"){phase=state.phase;onNotice?.("本回合真实结束，本组合的下一位演员未通过当前实战接入，未伪造换人；按 ESC 返回标题。");return;}
    if(assistButton)assistButton.hidden=!world.kon.available();
    const dualDraw=next.swap.winner===null&&next.swap.swaps.length===2;
    const swapSeat=dualDraw?null:next.swap.swaps[0]?.seat;
    if(!dualDraw&&![1,2].includes(swapSeat)){phase="unsupported-next-actor-boundary";return;}
    playerCandidate=member(1).pack.candidate??member(1).pack.stageTwo??null;
    second=Boolean(member(2).pack.candidate??member(2).pack.stageTwo);
    lastDeathKey=null;koRuntime.reset();card=null;koVisual=null;winnerPose=null;sourceOutcome=null;camera=null;settlementPhase=null;
    const opponentCandidate=member(2).pack.candidate??member(2).pack.stageTwo??null;
    uryuuMedia?.dispose();uryuuMedia=opponentCandidate?.id==="uryuu"?createUryuuTrainingArrowMedia(opponentCandidate,assets.narutoJ,{getSfxGain}):null;
    if(opponentCandidate?.id==="uryuu"&&!uryuuMedia){phase="unsupported-next-actor-boundary";return;}uryuuMedia?.unlock();
    sasukeBishaMedia?.dispose();sasukeBishaMedia=makeBishaMedia(playerCandidate,opponentCandidate);sasukeBishaMedia?.unlock();
    sasukeSuperMedia?.dispose();sasukeSuperMedia=makeSuperMedia(playerCandidate,opponentCandidate);sasukeSuperMedia?.unlock();
    renjiDownUMedia?.dispose();renjiDownUMedia=makeRenjiUMedia(playerCandidate,opponentCandidate);if(skillButton)skillButton.hidden=!renjiDownUMedia;
    const candidate=dualDraw?null:member(swapSeat).pack.candidate??member(swapSeat).pack.stageTwo;
    koRuntime=makeTeamKoRuntime(dualDraw?null:playerCandidate??(second?candidate:null));
    const baseRelay=swapSeat===2&&member(1).id==="naruto"&&member(2).id==="naruto"&&next.swap.swaps[0].removed==="ichigo";
    if(baseRelay)mirrorFx=makeEnemyBaseFx(true);
    hudPaint=createLocalDuelHud(assets.hud,baseRelay?{playerId:"naruto",opponentId:"naruto",teamResources:resources,teamSwap:next.swap}:playerCandidate?{playerCandidate,playerId:playerCandidate.id,candidate:opponentCandidate,opponentId:member(2).id}:{candidate});
    const incomingLee=swapSeat===1&&member(1).id==="lee"&&member(2).id==="ichigo"&&next.swap.swaps[0].removed==="naruto";
    intro=introFlow.createStockFirstRoundIntroController(ownsStockTeamFinalRenji(next.swap,resources)||ownsStockTeamFinalChad(next.swap,resources)||ownsStockTeamLeeReversal(next.swap,resources)||incomingLee||baseRelay||swapSeat===2&&member(1).id==="lee"&&["sasuke","ichigo"].includes(member(2).id)?{teamIntroSeat:swapSeat,teamPair:[member(1),member(2)],teamResources:resources,teamSwap:state.swap,round:state.battle.clock.snapshot().round}:dualDraw?{teamPair:[member(1),member(2)],teamResources:resources,round:state.battle.clock.snapshot().round}:{candidate,teamIntroSeat:swapSeat,round:state.battle.clock.snapshot().round});
    if(swapSeat===1)camera=applyStockSettlementCameraCue(createStockSettlementCamera(state.battle.camera),{type:"camera-focus-winner",seat:1});
    overlay=applyStockResultTransitionCue(overlay,{type:"start-next-round"}).state;phase="battle-transition";
    const bgmSeat=swapSeat??2;audio.bgm(resources,member(bgmSeat).id);record("team-bgm-request",{seat:bgmSeat,id:member(bgmSeat).id,track:audio.read()});
    if(dualDraw)record("team-draw-next-intro",{seats:f([1,2]),incomingTransition:hadIncoming});
  }
  function onStep(w){
    if(pauseToggle)pauseToggle.hidden=phase!=="active";
    if(phase==="active"){
      pauseMenu=pauseController.tick({animation:w.animation,nowMs:performance.now(),active:true});
      if(quitRequested){
        const carried=pauseTitleAudio;pauseTitleAudio=null;ordinaryTitleReturn.go(carried);return;
      }
      if(pauseMenu.receipt.blockWorld)return;
    }
    if(phase!=="loading-transition"){activeGauges.step(state.battle,state.roster);if(world.kon.available())assistHud.update(stageActors(),{animation:w.animation});}
    if(phase==="loading-transition"||phase==="battle-transition"){
      if(overlay.fps===30&&!w.animation)return;
      const t=advanceStockResultTransition(overlay);overlay=t.state;
      if(phase==="loading-transition"&&t.events.some(e=>e.type==="transition-complete")){
        phase="battle-transition";overlay=applyStockResultTransitionCue(overlay,{type:"start-next-round"}).state;
        onBattleBuilt?.();audio.bgm(resources,member(2).id);record("team-first-battle-built",{mode:12});
      }else if(phase==="battle-transition"&&t.events.some(e=>e.type==="detach-transition")){
        phase="intro";arrowEvents(introFlow.completeStockFirstRoundIntroTransition(intro));
      }
      return;
    }
    if(phase==="intro")fireIntro(w);
    else if(phase==="active"){
      const sampled=input.sample()[0],keys=renjiDownUMedia?sampled:{...sampled,skill:false},before=state.battle;state=world.sample(keys,{animation:w.animation});
      const next=state.battle,kon=world.kon.read();
      sasukeBishaMedia?.step(w.animation,next,before);sasukeSuperMedia?.step(w.animation,next,before);renjiDownUMedia?.step(w.animation,next,before);
      recordKon(kon,next);
      const evidence=world.cpuEvidence(),decision=evidence.lastDecision,round=next.clock.snapshot().round;
      if(decision?.type==="source-level6-candidate-neutral"&&
         !cpuSamples.some(s=>s.round===round&&s.target===decision.target&&s.id===decision.id&&s.boundary===decision.boundary&&
           s.commandsUsed.left===evidence.commandsUsed.left&&s.commandsUsed.right===evidence.commandsUsed.right&&s.commandsUsed.attack===evidence.commandsUsed.attack)){
        cpuSamples.push(f({id:decision.id,target:decision.target,round,sourceLevel:evidence.sourceLevel,scope:evidence.scope,boundary:decision.boundary,
          tick:decision.tick,moveFrameBefore:decision.moveFrameBefore,moves:decision.moves,commandsUsed:evidence.commandsUsed,nextDecision:decision.commands,draws:decision.draws}));
      }
      if(second&&next.tick>before.tick){
        const media=candidateJAudio(member(2).pack.candidate??member(2).pack.stageTwo);
        // Kamui F145 entryPending emits #97 even on a non-animation world callback.
        if(media&&next.p2.id==="kakashi_sw")for(const cue of media.cues(next.p2.candidateJ?.soundFrame)){audio.play(media.buffers[cue]);record("team-candidate-source-sound",{seat:2,id:next.p2.id,sourceFrame:cue,worldTick:next.tick,samples:media.buffers[cue].length});}
        else if(media&&next.animation&&next.p2.frame!==before.p2.frame)for(const cue of media.cues(next.p2.id==="sasuke"?next.p2.candidateJ?.soundId:next.p2.id==="sakura"?next.p2.candidateJ?.cue:next.p2.frame))audio.play(media.buffers[cue]);
        if(media&&next.animation&&media.move)for(const cue of media.move(next.p2)??[])audio.play(media.buffers[cue]);
        if(playerCandidate?.id==="lee"&&next.p2.id==="chad"&&media?.hurtId&&next.contacts.some(c=>c.target==="p2"&&c.kind!=="ko"))audio.play(media.buffers[media.hurtId]);
        if(next.p2.id==="sasuke"&&next.contacts.some(c=>c.target==="p2"&&c.kind!=="ko"&&c.detachedSymbol!==283&&c.id!=="kj1"))audio.play(member(2).pack.candidate?.actor.voice("hurt"));
      }
      if(playerCandidate&&next.tick>before.tick){
        const media=candidateJAudio(playerCandidate);
        if(media&&next.animation&&next.p1.frame!==before.p1.frame)for(const cue of media.cues(next.p1.id==="sasuke"?next.p1.candidateJ?.soundId:next.p1.frame)){
          const buffer=media.buffers[cue];audio.play(buffer);
          if(next.p1.id==="renji"&&next.p1.active==="candidate-j")record("team-renji-chain-sound",{frame:next.p1.frame,samples:buffer.length,label:next.p1.actionLabel});
        }
        if(media&&next.animation&&media.move)for(const cue of media.move(next.p1)??[]){
          const buffer=media.buffers[cue];audio.play(buffer);
          if(playerCandidate.id==="ichigo_zero"&&buffer&&next.p1.footstepFrame===next.p1.frame)
            record("team-player-footstep",{seat:1,id:next.p1.id,sourceFrame:next.p1.frame,worldTick:next.tick,samples:buffer.length});
        }
        if(fieldSteps&&next.animation&&next.p1.id===initialMembers[0].id&&next.p1.pose==="walk"&&next.p1.footstepFrame===next.p1.frame&&STOCK_WALK_PROFILES[next.p1.id].footstepFrames.includes(next.p1.frame)){
          const buffer=fieldSteps[Math.floor(Math.random()*3)];audio.play(buffer);
          record("team-player-footstep",{seat:1,id:next.p1.id,sourceFrame:next.p1.frame,worldTick:next.tick,samples:buffer.length});
        }
        if(media?.hurtId&&next.contacts.some(c=>c.target==="p1"&&c.kind!=="ko"&&c.hitType!==9&&!["cbs2","cbs3","cbs"].includes(c.id))){
          for(const cue of Array.isArray(media.hurtId)?media.hurtId:[media.hurtId])audio.play(media.buffers[cue]);
        }
        if(next.p1.id==="sasuke"&&next.contacts.some(c=>c.target==="p1"&&c.kind!=="ko"))audio.play(playerCandidate.actor.voice("hurt"));
      }
      if(next.tick>before.tick&&next.animation)for(const seat of [1,2]){
       const rukia=member(seat).pack.rukia,actor=next["p"+seat];if(!rukia)continue;
       if(actor.rukiaSwing)audio.play(rukia.cue);
       if(actor.rukiaFootstep)audio.play(rukia.stepSounds["step"+(1+Math.floor(Math.random()*3))]);
      }
      const mirror=isStockTeamExtraBasePair(next.p1.id,next.p2.id),leeIchigo=next.p1.id==="lee"&&next.p2.id==="ichigo",baseFx=mirror||leeIchigo,reverseBase=mirror&&next.p1.id==="naruto";
      jFx.forEach((fx,i)=>fx.advance({animation:w.animation,swing:next.tick>before.tick&&Boolean(reverseBase?(i&&next.p1.attackEvent):i?(!baseFx&&!second&&next.p2.attackEvent):!playerCandidate&&next.p1.attackEvent),
        contact:next.contacts.find(c=>c.kind!=="ko"&&(reverseBase?i&&c.attacker==="p1":(c.attacker===(i?"p2":"p1")||i&&c.attacker==="kon")&&(i?!baseFx:!playerCandidate||["renji","ichigo_zero"].includes(playerCandidate.id))))}));
      mirrorFx.advance({animation:w.animation,swing:baseFx&&next.tick>before.tick&&Boolean(next.p2.attackEvent),contact:baseFx?next.contacts.find(c=>c.kind!=="ko"&&c.attacker==="p2"):null});
      if(next.ordinaryTimeoutWorld===true)uryuuMedia?.step(w.animation,next.contacts,next,next.tick!==before.tick,before);
      else uryuuMedia?.step(w.animation,next.contacts);
      if(second||ownsStockTeamRukia(member(2)))opponentType1Fx.advance({animation:w.animation,contact:next.contacts.find(c=>c.kind!=="ko"&&c.attacker==="p2"&&c.hitType===1)});
      if(["chad","sasuke","lee","neji","kakashi","gaara","temari","killerbee"].includes(playerCandidate?.id)||member(1).id==="rukia")chadFx.advance({animation:w.animation,contact:next.contacts.find(c=>c.kind!=="ko"&&c.attacker==="p1")});
      if(next.tick>before.tick){
        for(const c of next.contacts){
          rows.push(f({tick:next.tick,round:next.clock.snapshot().round,clock:next.clock.snapshot().displayTime,contact:c}));
        }
        rows.push(f({tick:next.tick,clock:f(next.clock.snapshot()),animation:next.animation,cpu:world.cpuEvidence().commandsUsed,p1:{id:next.p1.id,hp:next.p1.hp,x:next.p1.x,frame:next.p1.frame,qi:next.p1.qi},p2:{id:next.p2.id,hp:next.p2.hp,x:next.p2.x,frame:next.p2.frame,qi:next.p2.qi},keys}));
        if(rows.length>600)rows=rows.slice(-600);
      }
      if(state.phase==="settlement"){recordArrowSettlement(before,next);startSettlement();}
      else if(state.phase!=="active"){phase=state.phase;roundActive=false;onNotice?.("此候选进入原高气或未验证动作/致死边界，未模拟缺失行为。");}
    }else if(phase==="settlement")settle(w);
    if(camera){const b=stageActors();camera=stepStockSettlementCamera(camera,{p1:shown(b.p1),p2:shown(b.p2)});}
  }
  function paint(){
    if(phase==="loading-transition"){drawLoading();paintTransition(overlay);return;}
    const b=stageActors(),live=introVoice.read();
    ctx.clearRect(0,0,800,600);
    const mapVisible=world.kon.mapVisible()&&!sasukeBishaMedia?.hidden()&&!sasukeSuperMedia?.hidden();if(!mapVisible){ctx.save();ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);ctx.restore();}
    sasukeBishaMedia?.drawBack(ctx);sasukeSuperMedia?.drawBack(ctx);ctx.save();ctx.translate(0,(sasukeBishaMedia?.shiftY()??0)+(sasukeSuperMedia?.shiftY()??0)+(renjiDownUMedia?.shiftY()??0));
    paintStagePlanes(ctx,{mapVisible,camera:camera?.camera??b.camera,layers:mapLayers,mapBottom:resources.map.stage.bottom,actorAreas:mapVisible?optical([b.p1,b.p2]):[],drawActors(g){
      sasukeBishaMedia?.drawShadows(g);sasukeSuperMedia?.drawShadows(g);
      for(const [i,a] of [b.p1,b.p2].entries()){
        let ok=false;
        if(["lee","sasuke","renji"].includes(winnerPose?.id)&&winnerPose.seat===i+1)ok=drawCandidateRoundActor(i===0?playerCandidate:member(2).pack.candidate,g,{...a,timeline:"victory",visualFrame:winnerPose.frame,childFrame:winnerPose.child});
        else if(winnerPose?.seat===i+1)ok=drawCell(g,assets.winner.images[a.id],winnerArt.findOriginalWinnerActorRow(assets.winner,a.id,winnerPose.frame,winnerPose.child),a);
        else if(live?.seat===i+1)ok=drawCell(g,assets.intro.images[a.id],introArt.findOriginalIntroActorRow(assets.intro,a.id,live.frame),a);
        else if(swapIntro&&swapIntro.seat===i+1)ok=swapIntro.entry.draw(g,{...a,frame:swapIntro.frame,child:0});
        else if(playerCandidate&&i===0&&a.pose==="ko-hurt")ok=drawTrainingCandidateActor(playerCandidate,g,a);
        else if(second&&i===1&&a.pose==="ko-hurt")ok=drawTrainingCandidateActor(member(2).pack.candidate??member(2).pack.stageTwo,g,a);
        else if(a.pose==="ko-hurt"&&["bounce","down","dead"].includes(a.phase))ok=drawCell(g,assets.ko.images[a.id],assets.ko.actor[a.id].find(r=>r.frame===a.frame),a);
        else if(ownsStockTeamRukia(member(i+1))){const pose=stockTeamRukiaPose(member(i+1),a);ok=pose&&drawCell(g,pose.image,pose.cell,a);}
        else if(second&&i===1&&ownsStockTeamRenjiDownJFly(a))ok=member(2).pack.candidate.actor.draw(g,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,Math.max(0,(a.child??1)-1));
        else if(second&&i===1)ok=drawTrainingCandidateActor(member(2).pack.candidate??member(2).pack.stageTwo,g,a);
        else if(playerCandidate&&i===0)ok=sasukeSuperMedia?.drawVictim(g,a)||sasukeBishaMedia?.drawVictim(g,a)||drawTrainingCandidateActor(playerCandidate,g,a);
        else ok=drawBase(g,a,member(i+1).pack);
        if(!ok)throw Error("Missing verified Mode12 actor: "+a.id+" F"+a.frame);painted++;
      }
      uryuuMedia?.drawArrows(g,b);uryuuMedia?.drawImpact(g);sasukeBishaMedia?.draw(g);sasukeSuperMedia?.draw(g);renjiDownUMedia?.draw(g,b);
      if(world.kon.read()?.visible){konPainted++;}world.kon.draw(g);jFx.forEach(fx=>fx.draw(g));mirrorFx.draw(g);if(second||ownsStockTeamRukia(member(2)))opponentType1Fx.draw(g);if(["chad","sasuke","lee","neji","kakashi","gaara","temari","killerbee"].includes(playerCandidate?.id)||member(1).id==="rukia")chadFx.draw(g);koRuntime.drawWorld(g);
    }});ctx.restore();sasukeBishaMedia?.shine(ctx);sasukeSuperMedia?.shine(ctx);renjiDownUMedia?.shine(ctx);
    const healed=winnerPose&&sourceOutcome?.projection.healing;
    const show=healed?{...b,[winnerPose.seat===1?"p1":"p2"]:{...b[winnerPose.seat===1?"p1":"p2"],hp:healed.nextClampedHP}}:b;
    hud=hudPaint(ctx,show);
    if(["active","settlement","next-member-boundary","candidate-winner-boundary"].includes(phase))hud=f({...hud,gauges:activeGauges.draw(ctx)});
    if(world.kon.available()&&["active","settlement"].includes(phase)){assistHud.drawSeat(ctx,0);hud=f({...hud,assist:assistHud.read()?.[0]??null});}
    const opening=introFlow.readStockFirstRoundIntro(intro).opening;if(opening)openingPaint(opening);
    if(card)cardPaint(card);koRuntime.drawShine(ctx);koRuntime.drawCard(ctx);
    if(overlay.attached)paintTransition(overlay);
    pausePaint=pauseMenu?.state.visible?pauseAssets.paint(ctx,{pack:pauseAssets.pack,moveListPack:pauseAssets.moveListPack,state:pauseMenu.state,touch:true}):null;
    confirmPaint=pauseMenu?.state.titleConfirmVisible?pauseAssets.paintConfirm(ctx,{pausePack:pauseAssets.pack,titleConfirmPack:pauseAssets.confirmPack,state:pauseMenu.state,touch:true}):null;
    pauseController.setPaintedRows((confirmPaint??pausePaint)?.rows??[]);
  }
  const loop=createNativeLoop({onWorldStep:onStep,onPaint:paint,onResetInput:()=>pauseController.resetInput()});
  function disposeSession(){if(disposed)return;retiredClock=f(state.battle.clock.snapshot());disposed=true;loop.pause();control.abort();input.teardown();touch.teardown();pauseController.dispose();
    if(quitRequested)pauseAudio.retire();else pauseAudio.destroy();pauseTitleAudio?.destroy();pauseTitleAudio=null;
    if(pauseToggle){pauseToggle.hidden=true;pauseToggle.textContent="暂停";pauseToggle.setAttribute("aria-label","暂停练习");}controls.removeAttribute("data-training-paused");controls.hidden=true;if(assistButton)assistButton.hidden=true;if(skillButton)skillButton.hidden=true;
    const hadOwnership=ownsStockTeamReadyReceipt(resources,resources.receipt);
    koRuntime.reset();uryuuMedia?.dispose();sasukeBishaMedia?.dispose();sasukeSuperMedia?.dispose();renjiDownUMedia?.dispose();world.dispose();resources.dispose();
    record("team-resource-release",{hadOwnership,mediaReleased:!ownsStockTeamReadyReceipt(resources,resources.receipt)});}
  const started=world.beginSeries();if(!started){disposeSession();return false;}state=started;
  const clockHandoff=world.clockHandoff();
  window.addEventListener("keydown",e=>{if(e.isTrusted&&e.code==="Escape"&&!e.repeat&&!returning&&phase.endsWith("-boundary")){returning=true;returnToTitle();}},{signal});
  document.addEventListener("visibilitychange",()=>{touch.setEnabled(keyAllowed());if(document.hidden){pauseController.resetInput();loop.pause();}else loop.resume();},{signal});
  canvas.setAttribute("aria-label","BVN 3.3 小队对电脑");
  canvas.dataset.selectorStage="team-battle";
  controls.hidden=false;unlock();world.kon.unlock();uryuuMedia?.unlock();sasukeBishaMedia?.unlock();sasukeSuperMedia?.unlock();session=f({dispose:disposeSession,unlock:()=>{uryuuMedia?.unlock();sasukeBishaMedia?.unlock();sasukeSuperMedia?.unlock();}});
  publishStockEvidenceGeneration(window,"bvnStockTeamBattleEvidence",()=>f({mode:12,phase,round:(retiredClock??state.battle.clock.snapshot()).round,worldTick:state.battle.tick,outerTick:state.battle.outerTick,clock:retiredClock??state.battle.clock.snapshot(),clockOrigin:clockHandoff?"completed-series-reused":"fresh",clockHandoff,
    combatAdmission:phase==="active"&&!pauseOpen,actualBattleStarted:hadBattle,pause:f({open:pauseOpen,focus:pauseMenu?.state.focus??null,menuTick:pauseMenu?.state.tick??0,paint:pausePaint,confirm:confirmPaint,titleConfirmOpen:pauseMenu?.state.titleConfirmVisible===true,moveListOpen:pauseMenu?.state.moveListVisible===true}),p1:state.battle.p1,p2:state.battle.p2,roster:state.roster,swap:state.swap,seriesExit:state.seriesExit,
    events:f([...events]),rows:f([...rows]),cpuSamples:f([...cpuSamples]),painted,konPainted,kon:world.kon.read(),retainedKonBuff:world.kon.retainedBuff(),mirrorHitFx:mirrorFx.witness(),uryuuArrow:uryuuMedia?f({...uryuuMedia.witness(),arrows:state.battle.p2.uryuuArrows??[]}):null,mapVisible:world.kon.mapVisible()&&!sasukeBishaMedia?.hidden()&&!sasukeSuperMedia?.hidden(),sasukeBisha:sasukeBishaMedia?.read()??null,sasukeSuper:sasukeSuperMedia?.read()??null,renjiDownU:renjiDownUMedia?f({...renjiDownUMedia.read(),shots:state.battle.p1.renjiDownUShots??[]}):null,hud,bgm:audio.read(),cpu:world.cpuEvidence(),battleReady:roundActive,
    sourceOutcome:sourceOutcome?{cause:sourceOutcome.cause,winner:sourceOutcome.winner,raw:sourceOutcome.raw}:null}));
  onBuilt?.();loop.resume();return session;
 }
 return f({open,unlock,dispose,ownsExit:ownsStockTeamSeriesExit});
}
