// The actual default home entry used to let six signed fighter jobs complete
// while its independent original intro preparation was still pending. Hold
// the genuine original intro request (not its contents) to reproduce it.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
assert(!url.search&&!url.hash);
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await c.addInitScript(()=>{Error.stackTraceLimit=50;const random=Math.random;window.missionDraws=0;
  Math.random=()=>{const stack=Error().stack;if(stack.includes("initSingle")){window.missionDraws++;return .1;}if(stack.includes("sampleArcadeBleachFirstNeutral"))return .95;return random();};
 });
 let releaseIntro,intercepted=false;const held=new Promise(resolve=>releaseIntro=resolve),outcome=process.env.BVN_ARCADE_READINESS??"resume";
 await p.route("**/assets/intro-actors/naruto.png",async r=>{intercepted=true;await held;if(outcome==="missing")await r.abort();else await r.continue();});
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 const read=()=>p.evaluate(()=>{const status=document.querySelector("#asset-status");return {t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro,notice:status.textContent,hidden:status.hidden,draws:window.missionDraws};});
 async function wait(f,why){for(let i=0;i<1100;i++){const r=await read();if(errors.length)throw Error(errors.join(";"));if(f(r))return r;await p.clock.runFor(20);await sleep(4);}throw Error(why+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"menu");await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(r=>r.t.section==="single"&&r.t.rows.some(t=>t.key==="arcade"),"single");
 await p.clock.runFor(260);await mid((await read()).t.rows.find(r=>r.key==="arcade"));await p.clock.runFor(230);
 if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));
 w=await wait(r=>!r.hidden&&r.notice.includes("完成后自动进入"),"one confirmed request waits for original intro");
 assert(intercepted);assert(!w.a&&!w.s);assert.equal(w.draws,0);await p.clock.runFor(200);w=await read();assert(!w.a&&!w.s);
 if(outcome==="cancel"){
  const focus=w.t.focus;await p.keyboard.press("s");w=await wait(r=>r.t.focus!==focus&&r.hidden,"real menu navigation cancels pending entry");
  releaseIntro();await p.waitForLoadState("networkidle");await sleep(300);await p.clock.runFor(400);w=await read();assert(!w.a&&!w.s);assert.equal(w.draws,0);
  console.log("CANCELED original pending arcade request before release");
 }else{
  releaseIntro();
  if(outcome==="missing"){w=await wait(r=>!r.hidden&&r.notice.includes("未通过校验"),"missing original intro remains explicit");assert(!w.a&&!w.s);assert.equal(w.draws,0);console.log("MISSING original intro never enters selector");}
  else{
   w=await wait(r=>r.a?.phase==="tutorial","release resumes same confirmation without another input");
   await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"fighter selection");
   await tap(750,125);await tap(750,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Naruto selection");assert.deepEqual(w.s.fighterChoices,["naruto"]);
   await p.evaluate(()=>localStorage.setItem("bvn33-native-fighter-life","0.5"));await tap(40,125);
   w=await wait(r=>r.a?.phase==="bleach-first-active","original six loaded then actual battle");assert.equal(w.a.loaded.jobs,6);assert.equal(w.draws,1);
   assert.deepEqual([w.a.mission.p1.fighter,w.a.mission.p2.fighter,w.a.mission.p1.assister,w.a.mission.p2.assister,w.a.mission.map],["naruto","uryuu","kon","orihime","jianchang"]);
   let moving=false,j=false;
   for(let i=0;i<1200;i++){
    w=await read();assert(!w.g.ground.reason);const {p1,p2,contacts}=w.g.ground;
    if(contacts.length)break;
    const gap=p2.x-p1.x,want=gap>36;
    if(want!==moving){await p.keyboard[want?"down":"up"]("d");moving=want;}
    const hit=!want&&p1.pose==="idle"&&p2.pose==="idle";if(hit!==j){await p.keyboard[hit?"down":"up"]("j");j=hit;}
    await p.clock.runFor(34);
   }
   if(moving)await p.keyboard.up("d");if(j)await p.keyboard.up("j");w=await read();const g=w.g.ground;assert.equal(g.contacts.length,1);
   assert.equal(g.contacts[0].frame,132);assert.deepEqual([g.p1.hp,g.p2.hp],[500,480]);assert.equal(w.draws,1);
   console.log(JSON.stringify({released:true,phase:w.a.phase,jobs:w.a.loaded.jobs,draws:w.draws,hit:g.contacts[0]}));
  }
 }
}finally{await b.close();}
