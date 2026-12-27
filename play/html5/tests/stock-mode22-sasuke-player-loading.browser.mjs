import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/stock-loading-fighter-executor.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const [E,L,C,F,K,G,M,B,S]=await Promise.all(["stock-loading-fighter-executor","stock-initial-loading-state","original-loading-catalog","original-mode21-fighter-resources","original-mode21-kon-resources","original-mode21-garra-resources","original-mode21-xianshi-resources","original-stock-fight-bgm","original-arcade-candidate-entry"].map(x=>import("./"+x+".mjs")));
  const catalog=await C.loadOriginalLoadingCatalog(),build=()=>L.createStockInitialLoading({fighters:["sasuke","naruto"],assists:["kon","garra"],mapId:"xianshi",fighterModel:catalog.fighterModel,mapModel:catalog.mapModel},{mode:22});
  if(!C.isVerifiedOriginalLoadingCatalog(catalog))throw Error("missing catalog");
  let now=1000,state=build();const triggers=[],music=[],boundaries=[];
  const {promise,resolve,reject}=Promise.withResolvers();
  const runtime=E.createStockLoadingFighterExecutor({mode:22,loadFighterPacks:F.loadOriginalMode21FighterPacks,loadKonPacks:K.loadOriginalMode21KonPacks,loadGarraPacks:G.loadOriginalMode21GarraPacks,loadMapPack:M.loadOriginalMode21XianshiPack,loadBgmTrack:async track=>{music.push(track);return B.loadOriginalFightBgmTrack(track);},onCallback(cb){
   state=L.updateStockInitialLoading(state,{now:++now,callback:cb});
   if(cb.type==="fail"){reject(Error("failed "+cb.error));return;}
   for(const event of state.events){
    if(event.type==="load-job"){triggers.push([event.job.kind,event.job.id,event.job.seat]);if(!runtime.dispatch(event))reject(Error("job denied"));}
    if(event.type==="loading-panel-in")resolve();
   }
  },onBoundary(r){boundaries.push(r.reason);reject(Error(r.reason));}});
  const timer=setTimeout(()=>reject(Error("loading time limit")),20000);
  try{
   state=L.updateStockInitialLoading(state,{now});
   triggers.push([state.events[0].job.kind,state.events[0].job.id,state.events[0].job.seat]);if(!runtime.dispatch(state.events[0]))throw Error("first job not admitted");
   await promise;
   state=L.updateStockInitialLoading(state,{now:state.panelStarted+2999});if(runtime.takeReady(state))throw Error("early transfer");
   state=L.updateStockInitialLoading(state,{now:state.panelStarted+3000});
   if(!L.isStockReceiptedLoadingReady(state)||runtime.takeReady({...state})||runtime.takeReady(build()))throw Error("not original receipt owner");
   const receipt=runtime.snapshot().receipts,bundle=runtime.takeReady(state);
   if(!E.isVerifiedStockBattleResources(bundle)||!E.ownsStockBattleLoadingReceipts(bundle,receipt)||!S.isOriginalMode22SasukePlayerEntry(bundle.p1.candidate)||bundle.p2.candidate||runtime.takeReady(state))throw Error("incorrect player seat custody");
   if(bundle.bgm.map(p=>p.id).join()!=="sasuke,naruto,map")throw Error("wrong original music lineup");
   runtime.dispose();if(!S.isOriginalMode22SasukePlayerEntry(bundle.p1.candidate))throw Error("executor disposed transferred pack");
   const report={triggers,music:music.map(x=>[x.id,x.rate]),receipts:receipt.map(r=>[r.id,r.seat]),mode:bundle.mode,completed:state.completed};
   bundle.dispose();if(S.isOriginalMode22SasukePlayerEntry(bundle.p1.candidate))throw Error("leaked player source");
   return report;
  }finally{clearTimeout(timer);runtime.dispose();}
 });
 assert.deepEqual(result.triggers,[["fighter","sasuke",1],["fighter","naruto",2],["assist","kon",1],["assist","garra",2],["map","xianshi",null],["fight-bgm",null,null]]);
 assert.deepEqual(result.music.map(v=>v[0]),["sasuke","naruto","map"]);assert.equal(result.mode,22);assert.equal(result.completed,6);
 const refused=await p.evaluate(async()=>{
  const [E,S]=await Promise.all([import("./stock-loading-fighter-executor.mjs"),import("./original-arcade-candidate-entry.mjs")]);
  const wrong=await S.loadOriginalArcadeCandidateEntry({seat:2,id:"sasuke",combat:true});
  const {promise,resolve,reject}=Promise.withResolvers(),job={kind:"fighter",id:"sasuke",seat:1};
  const r=E.createStockLoadingFighterExecutor({mode:22,loadFighterPacks:()=>({candidate:wrong}),onCallback(e){if(e.type==="fail")resolve(true);if(e.type==="complete")reject(Error("P2 source forged P1"));},onBoundary(){resolve(true);}});
  try{if(!r.dispatch({type:"load-job",job,number:1,total:6}))throw Error("did not test source rejection");await promise;return !S.isOriginalArcadeCandidateEntry(wrong)&&r.snapshot().receipts.length===0;}finally{r.dispose();wrong.dispose();}
 });
 assert.equal(refused,true);
 console.log(JSON.stringify({...result,wrongSeatRejected:refused}));
}finally{await b.close();}
