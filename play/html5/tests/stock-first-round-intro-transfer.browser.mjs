// Browser checks actual signed loading receipts can authorize the pure second
// #5 transfer. It does not assert a stage built or a rematch playable.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.protocol,"http:");
assert.equal(url.hostname,"127.0.0.1");
assert.equal(url.pathname,"/html5/");
assert(!url.username&&!url.password);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
try{
  const page=await browser.newPage();
  await page.goto(new URL("core/stock-first-round-intro.mjs",url).href);
  const result=await page.evaluate(async()=>{
    const [executor,loading,catalog,fighters,kon,garra,maps,sound,intro]=await Promise.all([
      import("./stock-loading-fighter-executor.mjs"),import("./stock-initial-loading-state.mjs"),
      import("./original-loading-catalog.mjs"),import("./original-mode21-fighter-resources.mjs"),
      import("./original-mode21-kon-resources.mjs"),import("./original-mode21-garra-resources.mjs"),
      import("./original-mode21-xianshi-resources.mjs"),import("./original-stock-fight-bgm.mjs"),
      import("./stock-first-round-intro.mjs"),
    ]);
    const model=await catalog.loadOriginalLoadingCatalog();
    if(!catalog.isVerifiedOriginalLoadingCatalog(model))throw new Error("Original catalog unavailable");
    let state=loading.createStockInitialLoading({fighters:["ichigo","naruto"],assists:["kon","garra"],
      mapId:"xianshi",fighterModel:model.fighterModel,mapModel:model.mapModel});
    let now=1000;
    const {promise:ended,resolve:end,reject:fail}=Promise.withResolvers();
    const runtime=executor.createStockLoadingFighterExecutor({loadFighterPacks:fighters.loadOriginalMode21FighterPacks,
      loadKonPacks:kon.loadOriginalMode21KonPacks,loadGarraPacks:garra.loadOriginalMode21GarraPacks,
      loadMapPack:maps.loadOriginalMode21XianshiPack,loadBgmTrack:sound.loadOriginalFightBgmTrack,
      onCallback(cb){
        state=loading.updateStockInitialLoading(state,{now:++now,callback:cb});
        if(cb.type==="fail")return fail(Error(cb.error));
        for(const event of state.events)if(event.type==="load-job"&&!runtime.dispatch(event))fail(Error("load-job rejected"));
        if(cb.late)end();
      },
      onBoundary(e){fail(Error(e.reason));},
    });
    const timeout=setTimeout(()=>fail(Error("Original loading incomplete")),15_000);
    try{
      state=loading.updateStockInitialLoading(state,{now});
      if(!runtime.dispatch(state.events[0]))throw new Error("Initial actor job rejected");
      await ended;
      state=loading.updateStockInitialLoading(state,{now:state.panelStarted+3000});
      const loadingGate=intro.createStockLoadingToBattle({loadingState:state,receipts:runtime.snapshot().receipts});
      let transfer=loadingGate.state;
      const stale30=intro.advanceStockLoadingToBattleTransition(transfer,{stageCallback:true,stageFps:60}).state===transfer;
      const incoming=[transfer.overlay.frame];
      let events=[];
      for(let i=0;i<17;i++){
        const result=intro.advanceStockLoadingToBattleTransition(transfer,{stageCallback:true,stageFps:30});
        transfer=result.state;events=result.events;
        if(i<16)incoming.push(transfer.overlay.frame);
      }
      const build=events[0];
      const noUnconfirmedScene=intro.completeStockLoadingToBattleBuild(transfer,build).state===transfer;
      const noForgedBuild=intro.completeStockLoadingToBattleBuild(transfer,{...build},{gameBuilt:true}).state===transfer;
      // Isolated source-logic test of ack handling: this does not build or
      // certify a GameState. Full host must supply its real successful build.
      const built=intro.completeStockLoadingToBattleBuild(transfer,build,{gameBuilt:true});
      transfer=built.state;
      const stale60=intro.advanceStockLoadingToBattleTransition(transfer,{stageCallback:true,stageFps:30}).state===transfer;
      const outgoing=[transfer.overlay.frame],currentFps=transfer.stageFps,latchedFps=transfer.overlay.fps;
      for(let i=0;i<17;i++){
        const result=intro.advanceStockLoadingToBattleTransition(transfer,{stageCallback:true,stageFps:60});
        transfer=result.state;events=result.events;
        if(i<16)outgoing.push(transfer.overlay.frame);
      }
      return {incoming,outgoing,stale30,stale60,build,noUnconfirmedScene,noForgedBuild,currentFps,latchedFps,
        buildCommands:built.events.map(e=>e.type),complete:events.map(e=>e.type),phase:transfer.phase,attached:transfer.overlay.attached};
    }finally{clearTimeout(timeout);runtime.dispose();}
  });
  assert.deepEqual(result.incoming,Array.from({length:17},(_,i)=>i+10));
  assert.deepEqual(result.outgoing,Array.from({length:17},(_,i)=>i+45));
  assert.deepEqual([result.stale30,result.stale60,result.noUnconfirmedScene,result.noForgedBuild],[true,true,true,true]);
  assert.deepEqual(result.build,{type:"build-game",symbolId:5,sourceFrame:26,mode:21,mapId:"xianshi"});
  assert.deepEqual([result.currentFps,result.latchedFps,result.phase,result.attached],[60,30,"intro",false]);
  assert.deepEqual(result.buildCommands,["battle-bgm-request","camera-update-now","intro-controller-start"]);
  assert.deepEqual(result.complete,["intro-transition-complete","detach-battle-transition"]);
  console.log("Real signed loading receipts authorized the pure second #5 handoff; no runtime battle built.");
}finally{await browser.close();}
