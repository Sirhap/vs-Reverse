// P0-02b A2; official default Mode40, no state injection. Recovered after workspace loss; do not claim byte-identical historical fixture.
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinObserved={formats:[],flight:0,impact:0,hurt:0},src=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){const r=Reflect.apply(src,this,args);if(this.buffer&&!this.loop)m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels,this.context.state]);return r;};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){const r=Reflect.apply(draw,this,[image,...args]);if(this.canvas.id==="duel"){
    if(image.width===93&&image.height===1208)m.hurt++;
    if(image.width===102&&image.height===1263&&args[0]===1){if([437,452].includes(args[1]))m.flight++;if([471,520,621,722,823,924].includes(args[1]))m.impact++;}
  }return r;};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 async function enterPractice(){
 const generation=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(w.s?.stage!=="fighter")await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(690,198);await wait(w=>w.s.seats[1].slot===18,"P2 Karin focus");
 if(!(await read()).s.seats[1].frame)await tap(690,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","karin"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 await wait(w=>w.admitted&&w.f?.actionEnabled&&w.f.overlayFrame===null,"train"); return generation;

 }
 const firstGeneration=await enterPractice();

 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const media=()=>p.evaluate(()=>structuredClone(karinObserved));
 const idle=w=>w.f?.worldRan&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const shot=(r,id)=>r?.karinShots?.find(q=>q.id===id);
 const near=(a,b)=>assert(Math.abs(a-b)<1e-7,`${a} != ${b}`);
 const key=async(k,pred,label)=>{const previous=(await read()).f?.tick;await p.keyboard.down(k);try{return await wait(v=>v.f?.tick>previous&&pred(v),label,4);}finally{await p.keyboard.up(k);}};
 const formats=(arr)=>arr.filter(a=>a.join()==="12691,22050,1,running").length;
 const brief=r=>({tick:r.tick,world:r.world,worldRan:r.worldRan,freeze:r.freeze,p1:r.p1,p2:r.p2,clock:r.karinClock,shots:r.karinShots,contacts:r.contacts});
 async function prepareAway(close){
  let f=(await wait(idle,"real settled ground")).f;
  assert(f.p1.x<f.p2.x&&f.p1.y===570&&f.p2.y===570,"must have real left P1/right P2 at floor");
  if(close){
   await p.keyboard.down("KeyD");try{await wait(v=>v.f.p1.pose==="walk"&&v.f.p1.facing===1&&v.f.p2.x-v.f.p1.x>=35&&v.f.p2.x-v.f.p1.x<=41,"P1 physical source counter range",4);}finally{await p.keyboard.up("KeyD");}
   f=(await wait(idle,"critical settled")).f;
   assert(f.p2.x-f.p1.x>=35&&f.p2.x-f.p1.x<=41);
  }
  await p.keyboard.down("ArrowRight");try{f=(await wait(v=>v.f.p2.pose==="walk"&&v.f.p2.facing===1,"physical Karin turns away",4)).f;}finally{await p.keyboard.up("ArrowRight");}
  // Do not wait for idle after the turn; idle auto-faces the enemy.
  assert.equal(f.p2.facing,1);assert.equal(f.p1.y,570);assert.equal(f.p2.y,570);assert(f.p2.x<900&&f.p2.x>100);return f;
 }
 async function neutralU(){
  await key("Numpad4",v=>v.f.karinClock?.route==="u","physical neutral U");
  return (await wait(v=>v.f?.worldRan&&v.f.karinClock?.frame===401,"native F401",4)).f;
 }
 async function openPause(id){
  await p.keyboard.down("Escape");let v=await wait(v=>v.pause?.open,"actual pause open",4);await p.keyboard.up("Escape");
  assert(shot(v.f,id)?.phase==="flight","must pause with original shot still in flight");return v;
 }
 async function resumePause(){
  // Escape is an actual native menu input, not a reset of world state.
  await p.keyboard.down("Escape");try{return await wait(v=>!v.pause?.open,"actual Escape resume",4);}finally{await p.keyboard.up("Escape");}
 }
 async function exitTitle(paused,gen){
  const tr=v=>v.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(paused));let v=await wait(v=>v.pause?.paint?.focus==="game-title","title focus");await mid(tr(v));
  const yr=v=>v.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");v=await wait(v=>v.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(v));v=await wait(v=>v.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(v));
  await wait(v=>v.t?.generation===gen+1&&v.returned&&!v.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 }
 function screenshot(label){return process.env.BVN_EVIDENCE_DIR?p.screenshot({path:process.env.BVN_EVIDENCE_DIR+"/"+label+".png"}):Promise.resolve();}
 // Snapshot source geometry independently from signed local bytes, without
 // feeding either pack or any state into the active game.
 const source=await p.evaluate(async()=>{const [K,I]=await Promise.all([import("/core/original-stock-karin.mjs"),import("/core/stock-first-j.mjs")]);
  const pack=await K.loadOriginalKarinProjectiles();if(!K.isOriginalKarinProjectiles(pack))throw Error("missing source geometry");
  const body=[404,405,406].map(f=>pack.bodyArea(f,0,0,1));pack.dispose();return {body,attack:I.readStockFirstJFrame("ichigo",131).attack};});
 assert(source.body.every(b=>b&&b.width>28&&b.x<0));assert(source.attack.width>62);
 const route=process.env.BVN_A2_ROUTE??"all";assert(["all","exit-only"].includes(route));let firstId=null;
 if(route==="all"){
 const setup=await prepareAway(true),m0=await media(),start=setup.tick;
 console.log(JSON.stringify({setup:brief(setup),source}));
 const gate=await neutralU();assert.equal(gate.karinClock.frame,401);
 const j=await key("KeyJ",v=>[127,128].includes(v.f.p1.frame),"P1 neutral J after native F401");
 assert(j.f.p1.j&&j.f.karinClock?.route==="u");
 const birth=(await wait(v=>v.f?.worldRan&&v.f.karinShots?.some(q=>q.sourceFrame===404),"first source F404 shot",4)).f;
 const launched=birth.karinShots.find(q=>q.sourceFrame===404),id=launched.id;firstId=id;
 assert.equal(birth.karinClock?.frame,404);assert.equal(birth.karinClock?.fire,true);
 assert.deepEqual([launched.owner,launched.facing,launched.phase,launched.frame,launched.ttl,launched.vx],["p2",1,"flight",2,119,20]);
 assert.equal(birth.p2.hp,1000);assert(!birth.contacts.length,"first shot must have been independent before owner hit");
 console.log(JSON.stringify({birth:brief(birth),id}));await screenshot("born-before-owner-hit");
 const hurt=(await wait(v=>v.f?.worldRan&&v.f.contacts?.some(h=>h.attacker==="p1"&&h.target==="p2"&&h.kind==="hit"),"real P1 J strikes casting owner after birth",4)).f;
 const h=hurt.contacts.find(h=>h.attacker==="p1"&&h.target==="p2");assert(hurt.tick>birth.tick&&hurt.world>birth.world);assert.equal(h.id,"k1");assert([131,132].includes(h.sourceFrame));assert.equal(h.hpAfter,960);assert.equal(hurt.p2.active,"candidate-hurt");assert.equal(hurt.karinClock,null);
 const preserved=shot(hurt,id);assert(preserved?.phase==="flight");assert(preserved.ttl<launched.ttl);assert(preserved.x>launched.x);assert.deepEqual([preserved.owner,preserved.facing],["p2",1]);
 assert.deepEqual(hurt.karinShots.map(q=>q.sourceFrame),[404]);assert.equal(hurt.p1.hp,1000);
 console.log(JSON.stringify({ownerHit:brief(hurt),id}));await screenshot("owner-hit-shot-preserved");
 const after=(await wait(v=>v.f?.worldRan&&v.f.world>hurt.world&&shot(v.f,id),"shot advances after owner hitstop",4)).f;
 const moving=shot(after,id);assert.equal(moving.ttl,preserved.ttl-(after.world-hurt.world));near(moving.x,preserved.x+10*(after.world-hurt.world));near(moving.y,preserved.y);
 const paused=await openPause(id),frozen=shot(paused.f,id),pausedWorld=paused.f.world,pausedMedia=await media();
 await p.clock.runFor(600);const held=await read();assert(held.pause?.open);assert(held.pause.menuTick>paused.pause.menuTick);assert.equal(held.f.world,pausedWorld);assert.deepEqual(shot(held.f,id),frozen);assert.equal(formats((await media()).formats),formats(pausedMedia.formats));console.log(JSON.stringify({pausedWorld,menuTicks:[paused.pause.menuTick,held.pause.menuTick],frozen}));
 await screenshot("paused-active-projectile");await resumePause();
 const resumed=(await wait(v=>!v.pause?.open&&v.f?.worldRan&&v.f.world>pausedWorld&&shot(v.f,id),"actual resumed projectile movement",4)).f;
 const restarted=shot(resumed,id),delta=resumed.world-pausedWorld;assert.equal(restarted.ttl,frozen.ttl-delta);near(restarted.x,frozen.x+10*delta);near(restarted.y,frozen.y);
 assert.equal(formats((await media()).formats),formats(pausedMedia.formats));
 const end=(await wait(v=>idle(v)&&!v.f.karinShots?.length,"original shot naturally retires and both recover",4)).f;
 const run=(await rows()).filter(r=>r.tick>=start),live=run.filter(r=>r.worldRan&&shot(r,id));assert(live.length>5);
 for(let i=1;i<live.length;i++){const prev=live[i-1],cur=live[i],q1=shot(prev,id),q2=shot(cur,id),n=cur.world-prev.world;assert(n>0);near(q2.x,q1.x+10*n);assert.equal(q2.ttl,q1.ttl-n);near(q2.y,q1.y);assert.equal(q2.id,id);}
 const last=shot(live.at(-1),id);assert(last.ttl===1||last.x+10>1020,"must retire at source timeout or out-of-stage, not on owner's recovery");
 const emitted=[...new Set(run.flatMap(r=>r.karinShots??[]).map(q=>q.sourceFrame))];assert.deepEqual(emitted,[404]);
 const contacts=run.flatMap(r=>r.contacts??[]);assert.deepEqual(contacts.map(c=>[c.attacker,c.target,c.id]),[["p1","p2","k1"]]);
 const m1=await media();assert(m1.flight>m0.flight&&m1.hurt>m0.hurt);assert.equal(m1.impact-m0.impact,0);assert.equal(formats(m1.formats.slice(m0.formats.length)),1);
 const ms=m1.formats.slice(m0.formats.length);assert(ms.some(a=>a[0]===8064&&a[3]==="running"));assert(ms.some(a=>a[0]===7423&&a[3]==="running"));
 console.log(JSON.stringify({ownerInterrupted:true,oldId:id,emitted,first:launched,last,worlds:live.length,hurt:brief(hurt),resumed:brief(resumed),end:brief(end),formats:ms,draws:{flight:m1.flight-m0.flight,hurt:m1.hurt-m0.hurt,impact:m1.impact-m0.impact}}));
 }
 // A later real shot, no state injection, leave title while live instead of
 // waiting for the helper's previous end condition.
 const ready=await prepareAway(false),g2=await neutralU();assert(g2.tick>ready.tick);
 const second=(await wait(v=>v.f?.worldRan&&v.f.karinShots?.some(q=>q.sourceFrame===404&&q.phase==="flight"),"second actual live projectile",4)).f;
 const secondId=second.karinShots.find(q=>q.sourceFrame===404).id;if(firstId!==null)assert.notEqual(secondId,firstId);
 const leave=await openPause(secondId);assert(shot(leave.f,secondId)?.phase==="flight");await screenshot("live-shot-before-return");
 console.log(JSON.stringify({liveReturn:{before:brief(leave.f),secondId}}));await exitTitle(leave,firstGeneration);
 const secondGeneration=await enterPractice();assert.equal(secondGeneration,firstGeneration+1);
 const fresh=(await wait(idle,"fresh actual practice born",4)).f;assert.equal(fresh.karinShots?.length,0);assert.deepEqual([fresh.p1.hp,fresh.p2.hp],[1000,1000]);
 const startMedia=await media();await p.clock.runFor(700);const clean=await read();assert(clean.admitted&&clean.f.karinShots.length===0);
 const newRows=await rows();assert(newRows.every(r=>!r.karinShots?.length&&!r.contacts?.length&&r.p1.hp===1000&&r.p2.hp===1000));assert.equal(formats((await media()).formats),formats(startMedia.formats));
 await screenshot("fresh-reentry-no-old-projectile");console.log(JSON.stringify({reentered:true,firstGeneration,secondGeneration,born:brief(fresh),last:brief(clean.f),retiredIds:[firstId,secondId].filter(Boolean)}));
 await p.keyboard.down("Escape");const finalMenu=await wait(v=>v.pause?.open,"fresh pause",4);await p.keyboard.up("Escape");await exitTitle(finalMenu,secondGeneration);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true,passed:true}));
}finally{await b.close();}
