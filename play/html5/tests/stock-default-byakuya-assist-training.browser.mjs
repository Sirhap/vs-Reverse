import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_BYAKUYA_ASSIST_MISSING,parts={portalAudio:"kon-audio/kon-portal.wav",actor:"stock-byakuya-assist/actor.png",face:"stock-byakuya-assist/byakuya-b.png",voice:"stock-byakuya-assist/sound-4.wav",childVoice:"stock-byakuya-assist/sound-9.wav",catch:"stock-catch-hit/catch-hit.png",guard:"stock-heavy-guard/guard.png",guardAudio:"stock-heavy-guard/guard.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.byakuyaObserved={portal:0,sounds:[],actor:0,child:0,hosts:[0,0],fly:0,hurt:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
   if(image.width===97&&image.height===585)m.hosts[0]++;if(image.width===44&&image.height===578)m.hosts[1]++;if(image.width===101&&(image.height===454||image.height===433))m.fly++;
   if(image.width===614&&image.height===1243){if(a[2]===612)m.actor++;else m.child++;}
   if(image.width===52&&image.height===160)m.hurt++;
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(40,388);
 await wait(w=>w.s.seats[0].slot===30,"byakuya focus");
 if(!(await read()).s.seats[0].frame)await tap(40,388);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Byakuya selection");assert.equal(w.s.seats[0].id,"byakuya");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["byakuya","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Byakuya asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="byakuya"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.byakuyaObserved);assert.equal(paints.child+paints.actor,0);
  assert(!paints.sounds.includes(86700));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","byakuya","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.byakuyaObserved;return {hosts:m.hosts.slice(),hurt:m.hurt,fly:m.fly,assist:m.actor,child:m.child};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),hurt:b.hurt-a.hurt,fly:b.fly-a.fly,assist:b.assist-a.assist,child:b.child-a.child};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 await p.keyboard.down("o");w=await wait(w=>w.f?.byakuya?.actor,"real first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.byakuya.actor?.frame===19&&w.f.byakuya.actor.cinematic,"F19 bisha");
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0,JSON.stringify(active));
 await wait(w=>w.f.byakuya.actor?.frame>=47&&!w.f.byakuya.actor.cinematic,"F47 resume");
 await p.keyboard.down("o");await wait(w=>w.f.p2.hp===950&&w.f.p2.active==="byakuya-assist-hurt"&&w.f.p2.frame===1033,"real child capture");await p.keyboard.up("o");
 const child=await painted();assert(child.hosts[0]>0&&child.hurt>0&&child.child>0,JSON.stringify(child));
 await wait(w=>!w.f.byakuya.actor&&w.f.byakuya.child?.frame===9&&w.f.p2.frame===1033,"parked rods outlive caster");
 await wait(w=>!w.f.byakuya.child&&!w.f.byakuya.watching&&w.f.p2.active==="move","actual recovery and child retirement");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0&&after.child===0,JSON.stringify(after));
 const collect=()=>p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.byakuya?.events??[]),contacts:f.rows.flatMap(r=>r.byakuya?.contacts??[]),observed:window.byakuyaObserved,hud:f.hud,pauseRows:f.rows.filter(r=>r.byakuya?.actor?.cinematic).map(r=>r.world)};});
 const d=await collect();assert.equal(d.events.filter(e=>e.type==="call").length,1,"low gauge must refuse repeat O");assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.kind]),[[5,1000,950,11,"hit"]]);
 assert(d.events.some(e=>e.type==="gravity-disabled"&&e.targetFrame===1033));
 assert(d.events.some(e=>e.type==="success-branch"&&e.from===50&&e.frame===52));
 assert(d.events.some(e=>e.type==="retire"&&e.frame===84)&&d.events.some(e=>e.type==="attacker-retire"&&e.frame===14));
 assert.equal(d.hud.assists[0].id,"byakuya");assert(d.observed.child>30&&d.observed.actor>100&&d.observed.portal>0);
 for(const n of [27516,86700,5344])assert(d.observed.sounds.includes(n),"original PCM "+n);
 assert(d.pauseRows.length>15&&new Set(d.pauseRows).size<=2);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge");
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard"&&w.f.p2.defenseActive!==false,"front guard");
 await p.keyboard.down("o");await wait(w=>w.f.byakuya.actor!==null,"second summon");await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===997.5,"source guard chip");await p.keyboard.up("ArrowDown");
 await wait(w=>!w.f.byakuya.actor&&!w.f.byakuya.child,"second retirement");
 const block=await collect(),guard=block.contacts.find(h=>h.kind==="block");assert(guard&&guard.energyCost===10&&guard.energyAfter===90);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","third native recharge");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 const startMissTick=(await read()).f.tick;
 await p.keyboard.down("a");await p.clock.runFor(145);await touch("KeyO",110);await p.keyboard.up("a");
 await wait(w=>w.f.byakuya.actor?.cinematic,"touch O started");await wait(w=>!w.f.byakuya.actor&&!w.f.byakuya.child&&w.f.byakuya.effects.length===0,"miss and exit");
 const miss=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.byakuya?.events??[]),startMissTick);
 assert(miss.some(e=>e.type==="failure-branch"&&e.frame===53)&&!miss.some(e=>e.type==="attacker-create"));assert.equal((await read()).f.p2.hp,1000);
 await wait(w=>w.f.p1.fzqi===100,"last recharge");
 await p.keyboard.down("o");await wait(w=>w.f.byakuya.actor!==null,"call before quitting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Byakuya");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Byakuya");
 const samples=()=>p.evaluate(()=>{const m=window.byakuyaObserved;return [m.actor,m.sounds.filter(n=>[27516,86700].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,child,after},hit:d.contacts,block:guard,pcm:Array.from(new Set(block.observed.sounds)),retire:84,miss:true,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
