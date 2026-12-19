// Full source-bounded route: two real wins, original fighters and assists,
// native map chooser, then an authenticated loading-pending selection receipt.
// No direct state writers; browser real touches/keys/mouse and scheduled callbacks.
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runStockLocalReturnAssist } from "./stock-local-return-assist.browser.mjs";
import {
 readStockSelectionAudioProbe,assertSelectionBgmContinuous,assertSelectionCueDelta,
} from "./stock-selection-audio-probe.mjs";

// RGBA8 over the original opaque 450×240 map PNG pixels from assets/map in
// embedded ZIP222, independently decoded (not hashes from the native manifest).
const thumbs=Object.freeze({
 random:"f104b7b5bf5f0a85797cf2eecf9dd2b596b750bb87522a615a4aba85828b2601",
 xianshi:"690ab6fe9590bc731652a9ac1da8897e8cd9aef69b1dffeb58cdf5f18a398802",
 wuyingcun:"93abd3663ed8de652a06eba6ba48b77ba45dd3d4c0ce0b6090879d80a7fb0caa",
});
export async function runStockLocalReturnMap({
 previewUrl=process.env.BVN_PREVIEW_URL,
 mapScreenshot: file=process.env.BVN_RETURN_MAP_SCREENSHOT,
 defaultFighters=false,setupPage,afterMap,
}={}) {
const url=new URL(previewUrl);
url.searchParams.set("map","original");
let screenshot=null;

const result=await runStockLocalReturnAssist({
 previewUrl:url,assistScreenshot:null,defaultFighters,
 async setupPage(page){
  await setupPage?.(page);
  await page.addInitScript(()=>{
   const proto=CanvasRenderingContext2D.prototype, original=proto.drawImage;
   const observed=new WeakMap(), atlasDraws=new Set();
   const exactAtlasSizes=new Set(["1464×288","590×312","3220×1750"]);
   let latest=null;
   proto.drawImage=function(image,...args){
    const result=Reflect.apply(original,this,[image,...args]);
    if(this.canvas.id!=="duel"||this.canvas.dataset.selectorStage!=="map")return result;
    const extent=image.width+"×"+image.height;
    if(exactAtlasSizes.has(extent)&&args.length===8)atlasDraws.add(extent);
    if(image.width!==450||image.height!==240)return result;
    let hash=observed.get(image);
    if(!hash){
     const probe=document.createElement("canvas");probe.width=450;probe.height=240;
     const ctx=probe.getContext("2d",{willReadFrequently:true});
     Reflect.apply(original,ctx,[image,0,0]);
     hash=crypto.subtle.digest("SHA-256",ctx.getImageData(0,0,450,240).data).then(bytes=>
      Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join(""));
     observed.set(image,hash);
    }
    latest={hash,args};
    return result;
   };
   Object.defineProperty(window,"__nativeMapAtlasPaint",{get:()=>Array.from(atlasDraws).sort()});
   Object.defineProperty(window,"__nativeMapThumbPaint",{get:()=>async()=>{
    const sample=latest;
    return sample?{rgba:await sample.hash,args:sample.args.slice()}:null;
   }});
  });
 },
 async afterAssist({page,tap,read,until,selectedFighters,fighterMusic,assistMusic,musicVoice,collapseMs,assistRevealMs}){
  const down=key=>page.keyboard.down(key),up=key=>page.keyboard.up(key);
  async function press(...keys){
   for(const k of keys)await down(k);
   await page.clock.runFor(80);
   for(const k of [...keys].reverse())await up(k);
   await page.clock.runFor(40);
  }
  const audio=()=>readStockSelectionAudioProbe(page);
  const thumbnail=()=>page.evaluate(()=>window.__nativeMapThumbPaint());
  async function expectMap(mapId,mapIndex){
   await page.clock.runFor(32);
   const shown=await read();
   assert.deepEqual([shown.stage,shown.phase,shown.mapId,shown.mapIndex,shown.inputReady],
    ["map","map",mapId,mapIndex,true]);
   assert.deepEqual(shown.mapPaint?.thumbnail,{x:174.5,y:174.05,width:450,height:240},
    "Native draw does not report the source map thumbnail transform.");
   const paint=await thumbnail();
   assert(paint,"No actual 450×240 original thumbnail drawn into the game Canvas.");
   assert.equal(paint.rgba,thumbs[mapId],"Canvas thumbnail differs from original RGBA for "+mapId);
   assert.deepEqual(paint.args,[174.5,174.05,450,240],"Actual Canvas placement differs from the source preview.");
   return shown;
  }

  const close=await until("Both assists' actual F13 did not close their list",28,16,read,
   b=>b.stage==="assist"&&b.phase==="close");
  assert.deepEqual(close.seats.map(s=>[s.id,s.frame,s.hidden]),[["kon",13,true],["garra",13,true]]);
  await page.clock.runFor(250);
  assert.deepEqual([(await read()).stage,(await read()).phase],["assist","close"]);
  const mapEnter=await until("Original map chooser did not open",12,12,read,
   b=>b.stage==="map"&&b.phase==="enter");
  assert.deepEqual([mapEnter.mapId,mapEnter.mapIndex,mapEnter.inputReady],["random",0,false]);
  assert.deepEqual([mapEnter.fighters,mapEnter.assists],[selectedFighters,["kon","garra"]]);
  assert.deepEqual(mapEnter.events.find(e=>e.type==="init-map"),
   {type:"init-map",fighters:selectedFighters,assists:["kon","garra"]});

  await page.clock.runFor(110);
  await press("a","j"); // Still <300ms, neither navigation nor confirmation may be accepted.
  assert.deepEqual([(await read()).phase,(await read()).mapId],["enter","random"]);
  await until("Original map input never opened after the 300ms tween",12,12,read,
   b=>b.stage==="map"&&b.phase==="map"&&b.inputReady);
  const ledger=await page.evaluate(()=>window.__nativeSelectorPhaseLedger);
  const when=(stage,phase)=>ledger.find(r=>r.stage===stage&&r.phase===phase)?.time;
  const assistCollapseMs=when("map","enter")-when("assist","close");
  const mapRevealMs=when("map","map")-when("map","enter");
  assert(assistCollapseMs>=299.5&&assistCollapseMs<=334,"Original assist collapse is 300ms: "+assistCollapseMs);
  assert(mapRevealMs>=299.5&&mapRevealMs<=334,"Original map reveal is 300ms: "+mapRevealMs);

  await expectMap("random",0);
  let previous=await audio(),observed=previous;
  assert.equal(assertSelectionBgmContinuous(fighterMusic,previous),musicVoice);
  assertSelectionCueDelta(assistMusic,previous,[224,224]); // Only two assist confirmations, no map cue.
  await press("ArrowRight","Numpad1");
  await expectMap("random",0);
  assertSelectionCueDelta(previous,await audio(),[]); // Only P1 controls the original map chooser.
  await press("a");
  const last=await expectMap("wuyingcun",14);
  observed=await audio();
  assertSelectionCueDelta(previous,observed,[223]); // Keyboard navigation.
  previous=observed;

  const rect=await page.locator("#duel").boundingBox();
  const hit=last.mapPaint?.hitZones?.right;
  assert(rect&&hit&&hit.width>0&&hit.height>0,"Missing real signed map right-arrow region.");
  const cx=hit.x+hit.width/2,cy=hit.y+hit.height/2;
  const sx=rect.x+rect.width*cx/800,sy=rect.y+rect.height*cy/600;
  await page.mouse.move(sx,sy);
  assertSelectionCueDelta(previous,await audio(),[223]); // Original mouse-over.
  previous=await audio();
  await page.mouse.down();
  await page.mouse.up();
  await expectMap("random",0); // Source last→first wrap.
  observed=await audio();
  assertSelectionCueDelta(previous,observed,[224]); // Mouse click selects next and plays confirm sound.
  previous=observed;

  await tap(cx,cy); // Same native arrow as physical simulated touch, not a synthetic DOM click.
  const shown=await expectMap("xianshi",1);
  observed=await audio();
  assertSelectionCueDelta(previous,observed,[224]);
  previous=observed;
  const exactAtlasPaint=await page.evaluate(()=>window.__nativeMapAtlasPaint);
  assert.deepEqual(exactAtlasPaint,["1464×288","3220×1750","590×312"],
   "Actual map Canvas did not draw all three admitted exact timeline atlases.");
  if(file)screenshot=await page.screenshot();

  const center=shown.mapPaint?.hitZones?.center;
  assert(center&&center.width>0&&center.height>0,"Missing original map thumbnail confirm region.");
  await tap(center.x+center.width/2,center.y+center.height/2);
  const receipt=await until("Physical map confirmation never delivered loading-pending",16,12,read,
   b=>b.stage==="map"&&b.phase==="loading-pending");
  assert.deepEqual([receipt.selectedMap,receipt.fighters,receipt.assists,receipt.inputReady],
   ["xianshi",selectedFighters,["kon","garra"],false]);
  assert.deepEqual(receipt.events.at(-1),{type:"map-confirm",via:"touch",soundId:224,
   mapId:"xianshi",previewId:"xianshi",fighters:selectedFighters,assists:["kon","garra"],randomDraws:0});
  const finalAudio=await audio();
  assertSelectionCueDelta(previous,finalAudio,[224]);
  assert.equal(assertSelectionBgmContinuous(fighterMusic,finalAudio),musicVoice);
  const extra=await afterMap?.({page,read,until,receipt,fighterMusic,pendingMusic:finalAudio});
  return {fighters:receipt.fighters,assists:receipt.assists,selectedMap:receipt.selectedMap,
   fighterCollapseMs:collapseMs,assistRevealMs,assistCollapseMs,mapRevealMs,
   verifiedThumbs:["random","wuyingcun","xianshi"],exactAtlasPaint,nativeLoopVoice:musicVoice,loopRestarts:0,
   ...(extra??{loadingScreenBuilt:false})};
 },
});
if(screenshot)await writeFile(file,screenshot,{flag:"wx"});
return result;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
 console.log(JSON.stringify(await runStockLocalReturnMap()));
