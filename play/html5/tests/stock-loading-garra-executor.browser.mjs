// Native Garra queue resources and safe map edge, not a combat start.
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
    const [exec,loading,catalog,fighters,kon,garra]=await Promise.all([
      import("./stock-loading-fighter-executor.mjs"),import("./stock-initial-loading-state.mjs"),
      import("./original-loading-catalog.mjs"),import("./original-mode21-fighter-resources.mjs"),
      import("./original-mode21-kon-resources.mjs"),import("./original-mode21-garra-resources.mjs"),
    ]);
    const model=await catalog.loadOriginalLoadingCatalog();
    if(!catalog.isVerifiedOriginalLoadingCatalog(model))throw new Error("Original catalog unavailable");
    const callbacks=[],boundary=[];
    let state=loading.createStockInitialLoading({fighters:["ichigo","naruto"],assists:["kon",mode==="wrong-assist"?"kon":"garra"],
      mapId:"xianshi",fighterModel:model.fighterModel,mapModel:model.mapModel});
    let now=1000;
    const {promise:ended,resolve:end,reject:fail}=Promise.withResolvers();
    const runtime=exec.createStockLoadingFighterExecutor({loadFighterPacks:fighters.loadOriginalMode21FighterPacks,
      loadKonPacks:kon.loadOriginalMode21KonPacks,
      loadGarraPacks:mode==="disabled"?undefined:async context=>{
        const packs=await garra.loadOriginalMode21GarraPacks(context);
        if(!packs||mode!=="forged")return packs;
        // Same fields are insufficient; discard the true conditional sound
        // and test a metadata clone in an otherwise real decoded bundle.
        const clone=Object.freeze({...packs.hitAudio});
        packs.hitAudio.dispose();
        return {...packs,hitAudio:clone};
      },
      onCallback(cb){
        state=loading.updateStockInitialLoading(state,{now:++now,callback:cb});
        callbacks.push([cb.type,cb.job.id,cb.value??cb.error??cb.receipt?.scope??null,
          cb.receipt?exec.isVerifiedStockGarraLoadingReceipt(cb.receipt):null]);
        if(cb.type==="fail")return end();
        for(const event of state.events)if(event.type==="load-job"&&!runtime.dispatch(event))fail(Error("load-job rejected"));
      },
      onBoundary(e){boundary.push([e.job.id,e.job.kind,e.reason]);end();},
    });
    const timeout=setTimeout(()=>fail(Error("Garra executor did not terminate")),15_000);
    try{
      state=loading.updateStockInitialLoading(state,{now});
      if(!runtime.dispatch(state.events[0]))throw new Error("First job rejected");
      await ended;
      const {dispatched,fighterDispatched,assistDispatched}=runtime.snapshot();
      return {callbacks,boundary,completed:state.completed,total:state.total,phase:state.phase,
        active:state.activeJob?.id??null,dispatched,fighterDispatched,assistDispatched};
    }finally{
      clearTimeout(timeout);runtime.dispose();
    }
  },mode);

  const earlier=[
    ["progress","ichigo",1,null],["complete","ichigo","stock-native-actor-resources",false],
    ["progress","naruto",1,null],["complete","naruto","stock-native-actor-resources",false],
    ["progress","kon",1,null],["complete","kon","stock-kon-assist-resources",false],
  ];
  assert.deepEqual(await run("disabled"),{callbacks:earlier,boundary:[["garra","assist","assist-not-ported"]],
    completed:3,total:6,phase:"loading",active:"garra",dispatched:3,fighterDispatched:2,assistDispatched:1});
  assert.deepEqual(await run("wrong-assist"),{callbacks:earlier,boundary:[["kon","assist","assist-not-ported"]],
    completed:3,total:6,phase:"loading",active:"kon",dispatched:3,fighterDispatched:2,assistDispatched:1});
  assert.deepEqual(await run("garra"),{callbacks:[...earlier,["progress","garra",1,null],["complete","garra","stock-garra-assist-resources",true]],
    boundary:[["xianshi","map","map-not-ported"]],completed:4,total:6,phase:"loading",active:"xianshi",dispatched:4,
    fighterDispatched:2,assistDispatched:2});
  assert.deepEqual(await run("forged"),{callbacks:[...earlier,["fail","garra","garra-packs-unverified",null]],
    boundary:[],completed:3,total:6,phase:"failed",active:null,dispatched:4,fighterDispatched:2,assistDispatched:2});
  console.log("Garra loading executor: 4/4 real Chromium decode/queue cases; Xianshi remains unsupported in this queue.");
}finally{await browser.close();}
