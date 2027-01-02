import {isContinuedStockOppositeSecondStage,isContinuedStockOppositeThirdStage} from "./stock-arcade-continue-host.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {isVerifiedOriginalCharacterSelect} from "./original-character-select.mjs";
import {isVerifiedOriginalSelectionContents} from "./original-selection-contents.mjs";
import {createStockCharacterSelect,updateStockCharacterSelect} from "./stock-character-select-state.mjs";
import {drawStockCharacterSelect} from "./stock-character-select-paint.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";

export function startStockCharacterSelect({canvas,ctx,chrome,contents,audio,assist=null,map=null,loading=null,rematch=null,training=null,team=null,onBuiltBeforeAudio=null,onTrustedSelect=null,onArcadeChoice=null,onArcadeLoading=null,mode=21,initialMapId,mapConfirmLabel=null,enableStockRandom=false,canConfirmSelection=null,onUnsupportedSelection=null,onCancelPractice=null,arcadeGuide=null}) {
  if(!isVerifiedOriginalCharacterSelect(chrome)||!isVerifiedOriginalSelectionContents(contents))
    throw new TypeError("Both original mode21 selection packs are required");
  const entered=performance.now(), listeners=new AbortController();
  const {signal}=listeners;
  let board=createStockCharacterSelect(contents.grid,{now:entered,mode,enableStockRandom});
  let sourceEvents=[], paint=null, mouseSlot=-1, touch=null;
  let stage="fighter", fighterChoices=null, assistChoices=null, mapConfirmButton=null, mapConfirmAt=null;
  if(mapConfirmLabel)signal.addEventListener("abort",()=>mapConfirmButton?.remove(),{once:true});
  const admitChoice=canConfirmSelection?choice=>canConfirmSelection({...choice,stage,fighters:fighterChoices??(stage==="fighter"?board.seats.map(s=>s.lockedId):null),assists:assistChoices}):undefined;
  let transfer=loading?.transfer.createStockSelectionLoadingTransfer(mode)??null;
  let mapBeforeConfirm=null,transferBeforeConfirm=null,mapLoadFailed=false;
  let loadingState=null, loadingFrame=1, transferRows=[], transferSignature="";
  let executor=null, resourceBoundary=null,arcadeResources=null,teamPlan=null,teamLoading=null,teamLoadingFrame=1,teamLoadingPhase=null,teamOrder=null,teamOrderEvents=[],teamResources=null,teamClaimAttempted=false,teamBattleSession=null,teamBattleAttempted=false;
  let rematchTransfer=null,rematchRows=[],rematchKey="",rematchReceipts=null;
  let trainingTransfer=null,trainingResources=null,trainingReceipts=null;
  const currentAssist=()=>stage==="assist"?assist:null;
  const orderReady=()=>!!teamOrder&&teamOrder.activeSeat!==null&&teamLoading?.snapshot().phase!=="failed";
  const inputReady=()=>!document.hidden&&(teamLoading?orderReady():board.phase===stage&&
    !teamPlan&&(![12,40].includes(mode)||stage==="map"||board.seats.some(seat=>!seat.hidden&&seat.confirmFrame===null)));
  const input=bindLocalDuelInput(window,{inputRole:"select",enabled:()=>!document.hidden&&(teamLoading?orderReady():stage!=="loading"&&!["map-pending","assist-pending","loading-pending","arcade-pending"].includes(board.phase))});
  const loadPaint=s=>loading.draw(ctx,{selectionChrome:chrome,contents,assistContents:assist.contents,
    chrome:loading.chrome,panels:loading.panels,motion:loading.motion,state:s,sourceFrame:loadingFrame,
    showStatus:!!executor,elapsed:performance.now()-s.entered});
  function advanceLoading(now,callback){
    if(stage!=="loading")return;
    loadingState=loading.state.updateStockInitialLoading(loadingState,{now,callback});
    if(loadingState.events.length){
      sourceEvents=[...sourceEvents,...loadingState.events].slice(-64);
      for(const event of loadingState.events)if(event.type==="load-job")executor?.dispatch(event);
      if(mode===20&&loadingState.events.some(e=>e.type==="load-failed"))onArcadeLoading?.(null);
      if(mode===20&&loadingState.events.some(e=>e.type==="loading-ready-boundary")){
        arcadeResources=executor?.takeReady(loadingState);
        const host=onArcadeLoading?.(arcadeResources,loadingState.completedReceipts);
        if(host&&arcadeResources){
          rematch=host;rematchReceipts=loadingState.completedReceipts;
          rematchTransfer=host.script.createStockLoadingToBattle({loadingState,receipts:rematchReceipts,mode,resources:arcadeResources}).state;
          rememberRematch();
        }
      }
      if(training&&mode===40&&!trainingTransfer&&loadingState.events.some(e=>e.type==="loading-ready-boundary")){
        const resources=executor?.takeReady(loadingState);
        if(resources){
          const begun=training.script.beginStockTrainingBattleTransfer(loadingState,resources);
          if(begun){
            trainingTransfer=begun.state;trainingResources=resources;trainingReceipts=loadingState.completedReceipts;
          }else resources.dispose();
        }
      }
      if(rematch&&!rematchTransfer&&loadingState.events.some(e=>e.type==="loading-ready-boundary")){
        rematchReceipts=executor.snapshot().receipts;
        rematchTransfer=rematch.script.createStockLoadingToBattle({loadingState,receipts:rematchReceipts,mode}).state;
        rememberRematch();
      }
    }
  }
  function rememberRematch(){
    if(!rematchTransfer)return;
    const {direction,frame,attached}=rematchTransfer.overlay;
    const key=`${rematchTransfer.phase}/${direction}/${frame}/${attached}`;
    if(key===rematchKey)return;
    rematchKey=key;
    rematchRows=[...rematchRows,Object.freeze({phase:rematchTransfer.phase,direction,frame,attached})];
  }
  function rememberTransfer(){
    if(!transfer||transfer.phase==="map")return;
    const {direction,frame,attached}=transfer.overlay;
    const sig=`${transfer.phase}/${direction}/${frame}/${attached}`;
    if(sig!==transferSignature){
      transferSignature=sig;transferRows=[...transferRows,Object.freeze({phase:transfer.phase,direction,frame,attached})].slice(-80);
    }
  }
  function syncMapConfirmButton(){
    if(!mapConfirmLabel)return;
    if(stage!=="map"){
      mapConfirmButton?.remove();mapConfirmButton=null;return;
    }
    const pending=board.phase==="loading-pending";
    if(pending)mapConfirmAt??=performance.now();
    const retry=mapLoadFailed||(mapConfirmAt!==null&&performance.now()-mapConfirmAt>=8000);
    if(!mapConfirmButton){
      mapConfirmButton=canvas.ownerDocument.createElement("button");
      mapConfirmButton.type="button";
      mapConfirmButton.className="preview-map-confirm";
      mapConfirmButton.setAttribute("aria-live","polite");
      mapConfirmButton.addEventListener("click",e=>{
        if(!e.isTrusted||stage!=="map")return;
        if(teamPlan){team.returnToTitle();return;}
        if(mapLoadFailed||(board.phase==="loading-pending"&&mapConfirmAt!==null&&performance.now()-mapConfirmAt>=8000)){
          canvas.ownerDocument.defaultView.location.reload();return;
        }
        if(!inputReady()||paint?.scale!==1)return;
        onTrustedSelect?.();
        pointer("click","center");
      },{signal});
      canvas.after(mapConfirmButton);
    }
    const label=teamPlan?"返回标题":mapLoadFailed?"加载失败，重新开始":retry?"加载较慢，重新开始":
      pending?(mode===40?"正在加载练习…":"正在加载对战…"):mapConfirmLabel;
    if(mapConfirmButton.textContent!==label)mapConfirmButton.textContent=label;
    mapConfirmButton.disabled=!teamPlan&&!retry&&(!inputReady()||paint?.scale!==1);
  }
  // Preserve the signed, browsable original grid. Explain the actual seat's
  // admission before confirmation; use its existing gate, not a second roster.
  let practiceGuide=null,practiceFocus=null,profileButton=null,teamHintKey=null;
  const teamGuide=mode===12&&team?.mayFirstFight,arcGuide=mode===20&&arcadeGuide;
  if(arcGuide||teamGuide||onCancelPractice&&mode===40&&admitChoice){
    const doc=canvas.ownerDocument;
    practiceGuide=doc.createElement("section");practiceGuide.className="practice-selection-guide";
    practiceGuide.setAttribute("aria-label",arcGuide?"闯关选择范围":teamGuide?"小队选择范围":"练习选择范围");
    const summary=doc.createElement("span"),back=doc.createElement("button");
    const playable=arcGuide||teamGuide?[]:contents.grid.slots.filter(tile=>tile.id&&!tile.random&&admitChoice({seat:1,id:tile.id}));
    summary.textContent=arcGuide?arcGuide.summary:teamGuide?"完整招式代表：一护、露琪亚义骸、露琪亚始解；首发组合受限，换人未全部完成，原目录可预载/浏览。":"练习可操控："+playable.map(tile=>tile.name).join("、");
    practiceFocus=doc.createElement("output");back.type="button";back.textContent=teamGuide?"取消选队":"返回标题";
    practiceGuide.append(summary,practiceFocus);canvas.before(practiceGuide);
    if(arcGuide?.profile){
      profileButton=doc.createElement("button");profileButton.type="button";
      profileButton.setAttribute("aria-label","选择P0固定代表路线");
      const details=doc.createElement("details"),head=doc.createElement("summary");
      head.textContent="代表路线与限制";details.append(head);
      const desc=doc.createElement("p");desc.textContent=arcGuide.profile.description;details.append(desc);
      for(const row of arcGuide.profile.lines){const line=doc.createElement("p");line.textContent=row.hero+"＋魂："+row.opponents.join(" → ");details.append(line);}
      practiceGuide.append(profileButton,details);
      profileButton.addEventListener("click",e=>{
        if(e.isTrusted&&inputReady()&&board.phase===stage){arcGuide.profile.set(!arcGuide.profile.get());syncPracticeGuide();}
      },{signal});
    }
    if(!arcGuide){
      practiceGuide.append(back);
      back.addEventListener("click",e=>{if(e.isTrusted)(teamGuide?team.returnToTitle:onCancelPractice)();},{signal});
      if(!teamGuide)window.addEventListener("keydown",e=>{if(e.isTrusted&&e.code==="Escape"&&!e.repeat){e.preventDefault();onCancelPractice();}},{signal});
    }
    signal.addEventListener("abort",()=>practiceGuide.remove(),{once:true});
  }
  function syncPracticeGuide(){
    if(!practiceGuide)return;
    const mapStage=stage==="map",seatIndex=mapStage?0:board.seats?.findIndex(s=>!s.hidden&&s.confirmFrame===null)??-1;
    const tile=mapStage?board.maps[board.index]:board.grid?.slots[board.seats?.[seatIndex]?.slot];
    let text="";
    if(arcGuide){
      if(profileButton){const selected=arcGuide.profile.get();profileButton.textContent=selected?"P0固定代表路线：已选择（非原随机）":"原版随机：默认（点击切换代表路线）";profileButton.setAttribute("aria-pressed",String(selected));profileButton.disabled=!inputReady()||board.phase!==stage;}
      if(stage==="loading"||board.phase==="arcade-pending"){practiceGuide.remove();return;}
      if(tile){
        // Random previews keep the full original roster, with the honest
        // current draw evaluated by the very same pre-confirmation gate.
        const candidate=tile.random?board.grid.slots[board.seats[seatIndex]?.randomPick?.slot]:tile;
        const available=candidate&&arcGuide.mayPlay({stage,seat:seatIndex+1,id:candidate.id,fighters:fighterChoices});
        text=(tile.random?"随机原目录 · 当前 "+(candidate?.name??"未抽选"):tile.name)+"："+
          (available?"有限实战候选（仍需原签资源校验）":arcGuide.reselect?"原目录可选，此组合实战尚未接入":"仅浏览，实战尚未接入，不可确认");
      }
    }
    else if(teamGuide){
      const key=JSON.stringify([stage,tile?.id,seatIndex,board.seats?.[0]?.teamPicks?.map(p=>p.id),
        teamOrder?.groups.map(g=>[g.focus,g.items.find(i=>i.index===1)?.id]),teamLoading?.snapshot().phase]);
      if(key===teamHintKey)return;
      teamHintKey=key;
      const name=id=>contents.grid.slots.find(s=>s.id===id)?.name??id;
      if(teamOrder){
        const first=teamOrder.groups.map(g=>g.items.find(i=>i.index===1)?.id??g.items[g.focus]?.id);
        if(teamLoading?.snapshot().phase==="failed")text="资源失败，未入场";
        else if(first.every(Boolean)){
          const possible=team.mayFirstFight(...first,teamPlan.mapId,teamPlan.assists);
          text="首发 "+first.map(name).join(" / ")+"："+(possible?"可尝试开战（仍需核验原签媒体）":"仅预载，此首发组合未接入");
        }else text="请先选择双方首发；角色预载并不代表能开战";
      }else if(tile){
        if(stage==="fighter"){
          const roster=contents.grid.slots.filter(t=>t.id&&!t.random).map(t=>t.id),choices=board.seats[0].teamPicks?.map(p=>p.id)??[];
          const possible=seatIndex===0?roster.some(id=>team.mayFirstFight(tile.id,id,"xianshi",["kon","garra"])):
            choices.some(id=>team.mayFirstFight(id,tile.id,"xianshi",["kon","garra"]));
          text=tile.name+"："+(tile.random?"随机原目录，实战取决于首发":possible?"候选首发（组合受限，待核验）":"仅预载/浏览，该席首发未接入");
        }
        else if(stage==="assist")text=tile.name+"："+(tile.random?"随机原目录":tile.id===(seatIndex===0?"kon":"garra")?"当前实战可用援助":"仅浏览，实战未接入");
        else if(mapStage)text=tile.name+"："+(tile.random?"随机原目录，首发需现世":tile.id==="xianshi"?"当前可尝试实战地图":"仅预载，首发未接入");
      }
    }
    else if(stage==="loading")text=loadingState?.phase==="failed"?"加载失败，未进入练习。":"正在验证练习资源…";
    else if(tile){
      const available=admitChoice({seat:seatIndex+1,id:tile.id});
      const use=stage==="fighter"?(seatIndex===0?"可完整操控":"可作练习对手"):mapStage?"可选地图":"可选援助";
      text=tile.random?"随机：仅当前阵容支持的抽选结果可确认。":
        tile.name+"："+(available?use:"仅浏览，此位置不可选");
    }
    if(practiceFocus.textContent!==text)practiceFocus.textContent=text;
  }
  function paintBoard() {
    const extra=currentAssist();
    const elapsed=performance.now()-board.entered;
    if(teamLoading){
      const snapshot=teamLoading.snapshot();
      paint=team.draw(snapshot,teamLoadingFrame,teamOrder);
      canvas.dataset.selectorPhase=snapshot.phase;
      canvas.dataset.selectorStage="team-loading";
      canvas.dataset.selectorInputReady=String(inputReady());
      syncMapConfirmButton();syncPracticeGuide();
      return;
    }
    paint=stage==="loading"?loadPaint(loadingState):stage==="map"?map.draw(ctx,{selectionChrome:chrome,chrome:map.chrome,contents:map.contents,snapshot:board,elapsed}):
      (extra?.draw??drawStockCharacterSelect)(ctx,{chrome,contents:extra?.contents??contents,snapshot:board,elapsed});
    if(transfer?.overlay.attached)loading.paintTransition(transfer.overlay);
    if(rematchTransfer?.overlay.attached)loading.paintTransition(rematchTransfer.overlay);
    if(trainingTransfer?.overlay.attached)loading.paintTransition(trainingTransfer.overlay);
    rememberTransfer();
    canvas.dataset.selectorPhase=loadingState?.phase??board.phase;
    canvas.dataset.selectorStage=stage;
    canvas.dataset.selectorInputReady=String(inputReady());
    syncMapConfirmButton();syncPracticeGuide();
  }
  function restoreMapAfterLoadingFailure(){
    if(!mapBeforeConfirm)return;
    board=mapBeforeConfirm;transfer=transferBeforeConfirm;
    mapBeforeConfirm=null;transferBeforeConfirm=null;mapLoadFailed=true;mapConfirmAt=null;
    transferSignature="";input.reset();
  }
  function apply(now,animation=false,pointer) {
    if(teamLoading){
      if(animation)teamLoadingFrame=teamLoadingFrame%30+1;
      teamLoading.tick(now);
      const snapshot=teamLoading.snapshot();
      if(snapshot.phase!==teamLoadingPhase){teamLoadingPhase=snapshot.phase;team.onLoading?.(snapshot,teamOrder);}
      if(teamOrder){
        const keys=input.sample()[0];
        teamOrder=team.updateOrder(teamOrder,{now,animation,inputs:{...keys,confirm:keys.attack},pointer,loading:snapshot});
        if(teamOrder.events.length){
          teamOrderEvents=[...teamOrderEvents,...teamOrder.events].slice(-128);
          for(const event of teamOrder.events)if(event.soundId)audio.playDetachedCue(event.soundId);
          team.onOrder?.(teamOrder,snapshot);
        }
        if(teamOrder.readyAt!==null&&!teamClaimAttempted){
          teamClaimAttempted=true;
          teamResources=teamLoading.takeReady(teamOrder);
          if(teamResources)team.onMediaReady?.(teamResources.receipt);
          else team.onMediaRejected?.();
        }
        if(teamResources&&!teamBattleAttempted){
          const opened=team.startBattle?.(teamResources,{drawLoading:()=>team.draw(teamLoading.snapshot(),teamLoadingFrame,teamOrder),onBuilt(){
            listeners.abort();input.teardown();loop.pause();audio.destroy();
          }});
          // The same owned cache can wait for asynchronously signed intro /
          // battle media; do not consume or reissue its readiness receipt.
          if(opened!==null){teamBattleAttempted=true;teamBattleSession=opened||null;}
          if(teamBattleSession){teamResources=null;return;}
        }
      }
      return;
    }
    if(teamPlan)return;
    if(stage==="loading"&&trainingTransfer&&animation){
      const next=training.script.advanceStockTrainingBattleTransfer(trainingTransfer,{uiAnimation:true});
      trainingTransfer=next.state;
      const buildRequest=next.events.find(e=>e.type==="build-training");
      if(buildRequest&&trainingResources){
        const ok=training.open({canvas,ctx,resources:trainingResources,loadingReceipts:trainingReceipts,
          transfer:trainingTransfer,buildRequest,paintTransition:loading.paintTransition,onBuilt(){
            listeners.abort();input.teardown();loop.pause();executor.dispose();loading.audio.destroy();
          }});
        if(ok){trainingResources=null;return;}
        trainingResources.dispose();trainingResources=null;
      }
    }
    if(stage==="loading"&&rematchTransfer&&animation){
      const next=rematch.script.advanceStockLoadingToBattleTransition(rematchTransfer,{stageCallback:true,stageFps:30});
      rematchTransfer=next.state;rememberRematch();
      const build=next.events.find(e=>e.type==="build-game");
      if(build){
        const resources=mode===20?arcadeResources:executor.takeReady(loadingState);
        if(resources){
          const success=rematch.open({resources,loadingReceipts:rematchReceipts,transfer:rematchTransfer,buildRequest:build,onBuilt(){
            listeners.abort();input.teardown();loop.pause();executor.dispose();loading.audio.destroy();
          }});
          if(success){if(mode===20)arcadeResources=null;return;}
          resources.dispose();if(mode===20){arcadeResources=null;onArcadeLoading?.(null);}
        }
      }
    }
    if(stage==="loading"&&animation)loadingFrame=loadingFrame%30+1;
    if(transfer&&animation){
      const step=loading.transfer.advanceStockSelectionLoadingTransfer(transfer,{uiAnimation:true});
      transfer=step.state;rememberTransfer();
      const choice=step.events.find(e=>e.type==="load-game")?.choice;
      if(choice){
        let next,verified=false;
        try{
          next=loading.state.createStockInitialLoading({...choice,fighterModel:loading.catalog.fighterModel,mapModel:loading.catalog.mapModel},
            {now,barScale:1,panelY:0,mode});
          verified=loadPaint(next)?.verified===true;
        }catch(error){if(mode!==20&&!mapBeforeConfirm)throw error;}
        if(verified){
          stage="loading";loadingState=next;touch=null;mouseSlot=-1;mapBeforeConfirm=null;transferBeforeConfirm=null;
          input.teardown();
          if(loading.resources)executor=loading.resources.create({loadFighterPacks:job=>loading.resources.load({...job,
            ...(mode===40&&choice.mapId==="xianshi"&&choice.fighters?.[0]==="ichigo"&&choice.fighters?.[1]==="naruto"&&choice.assists?.[0]==="kon"&&choice.assists?.[1]==="garra"&&job.id==="naruto"&&job.seat===2?{trainingNarutoThrow1:true}:{})}),
            loadKonPacks:loading.resources.loadKon,loadSaiPacks:loading.resources.loadSai,loadTentenPacks:loading.resources.loadTenten,loadShikamaruPacks:loading.resources.loadShikamaru,loadSuigetsuPacks:loading.resources.loadSuigetsu,loadItachiPacks:loading.resources.loadItachi,loadTsunatePacks:loading.resources.loadTsunate,loadObitoPacks:loading.resources.loadObito,loadOrihimePacks:loading.resources.loadOrihime,loadUryuuPacks:loading.resources.loadUryuu,loadYachiruPacks:loading.resources.loadYachiru,loadKenpachiPacks:loading.resources.loadKenpachi,loadByakuyaPacks:loading.resources.loadByakuya,loadWhite2Packs:loading.resources.loadWhite2,loadMinatoPacks:loading.resources.loadMinato,loadShishioPacks:loading.resources.loadShishio,loadMadaraPacks:loading.resources.loadMadara,loadNemuPacks:loading.resources.loadNemu,loadTsuchikagePacks:loading.resources.loadTsuchikage,loadKimimaroPacks:loading.resources.loadKimimaro,loadJiraiyaPacks:loading.resources.loadJiraiya,loadSoifonPacks:loading.resources.loadSoifon,loadRangikuPacks:loading.resources.loadRangiku,loadYamamotoPacks:loading.resources.loadYamamoto,loadPadipataPacks:loading.resources.loadPadipata,loadTemariPacks:loading.resources.loadTemari,loadYoruichiPacks:loading.resources.loadYoruichi,loadHalibelPacks:loading.resources.loadHalibel,loadHinataPacks:loading.resources.loadHinata,loadInoPacks:loading.resources.loadIno,loadStakePacks:loading.resources.loadStake,loadYinPacks:loading.resources.loadYin,loadGrimmjowPacks:loading.resources.loadGrimmjow,loadArcadeShikamaruPacks:loading.resources.loadArcadeShikamaru,loadArcadeSuigetsuPacks:loading.resources.loadArcadeSuigetsu,loadArcadeItachiPacks:loading.resources.loadArcadeItachi,loadArcadeTsunatePacks:loading.resources.loadArcadeTsunate,loadArcadeObitoPacks:loading.resources.loadArcadeObito,loadArcadeOrihimePacks:loading.resources.loadArcadeOrihime,
            loadGarraPacks:loading.resources.loadGarra,
            loadMapPack:loading.resources.loadMap,
            loadBgmTrack:loading.resources.loadBgm,mode,mission:choice.mission,
            ...(mode===20&&(isContinuedStockOppositeSecondStage(choice.mission)||isContinuedStockOppositeThirdStage(choice.mission))?{oppositeCatalog:loading.catalog}:{}),
            onCallback:callback=>advanceLoading(performance.now(),callback),
            onBoundary:boundary=>{resourceBoundary=boundary;if(mode===20)onArcadeLoading?.(null);},
          });
          loading.audio.handoffFrom(audio);
          audio.destroy({preserveCues:true});
          transfer=loading.transfer.completeStockSelectionLoadingBuild(transfer).state;
          canvas.setAttribute("aria-label","BVN 3.3 原版加载画面");
          rememberTransfer();
        }else if(mode===20)onArcadeLoading?.(null);else restoreMapAfterLoadingFailure();
      }
    }
    if(stage==="loading"){
      advanceLoading(now);
      return;
    }
    if(board.phase==="arcade-pending")return;
    const inputs=animation?input.sample().map(x=>({...x,confirm:x.attack})):[];
    const update=stage==="map"?map.update:(currentAssist()?.update??updateStockCharacterSelect);
    const previous=board;
    board=update(board,{now,animation,pointer,inputs,admitChoice});
    if(board.events.length){
      sourceEvents=[...sourceEvents,...board.events].slice(-64);
      for(const e of board.events){
        if(e.soundId)audio.play(e.soundId);
        if(e.type==="selection-boundary")onUnsupportedSelection?.({...e,stage,fighters:fighterChoices,assists:assistChoices});
      }
      const proceed=stage==="fighter"&&assist&&board.events.find(e=>e.type==="init-assist");
      if(proceed){
        fighterChoices=proceed.fighters;
        board=assist.create(assist.contents.grid,{now,fighters:fighterChoices,mode,enableStockRandom,latches:board.seats.map(s=>s.latch)});
        stage="assist";
        touch=null;mouseSlot=-1;
        canvas.setAttribute("aria-label",mode===20?"BVN 3.3 闯关援助选择":"BVN 3.3 原版双人援助选择");
      }
      const mission=mode===20&&stage==="assist"&&board.events.find(e=>e.type==="init-arcade");
      if(mission){
        const slot=contents.grid.slots.find(s=>s.id===mission.fighters[0]&&!s.random);
        const run=onArcadeChoice?.({p1:slot.id,comicType:slot.comicType,assist:mission.assists[0]});
        if(run&&transfer){
          transfer=loading.transfer.beginStockArcadeLoadingTransfer(transfer,run).state;
          if(transfer.phase==="to-loading"){
            fighterChoices=transfer.choice.fighters;assistChoices=transfer.choice.assists;rememberTransfer();
          }
        }
      }
      const next=stage==="assist"&&map&&board.events.find(e=>e.type==="init-map");
      if(next){
        assistChoices=next.assists;
        board=map.create(map.contents.maps,{now,fighters:next.fighters,assists:next.assists,mode,initialMapId,latches:board.seats.map(s=>s.latch)});
        stage="map"; touch=null;mouseSlot=-1;
        canvas.setAttribute("aria-label","BVN 3.3 原版地图选择");
      }
      const cue=stage==="map"&&mode===12&&team&&board.events.find(e=>e.type==="map-confirm");
      if(cue){
        teamPlan=team.plan(cue);
        if(teamPlan){
          team.onPlan(teamPlan);
          if(team.startLoading){
            teamLoading=team.startLoading(teamPlan,{now,audio});
            const keys=inputs[0]??{};
            teamOrder=team.createOrder(teamPlan,{now,inputs:keys});
            team.onOrder?.(teamOrder,teamLoading.snapshot());
            canvas.setAttribute("aria-label","BVN 3.3 原版小队加载画面");
          }
        }
        else{board=previous;team.onRejected?.();}
      }
      const confirm=stage==="map"&&transfer&&board.events.find(e=>e.type==="map-confirm");
      if(confirm){
        if(mapConfirmLabel){mapBeforeConfirm=previous;transferBeforeConfirm=transfer;mapLoadFailed=false;mapConfirmAt=null;}
        if(loading.admitChoice&&!loading.admitChoice(confirm)){
          resourceBoundary=Object.freeze({type:"loading-resource-boundary",reason:"selection-not-in-verified-training-fixture"});
          restoreMapAfterLoadingFailure();
        }else{
          transfer=loading.transfer.beginStockSelectionLoadingTransfer(transfer,confirm).state;
          if(transfer.phase==="map")restoreMapAfterLoadingFailure();
          else{resourceBoundary=null;rememberTransfer();}
        }
      }
    }
  }
  function slotOf(event){
    const r=canvas.getBoundingClientRect();
    const x=(event.clientX-r.left)*800/r.width,y=(event.clientY-r.top)*600/r.height;
    if(teamLoading){
      return paint?.panels?.findIndex(row=>row.role==="fighter"&&x>=row.x&&x<row.x+253&&y>=row.y&&y<row.y+70)??-1;
    }
    if(stage==="loading")return -1;
    if(stage==="map")return map.hitTest(paint,x,y)??-1;
    return board.grid.slots.findIndex(s=>s.id&&x>=s.x&&x<s.x+50&&y>=s.y&&y<s.y+50);
  }
  function pointer(kind,slot){
    if(!inputReady()||slot===-1)return;
    if(teamLoading){
      const row=paint?.panels?.[slot];
      if(row)apply(performance.now(),false,{kind,seat:row.seat,id:row.id});
    }else apply(performance.now(),false,stage==="map"?{kind,target:slot}:{kind,slot});
    paintBoard();
  }
  canvas.addEventListener("pointermove",e=>{
    if(!e.isTrusted||e.pointerType==="touch"||!inputReady())return;
    const slot=slotOf(e);
    if(slot!==mouseSlot){mouseSlot=slot;pointer("mouse",slot);}
  },{signal});
  canvas.addEventListener("pointerleave",()=>{mouseSlot=-1;},{signal});
  canvas.addEventListener("click",e=>{
    if(e.isTrusted&&e.pointerType!=="touch"&&e.sourceCapabilities?.firesTouchEvents!==true&&e.detail>0){
      const slot=slotOf(e);
      if(inputReady()&&slot!==-1)onTrustedSelect?.();
      pointer("click",slot);
    }
  },{signal});
  canvas.addEventListener("pointerdown",e=>{
    if(!e.isTrusted||e.pointerType!=="touch"||!inputReady()||touch)return;
    const slot=slotOf(e);
    if(slot!==-1)touch={id:e.pointerId,slot};
  },{signal});
  canvas.addEventListener("pointerup",e=>{
    if(!e.isTrusted||e.pointerId!==touch?.id)return;
    const initial=touch.slot;touch=null;
    if(initial===slotOf(e)){if(inputReady())onTrustedSelect?.();pointer("touch",initial);}
  },{signal});
  if(team)window.addEventListener("keydown",e=>{if(e.isTrusted&&e.code==="Escape"&&!e.repeat){team.returnToTitle();}},{signal});
  if(onTrustedSelect)window.addEventListener("keydown",e=>{
    if(e.isTrusted&&!e.repeat&&inputReady()&&input.matches(e,["attack","left","right"]))
      onTrustedSelect();
  },{signal});
  canvas.addEventListener("pointercancel",()=>{touch=null;},{signal});
  const resetSelectionInput=()=>{touch=null;mouseSlot=-1;input.reset();};
  window.addEventListener("orientationchange",resetSelectionInput,{signal});
  window.addEventListener("blur",resetSelectionInput,{signal});
  const loop=createNativeLoop({onWorldStep(w){apply(performance.now(),w.animation);},onPaint:paintBoard,onResetInput:input.reset});
  function visibility(){
    touch=null;mouseSlot=-1;
    if(document.hidden)loop.pause();else loop.resume();
  }
  try{
    ctx.clearRect(0,0,800,600);
    paintBoard();
    if(paint!==true)throw new Error("The original selection board could not be painted");
  }catch(error){
    listeners.abort();input.teardown();loop.pause();
    delete canvas.dataset.selectorStage;delete canvas.dataset.selectorPhase;delete canvas.dataset.selectorInputReady;
    throw error;
  }
  canvas.setAttribute("aria-label",mode===12?"BVN 3.3 小队对电脑选队":mode===20?"BVN 3.3 闯关选人":"BVN 3.3 原版双人选人");
  delete canvas.dataset.originalMap;
  const generation=publishStockEvidenceGeneration(window,"bvnCharacterSelectEvidence",()=>Object.freeze({
    ...([12,40].includes(mode)?{generation}:{}),verified:true,mode,stage:teamLoading?"team-loading":stage,phase:teamLoading?.snapshot().phase??loadingState?.phase??board.phase,inputReady:inputReady(),
    ...(stage==="map"||stage==="loading"?{mapId:loadingState?.mapId??board.mapId,mapIndex:board.index,selectedMap:board.selected,
      fighters:fighterChoices,assists:assistChoices,...(stage==="map"?{mapPaint:paint,...(teamPlan?{teamPlan,...(teamLoading?{teamLoading:teamLoading.snapshot(),teamOrder,...(teamOrder?{teamOrderEvents:Object.freeze([...teamOrderEvents])}:{}),...(teamResources?{teamReadyReceipt:teamResources.receipt}:{})}:{})}:{})}:{loading:Object.freeze({
        verified:paint?.verified===true,mode:loadingState.mode,phase:loadingState.phase,jobsDispatched:executor?.snapshot().dispatched??0,completed:loadingState.completed,
        total:loadingState.total,activeJob:loadingState.activeJob,message:loadingState.message,paint,boundary:resourceBoundary,
        panelY:loadingState.panelY,panelProgress:loadingState.panelProgress,
      })})}:
      {focus:Object.freeze(board.seats.map(p=>p.slot)),
       seats:Object.freeze(board.seats.map(p=>Object.freeze({slot:p.slot,frame:p.confirmFrame,id:p.lockedId,hidden:p.hidden,...(p.teamPicks?{teamPicks:Object.freeze(p.teamPicks.map(x=>x.id))}:{}),...(p.randomPick?{random:Object.freeze({candidate:board.grid.slots[p.randomPick.slot]?.id??null,slot:p.randomPick.slot,pool:p.randomPick.pool.length,draws:p.randomPick.draws})}:{})}))),
       roster:stage==="fighter"?Object.freeze({slots:70,characters:48,random:3,empty:19}):
         Object.freeze({slots:60,assists:34,random:3,empty:23}),selected:board.selected,fighterChoices}),
    ...(mode===40&&resourceBoundary&&stage==="map"?{trainingBoundary:resourceBoundary}:{}),
    ...((mode===20||mode===40)&&executor?{qualifiedLoading:Object.freeze({
      bgmTracksDispatched:executor.snapshot().bgmTracksDispatched,receipts:executor.snapshot().receipts,
    })}:{}),
    ...(transfer?{transfer:Object.freeze({phase:transfer.phase,direction:transfer.overlay.direction,
      frame:transfer.overlay.frame,attached:transfer.overlay.attached,rows:Object.freeze([...transferRows])})}:{}),
    ...(rematchTransfer?{rematch:Object.freeze({phase:rematchTransfer.phase,rows:Object.freeze([...rematchRows])})}:{}),
    events:Object.freeze([...sourceEvents]),paint,
  }));
  onBuiltBeforeAudio?.();
  audio.start();
  document.addEventListener("visibilitychange",visibility,{signal});
  visibility();
  return Object.freeze({dispose(){listeners.abort();input.teardown();loop.pause();executor?.dispose();arcadeResources?.dispose();trainingResources?.dispose();teamBattleSession?.dispose();teamResources?.dispose();teamLoading?.dispose();audio.destroy();loading?.audio.destroy();}});
}
