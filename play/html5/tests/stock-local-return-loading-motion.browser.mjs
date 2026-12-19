// True opt-in flow through two wins, pickers and #5 into both original 30 Hz
// loading movieclips. A frozen clock is stepped through browser callbacks only.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { runStockLocalReturnLoading } from "./stock-local-return-loading.browser.mjs";
import { readStockSelectionAudioProbe,assertSelectionBgmHandsToLoading } from "./stock-selection-audio-probe.mjs";

const url=new URL(process.env.BVN_PREVIEW_URL);
url.searchParams.set("loading-motion","original");
const output=process.env.BVN_RETURN_LOADING_MOTION_SCREENSHOT;
let screenshot=null;

const result=await runStockLocalReturnLoading({
 previewUrl:url,loadingScreenshot:null,animated:true,
 async setupPage(page){
  await page.addInitScript(()=>{
   const proto=CanvasRenderingContext2D.prototype, original=proto.drawImage;
   const latest={background:null,decoration:null};
   proto.drawImage=function(image,...args){
    const result=Reflect.apply(original,this,[image,...args]);
    if(this.canvas.id==="duel"&&this.canvas.dataset.selectorStage==="loading"&&args.length===8){
     const role=image.width===4010&&image.height===1806?"background":
      image.width===900&&image.height===66?"decoration":null;
     if(role)latest[role]=args;
    }
    return result;
   };
   Object.defineProperty(window,"__originalLoadingMotionCanvasCrops",{get:()=>({
    background:latest.background?.slice(),decoration:latest.decoration?.slice(),
   })});
  });
 },
 async afterLoading({page,detached,fighterMusic,pendingMusic}){
  assert.equal(detached.loading.paint.animated,true);
  const response=await page.request.get(new URL("original-assets/loading-motion/manifest.json",page.url()).href,
   {maxRedirects:0});
  assert(response.ok());
  const bytes=await response.body();
  assert.equal(createHash("sha256").update(bytes).digest("hex"),
   "101c6ce953ccff89c175782249c3a85f82f265fb3eddfce6188d2a2670ba80ae");
  const {layout}=JSON.parse(bytes.toString("utf8"));
  assert.equal(layout.fps,30);
  assert.deepEqual([layout.background.frames.length,layout.decoration.frames.length],[30,30]);
  const changed=[],frames=new Set();
  const uniqueBackground=new Set(),uniqueDecoration=new Set();
  let loops=0,shotFrame=null;
  const read=()=>page.evaluate(()=>{
   const {stage,loading,transfer}=window.bvnCharacterSelectEvidence;
   return {stage,loading,transfer,crops:window.__originalLoadingMotionCanvasCrops,at:performance.now()};
  });
  for(let i=0;i<160;i++){
   await page.clock.runFor(8);
   const witness=await read(),{paint}=witness.loading;
   assert.equal(witness.stage,"loading","Unexpected rematch/scene switch during the loading motion loop.");
   assert.equal(witness.transfer.attached,false);
   assert.deepEqual([witness.loading.jobsDispatched,witness.loading.completed],[0,0]);
   assert(paint?.verified&&paint.animated===true,"Optional motion pack was not used by actual LoadingState.");
   const {backgroundFrame:bg,decorationFrame:de}=paint;
   assert.equal(bg,de,"Two original movies must advance on their 30 Hz loading render cadence.");
   assert(bg>=1&&bg<=30);
   const b=layout.background.frames[bg-1],d=layout.decoration.frames[de-1];
   assert.deepEqual(witness.crops.background,[...b,0,0,800,600],"Actual background Canvas crop mismatches source frame "+bg);
   assert.deepEqual(witness.crops.decoration,[...d,19.1,532.3,88,20],"Actual decoration Canvas crop mismatches source frame "+de);
   frames.add(bg);uniqueBackground.add(b.join(","));uniqueDecoration.add(d.join(","));
   const previous=changed.at(-1);
   if(previous?.frame!==bg){
    if(previous){
     assert.equal(bg,previous.frame%30+1,"Native movie skipped or repeated an ordered source edge.");
     if(previous.frame===30&&bg===1)loops++;
    }
    changed.push({frame:bg,at:witness.at});
   }
   if(output&&!screenshot&&bg===24){
    shotFrame=bg;screenshot=await page.screenshot();
   }
   if(frames.size===30&&loops>0&&(!output||screenshot))break;
  }
  assert.equal(frames.size,30,"Did not observe all 30 source indices in the actual LoadingState painter.");
  assert(loops>0,"Original visible F30 never reset to F1.");
  assert.deepEqual([uniqueBackground.size,uniqueDecoration.size],[
   new Set(layout.background.frames.map(r=>r.join(","))).size,
   new Set(layout.decoration.frames.map(r=>r.join(","))).size,
  ]);
  assert(uniqueBackground.size>1&&uniqueDecoration.size>1,"No distinct authored motion source cels were drawn.");
  const cadenceMs=(changed.at(-1).at-changed[0].at)/(changed.length-1);
  assert(cadenceMs>=31&&cadenceMs<=36,"Unexpected 30 Hz observed cadence: "+cadenceMs+" ms.");
  if(output)assert.equal(shotFrame,24,"A real non-F1 loading image is required.");
  const audio=await readStockSelectionAudioProbe(page);
  assertSelectionBgmHandsToLoading(fighterMusic,pendingMusic,audio);
  return {motion:true,sourceFrames:[1,30],observedSourceFrames:frames.size,loops,
   uniqueBackgroundCels:uniqueBackground.size,uniqueDecorationCels:uniqueDecoration.size,
   observedCadenceMs:cadenceMs,screenshotFrame:shotFrame};
 },
});
if(screenshot)await writeFile(output,screenshot,{flag:"wx"});
console.log(JSON.stringify(result));
