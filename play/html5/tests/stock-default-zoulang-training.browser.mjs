import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_ZOULANG_MISSING;
assert(!missing||["bg.png","map.png","front-post.png","stage.json","village.mp3"].includes(missing));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const external=[],errors=[];let rejected=0;p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{
  const u=new URL(r.request().url());
  if(u.origin!==url.origin){external.push(u.href);return r.abort();}
  if(missing&&u.pathname.endsWith(missing==="village.mp3"?"/liuhunjie/village.mp3":"/zoulang/"+missing)){rejected++;return r.abort();}
  return r.continue();
 });
 await p.addInitScript(()=>{
  const villageMusic=new WeakSet(),decode=BaseAudioContext.prototype.decodeAudioData,src=AudioBufferSourceNode.prototype;
  const start=src.start,stop=src.stop,draw=CanvasRenderingContext2D.prototype.drawImage;
  const voices=[],actors=new Set(["97/585","44/578","72/881","47/519"]);let paint=null,background=false;
  BaseAudioContext.prototype.decodeAudioData=function(bytes,...a){
   if(bytes.byteLength!==155535)return Reflect.apply(decode,this,[bytes,...a]);
   const hash=crypto.subtle.digest("SHA-256",bytes),decoded=Reflect.apply(decode,this,[bytes,...a]);
   return Promise.all([decoded,hash]).then(([v,h])=>{
    if([...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("")==="83fc6196a56a64a1e142eeb58dcae78c019e6dba4053ba4e3e14944de81b47ad")villageMusic.add(v);
    return v;
   });
  };
  src.start=function(...a){if(villageMusic.has(this.buffer)&&this.loop)voices.push(["start",this.context.state,this.buffer.length]);return Reflect.apply(start,this,a);};
  src.stop=function(...a){if(villageMusic.has(this.buffer)&&this.loop)voices.push(["stop",this.context.state,this.buffer.length]);return Reflect.apply(stop,this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   if(this.canvas.id==="duel"){
    if(im.width===800&&im.height===600&&a.length===4)background=true;
    if(im.width===1307&&im.height===1000&&a.length===4){
      const m=this.getTransform();paint={camera:[m.a,m.e,m.f],background,actorDraws:0,alpha:this.globalAlpha,rect:a,fronts:[]};background=false;
    }else if(paint&&im.width===32&&im.height===192&&a.length===4){paint.fronts.push({alpha:this.globalAlpha,rect:a,afterActors:paint.actorDraws});}
    else if(paint&&actors.has(im.width+"/"+im.height)&&a.length===8)paint.actorDraws++;
   }
   return Reflect.apply(draw,this,[im,...a]);
  };
  Object.defineProperty(window,"__zoulangProof",{get:()=>({paint:paint?{...paint}:null,voices:voices.slice()})});
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,
   f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,
   returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,pause:window.bvnStockTrainingFightEvidence?.pause,
   map:window.bvnStockTrainingFightEvidence?.mapId,music:window.bvnStockTrainingFightEvidence?.mapMusic,
   notice:document.querySelector("#asset-status")?.textContent,proof:window.__zoulangProof}));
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
 for(const id of ["xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao","jianchang","zoulang"]){
  await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId===id,"real map "+id);await p.clock.runFor(350);
 }
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const failed=await wait(w=>w.s?.loading?.phase==="failed","missing original Zoulang must fail");
  assert(rejected>0);assert.equal(failed.s.loading.completed,4);
  assert(failed.s.events.some(e=>e.type==="load-failed"&&e.job.id==="zoulang"&&e.job.kind==="map"));
  await p.clock.runFor(3000);assert(!(await read()).admitted);assert.deepEqual((await read()).proof.voices,[]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({zoulangMissing:missing,rejected,completed:4,admitted:false}));
 }else{
  w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six signed packages");
  assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","kon","garra","zoulang",null]);
  const start=await wait(w=>w.admitted&&w.f?.actionEnabled&&w.f.p1.y===554&&w.f.p2.y===554,"actual Zoulang birth");
  assert.deepEqual([start.f.p1.x,start.f.p2.x,start.map,start.music],[494.1,757.1,"zoulang","village"]);
  assert.deepEqual(start.proof.voices,[["start","running",661248]]);
  assert(start.proof.paint.background&&start.proof.paint.actorDraws>=2&&start.proof.paint.alpha===1);
  assert.deepEqual(start.proof.paint.rect,[0,-399.35,1307.059829711914,1000]);
  const postX=[-4620,4179,12978,-13419,21777].map(x=>430.5+x/20*65539/65536);
  function parallaxFront(paint){
   assert.equal(paint.fronts.length,5);const [zoom,tx,ty]=paint.camera;
   paint.fronts.forEach((f,i)=>{
    assert(f.afterActors>=2);assert([.5,1].includes(f.alpha));
    assert(Math.abs(f.rect[0]-(postX[i]+tx/zoom*.1))<.0001);
    assert(Math.abs(f.rect[1]-(408.4+(600+ty/zoom)*.1))<.0001);
    assert.deepEqual(f.rect.slice(2),[32.00146484375,192]);
   });
  }
  parallaxFront(start.proof.paint);
  const idle=seat=>w=>w.f[seat].frame===1&&w.f[seat].y===554;
  const keyFor={p1:"k",p2:"Numpad2"};
  async function jump(seat){
   const k=keyFor[seat];await p.keyboard.down(k);await wait(w=>w.f[seat].y<544,seat+" source K",10);
   const second=await wait(w=>(seat==="p1"?w.f.ichigoJump:w.f.narutoJump)?.event==="air-launch",seat+" source double K",10);
   await p.keyboard.up(k);const landed=await wait(idle(seat),seat+" empty-floor original land",10);
   return {air:[second.f[seat].x,second.f[seat].y],land:[landed.f[seat].x,landed.f[seat].y]};
  }
  const cdp=await c.newCDPSession(p),point=async(code,id)=>{
   const r=await p.locator('#local-duel-controls [data-key="'+code+'"]').boundingBox();assert(r?.width);return {id,x:r.x+r.width/2,y:r.y+r.height/2};
  };
  const dualMove=async(direction,condition,post)=>{
   const points=[await point(direction==="left"?"KeyA":"KeyD",11),await point(direction==="left"?"ArrowLeft":"ArrowRight",12)];
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
   const crossing=await wait(w=>w.proof.paint.fronts[post]?.alpha===.5&&w.proof.paint.fronts.filter(f=>f.alpha===1).length>=3,"real actor optical overlap "+direction,10);
   parallaxFront(crossing.proof.paint);
   if(direction==="left"&&process.env.BVN_ZOULANG_FRONT_SCREENSHOT)await p.screenshot({path:process.env.BVN_ZOULANG_FRONT_SCREENSHOT});
   await wait(condition,"native dual-touch "+direction,10);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   await wait(w=>idle("p1")(w)&&idle("p2")(w),"both ground idle",10);
   return crossing.proof.paint;
  };
  const westOptical=await dualMove("left",w=>w.f.p1.x<=10,0);
  const left=await wait(w=>idle("p1")(w)&&w.f.p1.x===10,"west wall settles");parallaxFront(left.proof.paint);
  const west=await jump("p1");assert.deepEqual(west.land,[10,554]);
  const eastOptical=await dualMove("right",w=>w.f.p2.x>=1297,2);
  const right=await wait(w=>idle("p2")(w)&&w.f.p2.x===1297,"east source wall");parallaxFront(right.proof.paint);
  const east=await jump("p2");assert.deepEqual(east.land,[1297,554]);
  assert.notDeepEqual(right.proof.paint.fronts[0].rect,left.proof.paint.fronts[0].rect);
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await wait(w=>w.f.p2.x-w.f.p1.x<=38,"physical J contact range",10);await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  await wait(w=>w.f.p1.frame===1&&w.f.p2.frame===1&&w.f.p2.facing===-1,"both floor idle",10);
  // The original follow-camera eases toward the two grounded fighters after
  // entering; sample a settled frame instead of the transient opening easing.
  const visible=await wait(w=>w.proof.paint.camera[0]*554+w.proof.paint.camera[2]<590&&w.proof.paint.actorDraws>=2,"settled visible fighters");
  assert(visible.proof.paint.camera[0]*554+visible.proof.paint.camera[2]>0);parallaxFront(visible.proof.paint);
  if(process.env.BVN_ZOULANG_SCREENSHOT)await p.screenshot({path:process.env.BVN_ZOULANG_SCREENSHOT});
  await p.keyboard.down("Numpad1");const hit=await wait(w=>w.f.p1.hp===980&&w.f.contacts.some(c=>c.sourceFrame===132),"original Naruto J on Zoulang floor",10);await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p1.hp===1000&&w.f.p1.frame===1&&w.f.p2.frame===1,"training source recovery",10);
  await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
  const title=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
  await mid(title(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(title(w));
  const yes=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
  w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yes(w));
  w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yes(w));
  w=await wait(w=>w.t?.generation===generation+1&&w.returned&&!w.admitted,"return title");
  assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(w.proof.voices,[["start","running",661248],["stop","running",661248]]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({map:"zoulang",spawn:[554,554],west,east,hit:hit.f.contacts[0],cameras:[start.proof.paint.camera,left.proof.paint.camera,right.proof.paint.camera],nativeTouch:true,parallaxFronts:[left.proof.paint.fronts,right.proof.paint.fronts],opticalWest:westOptical.fronts.map(f=>f.alpha),opticalEast:eastOptical.fronts.map(f=>f.alpha),villageMusic:w.proof.voices,title:true}));
 }
}finally{await b.close();}
