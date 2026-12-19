// Physical classic O / landscape touch against the signed opt-in local duel.
// Default is a no-hit lifecycle; optional contact lane independently proves
// one standing type-2 nonlethal contact, not KO/guard or complete assist parity.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(/^https?:$/.test(base.protocol)&&/^(localhost|127\.0\.0\.1|\[::1\])$/.test(base.hostname)&&!base.username&&!base.password);
const url=new URL(base);
url.searchParams.set("mode","local-duel");url.searchParams.set("opening","original");url.searchParams.set("kon","original");

const sceneObjects={
 "800x600":["stage-bg","25f3033db8aa51e3267a30bb5b5c4efcbddd349fdd337edcfeaf9a4ebde4d7da"],
 "1000x397":["stage-map","a44fb404280b6cd4a34355ef805a9889a26fac51f16257aa41900041410672c9"],
 "30x229":["stage-front-post","9a460425e7213f67fb93e0a292297ac680f76685f2acea82df92f64eb4a59bc8"],
 "79x48":["stage-front-panel","84b5a649b8157994091621660c7fd865b3013f14aae806c6f4f3881d3e7228c6"],
 "187x1989":["kon-actor","c932e1f77f96fb40e3390cbecad88b353c21051777c984054eaccec2d53c1119"],
};
const expectedMapLayers=["stage-bg","stage-front-panel","stage-front-post","stage-map"];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
let screenshot=null;
const effectsTrial=process.env.BVN_KON_EFFECTS==="1";
if(effectsTrial)url.searchParams.set("kon-effects","original");
const contactTrial=process.env.BVN_KON_CASE==="contact";
const guardTrial=process.env.BVN_KON_CASE==="guard";
// Same positive 98px relative geometry shifted west by a multiple of both
// original walking strides, to clear an actual foreground post in the screenshot.
const guardTranslation=guardTrial&&process.env.BVN_KON_GUARD_CLEAR_VIEW==="1"?-48:0;
if(guardTrial)url.searchParams.set("kon-guard","original");
const powerTrial=process.env.BVN_KON_CASE==="power";
const powerArt=powerTrial&&process.env.BVN_KON_POWER_EFFECTS!=="0";
if(powerTrial)url.searchParams.set("kon-power","original");
if(powerArt)url.searchParams.set("kon-power-effects","original");
const screenshotPath=powerTrial?process.env.BVN_KON_POWER_SCREENSHOT:guardTrial?process.env.BVN_KON_GUARD_SCREENSHOT:effectsTrial?process.env.BVN_KON_EFFECTS_SCREENSHOT:
 contactTrial?process.env.BVN_KON_CONTACT_SCREENSHOT:process.env.BVN_KON_SCREENSHOT;

async function installProbe(page,known){
 await page.addInitScript(known=>{
  const identify=new WeakMap(), decode=globalThis.createImageBitmap;
  globalThis.createImageBitmap=async function(...args){
   const image=await Reflect.apply(decode,globalThis,args);
   const item=known[image.width+"x"+image.height];
   if(item&&args[0] instanceof Blob){
    const match=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await args[0].arrayBuffer())),n=>
     n.toString(16).padStart(2,"0")).join("");
    if(match===item[1])identify.set(image,item[0]);
   }
   return image;
  };
  const proto=CanvasRenderingContext2D.prototype, draw=proto.drawImage, clear=proto.clearRect;
  let frame={layers:[],cel:null,effects:[]};
  proto.clearRect=function(x,y,w,h){
   if(this.canvas.id==="duel"&&x===0&&y===0&&w===800&&h===600)frame={layers:[],cel:null,effects:[]};
   return Reflect.apply(clear,this,[x,y,w,h]);
  };
  proto.drawImage=function(image,...args){
   const value=Reflect.apply(draw,this,[image,...args]);
   if(this.canvas.id==="duel"){
    const role=identify.get(image);
    if(role?.startsWith("stage-"))frame.layers.push(role);
    if(role==="kon-actor"&&args.length===8)frame.cel=args.slice(0,4);
    if((role==="portal"||role==="flash"||role==="guard-effect"||role==="grant"||role==="sustain")&&args.length===8)frame.effects.push({
     kind:role,args,composite:this.globalCompositeOperation,smoothing:this.imageSmoothingEnabled,
    });
   }
   return value;
  };
  const starts=[], original=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   const value=Reflect.apply(original,this,args);
   if(this.buffer)starts.push({rate:this.buffer.sampleRate,frames:this.buffer.length,
    channels:this.buffer.numberOfChannels,state:this.context.state,loop:this.loop});
   return value;
  };
  Object.defineProperty(window,"__konBrowserProof",{get:()=>({layers:[...new Set(frame.layers)].sort(),
   cel:frame.cel?.slice()??null,effects:frame.effects.map(x=>({...x,args:x.args.slice()})),sounds:starts.map(e=>({...e}))})});
 },known);
}

