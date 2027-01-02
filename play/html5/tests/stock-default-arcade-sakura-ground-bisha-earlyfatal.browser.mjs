// Controlled native Mode20. Original ordinary Sakura, real combat builds Qi.
// Control only legal AI lotteries; no actor/HP/Qi/position/clock injection.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {readArcadeCandidateNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const reportPath=process.env.BVN_ARCADE_SAKURA_BISHA_REPORT;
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
 const lines=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n");
 const skillLine=lines.findIndex(l=>l.includes('for(const k of available)if(sample(k,'))+1,superLine=lines.findIndex(l=>l.includes('if(sample(k,threshold)&&target.isAllowBeHit'))+1,moveLine=lines.findIndex(l=>l.includes('const pursue=moveFrame<60||sample("move"'))+1;
 assert(skillLine>0&&superLine>0&&moveLine>0);
 await p.addInitScript(({skillLine,superLine,moveLine,groundU,bisha,body})=>{
  Error.stackTraceLimit=50;const native=Math.random,c={mission:0,casts:[],super:null};let tick=-1,n=0,j=0;
  const rect=(r,a)=>({left:a.x+(a.facing===1?r.x:-r.x-r.width),right:a.x+(a.facing===1?r.x+r.width:-r.x),top:a.y+r.y,bottom:a.y+r.y+r.height});
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  Math.random=()=>{
   const stack=Error().stack??"";
   if(stack.includes("initSingle")&&!c.mission){c.mission++;return .5;}
   const a=window.bvnStockArcadeEvidence,g=window.bvnStockCandidateIntro?.ground;
   if(a?.phase!=="candidate-active"||a.mission?.index!==0||a.mission?.p2.fighter!=="sakura"||!stack.includes("sampleArcadeCandidateNeutral"))return native();
   if(stack.includes("stock-arcade-candidate-ai.mjs:"+moveLine+":")&&!c.super)return .04;
   if(g&&g.tick!==tick){tick=g.tick;n=0;j=0;}
   if(g&&stack.includes("stock-arcade-candidate-ai.mjs:"+skillLine+":")){
    n++;if(g.p1.hp>120&&g.p1.x>=190&&g.p1.x<=810&&g.p1.y===570&&g.p2.y===570&&g.p1.hittable&&g.p2.hittable&&
       ["idle","walk"].includes(g.p1.pose)&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)>=22&&Math.abs(g.p1.x-g.p2.x)<=57&&
       n===(g.p2.pose==="walk"?2:3)&&overlaps(rect(groundU,g.p2),rect(body,g.p1))){
       c.casts.push({tick:g.tick,p1:g.p1,p2:g.p2,roll:.001});return .001;
    }
   }
   if(g&&stack.includes("stock-arcade-candidate-ai.mjs:"+superLine+":")){
    j++;if(!c.super&&j===1&&g.p2.qi>=100&&g.p1.hp>30&&g.p1.hp<=60&&g.p1.x<=14&&g.p1.isTouchSide&&g.p2.x>g.p1.x&&g.p2.x<=49&&
       g.p1.facing===-1&&g.p2.facing===-1&&g.p1.hittable&&g.p2.hittable&&g.p1.grounded&&g.p2.grounded&&["idle","walk"].includes(g.p1.pose)&&["idle","walk"].includes(g.p2.pose)&&overlaps(rect(bisha,g.p2),rect(body,g.p1))){
       c.super={tick:g.tick,p1:g.p1,p2:g.p2,roll:.001};return .001;
    }
   }
   return .95;
  };Object.defineProperty(window,"__sakuraBishaControl",{get:()=>c});
 },{skillLine,superLine,moveLine,groundU:readArcadeCandidateNeutralGrant("sakura","zhao1").body,bisha:readArcadeCandidateNeutralGrant("sakura","bisha").body,body:readStockFirstJFrame("ichigo",1).body});
 await p.addInitScript(()=>{
  const media={audio:[],fx:[],paintCount:0,p2Inputs:[],keys:[],sakuraBishaPaint:[],facePaint:[],enhancedPaint:[]},started=new WeakMap();
  const snap=()=>{
   const a=window.bvnStockArcadeEvidence,c=window.bvnStockCandidateIntro?.ground,n=window.bvnLocalDuelEvidence?.rows?.at(-1),r=c??n;
   return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   const ret=Reflect.apply(draw,this,[im,...args]);
   if(this.canvas.id==="duel"){
    media.paintCount++;
    if(im.width===1600&&im.height===1200&&args.length===8&&args[2]===800&&args[3]===600)media.enhancedPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===256&&im.height===2323&&args.length===8)media.sakuraBishaPaint.push({...snap(),source:args.slice(0,4)});
    if(im.width===169&&im.height===120)media.facePaint.push({...snap(),args});
    if(im.width===3210&&im.height===1444&&args.length===8)media.fx.push({...snap(),symbol:217,source:args.slice(0,4)});
    if(this.globalCompositeOperation==="lighter"&&args.length===8){
     const symbol=({"116x605":519,"59x184":662,"197x1773":651,"738x424":842,"59x185":690,"756x756":679})[im.width+"x"+im.height];
     if(symbol&&(media.fx.length<512||symbol===679))media.fx.push({...snap(),symbol,source:args.slice(0,4)});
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
 assert.deepEqual(await prefs(),prior);
 // Apply the actual original default LIFE100/TIME60/COM1 through menu.
 for(let i=0;i<9;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(32);
 const applied=await prefs();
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
 console.error("Controlled original draw:",mission.p2.fighter);assert.equal(mission.p2.fighter,"sakura");
 w=await wait(r=>r.a?.phase===activePhase||boundary(r),"original selected opponent first opening");
 if(w.a.phase!==activePhase){
  await save({status:"BOUNDARY",settings,mission,arcade:w.a,notice:w.notice,sourceStop,reason:w.c?.ground?.reason??w.n?.last?.cpu?.reason??null,errors,external});
  process.exitCode=2;
 }else{
  assert.equal(w.a.loaded.jobs,6);
  if(naruto)assert.deepEqual([w.n.scope,w.n.mode,w.n.scene],["stock-mode20-naruto-first-stage",20,"muyecun"]);
  else assert.equal(w.c.id,mission.p2.fighter);
  let current=w,latest=null,last=-1,held=null,elapsed=0,firstDecision=null,lastRound=0,jWait=0;
  const rounds=new Map(),contacts=new Map(),trace=[],tail=[],inputLog=[],bishaRows=[],koRows=[];
  const serialize=r=>r&&{tick:r.tick,round:r.round,clock:r.clock,clockSnapshot:r.clockSnapshot,phase:r.phase,open:r.open,frozen:r.frozen,p1:r.p1,p2:r.p2,command:r.command,reason:r.reason,result:r.result,score:r.score,contacts:r.contacts,sakuraBisha:r.sakuraBisha};
  const stopFor=r=>boundary(r)||r.a?.series;
  function observe(r){
    if(!r||!r.p1||!r.p2)return;
    assert.deepEqual([r.p1.id,r.p2.id],["ichigo",mission.p2.fighter]);
    latest=r;
    const state=rounds.get(r.round)??{round:r.round,start:null,outcome:null,contacts:0};
    rounds.set(r.round,state);
    if(!state.start&&r.open){
      state.start=serialize(r);
      if(r.clock===60)assert.deepEqual([r.p1.hp,r.p2.hp],[1000,1000]);
    }
    if(!state.outcome&&r.result?.outcome&&r.phase!=="battle")
      state.outcome={tick:r.tick,clock:r.clock,p1hp:r.p1.hp,p2hp:r.p2.hp,result:r.result,phase:r.phase};
    firstDecision??=r.command?serialize(r):null;
    if(r.p2.active==="sakura-bisha"&&bishaRows.at(-1)?.tick!==r.tick)bishaRows.push(serialize(r));
    if(r.phase==="ko-result"&&koRows.at(-1)?.tick!==r.tick)koRows.push({tick:r.tick,round:r.round,clock:r.clock,frozen:r.frozen,p1:r.p1,p2:r.p2,result:r.result,sakuraBisha:r.sakuraBisha});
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
   command:g.decisions?.at(-1)??null,reason:g.reason,result:g.settle,score:g.score,contacts:g.contacts??[],sakuraBisha:g.sakuraBisha}:null;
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
   // Acquire Qi through genuine original U casts and real damage, then walk
   // toward the real left wall, mirror of the observed R2 right-wall boundary.
   for(let i=0;i<6000&&elapsed<250000&&!stopFor(current)&&!latest?.reason;i++){
    const r=latest;if(r?.round===2&&r.open)break;if(!r||!r.open||r.frozen){await hold(null);await update(16);continue;}
    if(r.p2.active==="sakura-bisha"){await hold(null);await update(16);continue;}
    if(bishaRows.length){if(neutral(r.p1)&&neutral(r.p2))break;await hold(null);await update(16);continue;}
    if(!neutral(r.p1)){await hold(null);await update(16);continue;}
    if(r.p2.qi>=100&&r.p1.hp<=60){await hold("KeyA");await update(16);continue;}
    if(r.p2.active==="sakura-zhao1"){await hold(null);await update(16);continue;}
    const dx=r.p2.x-r.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA";
    if(r.p1.x<230){await hold("KeyD");await update(16);continue;}
    if(r.p1.x>760){await hold("KeyA");await update(16);continue;}
    await hold(gap>42||r.p1.facing!==Math.sign(dx)?toward:null);await update(16);
    if(i%180===0)console.error("Sakura I charge real",i,r.round,r.clock,r.p1.hp,r.p2.qi);
   }
  }finally{await hold(null);}
  await update(0);
  assert.deepEqual(await prefs(),applied);assert.deepEqual(external,[]);check();
  let phase=current.a?.phase,series=current.a?.series,route=null;
  const evidence=await p.evaluate(()=>window.__firstNaturalMedia);
  assert.deepEqual(evidence.p2Inputs,[]);
  assert(evidence.keys.every(k=>["KeyA","KeyD","KeyJ"].includes(k.code)));
  const control=await p.evaluate(()=>window.__sakuraBishaControl);
  const special=[...contacts.values()].filter(x=>x.hit.sourceAction==="sakura-bisha");
  const light=special.filter(x=>x.hit.id==="bs1"),heavy=special.filter(x=>x.hit.id==="bs");
  const why=sourceStop??latest?.reason;
  const fatal=light.find(x=>x.hit.kind==="ko"&&x.hit.frame===608);
  const passed=!!fatal&&light[0]?.hit.frame===604&&light[0]?.hit.hpBefore===40&&light[0]?.hit.hpAfter===10&&fatal.hit.hpBefore===10&&fatal.hit.hpAfter===0&&latest?.round===2&&latest.open&&!why;
  const status=passed?"PASS_FATAL_ROUND_FLOW":boundary(current)||why?"BOUNDARY":"INCONCLUSIVE";
  const receipt={status,scope:"controlled original Sakura I real charge to low HP then true left wall mid-cast fatal contact, no HP/Qi/actor/clock injection",settings,mission,control,loaded:w.a.loaded,elapsed,rounds:[...rounds.values()],contacts:[...contacts.values()],firstDecision,last:serialize(latest),trace,tail,bishaRows,koRows,inputs:inputLog,phase:current.a?.phase,sourceStop,reason:latest?.reason??sourceStop,notice:current.notice,media:evidence,errors,external};
  await save(receipt);
  if(!passed){process.exitCode=2;}else{
  assert(control.super&&control.super.p2.qi>=100&&control.super.p1.isTouchSide);
  assert(bishaRows.length>0);
  const enter=bishaRows[0],cinema=bishaRows.filter(r=>r.p2.casterOnly),after=bishaRows.find(r=>r.p2.frame===583),check=bishaRows.find(r=>r.p2.frame===588);
  assert(enter.p2.qi<=control.super.p2.qi&&Math.abs(enter.p2.qi-(control.super.p2.qi-100))<1e-6);
  assert(cinema.length>=30&&after&&check&&cinema.every(r=>r.clock===cinema[0].clock&&r.p1.x===cinema[0].p1.x&&r.p1.hp===cinema[0].p1.hp&&r.p2.x===cinema[0].p2.x));
  assert(cinema[0].p2.frame===560&&cinema.at(-1).p2.frame===582);
  assert(check.p2.checker&&check.p2.vecX===18*control.super.p2.facing);
  assert(evidence.facePaint.length>0&&evidence.sakuraBishaPaint.length>0&&evidence.fx.some(x=>x.symbol===842));
  assert(evidence.audio.some(x=>x.phase==="candidate-active"&&x.event==="start"&&x.samples===13248&&x.rate===11025&&x.channels===1&&x.tick>=enter.tick));
  assert(light.length>=2&&light.every(x=>x.hit.hitType===4&&x.hit.frame>=603&&x.hit.frame<=615&&x.hit.hitVO.power===30&&x.hit.recoil===0));
  assert(light.every((x,i)=>!i||x.hit.frame-light[i-1].hit.frame>=4));assert.equal(heavy.length,1);
  assert(special.every(x=>x.hit.attacker==="p2"&&x.hit.target==="p1"&&Math.abs(x.p2.qi-enter.p2.qi)<1e-6));
  assert(evidence.fx.some(x=>x.symbol===690));
  const h=fatal.hit;assert(h.kind==="ko"&&h.hitType===4&&h.frame===608&&h.hpBefore===10&&h.hpAfter===0&&h.hurtVelocity.x===0&&h.hurtVelocity.y===0&&h.wall&&h.recoil===0);
  assert(evidence.enhancedPaint.length>0);
  assert.deepEqual(special.map(x=>[x.hit.frame,x.hit.kind,x.hit.hpBefore,x.hit.hpAfter,!!x.hit.hpLocked]),[[604,"hit",40,10,false],[608,"ko",10,0,false],[612,"hit",0,0,true],[616,"hit",0,0,true]]);
  assert(light[2].hit.hitType===4&&heavy[0].hit.hitType===5&&heavy[0].hit.hitVO.power===200&&heavy[0].hit.hurtVelocity.x===-10&&heavy[0].hit.hurtVelocity.y===-10&&heavy[0].hit.recoil===14);
  assert(koRows.some(x=>x.result?.ko?.lockedFrame===612)&&koRows.some(x=>x.result?.ko?.lockedFrame===616));
  assert(evidence.fx.some(x=>x.symbol===679&&x.tick>=heavy[0].tick-1));
  const pcm=(samples,rate,tick)=>evidence.audio.filter(a=>a.event==="start"&&a.samples===samples&&a.rate===rate&&a.channels===1&&a.tick>=tick);
  assert.equal(pcm(16128,22050,light[0].tick-1).length,3);
  assert.equal(pcm(57152,22050,fatal.tick).length,1);
  assert.equal(pcm(70905,22050,heavy[0].tick-1).length,1);
  assert.equal(pcm(9216,11025,heavy[0].tick-1).length,1);
  assert.equal(pcm(11635,22050,heavy[0].tick-1).length,0);
  assert(Math.abs(heavy[0].p1.qi-(light[0].p1.qi+2.4+2.4+16))<1e-6);
  assert(koRows.length>0&&koRows.every(x=>x.p1.hp===0&&Math.abs(x.p2.qi-enter.p2.qi)<1e-6));
  assert(koRows.some(x=>x.result?.ko?.locked&&x.p1.frame===777&&x.p2.frame===608));
  assert(koRows.some(x=>x.result?.ko?.enhancedBackground?.symbolId===712));
  assert(koRows.some(x=>x.result?.ko?.announcer?.soundId===2217&&x.result.ko.announcer.status==="unavailable"));
  assert(koRows.some(x=>x.p1.actionState===30));
  assert(koRows.some(x=>x.result?.pose?.id==="sakura"&&x.result.p2Wins===1));
  assert.deepEqual([latest.round,latest.p1.hp,latest.p2.hp,latest.clock],[2,1000,1000,60]);
  assert.equal(latest.result.p2Wins,1);
  }

 }
}finally{await browser.close();}
