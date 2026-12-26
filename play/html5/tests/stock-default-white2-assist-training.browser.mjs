import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_WHITE2_ASSIST_MISSING,parts={actor:"stock-white2-assist/actor.png",voice:"stock-white2-assist/sound-44.wav",floor:"stock-rukia-air-u-floor-audio/heavy-floor.wav",guard:"stock-heavy-guard/guard.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.white2Observed={portal:0,sounds:[],actor:0,child:0,hosts:[0,0],fly:0,hurt:0,heavyFloor:0,floorSmoke:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
   if(image.width===97&&image.height===585)m.hosts[0]++;if(image.width===44&&image.height===578)m.hosts[1]++;if(image.width===101&&(image.height===454||image.height===433))m.fly++;
   if(image.width===545&&image.height===4172){if(this.globalCompositeOperation==="multiply")m.child++;else m.actor++;}
   if(image.width===52&&image.height===160)m.hurt++;
   if(image.width===868&&image.height===201&&this.globalCompositeOperation==="source-over")m.heavyFloor++;if(image.width===1420&&image.height===648&&this.globalCompositeOperation==="lighten")m.floorSmoke++;
  }return orig.call(this,image,...a);};
  CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==="duel"&&(this.globalCompositeOperation==="darken"||this.globalCompositeOperation==="lighter"))m.shines.push([this.globalCompositeOperation,this.fillStyle,this.globalAlpha]);return fill.apply(this,a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<850;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading?.phase,notice:w.notice,t:w.t?.phase,f:[w.f?.tick,w.f?.white2?.actor?.frame,w.f?.p2?.hp,w.f?.p2?.active,w.f?.p2?.facing]}));}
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(40,212);
 await wait(w=>w.s.seats[0].slot===10,"white2 focus");
 if(!(await read()).s.seats[0].frame)await tap(40,212);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"White2 selection");assert.equal(w.s.seats[0].id,"ichigo_white2");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["ichigo_white2","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing White2 asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="ichigo_white2"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.white2Observed);assert.equal(paints.child+paints.actor,0);
  assert(!paints.sounds.includes(24768));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","ichigo_white2","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.white2Observed;return {hosts:m.hosts.slice(),hurt:m.hurt,fly:m.fly,assist:m.actor,child:m.child};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),hurt:b.hurt-a.hurt,fly:b.fly-a.fly,assist:b.assist-a.assist,child:b.child-a.child};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 const collect=(start=-1)=>p.evaluate(t=>{const f=window.bvnStockTrainingFightEvidence,rows=f.rows.filter(r=>r.tick>t);return {events:rows.flatMap(r=>r.white2?.events??[]),contacts:rows.flatMap(r=>r.white2?.contacts??[]),frames:rows.map(r=>r.p2.frame),observed:window.white2Observed,hud:f.hud,pauseRows:rows.filter(r=>r.white2?.actor?.cinematic).map(r=>r.world)};},start);
 await p.keyboard.down("o");w=await wait(w=>w.f?.white2?.actor,"actual first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.white2.actor?.cinematic,"F15 cinematic");const active=await painted();assert(active.assist>0&&active.hosts.every(v=>v>0));
 await wait(w=>w.f.p2.hp===970,"F40 first hit");await p.keyboard.down("o");await p.clock.runFor(110);await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===920,"F79 follow original heavy downward");await wait(w=>w.f.p2.frame===1070,"airborne heavy lands");const down=await painted();assert(down.fly>0);
 await wait(w=>!w.f.white2.actor&&w.f.p2.active==="move","F96 retirement and wake");
 const d=await collect();assert.deepEqual(d.contacts.map(c=>[c.sourceFrame,c.kind,c.hpAfter]),[[40,"hit",970],[79,"hit",920]]);
 assert(d.events.some(e=>e.type==="success-branch"&&e.to===69)&&d.events.some(e=>e.type==="retire"&&e.frame===96&&e.portal)&&d.events.filter(e=>e.type==="call").length===1);
 assert(d.events.some(e=>e.type==="slow"&&e.fps===20)&&d.events.some(e=>e.type==="slow-resume"&&e.fps===30)&&d.observed.actor>100&&d.observed.child>5);
 assert(d.pauseRows.length>10&&new Set(d.pauseRows).size<=2);assert.equal(d.hud.assists[0].id,"ichigo_white2");
 assert(d.frames.includes(1046)&&d.frames.includes(1051)&&d.frames.includes(1070)&&!d.frames.includes(1061));
 assert(d.observed.heavyFloor>0&&d.observed.floorSmoke>0);
 for(const n of [10944,8640,24768,33888,7423,9216,17952,13248])assert(d.observed.sounds.includes(n),"missing PCM "+n);
 const after=await painted();assert(after.assist===0&&after.child===0&&after.hosts.every(v=>v>0));await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000,"native recovery");
 const guardStart=(await read()).f.tick;
 await p.keyboard.down("o");await wait(w=>w.f.white2.actor!==null,"second summon");await p.keyboard.up("o");
 await wait(w=>w.f.white2.actor?.frame===32,"original front warp");await p.keyboard.down("ArrowRight");await p.clock.runFor(70);await p.keyboard.up("ArrowRight");await p.keyboard.down("ArrowDown");
 await wait(w=>w.f.p2.hp===998.5,"honest blocked first failed branch");await p.keyboard.up("ArrowDown");
 await wait(w=>!w.f.white2.actor,"F55 with portal");const alt=await collect(guardStart),c2=alt.contacts;
 assert.deepEqual(c2.map(c=>[c.sourceFrame,c.kind,c.hpAfter,c.energyAfter]),[[40,"block",998.5,94]]);assert(alt.observed.sounds.includes(13824));assert(alt.events.some(e=>e.type==="just-hit"&&!e.eligible)&&alt.events.some(e=>e.type==="retire"&&e.frame===55&&e.portal));
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","third recharge");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 await touch("KeyO",110);await wait(w=>w.f.white2.slow>0&&w.f.white2.actor?.frame>=32,"trusted touch during real slow window");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live White2");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active White2");
 const samples=()=>p.evaluate(()=>{const m=window.white2Observed;return [m.actor,m.sounds.filter(n=>[10944,8640,24768].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,down,after},first:d.contacts.map(c=>[c.sourceFrame,c.hpAfter]),alternate:c2.map(c=>[c.sourceFrame,c.kind,c.hpAfter]),root:alt.observed.actor,multiply:alt.observed.child,floor:[alt.observed.heavyFloor,alt.observed.floorSmoke],pcm:[...new Set(alt.observed.sounds)],pause:d.pauseRows.length,retire:[96,55],touch:true,title:true}));
 }
}finally{await b.close();}
