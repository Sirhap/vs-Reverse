// From the real no-query homepage; no synthetic control, direct scene call, or replacement fighter.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost","[::1]"].includes(url.hostname)&&!url.search&&!url.hash);
const directShikai=process.env.BVN_RUKIA_SHIKAI_DIRECT==="1",directSlice=process.env.BVN_RUKIA_SHIKAI_DIRECT_SLICE==="1",selectedId=directShikai?"rukia_shijie":"rukia",badDirect=process.env.BVN_RUKIA_SHIKAI_DIRECT_DAMAGED,
  directBadPath=badDirect==="portrait"?"/stock-rukia-hud-portrait/portrait-rukia-shijie.png":badDirect==="role"?"/stock-rukia-hud-portrait/manifest-shijie.json":"/stock-rukia-shikai-j1/slash.png";
const badBurst=process.env.BVN_GIGAI_BURST_MISSING==="1";
const bad=process.env.BVN_RUKIA_DAMAGED==="1",touchCombat=process.env.BVN_RUKIA_TOUCH==="1";
const verifyWanKai=process.env.BVN_RUKIA_WANKAI==="1",badWanKai=process.env.BVN_WANKAI_DAMAGED,wanKaiBadPath=badWanKai==="steelSound"?"/zhao3-contact-fx/sound-31.wav":badWanKai==="shikaiThrowsArt"?"/stock-rukia-shikai-throws/throws.png":badWanKai==="shikaiThrowsMeta"?"/stock-rukia-shikai-throws/manifest.json":badWanKai==="shikaiGuardArt"?"/stock-rukia-shikai-guard/guard.png":badWanKai==="shikaiGuardMeta"?"/stock-rukia-shikai-guard/manifest.json":badWanKai==="shikaiDashArt"?"/stock-rukia-shikai-dash/dash.png":badWanKai==="shikaiDashShadow"?"/stock-rukia-shikai-dash/shadow.png":badWanKai==="shikaiDashMeta"?"/stock-rukia-shikai-dash/manifest.json":badWanKai==="shikaiSuperBishaArt"?"/stock-rukia-shikai-super-bisha/super-bisha.png":badWanKai==="shikaiSuperBishaVoice"?"/stock-rukia-shikai-super-bisha/cue-851.wav":badWanKai==="shikaiSuperBishaMeta"?"/stock-rukia-shikai-super-bisha/manifest.json":badWanKai==="shikaiUpperBishaArt"?"/stock-rukia-shikai-upper-bisha/upper-bisha.png":badWanKai==="shikaiUpperBishaMeta"?"/stock-rukia-shikai-upper-bisha/manifest.json":badWanKai==="shikaiBishaArt"?"/stock-rukia-shikai-ground-bisha/ground-bisha.png":badWanKai==="shikaiBishaMeta"?"/stock-rukia-shikai-ground-bisha/manifest.json":badWanKai==="shikaiUpJArt"?"/stock-rukia-shikai-up-j/up-j.png":badWanKai==="shikaiUpJVoice"?"/stock-rukia-shikai-up-j/cue-670.wav":badWanKai==="shikaiUpJMeta"?"/stock-rukia-shikai-up-j/manifest.json":badWanKai==="shikaiDownJArt"?"/stock-rukia-shikai-down-j/down-j.png":badWanKai==="shikaiDownJLight"?"/stock-rukia-shikai-down-j/light.png":badWanKai==="shikaiDownJMeta"?"/stock-rukia-shikai-down-j/manifest.json":badWanKai==="shikaiUpUArt"?"/stock-rukia-shikai-up-u/up-u.png":badWanKai==="shikaiUpUVoice"?"/stock-rukia-shikai-up-u/cue-729.wav":badWanKai==="shikaiUpUMeta"?"/stock-rukia-shikai-up-u/manifest.json":badWanKai==="shikaiDownUArt"?"/stock-rukia-shikai-down-u/down-u.png":badWanKai==="shikaiDownUShadow"?"/stock-rukia-shikai-down-u/shadow.png":badWanKai==="shikaiDownUVoice"?"/stock-rukia-shikai-down-u/cue-633.wav":badWanKai==="airUArt"?"/stock-rukia-shikai-air-u/air-u.png":badWanKai==="airUVoice"?"/stock-rukia-shikai-air-u/air-u-563.wav":badWanKai==="airUMeta"?"/stock-rukia-shikai-air-u/manifest.json":badWanKai==="fireActor"?"/stock-rukia-shikai-ground-u/actor.png":badWanKai==="fireBullet"?"/stock-rukia-shikai-ground-u/bullet.png":badWanKai==="fireEffect"?"/stock-rukia-fire/fire-825.png":badWanKai==="fireLoop"?"/stock-rukia-fire/fire-73.png":badWanKai==="fireSound"?"/stock-rukia-fire/fire-hit.wav":badWanKai==="airJ"?"/stock-rukia-shikai-air-j/slash.png":badWanKai==="airJMeta"?"/stock-rukia-shikai-air-j/manifest.json":badWanKai==="chain"?"/stock-rukia-shikai-chain/chain.png":badWanKai==="iceArt"?"/stock-rukia-ice/ice-765.png":badWanKai==="iceLoop"?"/stock-rukia-ice/ice-48.png":badWanKai==="iceVoice"?"/stock-rukia-ice/ice-hit.wav":badWanKai==="jump"?"/stock-rukia-shikai-jump/air.png":badWanKai==="hurt"?"/stock-rukia-shikai/hurt.png":badWanKai==="slash"?"/stock-rukia-shikai-j1/slash.png":badWanKai==="kan"?"/effects/ichigo-j-hit.png":badWanKai==="step"?"/footsteps/step2.mp3":badWanKai==="walk"?"/stock-rukia-shikai/walk.png":badWanKai==="data"?"/stock-rukia-shikai/definition.json":"/stock-rukia-wankai/forms.png";
const verifyAirDash=process.env.BVN_RUKIA_AIR_DASH==="1",badAirDash=process.env.BVN_RUKIA_AIR_DASH_DAMAGED==="1";
const verifyDash=process.env.BVN_RUKIA_DASH==="1",badDash=process.env.BVN_RUKIA_DASH_DAMAGED==="1";
const verifyThrows=process.env.BVN_RUKIA_THROW==="1",badThrow=process.env.BVN_THROW_DAMAGED==="1";
const verifySuper=process.env.BVN_RUKIA_SUPER_BISHA==="1",badSuper=process.env.BVN_RUKIA_SUPER_DAMAGED==="1";
const verifyAirBisha=process.env.BVN_RUKIA_AIR_BISHA==="1",badAirBisha=process.env.BVN_RUKIA_AIR_BISHA_DAMAGED==="1";
const verifyBisha=process.env.BVN_RUKIA_BISHA==="1",badBisha=process.env.BVN_RUKIA_BISHA_DAMAGED==="1";
const verifyChain=process.env.BVN_RUKIA_J2==="1",verifyFinisher=process.env.BVN_RUKIA_J3==="1";
const verifyGroundU=process.env.BVN_RUKIA_GROUND_U==="1",badU=process.env.BVN_RUKIA_GROUND_U_DAMAGED==="1";
const verifyLinks=process.env.BVN_RUKIA_U_LINKS==="1";
const verifyDownJ=process.env.BVN_RUKIA_DOWN_J==="1";
const verifyUpJ=process.env.BVN_RUKIA_UP_J==="1";
const verifyDownUZero=process.env.BVN_RUKIA_DOWN_U_ZERO==="1";
const verifyTrainingZero=process.env.BVN_RUKIA_TRAINING_ZERO==="1";
const verifyJ1Break=process.env.BVN_RUKIA_J1_BREAK==="1";
const badAirUArt=process.env.BVN_GIGAI_AIR_U_BAD==="1";
const badAirJArt=process.env.BVN_GIGAI_AIR_J_BAD==="1";
const badGroundUGuard=process.env.BVN_GIGAI_GROUND_U_GUARD_BAD==="1";
const badJ3Guard=process.env.BVN_GIGAI_J3_GUARD_BAD==="1";
const verifyJ1Guard=process.env.BVN_RUKIA_J1_GUARD==="1";
const verifyDownU=process.env.BVN_RUKIA_DOWN_U==="1";
const verifyUpU=process.env.BVN_RUKIA_UP_U==="1";
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
async function run(){
  const c=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:844,height:390},serviceWorkers:"block"});
  if(process.env.BVN_RUKIA_GHOST){const {observeRukiaGhost}=await import("./helpers/representative-rukia-ghost.mjs");await c.addInitScript(observeRukiaGhost);}
  if(process.env.BVN_RUKIA_GHOST==="coexist"){const {recordRukiaGarraAssist}=await import("./helpers/verify-rukia-garra-assist.mjs");await c.addInitScript(recordRukiaGarraAssist);}
  if(process.env.BVN_RUKIA_GARRA_ASSIST){const {recordRukiaGarraAssist}=await import("./helpers/verify-rukia-garra-assist.mjs");await c.addInitScript(recordRukiaGarraAssist);}
  if(process.env.BVN_RUKIA_ACTIVE_ASSIST){const {recordRukiaActiveAssist}=await import("./helpers/verify-rukia-active-assist.mjs");await c.addInitScript(recordRukiaActiveAssist);}
  if(process.env.BVN_RUKIA_NEUTRAL_AIR_HURT){const {recordRukiaNeutralAirHurt}=await import("./helpers/verify-rukia-neutral-air-hurt.mjs");await c.addInitScript(recordRukiaNeutralAirHurt);}
  if(directShikai||process.env.BVN_SHIKAI_J1==="1"){const {recordShikaiJ1}=await import("./helpers/verify-shikai-j1.mjs");await c.addInitScript(recordShikaiJ1);}
  if(directShikai){const {recordSelectedShikaiPortrait}=await import("./helpers/verify-selected-shikai.mjs");await c.addInitScript(recordSelectedShikaiPortrait);}
  if(process.env.BVN_RUKIA_ROOF_DROP==="1"||process.env.BVN_RUKIA_ROOFTOP==="1"||process.env.BVN_RUKIA_DOUBLE_K==="1"||(verifyWanKai||directShikai)&&process.env.BVN_WANKAI_JUMP==="1"){const {recordShikaiJump}=await import("./helpers/verify-rukia-shikai-jump.mjs");await c.addInitScript(recordShikaiJump);}
  if(process.env.BVN_SHIKAI_THROWS==="1"){const {recordShikaiThrows}=await import("./helpers/verify-shikai-throws.mjs");await c.addInitScript(recordShikaiThrows);}
  if(process.env.BVN_GIGAI_FALL_GRANTS){const {recordGigaiFallGrants}=await import("./helpers/verify-gigai-fall-grants.mjs");await c.addInitScript(recordGigaiFallGrants);}
  if(process.env.BVN_GIGAI_LANDING_J){const {recordGigaiLandingJ}=await import("./helpers/verify-gigai-landing-j.mjs");await c.addInitScript(recordGigaiLandingJ);}
  if(process.env.BVN_GIGAI_AIR_U){const {recordGigaiAirU}=await import("./helpers/verify-gigai-air-u.mjs");await c.addInitScript(recordGigaiAirU);}
  if(process.env.BVN_GIGAI_AIR_J){const {recordGigaiAirJ}=await import("./helpers/verify-gigai-air-j.mjs");await c.addInitScript(recordGigaiAirJ);}
  if(process.env.BVN_GIGAI_GROUND_MIRROR){const {recordGigaiGroundMirror}=await import("./helpers/verify-gigai-ground-mirror.mjs");await c.addInitScript(recordGigaiGroundMirror);}
  if(process.env.BVN_GIGAI_UP_U_GUARD){const {recordGigaiUpUGuard}=await import("./helpers/verify-gigai-up-u-guard.mjs");await c.addInitScript(recordGigaiUpUGuard);}
  if(process.env.BVN_GIGAI_DIRECTION_GUARD){const {recordGigaiDirectionGuard}=await import("./helpers/verify-gigai-direction-guard.mjs");await c.addInitScript(recordGigaiDirectionGuard);}
  if(process.env.BVN_GIGAI_DIRECTION_LOW){const {recordGigaiDirectionLow}=await import("./helpers/verify-gigai-direction-low.mjs");await c.addInitScript(recordGigaiDirectionLow);}
  if(process.env.BVN_GIGAI_GROUND_U_GUARD){const {recordGigaiGroundUGuard}=await import("./helpers/verify-gigai-ground-u-guard.mjs");await c.addInitScript(recordGigaiGroundUGuard);}
  if(process.env.BVN_GIGAI_J3_GUARD){const {recordGigaiJ3Guard}=await import("./helpers/verify-gigai-j3-guard.mjs");await c.addInitScript(recordGigaiJ3Guard);}
  if(process.env.BVN_GIGAI_J2_GUARD){const {recordGigaiJ2Guard}=await import("./helpers/verify-gigai-j2-guard.mjs");await c.addInitScript(recordGigaiJ2Guard);}
  if(process.env.BVN_GIGAI_GUARD_INCOMING){const {recordGigaiGuardIncoming}=await import("./helpers/verify-gigai-guard-incoming.mjs");await c.addInitScript(recordGigaiGuardIncoming);}
  if(process.env.BVN_SHIKAI_GUARD==="1"){const {recordShikaiGuard}=await import("./helpers/verify-shikai-guard.mjs");await c.addInitScript(recordShikaiGuard);}
  if(process.env.BVN_SHIKAI_AIR_DASH==="1"||process.env.BVN_SHIKAI_DASH_AIR_LINK||directShikai&&process.env.BVN_RUKIA_AIR_OVERLOAD){const {recordShikaiAirDash}=await import("./helpers/verify-shikai-air-dash.mjs");await c.addInitScript(recordShikaiAirDash);}
  if(process.env.BVN_SHIKAI_DASH==="1"){const {recordShikaiDash}=await import("./helpers/verify-shikai-dash.mjs");await c.addInitScript(recordShikaiDash);}
  if(process.env.BVN_GIGAI_STEEL_INCOMING==="1"){const {recordShikaiSteelIncoming}=await import("./helpers/verify-shikai-steel-incoming.mjs");await c.addInitScript(recordShikaiSteelIncoming);}
  if(process.env.BVN_SHIKAI_STEEL_INCOMING==="1"||process.env.BVN_SHIKAI_OVERLOAD){const {recordShikaiSteelIncoming}=await import("./helpers/verify-shikai-steel-incoming.mjs");await c.addInitScript(recordShikaiSteelIncoming);}
  if(process.env.BVN_SHIKAI_SUPER_BISHA==="1"||process.env.BVN_SHIKAI_ROOF_SUPER==="1"){const {recordShikaiSuperBisha}=await import("./helpers/verify-shikai-super-bisha.mjs");await c.addInitScript(recordShikaiSuperBisha);}
  if(process.env.BVN_SHIKAI_UPPER_BISHA==="1"){const {recordShikaiUpperBisha}=await import("./helpers/verify-shikai-upper-bisha.mjs");await c.addInitScript(recordShikaiUpperBisha);}
  if(process.env.BVN_SHIKAI_BISHA==="1"){const {recordShikaiBisha}=await import("./helpers/verify-shikai-bisha.mjs");await c.addInitScript(recordShikaiBisha);}
  if(process.env.BVN_SHIKAI_UP_J==="1"){const {recordShikaiUpJ}=await import("./helpers/verify-shikai-up-j.mjs");await c.addInitScript(recordShikaiUpJ);}
  if(process.env.BVN_SHIKAI_DOWN_J==="1"){const {recordShikaiDownJ}=await import("./helpers/verify-shikai-down-j.mjs");await c.addInitScript(recordShikaiDownJ);}
  if(process.env.BVN_SHIKAI_UP_U==="1"){const {recordShikaiUpU}=await import("./helpers/verify-shikai-up-u.mjs");await c.addInitScript(recordShikaiUpU);}
  if(process.env.BVN_SHIKAI_DOWN_U==="1"){const {recordShikaiDownU}=await import("./helpers/verify-shikai-down-u.mjs");await c.addInitScript(recordShikaiDownU);}
  if(process.env.BVN_SHIKAI_AIR_U==="1"||process.env.BVN_SHIKAI_DASH_AIR_LINK){const {recordShikaiAirU}=await import("./helpers/verify-shikai-air-u.mjs");await c.addInitScript(recordShikaiAirU);}
  if(process.env.BVN_SHIKAI_GROUND_U==="1"){const {recordShikaiGroundU}=await import("./helpers/verify-shikai-ground-u.mjs");await c.addInitScript(recordShikaiGroundU);}
  if(process.env.BVN_SHIKAI_AIR_J==="1"||process.env.BVN_SHIKAI_DASH_AIR_LINK){const {recordShikaiAirJ}=await import("./helpers/verify-shikai-air-j.mjs");await c.addInitScript(recordShikaiAirJ);}
  if(process.env.BVN_SHIKAI_CHAIN==="1"){const {recordShikaiChain}=await import("./helpers/verify-shikai-chain.mjs");await c.addInitScript(recordShikaiChain);}
  if(verifyWanKai||process.env.BVN_RUKIA_ACTIVE_ASSIST==="transform"){const {recordWanKai}=await import("./helpers/verify-rukia-wankai.mjs");await c.addInitScript(recordWanKai);}
  if(verifyAirDash||!directShikai&&process.env.BVN_RUKIA_AIR_OVERLOAD){const {recordRukiaAirDash}=await import("./helpers/verify-rukia-air-dash.mjs");await c.addInitScript(recordRukiaAirDash);}
  if(verifyDash){const {recordRukiaDash}=await import("./helpers/verify-rukia-dash.mjs");await c.addInitScript(recordRukiaDash);}
  if(verifyThrows){const {recordThrows}=await import("./helpers/verify-rukia-throws.mjs");await c.addInitScript(recordThrows);}
  if(verifySuper||process.env.BVN_GIGAI_ROOF_SUPER==="1"){const {recordSuperBisha}=await import("./helpers/verify-rukia-super-bisha.mjs");await c.addInitScript(recordSuperBisha);}
  if(verifyAirBisha){const {recordAirBishaDraws}=await import("./helpers/verify-rukia-air-bisha.mjs");await c.addInitScript(recordAirBishaDraws);}
  if(verifyBisha||verifyAirBisha){const {recordBishaAudio}=await import("./helpers/verify-rukia-bisha.mjs");await c.addInitScript(recordBishaAudio);}
  if(verifyChain||verifyFinisher||process.env.BVN_GIGAI_CHAIN_LOW_HP==="1")await c.addInitScript(()=>{
    let count=0;const heavy=[];const real=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(!this.loop&&this.buffer?.numberOfChannels===1&&this.buffer.sampleRate===44100&&this.buffer.length===8064)count++;
      const a=this.buffer;
      if(a&&!this.loop){const id=({"44100/2/13824":142,"22050/2/8261":143,"11025/1/8064":9})[[a.sampleRate,a.numberOfChannels,a.length].join("/")];if(id)heavy.push(id);}
      return Reflect.apply(real,this,args);
    };
    Object.defineProperty(window,"__rukiaHeavyVoices",{get:()=>heavy.slice()});
    Object.defineProperty(window,"__rukiaSwingStarts",{get:()=>count});
  });
  if(verifyLinks||verifyGroundU||verifyUpU||process.env.BVN_GIGAI_GROUND_U_LOW){
    const {recordNeutralUVoices}=await import("./helpers/verify-rukia-ground-u.mjs");
    await c.addInitScript(recordNeutralUVoices);
  }
  if(verifyDownJ){
    const {recordDownJVoices}=await import("./helpers/verify-rukia-down-j.mjs");
    await c.addInitScript(recordDownJVoices);
  }
  if(verifyJ1Break){
    const {recordBreakVoices}=await import("./helpers/verify-rukia-j1-break.mjs");await c.addInitScript(recordBreakVoices);
  }
  if(verifyJ1Guard||process.env.BVN_RUKIA_ZERO_GUARD==="1"){
    const {recordGuardVoices}=await import("./helpers/verify-rukia-j1-guard.mjs");await c.addInitScript(recordGuardVoices);
  }
  if(verifyDownU||verifyDownUZero){
    const {recordDownUVoices}=await import("./helpers/verify-rukia-down-u.mjs");
    await c.addInitScript(recordDownUVoices);
  }
  if(verifyUpJ){
    const {recordUpJVoices}=await import("./helpers/verify-rukia-up-j.mjs");
    await c.addInitScript(recordUpJVoices);
  }
  const p=await c.newPage(),errors=[],failed=[],requests=new Set();
  p.on("pageerror",e=>errors.push(e.message));
  await c.route("**/*",route=>{
    const u=new URL(route.request().url());requests.add(u.pathname);
    if(u.origin!==url.origin||u.pathname.endsWith(".swf"))return route.abort();
    if((badBurst&&u.pathname.endsWith("/stock-energy-burst/snd_baoqi.wav"))||(badAirUArt&&u.pathname.endsWith("/stock-rukia-air-u/rukia.png"))||(badAirJArt&&u.pathname.endsWith("/stock-rukia-air-j-shadow/rukia.png"))||(badGroundUGuard&&u.pathname.endsWith("/stock-heavy-guard/guard.png"))||(badJ3Guard&&u.pathname.endsWith("/zhao3-contact-fx/guard-554.png"))||(badDirect&&u.pathname.endsWith(directBadPath))||(badWanKai&&u.pathname.endsWith(wanKaiBadPath))||(badThrow&&u.pathname.endsWith("/stock-rukia-throws/shadow.png"))||(badAirDash&&u.pathname.endsWith("/stock-air-dash-fx/air.png"))||(badDash&&u.pathname.endsWith("/stock-rukia-dash/manifest.json"))||(badSuper&&u.pathname.endsWith("/stock-rukia-super-bisha/manifest.json"))||(badAirBisha&&u.pathname.endsWith("/stock-rukia-air-bisha/manifest.json"))||(badBisha&&u.pathname.endsWith("/stock-bisha-cut-in/manifest.json"))||(bad&&u.pathname.endsWith("/stock-rukia-first-j/manifest.json"))||(badU&&u.pathname.endsWith("/stock-rukia-ground-u-audio/manifest.json"))){
      failed.push(u.pathname);return route.fulfill({status:200,contentType:u.pathname.endsWith(".png")?"image/png":"application/json",body:"{}"});
    }
    return route.continue();
  });
  const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
  assert((await p.goto(url.href)).ok());
  const state=()=>p.evaluate(()=>{
    const t=window.bvnStockTitleEvidence,s=window.bvnCharacterSelectEvidence,g=window.bvnStockTrainingFightEvidence;
    const status=document.querySelector("#asset-status");
    return {notice:status&&!status.hidden?status.textContent:null,t:t&&{phase:t.phase,gen:t.generation,boot:t.boot,frame:t.rootFrame,ready:t.titleInput,menu:t.menuInput,rows:t.rows},
      s:s&&{stage:s.stage,fighters:s.fighters,mode:s.mode,ready:s.inputReady,seats:s.seats,map:s.mapId,zones:s.mapPaint?.hitZones,
        boundary:s.trainingBoundary,loading:s.loading,events:s.events?.filter(e=>e.type==="load-complete").map(e=>e.job.id)},
      g:g&&{actors:g.actors,hud:g.hud&&{timer:g.hud.timer,portraitManifest:g.hud.portraitManifest,portraits:g.hud.draws.filter(x=>["portrait-rukia","portrait-rukia_shijie","portrait-naruto"].includes(x.id)).map(x=>[x.seat,x.id])},pause:g.pause,returned:g.returnedToTitle,
        r:g.rows?.at(-1),contacts:g.rows?.flatMap(r=>r.events??[]).filter(e=>e.type==="contact"||e.type==="hurt-resume").map(e=>[e.type,e.seat])}};
  });
  const until=async(fn,label,{step=22,n=850}={})=>{
    let s;for(let i=0;i<n;i++){assert.deepEqual(errors,[]);s=await state();if(fn(s))return s;await p.clock.runFor(step);await sleep(5);}
    throw Error(label+" "+JSON.stringify(s).slice(-2200));
  };
  const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r);await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
  const middle=r=>{assert(r);return tap(r.x+(r.width??r.w)/2,r.y+(r.height??r.h)/2);};
  const show=await until(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.01&&w.t.frame===50,"UPDATE");
  await middle(show.t.boot.button);await until(w=>w.t.ready,"title");await tap(390,300);
  const menu=await until(w=>w.t.menu,"menu"),row=menu.t.rows.find(r=>r.key==="training");
  await middle(row);await p.clock.runFor(230);
  // Source title focus scrolls the rows; use the original J confirmation
  // after the focus is visible, not a second touch on a moving hit box.
  const focused=await until(w=>w.s?.stage==="fighter"||w.t?.rows?.some(r=>r.key==="training"&&r.focused),"training menu focused");
  if(!focused.s?.stage){
    // Let a real held J survive the next source input poll. If the menu is
    // still the active surface, confirm its current focused tile by touch.
    await p.keyboard.down("KeyJ");await p.clock.runFor(100);await p.keyboard.up("KeyJ");
    await p.clock.runFor(400);const menuAfter=await state();
    if(!menuAfter.s?.stage&&menuAfter.t?.menu){const current=menuAfter.t.rows.find(r=>r.key==="training"&&r.focused);if(current)await middle(current);}
  }
  if(badWanKai==="kan"||badAirDash){
    // Shared #519 and #365 are verified in original training preparation,
    // before the roster opens. No retry by selecting transformed Rukia.
    const sharedPath=badAirDash?"/stock-air-dash-fx/air.png":wanKaiBadPath;
    await until(()=>failed.some(path=>path.endsWith(sharedPath)),"shared original effect rejected");
    await p.clock.runFor(700);assert(!(await state()).g);
    console.log(JSON.stringify({rejectedCorruptAsset:failed[0],battleCreated:false}));return;
  }
  const trainingLoop=process.env.BVN_RUKIA_GARRA_ASSIST==="loop";
  if(trainingLoop){
    assert(directShikai&&!directSlice&&touchCombat);
    const result=await until(w=>w.s?.stage==="fighter"||w.t?.menu&&w.notice?.startsWith("练习素材已准备好")||
      w.notice?.startsWith("暂时无法进入练习"),"practice preparation");
    if(!result.s?.stage){
      assert(result.notice.startsWith("练习素材已准备好"),result.notice);
      assert(result.t.rows.some(r=>r.key==="training"&&r.focused));
      console.log(JSON.stringify({retry:result.notice}));
      await p.keyboard.down("KeyJ");await p.clock.runFor(110);await p.keyboard.up("KeyJ");
    }
  }
  const board=stage=>until(w=>w.s?.mode===40&&w.s.ready&&w.s.stage===stage,stage,{n:1600});
  if(process.env.BVN_PRACTICE_SELECTION_GUIDE){
    await board("fighter");
    const guide=p.getByRole("region",{name:"练习选择范围"});
    assert(await guide.isVisible(),"normal practice selection should explain its playable roster before confirming");
    const label=()=>guide.locator("output").textContent();
    assert.match(await label(),/一护.*可完整操控/);
    await tap(180,125);await p.clock.runFor(80);assert.match(await label(),/恋次.*仅浏览/);
    await tap(180,125);await p.clock.runFor(100);assert.equal((await state()).s.seats[0].id,null);
    assert.match(await p.locator("#asset-status").textContent(),/此位置仅可浏览/);
    await tap(345,145);await p.clock.runFor(80);assert.match(await label(),/露琪亚.*始解.*可完整操控/);
    await tap(345,145);await until(w=>w.s.seats[0].frame===13,"real P1 chosen");
    assert.match(await label(),/鸣人.*可作练习对手/);
    await tap(750,125);await board("assist");assert.match(await label(),/魂.*可选援助/);
    await tap(40,125);await until(w=>w.s.seats[0].frame===13,"first assist confirmed");
    assert.match(await label(),/我爱罗.*可选援助/);
    await tap(750,125);await board("map");assert.match(await label(),/随机.*当前阵容/);
    let map=(await state()).s;await middle(map.zones.right);await p.clock.runFor(140);
    assert.match(await label(),/现世.*可选地图/);
    await middle(map.zones.right);await p.clock.runFor(140);assert.match(await label(),/流魂街.*仅浏览/);
    if(process.env.BVN_PRACTICE_SELECTION_GUIDE==="keyboard")await p.keyboard.press("Escape");
    else await guide.getByRole("button",{name:"返回标题"}).tap();
    await until(w=>w.t?.ready&&w.t.gen>menu.t.gen,"real title restored");
    assert.equal(await guide.count(),0);assert(!(await state()).g);
    console.log(JSON.stringify({practiceRoster:"visible",rejected:"renji",selected:"rukia_shijie",opponent:"naruto",assists:["kon","garra"],map:"xianshi",excluded:"liuhunjie",return:process.env.BVN_PRACTICE_SELECTION_GUIDE}));return;
  }
  const randomReplay=process.env.BVN_PRACTICE_RANDOM==="1",rolls=[];
  await board("fighter");
  if(randomReplay){
    const supported=["ichigo","rukia","rukia_shijie"];
    const entries=JSON.parse((await import("node:fs")).readFileSync(new URL("../assets/character-select/grid.json",import.meta.url))).slots;
    const slot=entries.findIndex(t=>t.id==="random"),tile=entries[slot];
    assert(tile?.random);
    const current=()=>p.evaluate(()=>window.bvnCharacterSelectEvidence.seats[0]);
    const events=()=>p.evaluate(()=>window.bvnCharacterSelectEvidence.events);
    const touchRandom=()=>tap(tile.x+25,tile.y+25);
    await touchRandom();let who=await current();assert.equal(who.random.pool,48);
    const seen=new Set();
    for(let i=0;i<1400&&!rolls.length;i++){
      who=await current();seen.add(who.random.candidate);
      if(!supported.includes(who.random.candidate)){
        const rejected=who.random.candidate;await touchRandom();
        assert.equal((await current()).id,null);
        assert((await events()).some(e=>e.type==="selection-boundary"&&e.id===rejected));
        rolls.push({fighterRejected:rejected,pool:who.random.pool});
      }else await p.clock.runFor(66);
    }
    assert(rolls.length);
    for(let i=0;i<1800;i++){
      who=await current();seen.add(who.random.candidate);if(who.random.candidate===selectedId){await touchRandom();break;}
      await p.clock.runFor(66);
    }
    assert.equal((await current()).id,selectedId);assert(seen.size>=2);
    rolls.push({fighterAccepted:selectedId,originalPool:48,seen:seen.size});
  }else{
    const selectX=directShikai?350:116,selectY=directShikai?145:125;
    await tap(selectX,selectY);await p.clock.runFor(140);await tap(selectX,selectY);
  }
  const picked=await until(w=>w.s.seats[0].id===selectedId&&w.s.seats[0].frame===13,"Original Rukia role chosen");
  assert.equal(picked.s.seats[0].slot,randomReplay?64:directShikai?4:1);
  await tap(750,125);await board("assist");await tap(40,125);
  await until(w=>w.s.seats[0].id==="kon"&&w.s.seats[0].frame===13,"Kon chosen");
  await tap(750,125);const m=await board("map");assert.deepEqual(m.s.fighters,[selectedId,"naruto"]);
  assert.equal(m.s.map,"random");
  await middle(m.s.zones.right);const firstCity=await until(w=>w.s?.map==="xianshi","City after random");
  // The second map is admitted only for the verified Ichigo/Naruto pair.
  await middle(firstCity.s.zones.right);
  const village=await until(w=>w.s?.stage==="map"&&w.s.map==="liuhunjie","Village selectable for browsing");
  await middle(village.s.zones.center);await p.clock.runFor(150);
  assert.equal((await state()).s.stage,"map","Unverified Rukia/Village pair must not start loading");
  await middle(village.s.zones.left);
  const city=await until(w=>w.s?.stage==="map"&&w.s.map==="xianshi","City re-selected");
  if(randomReplay){
    await middle(city.s.zones.left);await until(w=>w.s.map==="random","Original random map");
    const actual=p.locator("#asset-status");
    for(let i=0;i<120;i++){
      const current=await state();await middle(current.s.zones.center);
      const chosen=await p.evaluate(()=>{const s=window.bvnCharacterSelectEvidence;return {stage:s.stage,map:s.mapId,selected:s.selectedMap,events:s.events};});
      const result=chosen.events.findLast(e=>["map-confirm","selection-boundary"].includes(e.type));
      assert.equal(result.previewId,"random");
      if(result.type==="map-confirm"){
        assert.equal(result.mapId,"xianshi");assert(result.randomDraws>0);
        rolls.push({mapAccepted:result.mapId,rawDraws:result.randomDraws});break;
      }
      assert.equal(chosen.stage,"map");assert.equal(chosen.map,"random");assert.equal(chosen.selected,null);
      assert.notEqual(result.id,"xianshi");assert(result.randomDraws>0);
      assert.match(await actual.textContent(),/尚不能入场/);
      rolls.push({mapRejected:result.id,rawDraws:result.randomDraws});
      await p.clock.runFor(66);
    }
    assert(rolls.at(-1).mapAccepted);console.log(JSON.stringify({realPracticeRandom:rolls}));
  }else await middle(city.s.zones.center);
  if(badBurst||badAirUArt||badAirJArt||badGroundUGuard||badJ3Guard||badDirect||bad||badU||badBisha||badAirBisha||badSuper||badDash||badAirDash||badThrow||badWanKai){
    await until(w=>failed.length&&(!w.s.loading||w.s.loading.phase==="failed"||w.s.loading.error||w.s.boundary),
      "Invalid Rukia sheet rejected");
    await p.clock.runFor(1800);assert(!(await state()).g);
    console.log(JSON.stringify({rejectedCorruptAsset:failed[0],battleCreated:false}));
  }else{
    const loaded=await until(w=>w.s.events?.length===6,"Six authentic load callbacks");
    assert.deepEqual(loaded.s.events,[selectedId,"naruto","kon","garra","xianshi",null]);
    const ready=await until(w=>w.g?.r?.p1?.hp===1000&&w.g.r.p2?.hp===1000,"Rukia battle");
    assert.deepEqual(ready.g.actors,[selectedId,"naruto"]);assert.equal(ready.g.hud.timer,"infinity");
    // Original fighter.xml and select.xml: Rukia (Gigai) is a distinct roster entry, not Shikai.
    assert.equal(ready.g.hud.portraitManifest,directShikai?"6779eb854ec4c7fc4f374d3ca464a6a24b8b9a577239cc639416340af04e96ad":"b28021eadbfc70a5e92363d1b21f59db0d2c23c47bb2aaa73a5971a06ab8b47d");
    assert.deepEqual(ready.g.hud.portraits,[["p1","portrait-"+selectedId],["p2","portrait-naruto"]]);
    if(directShikai)assert.deepEqual([ready.g.r.p1.fighterId,ready.g.r.p1.actorSymbol,ready.g.r.p1.outerFrame,ready.g.r.p1.frame,ready.g.r.p1Mode],["rukia_shijie",952,3,1,"shikai"]);
    if(process.env.BVN_RUKIA_GHOST==="coexist"){
      assert(directShikai);
      const {verifyRukiaGhostCoexist}=await import("./helpers/representative-rukia-ghost.mjs");await verifyRukiaGhostCoexist({p,until});
      await p.keyboard.down("Escape");const pause=await until(w=>w.g.pause?.open,"pause active ghost");await p.keyboard.up("Escape");
      const title=pause.g.pause.paint.rows.find(r=>r.key==="game-title");
      await middle(title);await p.clock.runFor(80);await middle(title);
      const confirm=await until(w=>w.g.pause?.titleConfirm?.tweenProgress===1,"title confirm");
      const yes=confirm.g.pause.titleConfirm.paint.rows.find(r=>r.key==="yes"||r.action==="yes");
      await middle(yes);await p.clock.runFor(80);await middle(yes);await until(w=>w.t.phase==="title"&&w.t.gen>menu.t.gen,"genuine title return");
      const at=await p.evaluate(()=>({pcm:__rukiaGhostPaint.pcm.length,dust:__rukiaGhostPaint.dust.length,returned:bvnStockTrainingFightEvidence.returnedToTitle}));
      await p.clock.runFor(1000);const later=await p.evaluate(()=>({pcm:__rukiaGhostPaint.pcm.length,dust:__rukiaGhostPaint.dust.length,returned:bvnStockTrainingFightEvidence.returnedToTitle}));
      assert.deepEqual(later,at);assert(at.returned);assert.deepEqual(errors,[]);
      console.log(JSON.stringify({returnedToTitle:true,ghostAudioAndDrawStable:at}));return;
    }
    if(process.env.BVN_RUKIA_GHOST==="vertical"){const {verifyRukiaGhostVertical}=await import("./helpers/representative-rukia-ghost.mjs");await verifyRukiaGhostVertical({p,c,until,directShikai});assert.deepEqual(errors,[]);return;}
    if(process.env.BVN_RUKIA_GHOST==="ground"){const {verifyRukiaGhostGround}=await import("./helpers/representative-rukia-ghost.mjs");await verifyRukiaGhostGround({p,c,until,directShikai});assert.deepEqual(errors,[]);return;}
    if(process.env.BVN_REPRESENTATIVE_MOVE_LIST==="1"){
      const {verifyRepresentativeMoveList}=await import("./helpers/representative-move-list.mjs");
      await verifyRepresentativeMoveList({p,id:selectedId,readPause:async()=>(await state()).g?.pause});
      if(!directShikai){
        await p.keyboard.down("KeyJ");await p.keyboard.down("KeyK");
        await until(w=>w.g.r.p1Mode==="wankai"&&w.g.r.held.j&&w.g.r.held.k,"real transformation");
        await p.keyboard.up("KeyJ");await p.keyboard.up("KeyK");
        await until(w=>w.g.r.p1.actorSymbol===952&&w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle","transformed source actor");
        await verifyRepresentativeMoveList({p,id:"rukia_shijie",readPause:async()=>(await state()).g?.pause});
      }
      assert.deepEqual(errors,[]);return;
    }
    async function verifyAssistExit(){
      const {verifyRukiaGarraAssist}=await import("./helpers/verify-rukia-garra-assist.mjs");
      await verifyRukiaGarraAssist({p,c,until,directShikai,touchCombat});
      if(directShikai){
        await p.keyboard.down("Escape");const pause=await until(w=>w.g.pause?.open,"actual dual assist pause");await p.keyboard.up("Escape");
        assert(pause.g.r.garra.visible&&pause.g.r.kon.visible,"cleanup must actually leave two living assists");
        const titleButton=pause.g.pause.paint.rows.find(r=>r.key==="game-title");
        await middle(titleButton);await p.clock.runFor(80);await middle(titleButton);
        const confirm=await until(w=>w.g.pause?.titleConfirm?.tweenProgress===1,"real original dual exit");
        const yes=confirm.g.pause.titleConfirm.paint.rows.find(r=>r.key==="yes"||r.action==="yes");
        await middle(yes);await p.clock.runFor(80);await middle(yes);await until(w=>w.t.phase==="title"&&w.t.gen>menu.t.gen,"title after real dual exit");
        const before=await p.evaluate(()=>structuredClone(window.__rukiaGarra));await p.clock.runFor(900);
        const after=await p.evaluate(()=>structuredClone(window.__rukiaGarra));assert.deepEqual(after,before,"both destroyed assists leave no stale real Canvas or PCM");
        console.log(JSON.stringify({activeDualReturn:true,noStaleCanvasOrPcm:true}));
      }
      assert.deepEqual(errors,[]);return;
    }
    if(process.env.BVN_RUKIA_GARRA_ASSIST&&!trainingLoop)return verifyAssistExit();
    if(process.env.BVN_RUKIA_ACTIVE_ASSIST){
      const {verifyRukiaActiveAssist}=await import("./helpers/verify-rukia-active-assist.mjs");
      await verifyRukiaActiveAssist({p,c,until,directShikai,touchCombat});
      if(process.env.BVN_RUKIA_ACTIVE_ASSIST==="transform"){
        await p.keyboard.down("Escape");const pause=await until(w=>w.g.pause?.open,"active source assist pause");await p.keyboard.up("Escape");
        assert(pause.g.r.kon.visible,"must leave the actual existing assist alive, not a clean empty scene");
        const titleButton=pause.g.pause.paint.rows.find(r=>r.key==="game-title");
        await middle(titleButton);await p.clock.runFor(80);await middle(titleButton);
        const confirm=await until(w=>w.g.pause?.titleConfirm?.tweenProgress===1,"real original exit confirmation");
        const yes=confirm.g.pause.titleConfirm.paint.rows.find(r=>r.key==="yes"||r.action==="yes");
        await middle(yes);await p.clock.runFor(80);await middle(yes);await until(w=>w.t.phase==="title"&&w.t.gen>menu.t.gen,"actual title after Kon teardown");
        const before=await p.evaluate(()=>structuredClone(window.__rukiaKon));await p.clock.runFor(900);
        const after=await p.evaluate(()=>structuredClone(window.__rukiaKon));assert.deepEqual(after,before,"destroyed battle cannot draw or start stale Kon voices on the genuine title");
        console.log(JSON.stringify({activeKonReturn:true,noStaleCanvasOrPcm:true,sourceStarts:before.voice.length}));
      }
      assert.deepEqual(errors,[]);return;
    }
    const cdp=touchCombat?await c.newCDPSession(p):null;
    const down=async key=>{
      if(!cdp)return p.keyboard.down(key);
      const control=p.locator('#local-duel-controls [data-key="Key'+key.toUpperCase()+'"]');
      const r=await control.boundingBox();assert(r?.width>0&&r.height>0,"Missing visible touch control: "+key);
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:r.x+r.width/2,y:r.y+r.height/2}]});
    };
    const up=key=>cdp?cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}):p.keyboard.up(key);
    await down("k");await until(w=>w.g.r.held.k&&w.g.r.p1.y<570,"Rukia jumped");await up("k");
    const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
    await until(w=>idle(w)&&w.g.r.p1.y===570,"landed");
    async function approach(){
      await down("d");const close=await until(w=>w.g.r.held.right&&w.g.r.p2.x-w.g.r.p1.x<=40,"walk into range",{step:5});
      await up("d");await until(idle,"settled");assert(close.g.r.p1.x>ready.g.r.p1.x);
    }
    if(process.env.BVN_RUKIA_AIR_OVERLOAD){const {verifyRukiaAirOverload}=await import("./helpers/verify-rukia-air-overload.mjs");await verifyRukiaAirOverload({p,c,until,down,up,touchCombat,actorSymbol:directShikai?952:499});}
    if(process.env.BVN_RUKIA_NEUTRAL_AIR_HURT){const {verifyRukiaNeutralAirHurt}=await import("./helpers/verify-rukia-neutral-air-hurt.mjs");await verifyRukiaNeutralAirHurt({p,until,down,up,touchCombat,actorSymbol:directShikai?952:499});}
    if(process.env.BVN_RUKIA_GUARD_PRIORITY==="1"){const {verifyRukiaGuardPriority}=await import("./helpers/verify-rukia-guard-priority.mjs");await verifyRukiaGuardPriority({p,c,until,actorSymbol:directShikai?952:499});}
    if(process.env.BVN_GIGAI_BURST==="1"){const {verifyGigaiBurst}=await import("./helpers/verify-rukia-gigai-burst.mjs");await verifyGigaiBurst({p,until,approach,down,up,touchCombat,actorSymbol:directShikai?952:499});}
    if(process.env.BVN_GIGAI_J3_GUARD){const {verifyGigaiJ3Guard}=await import("./helpers/verify-gigai-j3-guard.mjs");await verifyGigaiJ3Guard({p,until,down,up,approach,touchCombat});}
    if(process.env.BVN_GIGAI_J2_GUARD){const {verifyGigaiJ2Guard}=await import("./helpers/verify-gigai-j2-guard.mjs");await verifyGigaiJ2Guard({p,until,down,up,approach,touchCombat});}
    if(process.env.BVN_GIGAI_GUARD_INCOMING){const {verifyGigaiGuardIncoming}=await import("./helpers/verify-gigai-guard-incoming.mjs");await verifyGigaiGuardIncoming({p,c,until,down,up,touchCombat,approach});}
    if(process.env.BVN_RUKIA_WALK_K==="1"){const {verifyWalkK}=await import("./helpers/verify-rukia-walk-k.mjs");await verifyWalkK({p,until});}
    if(process.env.BVN_RUKIA_ROOF_DROP==="1"){const {verifyGigaiRoofDrop}=await import("./helpers/verify-rukia-gigai-roof-drop.mjs");await verifyGigaiRoofDrop({p,c,down,up,until,touchCombat});}
    if(process.env.BVN_RUKIA_ROOFTOP==="1"){const {verifyGigaiRooftop}=await import("./helpers/verify-rukia-gigai-rooftop.mjs");await verifyGigaiRooftop({p,down,up,until,touchCombat});}
    if(process.env.BVN_RUKIA_DOUBLE_K==="1"){const {verifyGigaiDoubleK}=await import("./helpers/verify-rukia-gigai-double-k.mjs");await verifyGigaiDoubleK({p,down,up,until,touchCombat});}
    if(directShikai&&!directSlice){const {verifySelectedShikai}=await import("./helpers/verify-selected-shikai.mjs");await verifySelectedShikai({p,c,until,down,up,touchCombat,approach});}
    if(process.env.BVN_GIGAI_TRANSFORM_BOUNDARIES==="1"){const {verifyGigaiTransformBoundaries}=await import("./helpers/verify-gigai-transform-boundaries.mjs");await verifyGigaiTransformBoundaries({p,c,until,down,up,touchCombat});}
    if(verifyWanKai){const {verifyWanKai:verify}=await import("./helpers/verify-rukia-wankai.mjs");await verify({p,c,until,approach,touchCombat});}
    if(verifyWanKai&&process.env.BVN_SHIKAI_BURST_AFTER_WANKAI==="1"){const {verifyGigaiBurst}=await import("./helpers/verify-rukia-gigai-burst.mjs");await verifyGigaiBurst({p,until,approach,down,up,touchCombat,actorSymbol:952});}
    const reciprocal=process.env.BVN_RUKIA_RECIPROCAL_HP==="1";
    if(reciprocal){const {verifyRukiaReciprocalHp}=await import("./helpers/verify-rukia-reciprocal-hp.mjs");await verifyRukiaReciprocalHp({p,transformed:verifyWanKai});}
    if(trainingLoop){
      const {verifyRepresentativeMoveList}=await import("./helpers/representative-move-list.mjs");
      await verifyRepresentativeMoveList({p,id:selectedId,readPause:async()=>(await state()).g?.pause});
      await verifyAssistExit();
      assert.equal(p.url(),url.href);
      assert(![...requests].some(path=>path.endsWith(".swf")));
      return;
    }
    if(process.env.BVN_SHIKAI_AIR_BOUNDARIES==="1"){const {verifySelectedShikaiAirBoundaries}=await import("./helpers/verify-selected-shikai-air-boundaries.mjs");await verifySelectedShikaiAirBoundaries({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_SWORD_CANCEL==="1"){const {verifyShikaiSwordCancel}=await import("./helpers/verify-shikai-sword-cancel.mjs");await verifyShikaiSwordCancel({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_THROWS==="1"){const {verifyShikaiThrows}=await import("./helpers/verify-shikai-throws.mjs");await verifyShikaiThrows({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_GIGAI_GUARD_GRANTS){const {verifyGigaiGuardGrants}=await import("./helpers/verify-gigai-guard-grants.mjs");await verifyGigaiGuardGrants({p,c,until,down,up,touchCombat,recovery:process.env.BVN_GIGAI_GUARD_GRANTS==="recovery"});}
    if(process.env.BVN_SHIKAI_DASH_AIR_LINK){const {verifyShikaiDashAirLink}=await import("./helpers/verify-shikai-dash-air-link.mjs");await verifyShikaiDashAirLink({p,until,down,up,touchCombat,high:process.env.BVN_SHIKAI_DASH_AIR_LINK==="high"});}
    if(process.env.BVN_SHIKAI_LANDING_J==="1"){const {verifyShikaiLandingJ}=await import("./helpers/verify-shikai-landing-j.mjs");await verifyShikaiLandingJ({p,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_ROOF_SUPER==="1"){const {verifyRukiaRoofSuper}=await import("./helpers/verify-rukia-roof-super.mjs");await verifyRukiaRoofSuper({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_GUARD_GRANT){const {verifyShikaiGuardGrant}=await import("./helpers/verify-shikai-guard-grant.mjs");await verifyShikaiGuardGrant({p,c,until,down,up,touchCombat,grant:process.env.BVN_SHIKAI_GUARD_GRANT});}
    if(process.env.BVN_SHIKAI_GUARD==="1"){const {verifyShikaiGuard}=await import("./helpers/verify-shikai-guard.mjs");await verifyShikaiGuard({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_AIR_DASH==="1"){const {verifyShikaiAirDash}=await import("./helpers/verify-shikai-air-dash.mjs");await verifyShikaiAirDash({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_DASH==="1"){const {verifyShikaiDash}=await import("./helpers/verify-shikai-dash.mjs");await verifyShikaiDash({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_OVERLOAD){const {verifyShikaiOverload}=await import("./helpers/verify-shikai-overload.mjs");await verifyShikaiOverload({p,c,until,down,up,touchCombat,yellow:process.env.BVN_SHIKAI_OVERLOAD==="yellow"});}
    if(process.env.BVN_GIGAI_STEEL_INCOMING==="1"){const {verifyGigaiSteelIncoming}=await import("./helpers/verify-gigai-steel-incoming.mjs");await verifyGigaiSteelIncoming({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_STEEL_INCOMING==="1"){const {verifyShikaiSteelIncoming}=await import("./helpers/verify-shikai-steel-incoming.mjs");await verifyShikaiSteelIncoming({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_SUPER_BISHA==="1"){const {verifyShikaiSuperBisha}=await import("./helpers/verify-shikai-super-bisha.mjs");await verifyShikaiSuperBisha({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_UPPER_BISHA==="1"){const {verifyShikaiUpperBisha}=await import("./helpers/verify-shikai-upper-bisha.mjs");await verifyShikaiUpperBisha({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_BISHA==="1"){const {verifyShikaiBisha}=await import("./helpers/verify-shikai-bisha.mjs");await verifyShikaiBisha({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_UP_J_CANCEL==="1"){const {verifyShikaiUpJCancel}=await import("./helpers/verify-shikai-up-j-cancel.mjs");await verifyShikaiUpJCancel({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_UP_J==="1"){const {verifyShikaiUpJ}=await import("./helpers/verify-shikai-up-j.mjs");await verifyShikaiUpJ({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_DOWN_J_CANCEL==="1"){const {verifyShikaiDownJCancel}=await import("./helpers/verify-shikai-down-j-cancel.mjs");await verifyShikaiDownJCancel({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_DOWN_J==="1"){const {verifyShikaiDownJ}=await import("./helpers/verify-shikai-down-j.mjs");await verifyShikaiDownJ({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_UP_U==="1"){const {verifyShikaiUpU}=await import("./helpers/verify-shikai-up-u.mjs");await verifyShikaiUpU({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_DOWN_U==="1"){const {verifyShikaiDownU}=await import("./helpers/verify-shikai-down-u.mjs");await verifyShikaiDownU({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_AIR_U==="1"){const {verifyShikaiAirU}=await import("./helpers/verify-shikai-air-u.mjs");await verifyShikaiAirU({p,until,down,up});}
    if(process.env.BVN_SHIKAI_GROUND_U==="1"){const {verifyShikaiGroundU}=await import("./helpers/verify-shikai-ground-u.mjs");await verifyShikaiGroundU({p,until,down,up});}
    if(process.env.BVN_SHIKAI_AIR_J==="1"){const {verifyShikaiAirJ}=await import("./helpers/verify-shikai-air-j.mjs");await verifyShikaiAirJ({p,until,down,up});}
    if(process.env.BVN_SHIKAI_CHAIN==="1"){const {verifyShikaiChain}=await import("./helpers/verify-shikai-chain.mjs");await verifyShikaiChain({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_SHIKAI_J1==="1"){const {verifyShikaiJ1}=await import("./helpers/verify-shikai-j1.mjs");await verifyShikaiJ1({p,until,down,up});}
    if((verifyWanKai||directShikai)&&process.env.BVN_WANKAI_JUMP==="1"){const {verifyShikaiJump}=await import("./helpers/verify-rukia-shikai-jump.mjs");await verifyShikaiJump({p,down,up,until,touchCombat});}
    if(verifyAirDash){const {verifyRukiaAirDash}=await import("./helpers/verify-rukia-air-dash.mjs");await verifyRukiaAirDash({p,until,down,up});}
    if(verifyDash){const {verifyRukiaDash}=await import("./helpers/verify-rukia-dash.mjs");await verifyRukiaDash({p,until,down,up,approach});}
    if(verifyThrows){const {verifyRukiaThrows}=await import("./helpers/verify-rukia-throws.mjs");await verifyRukiaThrows({p,until,down,up,approach});}
    if(process.env.BVN_GIGAI_ROOF_SUPER==="1"){const {verifyRukiaRoofSuper}=await import("./helpers/verify-rukia-roof-super.mjs");await verifyRukiaRoofSuper({p,c,until,down,up,touchCombat,actorSymbol:499});}
    if(verifySuper){const {verifyRukiaSuperBisha}=await import("./helpers/verify-rukia-super-bisha.mjs");await verifyRukiaSuperBisha({p,until,down,up,approach});}
    if(verifyAirBisha){const {verifyRukiaAirBisha}=await import("./helpers/verify-rukia-air-bisha.mjs");await verifyRukiaAirBisha({p,until,down,up,approach});}
    if(verifyBisha){const {verifyRukiaBisha}=await import("./helpers/verify-rukia-bisha.mjs");await verifyRukiaBisha({p,until,down,up,approach});}
    if(verifyDownUZero){
      const {verifyRukiaDownUZero}=await import("./helpers/verify-rukia-down-u-zero.mjs");
      await verifyRukiaDownUZero({p,until,approach});
    }
    if(process.env.BVN_GIGAI_CHAIN_LOW_HP==="1"){const {verifyGigaiChainLowHp}=await import("./helpers/verify-gigai-chain-low-hp.mjs");await verifyGigaiChainLowHp({p,until,down,up,approach,touchCombat});}
    if(verifyTrainingZero){
      const {verifyRukiaTrainingZero}=await import("./helpers/verify-rukia-training-zero.mjs");
      await verifyRukiaTrainingZero({p,down,up,until,approach});
    }
    if(verifyJ1Break){
      const {verifyRukiaJ1Break}=await import("./helpers/verify-rukia-j1-break.mjs");await verifyRukiaJ1Break({p,down,up,until,approach});
    }
    if(verifyJ1Guard){
      const {verifyRukiaJ1Guard}=await import("./helpers/verify-rukia-j1-guard.mjs");
      await verifyRukiaJ1Guard({p,c,down,up,until,approach});await until(w=>idle(w)&&w.g.r.p2.hp===1000,"J1 guard complete");
    }
    if(verifyDownU){
      const {verifyRukiaDownU}=await import("./helpers/verify-rukia-down-u.mjs");
      await verifyRukiaDownU({p,c,until,down,up,approach});
      await until(w=>idle(w)&&w.g.r.p2.hp===1000,"S+U and target restored");
    }
    if(verifyUpU){
      const {verifyRukiaUpU}=await import("./helpers/verify-rukia-up-u.mjs");
      await verifyRukiaUpU({p,c,until,down,up});await until(w=>idle(w)&&w.g.r.p2.hp===1000,"W+U restored");
    }
    if(verifyUpJ){
      const {verifyRukiaUpJ}=await import("./helpers/verify-rukia-up-j.mjs");
      await verifyRukiaUpJ({p,c,until,down,up,approach});await until(w=>idle(w)&&w.g.r.p2.hp===1000,"W+J recovery");
    }
    if(verifyDownJ){
      const {verifyRukiaDownJ}=await import("./helpers/verify-rukia-down-j.mjs");
      await verifyRukiaDownJ({p,c,until,down,up,approach});await until(w=>idle(w)&&w.g.r.p2.hp===1000,"S+J recovery");
    }
    if(verifyLinks){
      const {verifyRukiaULinks}=await import("./helpers/verify-rukia-u-links.mjs");
      await verifyRukiaULinks({p,until,down,up,approach});await until(w=>idle(w)&&w.g.r.p2.hp===1000,"linked U recovery");
    }
    if(process.env.BVN_GIGAI_FALL_GRANTS){const {verifyGigaiFallGrants}=await import("./helpers/verify-gigai-fall-grants.mjs");await verifyGigaiFallGrants({p,c,until,down,up,touchCombat});}
    if(process.env.BVN_GIGAI_LANDING_J){const {verifyGigaiLandingJ}=await import("./helpers/verify-gigai-landing-j.mjs");await verifyGigaiLandingJ({p,until,down,up,touchCombat});}
    if(process.env.BVN_GIGAI_AIR_U){const {verifyGigaiAirU}=await import("./helpers/verify-gigai-air-u.mjs");await verifyGigaiAirU({p,until,down,up,touchCombat});}
    if(process.env.BVN_GIGAI_AIR_J){const {verifyGigaiAirJ}=await import("./helpers/verify-gigai-air-j.mjs");await verifyGigaiAirJ({p,until,down,up,touchCombat});}
    if(process.env.BVN_GIGAI_GROUND_MIRROR){const {verifyGigaiGroundMirror}=await import("./helpers/verify-gigai-ground-mirror.mjs");await verifyGigaiGroundMirror({p,c,until,down,up,approach,touchCombat});}
    if(process.env.BVN_GIGAI_UP_U_GUARD){const {verifyGigaiUpUGuard}=await import("./helpers/verify-gigai-up-u-guard.mjs");await verifyGigaiUpUGuard({p,c,until,down,up,approach,touchCombat});}
    if(process.env.BVN_GIGAI_DIRECTION_GUARD){const {verifyGigaiDirectionGuard}=await import("./helpers/verify-gigai-direction-guard.mjs");await verifyGigaiDirectionGuard({p,c,until,down,up,approach,touchCombat});}
    if(process.env.BVN_GIGAI_DIRECTION_LOW){const {verifyGigaiDirectionLow}=await import("./helpers/verify-gigai-direction-low.mjs");await verifyGigaiDirectionLow({p,c,until,down,up,approach,touchCombat});}
    if(process.env.BVN_GIGAI_GROUND_U_GUARD){const {verifyGigaiGroundUGuard}=await import("./helpers/verify-gigai-ground-u-guard.mjs");await verifyGigaiGroundUGuard({p,until,down,up,approach,touchCombat});}
    if(process.env.BVN_GIGAI_GROUND_U_LOW){const {verifyGigaiGroundULow}=await import("./helpers/verify-gigai-ground-u-low.mjs");await verifyGigaiGroundULow({p,until,down,up,approach,touchCombat});}
    if(verifyGroundU){
      const {verifyRukiaGroundU}=await import("./helpers/verify-rukia-ground-u.mjs");
      await verifyRukiaGroundU({p,until,down,up});await until(w=>idle(w)&&w.g.r.p2.hp===1000,"U recovery");
    }
    if(verifyFinisher){
      const {verifyRukiaJ3}=await import("./helpers/verify-rukia-ground-j3.mjs");
      await verifyRukiaJ3({p,until,down,up,approach});await until(w=>idle(w)&&w.g.r.p2.hp===1000,"J3 recovery");
    }
    if(verifyChain){
      const {verifyRukiaJ2}=await import("./helpers/verify-rukia-ground-j2.mjs");
      await verifyRukiaJ2({p,until,down,up,approach});await until(w=>idle(w)&&w.g.r.p2.hp===1000,"J2 recovery");
    }
    if(process.env.BVN_RUKIA_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_SHOT});
    // Direct Up+U can strand the target on the raised floor: a street-level
    // neutral jab correctly misses them. Its separate link run covers the old jab/retaliation path.
    // The super ice launch can land P2 on the original raised right platform.
    // A subsequent real street-level jab must miss, not teleport them back.
    const here=(await state()).g.r,splitFloor=(verifyDash||verifyThrows||verifySuper)&&here.p1.y-here.p2.y>60;
    if(splitFloor){
      await approach();await down("j");await until(w=>w.g.r.p1Mode==="j1","lower street jab");await up("j");
      await until(idle,"street jab recovered");assert.equal((await state()).g.r.p2.hp,1000);
    }
    const basicCombat=!process.env.BVN_RUKIA_AIR_OVERLOAD&&!process.env.BVN_RUKIA_NEUTRAL_AIR_HURT&&!process.env.BVN_RUKIA_GUARD_PRIORITY&&!process.env.BVN_GIGAI_FALL_GRANTS&&!process.env.BVN_GIGAI_LANDING_J&&!process.env.BVN_GIGAI_AIR_U&&!process.env.BVN_GIGAI_AIR_J&&!process.env.BVN_GIGAI_GROUND_MIRROR&&!process.env.BVN_GIGAI_UP_U_GUARD&&!process.env.BVN_GIGAI_DIRECTION_GUARD&&!process.env.BVN_GIGAI_DIRECTION_LOW&&!process.env.BVN_GIGAI_GROUND_U_GUARD&&!process.env.BVN_GIGAI_GROUND_U_LOW&&!process.env.BVN_GIGAI_J3_GUARD&&!process.env.BVN_GIGAI_J2_GUARD&&process.env.BVN_GIGAI_CHAIN_LOW_HP!=="1"&&!process.env.BVN_GIGAI_GUARD_INCOMING&&!process.env.BVN_GIGAI_GUARD_GRANTS&&process.env.BVN_GIGAI_TRANSFORM_BOUNDARIES!=="1"&&process.env.BVN_GIGAI_STEEL_INCOMING!=="1"&&!directShikai&&!reciprocal&&!verifyWanKai&&!splitFloor&&!(verifyUpU&&(process.env.BVN_RUKIA_UP_U_SCENARIO??"direct")==="direct");
    if(basicCombat){
      await approach();await down("j");await until(w=>w.g.r.held.j&&w.g.r.p1.frame>=149&&w.g.r.p1.pose==="attack","own J");await up("j");
      await until(w=>w.g.r.p2.hp===970,"Rukia hit Naruto");await until(w=>idle(w)&&w.g.r.p2.hp===1000,"Naruto recovered");
      await approach();await p.keyboard.down("Numpad1");await until(w=>w.g.r.p2.pose==="attack","P2 ground J");await p.keyboard.up("Numpad1");
      await until(w=>w.g.r.p1.hp<1000&&w.g.r.p1.pose==="hurt","Rukia received a genuine hit");
      await until(w=>idle(w)&&w.g.r.p1.hp===1000,"Rukia recovered");
    }
    if(directShikai){const selectedRows=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows);assert(selectedRows.every(w=>w.p1.fighterId==="rukia_shijie"&&w.p1.actorSymbol===952&&w.p1.outerFrame===3));assert(!selectedRows.some(w=>w.p1Mode==="wankai"||w.events.some(e=>e.type==="wankai-request"||e.type==="wankai-handoff")));}
    await p.keyboard.down("Escape");const pause=await until(w=>w.g.pause?.open,"pause");await p.keyboard.up("Escape");
    const titleButton=()=>pause.g.pause.paint.rows.find(r=>r.key==="game-title");
    await middle(titleButton());await p.clock.runFor(80);await middle(titleButton());
    const confirm=await until(w=>w.g.pause?.titleConfirm?.tweenProgress===1,"title confirm");
    const yes=confirm.g.pause.titleConfirm.paint.rows.find(r=>r.key==="yes"||r.action==="yes");
    await middle(yes);await p.clock.runFor(80);await middle(yes);await until(w=>w.t.phase==="title"&&w.t.gen>menu.t.gen,"returned to genuine title");
    assert.equal(p.url(),url.href);assert(requests.has("/html5/assets/fight-bgm/bleach.mp3"));
    console.log(JSON.stringify({mode:40,selected:selectedId,combatInput:touchCombat?"trusted-touch":"keyboard",portraitVerified:true,sixVerifiedJobs:true,jumpAndWalk:true,firstJ:directShikai&&!directSlice||basicCombat,hurt:directShikai&&!directSlice||basicCombat,recovered:true,returnedToTitle:true}));
  }
  assert(![...requests].some(path=>path.endsWith(".swf")));assert.deepEqual(errors,[]);
}
try{await run();}finally{await b.close();}
