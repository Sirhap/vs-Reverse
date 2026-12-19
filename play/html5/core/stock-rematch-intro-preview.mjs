import {createNativeLoop} from "./native-loop.mjs";
import {createLocalDuel,stepLocalDuel} from "./local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep,localStockDrawable} from "./local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "./local-duel-contact.mjs";
import {stepBattleCamera} from "./game-camera.mjs";
import {applyStockSettlementCameraCue,createStockSettlementCamera,stepStockSettlementCamera} from "./stock-settlement-stage.mjs";
import * as script from "./stock-first-round-intro.mjs";
import {ownsCompletedStockSeriesClock,readCompletedStockSeriesClock,claimCompletedStockSeriesClock,readCompletedLocalKoSeriesClock,claimCompletedLocalKoSeriesClock} from "./stock-rematch-time-result-runtime.mjs";
import {isVerifiedStockBattleResources,ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {getOriginalFightBgmBuffer,isVerifiedOriginalFightBgmTrack} from "./original-stock-fight-bgm.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {pollStockSharedAssistBeforeWorld,gateStockSharedAssistInput} from "./stock-shared-assist-gate.mjs";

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

// Native re-entry builds fresh source actors from an exact six-resource
// handoff. Only explicitly admitted play/result/return slices run afterward.
export function startStockRematchIntroPreview({resources,loadingReceipts,completedSeriesExit=null,transfer,buildRequest,canvas,priorClock,introActors,initialCpu=false,initialLocal=false,postLocalSeries=false,allowLocalKoClockExit=false,roundUi,music,
  draw,drawHud,drawTransition,onBuilt,narutoJ,play=null}){
  if((initialCpu&&initialLocal)||(postLocalSeries&&(initialCpu||initialLocal)))return false;
  const initial=initialCpu||initialLocal;
  const mode=initialCpu?22:21;
  if(!isVerifiedStockBattleResources(resources)||resources.mode!==mode||transfer?.mode!==mode||
     buildRequest?.type!=="build-game"||buildRequest.mode!==mode||
     !ownsStockBattleLoadingReceipts(resources,loadingReceipts))return false;
  let ownedClock,usedLocalKoReceipt=false;
  if(postLocalSeries){
    if(priorClock!=null||!play?.controls||play.cpuTrial)return false;
    ownedClock=readCompletedStockSeriesClock(completedSeriesExit);
    if(!ownedClock&&allowLocalKoClockExit){
      ownedClock=readCompletedLocalKoSeriesClock(completedSeriesExit);
      usedLocalKoReceipt=!!ownedClock;
    }
    if(!ownedClock)return false;
  }else if(initialCpu){
    if(priorClock!=null||completedSeriesExit||!play?.cpuTrial||play.result)return false;
  }else if(initialLocal){
    if(priorClock!=null||completedSeriesExit||!play?.controls||play.cpuTrial)return false;
  }else if(completedSeriesExit?!ownsCompletedStockSeriesClock(completedSeriesExit,priorClock):
    priorClock?.snapshot().renderTimeFrame!==0||!priorClock.snapshot().isTimerOver)return false;
  let battle=createLocalDuel({createActor:createLocalStockActor});
  const current=()=>[battle.p1,battle.p2];
  const point=a=>({x:a.renderX??a.x,y:a.renderY??a.y});
  const start=stepBattleCamera({...battle.camera,tweenDivisor:1},...current().map(point));
  let camera=createStockSettlementCamera({...start,tweenDivisor:5});
  let intro=script.createStockFirstRoundIntroController(),rows=[],transition=transfer,showHud=false,halted=false;
  let openingPaint=null,transPaint=null,musicStarted=false,activeFight=false;
  let enabled=!!play&&!document.hidden;
  let gaugeTick=0,gaugeAnimation=0,gaugesPainted=false,gaugeSeats=null;
  let resultPaint=null,returnedToSelect=false;
  const lifecycle=new AbortController();
  const controls=play?.controls;
  const assistants=play?.assistants??null;
  const touch=controls?bindSampledTouchControls(controls,{enabled:()=>enabled,bufferTaps:false}):null;
  const input=controls?bindLocalDuelInput(window,{touch,enabled:()=>enabled,p1Assist:!!assistants,p2Assist:!!assistants,allowP2:!initialCpu}):null;
  const handlers={stepActor:makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump"],p2:["walk","jump"]}}),
    pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,starting:true};
  const activeHandlers=play?{...handlers,starting:false,allowOrdinaryGroundKo:!!play.ko,trackQi:!!play.gauges,cpuP2CatchVerified:initialCpu,stepActor:makeLocalStockStep({narutoJ,
    capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","ground-j1","guard"]}})}:null;
  const currentActors=()=>current().map((a,i)=>({id:a.id,actionState:introActors.read()?.seat===i+1?60:a.actionState}));
  const movie=()=>introActors.read();
  function disposeBattle({preserveCues=false}={}){
    lifecycle.abort();enabled=false;loop.pause();input?.teardown();touch?.teardown();
    introActors.dispose();music.dispose();
    if(preserveCues)roundUi.retire?.();else roundUi.destroy?.();
    play?.disposeAudio?.({preserveCues});play?.disposeResultAudio?.({preserveCues});play?.ko?.reset();
    assistants?.konRuntime.destroy();assistants?.garraRuntime.destroy();resources.dispose();
  }
  function render(){
    const live=movie();
    const kon=assistants?.konRuntime,garra=assistants?.garraRuntime;
    draw(activeFight?(play?.result?.camera()??battle.camera):camera.camera,current().map((a,i)=>live?.seat===i+1?
      {...a,timeline:"intro",visualFrame:live.frame}:play?.result?play.result.drawable(a,i,localStockDrawable):localStockDrawable(a)),
      world=>{kon?.draw(world);garra?.draw(world);play?.fx?.draw(world);play?.narutoFx?.draw(world);play?.ko?.drawWorld(world);},
      (kon?.mapVisible()??true)&&(garra?.mapVisible()??true),play?.ko?.shiftY()??garra?.shiftY()??0);
    assistants?.drawShine();
    play?.ko?.drawShine();
    const now=script.readStockFirstRoundIntro(intro);
    openingPaint=now.opening?roundUi.paint(now.opening):null;
    const cards=play?.result?.paintCards();
    if(showHud){gaugesPainted=play?.drawGauges?.(battle.phase!=="battle")===true;drawHud(battle);}
    const koPaint=play?.ko?.drawCard();
    const winMarks=showHud?play?.result?.paintWinMarks():null;
    transPaint=drawTransition(transition.overlay);
    if(cards)resultPaint=Object.freeze({...cards,winMarks,koPaint,transition:play.result.paintOverlay()});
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
      qi:a.qi??0,fzqi:(i===0?assistants?.konRuntime:assistants?.garraRuntime)?.witness().fzqi??100,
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
      const human=input.sample(),previous=battle;
      const cpuEnabled=activeFight&&battle.phase==="battle";
      const keys=initialCpu?[human[0],play.cpuTrial.next({enabled:cpuEnabled})]:human;
      const kon=assistants?.konRuntime,garra=assistants?.garraRuntime;
      const shared=assistants?pollStockSharedAssistBeforeWorld(assistants,world,battle):null;
      const p1=shared?gateStockSharedAssistInput(shared.wall,{seat:1,input:keys[0]}):keys[0];
      const roundStart=play.result?.beforeWorld(world,battle);
      battle=stepLocalDuel(battle,keys,{...activeHandlers,starting:roundStart?.starting===true,pauseWorld:shared?.pauseWorld??false,
        beforeContacts:kon?.beforeContacts?(pair,c)=>kon.beforeContacts(pair,c,p1):null});
      if(shared){
        battle=kon.afterWorld(previous,battle,p1,true,keys[1]);
        const p2=gateStockSharedAssistInput(shared.wall,{seat:2,input:keys[1],peerNow:kon.witness()});
        battle=garra.afterWorld(previous,battle,p2,true);
      }
      if(initialCpu)play.cpuTrial.afterWorld(battle,previous,cpuEnabled);
      const contact=battle.contacts[0]??null;
      play.fx?.advance({animation:world.animation,swing:battle.tick!==previous.tick&&[131,148].includes(battle.p1.swingFrame),
        contact:contact?.attacker==="p1"||(contact?.attacker==="kon"&&contact.kind==="block")?contact:null});
      play.narutoFx?.advance({animation:world.animation,swing:battle.tick!==previous.tick&&battle.p2.swingFrame===132,
        contact:["p2","kon"].includes(contact?.attacker)&&contact.kind!=="block"?contact:null});
      if(play.result)battle=play.result.afterWorld(battle,world,battle.tick>previous.tick,previous);
      updateGauges(world);
      const result=play.result?.read();
      const witness=(a,k)=>Object.freeze({id:a.id,x:a.x,y:a.y,facing:a.facing,hp:a.hp,frame:a.frame,pose:a.pose,actionState:a.actionState,inAir:a.inAir===true,alive:a.alive!==false,
        qi:a.qi??0,j:!!k.attack,k:!!k.jump,o:!!k.assist,left:!!k.left,right:!!k.right,admitted:a.attackEvent});
      rows=Object.freeze([...rows,Object.freeze({tick:battle.outerTick,animation:battle.animation,stage:"active",
        clockTime:battle.clock.snapshot().displayTime,round:battle.clock.snapshot().round,
        ...(usedLocalKoReceipt?{countdownDivider:battle.clock.snapshot().renderTimeFrame}:{}),
        p1:witness(battle.p1,keys[0]),p2:witness(battle.p2,keys[1]),contacts:battle.contacts,
        ...(initialCpu?{cpu:play.cpuTrial.read(),p2HumanInput:Object.values(human[1]).some(Boolean),
          effects:Object.freeze({p1:play.fx?.witness()??null,p2:play.narutoFx?.witness()??null})}:{}),
        ...(shared?{kon:kon.witness(),garra:garra.witness(),assistPauseAtWorldStart:shared.registered,
          assistPause:Object.freeze([...(kon.witness().paused?[1]:[]),...(garra.witness().paused?[2]:[])])}:{}),
        ...(result?{result,gamePhase:battle.phase}:{}),
        playableRematch:true,frozen:battle.freeze>0,// A result can replace the battle on this callback. It did not
        // run the new round yet; never expose the old round's open gate.
        sourceActionOpen:battle.phase==="battle"&&roundStart?.starting!==true&&result?.nextRound?.starting!==true,
      })].slice(-900));
      if((battle.phase!=="battle"&&!play.result)||play.result?.read().parked){halted=true;enabled=false;touch.setEnabled(false);}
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
        activeFight=true;enabled=true;controls.hidden=false;
        for(const b of controls.querySelectorAll('[data-key="KeyO"],[data-key="Numpad6"]'))b.hidden=!assistants;
        for(const k of controls.querySelectorAll('[data-key^="Arrow"],[data-key^="Numpad"]'))
          k.hidden=initialCpu||(k.dataset.key==="Numpad6"&&!assistants);
        touch.setEnabled(true);canvas.dataset.matchStage="rematch-active";
        battle={...battle,camera:camera.camera};
      }else halted=true;
    }
  },onPaint(){render();if(halted)loop.pause();},onResetInput:()=>input?.reset()});
  render(); // Incoming F26 still covers the freshly built true stage.
  const next=script.completeStockLoadingToBattleBuild(transfer,buildRequest,{gameBuilt:true});
  if(next.state===transfer)return false;
  let clockHandoff=null;
  if(postLocalSeries){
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
  canvas.setAttribute("aria-label",initialLocal?"BVN 3.3 现世双人首战原版登场":"BVN 3.3 现世重新开战前的原版登场");
  musicStarted=music.startNaruto(resources.bgm[1]);
  assistants?.konRuntime.unlock();assistants?.garraRuntime.unlock();
  publishStockEvidenceGeneration(window,"bvnLocalDuelEvidence",()=>Object.freeze({
    scope:postLocalSeries?"stock-mode21-post-series-fight":initialCpu?"stock-mode22-initial-fight":initialLocal?"stock-mode21-initial-fight":"stock-rematch-intro",bout:postLocalSeries?2:initial?1:completedSeriesExit?3:2,mode,scene:"xianshi",musicStarted,playableRematch:activeFight,rows,
    intro:script.readStockFirstRoundIntro(intro),openingPaint,transPaint,resultPaint,
    sequentialAssists:!!assistants,returnedToSelect,
    ...(initialCpu?{clockOrigin:"fresh",priorResult:null,player:{seat:1,id:"ichigo"},
      cpu:{seat:2,id:"naruto",level:6,controlledTape:true},assists:Object.freeze(["kon","garra"])}:{}),
    ...(initialLocal||postLocalSeries?{clockOrigin:postLocalSeries?"completed-series-reused":"fresh",
      priorResult:postLocalSeries?Object.freeze({completedRound:completedSeriesExit.completedRound,
        p1Wins:completedSeriesExit.p1Wins,p2Wins:completedSeriesExit.p2Wins}):null,...(postLocalSeries?{clockHandoff,clockReceiptKind:usedLocalKoReceipt?"ordinary-ko":"timed-win"}:{}),players:Object.freeze([
      Object.freeze({seat:1,id:"ichigo",input:"human"}),Object.freeze({seat:2,id:"naruto",input:"human"}),
    ])}:{}),
    gauges:Object.freeze({painted:gaugesPainted,samples:gaugeTick,seats:gaugeSeats}),
  }));
  render();
  loop.resume();
  document.addEventListener("visibilitychange",()=>{
    enabled=!!play&&!document.hidden&&!halted;
    touch?.setEnabled(enabled&&activeFight);
    if(document.hidden||halted)loop.pause();else loop.resume();
  },{signal:lifecycle.signal});
  window.addEventListener("pagehide",e=>{
    if(e.persisted)return;
    disposeBattle();
  },{signal:lifecycle.signal});
  return true;
}
