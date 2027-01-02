// Controlled legal Mode20 replay: original roster draw .1, one original zhao1
// draw .00282868 and normal pursuit only; not a natural random trial. No actor,
// settings storage, HP, battle clock or mission mutation, no reroll.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {readOriginalNarutoNeutralRange} from "../core/stock-cpu-opening-trial.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const wall=process.env.BVN_NARUTO_U_WALL==="1";
const reportPath=process.env.BVN_ARCADE_NARUTO_U_REPORT;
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
 const lines=readFileSync(new URL("../core/stock-arcade-level1-neutral.mjs",import.meta.url),"utf8").split("\n");
 const dashLine=lines.findIndex(l=>l.includes('const dash=sample("dash"'))+1;
 const skillLine=lines.findIndex(l=>l.includes('sample(k,prob("skill"'))+1,moveLine=lines.findIndex(l=>l.includes('const pursue=moveFrame<60||sample("move"'))+1;
 assert(skillLine>0&&moveLine>0&&dashLine>0);
 await p.addInitScript(({dashLine,skillLine,moveLine,marker,body,wall})=>{
  Error.stackTraceLimit=50;
  const native=Math.random,control={mission:0,source:0,high:0,move:0,dashSelected:null,selected:null};
  let tick=-1,h=0;
  const rect=(r,a)=>({left:a.x+(a.facing===1?r.x:-r.x-r.width),right:a.x+(a.facing===1?r.x+r.width:-r.x),top:a.y+r.y,bottom:a.y+r.y+r.height});
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  Math.random=()=>{
   const stack=Error().stack??"";
   if(stack.includes("initSingle")&&!control.mission){control.mission++;return .1;}
   const a=window.bvnStockArcadeEvidence,g=window.bvnLocalDuelEvidence,r=g?.rows?.at(-1);
   if(a?.phase!=="active"||a?.mission?.index!==0||a.mission.p2.fighter!=="naruto"||a.mission.aiLevel!==1||!stack.includes("stock-arcade-level1-neutral.mjs"))return native();
   control.source++;
   // The unseeded reference crossed via the native Naruto F35–44 dash
   // (observed F40 at T540), not ordinary body-pushed walking. Select one
   // legitimate opening dash while the original .5 range/energy criterion
   // is still available; suppress all later dash rolls as before.
   if(wall&&!control.dashSelected&&stack.includes("stock-arcade-level1-neutral.mjs:"+dashLine+":")&&r?.sourceActionOpen&&r.round===1&&r.tick>=525&&r.p2.x-r.p1.x>210&&r.p1.facing===1&&r.p2.facing===-1&&r.p2.energy>=40&&["idle","walk"].includes(r.p2.pose)&&["idle","walk"].includes(r.p1.pose)){
    control.dashSelected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.04};return control.dashSelected.roll;
   }
   if(stack.includes("stock-arcade-level1-neutral.mjs:"+moveLine+":")&&!control.selected){control.move++;return .04;}
   if(stack.includes("stock-arcade-level1-neutral.mjs:"+skillLine+":")&&r){
    if(tick!==r.tick){tick=r.tick;h=0;}
    h++;
    if(wall&&!control.selected&&r.sourceActionOpen&&r.round===1&&r.p2.hp===420&&r.p1.pose==="walk"&&r.p2.pose==="walk"&&r.p1.actionState===0&&r.p2.actionState===0&&r.p1.facing===1&&r.p2.facing===1&&r.p1.x>=990&&r.p1.isTouchSide!==false&&r.p2.x<r.p1.x&&r.p1.x-r.p2.x>=12&&r.p1.x-r.p2.x<=30&&r.p1.y===r.p2.y&&!r.p1.inAir&&!r.p2.inAir&&h===2&&overlaps(rect(marker,r.p2),rect(body,r.p1))){
      control.selected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.009784989812688272};return control.selected.roll;
    }
    if(!wall&&!control.selected&&r.sourceActionOpen&&r.round===1&&r.p1.pose==="walk"&&r.p2.pose==="walk"&&r.p1.actionState===0&&r.p2.actionState===0&&r.p1.facing===-1&&r.p2.facing===-1&&r.p1.x<r.p2.x&&r.p2.x-r.p1.x>=45&&r.p2.x-r.p1.x<=95&&r.p1.y===r.p2.y&&!r.p1.inAir&&!r.p2.inAir&&h===2&&overlaps(rect(marker,r.p2),rect(body,r.p1))){
      control.selected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.0028286829965977756};return control.selected.roll;
    }
   }
   control.high++;return .95;
  };
  Object.defineProperty(window,"__cpuGroundUControl",{get:()=>control});
 },{dashLine,skillLine,moveLine,wall,marker:readOriginalNarutoNeutralRange("zhao1"),body:readStockFirstJFrame("ichigo",1).body});
 await p.addInitScript(()=>{
  const media={audio:[],fx:[],paintCount:0,p2Inputs:[],keys:[],uPaint:[]},started=new WeakMap();
  const snap=()=>{
   const a=window.bvnStockArcadeEvidence,c=window.bvnStockCandidateIntro?.ground,n=window.bvnLocalDuelEvidence?.rows?.at(-1),r=c??n;
   return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   const ret=Reflect.apply(draw,this,[im,...args]);
   if(this.canvas.id==="duel"){
    media.paintCount++;
    if(im.width===512&&im.height===198&&args.length===8&&media.uPaint.length<3000)media.uPaint.push({...snap(),source:args.slice(0,4)});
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
 console.error("Controlled legal draw:",mission.p2.fighter);assert.equal(mission.p2.fighter,"naruto");
 w=await wait(r=>r.a?.phase===activePhase||boundary(r),"original selected opponent first opening");
 assert.equal(w.a.phase,"active",JSON.stringify({phase:w.a.phase,notice:w.notice,sourceStop}));
 assert.deepEqual([w.n.scope,w.n.mode,w.n.scene],["stock-mode20-naruto-first-stage",20,"muyecun"]);
 let last=0,latest=null,held=null,retreat=false,current=w,decision=null,done=null,spawned=false,jWait=0;
 const rows=[],wallTrace=[],wallTail=[],contacts=new Map();
 function ingest(r){for(const row of r.n?.rows??[]){if(row.tick<=last)continue;last=row.tick;latest=row;assert.equal(row.p2HumanInput,false);
  if(row.cpu?.decision?.action==="zhao1")decision??=row;
  for(const h of row.contacts??[]){const id=[row.tick,h.kind,h.sourceAction,h.id,h.sourceFrame].join(":");if(!contacts.has(id))contacts.set(id,{tick:row.tick,h,p1:row.p1,p2:row.p2});}
  if(decision||row.p2.frame>=401&&row.p2.frame<=425)rows.push(row);
  if(wall){wallTail.push(row);if(wallTail.length>100)wallTail.shift();
   if(row.tick<=625||row.tick%120===0)wallTrace.push(row);
  }
  spawned||=row.narutoGroundUShots?.length>0;
  if(decision&&spawned&&row.p2.pose==="idle"&&row.p1.pose==="idle"&&!row.p1.inAir&&row.p1.actionState===0&&row.p2.frame===1&&row.narutoGroundUShots?.length===0&&!row.frozen)done=row;
 }}
 async function update(ms){if(ms)await p.clock.runFor(ms);current=await read(last);check();ingest(current);}
 async function hold(key){if(held===key)return;if(held)await p.keyboard.up(held);held=key;if(key)await p.keyboard.down(key);}
 try{
  await update(16);
  for(let i=0;i<1400&&!done&&!boundary(current)&&!sourceStop;i++){
   const r=latest,control=await p.evaluate(()=>window.__cpuGroundUControl);
   if(!r?.sourceActionOpen||r.frozen){await hold(null);await update(16);continue;}
   const dx=r.p2.x-r.p1.x;
   if(wall&&!control.selected){
    if(!["idle","walk"].includes(r.p1.pose)||r.p1.inAir){await hold(null);await update(33);continue;}
    const count=[...contacts.values()].filter(v=>v.h.attacker==="p1"&&v.h.kind==="hit").length,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA";
    if(jWait>0)jWait--;
    if(count<2){
     // The observed first input was D until T544, then J as the
     // dashing Naruto approached. Keep the lawful physical cross route;
     // the second J below is oriented to the actual new target side.
     if(count===0&&control.dashSelected&&r.tick<544){await hold("KeyD");await update(16);continue;}
     if(!jWait&&gap<=49&&r.p1.facing===Math.sign(dx)&&!r.p2.inAir&&!["jump","ground-u-fly"].includes(r.p2.pose)){await hold("KeyJ");await update(34);await hold(null);await update(34);jWait=3;continue;}
     if(gap>43||r.p1.facing!==Math.sign(dx)){await hold(toward);await update(gap>85?65:25);}else{await hold(null);await update(33);}
    }else{await hold("KeyD");await update(16);}
    continue;
   }
   if(control.selected){await hold(null);await update(16);continue;}
   if(dx<75)retreat=true;
   await hold(retreat?"KeyA":"KeyD");await update(16);
  }
 }finally{await hold(null);}
 await update(0);
 const control=await p.evaluate(()=>window.__cpuGroundUControl),media=await p.evaluate(()=>window.__firstNaturalMedia);
 const witness=latest?.narutoGroundUFx;
 const summary=r=>r&&{tick:r.tick,round:r.round,clock:r.clockTime,p1:r.p1,p2:r.p2,command:r.cpu,contacts:r.contacts,fx:r.effects,narutoGroundUShots:r.narutoGroundUShots,narutoGroundUFx:r.narutoGroundUFx,frozen:r.frozen};
 const status=boundary(current)||sourceStop?"BOUNDARY":done?"PASS":"INCONCLUSIVE";
 const info={status,scope:wall?"controlled legal Mode20 same-facing right-wall U, not unseeded natural run":"controlled legal Mode20 same-facing neutral U, not unseeded natural run",settings,mission,control,decision:summary(decision),last:summary(latest),done:summary(done),contacts:[...contacts.values()],
  frames:[...new Set(rows.map(r=>r.p2.frame))],witness,rows:rows.map(summary),phase:current.a?.phase,sourceStop,notice:current.notice,
  media,errors,external,...(wall?{wallTrace:wallTrace.map(summary),wallTail:wallTail.map(summary)}:{})};
 await save(info);
 if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(media.p2Inputs,[]);
 assert.equal(control.mission,1);assert(control.selected&&decision,"actual legal native zhao1 decision required");
 const roll=decision.cpu.decision.draws.find(d=>d.id==="zhao1");assert.equal(roll.roll,control.selected.roll);assert.equal(roll.threshold,.1);assert(roll.ok);
 assert.equal(control.selected.p1.facing,wall?1:-1);assert.equal(control.selected.p2.facing,wall?1:-1);
 if(status!=="PASS"){process.exitCode=status==="BOUNDARY"?2:3;}
 else{
  const cast=rows.filter(r=>r.p2.frame>=401&&r.p2.frame<=425);
  assert.deepEqual([...new Set(cast.map(r=>r.p2.frame))],Array.from({length:25},(_,i)=>401+i));
  const hits=[...contacts.values()].filter(v=>v.h.sourceAction==="naruto-ground-u"&&v.h.kind==="hit");
  assert.equal(hits.length,3);assert.deepEqual(hits.map(v=>v.h.hpAfter),[480,460,440]);
  assert(hits.every(v=>v.h.rawDamage===20&&v.h.hitType===1&&v.h.id==="zh1"&&v.h.hurtVelocity.x===(wall?3:-3)));
  const shot=rows.find(r=>r.narutoGroundUShots?.length);assert.equal(shot.p2.frame,408);
  assert.equal(shot.narutoGroundUShots[0].hold,59);
  // A new projectile can contact the wall-adjacent body in its birth
  // world step, before the first observable row. Require the full three
  // consumptions using the preceding row (or the signed F408 birth),
  // rather than requiring an impossible pre-contact render snapshot.
  const shotBeforeContact=rows.find(r=>r.tick===hits[0].tick-1)?.narutoGroundUShots?.[0];
  const birthContact=shot.tick===hits[0].tick;
  assert.deepEqual([...new Set(rows.flatMap(r=>r.narutoGroundUShots?.map(v=>v.left)??[]))],birthContact?[2,1,0]:[3,2,1,0]);
  if(birthContact){assert.equal(shot.p2.frame,408);assert.equal(shotBeforeContact,undefined);}
  for(const [i,v] of hits.entries()){
   const at=rows.find(r=>r.tick===v.tick),before=rows.find(r=>r.tick===v.tick-1),next=rows.find(r=>r.tick===v.tick+3);
   assert(at&&before&&next);
   const prior=before.narutoGroundUShots?.[0];
   assert.equal(prior?.left??(i===0&&birthContact?3:null),3-i);
   assert.equal(at.narutoGroundUShots[0].left,2-i);
   // Original #0 light-hit freeze lasts precisely three outer callbacks
   // including contact. No actor, ray, hit-gap or HP advancement while
   // frozen; the world opens again on the third following callback.
   const frozen=rows.filter(r=>r.tick>=v.tick&&r.tick<v.tick+3);
   assert.deepEqual(frozen.map(r=>r.tick),[v.tick,v.tick+1,v.tick+2]);
   assert(frozen.every(r=>r.frozen&&r.p1.frame===at.p1.frame&&r.p2.frame===at.p2.frame&&
      r.p1.x===at.p1.x&&r.p2.x===at.p2.x&&r.p1.hp===at.p1.hp&&r.p1.hitGap===4));
   for(const row of frozen)assert.deepEqual(row.narutoGroundUShots,at.narutoGroundUShots);
   assert.equal(next.frozen,false);
  }
  if(wall){
   assert(control.dashSelected);
   assert(wallTrace.some(r=>r.p2.pose==="dash"&&r.p2.frame>=35&&r.p2.frame<44));
   assert(control.selected.p1.isTouchSide&&decision.p1.isTouchSide);
   assert(hits.every(v=>v.h.wall&&v.p1.isTouchSide));
   assert.deepEqual(hits.map(v=>[v.h.bulletHitSpeedBefore,v.h.bulletHitSpeedAfter]),[[3,1.5],[1.5,.75],[.75,0]]);
   assert.deepEqual(hits.map(v=>rows.find(r=>r.tick===v.tick)?.narutoGroundUShots[0]?.vecX),[1.5,.75,0]);
   assert.equal(done.p1.hp,440);assert.equal(done.p2.hp,420);assert.equal((await read()).n.score,64);
   assert(Math.abs(done.p1.qi-18.4)<1e-8&&Math.abs(done.p2.qi-17.4)<1e-8);
  }else{
   assert.equal(done.p1.hp,440);assert.equal(done.p2.hp,500);assert.equal((await read()).n.score,0);
   assert(Math.abs(done.p1.qi-4.8)<1e-8&&Math.abs(done.p2.qi-11)<1e-8);
  }
  assert(media.uPaint.length>0);const sounds=media.audio.filter(v=>v.running&&!v.loop&&v.event==="start"&&v.tick>=cast[0].tick);
  assert.equal(sounds.filter(v=>v.samples===9891&&v.rate===22050&&v.channels===1).length,1);
  assert.equal(sounds.filter(v=>v.samples===7423&&v.rate===22050&&v.channels===1).length,3);
  assert(media.fx.some(v=>v.symbol===519));
 }
}finally{await browser.close();}
