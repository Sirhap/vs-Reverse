import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";

const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash,"default title URL required");
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const p=await c.newPage(),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await c.addInitScript(()=>{
  const voices=[],start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer&&!this.loop)voices.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
   return Reflect.apply(start,this,args);
  };
  Object.defineProperty(window,"__motionVoiceFormats",{get:()=>voices.slice()});
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 const wait=async(fn,label,stepMs=18)=>{
  for(let i=0;i<1800;i++){const v=await read();if(errors.length)throw Error(errors.join(";"));if(fn(v))return v;await p.clock.runFor(stepMs);await sleep(6);}
  throw Error(label+" "+JSON.stringify(await read()));
 };
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(v=>v.t?.boot?.button&&Math.abs(v.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const generation=(await wait(v=>v.t?.titleInput,"title")).t.generation;await tap(396,300);w=await wait(v=>v.t?.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(v=>v.s?.stage==="fighter"||v.t?.menuInput&&v.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(v=>v.s?.stage==="fighter"&&v.s.inputReady,"fighters");
 await tap(40,125);await wait(v=>v.s.seats[0].frame===13&&!v.s.seats[1].hidden,"P1 Ichigo");
 await tap(750,125);await wait(v=>v.s.seats[1].frame===5,"P2 Naruto");
 await wait(v=>v.s.stage==="assist"&&v.s.inputReady,"assists");
 await tap(40,125);await wait(v=>v.s.seats[0].frame===13&&!v.s.seats[1].hidden,"Kon");await tap(750,125);
 w=await wait(v=>v.s.stage==="map"&&v.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","naruto"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(v=>v.s.mapId==="xianshi","map");await p.clock.runFor(900);await mid(w.s.mapPaint.hitZones.center);
 w=await wait(v=>v.admitted&&v.f?.actionEnabled&&v.f.overlayFrame===null&&v.f.p2.frame===1&&v.f.p2.energy===100,"admitted Mode40");
 const mark=await p.evaluate(()=>__motionVoiceFormats.length);
 await p.keyboard.down("Numpad2");
 const rise=(await wait(v=>v.f?.worldRan&&v.f.p2.frame===59&&v.f.p2.y<570&&v.f.p2.k===true,"first airborne F59 with K held",4)).f;
 await p.keyboard.down("Numpad3");
 const entered=(await wait(v=>v.f?.worldRan&&v.f.tick>rise.tick,"next world step with K+L",4)).f;
 console.log(JSON.stringify({rise:{tick:rise.tick,frame:rise.p2.frame,y:rise.p2.y,k:rise.p2.k},entered:{tick:entered.tick,active:entered.p2.active,frame:entered.p2.frame,energy:entered.p2.energy,k:entered.p2.k,events:entered.dash?.events}}));
 assert.equal(entered.p2.active,"dash","held but ungranted K cannot veto air L");
 assert.equal(entered.p2.energy,70);
 assert(entered.dash?.events.some(e=>e.type==="dash-enter"&&e.airborne));
 await p.keyboard.up("Numpad3");await p.keyboard.up("Numpad2");
 const launch=entered.dash.events.some(e=>e.type==="dash-launch"&&e.airborne)?entered:(await wait(v=>v.f?.dash?.events.some(e=>e.type==="dash-launch"&&e.airborne),"F35 airborne launch",4)).f;
 assert.equal(launch.p2.frame,35);
 const landed=(await wait(v=>v.f?.p2.frame===74,"landing F74",4)).f;
 await wait(v=>v.f?.p2.frame===1&&v.f.p2.y===570,"original return idle");
 const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),rise.tick);
 assert.equal(trace.flatMap(r=>r.dash?.events??[]).filter(e=>e.type==="dash-launch"&&e.airborne).length,1);
 const voices=await p.evaluate(m=>__motionVoiceFormats.slice(m),mark);
 assert.equal(voices.filter(a=>a.join()==="17952,22050,1").length,1);
 console.log(JSON.stringify({launch:{frame:launch.p2.frame,y:launch.p2.y,energy:launch.p2.energy},landing:{frame:landed.p2.frame,y:landed.p2.y},voices,finalIdle:true}));
 await p.keyboard.down("Escape");w=await wait(v=>v.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=v=>v.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(v=>v.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=v=>v.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(v=>v.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(v=>v.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(v=>v.t?.generation===generation+1&&v.returned&&!v.admitted,"return title");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true,mode:40}));
}finally{await browser.close();}
