// Actual two-win series→fighter/assist/map choices→source transitions→native
// LoadingState entry. Intentionally no loader completions or playable rematch.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runStockLocalReturnMap } from "./stock-local-return-map.browser.mjs";
import {
 readStockSelectionAudioProbe,assertSelectionBgmContinuous,assertSelectionBgmHandsToLoading,
} from "./stock-selection-audio-probe.mjs";



const expectedRows=rows=>rows.filter(row=>!row.blank).map(row=>
 [row.sx,row.sy,row.sw,row.sh,row.x,row.y,row.width,row.height]);

export async function runStockLocalReturnLoading({
 previewUrl=process.env.BVN_PREVIEW_URL,
 loadingScreenshot:file=process.env.BVN_RETURN_LOADING_SCREENSHOT,
 animated=false,defaultFighters=false,setupPage,afterLoading,
}={}) {
const url=new URL(previewUrl);
url.searchParams.set("loading","original");
let screenshot=null;

const result=await runStockLocalReturnMap({
 previewUrl:url,mapScreenshot:null,defaultFighters,
 async setupPage(page){
  await setupPage?.(page);
  await page.addInitScript(()=>{
   const proto=CanvasRenderingContext2D.prototype, original=proto.drawImage;
   const ids=new WeakMap(), trace=[], badges=new Set(), chrome=new Set();
   const chromeSizes=new Set(["800×600","764×15","760×5","88×20"]);
   let id=0,background=null;
   proto.drawImage=function(image,...args){
    const value=Reflect.apply(original,this,[image,...args]);
    if(this.canvas.id!=="duel"||!["map","loading"].includes(this.canvas.dataset.selectorStage))return value;
    if(image.width===4006&&image.height===1804&&args.length===8){
     if(!ids.has(image))ids.set(image,++id);
     const entry={atlas:ids.get(image),args};
     const last=trace.at(-1);
     if(!last||last.atlas!==entry.atlas||last.args.some((v,i)=>v!==args[i]))trace.push(entry);
    }
    const extent=image.width+"×"+image.height;
    if(this.canvas.dataset.selectorStage==="loading"&&chromeSizes.has(extent)){
     chrome.add(extent);
     if(extent==="800×600"&&!background){
      const probe=document.createElement("canvas");probe.width=800;probe.height=600;
      const ctx=probe.getContext("2d",{willReadFrequently:true});
      Reflect.apply(original,ctx,[image,0,0]);
      background=crypto.subtle.digest("SHA-256",ctx.getImageData(0,0,800,600).data).then(bytes=>
       Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join(""));
     }
    }
    if(this.canvas.dataset.selectorStage==="loading"&&image.width===77&&image.height===48){
     const [x,y]=args.length===8?args.slice(4,6):args;
     const m=this.getTransform();
     badges.add(JSON.stringify([m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]));
    }
    return value;
   };
   Object.defineProperty(window,"__loadingTransitionRasterLedger",{get:()=>trace.map(row=>({...row,args:row.args.slice()}))});
   Object.defineProperty(window,"__loadingChromeRasterLedger",{get:()=>async()=>({
    extents:[...chrome].sort(),background:await background,
   })});
   Object.defineProperty(window,"__loadingBadgeRasterLedger",{get:()=>Array.from(badges,s=>JSON.parse(s))});
  });
 },
 async afterMap({page,read,until,receipt,fighterMusic,pendingMusic}){
  // Read the signed local source atlas index, not browser-state instrumentation,
  // before comparing actual rendered 8-argument Canvas draw calls.
  const response=await page.request.get(new URL("original-assets/settlement-transition/manifest.json",page.url()).href,
   {maxRedirects:0});
  assert(response.ok());
  const bytes=await response.body();
  assert.equal(createHash("sha256").update(bytes).digest("hex"),
   "bb0e7aa30e41c63f28725859674348b421cb107fd5b86812cf21f56c7517c389");
  const manifest=JSON.parse(bytes.toString("utf8"));
  const incoming=expectedRows(manifest.layout.incoming),outgoing=expectedRows(manifest.layout.outgoing);
  assert.deepEqual([incoming.length,outgoing.length],[17,16]); // F61 is intentionally blank.
  const rasters=()=>page.evaluate(()=>window.__loadingTransitionRasterLedger);
  const listen=()=>readStockSelectionAudioProbe(page);
  const selected=assertSelectionBgmContinuous(fighterMusic,pendingMusic);

  const terminal=await until("Incoming #5 never painted actual terminal F26",85,8,rasters,
   rows=>rows.filter(x=>x.atlas===1).length>=incoming.length);
  assert.deepEqual(terminal.map(x=>x.args),incoming,"Incoming actual Canvas frames must be F10–F26 in order.");
  const beforeBuild=await read();
  assert.equal(beforeBuild.stage,"map","Loading must not build before the frame following F26.");
  assert.deepEqual([beforeBuild.transfer?.direction,beforeBuild.transfer?.frame,beforeBuild.transfer?.attached],
   ["in",26,true]);
  assert.equal(assertSelectionBgmContinuous(fighterMusic,await listen()),selected);
  assert(!(await listen()).some(e=>e.id==="loading"),"Loading BGM started before real native loading build.");

  const loading=await until("F26 callback did not construct the real native loading view",28,8,read,
   b=>b.stage==="loading");
  assert.equal(loading.verified,true);
  assert.equal(loading.selectedMap,receipt.selectedMap);
  assert.deepEqual([loading.fighters,loading.assists],[receipt.fighters,receipt.assists]);
  assert.equal(loading.loading?.verified,true);
  assert.deepEqual([loading.phase,loading.loading.phase,loading.loading.jobsDispatched,
   loading.loading.completed,loading.loading.activeJob],["delay","delay",0,0,null],
   "No resource jobs may be faked or marked complete at loading entry.");
  const audioAtBuild=await listen();
  assertSelectionBgmHandsToLoading(fighterMusic,pendingMusic,audioAtBuild);

  const detached=await until("Loading afterBuild did not run outgoing #5 through F61 and detach",90,8,read,
   b=>b.stage==="loading"&&b.transfer?.phase==="loading");
  const ledger=await rasters();
  assert.deepEqual(ledger.filter(x=>x.atlas===1).map(x=>x.args),incoming);
  assert.deepEqual(ledger.filter(x=>x.atlas===2).map(x=>x.args),outgoing,"Outgoing actual Canvas frames must be F45–F60 before blank F61.");
  assert.deepEqual([...new Set(ledger.map(x=>x.atlas))],[1,2],"Expected original two signed #5 timeline atlases only.");
  assert.equal(detached.transfer.frame,61);
  assert.equal(detached.transfer.attached,false);
  const frames=(direction)=>[...new Set(detached.transfer.rows
   .filter(r=>r.direction===direction&&r.attached).map(r=>r.frame))];
  assert.deepEqual(frames("in"),Array.from({length:17},(_,i)=>i+10));
  assert.deepEqual(frames("out"),Array.from({length:17},(_,i)=>i+45));
  assert.equal(detached.loading?.completed,0);
  assert.notEqual(detached.loading?.phase,"ready-boundary");
  const visible=await page.locator('#duel[data-selector-stage="loading"]').boundingBox();
  assert(visible&&visible.width>0&&visible.height>0);
  assert.deepEqual(detached.loading.paint.panels,[
   {id:receipt.fighters[0],seat:1,role:"fighter",x:70,y:85},{id:receipt.assists[0],seat:1,role:"assist",x:40,y:410},
   {id:receipt.fighters[1],seat:2,role:"fighter",x:480,y:85},{id:receipt.assists[1],seat:2,role:"assist",x:525,y:410},
  ]);
  const actualBadges=await page.evaluate(()=>window.__loadingBadgeRasterLedger);
  assert.deepEqual(actualBadges,[[35.25,404],[704.25,404]],
   "Actual LoadingState did not draw the original assist badges in both source positions.");
  const actualChrome=await page.evaluate(()=>window.__loadingChromeRasterLedger());
  if(animated) {
   assert(actualChrome.extents.includes("760×5")&&actualChrome.extents.includes("764×15"),
    "Motion-admitted LoadingState must still draw the original bar leaves.");
  } else assert.deepEqual(actualChrome,{
   extents:["760×5","764×15","800×600","88×20"],
   background:"95159c38e9fffabb379a2637c0df2de695c32daae54bd3fc1324ce04f997772b",
  },"Actual loading chrome draws or original 800×600 opening background pixels are missing.");

  if(file)screenshot=await page.screenshot();
  const finalAudio=await listen();
  assertSelectionBgmHandsToLoading(fighterMusic,pendingMusic,finalAudio);
  const extra=await afterLoading?.({page,read,until,detached,fighterMusic,pendingMusic});
  return {loadingScreenBuilt:true,loadingJobsCompleted:0,playableRematch:false,
   transitionIn:[10,26],transitionOut:[45,61],
   audioTransfer:finalAudio.filter(e=>e.id==="select"||e.id==="loading"),...extra};
 },
});
if(screenshot)await writeFile(file,screenshot,{flag:"wx"});
return result;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))
 console.log(JSON.stringify(await runStockLocalReturnLoading()));
