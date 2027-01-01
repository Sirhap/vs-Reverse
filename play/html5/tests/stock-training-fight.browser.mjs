// Verify the native Mode40 route through selection, loading and actual combat.
// BVN_DEFAULT_ENTRY=1 also verifies the published cold homepage with no query parameters.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const defaultEntry=process.env.BVN_DEFAULT_ENTRY==="1";
if(defaultEntry)assert.equal(url.search,"");
else {url.searchParams.set("mode","training-fight");url.searchParams.set("touch-menu","original");}
const settingsProof=process.env.BVN_TRAINING_OPTIONS==="1"?await import("./helpers/training-options.mjs"):null;
const quality=settingsProof?"best":process.env.BVN_TRAINING_QUALITY;
const qualityProof=quality?await import("./helpers/training-quality.mjs"):null;
const cityRoute=process.env.BVN_CITY_ROUTE;
const cityProof=cityRoute?await import("./helpers/training-city-journey.mjs"):null;
const multiTouch=process.env.BVN_MOB_MULTI==="1";
const lifecycleTest=process.env.BVN_MOB_LIFECYCLE==="1";
const swordUProof=process.env.BVN_ICHIGO_SWORD_U==="1"?await import("./helpers/verify-training-ichigo-sword-u.mjs"):null;
const villageUProof=process.env.BVN_ICHIGO_VILLAGE_U==="1"?await import("./helpers/verify-training-ichigo-village-u.mjs"):null;
const konohaUProof=process.env.BVN_ICHIGO_KONOHA_U==="1"?await import("./helpers/verify-training-ichigo-konoha-u.mjs"):null;
const forestUProof=process.env.BVN_ICHIGO_FOREST_U==="1"?await import("./helpers/verify-training-ichigo-forest-u.mjs"):null;
const airBreakType=process.env.BVN_ICHIGO_AIR_BREAK;
const airBreakProof=airBreakType?await import("./helpers/verify-training-ichigo-air-break.mjs"):null;
const airRearProof=process.env.BVN_ICHIGO_AIR_REAR==="1"?await import("./helpers/verify-training-ichigo-air-rear.mjs"):null;
const airLowType=process.env.BVN_ICHIGO_AIR_LOW;
const airLowProof=airLowType?await import("./helpers/verify-training-ichigo-air-low.mjs"):null;
const airPriorityProof=process.env.BVN_ICHIGO_AIR_PRIORITY==="1"?await import("./helpers/verify-training-ichigo-air-priority.mjs"):null;
const fallAirProof=process.env.BVN_ICHIGO_FALL_AIR==="1"?await import("./helpers/verify-training-ichigo-fall-air.mjs"):null;
const landingJProof=process.env.BVN_ICHIGO_LANDING_J==="1"?await import("./helpers/verify-training-ichigo-landing-j.mjs"):null;
const flatAirId=process.env.BVN_ICHIGO_FLAT_AIR;
const flatAirMusic=({zoulang:"village",shihunjietongdao:"shandong",jingyantin:"wind",wenquan:"water",yuzhibocun:"village",wuyingcun:"village",shuangji:"wind",pubu:"pubu",louding:"wind"})[flatAirId];
const flatAirOrder=["xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao","jianchang","zoulang","muyecun","wenquan","pubu","louding","yuzhibocun","senlin","wuyingcun"];
if(flatAirId)assert(flatAirMusic&&flatAirOrder.includes(flatAirId));
const flatAirProof=flatAirId?await import("./helpers/verify-training-ichigo-flat-air.mjs"):null;
const swordGuardProof=process.env.BVN_ICHIGO_SWORD_GUARD==="1"?await import("./helpers/verify-training-ichigo-sword-guard.mjs"):null;
const swordAirProof=process.env.BVN_ICHIGO_SWORD_AIR==="1"?await import("./helpers/verify-training-ichigo-sword-air.mjs"):null;
const villageAirProof=process.env.BVN_ICHIGO_VILLAGE_AIR==="1"?await import("./helpers/verify-training-ichigo-village-air.mjs"):null;
const konohaAirProof=process.env.BVN_ICHIGO_KONOHA_AIR==="1"?await import("./helpers/verify-training-ichigo-konoha-air.mjs"):null;
const forestAirProof=process.env.BVN_ICHIGO_FOREST_AIR==="1"?await import("./helpers/verify-training-ichigo-forest-air.mjs"):null;
const mapId=flatAirProof?flatAirId:(swordUProof||swordAirProof||swordGuardProof)?"jianchang":(villageUProof||villageAirProof)?"liuhunjie":(konohaUProof||konohaAirProof)?"muyecun":(forestUProof||forestAirProof)?"senlin":"xianshi";
const mapAudio=flatAirProof?flatAirMusic+"-map":(swordUProof||swordAirProof||swordGuardProof)?"wind-map":konohaUProof||konohaAirProof||villageUProof||villageAirProof?"village-map":"city-map";
const formMode=process.env.BVN_ICHIGO_BANKAI,formProof=formMode?await import("./helpers/training-ichigo-neutral-bankai.mjs"):null;
const superMode=process.env.BVN_ICHIGO_SUPER_BISHA,superProof=superMode?await import("./helpers/training-ichigo-super-bisha.mjs"):null;
const upperMode=process.env.BVN_ICHIGO_UPPER_BISHA,upperProof=upperMode?await import("./helpers/training-ichigo-upper-bisha.mjs"):null;
const firstGuardMode=process.env.BVN_ICHIGO_FIRST_GUARD,firstGuard=firstGuardMode?await import("./helpers/verify-training-ichigo-first-guard.mjs"):null;
const firstBurstMode=process.env.BVN_ICHIGO_FIRST_BURST,firstBurst=firstBurstMode?await import("./helpers/verify-training-ichigo-first-burst.mjs"):null;
const floorDashGrants=process.env.BVN_ICHIGO_FLOOR_DASH_GRANTS==="1"?await import("./helpers/verify-training-ichigo-ground-dash-grants.mjs"):null;
const bishaGrants=process.env.BVN_ICHIGO_BISHA_GRANTS==="1"?await import("./helpers/verify-training-ichigo-bisha-grants.mjs"):null;
const bishaMode=process.env.BVN_ICHIGO_GROUND_BISHA,bishaProof=bishaMode?await import("./helpers/training-ichigo-ground-bisha.mjs"):null;
const uBoundary=process.env.BVN_ICHIGO_U_LOW==="1"?"low":process.env.BVN_ICHIGO_U_REVERSE==="1"?"reverse":null;
const uBoundaryProof=uBoundary?await import("./helpers/verify-training-ichigo-u-boundaries.mjs"):null;
const groundMirror=process.env.BVN_ICHIGO_GROUND_MIRROR==="1"?await import("./helpers/verify-training-ichigo-ground-mirror.mjs"):null;
const downULink=process.env.BVN_ICHIGO_DOWN_U_GROUND_LINK==="1"?await import("./helpers/verify-training-ichigo-down-u-ground-link.mjs"):null;
const j1UProof=process.env.BVN_ICHIGO_J1_U==="1"?await import("./helpers/verify-training-ichigo-j1-u.mjs"):null;
const missingIchigoU=process.env.BVN_ICHIGO_U_MISSING==="1";
const directionalU=process.env.BVN_ICHIGO_DIRECTIONAL_U==="1"?await import("./helpers/training-ichigo-directional-u.mjs"):null;
const uProof=process.env.BVN_ICHIGO_U==="1"?await import("./helpers/verify-training-ichigo-u.mjs"):null;
const badNarutoAir=process.env.BVN_NARUTO_AIR_BAD==="1";
const badNarutoDash=process.env.BVN_NARUTO_DASH_BAD==="1";
const badIchigoDash=process.env.BVN_ICHIGO_DASH_BAD==="1";
if(badNarutoAir||badNarutoDash||badIchigoDash)assert(defaultEntry);
const ichigoDash=process.env.BVN_ICHIGO_TRAINING_AIR_DASH==="1"?await import("./helpers/training-ichigo-air-dash.mjs"):null;
const narutoDash=process.env.BVN_NARUTO_TRAINING_AIR_DASH==="1"?await import("./helpers/training-naruto-air-dash.mjs"):null;
const airUProof=process.env.BVN_ICHIGO_AIR_U==="1"||process.env.BVN_ICHIGO_AIR_U_MISSING==="1"||process.env.BVN_ICHIGO_AIR_U_FOLLOW==="1"||process.env.BVN_ICHIGO_AIR_U_EXTRA==="1"?await import("./helpers/verify-training-ichigo-air-u.mjs"):null;
const missingAirU=process.env.BVN_ICHIGO_AIR_U_MISSING==="1";
const airJProof=process.env.BVN_ICHIGO_AIR_J==="1"||process.env.BVN_ICHIGO_AIR_J_MISSING==="1"||process.env.BVN_ICHIGO_AIR_J_AIR==="1"||process.env.BVN_ICHIGO_AIR_J_GUARD==="1"?await import("./helpers/verify-training-ichigo-air-j.mjs"):null;
const missingAirJ=process.env.BVN_ICHIGO_AIR_J_MISSING==="1";
const ichigoAir=process.env.BVN_ICHIGO_TRAINING_AIR_K==="1"?await import("./helpers/training-ichigo-air-k.mjs"):null;
const narutoDrop=process.env.BVN_NARUTO_TRAINING_ROOF_DROP==="1"?await import("./helpers/training-naruto-roof-drop.mjs"):null;
const narutoAir=process.env.BVN_NARUTO_TRAINING_AIR_K==="1"?await import("./helpers/training-naruto-air-k.mjs"):null;
const mutualThrowMode=process.env.BVN_TRAINING_NARUTO_THROW1,mutualThrowProof=mutualThrowMode?await import("./helpers/training-naruto-throw1.mjs"):null;
const ichigoThrowCounter=process.env.BVN_ICHIGO_THROW_COUNTER==="1"?await import("./helpers/training-ichigo-throw-counter.mjs"):null;
const ichigoDirectional=process.env.BVN_ICHIGO_TRAINING_DIRECTIONAL_J==="1"?await import("./helpers/training-ichigo-directional-j.mjs"):null;
const ichigoZero=process.env.BVN_ICHIGO_TRAINING_ZERO_J==="1"?await import("./helpers/training-ichigo-zero-j.mjs"):null;
const narutoZero=process.env.BVN_NARUTO_TRAINING_ZERO_J==="1"?await import("./helpers/training-naruto-zero-j.mjs"):null;
const narutoDirectional=process.env.BVN_NARUTO_TRAINING_DIRECTIONAL_J==="1"?await import("./helpers/training-naruto-directional-j.mjs"):null;
const thirdJProof=process.env.BVN_ICHIGO_J3==="1"||process.env.BVN_ICHIGO_J3_MISSING==="1"?await import("./helpers/verify-training-ichigo-third-j.mjs"):null;
const upUProof=process.env.BVN_ICHIGO_UP_U==="1"||process.env.BVN_ICHIGO_UP_U_MISSING==="1"||process.env.BVN_ICHIGO_UP_U_EXTRA==="1"||process.env.BVN_ICHIGO_UP_U_FOLLOW==="1"?await import("./helpers/verify-training-ichigo-up-u.mjs"):null;
const missingUpU=process.env.BVN_ICHIGO_UP_U_MISSING==="1";
const downUProof=process.env.BVN_ICHIGO_DOWN_U==="1"||process.env.BVN_ICHIGO_DOWN_U_MISSING==="1"||process.env.BVN_ICHIGO_DOWN_U_CHAIN==="1"||process.env.BVN_ICHIGO_DOWN_U_EXTRA==="1"?await import("./helpers/verify-training-ichigo-down-u.mjs"):null;
const missingDownU=process.env.BVN_ICHIGO_DOWN_U_MISSING==="1";
const upJProof=process.env.BVN_ICHIGO_UP_J==="1"||process.env.BVN_ICHIGO_UP_J_MISSING==="1"||process.env.BVN_ICHIGO_UP_J_CHAIN==="1"||process.env.BVN_ICHIGO_UP_J_GUARD==="1"?await import("./helpers/verify-training-ichigo-up-j.mjs"):null;
const missingUpJ=process.env.BVN_ICHIGO_UP_J_MISSING==="1";
const downJProof=process.env.BVN_ICHIGO_DOWN_J==="1"||process.env.BVN_ICHIGO_DOWN_J_MISSING==="1"||process.env.BVN_ICHIGO_DOWN_J_GUARD==="1"||process.env.BVN_ICHIGO_DOWN_J_CHAIN==="1"?await import("./helpers/verify-training-ichigo-down-j.mjs"):null;
const missingDownJ=process.env.BVN_ICHIGO_DOWN_J_MISSING==="1";
const missingJ3=process.env.BVN_ICHIGO_J3_MISSING==="1";
const chainProof=process.env.BVN_ICHIGO_CHAIN==="1"?await import("./helpers/verify-training-ichigo-chain.mjs"):null;
const viewport=process.env.BVN_MOB_PORTRAIT==="1"?{width:390,height:844}:{width:844,height:390};
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
async function run(){
  const c=await b.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  let rejectedU=0,rejectedAir=0,rejectedThrow=0;
  const missingThrow2=process.env.BVN_ICHIGO_THROW2_MISSING==="1";
  const missingThrow=process.env.BVN_ICHIGO_THROW_MISSING==="1";
  await c.route("**/*",r=>{
    const u=new URL(r.request().url());
    if(process.env.BVN_REPRESENTATIVE_GHOST_EFFECT==="missing"&&u.pathname.endsWith("/stock-ghost-step-fx/ghost-step.wav"))return r.fulfill({status:200,contentType:"audio/wav",body:"bad"});
    if(missingThrow2&&u.pathname.endsWith("/stock-ichigo-throw2/ichigo.png")){rejectedThrow++;return r.abort();}
    if(missingThrow&&u.pathname.endsWith("/stock-ichigo-throw/ichigo.png")){rejectedThrow++;return r.abort();}
    if(badIchigoDash&&u.pathname.endsWith("/stock-ground-dash/ichigo.png")){rejectedAir++;return r.abort();}
    if(badNarutoDash&&u.pathname.endsWith("/stock-air-dash-fx/air.png")){rejectedAir++;return r.abort();}
    if(badNarutoAir&&u.pathname.endsWith("/stock-rukia-shikai-jump/air.png")){rejectedAir++;return r.abort();}
    if(missingUpU&&u.pathname.endsWith("/stock-ichigo-up-u/actor.png"))return r.abort();
    if(missingDownU&&u.pathname.endsWith("/stock-ichigo-down-u/actor.png"))return r.abort();
    if(missingUpJ&&u.pathname.endsWith("/stock-ichigo-up-j/actor.png"))return r.abort();
    if(missingDownJ&&u.pathname.endsWith("/stock-ichigo-down-j/actor.png"))return r.abort();
    if(missingJ3&&u.pathname.endsWith("/stock-ichigo-third-j/actor.png"))return r.abort();
    if(missingIchigoU&&u.pathname.endsWith("/stock-ichigo-ground-u/projectile.png")){rejectedU++;return r.abort();}
    return u.origin===url.origin?r.continue():r.abort();
  });
  const p=await c.newPage(), errors=[];
  if(process.env.BVN_REPRESENTATIVE_JUMP_GRANTS==="1"){const {observeIchigoJumpGrants}=await import("./helpers/representative-ichigo-jump-grants.mjs");await p.addInitScript(observeIchigoJumpGrants);}
  if(process.env.BVN_REPRESENTATIVE_GHOST_STEP==="coexist"){const {observeGhostCoexist}=await import("./helpers/representative-ghost-coexist.mjs");await p.addInitScript(observeGhostCoexist);}
  if(process.env.BVN_REPRESENTATIVE_GHOST_EFFECT){const {observeRepresentativeGhostEffect}=await import("./helpers/representative-ghost-effect.mjs");await p.addInitScript(observeRepresentativeGhostEffect);}
  if(quality)await qualityProof.observeQuality(p);
  if(cityRoute)await p.addInitScript(cityProof.observeCityPaint);
  if(upUProof)await p.addInitScript(upUProof.observeIchigoUpU);
  if(downUProof)await p.addInitScript(downUProof.observeIchigoDownU);
  if(upJProof)await p.addInitScript(upJProof.observeIchigoUpJ);
  if(downJProof)await p.addInitScript(downJProof.observeIchigoDownJ);
  if(thirdJProof)await p.addInitScript(thirdJProof.observeIchigoThirdJ);
  if(chainProof)await p.addInitScript(chainProof.observeIchigoChain);
  if(ichigoDash)await p.addInitScript(ichigoDash.observeIchigoAirDash);
  if(narutoDash)await p.addInitScript(narutoDash.observeNarutoAirDash);
  if(narutoDrop)await p.addInitScript(narutoDrop.observeNarutoAirK);
  if(airUProof)await p.addInitScript(airUProof.observeIchigoAirU);
  if(missingAirU)await p.route("**/stock-ichigo-air-u/actor.png",r=>r.abort());
  if(formProof){await p.addInitScript(formProof.observe);if(formMode==="half-missing")await p.route("**/stock-ichigo-half-transform/transform.png",r=>r.abort());if(formMode==="down-missing")await p.route("**/stock-ichigo-wanjie-down-j/actor.png",r=>r.abort());if(formMode==="j3-missing")await p.route("**/stock-ichigo-wanjie-j3/actor.png",r=>r.abort());if(formMode==="j2-missing")await p.route("**/stock-ichigo-wanjie-j2/actor.png",r=>r.abort());if(formMode==="missing")await p.route("**/stock-ichigo-bankai-transform/face.png",r=>r.abort());}
  if(superProof){await p.addInitScript(superProof.observeIchigoSuper);if(superMode==="missing")await p.route("**/stock-ichigo-super-bisha/face.png",r=>r.abort());}
  if(upperProof){await p.addInitScript((await import("./helpers/training-ichigo-ground-bisha.mjs")).observeIchigoBisha);await p.addInitScript(upperProof.observeIchigoUpper);if(upperMode==="missing")await p.route("**/stock-ichigo-upper-bisha/upper.png",r=>r.abort());}
  if(firstGuard)await p.addInitScript(firstGuard.observeIchigoFirstGuard);
  if(firstBurst)await p.addInitScript(firstBurst.observeIchigoFirstBurst);
  if(floorDashGrants)await p.addInitScript(floorDashGrants.observeIchigoFloorDash);
  if(bishaGrants)await p.addInitScript(bishaGrants.observeIchigoBisha);
  if(bishaProof){await p.addInitScript(bishaProof.observeIchigoBisha);if(bishaMode==="missing")await p.route("**/stock-ichigo-ground-bisha/actor.png",r=>r.abort());}
  if(airJProof)await p.addInitScript(airJProof.observeIchigoAirJ);
  if(missingAirJ||ichigoAir)await p.route("**/stock-ichigo-air-j/actor.png",r=>r.abort());
  if(ichigoAir)await p.addInitScript(ichigoAir.observeIchigoAirK);
  if(narutoAir)await p.addInitScript(narutoAir.observeNarutoAirK);
  if(narutoZero)await p.addInitScript(narutoZero.recordNarutoJ1Audio);
  if(ichigoZero)await p.addInitScript(ichigoZero.observeIchigoZeroJ);
  if(mutualThrowProof)await p.addInitScript(mutualThrowProof.observeTrainingNarutoThrow1);
  if(ichigoThrowCounter)await p.addInitScript(ichigoThrowCounter.observeIchigoThrowCounter);
  if(ichigoDirectional)await p.addInitScript(ichigoDirectional.observeTrainingIchigoDirectionalJ);
  if(narutoDirectional){await p.addInitScript(narutoDirectional.recordNarutoJ1Audio);await p.addInitScript(narutoDirectional.observeTrainingNarutoDirectionalJ);}
  if(directionalU)await p.addInitScript(directionalU.observeIchigoU);
  if(uProof)await p.addInitScript(uProof.observeIchigoU);
  if(j1UProof)await p.addInitScript(j1UProof.observeIchigoU);
  if(downULink)await p.addInitScript(downULink.observeIchigoU);
  if(groundMirror)await p.addInitScript(groundMirror.observeIchigoGroundMirror);
  if(uBoundaryProof)await p.addInitScript(uBoundaryProof.observeIchigoU);
  if(airBreakProof)await p.addInitScript(airBreakProof.observeIchigoAirBreak);
  if(airRearProof)await p.addInitScript(airRearProof.observeIchigoAirRear);
  if(airLowProof)await p.addInitScript(airLowProof.observeIchigoAirLow);
  if(airPriorityProof)await p.addInitScript(airPriorityProof.observeIchigoAirPriority);
  if(fallAirProof)await p.addInitScript(fallAirProof.observeIchigoFallAir);
  if(landingJProof)await p.addInitScript(landingJProof.observeIchigoLandingJ);
  if(flatAirProof){await p.addInitScript(flatAirProof.observeIchigoFlatAir);if(flatAirMusic==="wind")await p.addInitScript(flatAirProof.observeJianchang);}
  if(swordGuardProof){await p.addInitScript(swordGuardProof.observeIchigoSwordGuard);await p.addInitScript(swordGuardProof.observeJianchang);}
  if(swordAirProof){await p.addInitScript(swordAirProof.observeIchigoForestAir);await p.addInitScript(swordAirProof.observeJianchang);}
  if(villageAirProof)await p.addInitScript(villageAirProof.observeIchigoForestAir);
  if(konohaAirProof)await p.addInitScript(konohaAirProof.observeIchigoForestAir);
  if(forestAirProof)await p.addInitScript(forestAirProof.observeIchigoForestAir);
  if(forestUProof)await p.addInitScript(forestUProof.observeIchigoU);
  if(konohaUProof){await p.addInitScript(konohaUProof.observeIchigoU);await p.addInitScript(konohaUProof.observeKonohaPaint);}
  if(villageUProof){await p.addInitScript(villageUProof.observeIchigoU);await p.addInitScript(villageUProof.observeVillagePaint);}
  if(swordUProof){await p.addInitScript(swordUProof.observeIchigoU);await p.addInitScript(swordUProof.observeJianchang);}
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const voices=[],proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
    const name=n=>{
      const a=n.buffer;if(!a)return null;
      if(n.loop&&a.sampleRate===16000&&a.numberOfChannels===2){
        if(a.length===893952)return "op";
        if(a.length===929088)return "select";
        if(a.length===991872)return "loading";
        if(a.length===488448)return "pubu-map";
        if(a.length===542592)return "water-map";
        if(a.length===479808)return window.__windBuffers?.has(a)?"wind-map":"city-map";
      }
      if(n.loop&&a.sampleRate===22050&&a.numberOfChannels===2&&a.length===661248)return "village-map";
      if(n.loop&&a.sampleRate===22050&&a.numberOfChannels===2&&a.length===354816)return "shandong-map";
      if(a.sampleRate===22050&&a.numberOfChannels===1){
        return ({37216:"opener",6341:"focus",13750:"confirm"})[a.length]??null;
      }
      return null;
    };
    proto.start=function(...a){const k=name(this);if(k)voices.push(["start",k,this.context.state]);return Reflect.apply(start,this,a);};
    proto.stop=function(...a){const k=name(this);if(k)voices.push(["stop",k,this.context.state]);return Reflect.apply(stop,this,a);};
    Object.defineProperty(window,"__bvnTitleAudioProof",{get:()=>voices.slice()});
  });
  const sourceAudioProof=process.env.BVN_EVID_AUDIO==="1";
  if(sourceAudioProof)await p.addInitScript(()=>{
    const active=new WeakMap(),rows=[],proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
    const signatures={"44100/1/8064":73,"22050/1/7423":27};
    proto.start=function(...args){
      const b=this.buffer,id=b&&!this.loop&&signatures[[b.sampleRate,b.numberOfChannels,b.length].join("/")];
      if(id){
        const row={id,rate:b.sampleRate,channels:b.numberOfChannels,samples:b.length,duration:b.duration,
          startedAt:this.context.currentTime,state:this.context.state,explicitStops:0,endedAfter:null};
        rows.push(row);active.set(this,row);
        this.addEventListener("ended",()=>{row.endedAfter=this.context.currentTime-row.startedAt;},{once:true});
      }
      return Reflect.apply(start,this,args);
    };
    proto.stop=function(...args){const row=active.get(this);if(row)row.explicitStops++;return Reflect.apply(stop,this,args);};
    Object.defineProperty(window,"__bvnFirstJAudioProof",{get:()=>rows.map(r=>({...r}))});
    const canvasProto=CanvasRenderingContext2D.prototype,clear=canvasProto.clearRect,draw=canvasProto.drawImage;
    let frame=[],hitFrames=[];
    const isFirstJ=r=>r[0]==="ichigo-j"&&r[1][1]===97;
    canvasProto.clearRect=function(...a){
      if(this.canvas.id==="duel"&&a[0]===0&&a[1]===0&&a[2]===800&&a[3]===600){
        if(frame.some(isFirstJ))hitFrames.push(frame);
        hitFrames=hitFrames.slice(-20);frame=[];
      }
      return Reflect.apply(clear,this,a);
    };
    const dimensions={"800/600":"bg","1000/397":"map","30/229":"front-post","79/48":"front-panel","102/291":"ichigo-j"};
    canvasProto.drawImage=function(image,...a){
      if(this.canvas.id==="duel"){
        const id=dimensions[`${image.width}/${image.height}`];
        if(id){const m=this.getTransform();frame.push([id,a,[m.a,m.b,m.c,m.d,m.e,m.f]]);}
      }
      return Reflect.apply(draw,this,[image,...a]);
    };
    Object.defineProperty(window,"__bvnSceneDrawProof",{get:()=>[...hitFrames,...(frame.some(isFirstJ)?[frame]:[])]});
  });
  const now=Date.UTC(2026,0,1);
  await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
  assert((await p.goto(url.href)).ok());
  const cdp=await c.newCDPSession(p);
  const read=()=>p.evaluate(()=>({title:window.bvnStockTitleEvidence,select:window.bvnCharacterSelectEvidence,
    battle:window.bvnStockTrainingFightEvidence?.combatAdmission===true,ready:document.querySelector("#duel")?.dataset.renderer,
    notice:document.querySelector("#asset-status")?.textContent,audio:window.__bvnTitleAudioProof}));
  const until=async(fn,label)=>{
    for(let i=0;i<(defaultEntry?800:400);i++){
      const w=await read();if(fn(w))return w;
      if(errors.length)throw new Error(errors.join("; "));
      await p.clock.runFor(12);await sleep(8);
    }
    throw new Error(label+" "+JSON.stringify(await read()));
  };
  const tap=async(x,y,id)=>{
    const rect=await p.locator("#duel").boundingBox();assert(rect?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(rect.x+x*rect.width/800),y:Math.round(rect.y+y*rect.height/600),
    }]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  let idle;
  if(defaultEntry){
    const settled=await until(w=>w.title?.boot?.button&&Math.abs(w.title.boot.panelY-100)<.01&&w.title.rootFrame===50,"Default Logo/UPDATE did not settle");
    const button=settled.title.boot.button;
    await tap(button.x+(button.width??button.w)/2,button.y+(button.height??button.h)/2,22);
    idle=await until(w=>w.title?.titleInput&&w.title.rootFrame===50&&w.title.boot?.phase!==settled.title.boot.phase,"Default UPDATE did not dismiss");
    assert.equal(idle.ready,"native-html5");
    assert(!idle.select&&!idle.battle);
    assert(idle.audio.some(a=>a[0]==="start"&&a[1]==="op"),"Cold entry did not start title BGM");
  }else{
    const start=await until(w=>w.title,"Original title did not build");
    assert.equal(start.ready,"native-html5");
    assert(!start.title.titleInput&&!start.select&&!start.battle);
    assert.deepEqual(start.audio,[]);
    await tap(390,300,1);
    assert.equal((await read()).title.phase,"title","Early title gesture skipped standby");
    assert(!(await read()).audio.some(a=>a[1]==="opener"));
    idle=await until(w=>w.title.titleInput&&w.title.rootFrame===50&&w.title.drawn?.stage==="title-hold","F50 authored title hold missing");
  }
  assert(await p.locator("[data-round-start]").isHidden(),"Artificial second entry button exists");
  assert(idle.title.rows.length===0&&!idle.select);
  const titleShot=process.env.BVN_TITLE_WAIT_SCREENSHOT?await p.screenshot():null;
  await tap(390,300,2);
  const opening=(await read()).title;
  assert.equal(opening.phase,"menu-opening");
  assert.equal(opening.rootFrame,65);
  const open=await until(w=>w.title.menuInput&&w.title.rootFrame===75&&w.title.drawn?.stage==="menu-hold","Original menu never became active");
  if(defaultEntry)assert(open.audio.some(a=>a[0]==="start"&&a[1]==="opener"),"Menu opener voice missing");
  else assert.deepEqual(open.audio.slice(0,2),[["start","op","running"],["start","opener","running"]]);
  assert.equal(open.title.focus,null);
  if(lifecycleTest){const {verifyTitleLifecycle}=await import("./helpers/verify-training-lifecycle.mjs");await verifyTitleLifecycle(p,cdp,read);}
  const tapRow=async(key,id)=>{
    const w=await read(),row=w.title.rows.find(row=>row.key===key);
    assert(row&&row.y<590,"Original visible row unavailable: "+key);
    await tap(row.x+row.width/2,row.y+row.height/2,id);
  };
  const configuredLife=process.env.BVN_TRAINING_LIFE==="1",configuredTime=process.env.BVN_TRAINING_TIME==="1";
  if(settingsProof){
    assert(defaultEntry);await settingsProof.configure({p,tapRow,until,tap});
  }else if(quality){assert(defaultEntry);await qualityProof.setQuality({p,level:quality,tapRow,until,tap});}
  if(configuredLife||configuredTime){
    assert(defaultEntry);
    await tapRow("option",31);await p.clock.runFor(220);await tapRow("option",32);await p.clock.runFor(1150);
    const press=async(code,count=1)=>{for(let i=0;i<count;i++)await p.keyboard.press(code);};
    await press("s",4);
    if(configuredLife)await press("d");
    if(configuredTime){await press("s");await press("a");}
    await press("s",configuredTime?4:5);await press("j");
    await until(w=>w.title.titleInput,"Applied ordinary fight preferences");
    if(configuredLife)assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-fighter-life")),"2");
    if(configuredTime)assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-fight-time")),"30");
    await tap(390,300,33);await until(w=>w.title.menuInput,"Training menu after OPTION");
  }
  await p.evaluate(()=>Object.defineProperty(window,"__trainingCanvas",{value:document.querySelector("#duel")}));
  await tapRow("training",3);
  const focus=(await read()).title;
  assert(focus.focus===3||focus.focus==="training");
  assert.equal(focus.phase,"ready");
  assert(!(await read()).select,"First Training touch must only focus");
  await p.clock.runFor(210);
  const menuShot=process.env.BVN_TITLE_MENU_SCREENSHOT?await p.screenshot():null;
  await tapRow("training",4);
  assert.equal((await read()).title.phase,"confirm");
  await p.clock.runFor(780);
  assert(!(await read()).select,"Mode40 opened before actual source confirmation delay");
  if(badNarutoAir||badNarutoDash||badIchigoDash){
    for(let i=0;i<1000&&!(await p.locator("#asset-status").textContent()).includes("暂时无法进入练习");i++){
      await p.clock.runFor(20);await sleep(5);
    }
    assert(rejectedAir>0);assert.match(await p.locator("#asset-status").textContent(),/暂时无法进入练习/);
    assert(!(await read()).select&&!(await read()).battle);assert.deepEqual(errors,[]);
    console.log(JSON.stringify({[badIchigoDash?"missingIchigoDashArt":badNarutoDash?"missingNarutoDashFx":"missingNarutoAirFx"]:true,selector:false,battle:false}));
  }else{
  const boardEntry=await until(w=>w.select?.mode===40&&w.select.stage==="fighter"&&w.select.phase==="enter",
    "No same-page original Mode40 selector");
  assert(!boardEntry.select.inputReady&&!boardEntry.battle);
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert(await p.locator("[data-round-start]").isHidden());
  const ready=await until(w=>w.select.mode===40&&w.select.inputReady,"Original Training fighter board never unlocked");
  assert(ready.select.verified);
  assert.deepEqual(ready.select.focus,[0,9]);
  if(lifecycleTest){const {verifySelectorLifecycle}=await import("./helpers/verify-training-lifecycle.mjs");await verifySelectorLifecycle(p,cdp,read);}
  await tap(40,125,5);
  const p1=await until(w=>w.select.seats[0].frame===13&&!w.select.seats[1].hidden,
    "Ichigo confirmation did not pass focus on same fighter board");
  assert.equal(p1.select.seats[0].id,"ichigo");
  assert.deepEqual([p1.select.seats[1].slot,p1.select.seats[1].frame],[9,null]);
  await tap(750,125,6);
  const p2=await until(w=>w.select.seats[1].frame===5,"Real P1 touch did not lock Naruto as training target");
  assert.equal(p2.select.seats[1].id,"naruto");
  assert.equal(p2.select.mode,40);
  await p.clock.runFor(200);
  assert(!(await read()).select.inputReady&&!((await read()).battle),"Second selection prematurely entered assist/battle");
  const assist=await until(w=>w.select.mode===40&&w.select.stage==="assist"&&w.select.inputReady,
    "Mode40 never reached genuine original assist reveal");
  assert(!assist.battle);
  assert.deepEqual(assist.select.focus,[0,9]);
  await tap(40,125,7);
  const a1=await until(w=>w.select.seats[0].frame===13&&!w.select.seats[1].hidden,"No authored Kon training assist selection");
  assert.equal(a1.select.seats[0].id,"kon");
  assert(a1.select.events.some(e=>e.type==="training-assist-turn"&&e.inputSeat===1&&e.mode===40));
  await tap(750,125,8);
  const a2=await until(w=>w.select.seats[1].frame===5,"No authored Garra training assist selection");
  assert.equal(a2.select.seats[1].id,"garra");
  const map=await until(w=>w.select.mode===40&&w.select.stage==="map"&&w.select.inputReady,
    "Original Training route never reached selection-only map");
  assert.deepEqual([map.select.fighters,map.select.assists,map.select.mapId],
    [["ichigo","naruto"],["kon","garra"],"random"]);
  const tapZone=(z,id)=>tap(z.x+z.width/2,z.y+z.height/2,id);
  await tapZone(map.select.mapPaint.hitZones.right,9);
  if(flatAirProof||forestUProof||forestAirProof||konohaUProof||konohaAirProof||villageUProof||villageAirProof||swordUProof||swordAirProof||swordGuardProof){
    assert(defaultEntry);
    const extra=flatAirProof?flatAirOrder.slice(0,flatAirOrder.indexOf(flatAirId)):(villageUProof||villageAirProof)?["xianshi"]:["xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao",...((swordUProof||swordAirProof||swordGuardProof)?[]:["jianchang","zoulang",...((forestUProof||forestAirProof)?["muyecun","wenquan","pubu","louding","yuzhibocun"]:[])])];
    for(const [i,id] of extra.entries()){const step=await until(w=>w.select.mapId===id,"Original map "+id);await tapZone(step.select.mapPaint.hitZones.right,40+i);}
  }
  const chosen=await until(w=>w.select.mapId===mapId,"Original right control did not select "+mapId);
  await tapZone(chosen.select.mapPaint.hitZones.center,10);
  const covered=await until(w=>w.select.mode===40&&w.select.transfer,"Signed map→loading transfer absent");
  assert(!covered.battle);
  const loading=await until(w=>w.select.mode===40&&w.select.stage==="loading"&&w.select.loading,
    "Original Mode40 loading panel did not build");
  assert.deepEqual([loading.select.loading.mode,loading.select.loading.completed,loading.select.selectedMap],
    [40,0,mapId]);
  assert(!loading.battle);
  const readyLoading=await until(w=>w.select.loading?.phase==="ready-boundary"&&w.select.loading.completed===6,
    "Mode40 loading did not report six genuine job callbacks");
  const jobs=readyLoading.select.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]);
  assert.deepEqual(jobs,[["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],
    ["map",mapId],["fight-bgm",null]]);
  assert.equal(readyLoading.select.loading.panelY,80);
  const training=()=>p.evaluate(()=>{
    const f=window.bvnStockTrainingFightEvidence;
    if(!f)return null;
    const {rows,...meta}=f;return {...meta,last:rows?.at(-1)};
  });
  const waitFight=async(fn,label)=>{
    for(let i=0;i<1000;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const f=await training();if(f&&fn(f.last,f))return f;
      await p.clock.runFor(10);await sleep(4);
    }
    throw new Error(label+" "+JSON.stringify(await training()));
  };
  const init=await waitFight((r,f)=>f.mode===40&&r&&r.p1?.qi===300&&r.p2?.qi===300,
    "Source Training battle did not actually build from original loading");
  const born=init.last;
  if(process.env.BVN_REPRESENTATIVE_JUMP_GRANTS==="1"){assert(defaultEntry);const {verifyIchigoJumpGrants}=await import("./helpers/representative-ichigo-jump-grants.mjs");await verifyIchigoJumpGrants({p,cdp,waitFight});assert.deepEqual(errors,[]);return;}
  if(process.env.BVN_REPRESENTATIVE_GHOST_STEP==="coexist"){
    assert(defaultEntry);const {verifyRepresentativeGhostCoexist}=await import("./helpers/representative-ghost-coexist.mjs");
    await verifyRepresentativeGhostCoexist({p,cdp,waitFight});assert.deepEqual(errors,[]);return;
  }

  if(process.env.BVN_REPRESENTATIVE_GHOST_EFFECT){
    assert(defaultEntry);const {verifyRepresentativeGhostEffect}=await import("./helpers/representative-ghost-effect.mjs");
    await verifyRepresentativeGhostEffect({p,waitFight,missing:process.env.BVN_REPRESENTATIVE_GHOST_EFFECT==="missing"});
    assert.deepEqual(errors,[]);return;
  }

  if(process.env.BVN_REPRESENTATIVE_GHOST_STEP==="vertical"){
    assert(defaultEntry);
    const {verifyRepresentativeGhostVertical}=await import("./helpers/representative-ghost-vertical.mjs");
    await verifyRepresentativeGhostVertical({p,cdp,waitFight});
    assert.deepEqual(errors,[]);return;
  }

  if(process.env.BVN_REPRESENTATIVE_GHOST_STEP==="1"){
    assert(defaultEntry);
    const {verifyRepresentativeGhostStep}=await import("./helpers/representative-ghost-step.mjs");
    await verifyRepresentativeGhostStep({p,waitFight});
    assert.deepEqual(errors,[]);return;
  }

  if(process.env.BVN_REPRESENTATIVE_MOVE_LIST==="1"){
    assert(defaultEntry);
    const {verifyRepresentativeMoveList}=await import("./helpers/representative-move-list.mjs");
    await verifyRepresentativeMoveList({p,id:"ichigo",readPause:async()=>(await training())?.pause});
    assert.deepEqual(errors,[]);return;
  }

  if(missingIchigoU){
    assert(defaultEntry&&rejectedU>0);
    assert(await p.locator('#local-duel-controls [data-key="KeyU"]').isHidden());
    await p.keyboard.down("u");await p.clock.runFor(500);await p.keyboard.up("u");
    const trace=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
    assert(trace.every(r=>r.p1.frame===1&&!r.groundUShots?.length));
    console.log(JSON.stringify({ichigoUWithheld:true,rejectedU,skillHidden:true,baseBattleAdmitted:true}));
  }
  assert.deepEqual([born.p1.hp,born.p2.hp],[1000,1000]);
  assert.equal(born.clockTime??born.time??init.hud?.time??null,null,"Training requires original infinite time");
  assert(!born.movie&&!born.roundOpening&&!born.cpu);
  const transfer=init.transfer??init.receipt??init.boundary;
  assert.equal(transfer?.sourceFrame,26);
  assert.equal(born.actionEnabled,true);
  if(defaultEntry)assert(await p.locator("#offline-panel").isHidden(),"Offline download utility covers the battle HUD");
  assert.equal(init.hud?.timer,"infinity");
  assert.equal(init.mapMusic,flatAirProof?flatAirMusic:konohaUProof||konohaAirProof||villageUProof||villageAirProof?"village":forestUProof||forestAirProof||swordUProof||swordAirProof||swordGuardProof?"wind":"city");
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert(await p.locator("[data-round-start]").isHidden(),"Unexpected synthetic battle Start control");
  const audioAtEntry=(await read()).audio;
  assert.deepEqual(audioAtEntry.filter(a=>["op","select","loading",mapAudio].includes(a[1])),
    [...(Array((quality&&!settingsProof?1:0)+(configuredLife||configuredTime?1:0)).fill([["start","op","running"],["stop","op","running"]]).flat()),
      ["start","op","running"],["stop","op","running"],["start","select","running"],["stop","select","running"],
      ["start","loading","running"],["stop","loading","running"],["start",mapAudio,"running"]]);
  if(settingsProof){
    await settingsProof.verify({p,born,waitFight});await qualityProof.assertQualityPixels(p,quality);
    assert.deepEqual(errors,[]);
  }else if(process.env.BVN_DUAL_ASSISTS==="1"){
    assert(defaultEntry);
    const {verifyDualAssists}=await import("./helpers/training-dual-assists.mjs");
    await verifyDualAssists({p,cdp,waitFight,born});assert.deepEqual(errors,[]);
  }else if(lifecycleTest){
    const {verifyFightLifecycle}=await import("./helpers/verify-training-lifecycle.mjs");
    await verifyFightLifecycle(p,cdp,waitFight,born);assert.deepEqual(errors,[]);
  }else if(airBreakProof){
    await airBreakProof.verifyIchigoAirBreak({p,cdp,waitFight,which:airBreakType});assert.deepEqual(errors,[]);
  }else if(airRearProof){
    await airRearProof.verifyIchigoAirRear({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(airLowProof){
    await airLowProof.verifyIchigoAirLow({p,waitFight,which:airLowType});assert.deepEqual(errors,[]);
  }else if(airPriorityProof){
    await airPriorityProof.verifyIchigoAirPriority({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(fallAirProof){
    await fallAirProof.verifyIchigoFallAir({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(landingJProof){
    await landingJProof.verifyIchigoLandingJ({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(flatAirProof){
    await flatAirProof.verifyIchigoFlatAir({p,cdp,waitFight,mapId});assert.deepEqual(errors,[]);
  }else if(swordGuardProof){
    await swordGuardProof.verifyIchigoSwordGuard({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(swordAirProof){
    await swordAirProof.verifyIchigoSwordAir({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(swordUProof){
    await swordUProof.verifyTrainingIchigoSwordU({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(villageAirProof){
    await villageAirProof.verifyIchigoVillageAir({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(villageUProof){
    await villageUProof.verifyTrainingIchigoVillageU({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(konohaAirProof){
    await konohaAirProof.verifyIchigoKonohaAir({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(konohaUProof){
    await konohaUProof.verifyTrainingIchigoKonohaU({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(forestAirProof){
    await forestAirProof.verifyIchigoForestAir({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(forestUProof){
    await forestUProof.verifyTrainingIchigoForestU({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(uBoundaryProof){
    assert(defaultEntry);
    if(uBoundary==="low")await uBoundaryProof.verifyTrainingIchigoULow({p,waitFight});
    else await uBoundaryProof.verifyTrainingIchigoUReverse({p,cdp,waitFight,born});
    assert.deepEqual(errors,[]);
  }else if(formMode==="reopen"){
    assert(defaultEntry);
    const {verifyFormReopen}=await import("./helpers/training-form-reopen.mjs");
    await verifyFormReopen({p,waitFight,until,tap,tapRow,tapZone});
    assert.deepEqual(errors,[]);
  }else if(formMode==="gates"){
    assert(defaultEntry);
    const {verifyFormGates}=await import("./helpers/training-form-assist.mjs");
    await verifyFormGates({p,waitFight,born});assert.deepEqual(errors,[]);
  }else if(formMode==="assist"){
    assert(defaultEntry);
    await formProof.verify({p,cdp,waitFight,born});
    const {verifyFormAssist}=await import("./helpers/training-form-assist.mjs");
    await verifyFormAssist({p,cdp,waitFight});
    assert.deepEqual(errors,[]);
  }else if(formProof){assert(defaultEntry);await (formMode?.startsWith("half")?formProof.verifyHalf:formProof.verify)({p,cdp,waitFight,born,halfMissing:formMode==="half-missing",missing:formMode==="missing",upper:formMode==="up",air:formMode==="air",dive:formMode==="dive",groundDownU:formMode==="ground-down-u",groundNeutralU:formMode==="ground-neutral-u",groundUpU:formMode==="ground-up-u",neutralUFollow:formMode==="neutral-u-follow",upperToAirU:formMode==="upper-j-air-u",thirdToUpperU:formMode==="j3-up-u",secondToUpperJ:formMode==="j2-up-j",bankaiDoubleJump:formMode==="double-jump",bankaiRoofDrop:formMode==="roof-drop",bankaiGroundBisha:formMode==="ground-bisha",bankaiThrow:formMode?.startsWith("throw"),bankaiThrowGuard:formMode==="throw-guard",bankaiUpperBisha:formMode==="upper-bisha",bankaiSuperBisha:formMode==="super-bisha",bankaiFullTransform:formMode==="full-transform",bankaiBishaCancels:formMode==="bisha-cancels",bankaiBishaGuard:formMode==="bisha-guard",bankaiDash:formMode==="dash-cancels",bankaiOwnGuard:formMode==="own-guard",bankaiLivingZero:formMode==="living-zero",bankaiJ3Dash:formMode==="j3-dash",bankaiRoofGuardDrop:formMode==="roof-guard-drop",bankaiOwnBreak:formMode==="own-break",bankaiAirDash:formMode?.startsWith("air-dash"),bankaiAirDashReverse:formMode==="air-dash-reverse",bankaiAirDashChain:formMode==="air-dash-chain",bankaiNeutralAirHurt:formMode==="air-hurt",bankaiBurst:formMode?.startsWith("burst"),bankaiBurstLow:formMode==="burst-low",bankaiGroundReverse:formMode==="ground-reverse",bankaiWalkGates:formMode==="walk-gates",bankaiAirBrake:formMode==="air-brake",down:formMode?.startsWith("down"),downMissing:formMode==="down-missing",second:["j2","j2-missing","j3","j3-missing","j3-up-u","j2-up-j"].includes(formMode),third:formMode?.startsWith("j3"),missingJ3:formMode==="j3-missing",missingJ2:formMode==="j2-missing"});assert.deepEqual(errors,[]);
  }else if(superProof){assert(defaultEntry);await superProof.verifyIchigoSuper({p,cdp,waitFight,born,missing:superMode==="missing"});assert.deepEqual(errors,[]);
  }else if(upperProof){assert(defaultEntry);await upperProof.verifyIchigoUpper({p,cdp,waitFight,missing:upperMode==="missing"});assert.deepEqual(errors,[]);
  }else if(firstGuard){assert(defaultEntry);await firstGuard.verifyIchigoFirstGuard({p,cdp,waitFight,mode:firstGuardMode});assert.deepEqual(errors,[]);
  }else if(firstBurst){assert(defaultEntry);await firstBurst.verifyIchigoFirstBurst({p,cdp,waitFight,low:firstBurstMode==="low",touch:firstBurstMode==="touch",preGuard:firstBurstMode==="guard",corner:firstBurstMode==="steel",lowQi:firstBurstMode==="low-qi",overload:firstBurstMode==="overload",assistGuard:firstBurstMode==="assist-guard"});assert.deepEqual(errors,[]);
  }else if(floorDashGrants){assert(defaultEntry);await floorDashGrants.verifyIchigoFloorDashGrants({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(bishaGrants){assert(defaultEntry);await bishaGrants.verifyIchigoBishaGrants({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(bishaProof){assert(defaultEntry);await bishaProof.verifyIchigoGroundBisha({p,cdp,waitFight,born,missing:bishaMode==="missing"});assert.deepEqual(errors,[]);
  }else if(groundMirror){
    assert(defaultEntry);await groundMirror.verifyTrainingIchigoGroundMirror({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(downULink){
    assert(defaultEntry);await downULink.verifyTrainingIchigoDownUGroundLink({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(j1UProof){
    assert(defaultEntry);await j1UProof.verifyTrainingIchigoJ1U({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(directionalU){
    assert(defaultEntry);await directionalU.verifyTrainingIchigoDirectionalU({p,cdp,waitFight,born,missingThrow2});if(missingThrow2)assert(rejectedThrow>0);assert.deepEqual(errors,[]);
  }else if(uProof){
    assert(defaultEntry);await uProof.verifyTrainingIchigoU({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(airUProof){
    assert(defaultEntry);await airUProof.verifyTrainingIchigoAirU({p,cdp,waitFight,born,missing:missingAirU,follow:process.env.BVN_ICHIGO_AIR_U_FOLLOW==="1",extra:process.env.BVN_ICHIGO_AIR_U_EXTRA==="1"});assert.deepEqual(errors,[]);
  }else if(airJProof){
    assert(defaultEntry);await airJProof.verifyTrainingIchigoAirJ({p,cdp,waitFight,born,missing:missingAirJ,air:process.env.BVN_ICHIGO_AIR_J_AIR==="1",guard:process.env.BVN_ICHIGO_AIR_J_GUARD==="1"});assert.deepEqual(errors,[]);
  }else if(ichigoAir){
    assert(defaultEntry);await ichigoAir.verifyIchigoAirK({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(ichigoDash){
    assert(defaultEntry);await ichigoDash.verifyIchigoAirDash({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(narutoDash){
    assert(defaultEntry);await narutoDash.verifyNarutoAirDash({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(narutoDrop){
    assert(defaultEntry);await narutoDrop.verifyNarutoRoofDrop({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(narutoAir){
    assert(defaultEntry);await narutoAir.verifyNarutoAirK({p,cdp,waitFight});assert.deepEqual(errors,[]);
  }else if(mutualThrowProof){
    assert(defaultEntry);await mutualThrowProof.verifyTrainingNarutoThrow1({p,waitFight,mode:mutualThrowMode});assert.deepEqual(errors,[]);
  }else if(ichigoThrowCounter){
    assert(defaultEntry);await ichigoThrowCounter.verifyIchigoThrowCounter({p,waitFight});assert.deepEqual(errors,[]);
  }else if(ichigoDirectional){
    assert(defaultEntry);await ichigoDirectional.verifyTrainingIchigoDirectionalJ({p,cdp,waitFight,born,missingThrow});if(missingThrow)assert(rejectedThrow>0);assert.deepEqual(errors,[]);
  }else if(ichigoZero){
    assert(defaultEntry);await ichigoZero.verifyIchigoZeroJ({p,waitFight});assert.deepEqual(errors,[]);
  }else if(narutoZero){
    assert(defaultEntry);await narutoZero.verifyTrainingNarutoZeroJ({p});assert.deepEqual(errors,[]);
  }else if(narutoDirectional){
    assert(defaultEntry);await narutoDirectional.verifyTrainingNarutoDirectionalJ({p,waitFight,born});assert.deepEqual(errors,[]);
  }else if(upUProof){
    assert(defaultEntry);await upUProof.verifyTrainingIchigoUpU({p,cdp,waitFight,born,missing:missingUpU,extra:process.env.BVN_ICHIGO_UP_U_EXTRA==="1",follow:process.env.BVN_ICHIGO_UP_U_FOLLOW==="1"});assert.deepEqual(errors,[]);
  }else if(downUProof){
    assert(defaultEntry);await downUProof.verifyTrainingIchigoDownU({p,cdp,waitFight,born,missing:missingDownU,chain:process.env.BVN_ICHIGO_DOWN_U_CHAIN==="1",extra:process.env.BVN_ICHIGO_DOWN_U_EXTRA==="1"});assert.deepEqual(errors,[]);
  }else if(upJProof){
    assert(defaultEntry);await upJProof.verifyTrainingIchigoUpJ({p,cdp,waitFight,born,missing:missingUpJ,chain:process.env.BVN_ICHIGO_UP_J_CHAIN==="1",guard:process.env.BVN_ICHIGO_UP_J_GUARD==="1"});assert.deepEqual(errors,[]);
  }else if(downJProof){
    assert(defaultEntry);await downJProof.verifyTrainingIchigoDownJ({p,cdp,waitFight,born,missing:missingDownJ,extra:process.env.BVN_ICHIGO_DOWN_J_GUARD==="1",chain:process.env.BVN_ICHIGO_DOWN_J_CHAIN==="1"});assert.deepEqual(errors,[]);
  }else if(thirdJProof){
    assert(defaultEntry);await thirdJProof.verifyTrainingIchigoThirdJ({p,cdp,waitFight,born,missing:missingJ3});assert.deepEqual(errors,[]);
  }else if(chainProof){
    assert(defaultEntry);await chainProof.verifyTrainingIchigoChain({p,cdp,waitFight,born});assert.deepEqual(errors,[]);
  }else if(cityRoute){
    await cityProof.verifyCityRoute({p,born,waitFight,route:cityRoute});assert.deepEqual(errors,[]);
  }else if(multiTouch){
    const {verifyTrainingMultitouch}=await import("./helpers/verify-training-multitouch.mjs");
    await verifyTrainingMultitouch(p,cdp,waitFight,born,viewport);
    assert.deepEqual(errors,[]);
  }else {
  const gap=r=>Math.abs(r.p1.x-r.p2.x);
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  const moved=await waitFight(r=>r&&r.p1.x>born.p1.x&&r.p2.x<born.p2.x&&gap(r)<=43,
    "Both actual independent hardware seats failed to move toward overlap");
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  await p.clock.runFor(55);
  const pre=await training();
  assert(gap(pre.last)>20&&gap(pre.last)<=47);
  const control=await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox();
  assert(control?.height>0,"Touch control absent from actual Training fight");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:11,
    x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)}]});
  const entry=await waitFight(r=>r&&r.p1.admitted===127,"Physical J did not enter original attack");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const hit=await waitFight(r=>r&&r.p2.hp===960,"Actual original Ichigo J did not damage target");
  if(quality)await qualityProof.assertQualityPixels(p,quality);
  const shot=process.env.BVN_TRAINING_FIGHT_SHOT?await p.screenshot():null;
  if(sourceAudioProof){
    const frames=await p.evaluate(()=>window.__bvnSceneDrawProof);
    const matching=frames.find(f=>{
      const actor=f.findIndex(r=>r[0]==="ichigo-j"&&JSON.stringify(r[1])===JSON.stringify([1,97,100,47,-56,-45.2,100,47]));
      const bg=f.findIndex(r=>r[0]==="bg"&&JSON.stringify(r[1])===JSON.stringify([0,0,800,600]));
      const map=f.findIndex(r=>r[0]==="map"&&Math.abs(r[1][1]-203.65)<.001&&Math.abs(r[1][2]-1000.0457763671875)<.001);
      const post=f.findIndex(r=>r[0]==="front-post");
      return bg>=0&&bg<map&&map<actor&&actor<post&&f[actor][2][0]>0;
    });
    assert(matching,"Original registered F131 was not drawn between map and foreground: "+JSON.stringify(frames).slice(-2400));
    console.log(JSON.stringify({sourceVisual:matching.map(r=>[r[0],r[1]]),layerOrderVerified:true,registrationVerified:true}));
  }

  const restored=await waitFight(r=>r&&r.p2.hp===1000&&r.p1.hp===1000,"Source Training did not restore HP in same bout");
  assert.deepEqual([restored.last.p1.qi,restored.last.p2.qi],[300,300]);
  const trace=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const hitRow=trace.find(r=>r.contacts?.some(c=>c.attacker==="p1"&&c.target==="p2"&&[131,132].includes(c.sourceFrame)&&
    c.hpBefore===1000&&c.hpAfter===960));
  assert(hitRow,"Expected genuine source overlap contact, not a synthetic damage patch");
  const reset=trace.find(r=>r.restore?.patches?.some(p=>p.seat==="p2"&&p.key==="hp"&&p.before===960&&p.after===1000)||
    r.restoration?.patches?.some(p=>p.seat==="p2"&&p.key==="hp"&&p.before===960&&p.after===1000));
  assert(reset,"No actual Training HP recovery patch");
  {
    const from=trace.findIndex(r=>r===hitRow),to=trace.findIndex(r=>r===reset);
    assert(to>from+1);
    const hurtEnd=trace.slice(from,to).findLastIndex(r=>[21,22].includes(r.p2.actionState));
    assert(hurtEnd>=0);
    assert.equal(trace.slice(from+hurtEnd+1,to+1).filter(r=>r.worldRan??!r.heldByFreeze).length,60);
  }
  if(sourceAudioProof){
    let proof=[];
    for(let i=0;i<40;i++){
      proof=await p.evaluate(()=>window.__bvnFirstJAudioProof);
      if(proof.length===2&&proof.every(r=>r.endedAfter!==null))break;
      await sleep(50); // real audio-render time, not the virtual animation clock
    }
    assert.deepEqual(proof.map(r=>[r.id,r.rate,r.channels,r.samples,r.state]),
      [[73,44100,1,8064,"running"],[27,22050,1,7423,"running"]]);
    assert(proof.every(r=>r.explicitStops===0&&r.endedAfter>=r.duration-.025),"Original one-shot tail was cut");
    assert.deepEqual((await read()).audio.filter(a=>a[1]==="city-map"),[["start","city-map","running"]]);
    console.log(JSON.stringify({sourceAudio:proof,oneShotNoReplays:true,musicContinued:true}));
  }
  assert(trace.every(r=>!r.movie&&!r.cpu&&!r.roundOpening&&!r.result));
  if(process.env.BVN_TRAINING_FULL_RECOVERY==="1"){
    assert(defaultEntry);
    const {verifyTrainingFullRecovery}=await import("./helpers/verify-training-full-recovery.mjs");
    await verifyTrainingFullRecovery({p,cdp,waitFight,born});
  }
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_TRAINING_FIGHT_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:init.scope,defaultEntry,mode:40,sameCanvas:true,bothSeatsMoved:true,actualTouchAttack:true,
    initialQi:300,trainingTime:"infinity",realHit:hitRow.contacts[0].sourceFrame,damage:40,restoredHp:1000,
    noCpuOrIntro:true,restorationPatchObserved:Boolean(reset)}));
  }
  }
}
try{await run();}finally{await b.close();}
