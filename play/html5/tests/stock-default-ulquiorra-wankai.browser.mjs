import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_CHAD_SUPER_MISSING,parts={manifest:"stock-ulquiorra-super-bisha/manifest.json",atlas:"stock-ulquiorra-super-bisha/actor.png"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.ulquiorraObserved={sounds:[],formats:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===219&&image.height===2416)m.actor++;if(image.width===134&&image.height===630)m.ink++;if(image.width===197&&image.height===1773)m.heavy=(m.heavy??0)+1;if(image.width===101&&image.height===649)m.fly=(m.fly??0)+1;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(110,418);await wait(w=>w.s.seats[1].slot===41,"P2 Ulquiorra focus");
 if(!(await read()).s.seats[1].frame)await tap(110,418);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","ulquiorra"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Ulquiorra asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="ulquiorra"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.ulquiorraObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(5344));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300;
 const cdp=await c.newCDPSession(p);
 async function close(){
  await wait(ready,"ready Qi");
  if((await read()).f.p1.y!==570){const key=(await read()).f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(key);await wait(w=>w.f.p1.y===570&&Math.abs(w.f.p1.x-500)<180,"original roof descent");await p.keyboard.up(key);await wait(ready,"ground rest");}
  const f=(await read()).f,k=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(f.p2.x-f.p1.x)>34){await p.keyboard.down(k);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=30,"approach 50");await p.keyboard.up(k);await wait(ready,"close rest");}
 }
 const point=async(k,id)=>{const z=await p.locator('[data-key="'+k+'"]').boundingBox();assert(z);return {id,x:z.x+z.width/2,y:z.y+z.height/2};};
 async function rowsAfter(t){return p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);}
 await close();const from=(await read()).f.tick;
 await p.keyboard.down("Numpad1");await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.ulquiorraWanKai?.frame>=1097,"original transform enters");
 await p.keyboard.up("Numpad1");await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.ulquiorraForm===814&&w.f.p2.ulquiorraWanKai?.frame>=992,"native #814 handoff");
 await wait(w=>w.f.p2.ulquiorraForm===814&&w.f.p2.pose==="idle"&&!w.f.p2.ulquiorraWanKai,"real #814 idle");
 const rows=await rowsAfter(from),phase=rows.filter(r=>r.p2.ulquiorraWanKai),cues=phase.flatMap(r=>r.p2.ulquiorraWanKai.cues),formats=await p.evaluate(()=>ulquiorraObserved.formats);
 assert(phase.some(r=>r.p2.ulquiorraWanKai.frame===1100&&r.p2.ulquiorraWanKai.only&&r.ulquiorraBisha.face===null));assert(phase.some(r=>r.p2.ulquiorraWanKai.frame===995&&r.p2.ulquiorraWanKai.shake));assert(phase.some(r=>r.p2.ulquiorraWanKai.frame===1048&&!r.p2.ulquiorraWanKai.only));assert(phase.every(r=>r.p2.qi===0));assert.deepEqual([...new Set(cues)],["transform-flash",1108,"handoff",993]);for(const n of [63424,34270])assert(formats.some(x=>x[0]===n&&x[1]===22050&&x[2]===2));assert(await p.evaluate(()=>ulquiorraObserved.actor)>0);
 const pre=(await read()).f.p2.x,k=(await read()).f.p2.facing===1?"ArrowRight":"ArrowLeft";await p.keyboard.down(k);await wait(w=>Math.abs(w.f.p2.x-pre)>20&&Math.abs(w.f.p2.vecX)===14,"transformed original walk speed14");await p.keyboard.up(k);await wait(w=>w.f.p2.pose==="idle","walk idle");
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.vecY===-16,"transformed original jump16");await p.keyboard.up("Numpad2");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"transformed jump idle");
 const before=(await read()).f.p2;assert.equal(before.ulquiorraForm,814);const start=(await read()).f.tick;
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="guiren-j1"&&w.f.p2.frame>=123,"new form J1");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.pose==="idle","transformed J1 exit");
 const jr=await rowsAfter(start);assert(jr.some(r=>r.p2.frame===123&&Math.abs(r.p2.vecX)===21));assert(jr.some(r=>r.contacts.some(h=>h.attacker==="p2"&&h.hitVO.power===30&&h.hitType===1)));assert(await p.evaluate(()=>ulquiorraObserved.formats.some(x=>x[0]===8064&&x[1]===44100)));console.log(JSON.stringify({transform:phase.length,focus:phase.filter(r=>r.p2.ulquiorraWanKai.only).length,shake:phase.filter(r=>r.p2.ulquiorraWanKai.shake).length,cues:[...new Set(cues)],formats:formats.filter(x=>[63424,34270].includes(x[0])),newJ:jr.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2")}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({wankai:true,title:true}));
 }
}finally{await b.close();}
