import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_TSUCHIKAGE_ASSIST_MISSING,parts={portalAudio:"garra-audio/garra-portal.wav",actor:"stock-tsuchikage-assist/actor.png",face:"stock-tsuchikage-assist/tsuchikage-b.png",voice:"stock-tsuchikage-assist/sound-19.wav",grant:"tsuchikage-owner-buff/grant.png",sustain:"tsuchikage-owner-buff/sustain.png",impact:"stock-heavy-hit-effects/heavy-hit.png",guard:"zhao3-contact-fx/guard-554.png",hurt:"stock-naruto-air-u-hurt/naruto.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.tsuchikageObserved={portal:0,sounds:[],actor:0,blur:0,hurt:0,hosts:[0,0],fly:0,shadow:0,impact1:0,impact2:0,lightGuard:0,heavyGuard:0,heavyImpact:0,grant:0,sustain:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===237&&image.height===138&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
   if(image.width===97&&image.height===585)m.hosts[0]++;if(image.width===44&&image.height===578)m.hosts[1]++;if(image.width===101&&(image.height===454||image.height===433))m.fly++;
   if(image.width===306&&image.height===4368){m.actor++;}
   if(image.width===52&&image.height===160)m.hurt++;
   if(image.width===116&&image.height===605)m.impact1++;if(image.width===59&&image.height===184)m.impact2++;if(image.width===52&&image.height===462)m.lightGuard++;
   if(image.width===420&&image.height===298)m.grant++;if(image.width===122&&image.height===42)m.sustain++;
   if(image.width===197&&image.height===1773)m.heavyImpact++;if(image.width===220&&image.height===1051)m.heavyGuard++;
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
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好")||missing&&w.notice?.startsWith("暂时无法进入练习"),"stock practice package");
 if(missing&&!w.s&&w.notice?.startsWith("暂时无法进入练习")){assert(blocked>0&&!w.admitted&&!w.f&&w.notice.startsWith("暂时无法进入练习"));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({missing,blocked,phase:"practice-package-rejected",admitted:false}));}else{
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");await tap(750,125);
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(620,213);
 await wait(w=>w.s.seats[0].slot===17,"tsuchikage focus");
 if(!(await read()).s.seats[0].frame)await tap(620,213);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Tsuchikage selection");assert.equal(w.s.seats[0].id,"tsuchikage");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["tsuchikage","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Tsuchikage asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="tsuchikage"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.tsuchikageObserved);assert.equal(paints.actor,0);
  assert(!paints.sounds.includes(4130));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","tsuchikage","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.tsuchikageObserved;return {hosts:m.hosts.slice(),hurt:m.hurt,fly:m.fly,assist:m.actor};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),hurt:b.hurt-a.hurt,fly:b.fly-a.fly,assist:b.assist-a.assist};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<65,"P2 native walk near first source marker");await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("o");w=await wait(w=>w.f?.tsuchikage?.actor,"real first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.tsuchikage.actor?.frame===16&&w.f.tsuchikage.actor.cinematic,"F16 bisha");
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0,JSON.stringify(active));
 await wait(w=>w.f.tsuchikage.actor?.frame>=30&&!w.f.tsuchikage.actor.cinematic,"F30 restoration");
 await p.keyboard.down("o");await wait(w=>w.f.p2.hp===980&&w.f.p2.active==="tsuchikage-assist-hurt","actual first Type2 hurt");await p.keyboard.up("o");
 const hurt=await painted();assert(hurt.hosts[0]>0&&hurt.hurt>0&&hurt.assist>0,JSON.stringify(hurt));
 await wait(w=>w.f.p2.hp===730&&w.f.p2.active==="ground-u-fly","actual fifth Type3 fly");
 const fly=await painted();assert(fly.hosts[0]>0&&fly.fly>0,JSON.stringify(fly));
 await wait(w=>w.f.tsuchikage.actor===null&&w.f.p2.active==="move","F65 and fly recovery");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0,JSON.stringify(after));
 const collect=()=>p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.tsuchikage?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="tsuchikage-assist"),observed:window.tsuchikageObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.tsuchikage?.actor?.cinematic).map(r=>r.world)};});
 const d=await collect();
 assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),[[33,1000,980],[37,980,930],[41,930,880],[45,880,830],[51,830,730]]);
 assert.deepEqual(d.contacts.map(h=>h.hitVO.hurtType),[0,0,0,0,1]);assert([1033,1046,1051,1061,1070,1079,1].every(f=>d.frames.includes(f)));
 assert(d.events.some(e=>e.type==="retire"&&e.frame===65)&&d.events.filter(e=>e.type==="call").length===1);assert.equal(d.hud.assists[0].id,"tsuchikage");
 assert(d.observed.grant>10&&d.observed.sustain>50&&d.observed.actor>100&&d.observed.impact1>10&&d.observed.impact2>5&&d.observed.heavyImpact>10&&d.observed.shines.some(s=>s[1]==="#906038"),JSON.stringify(d.observed));
 for(const n of [8992,13248,5236,4130,9216,7423,8064])assert(d.observed.sounds.includes(n),"missing original PCM "+n);
 assert(d.pauseRows.length>15&&new Set(d.pauseRows).size<=2);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<65,"normal walk back into source markers");await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard","actual front guard");
 await p.keyboard.down("o");await wait(w=>w.f.tsuchikage.actor!==null,"second call");await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===986.5&&w.f.p2.active==="guard","actual source five guard chips");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.tsuchikage.actor===null,"second original retire");
 const block=await collect(),guards=block.contacts.filter(h=>h.kind==="block");
 assert.deepEqual(guards.map(c=>[c.sourceFrame,c.energyCost]),[[33,4],[37,10],[41,10],[45,10],[51,20]]);assert.equal(guards[0].energyBefore,100);assert.equal(guards.at(-1).energyAfter,46);
 assert(block.observed.sounds.includes(13824)&&block.observed.sounds.includes(14842)&&block.observed.lightGuard>0&&block.observed.heavyGuard>0);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","third native recharge");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 const startMissTick=(await read()).f.tick;
 await p.keyboard.down("a");await wait(w=>w.f.p1.facing===-1,"reverse owner");
 await touch("KeyO",110);await p.keyboard.up("a");await wait(w=>w.f.tsuchikage?.buff?.remaining>0,"actual touch O, unconditional original F33 defense grant");
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<36,"actual P2 contact range");await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p1.hp===986,"actual reduced original Naruto J");await p.keyboard.up("Numpad1");
 const reduced=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.contacts??[]).find(h=>h.attacker==="p2"&&h.target==="p1"),startMissTick);
 assert.equal(reduced.rawDamage,20);assert.equal(reduced.hpLost,14);assert.equal(reduced.ownerDefenseRate,1.3);
 await wait(w=>w.f.tsuchikage.actor===null&&w.f.tsuchikage.buff.remaining===0&&w.f.tsuchikage.effects.length===0&&w.f.p1.active==="move","native F65 and separate buff expiry");
 const miss=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.tsuchikage?.contacts??[]),startMissTick);assert.equal(miss.length,0);assert.equal((await read()).f.p2.hp,1000);
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<36,"normal opponent return to range");await p.keyboard.up("ArrowLeft");
 const unbuffedTick=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p1.active==="hurt","actual post-buff Naruto J");await p.keyboard.up("Numpad1");
 const plain=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.contacts??[]).find(h=>h.attacker==="p2"&&h.target==="p1"),unbuffedTick);assert(plain&&plain.hpLost===20&&plain.ownerDefenseRate===undefined);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p1.active==="move","last recharge");
 await p.keyboard.down("o");await wait(w=>w.f.tsuchikage?.actor!==null,"fourth call");await p.keyboard.up("o");await wait(w=>w.f.tsuchikage.actor===null&&w.f.tsuchikage.buff.remaining>0&&w.f.actionEnabled&&w.f.p1.active==="move","live original defense buff after F65");
 await p.keyboard.down("Escape");await p.clock.runFor(80);await p.keyboard.up("Escape");w=await wait(w=>w.pause?.open,"pause live Tsuchikage");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Tsuchikage");
 const samples=()=>p.evaluate(()=>{const m=window.tsuchikageObserved;return [m.actor,m.sustain,m.sounds.filter(n=>[5236,4130,9216,8992,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,hurt,fly,after},hit:d.contacts,block:guards,reduced,plain,observed:block.observed,frames:d.frames,retire:65,miss:true,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
 }
}finally{await b.close();}
