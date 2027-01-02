// Representative real Mode20. Only the original initSingle roster lottery is
// pinned to a legal Naruto result; immediately restore Math.random. Actual
// subsequent AI draws, input, physics, HP, countdown and outcome are untouched.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
import {readFileSync} from "node:fs";
import {readOriginalNarutoNeutralRange} from "../core/stock-cpu-opening-trial.mjs";
import {readIchigoNarutoJ1TargetBody} from "../core/stock-naruto-j.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const walkIdle=process.env.BVN_ARCADE_ZHAO3_WALK_IDLE==="1",reportPath=process.env.BVN_ARCADE_ZHAO3_REPORT,sameFacing=walkIdle||process.env.BVN_ARCADE_ZHAO3_SAME_FACING==="1",warmHurt=process.env.BVN_ARCADE_ZHAO3_WARM_HURT==="1";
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
 const source=readFileSync(new URL("../core/stock-arcade-level1-neutral.mjs",import.meta.url),"utf8").split("\n");
 const skillLine=source.findIndex(l=>l.includes('sample(k,prob("skill"'))+1,moveLine=source.findIndex(l=>l.includes('const pursue=moveFrame<60||sample("move"'))+1,attackLine=source.findIndex(l=>l.includes('sample("attack"'))+1;
 assert(skillLine>0&&moveLine>0&&attackLine>0);
 await p.addInitScript(({sameFacing,warmHurt,walkIdle,skillLine,moveLine,attackLine,marker,attackRange,body,warmBody})=>{
   Error.stackTraceLimit=50;
   const original=Math.random;let calls=0,sourceTick=-1,n=0;
   const control={selected:null,first:null,source:0};
   const rect=(b,a)=>({left:a.x+(a.facing===1?b.x:-b.x-b.width),right:a.x+(a.facing===1?b.x+b.width:-b.x),top:a.y+b.y,bottom:a.y+b.y+b.height});
   const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
   Math.random=()=>{
     const stack=Error().stack??"";
     if(stack.includes("initSingle")&&!calls){calls++;if(!sameFacing&&!warmHurt)Math.random=original;return .1;}
     const a=window.bvnStockArcadeEvidence,r=window.bvnLocalDuelEvidence?.rows?.at(-1);
     if(!sameFacing&&!warmHurt||!r||a?.phase!=="active"||a?.mission?.index!==0||a.mission.p2.fighter!=="naruto"||a.mission.aiLevel!==1||!stack.includes("stock-arcade-level1-neutral.mjs"))return original();
     control.source++;
     if(!control.selected&&stack.includes("stock-arcade-level1-neutral.mjs:"+moveLine+":"))return .04;
     if(warmHurt&&!control.first&&stack.includes("stock-arcade-level1-neutral.mjs:"+attackLine+":")&&r.sourceActionOpen&&r.round===1&&r.p1.actionState===0&&r.p2.actionState===0&&r.p1.x>50&&r.p1.x<800&&r.p1.facing===1&&r.p2.facing===-1&&r.p1.x<r.p2.x&&r.p1.y===570&&r.p2.y===570&&!r.p1.inAir&&!r.p2.inAir&&!r.p1.isTouchSide&&!r.p2.isTouchSide&&overlap(rect(attackRange,r.p2),rect(body,r.p1))){
       control.first={tick:r.tick,p1:r.p1,p2:r.p2,roll:.001};return .001;
     }
     if(stack.includes("stock-arcade-level1-neutral.mjs:"+skillLine+":")){
       if(sourceTick!==r.tick){sourceTick=r.tick;n=0;}n++;
       if(warmHurt&&control.first&&!control.selected&&n===5&&r.sourceActionOpen&&r.round===1&&r.p1.pose==="hurt"&&r.p1.frame===784&&r.p1.actionState===21&&r.p1.hitGap===0&&r.p2.pose==="idle"&&r.p2.frame===1&&r.p2.actionState===0&&r.p1.facing===1&&r.p2.facing===-1&&r.p1.x<r.p2.x&&r.p1.y===570&&r.p2.y===570&&!r.p1.inAir&&!r.p2.inAir&&!r.p1.isTouchSide&&!r.p2.isTouchSide&&overlap(rect(marker,r.p2),rect(warmBody,r.p1))){
          control.selected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.001};return .001;
       }
       if(walkIdle&&!control.selected&&n===3&&r.sourceActionOpen&&r.round===1&&r.p1.pose==="idle"&&r.p1.frame===1&&r.p2.pose==="walk"&&r.p1.actionState===0&&r.p2.actionState===0&&r.p1.facing===-1&&r.p2.facing===-1&&r.p1.x>=70&&r.p1.x<=125&&r.p2.x-r.p1.x>=15&&r.p2.x-r.p1.x<=110&&r.p1.y===570&&r.p2.y===570&&!r.p1.inAir&&!r.p2.inAir&&!r.p1.isTouchSide&&!r.p2.isTouchSide&&overlap(rect(marker,r.p2),rect(body,r.p1))){
          control.selected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.001};return control.selected.roll;
       }
       if(!walkIdle&&sameFacing&&!control.selected&&n===3&&r.sourceActionOpen&&r.round===1&&r.p1.pose==="walk"&&r.p2.pose==="walk"&&r.p1.actionState===0&&r.p2.actionState===0&&
          r.p1.facing===-1&&r.p2.facing===-1&&r.p1.x>=190&&r.p1.x<=740&&r.p2.x-r.p1.x>=23&&r.p2.x-r.p1.x<=45&&
          r.p1.y===570&&r.p2.y===570&&!r.p1.inAir&&!r.p2.inAir&&!r.p1.isTouchSide&&!r.p2.isTouchSide&&overlap(rect(marker,r.p2),rect(body,r.p1))){
          control.selected={tick:r.tick,p1:r.p1,p2:r.p2,roll:.008537563202985932};return control.selected.roll;
       }
     }
     return .95;
   };
   Object.defineProperty(window,"__arcadeRosterPin",{get:()=>({calls,restored:Math.random===original})});
   Object.defineProperty(window,"__zhao3Control",{get:()=>control});
   const media={audio:[],fx:[],zhaoPaint:[],hurtPaint:[],paintCount:0,p2Inputs:[]},started=new WeakMap();
   const snap=()=>{
     const a=window.bvnStockArcadeEvidence,g=window.bvnLocalDuelEvidence,r=g?.rows?.at(-1);
     return {phase:a?.phase??null,tick:r?.tick??-1,round:r?.round??null};
   };
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
     const ret=Reflect.apply(draw,this,[im,...args]);
     if(this.canvas.id==="duel"){
       media.paintCount++;
       if(args.length===8&&im.width===57&&im.height===502)media.zhaoPaint.push({...snap(),source:args.slice(0,4)});
       if(args.length===8&&im.width===101&&im.height===649)media.hurtPaint.push({...snap(),source:args.slice(0,4)});
       if(this.globalCompositeOperation==="lighter"&&args.length===8&&
          (im.width===116&&im.height===605||im.width===59&&im.height===184||im.width===197&&im.height===1773))
         media.fx.push({...snap(),symbol:im.width===116?519:im.width===59?662:651,source:args.slice(0,4)});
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
 },{sameFacing,warmHurt,walkIdle,skillLine,moveLine,attackLine,marker:readOriginalNarutoNeutralRange("zhao3"),attackRange:readOriginalNarutoNeutralRange("attack"),body:readStockFirstJFrame("ichigo",1).body,warmBody:readIchigoNarutoJ1TargetBody(784)});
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
 const rosterPin=await p.evaluate(()=>window.__arcadeRosterPin);assert.deepEqual(rosterPin,{calls:1,restored:!sameFacing&&!warmHurt});
 assert.deepEqual([mission.aiLevel,mission.index,mission.p1.fighter,mission.p1.assister,mission.p2.assister,mission.map],[1,0,"ichigo","kon","sai","muyecun"]);
 assert(["naruto","sakura","sasuke"].includes(mission.p2.fighter));
 if(mission.p2.fighter!=="naruto"){
   await save({status:"INCONCLUSIVE",settings,mission,rosterPin,reason:"Representative original roster choice did not select Naruto."});
   throw Error("INCONCLUSIVE: natural mission not Naruto");
 }
 w=await wait(r=>r.a?.phase==="active"||r.a?.phase?.includes("boundary")||r.a?.phase==="loading-failed","actual Naruto first round");
 if(w.a.phase!=="active"){
   await save({status:"BOUNDARY",settings,mission,rosterPin,phase:w.a.phase,notice:w.notice,reason:w.g?.last?.cpu?.reason});
   throw Error("Original stage did not reach signed ordinary battle");
 }
 assert.equal(w.a.loaded.jobs,6);assert.equal(w.g.scope,"stock-mode20-naruto-first-stage");assert.equal(w.g.mode,20);assert.equal(w.g.scene,"muyecun");

 const fixture=walkIdle?"controlled legal Naruto warm walk and same-facing stationary target, real player footwork, no state injection":warmHurt?"controlled legal Naruto J1 -> warmed ordinary hurt F784 -> original zhao3; no HP/actor/clock injection":sameFacing?"controlled legal same-facing walking zhao3 original AI draw; no injected actor state, HP or clock":"representative roster-only initSingle .1; restored immediately; native AI draws";
 const attempts=[],ordinaryContacts=[],boundaries=[],lastRows=[];
 let current=w,last=-1,latest=null,active=null,held=null,retreat=false;
 const at=(r,k)=>r.cpu?.decision?.tick===r.tick?r.cpu.decision.draws.find(x=>x.id===k):null;
 function complete(t,r){
   t.recovery=r.tick;t.end=r;t.complete=true;active=null;
 }
 function ingest(rows){
   for(const r of rows){
     if(r.tick<=last)continue;last=r.tick;latest=r;
     assert.equal(r.p2HumanInput,false);assert.deepEqual([r.p1.id,r.p2.id],["ichigo","naruto"]);
     lastRows.push(r);if(lastRows.length>100)lastRows.shift();
     for(const c of r.contacts??[]){
       if(c.kind==="boundary")boundaries.push({tick:r.tick,c});
       else if(c.attacker==="p2"&&c.kind==="hit"&&[132,133].includes(c.sourceFrame))ordinaryContacts.push({tick:r.tick,c});
     }
     const d=r.cpu?.decision;
     if(!active&&d?.tick===r.tick&&d.action==="zhao3"&&r.cpu.commands.zhao3){
       const draw=at(r,"zhao3");assert(draw?.ok);assert.equal(draw.threshold,.1);
       active={kind:"zhao3",grant:r.tick,decision:d,draw,grantState:r,entry:null,trace:[],contacts:[],frames:[],recovered1:false,recovered2:false};
       attempts.push(active);
     }
     if(!active)continue;
     const t=active;t.trace.push(r);
     if(!t.entry&&[490,491].includes(r.p2.frame))t.entry=r.tick;
     if(!t.entry)continue;
     if(!t.frames.includes(r.p2.frame))t.frames.push(r.p2.frame);
     for(const c of r.contacts??[])if(c.kind==="hit"&&c.attacker==="p2"&&c.sourceAction==="naruto-zhao3"){
       if(!t.contacts.some(h=>h.tick===r.tick&&h.hit.id===c.id))t.contacts.push({tick:r.tick,hit:c,p1:r.p1,p2:r.p2,effects:r.effects});
     }
     if(r.tick>t.entry&&r.p2.frame===1&&r.p2.actionState===0)t.recovered2=true;
     if(t.contacts.length&&r.tick>t.contacts[0].tick&&r.p1.frame===1&&r.p1.actionState===0)t.recovered1=true;
     if(t.recovered2&&(!t.contacts.length||t.recovered1))complete(t,r);
   }
 }
 const hasCandidate=()=>attempts.some(t=>t.complete&&t.contacts.some(h=>h.hit.id==="zh3")&&t.contacts.some(h=>h.hit.id==="zh32"));
 async function update(ms){
   if(ms)await p.clock.runFor(ms);
   current=await read(last>=0?last:0);assert.deepEqual(errors,[]);ingest(current.g?.rows??[]);return current;
 }
 async function hold(key){if(held===key)return;if(held)await p.keyboard.up(held);held=key;if(key)await p.keyboard.down(key);}
 try{
   await update(16);
   for(let i=0;i<1400;i++){
     if(current.a?.phase?.includes("boundary")||current.a?.phase==="loading-failed"||boundaries.length||hasCandidate())break;
     const r=latest;
     if(r?.round>1||r?.clockTime===0||current.a?.series)break;
     if(!r||!r.sourceActionOpen||r.gamePhase!=="battle"||r.frozen||active||r.p1.actionState!==0||r.p1.inAir){
       await hold(null);await update(active?16:33);continue;
     }
     // Genuine P1 footwork as in the observed source receipt; no attacks
     // or synthetic inputs influence the CPU action lottery.
     const dx=r.p2.x-r.p1.x,gap=Math.abs(dx),toward=dx>0?"KeyD":"KeyA";
     if(walkIdle){
       if(dx<60)retreat=true;
       if(retreat&&r.p1.x<=90)await hold(null);else await hold(retreat?"KeyA":"KeyD");await update(16);
     }else if(sameFacing){
       if(dx<60)retreat=true;
       await hold(retreat?"KeyA":"KeyD");await update(16);
     }else{await hold(gap>40?toward:null);await update(gap>100?65:33);}
     if(i%100===0)console.error("Mode20 zhao3 natural combat",i,r.clockTime,r.p1.hp,r.p2.hp,attempts.map(t=>[t.kind,t.grant,t.contacts.length,t.complete]));
   }
 }finally{await hold(null);}
 current=await read(last>=0?last:0);ingest(current.g?.rows??[]);
 const media=await p.evaluate(()=>window.__arcadeCompleteMedia),control=await p.evaluate(()=>window.__zhao3Control);
 function actual(t){
   const end=t.recovery??last,within=(items,fn)=>items.filter(v=>v.tick>=t.grant-2&&v.tick<=end+4&&fn(v));
   const zhaoDraw=within(media.zhaoPaint,()=>true),hurtDraw=within(media.hurtPaint,()=>true);
   const zmid=t.contacts.find(h=>h.hit.id==="zh3"&&h.hit.hpBefore-h.hit.hpAfter===30&&[496,497,498].includes(h.hit.sourceFrame));
   const zend=t.contacts.find(h=>h.hit.id==="zh32"&&h.hit.hpBefore-h.hit.hpAfter===60&&[504,505].includes(h.hit.sourceFrame));
   const zfx1=within(media.fx,a=>a.symbol===519),zfx3=within(media.fx,a=>a.symbol===651);
   const z84=within(media.audio,a=>a.event==="start"&&a.running&&a.samples===8064&&a.rate===22050&&a.channels===2),
     z115=within(media.audio,a=>a.event==="start"&&a.running&&a.samples===8261&&a.rate===22050&&a.channels===1),
     voice=within(media.audio,a=>a.event==="start"&&a.running&&a.samples===11635&&a.rate===22050&&a.channels===1);
   const completed=Boolean(t.complete&&t.recovered2);
   const q=(h,damage)=>{const prior=t.trace.find(r=>r.tick===h?.tick-1);return !!(prior&&Math.abs(h.p2.qi-prior.p2.qi-damage*.17)<1e-6&&Math.abs(h.p1.qi-prior.p1.qi-damage*.08)<1e-6);};
   return {kind:t.kind,grant:t.grant,completed,mid:!!zmid,end:!!zend,zhaoDraw,hurtDraw,zfx1,zfx3,z84,z115,voice,
     pass:!!(completed&&t.recovered1&&zmid&&zend&&q(zmid,30)&&q(zend,60)&&t.frames.includes(69)&&zhaoDraw.length&&hurtDraw.length&&zfx1.length&&zfx3.length&&z84.length&&z115.length&&voice.length)};
 }
 const proofs=attempts.map(actual),zhao3=proofs.some(p=>p.pass);
 const status=zhao3?"PASS":current.a?.phase?.includes("boundary")||boundaries.length?"BOUNDARY":"INCONCLUSIVE";
 const receipt={fixture,status,settings,mission,rosterPin,control,loaded:w.a.loaded,phase:current.a?.phase,notice:current.notice,last:latest,
   ordinaryContacts,boundaries,attempts,proofs,pass:{zhao3},media:{audio:media.audio,fx:media.fx,zhaoPaint:media.zhaoPaint,hurtPaint:media.hurtPaint,p2Inputs:media.p2Inputs}};
 await save(receipt);
 assert.deepEqual(media.p2Inputs,[]);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 if(process.env.BVN_ARCADE_ZHAO3_SHOT)await p.screenshot({path:process.env.BVN_ARCADE_ZHAO3_SHOT});
 if(warmHurt){assert(control.first&&control.selected);const t=attempts[0];assert(t&&t.grantState.p1.pose==="hurt"&&t.grantState.p1.frame===784&&t.grantState.p1.actionState===21&&t.grantState.p1.hitGap===0);}
 if(sameFacing){
   assert(control.selected,"Original same-facing winning zhao3 draw must actually be selected");
   const t=attempts[0];assert(t);assert(t.grantState.p1.facing===-1&&t.grantState.p2.facing===-1&&t.grantState.p1.x<t.grantState.p2.x&&t.grantState.p1.pose===(walkIdle?"idle":"walk")&&t.grantState.p2.pose==="walk");
 }
 assert(zhao3,"Zhao3 source action proof: "+status);
}finally{await browser.close();}
