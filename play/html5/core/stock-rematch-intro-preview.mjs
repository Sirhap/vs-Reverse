import {createStockGroundJumpFx} from "./stock-ground-jump-fx.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createStockArcadeCpuNarutoUpJ,retireStockArcadeCpuNarutoUpJVictim} from "./stock-arcade-naruto-up-j.mjs";
import {isOriginalNarutoUpJ} from "./original-naruto-up-j.mjs";
import {stepStockArcadeCpuNarutoChain,ownsStockArcadeCpuNarutoChain,retireStockArcadeCpuNarutoJ4Victim} from "./stock-arcade-naruto-j-chain.mjs";
import {isOriginalNarutoJChain,isOriginalNarutoJ4} from "./original-naruto-j-chain.mjs";
import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {isVerifiedOriginalZhao3ContactFx} from "./original-zhao3-contact-fx.mjs";
import {createLocalNarutoGroundBisha} from "./local-naruto-ground-bisha.mjs";
import {createLocalNarutoAirJ} from "./local-naruto-air-j.mjs";
import {createLocalNarutoGroundU} from "./local-naruto-ground-u.mjs";
import {ownsStockMode22SasukePlayer} from "./stock-mode22-sasuke-player.mjs";
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {installStockTrainingDashControls} from "./stock-training-dash-controls.mjs";
import {createNarutoZhao3FloorFx,isOriginalZhao3Floor} from "./stock-naruto-zhao3-floor.mjs";
import {createLocalNarutoZhao3Fx} from "./local-naruto-zhao3-fx.mjs";
import {makeNarutoZhao3ContactResolver} from "./stock-naruto-zhao3-contact.mjs";
import {sampleZhao3Counter,combineZhao3Contacts,stepSteelStamina} from "./stock-naruto-zhao3-counter.mjs";
import {ownsStockArcadeCpuGroundDash} from "./stock-cpu-ground-dash.mjs";
import {ownsCpuNarutoZhao3} from "./stock-cpu-naruto-zhao3.mjs";
import {wrapNarutoZhao3Actor} from "./local-naruto-zhao3.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {createLocalDuel,stepLocalDuel} from "./local-duel-state.mjs";
import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {readStockArcadeStageClockOrigin,completeStockArcadeStageBuild} from "./stock-arcade-stage-clock.mjs";
import {ownsArcadeFirstStageContact,consumeArcadeNarutoRoofDrop} from "./stock-arcade-level1-neutral.mjs";
import {loadStockFighterLife,resetMode22FighterLife} from "./stock-fighter-life.mjs";
import {createLocalStockActor,makeLocalStockStep,localStockDrawable} from "./local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts,localStockWorldBody} from "./local-duel-contact.mjs";
import {stepBattleCamera} from "./game-camera.mjs";
import {applyStockSettlementCameraCue,createStockSettlementCamera,stepStockSettlementCamera} from "./stock-settlement-stage.mjs";
import * as script from "./stock-first-round-intro.mjs";
import {ownsCompletedStockSeriesClock,readCompletedStockSeriesClock,claimCompletedStockSeriesClock,readCompletedLocalKoSeriesClock,claimCompletedLocalKoSeriesClock,readCompletedCpuSeriesClock,claimCompletedCpuSeriesClock} from "./stock-rematch-time-result-runtime.mjs";
import {isVerifiedStockBattleResources,ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {getOriginalFightBgmBuffer,isVerifiedOriginalFightBgmTrack} from "./original-stock-fight-bgm.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";
import {createIchigoGroundUHitFx} from "./stock-ichigo-ground-u-paint.mjs";
import {stepIchigoGroundProjectiles} from "./local-ichigo-ground-u.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {pollStockSharedAssistBeforeWorld,gateStockSharedAssistInput} from "./stock-shared-assist-gate.mjs";

export function createArcadeFirstStageActor(mission){
  if(!isStockArcadeNarutoFirstStage(mission))throw TypeError("Expected first Arcade mission");
  return (id,pos)=>{
    const a=resetMode22FighterLife(createLocalStockActor(id,pos),loadStockFighterLife(()=>globalThis.localStorage));
    return {...a,hp:a.hp*mission.hpRate,hpMax:a.hpMax*mission.hpRate,...(pos.slot==="p2"?{attackRate:mission.attackRate}:{})};
  };
}
export function createStockRematchMusic({getMusicGain=()=>0.7}={}){
  let audio=null,voice=null,gain=null,closed=false;
  return Object.freeze({unlock(){
    const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
    if(!closed&&Audio){audio??=new Audio();void audio.resume().catch(()=>{});}
  },startNaruto(pack){
    if(closed||voice||audio?.state!=="running"||!isVerifiedOriginalFightBgmTrack(pack)||pack.id!=="naruto")return false;
    voice=audio.createBufferSource();gain=audio.createGain();voice.buffer=getOriginalFightBgmBuffer(pack);
    const requested=getMusicGain();
    voice.loop=true;gain.gain.value=Number.isFinite(requested)&&requested>=0&&requested<=1?requested:0.7;
    voice.connect(gain).connect(audio.destination);
    // SoundCtrl.playFightBGM makes the rate comparison even at rate===1.
    Math.random();voice.start();return true;
  },dispose(){
    closed=true;if(voice){voice.stop();voice.disconnect();gain.disconnect();voice=null;}
    if(audio&&audio.state!=="closed")void audio.close().catch(()=>{});
  }});
}

// The ordinary Mode22 pause menu discards the pending CPU sample without
// advancing the decision clock. Other CPU adapters retain their own lifecycle.
export function resetStockRematchCpuPauseInput({initialCpu,cpuController,sasukePlayer,clock}){
  if(initialCpu&&cpuController&&!sasukePlayer)cpuController.next({enabled:false,round:clock.snapshot().round});
}

// Native re-entry builds fresh source actors from an exact six-resource
// handoff. Only explicitly admitted play/result/return slices run afterward.
export function startStockRematchIntroPreview({resources,loadingReceipts,completedSeriesExit=null,completedCpuSeriesExit=null,transfer,buildRequest,canvas,priorClock,introActors,initialCpu=false,initialLocal=false,initialArcade=false,onArcadeResult,onArcadeStageBuilt,onArcadeRoundOpen,onArcadeCombatBoundary,postLocalSeries=false,allowLocalKoClockExit=false,allowCpuTimeResult=false,allowCpuGroundJKo=false,cpuBout=1,fightTime=60,roundUi,music,
  draw,drawHud,drawTransition,onBuilt,narutoJ,play=null}){
  if((allowCpuGroundJKo&&!allowCpuTimeResult)||(allowCpuTimeResult&&!initialCpu)||(initialCpu&&initialLocal)||(postLocalSeries&&(initialCpu||initialLocal)))return false;
  const cpuTrial=play?.cpuTrial,cpuController=play?.cpuController;
  if(initialCpu?Boolean(cpuTrial)===Boolean(cpuController):initialArcade?cpuTrial||Boolean(play)!==Boolean(cpuController):cpuTrial||cpuController)return false;
  const cpu=cpuController??cpuTrial;
  const initial=initialCpu||initialLocal||initialArcade;
  const mode=initialArcade?20:initialCpu?22:21;
  if(initialArcade&&(initialLocal||initialCpu||(play&&(!isOriginalNarutoJChain(play.arcadeNarutoChain)||play.arcadeNarutoChain!==resources?.p2?.narutoChain||!isOriginalNarutoJ4(play.arcadeNarutoJ4)||play.arcadeNarutoJ4!==resources?.p2?.narutoJ4||!isOriginalNarutoUpJ(play.arcadeNarutoUpJ)||play.arcadeNarutoUpJ!==resources?.p2?.narutoUpJ||!play.arcadeNarutoUpJAudio||!isOriginalIchigoHurtVoice(play.arcadeIchigoHurtVoice)||play.arcadeIchigoHurtVoice!==resources?.p1?.arcadeIchigoHurtVoice||!isOriginalNarutoZhao3(play.narutoZhao3?.pack)||play.narutoZhao3.pack!==resources?.p2?.narutoZhao3||
     !isVerifiedOriginalZhao3ContactFx(play.narutoZhao3.fxPack)||play.narutoZhao3.fxPack!==resources?.p2?.zhao3Fx||
     !isOriginalZhao3Floor(play.narutoZhao3.floorPack)||play.narutoZhao3.floorPack!==resources?.p1?.zhao3Floor||
     !ownsStockArcadeCpuGroundDash(play.cpuDash,resources)||!ownsArcadeFirstStageContact(cpu,resources?.mission,resources?.map)))||!isStockArcadeNarutoFirstStage(resources?.mission)||
     buildRequest?.mapId!==resources.map.scene||typeof onArcadeStageBuilt!=="function"||typeof onArcadeRoundOpen!=="function"))return false;
  if(!isVerifiedStockBattleResources(resources)||resources.mode!==mode||transfer?.mode!==mode||
     buildRequest?.type!=="build-game"||buildRequest.mode!==mode||
     !ownsStockBattleLoadingReceipts(resources,loadingReceipts))return false;
  let ownedClock,usedLocalKoReceipt=false;
  if(!initialCpu&&completedCpuSeriesExit)return false;
  if(postLocalSeries){
    if(priorClock!=null||!play?.controls||play.cpuTrial)return false;
    ownedClock=readCompletedStockSeriesClock(completedSeriesExit);
    if(!ownedClock&&allowLocalKoClockExit){
      ownedClock=readCompletedLocalKoSeriesClock(completedSeriesExit);
      usedLocalKoReceipt=!!ownedClock;
    }
    if(!ownedClock)return false;
  }else if(initialCpu){
    if(priorClock!=null||completedSeriesExit||!cpu||!Number.isInteger(cpuBout)||cpuBout<1||Boolean(completedCpuSeriesExit)!==(cpuBout>1))return false;
    if(completedCpuSeriesExit){
      ownedClock=readCompletedCpuSeriesClock(completedCpuSeriesExit);
      if(!ownedClock)return false;
    }
    if(allowCpuTimeResult){
      if(!cpuController||play.result?.read?.()?.mode!==22||Boolean(play.ko)!==allowCpuGroundJKo||play.onSeriesReturn)return false;
    }else if(play.result||play.ko||play.onSeriesReturn||play.onCpuSeriesReturn)return false;
  }else if(initialArcade){
    if(priorClock!=null||completedSeriesExit||!readStockArcadeStageClockOrigin(resources.mission))return false;
  }else if(initialLocal){
    if(priorClock!=null||completedSeriesExit||!play?.controls||play.cpuTrial)return false;
  }else if(completedSeriesExit?!ownsCompletedStockSeriesClock(completedSeriesExit,priorClock):
    priorClock?.snapshot().renderTimeFrame!==0||!priorClock.snapshot().isTimerOver)return false;
  const sasukePlayer=initialCpu?play?.mode22Sasuke:null;
  if((sasukePlayer||initialCpu&&isOriginalMode22SasukePlayerEntry(resources.p1?.candidate))&&!ownsStockMode22SasukePlayer(sasukePlayer,resources))return false;
  const resetActor=sasukePlayer?sasukePlayer.resetActor:initialArcade?createArcadeFirstStageActor(resources.mission):createLocalStockActor;
  let battle=createLocalDuel({createActor:resetActor,mode,fightTime,...(initialArcade?{stage:resources.map.stage}:{}),
    mode22Life:initialCpu?loadStockFighterLife(()=>globalThis.localStorage):undefined});
  if(initialArcade)battle={...battle,arcadeMission:resources.mission};
  let arcadeScore=resources.mission?.score??0;
  const current=()=>[battle.p1,battle.p2];
  const point=a=>({x:a.renderX??a.x,y:a.renderY??a.y});
  const start=stepBattleCamera({...battle.camera,tweenDivisor:1},...current().map(point));
  let camera=createStockSettlementCamera({...start,tweenDivisor:5});
  let intro=script.createStockFirstRoundIntroController(sasukePlayer?{mode22Resources:resources,mode22Receipts:loadingReceipts}:undefined),rows=[],transition=transfer,showHud=false,halted=false;
  let openingPaint=null,transPaint=null,musicStarted=false,activeFight=false;
  let enabled=!!play&&!document.hidden;
  let gaugeTick=0,gaugeAnimation=0,gaugesPainted=false,gaugeSeats=null;
  let resultPaint=null,returnedToSelect=false,cpuSeriesHandoff=null,cpuHandoffFrame=null,cpuSeriesHandoffFailed=false;
  let pauseOpen=false,menu=null,pausePaint=null,confirmPaint=null,quitRequested=false,returnedToTitle=false;
  let sasukeBoundaryShown=false;
  const sasukeStopped=()=>!!sasukePlayer&&(!!sasukePlayer.boundary()||battle.phase!=="battle"&&!play.result);
  const ordinaryPause=play?.pause??null,pauseToggle=ordinaryPause?document.querySelector("[data-training-pause-toggle]"):null;
  const pauseAudio=ordinaryPause?.assets.audio(ordinaryPause.getSfxGain);
  let pauseTitleAudio=ordinaryPause?.title.createAudio()??null;
  const lifecycle=new AbortController();
  const controls=play?.controls;
  const assistants=play?.assistants??null;
  const independentAssists=assistants?.independent===true;
  let independentOrder=[];
  const ichigoGuard=initialCpu&&play?.ichigoGuard===true;
  const groundU=initialCpu?play?.ichigoGroundU:null;
  const zhao3=initialCpu||initialArcade?play?.narutoZhao3:null;
  const arcadeZhao3Map=initialArcade&&zhao3?resources.map:null;
  const narutoU=(initialCpu||initialArcade)&&play?.narutoGroundU?createLocalNarutoGroundU(play.narutoGroundU.pack,play.narutoGroundU.audio.play,initialArcade?{mission:resources.mission,map:resources.map}:undefined):null;
  if(initialArcade&&play&&!narutoU)return false;
  if(narutoU)play.narutoGroundU.lane=narutoU;
  const cpuUpJ=initialArcade&&play?createStockArcadeCpuNarutoUpJ({mission:resources.mission,map:resources.map,pack:play.arcadeNarutoUpJ,worldBody:localStockWorldBody,
    playSound:(symbol,frame)=>play.arcadeNarutoUpJ.sounds(symbol,frame).forEach((_,i)=>play.arcadeNarutoUpJAudio.play(symbol+"-"+frame+"-"+i))}):null;
  if(initialArcade&&play&&!cpuUpJ)return false;
  const arcadeJumpFx=initialArcade&&play?.arcadeNarutoJumpFx?createStockGroundJumpFx(play.arcadeNarutoJumpFx,play.arcadeNarutoJumpAudio,{seat:2}):null;
  if(cpuUpJ)play.drawArcadeNarutoUpJ=cpuUpJ.drawActor;
  const narutoAirJ=initialCpu&&play?.narutoAirJ?createLocalNarutoAirJ(play.narutoAirJ.pack,play.narutoAirJ.audio.play):null;
  if(narutoAirJ)play.narutoAirJ.lane=narutoAirJ;
  const narutoBisha=initialCpu&&play?.narutoBisha?createLocalNarutoGroundBisha(play.narutoBisha.pack):null;
  if(narutoBisha)play.narutoBisha.lane=narutoBisha;
  const zhaoFloor=zhao3?createNarutoZhao3FloorFx(zhao3.floorPack,{playSound:zhao3.floorAudio.play}):null;
  const zhaoFx=zhao3?createLocalNarutoZhao3Fx(zhao3.fxPack,zhao3.fxAudio):null;
  const zhaoReady=initialCpu&&zhao3&&play?.ko?.attachNarutoZhao3?.({
    contactPack:zhao3.fxPack,floorPack:zhao3.floorPack,
    isIchigoVoiceBusy:()=>zhao3.audio.isPlaying(2),
    playEffect:zhao3.fxAudio.play,playFloor:zhao3.floorAudio.play,
    isEffectLaneClear:()=>{
      const z=zhaoFx.witness(),g=getsugaFx?.witness(),k=assistants?.konRuntime?.witness(),a=assistants?.garraRuntime?.witness();
      return !battle.narutoGroundShots?.length&&!battle.ichigoGroundShots?.length&&!k?.visible&&!k?.attacking&&!a?.visible&&!a?.child?.active&&
        !play.fx?.witness()&&!play.narutoFx?.witness()&&!z.hits.length&&!z.steel.effects.length&&
        !zhaoFloor.read().effects.length&&!g?.effects.length;
    },
  },(winner,dead,{animationTick,speedPlus,camera,tick})=>activeHandlers.stepActor(winner,dead,{},{
    mode:22,animation:animationTick,speedPlus,camera,tick,actionEnabled:false}));
  const skillContact=makeNarutoZhao3ContactResolver(zhao3?.pack,{ownsAction:ownsCpuNarutoZhao3,
    fatalReady:zhaoReady?(v)=>zhaoReady(v):null});
  const getsugaFx=groundU?.contactMedia?createIchigoGroundUHitFx(groundU.contactMedia,groundU.audio):null;
  const skillButton=controls?.querySelector('.p1 [data-key="KeyU"]');
  if(skillButton)skillButton.hidden=true;
  if(groundU){
    const unlock=e=>{if(e.isTrusted&&(input?.matches(e,["skill"])||e.currentTarget===skillButton))groundU.audio.unlock();};
    window.addEventListener("keydown",unlock,{signal:lifecycle.signal});
    skillButton?.addEventListener("pointerdown",unlock,{signal:lifecycle.signal});
  }
  const recoveryButton=initialCpu&&(zhao3?.breakfall||sasukePlayer)?controls?.querySelector('.p1 [data-key="KeyL"]'):null;
  let recoveryControl=null;
  const priorRecoveryLabel=recoveryButton?.getAttribute("aria-label"),priorRecoveryText=recoveryButton?.textContent;
  const guardButton=controls?.querySelector('.p1 [data-key="KeyS"]');
  if(guardButton)guardButton.hidden=true;
  // Keep movement and ordinary actions held-only. A completed quick tap on「援」
  // reaches one world callback and still obeys the original Kon action and meter gates.
  const touch=controls?bindSampledTouchControls(controls,{enabled:()=>enabled&&!pauseOpen,bufferTaps:false,
    bufferTapCodes:[...(assistants?.konRuntime?["KeyO"]:[]),...(groundU||sasukePlayer?["KeyU"]:[])]}):null;
  const input=controls?bindLocalDuelInput(window,{touch,enabled:()=>enabled&&!pauseOpen,p1Assist:!!assistants?.konRuntime,
    p2Assist:!!assistants?.garraRuntime,p1Skill:!!groundU||!!sasukePlayer,dashSeat:zhao3?.breakfall||sasukePlayer?"p1":null,allowP2:!initialCpu&&!initialArcade}):null;
  const pauseController=ordinaryPause?.assets.create({canvas,toggleButton:pauseToggle,
    isReady:()=>enabled&&activeFight&&!halted&&(battle.phase==="battle"||sasukeStopped())&&play.result?.read().nextRound?.starting!==true,
    resetCombatInput:()=>input?.reset(),onPaused(open){
      resetStockRematchCpuPauseInput({initialCpu,cpuController,sasukePlayer,clock:battle.clock});
      pauseOpen=open;touch?.setEnabled(enabled&&activeFight&&!open);controls?.toggleAttribute("data-training-paused",open);
      if(pauseToggle){pauseToggle.textContent=open?"继续":"暂停";pauseToggle.setAttribute("aria-label",open?"继续对战":"暂停对战");}
    },unlockAudio(){pauseAudio.unlock();void pauseTitleAudio?.unlock();},playCue:pauseAudio?.play,
    onReturnTitle(){quitRequested=true;music.dispose();pauseTitleAudio?.setMusicGain(ordinaryPause.getMusicGain());
      pauseTitleAudio?.setSfxGain(ordinaryPause.getSfxGain());pauseTitleAudio?.start();},
  })??null;
  const handlers=sasukePlayer?{stepActor:sasukePlayer.stepActor,pushBodies:sasukePlayer.pushBodies,resolveContacts:sasukePlayer.resolveContacts,starting:true}:{stepActor:makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump"],p2:["walk","jump"]}}),
    pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,starting:true};
  const cpuDash=play?.cpuDash??null;
  if(initialArcade&&play)play.drawArcadeNarutoChain=(ctx,a)=>ownsStockArcadeCpuNarutoChain(a,resources.mission,resources.map,play.arcadeNarutoChain,play.arcadeNarutoJ4)&&
    (a.frame>=194?play.arcadeNarutoJ4:play.arcadeNarutoChain).draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
  let actionAdmissionBoundary=null;
  const regularActor=play?wrapNarutoZhao3Actor(makeLocalStockStep({narutoJ,
    capabilities:{p1:["walk","jump","ground-j1","ground-j2",...(ichigoGuard?["ichigo-guard"]:[]),...(groundU?["ichigo-ground-u"]:[])],p2:["walk","jump","ground-j1","guard"]}}),zhao3?.pack,zhao3?.audio.play,zhao3?.breakfall,arcadeZhao3Map):null;
  const activeHandlers=sasukePlayer?{...handlers,starting:false,trackQi:true,followGuardBreakCamera:true,allowOrdinaryGroundKo:!!play.ko}:play?{...handlers,starting:false,
    resolveContacts:(p1,p2,c)=>{
      if(arcadeZhao3Map)c={...c,arcadeZhao3Map};
      if(!skillContact||!ownsCpuNarutoZhao3(p2.zhao3State)){
        const ordinary=resolveLocalStockContacts(p1,p2,c),pair=cpuUpJ?.contact(ordinary,p1,p2,c)??ordinary;
        return narutoBisha?.owns(p2)?narutoBisha.contact(pair,p1,p2,c):narutoAirJ?narutoAirJ.contact(pair,p1,p2,c):pair;
      }
      const counter=sampleZhao3Counter(p1,p2,{...c,samplingBoth:true});
      // A simultaneous opposing strike has distinct death/result ordering.
      const forward=skillContact(p1,p2,counter?{...c,allowOrdinaryGroundKo:false,opposingZhao3Strike:true}:c);
      const pair=combineZhao3Contacts(p1,p2,counter,forward)??{p1,p2,contacts:[]};return cpuUpJ?.contact(pair,p1,p2,c)??pair;
    },allowOrdinaryGroundKo:!!play.ko,
    // The signed Mode22 fighter contacts earn original Qi even when the host
    // installed an assist-only gauge configuration. Gauge paint is not a combat gate.
    followGuardBreakCamera:(ichigoGuard&&play.guardBreak===true)||groundU?.guardBreak===true,trackQi:initialCpu||initialArcade||!!play.gauges&&!play.assistGaugeOnly,cpuP2CatchVerified:initialCpu||initialArcade,
    stepActor:(a,b,k,c)=>{
      if(cpuUpJ&&a.slot==="p2"){
        const up=cpuUpJ.step(a,b,k,c);if(up)return up;
        if(a.active==="naruto-up-j"||c.actionEnabled!==false&&k.narutoUpJRequest){actionAdmissionBoundary="naruto-up-j-ownership";return a;}
      }
      const bisha=narutoBisha?.step(a,b,k,c);if(bisha)return bisha;
      const airJ=narutoAirJ?.step(a,b,k,c);if(airJ)return airJ;
      const projectile=narutoU?.step(a,b,k,c);if(projectile)return projectile;
      if(initialArcade&&a.slot==="p2"&&(a.active==="naruto-u"||c.actionEnabled!==false&&k.narutoGroundURequest)){actionAdmissionBoundary="naruto-ground-u-ownership";return a;}
      const dash=cpuDash?.step(a,b,k,c);if(dash)return dash;
      if(initialArcade&&a.slot==="p2"){
        const chain=stepStockArcadeCpuNarutoChain(a,b,k,c,{mission:resources.mission,map:resources.map,pack:play.arcadeNarutoChain,j4Pack:play.arcadeNarutoJ4});
        if(chain)return chain;
        if(a.active==="naruto-j-chain"||c.actionEnabled!==false&&k.attack&&a.actionGrants?.attack==="砍2"&&a.frame>=134&&a.frame<=139){
          actionAdmissionBoundary=a.actionLabel==="砍4"||a.actionLabel==="砍3"?"naruto-j4-ownership":a.actionLabel==="砍2"?"naruto-j3-ownership":"naruto-j2-ownership";return a;
        }
      }
      if(cpuUpJ&&a.slot==="p2")a=cpuUpJ.spendOrdinaryRecoil(a,c);
      const roofDrop=initialArcade&&a.slot==="p2"&&consumeArcadeNarutoRoofDrop(cpu,a,k,c);
      const next=regularActor(a,b,k,roofDrop?{...c,arcadeNarutoRoofDrop:true}:c);
      if(initialArcade&&a.slot==="p2"&&c.actionEnabled!==false&&k.zhao3&&next.active!=="zhao3"){
        actionAdmissionBoundary="naruto-zhao3-ownership";return a;
      }
      // Mode20 has no Zhao3 wrapper; honor the same spent-stamina marker
      // after F49 rather than freezing the ordinary dash's recharge clock.
      return initialArcade&&cpuDash&&!zhao3&&a.slot==="p2"?stepSteelStamina(a,next,c.animation):initialArcade&&a.slot==="p1"?retireStockArcadeCpuNarutoUpJVictim(retireStockArcadeCpuNarutoJ4Victim(next)):next;
    },
    ...(narutoU?{stepNarutoGroundProjectiles:narutoU.projectiles}:{}),
    ...(groundU?{stepGroundProjectiles:(...args)=>stepIchigoGroundProjectiles(...args,{mainFloor:groundU.mainFloor,guardContact:groundU.guardContact,guardBreak:groundU.guardBreak,guardZeroHpBreak:groundU.guardZeroHpBreak,guardChipKo:groundU.guardChipKo})}:{})}:null;
  const currentActors=()=>current().map((a,i)=>({id:a.id,actionState:introActors.read()?.seat===i+1?60:a.actionState}));
  const movie=()=>introActors.read();
  function disposeBattle({preserveCues=false}={}){
    if(recoveryButton){recoveryControl?.dispose();recoveryButton.textContent=priorRecoveryText;
      recoveryButton.setAttribute("aria-label",priorRecoveryLabel);}
    if(guardButton)guardButton.hidden=true;
    if(skillButton)skillButton.hidden=true;
    lifecycle.abort();enabled=false;loop.pause();input?.teardown();touch?.teardown();
    pauseController?.dispose();if(preserveCues)pauseAudio?.retire();else pauseAudio?.destroy();pauseTitleAudio?.destroy();pauseTitleAudio=null;
    if(pauseToggle){pauseToggle.hidden=true;pauseToggle.textContent="暂停";pauseToggle.setAttribute("aria-label","暂停练习");}
    controls?.removeAttribute("data-training-paused");
    if(cpuHandoffFrame!==null){cancelAnimationFrame(cpuHandoffFrame);cpuHandoffFrame=null;}
    introActors.dispose();music.dispose();
    if(preserveCues)roundUi.retire?.();else roundUi.destroy?.();
    play?.disposeAudio?.({preserveCues});play?.disposeResultAudio?.({preserveCues});play?.ko?.reset();
    groundU?.audio.destroy();play?.arcadeNarutoChainAudio?.destroy();cpuUpJ?.clear();arcadeJumpFx?.clear();play?.arcadeNarutoJumpAudio?.destroy();play?.arcadeNarutoUpJAudio?.destroy();play?.narutoGroundU?.audio.destroy();play?.narutoAirJ?.audio.destroy();play?.narutoBisha?.dispose();zhao3?.audio.destroy();zhao3?.fxAudio.destroy();zhao3?.floorAudio.destroy();
    assistants?.konRuntime?.destroy();assistants?.garraRuntime?.destroy();cpuDash?.destroy();resources.dispose();
  }
  function render(){
    // The source shakes GameState itself, including the HUD but not touch controls.
    const x=(play?.ko?.shiftX?.()??0)+(play?.fx?.shiftX?.()??0)+(getsugaFx?.shiftX?.()??0)+(zhaoFx?.shiftX()??0),y=(getsugaFx?.shiftY()??0)+(zhaoFx?.shiftY()??0)+(zhaoFloor?.shiftY()??0)+(play?.mode22Chain?.shiftY()??0)+(play?.mode22U?.shiftY()??0);
    if(!x&&!y){paintStage();paintPause();return;}
    const ctx=canvas.getContext("2d");
    ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();
    try {ctx.translate(x,y);paintStage();} finally {ctx.restore();}
    paintPause();
  }
  function paintPause(){
    if(!ordinaryPause)return;
    const ctx=canvas.getContext("2d"),assets=ordinaryPause.assets;
    pausePaint=menu?.state.visible?assets.paint(ctx,{pack:assets.pack,moveListPack:assets.moveListPack,state:menu.state,touch:ordinaryPause.touch}):null;
    confirmPaint=menu?.state.titleConfirmVisible?assets.paintConfirm(ctx,{pausePack:assets.pack,titleConfirmPack:assets.confirmPack,state:menu.state,touch:ordinaryPause.touch}):null;
    pauseController?.setPaintedRows((confirmPaint??pausePaint)?.rows??[]);
  }
  function paintStage(){
    const live=movie();
    const kon=assistants?.konRuntime,garra=assistants?.garraRuntime;
    draw(activeFight?(play?.result?.camera()??battle.camera):camera.camera,current().map((a,i)=>live?.seat===i+1?
      {...a,timeline:"intro",visualFrame:live.frame}:play?.result?play.result.drawable(a,i,localStockDrawable):localStockDrawable(a)),
      world=>{play?.narutoBisha?.cinema.drawFlash(world);play?.narutoBisha?.fx.draw(world);narutoU?.drawShots(world,battle.phase==="battle"?battle.narutoGroundShots:[]);play?.narutoGroundU?.fx.draw(world);groundU?.painter.drawProjectiles(world,battle.ichigoGroundShots);kon?.draw(world);garra?.draw(world);cpuUpJ?.drawClones(world);arcadeJumpFx?.draw(world);play?.fx?.draw(world);play?.narutoFx?.draw(world);play?.mode22Chain?.draw(world);play?.mode22U?.draw(world);play?.mode22Dash?.drawDust(world);play?.ko?.drawWorld(world);getsugaFx?.draw(world);zhaoFx?.draw(world);zhaoFloor?.draw(world);cpuDash?.draw(world);},
      (kon?.mapVisible()??true)&&(garra?.mapVisible()??true)&&!play?.narutoBisha?.cinema.hidden(),(play?.ko?.shiftY()??0)+(garra?.shiftY()??0),play?.narutoBisha?.cinema.drawBack);
    play?.narutoBisha?.cinema.drawShine(canvas.getContext("2d"));
    groundU?.painter.shine.draw(canvas.getContext("2d"));
    assistants?.drawShine?.();
    const fatalChipShine=["getsuga-first-chip","naruto-zhao3-terminal","naruto-zhao3-mid"].includes(play?.ko?.witness()?.source);
    if(!fatalChipShine)play?.ko?.drawShine();
    const now=script.readStockFirstRoundIntro(intro);
    openingPaint=now.opening?roundUi.paint(now.opening):null;
    const cards=play?.result?.paintCards();
    if(showHud){gaugesPainted=play?.drawGauges?.(battle.phase!=="battle")===true;drawHud(battle);}
    getsugaFx?.shine(canvas.getContext("2d"));zhaoFx?.shine(canvas.getContext("2d"));play?.mode22Chain?.shine(canvas.getContext("2d"));play?.mode22U?.shine(canvas.getContext("2d"));
    if(fatalChipShine)play?.ko?.drawShine();
    const koPaint=play?.ko?.drawCard();
    const winMarks=showHud?play?.result?.paintWinMarks():null;
    transPaint=drawTransition(transition.overlay);
    if(cards)resultPaint=Object.freeze({...cards,winMarks,koPaint,transition:play.result.paintOverlay()});
    if(!returnedToSelect&&cpuHandoffFrame===null&&play?.onCpuSeriesReturn&&
       resultPaint?.transition?.direction==="in"&&resultPaint.transition.frame===26&&resultPaint.transition.blank===false){
      const receipt=play.result.claimCpuSeriesReselect(),painted=resultPaint.transition;
      // Leave the source F26 cover on the canvas for a browser paint before
      // the incoming board replaces those pixels on the next frame.
      if(receipt)cpuHandoffFrame=requestAnimationFrame(()=>{
        cpuHandoffFrame=null;
        try{
          play.onCpuSeriesReturn(receipt,()=>{
            returnedToSelect=true;
            cpuSeriesHandoff=Object.freeze({...receipt,transition:painted});
            play.result.confirmSelectorBuilt();
            disposeBattle({preserveCues:true});
            controls.hidden=true;
            canvas.dataset.matchStage="rematch-series-complete";
          });
        }catch(error){
          if(returnedToSelect)throw error;
          cpuSeriesHandoffFailed=true;
          canvas.dataset.matchStage="rematch-series-reselect-failed";
          render(); // Restore the last verified F26 cover; the claim is spent.
          console.error("Mode22 selection board could not be rebuilt",error);
        }
      });
    }
    if(!returnedToSelect&&play?.onSeriesReturn&&play.result?.selectorReady()){
      play.onSeriesReturn(()=>{
        returnedToSelect=true;
        disposeBattle({preserveCues:true});
        controls.hidden=true;
        canvas.dataset.matchStage="rematch-series-complete";
        const exit=play.result.issueCompletedSeriesExit();
        play.result.confirmSelectorBuilt();
        return exit;
      });
    }
  }
  function updateGauges(world){
    if(!showHud||!play?.gauges)return;
    if(world.animation)gaugeAnimation++;
    const seats=current().map((a,i)=>({
      energy:Math.min(a.energyMax??100,a.energy),energyMax:a.energyMax??100,energyOverLoad:a.energyOverLoad===true,
      qi:a.qi??0,fzqi:(i===0?assistants?.konRuntime:assistants?.garraRuntime)?.witness().fzqi??
        (i===1&&initialCpu&&assistants?.konRuntime?0:100),
    }));
    if(!play.gauges.update({tick:gaugeTick++,animation:gaugeAnimation,seats}))throw new Error("Invalid native battle gauge sample");
    gaugeSeats=Object.freeze(seats.map(s=>Object.freeze(s)));
  }
  function apply(result){
    intro=result.state;
    for(const e of result.events){
      if(e.type==="camera-focus-intro")camera=applyStockSettlementCameraCue(camera,{type:"camera-focus-winner",seat:e.seat});
      else if(e.type==="actor-intro"&&!introActors.start(e))throw new Error("Unadmitted original intro actor command");
      else if(e.type==="camera-resume-intro")camera=applyStockSettlementCameraCue(camera,{type:"start-next-round"});
      else if(e.type==="show-start")showHud=true;
      else if(e.type==="sound")roundUi.play(e.soundId);
    }
    return result.events;
  }
  const loop=createNativeLoop({onWorldStep(world){
    if(halted)return;
    if(activeFight){
      if(pauseController){
        menu=pauseController.tick({animation:world.animation,nowMs:performance.now(),active:true});
        if(quitRequested){
          returnedToTitle=true;pausePaint=confirmPaint=null;const carried=pauseTitleAudio;pauseTitleAudio=null;
          disposeBattle({preserveCues:true});controls.hidden=true;ordinaryPause.title.go(carried);return;
        }
        if(menu.receipt.blockWorld)return;
      }
      if(sasukeStopped()){if(!sasukeBoundaryShown){sasukeBoundaryShown=true;play.mode22Boundary?.(sasukePlayer.boundary()??battle.phase);}return;}
      const human=input.sample(),previous=battle;
      const bishaOnly=narutoBisha?.owns(battle.p2)&&battle.p2.bishaState.casterOnly===true;
      play?.narutoBisha?.cinema.advance(world.animation);play?.narutoBisha?.fx.advance(world.animation);
      arcadeJumpFx?.advanceEffectClock(world.animation);cpuDash?.beforeWorld(world,battle.p2);play?.mode22Dash?.advance(world.animation,battle.p1);
      const roundStart=play.result?.beforeWorld(world,battle);
      const cpuEnabled=activeFight&&battle.phase==="battle"&&roundStart?.starting!==true;
      if(initialArcade&&cpuEnabled&&battle.freeze<=1&&battle.p1.actionGrants?.attack==="砍3"&&
         human[0].attack&&!human[0].up&&!human[0].down&&!human[0].jump){
        halted=true;enabled=false;touch.setEnabled(false);controls.hidden=true;onArcadeCombatBoundary("ichigo-j3");return;
      }
      const keys=initialCpu||initialArcade?[human[0],cpu.next({enabled:cpuEnabled&&(!cpuController||battle.freeze<=1),round:battle.clock.snapshot().round})]:human;
      const kon=assistants?.konRuntime,garra=assistants?.garraRuntime;
      const lanes=[kon,garra];
      const order=[...independentOrder,...[1,2].filter(seat=>!independentOrder.includes(seat))];
      const shared=bishaOnly?null:independentAssists?(()=>{
        const registered=order.filter(seat=>lanes[seat-1].beforeWorld(world,battle));
        return {registered,pauseWorld:registered.length>0};
      })():assistants?pollStockSharedAssistBeforeWorld(assistants,world,battle):null;
      const allowNewAssist=battle.phase==="battle"&&roundStart?.starting!==true;
      const assistKey=key=>allowNewAssist||!key.assist?key:{...key,assist:false};
      const p1=shared&&!independentAssists?gateStockSharedAssistInput(shared.wall,{seat:1,input:assistKey(keys[0])}):assistKey(keys[0]);
      const p2=assistKey(keys[1]);
      if(bishaOnly){
        const a=narutoBisha.step(battle.p2,battle.p1,{}, {mode:22,animation:world.animation,actionEnabled:false,camera:battle.camera,stage:battle.stage});
        if(!a)throw Error("Invalid signed Naruto Bisha caster");
        // EffectCtrl renders only this FighterMain: its FZ recovers without
        // advancing either independent assistant, projectile, or opposing owner.
        garra?.advanceOwnerMeter(world.animation);
        battle={...battle,outerTick:battle.outerTick+1,p2:{...a,renderX:a.x,renderY:a.y},animation:false,contacts:Object.freeze([])};
      }else battle=stepLocalDuel(battle,keys,{...activeHandlers,starting:roundStart?.starting===true,pauseWorld:shared?.pauseWorld??false,
        beforeContacts:independentAssists?(pair,c)=>{
          // GameMainLogicCtrler renders both sides' appended assistants before the hit pass.
          const keysBySeat=[p1,p2],receipts=[];
          for(const seat of order)receipts[seat-1]=lanes[seat-1].beforeContacts(pair,c,keysBySeat[seat-1],seat===1?previous.p1:previous.p2);
          independentOrder=order.filter(seat=>lanes[seat-1].witness().visible);
          return {...receipts[0],suppressContacts:receipts.some(r=>r.suppressContacts)};
        }:kon?.beforeContacts?(pair,c)=>kon.beforeContacts(pair,c,p1):null});
      if(!bishaOnly&&independentAssists){
        // Team 1 Fighter vs team 2's child precedes team 1 Kon vs team 2 Fighter.
        // No later hit may reopen a cinematics-suppressed contact pass.
        if(!kon.witness().paused&&!garra.witness().paused){
          battle=garra.afterWorld(previous,battle,p2,true);
          battle=kon.afterWorld(previous,battle,p1,true,keys[1]);
        }
      }else if(!bishaOnly){
        if(kon)battle=kon.afterWorld(previous,battle,p1,true,keys[1]);
        if(garra)battle=garra.afterWorld(previous,battle,gateStockSharedAssistInput(shared.wall,{seat:2,input:p2,peerNow:kon?.witness()}),true);
      }
      if(narutoBisha?.owns(battle.p2)&&battle.p2.bishaState!==previous.p2.bishaState)play.narutoBisha.cinema.consume(battle.p2,battle.p1,battle.camera);
      for(const h of battle.contacts)play?.narutoBisha?.contact(h);
      if(sasukePlayer){play.mode22Audio?.(battle,previous);play.mode22Chain?.advance(world.animation,battle.contacts);play.mode22U?.advance(world.animation,battle,previous);if(battle.tick!==previous.tick)play.mode22Dash?.consume(battle.p1.mode22Dash);}
      cpuDash?.afterWorld(previous.p2,battle.p2);arcadeJumpFx?.observe(battle,previous);
      if(initialCpu||initialArcade){
        const assist=zhao3||groundU?.guardContact&&battle.p1.active==="ground-u"?kon?.witness():null;
        const otherAssist=zhao3?garra?.witness():null;
        const buff=assist?.buff;
        const unassisted=!assist?.visible&&!assist?.attacking&&!otherAssist?.visible&&!otherAssist?.child?.active&&
          !(buff?.ownerId==="p1"&&!buff.finished&&buff.remaining>0&&buff.attackRate!==1);
        const opposing=kon?.witness(),opposingAssisterPresent=!!(opposing?.visible||opposing?.attacking);
        // FighterMain.getTargets concatenates TeamVO.getAliveChildren. A
        // visible Kon is an Assister with isAlive=false, hence is not an
        // additional AI target. Preserve the real extra-target boundary for
        // projectile/unknown members until separately admitted.
        const konExcluded=opposingAssisterPresent&&opposing.sourceAlive===false;
        const opposingActive=(opposingAssisterPresent&&!konExcluded)||!!battle.ichigoGroundShots?.some(s=>s.phase!=="removed");
        cpu.afterWorld(battle,previous,cpuEnabled,unassisted,Boolean(zhaoReady&&unassisted&&zhaoReady(battle.p1)),
          initialCpu&&garra?{opposingActive,konExcluded,fzqi:garra.witness().fzqi,ownGroundShot:!!battle.narutoGroundShots?.length}:null);
      }
      if(zhao3&&battle.tick!==previous.tick&&battle.p1.zhao3Events?.some(e=>e.type==="victim-voice"))
        zhao3.audio.play(2);
      zhaoFloor?.advance(world.animation);
      if(zhaoFloor&&battle.tick!==previous.tick)
        for(const e of battle.p1.zhao3Events??[])if(e.type!=="victim-voice")zhaoFloor.begin(e);
      const contact=battle.contacts.find(c=>c.kind!=="boundary"&&c.sourceAction!=="naruto-ground-bisha"&&c.sourceAction!=="naruto-ground-u"&&c.sourceAction!=="naruto-zhao3"&&c.sourceAction!=="naruto-ground-j4"&&c.kind!=="steel")??null;
      const counterContact=contact?.reciprocalGroundJ===true?battle.contacts.find(c=>c.reciprocalGroundJ===true&&c.attacker==="p2")??null:contact;
      getsugaFx?.step(world.animation,battle,previous);
      groundU?.painter.shine.step(battle.tick!==previous.tick?battle.p1.cue:null);
      if(groundU&&battle.tick!==previous.tick&&battle.p1.cue?.type==="sound")
        groundU.audio.play(battle.p1.cue.id);
      const playerGuardContact=(ichigoGuard||sasukePlayer)&&contact?.target==="p1"&&
        (contact.kind==="block"||contact.kind==="break") ? (play.guardBreak?contact:{...contact,kind:"block"}) : null;
      const arcadeJ4Swing=initialArcade&&ownsStockArcadeCpuNarutoChain(battle.p2,resources.mission,resources.map,play.arcadeNarutoChain,play.arcadeNarutoJ4)&&battle.p2.chainCue===200;
      if(battle.tick!==previous.tick&&arcadeJ4Swing){play.arcadeNarutoChainAudio.play(20084);play.arcadeNarutoChainAudio.play(200115);}
      const arcadeJ3Swing=initialArcade&&ownsStockArcadeCpuNarutoChain(battle.p2,resources.mission,resources.map,play.arcadeNarutoChain,play.arcadeNarutoJ4)&&battle.p2.chainCue===167;
      if(battle.tick!==previous.tick&&arcadeJ3Swing){play.arcadeNarutoChainAudio.play(84);play.arcadeNarutoChainAudio.play(115);}
      const arcadeJ2Swing=initialArcade&&ownsStockArcadeCpuNarutoChain(battle.p2,resources.mission,resources.map,play.arcadeNarutoChain,play.arcadeNarutoJ4)&&battle.p2.chainCue===149;
      const advanceNarutoFx=()=>play.narutoFx?.advance({animation:world.animation,swing:battle.tick!==previous.tick&&(battle.p2.swingFrame===132||arcadeJ2Swing),
        contact:["p2","kon"].includes(counterContact?.attacker)&&!["block","break"].includes(counterContact.kind)?counterContact:null});
      // The original F132 swing sound fires inside actor animation, before
      // checkHit emits #14 (guard) and #6 (break_def). Keep other paths intact.
      const cpuSwingFirst=playerGuardContact?.kind==="break"||!!sasukePlayer&&!!playerGuardContact;
      if(contact?.reciprocalGroundJ===true){
        play.fx?.advance({animation:world.animation,swing:battle.tick!==previous.tick&&battle.p1.swingFrame===131});
        play.narutoFx?.advance({animation:world.animation,swing:battle.tick!==previous.tick&&battle.p2.swingFrame===132});
        play.fx?.advance({animation:false,contact});
        play.narutoFx?.advance({animation:false,contact:counterContact});
      }else{
        if(cpuSwingFirst)advanceNarutoFx();
        play.fx?.advance({animation:world.animation,swing:battle.tick!==previous.tick&&[131,148].includes(battle.p1.swingFrame),
          contact:playerGuardContact??((contact?.attacker==="p1"&&(contact.sourceAction!=="ground-u"||sasukePlayer&&contact.hitType===2))||(contact?.attacker==="kon"&&contact.kind==="block")?contact:null)});
        if(!cpuSwingFirst)advanceNarutoFx();
      }
      // Source ordinary Type3 doHurt plays victim voice type0 at .5 only
      // when its current voice channel is free, before the new impact rotation.
      if(cpuUpJ&&battle.tick!==previous.tick&&battle.contacts.some(h=>h.sourceAction==="naruto-cpu-up-j"&&h.hitType===3&&h.kind==="hit")){
        const audio=play.arcadeNarutoUpJAudio,order=play.arcadeIchigoHurtVoice.order;
        if(!order.some(id=>audio.isPlaying("voice-"+id))&&!zhao3?.audio.isPlaying(2)&&Math.random()<=.5)
          audio.play("voice-"+order[Math.floor(Math.random()*order.length)]);
      }
      zhaoFx?.advance(world.animation,battle.contacts.filter(c=>c.kind!=="ko"&&c.kind!=="boundary"));
      play?.narutoGroundU?.fx.advance({animation:world.animation,contact:battle.contacts.find(c=>c.sourceAction==="naruto-ground-u")});
      if(initialArcade&&battle.tick!==previous.tick)for(const h of battle.contacts){
        // Hit ledger is keyed by UUID; GameLogic.getHitsObj(1) is empty in the source.
        const rate=resources.mission.keyMode===0?1:.8;
        if(h.attacker==="p1"&&h.hitVO){arcadeScore+=h.hitVO.power*rate;
          if(h.kind==="ko")arcadeScore+=(battle.p1.hp===battle.p1.hpMax?20000:3000)*rate;}
      }
      const sasukeFatal=sasukePlayer&&battle.ko?.mode22Entry&&previous.phase==="battle"?battle.contacts:null;
      if(play.result)battle=play.result.afterWorld(battle,world,battle.tick>previous.tick,previous);
      if(sasukeFatal)play.mode22Chain?.afterKo(sasukeFatal);
      if(previous.phase==="battle"&&battle.phase!=="battle"){cpuDash?.clear();play.mode22Dash?.clear();play.narutoGroundU?.fx.clear();play.narutoBisha?.fx.reset();cpuUpJ?.clear();arcadeJumpFx?.clear();}
      if(garra&&previous.phase==="battle"&&battle.phase!=="battle"){garra.clearActor();if(independentAssists){kon.clearActor();independentOrder=[];}}
      updateGauges(world);
      const result=play.result?.read();
      const witness=(a,k)=>Object.freeze({id:a.id,x:a.x,y:a.y,facing:a.facing,hp:a.hp,frame:a.frame,pose:a.pose,actionState:a.actionState,inAir:a.inAir===true,alive:a.alive!==false,
        ...(initialArcade&&narutoU?{isTouchSide:a.isTouchSide===true,renderX:a.renderX,hitGap:a.hitGap??0}:{}),
        ...(arcadeJumpFx&&a.slot==="p2"?{jumpEvidence:a.move?.evidence??null,bodyFrame:a.cachedBodyFrame,platformContact:resources.map.stage.floors.includes(a.platformContact)?a.platformContact:null}:{}),
        ...(zhao3?.breakfall&&a.id==="ichigo"?{l:!!k.dash,breakfall:a.breakfallWitness??null}:{}),
        ...(sasukePlayer&&a.id==="sasuke"?{l:!!k.dash,vecX:a.vecX,energyCooldown:a.energyCooldown,energyOverLoad:a.energyOverLoad,isCross:a.isCross===true,canBeHit:a.canBeHit}:{}),
        qi:a.qi??0,energy:a.energy??100,down:!!k.down,guarding:a.defenseActive===true,j:!!k.attack,k:!!k.jump,o:!!k.assist,...(groundU?{u:!!k.skill}:{}),left:!!k.left,right:!!k.right,admitted:a.attackEvent});
      rows=Object.freeze([...rows,Object.freeze({tick:battle.outerTick,animation:battle.animation,stage:"active",
        clockTime:battle.clock.snapshot().displayTime,round:battle.clock.snapshot().round,
        ...(usedLocalKoReceipt||initialCpu?{countdownDivider:battle.clock.snapshot().renderTimeFrame}:{}),
        p1:witness(battle.p1,keys[0]),p2:witness(battle.p2,keys[1]),contacts:battle.contacts,
        ...((initialCpu||initialArcade)?{cpu:cpu.read(),p2HumanInput:Object.values(human[1]).some(Boolean),
          ...(["naruto-zhao3-terminal","naruto-zhao3-mid"].includes(play.ko?.witness()?.source)?{zhao3Ko:play.ko.witness()}:{}),
          effects:Object.freeze({p1:play.fx?.witness()??null,p2:play.narutoFx?.witness()??null,...(cpuUpJ?{narutoUpJ:cpuUpJ.read()}:{}),...(arcadeJumpFx?{narutoJumpFx:arcadeJumpFx.read()}:{}),...(play.mode22Chain?{mode22Chain:play.mode22Chain.witness()}:{}),...(play.mode22U?{mode22U:play.mode22U.witness()}:{}),...(play.mode22Dash?{mode22Dash:play.mode22Dash.witness()}:{}),...(zhaoFx?{zhao3:zhaoFx.witness(),zhao3Floor:zhaoFloor.read()}:{})})}:{}),
        ...(cpuDash?{cpuDash:cpuDash.read(),cpuDashState:Object.freeze({energyCooldown:battle.p2.energyCooldown??0,vecX:battle.p2.vecX,canBeHit:battle.p2.canBeHit,isCross:battle.p2.isCross===true})}:{}),
        ...(narutoBisha?{narutoBisha: {casterOnly:battle.p2.bishaState?.casterOnly??false,cinema:play.narutoBisha.cinema.read(),boundary:battle.narutoBishaBoundary}}:{}),
        ...(narutoAirJ?{narutoAirJBoundary:battle.narutoAirJBoundary}:{}),
        ...(narutoU?{narutoGroundUShots:battle.narutoGroundShots?.map(s=>({frame:s.frame,phase:s.phase,x:s.x,left:s.left,hold:s.hold,...(initialArcade?{vecX:s.vecX,hitSpeedX:s.hitSpeedX}:{})}))??[],narutoGroundUBoundary:battle.narutoGroundUBoundary,narutoGroundUFx:play.narutoGroundU.fx.witness()}:{}),
        ...(groundU?{groundUShots:battle.ichigoGroundShots?.map(s=>({id:s.id,frame:s.frame,phase:s.phase,x:s.x}))??[]}:{}),
        ...(shared?{...(kon?{kon:kon.witness()}:{}),...(garra?{garra:garra.witness()}:{}),assistPauseAtWorldStart:shared.registered,
          assistPause:Object.freeze([...(kon?.witness().paused?[1]:[]),...(garra?.witness().paused?[2]:[])])}:{}),
        ...(result?{result,gamePhase:battle.phase}:{}),
        playableRematch:true,frozen:battle.freeze>0,// A result can replace the battle on this callback. It did not
        // run the new round yet; never expose the old round's open gate.
        sourceActionOpen:battle.phase==="battle"&&!sasukeStopped()&&roundStart?.starting!==true&&result?.nextRound?.starting!==true,
      })].slice(-900));
      const arcadeExit=initialArcade?play.result?.claimArcadeSeries():null;
      if(arcadeExit){halted=true;enabled=false;touch.setEnabled(false);controls.hidden=true;onArcadeResult(arcadeExit,arcadeScore);}
      const actionBoundary=initialArcade&&battle.contacts.find(c=>c.kind==="boundary");
      if(initialArcade&&!arcadeExit&&(cpu.read().reason||actionBoundary||actionAdmissionBoundary)){
        halted=true;enabled=false;touch.setEnabled(false);controls.hidden=true;onArcadeCombatBoundary(actionAdmissionBoundary??actionBoundary?.sourceAction??cpu.read().reason);
      }
      if(!sasukePlayer&&(battle.phase!=="battle"&&!play.result)||play.result?.read().parked){halted=true;enabled=false;touch.setEnabled(false);}
      return;
    }
    const t=script.advanceStockLoadingToBattleTransition(transition,{stageCallback:true,stageFps:60});
    transition=t.state;
    if(t.events.some(e=>e.type==="intro-transition-complete"))apply(script.completeStockFirstRoundIntroTransition(intro));
    camera=stepStockSettlementCamera(camera,{p1:point(battle.p1),p2:point(battle.p2)});
    const step=script.readStockFirstRoundIntro(intro);
    const oldTick=battle.tick;
    if(step.opening){
      apply(script.advanceStockFirstRoundIntroUi(intro,{callback:"round-number"}));
      if(world.animation)apply(script.advanceStockFirstRoundIntroUi(intro,{callback:"round-ui"}));
    }
    battle=stepLocalDuel(battle,[],handlers);
    const idle=introActors.step({animation:battle.animation});
    const lockedKeys=input?.sample();
    const events=apply(script.advanceStockFirstRoundIntroController(intro,{worldRan:battle.tick>oldTick,actors:currentActors(),introIdle:idle}));
    updateGauges(world);
    const now=script.readStockFirstRoundIntro(intro);
    rows=Object.freeze([...rows,Object.freeze({tick:battle.outerTick,animation:battle.animation,
      transition:transition.overlay.attached?Object.freeze({direction:transition.overlay.direction,frame:transition.overlay.frame}):null,
      movie:movie(),idle,camera:Object.freeze({focus:now.focusSeat,zoom:camera.camera.zoom,scale:camera.camera.scale,
        x:camera.camera.rect.x,y:camera.camera.rect.y}),hudVisible:showHud,clockTime:battle.clock.snapshot().displayTime,
      p1:Object.freeze({id:battle.p1.id,x:battle.p1.x,y:battle.p1.y,facing:battle.p1.facing,hp:battle.p1.hp,j:!!lockedKeys?.[0]?.attack}),
      p2:Object.freeze({id:battle.p2.id,x:battle.p2.x,y:battle.p2.y,facing:battle.p2.facing,hp:battle.p2.hp,j:!!lockedKeys?.[1]?.attack}),
      origin:now,events:Object.freeze([...t.events,...events]),sourceActionOpen:now.opened,playableRematch:false,
    })].slice(-900));
    if(now.opened){
      if(play){
        activeFight=true;enabled=true;controls.hidden=false;if(initialArcade)onArcadeRoundOpen(true);
        if(pauseToggle){pauseToggle.hidden=false;pauseToggle.textContent="暂停";pauseToggle.setAttribute("aria-label","暂停对战");}
        for(const b of controls.querySelectorAll('[data-key="KeyO"]'))b.hidden=!assistants?.konRuntime;
        for(const k of controls.querySelectorAll('[data-key^="Arrow"],[data-key^="Numpad"]'))
          k.hidden=initialCpu||initialArcade||(k.dataset.key==="Numpad6"&&!assistants?.garraRuntime);
        if(recoveryButton){recoveryControl=installStockTrainingDashControls(controls,"p1");
          if(!sasukePlayer){recoveryButton.textContent="受";recoveryButton.setAttribute("aria-label","一号受身");}}
        if(guardButton)guardButton.hidden=!ichigoGuard&&!sasukePlayer;
        if(skillButton)skillButton.hidden=!groundU&&!sasukePlayer;
        touch.setEnabled(true);canvas.dataset.matchStage="rematch-active";
        battle={...battle,camera:camera.camera};
      }else{halted=true;if(initialArcade)onArcadeRoundOpen(false);}
    }
  },onPaint(){render();if(halted)loop.pause();},onResetInput:()=>input?.reset()});
  render(); // Incoming F26 still covers the freshly built true stage.
  const arcadeBuild=initialArcade?completeStockArcadeStageBuild({resources,loadingReceipts,transfer,buildRequest,gameBuilt:true,fightTime}):null;
  if(initialArcade&&!arcadeBuild)return false;
  const next=initialArcade?{state:arcadeBuild.transfer}:script.completeStockLoadingToBattleBuild(transfer,buildRequest,{gameBuilt:true});
  if(next.state===transfer)return false;
  let clockHandoff=null;
  if(initialArcade){
    battle={...battle,clock:arcadeBuild.clock};clockHandoff=arcadeBuild.clockHandoff;
  }else if(completedCpuSeriesExit){
    if(claimCompletedCpuSeriesClock(completedCpuSeriesExit)!==ownedClock)return false;
    const before=Object.freeze(ownedClock.snapshot());
    ownedClock.reset({fightTime});
    battle={...battle,clock:ownedClock};
    clockHandoff=Object.freeze({before,after:Object.freeze(ownedClock.snapshot()),sameClock:battle.clock===ownedClock});
  }else if(postLocalSeries){
    const claim=usedLocalKoReceipt?claimCompletedLocalKoSeriesClock:claimCompletedStockSeriesClock;
    if(claim(completedSeriesExit)!==ownedClock)return false;
    const before=Object.freeze(ownedClock.snapshot());
    ownedClock.reset();
    battle={...battle,clock:ownedClock};
    clockHandoff=Object.freeze({before,after:Object.freeze(ownedClock.snapshot()),sameClock:battle.clock===ownedClock});
  }else{
    if(completedSeriesExit&&claimCompletedStockSeriesClock(completedSeriesExit)!==priorClock)return false;
    if(!initial){priorClock.reset();battle={...battle,clock:priorClock};}
  }
  transition=next.state;
  onBuilt();
  canvas.dataset.matchStage="rematch-intro";
  delete canvas.dataset.selectorStage;delete canvas.dataset.selectorPhase;delete canvas.dataset.selectorInputReady;
  canvas.setAttribute("aria-label",initialArcade?"BVN 3.3 木叶村闯关首战登场":initialLocal?"BVN 3.3 现世双人首战原版登场":"BVN 3.3 现世重新开战前的原版登场");
  musicStarted=music.startNaruto(resources.bgm[1]);play?.arcadeNarutoChainAudio?.unlock();play?.arcadeNarutoUpJAudio?.unlock();play?.arcadeNarutoJumpAudio?.unlock();play?.narutoGroundU?.audio.unlock();play?.narutoAirJ?.audio.unlock();play?.narutoBisha?.audio.unlock();zhao3?.audio.unlock();zhao3?.fxAudio.unlock();zhao3?.floorAudio.unlock();
  assistants?.konRuntime?.unlock();assistants?.garraRuntime?.unlock();cpuDash?.unlock();
  publishStockEvidenceGeneration(window,"bvnLocalDuelEvidence",()=>Object.freeze({
    scope:initialArcade?"stock-mode20-naruto-first-stage":postLocalSeries?"stock-mode21-post-series-fight":initialCpu?(cpuBout===1?"stock-mode22-initial-fight":"stock-mode22-post-series-fight"):initialLocal?"stock-mode21-initial-fight":"stock-rematch-intro",bout:initialCpu?cpuBout:postLocalSeries?2:initial?1:completedSeriesExit?3:2,mode,scene:resources.map.scene,musicStarted,playableRematch:activeFight,rows,...(initialArcade?{score:arcadeScore,clockOrigin:arcadeBuild.clockOrigin,clockHandoff,clockSnapshot:Object.freeze(battle.clock.snapshot()),
      clockWorld:Object.freeze({tick:battle.outerTick,animation:battle.animation===true})}:{}),
    intro:script.readStockFirstRoundIntro(intro),openingPaint,transPaint,resultPaint,
    sequentialAssists:!!(assistants?.konRuntime&&assistants?.garraRuntime)&&!independentAssists,independentAssists,returnedToSelect,
    ...(pauseController?{returnedToTitle,pause:Object.freeze({open:pauseOpen,focus:menu?.state.focus??null,
      menuTick:menu?.state.tick??0,paint:pausePaint,confirm:confirmPaint,titleConfirmOpen:menu?.state.titleConfirmVisible===true,
      moveListOpen:menu?.state.moveListVisible===true})}:{}),
    ...(initialCpu?{clockOrigin:completedCpuSeriesExit?"completed-series-reused":"fresh",priorResult:null,...(clockHandoff?{clockHandoff}:{}),...(cpuSeriesHandoff?{cpuSeriesHandoff}:{}),...(cpuSeriesHandoffFailed?{cpuSeriesHandoffFailed}:{}),player:{seat:1,id:sasukePlayer?"sasuke":"ichigo"},
      cpu:{seat:2,id:"naruto",level:cpu.read().sourceLevel,controlledTape:!cpuController},assists:Object.freeze(["kon","garra"])}:{}),
    ...(initialLocal||postLocalSeries?{clockOrigin:postLocalSeries?"completed-series-reused":"fresh",
      priorResult:postLocalSeries?Object.freeze({completedRound:completedSeriesExit.completedRound,
        p1Wins:completedSeriesExit.p1Wins,p2Wins:completedSeriesExit.p2Wins}):null,...(postLocalSeries?{clockHandoff,clockReceiptKind:usedLocalKoReceipt?"ordinary-ko":"timed-win"}:{}),players:Object.freeze([
      Object.freeze({seat:1,id:"ichigo",input:"human"}),Object.freeze({seat:2,id:"naruto",input:"human"}),
    ])}:{}),
    gauges:Object.freeze({painted:gaugesPainted,samples:gaugeTick,seats:gaugeSeats}),
  }));
  if(initialArcade)onArcadeStageBuilt(disposeBattle);
  render();
  loop.resume();
  document.addEventListener("visibilitychange",()=>{
    enabled=!!play&&!document.hidden&&!halted;
    touch?.setEnabled(enabled&&activeFight&&!pauseOpen);
    if(document.hidden||halted){pauseController?.resetInput();loop.pause();}else loop.resume();
  },{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    disposeBattle();
  },{signal:lifecycle.signal});
  return true;
}