async function run(mobile) {
 const viewport=mobile?{width:844,height:390}:{width:1280,height:840};
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,
  deviceScaleFactor:1,serviceWorkers:"block"});
 try{
  await context.route("**/*",r=>{
   const request=new URL(r.request().url());
   return request.origin===url.origin&&!/(?:\.swf(?:\/|$)|ruffle)/i.test(request.pathname)?r.continue():r.abort();
  });
  const manifestResponse=await context.request.get(new URL("original-assets/kon-actor/manifest.json",url).href,{maxRedirects:0});
  assert(manifestResponse.ok(),"Original Kon actor manifest not available.");
  const manifestBytes=await manifestResponse.body();
  assert.equal(createHash("sha256").update(manifestBytes).digest("hex"),
   "e9ad675d49136bce7bf3926281d91b103fd2df69e3b48a70dbba500a646a312a");
  const manifest=JSON.parse(manifestBytes.toString());
  let fxManifest=null,narutoGuardManifest=null,ownerManifest=null;
  const probeSources={...sceneObjects};
  if(effectsTrial){
   const response=await context.request.get(new URL("original-assets/kon-effects/manifest.json",url).href,{maxRedirects:0});
   assert(response.ok(),"Original Kon effects manifest not available.");
   const bytes=await response.body();
   assert.equal(createHash("sha256").update(bytes).digest("hex"),
    "2769365a88a5a77683f5286498d9a7deb151863e183d212f623dd5939adcbbec");
   fxManifest=JSON.parse(bytes.toString());
   assert.equal(fxManifest.effectFpsDefault,30);
   for(const [kind,entry] of Object.entries(fxManifest.effects))
    probeSources[entry.art.width+"x"+entry.art.height]=[kind,entry.art.sha256];
  }
  if(powerArt){
   const response=await context.request.get(new URL("original-assets/kon-owner-buff/manifest.json",url).href,{maxRedirects:0});
   assert(response.ok());
   const bytes=await response.body();
   assert.equal(createHash("sha256").update(bytes).digest("hex"),
    "8d3c8e60edb736f08997c9917c927c929fda176d1b088abfc51e43f98eef4e0d");
   ownerManifest=JSON.parse(bytes.toString());
   assert.deepEqual([ownerManifest.konSourceTriggerFrame,ownerManifest.effects.grant.symbolId,
    ownerManifest.effects.sustain.symbolId],[69,159,141]);
   for(const [kind,entry] of Object.entries(ownerManifest.effects))
    probeSources[entry.art.width+"x"+entry.art.height]=[kind,entry.art.sha256];
  }
  if(guardTrial){
   const response=await context.request.get(new URL("original-assets/guard/manifest.json",url).href,{maxRedirects:0});
   assert(response.ok());
   const bytes=await response.body();
   assert.equal(createHash("sha256").update(bytes).digest("hex"),
    "1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b");
   narutoGuardManifest=JSON.parse(bytes.toString());
   const {width,height,sha256}=narutoGuardManifest.assets.contact;
   probeSources[width+"x"+height]=["guard-effect",sha256];
  }
  assert.deepEqual([manifest.source.first,manifest.source.last,manifest.source.remove],[2,100,101]);

  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await installProbe(page,probeSources);
  const start=new Date("2026-12-19T03:15:00Z");
  await page.clock.install({time:start});
  await page.clock.pauseAt(new Date(+start+1000));
  await page.goto(url.href);
  const startButton=page.locator("[data-round-start]");
  if(mobile)await startButton.tap({timeout:15000});else await startButton.click({timeout:15000});

  const button=code=>page.locator('#local-duel-controls [data-key="'+code+'"]');
  assert(await button("KeyO").isVisible(),"Signed Kon physical control is not available.");
  const cdp=mobile?await context.newCDPSession(page):null;
  const classicKey=code=>code.startsWith("Key")?code.slice(3).toLowerCase():code;
  const held=new Map();
  let finger=0;
  async function down(code){
   if(cdp){
    assert(!held.has(code));
    const box=await button(code).boundingBox();
    assert(box&&box.width>=36&&box.height>=36);
    held.set(code,{id:++finger,x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[...held.values()]});
   }else await page.keyboard.down(classicKey(code));
  }
  async function up(code){
   if(cdp){
    assert(held.has(code));
    const point=held.get(code);
    held.delete(code);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:held.size?[point]:[]});
   }else await page.keyboard.up(classicKey(code));
  }
  async function press(ms){
   await down("KeyO");await page.clock.runFor(ms);await up("KeyO");
  }
  const read=()=>page.evaluate(()=>({row:window.bvnLocalDuelEvidence.rows.at(-1),paint:window.__konBrowserProof}));
  const all=()=>page.evaluate(()=>window.bvnLocalDuelEvidence.rows);
  const event=(row,type)=>row.kon?.events?.find(e=>e.type===type);
  const own=(row)=>row.kon;
  const attacking=k=>k.attacking??k.attackActive;
  const shown=k=>k.visible??(k.frame>=2&&k.frame<=100);
  const black=k=>k.black??k.cinematic;
  const paused=k=>k.paused??k.pauseWorld;
  const lastFrame=frame=>async(v)=>own(v.row)?.frame===frame;
  const cue=(snapshot,rate,frames,count)=>{
   const matching=snapshot.paint.sounds.filter(s=>s.rate===rate&&s.frames===frames&&s.channels===1);
   assert.deepEqual(matching,Array.from({length:count},()=>({rate,frames,channels:1,state:"running",loop:false})));
  };

  async function until(label,limit,cond,step=8) {
   let snapshot;
   for(let i=0;i<limit;i++){
    await page.clock.runFor(step);snapshot=await read();
    if(await cond(snapshot))return snapshot;
   }
   throw new Error(label+" | last "+JSON.stringify(snapshot).slice(0,2300));
  }
  function checkCel(actual,frame){
   const expected=manifest.frames[frame-2];
   assert.deepEqual(actual.cel,[expected.sx,expected.sy,expected.sw,expected.sh],
    "Actual Kon Canvas crop must match certified actor frame "+frame);
  }

  async function observeFx(kind,birth,phase){
   const spec=fxManifest.effects[kind], captured=[],states=[];
   const source=kind==="portal"?336:842;
   assert.equal(spec.symbolId,source);
   let previousTick=birth.row.tick-1;
   let current=birth;
   for(let i=0;i<130;i++){
    const {row,paint}=current;
    if(row.tick!==previousTick){
     previousTick=row.tick;
     const fx=own(row).visualEffects.find(x=>x.kind===kind);
     const rendered=paint.effects.filter(x=>x.kind===kind);
     if(!fx){
      assert.deepEqual(rendered,[],"Expired "+kind+" still drew on the real Canvas.");
      const shape=kind==="portal"?[1,1,2,3,4,5,6,7,8,9]:[1,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
      assert.deepEqual(captured,shape,"Unexpected actual 30Hz "+phase+" "+kind+" lifetime/repeated F1.");
      return {frames:captured,states,gone:current};
     }
     const expectedIndex=spec.frameCells[fx.frame-1];
     const cell=expectedIndex===null?null:spec.art.cells[expectedIndex];
     assert.deepEqual(rendered,cell?[{kind,args:[cell.sx,cell.sy,cell.sw,cell.sh,fx.x+cell.x,fx.y+cell.y,cell.sw,cell.sh],
      composite:kind==="flash"?"lighter":"source-over",smoothing:false}]:[],
      phase+" "+kind+" F"+fx.frame+" did not draw the exact source atlas/composite, or its intentional blank drew pixels.");
     if(row.tick===birth.row.tick||row.tick%2===0)captured.push(fx.frame);
     states.push(current);
     if(kind==="flash"&&mobile&&screenshotPath&&!screenshot&&fx.frame===5){
      assert(black(own(row))&&paint.layers.length===0);
      screenshot=await page.screenshot();
     }
    }
    await page.clock.runFor(8);
    current=await read();
   }
   throw new Error("Original "+phase+" "+kind+" did not reach its terminal callback.");
  }

  await press(65); // Genuine O during still-locked native ROUND.
  const early=await all();
  assert(early.every(r=>!event(r,"kon-portal")&&!shown(own(r)??{})),"Assist bypassed initial ROUND/FIGHT lock.");
  const ready=await until("Original round never admitted stock Kon assist",170,v=>
   v.row.opening?.actionEnabled&&v.row.animation===true&&own(v.row)?.verified===true,17);
  assert.equal(own(ready.row).fzqi,100);
  assert.deepEqual(ready.paint.layers,expectedMapLayers);
  assert.equal(ready.paint.cel,null);
  for(const [rate,frames] of [[22050,17952],[11025,13248],[11025,4130],[22050,35210]])cue(ready,rate,frames,0);

  if(contactTrial){
   const gap=v=>v.row.p2.x-v.row.p1.x;
   await down("ArrowLeft");
   try{
    await until("P2 did not physically approach Kon F63 source lane",145,v=>gap(v)<=103+1e-6);
   }finally{await up("ArrowLeft");}
   const lined=await until("P2 old movement vector did not settle to the authored 99px",45,
    v=>Math.abs(gap(v)-99)<1e-6&&!v.row.p2.left&&v.row.p2.frame===1);
   assert.deepEqual([lined.row.p1.y,lined.row.p2.y,lined.row.p1.facing,lined.row.p2.facing],[570,570,1,-1]);
  }
  let precedingGuard=null;
  if(guardTrial){
   if(guardTranslation){
    await down("ArrowLeft");
    try{
     await until("P2 did not physically approach westward guard lane",75,
      v=>v.row.p2.x<=641.1+guardTranslation+1e-6);
    }finally{await up("ArrowLeft");}
    await until("P2 old vector did not settle in the translated guard lane",40,
     v=>Math.abs(v.row.p2.x-(637.1+guardTranslation))<1e-6&&!v.row.p2.left&&v.row.p2.frame===1);
   }
   await down("KeyD");
   try{
    await until("Physical P1 walk never reached old-vector approach to Kon guard position",165,v=>v.row.p1.x>=536.1+guardTranslation-1e-6);
   }finally{await up("KeyD");}
   const lined=await until("P1 did not settle into the authored 98px guard lane",45,
    v=>Math.abs(v.row.p1.x-(539.1+guardTranslation))<1e-6&&!v.row.p1.right&&v.row.p1.frame===1);
   assert.deepEqual([lined.row.p2.x,lined.row.p1.y,lined.row.p2.y,lined.row.p1.facing,lined.row.p2.facing],
    [637.1+guardTranslation,570,570,1,-1]);
   await down("ArrowDown");
   precedingGuard=await until("P2 physical held S failed to reach steady Naruto F1018",105,
    v=>v.row.p2.s&&v.row.p2.actionState===20&&v.row.p2.frame===1018&&v.row.p2.guarding);
   assert.deepEqual([precedingGuard.row.p2.hp,precedingGuard.row.p2.energy],[1000,100]);
  }
  let entryEffect=null,flashEffect=null,exitEffect=null;
  if(effectsTrial){
   await down("KeyO");
   let birth;
   try{
    birth=await until("No real signed Kon portal at physical O admission",30,v=>event(v.row,"kon-summon"));
   }finally{await up("KeyO");}
   entryEffect=await observeFx("portal",birth,"entry");
  }else await press(40);
  const summon=(await all()).find(r=>r.tick>ready.row.tick&&event(r,"kon-portal")?.phase==="enter");
  assert(summon&&summon.p1.o===true,"Actual P1 O did not admit authenticated Kon.");
  const entered=event(summon,"kon-portal");
  assert.deepEqual([entered.frame,entered.symbolId,entered.soundId,entered.x,entered.y,entered.direct],
   [2,336,20,summon.p1.x-30*summon.p1.facing,summon.p1.y,summon.p1.facing]);
  assert.deepEqual(event(summon,"kon-summon"),{type:"kon-summon",fzqiBefore:100,fzqiAfter:0,owner:"p1"});
  assert([0,0.2].includes(own(summon).fzqi),
   "Source FZQI must reset, with at most the same-wall 30Hz +0.2 regen.");
  cue(await read(),22050,17952,1);
  assert.equal(summon.p1.hp,1000);
  assert.equal(summon.p2.hp,1000);

  const blackout=await until("Kon F15 black/paused callback missing",90,lastFrame(15));
  assert(black(own(blackout.row))&&paused(own(blackout.row)));
  assert.deepEqual(blackout.paint.layers,[],"Xianshi map was painted during the original Kon black scene.");
  checkCel(blackout.paint,15);
  cue(blackout,11025,13248,1);
  const anchor=blackout.row;
  let restored;
  if(effectsTrial){
   flashEffect=await observeFx("flash",blackout,"blackout");
   restored=flashEffect.states.find(v=>own(v.row).frame===30)??flashEffect.gone;
   assert.equal(own(restored.row).frame,30);
  }else restored=await until("Kon stopped animating under pause or failed to restore F30",90,lastFrame(30));
  assert(!black(own(restored.row))&&!paused(own(restored.row)));
  assert.deepEqual(restored.paint.layers,expectedMapLayers);
  checkCel(restored.paint,30);
  const blackRows=(await all()).filter(r=>r.tick>=anchor.tick&&own(r)?.frame>=15&&own(r)?.frame<30);
  assert.deepEqual([...new Set(blackRows.map(r=>own(r).frame))],Array.from({length:15},(_,i)=>i+15));
  assert(blackRows.every(r=>black(own(r))&&paused(own(r))&&r.clockTime===anchor.clockTime&&
   r.p1.x===anchor.p1.x&&r.p1.y===anchor.p1.y&&r.p2.x===anchor.p2.x&&r.p2.y===anchor.p2.y&&
   r.p1.frame===anchor.p1.frame&&r.p2.frame===anchor.p2.frame),
   "Main action and timer progressed during Kon's effect-only source animation.");

  const strike=await until("Kon did not reach original visible F37",65,lastFrame(37));
  checkCel(strike.paint,37);
  cue(strike,11025,4130,1);
  if(!effectsTrial&&!contactTrial&&!guardTrial&&!powerTrial&&mobile&&screenshotPath)screenshot=await page.screenshot();

  const secondCue=await until("Kon F62 callback missing",115,lastFrame(62));
  checkCel(secondCue.paint,62);
  cue(secondCue,22050,35210,1);
  let receipt=null;
  if(contactTrial){
   const hit=await until("Kon did not make the original F63 standing contact",32,
    v=>v.row.contacts.some(c=>c.attacker==="kon"));
   assert.equal(hit.row.contacts.length,1);
   receipt=hit.row.contacts[0];
   assert.deepEqual([receipt.kind,receipt.id,receipt.target,receipt.sourceFrame,receipt.hitType,receipt.hpBefore,receipt.hpAfter,
    receipt.freeze,receipt.ownerQiDelta,receipt.targetQiDelta],["hit","atm1","p2",63,2,1000,990,3,1.5,.8]);
   assert(receipt.hitRect.width>0&&receipt.hitRect.height>0);
   assert.deepEqual([hit.row.p1.hp,hit.row.p1.qi,hit.row.p2.hp,hit.row.p2.frame,hit.row.p2.alive,hit.row.gamePhase],
    [1000,1.5,990,1033,true,"battle"]);
   assert.deepEqual([hit.row.effects.p2.source,hit.row.effects.p2.frame],[662,1]);
   checkCel(hit.paint,63);
   cue(hit,22050,16128,1); // Original type-2 DefineSound #3, not a Naruto swing.
   if(!effectsTrial&&mobile&&screenshotPath)screenshot=await page.screenshot();
  }
  if(guardTrial){
   const hit=await until("Kon did not contact the physically held F1018 guard",32,
    v=>v.row.contacts.some(c=>c.attacker==="kon"));
   assert.equal(hit.row.contacts.length,1);
   receipt=hit.row.contacts[0];
   assert.deepEqual([receipt.kind,receipt.id,receipt.target,receipt.sourceFrame,receipt.hitType,receipt.hpBefore,receipt.hpAfter,
    receipt.chip,receipt.energyCost,receipt.energyBefore,receipt.energyAfter,
    receipt.hitGap,receipt.holdAnimation,receipt.freeze,receipt.ownerQiDelta,receipt.victimQiGain],
    ["block","atm1","p2",63,2,1000,999.5,.5,2,100,98,4,5,3,1.5,.8]);
   const exact=[624.3965812683106+guardTranslation,538.65,2.5984794616699673,32.90398654341698];
   for(const [i,k] of ["x","y","width","height"].entries())
    assert(Math.abs(receipt.hitRect[k]-exact[i])<1e-8,"Wrong independently sourced F63 guard "+k);
   assert.deepEqual([hit.row.p1.hp,hit.row.p1.qi,hit.row.p2.hp,hit.row.p2.energy,
    hit.row.p2.s,hit.row.p2.frame,hit.row.p2.actionState,hit.row.p2.alive,hit.row.gamePhase],
    [1000,1.5,999.5,98,true,1018,20,true,"battle"]);
   const heldRows=(await all()).filter(r=>r.tick>=precedingGuard.row.tick&&r.tick<=hit.row.tick);
   assert(heldRows.every(r=>r.p2.s&&!r.p1.s),"P2 guard release leaked when P1 lifted its independent O.");
   assert.deepEqual([hit.row.effects.p1.source,hit.row.effects.p1.frame,hit.row.effects.p2],[571,1,null]);
   const actualFx=hit.paint.effects.find(r=>r.kind==="guard-effect");
   const guardCel=narutoGuardManifest.layout.contact[0];
   assert(actualFx,"Signed original #571 guard raster did not reach the actual Canvas.");
   assert.deepEqual([actualFx.args,actualFx.composite],[
    [guardCel.sx,guardCel.sy,guardCel.sw,guardCel.sh,guardCel.x,guardCel.y,guardCel.width,guardCel.height],"lighter",
   ]);
   checkCel(hit.paint,63);
   cue(hit,22050,13824,1);cue(hit,22050,16128,0);
   if(mobile&&screenshotPath)screenshot=await page.screenshot();
   await up("ArrowDown");
  }
  const endedAttack=await until("Kon F67 attack-end callback missing",45,lastFrame(67));
  assert.equal(attacking(own(endedAttack.row)),false);
  assert(shown(own(endedAttack.row)),"Kon was removed at F67 instead of just ending the attack.");
  checkCel(endedAttack.paint,67);
  const power=await until("Kon F69 owner buff callback missing",40,lastFrame(69));
  checkCel(power.paint,69);
  const granted=(await all()).find(r=>event(r,"kon-owner-power"));
  assert(granted,"No actual F69 power-buff receipt.");
  const powerCue=event(granted,"kon-owner-power");
  assert.deepEqual([powerCue.frame,powerCue.delta,powerCue.ownerRenderTicks,powerCue.startSymbolId,powerCue.holdSymbolId],
   [69,.3,300,159,141]);
  assert.deepEqual([own(granted).buff?.ownerId,own(granted).buff?.attackRate,own(granted).buff?.remaining],
   ["p1",1.3,300]);

  function checkPowerArt(sample,kinds){
   if(!powerArt)return;
   const positions=own(sample.row).powerEffects;
   for(const kind of kinds){
    const effect=positions.find(e=>e.kind===kind);
    assert(effect,"Missing actual owner "+kind+" effect.");
    const spec=ownerManifest.effects[kind],frame=spec.loopPeriod===null?Math.max(1,effect.age):
     Math.max(0,effect.age-1)%spec.loopPeriod+1;
    const c=spec.art.cells[spec.frameCells[frame-1]];
    assert.deepEqual(sample.paint.effects.filter(e=>e.kind===kind),[{
     kind,args:[c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh],composite:"lighter",smoothing:spec.defaultSmoothing,
    }],"Signed Kon owner "+kind+" did not really draw its exact original Canvas crop.");
   }
  }
  const gap=v=>v.row.p2.x-v.row.p1.x;
  const quiet=v=>[v.row.p1,v.row.p2].every(x=>x.frame===1&&!x.left&&!x.right&&!x.k&&!x.j&&!x.inAir&&x.actionState===0)&&!v.row.frozen;
  async function chainApproach(){
   let v=await until("Both fighters did not return to rest before physical J chain approach",140,quiet);
   if(gap(v)>45){
    await down("KeyD");await down("ArrowLeft");
    try{
     await until("Actual two-seat approach did not enter stock J chain range",120,v=>gap(v)<=46+1e-6);
    }finally{await up("KeyD");await up("ArrowLeft");}
   }else if(gap(v)<34){
    await down("KeyA");
    try{
     await until("P1 physical backward spacing did not enter stock J chain range",95,v=>gap(v)>=36);
    }finally{await up("KeyA");}
   }
   v=await until("Actual spacing did not stop before grounded J chain",45,quiet);
   assert(gap(v)>=32&&gap(v)<=46,"Expected stock grounded chain gap, found "+gap(v));
   assert.equal(v.row.p1.y,570);assert.equal(v.row.p2.y,570);
   return v;
  }
  async function actualChain(boosted,startingHp){
   const approach=await chainApproach();
   assert.equal(approach.row.p2.hp,startingHp);
   if(powerArt&&boosted){
    checkPowerArt(approach,["sustain"]);
    const previous=(await all()).find(r=>r.tick===approach.row.tick-1);
    assert(previous);
    assert.equal(own(approach.row).powerEffects.find(x=>x.kind==="sustain").x,previous.p1.x,
     "Owner sustain effect follows the last published world position (effect render precedes actor render).");
   }
   let first,second;
   await down("KeyJ");
   try{
    first=await until("Physical J never reached native standing J1",70,v=>v.row.contacts.some(c=>c.id==="k1"));
    second=await until("Held J never reached original J2 continuation",120,v=>v.row.contacts.some(c=>c.id==="k2"));
    if(boosted&&mobile&&screenshotPath){
     checkPowerArt(second,["sustain"]);
     screenshot=await page.screenshot();
    }
   }finally{await up("KeyJ");}
   const endingHp=startingHp-(boosted?117:90);
   const expected=[[131,40,boosted?52:40,startingHp,startingHp-(boosted?52:40),6.8],
    [148,50,boosted?65:50,startingHp-(boosted?52:40),endingHp,8.5]];
   for(const [i,painted] of [first,second].entries()){
    const {row}=painted,c=row.contacts[0];
    const [frame,base,damage,before,after,qi]=expected[i];
    assert.equal(row.contacts.length,1);
    assert.deepEqual([c.kind,c.attacker,c.target,c.sourceFrame,c.hitVO.power,c.rawDamage,c.hpBefore,c.hpAfter],
     ["hit","p1","p2",frame,base,damage,before,after]);
    assert.deepEqual([row.p1.frame,row.p2.frame,row.p2.hp,row.p2.alive,row.gamePhase,row.p1.j],
     [frame,1033,after,true,"battle",true]);
    assert.equal(row.effects.p1?.source,519);
    if(boosted){
     assert.equal(c.ownerAttackRate,1.3);
     assert(Math.abs(c.ownerQiDelta-qi)<1e-10);
     assert(Math.abs(row.p1.qi-(i===0?6.8:15.3))<1e-10);
     assert.equal(own(row).buff.attackRate,1.3);
    }else{
     assert.equal(c.ownerAttackRate,undefined);
     assert.equal(own(row).buff.finished,true);
    }
   }
   const chainRows=(await all()).filter(r=>r.tick>=first.row.tick&&r.tick<=second.row.tick);
   assert.deepEqual(chainRows.flatMap(r=>r.contacts).map(c=>c.id),["k1","k2"]);
   assert(chainRows.some(r=>r.p1.frame===135&&r.p1.j));
   return {first:first.row,second:second.row,endingHp};
  }
  let boostedChain=null,plainChain=null;
  if(powerTrial){
   assert.deepEqual((await all()).filter(r=>r.tick>=summon.tick).flatMap(r=>r.contacts),[],
    "The initial Kon call must truly whiff at the unchanged births.");
   if(powerArt){
    checkPowerArt(power,["grant","sustain"]);
    assert.deepEqual(own(power.row).powerEffects.map(e=>[e.kind,e.age,e.x,e.y]),
     [["grant",0,power.row.p1.x,power.row.p1.y],["sustain",0,power.row.p1.x,power.row.p1.y]]);
   }
   boostedChain=await actualChain(true,1000);
  }

  const terminal=await until("Kon F101 terminal removal never happened",165,v=>!shown(own(v.row)??{})&&own(v.row)?.frame>=101);
  if(effectsTrial)exitEffect=await observeFx("portal",terminal,"exit");
  const removed=(await all()).find(r=>event(r,"kon-remove"));
  assert(removed&&event(removed,"kon-remove").frame===101);
  assert.equal(event(removed,"kon-remove").parkedFrame,1);
  const last=await read();
  assert.equal(last.paint.cel,null);
  cue(last,22050,17952,2);
  cue(last,11025,13248,1);cue(last,11025,4130,1);cue(last,22050,35210,1);
  const prior=last.row.tick;
  await press(50);await page.clock.runFor(300);
  const later=await all();
  assert(later.filter(r=>r.tick>prior).every(r=>!shown(own(r)??{})&&!event(r,"kon-portal")),
   "Second call bypassed source assistance charge.");
  const actualContacts=later.filter(r=>r.tick>=summon.tick).flatMap(r=>r.contacts);
  if(contactTrial||guardTrial){
   assert.deepEqual(actualContacts,[receipt],"The signed F63 case must not repeat, trade, or become a KO.");
   assert.deepEqual([later.at(-1).p1.hp,later.at(-1).p2.hp,later.at(-1).p2.alive],[1000,guardTrial?999.5:990,true]);
   if(guardTrial){
    assert(later.every(r=>r.tick<precedingGuard.row.tick||r.p2.frame<1033),"Guard was presented as an ordinary hurt reaction.");
    cue(await read(),22050,13824,1);cue(await read(),22050,16128,0);
   }
  }else if(!powerTrial){
   assert.deepEqual(actualContacts,[]);
   for(const r of later.filter(r=>r.tick>=summon.tick))assert.deepEqual([r.p1.hp,r.p2.hp],[1000,1000]);
  }
  const expired=await until("Original 300 rendered-owner-tick Kon buff never expired",800,
   v=>own(v.row)?.buff?.finished===true);
  if(powerTrial){
   const activationRows=(await all()).filter(r=>r.tick>granted.tick&&r.tick<=expired.row.tick);
   assert.equal(activationRows.length,304,"Two actual normal-hit freeze windows must not shorten 300 eligible owner renders.");
   const suspended=activationRows.filter(r=>r.frozen&&r.contacts.length===0);
   assert.equal(suspended.length,4);
   for(const hit of [boostedChain.first,boostedChain.second]){
    const held=suspended.filter(r=>r.tick>hit.tick&&r.tick<=hit.tick+2);
    assert.equal(held.length,2);
    assert(held.every(r=>r.clockTime===hit.clockTime&&r.p1.frame===hit.p1.frame&&r.p2.hp===hit.p2.hp&&
     own(r).buff.remaining===own(hit).buff.remaining));
   }
   const elapsed=[granted,...activationRows],drops=[];
   for(let i=1;i<elapsed.length;i++)if(elapsed[i].clockTime!==elapsed[i-1].clockTime){
    assert.equal(elapsed[i-1].clockTime-elapsed[i].clockTime,1);drops.push(i);
   }
   assert(drops.length>=4,"Expected normal running battle timer during buff lifetime.");
   for(let i=1;i<drops.length;i++)
    assert.equal(elapsed.slice(drops[i-1]+1,drops[i]+1).filter(r=>r.animation).length,31,
     "Boost changed prior source battle countdown cadence.");
   plainChain=await actualChain(false,883);
   await until("Expired sustain overlay or a second chain hit lingered",140,quiet);
   if(powerArt)assert(!(await read()).paint.effects.some(e=>e.kind==="sustain"));
   assert.equal((await read()).row.p2.hp,793);
  }else assert.equal(expired.row.tick-granted.tick,300);
  assert.deepEqual([own(expired.row).buff.remaining,own(expired.row).buff.attackRate],[0,1]);
  assert.deepEqual(errors,[]);
  return {input:mobile?"simulated-landscape-touch":"keyboard",viewport,summonTick:summon.tick,
   blackout:[15,30],attackEnd:67,ownerPower:69,removed:101,ownerBuffRenderTicks:300,sourceCues:guardTrial?[20,8,19,44,14,20]:contactTrial?[20,8,19,44,3,20]:[20,8,19,44,20],contactCertified:contactTrial,
   ...(guardTrial?{guardCertified:true,guardFrame:1018,konFrame:63,chip:.5,energyCost:2,guardRaster:571,guardSound:14,guardTranslation}:{}),
   ...(effectsTrial?{portalEntry:entryEffect.frames,flash:flashEffect.frames,portalExit:exitEffect.frames,
    additiveFlash:true,flashBlank:[12,13,14,15]}:{}),
   ...(powerTrial?{powerCertified:true,boostedDamage:[52,65],rawQiGain:[6.8,8.5],afterExpiryDamage:[40,50],
    boostEndedHp:boostedChain.endingHp,afterExpiryHp:plainChain.endingHp,ownerEffectArt:powerArt}:{} )};
 }finally{await context.close();}
}

