// Real default Mode20 menu/APPLY, Ichigo/Kon and naturally drawn Sakura/Sasuke on signed original Muyecun.
// A short read-only source breakpoint snapshots the game's actual decision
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
 // break on the statement immediately after the real source sample.
 const moduleUrl=new URL("core/stock-arcade-candidate-ground.mjs",url).href;
 const source=await (await fetch(moduleUrl)).text();
 const line=source.split("\n").findIndex(s=>s.includes("if(next){command=next;moveFrame=next.nextMoveFrame"));
 assert(line>0&&source.split("\n")[line-1].includes("sampleArcadeCandidateNeutral"));
 const cdp=await context.newCDPSession(p);
 await cdp.send("Debugger.enable");
 const bp=await cdp.send("Debugger.setBreakpointByUrl",{lineNumber:line,url:moduleUrl});
 let observerError=null;
 cdp.on("Debugger.paused",async event=>{
  try{
   if(event.hitBreakpoints?.includes(bp.breakpointId)){
    const result=await cdp.send("Debugger.evaluateOnCallFrame",{
     callFrameId:event.callFrames[0].callFrameId,
     expression:'({wall:t.outerTick,level:m.aiLevel,mode:20,cpu:{id:v.id,pose:v.pose,state:v.actionState,frame:v.frame,x:v.x,y:v.y,facing:v.facing,energy:v.energy},target:{id:other.id,pose:other.pose,state:other.actionState,frame:other.frame,x:other.x,y:other.y,facing:other.facing},decision:next?{action:next.action,left:next.left,right:next.right,inRange:next.inRange,draws:next.draws}:null})' ,
     returnByValue:true,silent:true,throwOnSideEffect:true});
    if(result.exceptionDetails)throw Error(JSON.stringify(result.exceptionDetails));
    sampled.push(result.result.value);
    if(sampled.length>=3)await cdp.send("Debugger.removeBreakpoint",{breakpointId:bp.breakpointId});
   }
  }catch(e){observerError=String(e);try{await cdp.send("Debugger.removeBreakpoint",{breakpointId:bp.breakpointId});}catch{}}
  finally{await cdp.send("Debugger.resume").catch(()=>{});}
 });
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);assert((await p.goto(url.href)).ok());
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockCandidateIntro,notice:document.querySelector("#asset-status")?.textContent}));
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
 await tap(40,125);await tap(40,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Ichigo choice");
 assert.deepEqual(w.s.fighterChoices,["ichigo"]);await tap(40,125);
 w=await wait(r=>r.a?.mission,"native mission initialization");
 const mission=w.a.mission;assert.equal(mission.aiLevel,configured);assert.equal(mission.p1.fighter,"ichigo");
 assert.equal(mission.p1.assister,"kon");assert.equal(mission.p2.assister,"sai");
 assert.equal(mission.map,"muyecun");assert(["naruto","sakura","sasuke"].includes(mission.p2.fighter));
 if(mission.p2.fighter==="naruto"){
  console.log(JSON.stringify({status:"INCONCLUSIVE",configured,actualDraw:mission.p2.fighter,mission,reason:"Actual original random draw selected Naruto; this is not the Sakura/Sasuke candidate cohort. No reroll."}));
  throw Error("INCONCLUSIVE: original random mission selected Naruto");
 }
 w=await wait(r=>r.a?.phase==="candidate-active"||r.a?.phase?.includes("boundary")||r.a?.phase==="loading-failed","actual candidate first intro");
 if(w.a.phase!=="candidate-active"){
  console.log(JSON.stringify({status:"RED_OR_BOUNDARY",configured,mission,phase:w.a.phase,notice:w.notice,intro:w.g&&{id:w.g.id,finished:w.g.finished,playable:w.g.playable}}));
  assert.fail("Selected original Sakura/Sasuke, but difficulty did not enter real candidate battle");
 }
 w=await wait(r=>sampled.length>=1&&r.g?.ground?.decisions?.length>0||r.a?.phase?.includes("boundary"),"actual candidate source decision");
 assert(sampled.length>=1,"No source AI sample in actual battle");
 const s=sampled[0],d=s.decision;assert(d);
 assert.equal(s.level,configured);assert.equal(s.cpu.id,mission.p2.fighter);
 assert.equal(s.target.id,"ichigo");assert.equal(s.target.state,0);assert.equal(s.cpu.state,0);
 assert.equal(Math.sign(s.target.x-s.cpu.x),s.cpu.facing);
 assert.equal(s.cpu.y,s.target.y);
 const find=key=>d.draws.find(e=>e.key===key);
 const attack=find("attack"),dash=find("dash"),jump=find("jump");
 assert.equal(attack.threshold,configured===1?.5:10);
 assert.equal(dash.threshold,Math.abs(s.cpu.x-s.target.x)>200&&s.cpu.energy>=40&&s.cpu.facing!==s.target.facing?(configured===1?.5:9):0);
 assert.equal(jump.threshold,configured===1?.01:0);
 assert(d.draws.every(e=>e.pass===(e.roll*10<e.threshold)&&e.roll>=0&&e.roll<1));
 const initialGround=w.g.ground,record=initialGround.decisions.find(x=>x.wall===s.wall);
 assert(record&&record.action===d.action,"host must consume real original sampled command");
 const accepts=g=>{
  const p2=g?.p2;if(!p2||p2.id!==s.cpu.id||g.tick<=s.wall)return false;
  if(d.action==="walk")return p2.pose==="walk"&&p2.x!==s.cpu.x;
  if(d.action==="dash")return p2.pose==="dash"&&p2.frame!==s.cpu.frame;
  if(d.action==="attack")return p2.pose==="j1"&&p2.frame!==s.cpu.frame||g.contacts?.some(c=>c.attacker==="p2"||c.attacker===p2.id);
  return false;
 };
 const appliedSample=()=>sampled.slice(1).find(row=>accepts({tick:row.wall,p2:row.cpu}));
 const chosenSupported=["walk","dash","attack"].includes(d.action);
 if(chosenSupported&&!accepts(initialGround)&&!appliedSample()){
   w=await wait(r=>accepts(r.g?.ground)||appliedSample()||r.a?.phase?.includes("boundary"),"host applies first sampled action",{step:16,limit:24});
 }
 const ground=w.g.ground,activeProof=chosenSupported&&(accepts(ground)||!!appliedSample());
 const audio=await p.evaluate(()=>window.__difficultyAudio);
 assert(w.g.hud&&w.g.opening&&w.g.finished);
 const expectedMusic={map:[661248,22050],sakura:[732096,16000],sasuke:[740160,16000]}[w.g.music];
 assert(expectedMusic&&["map",s.cpu.id].includes(w.g.music));
 assert(audio.some(v=>v.loop&&v.running&&v.channels===2&&v.length===expectedMusic[0]&&v.rate===expectedMusic[1]),"Signed actual battle loop, not title music");
 const report={configured,mission:mission.aiLevel,mode:20,cpu:s.cpu,target:s.target,wall:s.wall,attack,dash,jump,
  action:d.action,hostRecord:record,firstDraws:d.draws,subsequentSamples:sampled.slice(1),p2After:ground?.p2,
  contacts:ground?.contacts,firstActionAppliedSample:appliedSample()??null,activeProof,music:w.g.music,audio,activePhase:w.a.phase,reason:ground?.reason};
 console.log(JSON.stringify(report));
 if(process.env.BVN_ARCADE_DIFFICULTY_SHOT&&activeProof)await writeFile(process.env.BVN_ARCADE_DIFFICULTY_SHOT,await p.screenshot(),{flag:"wx"});
 // Natural unsupported action is not evidence of accepted walk/J/dash, nor
 // evidence that difficulty failed. Preserve actual boundary separately.
 assert(chosenSupported,"INCONCLUSIVE: source selected an action outside the certified first ground cohort");
 assert(activeProof,"Actual source decision was sampled but no legal actor action was observed");
 assert(["candidate-active","candidate-combat-boundary"].includes(w.a.phase));
 if(w.a.phase==="candidate-combat-boundary")assert(ground?.reason,"later boundary must remain explicit");
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
