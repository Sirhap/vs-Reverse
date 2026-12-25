import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_RANGIKU_ASSIST_MISSING,parts={portalAudio:"kon-audio/kon-portal.wav",actor:"stock-rangiku-assist/actor.png",voice:"stock-rangiku-assist/sound-15.wav",impact:"stock-light-magic-hit-effects/light-magic-hit.png",guard:"stock-light-magic-guard/magic.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.rangikuObserved={portal:0,sounds:[],actor:0,hosts:[0,0],hurt:0,ash:0,fall:0,shadow:0,impact:0,guard:0,dash:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
    if(image.width===97&&image.height===585)m.hosts[0]++;
    if(image.width===44&&image.height===578)m.hosts[1]++;
    if(image.width===52&&image.height===160)m.hurt++;if(image.width===47&&image.height===519)m.fall++;
   if(image.width===106&&image.height===579){if((a[3]===68||a[3]===69))m.ash++;else m.actor++;if(this.globalCompositeOperation==="lighter")m.shadow++;}
   if(image.width===59&&image.height===185)m.impact++;if(image.width===90&&image.height===594)m.guard++;if(image.width===54&&image.height===203)m.dash++;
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(345,320);
 await wait(w=>w.s.seats[0].slot===24,"rangiku focus");
 if(!(await read()).s.seats[0].frame)await tap(345,320);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Rangiku selection");assert.equal(w.s.seats[0].id,"rangiku");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["rangiku","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Rangiku asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="rangiku"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.rangikuObserved);assert.equal(paints.shadow+paints.actor,0);
  assert(!paints.sounds.includes(12964));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","rangiku","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.rangikuObserved;return {hosts:m.hosts.slice(),hurt:m.hurt,ash:m.ash,fall:m.fall,assist:m.actor};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),hurt:b.hurt-a.hurt,ash:b.ash-a.ash,fall:b.fall-a.fall,assist:b.assist-a.assist};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 await p.keyboard.down("o");w=await wait(w=>w.f?.rangiku?.actor,"real first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.rangiku.actor?.frame===12&&w.f.rangiku.actor.cinematic,"original cinematic");
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0,JSON.stringify(active));
 await wait(w=>w.f.rangiku.actor?.frame>=37&&!w.f.rangiku.actor.cinematic,"original restoration");
 const live=(await read()).f;assert(live.p1.fzqi>=0&&live.p1.fzqi<100&&live.rangiku.actor);
 await p.keyboard.down("o");await wait(w=>w.f.rangiku.attackers.length===1&&w.f.p2.hp<1000,"source detached ash hits");await p.keyboard.up("o");
 const detached=await painted();assert(detached.hosts[0]>0&&detached.hurt>0&&detached.ash>0&&detached.assist>0,JSON.stringify(detached));
 await wait(w=>w.f.p2.hp===920&&w.f.p2.active==="rangiku-assist-hurt","actual final detached ash hit");
 const hurt=await painted();assert(hurt.hosts[0]>0&&hurt.hurt>0,JSON.stringify(hurt));
 await wait(w=>w.f.rangiku.attackers.length===0&&w.f.rangiku.actor!==null,"independent ash ends before owner");
 await wait(w=>w.f.rangiku.actor===null&&w.f.rangiku.attackers.length===0&&w.f.p2.active==="move","original actor and ash retreat and recovery");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0&&after.ash===0,JSON.stringify(after));
 const collect=()=>p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.rangiku?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="rangiku-assist"),observed:window.rangikuObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.rangiku?.actor?.cinematic).map(r=>r.world)};});
 const d=await collect();
 assert.equal(d.events.filter(e=>e.type==="call").length,1);

 const expect=[5,9,13,17,21,25,29,33];
 assert.deepEqual(d.contacts.map(h=>h.sourceFrame),expect);assert.equal(d.contacts[0].hpBefore,1000);assert.equal(d.contacts.at(-1).hpAfter,920);
 assert([1033,1034,1035,1036,1037,1038,1039,1040,1].every(f=>d.frames.includes(f))&&!d.frames.some(f=>f>=1046));assert.equal(d.contacts[0].hitVO.hurtType,0);assert.equal(d.contacts[0].hitVO.hurtTime,500);assert(d.events.some(e=>e.type==="retire"&&e.frame===109));assert(d.events.some(e=>e.type==="attacker-retire"&&e.frame===39));assert.equal(d.hud.assists[0].id,"rangiku");
 assert(d.observed.ash>0&&d.observed.portal>0&&!d.observed.sounds.includes(8992)&&d.observed.actor>60);
 for(const cue of [17952,13248,12964,31505,16128])assert(d.observed.sounds.includes(cue),"missing original PCM "+cue);
 assert(d.pauseRows.length>15&&new Set(d.pauseRows).size<=2);
 assert(d.observed.shines.some(s=>s[1]==="#906038"&&s[2]===.2));
 await p.clock.runFor(6000);await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge");
 const startGuardTick=(await read()).f.tick;
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard","actual front guard");
 await p.keyboard.down("o");await wait(w=>w.f.rangiku.actor!==null,"second call");await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===996&&w.f.p2.active==="guard","actual eight Type4 guard chips");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.rangiku.actor===null&&w.f.rangiku.attackers.length===0,"guard branch retired");
 const blockedRows=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.rangiku?.contacts??[]),startGuardTick);
 assert.deepEqual(blockedRows.map(h=>h.sourceFrame),[5,9,13,17,21,25,29,33]);assert(blockedRows.every(h=>h.kind==="block"&&h.chip===.5&&h.energyCost===2));
 assert.equal(blockedRows[0].energyBefore,100);assert.equal(blockedRows.at(-1).energyAfter,84);
 const blockVisual=await p.evaluate(()=>({guard:window.rangikuObserved.guard,audio:window.rangikuObserved.sounds.filter(v=>v===13824).length}));
 assert(blockVisual.guard>20&&blockVisual.audio>=8);
 await p.clock.runFor(6000);await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","second native recharge");
 const startMissTick=(await read()).f.tick;
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};

 await touch("KeyO",110);await wait(w=>w.f.rangiku.actor!==null,"actual touch O");
 await wait(w=>w.f.rangiku.actor?.frame>=37&&!w.f.rangiku.actor.cinematic,"actual second bisha release");
 await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.y<570,"actual target jump");await p.keyboard.up("Numpad2");
 await wait(w=>w.f.rangiku.attackers.length===1,"source ash lock to airborne target");
 await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.active==="dash","actual Naruto airborne evasion");await p.keyboard.up("Numpad3");
 await p.clock.runFor(1400);await p.keyboard.up("ArrowRight");await p.clock.runFor(5000);
 await wait(w=>w.f.rangiku.actor===null&&w.f.rangiku.attackers.length===0&&w.f.rangiku.effects.length===0,"actual out-of-range F109 retirement");assert.equal((await read()).f.p2.hp,1000);
 assert.equal(await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.rangiku?.contacts??[]).length,startMissTick),0);
 assert(await p.evaluate(()=>window.rangikuObserved.dash>10));
 const miss=await collect();assert(miss.events.some(e=>e.type==="retire"&&e.frame===109));
 await p.clock.runFor(6000);await wait(w=>w.f.p1.fzqi===100,"last recharge");
 await p.keyboard.down("o");await wait(w=>w.f.rangiku.actor!==null,"call before quitting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Rangiku");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Rangiku");
 const samples=()=>p.evaluate(()=>{const m=window.rangikuObserved;return [m.actor,m.sounds.filter(n=>[12964,31505,17952,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,detached,hurt,after},hit:d.contacts,block:blockedRows,blockVisual,observed:{actor:d.observed.actor,ash:d.observed.ash,fall:d.observed.fall,hurt:d.observed.hurt},frames:d.frames,retire:109,miss:true,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
