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
 // Align the world animation phase without setting actor state or health.
 if(w.f.world%2!==0)w=await wait(v=>v.f?.world===w.f.world+1,"even world phase",4);
 const advance=async(n,label)=>{const start=(await read()).f.world;return (await wait(v=>v.f?.world===start+n,label,4)).f;};
 await p.keyboard.down("KeyD");await p.keyboard.down("ArrowLeft");
 await advance(26,"26 real approach ticks");await p.keyboard.up("KeyD");await p.keyboard.up("ArrowLeft");
 const initial=await advance(4,"released and warmed standing");
 assert.equal(initial.p2.x-initial.p1.x,81,"expected source post-walk gap");
 await p.keyboard.down("KeyJ");await advance(1,"P1 first J");await p.keyboard.up("KeyJ");
 const tail=(await wait(v=>v.f?.p1.frame===133,"first J whiff has reached source tail",4)).f;
 assert.equal(tail.p1.hp,1000);assert.equal(tail.p2.hp,1000);
 await p.keyboard.down("ArrowLeft");const grant=await advance(7,"Naruto approaches after F132");await p.keyboard.up("ArrowLeft");
 assert(grant.p1.frame>=135&&grant.p1.frame<=138,"ordinary J2 grant live");
 await p.keyboard.down("KeyJ");await p.keyboard.down("Numpad1");await advance(1,"simultaneous real J actions");await p.keyboard.up("KeyJ");await p.keyboard.up("Numpad1");
 const hit=(await wait(v=>v.f?.worldRan&&v.f.p1.frame===148&&v.f.p2.frame===132||v.f?.contacts?.length,"same animation contact",4)).f;
 const report={frames:[hit.p1.frame,hit.p2.frame],x:[hit.p1.x,hit.p2.x],hp:[hit.p1.hp,hit.p2.hp],contacts:hit.contacts.map(c=>({id:c.id,attacker:c.attacker,target:c.target,hitType:c.hitType,sourceFrame:c.sourceFrame,hpAfter:c.hpAfter}))};
 console.log(JSON.stringify(report));
 assert.equal(report.x[1]-report.x[0],34,"both geometry overlap at post-push distance");
 assert.deepEqual(report.hp,[980,950],"native independently sampled mixed J trade");
 assert.equal(report.contacts.length,2);
 await wait(v=>v.f?.p1.pose==="idle"&&v.f?.p2.pose==="idle","both recover");
 await p.keyboard.down("Escape");w=await wait(v=>v.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=v=>v.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(v=>v.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=v=>v.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(v=>v.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(v=>v.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(v=>v.t?.generation===generation+1&&v.returned&&!v.admitted,"return title");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true,mode:40}));
}finally{await browser.close();}
