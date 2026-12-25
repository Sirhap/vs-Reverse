import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_NEMU_ASSIST_MISSING,parts={portalAudio:"kon-audio/kon-portal.wav",actor:"stock-nemu-assist/actor.png",shadow:"stock-nemu-assist/shadow.png",face:"stock-nemu-assist/nemu-b.png",voice:"stock-nemu-assist/sound-17.wav",impact:"stock-heavy-hit-effects/heavy-hit.png",guard:"guard/naruto-guard-contact.png",guard3:"zhao3-contact-fx/guard-554.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.nemuObserved={portal:0,sounds:[],actor:0,shadow:0,hurt:0,hosts:[0,0],impact:0,guard:0,heavyImpact:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
   if(image.width===97&&image.height===585)m.hosts[0]++;if(image.width===44&&image.height===578)m.hosts[1]++;if(image.width===101&&(image.height===454||image.height===433))m.fly++;
   if(image.width===53&&image.height===708){if(this.globalAlpha>0&&this.globalAlpha<1)m.shadow++;else if(this.globalAlpha===1)m.actor++;}
   if(image.width===52&&image.height===160)m.hurt++;
   if(image.width===59&&image.height===184)m.impact++;
   if(image.width===52&&image.height===462)m.guard++;if(image.width===197&&image.height===1773)m.heavyImpact++;
  }return orig.call(this,image,...a);};

 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<850;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading?.phase,notice:w.notice,t:w.t?.phase,f:w.f?.tick}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好")||missing&&w.notice?.startsWith("暂时无法进入练习"),"stock practice package");
 if(missing&&!w.s&&w.notice?.startsWith("暂时无法进入练习")){assert(blocked>0&&!w.admitted&&!w.f&&w.notice.startsWith("暂时无法进入练习"));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({missing,blocked,phase:"practice-package-rejected",admitted:false}));}else{
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");await tap(750,125);
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(110,301);
 await wait(w=>w.s.seats[0].slot===21,"nemu focus");
 if(!(await read()).s.seats[0].frame)await tap(110,301);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Nemu selection");assert.equal(w.s.seats[0].id,"nemu");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["nemu","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Nemu asset admitted");
  assert(blocked>0);const done=fail.s.loading.completed,loaded=fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id);
  if(["impact","guard","guardAudio"].includes(missing)&&done<2){assert.deepEqual(loaded,["ichigo","naruto"].slice(0,done));assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id===["ichigo","naruto"][done]));}
  else{assert.equal(done,2);assert.deepEqual(loaded,["ichigo","naruto"]);assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="nemu"&&e.job.seat===1));}
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.nemuObserved);assert.equal(paints.actor,0);
  assert(!paints.sounds.includes(5286));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:done,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","nemu","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.nemuObserved;return {hosts:m.hosts.slice(),hurt:m.hurt,assist:m.actor};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),hurt:b.hurt-a.hurt,assist:b.assist-a.assist};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 await p.keyboard.down("o");w=await wait(w=>w.f?.nemu?.actor,"real first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.nemu.actor?.frame===15&&w.f.nemu.actor.cinematic,"F15 bisha");
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0,JSON.stringify(active));
 await wait(w=>w.f.nemu.actor?.frame>=31&&!w.f.nemu.actor.cinematic,"F31 restoration");
 await p.keyboard.down("o");await wait(w=>w.f.p2.hp===980&&w.f.p2.active==="nemu-assist-hurt","actual first chased Type2 hurt");await p.keyboard.up("o");
 const hurt=await painted();assert(hurt.hosts[0]>0&&hurt.hurt>0&&hurt.assist>0,JSON.stringify(hurt));
 await wait(w=>w.f.p2.hp===920&&w.f.p2.active==="nemu-assist-hurt","actual original justHit combo Type3 ordinary hurt");
 await wait(w=>w.f.nemu.actor===null&&w.f.p2.active==="move"&&w.f.nemu.stamps.length===0,"F100 and hurt recovery");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0,JSON.stringify(after));
 const collect=()=>p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.nemu?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="nemu-assist"),observed:window.nemuObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.nemu?.actor?.cinematic).map(r=>r.world)};});
 const d=await collect();
 assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),[[51,1000,980],[57,980,960],[84,960,920]]);
 assert(d.contacts.every(h=>h.hitVO.hurtType===0&&h.hitVO.hurtTime===500));assert([1033,1040,1].every(f=>d.frames.includes(f))&&!d.frames.some(f=>f>=1046));
 const branch=d.events.find(e=>e.type==="target-branch");assert(branch&&branch.from===44&&branch.frame===50);
 assert(d.events.some(e=>e.type==="combo-branch"&&e.frame===75)&&d.events.some(e=>e.type==="face-target"&&e.frame===82)&&d.events.some(e=>e.type==="shadow-remove"));
 assert(d.events.some(e=>e.type==="retire"&&e.frame===100)&&d.events.filter(e=>e.type==="call").length===1);assert.equal(d.hud.assists[0].id,"nemu");
 assert(d.observed.shadow>20&&d.observed.portal>0&&d.observed.actor>100&&d.observed.heavyImpact>5&&d.observed.impact>5,JSON.stringify(d.observed));
 for(const n of [17952,13248,2205,5286,2541,4130])assert(d.observed.sounds.includes(n),"missing original PCM "+n);
 assert(d.pauseRows.length>15&&new Set(d.pauseRows).size<=2);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<263,"actual guard return");await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard","actual front guard");
 const guardTick=(await read()).f.tick;
 await p.keyboard.down("o");await wait(w=>w.f.nemu.actor!==null,"second call");await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===998&&w.f.p2.active==="guard","actual blocked two first attacks");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.nemu.actor===null&&w.f.nemu.stamps.length===0,"second original failure retire");
 const block=await collect(),guards=block.contacts.filter(h=>h.kind==="block");
 assert.deepEqual(guards.map(c=>[c.sourceFrame,c.energyCost]),[[51,4],[57,4]]);assert.equal(guards[0].energyBefore,100);assert.equal(guards.at(-1).energyAfter,92);
 const guardEvents=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.nemu?.events??[]),guardTick);
 assert(guardEvents.some(e=>e.type==="just-hit"&&e.eligible===false)&&!guardEvents.some(e=>e.type==="combo-branch")&&guardEvents.some(e=>e.type==="retire"&&e.frame===72));
 assert(block.observed.sounds.includes(13824)&&block.observed.guard>0);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","third native recharge");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 const startMissTick=(await read()).f.tick;
 await p.keyboard.down("a");await wait(w=>w.f.p1.facing===-1,"actual reverse owner");
 await touch("KeyO",110);await p.keyboard.up("a");await wait(w=>w.f.nemu.actor!==null,"actual touch O");
 await p.clock.runFor(4500);
 await wait(w=>w.f.nemu.actor===null&&w.f.nemu.effects.length===0&&w.f.nemu.stamps.length===0,"actual F72 retirement");assert.equal((await read()).f.p2.hp,1000);
 assert.equal(await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.nemu?.contacts??[]).length,startMissTick),0);
 const miss=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.nemu?.events??[]),startMissTick);
 assert(miss.some(e=>e.type==="retire"&&e.frame===72)&&!miss.some(e=>e.type==="target-branch"));
 await wait(w=>w.f.p1.fzqi===100,"last recharge");
 await p.keyboard.down("o");await wait(w=>w.f.nemu.actor!==null,"call before quitting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Nemu");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Nemu");
 const samples=()=>p.evaluate(()=>{const m=window.nemuObserved;return [m.actor,m.shadow,m.sounds.filter(n=>[2205,5286,2541,4130,17952,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,hurt,after},hit:d.contacts,block:guards,observed:block.observed,frames:d.frames,retire:100,miss:true,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
 }
}finally{await b.close();}
