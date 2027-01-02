// Evidence-only Mode20 from the original menu. One natural draw, never reroll,
// change Math.random, localStorage, actors, the mission or battle clock.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const reportPath=process.env.BVN_ARCADE_COMPLETE_REPORT;
const save=async value=>{if(reportPath)await writeFile(reportPath,JSON.stringify(value,null,2)+"\n");console.log(JSON.stringify(value));};
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const p=await context.newPage(),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));
 await context.route("**/*",r=>{
   if(new URL(r.request().url()).origin===url.origin)return r.continue();
   external.push(r.request().url());return r.abort();
 });
 await p.addInitScript(()=>{
  const media={audio:[],fx:[],paintCount:0,p2Inputs:[],keys:[]},started=new WeakMap();
  const snap=()=>{
   const a=window.bvnStockArcadeEvidence,c=window.bvnStockCandidateIntro?.ground,n=window.bvnLocalDuelEvidence?.rows?.at(-1),r=c??n;
   return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   const ret=Reflect.apply(draw,this,[im,...args]);
   if(this.canvas.id==="duel"){
    media.paintCount++;
    if(this.globalCompositeOperation==="lighter"&&args.length===8){
     const symbol=({"116x605":519,"59x184":662,"197x1773":651})[im.width+"x"+im.height];
     if(symbol&&media.fx.length<512)media.fx.push({...snap(),symbol,source:args.slice(0,4)});
    }
   }
   return ret;
  };
  const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(b){const r={...snap(),samples:b.length,rate:b.sampleRate,channels:b.numberOfChannels,loop:this.loop,running:this.context.state==="running",index:media.audio.length,event:"start"};media.audio.push(r);started.set(this,r);}
   return Reflect.apply(start,this,args);
  };
  AudioBufferSourceNode.prototype.stop=function(...args){
   const old=started.get(this);if(old)media.audio.push({...snap(),event:"stop",startIndex:old.index,samples:old.samples,loop:old.loop});
   return Reflect.apply(stop,this,args);
  };
  for(const type of ["keydown","keyup"])window.addEventListener(type,e=>{
   const a=window.bvnStockArcadeEvidence;if(!e.isTrusted||!["active","candidate-active"].includes(a?.phase))return;
   const r={...snap(),type,code:e.code};media.keys.push(r);
   if(/^(Arrow|Numpad)/.test(e.code))media.p2Inputs.push(r);
  },true);
  Object.defineProperty(window,"__firstNaturalMedia",{get:()=>media});
 });
 // A one-shot read-only breakpoint is used only WHEN the native stop callback
 // is reached, after all actual RNG draws and admission. Nothing is modified.
 const cdp=await context.newCDPSession(p),mod=new URL("core/stock-home-arcade-route.mjs",url).href;
 const source=await (await fetch(mod)).text(),line=source.split("\n").findIndex(r=>r.includes("onArcadeStageBuilt(dispose){releaseBattle=dispose;},onArcadeResult,onArcadeCombatBoundary(reason){"));
 assert(line>0&&source.split("\n")[line+1].includes("if(candidate)"));
 await cdp.send("Debugger.enable");
 const bp=await cdp.send("Debugger.setBreakpointByUrl",{lineNumber:line+1,url:mod});
 let sourceStop=null,observerError=null;
 cdp.on("Debugger.paused",async e=>{
  try{
   if(e.hitBreakpoints?.includes(bp.breakpointId)){
    const r=await cdp.send("Debugger.evaluateOnCallFrame",{callFrameId:e.callFrames[0].callFrameId,expression:"reason",returnByValue:true,silent:true,throwOnSideEffect:true});
    if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));
    sourceStop=r.result.value;await cdp.send("Debugger.removeBreakpoint",{breakpointId:bp.breakpointId});
   }
  }catch(e){observerError=String(e);}finally{await cdp.send("Debugger.resume").catch(()=>{});}
 });
 // Advance real native requestAnimationFrame callbacks, not the game state or
 // countdown directly. This is the existing source-level browser fixture pattern.
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
 assert((await p.goto(url.href)).ok());
 const read=(since=Number.MAX_SAFE_INTEGER)=>p.evaluate(last=>{
  const e=window.bvnLocalDuelEvidence,c=window.bvnStockCandidateIntro,a=window.bvnStockArcadeEvidence;
  return {t:window.bvnStockTitleEvidence,a,s:window.bvnCharacterSelectEvidence,
   n:e&&{scope:e.scope,mode:e.mode,scene:e.scene,playable:e.playableRematch,last:e.rows?.at(-1),
    rows:e.rows?.filter(r=>r.stage==="active"&&r.tick>last),clock:e.clockSnapshot,score:e.score,paint:e.resultPaint,gauges:e.gauges},
   c:c&&{id:c.id,finished:c.finished,playable:c.playable,hud:c.hud,music:c.music,ground:c.ground},
   notice:document.querySelector("#asset-status")?.textContent,canvas:document.querySelector("#duel")?.getAttribute("aria-label")};
 },since);
 const check=()=>{assert.deepEqual(errors,[]);if(observerError)throw Error(observerError);};
 async function wait(f,why,{step=20,limit=1800}={}){
  let r;for(let i=0;i<limit;i++){r=await read();check();if(f(r))return r;await p.clock.runFor(step);await sleep(4);}
  throw Error(why+" "+JSON.stringify({phase:r?.a?.phase,title:r?.t?.phase,notice:r?.notice,scope:r?.n?.scope,reason:r?.c?.ground?.reason??r?.n?.last?.cpu?.reason}));
 }
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r);await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=r=>{assert(r);return tap(r.x+r.width/2,r.y+r.height/2);};
 const row=async key=>mid((await read()).t.rows.find(r=>r.key===key));
 await wait(r=>r.t?.boot?.phase==="logo"||r.t?.boot?.button,"signed boot assets");
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");
 await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");
 await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");
 await tap(396,300);await wait(r=>r.t.menuInput,"menu");
 const prefs=()=>p.evaluate(()=>[localStorage.getItem("bvn33-native-fighter-life"),localStorage.getItem("bvn33-native-fight-time"),localStorage.getItem("bvn33-native-com-level")]);
 const prior=await prefs();assert.deepEqual(prior,[null,null,null]);
 await row("option");await p.clock.runFor(220);await row("option");await p.clock.runFor(1150);
 w=await read();assert.equal(w.t.settings.values.AI_level,1);assert.equal(w.t.settings.values.fightTime,60);
 assert.deepEqual(w.t.settings.rows.slice(4,6).map(r=>r.key),["fighterHP","fightTime"]);
 for(let i=0;i<4;i++)await p.keyboard.press("s");
 await p.keyboard.press("a");await p.keyboard.press("s");await p.keyboard.press("a");await p.clock.runFor(32);
 w=await read();assert.deepEqual([w.t.settings.focus,w.t.settings.values.fightTime],[5,30]);
 // Exported title values intentionally omit fighterHP; the real emitted
 // settings-value event proves the UI changed it, followed by persisted APPLY.
 assert.equal(w.t.settings.events.filter(e=>e.key==="fighterHP"&&e.type==="settings-value").at(-1)?.value,.5);
 assert.deepEqual(await prefs(),prior);
 for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(32);
 const applied=await prefs();assert.deepEqual(applied,["0.5","30","1"]);
 await wait(r=>r.t?.titleInput,"actual APPLY returns title");await tap(396,300);await wait(r=>r.t?.menuInput,"menu after APPLY");
 await row("single");await wait(r=>r.t.section==="single"&&r.t.rows.some(x=>x.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await row("arcade");await p.clock.runFor(230);if((await read()).t.phase==="ready")await row("arcade");}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice?.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","tutorial preload retry (before any mission exists)");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);
 await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"Mode20 selection");
 await tap(40,125);await tap(40,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"original Ichigo choice");
 assert.deepEqual(w.s.fighterChoices,["ichigo"]);await tap(40,125);
 w=await wait(r=>r.a?.mission,"native mission initialization");
 const mission=w.a.mission,settings={prior,applied};
 assert.deepEqual([mission.aiLevel,mission.index,mission.p1.fighter,mission.p1.assister,mission.p2.assister,mission.map],[1,0,"ichigo","kon","sai","muyecun"]);
 assert.deepEqual(mission.enemyPool,["naruto","sakura","sasuke"]);
 assert(mission.enemyPool.includes(mission.p2.fighter));assert.equal(w.a.profile,null);assert.equal(w.a.profileSelected,false);
 const naruto=mission.p2.fighter==="naruto",activePhase=naruto?"active":"candidate-active";
 const boundary=r=>r.a?.phase?.includes("boundary")||r.a?.phase==="loading-failed"||r.a?.phase?.includes("unavailable");
 console.error("One natural draw:",mission.p2.fighter);
 w=await wait(r=>r.a?.phase===activePhase||boundary(r),"original selected opponent first opening");
 if(w.a.phase!==activePhase){
  await save({status:"BOUNDARY",settings,mission,arcade:w.a,notice:w.notice,sourceStop,reason:w.c?.ground?.reason??w.n?.last?.cpu?.reason??null,errors,external});
  process.exitCode=2;
 }else{
  assert.equal(w.a.loaded.jobs,6);
  if(naruto)assert.deepEqual([w.n.scope,w.n.mode,w.n.scene],["stock-mode20-naruto-first-stage",20,"muyecun"]);
  else assert.equal(w.c.id,mission.p2.fighter);
  let current=w,latest=null,last=-1,held=null,elapsed=0,firstDecision=null,lastRound=0,jWait=0;
  const rounds=new Map(),contacts=new Map(),trace=[],tail=[],inputLog=[];
  const serialize=r=>r&&{tick:r.tick,round:r.round,clock:r.clock,clockSnapshot:r.clockSnapshot,phase:r.phase,open:r.open,frozen:r.frozen,p1:r.p1,p2:r.p2,command:r.command,reason:r.reason,result:r.result,score:r.score,contacts:r.contacts};
  const stopFor=r=>boundary(r)||r.a?.series;
  function observe(r){
    if(!r||!r.p1||!r.p2)return;
    assert.deepEqual([r.p1.id,r.p2.id],["ichigo",mission.p2.fighter]);
    latest=r;
    const state=rounds.get(r.round)??{round:r.round,start:null,outcome:null,contacts:0};
    rounds.set(r.round,state);
    if(!state.start&&r.open){
      state.start=serialize(r);
      if(r.clock===30)assert.deepEqual([r.p1.hp,r.p2.hp],[500,500]);
    }
    if(!state.outcome&&r.result?.outcome&&r.phase!=="battle")
      state.outcome={tick:r.tick,clock:r.clock,p1hp:r.p1.hp,p2hp:r.p2.hp,result:r.result,phase:r.phase};
    firstDecision??=r.command?serialize(r):null;
    for(const h of r.contacts??[]){
      if(h.kind==="boundary")continue;
      // Naruto rows carry contacts for their own current world; candidate
      // ground carries a rolling chronological list with an original tick.
      const tick=h.tick??r.tick,round=h.round??r.round;
      const signature=[round,h.attacker,h.target,h.sourceAction??"",h.sourceFrame??h.frame??"",h.id??"",h.kind??"",h.hpBefore??"",h.hpAfter??""].join(":");
      const k=naruto?signature:[tick,signature].join(":");
      if(!contacts.has(k)){contacts.set(k,{round,tick,hit:h,seenAt:r.tick,p1:r.p1,p2:r.p2,command:r.command});const rr=rounds.get(round);if(rr)rr.contacts++;}
    }
    const s=serialize(r),previous=tail.at(-1);
    if(!previous||previous.tick!==r.tick||previous.round!==r.round||previous.reason!==r.reason||previous.frozen!==r.frozen){tail.push(s);if(tail.length>48)tail.shift();}
    if(r.tick%180===0&&trace.at(-1)?.tick!==r.tick)trace.push(s);
  }
  const nr=(r,n)=>r?.stage==="active"?{tick:r.tick,round:r.round,clock:r.clockTime,clockSnapshot:n.clock,p1:r.p1,p2:r.p2,phase:r.gamePhase,open:r.sourceActionOpen,frozen:r.frozen,
   command:r.cpu?.decision??r.cpu?.lastDecision??r.cpu,reason:r.cpu?.reason??r.contacts?.find(h=>h.kind==="boundary")?.sourceAction??null,result:r.result,score:n.score,contacts:r.contacts??[]}:null;
  const cr=g=>g?{tick:g.tick,round:g.round,clock:g.time,p1:g.p1,p2:g.p2,phase:g.phase,open:g.phase==="battle"&&g.settle?.phase==="round-active",frozen:g.freeze>0,
   command:g.decisions?.at(-1)??null,reason:g.reason,result:g.settle,score:g.score,contacts:g.contacts??[]}:null;
  async function update(ms){
   if(ms){await p.clock.runFor(ms);elapsed+=ms;}
   current=await read(last);
   check();
   if(naruto){for(const r of current.n?.rows??[]){last=Math.max(last,r.tick);assert.equal(r.p2HumanInput,false);observe(nr(r,current.n));}
    if(current.n?.last?.stage==="active")observe(nr(current.n.last,current.n));}
   else observe(cr(current.c?.ground));
   return current;
  }
  async function hold(key){if(held===key)return;if(held)await p.keyboard.up(held);held=key;if(key)await p.keyboard.down(key);
   inputLog.push({elapsed,tick:latest?.tick??null,key});if(inputLog.length>1000)inputLog.shift();}
  const neutral=a=>a.hp>0&&a.alive!==false&&!a.inAir&&[0,undefined].includes(a.actionState)&&["walk","idle"].includes(a.pose);
  const pulseJ=async()=>{await hold("KeyJ");await update(34);await hold(null);if(!stopFor(current))await update(34);};
  function dealt(round){return [...contacts.values()].filter(r=>r.round===round&&["p1","ichigo"].includes(r.hit.attacker)&&!["block","boundary"].includes(r.hit.kind));}
  try{
   await update(16);
   // Fight the actual random opponent with only legal A/D and neutral J pulses.
   // Once in the lead, retreat normally and exercise the real timed result.
   for(let i=0;i<3600&&elapsed<190000&&!stopFor(current)&&!latest?.reason;i++){
    const r=latest;
    if(!r||!r.open||r.frozen){await hold(null);await update(65);continue;}
    if(r.round!==lastRound){lastRound=r.round;jWait=0;console.error("Mode20 round",r.round,r.clock,r.p1.hp,r.p2.hp);}
    if(!neutral(r.p1)){await hold(null);await update(33);continue;}
    const dx=r.p2.x-r.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA",away=dx>0?"KeyA":"KeyD";
    if(jWait>0)jWait--;
    const needAttack=dealt(r.round).length<2||r.p1.hp<=r.p2.hp+20;
    if(needAttack&&!jWait&&gap<=49&&r.p1.facing===Math.sign(dx)&&!r.p2.inAir&&!["jump","ground-u-fly"].includes(r.p2.pose)){
      await pulseJ();jWait=3;continue;
    }
    if(needAttack){
      if(gap>43||r.p1.facing!==Math.sign(dx)){await hold(toward);await update(gap>85?65:25);}
      else{await hold(null);await update(33);}
    }else{
      if(gap<150&&!(away==="KeyA"?r.p1.x<90:r.p1.x>1370))await hold(away);else await hold(null);
      await update(gap>120?95:55);
    }
    if(i%120===0)console.error("natural Mode20",i,r.round,r.clock,r.p1.hp,r.p2.hp,r.command?.action);
   }
  }finally{await hold(null);}
  await update(0);
  assert.deepEqual(await prefs(),applied);assert.deepEqual(external,[]);check();
  let phase=current.a?.phase,series=current.a?.series,route=null;
  const evidence=await p.evaluate(()=>window.__firstNaturalMedia);
  assert.deepEqual(evidence.p2Inputs,[]);
  assert(evidence.keys.every(k=>["KeyA","KeyD","KeyJ"].includes(k.code)));
  let status=boundary(current)||latest?.reason||sourceStop?"BOUNDARY":series?"SERIES":"INCONCLUSIVE";
  if(status==="SERIES"){
   assert([1,2].includes(series.winner)&&[series.p1Wins,series.p2Wins][series.winner-1]===2&&series.completedRound>=2);
   const expected=series.winner===1?"winner":"continue";
   current=await wait(r=>r.a?.phase===expected||boundary(r),"original first-stage winner or continue",{step:40,limit:1000});
   phase=current.a.phase;
   if(phase===expected){
    if(expected==="winner")current=await wait(r=>r.a?.winner?.phase==="choices"||boundary(r),"original winner choice",{step:40,limit:1000});
    route=expected==="winner"?current.a.winner:current.a.continue;
   }
   if(boundary(current))status="BOUNDARY";
  }
  const media=await p.evaluate(()=>window.__firstNaturalMedia);
  await save({status,scope:"one unseeded natural original Mode20 first-stage trial; no whole-ticket acceptance",
   settings,mission,loaded:w.a.loaded,elapsed,rounds:[...rounds.values()],contacts:[...contacts.values()],firstDecision,
   last:serialize(latest),trace,tail,inputs:inputLog,phase:current.a?.phase,sourceStop,reason:latest?.reason??sourceStop,
   notice:current.notice,series,route,media:{...media,keys:media.keys.slice(-180)},errors,external});
  if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
  if(status!=="SERIES")process.exitCode=status==="BOUNDARY"?2:3;
 }
}finally{await browser.close();}
