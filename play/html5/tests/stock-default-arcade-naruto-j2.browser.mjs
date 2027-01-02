// Real default Mode20 with a single original Naruto pool draw and two
// exact legal source attack draws (J1/J2); all other CPU draws high.
// Physical input, original OPTION; no battle/actor/HP/clock/result mutation.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {readOriginalNarutoNeutralRange} from "../core/stock-cpu-opening-trial.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const reportPath=process.env.BVN_ARCADE_COMPLETE_REPORT;
const j4Wall=process.env.BVN_ARCADE_NARUTO_J4_WALL==="1",focus=j4Wall?"naruto-j4":process.env.BVN_ARCADE_CHAIN_FOCUS??"naruto-j2";
assert(["naruto-j2","naruto-j3","naruto-j4"].includes(focus));const wantJ3=focus!=="naruto-j2",wantJ4=focus==="naruto-j4";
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
 const lines=readFileSync(new URL("../core/stock-arcade-level1-neutral.mjs",import.meta.url),"utf8").split("\n");
 const attackLine=lines.findIndex(l=>l.includes('sample("attack"'))+1,moveLine=lines.findIndex(l=>l.includes('const pursue=moveFrame<60||sample("move"'))+1;
 assert(attackLine>0&&moveLine>0);
 const marker=readOriginalNarutoNeutralRange("attack"),body=readStockFirstJFrame("ichigo",1).body;
 await p.addInitScript(({attackLine,moveLine,marker,body,wantJ3,wantJ4,j4Wall})=>{
   Error.stackTraceLimit=50;
   const native=Math.random,control={mission:0,source:0,high:0,moved:0,forwarded:0,j1:null,j2:null,j3:null,j4:null};
   const rect=(r,a)=>({left:a.x+(a.facing===1?r.x:-r.x-r.width),right:a.x+(a.facing===1?r.x+r.width:-r.x),top:a.y+r.y,bottom:a.y+r.y+r.height});
   const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   Math.random=()=>{
     const stack=Error().stack;
     if(stack.includes("initSingle")&&!control.mission){control.mission++;return .1;}
     const a=window.bvnStockArcadeEvidence,g=window.bvnLocalDuelEvidence,r=g?.rows?.at(-1);
     if(a?.phase!=="active"||a.mission?.index!==0||a.mission?.p1?.fighter!=="ichigo"||a.mission?.p2?.fighter!=="naruto"||a.mission?.map!=="muyecun"||a.mission?.aiLevel!==1||
       g?.scope&&g.scope!=="stock-mode20-naruto-first-stage"||!stack.includes("stock-arcade-level1-neutral.mjs")){
       control.forwarded++;return native();
     }
     const caller=Number(stack.match(/at (?:Object\.)?afterWorld[^\n]*stock-arcade-level1-neutral\.mjs:(\d+):\d+/)?.[1]);
     control.source++;
     if(j4Wall&&caller===moveLine&&!control.j1){control.moved++;return .04;}
     if(caller===attackLine&&r?.sourceActionOpen&&r.round===1&&r.p1.alive&&r.p2.alive&&!r.p1.inAir&&!r.p2.inAir&&r.p1.y===r.p2.y&&r.p1.facing===-r.p2.facing){
       const {p1,p2,tick}=r,gap=Math.abs(p1.x-p2.x),witness={tick,gap,p1:[p1.x,p1.frame,p1.hp,p1.pose],p2:[p2.x,p2.frame,p2.hp,p2.pose],caller};
       if(!control.j1&&(!j4Wall||p1.x>=53&&p1.x<=59&&p1.facing===1&&p2.facing===-1&&p2.x>p1.x)&&p1.pose==="idle"&&p1.frame===1&&p2.actionState===0&&["idle","walk"].includes(p2.pose)&&gap>=20&&gap<=(j4Wall?38:35)&&overlaps(rect(marker,p2),rect(body,p1))){
         control.j1={...witness,roll:.02586149};return control.j1.roll;
       }
       // The source itself only draws J for genuine J1 follow grant and
       // target eligibility; previous real public frame can lag one callback.
       if(control.j1&&!control.j2&&p1.hp===480&&p2.frame>=133&&p2.frame<=138&&p2.actionState===10){
         control.j2={...witness,roll:.004818739};return control.j2.roll;
       }
       if(wantJ3&&control.j2&&!control.j3&&p1.hp===460&&p2.frame>=153&&p2.frame<=161&&p2.actionState===10){
         control.j3={...witness,roll:.005};return control.j3.roll;
       }
       if(wantJ4&&control.j3&&!control.j4&&p1.hp===420&&p2.frame>=177&&p2.frame<=183&&p2.actionState===10){
         control.j4={...witness,roll:.0049};return control.j4.roll;
       }
     }
     control.high++;return .95;
   };
   Object.defineProperty(window,"__arcadeNarutoJ2Control",{get:()=>control});

   const media={audio:[],fx:[],chainPaint:[],j4Paint:[],paintCount:0,p2Inputs:[]},started=new WeakMap();
   const snap=()=>{
     const a=window.bvnStockArcadeEvidence,g=window.bvnLocalDuelEvidence,r=g?.rows?.at(-1);
     return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
   };
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
     const ret=Reflect.apply(draw,this,[im,...args]);
     if(this.canvas.id==="duel"){
       media.paintCount++;
       if(args.length===8&&im.width===512&&im.height===52&&args[1]===1)media.chainPaint.push({...snap(),source:args.slice(0,4)});
       if(args.length===8&&im.width===512&&im.height===55&&args[1]===1)media.j4Paint.push({...snap(),source:args.slice(0,4)});
       if(this.globalCompositeOperation==="lighter"&&args.length===8&&
          (im.width===116&&im.height===605||im.width===59&&im.height===184||im.width===197&&im.height===1773))
         media.fx.push({...snap(),symbol:im.width===197?651:im.width===116?519:662,source:args.slice(0,4)});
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
 },{attackLine,moveLine,marker,body,wantJ3,wantJ4,j4Wall});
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
 assert.equal(mission.p2.fighter,"naruto","single original legal .1 roster draw");
 w=await wait(r=>r.a?.phase==="active"||r.a?.phase?.includes("boundary")||r.a?.phase==="loading-failed","actual Naruto first round");
 if(w.a.phase!=="active"){
   await save({status:"BOUNDARY",settings,mission,phase:w.a.phase,notice:w.notice,reason:w.g?.last?.cpu?.reason});
   throw Error("Original stage did not reach signed ordinary battle");
 }
 assert.equal(w.a.loaded.jobs,6);assert.equal(w.g.scope,"stock-mode20-naruto-first-stage");assert.equal(w.g.mode,20);assert.equal(w.g.scene,"muyecun");
 let last=-1,latest=null,firstDecision=null,current=w,firstCpuDraw=null;
 const contacts=new Map(),rounds=new Map(),trace=[],cpuEntries=[];
 const chain={j1Start:null,continuation:null,entry:null,thirdContinuation:null,thirdEntry:null,fourthContinuation:null,fourthEntry:null,recovery:null,victimRecovery:null,trace:[]};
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
     if(!chain.recovery||wantJ4&&!chain.victimRecovery){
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
       if(chain.entry&&!chain.thirdContinuation&&frame>=154&&frame<=162&&d?.action==="naruto-j3"&&attack?.threshold===1&&pass(attack))chain.thirdContinuation=compact;
       if(chain.thirdContinuation&&!chain.thirdEntry&&frame>=165&&frame<=191)chain.thirdEntry=compact;
       if(chain.thirdEntry&&!chain.fourthContinuation&&frame>=178&&frame<=184&&d?.action==="naruto-j4"&&attack?.threshold===1&&pass(attack))chain.fourthContinuation=compact;
       if(chain.fourthContinuation&&!chain.fourthEntry&&frame>=194&&frame<=216)chain.fourthEntry=compact;
       if(chain.entry&&!chain.recovery&&r.tick>chain.entry.tick&&frame===1&&r.p2.actionState===0)chain.recovery=compact;
       if(wantJ4&&chain.fourthEntry&&r.p1.hp===370&&r.p1.frame===1&&!r.p1.inAir&&r.p1.actionState===0&&!chain.victimRecovery)chain.victimRecovery=compact;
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
 let held=null,contactShot=false;
 async function hold(key){
   if(held===key)return;
   if(held)await p.keyboard.up(held);held=key;
   if(held)await p.keyboard.down(held);
 }
 function hits(round,who){return [...contacts.values()].filter(r=>r.round===round&&r.hit.attacker===who);}
 const sourceHit=(r,seat,frames,power)=>r.hit.attacker===seat&&r.hit.rawDamage===power&&frames.includes(r.hit.sourceFrame);
 const neutral=a=>a.actionState===0&&!a.inAir&&a.alive&&["walk","idle"].includes(a.pose);
 try{
   await update(16);
   // The existing battle loop consumes virtual animation callbacks at the
   // native rate. Run only bounded real intervals, no timer/state assignment.
   let lastRound=-1,wallRetreat=true;
   for(let i=0;i<1300&&!current.a?.series;i++){
     if(current.a?.phase?.includes("boundary")||current.a?.phase==="loading-failed"||chain.recovery&&(!wantJ4||chain.victimRecovery))break;
     const r=latest;
     if(r?.round>1)break;
     if(!r||!r.sourceActionOpen||r.gamePhase!=="battle"||r.frozen){
       await hold(null);await update(90);continue;
     }
     if(r.round!==lastRound){lastRound=r.round;console.error("Mode20 round admission",r.round,r.clockTime,r.p1.hp,r.p2.hp);}
     const dx=r.p2.x-r.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA";
     // Approach only with genuine movement; after selected continuation let
     // the original trajectory and hurt clock run without any player attack.
     if(j4Wall&&!firstCpuDraw&&!chain.continuation&&neutral(r.p1)){
       if(wallRetreat&&r.p1.x>55)await hold("KeyA");
       else{wallRetreat=false;await hold(r.p1.facing!==1||r.p1.x<53?"KeyD":null);}
     }else if(!firstCpuDraw&&!chain.continuation&&neutral(r.p1)&&gap>30)await hold(toward);else await hold(null);
     await update(j4Wall&&r.p1.x<100?8:gap>80&&!firstCpuDraw&&!chain.continuation?65:8);
     if(!contactShot&&process.env.BVN_ARCADE_CONTACT_SHOT&&[...contacts.values()].some(h=>h.hit.sourceAction===(wantJ4?"naruto-ground-j4":wantJ3?"naruto-ground-j3":"naruto-ground-j2"))){await p.screenshot({path:process.env.BVN_ARCADE_CONTACT_SHOT});contactShot=true;}
     if(i%110===0)console.error("Mode20 J2 controlled",i,r.round,r.clockTime,r.p1.hp,r.p2.hp,r.cpu?.phase,...(j4Wall?[r.p1.x,r.p2.x,r.p1.facing,r.p2.facing]:[]));
   }
 }finally{await hold(null);}
 current=await read(last>=0?last:0);ingest(current.g?.rows??[]);
 const media=()=>p.evaluate(()=>window.__arcadeCompleteMedia);
 const stageMedia=await media(),control=await p.evaluate(()=>window.__arcadeNarutoJ2Control);
 const boundary=current.a?.phase?.includes("boundary")||current.a?.phase==="loading-failed";
 const base={focus,controlled:true,control,settings,mission,loaded:w.a.loaded,firstDecision,firstCpuDraw,rounds:[...rounds.values()],
   contacts:[...contacts.values()],cpuEntries,trace,last:summary(latest),phase:current.a?.phase,
   reason:current.g?.last?.cpu?.reason??null,notice:current.notice,series:current.a?.series,
   media:{audio:stageMedia.audio,fx:stageMedia.fx.slice(0,80),paintCount:stageMedia.paintCount,chainPaint:stageMedia.chainPaint,j4Paint:stageMedia.j4Paint,p2Inputs:stageMedia.p2Inputs}};
 if(wantJ4){
   const c4=chain.fourthContinuation,e4=chain.fourthEntry,exit=chain.recovery,victimExit=chain.victimRecovery;
   const hits=[...contacts.values()].filter(v=>v.hit.attacker==="p2"),info={...base,chain,hits};
   if(boundary||!c4||!e4||!exit||!victimExit||hits.length!==4){
     await save({...info,status:boundary?"BOUNDARY":"INCONCLUSIVE",focusReason:"actual J4 original follow/contact/air recovery not complete"});
     if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
     throw Error("UNVERIFIED J4: "+JSON.stringify({reason:base.reason,phase:base.phase,control,c4:!!c4,e4:!!e4,exit:!!exit,victimExit:!!victimExit,hits:hits.map(h=>h.hit.sourceAction??h.hit.sourceFrame)}));
   }
   assert.equal(control.mission,1);assert(control.j1&&control.j2&&control.j3&&control.j4);assert.equal(control.source,control.high+4+(j4Wall?control.moved:0));
   assert.deepEqual(hits.map(v=>[v.hit.id,v.hit.rawDamage,v.hit.hitType,v.hit.hpBefore,v.hit.hpAfter]),[["k1",20,2,500,480],["k1",20,2,480,460],["k3",40,2,460,420],["k4",50,3,420,370]]);
   const landed=hits[3];assert(sourceHit(landed,"p2",[202,203],50));assert.equal(landed.hit.sourceAction,"naruto-ground-j4");if(j4Wall){
    const pre=chain.trace.filter(r=>r.tick<landed.tick).at(-1);
    assert(pre&&pre.p1.isTouchSide&&pre.p1.pose==="hurt"&&pre.p1.frame===784&&pre.p1.hitGap===0);
    assert(hits.slice(0,3).every(v=>!v.p1.isTouchSide),"three preceding original hits before true wall");
    assert.equal(landed.hit.wall,true);assert.equal(landed.hit.recoil,7);assert(Math.abs(landed.hit.recoilDamping-.9)<1e-8);
   }
   assert.equal(landed.hit.hitVO.hurtTime,500);assert.equal(landed.hit.hitVO.hity,-7);assert.deepEqual(landed.hit.hurtVelocity,{x:-5,y:-13});
   assert.equal(landed.hit.hurt.initialHold,18);assert.equal(landed.hit.effectClass,"XG_qdjx");assert.equal(landed.p1.actionState,21);
   assert.equal(c4.decision.action,"naruto-j4");assert(c4.p2.frame>=178&&c4.p2.frame<=184);assert.equal(draw(c4.decision,"attack").threshold,1);assert.equal(draw(c4.decision,"attack").roll,.0049);
   assert(c4.commands.attack===true&&e4.tick>=c4.tick&&e4.tick<=c4.tick+3);assert([194,195].includes(e4.p2.frame));
   const seen=[...new Set(chain.trace.filter(r=>r.tick>=e4.tick&&r.tick<exit.tick).map(r=>r.p2.frame))];
   for(const frame of [196,200,202,203,204,212,216])assert(seen.includes(frame),"actual J4 frame "+frame);
   assert(chain.trace.some(r=>r.p2.frame===212&&r.p2.actionState===40));
   assert.deepEqual([exit.p2.frame,exit.p2.actionState,exit.p2.hp,victimExit.p1.hp,victimExit.p1.frame,victimExit.p1.inAir],[1,0,500,370,1,false]);
   const victims=chain.trace.filter(r=>r.tick>=landed.tick&&r.tick<=victimExit.tick),minY=Math.min(...victims.map(r=>r.p1.y)),victimFrames=[...new Set(victims.map(r=>r.p1.frame))],
     frozen=chain.trace.filter(r=>r.tick>=landed.tick&&r.tick<landed.tick+25&&r.frozen);
   assert(minY<landed.p1.y-50&&victims.some(r=>r.p1.inAir),"true ordinary launch and real floor recovery");
   assert(victimFrames.includes(69)&&victimFrames.some(f=>f>=74&&f<=78));
   assert(frozen.length>=23&&frozen.length<=24,"actual source 24 outer-hitstop callbacks");
   if(j4Wall){const after=chain.trace.find(r=>r.tick>=landed.tick+25&&!r.frozen);
    assert(after&&after.p2.x!==landed.p2.x,"real post-freeze owner movement");}
   assert(Math.abs(landed.p1.qi-10.4)<1e-8&&Math.abs(landed.p2.qi-22.1)<1e-8);
   const swing=chain.trace.find(r=>r.p2.frame===200&&r.tick>=e4.tick),sounds=stageMedia.audio.filter(a=>a.event==="start"&&a.running&&!a.loop);
   const cue=(n)=>sounds.filter(a=>a.samples===n&&a.rate===22050&&a.channels===2&&Math.abs(a.tick-swing.tick)<=2);
   assert.equal(cue(6814).length,1);assert.equal(cue(8261).length,1);
   const heavy=sounds.filter(a=>a.samples===8064&&a.rate===11025&&Math.abs(a.tick-landed.tick)<=2);
   assert.equal(heavy.length,1);
   const actualFx=stageMedia.fx.filter(a=>a.symbol===651&&a.tick>=landed.tick-1&&a.tick<=landed.tick+24);
   assert(actualFx.length>0&&stageMedia.j4Paint.some(a=>a.source[0]===107&&a.source[2]===32)&&stageMedia.j4Paint.some(a=>a.source[0]===141&&a.source[2]===41));
   assert.deepEqual(stageMedia.p2Inputs,[]);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await save({...info,status:"PASS",scope:j4Wall?"controlled real Naruto J1/J2/J3/J4 true wall, not natural RNG":"I1 controlled legal Naruto J1/J2/J3/J4 only, not natural RNG or complete Arcade series",frames:seen,victimFrames,minY,freezeSamples:frozen.length,cues:[...cue(6814),...cue(8261),...heavy],actualFx});
   if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
 }else if(wantJ3){
   const c2=chain.continuation,e2=chain.entry,c3=chain.thirdContinuation,e3=chain.thirdEntry,exit=chain.recovery;
   const all=[...contacts.values()],hits=all.filter(v=>v.hit.attacker==="p2");
   const info={...base,chain,hits};
   if(boundary||!c2||!e2||!c3||!e3||!exit||hits.length!==3){
     await save({...info,status:boundary?"BOUNDARY":"INCONCLUSIVE",focusReason:"actual J1/J2/J3 source continuation, contact or recovery not completed"});
     if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
     throw Error("UNVERIFIED J3: "+JSON.stringify({boundary,reason:base.reason,phase:base.phase,control,c2:!!c2,e2:!!e2,c3:!!c3,e3:!!e3,exit:!!exit,hits:hits.map(h=>h.hit.sourceAction??h.hit.sourceFrame)}));
   }
   assert.equal(control.mission,1);assert(control.j1&&control.j2&&control.j3);assert.equal(control.source,control.high+3);
   assert.deepEqual(hits.map(v=>[v.hit.id,v.hit.rawDamage,v.hit.hitType,v.hit.hpBefore,v.hit.hpAfter]),[["k1",20,2,500,480],["k1",20,2,480,460],["k3",40,2,460,420]]);
   assert(sourceHit(hits[0],"p2",[132,133],20)&&sourceHit(hits[1],"p2",[151,152],20)&&sourceHit(hits[2],"p2",[171,172],40));
   assert.equal(hits[1].hit.sourceAction,"naruto-ground-j2");assert.equal(hits[2].hit.sourceAction,"naruto-ground-j3");
   assert.equal(hits[2].hit.hitVO.hurtTime,600);assert.deepEqual(hits[2].hit.hurtVelocity,{x:-5,y:0});assert.equal(hits[2].hit.hurt.initialHold,21);
   assert.equal(c2.decision.action,"naruto-j2");assert.equal(draw(c2.decision,"attack").threshold,1);
   assert.equal(c3.decision.action,"naruto-j3");assert(c3.p2.frame>=154&&c3.p2.frame<=162);assert.equal(draw(c3.decision,"attack").threshold,1);assert.equal(draw(c3.decision,"attack").roll,.005);
   assert(c3.commands.attack===true&&e3.tick>=c3.tick&&e3.tick<=c3.tick+3);
   assert([165,166].includes(e3.p2.frame));assert.equal(e3.p2.actionState,10);
   const seen=[...new Set(chain.trace.filter(r=>r.tick>=e3.tick&&r.tick<exit.tick).map(r=>r.p2.frame))];
   for(const frame of [167,169,171,172,178,184,185,191])assert(seen.includes(frame),"actual J3 frame "+frame);
   assert(chain.trace.some(r=>r.p2.frame===185&&r.p2.actionState===40));assert.deepEqual([exit.p2.frame,exit.p2.actionState,exit.p2.hp,exit.p1.hp],[1,0,500,420]);
   assert(Math.abs(hits[2].p1.qi-6.4)<1e-8&&Math.abs(hits[2].p2.qi-13.6)<1e-8);
   const swing=chain.trace.find(r=>r.p2.frame===167&&r.tick>=e3.tick),sounds=stageMedia.audio.filter(a=>a.event==="start"&&a.running&&!a.loop);
   const cue=(n)=>sounds.filter(a=>a.samples===n&&a.rate===22050&&a.channels===2&&Math.abs(a.tick-swing.tick)<=2);
   assert.equal(cue(6814).length,1);assert.equal(cue(8261).length,1);
   assert(sounds.some(a=>a.samples===16128&&a.rate===22050&&Math.abs(a.tick-hits[2].tick)<=2));
   const actualFx=stageMedia.fx.filter(a=>a.symbol===662&&a.tick>=hits[2].tick-1&&a.tick<=hits[2].tick+12);
   assert(actualFx.length>0&&stageMedia.chainPaint.some(a=>a.source[0]===264&&a.source[2]===35)&&stageMedia.chainPaint.some(a=>a.source[0]===339&&a.source[2]===46));
   assert.deepEqual(stageMedia.p2Inputs,[]);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await save({...info,status:"PASS",scope:"I1 controlled legal Naruto J1/J2/J3 only, not natural RNG or complete Arcade series",frames:seen,cues:[...cue(6814),...cue(8261)],actualFx});
   if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
 }else if(focus==="naruto-j2"){
   const c=chain.continuation,entry=chain.entry,exit=chain.recovery;
   const j1=c&&[...contacts.values()].find(v=>v.round===c.round&&v.tick<c.tick&&v.tick>=(c.j1Start??c.tick)&&sourceHit(v,"p2",[132,133],20));
   const j2=entry&&[...contacts.values()].filter(v=>v.round===entry.round&&v.tick>=entry.tick&&v.tick<=(exit?.tick??last)&&v.hit.sourceAction==="naruto-ground-j2");
   const info={...base,chain:{...chain,j1:j1??null,j2:j2??[]}};
   if(boundary||!c||!entry||!exit||!j1||!j2?.length){
     const reason=boundary?"actual source boundary":!c?"no legal controlled J2 continuation":
       !entry?"selected continuation did not enter actual J2":!exit?"actual J2 did not finish recovery":
       !j1?"J2 lacked a real prior J1 hit in this sequence":"actual J2 completed without signed contact";
     await save({...info,status:boundary?"BOUNDARY":"INCONCLUSIVE",focusReason:reason});
     if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
     throw Error("UNVERIFIED J2: "+reason);
   }
   assert.equal(control.mission,1);assert(control.j1&&control.j2);assert.equal(control.source,control.high+2);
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
   assert.equal(landed.hit.hitType,2);assert.deepEqual([j1.hit.hpBefore,j1.hit.hpAfter,landed.hit.hpBefore,landed.hit.hpAfter],[500,480,480,460]);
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
   assert(stageMedia.chainPaint.some(a=>a.source[0]===42&&a.source[2]===44)&&stageMedia.chainPaint.some(a=>a.source[0]===88&&a.source[2]===56),"Actual original 512x52 chain atlas F149 and F151 draws");
   assert.deepEqual(stageMedia.p2Inputs,[]);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
   await save({...info,status:"PASS",scope:"I1 controlled legal Naruto J1/J2 only, not natural RNG or complete Arcade series",
     frames:seen,qi:{p2:[prior.p2.qi,landed.p2.qi],p1:[prior.p1.qi,landed.p1.qi]},swingCue,hitCue,actualFx});
   if(process.env.BVN_ARCADE_COMPLETE_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_COMPLETE_SHOT});
 }
}finally{await browser.close();}
