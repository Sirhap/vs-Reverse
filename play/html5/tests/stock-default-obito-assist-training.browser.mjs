import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_OBITO_ASSIST_MISSING,parts={actor:"stock-obito-assist/actor.png",voice:"stock-obito-assist/sound-13.wav",face:"stock-obito-assist/obito.png",impact:"stock-rukia-fire/fire-825.png",attach:"stock-rukia-fire/fire-73.png",fireAudio:"stock-rukia-fire/fire-hit.wav",hurt:"ko-victim-voices/naruto-death.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.obitoObserved={sounds:[],actor:0,fire:0,impact:0,tint:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"){
   if(image.width===252&&image.height===3430)m.actor++;
   if(image.width===209&&image.height===1773)m.impact++;
   if(image.width===78&&image.height===1235)m.fire++;
   if(this.filter==="brightness(0)")m.tint++;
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
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");await tap(750,125);
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(455,321);
 await wait(w=>w.s.seats[0].slot===25,"obito focus");
 if(!(await read()).s.seats[0].frame)await tap(455,321);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Obito selection");assert.equal(w.s.seats[0].id,"obito");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["obito","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Obito asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="obito"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.obitoObserved);assert.equal(paints.fire+paints.actor,0);
  assert(!paints.sounds.includes(4706));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","obito","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 await p.keyboard.down("o");w=await wait(w=>w.f?.obito?.actor,"P1 real O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.obito.actor?.frame===13&&w.f.obito.actor.cinematic,"real F13 source bisha");
 await wait(w=>w.f.obito.events?.some(e=>e.type==="restore"&&e.frame===28),"real F28 restore");
 await wait(w=>w.f.obito.actor?.frame===40&&w.f.obito.slow===30,"F40 original slow");
 await p.keyboard.down("d");await p.keyboard.down("o");await p.clock.runFor(240);await p.keyboard.up("d");await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===900&&w.f.p2.active==="obito-hurt"&&!!w.f.obitoFireFx?.fire,"real Type7 hit and attached fire");
 if(process.env.BVN_OBITO_ASSIST_SCREENSHOT)await p.screenshot({path:process.env.BVN_OBITO_ASSIST_SCREENSHOT});
 await wait(w=>w.f.obito.actor===null&&w.f.p2.active==="move"&&w.f.obitoFireFx?.fire===null,"source F75 and fire finish");
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.obito?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="obito-assist"),observed:window.obitoObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],rows:f.rows.filter(r=>r.obito?.slow>0).map(r=>({tick:r.tick,world:r.world,speed:r.obito.speedPlus,pulse:r.obito.effectAnimation,x:r.p1.x,right:r.p1.right})),fireFinished:f.rows.some(r=>r.obitoFireFx?.fire?.finished)};});
 assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.id,h.hpBefore,h.hpAfter]),[[47,"atm1",1000,900]]);
 assert.deepEqual(d.contacts[0].hurtVelocity,{x:-5,y:5});assert(d.events.some(e=>e.type==="move-target"&&e.frame===39&&e.direct===-1&&e.y===550));
 assert(d.events.some(e=>e.type==="retire"&&e.frame===75));assert.equal(d.hud.assists[0].id,"obito");
 assert.equal(d.events.filter(e=>e.type==="call").length,1);assert(d.observed.actor>100&&d.observed.fire>10&&d.observed.impact>10&&d.observed.tint>10&&d.fireFinished);
 for(const n of [8992,13248,4706,6339,32000,51350])assert(d.observed.sounds.includes(n),"Missing original PCM "+n);
 assert([1033,1034,1035,1036,1037,1038,1039,1040,1].every(f=>d.frames.includes(f)));
 assert(d.rows.some((w,i)=>i&&w.right&&w.world>d.rows[i-1].world&&Math.abs(w.x-d.rows[i-1].x-2)<.001));
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 };
 const beforeMiss=await p.evaluate(()=>window.obitoObserved.fire);
 await touch("KeyO",110);await wait(w=>w.f.obito.actor!==null,"touch source O");
 await wait(w=>w.f.obito.actor?.frame===40,"evade timing");await p.keyboard.down("Numpad2");await p.clock.runFor(66);await p.keyboard.up("Numpad2");
 await wait(w=>w.f.obito.actor===null&&w.f.obito.effects.length===0,"jump miss F75 cleanup");assert.equal((await read()).f.p2.hp,1000);
 assert.equal(await p.evaluate(()=>window.obitoObserved.fire),beforeMiss);
 await wait(w=>w.f.p1.fzqi===100,"recharge again");
 await p.keyboard.down("o");await wait(w=>w.f.obito.actor!==null,"call before exiting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Obito");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Obito");
 const samples=()=>p.evaluate(()=>{const m=window.obitoObserved;return [m.actor,m.fire,m.sounds.filter(n=>[4706,6339,32000,51350,8992,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);
 assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({hits:d.contacts.map(h=>[h.sourceFrame,h.id,h.hpBefore,h.hpAfter]),observed:d.observed,fireFinished:d.fireFinished,frames:d.frames,retire:75,miss:75,slowRows:d.rows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
