import {representativeFixtureConfig,installArcadeRepresentativeObserver,selectRepresentativeProfile,assertRepresentativeTerminal} from "./helpers/arcade-representative-route-observer.mjs";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname)&&!url.search&&!url.hash);
const representative=process.env.BVN_ARCADE_PROFILE==="representative";
const sample=representative?undefined:process.env.BVN_ARCADE_TEST_DRAW;
const stageClockTrial=process.env.BVN_ARCADE_STAGE_CLOCK==="1";
const seriesTrial=process.env.BVN_CANDIDATE_SERIES;
const combat=process.env.BVN_ARCADE_COMBAT??"live";
const natural=process.env.BVN_ARCADE_NATURAL==="1";
const badForest=process.env.BVN_STAGE2_DEFAULT_BAD==="forest";
const bad=process.env.BVN_ARCADE_BAD??"",ninja=process.env.BVN_ARCADE_NINJA==="1",browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 let homeReturned=false,postResult=false,forestTrialCompleted=false,priorStageClock=null;
 const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 if(representative){
  assert(!ninja&&!bad&&!badForest&&seriesTrial==="player"&&process.env.BVN_MADARA_TRIAL==="series");
  await c.addInitScript(installArcadeRepresentativeObserver,representativeFixtureConfig(0));
  await c.addInitScript(()=>{const native=Math.random;Math.random=()=>{if(Error().stack.includes("initSingle"))window.__bvnRepresentativeRoute.nativeMissionRoll();return native();};});
 }if(badForest)await c.route("**/assets/senlin/stage.json",r=>r.abort());if(bad)await c.route("**/assets/"+({chunk:"stock-arcade-tutorial/frames-068.json",manifest:"stock-arcade-tutorial/manifest.json",mission:"stock-arcade/mission.json",village:"muyecun/stage.json",sai:"stock-sai-speed/manifest.json",continue:"stock-arcade-continue/gameover.wav",winner:"stock-arcade-winner/win.mp3",candidate:"*sakura-arcade-actor/manifest.json",candidatebgm:"fight-bgm/sasuke.mp3",candidatefoot:"footsteps/step3.mp3",candidatedash:"candidate-dash/sasuke/shadow.png"}[bad]),r=>r.abort());
 await c.addInitScript(()=>{Error.stackTraceLimit=50;window.arcSound=[];window.winCues=[];const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start=function(...a){if([107712,459072].includes(this.buffer?.length))window.winCues.push([this.buffer.length,this.loop,performance.now()]);if(this.loop)window.arcSound.push(["start",this.buffer.sampleRate,this.buffer.length]);return start.apply(this,a);};
  AudioBufferSourceNode.prototype.stop=function(...a){if(this.loop)window.arcSound.push(["stop",this.buffer.sampleRate,this.buffer.length]);return stop.apply(this,a);};
 });
 if(process.env.BVN_FOREST_CONTINUE==="no")await c.addInitScript(()=>{
  window.forestNoCues=[];
  const starts=AudioBufferSourceNode.prototype.start,stops=AudioBufferSourceNode.prototype.stop;
  const capture=(source,kind)=>{const b=source.buffer;if(b&&[359424,8976,14288,434304].includes(b.length))window.forestNoCues.push([kind,b.length,b.sampleRate,b.numberOfChannels,source.loop]);};
  AudioBufferSourceNode.prototype.start=function(...a){capture(this,"start");return starts.apply(this,a);};
  AudioBufferSourceNode.prototype.stop=function(...a){capture(this,"stop");return stops.apply(this,a);};
 });
 if(!representative&&process.env.BVN_ARCADE_NEXT_DRAW!=null)await c.addInitScript(draws=>{const random=Math.random;let i=0;Math.random=()=>Error().stack.includes("advanceStockArcadeStage")&&Error().stack.includes("initSingle")?draws[Math.min(i++,draws.length-1)]:random();},
   [Number(process.env.BVN_ARCADE_NEXT_DRAW),Number(process.env.BVN_ARCADE_THIRD_DRAW??process.env.BVN_ARCADE_NEXT_DRAW),Number(process.env.BVN_ARCADE_FOURTH_DRAW??process.env.BVN_ARCADE_THIRD_DRAW??process.env.BVN_ARCADE_NEXT_DRAW),.5,Number(process.env.BVN_ARCADE_SIXTH_DRAW??process.env.BVN_ARCADE_FOURTH_DRAW??process.env.BVN_ARCADE_THIRD_DRAW??process.env.BVN_ARCADE_NEXT_DRAW),Number(process.env.BVN_ARCADE_SEVENTH_DRAW??.5)]);
 if(["p1","cpu","dash","direction-j","walk-time","j-chain","ground-u","ground-u-ko","j-u","walk-u","guard","guard-break","cpu-guard"].includes(process.env.BVN_FOREST_TRIAL))await c.addInitScript(({kind,clockTrial})=>{const prev=Math.random;let force=kind==="dash",gtick=-1,roll=0;Math.random=()=>{if(!Error().stack.includes("sampleArcadeForestNeutral"))return prev();if(force){force=false;return 0;}
   const g=window.bvnStockForestIntro?.ground;
   if(kind==="cpu-guard"&&g?.p1.pose==="attack"&&g.p2.pose==="idle"&&!g.contacts.length){
     if(gtick!==g.tick){gtick=g.tick;roll=0;}return ++roll>=14?.04:.95;
   }
   if((kind==="guard"||kind==="guard-break")&&g?.p1.defenseActive&&(kind==="guard-break"||!g.contacts.length)&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<92){if(gtick!==g.tick){gtick=g.tick;roll=0;}return ++roll===2?.04:.95;}
   const finalCpu=clockTrial&&g?.round===2&&g.p1.hp<=30,divider=window.bvnStockForestIntro?.clockSnapshot?.renderTimeFrame;
   return kind==="cpu"&&g&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<92&&(!finalCpu||divider>=5&&divider<=18)?.04:.95;};},{kind:process.env.BVN_FOREST_TRIAL,clockTrial:stageClockTrial});
 if(process.env.BVN_ROOFTOP_TRIAL)await c.addInitScript(kind=>{const prev=Math.random;let forced=false,tick=-1,roll=0;Math.random=()=>{
   if(!Error().stack.includes("sampleArcadeRooftopNeutral"))return prev();
   const g=window.bvnStockRooftopIntro?.ground;
   if(kind==="dash"&&!forced){forced=true;return 0;}
   if(kind==="cpu"&&g&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<90){
      if(tick!==g.tick){tick=g.tick;roll=0;}return ++roll===2?.04:.95;
   }
   return .95;
 };},process.env.BVN_ROOFTOP_TRIAL);
 if(process.env.BVN_WATERFALL_TRIAL||process.env.BVN_ROOFTOP_TRIAL==="series")await c.addInitScript(kind=>{const prev=Math.random;let tick=-1,roll=0;Math.random=()=>{
   if(!Error().stack.includes("sampleArcadeWaterfallNeutral"))return prev();
   const g=window.bvnStockWaterfallIntro?.ground;
   if(kind==="cpu"&&g&&g.p1.y===571&&g.p2.y===571&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<90){
     if(tick!==g.tick){tick=g.tick;roll=0;}return ++roll===2?.04:.95;
   }
   return .95;
 };},process.env.BVN_WATERFALL_TRIAL??"intro");
 if(process.env.BVN_UCHIHA_TRIAL||process.env.BVN_WATERFALL_TRIAL==="series")await c.addInitScript(()=>{const prev=Math.random;Math.random=()=>Error().stack.includes("sampleArcadeUchihaNeutral")?.95:prev();});
 if(process.env.BVN_HOT_SPRINGS_TRIAL||process.env.BVN_UCHIHA_TRIAL==="series")await c.addInitScript(()=>{const prev=Math.random;Math.random=()=>Error().stack.includes("sampleArcadeHotSpringsNeutral")?.95:prev();});
 if(process.env.BVN_FIVE_KAGE_TRIAL||process.env.BVN_HOT_SPRINGS_TRIAL==="series")await c.addInitScript(()=>{const prev=Math.random;Math.random=()=>Error().stack.includes("sampleArcadeFiveKageNeutral")?.95:prev();});
 if(process.env.BVN_MADARA_TRIAL)await c.addInitScript(()=>{const prev=Math.random;Math.random=()=>Error().stack.includes("sampleArcadeMadaraNeutral")?.95:prev();});
 const read=()=>p.evaluate(()=>{window.__bvnRepresentativeRoute?.observe();return {t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,notice:document.querySelector("#asset-status").textContent};});
 async function wait(f,why){for(let i=0;i<1000;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(f(w))return w;await p.clock.runFor(20);await sleep(3);}const w=await read();throw Error(why+" "+JSON.stringify({t:w.t?.phase,a:w.a,s:w.s?.phase,notice:w.notice}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 async function uchiha(score){
  let w=await wait(r=>["uchiha-active","uchiha-combat-boundary","fifth-round-open-boundary","next-stage-boundary"].includes(r.a.phase),"real fifth Uchiha opening");
  const a=w.a,s=await p.evaluate(()=>window.bvnStockUchihaIntro),m=a.mission;
  assert.equal(a.phase,"uchiha-active",JSON.stringify(a));assert.equal(m.index,4);assert.equal(m.score,score+4000);
  assert.deepEqual([m.map,m.p2.fighter,m.p2.assister,s.attackRate,s.hpRate],["yuzhibocun","itachi","itachi",1,1]);assert.deepEqual(m.enemyPool,["itachi"]);
  assert.deepEqual(a.winner.loading.panels,["ichigo","kon","itachi","itachi"]);assert.equal(a.winner.loading.completed,6);assert.equal(a.loaded.floorCount,5);assert.deepEqual([a.loaded.enemyAttackRate,a.loaded.hpRate],[1,1]);
  assert(s.hud&&s.opening&&s.finished&&s.playable);assert.equal(s.id,"itachi");assert.equal(s.map,"yuzhibocun");assert.equal(s.index,4);
  assert.deepEqual(s.cast.map(v=>[v.x,v.y,v.hp]),[[454.1,570,500],[717.1,570,500]]);
  assert.deepEqual(s.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["ichigo",861,922],["itachi",1060,1100]]);
  assert.deepEqual(s.events.filter(e=>e.type==="intro-sound").map(e=>e.frame),[871,1065]);
  const trial=process.env.BVN_UCHIHA_TRIAL??"intro",readGround=()=>p.evaluate(()=>window.bvnStockUchihaIntro.ground);
  if(trial==="intro"){console.log(JSON.stringify({uchiha:"itachi",opening:s.events,loading:a.winner.loading}));return;}
  let hold=false,direction=null,g,shot=false;const assistRounds=new Set(),frames=new Set();
  async function walk(next){if(direction===next)return;if(direction)await p.keyboard.up(direction);direction=next;if(direction)await p.keyboard.down(direction);}
  async function attack(next){if(hold===next)return;hold=next;await p.keyboard[next?"down":"up"]("j");}
  for(let k=0;k<6000;k++){
   w=await read();g=await readGround();frames.add(g.p2.frame);
   if(g.reason)throw Error("uchiha boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,ai:g.decisions,contacts:g.contacts}));
   if(g.itachiAssist?.decision){assert.equal(g.itachiAssist.decision.assist,false);assert.equal(g.p2.fzqi,100);assert.equal(g.itachiAssist.state.actor,null);assistRounds.add(g.round);}
   if(!shot&&g.contacts.length&&process.env.BVN_UCHIHA_BATTLE_SHOT){shot=true;await p.screenshot({path:process.env.BVN_UCHIHA_BATTLE_SHOT});}
   if(trial==="series"&&w.a.phase==="winner")break;
   if(trial!=="series"&&g.contacts.length>=2&&g.p1.pose!=="attack"&&g.p2.pose!=="hurt")break;
   const dx=g.p2.x-g.p1.x,ready=g.phase==="battle",hasHit=g.contacts.some(h=>h.round===g.round);
   const moving=ready&&hasHit&&Math.abs(dx)>45&&g.p1.pose!=="attack";
   await walk(moving?(dx>0?"d":"a"):null);
   await attack(ready&&!moving&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&Math.abs(dx)<=45&&g.p1.facing===(dx>=0?1:-1));
   await p.clock.runFor(ready?34:166);
  }
  await walk(null);await attack(false);
  assert(assistRounds.has(1));
  console.log(JSON.stringify({uchiha:"itachi",trial,score:g.score,hits:g.contacts,frames:[...frames],assistRounds:[...assistRounds],decision:g.itachiAssist?.decision,receipt:w.a.series}));
  if(trial==="series"){
    assert.equal(w.a.phase,"winner");assert.deepEqual([w.a.series.winner,w.a.series.p1Wins],[1,2]);assert.equal(w.a.series.cause,"ko");assert.deepEqual([...new Set(g.contacts.map(h=>h.round))],[1,2]);
    await wait(r=>r.a.winner?.frame===92,"Itachi victory F92");await tap(398,550);
    await hotSprings(g.score);
  }else{
    assert(g.contacts.length>=2&&g.contacts.every(h=>h.attacker==="p1"&&[131,132].includes(h.frame)));
    assert.equal(g.p2.hp,500-g.contacts.length*40);
  }
  if(process.env.BVN_UCHIHA_SHOT)await p.screenshot({path:process.env.BVN_UCHIHA_SHOT});
 }
 async function hotSprings(score){
  let w=await wait(r=>["hot-springs-active","hot-springs-combat-boundary","sixth-round-open-boundary","next-stage-boundary"].includes(r.a.phase),"real sixth Hot Springs opening");
  const a=w.a,s=await p.evaluate(()=>window.bvnStockHotSpringsIntro),m=a.mission,id=m.p2.fighter;
  assert.equal(a.phase,"hot-springs-active",JSON.stringify(a));assert.equal(m.index,5);assert.equal(m.score,score+4000);
  assert.equal(m.map,"wenquan");assert.deepEqual(m.enemyPool,["naruto_xianren","jiraiya","orochimaru"]);assert.equal(m.p2.assister,"tsunate");
  if(process.env.BVN_ARCADE_SIXTH_DRAW!=null)assert.equal(id,m.enemyPool[Math.floor(Number(process.env.BVN_ARCADE_SIXTH_DRAW)*3)]);
  assert.deepEqual(a.winner.loading.panels,["ichigo","kon",id,"tsunate"]);assert.equal(a.winner.loading.completed,6);assert.equal(a.loaded.floorCount,10);
  assert(s.hud&&s.opening&&s.finished&&s.playable);assert.deepEqual([s.id,s.map,s.index,s.attackRate,s.hpRate],[id,"wenquan",5,1,1]);
  const defs={naruto_xianren:[1182,1228,[1187,1201],1091,1128],jiraiya:[1095,1179,[1097],1001,1038],orochimaru:[1112,1201,[1115],1022,1059]}[id];
  assert.deepEqual(s.cast.map(v=>[v.x,v.y,v.hp]),[[374.1,570,500],[637.1,570,500]]);
  assert.deepEqual(s.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["ichigo",861,922],[id,defs[0],defs[1]]]);
  const introCues=s.events.filter(e=>e.type==="intro-sound").map(e=>[e.id,e.frame]);
  assert.deepEqual(introCues,[["ichigo",871],...defs[2].map(f=>[id,f])]);
  const trial=process.env.BVN_HOT_SPRINGS_TRIAL??"intro",readGround=()=>p.evaluate(()=>window.bvnStockHotSpringsIntro.ground);
  if(trial==="intro"){console.log(JSON.stringify({hotSprings:id,opening:s.events,loading:a.winner.loading}));return;}
  let hold=false,direction=null,g,shot=false;const assistRounds=new Set(),frames=new Set();
  async function walk(next){if(direction===next)return;if(direction)await p.keyboard.up(direction);direction=next;if(direction)await p.keyboard.down(direction);}
  async function attack(next){if(hold===next)return;hold=next;await p.keyboard[next?"down":"up"]("j");}
  for(let k=0;k<6000;k++){
   w=await read();g=await readGround();frames.add(g.p2.frame);
   if(g.reason)throw Error("hot springs boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,ai:g.decisions,contacts:g.contacts}));
   if(g.tsunate?.decision){assert.equal(g.tsunate.decision.assist,false);assert.equal(g.p2.fzqi,100);assert.equal(g.tsunate.state.actor,null);assistRounds.add(g.round);}
   if(!shot&&g.contacts.length&&process.env.BVN_HOT_SPRINGS_BATTLE_SHOT){shot=true;await p.screenshot({path:process.env.BVN_HOT_SPRINGS_BATTLE_SHOT});}
   if(trial==="series"&&w.a.phase==="winner")break;
   if(trial!=="series"&&g.contacts.length>=2&&g.p1.pose!=="attack"&&g.p2.pose!=="hurt")break;
   const dx=g.p2.x-g.p1.x,ready=g.phase==="battle",hasHit=g.contacts.some(h=>h.round===g.round);
   const moving=ready&&hasHit&&Math.abs(dx)>45&&g.p1.pose!=="attack";
   await walk(moving?(dx>0?"d":"a"):null);
   await attack(ready&&!moving&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&Math.abs(dx)<=45&&g.p1.facing===(dx>=0?1:-1));
   await p.clock.runFor(ready?34:166);
  }
  await walk(null);await attack(false);assert(assistRounds.has(1));
  console.log(JSON.stringify({hotSprings:id,trial,score:g.score,hits:g.contacts,frames:[...frames],assistRounds:[...assistRounds],decision:g.tsunate?.decision,receipt:w.a.series}));
  if(trial==="series"){
    assert.equal(w.a.phase,"winner");assert.deepEqual([w.a.series.winner,w.a.series.p1Wins],[1,2]);assert.equal(w.a.series.cause,"ko");assert(frames.has(defs[4]));assert.deepEqual([...new Set(g.contacts.map(h=>h.round))],[1,2]);
    await wait(r=>r.a.winner?.frame===92,"Hot Springs victory F92");await tap(398,550);
    await fiveKage(g.score);
  }else{
    assert(g.contacts.length>=2&&g.contacts.every(h=>h.attacker==="p1"&&[131,132].includes(h.frame)));
    assert.equal(g.p2.hp,500-g.contacts.length*40);assert([...frames].some(f=>f>=defs[3]&&f<=defs[3]+7));
  }
  if(process.env.BVN_HOT_SPRINGS_SHOT)await p.screenshot({path:process.env.BVN_HOT_SPRINGS_SHOT});
 }
 async function fiveKage(score){
  let w=await wait(r=>["five-kage-active","five-kage-combat-boundary","seventh-round-open-boundary","next-stage-boundary"].includes(r.a.phase),"real seventh Water Shadow opening");
  const a=w.a,s=await p.evaluate(()=>window.bvnStockFiveKageIntro),m=a.mission,id=m.p2.fighter;
  assert.equal(a.phase,"five-kage-active",JSON.stringify(a));assert.equal(m.index,6);assert.equal(m.score,score+4000);
  assert.equal(m.map,"wuyingcun");assert.deepEqual(m.enemyPool,["pain","konan"]);assert.equal(m.p2.assister,"obito");
  if(process.env.BVN_ARCADE_SEVENTH_DRAW!=null)assert.equal(id,m.enemyPool[Math.floor(Number(process.env.BVN_ARCADE_SEVENTH_DRAW)*2)]);
  assert.deepEqual(a.winner.loading.panels,["ichigo","kon",id,"obito"]);assert.equal(a.winner.loading.completed,6);assert.equal(a.loaded.floorCount,7);
  assert(s.hud&&s.opening&&s.finished&&s.playable);assert.deepEqual([s.id,s.map,s.index,s.attackRate,s.hpRate],[id,"wuyingcun",6,1,1]);
  const defs={pain:[1243,1296,[1254],1151,1188],konan:[1037,1082,[1041,1060],946,983]}[id];
  assert.deepEqual(s.cast.map(v=>[v.x,v.y,v.hp]),[[734.1,569.5,500],[997.1,569.5,500]]);
  assert.deepEqual(s.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["ichigo",861,922],[id,defs[0],defs[1]]]);
  assert.deepEqual(s.events.filter(e=>e.type==="intro-sound").map(e=>[e.id,e.frame]),[["ichigo",871],...defs[2].map(f=>[id,f])]);
  const trial=process.env.BVN_FIVE_KAGE_TRIAL??"intro",readGround=()=>p.evaluate(()=>window.bvnStockFiveKageIntro.ground);
  if(trial==="intro"){console.log(JSON.stringify({fiveKage:id,opening:s.events,loading:a.winner.loading}));return;}
  let hold=false,direction=null,g,shot=false;const assistRounds=new Set(),frames=new Set();
  async function walk(next){if(direction===next)return;if(direction)await p.keyboard.up(direction);direction=next;if(direction)await p.keyboard.down(direction);}
  async function attack(next){if(hold===next)return;hold=next;await p.keyboard[next?"down":"up"]("j");}
  for(let k=0;k<6000;k++){
   w=await read();g=await readGround();frames.add(g.p2.frame);
   if(g.reason)throw Error("Water Shadow boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,ai:g.decisions,contacts:g.contacts}));
   if(g.obito?.decision){assert.equal(g.obito.decision.assist,false);assert.equal(g.p2.fzqi,100);assert.equal(g.obito.state.actor,null);assistRounds.add(g.round);}
   if(!shot&&g.contacts.length&&process.env.BVN_FIVE_KAGE_BATTLE_SHOT){shot=true;await p.screenshot({path:process.env.BVN_FIVE_KAGE_BATTLE_SHOT});}
   if(trial==="series"&&w.a.phase==="winner")break;
   if(trial!=="series"&&g.contacts.length>=2&&g.p1.pose!=="attack"&&g.p2.pose!=="hurt")break;
   const dx=g.p2.x-g.p1.x,ready=g.phase==="battle",hasHit=g.contacts.some(h=>h.round===g.round);
   const moving=ready&&hasHit&&Math.abs(dx)>45&&g.p1.pose!=="attack";
   await walk(moving?(dx>0?"d":"a"):null);
   await attack(ready&&!moving&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&Math.abs(dx)<=45&&g.p1.facing===(dx>=0?1:-1));
   await p.clock.runFor(ready?34:166);
  }
  await walk(null);await attack(false);assert(assistRounds.has(1));
  console.log(JSON.stringify({fiveKage:id,trial,score:g.score,hits:g.contacts,frames:[...frames],assistRounds:[...assistRounds],decision:g.obito?.decision,...(trial==="series"?{receipt:w.a.series}:{})}));
  if(trial==="series"){
    assert.equal(w.a.phase,"winner");assert.deepEqual([w.a.series.winner,w.a.series.p1Wins],[1,2]);assert.equal(w.a.series.cause,"ko");assert(frames.has(defs[4]));assert.deepEqual([...new Set(g.contacts.map(h=>h.round))],[1,2]);
    await wait(r=>r.a.winner?.frame===92,"Water Shadow victory F92");await tap(398,550);
    if(process.env.BVN_MADARA_TRIAL)await madara(g.score);
    else{
     const next=await wait(r=>r.a.phase==="next-stage-boundary","source eighth-stage boundary");
     assert.equal(next.a.mission.index,7);assert.equal(next.a.mission.map,"senlin");assert.equal(next.a.mission.p2.assister,"obito");assert.deepEqual(next.a.mission.enemyPool,["madara"]);assert.equal(next.a.winner.loading.completed,0);assert.equal(next.a.winner.loading.reason,"arcade-eighth-stage-not-ported");
     console.log(JSON.stringify({fiveKageWin:w.a.series,score:g.score,nextStage:next.a.mission,loading:next.a.winner.loading}));
    }
  }else{
    assert(g.contacts.length>=2&&g.contacts.every(h=>h.attacker==="p1"&&[131,132].includes(h.frame)));assert.equal(g.p2.hp,500-g.contacts.length*40);assert([...frames].some(f=>f>=defs[3]&&f<=defs[3]+7));
  }
  if(process.env.BVN_FIVE_KAGE_SHOT)await p.screenshot({path:process.env.BVN_FIVE_KAGE_SHOT});
 }
 async function madara(score){
  let w=await wait(r=>["madara-active","madara-combat-boundary","eighth-round-open-boundary","next-stage-boundary"].includes(r.a.phase),"real final Madara opening");
  const a=w.a,s=await p.evaluate(()=>window.bvnStockMadaraIntro),m=a.mission;
  assert.equal(a.phase,"madara-active",JSON.stringify(a));assert.equal(m.index,7);assert.equal(m.score,score+4000);
  assert.deepEqual([m.map,m.p2.fighter,m.p2.assister],["senlin","madara","obito"]);assert.deepEqual(m.enemyPool,["madara"]);
  assert.deepEqual(a.winner.loading.panels,["ichigo","kon","madara","obito"]);assert.equal(a.winner.loading.completed,6);assert.equal(a.loaded.floorCount,3);
  assert(s.hud&&s.opening&&s.finished&&s.playable);assert.deepEqual([s.id,s.map,s.index,s.attackRate,s.hpRate],["madara","senlin",7,1,1]);
  assert.deepEqual(s.cast.map(v=>[v.x,v.y,v.hp]),[[528.1,315.05,500],[791.1,315.05,500]]);
  assert.deepEqual(s.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["ichigo",861,922],["madara",1020,1095]]);
  assert.deepEqual(s.events.filter(e=>e.type==="intro-sound").map(e=>[e.id,e.frame]),[["ichigo",871],["madara",1022]]);
  const trial=process.env.BVN_MADARA_TRIAL??"intro",readGround=()=>p.evaluate(()=>window.bvnStockMadaraIntro.ground);
  if(trial==="intro"){console.log(JSON.stringify({madaraOpening:s.events,loading:a.winner.loading}));return;}
  let hold=false,direction=null,g,shot=false;const assistRounds=new Set(),frames=new Set();
  async function walk(next){if(direction===next)return;if(direction)await p.keyboard.up(direction);direction=next;if(direction)await p.keyboard.down(direction);}
  async function attack(next){if(hold===next)return;hold=next;await p.keyboard[next?"down":"up"]("j");}
  for(let k=0;k<6000;k++){
   w=await read();g=await readGround();frames.add(g.p2.frame);
   if(g.reason)throw Error("Madara final boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,ai:g.decisions,contacts:g.contacts}));
   if(g.obito?.decision){assert.equal(g.obito.decision.assist,false);assert.equal(g.p2.fzqi,100);assert.equal(g.obito.state.actor,null);assistRounds.add(g.round);}
   if(!shot&&g.contacts.length&&process.env.BVN_MADARA_BATTLE_SHOT){shot=true;await p.screenshot({path:process.env.BVN_MADARA_BATTLE_SHOT});}
   if(trial==="series"&&w.a.phase==="congratulations")break;
   if(trial!=="series"&&g.contacts.length>=2&&g.p1.pose!=="attack"&&g.p2.pose!=="hurt")break;
   const dx=g.p2.x-g.p1.x,ready=g.phase==="battle",hasHit=g.contacts.some(h=>h.round===g.round);
   const moving=ready&&hasHit&&Math.abs(dx)>45&&g.p1.pose!=="attack";
   await walk(moving?(dx>0?"d":"a"):null);
   await attack(ready&&!moving&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&Math.abs(dx)<=45&&g.p1.facing===(dx>=0?1:-1));
   await p.clock.runFor(ready?34:166);
  }
  await walk(null);await attack(false);assert(assistRounds.has(1));
  console.log(JSON.stringify({madaraFinal:true,trial,score:g.score,hits:g.contacts,frames:[...frames],assistRounds:[...assistRounds],decision:g.obito?.decision,...(trial==="series"?{receipt:w.a.series}:{})}));
  if(trial==="series"){
    assert.equal(w.a.phase,"congratulations");assert.deepEqual([w.a.series.winner,w.a.series.p1Wins],[1,2]);assert.equal(w.a.series.cause,"ko");assert(frames.has(972));assert.deepEqual([...new Set(g.contacts.map(h=>h.round))],[1,2]);
    assert.equal(w.a.mission.index,7);assert.equal(w.a.mission.score,g.score);assert(w.notice.includes(String(g.score)));assert(w.notice.includes("尚未恢复"));
    assert.deepEqual(w.a.finalResult,{phase:"ready",score:g.score,stageCount:8,presentation:"project-owned",originalArtworkRestored:false,originalFrameCueRestored:false,backEnabled:true});
    const stable={mission:w.a.mission,series:w.a.series,finalResult:w.a.finalResult};
    const visual=await p.evaluate(()=>{const el=document.querySelector("#duel"),ctx=el.getContext("2d"),pixel=ctx.getImageData(400,415,1,1).data;
      return {aria:el.getAttribute("aria-label"),pixel:[...pixel],button:document.querySelector(".preview-map-confirm")?.textContent};});
    assert(visual.aria.includes(String(g.score)));assert.deepEqual(visual.pixel,[143,227,207,255]);assert.equal(visual.button,"返回标题（项目结算）");
    await p.clock.runFor(1000);w=await read();assert.deepEqual({mission:w.a.mission,series:w.a.series,finalResult:w.a.finalResult},stable);
    if(process.env.BVN_MADARA_SHOT)await p.screenshot({path:process.env.BVN_MADARA_SHOT});
    console.log(JSON.stringify({madaraWin:w.a.series,finalScore:g.score,sourceCompletion:w.a.phase,notice:w.notice,visual}));
    const generation=w.t.generation;await tap(400,420);
    await wait(w=>w.t?.generation>generation&&w.t.boot?.phase==="logo","terminal project-owned BACK to original logo");
    await wait(w=>w.t?.generation>generation&&w.t.phase==="title"&&w.t.boot.phase==="title","terminal logo then title");
    assert.equal(await p.locator(".preview-map-confirm").count(),0);homeReturned=true;
    console.log(JSON.stringify({finalBack:"real logo -> title",generation:generation+1,finalScore:g.score}));
  }else{
    assert(g.contacts.length>=2&&g.contacts.every(h=>h.attacker==="p1"&&[131,132].includes(h.frame)));assert.equal(g.p2.hp,500-g.contacts.length*40);assert([...frames].some(f=>f>=935&&f<=942));
  }
  if(process.env.BVN_MADARA_SHOT&&trial!=="series")await p.screenshot({path:process.env.BVN_MADARA_SHOT});
 }
 async function waterfall(score){
  let w=await wait(r=>["waterfall-active","waterfall-combat-boundary","fourth-round-open-boundary","next-stage-boundary"].includes(r.a.phase),"real fourth waterfall opening");
  const a=w.a,s=await p.evaluate(()=>window.bvnStockWaterfallIntro),m=a.mission,id=m.p2.fighter;
  assert.equal(a.phase,"waterfall-active",JSON.stringify(a));assert.equal(m.index,3);assert.equal(m.score,score+4000);
  assert.equal(m.map,"pubu");assert.deepEqual(m.enemyPool,["sasuke_xz","karin","juggo"]);assert.equal(m.p2.assister,"suigetsu");
  if(process.env.BVN_ARCADE_FOURTH_DRAW!=null)assert.equal(id,m.enemyPool[Math.floor(Number(process.env.BVN_ARCADE_FOURTH_DRAW)*3)]);
  assert.deepEqual(a.winner.loading.panels,["ichigo","kon",id,"suigetsu"]);assert.equal(a.winner.loading.completed,6);assert.equal(a.loaded.floorCount,11);
  assert(s.hud&&s.opening&&s.finished&&s.playable);assert.equal(s.id,id);assert.equal(s.map,"pubu");assert.equal(s.index,3);
  assert.deepEqual(s.cast.map(v=>[v.x,v.y,v.hp]),[[366.1,478.75,500],[637.1,469.75,500]]);
  const defs={sasuke_xz:[1403,1446,[1415],[181,182],20],karin:[1076,1135,[1080,1110],[167,168],20],juggo:[1170,1239,[1172],[121,122],40]}[id];
  assert.deepEqual(s.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["ichigo",861,922],[id,defs[0],defs[1]]]);
  assert.deepEqual(s.events.filter(e=>e.type==="intro-sound").map(e=>e.frame),[871,...defs[2]]);
  const trial=process.env.BVN_WATERFALL_TRIAL??"intro",readGround=()=>p.evaluate(()=>window.bvnStockWaterfallIntro.ground);
  if(trial==="intro"){console.log(JSON.stringify({waterfall:id,opening:s.events,loading:a.winner.loading}));return;}
  const moved=new Set(),assistRounds=new Set(),landings=new Map(),frames=[new Set(),new Set()],fx=new Set();let held=null,j=false,g,gotBottom=false;
  async function direction(next){if(held===next)return;if(held)await p.keyboard.up(held);held=next;if(held)await p.keyboard.down(held);}
  async function attack(next){if(j===next)return;j=next;await p.keyboard[next?"down":"up"]("j");}
  for(let k=0;k<6000;k++){
   w=await read();g=await readGround();
   if(g.reason)throw Error("waterfall boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,jump:g.jump,ai:g.decisions,contacts:g.contacts}));
   for(const [n,v] of [g.p1,g.p2].entries()){
    frames[n].add(v.frame);if(v.pose==="jump")moved.add(n+1);
    const e=g.jump?.[n];if(e?.event==="land")landings.set(n+":"+e.tick,[n+1,e.x,e.y,e.frame]);
   }
   for(const e of g.jumpEvents??[])if(e.event==="land")landings.set((e.seat-1)+":"+e.tick,[e.seat,e.x,e.y,e.frame]);
   for(const e of g.jumpFx??[])fx.add(e.key);
   if(g.suigetsu?.decision){assert.equal(g.suigetsu.decision.assist,false);assert.equal(g.p2.fzqi,100);assert.equal(g.suigetsu.state.actor,null);assistRounds.add(g.round);}
   if(trial==="series"&&w.a.phase==="winner")break;
   if(g.contacts.length>=2&&trial!=="series"&&!["hurt","j1","attack"].includes(g.p1.pose)&&!["hurt","j1","attack"].includes(g.p2.pose))break;
   if(g.phase==="battle"&&g.round){
    if(g.p1.y!==571||g.p1.x<575&&!gotBottom){await attack(false);await direction("d");}
    else{
      gotBottom=true;
      const dx=g.p2.x-g.p1.x,neutral=["idle","walk"].includes(g.p1.pose)&&["idle","walk"].includes(g.p2.pose);
      const moveEnemy=g.p2.y!==571&&g.p1.x<640;
      const pursue=neutral&&g.p2.y===571&&Math.abs(dx)>40;
      await direction(moveEnemy?"d":pursue?(dx>0?"d":"a"):null);
      const hit=trial!=="cpu"&&g.p2.y===571&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&Math.abs(dx)<=45&&g.p1.facing===(dx>=0?1:-1)&&!held;
      await attack(hit);
    }
   }else{gotBottom=false;await direction(null);await attack(false);}
   await p.clock.runFor(g.phase==="battle"?34:166);
  }
  await direction(null);await attack(false);
  assert.deepEqual([...moved].sort(),[1,2]);assert([...landings.values()].some(r=>r[0]===1&&r[2]===571));assert([...landings.values()].some(r=>r[0]===2&&r[2]===571));assert(fx.has("land"));assert(assistRounds.has(1));
  console.log(JSON.stringify({waterfall:id,trial,score:g.score,hits:g.contacts,frames:frames.map(x=>[...x]),landings:[...landings.values()],fx:[...fx],assistRounds:[...assistRounds],p1:g.p1,p2:g.p2,receipt:w.a.series,decision:g.suigetsu?.decision}));
  if(trial==="series"){
    assert.equal(w.a.phase,"winner");assert.deepEqual([w.a.series.winner,w.a.series.p1Wins],[1,2]);assert.equal(w.a.series.cause,"ko");
    await wait(r=>r.a.winner?.frame===92,"waterfall victory F92");await tap(398,550);
    await uchiha(g.score);
  }else{
    const side=trial==="cpu"?"p2":"p1",loss=trial==="cpu"?defs[4]:40;
    assert(g.contacts.length>=2&&g.contacts.every(h=>h.attacker===side));
    assert.equal(g[side==="p1"?"p2":"p1"].hp,500-loss*g.contacts.length);assert(g.contacts.every(h=>(side==="p1"?[131,132]:defs[3]).includes(h.frame)));
  }
  if(process.env.BVN_WATERFALL_SHOT)await p.screenshot({path:process.env.BVN_WATERFALL_SHOT});
 }
 async function rooftop(score){
  let w=await wait(r=>["rooftop-active","rooftop-combat-boundary","third-round-open-boundary","next-stage-boundary"].includes(r.a.phase),"real third rooftop opening");
  const a=w.a,s=await p.evaluate(()=>window.bvnStockRooftopIntro),m=a.mission,id=m.p2.fighter;
  assert.equal(a.phase,"rooftop-active",JSON.stringify(a));assert.equal(m.index,2);assert.equal(m.score,score+4000);
  assert.equal(m.map,"louding");assert.deepEqual(m.enemyPool,["gaara","temari","killerbee"]);assert.equal(m.p2.assister,"shikamaru");
  if(process.env.BVN_ARCADE_THIRD_DRAW!=null)assert.equal(id,m.enemyPool[Math.floor(Number(process.env.BVN_ARCADE_THIRD_DRAW)*3)]);
  assert.deepEqual(a.winner.loading.panels,["ichigo","kon",id,"shikamaru"]);assert.equal(a.winner.loading.completed,6);assert.equal(a.loaded.floorCount,7);
  assert(s.hud&&s.opening&&s.finished&&s.playable);assert.equal(s.id,id);assert.equal(s.map,"louding");assert.equal(s.index,2);
  assert.deepEqual(s.cast.map(v=>[v.x,v.y,v.hp]),[[374.1,115.5,500],[637.1,115.5,500]]);
  const defs={gaara:[1084,1173,[1088],128,30],temari:[1051,1098,[1054,1078],180,30],killerbee:[1109,1163,[1116],147,20]}[id];
  assert.deepEqual(s.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["ichigo",861,922],[id,defs[0],defs[1]]]);
  assert.deepEqual(s.events.filter(e=>e.type==="intro-sound").map(e=>e.frame),[871,...defs[2]]);
  const readGround=()=>p.evaluate(()=>window.bvnStockRooftopIntro.ground);
  const trial=process.env.BVN_ROOFTOP_TRIAL??"intro",rounds=new Set(),frames=new Set(),assistRounds=new Set();let hold=false,walk=false,g;
  if(trial==="intro"){console.log(JSON.stringify({rooftop:id,opening:s.events,loading:a.winner.loading}));return;}
  if(trial==="ground-u"){
    const {verifyArcadeGroundU}=await import("./helpers/arcade-ground-u.mjs");
    await verifyArcadeGroundU(p,"bvnStockRooftopIntro");await wait(r=>r.a.phase==="rooftop-combat-boundary","roof later K boundary");return;
  }
  for(let i=0;i<8000;i++){
    w=await read();g=await readGround();rounds.add(g.round);frames.add(g.p2.frame);
    if(g.reason)throw Error("unexpected rooftop boundary "+JSON.stringify(g));
    if(g.shikamaru?.decision){assert.equal(g.shikamaru.decision.assist,false);assert.equal(g.p2.fzqi,100);assert.equal(g.shikamaru.state.actor,null);assert.equal(g.shikamaru.state.child,null);assistRounds.add(g.round);}
    if(trial==="series"&&w.a.phase==="winner")break;
    if(["p1","cpu"].includes(trial)&&g.contacts.length>=2&&g.p1.pose!=="hurt"&&g.p2.pose!=="hurt")break;
    if(trial==="dash"&&g.dash.events.some(e=>e.type==="dash-idle"))break;
    if(["p1","series"].includes(trial)){
      // Let the original CPU close the spawn distance first; subsequent walks
      // pay their real source velocity, keeping the encounter on the signed roof.
      const dx=g.p2.x-g.p1.x,hasHit=g.contacts.some(h=>h.round===g.round);
      const moving=g.phase==="battle"&&hasHit&&dx>45&&g.p1.pose!=="attack";
      const press=g.phase==="battle"&&!moving&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&dx>=0&&dx<=45;
      if(walk!==moving){await p.keyboard[moving?"down":"up"]("d");walk=moving;}
      if(hold!==press){await p.keyboard[press?"down":"up"]("j");hold=press;}
    }
    await p.clock.runFor(g.phase==="battle"?34:166);
  }
  if(hold)await p.keyboard.up("j");if(walk)await p.keyboard.up("d");
  assert.deepEqual([...assistRounds],trial==="series"?[1,2]:[1]);
  console.log(JSON.stringify({rooftop:id,trial,frames:[...frames],rounds:[...rounds],hits:g.contacts,score:g.score,ai:g.decisions,assistRounds:[...assistRounds],assist:g.shikamaru}));
  if(trial==="series"){
    assert.equal(w.a.phase,"winner");assert.deepEqual([w.a.series.winner,w.a.series.p1Wins],[1,2]);assert.equal(w.a.series.cause,"ko");assert.deepEqual([...new Set(g.contacts.map(h=>h.round))],[1,2]);
    await wait(r=>r.a.winner?.frame===92,"rooftop victory F92");await tap(398,550);
    await waterfall(g.score);
  }else if(trial==="dash"){
    const def={gaara:[26,28,35,40],temari:[27,32,38,43],killerbee:[24,24,27,35]}[id];
    assert(g.dash.events.some(e=>e.type===(def[0]===def[1]?"dash-launch":"dash-effect")&&e.frame===def[0]));
    assert(g.dash.events.some(e=>e.type==="dash-launch"&&e.frame===def[1]));assert(g.dash.events.some(e=>e.type==="dash-stop"&&e.frame===def[2]));assert(g.dash.events.some(e=>e.type==="dash-idle"&&e.frame===def[3]));
  }else{
    const side=trial==="cpu"?"p2":"p1";assert(g.contacts.length>=2&&g.contacts.every(h=>h.attacker===side));
    assert.equal(g[side==="p1"?"p2":"p1"].hp,500-g.contacts.length*(side==="p1"?40:defs[4]));
    assert(g.contacts.every(h=>(side==="p1"?[131,132]:({gaara:[128,129],temari:[180,181,182],killerbee:[147,148]})[id]).includes(h.frame)));
  }
  if(process.env.BVN_ARCADE_BOUNDARY_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_BOUNDARY_SHOT});
 }
 // The clock probe observes the actual source snapshots only; 8ms polls
 // while the combat uses the same legal physical keyboard strategy.
 async function beginForestClock(source,enemy,kind){
   const {createArcadeStageClockProbe}=await import("./helpers/arcade-stage-clock.mjs");
   assert(source&&source.clock.renderTimeFrame>0,"previous physical KO must leave nonzero original residue");
   let probe=null;
   for(let i=0;i<5000;i++){
     const r=await read(),v=await p.evaluate(()=>window.bvnStockForestIntro??null);
     if(errors.length)throw Error(errors.join(";"));
     if(r.a?.phase==="forest-combat-boundary"||r.a?.phase==="next-stage-boundary"||r.a?.phase==="loading-failed")throw Error("clock stage failed "+JSON.stringify(r.a));
     if(v?.id===enemy&&v?.clockHandoff&&v.clockOrigin===kind){
       if(!probe)probe=createArcadeStageClockProbe({sourceIndex:source.sourceIndex,destinationIndex:v.index,receipt:source.receipt,exitClock:source.clock,
         handoff:v.clockHandoff,fightTime:30});
       const active=v.playable&&!!v.ground;
       const done=probe.observe(v.clockSnapshot,{active,worldTick:v.clockWorld?.tick,animation:v.clockWorld?.animation});
       if(active){console.log(JSON.stringify({arcadeClockBuild:kind,enemy,source,handoff:v.clockHandoff,initial:v.clockSnapshot,jobs:r.a.loaded?.jobs}));return {probe,done};}
     }
     await p.clock.runFor(8);if(i%8===0)await sleep(3);
   }
   throw Error("missing signed clock stage intro "+kind+" "+enemy);
 }
 async function observeForestClock(track){
   if(!track||track.done)return;
   const v=await p.evaluate(()=>window.bvnStockForestIntro);
   track.done=track.probe.observe(v.clockSnapshot,{active:v.playable&&!!v.ground,worldTick:v.clockWorld?.tick,animation:v.clockWorld?.animation});
   if(track.done)console.log(JSON.stringify({arcadeClockFirstCountdown:track.probe.result()}));
 }
 async function forest(){
  const track=stageClockTrial?await beginForestClock(priorStageClock,"kakashi","winner"):null;
  const result=await wait(w=>["forest-active","forest-combat-boundary","second-round-open-boundary","next-stage-boundary"].includes(w.a.phase),"real second-stage forest intro and Round 1");
  const arc=result.a;if(badForest){assert.equal(arc.phase,"next-stage-boundary");assert.equal(arc.winner.loading.completed,4);assert.equal(arc.winner.loading.total,6);assert(result.notice.includes("校验失败"));assert(!(await p.evaluate(()=>window.bvnStockForestIntro)));console.log(JSON.stringify({corruptForest:true,fighter:arc.mission.p2.fighter,finished:arc.winner.loading.completed}));return result;}
  assert.equal(arc.phase,"forest-active",JSON.stringify(arc.winner?.loading));const s=await p.evaluate(()=>window.bvnStockForestIntro),m=arc.mission,id=m.p2.fighter;
  const def={lee:[1078,1139,1083],kakashi:[1249,1310,1297],neji:[1050,1139,1052]}[id];
  assert.equal(s.id,id);assert.equal(s.map,"senlin");assert.equal(s.index,1);assert.equal(s.hud,true);assert.equal(s.opening,true);assert(s.finished&&s.playable&&s.ground?.id===id);
  assert.equal(s.attackRate,1);assert.equal(s.hpRate,1);assert.deepEqual(s.cast.map(a=>[a.x,a.y,a.hpMax]),[[528.1,315.05,500],[791.1,315.05,500]]);
  assert.deepEqual(s.events.filter(e=>e.type==="actor-intro").map(e=>[e.id,e.startFrame,e.idleFrame]),[["ichigo",861,922],[id,def[0],def[1]]]);
  assert.deepEqual(s.events.filter(e=>e.type==="intro-idle").map(e=>[e.id,e.sourceFrame,e.idleChildFrame]),[["ichigo",922,3],[id,def[1],3]]);
  assert.deepEqual(s.events.filter(e=>e.type==="intro-sound").map(e=>e.frame),[871,def[2]]);assert.equal(arc.winner.loading.completed,6);assert.equal(arc.winner.loading.total,6);assert.equal(arc.winner.loading.reason,null);assert.equal(arc.winner.loading.overlay,26);
  assert.deepEqual(arc.winner.loading.panels,["ichigo","kon",id,"tenten"]);assert.equal(arc.loaded.floorCount,3);assert(m.enemyPool.includes(id));if(!representative&&process.env.BVN_ARCADE_NEXT_DRAW!=null)assert.equal(id,m.enemyPool[Math.floor(+process.env.BVN_ARCADE_NEXT_DRAW*3)]);
  assert([id,"map"].includes(s.music));
  const forestTrial=process.env.BVN_FOREST_TRIAL;if(forestTrial){
   if(forestTrial==="guard"){
     const {verifyArcadeGuard}=await import("./helpers/arcade-guard.mjs");await verifyArcadeGuard(p,"bvnStockForestIntro");
     forestTrialCompleted=true;return wait(w=>w.a.phase==="forest-combat-boundary","later forest unsupported K boundary");
   }
   if(forestTrial==="guard-break"){
     const {verifyArcadeGuardBreak}=await import("./helpers/arcade-guard-break.mjs");await verifyArcadeGuardBreak(p,"bvnStockForestIntro");
     forestTrialCompleted=true;return wait(w=>w.a.phase==="forest-combat-boundary","later forest unsupported K boundary");
   }
   if(forestTrial==="cpu-guard"){
     const {verifyArcadeEnemyGuard}=await import("./helpers/arcade-enemy-guard.mjs");await verifyArcadeEnemyGuard(p);
     forestTrialCompleted=true;return wait(w=>w.a.phase==="forest-combat-boundary","later forest unsupported K boundary");
   }
   if(forestTrial==="walk-u"){
     const {verifyArcadeWalkU}=await import("./helpers/arcade-walk-u.mjs");
     await verifyArcadeWalkU(p,"bvnStockForestIntro");
     forestTrialCompleted=true;return wait(w=>w.a.phase==="forest-combat-boundary","actual forest catch2 boundary");
   }
   if(forestTrial==="j-u"){
     const {verifyArcadeJToU}=await import("./helpers/arcade-j-u.mjs");
     await verifyArcadeJToU(p,"bvnStockForestIntro");
     forestTrialCompleted=true;return wait(w=>w.a.phase==="forest-combat-boundary","later forest unsupported K boundary");
   }
   if(forestTrial==="ground-u-ko"){
     const {verifyArcadeGetsugaFatal}=await import("./helpers/arcade-getsuga-fatal.mjs");
     await verifyArcadeGetsugaFatal(p,"bvnStockForestIntro");forestTrialCompleted=true;
     return result;
   }
   if(forestTrial==="ground-u"){
     const {verifyArcadeGroundU}=await import("./helpers/arcade-ground-u.mjs");
     await verifyArcadeGroundU(p,"bvnStockForestIntro");
     forestTrialCompleted=true;return wait(w=>w.a.phase==="forest-combat-boundary","later forest unsupported K boundary");
   }
   if(forestTrial==="j-chain"){
     const {verifyArcadeJChain}=await import("./helpers/arcade-j-chain.mjs");
     await verifyArcadeJChain(p,"bvnStockForestIntro");
     forestTrialCompleted=true;return wait(w=>w.a.phase==="forest-combat-boundary","actual forest J3 boundary");
   }
   if(forestTrial==="walk-time"){
     const {verifyCandidateWalkingTimeout}=await import("./helpers/arcade-walking-timeout.mjs");
     await verifyCandidateWalkingTimeout(p,"bvnStockForestIntro");
     forestTrialCompleted=true;return result;
   }
   if(forestTrial==="direction-j"){
     const {verifyCandidateDirectionalJ}=await import("./helpers/arcade-directional-j.mjs");
     await verifyCandidateDirectionalJ(p,"bvnStockForestIntro");
     forestTrialCompleted=true;return wait(w=>w.a.phase==="forest-combat-boundary","actual forest grab boundary");
   }
   assert(["p1","cpu","natural","dash"].includes(forestTrial));

   const series=process.env.BVN_FOREST_SERIES==="1",rounds=new Set(),kills=new Set();let postPhase=null;
   let hold=false,dir=false;let g;for(let t=0;t<(series?3100:480);t++){
    const w=await read();if(series&&["winner","continue","winner-unavailable","continue-unavailable","forest-combat-boundary"].includes(w.a.phase)){postPhase=w.a.phase;break;}
    g=await p.evaluate(()=>window.bvnStockForestIntro.ground);rounds.add(g.round);for(const h of g.contacts)if(h.kind==="ko")kills.add(h.round);
    await observeForestClock(track);
    if(g.reason||forestTrial==="dash"&&g.dash?.events.some(e=>e.type==="dash-idle")||!series&&g.contacts.length>=2)break;
    if(forestTrial==="p1"){
     const dx=g.p2.x-g.p1.x,w=g.phase==="battle"&&dx>45,press=g.phase==="battle"&&!w&&g.p1.pose==="idle"&&dx>=0;
     if(w&&!dir){await p.keyboard.down("d");dir=true;}else if(!w&&dir){await p.keyboard.up("d");dir=false;}
     if(press&&!hold){await p.keyboard.down("j");hold=true;}else if(!press&&hold){await p.keyboard.up("j");hold=false;}
    }else if(forestTrial==="cpu"&&series){
     // Fight toward the center first. Holding still from P1 birth lets a real repeated knockback walk P1 off this platform.
     // No HP, opponent action or contact point is altered; the test only sends the normal P1 right key.
     const w=g.phase==="battle"&&!g.contacts.some(h=>h.round===g.round)&&g.p2.x>g.p1.x;
     if(w&&!dir){await p.keyboard.down("d");dir=true;}else if(!w&&dir){await p.keyboard.up("d");dir=false;}
    }
    await p.clock.runFor(track&&!track.done?8:!series||forestTrial==="p1"&&g.phase==="battle"?34:166);
   }
   if(hold)await p.keyboard.up("j");if(dir)await p.keyboard.up("d");
   if(track)assert(track.done,"first actual forest countdown must be measured");
   if(series){let w=await read();const won=forestTrial==="p1";console.log(JSON.stringify({forestActualReceipt:w.a.series,forestScore:w.a.mission.score,rounds:[...rounds],kills:[...kills],contacts:g.contacts,positions:[g.p1,g.p2]}));assert.equal(postPhase,won?"winner":"continue",JSON.stringify({a:w.a,g}));assert.deepEqual([...rounds],[1,2]);assert.deepEqual([...kills],[1,2]);assert.equal(w.a.series.winner,won?1:2);assert.equal(w.a.series.cause,"ko");assert.equal(w.a.mission.index,1);const score=w.a.mission.score;
    if(won){
      await wait(r=>r.a.winner?.frame===92,"forest victory F92");await tap(398,550);
      await rooftop(score);w=await read();
    }
    else if(process.env.BVN_FOREST_CONTINUE==="no"){
      const receipt=w.a.series;
      w=await wait(r=>r.a.continue?.frame===50,"real forest loss Continue F50");
      assert.equal(w.a.continue.arrow,"yes");assert.equal(w.a.mission.score,score);assert.equal(w.a.mission.index,1);
      assert.deepEqual([receipt.winner,receipt.p1Wins,receipt.p2Wins,receipt.completedRound],[2,0,2,2]);
      await p.clock.runFor(2100);assert.equal((await read()).a.continue.frame,50);
      await p.evaluate(()=>{window.forestNoMissionDraws=0;const old=Math.random;Math.random=()=>{if(Error().stack.includes("initSingle"))window.forestNoMissionDraws++;return old();};});
      await p.keyboard.press("d");assert.equal((await read()).a.continue.arrow,"no");
      await p.keyboard.press("j");assert.equal((await read()).a.continue.frame,55);
      w=await wait(r=>r.a.phase==="game-over"&&r.a.continue.frame===238,"forest NO exact original F238");
      assert.equal(w.a.continue.arrow,"back");assert.deepEqual(w.a.series,receipt);
      assert.deepEqual([w.a.mission.index,w.a.mission.score,w.a.mission.p2.fighter],[1,score,id]);
      assert.equal(await p.evaluate(()=>window.forestNoMissionDraws),0);
      const cues=await p.evaluate(()=>window.forestNoCues);
      for(const cue of [["start",359424,22050,2,true],["start",8976,11025,1,false],["start",434304,44100,2,false],["stop",359424,22050,2,true],["start",14288,11025,1,false]])assert(cues.some(c=>JSON.stringify(c)===JSON.stringify(cue)),JSON.stringify(cues));
      if(process.env.BVN_FOREST_NO_SHOT)await p.screenshot({path:process.env.BVN_FOREST_NO_SHOT});
      console.log(JSON.stringify({forestNo:true,frames:[50,55,238],receipt,scoreBefore:score,scoreAfter:w.a.mission.score,index:w.a.mission.index,missionDraws:await p.evaluate(()=>window.forestNoMissionDraws),cues}));
      const gameOver=w;await tap(395,523);await wait(r=>r.t?.generation>1&&r.t.boot?.phase==="logo","forest BACK to original Logo");
      await wait(r=>r.t?.generation>1&&r.t.phase==="title"&&r.t.boot.phase==="title","forest Logo -> new title, no repeated update");
      assert.equal(await p.evaluate(()=>window.forestNoMissionDraws),0);homeReturned=true;w=gameOver;
      console.log(JSON.stringify({forestNoExit:"logo->title",score,index:1,missionDraws:0}));
    }
    else{if(stageClockTrial)priorStageClock=w.a.seriesClock;await wait(r=>r.a.continue?.frame===50,"forest Continue F50");await p.keyboard.press("j");w=await wait(r=>r.a.phase==="reselect"&&r.s.stage==="fighter"&&r.s.inputReady,"same-stage F124 selection");assert.equal(w.a.mission.index,1);assert.equal(w.a.mission.score,Math.max(0,score-10000));if(process.env.BVN_FOREST_RESELECT==="1"){
      await tap(40,125);await wait(r=>r.s.stage==="assist"&&r.s.inputReady,"forest retry assist");
      await p.evaluate(()=>{const previous=Math.random;Math.random=()=>{if(!Error().stack.includes("resumeStockArcadeSelection")||!Error().stack.includes("initSingle"))return previous();Math.random=previous;return .95;};});
      await tap(40,125);const retryClock=stageClockTrial?await beginForestClock(priorStageClock,"neji","continue"):null;
      w=await wait(r=>r.a.phase==="forest-active"||r.a.phase==="loading-failed"||r.a.phase==="mission-boundary","reselect loads a genuine same-stage opponent and opens the forest");
      assert.equal(w.a.phase,"forest-active",JSON.stringify(w.a));assert.equal(w.a.mission.index,1);assert.equal(w.a.mission.p2.fighter,"neji");assert.equal(w.a.loaded.jobs,6);
      const g=await p.evaluate(()=>window.bvnStockForestIntro.ground);assert.equal(g.id,"neji");assert.equal(g.round,1);assert.equal(g.p1.hp,500);assert.equal(g.p2.hp,500);
      if(retryClock){for(let n=0;n<500&&!retryClock.done;n++){await p.clock.runFor(8);await observeForestClock(retryClock);}
        assert(retryClock.done,"continued actual first countdown");}
    }}
    forestTrialCompleted=true;console.log(JSON.stringify({forestSeries:true,enemy:id,score,won,receipt:{rounds:[...rounds],kills:[...kills]},next:w.a.mission,notice:w.notice}));}
   else if(forestTrial==="dash"){const [launch,brake,idle]=({kakashi:[29,36,39],lee:[28,35,38],neji:[29,33,40]})[id];assert.equal(g.reason,null);assert.equal(g.dash.launches,1);
    for(const [type,frame] of [["dash-launch",launch],["dash-stop",brake],["dash-idle",idle]])assert(g.dash.events.some(e=>e.type===type&&e.frame===frame),JSON.stringify(g.dash));
    assert.equal(g.p2.y,315.05);assert(g.p2.energy>=80&&g.p2.energy<100);console.log(JSON.stringify({forestDash:id,dash:g.dash,actor:g.p2}));}
   else if(forestTrial!=="natural"){assert.equal(g.reason,null,JSON.stringify(g));assert(g.contacts.length>=2);assert(g.contacts.every(h=>h.attacker===(forestTrial==="p1"?"p1":"p2")));assert(g.steps.some(x=>x.seat===2));assert(g.effects[forestTrial==="p1"?0:1]?.frame>=1);}
   console.log(JSON.stringify({forestTrial,id,reason:g.reason,steps:g.steps,contacts:g.contacts,actors:[g.p1,g.p2],clock:g.time,fx:g.effects}));
  }
  console.log(JSON.stringify({forest:id,score:m.score,music:s.music,actors:s.cast,voices:s.events.filter(e=>e.type==="intro-sound"),loading:arc.winner.loading}));return result;
 }
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);await wait(w=>w.t.titleInput,"title");await tap(396,300);
 w=await wait(w=>w.t.menuInput,"menu");await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(w=>w.t.section==="single"&&w.t.rows.some(r=>r.key==="arcade"),"single menu");
 async function arcade(){await p.clock.runFor(260);const row=(await read()).t.rows.find(r=>r.key==="arcade");await mid(row);await p.clock.runFor(230);if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));}
 await arcade();
 if(bad==="manifest"||bad==="mission"){
  w=await wait(w=>w.t.phase==="ready"&&w.notice.includes("未就绪"),"missing data rejected");assert(!w.a&&!w.s);console.log(JSON.stringify({bad,notice:w.notice}));
 }else{
  w=await wait(w=>w.a?.phase==="tutorial"||w.t.phase==="ready"&&w.notice.includes("再选一次"),"tutorial");
  if(!w.a){await arcade();w=await wait(w=>w.a?.phase==="tutorial","tutorial retry");}
  assert.equal(w.a.mode,20);assert(!w.s);await tap(741,28);assert.equal((await read()).a.skipping,false);
  await p.clock.runFor(1020);
  if(natural){
    for(let i=0;i<380;i++){const a=(await read()).a;if(a?.phase!=="tutorial"||a.frame>=350)break;await p.clock.runFor(150);await sleep(8);}
    if(process.env.BVN_ARCADE_TUTORIAL_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_TUTORIAL_SHOT});
    for(let i=0;i<1100&&(await read()).a.phase==="tutorial";i++){await p.clock.runFor(150);await sleep(6);}
  }else if(ninja){await p.keyboard.down("k");await p.clock.runFor(60);await p.keyboard.up("k");}else await tap(741,28);
  if(bad==="chunk"){
   w=await wait(w=>w.a?.phase==="unavailable","corrupted frames rejected");assert(!w.s);assert(w.a.frame<1211);assert(!w.a.mission);
  }else{
   w=await wait(w=>w.s?.mode===20&&w.s.stage==="fighter"&&w.s.inputReady,"only P1 fighter");
   if(representative)await selectRepresentativeProfile(p);
   assert.equal(w.a.frame,1211);assert.equal(w.a.skipping,!natural);assert(w.s.seats[1].hidden);
   const x=ninja?750:40;await tap(x,125);if(ninja)await tap(x,125);
   w=await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"only P1 assist");const id=ninja?"naruto":"ichigo";assert.deepEqual(w.s.fighterChoices,[id]);assert(w.s.seats[1].hidden);
   // Optional deterministic draw (test only, not injected into production). All other randomness is untouched.
   if(process.env.BVN_ARCADE_LIFE==="2")await p.evaluate(()=>{localStorage.setItem("bvn33-native-fighter-life","2");localStorage.setItem("bvn33-native-fight-time","30");});
   if(seriesTrial||["cpu","player","time"].includes(combat))await p.evaluate(()=>{localStorage.setItem("bvn33-native-fighter-life","0.5");localStorage.setItem("bvn33-native-fight-time","30");});
   if(combat==="high")await p.evaluate(()=>localStorage.setItem("bvn33-native-com-level","3"));
   if(["cpu","player","dash","time"].includes(combat))await p.evaluate(c=>{
     const native=Math.random;Math.random=()=>{if(!Error().stack.includes("stock-arcade-level1-neutral"))return native();
       if(c==="dash")return 0;if(c==="player"||c==="time")return .9;
       const r=window.bvnLocalDuelEvidence?.rows.at(-1);return r&&r.p2.actionState===0&&Math.abs(r.p1.x-r.p2.x)<190?.04:.9;};
   },combat);
   const trial=process.env.BVN_CANDIDATE_TRIAL;
   if(trial==="player-neutral-i")await p.evaluate(()=>localStorage.setItem("bvn33-native-fighter-life","2"));
   if(trial==="ground-u-ko")await p.evaluate(()=>{localStorage.setItem("bvn33-native-fight-time","30");localStorage.setItem("bvn33-native-fighter-life","0.5");});
   if(trial==="walk-time")await p.evaluate(()=>localStorage.setItem("bvn33-native-fight-time","30"));
   if(trial==="sakura-cpu-j2"){
    const attackLine=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("attack"'))+1;assert(attackLine>0);
    await p.evaluate(line=>{const normal=Math.random;Math.random=()=>{const stack=Error().stack;if(!stack.includes("sampleArcadeCandidateNeutral"))return normal();const g=window.bvnStockCandidateIntro?.ground;
      if(!g||!stack.includes("stock-arcade-candidate-ai.mjs:"+line+":"))return .95;
      if(!g.contacts.length&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<35)return .005;
      if(g.contacts.length===1&&g.p2.pose==="j1"&&g.p2.frame>=164&&g.p2.frame<170)return .005;
      return .95;};},attackLine);
   }else if(trial==="sakura-j1-trade"){
    const attackLine=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("attack"'))+1;assert(attackLine>0);
    await p.evaluate(line=>{const normal=Math.random;let selected=false;Math.random=()=>{const stack=Error().stack;if(!stack.includes("sampleArcadeCandidateNeutral"))return normal();const g=window.bvnStockCandidateIntro?.ground;
      if(!g||!stack.includes("stock-arcade-candidate-ai.mjs:"+line+":"))return .95;
      if(!selected&&["idle","walk"].includes(g.p2.pose)&&["idle","walk"].includes(g.p1.pose)&&Math.abs(g.p1.x-g.p2.x)<35){selected=true;return .001;}
      return .95;};},attackLine);
   }else if(trial==="sakura-cpu-skill2"){
    const line=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('for(const k of available)if(sample(k,'))+1;assert(line>0);
    await p.evaluate(line=>{const normal=Math.random;let tick=-1,draw=0,selected=false;Math.random=()=>{const stack=Error().stack;if(!stack.includes("sampleArcadeCandidateNeutral"))return normal();const g=window.bvnStockCandidateIntro?.ground;
      if(!g||!stack.includes("stock-arcade-candidate-ai.mjs:"+line+":"))return .95;
      if(tick!==g.tick){tick=g.tick;draw=0;}draw++;
      if(!selected&&["idle","walk"].includes(g.p2.pose)&&g.p1.pose!=="hurt"&&Math.abs(g.p1.x-g.p2.x)<55&&draw===(g.p2.pose==="walk"?1:2)){selected=true;return .001;}
      return .95;};},line);
   }else if(trial==="cpu-jump"){
    const line=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('const jump=sample("jump"'))+1;assert(line>0);
    await p.evaluate(line=>{const normal=Math.random;let chosen=false;Math.random=()=>{const stack=Error().stack;if(!stack.includes("sampleArcadeCandidateNeutral"))return normal();const g=window.bvnStockCandidateIntro?.ground;
      if(!chosen&&g&&["idle","walk"].includes(g.p2.pose)&&stack.includes("stock-arcade-candidate-ai.mjs:"+line+":")){chosen=true;return .0005;}return .95;};},line);
   }else if(trial==="sakura-cpu-guard"){
    const defenseLine=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("defense"'))+1;assert(defenseLine>0);
    await p.evaluate(line=>{const normal=Math.random;Math.random=()=>{const stack=Error().stack;if(!stack.includes("sampleArcadeCandidateNeutral"))return normal();const g=window.bvnStockCandidateIntro?.ground;
      return g?.p1.pose==="attack"&&g.p2.pose==="idle"&&!g.contacts.length&&stack.includes("stock-arcade-candidate-ai.mjs:"+line+":")?.04:.95;};},defenseLine);
   }else if(trial!=="natural-dash"&&(trial||seriesTrial))await p.evaluate(t=>{const normal=Math.random;let force=t==="dash",gtick=-1,roll=0,forcedCatch=false;Math.random=()=>{const stack=Error().stack;if(!stack.includes("stock-arcade-candidate-ai")||stack.includes("sampleArcadeForestNeutral")||stack.includes("sampleArcadeRooftopNeutral"))return normal();
     const g=window.bvnStockCandidateIntro?.ground;if(force){force=false;return 0;}
     if(t==="ichigo-down-j"&&window.__bvnDownJSteelReady&&g&&["idle","walk"].includes(g.p2.pose)&&["idle","walk"].includes(g.p1.pose)){if(gtick!==g.tick){gtick=g.tick;roll=0;}return ++roll===2?.04:.95;}
     if((t==="guard"||t==="guard-catch-far"||t==="guard-break")&&g?.p1.defenseActive&&(t==="guard-break"||!g.contacts.length)&&["idle","walk"].includes(g.p2.pose)){
       if(gtick!==g.tick){gtick=g.tick;roll=0;}const draw=++roll,dx=Math.abs(g.p1.x-g.p2.x);
       if(t==="guard-catch-far"&&!forcedCatch&&g.p2.pose==="walk"&&dx>150&&draw===6){forcedCatch=true;return .09;}
       return dx<92&&draw===2?.04:.95;
     }
     return (t==="cpu"||t==="lose-time"&&(!g?.contacts?.some(h=>h.round===g.round)))&&g&&["walk","idle"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<115?.04:.95;};},trial??seriesTrial);
   const musicDraw=process.env.BVN_ARCADE_MUSIC_DRAW;
   if(musicDraw!=null)await p.evaluate(d=>{const normal=Math.random;Math.random=()=>{if(!Error().stack.includes("stock-arcade-candidate-intro"))return normal();Math.random=normal;return Number(d);};},musicDraw);
   if(sample!=null)await p.evaluate(d=>{const normal=Math.random;Math.random=()=>{if(!Error().stack.includes("initSingle"))return normal();Math.random=normal;return Number(d);};},sample);
   await tap(40,125);w=await wait(w=>w.a?.mission,"true mission");
   const mission=w.a.mission;assert.equal(mission.p1.fighter,id);assert.equal(mission.p1.assister,"kon");assert.equal(mission.index,0);
   assert.deepEqual(mission.enemyPool,ninja?["uryuu","chad","ichigo_zero"]:["naruto","sakura","sasuke"]);assert(mission.enemyPool.includes(mission.p2.fighter));assert.equal(mission.p2.assister,ninja?"orihime":"sai");assert.equal(mission.map,ninja?"jianchang":"muyecun");
   if(!ninja&&mission.p2.fighter==="naruto"){
    w=await wait(w=>["to-intro","intro","round-open-boundary","loaded-boundary","loading-failed"].includes(w.a.phase),"original six resource queue");
    const snap=w.s.loading,receipts=w.s.qualifiedLoading.receipts;
    if(bad==="village"||bad==="sai"){assert.equal(w.a.phase,"loading-failed");assert(!w.a.loaded);assert.equal(snap.phase,"failed");assert.equal(snap.completed,bad==="sai"?3:4);}
    else{
      assert.notEqual(w.a.phase,"loaded-boundary","stock first-stage intro did not prepare");assert.equal(snap.completed,6);assert.equal(snap.phase,"ready-boundary");assert.equal(snap.panelY,80);
      assert.deepEqual(receipts.map(x=>[x.id,x.seat]),[["ichigo",1],["naruto",2],["kon",1],["sai",2],["muyecun",null],[null,null]]);
      assert.deepEqual(receipts[5].tracks.map(t=>t.url),["assets/bgm/ichigo.mp3","assets/bgm/minren.mp3","assets/bgm/village.mp3"]);
      assert.deepEqual(w.a.loaded,{jobs:6,spawn:[{x:374.1,y:569.85},{x:637.1,y:569.85}],floorCount:9,hpRate:1,enemyAttackRate:1});
      assert.equal(snap.paint.panels.length,4);
      if(process.env.BVN_ARCADE_INTRO_SHOT){
        await wait(w=>w.a?.phase==="intro","first stage mounted");for(let n=0;n<160;n++){await p.clock.runFor(34);if(await p.evaluate(()=>window.bvnLocalDuelEvidence?.rows?.at(-1)?.movie?.seat===2))break;}
        await p.screenshot({path:process.env.BVN_ARCADE_INTRO_SHOT});
      }
      w=await wait(w=>["active","combat-boundary","round-open-boundary"].includes(w.a.phase),"intro + round one natural end");
      const battle=await p.evaluate(()=>{const e=window.bvnLocalDuelEvidence;return {scope:e.scope,mode:e.mode,map:e.scene,music:e.musicStarted,
        started:e.rows[0],last:e.rows.findLast(r=>r.origin),movies:[...new Set(e.rows.filter(r=>r.movie).map(r=>r.movie.id))],
        idles:e.rows.filter(r=>r.idle).map(r=>[r.idle.id,r.idle.sourceFrame]),frames:e.rows.filter(r=>r.openingPaint).length,
        active:e.playableRematch};});
      assert.deepEqual([battle.mode,battle.map,battle.music,battle.active],[20,"muyecun",true,combat!=="high"]);
      assert.deepEqual(battle.movies,["ichigo","naruto"]);assert.deepEqual(battle.idles,[["ichigo",922],["naruto",1179]]);
      assert.equal(battle.started.p1.x,374.1);assert.equal(battle.started.p2.x,637.1);
      assert.equal(battle.last.clockTime,["cpu","player","time"].includes(combat)||process.env.BVN_ARCADE_LIFE==="2"?30:60);assert.equal(battle.last.p2.hp,["cpu","player","time"].includes(combat)?500:process.env.BVN_ARCADE_LIFE==="2"?2000:1000);
      assert(battle.last.hudVisible&&battle.last.sourceActionOpen);
      if(combat!=="high"){
        const row=()=>p.evaluate(()=>window.bvnLocalDuelEvidence.rows.at(-1));
        const hits=new Set(),kos=new Set(),clocks=new Set();let held="",j=false,lastRound=0;
        if(combat==="player"||combat==="time")await p.keyboard.down("Numpad1"); // human P2 never owns CPU
        for(let n=0;n<1300;n++){
          if(errors.length)throw Error(errors.join(";"));
          const probe=await p.evaluate(()=>{const b=window.bvnLocalDuelEvidence,r=b.rows.at(-1),hist=b.rows.filter(x=>x.stage==="active").slice(-36);return {
            phase:window.bvnStockArcadeEvidence.phase,r,score:b.score,clock:b.clockSnapshot,
            hits:hist.filter(x=>x.contacts?.length).map(x=>[x.tick,x.contacts[0].kind,x.contacts[0].attacker,x.contacts[0].sourceFrame,x.contacts[0].hpAfter]),
            ko:hist.filter(x=>x.result?.ko?.cardFrame).map(x=>x.result.ko.cardFrame),
            clocks:hist.map(x=>x.clockTime),human:hist.some(x=>x.p2HumanInput)};});
          const {r,phase}=probe;assert.equal(probe.human,false);for(const h of probe.hits)hits.add(h.join(":"));for(const k of probe.ko)kos.add(k);for(const t of probe.clocks)clocks.add(t);
          if(phase!=="active"){w=phase.endsWith("-loading")?await wait(w=>!w.a.phase.endsWith("-loading"),"assets for result"):await read();console.log(JSON.stringify({combat,phase,series:w.a.series,reason:r.cpu?.reason,
              score:probe.score,hits:[...hits].slice(-4),totalHits:hits.size,last:[r.p1.hp,r.p2.hp],round:r.round,card:r.result?.phase}));break;}
          if((combat==="player"||combat==="time")&&r.stage==="active"){
            if(r.round!==lastRound){lastRound=r.round;if(j){await p.keyboard.up("j");j=false;}}
            const dx=r.p2.x-r.p1.x,needHit=combat==="player"||r.p2.hp===r.p1.hp;
            const walk=r.sourceActionOpen&&needHit&&Math.abs(dx)>44?(dx>0?"d":"a"):"";
            if(walk!==held){if(held)await p.keyboard.up(held);if(walk)await p.keyboard.down(walk);held=walk;}
            const lastJ=stageClockTrial&&r.round===2&&r.p2.hp<=40,divider=probe.clock?.renderTimeFrame;
            const press=r.sourceActionOpen&&needHit&&Math.abs(dx)<=50&&r.p1.actionState===0&&(!lastJ||divider>=5&&divider<=18);
            if(press!==j){j=press;await p.keyboard[j?"down":"up"]("j");}
          }
          await p.clock.runFor(180);
        }
        if(held)await p.keyboard.up(held);if(j)await p.keyboard.up("j");
        if(combat==="player"||combat==="time")await p.keyboard.up("Numpad1");
        if(["cpu","player","time"].includes(combat)){
          assert.equal(w.a.phase,combat==="cpu"?(bad==="continue"?"continue-unavailable":"continue"):(bad==="winner"?"winner-unavailable":"winner"));assert.equal(w.a.series.winner,combat==="cpu"?2:1);
          assert.equal(w.a.series.cause,combat==="time"?"time-over":"ko");assert(hits.size>=2&&clocks.size>1);
          assert.equal(w.a.series.completedRound,2);assert.equal(w.a.mission.score,{cpu:0,player:32832,time:64}[combat]);
          const forged=await p.evaluate(async()=>{const {isStockArcadeSeriesExit}=await import("./core/stock-rematch-time-result-runtime.mjs");return isStockArcadeSeriesExit(window.bvnStockArcadeEvidence.series);});assert.equal(forged,false);
          if(combat!=="cpu"){
            postResult=true;
            if(bad==="winner"){assert.equal(w.a.winner,null);assert.equal(w.a.mission.index,0);assert(w.notice.includes("未通过校验"));}
            else{
              const before=w.a.mission.score;w=await wait(w=>w.a.winner?.frame===92,"original Winner F92");
              assert.equal(w.a.winner.score,before);assert(w.a.winner.quote);await tap(50,556);assert.equal((await read()).a.winner.more,1);
              await p.clock.runFor(3700);const sounds=await p.evaluate(()=>window.winCues);assert.deepEqual(sounds.map(r=>r.slice(0,2)),[[107712,false],[459072,true]]);assert.equal(sounds[1][2]-sounds[0][2],6500);
              if(process.env.BVN_ARCADE_WINNER_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_WINNER_SHOT});
              if(process.env.BVN_ARCADE_WINNER==="exit"){
                await tap(745,566);w=await wait(w=>w.a.winner?.prompt,"native BACK TITLE confirmation");assert(w.a.winner.modal);
                await p.clock.runFor(400);await p.keyboard.down("j");await p.clock.runFor(80);await p.keyboard.up("j");w=await wait(w=>!w.a.winner?.modal,"default NO returned to same winner");
                assert.equal(w.a.winner.phase,"choices");assert.equal(w.a.mission.index,0);assert.equal(w.a.mission.score,before);
                await tap(745,566);w=await wait(w=>w.a.winner?.prompt,"native EXIT reopened");await p.clock.runFor(400);
                const yes=(await read()).a.winner.prompt.painted.rows.find(r=>r.key==="yes");await mid(yes);
                assert.equal((await read()).a.winner.prompt.focus,"yes");await mid(yes);
                await wait(w=>w.t?.generation>1&&w.t.phase==="title","YES returns to menu without loading stage 2");
                homeReturned=true;console.log(JSON.stringify({winnerExit:true,advanced:false,score:before}));
              }else{
              const sample=representative?undefined:process.env.BVN_ARCADE_NEXT_DRAW;

              if(stageClockTrial)priorStageClock=w.a.seriesClock;
              await tap(398,550);w=await forest();
              const next=w.a.mission;assert.deepEqual(next.enemyPool,["kakashi","lee","neji"]);assert(next.enemyPool.includes(next.p2.fighter));if(sample!=null)assert.equal(next.p2.fighter,next.enemyPool[Math.floor(sample*3)]);
              assert.equal(next.map,"senlin");assert.equal(next.p2.assister,"tenten");assert.equal(next.index,1);assert.equal(next.score,before+4000);
              assert.equal(w.a.winner.loading.completed,badForest?4:6);assert.equal(w.a.winner.loading.total,6);
              assert.equal(w.a.winner.loading.reason,null);assert.deepEqual(w.a.winner.loading.panels,["ichigo","kon",next.p2.fighter,"tenten"]);
              console.log(JSON.stringify({next,loading:w.a.winner.loading,music:sounds}));
              }
            }
          }else if(bad==="continue"){assert.equal(w.a.continue,null);assert(w.notice.includes("未通过校验"));postResult=true;}
          else if(combat==="cpu"){
            postResult=true;const branch=process.env.BVN_ARCADE_CONTINUE??"no";
            w=await wait(w=>w.a.continue?.frame===50,"original F50");
            assert.equal(w.a.continue.arrow,"yes");await p.clock.runFor(2100);assert.equal((await read()).a.continue.frame,50);
            if(branch==="no"){
              await p.keyboard.press("d");await p.keyboard.press("j");assert.equal((await read()).a.continue.frame,55);
              w=await wait(w=>w.a.phase==="game-over"&&w.a.continue.frame===238,"NO -> exact F238");assert.equal(w.a.mission.index,0);
              await tap(395,523);await wait(w=>w.t?.generation>1&&w.t.boot?.phase==="logo","BACK to original logo");
              await wait(w=>w.t?.generation>1&&w.t.phase==="title"&&w.t.boot.phase==="title","logo -> title without repeated update");
              homeReturned=true;
            }else{
              await p.keyboard.press("j");assert.equal((await read()).a.continue.frame,92);
              w=await wait(w=>w.a.phase==="reselect"&&w.s.stage==="fighter"&&w.s.inputReady,"YES F124 -> same mission reselect");assert.equal(w.a.mission.score,0);assert.equal(w.a.mission.index,0);
              await tap(40,125);await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"reselect P1 assist");
              await p.evaluate(roll=>{const native=Math.random;Math.random=()=>{if(!Error().stack.includes("initSingle"))return native();Math.random=native;return roll;};},branch==="replay"?.1:.9);
              await tap(40,125);
              if(branch==="replay"){
                w=await wait(w=>w.a.phase==="intro","same stage fresh loading+intro");assert.equal(w.a.mission.p2.fighter,"naruto");
                w=await wait(w=>w.a.phase==="active","actual fresh replay opens");
                const fresh=await p.evaluate(()=>window.bvnLocalDuelEvidence.rows.at(-1));assert.equal(await p.evaluate(()=>window.bvnLocalDuelEvidence.musicStarted),true);assert.equal(fresh.round??fresh.origin?.round??1,1);homeReturned=true;
              }else{
                w=await wait(w=>["candidate-active","candidate-combat-boundary"].includes(w.a.phase),"whole pool sampled again on reselect");assert.equal(w.a.mission.p2.fighter,"sasuke");
                if(w.a.phase==="candidate-active"){await p.keyboard.down("w");w=await wait(w=>w.a.phase==="candidate-combat-boundary","reselected candidate original action boundary");await p.keyboard.up("w");}
              }
              assert.equal(w.a.mission.score,0);assert.equal(w.a.mission.index,0);assert.equal(w.a.series,null);
            }
            console.log(JSON.stringify({continueBranch:branch,after:w.a.phase,fighter:w.a.mission.p2.fighter,homeReturned}));
          }
        }else if(combat==="dash"){assert.equal((await row()).cpu.reason,"dash");assert.equal(w.a.phase,"combat-boundary");}
      }else assert.equal(w.a.phase,"round-open-boundary");
      if(!postResult)assert(w.notice.includes("尚未接入"));
    }
    if(!postResult)assert(w.s.transfer.rows.some(r=>r.phase==="awaiting-loading-build"));assert(!w.s.events.some(e=>e.type==="init-map"));
   }else if(!ninja){
    w=await wait(w=>["candidate-intro","loading-failed"].includes(w.a?.phase),"actual candidate resource loading");
    const l=w.s.loading,r=w.s.qualifiedLoading.receipts;
    if(["candidate","candidatebgm","candidatefoot","candidatedash"].includes(bad)){assert.equal(w.a.phase,"loading-failed");assert.equal(l.completed,bad==="candidatebgm"?5:1);assert.equal(w.a.loaded,null);}
    else{
      assert.equal(w.a.phase,"candidate-intro");assert.equal(l.completed,6);
      if(process.env.BVN_ARCADE_CANDIDATE_SHOT){
        for(let i=0;i<220;i++){const s=await p.evaluate(()=>window.bvnStockCandidateIntro);if(s?.seat===2&&s.cast[1].frame>= (mission.p2.fighter==="sasuke"?897:1025))break;await p.clock.runFor(60);}
        await p.screenshot({path:process.env.BVN_ARCADE_CANDIDATE_SHOT});
      }
      w=await wait(w=>["candidate-intro-boundary","candidate-active","candidate-combat-boundary"].includes(w.a.phase),"actual candidate completes its own authored intro");const s=await p.evaluate(()=>window.bvnStockCandidateIntro);
      assert.deepEqual(s.cast.map(a=>a.id),["ichigo",mission.p2.fighter]);assert(s.finished&&s.hud&&s.opening&&(combat==="high"?!s.playable:s.ground));
      assert.deepEqual(s.events.filter(e=>e.type==="intro-idle").map(e=>[e.id,e.sourceFrame,e.idleChildFrame]),[["ichigo",922,3],[mission.p2.fighter,mission.p2.fighter==="sakura"?1078:950,3]]);
      assert.deepEqual(s.events.filter(e=>e.type==="intro-sound").map(e=>[e.frame,e.samples]),mission.p2.fighter==="sakura"?[[871,49737],[1022,41472]]:[[871,49737]]);
      assert.equal(s.clock,seriesTrial||trial==="walk-time"||trial==="ground-u-ko"?30:60);assert.deepEqual(s.cast.map(a=>a.y),[570,570]);if(mission.p2.fighter==="sasuke")assert.equal(s.music,"sasuke");else if(musicDraw!=null)assert.equal(s.music,Number(musicDraw)>.7?"map":"sakura");
      console.log(JSON.stringify({id:s.id,events:s.events,music:s.music,hud:s.hud,playable:s.playable}));
      assert.deepEqual(r.slice(0,5).map(x=>x.id),["ichigo",mission.p2.fighter,"kon","sai","muyecun"]);
      assert.deepEqual(r[1].roles,["idle","walk","first-j","intro","faces"]);
      const name=mission.p2.fighter==="sasuke"?"sasuke.mp3":"naruto.mp3";
      assert.deepEqual(r[5].tracks.map(t=>[t.id,t.url,t.rate]),[["ichigo","assets/bgm/ichigo.mp3",1],[mission.p2.fighter,"assets/bgm/"+name,mission.p2.fighter==="sakura"?.7:1],["map","assets/bgm/village.mp3",1]]);
      assert.equal(w.a.mission.index,0);assert.equal(w.a.loaded.jobs,6);assert.equal(w.a.series,null);
      if(trial==="sakura-cpu-j2"){
        assert.equal(mission.p2.fighter,"sakura");assert(s.playable);
        const getGround=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await getGround(),frames=new Set(),freezes=new Set();
        await p.evaluate(()=>{window.sakuraJ2Paint=0;window.sakuraJ2Audio=[];const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"&&im?.width===70&&im.height===285)window.sakuraJ2Paint++;return draw.call(this,im,...args);};
          AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer?.length===8064&&this.buffer.sampleRate===44100)window.sakuraJ2Audio.push(this.buffer.length);return start.apply(this,args);};});
        let moving=true,g=initial;await p.keyboard.down("d");
        for(let i=0;i<550;i++){
          g=await getGround();frames.add(g.p2.frame);freezes.add(g.freeze);
          if(g.reason)throw Error("Sakura J2 boundary "+JSON.stringify(g));
          if(moving&&(Math.abs(g.p1.x-g.p2.x)<34||g.contacts.length)){await p.keyboard.up("d");moving=false;}
          if(g.contacts.length===2&&g.p2.pose==="idle"&&g.p1.pose==="idle")break;
          await p.clock.runFor(17);
        }
        if(moving)await p.keyboard.up("d");
        assert.equal(g.contacts.length,2,JSON.stringify(g));assert(g.contacts.every(h=>h.attacker==="p2"&&h.target==="p1"));
        assert([162,163].includes(g.contacts[0].frame));assert([186,187].includes(g.contacts[1].frame));
        assert.deepEqual(g.contacts.map(h=>h.hpAfter),[initial.p1.hp-30,initial.p1.hp-70]);
        assert.equal(g.p1.hp,initial.p1.hp-70);assert.equal(g.score,initial.score);
        assert.equal(g.p2.pose,"idle");assert.equal(g.p2.frame,1);assert(frames.has(182)||frames.has(183));assert(frames.has(186)||frames.has(187));assert(freezes.has(3));
        const media=await p.evaluate(()=>({draw:window.sakuraJ2Paint,audio:window.sakuraJ2Audio}));assert(media.draw>0);assert.deepEqual(media.audio,[8064,8064]);
        console.log(JSON.stringify({sakuraJ2:{hits:g.contacts,frames:[...frames],freeze:[...freezes],media,p1:g.p1,p2:g.p2,score:g.score}}));
      }else if(trial==="sakura-j1-trade"){
        assert.equal(mission.p2.fighter,"sakura");assert(s.playable);
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground(),rows=[],freeze=new Set(),frames=[new Set(),new Set()];
        await p.evaluate(()=>{window.tradeMedia={draw:[],audio:[]};const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"&&((im?.width===116&&im.height===605)||(im?.width===59&&im.height===184)))window.tradeMedia.draw.push([im.width,im.height]);return draw.call(this,im,...args);};
          AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer?.sampleRate===22050&&this.buffer.numberOfChannels===1&&[7423,16128].includes(this.buffer.length))window.tradeMedia.audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);return start.apply(this,args);};});
        let g=initial,moving=true,attacking=false,committed=false;await p.keyboard.down("d");
        try{
          for(let i=0;i<740;i++){
            g=await ground();if(rows.at(-1)?.tick!==g.tick)rows.push({tick:g.tick,p1:g.p1,p2:g.p2,score:g.score,freeze:g.freeze,decision:g.decisions.at(-1),reason:g.reason,contacts:g.contacts,effects:g.effects});
            freeze.add(g.freeze);frames[0].add(g.p1.frame);frames[1].add(g.p2.frame);
            if(g.reason)break;
            if(!committed&&g.decisions.at(-1)?.action==="attack"){if(moving){await p.keyboard.up("d");moving=false;}await p.keyboard.down("j");attacking=true;committed=true;}
            else if(attacking&&g.p1.pose==="attack"){await p.keyboard.up("j");attacking=false;}
            if(g.contacts.length>=2&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p1.hittable&&g.p2.hittable)break;
            await p.clock.runFor(8);
          }
        }finally{if(moving)await p.keyboard.up("d");if(attacking)await p.keyboard.up("j");}
        const media=await p.evaluate(()=>window.tradeMedia);
        console.log(JSON.stringify({sakuraJ1Trade:{rows,media,contacts:g.contacts,frames:frames.map(x=>[...x]),freezes:[...freeze],reason:g.reason,p1:g.p1,p2:g.p2,score:g.score}}));
        assert.equal(g.reason,null,JSON.stringify(g));assert(committed);assert.equal(g.contacts.length,2);
        const [a,b]=g.contacts;assert.equal(a.tick,b.tick);assert.deepEqual(g.contacts.map(h=>[h.sourceAction,h.attacker,h.target,h.hitType,h.hpAfter]),[["sakura-j1-trade","p1","p2",1,initial.p2.hp-40],["sakura-j1-trade","p2","p1",2,initial.p1.hp-30]]);
        assert([131,132].includes(a.frame)&&[162,163].includes(b.frame));const at=rows.find(r=>r.contacts.length===2);
        assert.equal(at.freeze,3);assert.equal(at.p1.frame,777);assert.equal(at.p2.frame,932);assert.deepEqual([at.p1.hitGap,at.p2.hitGap],[4,4]);
        assert(Math.abs(at.p1.qi-initial.p1.qi-9.2)<1e-8);assert(Math.abs(at.p2.qi-initial.p2.qi-8.3)<1e-8);
        assert.equal(g.score,initial.score+32);assert.equal(g.p1.pose,"idle");assert.equal(g.p2.pose,"idle");assert(g.p1.hittable&&g.p2.hittable);assert.equal(g.p1.hp,initial.p1.hp-30);assert.equal(g.p2.hp,initial.p2.hp-40);
        assert(frames[0].has(777)&&frames[1].has(932));assert(rows.some(r=>r.effects[0]?.source===519&&r.effects[1]?.source===662));
        assert.deepEqual(media.audio,[[7423,22050,1],[16128,22050,1]]);assert(media.draw.some(x=>x[0]===116)&&media.draw.some(x=>x[0]===59));
      }else if(trial==="sakura-cpu-skill2"){
        assert.equal(mission.p2.fighter,"sakura");assert(s.playable);
        const getGround=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await getGround(),frames=new Set(),freezes=new Set(),rows=[];
        await p.evaluate(()=>{window.sakuraSkill2Paint=0;window.sakuraSkill2Audio=[];const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"&&im?.width===161&&im.height===1471)window.sakuraSkill2Paint++;return draw.call(this,im,...args);};
          AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&[8064,18432,8261].includes(this.buffer?.length))window.sakuraSkill2Audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);return start.apply(this,args);};});
        let moving=true,g=initial;await p.keyboard.down("d");
        for(let i=0;i<420;i++){
          g=await getGround();frames.add(g.p2.frame);freezes.add(g.freeze);
          if(rows.at(-1)?.tick!==g.tick)rows.push({tick:g.tick,p1:g.p1,p2:g.p2,reason:g.reason,decision:g.decisions.at(-1),contacts:g.contacts,freeze:g.freeze,body:g.sakuraSkill2Body,heavy:g.sakuraSkill2Heavy,shadow:g.sakuraShadows.length});
          if(g.reason)break;
          if(moving&&(Math.abs(g.p1.x-g.p2.x)<50||g.p2.frame>=309)){await p.keyboard.up("d");moving=false;}
          if(frames.has(329)&&g.p2.pose==="idle"&&g.p1.pose==="idle")break;
          await p.clock.runFor(17);
        }
        if(moving)await p.keyboard.up("d");
        const media=await p.evaluate(()=>({draw:window.sakuraSkill2Paint,audio:window.sakuraSkill2Audio}));
        console.log(JSON.stringify({sakuraSkill2:{hits:g.contacts,frames:[...frames],freeze:[...freezes],media,p1:g.p1,p2:g.p2,score:g.score,reason:g.reason,rows}}));
        assert.equal(g.reason,null,JSON.stringify(g));assert(frames.has(309)&&frames.has(329)&&frames.has(63)&&frames.has(68)&&g.p2.pose==="idle");assert(g.contacts.length>0);
        assert(g.contacts.every(h=>h.sourceAction==="sakura-skill2"&&h.target==="p1"));assert.equal(g.score,initial.score);
        assert.equal(new Set(g.contacts.map(h=>h.window)).size,g.contacts.length);
        assert.equal(g.p1.hp,initial.p1.hp-g.contacts.reduce((sum,h)=>sum+(h.hitType===3?60:30),0));assert(media.draw>0);assert.deepEqual(media.audio,[[8064,44100,1],[8064,44100,1],[18432,44100,2],[8261,22050,1],[8064,11025,1]]);
        assert.deepEqual(g.contacts.map(h=>[h.window,h.hitType,h.hpAfter]),[[315,2,970],[323,2,940],[329,3,880]]);
        assert.deepEqual(rows.filter(r=>g.contacts.some(h=>h.tick===r.tick)).map(r=>[r.p1.vecY,r.freeze]),[[-7,3],[-4,3],[-8,24]]);
        assert(rows.filter(r=>r.p2.frame>=329&&r.p2.frame<=335).every(r=>r.body===false));assert(rows.some(r=>r.p2.frame===336&&r.body===true));assert(rows.some(r=>r.shadow>0));assert(rows.some(r=>r.heavy.cues.includes(9)));
        const activeDraws=rows.map(r=>r.decision).filter(d=>d?.sourceFrame>=336&&d.sourceFrame<347);assert(activeDraws.length&&activeDraws.every(d=>d.drawKeys.includes("skillAIR")&&!d.drawKeys.includes("attack")));
        const fallDraws=rows.map(r=>r.decision).filter(d=>d?.sourceFrame===63);assert(fallDraws.length&&fallDraws.every(d=>d.drawKeys.includes("skillAIR")));assert(fallDraws.some(d=>d.drawKeys.includes("attack")));

      }else if(trial==="sakura-cpu-guard"){
        assert.equal(mission.p2.fighter,"sakura");
        const {verifyArcadeEnemyGuard}=await import("./helpers/arcade-enemy-guard.mjs");await verifyArcadeEnemyGuard(p,"bvnStockCandidateIntro");
        w=await wait(w=>w.a.phase==="candidate-combat-boundary","ordinary independent W boundary after actual guard recovery");
      }else if(trial==="guard-break"){
        const {verifyArcadeGuardBreak}=await import("./helpers/arcade-guard-break.mjs");await verifyArcadeGuardBreak(p,"bvnStockCandidateIntro");
        w=await wait(w=>w.a.phase==="candidate-combat-boundary","later village unsupported W boundary");
      }else if(trial==="guard"||trial==="guard-catch-far"){
        const {verifyArcadeGuard}=await import("./helpers/arcade-guard.mjs");await verifyArcadeGuard(p,"bvnStockCandidateIntro");
        w=await wait(w=>w.a.phase==="candidate-combat-boundary","later village unsupported W boundary");
      }else if(trial==="walk-u"){
        const {verifyArcadeWalkU}=await import("./helpers/arcade-walk-u.mjs");
        await verifyArcadeWalkU(p,"bvnStockCandidateIntro");
        w=await wait(w=>w.a.phase==="candidate-combat-boundary","actual village catch2 boundary");
      }else if(trial==="j-u"){
        const {verifyArcadeJToU}=await import("./helpers/arcade-j-u.mjs");
        await verifyArcadeJToU(p,"bvnStockCandidateIntro");
        w=await wait(w=>w.a.phase==="candidate-combat-boundary","later village unsupported W boundary");
      }else if(trial==="ground-u-ko"){
        const {verifyArcadeGetsugaFatal}=await import("./helpers/arcade-getsuga-fatal.mjs");
        await verifyArcadeGetsugaFatal(p);
        w=await wait(w=>w.a.phase==="winner","native Getsuga two-round winner");
        assert.deepEqual(w.a.series,{winner:1,completedRound:2,cause:"ko",p1Wins:2,p2Wins:0});
        assert.equal(w.a.mission.score,32832);homeReturned=true;
      }else if(trial==="ground-u"){
        const {verifyArcadeGroundU}=await import("./helpers/arcade-ground-u.mjs");
        await verifyArcadeGroundU(p,"bvnStockCandidateIntro");
        w=await wait(w=>w.a.phase==="candidate-combat-boundary","later village unsupported W boundary");
      }else if(trial==="ichigo-down-j"){
        const {verifyArcadeIchigoDownJ}=await import("./helpers/arcade-ichigo-down-j.mjs");await verifyArcadeIchigoDownJ(p,"bvnStockCandidateIntro");
      }else if(trial==="ichigo-up-j"){
        const {verifyArcadeIchigoUpJ}=await import("./helpers/arcade-ichigo-up-j.mjs");await verifyArcadeIchigoUpJ(p,"bvnStockCandidateIntro");
      }else if(trial==="ichigo-j3"){
        const {verifyArcadeIchigoJ3}=await import("./helpers/arcade-ichigo-j3.mjs");await verifyArcadeIchigoJ3(p,"bvnStockCandidateIntro");
      }else if(trial==="j-chain"){
        const {verifyArcadeJChain}=await import("./helpers/arcade-j-chain.mjs");
        await verifyArcadeJChain(p,"bvnStockCandidateIntro");
        w=await wait(w=>w.a.phase==="candidate-combat-boundary","actual village J3 boundary");
      }else if(trial==="cpu-jump"){
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground();let g=initial;
        const frames=new Set(); let launched=false,landed=false,selected=false;
        for(let i=0;i<250;i++){g=await ground();assert.equal(g.reason,null,JSON.stringify({p1:g.p1,p2:g.p2,reason:g.reason}));
          frames.add(g.p2.frame);selected ||= g.decisions.some(d=>d.action==="jump");
          launched ||= g.jumpEvents?.some(e=>e.seat===2&&e.event==="launch");
          landed ||= g.jumpEvents?.some(e=>e.seat===2&&e.event==="land");
          if(launched&&landed&&g.p2.pose==="idle")break;await p.clock.runFor(34);
        }
        assert(selected&&launched&&landed&&g.p2.pose==="idle");assert.equal(g.p2.hp,initial.p2.hp);assert.equal(g.score,initial.score);
        console.log(JSON.stringify({cpuJump:g.id,frames:[...frames],events:g.jumpEvents,actor:g.p2,decisions:g.decisions,fx:g.jumpFx}));
      }else if(trial==="player-neutral-i"){
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground();let g=initial;const bulletSlots=new Set();
        const until=async(cond,label)=>{for(let i=0;i<400;i++){g=await ground();for(const d of g.decisions)if(d.drawKeys?.includes("bulletDefense"))bulletSlots.add(d.wall);if(cond(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2}));await p.clock.runFor(17);}assert.fail(label+JSON.stringify(g));};
        await p.keyboard.down("i");await p.clock.runFor(68);await p.keyboard.up("i");g=await ground();assert.equal(g.p1.qi,0);assert(!g.reason);
        const warm=[];for(let n=0;n<17;n++){
          await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"real warm idle");
          if(g.p1.qi>=100)break;
          if(g.p2.x-g.p1.x>=40){await p.keyboard.down("d");await until(g=>g.p2.x-g.p1.x<40,"real warm approach");await p.keyboard.up("d");}
          const count=g.contacts.length;await p.keyboard.down("j");const h=await until(g=>g.contacts.length>count,"real warm ordinary J");await p.keyboard.up("j");warm.push(h.contacts.at(-1));
        }
        await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"real charged neutral");assert(g.p1.qi>=100);
        await p.keyboard.down("a");await p.keyboard.down("l");await until(g=>g.p1.pose==="dash","real retreat before I");await p.keyboard.up("l");await p.keyboard.up("a");await until(g=>g.p1.pose==="idle","retreat restores neutral");
        await p.keyboard.down("d");await p.clock.runFor(51);await p.keyboard.up("d");await until(g=>g.p1.pose==="idle"&&g.p1.facing===1,"real facing target");
        await p.evaluate(()=>{window.arcBishaProof={sound:[],atlas:0,face:0};const oldAudio=AudioBufferSourceNode.prototype.start,oldDraw=CanvasRenderingContext2D.prototype.drawImage;
          AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b?.numberOfChannels===1&&([12647,12750,11291,22219,21629].includes(b.length)&&b.sampleRate===22050||b.length===13248&&b.sampleRate===11025))window.arcBishaProof.sound.push([b.sampleRate,b.length]);return oldAudio.apply(this,args);};
          CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){if(im?.width===304&&im.height===4303)window.arcBishaProof.atlas++;if(im?.width===169&&im.height===120)window.arcBishaProof.face++;}return oldDraw.call(this,im,...args);};});
        const before=g;await p.keyboard.down("i");await p.clock.runFor(100);await p.keyboard.up("i");g=await ground();
        assert(g.p1.frame>=486&&g.p1.frame<600,JSON.stringify({expected:"real neutral I entry",before:before.p1,after:g.p1,reason:g.reason,warm:warm.length}));
        assert(Math.abs(g.p1.qi-(before.p1.qi-100))<1e-7);
        const entry=g.p1,blackout=await until(g=>g.p1.casterOnly&&g.ichigoBisha?.face,"real F488 cut-in");
        const held=await until(g=>g.p1.frame>=500&&g.p1.casterOnly,"caster-only original frozen world");
        assert.deepEqual([held.p2.x,held.p2.y,held.p2.frame,held.time,held.p2.energy,held.p2.fzqi],[blackout.p2.x,blackout.p2.y,blackout.p2.frame,blackout.time,blackout.p2.energy,blackout.p2.fzqi]);
        assert(held.p1.energyCooldown<blackout.p1.energyCooldown,JSON.stringify({blackout:blackout.p1,held:held.p1}));
        assert(held.ichigoBisha.face[1]-blackout.ichigoBisha.face[1]>held.p1.frame-blackout.p1.frame,"face has independent external stage clock");
        await until(g=>g.p1.frame>=516&&!g.p1.casterOnly,"original F516 restores world");
        const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable&&g.ichigoBisha.shots.length===0,"original I action/projectiles conclude");
        const fired=done.ichigoBisha.events.filter(e=>e.type==="bisha-shot");assert.deepEqual(fired.map(e=>e.frame),[519,530,551]);
        const hits=done.contacts.filter(h=>h.sourceAction==="ichigo-ground-bisha");
        assert.deepEqual(hits.map(h=>h.issuedAt),[519,530,551],"all three original real hits");assert(bulletSlots.size>0,"original AI actually sampled detached bulletDefense");
        const damage=hits.reduce((n,h)=>n+(h.issuedAt===551?240:80),0),points=hits.reduce((n,h)=>n+(h.issuedAt===551?544:128),0);
        assert.equal(done.p2.hp,before.p2.hp-damage);assert.equal(done.score-before.score,points);
        const media=await p.evaluate(()=>window.arcBishaProof);assert(media.atlas>0&&media.face>0);
        assert.deepEqual(media.sound,[[11025,13248],[22050,12647],[22050,12750],[22050,11291],[22050,12750],[22050,11291],[22050,22219],[22050,21629]]);
        console.log(JSON.stringify({neutralI:{warm:warm.length,qiBefore:before.p1.qi,entry,blackout:blackout.p1,held:held.p1,fired,hits,done:[done.p1,done.p2],damage,scoreDelta:points,bulletDraws:[...bulletSlots],faceClock:[blackout.ichigoBisha.face,held.ichigoBisha.face],media}}));
      }else if(trial==="player-kon"){
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground();let g=initial;
        await p.evaluate(()=>{window.arcKonProof={sound:[],actor:0,portal:0,flash:0,buff:0};const oldAudio=AudioBufferSourceNode.prototype.start,oldDraw=CanvasRenderingContext2D.prototype.drawImage;
          AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b?.numberOfChannels===1&&([17952,35210,16128].includes(b.length)&&b.sampleRate===22050||[13248,4130].includes(b.length)&&b.sampleRate===11025))window.arcKonProof.sound.push([b.sampleRate,b.length]);return oldAudio.apply(this,args);};
          CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){const w=im?.width,h=im?.height;if(w===187&&h===1989)window.arcKonProof.actor++;if(w===435&&h===268)window.arcKonProof.portal++;if(w===738&&h===424)window.arcKonProof.flash++;if(w===136&&h===42||w===420&&h===298)window.arcKonProof.buff++;}return oldDraw.call(this,im,...args);};});
        const until=async(cond,label)=>{for(let i=0;i<1500;i++){g=await ground();if(cond(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2}));await p.clock.runFor(17);}assert.fail(label+JSON.stringify(g));};
        await p.keyboard.down("d");await until(g=>g.p2.x-g.p1.x<48,"real approach before O");await p.keyboard.up("d");
        await p.keyboard.down("o");const born=await until(g=>g.kon?.kon?.active,"actual Kon summon");await p.keyboard.up("o");assert(born.p1.fzqi<1);
        const blackout=await until(g=>g.kon?.kon?.cinematic,"original F15 cinematic");
        const frozen=await until(g=>g.kon.kon.frame>=23&&g.kon.kon.cinematic,"original independent effect clock");
        assert.deepEqual([frozen.p1.frame,frozen.p1.x,frozen.p1.fzqi,frozen.p2.x,frozen.time],[blackout.p1.frame,blackout.p1.x,blackout.p1.fzqi,blackout.p2.x,blackout.time]);
        const resume=await until(g=>!g.kon?.kon?.cinematic&&g.kon?.kon?.frame>=30,"original F30 restores");
        assert.equal(resume.p1.hp,blackout.p1.hp);
        await p.keyboard.down("o");await p.clock.runFor(68);await p.keyboard.up("o");g=await ground();
        assert.equal(g.reason,null);assert.equal(g.kon.events.filter(e=>e.type==="kon-summon").length,1);assert(g.p1.fzqi<100);
        const contact=await until(g=>g.contacts.some(h=>h.attacker==="kon"),"real Kon hit");
        assert.equal(contact.contacts.find(h=>h.attacker==="kon").hitType,2);assert.equal(contact.p2.hp,initial.p2.hp-10);
        const buff=await until(g=>g.kon?.buff?.attackRate===1.3,"source F69 grants owner buff");
        const ended=await until(g=>g.kon?.kon?.frame===101&&!g.kon.kon.active,"source F101 retire");
        assert.equal(buff.p1.attackRate,1.3);assert.equal(buff.kon.buff.remaining,300);
        const strike=async(label,damage)=>{await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"ready "+label);
          if(g.p2.x-g.p1.x>=46){await p.keyboard.down("d");await until(g=>g.p2.x-g.p1.x<46,"actual approach "+label);await p.keyboard.up("d");}
          const hp=g.p2.hp,score=g.score,count=g.contacts.length;await p.keyboard.down("j");const h=await until(g=>g.contacts.length>count,"real "+label+" J");await p.keyboard.up("j");
          assert.equal(h.p2.hp,hp-damage);assert.equal(h.score-score,32);return h.contacts.at(-1);};
        const boosted=await strike("buffed",52);assert.equal(boosted.ownerAttackRate,1.3);
        const expired=await until(g=>g.kon.buff.finished&&g.p1.attackRate===1,"300 owner render expiry");
        const plain=await strike("unbuffed",40);
        const media=await p.evaluate(()=>window.arcKonProof);assert(media.actor>0&&media.portal>0&&media.flash>0&&media.buff>0);
        for(const q of [[22050,17952],[11025,13248],[11025,4130],[22050,35210],[22050,16128]])assert(media.sound.some(a=>a[0]===q[0]&&a[1]===q[1]),JSON.stringify(media));
        console.log(JSON.stringify({konO:{born:born.p1,blackout:blackout.kon,resume:resume.kon,contact:contact.contacts,buff:buff.kon.buff,ended:ended.kon,boosted,expired:expired.kon.buff,plain,media}}));
      }else if(trial==="player-air-j-hit"){
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground(),frames=new Set();let g=initial;
        let maxY=initial.p2.y;
        await p.evaluate(()=>{window.arcAirJProof={sound:[],air:0,hurt:0};const oldAudio=AudioBufferSourceNode.prototype.start,oldDraw=CanvasRenderingContext2D.prototype.drawImage;
          AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b?.numberOfChannels===1&&(b.sampleRate===44100&&b.length===2778||b.sampleRate===22050&&b.length===7423))window.arcAirJProof.sound.push([b.sampleRate,b.length]);return oldAudio.apply(this,args);};
          CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){if(im?.width===137&&im.height===787)window.arcAirJProof.air++;if(im?.width===122&&im.height===3249)window.arcAirJProof.hurt++;}return oldDraw.call(this,im,...args);};});
        const until=async (cond,label)=>{for(let i=0;i<300;i++){g=await ground();frames.add(g.p2.frame);maxY=Math.max(maxY,g.p2.y);if(cond(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2}));await p.clock.runFor(17);}assert.fail(label+JSON.stringify(g));};
        await p.keyboard.down("d");await until(g=>g.p2.x-g.p1.x<48,"real approach");await p.keyboard.up("d");
        await p.keyboard.down("k");await until(g=>g.p1.inAir&&g.p1.y<initial.p1.y-18,"real low air");await p.keyboard.up("k");
        await p.keyboard.down("j");const hit=await until(g=>g.contacts.length===1,"real Air J Type1 hits ordinary target");await p.keyboard.up("j");
        assert.equal(hit.contacts[0].hitType,1);assert.equal(hit.p2.hp,initial.p2.hp-30);assert.equal(hit.freeze,3);assert.deepEqual([hit.p2.frame,hit.p2.vecY,hit.p2.hurtHold,hit.p2.hitGap],[932,6,14,4]);assert(Math.abs(hit.p1.qi-5.1)<1e-9&&Math.abs(hit.p2.qi-2.4)<1e-9);
        const done=await until(g=>g.p1.pose==="idle"&&g.p2.pose==="idle"&&g.p2.hittable,"true both recover after Air-J");
        assert.equal(done.p2.hp,initial.p2.hp-30);assert.equal(done.score,initial.score+24);assert(frames.has(932)&&frames.has(939)&&maxY>570&&maxY<=573.001);
        const media=await p.evaluate(()=>window.arcAirJProof);assert.deepEqual(media.sound,[[44100,2778],[22050,7423]]);assert(media.air>0&&media.hurt>0);
        console.log(JSON.stringify({airJHit:hit.contacts[0],target:hit.p2,frames:[...frames],maxY,done:done.p2,score:done.score,media}));
      }else if(trial==="player-air-u"){
        await (await import("./helpers/arcade-ichigo-air-u-live.mjs")).verifyArcadeIchigoAirU({p,mission});
      }else if(trial==="player-air-l"){
        await (await import("./helpers/arcade-ichigo-air-dash-live.mjs")).verifyArcadeIchigoAirDash({p,mission});
      }else if(trial==="player-air-j"){
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground(),frames=new Set();let g=initial;
        const until=async (cond,label)=>{for(let i=0;i<300;i++){g=await ground();frames.add(g.p1.frame);if(cond(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2}));await p.clock.runFor(17);}assert.fail(label+JSON.stringify(g));};
        await p.keyboard.down("a");await p.keyboard.down("k");
        await until(g=>g.p1.inAir&&g.p1.y<initial.p1.y-30,"real jump before Air J");await p.keyboard.up("k");await p.keyboard.up("a");
        await p.keyboard.down("j");const attack=await until(g=>g.p1.frame>=87&&g.p1.frame<=98,"real Air J F87");
        await p.keyboard.up("j");await until(g=>g.p1.frame===91||g.p1.frame===92,"real source hit window");
        const done=await until(g=>g.p1.pose==="idle","real fall and landing");
        assert(frames.has(89)&&frames.has(91));assert.equal(done.p2.hp,initial.p2.hp);assert.equal(done.score,initial.score);
        await p.keyboard.down("j");await until(g=>g.p1.frame>=127&&g.p1.frame<=138,"real ground J after Air J");await p.keyboard.up("j");
        console.log(JSON.stringify({playerAirJ:{attack:attack.p1,done:done.p1,frames:[...frames],ground:g.p1}}));
      }else if(trial==="player-floor-dash-energy"){
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground(),after=[];let g=initial;
        const until=async (cond,label)=>{for(let i=0;i<450;i++){g=await ground();if(cond(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2}));await p.clock.runFor(17);}assert.fail(label+JSON.stringify(g));};
        const nLaunch=g=>g.playerDash?.events?.filter(e=>e.type==="dash-launch").length??0;
        for(let i=0;i<6;i++){
          const dir=i%2?"d":"a";await p.keyboard.down(dir);await p.keyboard.down("l");
          const launch=await until(g=>nLaunch(g)===i+1,"physical distinct L "+(i+1));
          after.push([launch.p1.energy,launch.playerDash.overloaded]);assert.deepEqual(after.at(-1),[Math.max(0,80-i*20),i===5]);
          await p.keyboard.up("l");await p.keyboard.up(dir);
          await until(g=>g.p1.frame===1&&g.p1.pose==="idle","real F49 return");
        }
        const idle=g;assert.equal(idle.p1.energy,0);assert(idle.playerDash.overloaded);
        await p.keyboard.down("l");await p.clock.runFor(68);g=await ground();
        assert.equal(nLaunch(g),6);assert.equal(g.reason,null);assert.equal(g.p1.frame,1);await p.keyboard.up("l");
        const first=await until(g=>g.p1.energy>0,"real energy recovery");assert.equal(first.p1.energy,.6);assert.equal(first.playerDash.energyCooldown,0);
        const clear=await until(g=>!g.playerDash.overloaded,"overload clears above 30");assert(clear.p1.energy>30&&clear.p1.energy<=30.600001);
        assert.equal(clear.p1.hp,initial.p1.hp);assert.equal(clear.score,initial.score);console.log(JSON.stringify({floorDashEnergy:after,denied:true,first:first.p1.energy,cleared:clear.p1.energy,launches:nLaunch(clear)}));
      }else if(trial==="player-floor-dash"){
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await ground(),frames=new Set();let g=initial;
        await p.evaluate(()=>{window.arcFloorDashProof={audio:0,actor:0,dust:0,shadow:0};const oldAudio=AudioBufferSourceNode.prototype.start,oldDraw=CanvasRenderingContext2D.prototype.drawImage;
          AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b?.numberOfChannels===1&&b.sampleRate===22050&&b.length===17952)window.arcFloorDashProof.audio++;return oldAudio.apply(this,args);};
          CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){if(im?.width===76&&im.height===193){if(this.globalAlpha<1)window.arcFloorDashProof.shadow++;else window.arcFloorDashProof.actor++;}if(im?.width===110&&im.height===538)window.arcFloorDashProof.dust++;}return oldDraw.call(this,im,...args);};});
        const until=async (cond,label)=>{for(let i=0;i<250;i++){g=await ground();frames.add(g.p1.frame);if(cond(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2}));await p.clock.runFor(17);}assert.fail(label+JSON.stringify(g));};
        await p.keyboard.down("a");await p.keyboard.down("l");
        const launch=await until(g=>g.playerDash?.events?.some(e=>e.type==="dash-launch"),"real original L launch");
        await p.keyboard.up("a");await p.keyboard.up("l");
        assert.equal(launch.p1.energy,80);assert.equal(launch.p1.facing,-1);assert.equal(launch.p1.hittable,false);assert.equal(launch.p1.vecX,-15);assert.equal(launch.p1.energyCooldown,23);
        const brake=await until(g=>g.p1.frame===46,"real F46 brake");assert(brake.p1.hittable);assert.equal(brake.p1.dampingX,7.5);assert.equal(brake.p1.energyCooldown,12);
        const idle=await until(g=>g.p1.pose==="idle"&&g.p1.frame===1,"real F49 returns F1");
        assert(idle.p1.x<initial.p1.x);assert.equal(idle.p1.hp,initial.p1.hp);assert.equal(idle.score,initial.score);
        await p.keyboard.down("j");await until(g=>g.p1.frame>=127&&g.p1.frame<=138,"real J after L");await p.keyboard.up("j");
        const media=await p.evaluate(()=>window.arcFloorDashProof);assert.equal(media.audio,1);assert(media.actor>0&&media.dust>0&&media.shadow>0);
        console.log(JSON.stringify({playerFloorDash:{launch:launch.p1,brake:brake.p1,idle:idle.p1,states:[...frames],proof:g.playerDash,media,attack:g.p1}}));
      }else if(trial==="player-jump"){
        const getGround=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground),initial=await getGround();
        assert(s.playable); const logs=[]; let g=initial;
        await p.evaluate(()=>{window.arcJumpProof={sound:[],draw:[]};const oldAudio=AudioBufferSourceNode.prototype.start,oldPaint=CanvasRenderingContext2D.prototype.drawImage;
          AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b?.numberOfChannels===1&&(b.sampleRate===11025&&b.length===8064||b.sampleRate===22050&&b.length===3990))window.arcJumpProof.sound.push([b.sampleRate,b.length]);return oldAudio.apply(this,args);};
          CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"&&(im?.width===342&&im.height===22||im?.width===333&&im.height===17))window.arcJumpProof.draw.push([im.width,im.height]);return oldPaint.call(this,im,...args);};});
        const until=async (condition,label)=>{for(let i=0;i<250;i++){g=await getGround();if(condition(g))return g;assert(!g.reason,JSON.stringify({label,reason:g.reason,p1:g.p1,p2:g.p2}));await p.clock.runFor(34);}assert.fail(label+JSON.stringify(g));};
        await p.keyboard.down("a");await p.keyboard.down("k");
        await until(g=>g.jumpEvents?.some(e=>e.seat===1&&e.event==="launch"),"real first K launch");
        logs.push(g.p1);await p.keyboard.up("k");
        await until(g=>g.p1.y<initial.p1.y-40,"real rise");
        await p.keyboard.up("a");await p.keyboard.down("k");
        await until(g=>g.jumpEvents?.some(e=>e.seat===1&&e.event==="air-launch"),"real second K launch");
        logs.push(g.p1);await p.keyboard.up("k");
        await until(g=>g.p1.pose==="idle"&&g.p1.y<initial.p1.y,"real signed platform landing");
        const platformY=g.p1.y;logs.push(g.p1);await p.keyboard.down("s");await p.keyboard.down("k");
        await until(g=>g.jumpEvents?.some(e=>e.seat===1&&e.event==="drop"),"real S+K drop");await p.keyboard.up("s");await p.keyboard.up("k");
        await until(g=>g.p1.pose==="idle"&&g.p1.y>platformY,"real lower landing");
        assert.equal(g.p1.y,initial.p1.y);assert(g.p1.x<initial.p1.x);assert.equal(g.p1.hp,initial.p1.hp);assert.equal(g.score,initial.score);logs.push(g.p1);
        await p.keyboard.down("j");await until(g=>g.p1.frame>=127&&g.p1.frame<=138,"real ground J after landing");await p.keyboard.up("j");
        const proof=await p.evaluate(()=>window.arcJumpProof);
        assert.deepEqual(proof.sound,[[11025,8064],[11025,8064],[22050,3990],[22050,3990]]);
        assert(proof.draw.some(([w,h])=>w===342&&h===22)&&proof.draw.some(([w,h])=>w===333&&h===17));
        console.log(JSON.stringify({playerJump:logs,events:g.jumpEvents,fx:g.jumpFx,attack:g.p1,contacts:g.contacts,score:g.score,proof:{sound:proof.sound,draw:proof.draw.length}}));
      }else if(trial==="walk-time"){
        const {verifyCandidateWalkingTimeout}=await import("./helpers/arcade-walking-timeout.mjs");
        await verifyCandidateWalkingTimeout(p,"bvnStockCandidateIntro");
      }else if(trial==="direction-j"){
        const {verifyCandidateDirectionalJ}=await import("./helpers/arcade-directional-j.mjs");
        await verifyCandidateDirectionalJ(p,"bvnStockCandidateIntro");
        w=await wait(w=>w.a.phase==="candidate-combat-boundary","actual village grab boundary");
      }else if(trial&&trial!=="dash"&&trial!=="natural-dash"){assert(s.playable,"Level 1 test must actually enter the live ground fight");
        const ground=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground);
        await p.keyboard.down("Numpad1");if(trial==="player")await p.keyboard.down("d");
        for(let i=0;i<260;i++){const g=await ground();if(g.reason)throw Error("early before approach "+JSON.stringify(g));
          if(Math.abs(g.p1.x-g.p2.x)<(trial==="player"?38:58))break;await p.clock.runFor(34);}
        if(trial==="player")await p.keyboard.up("d");
        let held=false;
        for(let i=0;i<650;i++){const g=await ground();if(g.reason)throw Error("early before exchange "+JSON.stringify(g));
          if(g.contacts.length>=2&&g.p1.pose!=="hurt"&&g.p2.pose!=="hurt")break;
          if(trial==="player"){
           const press=g.p1.pose==="idle"&&g.p2.pose==="idle"&&Math.abs(g.p1.x-g.p2.x)<46;
           if(press&&!held){await p.keyboard.down("j");held=true;}else if(!press&&held){await p.keyboard.up("j");held=false;}
          }
          await p.clock.runFor(34);
        }
        if(held)await p.keyboard.up("j");await p.keyboard.up("Numpad1");const g=await ground();
        assert(g.contacts.length>=2&&g.steps.length&&g.time<60);const side=trial==="player"?"p1":"p2";assert(g.contacts.every(h=>h.attacker===side));
        assert.equal(g[trial==="player"?"p2":"p1"].hp,1000-g.contacts.length*(trial==="player"?40:mission.p2.fighter==="sakura"?30:20));
        assert.equal(g.score,trial==="player"?g.contacts.length*32:0);console.log(JSON.stringify({trial,enemy:g.id,hits:g.contacts,steps:g.steps,time:g.time,score:g.score}));
      }
      if(trial==="dash"||trial==="natural-dash"){
       let capture=false,dust=false,stopped=false,energy=null,launch=null,brake=null;const poses=new Set(),gs=()=>p.evaluate(()=>window.bvnStockCandidateIntro.ground);
       for(let i=0;i<200;i++){const g=await gs();if(g.reason)break;
        const v=g.p2,d=g.dash;if(d.launches){if(d.shadows.length)capture=true;if(d.dust.length)dust=true;}
        for(const x of d.events){if(x.type==="dash-launch")launch=x;if(x.type==="dash-stop")brake=x;if(x.type==="dash-idle")stopped=true;}
        if(v.pose==="dash"){poses.add(v.frame);if(energy===null)energy=v.energy;
         if(launch&&!brake)assert.equal(v.hittable,false);if(brake)assert.equal(v.hittable,true);}
        if(stopped)break;await p.clock.runFor(16);
       }
       const g=await gs();console.log(JSON.stringify({dashTrial:trial,opponent:mission.p2.fighter,observed:[...poses],launch,brake,stopped,capture,dust,energy,reason:g.reason}));
       if(trial==="dash"||launch){const sak=g.id==="sakura";assert.deepEqual([launch.frame,brake.frame,stopped,capture,dust,energy],[sak?29:33,sak?40:44,true,true,true,80]);assert.equal(launch.facing,-1);assert(Math.abs((launch.x-brake.x)-(sak?198:202.4))<.001);assert.equal(g.id,mission.p2.fighter);}
       if(trial==="dash"){let held=false;for(let i=0;i<175;i++){
        const v=await gs();if(v.contacts.some(h=>h.attacker==="p1"))break;assert(!v.reason,v.reason);
        const press=v.p1.pose==="idle"&&v.p2.pose==="idle"&&Math.abs(v.p1.x-v.p2.x)<46;
        if(press&&!held){await p.keyboard.down("j");held=true;}else if(!press&&held){await p.keyboard.up("j");held=false;}
        await p.clock.runFor(34);
       }if(held)await p.keyboard.up("j");const h=(await gs()).contacts.find(c=>c.attacker==="p1");assert(h&&h.hpAfter===960,"live neutral after source dash idle");console.log(JSON.stringify({postDashHit:h.frame,enemy:mission.p2.fighter,hp:h.hpAfter}));}
      }
      if(seriesTrial){
        assert(s.playable);let hold=false,dir=false,round=0;const phases=new Set(),rounds=new Set(),wallHits=new Map();
        for(let i=0;i<8500;i++){
          const a=(await read()).a;if(a.phase==="candidate-combat-boundary")throw Error("unexpected live boundary "+JSON.stringify(await p.evaluate(()=>window.bvnStockCandidateIntro.ground)));
          if(["winner","continue","winner-unavailable","continue-unavailable"].includes(a.phase))break;
          if(a.phase!=="candidate-active"){await p.clock.runFor(160);await sleep(3);continue;}
          const g=await p.evaluate(()=>window.bvnStockCandidateIntro.ground);
          if(!g)throw Error("missing live ground");for(const h of g.contacts)if(h.wall)wallHits.set(h.tick,h);rounds.add(g.round);phases.add(g.settle.phase+":"+g.phase);
          if(seriesTrial==="player"&&g.phase==="battle"&&!g.settle.nextRound?.starting){
            const dx=Math.abs(g.p1.x-g.p2.x),walk=g.p1.pose!=="attack"&&dx>=47;
            if(walk&&!dir){await p.keyboard.down("d");dir=true;}else if(!walk&&dir){await p.keyboard.up("d");dir=false;}
            const press=!walk&&g.p1.pose==="idle"&&g.p2.pose==="idle"&&dx<47;
            if(press&&!hold){await p.keyboard.down("j");hold=true;}else if(!press&&hold){await p.keyboard.up("j");hold=false;}
          }else{if(hold){await p.keyboard.up("j");hold=false;}if(dir){await p.keyboard.up("d");dir=false;}}
          await p.clock.runFor(g.phase==="battle"&&seriesTrial==="player"?34:200);
        }
        w=await read();const won=seriesTrial==="player";assert.equal(w.a.phase,won?(bad==="winner"?"winner-unavailable":"winner"):(bad==="continue"?"continue-unavailable":"continue"),JSON.stringify(w.a));assert.deepEqual([w.a.series.winner,w.a.series[won?"p1Wins":"p2Wins"]],[won?1:2,2]);assert.equal(w.a.series.cause,seriesTrial==="lose-time"?"time-over":"ko");assert(rounds.has(1)&&rounds.has(2));assert.equal(w.a.mission.p2.fighter,mission.p2.fighter);
        if(seriesTrial==="cpu"&&mission.p2.fighter==="sasuke"){assert(wallHits.size>0);assert([...wallHits.values()].every(h=>h.recoil===5.6));}
        console.log(JSON.stringify({seriesTrial,wallHits:wallHits.size,enemy:mission.p2.fighter,phase:w.a.phase,receipt:w.a.series,score:w.a.mission.score,phases:[...phases]}));homeReturned=true;
        if(bad){assert(w.notice.includes("校验"));assert.equal(w.a.mission.index,0);}
        else if(won){
         assert.equal(w.a.mission.score,32832);await wait(r=>r.a.winner?.frame===92,"true candidate Winner F92");await tap(398,550);
         w=await forest();assert.equal(w.a.mission.score,36832);assert.deepEqual(w.a.mission.enemyPool,["kakashi","lee","neji"]);assert(w.a.mission.enemyPool.includes(w.a.mission.p2.fighter));assert.equal(w.a.winner.loading.completed,badForest?4:6);
        }else{await wait(r=>r.a.continue?.frame===50,"true candidate loss F50");await p.keyboard.press("j");w=await wait(r=>r.a.phase==="reselect"&&r.s.stage==="fighter"&&r.s.inputReady,"original F124 reselect");assert.equal(w.a.mission.score,0);}

      }
      if((await read()).a.phase==="candidate-active"){
        await p.keyboard.down("w");w=await wait(w=>w.a.phase==="candidate-combat-boundary","real unported up input refuses");await p.keyboard.up("w");
        assert.equal(w.a.mission.p2.fighter,mission.p2.fighter);
      }
    }
    console.log(JSON.stringify({candidate:mission.p2.fighter,phase:w.a.phase,jobs:l.completed,tracks:r[5]?.tracks,notice:w.notice}));
   }else{
   w=await wait(v=>["bleach-first-loaded","bleach-first-active","bleach-first-round-boundary","bleach-first-combat-boundary","loading-failed"].includes(v.a.phase),"original opposite-faction loading");assert.equal(w.a.mission.p2.fighter,mission.p2.fighter);if(w.a.phase!=="loading-failed")assert.equal(w.a.loaded.jobs,6);else assert(w.s.loading.completed<6);
   }
   if(process.env.BVN_ARCADE_BOUNDARY_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_BOUNDARY_SHOT});
  }
  const sounds=await p.evaluate(()=>window.arcSound);
  assert.deepEqual(sounds.slice(0,4),[["start",16000,893952],["stop",16000,893952],["start",16000,1121472],["stop",16000,1121472]]);
  if(!bad)assert.deepEqual(sounds[4],["start",16000,929088]);
  console.log(JSON.stringify({bad,arcade:w.a,stage:w.s?.stage,notice:w.notice,sound:await p.evaluate(()=>window.arcSound)}));
  if(!homeReturned&&!forestTrialCompleted){await p.getByRole("button",{name:"返回标题"}).click();await wait(v=>v.t?.generation>1&&v.t.phase==="title","return title");}
 }
 assert.equal(p.url(),url.href);assert.deepEqual(errors,[]);
 if(representative)await assertRepresentativeTerminal(p);
}finally{await browser.close();}
