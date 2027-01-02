// Original normal no-parameter arcade entry; only original roster / legal
// source RNG requests are controlled for the targeted defense fixture.
// Native AI smoke leaves all AI draws untouched, only picks the legal Uryuu roster.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash);
const level=1,rival="uryuu",native=process.env.BVN_URYUU_NATIVE==="1";
const guardLine=readFileSync(new URL("../core/stock-arcade-candidate-ai.mjs",import.meta.url),"utf8").split("\n").findIndex(l=>l.includes('sample("defense"'))+1;
assert(guardLine>0);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await c.addInitScript(({guardLine,native})=>{
  const real=Math.random;
  const observed=window.uryuuGuardObserved={roster:0,draws:[],poseFrames:[],audio:[],keys:[]};
  Math.random=function(){
    const stack=Error().stack;
    if(stack.includes("initSingle")){observed.roster++;return .1;}
    if(!native&&stack.includes("sampleArcadeBleachFirstNeutral")){
     const g=window.bvnStockBleachFirstIntro?.ground,caller=Number(stack.match(/at sampleNeutral[^\n]*stock-arcade-candidate-ai\.mjs:(\d+):\d+/)?.[1]);
     if(g&&!g.contacts.some(c=>c.attacker==="p1"&&c.kind==="block")&&caller===guardLine&&g.p1.active==="attack"&&g.p1.frame<=130&&["idle","walk"].includes(g.p2.pose)&&Math.abs(g.p1.x-g.p2.x)<=60){
      observed.draws.push({tick:g.tick,key:"defense",roll:.01});return .01;
     }
     return .95;
    }
    return real();
  };
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
    const r=window.bvnStockBleachFirstIntro?.ground?.p2;
    if(r?.active==="uryuu-arcade-guard"&&im.width===512&&im.height===120&&[126,166].includes(a[0])&&a[1]===1)
      observed.poseFrames.push([r.frame,a[0],a[2],a[3]]);
    return draw.call(this,im,...a);
  };
  AudioBufferSourceNode.prototype.start=function(...a){
    if(this.buffer&&!this.loop)observed.audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
    return start.apply(this,a);
  };
  addEventListener("keydown",e=>{if(e.isTrusted)observed.keys.push(["down",e.code]);},true);
  addEventListener("keyup",e=>{if(e.isTrusted)observed.keys.push(["up",e.code]);},true);
 },{guardLine,native});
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
 let held=null,press=false,completed=false,block=null,guardReceipt=null,frames=new Set(),freeze=[],clockRows=[],nativeBoundary=null;
 const baseScore=w.g.ground.score;
 for(let i=0;i<(native?480:800);i++){
  w=await read();const g=w.g.ground;
  if(errors.length)throw Error(errors.join(";"));
  if(g.reason||w.a.phase!=="bleach-first-active"){
   if(native){nativeBoundary={reason:g.reason,phase:w.a.phase,decisions:g.decisions.slice(-4),contacts:g.contacts.slice(-5),tick:g.tick};break;}
   throw Error("guard boundary "+JSON.stringify({reason:g.reason,p1:g.p1,p2:g.p2,contacts:g.contacts,decisions:g.decisions.slice(-5)}));
  }
  if(g.p2.active==="uryuu-arcade-guard")frames.add(g.p2.frame);
  guardReceipt??=g.decisions.find(d=>d.action==="defense"&&d.defenseDraws?.some(x=>x.key==="defense"&&x.pass));
  block??=g.contacts.find(v=>v.attacker==="p1"&&v.kind==="block");
  if(block){freeze.push(g.freeze);clockRows.push([g.tick,g.freeze,g.p2.hitGap,g.p2.energyCooldown]);}
  if(block&&frames.has(967)&&g.p2.active==="move"&&g.p2.actionState===0){completed=true;break;}
  if(press){await p.keyboard.up("j");press=false;}
  const gap=Math.abs(g.p1.x-g.p2.x),toward=g.p1.x<g.p2.x?"d":"a";
  const free=["idle","walk"].includes(g.p1.pose)&&g.p1.actionState===0;
  const moving=free&&!block&&gap>40?toward:null;
  if(held!==moving){if(held)await p.keyboard.up(held);if(moving)await p.keyboard.down(moving);held=moving;}
  if(!block&&!held&&free&&gap<=40&&["idle","walk","guard","guard-recovery","hurt"].includes(g.p2.pose)){await p.keyboard.down("j");press=true;}
  await p.clock.runFor(17);
 }
 if(held)await p.keyboard.up(held);if(press)await p.keyboard.up("j");
 w=await read();const g=w.g.ground,obs=await p.evaluate(()=>window.uryuuGuardObserved);
 const summary={native,mission:w.a.mission,completed,block,frames:[...frames],guardReceipt,freeze,clockRows,score:g.score,baseScore,contacts:g.contacts,obs,nativeBoundary};
 console.log(JSON.stringify(summary));
 assert.equal(obs.roster,1);assert.deepEqual(errors,[]);
 if(!native){
  assert(block&&completed,"original guard contact and release");
  assert.equal(guardReceipt?.defenseDraws.find(d=>d.key==="defense")?.roll,.01);
  assert.deepEqual([block.hitType,block.hpBefore-block.hpAfter,block.energyBefore-block.energyAfter,block.holdAnimation],[2,1,4,5]);
  assert(frames.has(964)&&frames.has(967)&&obs.poseFrames.some(r=>r[0]===964&&r[1]===166)&&obs.poseFrames.some(r=>r[0]===967&&r[1]===126));
  assert(obs.audio.some(a=>a.join()==="13824,22050,1"));
  assert(freeze.includes(3)&&clockRows.some(r=>r[2]===4),"source contact freeze/4 callback hit gap");
  assert(obs.keys.some(k=>k.join()==="down,KeyJ"));
  assert.equal(g.score,baseScore,"block must not award normal HIT_TARGET score");
 }
}finally{await b.close();}
