import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_PUBU_MISSING;
assert(!missing||["bg.png","map.png","stage.json","pubu.mp3"].includes(missing));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const external=[],errors=[];let rejected=0;p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{
  const u=new URL(r.request().url());
  if(u.origin!==url.origin){external.push(u.href);return r.abort();}
  if(missing&&u.pathname.endsWith(missing==="pubu.mp3"?"/pubu/pubu.mp3":"/pubu/"+missing)){rejected++;return r.abort();}
  return r.continue();
 });
 await p.addInitScript(()=>{
  const pubuMusic=new WeakSet(),decode=BaseAudioContext.prototype.decodeAudioData,src=AudioBufferSourceNode.prototype;
  const start=src.start,stop=src.stop,draw=CanvasRenderingContext2D.prototype.drawImage;
  const voices=[],actors=new Set(["97/585","44/578","72/881","47/519"]);let paint=null,background=false;
  BaseAudioContext.prototype.decodeAudioData=function(bytes,...a){
   if(bytes.byteLength!==128407)return Reflect.apply(decode,this,[bytes,...a]);
   const hash=crypto.subtle.digest("SHA-256",bytes),decoded=Reflect.apply(decode,this,[bytes,...a]);
   return Promise.all([decoded,hash]).then(([v,h])=>{
    if([...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("")==="88705f462aed5bfc8545096c08e924d9ac129a17cc729aea85564a506e3cca9f")pubuMusic.add(v);
    return v;
   });
  };
  src.start=function(...a){if(pubuMusic.has(this.buffer)&&this.loop)voices.push(["start",this.context.state,this.buffer.length]);return Reflect.apply(start,this,a);};
  src.stop=function(...a){if(pubuMusic.has(this.buffer)&&this.loop)voices.push(["stop",this.context.state,this.buffer.length]);return Reflect.apply(stop,this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   if(this.canvas.id==="duel"){
    if(im.width===800&&im.height===600&&a.length===4)background=true;
    if(im.width===1000&&im.height===361&&a.length===4){
      const m=this.getTransform();paint={camera:[m.a,m.e,m.f],background,actorDraws:0,alpha:this.globalAlpha,rect:a};background=false;
    }else if(paint&&actors.has(im.width+"/"+im.height)&&a.length===8)paint.actorDraws++;
   }
   return Reflect.apply(draw,this,[im,...a]);
  };
  Object.defineProperty(window,"__pubuProof",{get:()=>({paint:paint?{...paint}:null,voices:voices.slice()})});
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,
   f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,
   returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,pause:window.bvnStockTrainingFightEvidence?.pause,
   map:window.bvnStockTrainingFightEvidence?.mapId,music:window.bvnStockTrainingFightEvidence?.mapMusic,
   notice:document.querySelector("#asset-status")?.textContent,proof:window.__pubuProof}));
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
 for(const id of ["xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao","jianchang","zoulang","muyecun","wenquan","pubu"]){
  await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId===id,"real map "+id);await p.clock.runFor(350);
 }
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const failed=await wait(w=>w.s?.loading?.phase==="failed","missing original waterfall must fail");
  assert(rejected>0);assert.equal(failed.s.loading.completed,4);
  assert(failed.s.events.some(e=>e.type==="load-failed"&&e.job.id==="pubu"&&e.job.kind==="map"));
  await p.clock.runFor(3000);assert(!(await read()).admitted);assert.deepEqual((await read()).proof.voices,[]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({pubuMissing:missing,rejected,completed:4,admitted:false}));
 }else{
  w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six signed packages");
  assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","kon","garra","pubu",null]);
  const start=await wait(w=>w.admitted&&w.f?.actionEnabled&&w.f.p1.y===478.75&&w.f.p2.y===469.75,"actual waterfall birth");
  assert.deepEqual([start.f.p1.x,start.f.p2.x,start.map,start.music],[366.1,637.1,"pubu","pubu"]);
  assert.deepEqual(start.proof.voices,[["start","running",488448]]);
  assert(start.proof.paint.background&&start.proof.paint.actorDraws>=2&&start.proof.paint.alpha===1);
  assert.deepEqual(start.proof.paint.rect,[0,239.15,1000.0457763671875,361]);
  assert(await p.locator('#local-duel-controls [data-key="Numpad3"]').isHidden());
  assert(await p.locator('#local-duel-controls [data-key="KeyU"]').isHidden());
  if(process.env.BVN_PUBU_SCREENSHOT)await p.screenshot({path:process.env.BVN_PUBU_SCREENSHOT});
  const idle=(seat,y)=>w=>w.f[seat].frame===1&&w.f[seat].y===y;
  const keyFor={p1:"k",p2:"Numpad2"},movement={p1:{left:"a",right:"d"},p2:{left:"ArrowLeft",right:"ArrowRight"}};
  async function move(seat,direction,condition){
   const k=movement[seat][direction];await p.keyboard.down(k);
   await wait(condition,seat+" "+direction+" physical route",10);await p.keyboard.up(k);
  }
  async function jump(seat,from,to,double=false){
   const k=keyFor[seat];await p.keyboard.down(k);await wait(w=>w.f[seat].y<from-10,seat+" original K launch",10);
   if(double){
    await wait(w=>(seat==="p1"?w.f.ichigoJump:w.f.narutoJump)?.event==="air-launch",seat+" second source K climb",10);
   }
   await p.keyboard.up(k);const landed=await wait(idle(seat,to),seat+" original ledge "+to,10);
   return [landed.f[seat].x,landed.f[seat].y];
  }
  const west=[];
  await move("p1","left",w=>w.f.p1.x<163);await wait(idle("p1",571),"west main floor");
  west.push(await jump("p1",571,497.1));
  west.push(await jump("p1",497.1,350.2,true));
  await move("p1","right",w=>w.f.p1.x>=183);await wait(idle("p1",350.2),"west middle settles");
  west.push(await jump("p1",350.2,268.15));
  await move("p1","left",w=>w.f.p1.x<=10);
  const left=await wait(w=>idle("p1",571)(w)&&w.f.p1.x===10,"west wall settles");
  west.push([left.f.p1.x,left.f.p1.y]);assert.notDeepEqual(left.proof.paint.camera,start.proof.paint.camera);
  const cdp=await c.newCDPSession(p),point=async(code,id)=>{
   const r=await p.locator(`#local-duel-controls [data-key="${code}"]`).boundingBox();assert(r?.width);return {id,x:r.x+r.width/2,y:r.y+r.height/2};
  };
  const touch=[await point("KeyD",11),await point("ArrowRight",12)];
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:touch});
  await wait(w=>w.f.p2.x>846,"east dual touch route",10);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await wait(idle("p2",571),"east main floor");
  const east=[];
  east.push(await jump("p2",571,495.1));
  east.push(await jump("p2",495.1,350.8,true));
  await move("p2","left",w=>w.f.p2.x<823);await wait(idle("p2",350.8),"east middle settles");
  east.push(await jump("p2",350.8,275.15));
  await move("p1","right",w=>w.f.p1.x>405);await wait(idle("p1",571),"partner settled",10);
  await move("p2","right",w=>w.f.p2.x>=990);
  const wall=await wait(w=>idle("p2",361.8)(w)&&w.f.p2.x===990,"east original platform wall",10);
  east.push([wall.f.p2.x,wall.f.p2.y]);
  await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===1018&&w.f.p2.guarding,"original waterfall guard",10);
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===69&&!w.f.p2.guarding,"original waterfall S+K drop",10);
  await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
  const right=await wait(w=>idle("p2",571)(w)&&w.f.p2.x===990,"east floor below strict platform edge",10);
  east.push([right.f.p2.x,right.f.p2.y]);assert.notDeepEqual(right.proof.paint.camera,left.proof.paint.camera);
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await wait(w=>w.f.p2.x-w.f.p1.x<=38,"physical J contact range",10);await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  await wait(w=>w.f.p1.frame===1&&w.f.p2.frame===1&&w.f.p2.facing===-1,"both floor idle",10);
  await p.keyboard.down("Numpad1");const hit=await wait(w=>w.f.p1.hp===980&&w.f.contacts.some(c=>c.sourceFrame===132),"original Naruto J on waterfall floor",10);await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p1.hp===1000&&w.f.p1.frame===1&&w.f.p2.frame===1,"training source recovery",10);
  await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
  const title=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
  await mid(title(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(title(w));
  const yes=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
  w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yes(w));
  w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yes(w));
  w=await wait(w=>w.t?.generation===generation+1&&w.returned&&!w.admitted,"return title");
  assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(w.proof.voices,[["start","running",488448],["stop","running",488448]]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({map:"pubu",spawn:[478.75,469.75],west,east,hit:hit.f.contacts[0],cameras:[start.proof.paint.camera,left.proof.paint.camera,right.proof.paint.camera],nativeTouch:true,pubuMusic:w.proof.voices,title:true}));
 }
}finally{await b.close();}
