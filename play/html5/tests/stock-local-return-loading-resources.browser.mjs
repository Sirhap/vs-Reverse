// Real loading resource tranche, not a rematch: actual two wins, physically
// select default Ichigo/Naruto and Kon/Gaara, confirm Xianshi. Exercise the
// fresh signed actor packs, plus optional first-assist Kon; the next unsupported
// assist stays blocked, without any rematch.
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { runStockLocalReturnLoading } from "./stock-local-return-loading.browser.mjs";
import { readStockSelectionAudioProbe,assertSelectionBgmHandsToLoading } from "./stock-selection-audio-probe.mjs";

const url=new URL(process.env.BVN_PREVIEW_URL);
url.searchParams.set("loading-resources","original");
const loadingGarra=process.env.BVN_LOADING_GARRA==="1";
const loadingKon=loadingGarra||process.env.BVN_LOADING_KON==="1";
if(loadingKon)url.searchParams.set("loading-kon","original");
if(loadingGarra)url.searchParams.set("loading-garra","original");
const executions=loadingGarra?4:loadingKon?3:2,nextId=loadingGarra?"xianshi":loadingKon?"garra":"kon";
const konMedia=[
 "kon-actor/manifest.json","kon-actor/actor.png",
 "kon-audio/manifest.json","kon-audio/kon-root-37.wav","kon-audio/kon-root-62.wav",
 "kon-audio/kon-portal.wav","kon-audio/kon-bisha.wav",
 "kon-effects/manifest.json","kon-effects/portal.png","kon-effects/flash.png",
 "kon-owner-buff/manifest.json","kon-owner-buff/grant.png","kon-owner-buff/sustain.png",
].sort();
const garraMedia=[
 "garra-assist/manifest.json","garra-assist/actor.png","garra-assist/attacker.png",
 "garra-audio/manifest.json","garra-audio/garra-root-43.wav","garra-audio/garra-root-47.wav","garra-audio/garra-portal.wav","garra-audio/garra-bisha.wav",
 "garra-hit-audio/manifest.json","garra-hit-audio/garra-type5-hit.wav",
 "garra-effects/manifest.json","garra-effects/hit-type5.png","garra-effects/naruto-portal.png",
].sort();
const sharedGarraMedia=["kon-effects/manifest.json","kon-effects/portal.png","kon-effects/flash.png"];
const output=process.env.BVN_RETURN_LOADING_RESOURCE_SCREENSHOT;
let screenshot=null;
const expectedManifests=["walk","jump","first-j","second-j","guard","local-2p"];
const totals=Object.fromEntries(expectedManifests.map(id=>[id,2]));
const eventKinds=new Set(["load-job","load-progress","load-complete","load-failed",
 "loading-panel-in","loading-panel-hold","loading-ready-boundary"]);
const mechanics=events=>events.filter(e=>eventKinds.has(e.type)).map(e=>[
 e.type,e.job?.id??null,e.job?.kind??null,e.job?.seat??null,e.number??e.value??e.completed??null,
]);

