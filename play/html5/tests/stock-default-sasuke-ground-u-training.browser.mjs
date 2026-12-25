import assert from "node:assert/strict";import {createRequire} from "node:module";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
import {readIchigoNarutoJ1TargetBody} from "../core/stock-naruto-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "../core/stock-second-j.mjs";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SASUKE_MISSING,parts={manifest:"stock-sasuke-ground-u/manifest.json",atlas:"stock-sasuke-ground-u/ground-u.png",heavy:"stock-heavy-hit-effects/heavy-hit.png"};
 const reverse=process.env.BVN_SASUKE_REVERSED==="1",chain=process.env.BVN_SASUKE_CHAIN==="1",blankCounter=process.env.BVN_SASUKE_BLANK==="1",escape=process.env.BVN_SASUKE_ESCAPE==="1";assert([reverse,chain,blankCounter,escape].filter(Boolean).length<=1);
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.sasukeObserved={sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===59&&image.height===1110&&this.canvas.id==="duel")m.actor++;if(image.width===82&&image.height===1045&&this.canvas.id==="duel"){m.groundU=(m.groundU??0)+1;const f=window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.p2?.frame;m.frames??={};m.frames[f]=(m.frames[f]??0)+1;}if(this.canvas.id==="duel"&&this.globalCompositeOperation==="hard-light")m.impact=(m.impact??0)+1;if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),teleport:window.bvnStockTrainingFightEvidence?.rows?.find(r=>r.p2.sasukeUSource?.teleported),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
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
 await tap(620,125);await wait(w=>w.s.seats[1].slot===7,"P2 Sasuke focus");
 if(!(await read()).s.seats[1].frame)await tap(620,125);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","sasuke"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Sasuke asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="sasuke"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.sasukeObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(8064));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six source packages");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","sasuke","kon","garra","xianshi",null]);
 w=await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"original training");assert.equal(w.f.p2.id,"sasuke");assert.equal(w.f.p2.frame,1);
 assert(await p.locator('#local-duel-controls [data-key="Numpad3"]').isHidden());assert.equal(await p.evaluate(()=>bvnStockTrainingFightEvidence.groundDash),undefined);
 const cdp=await c.newCDPSession(p),touchDown=async(key)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});
 };
 const touchUp=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 // Original neutral U really repositions from a distance, rather than walking into the hit.
 if(reverse||chain){
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<38,"near original facing");await p.keyboard.up("ArrowLeft");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","settle");
 }
 if(reverse){
  await p.keyboard.down("d");await p.keyboard.down("k");
  await wait(w=>w.f.p1.x>w.f.p2.x+45,"reverse cross");await p.keyboard.up("d");await p.keyboard.up("k");
  await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.facing===1&&w.f.p1.x>w.f.p2.x+20,"reverse land");
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p1.x-w.f.p2.x>120,"reverse far");await p.keyboard.up("ArrowLeft");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===1,"reverse settled facing");
 }
 if(!chain)assert(Math.abs((await read()).f.p1.x-(await read()).f.p2.x)>100);
 if(chain){
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===203&&w.f.p2.active==="candidate-j","real J2 ground U grant");await p.keyboard.up("Numpad1");
  await p.keyboard.down("Numpad4");
 }else if(reverse){assert(await p.locator('#local-duel-controls [data-key="Numpad4"]').isVisible());await touchDown("Numpad4");}
 else await p.keyboard.down("Numpad4");
 await wait(w=>w.f.p2.active==="sasuke-ground-u","original neutral U entry");
 if(reverse)await touchUp();else await p.keyboard.up("Numpad4");
 if(blankCounter){
  await wait(w=>w.f.p2.frame===362,"before blank source counter");
  await p.keyboard.down("j");await wait(w=>w.f.p1.active==="attack","Ichigo J1 against disappearing source");await p.keyboard.up("j");
 }
 const t=await wait(w=>w.teleport,"source 366 target relocation");
 const teleport=t.teleport;assert.equal(teleport.p2.frame,366);assert(teleport.p2.sasukeUSource.blank&&!teleport.p2.sasukeUSource.body);
 assert(Math.abs(teleport.p2.x-(teleport.p1.x-30*teleport.p2.facing))<.001);
 assert(Math.abs(teleport.p2.y-teleport.p1.y)<.001);
 if(escape)await p.keyboard.down("a");
 await wait(w=>w.f.p2.frame>=380&&w.f.p2.frame<=388,"source final airborne segment");
 if(escape){await wait(w=>w.f.p2.frame>=383&&w.f.p2.frame<=388,"retreat past both source markers");await p.keyboard.up("a");}
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","both original fall/land/getup");
 const d=await p.evaluate(()=>({rows:bvnStockTrainingFightEvidence.rows,hud:bvnStockTrainingFightEvidence.hud,obs:window.sasukeObserved}));
 const contacts=d.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log(JSON.stringify({reverse,chain,blankCounter,escape,contacts,teleport:[teleport.p2.x,teleport.p1.x,teleport.p2.y,teleport.p2.facing],source:d.rows.filter(r=>r.p2.active==="sasuke-ground-u").map(r=>[r.tick,r.p2.frame,r.p2.sasukeUSource,r.p2.x,r.p2.y,r.p1.y,r.p1.hp]),victim:[...new Set(d.rows.map(r=>r.p1.frame))],actor:[...new Set(d.rows.map(r=>r.p2.frame))],obs:d.obs}));
 const expected=escape?[]:chain?[[167,980],[192,950],[198,920],[380,850]]:[[373,960],[380,890]];
 assert.deepEqual(contacts.map(h=>[h.sourceFrame,h.hpAfter]),expected);
 if(!escape){
  const last=contacts.at(-1);assert.equal(last.hurtVelocity.x,reverse?5:-5);
  assert.equal(last.hurtVelocity.y,chain?-11:-8);
  if(!chain){const first=contacts[0];assert.equal(first.hurtVelocity.x,reverse?3:-3);assert.equal(first.hurtVelocity.y,-9);}
  else{
   // J2's existing knockback has carried the target outside the first U marker.
   const marker={x:176/20,y:(-454-619*65582/65536)/20,width:24749*1319/65536/20,height:65582*88854*810/65536**2/20};
   const lowRows=d.rows.filter(r=>r.p2.frame>=373&&r.p2.frame<=375);
   assert(lowRows.length>=3&&lowRows.every(r=>{
    const b=r.p1.active==="hurt"?readIchigoNarutoJ1TargetBody(r.p1.frame):readStockFirstJFrame("ichigo",r.p1.frame)?.body;
    return !b||r.p1.hitGap>0||!stockSecondJIntersection(stockSecondJWorldRect(marker,r.p2),stockSecondJWorldRect(b,r.p1));
   }),"J2 residual knockback removes first-marker collision");
  }
 }else assert(d.rows.every(r=>r.p1.hp===1000));
 assert(d.obs.groundU>0&&d.obs.sounds.includes(19584)&&d.obs.sounds.includes(11520)&&d.obs.sounds.includes(8064)&&(!escape?d.obs.sounds.includes(11635):true));
 if(blankCounter){
  const body={x:-227/20,y:(-454-638*65582/65536)/20,width:21529*1319/65536/20,height:65582*89026*810/65536**2/20};
  const overlap=d.rows.some(r=>[131,132].includes(r.p1.frame)&&r.p2.sasukeUSource?.blank&&
    stockSecondJIntersection(stockSecondJWorldRect(readStockFirstJFrame("ichigo",r.p1.frame).attack,r.p1),stockSecondJWorldRect(body,r.p2)));
  assert(overlap,"real active Ichigo marker would hit the nominal body during original absent-body frame");
  assert(!d.rows.some(r=>r.contacts?.some(c=>c.target==="p2")));assert(d.rows.every(r=>r.p2.hp===1000));
 }
 assert(d.rows.some(r=>r.p2.sasukeUSource?.qiDelta===5));
 assert([363,364,365,366,367,368,369].every(f=>d.rows.some(r=>r.p2.frame===f&&!r.p2.sasukeUSource?.body)));
 assert([366,367,368].every(f=>d.rows.some(r=>r.p2.frame===f&&r.p2.sasukeUSource?.blank)&&!d.obs.frames[f]));
 if(!escape){assert(d.rows.some(r=>r.sasukeDownJ.effects.some(e=>e.source===651))&&d.rows.some(r=>r.sasukeDownJ.cues.includes("u-heavy")));
 assert([790,795,805,814,823].every(f=>d.rows.some(r=>r.p1.frame===f)));}
 assert([67,73,77].every(f=>d.rows.some(r=>r.p2.frame===f)));
 if(!escape)assert(d.rows.some(r=>r.sasukeDownJ.effects.some(e=>e.source===543))&&d.rows.some(r=>r.sasukeDownJ.effects.some(e=>e.source===261)));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert(await p.locator("#local-duel-controls [data-key=Numpad4]").evaluate(e=>e.hidden));
 await p.clock.runFor(3500);assert.equal((await read()).f.tick,exited.f.tick);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({fighter:"sasuke",source:548,frames:[...new Set(d.rows.map(r=>r.p2.frame))],contacts:d.rows.flatMap(r=>r.contacts),paint:d.obs.groundU,impact:d.obs.impact,voices:d.obs.sounds,portrait:true,title:true}));
 }
}finally{await b.close();}
