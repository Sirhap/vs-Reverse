// Real default Mode20 menu/APPLY and signed opposite-faction first stage.
// A one-shot read-only source breakpoint snapshots the game's actual decision
// after its own RNG calls. No Math.random replacement, controlled tape, mission
// construction, localStorage writes, or actor mutation is performed by the test.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const configured=Number(process.env.BVN_ARCADE_DIFFICULTY??"1");assert([1,6].includes(configured));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try {
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const p=await context.newPage(),errors=[],sampled=[];
 p.on("pageerror",e=>errors.push(e.message));
 await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.addInitScript(()=>{
  const audio=[],start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer?.length)audio.push({length:this.buffer.length,rate:this.buffer.sampleRate,channels:this.buffer.numberOfChannels,loop:this.loop,running:this.context.state==="running"});
   return Reflect.apply(start,this,args);
  };
  Object.defineProperty(window,"__difficultyAudio",{get:()=>audio.slice()});
 });
 // Read-only instrumentation uses the already-running normal bundle. Set a
 // one-shot break on the statement immediately after the real source sample.
 const moduleUrl=new URL("core/stock-arcade-bleach-ground.mjs",url).href;
 const source=await (await fetch(moduleUrl)).text();
 const line=source.split("\n").findIndex(s=>s.includes('if(!next){reason="bleach-first-ai"'));
 assert(line>0&&source.split("\n")[line-1].includes("sampleArcadeBleachFirstNeutral"));
 const cdp=await context.newCDPSession(p);
 await cdp.send("Debugger.enable");
 const bp=await cdp.send("Debugger.setBreakpointByUrl",{lineNumber:line,url:moduleUrl});
 let observerError=null;
 cdp.on("Debugger.paused",async event=>{
  try{
   if(event.hitBreakpoints?.includes(bp.breakpointId)){
    const result=await cdp.send("Debugger.evaluateOnCallFrame",{
     callFrameId:event.callFrames[0].callFrameId,
     expression:'({tick:ctx.tick,level:mission.aiLevel,mode:20,cpu:{id:a.id,pose:a.pose,state:a.actionState,x:a.x,y:a.y,facing:a.facing,energy:a.energy},target:{id:b.id,pose:b.pose,state:b.actionState,x:b.x,y:b.y,facing:b.facing},decision:next?{action:next.action,left:next.left,right:next.right,inRange:next.inRange,draws:next.draws}:null})',
     returnByValue:true,silent:true,throwOnSideEffect:true});
    if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));
    sampled.push(result.result.value);
    await cdp.send("Debugger.removeBreakpoint",{breakpointId:bp.breakpointId});
   }
  }catch(e){observerError=String(e);try{await cdp.send("Debugger.removeBreakpoint",{breakpointId:bp.breakpointId});}catch{}}
  finally{await cdp.send("Debugger.resume").catch(()=>{});}
 });
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);assert((await p.goto(url.href)).ok());
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(f,why,{step=20,limit=1800}={}){let r;for(let i=0;i<limit;i++){
  r=await read();assert.deepEqual(errors,[]);if(observerError)throw Error(observerError);if(f(r))return r;await p.clock.runFor(step);await sleep(4);
 }throw Error(why+" "+JSON.stringify({phase:r?.a?.phase,title:r?.t?.phase,notice:r?.notice,reason:r?.g?.ground?.reason}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r);await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=r=>{assert(r);return tap(r.x+r.width/2,r.y+r.height/2);};
 const row=async key=>mid((await read()).t.rows.find(r=>r.key===key));
 await wait(r=>r.t?.boot?.phase==="logo"||r.t?.boot?.button,"signed boot assets");
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);
 await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");
 await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);await wait(r=>r.t.menuInput,"menu");
 // Apply from the actual COM LEVEL row, then return to title. Never assign the
 // persisted configuration from test code.
 await row("option");await p.clock.runFor(220);await row("option");await p.clock.runFor(1150);
 const settings=()=>p.evaluate(()=>window.bvnStockTitleEvidence.settings);
 assert.equal((await settings()).values.AI_level,1);
 await p.keyboard.press("s");await p.keyboard.press("s");
 for(const k of configured===6?["a"]:["d","a"])await p.keyboard.press(k);
 await p.clock.runFor(32);assert.equal((await settings()).values.AI_level,configured);
 assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),null);
 for(let i=0;i<7;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(32);
 assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),String(configured));
 await wait(r=>r.t?.titleInput,"APPLY returns title");await tap(396,300);await wait(r=>r.t?.menuInput,"menu after APPLY");
 await row("single");await wait(r=>r.t.section==="single"&&r.t.rows.some(x=>x.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await row("arcade");await p.clock.runFor(230);if((await read()).t.phase==="ready")await row("arcade");}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice?.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","tutorial retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"Mode20 selection");
 await tap(750,125);await tap(750,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Naruto choice");
 assert.deepEqual(w.s.fighterChoices,["naruto"]);await tap(40,125);
 w=await wait(r=>r.a?.mission,"native mission initialization");
 const mission=w.a.mission;assert.equal(mission.aiLevel,configured);assert.equal(mission.p1.fighter,"naruto");
 assert(["uryuu","chad","ichigo_zero"].includes(mission.p2.fighter));assert.equal(mission.map,"jianchang");
 w=await wait(r=>r.a?.phase==="bleach-first-active"||r.a?.phase?.includes("boundary")||r.a?.phase==="loading-failed","source intro");
 assert.equal(w.a.phase,"bleach-first-active",JSON.stringify({phase:w.a.phase,notice:w.notice}));
 w=await wait(r=>sampled.length>0&&r.g?.ground?.decisions?.length>0||r.a?.phase?.includes("boundary"),"actual CPU source decision");
 assert.equal(sampled.length,1);const s=sampled[0],d=s.decision;assert(d);
 assert.equal(s.level,configured);assert.equal(s.cpu.id,mission.p2.fighter);
 assert.equal(s.target.id,"naruto");assert.equal(s.target.state,0);assert.equal(s.cpu.state,0);
 assert.equal(Math.sign(s.target.x-s.cpu.x),s.cpu.facing);
 const find=key=>d.draws.find(e=>e.key===key);
 const attack=find("attack"),dash=find("dash"),jump=find("jump");
 assert.equal(attack.threshold,configured===1?.5:10);
 assert.equal(dash.threshold,Math.abs(s.cpu.x-s.target.x)>200&&s.cpu.energy>=40&&s.cpu.facing!==s.target.facing?(configured===1?.5:9):0);
 assert.equal(jump.threshold,configured===1?.01:0);
 assert(d.draws.every(e=>e.pass===(e.roll*10<e.threshold)&&e.roll>=0&&e.roll<1));
 const live=w.g.ground,record=live.decisions.find(x=>x.tick===s.tick);
 assert(record&&record.action===d.action,"actual host consumes original sampled command");
 const audio=await p.evaluate(()=>window.__difficultyAudio);
 assert(w.g.hud&&w.g.opening&&w.g.finished&&w.g.playable);
 assert(audio.some(v=>v.loop&&v.running&&v.channels===2));
 console.log(JSON.stringify({configured,mission:mission.aiLevel,mode:20,cpu:s.cpu,target:s.target,tick:s.tick,
  attack,dash,jump,action:d.action,hostRecord:record,actors:[live.p1.pose,live.p2.pose],audio,activePhase:w.a.phase}));
 if(process.env.BVN_ARCADE_DIFFICULTY_SHOT)await writeFile(process.env.BVN_ARCADE_DIFFICULTY_SHOT,await p.screenshot(),{flag:"wx"});
 assert.equal(w.a.phase,"bleach-first-active","not a reported unsupported high-level action");
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
