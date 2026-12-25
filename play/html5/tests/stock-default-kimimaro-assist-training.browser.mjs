import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_KIMIMARO_ASSIST_MISSING,parts={portalAudio:"garra-audio/garra-portal.wav",actor:"stock-kimimaro-assist/actor.png",face:"stock-kimimaro-assist/kimimaro-b.png",impact:"effects/ichigo-j-hit.wav",guard:"guard/naruto-guard-contact.png",guardAudio:"guard/naruto-guard-contact.wav",dash:"stock-ground-dash-fx/dust.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.kimimaroObserved={portal:0,sounds:[],actor:0,alpha:0,hurt:0,hosts:[0,0],impact:0,guard:0,dash:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===237&&image.height===138&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
   if(image.width===97&&image.height===585)m.hosts[0]++;if(image.width===44&&image.height===578)m.hosts[1]++;if(image.width===101&&(image.height===454||image.height===433))m.fly++;
   if(image.width===310&&image.height===1579){m.actor++;if(this.globalAlpha>0&&this.globalAlpha<1)m.alpha++;}
   if(image.width===52&&image.height===160)m.hurt++;
   if(image.width===116&&image.height===605)m.impact++;
   if(image.width===52&&image.height===462)m.guard++;if(image.width===110&&image.height===538)m.dash++;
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(620,301);
 await wait(w=>w.s.seats[0].slot===27,"kimimaro focus");
 if(!(await read()).s.seats[0].frame)await tap(620,301);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Kimimaro selection");assert.equal(w.s.seats[0].id,"kimimaro");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["kimimaro","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Kimimaro asset admitted");
  assert(blocked>0);const done=fail.s.loading.completed,loaded=fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id);
  if(["impact","guard","guardAudio"].includes(missing)&&done<2){assert.deepEqual(loaded,["ichigo","naruto"].slice(0,done));assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id===["ichigo","naruto"][done]));}
  else{assert.equal(done,2);assert.deepEqual(loaded,["ichigo","naruto"]);assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="kimimaro"&&e.job.seat===1));}
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.kimimaroObserved);assert.equal(paints.actor,0);
  assert(!paints.sounds.includes(7423));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:done,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","kimimaro","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 const picture=()=>p.evaluate(()=>{const m=window.kimimaroObserved;return {hosts:m.hosts.slice(),hurt:m.hurt,assist:m.actor};});
 const painted=async()=>{const a=await picture();await p.clock.runFor(110);const b=await picture();return {hosts:b.hosts.map((v,i)=>v-a.hosts[i]),hurt:b.hurt-a.hurt,assist:b.assist-a.assist};};
 const idle=await painted();assert(idle.hosts.every(n=>n>0)&&idle.assist===0,JSON.stringify(idle));
 await p.keyboard.down("o");w=await wait(w=>w.f?.kimimaro?.actor,"real first O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.kimimaro.actor?.frame===16&&w.f.kimimaro.actor.cinematic,"F16 bisha");
 const active=await painted();assert(active.hosts.every(n=>n>0)&&active.assist>0,JSON.stringify(active));
 await wait(w=>w.f.kimimaro.actor?.frame>=30&&!w.f.kimimaro.actor.cinematic,"F30 restoration");
 await p.keyboard.down("o");await wait(w=>w.f.p2.hp===985&&w.f.p2.active==="kimimaro-assist-hurt","actual first branched Type1 hurt");await p.keyboard.up("o");
 const hurt=await painted();assert(hurt.hosts[0]>0&&hurt.hurt>0&&hurt.assist>0,JSON.stringify(hurt));
 await wait(w=>w.f.p2.hp===880&&w.f.p2.active==="kimimaro-assist-hurt","actual eighth Type1 hit");
 await wait(w=>w.f.kimimaro.actor===null&&w.f.p2.active==="move","F129 and hurt recovery");
 const after=await painted();assert(after.hosts.every(n=>n>0)&&after.assist===0,JSON.stringify(after));
 const collect=()=>p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.kimimaro?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="kimimaro-assist"),observed:window.kimimaroObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.kimimaro?.actor?.cinematic).map(r=>r.world)};});
 const d=await collect();const expected=[71,75,79,83,87,91,95,99];
 assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),expected.map((f,i)=>[f,1000-15*i,985-15*i]));
 assert(d.contacts.every(h=>h.hitType===1&&h.hitVO.hurtType===0&&h.hitVO.hurtTime===400));assert([1033,1040,1].every(f=>d.frames.includes(f))&&!d.frames.some(f=>f>=1046));
 const branch=d.events.find(e=>e.type==="target-branch");assert(branch&&branch.from===43&&branch.frame===70);
 assert(d.events.some(e=>e.type==="retire"&&e.frame===129)&&d.events.filter(e=>e.type==="call").length===1);assert.equal(d.hud.assists[0].id,"kimimaro");
 assert(d.observed.alpha>20&&d.observed.portal>0&&d.observed.actor>100&&d.observed.dash>10&&d.observed.impact>10,JSON.stringify(d.observed));
 for(const n of [8992,17952,13248,7423])assert(d.observed.sounds.includes(n),"missing original PCM "+n);
 assert(d.pauseRows.length>15&&new Set(d.pauseRows).size<=2);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.active==="guard","actual front guard");
 await p.keyboard.down("o");await wait(w=>w.f.kimimaro.actor!==null,"second call");await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===994&&w.f.p2.active==="guard","actual eight 0.75-chip blocks");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.kimimaro.actor===null,"second original retire");
 const block=await collect(),guards=block.contacts.filter(h=>h.kind==="block");
 assert.deepEqual(guards.map(c=>c.sourceFrame),expected);assert(guards.every(c=>c.energyCost===3));assert.equal(guards[0].energyBefore,100);assert.equal(guards.at(-1).energyAfter,76);
 assert(block.observed.sounds.includes(13824)&&block.observed.guard>0);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","third native recharge");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});};
 const startMissTick=(await read()).f.tick;
 await p.keyboard.down("a");await wait(w=>w.f.p1.facing===-1,"actual reverse owner");
 await touch("KeyO",110);await p.keyboard.up("a");await wait(w=>w.f.kimimaro.actor!==null,"actual touch O");
 await p.clock.runFor(4500);
 await wait(w=>w.f.kimimaro.actor===null&&w.f.kimimaro.effects.length===0,"actual unbranched F65 retirement");assert.equal((await read()).f.p2.hp,1000);
 assert.equal(await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.kimimaro?.contacts??[]).length,startMissTick),0);
 const miss=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t).flatMap(r=>r.kimimaro?.events??[]),startMissTick);
 assert(miss.some(e=>e.type==="retire"&&e.frame===65)&&!miss.some(e=>e.type==="target-branch"));
 await wait(w=>w.f.p1.fzqi===100,"last recharge");
 await p.keyboard.down("o");await wait(w=>w.f.kimimaro.actor!==null,"call before quitting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Kimimaro");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Kimimaro");
 const samples=()=>p.evaluate(()=>{const m=window.kimimaroObserved;return [m.actor,m.sounds.filter(n=>[7423,8992,17952,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({picture:{idle,active,hurt,after},hit:d.contacts,block:guards,observed:block.observed,frames:d.frames,retire:129,miss:true,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
 }
}finally{await b.close();}
