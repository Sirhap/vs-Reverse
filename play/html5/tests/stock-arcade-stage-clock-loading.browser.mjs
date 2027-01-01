// Source-component integration only, not the normal game/KO route.
// Real original time-out result, real signed six resource jobs and F26 build
// request; check that rejected/early calls do not spend the one-use clock.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage();await page.goto(new URL("assets/stock-arcade/mission.json",url).href);
 await page.evaluate("globalThis.playFirstSeries="+playWinnerSeries.toString());
 const report=await page.evaluate(async root=>{
  const load=n=>import(new URL("core/"+n+".mjs",root)),ok=(v,message)=>{if(!v)throw Error(message);};
  const [m,w,l,c,flow,clock]=await Promise.all(["stock-arcade-mission","stock-arcade-winner-flow","stock-arcade-winner-loading","original-loading-catalog","stock-first-round-intro","stock-arcade-stage-clock"].map(load));
  const [catalog,loadingCatalog,geometry]=await Promise.all([m.loadOriginalArcadeMission(),c.loadOriginalLoadingCatalog(),fetch(new URL("assets/muyecun/stage.json",root)).then(r=>r.json()).then(d=>d.geometry)]);
  const source=m.createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",keyMode:1,aiLevel:1},()=>0);
  const out=await globalThis.playFirstSeries(source,geometry,new URL("core/",root));
  const win=w.createArcadeWinnerFlow({mission:source,...out,quotes:["source boundary test"],random:()=>.1});
  for(let n=0;n<91;n++)win.tick();win.goNext();while(win.read().phase==="transition")win.tick();
  const mission=win.read().next,origin=clock.readStockArcadeStageClockOrigin(mission);
  ok(origin?.kind==="winner"&&origin.receipt===out.receipt,"true F26 Winner source");
  const before=origin.clock.snapshot();
  let ms=0,loader=l.createArcadeWinnerLoading({mission,catalog:loadingCatalog,now:()=>ms});
  for(let n=0;n<1100&&loader.read().state.phase!=="ready-boundary"&&!loader.read().boundary;n++){ms+=100;loader.tick();await new Promise(r=>setTimeout(r,10));}
  const ready=loader.takeReady();ok(ready?.receipts.length===6,"actual source six receipts");
  try{
   const {resources,receipts}=ready;
   const incoming=flow.createStockLoadingToBattle({...ready,mode:20}).state;
   const componentArgs={resources,loadingReceipts:receipts,transfer:incoming,buildRequest:incoming.buildRequest,fightTime:30,gameBuilt:true};
   ok(!clock.completeStockArcadeStageBuild(componentArgs),"early incoming F26");
   const toBuild=initial=>{let state=initial;for(let n=0;n<90&&state.phase!=="awaiting-game-build";n++)state=flow.advanceStockLoadingToBattleTransition(state,{stageCallback:true,stageFps:30}).state;return state;};
   const transfer=toBuild(incoming),otherTransfer=toBuild(flow.createStockLoadingToBattle({...ready,mode:20}).state),request=transfer.buildRequest;
   const args={...componentArgs,transfer,buildRequest:request};
   ok(flow.ownsStockArcadeLoadingBuild(transfer,{resources,receipts,request}),"actual bound F26 build");
   for(const rejected of [
     {...args,gameBuilt:false},
     {...args,transfer:{...transfer}},
     {...args,buildRequest:{...request}},
     {...args,buildRequest:otherTransfer.buildRequest},
     {...args,resources:{...resources}},
     {...args,loadingReceipts:receipts.map(r=>({...r}))},
     {...args,loadingReceipts:receipts.slice(0,5)}
   ])ok(!clock.completeStockArcadeStageBuild(rejected),"invalid build consumed");
   ok(clock.readStockArcadeStageClockOrigin(mission)?.clock===origin.clock&&JSON.stringify(origin.clock.snapshot())===JSON.stringify(before),"rejections preserve actual source clock");
   // Component build acknowledgement with a real source intro controller.
   // The normal browser separately proves actual GameState, paint and combat.
   const intro=flow.createStockFirstRoundIntroController({candidate:resources.p2.stageTwo,mission});
   ok(flow.readStockFirstRoundIntro(intro).step===-1,"signed intro state");
   const live=clock.completeStockArcadeStageBuild(args);
   ok(live?.transfer.phase==="outgoing"&&live.clock===origin.clock&&live.clockHandoff?.sameClock,"source one actual F26 component acknowledgement");
   ok(!clock.completeStockArcadeStageBuild(args)&&!clock.readStockArcadeStageClockOrigin(mission),"double build refused");
   return {sourceCause:out.receipt.cause,resourceJobs:receipts.map(r=>[r.id,r.seat]),rejected:["early incoming","failed build","copied transfer","copied request","wrong signed request","copied resources","copied receipts","five receipts","duplicate"],before,after:live.clockHandoff.after,sameClock:live.clock===origin.clock};
  }finally{ready.resources.dispose();loader.dispose();}
 },url.href);
 assert.equal(report.sameClock,true);console.log(JSON.stringify(report));
}finally{await browser.close();}
