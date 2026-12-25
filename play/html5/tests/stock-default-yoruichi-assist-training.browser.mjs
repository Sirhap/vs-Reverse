import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YORUICHI_ASSIST_MISSING,parts={portalAudio:"kon-audio/kon-portal.wav",actor:"stock-yoruichi-assist/actor.png",voice:"stock-yoruichi-assist/sound-1.wav",impact:"stock-sai-speed/sustain.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.yoruichiObserved={portal:0,sounds:[],actor:0,hosts:[0,0],grant:0,sustain:0,shadow:0,impact:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);if(this.buffer?.length===23040)m.stereo=this.buffer.numberOfChannels;return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
    if(image.width===97&&image.height===585)m.hosts[0]++;
    if(image.width===44&&image.height===578)m.hosts[1]++;
    if(image.width===420&&image.height===298)m.grant++;
    if(image.width===106&&image.height===42)m.sustain++;
   if(image.width===202&&image.height===1081){m.actor++;if(this.globalCompositeOperation==="lighter")m.shadow++;}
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(180,125);
 await wait(w=>w.s.seats[0].slot===2,"yoruichi focus");
 if(!(await read()).s.seats[0].frame)await tap(180,125);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Yoruichi selection");assert.equal(w.s.seats[0].id,"yoruichi");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["yoruichi","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Yoruichi asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="yoruichi"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.yoruichiObserved);assert.equal(paints.shadow+paints.actor,0);
  assert(!paints.sounds.includes(23040));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","yoruichi","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.yoruichiObserved;return {hosts:m.hosts.slice(),grant:m.grant,sustain:m.sustain,assist:m.actor};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),grant:b.grant-a.grant,sustain:b.sustain-a.sustain,assist:b.assist-a.assist};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0&&idle.sustain===0,JSON.stringify(idle));
 const before=(await read()).f.p1.x;
 await p.keyboard.down("o");w=await wait(w=>w.f?.yoruichi?.actor,"real first O");await p.keyboard.up("o");
 assert(w.f.p1.fzqi<1&&w.f.p2.hp===1000);assert(Math.abs(w.f.p1.x-before-120)<.01);
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0&&active.grant>0&&active.sustain>0,JSON.stringify(active));
 const live=(await read()).f;assert(live.p1.fzqi<100&&live.yoruichi.buff.value===11);
 await p.keyboard.down("o");await p.keyboard.down("d");await wait(w=>w.f.p1.vecX===11,"actual speed11");await p.keyboard.up("d");await p.keyboard.up("o");
 await wait(w=>w.f.yoruichi.actor===null&&w.f.yoruichi.buff.remaining>0,"F19 original retirement with live buff");
 const sustaining=await painted();assert(sustaining.hosts.every(n=>n>0)&&sustaining.assist===0&&sustaining.sustain>0,JSON.stringify(sustaining));
 await wait(w=>w.f.yoruichi.buff?.remaining===0,"300 actual owner world renders expire");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0&&after.sustain===0,JSON.stringify(after));
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.yoruichi?.events??[]),observed:window.yoruichiObserved,hud:f.hud,contacts:f.rows.flatMap(r=>r.contacts??[])};});
 assert.equal(d.events.filter(e=>e.type==="call").length,1);assert(!d.contacts.length);
 assert(d.events.some(e=>e.type==="move-once"&&e.delta===120)&&d.events.some(e=>e.type==="retire"&&e.frame===19)&&d.events.some(e=>e.type==="speed-restored"&&e.value===6));
 assert.equal(d.hud.assists[0].id,"yoruichi");assert(d.observed.sounds.includes(23040)&&d.observed.stereo===2&&d.observed.sounds.includes(17952)&&d.observed.shines.some(s=>s[1]==="#ffff00"&&s[2]===.2));
 await wait(w=>w.f.p1.fzqi===100,"native recharge");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 await p.keyboard.down("a");await wait(w=>w.f.p1.facing===-1&&w.f.p1.vecX===-6,"actual recovered base speed");await p.keyboard.up("a");
 await touch("KeyO",110);await wait(w=>w.f.yoruichi.actor!==null,"actual touch O");assert.equal((await read()).f.p2.hp,1000);
 const second=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.flatMap(r=>r.yoruichi?.events??[]).filter(e=>e.type==="move-once").at(-1));
 assert(second?.delta===-120);await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Yoruichi");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Yoruichi");
 const samples=()=>p.evaluate(()=>{const m=window.yoruichiObserved;return [m.actor,m.grant,m.sustain,m.sounds.filter(n=>[23040,17952].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,sustaining,after},move:120,reverse:second.delta,speed:11,recovered:6,retire:19,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
