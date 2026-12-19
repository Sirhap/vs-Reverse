// Same actual two-win loop as the accepted fighter return proof. Exercise the
// private, opt-in fighter→assist stage with browser inputs and actual WebAudio.
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runStockLocalReturnSelect } from "./stock-local-return-select.browser.mjs";
import {
 installStockSelectionAudioProbe, readStockSelectionAudioProbe,
 assertSelectionBgmContinuous, assertSelectionCueDelta,
} from "./stock-selection-audio-probe.mjs";

export async function runStockLocalReturnAssist({
 previewUrl=process.env.BVN_PREVIEW_URL,
 assistScreenshot=process.env.BVN_RETURN_ASSIST_SCREENSHOT,
 defaultFighters=false,setupPage,afterAssist,
}={}) {
const url=new URL(previewUrl);
url.searchParams.set("assist","original");
let screenshot=null;

const result=await runStockLocalReturnSelect({
 previewUrl:url,screenshotPath:null,defaultFighters,
 async setupPage(page){
  await installStockSelectionAudioProbe(page);
  await setupPage?.(page);
  await page.addInitScript(()=>{
   const trace=[];
   new MutationObserver(()=>{
    const {selectorStage:stage,selectorPhase:phase}=document.getElementById("duel")?.dataset??{};
    if(stage&&phase&&(trace.at(-1)?.stage!==stage||trace.at(-1)?.phase!==phase))
     trace.push({stage,phase,time:performance.now()});
   }).observe(document,{subtree:true,attributes:true,attributeFilter:["data-selector-phase","data-selector-stage"]});
   Object.defineProperty(window,"__nativeSelectorPhaseLedger",{get:()=>trace.map(row=>({...row}))});
  });
 },
 async afterFighter({page,touch,handoffSnapshot,until}){
  const read=async()=>(await handoffSnapshot()).board;
  const firstId=defaultFighters?"ichigo":"rukia",secondId=defaultFighters?"naruto":"sakura";
  const selectedFighters=[firstId,secondId];
  const fighterCue=defaultFighters?[224]:[223,224];
  const start=await read();
  assert.deepEqual([start.seats[0].id,start.seats[0].frame,start.seats[0].hidden,start.seats[1].slot],
   [firstId,13,true,9]);
  const fighterMusic=await readStockSelectionAudioProbe(page);
  assertSelectionCueDelta([],fighterMusic,fighterCue);
  const rect=await page.locator("#duel").boundingBox();
  assert(rect&&rect.width>0&&rect.height>0);
  let touchId=7;
  async function tap(x,y){
   await touch("touchStart",[{id:++touchId,x:Math.round(rect.x+rect.width*x/800),
    y:Math.round(rect.y+rect.height*y/600)}]);
   await touch("touchEnd");
  }

  // P1 already used real touches to pick Rukia; after its F13, the same grid
  // routes a first tap to the independent P2 cursor, then confirms on retap.
  const p2Slot=defaultFighters?9:8,p2x=defaultFighters?760:690;
  if(!defaultFighters){
   await tap(p2x,125); // Original Sakura slot 8, not P2's default Naruto slot 9.
   const p2Focus=await read();
   assert.deepEqual(p2Focus.focus,[1,p2Slot]);
   assert.deepEqual(p2Focus.seats[1],{slot:p2Slot,frame:null,id:null,hidden:false});
  }
  await tap(p2x,125);
  const p2Confirm=await read();
  assert.deepEqual(p2Confirm.seats[1],{slot:p2Slot,frame:5,id:secondId,hidden:false});
  assert.equal(p2Confirm.phase,"fighter");
  const close=await until("Second seat's F13 did not start original fighter collapse",28,16,read,
   b=>b.stage==="fighter"&&b.phase==="close");
  assert.deepEqual(close.seats.map(s=>[s.id,s.frame,s.hidden]),[[firstId,13,true],[secondId,13,true]]);
  assert.equal(close.inputReady,false);
  assertSelectionCueDelta(fighterMusic,await readStockSelectionAudioProbe(page),fighterCue);

  await page.clock.runFor(250);
  assert.deepEqual([(await read()).stage,(await read()).phase],["fighter","close"],
   "Assist board showed before the original 300ms fighter collapse.");
  const assistEnter=await until("Original assist board never entered",11,12,read,
   b=>b.stage==="assist"&&b.phase==="enter");
  assert.equal(assistEnter.verified,true);
  assert.equal(assistEnter.paint,true);
  assert.equal(assistEnter.inputReady,false);
  assert.deepEqual(assistEnter.fighterChoices,selectedFighters);
  assert.deepEqual(assistEnter.focus,[0,9]);
  assert.deepEqual(assistEnter.roster,{slots:60,assists:34,random:3,empty:23});
  assert.equal(assistEnter.events.filter(e=>e.type==="init-assist").length,1);

  // The new list has its own 500ms gate. A physical tap during it is ignored.
  await page.clock.runFor(325);
  await tap(40,125); // Default Kon position.
  const mid=await read();
  assert.equal(mid.phase,"enter");
  assert.equal(mid.inputReady,false);
  assert(mid.seats.every(s=>s.id===null));
  const stable=await until("Original assist selectors did not open",23,12,read,
   b=>b.stage==="assist"&&b.phase==="assist"&&b.inputReady===true);
  assert.deepEqual(stable.focus,[0,9]);
  const ledger=await page.evaluate(()=>window.__nativeSelectorPhaseLedger);
  const time=(stage,phase)=>ledger.find(r=>r.stage===stage&&r.phase===phase)?.time;
  const collapseMs=time("assist","enter")-time("fighter","close");
  const assistRevealMs=time("assist","assist")-time("assist","enter");
  assert(collapseMs>=299.5&&collapseMs<=334,"Expected 300ms source collapse; observed "+collapseMs);
  assert(assistRevealMs>=499.5&&assistRevealMs<=534,"Expected independent 500ms assist gate; observed "+assistRevealMs);

  await page.clock.runFor(175);
  const assistMusic=await readStockSelectionAudioProbe(page);
  const musicVoice=assertSelectionBgmContinuous(fighterMusic,assistMusic);
  assertSelectionCueDelta(fighterMusic,assistMusic,fighterCue); // No false selection or phase cue.
  if(assistScreenshot)screenshot=await page.screenshot();

  // Confirm both default assist tiles with physical touch, then check only
  // the original map-entry receipt. A genuine map selector is out of scope.
  await tap(40,125);  // Kon, P1 default.
  assert.deepEqual((await read()).seats[0],{slot:0,frame:5,id:"kon",hidden:false});
  await tap(760,125); // Gaara, P2 default.
  assert.deepEqual((await read()).seats[1],{slot:9,frame:5,id:"garra",hidden:false});
  if(afterAssist) return afterAssist({page,touch,tap,read,until,selectedFighters,fighterMusic,assistMusic,musicVoice,collapseMs,assistRevealMs});
  const pending=await until("Both assists did not reach the original map-init boundary",45,16,read,
   b=>b.stage==="assist"&&b.phase==="map-pending");
  assert.deepEqual(pending.selected,["kon","garra"]);
  assert.deepEqual(pending.fighterChoices,selectedFighters);
  assert.deepEqual(pending.events.at(-1),{type:"init-map",fighters:selectedFighters,assists:["kon","garra"]});
  assert.equal(pending.inputReady,false);
  const pendingMusic=await readStockSelectionAudioProbe(page);
  assert.equal(assertSelectionBgmContinuous(fighterMusic,pendingMusic),musicVoice);
  assertSelectionCueDelta(assistMusic,pendingMusic,[224,224]);

  return {fighterChoices:pending.fighterChoices,assistChoices:pending.selected,collapseMs,assistRevealMs,
   originalAssistGrid:assistEnter.roster,nativeLoopVoice:musicVoice,loopRestarts:0,mapScreenBuilt:false};
 },
});
if(screenshot)await writeFile(assistScreenshot,screenshot,{flag:"wx"});
return result;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
 console.log(JSON.stringify(await runStockLocalReturnAssist()));
