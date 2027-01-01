import {verifyByakuyaAirBisha} from "./helpers/byakuya-air-bisha.mjs";
import {verifyByakuyaAfterFire} from "./helpers/byakuya-after-fire.mjs";
import {verifyByakuyaAirDash,verifyByakuyaAirDashBrake} from "./helpers/byakuya-air-dash.mjs";
import {verifyByakuyaHorizontalJ} from "./helpers/byakuya-floor-input.mjs";
import {verifyByakuyaAirHurt} from "./helpers/byakuya-air-hurt.mjs";
import {verifyByakuyaJump} from "./helpers/byakuya-jump.mjs";
import {verifyByakuyaLandingJ} from "./helpers/byakuya-landing-j.mjs";
import {verifyByakuyaAirInput,verifyByakuyaAirRoutes} from "./helpers/byakuya-air-input.mjs";
import {verifyByakuyaDirectionU,verifyByakuyaDirectionUGrants} from "./helpers/byakuya-direction-u.mjs";
import {verifyByakuyaNeutralU,verifyByakuyaNeutralGrants} from "./helpers/byakuya-neutral-u.mjs";
import {verifyByakuyaDirection,verifyByakuyaDirectionGrants} from "./helpers/byakuya-direction-j.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const air=process.env.BVN_BYAKUYA_AIR,dir=process.env.BVN_BYAKUYA_DIRECTION,spell=process.env.BVN_BYAKUYA_GROUND_U;
const missing=process.env.BVN_BYAKUYA_CHAIN_MISSING,parts=air==="i"?{voice:"stock-byakuya-air-bisha/sound-417.wav"}:air==="dash"?{manifest:"stock-air-dash-fx/manifest.json",atlas:"stock-air-dash-fx/air.png"}:air?{manifest:"stock-byakuya-air/manifest.json",voice:"stock-byakuya-air/sound-105.wav"}:spell?{manifest:"stock-byakuya-ground-u/manifest.json",atlas:"stock-byakuya-ground-u/actor.png",voice:"stock-byakuya-ground-u/sound-197.wav",magic:"stock-light-magic-hit-effects/light-magic-hit.png"}:dir?{manifest:"stock-byakuya-direction-j/manifest.json",atlas:"stock-byakuya-direction-j/actor.png",voice:"stock-byakuya-direction-j/sound-159.wav"}:{manifest:"stock-byakuya-chain/manifest.json",atlas:"stock-byakuya-chain/actor.png",voice:"stock-byakuya-chain/sound-146.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.byakuyaObserved={sounds:[],formats:[],actor:0,spell:0,magic:0,tint:0,direction:0,shadow:0,type5:0,directionTouches:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  document.addEventListener("touchstart",e=>{if(e.isTrusted)for(const t of e.changedTouches){const k=t.target.closest?.("[data-key]")?.dataset.key;if(k)m.directionTouches.push(k);}},{capture:true});
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"&&((image.width===59&&image.height===1336)||(image.width===93&&image.height===424)))
    (m.motionCells??=[]).push([image.width,args[1]]);
   if(this.canvas.id==="duel"&&image.width===112&&image.height===1003){m.actor++;}if(this.canvas.id==="duel"&&image.width===283&&image.height===2547){m.tint++;}if(this.canvas.id==="duel"){if(image.width===162&&image.height===2248)m.airDraw=(m.airDraw??0)+1;if(image.width===162&&image.height===2248){const cellY=args[1],sy=this.getTransform().d;(m.airCells??=[]).push([cellY,sy]);}if(image.width===329&&image.height===8667)m.spell++;if(image.width===59&&image.height===185)m.magic++;if(image.width===310&&image.height===1562)m.direction++;if(image.width===756&&image.height===756)m.type5++;if(image instanceof OffscreenCanvas&&image.width===512&&image.height===512)m.shadow++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 if(missing&&air==="dash"){
  const fail=await wait(w=>w.notice?.startsWith("暂时无法进入练习"),"shared cold air-dash refusal");
  assert(blocked>0&&!fail.admitted&&!fail.s);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,stage:"cold-training",admitted:false}));
 }else{
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(110,271);await wait(w=>w.s.seats[1].slot===21,"P2 original Byakuya focus");
 if(!(await read()).s.seats[1].frame)await tap(110,271);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","byakuya"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Byakuya asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="byakuya"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.byakuyaObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function touch(down){if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(q?.width);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});}
 const mirror=process.env.BVN_BYAKUYA_MIRROR==="1";
 if(mirror){
  await wait(ready,"mirror birth");
  await p.keyboard.down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60&&w.f.p2.x>w.f.p1.x,"approach target by P1 real walk",4);
  await p.keyboard.down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","P1 real cross jump",4);await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");
  await wait(ready,"actual opposite-side landing");
  await p.keyboard.down("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","P1 face back",4);await p.keyboard.up("KeyA");await wait(ready,"mirrored stand");
  const now=(await read()).f;assert(now.p1.x>now.p2.x&&now.p1.facing===-1&&now.p1.y===now.p2.y);
 }
 if(spell==="walk-j")await verifyByakuyaHorizontalJ({p,wait,read,ready,rows});
 const hurt=air?.startsWith("hurt-");
 if(air==="hurt-low"||air==="hurt-high")await verifyByakuyaAirHurt({p,wait,read,rows,cdp,ready,air});
 if(air==="i")await verifyByakuyaAirBisha({p,wait,rows,cdp,ready,mirror});
 if(air==="hurt-after-fire")await verifyByakuyaAfterFire({p,wait,rows,cdp,ready});
 if(air==="dash-hurt")await verifyByakuyaAirDashBrake({p,wait,read,rows,ready});
 if(air==="dash")await verifyByakuyaAirDash({p,wait,read,rows,cdp,ready,mirror});
 if(air==="jump")await verifyByakuyaJump({p,wait,read,rows,cdp,ready});
 if(air==="grants")await verifyByakuyaAirRoutes({p,wait,read,ready,rows});
 if(spell==="direction-grants")await verifyByakuyaDirectionUGrants({p,wait,read,ready,rows});
 if(spell==="grants")await verifyByakuyaNeutralGrants({p,wait,read,ready,rows});
 if(dir==="grants")await verifyByakuyaDirectionGrants({p,wait,read,ready,rows});
 for(const near of hurt||air==="i"||air==="dash-hurt"||air==="dash"||air==="jump"||air==="grants"||dir==="grants"||spell==="grants"||spell==="direction-grants"||spell==="walk-j"?[]:mirror?[true]:[false,true]){
  await wait(ready,"ready");let w=await read(),inward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowLeft"?"ArrowRight":"ArrowLeft",gap=Math.abs(w.f.p2.x-w.f.p1.x);
  if(near){await p.keyboard.down(inward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=29&&z.f.p2.facing===(inward==="ArrowLeft"?-1:1),"near actual walk",4);await p.keyboard.up(inward);}
  else {await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowLeft"?-1:1),"remote reverse",4);await p.keyboard.up(away);}
  await wait(ready,"real stand");
  if(air==="landing"){await verifyByakuyaLandingJ({p,wait,read,ready,rows,touch,near,mirror});continue;}
  if(air){await verifyByakuyaAirInput({p,wait,read,ready,rows,cdp,near,mirror,air});continue;}
  if(spell==="down"||spell==="up"){await verifyByakuyaDirectionU({p,read,wait,ready,rows,cdp,near,mirror,spell});continue;}
  if(spell){await verifyByakuyaNeutralU({p,read,wait,ready,rows,cdp,near,mirror});continue;}
  if(dir){await verifyByakuyaDirection({p,read,wait,ready,rows,cdp,near,dir,mirror});continue;}
  const pre=(await read()).f,t=pre.tick,media0=await p.evaluate(()=>({draws:byakuyaObserved.actor,tints:byakuyaObserved.tint,sounds:byakuyaObserved.formats.length}));
  await p.keyboard.down("Numpad1");await wait(z=>[131,132].includes(z.f.p2.frame),"J1 true start",4);await p.keyboard.up("Numpad1");
  for(const [grant,start,tapInput] of [[137,148,false],[156,168,true]]){
   await wait(z=>z.f.p2.frame===grant,"source grant "+grant,4);
   if(tapInput)await touch(true);else await p.keyboard.down("Numpad1");
   await wait(z=>[start,start+1].includes(z.f.p2.frame),"actual direct "+start,4);
   if(tapInput)await touch(false);else await p.keyboard.up("Numpad1");
  }
  await wait(z=>z.f.p2.frame===178,"source J3 opens no fourth-J grant",4);
  await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.frame===187,"held J remains in original J3",4);await p.keyboard.up("Numpad1");
  await wait(ready,"source F189 and victim recover");const h=await rows(t),hit=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"),media=await p.evaluate(m=>({draws:byakuyaObserved.actor-m.draws,tints:byakuyaObserved.tint-m.tints,sounds:byakuyaObserved.formats.slice(m.sounds)}),media0);
  for(const [grant,start] of [[137,148],[156,168]]){
   const i=h.findIndex(z=>[start,start+1].includes(z.p2.frame));assert(i>0&&h[i-1].p2.frame>=grant&&h[i-1].p2.frame<=grant+1);}
  const starts=h.filter((r,i)=>r.p2.active==="candidate-j"&&(i===0||h[i-1].p2.active!=="candidate-j"));assert.equal(starts.length,1);
  const contacts=hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter,q.hurtVelocity]),effects=[...new Set(h.flatMap(z=>z.byakuyaChainFx?.effects?.map(e=>e.source)??[]))];
  if(near&&mirror)assert(hit.every(q=>q.hurtVelocity.x===({k1:3,k2:2,k3:7})[q.id]));
  console.log(JSON.stringify({near,mirror,contacts,effects,media,ends:h.filter(z=>[133,153,171,178,184].includes(z.p2.frame)&&z.worldRan).map(z=>[z.p2.frame,z.p1.x,z.p1.y,z.p2.x,z.p2.vecX])}));
  assert.equal(pre.p2.qi,300);assert.equal(pre.p2.energy,100);assert(media.draws>40);assert.equal(media.tints>0,near);assert(h.some(z=>z.p2.frame===184&&z.p2.actionState===40));assert(h.filter(z=>z.p2.active==="candidate-j").every(z=>z.p2.energy===pre.p2.energy&&z.p2.qi===pre.p2.qi&&z.p2.frame<189));
  for(const [len,hz,ch,count] of [[8064,44100,1,2],[12672,44100,1,1],[8261,22050,2,1],[7423,22050,1,near?2:0],[9024,22050,1,near?1:0]])assert.equal(media.sounds.filter(x=>x.join()===[len,hz,ch].join()).length,count,JSON.stringify({cue:[len,hz],sounds:media.sounds}));
  assert.deepEqual(hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter]),near?[["k1",133,1,970],["k2",153,1,940],["k3",171,6,890]]:[]);
  if(near){const stopped=h.filter(z=>z.contacts.some(q=>q.attacker==="p2")).map(z=>{let n=0;while(h.some(r=>r.tick===z.tick+n+1&&!r.worldRan))n++;return n;});console.log(JSON.stringify({nativeHitstop:stopped}));assert.deepEqual(stopped,[2,2,23]);assert(h.some(z=>z.p1.y<570)&&effects.includes(507));assert(h.some(z=>z.byakuyaChainFx?.cues?.includes(29)));assert.deepEqual(hit.at(-1).hurtVelocity,{x:mirror?7:-7,y:-13});}else assert(!effects.includes(507));

 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({byakuyaChain:!missing,retired:true}));
 }
 }
}finally{await b.close();}