// Optional authorization/gate regression, before any positive profile. Not
// part of the classic contact assertion and does not generate a screenshot.
async function checkUnavailableRoutes(){
 const unsigned=new URL(url);for(const key of ["kon","kon-effects","kon-guard","kon-power","kon-power-effects"])unsigned.searchParams.delete(key);
 for(const missingAsset of [false,true]){
  const ctx=await browser.newContext({serviceWorkers:"block"});
  try{
   const page=await ctx.newPage();
   const epoch=new Date("2026-12-19T03:15:00Z");
   await page.clock.install({time:epoch});
   await page.clock.pauseAt(new Date(+epoch+1000));
   if(missingAsset){
    const actor=new URL("original-assets/kon-actor/actor.png",url).href;
    await page.route(actor,r=>r.fulfill({status:404,body:"fixture intentionally unavailable"}));
    const denied=page.waitForResponse(r=>r.url()===actor&&r.status()===404);
    await page.goto(url.href);
    await denied;
   }else{
    await page.goto(unsigned.href);
    await page.locator("[data-round-start]").click({timeout:15000});
    await page.clock.runFor(3200);
   }
   await page.keyboard.down("o");await page.clock.runFor(66);await page.keyboard.up("o");
   assert.equal(await page.locator('#local-duel-controls [data-key="KeyO"]').isVisible(),false);
   assert(await page.evaluate(()=>{
    const duel=window.bvnLocalDuelEvidence;
    return !duel?.capabilities?.assist&&!duel?.rows?.some(row=>row.kon?.verified);
   }),"Unsigned/missing Kon must not expose a real assist controller.");
  }finally{await ctx.close();}
 }
 return {unsignedRejected:true,missingActorRejected:true};
}

try{
 const proofs=[];
 const gate=process.env.BVN_KON_CHECK_GATES==="1"?await checkUnavailableRoutes():null;
 const profiles=process.env.BVN_KON_PROFILE==="keyboard"?[false]:process.env.BVN_KON_PROFILE==="touch"?[true]:[false,true];
 for(const mobile of profiles)proofs.push(await run(mobile));
 if(screenshot)await writeFile(screenshotPath,screenshot,{flag:"wx"});
 console.log(JSON.stringify({result:"pass",proofs,...(gate?{gate}:{}),rematch:false}));
}finally{await browser.close();}
