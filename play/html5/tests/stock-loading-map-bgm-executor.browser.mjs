// Proves map/BGM queue callbacks against real native Chromium decoding.
// It intentionally does not open the battle or play tracks on decode.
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
  await page.goto(new URL("core/stock-loading-fighter-executor.mjs",url).href);
  const run=mode=>page.evaluate(async mode=>{
    const [exec,loading,catalog,fighters,kon,garra,maps,sound]=await Promise.all([
      import("./stock-loading-fighter-executor.mjs"),import("./stock-initial-loading-state.mjs"),
      import("./original-loading-catalog.mjs"),import("./original-mode21-fighter-resources.mjs"),
      import("./original-mode21-kon-resources.mjs"),import("./original-mode21-garra-resources.mjs"),
      import("./original-mode21-xianshi-resources.mjs"),import("./original-stock-fight-bgm.mjs"),
    ]);
    const model=await catalog.loadOriginalLoadingCatalog();
    if(!catalog.isVerifiedOriginalLoadingCatalog(model))throw new Error("Original catalog unavailable");
    const callbacks=[],boundary=[],musicTape=[],ownedMusic=[];
    const resourceMode=mode==="training"?40:21;
    let now=1000,ownedMap=null,panelReady=false;
    let state=loading.createStockInitialLoading({fighters:["ichigo","naruto"],assists:["kon","garra"],
      mapId:mode==="other-map"?"liuhunjie":"xianshi",fighterModel:model.fighterModel,mapModel:model.mapModel},{mode:resourceMode});
    const {promise:ended,resolve:end,reject:fail}=Promise.withResolvers();
    const runtime=exec.createStockLoadingFighterExecutor({mode:resourceMode,loadFighterPacks:fighters.loadOriginalMode21FighterPacks,
      loadKonPacks:kon.loadOriginalMode21KonPacks,loadGarraPacks:garra.loadOriginalMode21GarraPacks,
      loadMapPack:async args=>{
        ownedMap=await maps.loadOriginalMode21XianshiPack(args);
        return ownedMap;
      },
      loadBgmTrack:mode==="map-only"?undefined:async track=>{
        musicTape.push(["request",track.id]);
        const pack=await sound.loadOriginalFightBgmTrack(track);
        ownedMusic.push(pack);
        return pack;
      },
      onCallback(cb){
        const bgm=cb.job.kind==="fight-bgm";
        if(bgm)musicTape.push([cb.type,cb.track?.id??null,cb.late??null,cb.error??null]);
        callbacks.push([cb.type,cb.job.kind,cb.job.id,cb.value??cb.error??cb.receipt?.scope??null]);
        state=loading.updateStockInitialLoading(state,{now:++now,callback:cb});
        if(cb.type==="fail")return end();
        for(const event of state.events){
          if(event.type==="load-job"&&!runtime.dispatch(event))fail(Error("load-job rejected"));
          if(event.type==="loading-panel-in")panelReady=true;
        }
        if(bgm&&cb.late){
          if(state.events.length!==0)fail(Error("late sound callback altered the original inactive loading bar"));
          else end();
        }
      },
      onBoundary(e){boundary.push([e.job.id,e.job.kind,e.reason]);end();},
    });
    const timeout=setTimeout(()=>fail(Error("Map/BGM executor did not terminate")),15_000);
    try{
      state=loading.updateStockInitialLoading(state,{now});
      if(!runtime.dispatch(state.events[0]))throw new Error("First job rejected");
      await ended;
      const phaseAtFinish=state.phase, panelStarted=state.panelStarted;
      if(panelReady){
        state=loading.updateStockInitialLoading(state,{now:panelStarted+2999});
        if(state.phase!=="hold")throw new Error("Early loading ready");
        if(resourceMode===40&&runtime.takeReady(state)!==null)throw new Error("Early Mode40 resource grant");
        state=loading.updateStockInitialLoading(state,{now:panelStarted+3000});
        if(state.phase!=="ready-boundary")throw new Error("Missing loading ready boundary");
      }
      const snapshot=runtime.snapshot();
      const report={
        callbacks:callbacks.filter(entry=>["map","fight-bgm"].includes(entry[1])),
        phaseAtFinish,phaseAfterHold:state.phase,completed:state.completed,active:state.activeJob?.kind??null,
        boundary,musicTape,dispatched:snapshot.dispatched,mapDispatched:snapshot.mapDispatched,
        bgmDispatched:snapshot.bgmDispatched,bgmTracksDispatched:snapshot.bgmTracksDispatched,
        mapReceipt:snapshot.receipts.some(exec.isVerifiedStockMapLoadingReceipt),
        bgmReceipt:snapshot.receipts.some(exec.isVerifiedStockBgmLoadingReceipt),
        mediaDecoded:[maps.isVerifiedOriginalMode21XianshiPack(ownedMap),ownedMusic.map(sound.isVerifiedOriginalFightBgmTrack)],
      };
      if(resourceMode===40&&state.phase==="ready-boundary"){
        if(runtime.takeReady({...state})!==null)throw new Error("Forged Mode40 loading owner accepted");
        const bundle=runtime.takeReady(state);
        if(!exec.isVerifiedStockBattleResources(bundle)||!exec.ownsStockBattleLoadingReceipts(bundle,snapshot.receipts)||
           bundle.mode!==40||bundle.bgm.map(track=>track.id).join(",")!=="ichigo,naruto,map"||
           runtime.takeReady(state)!==null)throw new Error("Mode40 custody transfer was not authenticated and one-shot");
        runtime.dispose();
        if(!maps.isVerifiedOriginalMode21XianshiPack(ownedMap)||!ownedMusic.every(sound.isVerifiedOriginalFightBgmTrack))
          throw new Error("Disposing executor destroyed transferred Mode40 assets");
        report.trainingCustody=true;
        bundle.dispose();
        if(exec.isVerifiedStockBattleResources(bundle))throw new Error("Retired Mode40 bundle retained its brand");
      }
      runtime.dispose();
      return {...report,mediaAfterDispose:[maps.isVerifiedOriginalMode21XianshiPack(ownedMap),ownedMusic.map(sound.isVerifiedOriginalFightBgmTrack)]};
    }finally{clearTimeout(timeout);runtime.dispose();}
  },mode);

  const only=await run("map-only");
  assert.deepEqual(only.callbacks,[["complete","map","xianshi","stock-xianshi-stage-resources"]]);
  assert.deepEqual(only.boundary,[[null,"fight-bgm","bgm-not-ported"]]);
  assert.deepEqual([only.completed,only.active,only.mapDispatched,only.bgmDispatched,only.mapReceipt,only.bgmReceipt],
    [5,"fight-bgm",1,0,true,false]);

  const other=await run("other-map");
  assert.deepEqual(other.boundary,[["liuhunjie","map","map-not-ported"]]);
  assert.deepEqual([other.completed,other.active,other.mapDispatched,other.bgmDispatched],[4,"map",0,0]);

  const all=await run("all");
  assert.deepEqual(all.musicTape,[
    ["request","ichigo"],["request","naruto"],["progress","ichigo",false,null],
    ["request","map"],["progress","naruto",false,null],["complete",null,null,null],["progress","map",true,null],
  ]);
  assert.deepEqual([all.completed,all.active,all.dispatched,all.mapDispatched,all.bgmDispatched,all.bgmTracksDispatched,
    all.phaseAtFinish,all.phaseAfterHold,all.mapReceipt,all.bgmReceipt],
    [6,null,6,1,1,3,"panel-in","ready-boundary",true,true]);
  assert.deepEqual(all.mediaDecoded,[true,[true,true,true]]);
  assert.deepEqual(all.mediaAfterDispose,[false,[false,false,false]]);

  const training=await run("training");
  assert.deepEqual(training.musicTape,all.musicTape);
  assert.deepEqual([training.completed,training.dispatched,training.phaseAfterHold,training.trainingCustody],
    [6,6,"ready-boundary",true]);
  assert.deepEqual(training.mediaDecoded,[true,[true,true,true]]);
  assert.deepEqual(training.mediaAfterDispose,[false,[false,false,false]]);

  const corrupt=new URL("original-assets/fight-bgm/minren.mp3",url).href;
  await page.route(corrupt,route=>route.fulfill({status:404,body:"missing source track"}));
  const blocked=await run("all");
  assert.deepEqual(blocked.musicTape,[["request","ichigo"],["request","naruto"],["progress","ichigo",false,null],
    ["fail",null,null,"bgm-track-unverified"]]);
  assert.deepEqual([blocked.completed,blocked.active,blocked.bgmDispatched,blocked.bgmTracksDispatched,
    blocked.phaseAfterHold,blocked.bgmReceipt],[5,null,1,2,"failed",false]);
  assert.deepEqual(blocked.mediaAfterDispose,[false,[false,false]]);
  console.log("Xianshi/BGM loading executor: 5/5 Chromium cases; no fight started.");
}finally{await browser.close();}