const result=await runStockLocalReturnLoading({
 previewUrl:url,loadingScreenshot:null,defaultFighters:true,
 async setupPage(page){
  await page.addInitScript(loadingKon=>{
   const decode=globalThis.createImageBitmap, receipts=[], konAudio=[];
   function currentJob(){
    const current=window.bvnCharacterSelectEvidence;
    return current?.stage==="loading"?current.loading?.activeJob:null;
   }
   globalThis.createImageBitmap=async function(...args){
    const job=currentJob();
    const bitmap=await Reflect.apply(decode,globalThis,args);
    if(job?.kind==="fighter"||(loadingKon&&job?.kind==="assist"))receipts.push({
     id:job.id,seat:job.seat,width:bitmap.width,height:bitmap.height,blob:args[0] instanceof Blob,
    });
    return bitmap;
   };
   if(loadingKon){
    const proto=OfflineAudioContext.prototype,decodeAudio=proto.decodeAudioData;
    proto.decodeAudioData=function(...args){
     const job=currentJob();
     return Reflect.apply(decodeAudio,this,args).then(result=>{
      if(job?.kind==="assist")konAudio.push({id:job.id,seat:job.seat,rate:result.sampleRate,
       channels:result.numberOfChannels,frames:result.length});
      return result;
     });
    };
   }
   Object.defineProperty(window,"__stockLoadingActorDecodeProbe",{get:()=>receipts.map(row=>({...row}))});
   Object.defineProperty(window,"__stockLoadingKonAudioProbe",{get:()=>konAudio.map(row=>({...row}))});
  },loadingKon);
 },
 async afterLoading({page,read,until,detached,fighterMusic,pendingMusic}){
  assert.deepEqual([detached.fighters,detached.assists,detached.selectedMap],
   [["ichigo","naruto"],["kon","garra"],"xianshi"]);
  assert.deepEqual(mechanics(detached.events),[],"Real resource dispatch began before original initial delay.");
  const fresh=[],attempted=[];
  page.on("request",request=>{
   const path=new URL(request.url()).pathname;
   if(request.resourceType()==="fetch"&&/\/original-assets\//.test(path))attempted.push(path);
  });
  page.on("response",response=>{
   const path=new URL(response.url()).pathname;
   if(response.request().resourceType()==="fetch"&&/\/original-assets\//.test(path))
    fresh.push({path,status:response.status(),serviceWorker:response.fromServiceWorker()});
  });

  await page.clock.runFor(260);
  const early=await read();
  assert.deepEqual([early.loading.phase,early.loading.jobsDispatched,early.loading.completed],["delay",0,0]);
  assert.deepEqual(fresh,[]);
  assert.deepEqual(attempted,[]);
  const boundary=await until("Actual resource jobs did not reach the unsupported "+nextId+" boundary",280,32,read,
   b=>b.stage==="loading"&&!!b.loading?.boundary);
  assert.deepEqual([boundary.loading.jobsDispatched,boundary.loading.completed,boundary.loading.total],[executions,executions,6]);
  assert.equal(boundary.loading.phase,"loading","Unsupported resource must stay a scoped pending boundary, not finish.");
  const nextJob=loadingGarra?{kind:"map",id:"xianshi",seat:null,label:"正在加载场景：现世",hasProgress:false}:
   {kind:"assist",id:nextId,seat:loadingKon?2:1,label:"正在加载辅助角色："+nextId,hasProgress:true};
  assert.deepEqual(boundary.loading.boundary,{
   type:"loading-resource-boundary",
   job:nextJob,
   reason:loadingGarra?"map-not-ported":"assist-not-ported",
  });
  assert.deepEqual(boundary.loading.activeJob,boundary.loading.boundary.job);
  assert.equal(boundary.loading.message,nextJob.label+"("+(executions+1)+"/6)");
  assert.deepEqual(mechanics(boundary.events),[
   ["load-job","ichigo","fighter",1,1],
   ["load-progress","ichigo","fighter",1,1],
   ["load-complete","ichigo","fighter",1,1],
   ["load-job","naruto","fighter",2,2],
   ["load-progress","naruto","fighter",2,1],
   ["load-complete","naruto","fighter",2,2],
   ["load-job","kon","assist",1,3],
   ...(loadingKon?[
    ["load-progress","kon","assist",1,1],
    ["load-complete","kon","assist",1,3],
    ["load-job","garra","assist",2,4],
   ]:[]),
   ...(loadingGarra?[
    ["load-progress","garra","assist",2,1],
    ["load-complete","garra","assist",2,4],
    ["load-job","xianshi","map",null,5],
   ]:[]),
  ],"Original source progress(1) must be immediately followed by each genuine resource completion.");
  const nativeDecodes=await page.evaluate(()=>window.__stockLoadingActorDecodeProbe);
  assert.deepEqual([...new Set(nativeDecodes.map(e=>e.id))],loadingGarra?["ichigo","naruto","kon","garra"]:
   loadingKon?["ichigo","naruto","kon"]:["ichigo","naruto"]);
  for(const [seat,id] of [[1,"ichigo"],[2,"naruto"]]){
   const receipts=nativeDecodes.filter(e=>e.id===id&&e.seat===seat);
   assert(receipts.length>6&&receipts.every(e=>e.blob&&e.width>0&&e.height>0),
    "Missing fresh browser ImageBitmap decode receipts for "+id);
  }
  let konProof=null;
  if(loadingKon){
   const images=nativeDecodes.filter(e=>e.id==="kon");
   assert(images.every(e=>e.seat===1&&e.blob));
   const dims=images.map(e=>e.width+"×"+e.height).sort();
   assert.deepEqual(dims,["136×42","187×1989","420×298","435×268","738×424"]);
   const pcm=(await page.evaluate(()=>window.__stockLoadingKonAudioProbe)).filter(e=>e.id==="kon");
   assert.deepEqual(pcm,[
    {id:"kon",seat:1,rate:11025,channels:1,frames:4130},
    {id:"kon",seat:1,rate:22050,channels:1,frames:35210},
    {id:"kon",seat:1,rate:22050,channels:1,frames:17952},
    {id:"kon",seat:1,rate:11025,channels:1,frames:13248},
   ]);
   const paths=fresh.map(r=>r.path.split("/original-assets/")[1]).filter(p=>p.startsWith("kon-")).sort();
   assert.deepEqual(paths,[...konMedia,...(loadingGarra?sharedGarraMedia:[])].sort(),
    "Only the original Kon packs and Garra's already-source-matched shared effect may be fetched.");
   konProof={imageDecodes:dims,audioDecodes:pcm.length,mediaRequests:konMedia.length};
  }
  let garraProof=null;
  if(loadingGarra){
   const images=nativeDecodes.filter(e=>e.id==="garra");
   assert(images.every(e=>e.seat===2&&e.blob));
   const dims=images.map(e=>e.width+"×"+e.height).sort();
   assert.deepEqual(dims,["62×1513","108×802","756×756","237×138","435×268","738×424"].sort());
   const pcm=(await page.evaluate(()=>window.__stockLoadingKonAudioProbe)).filter(e=>e.id==="garra");
   assert(pcm.every(e=>e.seat===2&&e.channels===1));
   assert.deepEqual(pcm.map(({rate,frames})=>`${rate}/${frames}`).sort(),
    ["22050/11520","11025/4130","22050/8992","11025/13248","11025/9216"].sort());
   const paths=fresh.map(r=>r.path.split("/original-assets/")[1]).filter(p=>p.startsWith("garra-")).sort();
   assert.deepEqual(paths,garraMedia);
   garraProof={imageDecodes:dims,audioDecodes:pcm.length,mediaRequests:paths.length+sharedGarraMedia.length};
  }
  const manifests=Object.fromEntries(expectedManifests.map(id=>[
   id,fresh.filter(r=>r.path.endsWith("/"+id+"/manifest.json")).length,
  ]));
  assert.deepEqual(manifests,totals,"Every original actor pack manifest must actually load for both source jobs.");
  assert(fresh.every(r=>r.status===200&&!r.serviceWorker),"Fresh native resource loads must complete against the private preview.");

  const freshAtBoundary=fresh.length;
  assert.deepEqual([...attempted].sort(),fresh.map(r=>r.path).sort(),
   "All requested resource URLs should have admitted responses; no hidden failed/unfinished fourth fetch.");
  assert(fresh.every(r=>{
   const root=r.path.split("/original-assets/")[1].split("/")[0];
   return expectedManifests.includes(root)||(loadingKon&&konMedia.includes(r.path.split("/original-assets/")[1]))||
    (loadingGarra&&garraMedia.includes(r.path.split("/original-assets/")[1]));
  }),"An unexpected resource (including possible fourth job fetch) was executed.");
  await page.clock.runFor(600);
  const still=await read();
  assert.deepEqual([still.stage,still.loading.completed,still.loading.jobsDispatched,still.loading.boundary],
   ["loading",executions,executions,boundary.loading.boundary],"Unsupported assist must not silently advance to another job or rematch.");
  assert.deepEqual(mechanics(still.events),mechanics(boundary.events));
  assert.deepEqual([attempted.length,fresh.length],[freshAtBoundary,freshAtBoundary],
   "An unsupported next job unexpectedly attempted a network request.");
  const audio=await readStockSelectionAudioProbe(page);
  assertSelectionBgmHandsToLoading(fighterMusic,pendingMusic,audio);
  if(output)screenshot=await page.screenshot();
  return {loadingJobsCompleted:executions,loadingJobsDispatched:executions,playableRematch:false,unsupportedResource:nextId,
   verifiedActorDecodes:nativeDecodes.filter(e=>["ichigo","naruto"].includes(e.id)).length,
   originalManifestLoads:manifests,plannedTotal:still.loading.total,pendingJob:executions+1,
   ...(konProof?{konProof}:{}),...(garraProof?{garraProof}:{})};
 },
});
if(screenshot)await writeFile(output,screenshot,{flag:"wx"});
console.log(JSON.stringify(result));
