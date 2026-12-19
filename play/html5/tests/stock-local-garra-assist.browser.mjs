// Native stock-local P2 Garra assist trial. Physical classic Numpad6 or
// simulated landscape touch; strictly standing nonlethal, not guard/KO/rematch.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(/^https?:$/.test(base.protocol)&&/^(localhost|127\.0\.0\.1|\[::1\])$/.test(base.hostname)&&!base.username&&!base.password);
const url=new URL(base);
for(const flag of ["kon","kon-effects","kon-guard","kon-power","kon-power-effects"])url.searchParams.delete(flag);
url.searchParams.set("mode","local-duel");url.searchParams.set("opening","original");url.searchParams.set("garra","original");
const target=process.env.BVN_GARRA_SCREENSHOT;
const knownSources={
 "800x600":["stage-bg","25f3033db8aa51e3267a30bb5b5c4efcbddd349fdd337edcfeaf9a4ebde4d7da"],
 "1000x397":["stage-map","a44fb404280b6cd4a34355ef805a9889a26fac51f16257aa41900041410672c9"],
 "30x229":["stage-front-post","9a460425e7213f67fb93e0a292297ac680f76685f2acea82df92f64eb4a59bc8"],
 "79x48":["stage-front-panel","84b5a649b8157994091621660c7fd865b3013f14aae806c6f4f3881d3e7228c6"],
};
const mapLayers=["stage-bg","stage-front-panel","stage-front-post","stage-map"];
const audioIds=Object.freeze({10:[22050,8992],8:[11025,13248],27:[22050,11520],53:[11025,4130],6:[11025,9216]});
const near=(a,b)=>Math.abs(a-b)<1e-8;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]});
let screenshot=null;

async function originalManifest(context,path,digest){
 const res=await context.request.get(new URL("original-assets/"+path,url).href,{maxRedirects:0});
 assert(res.ok(),"Missing original "+path);
 const bytes=await res.body();
 assert.equal(createHash("sha256").update(bytes).digest("hex"),digest);
 return JSON.parse(bytes.toString());
}
async function installProbe(page,sources){
 await page.addInitScript(known=>{
  const identify=new WeakMap(),decode=globalThis.createImageBitmap;
  globalThis.createImageBitmap=async function(...args){
   const img=await Reflect.apply(decode,globalThis,args);
   const signature=known[img.width+"x"+img.height];
   if(signature&&args[0] instanceof Blob){
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await args[0].arrayBuffer())),n=>
     n.toString(16).padStart(2,"0")).join("");
    if(hash===signature[1])identify.set(img,signature[0]);
   }
   return img;
  };
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage,clear=proto.clearRect,fill=proto.fillRect;
  let frame={layers:[],sprites:[],shines:[]};
  proto.clearRect=function(x,y,w,h){
   if(this.canvas.id==="duel"&&x===0&&y===0&&w===800&&h===600)frame={layers:[],sprites:[],shines:[]};
   return Reflect.apply(clear,this,[x,y,w,h]);
  };
  proto.drawImage=function(image,...args){
   const result=Reflect.apply(draw,this,[image,...args]);
   if(this.canvas.id==="duel"){
    const role=identify.get(image);
    if(role?.startsWith("stage-"))frame.layers.push(role);
    else if(role&&args.length===8)frame.sprites.push({
     role,args,mirror:this.getTransform().a<0,composite:this.globalCompositeOperation,
    });
   }
   return result;
  };
  proto.fillRect=function(...args){
   const out=Reflect.apply(fill,this,args);
   if(this.canvas.id==="duel"&&args[2]===800&&args[3]===600&&
    (this.globalCompositeOperation==="darken"||this.globalCompositeOperation==="lighter"))
    frame.shines.push({color:this.fillStyle,blend:this.globalCompositeOperation,alpha:this.globalAlpha});
   return out;
  };
  const sounds=[],start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   const out=Reflect.apply(start,this,args);
   if(this.buffer)sounds.push({rate:this.buffer.sampleRate,frames:this.buffer.length,
    channels:this.buffer.numberOfChannels,state:this.context.state,loop:this.loop});
   return out;
  };
  Object.defineProperty(window,"__garraBrowserProof",{get:()=>({layers:[...new Set(frame.layers)].sort(),
   sprites:frame.sprites.map(s=>({...s,args:s.args.slice()})),shines:frame.shines.map(s=>({...s})),sounds:sounds.map(s=>({...s}))})});
 },sources);
}

