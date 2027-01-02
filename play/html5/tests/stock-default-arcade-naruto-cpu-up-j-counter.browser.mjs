// Controlled legal Mode20 replay: original roster draw .1, one original skill2
// draw .003912 and normal pursuit only; not a natural random trial. No actor,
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
const reportPath=process.env.BVN_ARCADE_UP_J_REPORT,mainWall=process.env.BVN_NARUTO_UP_J_MAIN_WALL==="1",roofTrial=process.env.BVN_NARUTO_CPU_ROOF_DROP==="1"||process.env.BVN_NARUTO_CPU_ROOF_NEUTRAL==="1",jumpTrial=roofTrial||process.env.BVN_NARUTO_CPU_JUMP==="1",wallLift=process.env.BVN_NARUTO_UP_J_WALL_LIFT==="1",wall=wallLift||process.env.BVN_NARUTO_UP_J_WALL==="1";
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
 const skillLine=lines.findIndex(l=>l.includes('sample(k,prob("skill"'))+1,moveLine=lines.findIndex(l=>l.includes('const pursue=moveFrame<60||sample("move"'))+1,jumpLine=lines.findIndex(l=>l.includes('const jump=sample("jump"'))+1,dropLine=lines.findIndex(l=>l.includes('const jumpDown=sample("jump-down"'))+1;
 assert(skillLine>0&&moveLine>0&&jumpLine>0&&dropLine>0);
 await p.addInitScript(({skillLine,moveLine,jumpLine,dropLine,marker,body,wall,jumpTrial,roofTrial,mainWall})=>{
  Error.stackTraceLimit=50;
  const native=Math.random,control={mission:0,source:0,high:0,move:0,selected:null,roofIdleFirst:null,roofDropSelected:null};
  let tick=-1,h=0;
  const rect=(r,a)=>({left:a.x+(a.facing===1?r.x:-r.x-r.width),right:a.x+(a.facing===1?r.x+r.width:-r.x),top:a.y+r.y,bottom:a.y+r.y+r.height});
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  Math.random=()=>{
   const stack=Error().stack??"";
   if(stack.includes("initSingle")&&!control.mission){control.mission++;return .1;}
   const a=window.bvnStockArcadeEvidence,g=window.bvnLocalDuelEvidence,r=g?.rows?.at(-1);
   if(a?.phase!=="active"||a?.mission?.index!==0||a.mission.p2.fighter!=="naruto"||a.mission.aiLevel!==1||!stack.includes("stock-arcade-level1-neutral.mjs"))return native();
   control.source++;
   if(stack.includes("stock-arcade-level1-neutral.mjs:"+moveLine+":")&&!control.selected){control.move++;return .04;}
   if(roofTrial&&!control.roofDropSelected&&stack.includes("stock-arcade-level1-neutral.mjs:"+dropLine+":")&&r&&r.sourceActionOpen&&
      r.p2.pose==="idle"&&r.p2.frame===1&&r.p2.platformContact&&Math.abs(r.p2.platformContact.y-458.95)<1e-6&&r.p2.y===r.p2.platformContact.y&&
      r.p1.pose==="idle"&&r.p1.y===570&&r.p1.facing!==r.p2.facing&&r.cpu?.phase==="naruto-jump-roof-neutral"&&r.cpu?.decision?.action==="roof-idle"){
     control.roofIdleFirst??=r.tick;
     if(r.tick>=control.roofIdleFirst+4){control.roofDropSelected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.01};return .01;}
   }
   if(jumpTrial&&!control.selected&&stack.includes("stock-arcade-level1-neutral.mjs:"+jumpLine+":")&&r&&r.sourceActionOpen&&r.round===1&&
      r.p1.pose==="walk"&&r.p2.pose==="walk"&&r.p1.actionState===0&&r.p2.actionState===0&&r.p1.facing===-1&&r.p2.facing===-1&&
      r.p1.x>=130&&r.p1.x<=160&&r.p2.x>=155&&r.p2.x<=195&&r.p2.x-r.p1.x>=20&&r.p2.x-r.p1.x<=52&&
      !r.p1.isTouchSide&&!r.p2.isTouchSide&&!r.p1.inAir&&!r.p2.inAir){
    control.selected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.0007039435480376};return control.selected.roll;
   }
   if(!jumpTrial&&stack.includes("stock-arcade-level1-neutral.mjs:"+skillLine+":")&&r){
    if(tick!==r.tick){tick=r.tick;h=0;}
    h++;
    if(!control.selected&&r.sourceActionOpen&&r.round===1&&r.p1.pose==="walk"&&r.p2.pose==="walk"&&r.p1.actionState===0&&r.p2.actionState===0&&r.p1.facing===1&&r.p2.facing===-1&&r.p2.x-r.p1.x>=38&&r.p2.x-r.p1.x<=47&&r.p1.x>=100&&r.p1.x<=300&&r.p1.y===570&&r.p2.y===570&&!r.p1.isTouchSide&&!r.p2.isTouchSide&&h===1&&overlaps(rect(marker,r.p2),rect(body,r.p1))){
      control.selected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.006594461081232517};return control.selected.roll;
    }
   }
   control.high++;return .95;
  };
  Object.defineProperty(window,"__cpuUpJControl",{get:()=>control});
 },{skillLine,moveLine,jumpLine,dropLine,marker:readOriginalNarutoNeutralRange("skill2"),body:readStockFirstJFrame("ichigo",1).body,wall,jumpTrial,roofTrial,mainWall});
 await p.addInitScript(()=>{
  const media={audio:[],fx:[],paintCount:0,p2Inputs:[],keys:[],upJPaint:[],normalJumpPaint:[],jumpMediaPaint:[],hurtPaint:[],audioResume:[]},started=new WeakMap();
  const snap=()=>{
   const a=window.bvnStockArcadeEvidence,c=window.bvnStockCandidateIntro?.ground,n=window.bvnLocalDuelEvidence?.rows?.at(-1),r=c??n;
   return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
  };
  const resumes=new WeakMap();let nextId=0;
  const nativeResume=AudioContext.prototype.resume;
  AudioContext.prototype.resume=function(...args){
    let id=resumes.get(this);if(id==null){id=++nextId;resumes.set(this,id);}
    media.audioResume.push({...snap(),id,kind:"request",state:this.state,stack:Error().stack?.split("\n").slice(1,5)});
    const result=Reflect.apply(nativeResume,this,args);result.then(()=>media.audioResume.push({...snap(),id,kind:"resolved",state:this.state}),()=>media.audioResume.push({...snap(),id,kind:"rejected",state:this.state}));return result;
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   const ret=Reflect.apply(draw,this,[im,...args]);
   if(this.canvas.id==="duel"){
    media.paintCount++;
    if(im.width===52&&im.height===160&&args.length===8)media.hurtPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===512&&im.height===160&&args.length===8&&media.upJPaint.length<3000)media.upJPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===47&&im.height===519&&args.length===8)media.normalJumpPaint.push({...snap(),source:args.slice(0,4)});
    if(args.length===8&&(im.width===342&&im.height===22||im.width===333&&im.height===17))media.jumpMediaPaint.push({...snap(),kind:im.width===342?"launch":"land",source:args.slice(0,4)});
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
 let last=0,latest=null,held=null,retreat=false,current=w,decision=null,done=null,mainHit=null,mainTurn=false,setupJ=false,settledAudio=false;
 const rows=[],contacts=new Map();
 function ingest(r){for(const row of r.n?.rows??[]){if(row.tick<=last)continue;last=row.tick;latest=row;assert.equal(row.p2HumanInput,false);
  if(row.cpu?.decision?.action===(jumpTrial?"jump":"skill2"))decision??=row;
  for(const h of row.contacts??[]){const id=[row.tick,h.kind,h.sourceAction,h.id,h.sourceFrame].join(":");if(!contacts.has(id))contacts.set(id,{tick:row.tick,h,p1:row.p1,p2:row.p2});}
  if(decision||row.p2.frame>=290&&row.p2.frame<=327)rows.push(row);
  if(decision&&row.p2.pose==="idle"&&row.p1.pose==="idle"&&rows.some(r=>r.p2.pose==="hurt"))done=row;
  if(mainWall){mainHit??=[...contacts.values()].find(v=>v.h.id==="kj22"&&v.h.wall===true&&v.h.kind==="hit");if(mainHit&&row.tick===mainHit.tick+10&&!row.frozen)done=row;}
  const e=row.effects?.narutoUpJ;
  if(!roofTrial&&jumpTrial&&decision&&row.p2.pose==="idle"&&row.p2.frame===1&&row.p2.jumpEvidence?.event==="idle"&&rows.some(r=>r.p2.jumpEvidence?.event==="launch"))done=row;
  if(roofTrial&&decision&&row.p2.pose==="idle"&&row.p2.frame===1&&row.p2.y===570&&row.p2.jumpEvidence?.event==="idle"&&rows.some(r=>r.p2.jumpEvidence?.event==="drop"))done=row;
  if(!mainWall&&!jumpTrial&&decision&&row.p2.pose==="idle"&&row.p1.pose==="idle"&&!row.p1.inAir&&row.p1.actionState===0&&e?.events.filter(x=>x.kind==="remove").length===2&&e.clones.length===0)done=row;
 }}
 async function update(ms){if(ms)await p.clock.runFor(ms);current=await read(last);check();ingest(current);if(!settledAudio&&[...contacts.values()].some(x=>x.h.kind==="hit"&&x.h.sourceAction==="ichigo-j-vs-naruto-up-j")){settledAudio=true;await sleep(150);}}
 async function hold(key){if(held===key)return;if(held)await p.keyboard.up(held);held=key;if(key)await p.keyboard.down(key);}
 try{
  await update(16);
  for(let i=0;i<1400&&!done&&!boundary(current)&&!sourceStop;i++){
   const r=latest,control=await p.evaluate(()=>window.__cpuUpJControl);
   if(!r?.sourceActionOpen||r.frozen){await hold(null);await update(16);continue;}
   const dx=r.p2.x-r.p1.x;
   if(control.selected){if(!setupJ){setupJ=true;await hold("KeyJ");await sleep(300);await update(34);await hold(null);}else await hold(null);await update(16);continue;}
   if(!mainTurn){if(r.p1.x<=88){mainTurn=true;await hold(null);}else await hold("KeyA");await update(16);continue;}
   if(dx>116){await hold(null);await update(16);continue;}
   if(r.p1.facing!==1||dx>44){await hold("KeyD");await update(16);continue;}
   await hold("KeyD");await update(16);
  }
 }finally{await hold(null);}
 await update(0);
 const control=await p.evaluate(()=>window.__cpuUpJControl),media=await p.evaluate(()=>window.__firstNaturalMedia);
 const witness=latest?.effects?.narutoUpJ;
 const summary=r=>r&&{tick:r.tick,round:r.round,clock:r.clockTime,p1:r.p1,p2:r.p2,command:r.cpu,contacts:r.contacts,fx:r.effects,narutoUpJ:r.effects?.narutoUpJ,frozen:r.frozen};
 const wallHit=[...contacts.values()].find(r=>r.h.sourceAction==="naruto-cpu-up-j"&&r.h.id==="kj24"&&r.h.wall===true);
 const wallThaw=wallHit&&rows.find(r=>r.tick>wallHit.tick&&!r.frozen),wallThawComplete=wallThaw&&rows.some(r=>r.tick===wallThaw.tick+7);
 const lifted=[...contacts.values()].find(r=>r.h.sourceAction==="naruto-cpu-up-j"&&r.h.id==="kj25"&&r.h.wall===true);
 const liftThaw=lifted&&rows.find(r=>r.tick>lifted.tick&&!r.frozen),liftThawComplete=liftThaw&&rows.some(r=>r.tick===liftThaw.tick+6);
 const status=mainWall&&done?"PASS_MAIN_WALL_SLICE":roofTrial&&done?"PASS_ROOF_DROP":jumpTrial&&done?(sourceStop?"PASS_JUMP_WITH_LATER_BOUNDARY":"PASS"):wallLift&&liftThawComplete?(done?"PASS":"PASS_WALL_LIFT_WITH_LATER_BOUNDARY"):wall&&!wallLift&&wallThawComplete?(done?"PASS":"PASS_WALL_SLICE_WITH_LATER_BOUNDARY"):boundary(current)||sourceStop?"BOUNDARY":done?"PASS":"INCONCLUSIVE";
 const info={status,scope:mainWall?"controlled original COM1 Naruto main kj2→kj22 true wall before detached spawn, mixed primary and owner recoil clocks":roofTrial?"controlled legal original Naruto roof drop after genuine prior jump, exact FloorVO and native original AI draw, common F69 drop and landing":jumpTrial?"controlled legal COM1 ordinary Naruto ground K, source air steering and single landing only, no natural RNG claim":wallLift?"controlled legal Mode20 #236 true wall and subsequent same cast #249 true wall lift and full recovery, not an unseeded natural run":wall?"controlled legal Mode20 initial W+J true left wall #236 F14/15 and main owner recoil only, not an unseeded natural run":"controlled legal Mode20 opposing direction W+J startup intercepted by actual J, not unseeded natural run",settings,mission,control,decision:summary(decision),last:summary(latest),done:summary(done),contacts:[...contacts.values()],
  frames:[...new Set(rows.map(r=>r.p2.frame))],witness,rows:rows.map(summary),phase:current.a?.phase,sourceStop,notice:current.notice,
  media,errors,external};
 await save(info);
 if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(media.p2Inputs,[]);
 assert.equal(control.mission,1);assert(control.selected&&decision,"actual legal native action decision required");
 assert.equal(control.selected.p1.facing,1);assert.equal(control.selected.p2.facing,-1);
 if(status!=="PASS")process.exitCode=2;
 else {
  const actual=[...contacts.values()].filter(x=>x.h.kind==="hit"&&x.h.attacker==="p1"&&x.h.target==="p2");
  assert.equal(actual.length,1);const c=actual[0],h=c.h;
  assert.equal(h.sourceFrame,131);assert.equal(h.rawDamage,40);assert.equal(h.hpBefore-h.hpAfter,40);assert.equal(h.hitType,1);assert.deepEqual(h.hurtVelocity,{x:3,y:0});
  assert.equal(c.p2.frame,1033);assert.equal(c.p2.hp,460);assert(Math.abs(c.p1.qi-6.8)<1e-6&&Math.abs(c.p2.qi-3.2)<1e-6);
  assert(!c.p1.isTouchSide&&!c.p2.isTouchSide);
  const freeze=rows.filter(x=>x.tick>=c.tick&&x.tick<c.tick+3);assert.equal(freeze.length,3);assert(freeze.every(x=>x.frozen));assert(rows.some(x=>x.tick===c.tick+3&&!x.frozen));
  assert(media.hurtPaint.some(x=>x.tick>=c.tick-1));assert(media.fx.some(x=>x.symbol===519&&x.tick>=c.tick-1));
  assert(media.upJPaint.length>0&&media.audio.some(x=>x.event==="start"&&x.samples===8064&&x.rate===44100&&x.tick>=decision.tick-1));
  const actualAudio=media.audio.filter(x=>x.phase==="active"&&x.event==="start"&&x.tick>=decision.tick-1);
  assert.deepEqual(actualAudio.map(x=>[x.samples,x.rate,x.channels]),[[8064,44100,1],[7423,22050,1]]);
  assert(actualAudio.every(x=>x.running&&Math.abs(x.tick-c.tick)<=1));
  assert(rows.filter(x=>x.tick>=c.tick).every(x=>!(x.effects?.narutoUpJ?.clones?.length)&&!(x.effects?.narutoUpJ?.events??[]).some(e=>e.kind==="spawn")));
  assert(done&&done.p1.frame===1&&done.p2.frame===1&&done.p1.hp===500&&done.p2.hp===460);
 }
}finally{await browser.close();}
