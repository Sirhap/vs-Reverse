// Original normal no-parameter Arcade entry, original legal roster and
// controlled legal source AI skill sampling; all actor/HP/clock are actual.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash);
const level=1,rival="uryuu",recovery=process.env.BVN_SKILL2_RECOVERY??"none";
assert(["none","jump"].includes(recovery));
const code=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n"),skillLine=code.findIndex(l=>l.includes("for(const k of available)if(sample(k,"))+1,dashLine=code.findIndex(l=>l.includes('sample("dash"'))+1,jumpLine=code.findIndex(l=>l.includes('const jump=sample("jump"'))+1;
assert(skillLine>0&&dashLine>0&&jumpLine>0);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await c.addInitScript(({skillLine,dashLine,jumpLine,recovery})=>{
  const real=Math.random;
  const observed=window.uryuuSkill2Observed={roster:0,draws:[],castFrames:[],victimArt:[],rivalJumpArt:[],airArt:[],audio:[],keys:[]};let skillIndex=0;
  Math.random=function(){
    const stack=Error().stack;
    if(stack.includes("initSingle")){observed.roster++;return .1;}
    if(stack.includes("sampleArcadeBleachFirstNeutral")){
     const g=window.bvnStockBleachFirstIntro?.ground,caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
     if(caller===dashLine)skillIndex=0;
     if(recovery==="jump"&&caller===jumpLine&&g?.p2.active==="uryuu-arcade-skill2"&&g.p2.uryuuUpJ?.phase==="fall"&&g.p2.frame===63){observed.draws.push({tick:g.tick,key:"jump",roll:.0005});return .0005;}
     if(caller===skillLine){
       const n=skillIndex++;
       if(g&&!g.contacts.some(x=>x.id==="kj2")&&["idle","walk"].includes(g.p2.pose)&&g.p2.grounded&&g.p1.inAir&&n===(g.p2.pose==="idle"?1:0)&&Math.abs(g.p1.x-g.p2.x)<=70){observed.draws.push({tick:g.tick,key:"skill2",roll:.005});return .005;}
     }
     return .95;
    }
    return real();
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
    const g=window.bvnStockBleachFirstIntro?.ground;
    if(this.canvas.id==="duel"&&g?.p2.active==="uryuu-arcade-skill2"&&im.width===512&&im.height===344)observed.castFrames.push(g.p2.frame);
    if(this.canvas.id==="duel"&&g?.p2.active==="native-jump"&&im.width===512&&im.height===108)observed.rivalJumpArt.push(g.p2.frame);
    if(this.canvas.id==="duel"&&g?.p2.active==="native-jump"&&im.width===111&&im.height===101)observed.airArt.push(g.p2.frame);
    if(this.canvas.id==="duel"&&g?.p1.active==="naruto-ordinary-air-hurt"&&a.length===8&&im?.width===52&&im.height===160)observed.victimArt.push([g.p1.frame,im.width,im.height,a[0],a[1]]);
    return draw.call(this,im,...a);
  };
  AudioBufferSourceNode.prototype.start=function(...a){
    if(this.buffer&&!this.loop)observed.audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
    return start.apply(this,a);
  };
  addEventListener("keydown",e=>{if(e.isTrusted)observed.keys.push(["down",e.code]);},true);
  addEventListener("keyup",e=>{if(e.isTrusted)observed.keys.push(["up",e.code]);},true);
 },{skillLine,dashLine,jumpLine,recovery});
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro,notice:document.querySelector("#asset-status").textContent}));
 async function wait(f,why){for(let i=0;i<1100;i++){const r=await read();if(errors.length)throw Error(errors.join(";"));if(f(r))return r;await p.clock.runFor(20);await sleep(4);}throw Error(why+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"menu");
 const enter=async()=>{await mid((await read()).t.rows.find(x=>x.key==="option"));await p.clock.runFor(220);await mid((await read()).t.rows.find(x=>x.key==="option"));await p.clock.runFor(1150);};
 await enter();await wait(r=>r.t.settings?.values.AI_level===1,"original option");
 await p.keyboard.press("s");await p.keyboard.press("s");if(level===6)await p.keyboard.press("a");await p.clock.runFor(32);
 assert.equal((await read()).t.settings.values.AI_level,level);
 for(let i=0;i<7;i++)await p.keyboard.press("s");await p.keyboard.press("j");await wait(r=>r.t.titleInput,"applied option");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"reopened menu");assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),String(level));
 await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(r=>r.t.section==="single"&&r.t.rows.some(t=>t.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await mid((await read()).t.rows.find(r=>r.key==="arcade"));await p.clock.runFor(230);if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"original fighter selection");
 await tap(750,125);await tap(750,125);await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Naruto selection");await tap(40,125);
 w=await wait(r=>r.a?.mission,"true opposite faction");assert.deepEqual([w.a.mission.p1.fighter,w.a.mission.p2.fighter,w.a.mission.map,w.a.mission.aiLevel],["naruto",rival,"jianchang",level]);
 w=await wait(r=>["bleach-first-active","bleach-first-combat-boundary","bleach-first-loaded","loading-failed"].includes(r.a.phase),"actual source intro+round");
 assert.equal(w.a.phase,"bleach-first-active",JSON.stringify(w.a));assert.equal(w.a.loaded.jobs,6);
 let held=null,jumping=false,pressed=false,cast=null,hit=null,completed=false,attackAfter=false,rows=[],frames=new Set(),hurtFrames=new Set(),jumpFrames=new Set(),lastTick=-1,recoveryChoice=null,recoveryEvidence=[],nativeRows=[],nativeFx=[];
 for(let i=0;i<650;i++){
  w=await read();const g=w.g.ground;
  if(errors.length)throw Error(errors.join(";"));
  for(const d of g.decisions)if(d.sourceFrame!==undefined&&!recoveryEvidence.some(r=>r.tick===d.tick))recoveryEvidence.push(d);
  if(recovery==="jump"){recoveryChoice??=g.decisions.find(d=>d.sourceFrame===63&&d.action==="jump");if(g.p2.active==="native-jump"){const j=g.p2.nativeJump;nativeRows.push({tick:g.tick,frame:g.p2.frame,phase:j.phase,x:g.p2.x,y:g.p2.y,vecY:g.p2.vecY,jumpTimes:j.jumpTimes,airHitTimes:j.airHitTimes,inAir:g.p2.inAir,bodyFrame:g.p2.cachedBodyFrame,event:g.p2.move?.evidence?.event});}for(const e of g.jumpFx??[])if(e.seat===2&&!nativeFx.some(x=>x.key===e.key&&x.tick===e.tick))nativeFx.push(e);if(g.reason==="bleach-first-jump")break;}
  if(g.reason||w.a.phase!=="bleach-first-active")throw Error("skill2 boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,contacts:g.contacts,decisions:g.decisions.slice(-5)}));
  cast??=g.decisions.find(d=>d.action==="skill2"&&d.skill2Draw?.pass);
  if(g.p2.active==="uryuu-arcade-skill2")frames.add(g.p2.frame);
  if(g.p1.pose==="jump"&&g.p1.inAir&&!hit)jumpFrames.add(g.p1.frame);
  hit??=g.contacts.find(h=>h.id==="kj2");
  if(hit){hurtFrames.add(g.p1.frame);if(g.tick!==lastTick||g.freeze)rows.push([g.tick,g.freeze,g.p1.frame,g.p1.hp,g.p2.qi,g.p1.actionState,g.p1.move?.jumpState?.jumpTimes]);lastTick=g.tick;}
  if(hit&&g.p1.pose==="idle"&&g.p1.active==="move"&&g.p2.active==="move"&&g.p1.canBeHit&&g.p2.pose==="idle"){completed=true;break;}
  const gap=Math.abs(g.p1.x-g.p2.x),toward=g.p1.x<g.p2.x?"d":"a";
  const moving=!jumping&&!cast&&gap>45?toward:null;
  if(held!==moving){if(held)await p.keyboard.up(held);if(moving)await p.keyboard.down(moving);held=moving;}
  if(!jumping&&!held&&gap<=45&&["idle","walk"].includes(g.p1.pose)&&g.p1.grounded){await p.keyboard.down("k");jumping=true;pressed=true;}
  if(pressed&&g.p1.pose==="jump"){await p.keyboard.up("k");pressed=false;}
  await p.clock.runFor(17);
 }
 if(held)await p.keyboard.up(held);if(pressed)await p.keyboard.up("k");
 if(completed){await p.keyboard.down("j");for(let i=0;i<6;i++){await p.clock.runFor(17);const g=(await read()).g.ground;if(g.p1.active==="attack"){attackAfter=true;break;}}await p.keyboard.up("j");}
 w=await read();const g=w.g.ground,obs=await p.evaluate(()=>window.uryuuSkill2Observed);
 console.log(JSON.stringify({mission:w.a.mission,recovery,recoveryChoice,recoveryEvidence,nativeRows,nativeFx,reason:g.reason,completed,attackAfter,cast,hit,frames:[...frames],jumpFrames:[...jumpFrames],hurtFrames:[...hurtFrames],rows,obs,final:{tick:g.tick,p1:g.p1,p2:g.p2,contacts:g.contacts}}));
 assert(cast&&cast.skill2Draw.roll===.005&&cast.skill2Draw.pass&&jumpFrames.size>0);
 assert(hit);
 if(recovery==="jump"){
  assert.equal(g.reason,null,"original F63 selected jump must enter signed native CPU jump");assert(completed&&attackAfter);
  assert.equal(recoveryChoice?.sourceFrame,63);assert.equal(recoveryChoice.action,"jump");assert.equal(recoveryChoice.sourceSelection.key,"jump");assert(recoveryChoice.sourceSelection.pass&&recoveryChoice.sourceSelection.threshold===.01&&recoveryChoice.sourceSelection.roll===.0005);assert(recoveryChoice.drawKeys.includes("skillAIR"));
  const launch=nativeRows.find(r=>r.phase==="rise"&&r.frame===53&&r.vecY===-15);assert(launch&&launch.jumpTimes===1&&launch.airHitTimes===1&&launch.inAir);
  // If stage contact and the 30 Hz actor callback share one world wall,
  // the source enters F68 then immediately animates to F69. Require the
  // real land event and next source frame, not a fabricated extra F68 wall.
  assert(nativeRows.some(r=>r.frame===58&&r.phase==="midair")&&nativeRows.some(r=>[68,69].includes(r.frame)&&r.phase==="landing"&&r.event==="land"&&!r.inAir));assert(nativeRows.some(r=>r.frame===70&&r.phase==="landing"));
  assert(nativeRows.some(r=>r.y<launch.y)&&nativeRows.every(r=>r.jumpTimes>=0));assert.equal(nativeFx.filter(e=>e.key==="air").length,1);assert.equal(nativeFx.filter(e=>e.key==="land").length,1);
  assert(obs.rivalJumpArt.includes(53)&&obs.rivalJumpArt.includes(58)&&(obs.rivalJumpArt.includes(68)||obs.rivalJumpArt.includes(69))&&obs.rivalJumpArt.includes(70)&&obs.airArt.length>0);
  assert(obs.audio.filter(a=>a.join()==="8064,11025,1").length===3&&obs.audio.filter(a=>a.join()==="3990,22050,1").length===2);
  assert.equal(g.p1.hp,920);assert.equal(g.p2.hp,1000);assert(Math.abs(g.p2.qi-23.6)<1e-8);assert.equal(g.contacts.filter(h=>h.id==="kj2").length,1);assert.equal(g.p2.pose,"idle");assert(g.p2.canBeHit);assert.equal(g.p2.uryuuSkill2Jump,false);assert.equal(g.p2.uryuuUpJ,null);assert.equal(g.p2.nativeJump,null);assert.deepEqual([g.p2.jumpTimes,g.p2.airHitTimes],[2,1]);assert.deepEqual(errors,[]);
 }
 else {
 assert(completed&&attackAfter);
 assert.deepEqual([hit.hitType,hit.hitVO.power,hit.hpBefore-hit.hpAfter,hit.hitVO.hity,hit.hurtVelocity.y,hit.hitVO.hurtType],[3,80,80,-8,-11,0]);assert([366,367].includes(hit.sourceFrame)&&hit.victimY<554&&hit.victimFrame>=54&&hit.victimFrame<=78);
 assert([362,364,366,367,371,379,63,68,69,70].every(f=>frames.has(f))&&[1033,1040,1].every(f=>hurtFrames.has(f)));
 assert(obs.castFrames.includes(366)&&obs.victimArt.some(a=>a[0]===1033)&&obs.victimArt.some(a=>a[0]===1040),"original actual caster and victim art");
 assert(obs.audio.some(a=>a.join()==="16405,22050,1")&&obs.audio.some(a=>a.join()==="8261,22050,1"),"original F364/F367 PCM");
 assert(rows.some(r=>r[1]===24)&&rows.some(r=>r[4]===23.6)&&rows.every(r=>r[3]===920)&&g.p1.hp===920&&g.contacts.filter(h=>h.id==="kj2").length===1,"normal hurt freeze/qi/exact one hit");
 assert(obs.keys.some(k=>k.join()==="down,KeyK")&&obs.keys.some(k=>k.join()==="down,KeyJ"));
 assert.equal(obs.roster,1);assert.deepEqual(errors,[]);
 assert(recoveryEvidence.some(d=>d.sourceFrame===63&&d.drawKeys.includes("skillAIR"))&&recoveryEvidence.some(d=>d.sourceFrame===68&&!d.drawKeys.includes("attack"))&&recoveryEvidence.some(d=>d.sourceFrame===69&&d.drawKeys.includes("attack")));
 }
}finally{await b.close();}
