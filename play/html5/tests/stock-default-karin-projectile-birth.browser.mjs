import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0,projectileFlight:0,projectileImpact:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if([[102,1263],[65,483],[252,1270],[108,1024]].some(([w,h])=>image.width===w&&image.height===h))m.actor++;if(image.width===197&&image.height===1773)m.ink++;if(image.width===102&&image.height===1263&&args[0]===1){if([437,452].includes(args[1]))m.projectileFlight++;if([471,520,621,722,823,924].includes(args[1]))m.projectileImpact++;}}return orig.call(this,image,...args);};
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

 // Source-only expected geometry. Loading an independent signed pack produces
 // no gameplay state or audio playback; it is never assigned to the scene.
 const geometry=await p.evaluate(async()=>{
  const [K,P,I]=await Promise.all([import("/core/original-stock-karin.mjs"),import("/core/stock-karin-projectiles.mjs"),import("/core/stock-first-j.mjs")]);
  const pack=await K.loadOriginalKarinProjectiles();if(!K.isOriginalKarinProjectiles(pack))throw Error("missing signed Karin source geometry");
  const spec=P.readKarinProjectileSpec(pack,404),body=I.readStockFirstJFrame("ichigo",1).body;
  pack.dispose();return {spec,body};
 });
 assert.equal(geometry.spec.symbol,169);assert.equal(geometry.spec.x,39.6);assert.equal(geometry.spec.y,-50.05);
 const face=Number(process.env.BVN_KARIN_FACE??-1),scene=process.env.BVN_KARIN_SCENE??"edge";
 assert([-1,1].includes(face));assert(["edge","miss"].includes(scene));
 const idle=w=>w.f?.p2.pose==="idle"&&w.f?.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.karinShots?.length;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const snapshot=()=>p.evaluate(()=>structuredClone(karinObserved));
 const brief=r=>({tick:r.tick,world:r.world,worldRan:r.worldRan,p1:{x:r.p1.x,y:r.p1.y,facing:r.p1.facing,frame:r.p1.frame,hp:r.p1.hp,pose:r.p1.pose},p2:{x:r.p2.x,y:r.p2.y,facing:r.p2.facing,frame:r.p2.frame,hp:r.p2.hp,pose:r.p2.pose},clock:r.karinClock,shots:r.karinShots??[],contacts:r.contacts??[]});
 const eps=1e-8,near=(a,b)=>Math.abs(a-b)<eps;
 const directionKey=d=>d===1?"ArrowRight":"ArrowLeft";
 const relative=f=>Math.sign(f.p1.x-f.p2.x);
 function sourceBox(owner,target,f){
  const spec=geometry.spec,b=geometry.body;
  // Bullet.setHitVO original placement + FighterMC (-17,-444) twips;
  // Bullet.render on same live callback: authored speed20 * SPEED_PLUS .5.
  const seedX=owner.x+spec.x*f-.85,seedY=owner.y+spec.y-22.2,forward=seedX+10*f;
  const shape=x=>({x:x+(f===1?spec.bounds.x:-spec.bounds.x-spec.bounds.width),y:seedY+spec.bounds.y,width:spec.bounds.width,height:spec.bounds.height});
  const victim={x:target.x+b.x*target.facing-(target.facing===-1?b.width:0),y:target.y+b.y,width:b.width,height:b.height};
  const intersect=(a,b)=>{const x=Math.max(a.x,b.x),y=Math.max(a.y,b.y),w=Math.min(a.x+a.width,b.x+b.width)-x,h=Math.min(a.y+a.height,b.y+b.height)-y;
   return w>0&&h>0?{x,y,width:w,height:h}:null;};
  return {seedX,seedY,forward,seed:shape(seedX),moved:shape(forward),victim,oldContact:intersect(shape(seedX),victim),newContact:intersect(shape(forward),victim)};
 }
 // Established source mirror from stock-default-karin-mirror: actual S+J F302
 // crosses target. No position/state setters, no query-string test admission.
 async function teleport(expectedFacing){
  const start=(await read()).f.tick;await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");
  await wait(w=>w.f.karinClock?.route==="down-j","real down J",4);await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");await wait(idle,"down J recovery");
  const rows=(await trace()).filter(r=>r.tick>=start),tele=rows.find(r=>r.karinClock?.frame===302);
  assert(tele&&tele.p2.facing===expectedFacing&&rows.some(r=>r.karinSlow?.left>0),"source F302 teleport not admitted");
  assert.deepEqual(rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2").map(h=>h.id),["kj1","kj1","k2"]);
  console.log(JSON.stringify({teleport:expectedFacing,x:tele.p2.x}));
 }
 async function restoreFloor(){
  let f=(await wait(idle,"settled practice")).f;
  if(f.p1.y!==570){const k=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.y===570,"real P1 roof descent",4);await p.keyboard.up(k);f=(await wait(idle,"ground P1")).f;}
  if(f.p2.y!==570){const k=f.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(k);await wait(w=>w.f.p2.y===570,"real P2 roof descent",4);await p.keyboard.up(k);f=(await wait(idle,"ground P2")).f;}
  return f;
 }
 let f=await restoreFloor();
 const side=scene==="edge"?face:-face;
 if(relative(f)!==side){await teleport(side);f=await restoreFloor();}
 assert.equal(relative(f),side,"desired actual side could not be reached");
 if(scene==="edge"){
  // Both source-facing transforms put the old right/left edge short of a
  // stationary Ichigo body at measured gap 60..65; moved edge crosses it.
  // Approach in real 5 px world increments. Re-read the actual settled geometry.
  if(Math.abs(f.p2.x-f.p1.x)<=81){
   const k=directionKey(-face);await p.keyboard.down(k);
   await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>90,"real step away",4);await p.keyboard.up(k);await wait(idle,"away settled");
  }
  const key=directionKey(face);await p.keyboard.down(key);
  // Mirroring via F302 changes the walk lattice; the final owed 5px step
  // measured on right-facing release needs a band one step farther out.
  const minGap=face===1?65:60;
  await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===face&&Math.abs(w.f.p2.x-w.f.p1.x)<=minGap+5&&Math.abs(w.f.p2.x-w.f.p1.x)>=minGap,"actual critical walk gap",4);
  await p.keyboard.up(key);f=(await wait(idle,"critical settled",4)).f;
 }else{
  // Turn away by real walk, leaving the target behind every projectile.
  const key=directionKey(face);await p.keyboard.down(key);
  await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===face&&Math.abs(w.f.p2.x-w.f.p1.x)>55,"real away-facing walk",4);
  await p.keyboard.up(key);f=(await wait(idle,"miss settled",4)).f;
 }
 assert.equal(f.p2.facing,face);assert.equal(relative(f),side);
 assert.equal(f.p1.y,570);assert.equal(f.p2.y,570);assert(f.p2.x>100&&f.p2.x<900,"source origin too close to stage boundary");
 const pre=sourceBox(f.p2,f.p1,face);
 console.log(JSON.stringify({case:scene,face,setup:{p1:f.p1,p2:f.p2,gap:Math.abs(f.p2.x-f.p1.x)},pre}));
 assert(!pre.oldContact,"setup not a true seed-miss boundary");
 if(scene==="edge")assert(pre.newContact,"actual real critical setup unavailable; do not synthesize coordinates");
 else assert(!pre.newContact,"away direction was not a clean miss");
 const start=f.tick,media0=await snapshot();
 await p.keyboard.down("Numpad4");await wait(w=>w.f.karinClock?.route==="u","actual neutral U start",4);await p.keyboard.up("Numpad4");
 await wait(w=>w.f.karinClock?.frame===404||w.f.karinShots?.some(q=>q.sourceFrame===404),"real F404 fire",4);
 const initialRows=(await trace()).filter(r=>r.tick>=start);
 const birth=initialRows.find(r=>r.worldRan&&r.karinShots?.some(q=>q.sourceFrame===404));
 assert(birth,"missing actual #169 birth receipt");assert.equal(birth.karinClock?.frame,404);assert.equal(birth.karinClock?.facing,face);
 assert.equal(birth.karinClock?.fire,true,"birth must share the actual source animation callback");
 assert.equal(birth.p1.x,f.p1.x);assert.equal(birth.p1.y,f.p1.y);
 const q=birth.karinShots.find(x=>x.sourceFrame===404),g=sourceBox(birth.karinClock,f.p1,face);
 const actual=(birth.contacts??[]).filter(c=>c.attacker==="p2"&&c.target==="p1"&&c.detachedSymbol===169&&c.sourceFrame===404);
 console.log(JSON.stringify({birth:brief(birth),expected:g,actualBirthContact:actual,actualDelta:q.x-g.seedX}));
 if(process.env.BVN_KARIN_SCREENSHOT)await p.locator("#duel").screenshot({path:process.env.BVN_KARIN_SCREENSHOT});
 // Save birth observations before checking a predicted-red assertion, then
 // continue through real recovery so that controls remain reproducible.
 await wait(idle,"neutral U / detached recovery");const rows=(await trace()).filter(r=>r.tick>=start);
 const seen=[...new Set(rows.flatMap(r=>(r.karinShots??[]).map(q=>q.sourceFrame)))];
 const hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2"&&c.target==="p1"&&c.detachedSymbol===169);
 const media=await snapshot(),delta={formats:media.formats.slice(media0.formats.length),flight:media.projectileFlight-media0.projectileFlight,impact:media.projectileImpact-media0.projectileImpact};
 console.log(JSON.stringify({case:scene,face,firstShot:q,seen,hits,final:brief(rows.at(-1)),delta}));
 assert(!g.oldContact);if(scene==="edge")assert(g.newContact);else assert(!g.newContact);
 assert.equal(q.symbol,169);assert.equal(q.facing,face);assert.equal(q.sourceFrame,404);
 assert(near(q.x,g.forward),"source bug: newborn F404 has not moved 10px during its own world callback");
 assert(near(q.y,g.seedY));assert.equal(q.ttl,119);
 assert.deepEqual(seen,[404,407,410]);assert.equal(rows.at(-1).karinShots?.length,0);
 assert.equal(delta.formats.filter(v=>v.join()==="12691,22050,1").length,3,"three original #170 cast buffers");
 if(scene==="edge"){
  assert.equal(q.phase,"hit");assert.equal(q.frame,6);assert.equal(q.hitsLeft,0);
  assert.equal(actual.length,1,"critical contact must occur on the same F404 birth row");
  const h=actual[0];assert.equal(h.kind,"hit");assert.equal(h.hitType,4);assert.equal(h.hpBefore,1000);assert.equal(h.hpAfter,950);
  assert.equal(h.sourceQi?.gain,5);assert(near(h.sourceQi.after,Math.min(300,h.sourceQi.before+5)));
  for(const k of ["x","y","width","height"])assert(near(h.hitRect[k],g.newContact[k]),"positive-area signed bounds: "+k);
  assert.equal(hits.filter(c=>c.sourceFrame===404).length,1,"one-shot source cannot damage twice");
  assert(delta.impact>0&&delta.formats.some(v=>v.join()==="11520,11025,1"),"original #169 hit art and #168 audio buffer");
 }else{
  assert.equal(q.phase,"flight");assert.equal(q.frame,2);assert.equal(q.hitsLeft,1);assert.equal(actual.length,0);assert.equal(hits.length,0);
  assert.equal(delta.impact,0);assert(!delta.formats.some(v=>v.join()==="11520,11025,1"));assert(delta.flight>0);
 }
 // Existing normal scene exit, after all three independent shots have retired.
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true,scene,face}));
}finally{await b.close();}
