// Run the real result, loading state, file decoders and signed receipt in Chromium.
// No home-route shortcut, fabricated KO, simulated P2 resource completion or redraw.
import assert from "node:assert/strict";import {createRequire} from "node:module";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto(new URL("core/stock-arcade-winner-loading.mjs",root).href);
 await p.evaluate("globalThis.runRealWinnerSeries = "+playWinnerSeries.toString());
 const result=await p.evaluate(async()=>{
  const {loadOriginalArcadeMission,createStockSingleArcade}=await import("./stock-arcade-mission.mjs");
  const {createArcadeWinnerFlow}=await import("./stock-arcade-winner-flow.mjs");
  const {loadOriginalLoadingCatalog}=await import("./original-loading-catalog.mjs");
  const {isVerifiedStockFighterLoadingReceipt}=await import("./stock-loading-fighter-executor.mjs");
  const {createArcadeWinnerLoading}=await import(location.href);
  const [catalog,loads,stage]=await Promise.all([loadOriginalArcadeMission(),loadOriginalLoadingCatalog(),fetch("../assets/muyecun/stage.json").then(r=>r.json())]);
  const m=createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},()=>0);
  const win=await window.runRealWinnerSeries(m,stage.geometry,new URL("./",location.href));
  const h=createArcadeWinnerFlow({...win,mission:m,quotes:["test"],random:()=>.34});
  for(let i=0;i<91;i++)h.tick();h.goNext();for(let i=0;i<17;i++)h.tick();const n=h.read().next;
  if(createArcadeWinnerLoading({mission:{...n},catalog:loads})||createArcadeWinnerLoading({mission:n,catalog:{...loads}}))throw Error("Forged next stage admitted");
  let time=0;const lane=createArcadeWinnerLoading({mission:n,catalog:loads,now:()=>time});
  time=999;lane.tick();if(lane.read().state.phase!=="delay")throw Error("early job");
  time=1000;lane.tick();
  const started=performance.now();while(!lane.read().boundary&&performance.now()-started<20000)await new Promise(r=>setTimeout(r,25));
  const {state,boundary}=lane.read();const ok=isVerifiedStockFighterLoadingReceipt(state.completedReceipts[0]);
  lane.dispose();h.dispose();
  return {id:n.p2.fighter,index:n.index,score:n.score,initial:win.score,queue:state.queue.map(j=>[j.kind,j.id]),completed:state.completed,
    verified:ok,cause:win.receipt.cause,msg:state.message,boundary:boundary?.reason,key:boundary?.job.id};
 });
 assert.deepEqual(result.queue,[["fighter","ichigo"],["fighter","lee"],["assist","kon"],["assist","tenten"],["map","senlin"],["fight-bgm",null]]);
 assert.equal(result.index,1);assert.equal(result.id,"lee");assert.equal(result.verified,true);assert.equal(result.completed,1);
 assert.equal(result.score,result.initial+4000);assert.equal(result.cause,"time-over");assert.equal(result.key,"lee");
 assert.equal(result.boundary,"arcade-next-stage-not-ported");assert.deepEqual(errs,[]);console.log(JSON.stringify(result));
}finally{await b.close();}
