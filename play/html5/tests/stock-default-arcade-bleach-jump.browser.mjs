// Real no-query original Naruto SINGLE K, ordinary and second air jump, using the already signed #737 jump timeline.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
assert(!url.search&&!url.hash);
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await c.addInitScript(()=>{Error.stackTraceLimit=50;const random=Math.random;window.missionDraws=0;window.jumpSounds=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)window.jumpSounds.push(this.buffer.length);return start.apply(this,a);};
  Math.random=()=>{const stack=Error().stack;if(stack.includes("initSingle")){window.missionDraws++;return .1;}if(stack.includes("sampleArcadeBleachFirstNeutral"))return .95;return random();};
 });
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 const read=()=>p.evaluate(()=>{const status=document.querySelector("#asset-status");return {t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro,notice:status.textContent,hidden:status.hidden,draws:window.missionDraws};});
 async function wait(f,why){for(let i=0;i<1100;i++){const r=await read();if(errors.length)throw Error(errors.join(";"));if(f(r))return r;await p.clock.runFor(20);await sleep(4);}throw Error(why+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"menu");await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(r=>r.t.section==="single"&&r.t.rows.some(t=>t.key==="arcade"),"single");
 await p.clock.runFor(260);await mid((await read()).t.rows.find(r=>r.key==="arcade"));await p.clock.runFor(230);
 if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));
 await wait(r=>r.a?.phase==="tutorial","original tutorial");
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"fighter selection");
 await tap(750,125);await tap(750,125);w=await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Naruto selection");
 assert.deepEqual(w.s.fighterChoices,["naruto"]);await tap(40,125);
 w=await wait(r=>r.a?.phase==="bleach-first-active","true signed battle");assert.equal(w.a.loaded.jobs,6);
 const base=w.g.ground.p1.y,frames=new Set(),children=new Set(),events=new Set(),effectKeys=new Set(),details=[],seenTicks=new Set();
 async function observe(){
  w=await read();const g=w.g.ground,a=g.p1;assert.equal(g.reason,null,JSON.stringify(g));assert.equal(g.contacts.length,0);assert.equal(w.draws,1);
  frames.add(a.frame);if(a.move?.evidence.childFrame)children.add(a.move.evidence.childFrame);for(const e of g.jumpFx??[])effectKeys.add(e.key);
  const ev=a.move?.evidence;if(ev?.event&&!seenTicks.has(ev.tick)){seenTicks.add(ev.tick);events.add(ev.event);}
  return a;
 }
 async function jump(double=false){
  let launched=false,second=false,lowest=base,firstX,landed=false;
  await p.keyboard.down("k");for(let f=0;f<3;f++){await p.clock.runFor(17);await observe();}await p.keyboard.up("k");
  for(let i=0;i<1000;i++){
   const a=await observe();lowest=Math.min(lowest,a.y);const j=a.move?.jumpState;
   if(a.inAir){launched=true;firstX??=a.x;}
   if(double&&launched&&!second&&j?.jumpGranted&&j.jumpTimes===1){
    await p.keyboard.down("k");await p.keyboard.down("d");for(let f=0;f<4;f++){await p.clock.runFor(17);const v=await observe();lowest=Math.min(lowest,v.y);}await p.keyboard.up("k");second=true;
   }
   if(launched&&!a.inAir&&second)await p.keyboard.up("d");
   if(launched&&a.pose==="idle"&&!a.inAir){landed=true;await p.keyboard.up("d");details.push({double,lowest,dx:a.x-firstX,y:a.y});break;}
   await p.clock.runFor(17);
  }
  assert(launched&&landed&&(!double||second),JSON.stringify({details,double,launched,landed,second,p1:w.g.ground.p1,events:[...events]}));
 }
 await jump();await jump(true);
 assert(details[0].lowest<base-35);assert(details[1].lowest<details[0].lowest-20);assert(details[1].dx>12);
 for(const f of [54,59,64,75,78,1])assert(frames.has(f),JSON.stringify([...frames]));
 assert(children.has(2)&&children.has(3));assert(events.has("air-launch")&&events.has("launch")&&events.has("land"),JSON.stringify([...events]));
 assert(effectKeys.has("launch")&&effectKeys.has("air")&&effectKeys.has("land"),JSON.stringify([...effectKeys]));
 const sounds=await p.evaluate(()=>window.jumpSounds);
 assert(sounds.filter(n=>n===8064).length>=3);assert(sounds.filter(n=>n===3990).length>=2);assert.equal(w.g.ground.p1.hp,1000);
 console.log(JSON.stringify({phase:w.a.phase,frames:[...frames],children:[...children],events:[...events],effects:[...effectKeys],details,sounds,draws:w.draws}));
}finally{await b.close();}
