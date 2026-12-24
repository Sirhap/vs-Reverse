import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SHUANGJI_MISSING;
assert(!missing||["bg.png","map.png","stage.json","wind.mp3"].includes(missing));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const external=[],errors=[];let rejected=0;p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{
  const u=new URL(r.request().url());
  if(u.origin!==url.origin){external.push(u.href);return r.abort();}
  if(missing&&u.pathname.endsWith(missing==="wind.mp3"?"/jianchang/wind.mp3":"/shuangji/"+missing)){rejected++;return r.abort();}
  return r.continue();
 });
 await p.addInitScript(()=>{
  const windMusic=new WeakSet(),decode=BaseAudioContext.prototype.decodeAudioData,src=AudioBufferSourceNode.prototype;
  const start=src.start,stop=src.stop,draw=CanvasRenderingContext2D.prototype.drawImage;
  const voices=[],actors=new Set(["97/585","44/578","72/881","47/519"]);let paint=null,background=false;
  BaseAudioContext.prototype.decodeAudioData=function(bytes,...a){
   if(bytes.byteLength!==124234)return Reflect.apply(decode,this,[bytes,...a]);
   const hash=crypto.subtle.digest("SHA-256",bytes),decoded=Reflect.apply(decode,this,[bytes,...a]);
   return Promise.all([decoded,hash]).then(([v,h])=>{
    if([...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("")==="608b165a453d429d3a9542411ad81e5954032cc1b0137eb537e5d7af7e31866c")windMusic.add(v);
    return v;
   });
  };
  src.start=function(...a){if(windMusic.has(this.buffer)&&this.loop)voices.push(["start",this.context.state,this.buffer.length]);return Reflect.apply(start,this,a);};
  src.stop=function(...a){if(windMusic.has(this.buffer)&&this.loop)voices.push(["stop",this.context.state,this.buffer.length]);return Reflect.apply(stop,this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   if(this.canvas.id==="duel"){
    if(im.width===800&&im.height===600&&a.length===4)background=true;
    if(im.width===1000&&im.height===237&&a.length===4){
      const m=this.getTransform();paint={camera:[m.a,m.e,m.f],background,actorDraws:0,alpha:this.globalAlpha,rect:a,fronts:[]};background=false;
    }else if(paint&&im.width===1964&&im.height===73&&a.length===4){paint.fronts.push({alpha:this.globalAlpha,rect:a,afterActors:paint.actorDraws});}
    else if(paint&&actors.has(im.width+"/"+im.height)&&a.length===8)paint.actorDraws++;
   }
   return Reflect.apply(draw,this,[im,...a]);
  };
  Object.defineProperty(window,"__shuangjiProof",{get:()=>({paint:paint?{...paint}:null,voices:voices.slice()})});
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,
   f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,
   returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,pause:window.bvnStockTrainingFightEvidence?.pause,
   map:window.bvnStockTrainingFightEvidence?.mapId,music:window.bvnStockTrainingFightEvidence?.mapMusic,
   notice:document.querySelector("#asset-status")?.textContent,proof:window.__shuangjiProof}));
 async function wait(fn,label,ms=12){
  for(let i=0;i<1000;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;if(w.s?.loading?.phase==="failed")throw Error(label+" "+JSON.stringify(w.s.events.slice(-8)));await p.clock.runFor(ms);await sleep(4);}
  const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,map:w.s?.mapId,loading:w.s?.loading,events:w.s?.events?.slice(-8),notice:w.notice,t:w.t?.phase,f:w.f}));
 }
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const generation=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let menu=w.t.rows.find(r=>r.key==="training");await mid(menu);await p.clock.runFor(260);menu=(await read()).t.rows.find(r=>r.key==="training");await mid(menu);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Ichigo");await tap(750,125);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s?.stage==="map"&&w.s.inputReady,"map");
 assert.deepEqual([w.s.fighters,w.s.assists,w.s.mapId],[["ichigo","naruto"],["kon","garra"],"random"]);
 for(const id of ["xianshi","liuhunjie","jingyantin","shuangji"]){
  await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId===id,"real map "+id);await p.clock.runFor(350);
 }
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const failed=await wait(w=>w.s?.loading?.phase==="failed","missing original Shuangji must fail");
  assert(rejected>0);assert.equal(failed.s.loading.completed,4);
  assert(failed.s.events.some(e=>e.type==="load-failed"&&e.job.id==="shuangji"&&e.job.kind==="map"));
  await p.clock.runFor(3000);assert(!(await read()).admitted);assert.deepEqual((await read()).proof.voices,[]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({shuangjiMissing:missing,rejected,completed:4,admitted:false}));
 }else{
  w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six signed packages");
  assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","kon","garra","shuangji",null]);
  const start=await wait(w=>w.admitted&&w.f?.actionEnabled&&w.f.p1.y===572&&w.f.p2.y===572,"actual Shuangji birth");
  assert.deepEqual([start.f.p1.x,start.f.p2.x,start.map,start.music],[374.1,637.1,"shuangji","wind"]);
  assert.deepEqual(start.proof.voices,[["start","running",479808]]);
  assert(start.proof.paint.background&&start.proof.paint.actorDraws>=2&&start.proof.paint.alpha===1);
  assert.deepEqual(start.proof.paint.rect,[0.5500251770019531,362.15,1000.0457763671875,237]);
  assert.equal(start.proof.paint.fronts.length,0);
  const idle=(seat,y)=>w=>w.f[seat].frame===1&&w.f[seat].y===y;
  const keyFor={p1:"k",p2:"Numpad2"},movement={p1:{left:"KeyA",right:"KeyD"},p2:{left:"ArrowLeft",right:"ArrowRight"}};
  async function jump(seat,from,to){
   const k=keyFor[seat];await p.keyboard.down(k);await wait(w=>w.f[seat].y<from-10,seat+" real source K",10);
   await p.keyboard.up(k);const landed=await wait(idle(seat,to),seat+" exact source ledge "+to,10);
   return [landed.f[seat].x,landed.f[seat].y];
  }
  const cdp=await c.newCDPSession(p),point=async(code,id)=>{
   const r=await p.locator('#local-duel-controls [data-key="'+code+'"]').boundingBox();assert(r?.width);return {id,x:r.x+r.width/2,y:r.y+r.height/2};
  };
  async function moveTouch(seat,direction,condition,post){
   const points=[await point(movement[seat][direction],11)];
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
   await wait(condition,"native touch "+seat+" "+direction,10);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   return await wait(post,seat+" source movement stop",10);
  }
  const west=[await jump("p1",572,478.6),await jump("p1",478.6,372.35)];
  const left=await moveTouch("p1","left",w=>w.f.p1.x<=10,w=>idle("p1",372.35)(w)&&w.f.p1.x===10);
  west.push([left.f.p1.x,left.f.p1.y]);assert.equal(left.proof.paint.fronts.length,0);
  if(process.env.BVN_SHUANGJI_WEST_SCREENSHOT)await p.screenshot({path:process.env.BVN_SHUANGJI_WEST_SCREENSHOT});
  const center=await moveTouch("p1","right",w=>w.f.p1.x>425.02,idle("p1",478.6));
  west.push([center.f.p1.x,center.f.p1.y]);
  const east=[await jump("p2",572,478.6)];
  const toEast=await moveTouch("p2","right",w=>w.f.p2.x>700,idle("p2",478.6));
  east.push([toEast.f.p2.x,toEast.f.p2.y]);east.push(await jump("p2",478.6,372.35));
  const right=await moveTouch("p2","right",w=>w.f.p2.x>=990,w=>idle("p2",372.35)(w)&&w.f.p2.x===990);
  east.push([right.f.p2.x,right.f.p2.y]);assert.equal(right.proof.paint.fronts.length,0);
  if(process.env.BVN_SHUANGJI_EAST_SCREENSHOT)await p.screenshot({path:process.env.BVN_SHUANGJI_EAST_SCREENSHOT});
  await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===1018&&w.f.p2.guarding,"original east guard",10);
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===69&&!w.f.p2.guarding,"source guard S+K drop",10);
  await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
  const bottom=await wait(idle("p2",572),"east original floor",10);east.push([bottom.f.p2.x,bottom.f.p2.y]);
  const westBottom=await moveTouch("p1","right",w=>w.f.p1.x>774.02,idle("p1",572));west.push([westBottom.f.p1.x,westBottom.f.p1.y]);
  assert.notDeepEqual(left.proof.paint.camera,right.proof.paint.camera);
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await wait(w=>w.f.p2.x-w.f.p1.x<=38,"physical J contact range",10);await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  await wait(w=>w.f.p1.frame===1&&w.f.p2.frame===1&&w.f.p2.facing===-1,"both floor idle",10);
  // The original follow-camera eases toward the two grounded fighters after
  // entering; sample a settled frame instead of the transient opening easing.
  const visible=await wait(w=>w.proof.paint.camera[0]*572+w.proof.paint.camera[2]<590&&w.proof.paint.actorDraws>=2,"settled visible fighters");
  assert(visible.proof.paint.camera[0]*572+visible.proof.paint.camera[2]>0);assert.equal(visible.proof.paint.fronts.length,0);
  if(process.env.BVN_SHUANGJI_SCREENSHOT)await p.screenshot({path:process.env.BVN_SHUANGJI_SCREENSHOT});
  await p.keyboard.down("Numpad1");const hit=await wait(w=>w.f.p1.hp===980&&w.f.contacts.some(c=>c.sourceFrame===132),"original Naruto J on Shuangji floor",10);await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p1.hp===1000&&w.f.p1.frame===1&&w.f.p2.frame===1,"training source recovery",10);
  await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
  const title=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
  await mid(title(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(title(w));
  const yes=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
  w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yes(w));
  w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yes(w));
  w=await wait(w=>w.t?.generation===generation+1&&w.returned&&!w.admitted,"return title");
  assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(w.proof.voices,[["start","running",479808],["stop","running",479808]]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({map:"shuangji",spawn:[572,572],west,east,hit:hit.f.contacts[0],cameras:[start.proof.paint.camera,left.proof.paint.camera,right.proof.paint.camera],nativeTouch:true,absentFronts:true,windMusic:w.proof.voices,title:true}));
 }
}finally{await b.close();}
