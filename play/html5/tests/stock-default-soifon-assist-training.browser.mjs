import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SOIFON_ASSIST_MISSING,parts={portal:"kon-effects/portal.png",portalAudio:"kon-audio/kon-portal.wav",actor:"stock-soifon-assist/actor.png",face:"stock-soifon-assist/soifon-b.png",voice:"stock-soifon-assist/sound-9.wav",impact:"stock-rukia-fire/fire-825.png",guard:"stock-fire-guard/guard.png",guardAudio:"stock-heavy-guard/guard.wav",hurt:"stock-naruto-air-u-hurt/naruto.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.soifonObserved={portal:0,sounds:[],actor:0,rocket:0,blast:0,hosts:[0,0],fly:0,shadow:0,impact:0,followingFire:0,fireGuard:0,tint:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
   if(image.width===97&&image.height===585)m.hosts[0]++;if(image.width===44&&image.height===578)m.hosts[1]++;if(image.width===101&&(image.height===454||image.height===433))m.fly++;
   if(image.width===636&&image.height===8499){if(a[3]===465&&this.globalCompositeOperation==="lighten")m.blast++;else if([11,16,53,55].includes(a[3]))m.rocket++;else m.actor++;if(this.globalAlpha>0&&this.globalAlpha<1)m.shadow++;}
   if(image.width===209&&image.height===1773)m.impact++;if(image.width===78&&image.height===1235)m.followingFire++;if(image.width===939&&image.height===423)m.fireGuard++;if(this.filter==="brightness(0)")m.tint++;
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(40,301);
 await wait(w=>w.s.seats[0].slot===20,"soifon focus");
 if(!(await read()).s.seats[0].frame)await tap(40,301);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Soifon selection");assert.equal(w.s.seats[0].id,"soifon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["soifon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Soifon asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="soifon"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.soifonObserved);assert.equal(paints.shadow+paints.actor,0);
  assert(!paints.sounds.includes(10973));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","soifon","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.soifonObserved;return {hosts:m.hosts.slice(),fly:m.fly,assist:m.actor};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),fly:b.fly-a.fly,assist:b.assist-a.assist};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 await p.keyboard.down("o");w=await wait(w=>w.f?.soifon?.actor,"real first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.soifon.actor?.frame===16&&w.f.soifon.actor.cinematic,"F16 bisha");
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0,JSON.stringify(active));
 await wait(w=>w.f.soifon.actor?.frame>=45&&!w.f.soifon.actor.cinematic,"F45 restoration");
 await p.keyboard.down("o");await wait(w=>w.f.p2.hp===850&&w.f.p2.active==="ground-u-fly","actual Type7 fire fly");await p.keyboard.up("o");
 const fly=await painted();assert(fly.hosts[0]>0&&fly.fly>0,JSON.stringify(fly));
 await wait(w=>w.f.soifon.actor===null&&w.f.p2.active==="move","F76 and fly recovery");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0,JSON.stringify(after));
 const collect=()=>p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.soifon?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="soifon-assist"),observed:window.soifonObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.soifon?.actor?.cinematic).map(r=>r.world)};});
 const d=await collect();
 assert.equal(d.contacts.length,1);assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),[[3,1000,850]]);
 assert([1046,1051,1061,1070,1079,1].every(f=>d.frames.includes(f)));assert(d.events.some(e=>e.type==="retire"&&e.frame===76));assert.equal(d.hud.assists[0].id,"soifon");
 assert(d.observed.followingFire>0&&d.observed.tint>0&&d.contacts[0].hurtVelocity.y===-14&&d.events.some(e=>e.type==="bullet-sound"&&e.sound===72)&&d.observed.rocket>10&&d.observed.blast>0&&d.events.some(e=>e.type==="bullet-retire"&&e.frame===11)&&d.contacts[0].ownerQiDelta===0);
 assert(d.observed.portal>0&&!d.observed.sounds.includes(8992)&&d.observed.actor>100);
 for(const n of [17952,13248,10973,15752,16288,51350,10944])assert(d.observed.sounds.includes(n),"missing original PCM "+n);
 assert(d.pauseRows.length>15&&new Set(d.pauseRows).size<=2);
 // Hold guard with actual keyboard while the assist recharges; no test writes HP/stamina.
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 // Return to a legal inner-city position before the second summon, because
 // the first authentic fly moved Naruto far away from the original strike.
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<230,"normal walk back into sweep");await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard","actual front guard");
 await p.keyboard.down("o");await wait(w=>w.f.soifon.actor!==null,"second call");await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===992.5&&w.f.p2.active==="guard","actual source 7.5-chip block");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.soifon.actor===null,"second original retire");
 const block=await collect(),guard=block.contacts.find(h=>h.kind==="block");assert(guard);assert.equal(guard.energyCost,90);assert.equal(guard.energyBefore,100);assert.equal(guard.energyAfter,10);
 assert(block.observed.sounds.includes(14842)&&block.observed.fireGuard>0);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","third native recharge");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 const impactBefore=await p.evaluate(()=>window.soifonObserved.impact);
 await p.keyboard.down("a");await wait(w=>w.f.p1.facing===-1,"actual reverse owner");
 await touch("KeyO",110);await p.keyboard.up("a");await wait(w=>w.f.soifon.actor!==null,"actual touch O");
 await p.clock.runFor(4500);
 await wait(w=>w.f.soifon.actor===null&&w.f.soifon.effects.length===0&&w.f.soifon.bullets.length===0,"actual out-of-range F76 retirement");assert.equal((await read()).f.p2.hp,1000);assert.equal(await p.evaluate(()=>window.soifonObserved.impact),impactBefore);
 const miss=await collect();assert(miss.events.some(e=>e.type==="retire"&&e.frame===76));
 await wait(w=>w.f.p1.fzqi===100,"last recharge");
 await p.keyboard.down("o");await wait(w=>w.f.soifon.actor!==null,"call before quitting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Soifon");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Soifon");
 const samples=()=>p.evaluate(()=>{const m=window.soifonObserved;return [m.actor,m.sounds.filter(n=>[10973,15752,16288,17952,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,fly,after},hit:d.contacts,block:guard,observed:block.observed,frames:d.frames,retire:76,miss:true,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
