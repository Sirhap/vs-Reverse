import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0,face:0,attacker:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===113&&image.height===896){m.actor++;if(this.globalCompositeOperation==="lighten")m.attacker++;}if(image.width===170&&image.height===120)m.face++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const ready=()=>wait(idle,"ready");
 const proof=[];let qi=(await ready()).f.p2.qi;assert.equal(qi,300);
 // F578 is the cut-in's sole pre-cut-in body. Advance P1 to F130, wait for its
 // intervening non-animation world callback, then press P2 I on the F131 callback.
 for(let i=0;i<3;i++){
  let w=await ready();const dir=w.f.p1.x<w.f.p2.x?"d":"a";
  await p.keyboard.down(dir);await wait(q=>q.f.p1.facing===(dir==="d"?1:-1)&&Math.abs(q.f.p2.x-q.f.p1.x)<=29,"face and melee",8);await p.keyboard.up(dir);
  w=await ready();const before=w.f.p2.qi,begin=w.f.tick;
  await p.keyboard.down("j");
  w=await wait(q=>q.f.p1.active==="attack"&&q.f.p1.frame===130,"true Ichigo F130",4);await p.keyboard.up("j");
  const middle=w.f.world;
  await wait(q=>q.f.p1.frame===130&&q.f.world===middle+1,"intervening callback",4);
  await p.keyboard.down("Numpad5");
  w=await wait(q=>q.f.p2.active==="candidate-hurt","native F578 interrupt",4);await p.keyboard.up("Numpad5");
  const hits=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t).flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1"),begin);
  proof.push({iteration:i,before,after:w.f.p2.qi,world:w.f.world,hits:hits.map(x=>[x.id,x.sourceFrame,x.hpBefore,x.hpAfter])});console.log(JSON.stringify(proof.at(-1)));
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame]),[["k1",131]]);
  assert(Math.abs(w.f.p2.qi-(before-100+3.2))<1e-7);
 }
 w=await ready();const low=w.f.p2.qi;console.log(JSON.stringify({low,world:w.f.world,proof}));
 assert(low<100);const start=w.f.tick;
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await p.clock.runFor(55);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");await p.clock.runFor(55);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");
 await p.clock.runFor(18);await p.keyboard.down("Numpad5");await p.clock.runFor(55);await p.keyboard.up("Numpad5");w=await read();
 const refused=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start);
 assert(refused.some(r=>r.p2.super&&r.p2.up)&&refused.some(r=>r.p2.super&&!r.p2.up&&!r.p2.down)&&refused.some(r=>r.p2.super&&r.p2.down));
 assert(refused.every(r=>!r.karinUpperClock&&!r.karinNeutralClock&&!r.karinSuperClock&&r.p2.qi===low));console.log(JSON.stringify({low,neutralDenied:true,upperDenied:true,superDenied:true}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true}));
}finally{await b.close();}
