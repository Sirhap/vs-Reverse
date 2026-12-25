import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_ASSIST_MISSING,parts={portalAudio:"kon-audio/kon-portal.wav",actor:"stock-yin-assist/actor.png",voice:"stock-yin-assist/sound-14.wav",impact:"garra-effects/hit-type5.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.yinObserved={portal:0,sounds:[],actor:0,hosts:[0,0],fly:0,shadow:0,impact:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
    if(image.width===97&&image.height===585)m.hosts[0]++;
    if(image.width===44&&image.height===578)m.hosts[1]++;
    if(image.width===101&&(image.height===454||image.height===433))m.fly++;
   if(image.width===517&&image.height===1735){m.actor++;if(this.globalCompositeOperation==="lighter")m.shadow++;}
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(275,320);
 await wait(w=>w.s.seats[0].slot===23,"yin focus");
 if(!(await read()).s.seats[0].frame)await tap(275,320);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Yin selection");assert.equal(w.s.seats[0].id,"yin");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["yin","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Yin asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="yin"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.yinObserved);assert.equal(paints.shadow+paints.actor,0);
  assert(!paints.sounds.includes(6988));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","yin","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.yinObserved;return {hosts:m.hosts.slice(),fly:m.fly,assist:m.actor};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),fly:b.fly-a.fly,assist:b.assist-a.assist};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 await p.keyboard.down("o");w=await wait(w=>w.f?.yin?.actor,"real first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.yin.actor?.frame===13&&w.f.yin.actor.cinematic,"original cinematic");
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0,JSON.stringify(active));
 await wait(w=>w.f.yin.actor?.frame>=40&&!w.f.yin.actor.cinematic,"original restoration");
 const live=(await read()).f;assert(live.p1.fzqi>=0&&live.p1.fzqi<100&&live.yin.actor);
 await p.keyboard.down("o");await wait(w=>w.f.p2.hp===850&&w.f.p2.active==="ground-u-fly","actual heavy hit and fly");await p.keyboard.up("o");
 const fly=await painted();assert(fly.hosts[0]>0&&fly.fly>0,JSON.stringify(fly));
 await wait(w=>w.f.yin.actor===null&&w.f.p2.active==="move","F69 and fly recovery");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0,JSON.stringify(after));
 const collect=()=>p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.yin?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="yin-assist"),observed:window.yinObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.yin?.actor?.cinematic).map(r=>r.world)};});
 const d=await collect();assert.equal(d.events.filter(e=>e.type==="call").length,1);

 const expect=[46];
 assert.deepEqual(d.contacts.map(h=>h.sourceFrame),expect);assert.equal(d.contacts[0].hpBefore,1000);assert.equal(d.contacts.at(-1).hpAfter,850);
 assert([1046,1051,1061,1070,1079,1].every(f=>d.frames.includes(f)));assert(d.events.some(e=>e.type==="retire"&&e.frame===69));assert.equal(d.hud.assists[0].id,"yin");
 assert(d.observed.portal>0&&!d.observed.sounds.includes(8992)&&d.observed.actor>60);
 for(const cue of [17952,13248,6988,16491,10944,9216])assert(d.observed.sounds.includes(cue),"missing original PCM "+cue);
 assert(d.pauseRows.length>15&&new Set(d.pauseRows).size<=2);
 assert(d.observed.shadow>10&&d.observed.shines.some(s=>s[0]==="darken"&&s[1]==="#1050c0")&&d.observed.shines.some(s=>s[0]==="lighter"&&s[1]==="#ffffff"&&s[2]===.3));
 // Hold guard with actual keyboard while the assist recharges; no test writes HP/stamina.
 await p.clock.runFor(6000);await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 // Return to a legal inner-city position before the second summon, because
 // the first authentic fly moved Naruto far away from the original strike.
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<230,"normal walk back into sweep");await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard","actual front guard");
 await p.keyboard.down("o");await wait(w=>w.f.yin.actor!==null,"second call");await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===992.5&&w.f.p2.active==="guard","actual source 7.5-chip block");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.yin.actor===null,"second original retire");
 const block=await collect(),guard=block.contacts.find(h=>h.kind==="block");assert(guard);assert.equal(guard.energyCost,90);assert.equal(guard.energyBefore,100);assert.equal(guard.energyAfter,10);
 assert(block.observed.sounds.includes(14842));
 await p.clock.runFor(6000);await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","third native recharge");
 const startMissTick=(await read()).f.tick;
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};

 await p.keyboard.down("ArrowRight");await p.clock.runFor(1000);await touch("KeyO",110);await wait(w=>w.f.yin.actor!==null,"actual touch O");
 await p.clock.runFor(4500);await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.yin.actor===null&&w.f.yin.effects.length===0,"actual out-of-range F69 retirement");assert.equal((await read()).f.p2.hp,1000);assert.equal(await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.yin?.contacts??[]).length,startMissTick),0);
 const miss=await collect();assert(miss.events.some(e=>e.type==="retire"&&e.frame===69));
 await p.clock.runFor(6000);await wait(w=>w.f.p1.fzqi===100,"last recharge");
 await p.keyboard.down("o");await wait(w=>w.f.yin.actor!==null,"call before quitting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Yin");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Yin");
 const samples=()=>p.evaluate(()=>{const m=window.yinObserved;return [m.actor,m.sounds.filter(n=>[6988,16491,17952,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,fly,after},hit:d.contacts,block:guard,observed:d.observed.actor,frames:d.frames,retire:69,miss:true,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
