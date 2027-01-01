import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0,upperProjectile:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if([724,450,1000].includes(image.height))m.actor++;if(image.width===197&&image.height===1773)m.ink++;if(image.width===102&&image.height===1263&&args[0]===1&&[214,263].includes(args[1]))m.upperProjectile++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(690,198);await wait(w=>w.s.seats[1].slot===18,"P2 Karin focus");
 if(!(await read()).s.seats[1].frame)await tap(690,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","karin"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 async function close(max=60,min=max-8){
  await wait(idle,"reset");let f=(await read()).f;
  if(f.p1.y!==570||f.p2.y!==570)throw Error("unexpected roof");
  let gap=Math.abs(f.p2.x-f.p1.x);
  if(gap<=max+16){
   const out=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(out);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>max+25,"physical away");await p.keyboard.up(out);await wait(idle,"out settled");
  }
  f=(await read()).f;const direction=f.p2.x>f.p1.x?-1:1,key=direction===1?"ArrowRight":"ArrowLeft";
  // 22 ms can span two walk ticks and skip the 8 px target band.
  await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===direction&&Math.abs(w.f.p2.x-w.f.p1.x)<=max&&Math.abs(w.f.p2.x-w.f.p1.x)>=min,"actual near",8);await p.keyboard.up(key);await wait(idle,"close settled");
 }
 await close(48);
 const start=(await read()).f.tick,media0=await p.evaluate(()=>structuredClone(karinObserved));
 await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");
 await wait(w=>w.f.karinClock?.route==="up-u","actual upper U",4);await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
 await wait(w=>w.f.karinClock?.frame===499&&w.f.karinShots?.some(q=>q.sourceFrame===499),"source F499 birth",4);
 const birth=(await trace()).find(r=>r.tick>=start&&r.worldRan&&r.karinShots?.some(q=>q.sourceFrame===499));
 assert(birth);assert.equal(birth.karinClock?.frame,499);assert.equal(birth.karinClock?.fire,true);
 const q=birth.karinShots.find(q=>q.sourceFrame===499),face=birth.karinClock.facing;
 const near=(a,b)=>Math.abs(a-b)<1e-8,seedX=birth.karinClock.x+36.6*face-.85,seedY=birth.karinClock.y-62.55-22.2;
 assert.equal(q.symbol,68);assert.equal(q.owner,"p2");assert.equal(q.facing,face);
 assert(near(q.x,seedX+5*face));assert(near(q.y,seedY));assert.equal(q.ttl,119);assert.equal(q.frame,2);
 assert.equal(q.vx,10*face);assert.equal(q.vy,-.5);assert(q.hitsLeft>0&&q.hitsLeft<=3);
 console.log(JSON.stringify({birth:q,owner:birth.karinClock,contacts:birth.contacts,expected:{seedX,seedY,x:seedX+5*face,ttl:119,frame:2,vy:-.5}}));
 if(process.env.BVN_KARIN_SCREENSHOT)await p.locator("#duel").screenshot({path:process.env.BVN_KARIN_SCREENSHOT});
 // Pause the actual in-flight child via trusted Escape; hold the menu open
 // and check the exact live shot is unchanged, then the first resumed
 // active world pays precisely one move rather than accumulating pause time.
 // Native training denies opening the menu during heavy contact freeze.
 await wait(w=>w.f.worldRan&&w.f.tick>birth.tick&&w.f.karinShots?.some(x=>x.id===q.id&&x.phase==="flight"&&x.ttl<q.ttl),"actual hitstop release",4);
 await p.keyboard.down("Escape");await wait(w=>w.pause?.open,"pause live #68",4);await p.keyboard.up("Escape");
 const paused=(await read()).f,ps=paused.karinShots.find(x=>x.id===q.id);assert(ps&&ps.phase==="flight");
 await p.clock.runFor(600);const held=(await read());assert(held.pause.open);
 assert.deepEqual(held.f.karinShots.find(x=>x.id===q.id),ps,"paused child must not move, age or collide");
 await p.keyboard.down("Escape");await wait(w=>!w.pause?.open,"resume live #68",4);await p.keyboard.up("Escape");
 await wait(w=>w.f.worldRan&&w.f.karinShots?.some(x=>x.id===q.id&&x.ttl<ps.ttl),"resumed projectile world",4);
 const first=(await trace()).find(r=>r.tick>held.f.tick&&r.worldRan&&r.karinShots?.some(x=>x.id===q.id&&x.ttl<ps.ttl));
 assert(first,"missing first resumed active child callback");const rs=first.karinShots.find(x=>x.id===q.id);
 assert.equal(rs.ttl,ps.ttl-1);assert(near(rs.x,ps.x+ps.vx*.5));assert(near(rs.y,ps.y+ps.vy*.5));
 console.log(JSON.stringify({pause:{before:ps,held:held.f.karinShots.find(x=>x.id===q.id),firstResumed:rs}}));
 await wait(w=>idle(w)&&!w.f.karinShots?.length,"upper recovery");
 const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2"&&c.detachedSymbol===68);
 assert.deepEqual([...new Set(rows.flatMap(r=>(r.karinShots??[]).map(q=>q.sourceFrame)))],[499]);
 assert(hits.some(h=>h.hitType===6&&h.hpAfter===840));const firstHit=hits[0];assert.equal(firstHit.sourceQi.gain,16);
 assert.equal(firstHit.sourceQi.after,Math.min(300,firstHit.sourceQi.before+16));
 const m=await p.evaluate(()=>structuredClone(karinObserved)),formats=m.formats.slice(media0.formats.length);
 assert.equal(formats.filter(v=>v.join()==="14772,22050,1").length,1);
 assert.equal(formats.filter(v=>v.join()==="8261,22050,1").length,1);
 assert(m.upperProjectile-media0.upperProjectile>0,"actual original #68 atlas cells");
 console.log(JSON.stringify({upper:hits,upperProjectileDraws:m.upperProjectile-media0.upperProjectile,formats,final:rows.at(-1).p2.frame,live:rows.at(-1).karinShots.length}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true}));
}finally{await b.close();}