async function run(mobile){
 const viewport=mobile?{width:844,height:390}:{width:1280,height:840};
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,
  deviceScaleFactor:1,serviceWorkers:"block"});
 try{
  await context.route("**/*",r=>{
   const u=new URL(r.request().url());
   return u.origin===url.origin&&!/(?:\.swf(?:\/|$)|ruffle)/i.test(u.pathname)?r.continue():r.abort();
  });
  const art=await originalManifest(context,"garra-assist/manifest.json",
   "abf1a73965dcd3fa7990d7fe983c923f3e149666c88677bacd067a529b447147");
  assert.deepEqual([art.actor.first,art.actor.last,art.actor.remove,art.attacker.clipId,
   art.attacker.first,art.attacker.last,art.attacker.remove],[2,83,84,50,1,29,30]);
  const verified={...knownSources};
  for(const role of ["actor","attacker"]){
   const {width,height,sha256}=art[role].asset;
   verified[width+"x"+height]=[role,sha256];
  }

  const effect=await originalManifest(context,"garra-effects/manifest.json",
   "0a84f4a28629d6b0556a3145ad5eb5feb58544be5cea565cc5f269b670db256e");
  const common=await originalManifest(context,"kon-effects/manifest.json",
   "2769365a88a5a77683f5286498d9a7deb151863e183d212f623dd5939adcbbec");
  const effectRows={portal:effect.effects["naruto-portal"],flash:common.effects.flash,hit:effect.effects["hit-type5"]};
  assert.deepEqual(Object.values(effectRows).map(r=>r.symbolId),[776,842,679]);
  for(const [role,record] of Object.entries(effectRows)){
   const {width,height,sha256}=record.art;
   verified[width+"x"+height]=[role,sha256];
  }

  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await installProbe(page,verified);
  const date=new Date("2026-12-19T03:15:00Z");
  await page.clock.install({time:date});
  await page.clock.pauseAt(new Date(+date+1000));
  await page.goto(url.href);
  const start=page.locator("[data-round-start]");
  if(mobile)await start.tap({timeout:15000});else await start.click({timeout:15000});
  const button=page.locator('#local-duel-controls [data-key="Numpad6"]');
  assert(await button.isVisible(),"Original signed P2 assist control not available.");
  assert.equal(await page.locator('#local-duel-controls [data-key="KeyO"]').isVisible(),false);
  const cdp=mobile?await context.newCDPSession(page):null;
  let pointer=0;
  async function press(ms){
   if(cdp){
    const rect=await button.boundingBox();
    assert(rect&&rect.width>=36&&rect.height>=36);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",
     touchPoints:[{id:++pointer,x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2)}]});
   }else await page.keyboard.down("Numpad6");
   await page.clock.runFor(ms);
   if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   else await page.keyboard.up("Numpad6");
  }
  const read=()=>page.evaluate(()=>({row:window.bvnLocalDuelEvidence.rows.at(-1),paint:window.__garraBrowserProof}));
  const all=()=>page.evaluate(()=>window.bvnLocalDuelEvidence.rows);
  const assist=v=>v.row.garra;
  const child=v=>assist(v)?.child??assist(v)?.attacker??assist(v)?.detached;
  const event=(r,kind)=>r.garra?.events?.find(e=>e.type===kind);
  const frame=f=>v=>assist(v)?.frame===f;
  async function until(label,max,predicate,step=8){
   let snapshot;
   for(let i=0;i<max;i++){
    await page.clock.runFor(step);snapshot=await read();
    if(predicate(snapshot))return snapshot;
   }
   throw new Error(label+" | actual "+JSON.stringify(snapshot).slice(0,2300));
  }
  const cue=(v,id,count)=>{
   const [rate,frames]=audioIds[id];
   assert.deepEqual(v.paint.sounds.filter(s=>s.rate===rate&&s.frames===frames&&s.channels===1),
    Array.from({length:count},()=>({rate,frames,channels:1,state:"running",loop:false})));
  };
  function cel(v,role,frame){
   const branch=art[role],entry=branch.frames[frame-branch.first];
   assert(entry,"Missing certified "+role+" F"+frame);
   assert.deepEqual(v.paint.sprites.find(e=>e.role===role),{
    role,args:[entry.sx,entry.sy,entry.sw,entry.sh,entry.x,entry.y,entry.sw,entry.sh],
    mirror:true,composite:"source-over",
   },"Wrong actual signed Canvas cel/left-facing transform "+role+" F"+frame);
  }

  function effectCel(v,kind){
   const shown=assist(v).visualEffects.find(e=>e.kind===kind);
   assert(shown,"No actual "+kind+" effect witness.");
   const spec=effectRows[kind],index=spec.frameCells[shown.frame-1],d=spec.art.cells[index];
   assert(d,"Expected visible source effect "+kind+" F"+shown.frame);
   const actual=v.paint.sprites.find(e=>e.role===kind);
   assert(actual,"No real authenticated "+kind+" Canvas draw.");
   assert.deepEqual([actual.args,actual.composite],[
    [d.sx,d.sy,d.sw,d.sh,d.x,d.y,d.sw,d.sh],spec.blendMode==="add"?"lighter":"source-over",
   ]);
  }

  await press(65);
  assert((await all()).every(r=>!event(r,"garra-portal")),"Garra bypassed the original native ROUND/FIGHT lock.");
  const ready=await until("Original round did not unlock signed P2 Garra",190,
   v=>v.row.opening?.actionEnabled&&v.row.animation&&assist(v)?.verified===true,17);
  assert.deepEqual([ready.row.p1.x,ready.row.p1.y,ready.row.p2.x,ready.row.p2.y,assist(ready).fzqi],
   [374.1,570,637.1,570,100]);
  assert.deepEqual(ready.paint.layers,mapLayers);
  for(const id of [10,8,27,53,6])cue(ready,id,0);

  await press(40);
  const summoned=(await all()).find(r=>r.tick>ready.row.tick&&event(r,"garra-portal")?.phase==="enter");
  assert(summoned&&summoned.p2.o===true&&!summoned.p1.o,"Only real held P2 assist may summon Garra.");
  const entry=event(summoned,"garra-portal");
  assert.deepEqual([entry.frame,entry.symbolId,entry.soundId,entry.x,entry.y,entry.direct],[2,776,10,667.1,570,1]);
  assert.deepEqual(event(summoned,"garra-summon"),{type:"garra-summon",fzqiBefore:100,fzqiAfter:0,owner:"p2"});
  assert([0,.2].includes(summoned.garra.fzqi));
  const entered=await read();
  cue(entered,10,1);effectCel(entered,"portal");

  const black=await until("Missing F16 original Garra black scene",95,frame(16));
  assert(assist(black).black&&assist(black).paused);
  assert.deepEqual(black.paint.layers,[]);
  cel(black,"actor",16);
  cue(black,8,1);effectCel(black,"flash");
  const bright=await until("Garra did not animate F16–37 under pause and restore original F38",130,frame(38));
  assert(!assist(bright).black&&!assist(bright).paused);
  assert.deepEqual(bright.paint.layers,mapLayers);
  cel(bright,"actor",38);
  const paused=(await all()).filter(r=>r.garra?.frame>=16&&r.garra.frame<=37);
  assert.deepEqual([...new Set(paused.map(r=>r.garra.frame))],Array.from({length:22},(_,i)=>i+16));
  assert(paused.every(r=>r.garra.black&&r.garra.paused&&r.clockTime===black.row.clockTime&&
   r.p1.x===black.row.p1.x&&r.p1.frame===black.row.p1.frame&&r.p2.x===black.row.p2.x&&r.p2.frame===black.row.p2.frame),
   "F16–37 original world freeze did not isolate Garra's effect-only callbacks.");

  const root43=await until("Original Garra F43 pose/audio missing",45,frame(43));
  cel(root43,"actor",43);cue(root43,27,1);
  const launched=await until("F44 did not create source-independent native child",32,v=>!!event(v.row,"garra-detach"));
  const detach=event(launched.row,"garra-detach");
  assert.deepEqual([detach.frame,detach.child,detach.symbolId,detach.ownerId,detach.x,detach.y,detach.direct,
   detach.applyG,detach.followTargetX,detach.followTargetY],[44,"atmmc",50,"p2",374.1,480.85,-1,false,false,false]);
  assert.equal(detach.x,launched.row.p1.x);
  assert(near(detach.y,assist(launched).y-89.15));
  assert.equal(event(launched.row,"garra-shine")?.color,9461816);
  // GameMainLogicCtrler's live _gameSprites vector renders the appended
  // child on its birth callback, so F1 initializes and native draw is F2.
  assert.deepEqual([child(launched)?.frame,child(launched)?.x,child(launched)?.y],[2,detach.x,detach.y]);
  cel(launched,"actor",44);
  cel(launched,"attacker",2);
  assert(launched.paint.shines.some(s=>s.color==="#906038"&&s.blend==="darken"&&near(s.alpha,.16)));
  const root47=await until("Original Garra F47 pose/audio missing",37,frame(47));
  cel(root47,"actor",47);cue(root47,53,1);

  const impact=await until("No actual nonlethal F7 detached Garra receipt",70,v=>
   v.row.contacts.some(c=>c.attacker==="garra"));
  assert.equal(impact.row.contacts.length,1);
  const receipt=impact.row.contacts[0];
  assert.deepEqual([receipt.kind,receipt.id,receipt.target,receipt.sourceFrame,receipt.hitType,receipt.hitVO.power,
   receipt.hpBefore,receipt.hpAfter,receipt.freeze,receipt.ownerQiDelta,receipt.targetQiDelta],
   ["hit","atm1","p1",7,5,50,1000,950,24,7.5,4]);
  assert(near(receipt.hitCenter.x,373.5210933685303)&&near(receipt.hitCenter.y,548.1073150634766));
  assert.deepEqual([impact.row.p1.hp,impact.row.p1.frame,impact.row.p1.alive,impact.row.p1.qi,impact.row.p2.hp,impact.row.p2.qi,
   impact.row.gamePhase,assist(impact).frame],[950,777,true,4,1000,7.5,"battle",49]);
  cel(impact,"attacker",7);
  effectCel(impact,"hit");cue(impact,6,1);
  assert(impact.paint.shines.some(s=>s.color==="#ffffff"&&s.blend==="lighter"&&near(s.alpha,.2)));
  assert.deepEqual([child(impact).x,child(impact).y],[detach.x,detach.y]);
  if(mobile&&target)screenshot=await page.screenshot();

  const shook=await until("Original type5 stage y-shake never ran",45,v=>assist(v).stageShiftY===6);
  assert(shook.row.frozen&&child(shook).frame===7&&shook.row.clockTime===impact.row.clockTime);
  const childEnds=await until("Detached child did not remove at its own F30",180,v=>child(v)?.frame===30&&!child(v).visible);
  assert(!childEnds.paint.sprites.some(s=>s.role==="attacker"));
  assert(assist(childEnds).visible,"Garra actor removed with the detached child instead of on original F84.");
  const removed=await until("Independent Garra actor did not remove at F84",110,frame(84));
  assert.equal(assist(removed).visible,false);
  assert(!removed.paint.sprites.some(s=>s.role==="actor"));
  assert.deepEqual([event(removed.row,"garra-remove")?.frame,event(removed.row,"garra-portal")?.symbolId],[84,776]);
  effectCel(removed,"portal");
  cue(removed,10,2);for(const id of [8,27,53,6])cue(removed,id,1);
  assert.equal(assist(removed).stageShiftY,0);
  const entire=(await all()).filter(r=>r.tick>=summoned.tick);
  assert.deepEqual(entire.flatMap(r=>r.contacts),[receipt]);
  assert.deepEqual([...new Set(entire.filter(r=>(r.garra?.child??r.garra?.attacker??r.garra?.detached)?.visible)
   .map(r=>{const a=r.garra.child??r.garra.attacker??r.garra.detached;return JSON.stringify([a.x,a.y]);}))],
   [JSON.stringify([374.1,480.85])],"Detached source position changed after F44 spawn.");
  assert.deepEqual(errors,[]);
  return {input:mobile?"simulated-landscape-touch":"keyboard",viewport,pause:[16,38],detach:[44,374.1,480.85],
   contact:[7,5,1000,950],childRemoved:30,garraRemoved:84,sourceCues:[10,8,27,53,6,10],
   signedEffects:[776,842,679],stageShakeY:6,rematch:false};
 }finally{await context.close();}
}

try{
 const profiles=process.env.BVN_GARRA_PROFILE==="keyboard"?[false]:process.env.BVN_GARRA_PROFILE==="touch"?[true]:[false,true];
 const proofs=[];
 for(const mobile of profiles)proofs.push(await run(mobile));
 if(screenshot)await writeFile(target,screenshot,{flag:"wx"});
 console.log(JSON.stringify({result:"pass",proofs}));
}finally{await browser.close();}
