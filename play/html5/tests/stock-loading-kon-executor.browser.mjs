// Actual private Chromium verification of the callback boundary. Drives the
// existing pure reducer and native load jobs, not battle or rematch fixtures.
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
    const [exec,loading,catalog,fighters,kon,actor,audio,effects,buff]=await Promise.all([
      import("./stock-loading-fighter-executor.mjs"),import("./stock-initial-loading-state.mjs"),
      import("./original-loading-catalog.mjs"),import("./original-mode21-fighter-resources.mjs"),
      import("./original-mode21-kon-resources.mjs"),import("./original-kon-actor.mjs"),import("./original-kon-audio.mjs"),
      import("./original-kon-effects.mjs"),import("./original-kon-owner-buff-effects.mjs"),
    ]);
    const model=await catalog.loadOriginalLoadingCatalog();
    if(!catalog.isVerifiedOriginalLoadingCatalog(model))throw new Error("Original catalog unavailable");
    const callbacks=[],boundaries=[];
    let state=loading.createStockInitialLoading({fighters:["ichigo","naruto"],assists:["kon","garra"],mapId:"xianshi",
      fighterModel:model.fighterModel,mapModel:model.mapModel});
    let now=1000, ownedKon=null, acceptLate;
    const {promise:ended,resolve:end,reject:fail}=Promise.withResolvers();
    const {promise:gate,resolve:release}=Promise.withResolvers();
    const runtime=exec.createStockLoadingFighterExecutor({loadFighterPacks:fighters.loadOriginalMode21FighterPacks,
      loadKonPacks:mode==="default"?undefined:async context=>{
        const packs=await kon.loadOriginalMode21KonPacks(context);
        ownedKon=packs;
        if(mode==="aborted"){runtime.dispose();acceptLate=true;await gate;}
        return packs&&mode==="forged"?{...packs,audio:{...packs.audio}}:packs;
      },
      onCallback(cb){
        callbacks.push([cb.type,cb.job.id,cb.value??cb.error??null,
          cb.receipt?exec.isVerifiedStockFighterLoadingReceipt(cb.receipt):null,
          cb.receipt?exec.isVerifiedStockKonLoadingReceipt(cb.receipt):null]);
        state=loading.updateStockInitialLoading(state,{now:++now,callback:cb});
        if(cb.type==="fail")return end();
        for(const event of state.events)if(event.type==="load-job"&&!runtime.dispatch(event))fail(Error("load-job rejected"));
      },
      onBoundary(boundary){boundaries.push([boundary.job.id,boundary.reason]);end();},
    });
    function brands(){
      if(!ownedKon)return [];
      return [actor.isVerifiedOriginalKonActor(ownedKon.actor),audio.isVerifiedOriginalKonAudio(ownedKon.audio),
        effects.isVerifiedOriginalKonEffects(ownedKon.effects),buff.isVerifiedOriginalKonOwnerBuffEffects(ownedKon.buff)];
    }
    try{
      state=loading.updateStockInitialLoading(state,{now});
      if(!runtime.dispatch(state.events[0]))throw new Error("Fighter first job rejected");
      if(mode==="aborted"){
        const started=performance.now();
        while(!acceptLate&&performance.now()-started<10_000)await new Promise(resolve=>setTimeout(resolve,10));
        if(!acceptLate)throw new Error("Kon did not decode before cancellation");
        release();
        const tail=performance.now();
        while(brands().some(Boolean)&&performance.now()-tail<10_000)await new Promise(resolve=>setTimeout(resolve,10));
      }else{
        const timeout=setTimeout(()=>fail(Error("Kon executor did not terminate")),15_000);
        try{await ended;}finally{clearTimeout(timeout);}
      }
      const report={callbacks,boundaries,phase:state.phase,completed:state.completed,job:state.activeJob?.id??null,total:state.total,
        dispatched:runtime.snapshot().dispatched,fighterDispatched:runtime.snapshot().fighterDispatched,
        assistDispatched:runtime.snapshot().assistDispatched,brandsBeforeDispose:brands()};
      runtime.dispose();
      return {...report,brandsAfterDispose:brands()};
    }finally{
      runtime.dispose();
      // `forged` deliberately withholds the true audio brand from the executor.
      ownedKon?.audio.dispose?.();
    }
  },mode);
  const fighters=[
    ["progress","ichigo",1,null,null],["complete","ichigo",null,true,false],
    ["progress","naruto",1,null,null],["complete","naruto",null,true,false],
  ];
  assert.deepEqual(await run("default"),{callbacks:fighters,boundaries:[["kon","assist-not-ported"]],
    phase:"loading",completed:2,job:"kon",total:6,dispatched:2,fighterDispatched:2,assistDispatched:0,
    brandsBeforeDispose:[],brandsAfterDispose:[]});
  assert.deepEqual(await run("kon"),{callbacks:[...fighters,["progress","kon",1,null,null],["complete","kon",null,false,true]],
    boundaries:[["garra","assist-not-ported"]],phase:"loading",completed:3,job:"garra",total:6,dispatched:3,
    fighterDispatched:2,assistDispatched:1,brandsBeforeDispose:[true,true,true,true],brandsAfterDispose:[false,false,false,false]});
  assert.deepEqual(await run("forged"),{callbacks:[...fighters,["fail","kon","kon-packs-unverified",null,null]],
    boundaries:[],phase:"failed",completed:2,job:null,total:6,dispatched:3,fighterDispatched:2,assistDispatched:1,
    brandsBeforeDispose:[false,true,false,false],brandsAfterDispose:[false,true,false,false]});
  assert.deepEqual(await run("aborted"),{callbacks:fighters,boundaries:[],phase:"loading",completed:2,job:"kon",total:6,
    dispatched:3,fighterDispatched:2,assistDispatched:1,brandsBeforeDispose:[false,false,false,false],
    brandsAfterDispose:[false,false,false,false]});
  console.log("Kon loading executor: 4/4 actual Chromium decode/lifecycle cases; Garra remains unsupported.");
}finally{await browser.close();}
