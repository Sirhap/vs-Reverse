import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
assert(!url.search&&!url.hash);
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 const trial=process.env.BVN_BLEACH_GROUND??"player",rival=process.env.BVN_BLEACH_RIVAL??"uryuu";p.on("pageerror",e=>errors.push(e.message));
 await c.addInitScript(({kind,pick,rival})=>{Error.stackTraceLimit=50;const rand=Math.random;let used=false;Math.random=()=>{const stack=Error().stack;if(stack.includes("initSingle")&&!used){used=true;return pick;}
  if(stack.includes("sampleArcadeBleachFirstNeutral")){const g=window.bvnStockBleachFirstIntro?.ground;
   if(kind==="cpu"&&g&&g.contacts.length===0&&Math.abs(g.p1.x-g.p2.x)<(rival==="uryuu"?125:55))return .0499;return .95;}return rand();};
  window.bleachSound=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer)window.bleachSound.push([this.buffer.length,this.loop]);return start.apply(this,a);};
 },{kind:trial,pick:{uryuu:.1,chad:.5,ichigo_zero:.9}[rival],rival});
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro,notice:document.querySelector("#asset-status").textContent}));
 async function wait(f,why){for(let i=0;i<1100;i++){const r=await read();if(errors.length)throw Error(errors.join(";"));if(f(r))return r;await p.clock.runFor(20);await sleep(4);}throw Error(why+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"menu");await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(r=>r.t.section==="single"&&r.t.rows.some(t=>t.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await mid((await read()).t.rows.find(r=>r.key==="arcade"));await p.clock.runFor(230);if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"original fighter selection");
 await tap(750,125);await tap(750,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Naruto selection");assert.deepEqual(w.s.fighterChoices,["naruto"]);
 await p.evaluate(()=>{localStorage.setItem("bvn33-native-fighter-life","0.5");localStorage.setItem("bvn33-native-fight-time","30");});await tap(40,125);
 w=await wait(r=>r.a?.mission,"true opposite faction");assert.deepEqual([w.a.mission.p1.fighter,w.a.mission.p2.fighter,w.a.mission.p1.assister,w.a.mission.p2.assister,w.a.mission.map],["naruto",rival,"kon","orihime","jianchang"]);
 w=await wait(r=>["bleach-first-active","bleach-first-round-boundary","bleach-first-combat-boundary","bleach-first-loaded","loading-failed"].includes(r.a.phase),"actual source intro+round");
 assert.equal(w.a.phase,"bleach-first-active",JSON.stringify(w));assert.equal(w.a.loaded.jobs,6);assert.equal(w.a.loaded.floorCount,0);assert(w.g.hud&&w.g.opening&&w.g.finished&&w.g.playable);
 assert.deepEqual(w.g.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["naruto",1118,1179],[rival,...({uryuu:[1069,1139],chad:[944,968],ichigo_zero:[687,730]})[rival]]]);
 const series=trial==="series",seen=new Set(),rivalFrames=new Set(),winFrames=new Set(),rounds=new Set(),movingToTarget=trial==="cpu"&&rival==="uryuu"?117:36;let moving=false,attack=false,photoRound=0,lastAssist=null;
 for(let i=0;i<(series?10000:2000);i++){
  w=await read();if(errors.length||w.g?.ground.reason)throw Error(JSON.stringify({errors,notice:w.notice,g:w.g?.ground}));const g=w.g.ground,a=g.p1,d=g.p2;seen.add(a.frame);rivalFrames.add(d.frame);rounds.add(g.round);if(g.orihime?.decision)lastAssist=g.orihime.decision;if(g.settle?.pose)winFrames.add(g.settle.pose.frame);
  if(series&&w.a.phase==="naruto-winner-asset-boundary")break;
  if(!series&&g.contacts.length&&a.pose==="idle"&&d.pose==="idle")break;
  const active=g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false;
  const want=active&&(series||!g.contacts.length)&&d.x-a.x>movingToTarget&&a.pose!=="attack"&&a.pose!=="hurt";
  if(want!==moving){await p.keyboard[want?"down":"up"]("d");moving=want;}
  const hit=trial!=="cpu"&&active&&!want&&(series||!g.contacts.length)&&a.pose==="idle"&&d.pose==="idle"&&d.x-a.x<=36;
  if(hit!==attack){await p.keyboard[hit?"down":"up"]("j");attack=hit;}
  if(process.env.BVN_BLEACH_BATTLE_SHOT&&g.contacts.length&&(!series||g.phase==="ko-result")&&photoRound!==g.round){photoRound=g.round;await p.screenshot({path:process.env.BVN_BLEACH_BATTLE_SHOT});}
  await p.clock.runFor(34);
 }
 if(moving)await p.keyboard.up("d");if(attack)await p.keyboard.up("j");w=await read();const g=w.g.ground;
 if(series){assert.equal(w.a.phase,"naruto-winner-asset-boundary",JSON.stringify(w));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[1,2,0]);assert.equal(w.a.series.cause,"ko");assert.equal(w.a.mission.score,g.score);assert.equal(g.score,32800);assert(rivalFrames.has(1013)&&rivalFrames.has(1022)&&winFrames.has(1198),JSON.stringify({rivalFrames:[...rivalFrames],winFrames:[...winFrames]}));assert.equal(g.contacts.filter(h=>h.kind==="ko").length,2);}
 else{assert.equal(g.contacts.length,1,JSON.stringify(g));assert.equal(g.contacts[0].attacker,trial==="cpu"?"p2":"p1");assert.deepEqual([g.p1.hp,g.p2.hp],trial==="cpu"?[rival==="ichigo_zero"?460:480,500]:[500,480]);}
 const sound=await p.evaluate(()=>window.bleachSound);assert(sound.some(x=>x[1]&&[770688,rival==="ichigo_zero"?691200:658368,479808].includes(x[0])),JSON.stringify(sound));assert.equal(lastAssist?.assist,false);
 console.log(JSON.stringify({trial,mission:w.a.mission,opening:w.g.events,hit:g.contacts[0],p1:g.p1.hp,p2:g.p2.hp,frames:[...seen],rivalFrames:[...rivalFrames],winFrames:[...winFrames],rounds:[...rounds],sound,assist:lastAssist,series:w.a.series,phase:w.a.phase,score:g.score}));
}finally{await b.close();}
