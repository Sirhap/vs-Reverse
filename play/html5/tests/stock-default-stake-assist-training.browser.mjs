import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_STAKE_ASSIST_MISSING,parts={portalAudio:"kon-audio/kon-portal.wav",actor:"stock-stake-assist/actor.png",voice:"stock-stake-assist/sound-13.wav",impact:"garra-effects/hit-type5.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.stakeObserved={portal:0,sounds:[],actor:0,hosts:[0,0],fly:0,shadow:0,impact:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
    if(image.width===97&&image.height===585)m.hosts[0]++;
    if(image.width===44&&image.height===578)m.hosts[1]++;
    if(image.width===101&&(image.height===454||image.height===433))m.fly++;
   if(image.width===302&&image.height===5060){m.actor++;if(this.globalCompositeOperation==="lighter")m.shadow++;}
   if(image.width===756&&image.height===756)m.impact++;
  }return orig.call(this,image,...a);};
  CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==="duel"&&(this.globalCompositeOperation==="darken"||this.globalCompositeOperation==="lighter"))m.shines.push([this.globalCompositeOperation,this.fillStyle,this.globalAlpha]);return fill.apply(this,a);};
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(180,213);
 await wait(w=>w.s.seats[0].slot===12,"stake focus");
 if(!(await read()).s.seats[0].frame)await tap(180,213);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Stake selection");assert.equal(w.s.seats[0].id,"stake");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["stake","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Stake asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="stake"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.stakeObserved);assert.equal(paints.shadow+paints.actor,0);
  assert(!paints.sounds.includes(8064));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","stake","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.stakeObserved;return {hosts:m.hosts.slice(),fly:m.fly,assist:m.actor};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),fly:b.fly-a.fly,assist:b.assist-a.assist};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 await p.keyboard.down("o");w=await wait(w=>w.f?.stake?.actor,"real first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.stake.actor?.frame===10&&w.f.stake.actor.cinematic,"original cinematic");
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0,JSON.stringify(active));
 await wait(w=>w.f.stake.actor?.frame>=21&&!w.f.stake.actor.cinematic,"original restoration");
 const live=(await read()).f;assert(live.p1.fzqi>=0&&live.p1.fzqi<100&&live.stake.actor);
 await p.keyboard.down("o");await wait(w=>w.f.p2.hp===860&&w.f.p2.active==="ground-u-fly","actual heavy hit and fly");await p.keyboard.up("o");
 const fly=await painted();assert(fly.hosts[0]>0&&fly.fly>0,JSON.stringify(fly));
 await wait(w=>w.f.stake.actor===null&&w.f.p2.active==="move","F83 and fly recovery");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0,JSON.stringify(after));
 const collect=()=>p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.stake?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="stake-assist"),observed:window.stakeObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.stake?.actor?.cinematic).map(r=>r.world)};});
 const d=await collect();
 assert.equal(d.events.filter(e=>e.type==="call").length,1);

 const expect=[34,43,59];
 assert.deepEqual(d.contacts.map(h=>h.sourceFrame),expect);assert.equal(d.contacts[0].hpBefore,1000);assert.equal(d.contacts.at(-1).hpAfter,860);
 assert([1046,1051,1061,1070,1079,1].every(f=>d.frames.includes(f)));assert(d.events.some(e=>e.type==="retire"&&e.frame===83));assert.equal(d.hud.assists[0].id,"stake");
 assert(d.observed.portal>0&&!d.observed.sounds.includes(8992)&&d.observed.actor>60);
 for(const cue of [17952,13248,8064,9792,16128,7423,10944,9216])assert(d.observed.sounds.includes(cue),"missing original PCM "+cue);
 assert(d.pauseRows.length>15&&new Set(d.pauseRows).size<=2);
 assert(d.observed.shines.some(s=>s[1]==="#ffffff"&&s[2]===.2));
 await p.clock.runFor(6000);await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge");
 const startMissTick=(await read()).f.tick;
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};

 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<255,"return to city strike range");await p.keyboard.up("ArrowLeft");
 await touch("KeyO",110);await wait(w=>w.f.stake.actor!==null,"actual touch O");
 await wait(w=>w.f.stake.actor?.frame===27,"source snapshots target");await p.keyboard.down("ArrowRight");
 await wait(w=>w.f.stake.actor?.frame===51,"source F51 evasion");await p.keyboard.down("Numpad2");await p.clock.runFor(340);await p.keyboard.up("Numpad2");await p.clock.runFor(5000);await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.stake.actor===null&&w.f.stake.effects.length===0,"actual out-of-range F83 retirement");assert.equal((await read()).f.p2.hp,1000);assert.equal(await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.stake?.contacts??[]).length,startMissTick),0);
 const miss=await collect();assert(miss.events.some(e=>e.type==="retire"&&e.frame===83));
 await p.clock.runFor(6000);await wait(w=>w.f.p1.fzqi===100,"last recharge");
 await p.keyboard.down("o");await wait(w=>w.f.stake.actor!==null,"call before quitting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Stake");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Stake");
 const samples=()=>p.evaluate(()=>{const m=window.stakeObserved;return [m.actor,m.sounds.filter(n=>[8064,9792,17952,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,fly,after},hit:d.contacts,observed:d.observed.actor,frames:d.frames,retire:83,miss:true,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
