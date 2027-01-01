// Real default Mode20, one authentic randomized stage admission, original
// OPTION values, physical A/D/J only. No RNG override, localStorage writes,
// battle/actor mutation, forced stage, synthetic input or clock assignment.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const reportPath=process.env.BVN_ARCADE_COMPLETE_REPORT;
const focus=process.env.BVN_ARCADE_COMPLETE_FOCUS??"series";
assert(["series","naruto-j2"].includes(focus));
const save=async value=>{
 if(reportPath)await writeFile(reportPath,JSON.stringify(value,null,2)+"\n");
 console.log(JSON.stringify(value));
};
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
   const media={audio:[],fx:[],paintCount:0,p2Inputs:[]},started=new WeakMap();
   const snap=()=>{
     const a=window.bvnStockArcadeEvidence,g=window.bvnLocalDuelEvidence,r=g?.rows?.at(-1);
     return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
   };
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
     const ret=Reflect.apply(draw,this,[im,...args]);
     if(this.canvas.id==="duel"){
       media.paintCount++;
       if(this.globalCompositeOperation==="lighter"&&args.length===8&&
          (im.width===116&&im.height===605||im.width===59&&im.height===184))
         media.fx.push({...snap(),symbol:im.width===116?519:662,source:args.slice(0,4)});
     }
     return ret;
   };
   const start=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
   AudioBufferSourceNode.prototype.start=function(...args){
     const b=this.buffer;
     if(b){
       const witness={...snap(),samples:b.length,rate:b.sampleRate,channels:b.numberOfChannels,
         loop:this.loop,running:this.context.state==="running",index:media.audio.length};
       media.audio.push({...witness,event:"start"});started.set(this,witness);
     }
     return Reflect.apply(start,this,args);
   };
   AudioBufferSourceNode.prototype.stop=function(...args){
     const old=started.get(this);if(old)media.audio.push({...snap(),event:"stop",startIndex:old.index,samples:old.samples,loop:old.loop});
     return Reflect.apply(stop,this,args);
   };
   for(const type of ["keydown","keyup"])window.addEventListener(type,e=>{
     if(e.isTrusted&&/^(Arrow|Numpad)/.test(e.code)&&window.bvnStockArcadeEvidence?.phase==="active")
       media.p2Inputs.push([type,e.code]);
   },true);
   Object.defineProperty(window,"__arcadeCompleteMedia",{get:()=>media});
 });
 // Existing browser fixtures use a Playwright clock solely to exercise real
 // requestAnimationFrame callbacks quickly; no game clock is assigned/skipped.
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
 assert((await p.goto(url.href)).ok());
 const read=(since=-1)=>p.evaluate(t=>{
   const e=window.bvnLocalDuelEvidence,a=window.bvnStockArcadeEvidence;
   return {t:window.bvnStockTitleEvidence,a,s:window.bvnCharacterSelectEvidence,
     g:e&&{scope:e.scope,mode:e.mode,scene:e.scene,playable:e.playableRematch,last:e.rows.at(-1),
       rows:t<0?[]:e.rows.filter(r=>r.stage==="active"&&r.tick>t),score:e.score,
       gauges:e.gauges,paint:e.resultPaint,musicStarted:e.musicStarted},
     notice:document.querySelector("#asset-status")?.textContent,
     canvas:document.querySelector("#duel")?.getAttribute("aria-label")};
 },since);
 async function wait(f,why,{step=20,limit=1800}={}){
   let r;for(let i=0;i<limit;i++){
     r=await read();assert.deepEqual(errors,[]);if(f(r))return r;
     await p.clock.runFor(step);await sleep(4);
   }
   throw Error(why+" "+JSON.stringify({phase:r?.a?.phase,title:r?.t?.phase,notice:r?.notice,scope:r?.g?.scope,reason:r?.g?.last?.cpu?.reason}));
 }
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r);await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=r=>{assert(r);return tap(r.x+r.width/2,r.y+r.height/2);};
 const row=async key=>mid((await read()).t.rows.find(r=>r.key===key));
 await wait(r=>r.t?.boot?.phase==="logo"||r.t?.boot?.button,"signed boot assets");
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");
 await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");
 await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");
 await tap(396,300);await wait(r=>r.t.menuInput,"menu");
 // Actual ConfigVO presentation and APPLY. Keep original EASY level1.
 const prefs=()=>p.evaluate(()=>[localStorage.getItem("bvn33-native-fighter-life"),
   localStorage.getItem("bvn33-native-fight-time"),localStorage.getItem("bvn33-native-com-level")]);
 const prior=await prefs();assert.deepEqual(prior,[null,null,null]);
 await row("option");await p.clock.runFor(220);await row("option");await p.clock.runFor(1150);
 w=await read();assert.equal(w.t.settings.values.AI_level,1);assert.equal(w.t.settings.values.fightTime,60);
 assert.deepEqual(w.t.settings.rows.slice(4,6).map(r=>r.key),["fighterHP","fightTime"]);
 for(let i=0;i<4;i++)await p.keyboard.press("s");
 await p.keyboard.press("a");await p.keyboard.press("s");await p.keyboard.press("a");await p.clock.runFor(32);
 w=await read();assert.equal(w.t.settings.focus,5);assert.equal(w.t.settings.values.fightTime,30);
 assert.deepEqual(await prefs(),prior,"Actual pending selection must not publish before APPLY");
 for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(32);
 const applied=await prefs();assert.deepEqual(applied,["0.5","30","1"]);
 await wait(r=>r.t?.titleInput,"actual APPLY returns title");await tap(396,300);await wait(r=>r.t?.menuInput,"menu after APPLY");
 await row("single");await wait(r=>r.t.section==="single"&&r.t.rows.some(x=>x.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await row("arcade");await p.clock.runFor(230);if((await read()).t.phase==="ready")await row("arcade");}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice?.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","tutorial retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);
 await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"Mode20 selection");
 await tap(40,125);await tap(40,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"original Ichigo choice");
 assert.deepEqual(w.s.fighterChoices,["ichigo"]);await tap(40,125);
 w=await wait(r=>r.a?.mission,"native mission initialization");
 const mission=w.a.mission,settings={prior,applied};
 assert.deepEqual([mission.aiLevel,mission.index,mission.p1.fighter,mission.p1.assister,mission.p2.assister,mission.map],[1,0,"ichigo","kon","sai","muyecun"]);
 assert(["naruto","sakura","sasuke"].includes(mission.p2.fighter));
 if(mission.p2.fighter!=="naruto"){
   await save({status:"INCONCLUSIVE",settings,mission,reason:"Original randomized stage drew a different fighter; not substituted or rerolled."});
   throw Error("INCONCLUSIVE: natural mission not Naruto");
 }
 w=await wait(r=>r.a?.phase==="active"||r.a?.phase?.includes("boundary")||r.a?.phase==="loading-failed","actual Naruto first round");
 if(w.a.phase!=="active"){
   await save({status:"BOUNDARY",settings,mission,phase:w.a.phase,notice:w.notice,reason:w.g?.last?.cpu?.reason});
   throw Error("Original stage did not reach signed ordinary battle");
 }
 assert.equal(w.a.loaded.jobs,6);assert.equal(w.g.scope,"stock-mode20-naruto-first-stage");assert.equal(w.g.mode,20);assert.equal(w.g.scene,"muyecun");
 let last=-1,latest=null,firstDecision=null,current=w,firstCpuDraw=null;
 const contacts=new Map(),rounds=new Map(),trace=[],cpuEntries=[];
 const chain={j1Start:null,continuation:null,entry:null,recovery:null,trace:[]};
 const summary=r=>r&&{tick:r.tick,round:r.round,clock:r.clockTime,phase:r.gamePhase,
   p1:r.p1,p2:r.p2,cpu:r.cpu,result:r.result,sourceActionOpen:r.sourceActionOpen};
 const draw=(d,key)=>d?.draws?.find(x=>(x.id??x.key)===key);
 const observed=r=>r.cpu?.decision?.tick===r.tick?r.cpu.decision:r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null;
 const pass=d=>d?.ok??d?.passed??d?.pass;
 function ingest(rows){
   for(const r of rows){
     if(r.tick<=last)continue;
     last=r.tick;latest=r;
     assert.equal(r.p2HumanInput,false,"No P2 human gameplay input");
     assert.deepEqual([r.p1.id,r.p2.id],["ichigo","naruto"]);
     let state=rounds.get(r.round);
     if(!state){state={round:r.round,start:null,outcome:null,contacts:0};rounds.set(r.round,state);}
     if(!state.start&&r.sourceActionOpen)state.start=summary(r);
     if(!firstDecision&&observed(r)&&draw(observed(r),"attack")&&r.p1.actionState===0&&r.p2.actionState===0){
       firstDecision=summary(r);
     }
     if(r.result?.outcome&&!state.outcome&&r.gamePhase!=="battle"&&r.result.completedRound==null){
       state.outcome={tick:r.tick,clock:r.clockTime,phase:r.gamePhase,winner:r.result.outcome.winner,cause:r.result.outcome.cause,
         p1hp:r.p1.hp,p2hp:r.p2.hp,p1Wins:r.result.p1Wins,p2Wins:r.result.p2Wins};
     }
     for(const h of r.contacts??[]){
       if(h.kind!=="hit"&&h.kind!=="ko")continue;
       const key=r.round+":"+r.tick+":"+h.attacker+":"+h.id;
       if(!contacts.has(key)){
         state.contacts++;
         contacts.set(key,{round:r.round,tick:r.tick,clock:r.clockTime,hit:h,p1:r.p1,p2:r.p2,
           effects:r.effects,source:r.cpu?.decision??null});
       }
     }
     if(r.p2.j&&r.p2.frame>=128&&r.p2.frame<=133)cpuEntries.push({round:r.round,tick:r.tick,frame:r.p2.frame,command:r.p2.j});
     if(focus==="naruto-j2"&&!chain.recovery){
       const d=observed(r),attack=draw(d,"attack"),frame=r.p2.frame,prior=chain.trace.at(-1);
       const compact={tick:r.tick,round:r.round,clock:r.clockTime,p1:r.p1,p2:r.p2,
         decision:d,commands:r.cpu?.commands,reason:r.cpu?.reason,cpuPhase:r.cpu?.phase,
         effects:r.effects,frozen:r.frozen};
       if(frame>=128&&frame<=133&&(!prior||prior.p2.frame<128||prior.p2.frame>139))chain.j1Start=r.tick;
       if(!chain.continuation&&frame>=134&&frame<=139&&attack?.threshold===1&&pass(attack)&&
          (d?.action==="naruto-j2"||r.cpu?.commands?.attack===true||r.cpu?.reason==="naruto-j2")){
         chain.continuation={...compact,j1Start:chain.j1Start};
         chain.trace=chain.trace.filter(x=>x.tick>=((chain.j1Start??r.tick)-2));
       }
       if((frame>=128&&frame<=162)||chain.continuation){
         chain.trace.push(compact);if(!chain.continuation&&chain.trace.length>100)chain.trace.shift();
       }
       if(chain.continuation&&frame>=145&&frame<=162&&!chain.entry)chain.entry=compact;
       if(chain.entry&&r.tick>chain.entry.tick&&frame===1&&r.p2.actionState===0)chain.recovery=compact;
     }
     if(!firstCpuDraw&&observed(r)&&r.cpu?.commands?.attack===true&&pass(draw(observed(r),"attack")))
       firstCpuDraw={tick:r.tick,round:r.round,decision:observed(r),commands:r.cpu.commands};
     if(r.tick%180===0)trace.push(summary(r));
   }
 }
 async function update(ms){
   if(ms)await p.clock.runFor(ms);
   current=await read(last>=0?last:0);assert.deepEqual(errors,[]);ingest(current.g?.rows??[]);
   return current;
 }
 let held=null;
 async function hold(key){
   if(held===key)return;
   if(held)await p.keyboard.up(held);held=key;
   if(held)await p.keyboard.down(held);
 }
 function hits(round,who){return [...contacts.values()].filter(r=>r.round===round&&r.hit.attacker===who);}
 const sourceHit=(r,seat,frames,power)=>r.hit.attacker===seat&&r.hit.rawDamage===power&&frames.includes(r.hit.sourceFrame);
 const neutral=a=>a.actionState===0&&!a.inAir&&a.alive&&["walk","idle"].includes(a.pose);
 const pulseJ=async()=>{await hold("KeyJ");await update(34);await hold(null);await update(34);};
 try{
   await update(16);
   // The existing battle loop consumes virtual animation callbacks at the
   // native rate. Run only bounded real intervals, no timer/state assignment.
   let lastRound=-1,jWait=0;
   for(let i=0;i<(focus==="naruto-j2"?1300:3000)&&!current.a?.series;i++){
     if(current.a?.phase?.includes("boundary")||current.a?.phase==="loading-failed"||focus==="naruto-j2"&&chain.recovery)break;
     const r=latest;
     if(focus==="naruto-j2"&&r?.round>1)break;
     if(!r||!r.sourceActionOpen||r.gamePhase!=="battle"||r.frozen){
       await hold(null);await update(90);continue;
     }
     if(r.round!==lastRound){lastRound=r.round;jWait=0;console.error("Mode20 round admission",r.round,r.clockTime,r.p1.hp,r.p2.hp);}
     const dx=r.p2.x-r.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA",away=dx>0?"KeyA":"KeyD",
       received=hits(r.round,"p2"),dealt=hits(r.round,"p1"),everCpu=[...contacts.values()].some(c=>c.hit.attacker==="p2");
     if(jWait>0)jWait--;
     if(focus==="naruto-j2"){
       // Legitimate neutral approach. Once the AI selected the continuation,
       // let the authored trajectory/hurt clock run without helping either
       // fighter hit. P1 never attacks, jumps, or guards in this focus.
       if(!chain.continuation&&neutral(r.p1)&&gap>38)await hold(toward);else await hold(null);
       await update(gap>80&&!chain.continuation?65:16);
       continue;
     }
     if(!neutral(r.p1)){await hold(null);await update(40);continue;}
     // Let an actual source CPU J occur before attacking in the first round.
     // If it rolls an unimplemented action, preserve that real boundary.
     if(!everCpu&&r.round===1&&r.clockTime>20){
       if(gap>38)await hold(toward);else await hold(null);
       await update(gap>70?80:33);continue;
     }
     // Seek at least two authentic first J hits after the initial CPU action.
     // Thereafter prefer a lawful timed lead instead of repeating attacks or
     // forcing a lethal result; defend only by ordinary grounded retreat.
     const needAttack=dealt.length<2||r.p1.hp<=r.p2.hp+20;
     if(needAttack&&!jWait&&gap<=54&&r.p1.facing===Math.sign(dx)){
       await pulseJ();jWait=4;continue;
     }
     if(needAttack){
       if(gap>43||r.p1.facing!==Math.sign(dx)){await hold(toward);await update(gap>85?85:33);}
       else{await hold(null);await update(40);}
     }else{
       // Don't repeatedly collide with the 2P or send any unsupported jump.
       // At the real stage wall, allow the opponent to approach normally.
       if(gap<155&&!(away==="KeyA"?r.p1.x<90:r.p1.x>1370))await hold(away);else await hold(null);
       await update(gap>120?110:65);
     }
     if(i%110===0)console.error("Mode20 ordinary natural",i,r.round,r.clockTime,r.p1.hp,r.p2.hp,
       earned(dealt),earned(received),r.cpu?.phase);
   }
 }finally{await hold(null);}
 function earned(rows){return rows.reduce((s,r)=>s+(r.hit.rawDamage??0),0);}
 current=await read(last>=0?last:0);ingest(current.g?.rows??[]);
 const media=()=>p.evaluate(()=>window.__arcadeCompleteMedia);
 const stageMedia=await media();
 const boundary=current.a?.phase?.includes("boundary")||current.a?.phase==="loading-failed";
 const base={focus,settings,mission,loaded:w.a.loaded,firstDecision,firstCpuDraw,rounds:[...rounds.values()],
   contacts:[...contacts.values()],cpuEntries,trace,last:summary(latest),phase:current.a?.phase,
   reason:current.g?.last?.cpu?.reason??null,notice:current.notice,series:current.a?.series,
   media:{audio:stageMedia.audio,fx:stageMedia.fx.slice(0,80),paintCount:stageMedia.paintCount,p2Inputs:stageMedia.p2Inputs}};
 if(focus==="naruto-j2"){
   const c=chain.continuation,entry=chain.entry,exit=chain.recovery;
   const j1=c&&[...contacts.values()].find(v=>v.round===c.round&&v.tick<c.tick&&v.tick>=(c.j1Start??c.tick)&&sourceHit(v,"p2",[132,133],20));
   const j2=entry&&[...contacts.values()].filter(v=>v.round===entry.round&&v.tick>=entry.tick&&v.tick<=(exit?.tick??last)&&v.hit.sourceAction==="naruto-ground-j2");
   const info={...base,chain:{...chain,j1:j1??null,j2:j2??[]}};
   if(boundary||!c||!entry||!exit||!j1||!j2?.length){
     const reason=boundary?"actual source boundary":!c?"no naturally selected J2 continuation":
       !entry?"selected continuation did not enter actual J2":!exit?"actual J2 did not finish recovery":
       !j1?"J2 lacked a real prior J1 hit in this sequence":"actual J2 completed without signed contact";
     await save({...info,status:boundary?"BOUNDARY":"INCONCLUSIVE",focusReason:reason});
     if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
     throw Error("UNVERIFIED J2: "+reason);
   }
   assert.equal(c.reason,null);assert.equal(c.decision.action,"naruto-j2");
   assert(c.p2.frame>=134&&c.p2.frame<=139);assert.equal(draw(c.decision,"attack").threshold,1);
   assert(pass(draw(c.decision,"attack"))&&c.commands.attack===true&&entry.tick>=c.tick&&entry.tick<=c.tick+3);
   assert([145,146].includes(entry.p2.frame),"True J2 starts at F145 or its first animation F146");
   assert.equal(entry.p2.actionState,10);
   const seen=[...new Set(chain.trace.filter(r=>r.tick>=entry.tick&&r.tick<exit.tick).map(r=>r.p2.frame))];
   assert(seen.includes(149)&&seen.some(f=>[151,152].includes(f))&&seen.some(f=>[160,161,162].includes(f)));
   assert.equal(exit.p2.frame,1);assert.equal(exit.p2.actionState,0);
   assert.equal(j2.length,1,"One signed hit per J2, despite both active source frames");
   const landed=j2[0];assert(sourceHit(landed,"p2",[151,152],20));assert.equal(landed.hit.id,"k1");
   assert.equal(landed.hit.hitType,2);assert.equal(landed.hit.hpBefore-landed.hit.hpAfter,20);
   assert.equal(landed.effects?.p2?.source,662);
   const prior=chain.trace.find(r=>r.tick===landed.tick-1);
   assert(prior&&Math.abs(landed.p2.qi-prior.p2.qi-3.4)<1e-6&&Math.abs(landed.p1.qi-prior.p1.qi-1.6)<1e-6);
   assert(chain.trace.some(r=>r.tick>=c.tick&&r.tick<=entry.tick&&r.p2.j),"Actual AI attack command consumed");
   const swing=chain.trace.find(r=>r.p2.frame===149&&r.tick>=entry.tick);
   assert(swing);
   // Audio starts happen just before the current frame's read-only witness
   // is published; its last-seen tick can lag this actual native callback.
   const sounds=stageMedia.audio.filter(a=>a.event==="start"&&a.running&&!a.loop);
   const swingCue=sounds.find(a=>a.samples===8064&&a.rate===44100&&Math.abs(a.tick-swing.tick)<=2);
   const hitCue=sounds.find(a=>a.samples===16128&&a.rate===22050&&Math.abs(a.tick-landed.tick)<=2);
   const actualFx=stageMedia.fx.filter(a=>a.symbol===662&&a.tick>=landed.tick-1&&a.tick<=landed.tick+12);
   assert(swingCue&&hitCue,"Original Naruto #58 swing and #3 hit PCM actually emitted in J2");
   assert(actualFx.length>0&&stageMedia.paintCount>0);
   assert.deepEqual(stageMedia.p2Inputs,[]);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await save({...info,status:"PASS",scope:"I1 natural Naruto J2 only, not complete Arcade series",
     frames:seen,qi:{p2:[prior.p2.qi,landed.p2.qi],p1:[prior.p1.qi,landed.p1.qi]},swingCue,hitCue,actualFx});
   if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
 }else if(boundary||!current.a?.series){
   await save({...base,status:boundary?"BOUNDARY":"INCONCLUSIVE"});
   if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
   throw Error(boundary?"Actual source route paused at its explicit combat/resource boundary":"INCONCLUSIVE: no natural two-win series in the bounded real trial");
 }else{
 const series=current.a.series;
 assert([1,2].includes(series.winner)&&[series.p1Wins,series.p2Wins][series.winner-1]===2);
 assert(series.completedRound>=2&&["ko","time-over"].includes(series.cause));
 assert.equal(rounds.get(1)?.start?.clock,30);
 assert.deepEqual([rounds.get(1)?.start?.p1.hp,rounds.get(1)?.start?.p2.hp],[500,500]);
 assert.deepEqual([rounds.get(2)?.start?.p1.hp,rounds.get(2)?.start?.p2.hp],[500,500]);
 assert.equal(rounds.get(2)?.start?.clock,30);
 const all=[...contacts.values()],cpuContact=all.find(r=>sourceHit(r,"p2",[132,133],20)),playerContact=all.find(r=>sourceHit(r,"p1",[131,132],40));
 assert(cpuContact&&playerContact,"A full original CPU series needs actual source J contacts from both seats");
 assert(firstCpuDraw&&firstCpuDraw.tick<=cpuContact.tick,"Actual sampled CPU attack followed by real contact");
 const consumed=cpuEntries.find(e=>e.round===cpuContact.round&&e.tick<=cpuContact.tick&&cpuContact.tick-e.tick<=24);
 assert(consumed,"Actual P2 attack key applied by AI to the native J animation");
 assert(series.completedRound===Math.max(...[...rounds.values()].filter(r=>r.outcome).map(r=>r.round)));
 for(const r of rounds.values())if(r.outcome?.cause==="time-over"){
   assert.equal(r.outcome.clock,0);
   assert.equal(r.outcome.winner,r.outcome.p1hp===r.outcome.p2hp?null:r.outcome.p1hp>r.outcome.p2hp?1:2);
 }
 assert(firstDecision&&draw(firstDecision.cpu.decision??firstDecision.cpu.lastDecision,"attack")?.threshold===.5);
 assert(stageMedia.audio.some(a=>a.event==="start"&&a.samples===16128&&a.running&&!a.loop));
 assert(stageMedia.audio.some(a=>a.event==="start"&&a.samples===7423&&a.running&&!a.loop));
 assert(stageMedia.fx.some(f=>f.symbol===519)&&stageMedia.fx.some(f=>f.symbol===662)&&stageMedia.paintCount>0);
 assert.deepEqual(stageMedia.p2Inputs,[]);
 const expected=series.winner===1?"winner":"continue";
 current=await wait(r=>r.a?.phase===expected||r.a?.phase?.includes("unavailable")||r.a?.phase?.includes("boundary"),"Original Winner/Continue loads",{step:40,limit:1000});
 if(current.a.phase!==expected){
   await save({...base,status:"BOUNDARY",phase:current.a.phase,notice:current.notice,series});
   throw Error("Actual owned series result reached but original winner/continue resource boundary");
 }
 if(series.winner===1)current=await wait(r=>r.a?.winner?.phase==="choices"&&r.a?.winner?.musicLoop,"signed original winner choices",{step:40,limit:1000});
 else current=await wait(r=>r.a?.continue&&r.a?.phase==="continue","signed original continue scene",{step:40,limit:1000});
 const finalMedia=await media();
 const battleMusic=finalMedia.audio.filter(a=>a.event==="start"&&a.loop&&a.phase==="intro");
 const retired=finalMedia.audio.filter(a=>a.event==="stop"&&battleMusic.some(b=>b.index===a.startIndex));
 assert(battleMusic.length>0&&retired.length>0,"Prior original battle BGM actually retired during series handoff");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await save({...base,status:"PASS",phase:current.a.phase,final:series,consumed,route:{winner:current.a.winner,continue:current.a.continue},
   media:{...base.media,audio:finalMedia.audio,battleMusic,retired,paintCount:finalMedia.paintCount}});
 if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
 }
}finally{await browser.close();}
