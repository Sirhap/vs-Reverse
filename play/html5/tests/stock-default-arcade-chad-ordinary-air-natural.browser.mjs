// Actual unseeded Mode20 Level6: physical Naruto K, autonomous original Chad AIR J.
// No transformation, synthetic input, source RNG change, injected state or mission reroll.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const configured=6,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const p=await context.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.addInitScript(()=>{
   const media={cues:[],draws:[]},tick=()=>window.bvnStockBleachFirstIntro?.ground?.tick??-1;
   const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
     const ret=Reflect.apply(draw,this,[im,...a]);
     if(this.canvas.id==="duel"&&a.length===8&&((im.width===332&&im.height===3193)||(im.width===52&&im.height===160)||(im.width===197&&im.height===1773)))
       media.draws.push({t:tick(),width:im.width,height:im.height,cell:a.slice(0,4)});
     return ret;
   };
   AudioBufferSourceNode.prototype.start=function(...a){
     const b=this.buffer,ret=Reflect.apply(start,this,a);
     if(b&&!this.loop&&[8064,8261,10944,3990].includes(b.length))
       media.cues.push({t:tick(),samples:b.length,rate:b.sampleRate,channels:b.numberOfChannels,running:this.context.state==="running"});
     return ret;
   };
   Object.defineProperty(window,"__naturalChadAirMedia",{get:()=>media});
 });
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);assert((await p.goto(url.href)).ok());
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro&&{playable:window.bvnStockBleachFirstIntro.playable,finished:window.bvnStockBleachFirstIntro.finished,reason:window.bvnStockBleachFirstIntro.ground?.reason},notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(f,why,{step=20,limit=1800}={}){let r;for(let i=0;i<limit;i++){
  r=await read();assert.deepEqual(errors,[]);if(f(r))return r;await p.clock.runFor(step);await sleep(4);
 }throw Error(why+" "+JSON.stringify({phase:r?.a?.phase,title:r?.t?.phase,notice:r?.notice,reason:r?.g?.reason}));}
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

 const mission=w.a.mission;
 assert.equal(mission.aiLevel,6);assert.equal(mission.p1.fighter,"naruto");
 assert.equal(mission.p1.assister,"kon");assert.equal(mission.p2.assister,"orihime");
 assert.equal(mission.map,"jianchang");assert(["uryuu","chad","ichigo_zero"].includes(mission.p2.fighter));
 if(mission.p2.fighter!=="chad"){
   console.log(JSON.stringify({status:"INCONCLUSIVE",actualDraw:mission.p2.fighter,mission,reason:"No reroll; this original random mission is outside Chad's signed attackAIR cohort."}));
   throw Error("INCONCLUSIVE: real enemy was not Chad");
 }
 w=await wait(r=>r.a?.phase==="bleach-first-active"||r.a?.phase?.includes("boundary"),"actual first-stage original Chad");
 assert.equal(w.a.phase,"bleach-first-active");
 const snap=()=>p.evaluate(()=>{
   const g=bvnStockBleachFirstIntro.ground;
   const actor=(a)=>({id:a.id,actorSymbol:a.actorSymbol,active:a.active,pose:a.pose,frame:a.frame,actionState:a.actionState,
     x:a.x,y:a.y,facing:a.facing,inAir:a.inAir,grounded:a.grounded,vecX:a.vecX,vecY:a.vecY,
     hp:a.hp,qi:a.qi,energy:a.energy,hitGap:a.hitGap,canBeHit:a.canBeHit,isAllowBeHit:a.isAllowBeHit,
     nativeAirHit:a.nativeAirHit,chadAirSpent:a.chadAirSpent,soundFrame:a.chadAir?.soundFrame,
     moveEvent:a.move?.evidence?.event,jump:a.nativeJump??a.move?.jumpState??null});
   return {tick:g.tick,round:g.round,p1:actor(g.p1),p2:actor(g.p2),contacts:g.contacts,decisions:g.decisions,
      freeze:g.freeze,reason:g.reason,heavyFx:g.heavyFx,phase:g.phase,route:bvnStockArcadeEvidence.phase};
 });
 let cur=await snap(),prev=null,floor=cur.p1.y;
 assert.deepEqual([cur.p1.id,cur.p1.actorSymbol,cur.p2.id,cur.p2.actorSymbol],["naruto",737,"chad",541]);
 assert.deepEqual([cur.p1.hp,cur.p2.hp,cur.p1.qi,cur.p2.qi],[1000,1000,0,0]);
 const initial=cur;
 let held=null,k=false,trial=null,attempts=[],seen=new Map(),contacts=new Map(),frames=new Set(),hurtFrames=new Set(),
   decisions=new Map(),hit=null,resume=null,firstAir=null,airReturn=null,airRuns=[],currentAir=null,coveredFreeze=false,failure=null,shot=false;
 async function axis(next){if(next===held)return;if(held)await p.keyboard.up(held);held=next;if(held)await p.keyboard.down(held);}
 async function jump(on){if(on===k)return;k=on;if(on)await p.keyboard.down("k");else await p.keyboard.up("k");}
 function ingest(s){
   for(const d of s.decisions)if(["jump","attackAIR"].includes(d.action))decisions.set(d.tick,d);
   if(s.p2.active==="native-air-j"){
     if(!currentAir){currentAir={start:s,frames:new Set(),returned:null};airRuns.push(currentAir);}
     currentAir.frames.add(s.p2.frame);firstAir??=s;frames.add(s.p2.frame);
   }else if(currentAir){
     if(s.p2.active==="native-jump"&&s.p2.moveEvent==="chad-air-return"&&s.p2.frame===67){
       currentAir.returned=s;airReturn??=s;
     }
     currentAir=null;
   }
   for(const h of s.contacts){
     const key=[h.tick,h.attacker,h.target,h.hitVO?.id??h.id,h.frame].join("/");
     if(!contacts.has(key)){
       const row={contact:h,before:prev,after:s};contacts.set(key,row);
       if(h.attacker==="p2"&&h.target==="p1"&&h.hitVO?.id==="tk"&&[86,87].includes(h.frame??h.sourceFrame))
         hit??={...row,air:currentAir};
     }
   }
   if(hit&&s.p1.active==="naruto-ordinary-air-hurt"){hurtFrames.add(s.p1.frame);if(s.freeze===24)coveredFreeze=true;}
   if(hit&&s.p1.pose==="idle"&&!s.p1.inAir&&s.p1.frame===1&&s.p1.y===floor&&s.p1.hp===hit.contact.hpAfter)resume??=s;
   if(!prev||s.tick!==prev.tick||s.reason!==prev.reason||s.freeze!==prev.freeze||s.p2.frame!==prev.p2.frame||s.p1.frame!==prev.p1.frame)
      seen.set([s.tick,s.freeze,s.p1.frame,s.p2.frame,s.reason].join("/"),s);
 }
 async function advance(ms=8){
   await p.clock.runFor(ms);cur=await snap();ingest(cur);prev=cur;assert.deepEqual(errors,[]);return cur;
 }
 ingest(cur);prev=cur;
 try{
   // At the actual signed spawn (gap263), begin a physical jump before
   // CPU closes the gap. Running toward the already launching CPU would
   // cross it and create an unrelated ground-J counter before the K rises.
   trial={tick:cur.tick,before:{a:cur.p1,v:cur.p2},first:false,second:false,release:false,lowest:cur.p1.y};
   attempts.push(trial);await axis(null);await jump(true);
   for(let i=0;i<1500&&!cur.reason&&cur.round===1;i++){
     if(hit){
       await axis(null);await jump(false);
       if(!shot&&process.env.BVN_ARCADE_CHAD_AIR_SHOT){
         shot=true;await writeFile(process.env.BVN_ARCADE_CHAD_AIR_SHOT,await p.screenshot(),{flag:"wx"});
       }
       if(resume&&hit.air?.returned)break;
       await advance();continue;
     }
     const a=cur.p1,v=cur.p2,dx=v.x-a.x,gap=Math.abs(dx);
     assert.equal(a.actorSymbol,737,"P1 must remain original ordinary Naruto");
     assert.equal(v.actorSymbol,541);
     const toward=dx>=0?"d":"a",away=dx>=0?"a":"d",canMove=a.active==="move"&&["idle","walk","jump"].includes(a.pose);
     // On the opening let the autonomous dash close the original 263px gap
     // to roughly 50px while Naruto rises vertically. Only guide in midair
     // after a true >50px height, and never drive into a grounded J.
     const above=(floor-a.y)>50,enemyGrounded=!v.inAir&&v.active!=="native-jump";
     if(canMove&&a.inAir&&above&&v.pose!=="dash"&&v.active!=="native-air-j"&&gap>(held===toward?72:92))
       await axis(toward);
     else if(canMove&&a.inAir&&above&&enemyGrounded&&v.pose!=="dash"&&gap<42)
       await axis(away);
     else if(!trial&&canMove&&!a.inAir&&gap<53&&["idle","walk"].includes(a.pose)&&v.pose!=="dash")
       await axis(away);
     else await axis(null);
     if(!trial&&!a.inAir&&canMove&&["idle","walk"].includes(a.pose)&&gap>=53&&v.pose!=="j1"){
       trial={tick:cur.tick,before:{a,v},first:false,second:false,release:false,lowest:a.y};
       attempts.push(trial);await jump(true);
     }else if(trial){
       trial.lowest=Math.min(trial.lowest,a.y);
       if(a.inAir&&!trial.first){trial.first=true;await jump(false);}
       if(trial.first&&!trial.second&&a.inAir&&a.jump?.jumpGranted&&a.jump.jumpTimes===1&&
          (v.active==="native-jump"||a.y<floor-50||a.vecY>=-2)){
         trial.second=true;await jump(true);
       }
       if(trial.second&&!trial.release&&(a.moveEvent==="air-launch"||a.jump?.jumpTimes===0)){
         trial.release=true;await jump(false);
       }
       if(trial.first&&!a.inAir&&a.pose==="idle"){
         trial.end=cur.tick;trial=null;await jump(false);
         if(attempts.length>=5)break;
       }
       if(!a.inAir&&a.active!=="move"){await jump(false);if(!trial.first)trial=null;}
     }
     await advance();
   }
 }catch(e){failure=String(e);}
 finally{await axis(null);await jump(false);}
 const media=await p.evaluate(()=>window.__naturalChadAirMedia);
 const jumpDecisions=[...decisions.values()].filter(d=>d.action==="jump"&&d.jumpDraw?.pass&&d.deltaY>50);
 const airDecisions=[...decisions.values()].filter(d=>d.action==="attackAIR"&&d.attackDraw?.pass&&d.inRange&&d.cpuY<d.targetY);
 const trace=[...seen.values()];
 const acceptedAir=hit?.air??currentAir??airRuns.at(-1);
 const acceptedStart=acceptedAir?.start??firstAir;
 const proof=acceptedStart&&airDecisions.filter(d=>d.tick<=acceptedStart.tick&&d.tick>=acceptedStart.tick-1).at(-1);
 const report={mode:20,configured:6,mission,initial,floor,attempts,jumpDecisions,airDecisions,proof,firstAir,frames:[...frames],airRuns:airRuns.map(r=>({start:r.start.tick,end:r.returned?.tick,frames:[...r.frames]})),
   hit:hit&&{contact:hit.contact,before:hit.before&&{p1:hit.before.p1,p2:hit.before.p2},after:{p1:hit.after.p1,p2:hit.after.p2,freeze:hit.after.freeze,heavyFx:hit.after.heavyFx}},
   hurtFrames:[...hurtFrames],coveredFreeze,airReturn,resume,contacts:[...contacts.values()].map(x=>x.contact),
   media,final:cur,failure,lastFrames:trace.slice(-12).map(r=>({t:r.tick,p1:r.p1,p2:r.p2,freeze:r.freeze,reason:r.reason}))};
 const json=JSON.stringify(report,null,2);
 if(process.env.BVN_ARCADE_CHAD_AIR_REPORT)await writeFile(process.env.BVN_ARCADE_CHAD_AIR_REPORT,json+"\n");console.log(json);
 assert(!failure,failure??"");
 assert(attempts.some(t=>t.first),"Physical K never launched original Naruto");
 assert(jumpDecisions.some(d=>d.jumpDraw.threshold===6),"INCONCLUSIVE: no true Level6 airborne pursuit choice");
 assert(proof&&proof.attackDraw.threshold===10,"INCONCLUSIVE: no actual original Chad airborne J decision");
 assert(acceptedStart&&acceptedStart.p2.actorSymbol===541&&acceptedStart.p2.inAir&&acceptedStart.p1.actorSymbol===737);
 if(!hit&&cur.reason==="chad-native-air-j-contact")assert.fail("RED: true native Chad signed tk contact hits ordinary Naruto but lacks consumer");
 assert(hit,"INCONCLUSIVE: source AIR J did not cause certified ordinary airborne contact");
 const {contact:h,before:b,after:a}=hit;
 assert.equal(h.sourceAction,"naruto-ordinary-chad-air-counter");
 assert([86,87].includes(h.frame??h.sourceFrame));assert.equal(h.hitVO.power,70);assert.equal(h.hitType,3);
 assert.equal(h.hpBefore-h.hpAfter,70);assert.equal(a.p1.hp,h.hpAfter);assert.equal(b.p1.hp,h.hpBefore);
 assert.equal(h.hurtVelocity.y,3);assert(h.victimYBefore>a.p2.y&&h.victimYBefore<floor);
 assert(a.p1.actorSymbol===737&&a.p2.actorSymbol===541&&a.p1.active==="naruto-ordinary-air-hurt");
 assert(Math.abs(a.p1.qi-b.p1.qi-5.6)<1e-8);assert(Math.abs(a.p2.qi-b.p2.qi-11.9)<1e-8);
 assert(a.freeze===24&&coveredFreeze);
 assert(hit.air&&[84,86,97].every(n=>hit.air.frames.has(n))&&hit.air.returned,"Actual contact producing run F84 / F86 / F97 / F98→67");
 assert(hurtFrames.has(1033)&&hurtFrames.has(1040));
 assert.equal([...contacts.values()].filter(x=>x.contact.attacker==="p2"&&x.contact.target==="p1"&&x.contact.hitVO?.id==="tk"&&x.contact.tick>=hit.air.start.tick&&x.contact.tick<=hit.air.returned.tick).length,1);
 assert(resume&&resume.p1.frame===1&&resume.p1.y===floor,"Normal original Naruto recovers");
 const around=(t,n,rate,channels=1)=>media.cues.some(x=>x.running&&x.samples===n&&x.rate===rate&&x.channels===channels&&Math.abs(x.t-t)<=3);
 const cue82=trace.find(r=>r.tick>=acceptedStart.tick&&r.tick<=h.tick&&r.p2.active==="native-air-j"&&r.p2.soundFrame===82),cue83=trace.find(r=>r.tick>=acceptedStart.tick&&r.tick<=h.tick&&r.p2.active==="native-air-j"&&r.p2.soundFrame===83);
 assert(cue82&&around(cue82.tick,8064,44100)&&cue83&&around(cue83.tick,8261,22050,2),"Original actual Chad F82/83 cues");
 assert(around(h.tick,8064,11025),"Original #9 heavy contact audio");
 assert(media.draws.some(x=>x.width===197&&x.height===1773&&x.t>=h.tick-2&&x.cell.join(",")==="1,1,195,195"),"Original #651 heavy contact effect");
 assert(media.draws.some(x=>x.width===332&&x.height===3193&&x.t>=acceptedStart.tick-2&&x.t<=h.tick+2));
 assert(media.draws.some(x=>x.width===52&&x.height===160&&x.t>=h.tick-2&&x.cell.join(",")==="1,1,50,52"));
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
