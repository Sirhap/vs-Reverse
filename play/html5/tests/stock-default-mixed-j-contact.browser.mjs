import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";

const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash,"default title URL required");
const variant=process.env.BVN_MIXED_J_CASE??"both";
assert(["both","single","far","mirror"].includes(variant));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const p=await c.newPage(),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await c.addInitScript(()=>{
  const observation={voices:[],draw:{j2:0,narutoJ1:0,ichigoHurt:0,narutoHurt:0,type1:0,type2:0}},
   start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){
   const result=Reflect.apply(start,this,args);
   if(this.buffer&&!this.loop)observation.voices.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
   return result;
  };
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   const result=Reflect.apply(draw,this,[image,...args]);
   if(this.canvas.id==="duel"&&args.length===8){
    const key={"132x499":"j2","54x223":"narutoJ1","77x269":"ichigoHurt","52x160":"narutoHurt","116x605":"type1","59x184":"type2"}[image.width+"x"+image.height];
    if(key)observation.draw[key]++;
   }
   return result;
  };
  Object.defineProperty(window,"__mixedJObservation",{get:()=>JSON.parse(JSON.stringify(observation))});
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 const wait=async(fn,label,stepMs=18)=>{
  for(let i=0;i<1800;i++){const v=await read();if(errors.length)throw Error(errors.join(";"));if(fn(v))return v;await p.clock.runFor(stepMs);await sleep(6);}
  const last=await read();throw Error(label+" "+JSON.stringify({notice:last.notice,stage:last.s?.stage,loading:last.s?.loading?.phase,f:last.f,pause:last.pause}));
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
 const even=async()=>{const f=(await read()).f;if(f.world%2!==0)await wait(v=>v.f?.world===f.world+1,"even world phase",4);};
 const advance=async(n,label)=>{const start=(await read()).f.world;return (await wait(v=>v.f?.world===start+n,label,4)).f;};
 const observation=()=>p.evaluate(()=>window.__mixedJObservation);
 const rowsFrom=world=>p.evaluate(n=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=n),world);
 const stood=f=>f?.active==="move"&&f.frame===1&&f.actionState===0;
 const mirror=variant==="mirror";
 const towards=mirror?["KeyA","ArrowRight"]:["KeyD","ArrowLeft"];
 let initial,m,expectedGap;
 if(mirror){
  // Approach before using a genuine jump to cross the opponent; no
  // position or pose injection.
  await even();
  await p.keyboard.down("KeyD");await p.keyboard.down("ArrowLeft");
  await advance(24,"mirror setup approach");await p.keyboard.up("KeyD");await p.keyboard.up("ArrowLeft");
  await advance(4,"mirror setup warmed");
  await p.keyboard.down("KeyD");await p.keyboard.down("KeyK");
  await wait(v=>v.f?.p1.y<570&&v.f.p1.x-v.f.p2.x>70,"jump around opponent",4);
  await p.keyboard.up("KeyK");await p.keyboard.up("KeyD");
  w=await wait(v=>stood(v.f?.p1)&&stood(v.f?.p2)&&v.f.p1.y===570,"land on opposite side",4);
  assert(w.f.p1.x>w.f.p2.x);
  if(w.f.p1.x-w.f.p2.x>98){
   await p.keyboard.down("KeyA");
   await wait(v=>v.f.p1.x-v.f.p2.x<=95,"opposite approach",4);
   await p.keyboard.up("KeyA");
  }else if(w.f.p1.x-w.f.p2.x<87){
   await p.keyboard.down("KeyD");
   await wait(v=>v.f.p1.x-v.f.p2.x>=90,"opposite separate",4);
   await p.keyboard.up("KeyD");
  }
  await wait(v=>stood(v.f?.p1)&&stood(v.f?.p2)&&v.f.p1.facing===-1&&v.f.p2.facing===1,"opposite warmed facing",4);
  await even();initial=(await read()).f;
  const gap=initial.p1.x-initial.p2.x;
  assert(gap>=81&&gap<=101,"mirror range admits a whiff then a valid mixed J");
  m=Math.max(4,Math.min(11,Math.round((gap-19-34)/4)));
 }else{
  await even();
  const n=variant==="both"?26:variant==="single"?24:5;
  m=variant==="both"?7:4;
  await p.keyboard.down(towards[0]);await p.keyboard.down(towards[1]);
  await advance(n,n+" real approach ticks");await p.keyboard.up(towards[0]);await p.keyboard.up(towards[1]);
  initial=await advance(4,"released and warmed standing");
  if(variant!=="far")assert.equal(initial.p2.x-initial.p1.x,variant==="both"?81:95);
  expectedGap=variant==="both"?34:variant==="single"?60:null;
 }
 await p.keyboard.down("KeyJ");await advance(1,"P1 first J");await p.keyboard.up("KeyJ");
 const tail=(await wait(v=>v.f?.p1.frame===133,"first J whiff has reached source tail",4)).f;
 assert.equal(tail.p1.hp,1000);assert.equal(tail.p2.hp,1000);
 await p.keyboard.down(towards[1]);const grant=await advance(m,"Naruto approaches after F132");await p.keyboard.up(towards[1]);
 assert(grant.p1.frame>=135&&grant.p1.frame<=138,"ordinary J2 grant live");
 const before=await observation();
 await p.keyboard.down("KeyJ");await p.keyboard.down("Numpad1");await advance(1,"simultaneous real J actions");await p.keyboard.up("KeyJ");await p.keyboard.up("Numpad1");
 const hit=(await wait(v=>v.f?.worldRan&&(v.f.p1.frame===148&&v.f.p2.frame===132||v.f.contacts?.length),"same animation contact",4)).f;
 const source=hit.contacts.map(c=>({id:c.id,attacker:c.attacker,target:c.target,hitType:c.hitType,sourceFrame:c.sourceFrame,hpAfter:c.hpAfter,
   hurtVelocity:c.hurtVelocity,hitRect:c.hitRect}));
 const distance=Math.abs(hit.p2.x-hit.p1.x),report={variant,frames:[hit.p1.frame,hit.p2.frame],x:[hit.p1.x,hit.p2.x],
   face:[hit.p1.facing,hit.p2.facing],distance,hp:[hit.p1.hp,hit.p2.hp],qi:[hit.p1.qi,hit.p2.qi],source};
 console.log(JSON.stringify(report));
 if(expectedGap!=null)assert.equal(distance,expectedGap,"source post-push distance");
 if(mirror)assert(hit.p1.x>hit.p2.x&&distance>=25&&distance<=45);
 const count=variant==="both"||mirror?2:variant==="single"?1:0;
 const expected=variant==="far"?[1000,1000]:variant==="single"?[1000,950]:[980,950];
 assert.deepEqual(report.hp,expected,"native independently sampled mixed J trade");
 assert.equal(source.length,count);
 if(count>0){
  assert.deepEqual([source[0].id,source[0].attacker,source[0].target,source[0].sourceFrame,source[0].hitType,source[0].hpAfter],
   ["k2","p1","p2",148,1,950]);
  assert.deepEqual(source[0].hurtVelocity,{x:mirror?-2:2,y:0});
  assert(source[0].hitRect.width>0&&source[0].hitRect.height>0);
 }
 if(count===2){
  assert.deepEqual([source[1].id,source[1].attacker,source[1].target,source[1].sourceFrame,source[1].hitType,source[1].hpAfter],
   ["k1","p2","p1",132,2,980]);
  assert.deepEqual(source[1].hurtVelocity,{x:mirror?2:-2,y:0});
  assert(source[1].hitRect.width>0&&source[1].hitRect.height>0);
 }
 if(variant==="far")assert(distance>100);
 const end=(await wait(v=>stood(v.f?.p1)&&stood(v.f?.p2)&&v.f.world>hit.world,"both recover")).f;
 const trace=await rowsFrom(hit.world),contacts=trace.filter(r=>r.worldRan).flatMap(r=>r.contacts);
 assert.deepEqual(contacts.map(c=>[c.id,c.attacker]),source.map(c=>[c.id,c.attacker]),"accepted active-window hits never replay");
 if(count){
  const next=[1,2,3].map(n=>trace.find(r=>r.tick===hit.tick+n));
  assert.deepEqual(next.map(r=>r?.worldRan),[false,false,true],"single 3-frame accepted freeze includes the hit world");
 }else assert(trace.filter(r=>r.tick>hit.tick).every(r=>r.worldRan));
 assert.deepEqual([end.p1.hp,end.p2.hp],expected);
 const after=await observation(),voices=after.voices.slice(before.voices.length).map(x=>x.join());
 const draws=Object.fromEntries(Object.keys(after.draw).map(k=>[k,after.draw[k]-before.draw[k]]));
 assert.equal(voices.filter(v=>v==="8064,44100,1").length,2,"both authored swing cues fire once");
 assert.equal(voices.filter(v=>v==="7423,22050,1").length,count>0?1:0,"type1 original impact cue");
 assert.equal(voices.filter(v=>v==="16128,22050,1").length,count===2?1:0,"type2 original impact cue");
 console.log(JSON.stringify({variant,startQi:[grant.p1.qi,grant.p2.qi],endQi:[end.p1.qi,end.p2.qi],noDuplicate:true,
  freeze:count?3:0,voices,draws,returnFrames:[end.p1.frame,end.p2.frame]}));
 assert(draws.j2>0&&draws.narutoJ1>0,"both authored attack atlases painted");
 assert.equal(draws.ichigoHurt>0,count===2);assert.equal(draws.narutoHurt>0,count>0);
 assert.equal(draws.type1>0,count>0);assert.equal(draws.type2>0,count===2);
 await p.keyboard.down("Escape");w=await wait(v=>v.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=v=>v.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(v=>v.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=v=>v.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(v=>v.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(v=>v.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(v=>v.t?.generation===generation+1&&v.returned&&!v.admitted,"return title");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true,mode:40}));
}finally{await browser.close();}
