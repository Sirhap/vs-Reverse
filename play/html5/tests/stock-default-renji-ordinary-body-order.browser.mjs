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
 p.on("requestfailed",r=>console.log("requestfailed",r.url(),r.failure()));
 p.on("response",r=>{if(!r.ok())console.log("HTTP",r.status(),r.url());});
 p.on("console",m=>{if(m.type()==="error"||m.type()==="warning")console.log("PAGE",m.type(),m.text());});
 await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 await c.addInitScript(()=>{
  const voices=[],paints={},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer&&!this.loop)voices.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);
   return Reflect.apply(start,this,args);
  };
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"){const key=image.width+"x"+image.height;paints[key]=(paints[key]??0)+1;}
   return Reflect.apply(draw,this,[image,...args]);
  };
  Object.defineProperty(window,"__motionVoiceFormats",{get:()=>voices.slice()});
  Object.defineProperty(window,"__tradePaintCounts",{get:()=>({...paints})});
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 const wait=async(fn,label,stepMs=18)=>{
  for(let i=0;i<6000;i++){const v=await read();if(errors.length)throw Error(errors.join(";"));if(fn(v))return v;await p.clock.runFor(stepMs);await sleep(12);}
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
 await tap(180,125);await wait(v=>v.s.seats[1].slot===2,"P2 Renji");
 if(!(await read()).s.seats[1].frame)await tap(180,125);
 await wait(v=>v.s?.stage==="assist"&&v.s.inputReady,"assists");
 await tap(40,125);await wait(v=>v.s.seats[0].frame===13&&!v.s.seats[1].hidden,"Kon");await tap(750,125);
 w=await wait(v=>v.s?.stage==="map"&&v.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","renji"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(v=>v.s.mapId==="xianshi","map");await p.clock.runFor(900);await mid(w.s.mapPaint.hitZones.center);
 w=await wait(v=>v.admitted&&v.f?.actionEnabled&&v.f.overlayFrame===null&&v.f.p2.frame===1&&v.f.p2.energy===100,"admitted Mode40");
 // This fixture records JS only, never a Flash runtime trace.
 const initialGap=Number(process.env.BVN_RENJI_GAP??105),trigger=Number(process.env.BVN_RENJI_TRIGGER??213);
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const brief=r=>({tick:r.tick,world:r.world,worldRan:r.worldRan,freeze:r.freeze,p1:{frame:r.p1.frame,pose:r.p1.pose,x:r.p1.x,y:r.p1.y,face:r.p1.facing,hp:r.p1.hp},p2:{frame:r.p2.frame,pose:r.p2.pose,x:r.p2.x,y:r.p2.y,face:r.p2.facing,hp:r.p2.hp,steel:r.p2.steelBody},contacts:r.contacts});
 if(w.f.world%2!==0)w=await wait(v=>v.f?.world===w.f.world+1,"even world phase",4);
 const gap=()=>Math.abs(w.f.p2.x-w.f.p1.x);
 assert(w.f.p2.x>w.f.p1.x,"unexpected facing placement");
 if(gap()>initialGap){
  await p.keyboard.down("ArrowLeft");w=await wait(v=>Math.abs(v.f.p2.x-v.f.p1.x)<=initialGap&&v.f.p2.pose==="walk","approach gap",4);await p.keyboard.up("ArrowLeft");
 }
 w=await wait(v=>v.f?.p1.pose==="idle"&&v.f?.p2.pose==="idle","warm idle",4);
 console.log(JSON.stringify({initialGap,trigger,ready:brief(w.f)}));
 const start=w.f.tick,audioStart=await p.evaluate(()=>__motionVoiceFormats.length),paintStart=await p.evaluate(()=>__tradePaintCounts);
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");
 w=await wait(v=>v.f.p2.active==="renji-direction-j","Renji downJ real start",4);await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
 w=await wait(v=>v.f.p2.frame===trigger,"aligned Renji source frame",4);console.log(JSON.stringify({triggerRow:brief(w.f)}));
 await p.keyboard.down("KeyJ");
 w=await wait(v=>v.f.p1.pose==="attack"||v.f.p1.hp!==1000,"Ichigo J real start",4);await p.keyboard.up("KeyJ");
 console.log(JSON.stringify({p1Start:brief(w.f)}));
 if(process.env.BVN_RENJI_SCREENSHOT){
  const capture=await wait(v=>v.f.contacts.length||v.f.p2.frame===220||v.f.p2.frame===221,"contact or last source frame",4);
  await p.locator("#duel").screenshot({path:process.env.BVN_RENJI_SCREENSHOT});
  console.log(JSON.stringify({capture:brief(capture.f)}));
 }
 await p.clock.runFor(1300);
 const rows=(await trace()).filter(r=>r.tick>=start),first=rows.findIndex(r=>r.contacts.length),hitRows=rows.filter(r=>r.contacts.length).map(brief);
 const on=first>=0?rows[first]:null,after=first>=0?rows.slice(first+1):[],n=after.findIndex(r=>r.worldRan);
 const frozen=first>=0?(n===-1?after.length:n):0;
 const active=rows.filter(r=>r.worldRan&&(r.p1.frame>=127&&r.p1.frame<=133||r.p2.frame>=212&&r.p2.frame<=220)).map(brief);
 const result={initialGap,trigger,hits:hitRows,frozen,active,final:brief(rows.at(-1)),voiceFormats:(await p.evaluate(()=>__motionVoiceFormats)).slice(audioStart),paintDelta:Object.fromEntries(Object.entries(await p.evaluate(()=>__tradePaintCounts)).filter(([k,n])=>n>(paintStart[k]??0)).map(([k,n])=>[k,n-(paintStart[k]??0)]))};
 console.log(JSON.stringify(result));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 const mode=process.env.BVN_RENJI_EXPECT??"observe";
 if(mode==="dual"){
  assert.equal(hitRows.length,1);assert.equal(on?.contacts.length,2);
  assert.deepEqual(on.contacts.map(c=>[c.attacker,c.target,c.kind,c.hitType,c.sourceFrame]),[["p1","p2","hit",1,131],["p2","p1","hit",5,217]]);
  assert.deepEqual([on.p1.hp,on.p2.hp],[850,960]);assert.equal(frozen,23);assert(n>=0&&after[n].worldRan);if(on.freeze!==undefined)assert.equal(on.freeze,24);
 }
 if(mode==="heavy"){
  assert.equal(hitRows.length,1);assert.equal(on?.contacts.length,1);
  assert.deepEqual(on.contacts.map(c=>[c.attacker,c.target,c.kind,c.hitType,c.sourceFrame]),[["p2","p1","hit",5,217]]);
  assert.deepEqual([on.p1.hp,on.p2.hp],[850,1000]);assert.equal(frozen,23);assert(n>=0&&after[n].worldRan);if(on.freeze!==undefined)assert.equal(on.freeze,24);
 }
 if(mode==="empty"){assert.equal(hitRows.length,0);assert(active.some(r=>r.p1.frame===131));assert(active.some(r=>r.p2.frame===217));assert.equal(frozen,0);assert.deepEqual([result.final.p1.hp,result.final.p2.hp],[1000,1000]);}
 // Owner's two signed casting cues and real direction-J actor atlas.
 for(const format of [[36864,44100,2],[9216,11025,2]])assert.equal(result.voiceFormats.filter(v=>v.join()===format.join()).length,1);
 assert(result.paintDelta["170x5469"]>0);
}finally{await browser.close();}
