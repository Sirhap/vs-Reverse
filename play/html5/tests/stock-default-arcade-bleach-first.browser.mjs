import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
assert(!url.search&&!url.hash);
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 const trial=process.env.BVN_BLEACH_GROUND??"player",rival=process.env.BVN_BLEACH_RIVAL??"uryuu";p.on("pageerror",e=>errors.push(e.message));
 await c.addInitScript(({kind,pick,rival})=>{Error.stackTraceLimit=50;const rand=Math.random;let draws=0;Math.random=()=>{const stack=Error().stack;if(stack.includes("initSingle")){draws++;window.missionDraws=draws;return pick;}
  if(stack.includes("sampleArcadeBleachFirstNeutral")){const g=window.bvnStockBleachFirstIntro?.ground;
   if((kind==="cpu"&&g?.contacts.length===0||kind==="cpu-series"||kind==="block"&&g?.contacts.length===0&&g.p1.defenseActive)&&g&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<(rival==="uryuu"?125:55))return .0499;return .95;}return rand();};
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
 await p.evaluate(()=>{localStorage.setItem("bvn33-native-fighter-life","0.5");localStorage.setItem("bvn33-native-fight-time","60");});await tap(40,125);
 w=await wait(r=>r.a?.mission,"true opposite faction");assert.deepEqual([w.a.mission.p1.fighter,w.a.mission.p2.fighter,w.a.mission.p1.assister,w.a.mission.p2.assister,w.a.mission.map],["naruto",rival,"kon","orihime","jianchang"]);
 w=await wait(r=>["bleach-first-active","bleach-first-round-boundary","bleach-first-combat-boundary","bleach-first-loaded","loading-failed"].includes(r.a.phase),"actual source intro+round");
 assert.equal(w.a.phase,"bleach-first-active",JSON.stringify(w));assert.equal(w.a.loaded.jobs,6);assert.equal(w.a.loaded.floorCount,0);assert(w.g.hud&&w.g.opening&&w.g.finished&&w.g.playable);
 assert.deepEqual(w.g.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["naruto",1118,1179],[rival,...({uryuu:[1069,1139],chad:[944,968],ichigo_zero:[687,730]})[rival]]]);
 const losing=trial==="cpu-series",series=trial==="series"||losing,seen=new Set(),rivalFrames=new Set(),winFrames=new Set(),magicFrames=new Set(),rounds=new Set(),movingToTarget=trial==="block"?(rival==="uryuu"?117:rival==="ichigo_zero"?34:25):(trial==="cpu"||losing)&&rival==="uryuu"?117:36;let blocking=false,moving=null,attack=false,photoRound=0,lastAssist=null,lossProof=null;
 for(let i=0;i<(series?10000:2000);i++){
  w=await read();if(errors.length||w.g?.ground.reason)throw Error(JSON.stringify({errors,notice:w.notice,g:w.g?.ground}));const g=w.g.ground,a=g.p1,d=g.p2;seen.add(a.frame);rivalFrames.add(d.frame);rounds.add(g.round);for(const e of g.magicGuard?.effects??[])if(e.source===678)magicFrames.add(e.frame);if(g.orihime?.decision)lastAssist=g.orihime.decision;if(g.settle?.pose)winFrames.add(g.settle.pose.frame);
  if(series&&(losing?["continue","continue-unavailable"].includes(w.a.phase):w.a.phase==="naruto-winner-asset-boundary"))break;
  if(!series&&g.contacts.length&&a.pose==="idle"&&d.pose==="idle")break;
  const active=g.phase==="battle"&&g.settle?.nextRound?.actionEnabled!==false;
  const gap=d.x-a.x,want=active&&(series||!g.contacts.length)&&["idle","walk"].includes(a.pose)?(gap>movingToTarget?"d":losing&&gap<(rival==="uryuu"?75:22)?"a":null):null;
  if(want!==moving){if(moving)await p.keyboard.up(moving);if(want)await p.keyboard.down(want);moving=want;}
  const guard=trial==="block"&&active&&!want&&!g.contacts.length&&gap<=movingToTarget;
  if(guard!==blocking){await p.keyboard[guard?"down":"up"]("s");blocking=guard;}
  const hit=trial!=="cpu"&&trial!=="block"&&!losing&&active&&!want&&(series||!g.contacts.length)&&a.pose==="idle"&&d.pose==="idle"&&d.x-a.x<=36;
  if(hit!==attack){await p.keyboard[hit?"down":"up"]("j");attack=hit;}
  if(process.env.BVN_BLEACH_BATTLE_SHOT&&g.contacts.length&&(!series||g.phase==="ko-result")&&photoRound!==g.round){photoRound=g.round;await p.screenshot({path:process.env.BVN_BLEACH_BATTLE_SHOT});}
  await p.clock.runFor(34);
 }
 if(moving)await p.keyboard.up(moving);if(blocking)await p.keyboard.up("s");if(attack)await p.keyboard.up("j");w=await read();const g=w.g.ground;
 if(losing){
  lossProof={winner:w.a.series?.winner,p1Wins:w.a.series?.p1Wins,p2Wins:w.a.series?.p2Wins,cause:w.a.series?.cause,score:g.score};assert.equal(w.a.phase,"continue",JSON.stringify(w));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[2,0,2]);assert.equal(w.a.series.cause,"ko");assert.equal(g.score,0);assert(seen.has(1061)&&seen.has(1070)&&winFrames.has(({uryuu:1149,chad:1021,ichigo_zero:767})[rival]),JSON.stringify({seen:[...seen],winFrames:[...winFrames]}));
  w=await wait(v=>v.a.continue?.frame===50,"original Naruto Continue F50");lossProof.continueStart=w.a.continue.frame;if(process.env.BVN_BLEACH_CONTINUE_SHOT)await p.screenshot({path:process.env.BVN_BLEACH_CONTINUE_SHOT});await p.keyboard.press("j");w=await wait(v=>v.a.continue?.frame>=92&&v.a.continue?.frame<124,"source Naruto idle on Continue Yes");
  assert(w.a.continue.idle);lossProof.continueIdle=w.a.continue.frame;w=await wait(v=>v.a.phase==="reselect"&&v.s?.stage==="fighter"&&v.s.inputReady,"source F124 same-stage");assert.equal(w.a.mission.index,0);assert.equal(w.a.mission.score,0);lossProof.reselectIndex=w.a.mission.index;
  await tap(750,125);await tap(750,125);await wait(v=>v.s?.stage==="assist"&&v.s.inputReady,"same-stage Naruto");await tap(40,125);w=await wait(v=>v.a.phase==="bleach-first-active","same-stage original six reentry");assert.equal(w.a.loaded.jobs,6);assert.equal(w.a.mission.index,0);assert.equal(await p.evaluate(()=>window.missionDraws),2);lossProof.reloaded=w.a.loaded.jobs;
 }else if(series){assert.equal(w.a.phase,"naruto-winner-asset-boundary",JSON.stringify(w));assert.deepEqual([w.a.series.winner,w.a.series.p1Wins,w.a.series.p2Wins],[1,2,0]);assert.equal(w.a.series.cause,"ko");assert.equal(w.a.mission.score,g.score);assert.equal(g.score,32800);assert(({uryuu:[1013,1022],chad:[887,896],ichigo_zero:[632,641]})[rival].every(f=>rivalFrames.has(f))&&winFrames.has(1198),JSON.stringify({rivalFrames:[...rivalFrames],winFrames:[...winFrames]}));assert.equal(g.contacts.filter(h=>h.kind==="ko").length,2);}
 else if(trial==="block"){assert.equal(g.contacts.length,1,JSON.stringify(g));const h=g.contacts[0];assert.equal(h.kind,"block");assert.equal(h.attacker,"p2");assert.equal(h.hpAfter,rival==="ichigo_zero"?498:499);assert.equal(h.energyAfter,rival==="ichigo_zero"?92:96);assert(seen.has(1018)&&seen.has(1021),JSON.stringify([...seen]));assert.equal(g.p1.hp,h.hpAfter);if(rival==="uryuu"){assert(h.detachedArrow);assert(magicFrames.has(1)&&magicFrames.has(9),JSON.stringify([...magicFrames]));assert(g.magicGuard.cues.includes(14));}}
 else{assert.equal(g.contacts.length,1,JSON.stringify(g));assert.equal(g.contacts[0].attacker,trial==="cpu"?"p2":"p1");assert.deepEqual([g.p1.hp,g.p2.hp],trial==="cpu"?[rival==="ichigo_zero"?460:480,500]:[500,480]);}
 const sound=await p.evaluate(()=>window.bleachSound);if(trial==="block"){assert.equal(sound.filter(x=>!x[1]&&x[0]===13824).length,1);if(rival==="uryuu")assert.equal(sound.filter(x=>!x[1]&&x[0]===16128).length,0);}if(losing)assert.equal(sound.filter(x=>!x[1]&&x[0]===({uryuu:60328,chad:112896,ichigo_zero:20736})[rival]).length,2);if(series&&!losing)assert.equal(sound.filter(x=>!x[1]&&x[0]===({uryuu:30694,chad:13824,ichigo_zero:70905})[rival]).length,2);assert(sound.some(x=>x[1]&&[770688,rival==="ichigo_zero"?691200:658368,479808].includes(x[0])),JSON.stringify(sound));assert.equal(lastAssist?.assist,false);
 console.log(JSON.stringify({trial,mission:w.a.mission,opening:w.g.events,hit:g.contacts[0],p1:g.p1.hp,p2:g.p2.hp,frames:[...seen],rivalFrames:[...rivalFrames],winFrames:[...winFrames],rounds:[...rounds],magicFrames:[...magicFrames],lossProof,sound,assist:lastAssist,series:w.a.series,phase:w.a.phase,score:g.score,draws:await p.evaluate(()=>window.missionDraws)}));
}finally{await b.close();}
