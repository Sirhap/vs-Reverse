// Run the real result, loading state, file decoders and signed receipt in Chromium.
// No home-route shortcut, fabricated KO, simulated P2 resource completion or redraw.
import assert from "node:assert/strict";import {createRequire} from "node:module";
import {trialForestStrikes} from "./helpers/arcade-forest-strike.mjs";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
const hurtFinite=h=>h.box.every(n=>Number.isFinite(n)&&n>0)&&(h.seat===1||h.media>0);
try{
 const p=await b.newPage({serviceWorkers:"block"});const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto(new URL("core/stock-arcade-winner-loading.mjs",root).href);
 await p.evaluate("globalThis.runRealWinnerSeries = "+playWinnerSeries.toString());
 await p.evaluate("globalThis.trialForestStrikes = "+trialForestStrikes.toString());
 const roll=Number(process.env.BVN_STAGE2_DRAW??.34),bad=process.env.BVN_STAGE2_BAD??"";if(bad){const pat={tenten:"stock-tenten/manifest.json",forest:"senlin/stage.json",bgm:"fight-bgm/naruto.mp3",opponent:"stock-lee-motion/manifest.json",reactions:"stock-lee-encounter/manifest.json",steps:"footsteps/step2.mp3"}[bad];await p.route("**/assets/"+pat,r=>r.abort());}
 const result=await p.evaluate(async({roll,bad})=>{
  const {loadOriginalArcadeMission,createStockSingleArcade}=await import("./stock-arcade-mission.mjs");
  const {createArcadeWinnerFlow}=await import("./stock-arcade-winner-flow.mjs");
  const {loadOriginalLoadingCatalog}=await import("./original-loading-catalog.mjs");
  const {isVerifiedStockFighterLoadingReceipt}=await import("./stock-loading-fighter-executor.mjs");
  const {createArcadeWinnerLoading}=await import(location.href);
  const [catalog,loads,stage]=await Promise.all([loadOriginalArcadeMission(),loadOriginalLoadingCatalog(),fetch("../assets/muyecun/stage.json").then(r=>r.json())]);
  const m=createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},()=>0);
  const win=await window.runRealWinnerSeries(m,stage.geometry,new URL("./",location.href));
  const h=createArcadeWinnerFlow({...win,mission:m,quotes:["test"],random:()=>roll});
  for(let i=0;i<91;i++)h.tick();h.goNext();for(let i=0;i<17;i++)h.tick();const n=h.read().next;
  if(createArcadeWinnerLoading({mission:{...n},catalog:loads})||createArcadeWinnerLoading({mission:n,catalog:{...loads}}))throw Error("Forged next stage admitted");
  let time=0;const lane=createArcadeWinnerLoading({mission:n,catalog:loads,now:()=>time});
  time=999;lane.tick();if(lane.read().state.phase!=="delay")throw Error("early job");
  time=1000;lane.tick();
  const started=performance.now();while(!["ready-boundary","failed"].includes(lane.read().state.phase)&&!lane.read().boundary&&performance.now()-started<45000){time+=100;lane.tick();await new Promise(r=>setTimeout(r,10));}
  const {state,boundary}=lane.read();const q=lane.takeReady(),once=lane.takeReady(),v=q?.resources;
  const {ownsStockBattleLoadingReceipts}=await import("./stock-loading-fighter-executor.mjs");
  const ids=state.completedReceipts.map(r=>r.id),has=v&&ownsStockBattleLoadingReceipts(v,q.receipts)&&!ownsStockBattleLoadingReceipts(v,[...q.receipts.slice(0,5),{...q.receipts[5]}]);
  const ready=v&&[v.p2.stageTwo.id,v.enemyTenten.face("big").width,v.map.scene,v.bgm.map(b=>[b.id,b.url,b.rate]),q.loadingState.lastNow-q.loadingState.panelStarted];
  const contacts=q?await trialForestStrikes(q):null;const observed={bad,contacts,id:n.p2.fighter,pool:n.enemyPool,index:n.index,score:n.score,initial:win.score,ids,completed:state.completed,phase:state.phase,has,once:!!once,ready,reason:boundary?.reason};
  v?.dispose();lane.dispose();h.dispose();return observed;
 },{roll,bad});
 console.log(JSON.stringify(result));assert.deepEqual(result.pool,["kakashi","lee","neji"]);assert.equal(result.id,result.pool[Math.floor(roll*3)]);
 assert.equal(result.index,1);assert.equal(result.score,result.initial+4000);assert.equal(result.once,false);
 if(bad){assert.equal(result.completed,{opponent:1,reactions:1,steps:1,tenten:3,forest:4,bgm:5}[bad]);assert.equal(result.phase,"failed");assert(!result.ready);}
 else{assert.equal(result.contacts.length,8);for(const h of result.contacts){assert.equal(h.power,h.seat===1?40:result.id==="kakashi"?30:20);assert.equal(h.hp,1000-h.power);assert.equal(hurtFinite(h),true);}assert.equal(result.completed,6);assert.deepEqual(result.ids,["ichigo",result.id,"kon","tenten","senlin",null]);assert.equal(result.has,true);assert.deepEqual(result.ready.slice(0,3),[result.id,245,"senlin"]);assert.deepEqual(result.ready[3],[["ichigo","assets/bgm/ichigo.mp3",1],[result.id,"assets/bgm/naruto.mp3",.7],["map","assets/bgm/wind.mp3",1]]);assert(result.ready[4]>=3000);}
 assert.deepEqual(errs,[]);
}finally{await b.close();}
