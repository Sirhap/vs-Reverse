// Default Mode40, real Playwright keyboard / touch selection; no injected actor state.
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
  const media={sounds:[],j3Draws:0,upJDraws:0},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){const r=Reflect.apply(start,this,args),a=this.buffer;
   if(a&&!this.loop)media.sounds.push([a.length,a.sampleRate,a.numberOfChannels,this.context.state]);return r;};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){const r=Reflect.apply(draw,this,[image,...args]);
   if(this.canvas.id==="duel"&&image.width===127&&image.height===801)media.j3Draws++;
   if(this.canvas.id==="duel"&&image.width===146&&image.height===2892)media.upJDraws++;
   return r;};
  Object.defineProperty(window,"__j3InputMedia",{get:()=>({...media,sounds:media.sounds.slice()})});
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
 assert.equal(await p.evaluate(()=>window.bvnStockTrainingFightEvidence.mode),40);
 const idle=v=>v.f?.worldRan&&v.f.p1.frame===1&&v.f.p2.frame===1;
 const frame=n=>wait(v=>v.f?.worldRan&&v.f.p1.frame===n,"native F"+n,4);
 const press=async(keys)=>{const before=(await read()).f;for(const key of keys)await p.keyboard.down(key);
  try{return (await wait(v=>v.f?.worldRan&&v.f.tick>before.tick,keys.join("+"),4)).f;}
  finally{for(const key of [...keys].reverse())await p.keyboard.up(key);}};
 const chain=async(target=152)=>{
  await wait(idle,"actual standing");let f=await press(["KeyJ"]);assert([127,128].includes(f.p1.frame));
  await frame(135);f=await press(["KeyJ"]);assert([144,145].includes(f.p1.frame));
  return (await frame(target)).f;
 };
 const trace=async(t)=>p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const late=await chain(160),closed=await press(["KeyJ","KeyI"]);
 assert([160,161].includes(closed.p1.frame));assert.notEqual(closed.p1.admitted,164);
 await wait(idle,"closed F160 recovers");console.log(JSON.stringify({closedGrant:{previous:late.p1.frame,next:closed.p1.frame}}));
 for(const [name,keys,pick,endOfCue] of [["JU",["KeyJ","KeyU"],164,168],["JI",["KeyJ","KeyI"],164,168],["WJU",["KeyW","KeyJ","KeyU"],238,245]]){
  let gate=await chain(name==="JU"?151:152);
  if(name==="JU"){
   const early=await press(keys);assert([151,152].includes(early.p1.frame));assert.notEqual(early.p1.admitted,164);
   console.log(JSON.stringify({earlyGrant:{previous:gate.p1.frame,next:early.p1.frame}}));
   gate=(await frame(152)).f;
  }
  const m0=await p.evaluate(()=>__j3InputMedia);
  const hit=await press(keys);assert([pick,pick+1].includes(hit.p1.frame),name+" did not enter source branch: "+JSON.stringify(hit.p1));
  assert.equal(hit.p1.admitted,pick);assert.equal(hit.p1.actionState,pick===164?10:11);
  const cue=(await frame(endOfCue)).f;
  if(process.env.BVN_EVIDENCE_DIR)await p.screenshot({path:process.env.BVN_EVIDENCE_DIR+"/"+name+"-active.png"});
  const end=(await wait(idle,"source branch returns F1")).f;
  const rows=await trace(gate.tick);assert(rows.every(r=>!r.contacts.length&&r.p1.hp===1000&&r.p2.hp===1000),name+" should whiff at standing distance");
  const m1=await p.evaluate(()=>__j3InputMedia),sounds=m1.sounds.slice(m0.sounds.length),matching=s=>sounds.filter(a=>a.join()===s).length;
  const draws=pick===164?m1.j3Draws-m0.j3Draws:m1.upJDraws-m0.upJDraws;
  assert(draws>0,"signed branch was not drawn");
  if(pick===164){assert.equal(matching("8261,22050,2,running"),1);assert.equal(m1.upJDraws-m0.upJDraws,0);}
  else {assert.equal(matching("31744,22050,1,running"),1);assert.equal(matching("23040,22050,1,running"),1);assert.equal(m1.j3Draws-m0.j3Draws,0);}
  console.log(JSON.stringify({name,keys,grant:gate.p1.frame,tick:hit.tick,entry:hit.p1.frame,admitted:hit.p1.admitted,active:cue.p1.frame,idle:end.p1.frame,draws,sounds,hp:[end.p1.hp,end.p2.hp],distance:Math.abs(end.p1.x-end.p2.x)}));
 }
 await p.keyboard.down("Escape");w=await wait(v=>v.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=v=>v.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(v=>v.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=v=>v.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(v=>v.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(v=>v.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(v=>v.t?.generation===generation+1&&v.returned&&!v.admitted,"return title");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true,mode:40}));
}finally{await browser.close();}
