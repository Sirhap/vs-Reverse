import {practiceBurst} from "./toushirou-burst-practice.mjs";
import {practiceGroundDash} from "./toushirou-ground-dash-practice.mjs";
import {practiceOpponentGuard} from "./toushirou-opponent-guard-practice.mjs";
import {practiceGuard} from "./toushirou-guard-practice.mjs";
import {practiceWankai} from "./toushirou-wankai-practice.mjs";
import {practiceSuperBisha} from "./toushirou-super-bisha-practice.mjs";
import {practiceBisha} from "./toushirou-neutral-bisha-practice.mjs";
import {practiceAirHurt} from "./toushirou-air-hurt-practice.mjs";
import {practiceAirDash} from "./toushirou-air-dash-practice.mjs";
import {practiceMotion} from "./toushirou-motion-practice.mjs";
import {practiceAir} from "./toushirou-air-practice.mjs";
import {practiceWalkGrants,practiceCaptureBoundary} from "./toushirou-walk-grants-practice.mjs";
import {practiceUpU} from "./toushirou-up-u-practice.mjs";
import {practiceDownU} from "./toushirou-down-u-practice.mjs";
import {practiceNeutralU,practiceNeutralUSteel} from "./toushirou-neutral-u-practice.mjs";
import {practiceDirection} from "./toushirou-direction-practice.mjs";
const route=process.env.BVN_TOUSHIROU_DIRECTION;
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_TOUSHIROU_CHAIN_MISSING,parts={burst:"stock-energy-burst/snd_baoqi.wav",groundDash:"stock-toushirou-dash/actor.png",wankai:"stock-toushirou-wankai/sound-610.wav",wanjie:"stock-toushirou-wanjie-j1/actor.png",opponentGuard:"stock-ichigo-guard/ichigo.png",guardFx:"zhao3-contact-fx/guard-603.png",superBisha:"stock-toushirou-super-bisha/sound-367.wav",superFace:"stock-toushirou-super-bisha/bisha-face.png",upperBisha:"stock-toushirou-upper-bisha/sound-367.wav",upperFace:"stock-toushirou-upper-bisha/bisha-face.png",bisha:"stock-toushirou-neutral-bisha/sound-318.wav",face:"stock-toushirou-neutral-bisha/bisha-face.png",throws:"stock-toushirou-throws/actor.png",catch:"stock-catch-hit/manifest.json",airDash:"stock-air-dash-fx/air.png",air:"stock-toushirou-air/sound-62.wav",upU:"stock-toushirou-up-u/sound-276.wav",downU:"stock-toushirou-down-u/sound-62.wav",neutralU:"stock-toushirou-u/sound-199.wav",direction:"stock-toushirou-direction/sound-191.wav",ice:"stock-rukia-ice/ice-48.png",manifest:"stock-toushirou-j23/manifest.json",atlas:"stock-toushirou-j23/actor.png",voice:"stock-toushirou-j23/sound-59.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;const blockMissing=()=>c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 if(missing&&!["airDash","burst"].includes(missing))await blockMissing();
 await c.addInitScript(()=>{
  const m=window.toushirouObserved={sounds:[],formats:[],wankai:0,wanjie:0,wanjieJ:0,throws:0,catch:0,bisha:0,upperBisha:0,superBisha:0,superAttacker:0,guardFx:0,opponentGuard:0,pillars:0,face:0,strip:0,actor:0,heavy:0,direction:0,ice:0,loop:0,magic:0,neutralU:0,shadowU:0,lightMagic:0,downU:0,upU:0,shadowUpU:0,airActor:0,airShot:0,airHitShot:0,slash:0,jumpGround:0,jumpAir:0,jumpLand:0,dashActor:0,dashGround:0,dashShadow:0,dashAir:0,hurtActor:0,iceTint:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===362&&image.height===1658)m.wankai++;if(image.width===382&&image.height===3858)m.wanjie++;if(image.width===164&&image.height===369)m.wanjieJ++;if(image.width===162&&image.height===1135)m.guardFx++;if(image.width===64&&image.height===119)m.opponentGuard++;if(image.width===362&&image.height===11744){m.superBisha++;if(args[2]===166&&args[3]===264)m.superAttacker++;}if(image.width===162&&image.height===2556){m.upperBisha++;if(args[1]===2399)m.pillars++;}if(image.width===602&&image.height===2221)m.bisha++;if(image.width===169&&image.height===120)m.face++;if(image.width===800&&image.height===669)m.strip++;if(image.width===144&&image.height===908)m.throws++;if(image.width===134&&image.height===630)m.catch++;if(image.width===54&&image.height===99){if(this.globalAlpha<1)m.dashShadow++;else m.dashActor++;}if(image.width===137&&image.height===3060)m.hurtActor++;if(image.width===69&&image.height===1028)m.dashAir++;if(image.width===110&&image.height===538)m.dashGround++;if(image.width===342&&image.height===22)m.jumpGround++;if(image.width===111&&image.height===101)m.jumpAir++;if(image.width===333&&image.height===17)m.jumpLand++;if(image.width===116&&image.height===605)m.slash++;if(image.width===162&&image.height===4094){if(args[1]>=1711&&args[1]<=3831){m.airShot++;if(args[1]>=2121)m.airHitShot++;}else m.airActor++;}if(image.width===152&&image.height===1964){if(this.globalAlpha<1)m.shadowUpU++;else m.upU++;}if(image.width===221&&image.height===4557)m.downU++;if(image instanceof OffscreenCanvas&&image.width===77&&image.height===269)m.iceTint++;if(image.width===178&&image.height===841){if(this.globalAlpha<1)m.shadowU++;else m.neutralU++;}if(image.width===59&&image.height===185)m.lightMagic++;if(image.width===756&&image.height===756)m.magic++;if(image.width===199&&image.height===3242)m.direction++;if(image.width===197&&image.height===862)m.ice++;if(image.width===133&&image.height===1279)m.loop++;if(image.width===112&&image.height===884)m.actor++;if(image.width===283&&image.height===2547)m.heavy++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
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
 await tap(40,271);await wait(w=>w.s.seats[1].slot===20,"P2 original Toushirou focus");
 if(!(await read()).s.seats[1].frame)await tap(40,271);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","toushirou"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 // #365 is also loaded by the shared training prelude. Drop the subsequent
 // P2-signed owner request specifically, not the already verified prelude.
 if(["airDash","burst"].includes(missing))await blockMissing();
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Toushirou asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="toushirou"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.toushirouObserved);assert.equal(paints.actor,0);assert.equal(paints.bisha,0);assert.equal(paints.upperBisha,0);assert.equal(paints.superBisha,0);assert.equal(paints.direction,0);assert.equal(paints.neutralU,0);assert.equal(paints.downU,0);assert.equal(paints.upU,0);assert.equal(paints.airActor,0);assert.equal(paints.airShot,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function touch(down){if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(q?.width);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});}
 const mirror=process.env.BVN_TOUSHIROU_MIRROR==="1";
 if(mirror){
  await wait(ready,"mirror birth");
  await p.keyboard.down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60&&w.f.p2.x>w.f.p1.x,"approach target by P1 real walk",4);
  await p.keyboard.down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","P1 real cross jump",4);await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");
  await wait(ready,"actual opposite-side landing");
  await p.keyboard.down("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","P1 face back",4);await p.keyboard.up("KeyA");await wait(ready,"mirrored stand");
  const now=(await read()).f;assert(now.p1.x>now.p2.x&&now.p1.facing===-1&&now.p1.y===now.p2.y);
 }
 for(const near of ["bisha-low","bisha-walk","bisha-up-low","bisha-up-walk","bisha-super-far","bisha-super-grant","guard-j","guard-u","guard-roof","guard-floor"].includes(route)?[false]:route?.startsWith("wankai")||mirror||route==="burst"||route==="ground-dash"||["guard-block","guard-rear","guard-super","guard-break","opponent-block","opponent-rear","opponent-super"].includes(route)||route==="bisha-super-direct"||route==="bisha-super-low"||route==="bisha-up-direct"||route==="neutral-u-steel"||route==="air-air-j"||["motion-hurt-move","motion-hurt-air-u","motion-hurt-landing"].includes(route)?[true]:(route==="up-u-walk"||route==="walk-grants"||route==="capture-boundary"||route==="air-cancel"||route==="air-air-u"||route?.startsWith("air-projectiles")||route?.startsWith("motion-")||route?.startsWith("ground-dash"))?[false]:[false,true]){
  await wait(ready,"ready");let w=await read(),inward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowLeft"?"ArrowRight":"ArrowLeft",gap=Math.abs(w.f.p2.x-w.f.p1.x);
  if(route==="bisha-low"||route==="bisha-up-low"){await practiceBisha({p,rows,wait,read,route});continue;}
  if(route?.startsWith("throw")){await practiceCaptureBoundary({p,rows,read,wait,cdp,near,mirror,second:route==="throw2"});continue;}
  if(near){await p.keyboard.down(inward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=29&&z.f.p2.facing===(inward==="ArrowLeft"?-1:1),"near actual walk",4);await p.keyboard.up(inward);}
  else {await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowLeft"?-1:1),"remote reverse",4);await p.keyboard.up(away);}
  await wait(ready,"real stand");
  if(route==="burst"){await practiceBurst({p,read,wait,rows,mirror,cdp});continue;}
  if(route?.startsWith("ground-dash")){await practiceGroundDash({p,cdp,read,wait,rows,route,mirror,inward,away});continue;}
  if(route?.startsWith("opponent-")){await practiceOpponentGuard({p,rows,wait,read,route});continue;}
  if(route?.startsWith("guard-")){await practiceGuard({p,rows,wait,read,route,near,mirror});continue;}
  if(route?.startsWith("wankai")){await practiceWankai({p,rows,read,wait,cdp,route,mirror,inward,away});continue;}
  if(route?.startsWith("bisha-super")){await practiceSuperBisha({p,rows,wait,read,cdp,route,near,mirror,away});continue;}
  if(route?.startsWith("bisha")){await practiceBisha({p,rows,wait,read,cdp,route,near,mirror,away});continue;}
  if(route?.startsWith("motion-hurt-")){await practiceAirHurt({p,rows,read,wait,route});continue;}
  if(route==="motion-air-dash"){await practiceAirDash({p,cdp,rows,read,wait});continue;}
  if(route?.startsWith("motion-")){await practiceMotion({p,rows,wait,read,route});continue;}
  if(route?.startsWith("air-")){await practiceAir({p,rows,wait,read,route,near,mirror});continue;}
  if(route==="capture-boundary"){await practiceCaptureBoundary({p,rows,read,wait,near:true});continue;}
  if(route==="walk-grants"){await practiceWalkGrants({p,rows,wait,read});continue;}
  if(route==="up-u"||route==="up-u-walk"){await practiceUpU({p,rows,wait,read,mirror,near,walk:route==="up-u-walk"});continue;}
  if(route==="down-u"){await practiceDownU({p,rows,wait,read,mirror,near});continue;}
  if(route==="neutral-u-steel"){await practiceNeutralUSteel({p,rows,wait,read});continue;}
  if(route==="neutral-u"){await practiceNeutralU({p,rows,wait,read,mirror,near});continue;}
  if(route){await practiceDirection({p,rows,touch,wait,read,mirror,near,route});continue;}
  const t=(await read()).f.tick,media0=await p.evaluate(()=>({draws:toushirouObserved.actor,heavy:toushirouObserved.heavy,sounds:toushirouObserved.formats.length}));
  await p.keyboard.down("Numpad1");await wait(z=>[151,152].includes(z.f.p2.frame),"J1 true start",4);await p.keyboard.up("Numpad1");
  for(const [grant,start,tapInput] of [[156,168,false],[176,193,true]]){
   await wait(z=>z.f.p2.frame===grant,"source grant "+grant,4);
   if(tapInput)await touch(true);else await p.keyboard.down("Numpad1");
   await wait(z=>[start,start+1].includes(z.f.p2.frame),"actual direct "+start,4);
   if(tapInput)await touch(false);else await p.keyboard.up("Numpad1");
  }
  await wait(z=>z.f.p2.frame===201,"J3 late original grant",4);
  await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.frame===202,"J4 absent; real sampled J denied",4);await p.keyboard.up("Numpad1");
  await wait(ready,"source F213 and victim recover");const h=await rows(t),hit=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"),media=await p.evaluate(m=>({draws:toushirouObserved.actor-m.draws,heavy:toushirouObserved.heavy-m.heavy,sounds:toushirouObserved.formats.slice(m.sounds)}),media0);
  for(const [grant,start] of [[156,168],[176,193]]){
   const i=h.findIndex(z=>[start,start+1].includes(z.p2.frame));assert(i>0&&h[i-1].p2.frame>=grant&&h[i-1].p2.frame<=grant+1);}
  const starts=h.filter((r,i)=>r.p2.active==="candidate-j"&&(i===0||h[i-1].p2.active!=="candidate-j"));assert.equal(starts.length,1);
  const contacts=hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter,q.hurtVelocity]),effects=[...new Set(h.flatMap(z=>z.toushirouHeavy.effects.map(e=>e.source)))];
  if(mirror)assert(hit.every(q=>q.hurtVelocity.x===({k1:2,k2:3,k3:5})[q.id]));
  console.log(JSON.stringify({near,mirror,contacts,effects,media,ends:h.filter(z=>[151,172,194,195,196,201,208].includes(z.p2.frame)&&z.worldRan).map(z=>[z.p2.frame,z.p1.x,z.p1.y,z.p2.x,z.p2.vecX])}));
  assert(media.draws>40);assert(h.every(q=>q.p1.qi===300&&q.p2.qi===300));
  for(const [len,hz,ch,count] of [[8064,44100,1,2],[19010,22050,2,1],[4130,11025,2,1]])assert.equal(media.sounds.filter(x=>x.join()===[len,hz,ch].join()).length,count,JSON.stringify({cue:[len,hz],sounds:media.sounds}));
  assert.deepEqual(hit.map(q=>[q.id,q.hitType,q.hpAfter]),near?[["k1",1,970],["k2",1,930],["k3",6,860]]:[]);
  assert(h.some(z=>z.p2.frame===202)&&!h.some(z=>z.p2.frame>=214&&z.p2.active==="candidate-j"));
  if(near){
   assert(hit.every(q=>q.hitRect.width>0&&q.hitRect.height>0));assert.equal(hit.at(-1).hurtVelocity.y,-11);
   assert(h.some(z=>z.p1.active==="hurt"&&z.p1.y<570)&&effects.includes(507)&&media.heavy>0);assert.equal(media.sounds.filter(x=>x[0]===9024).length,1);
   assert.equal(media.sounds.filter(x=>x[0]===7423).length,2);
  }else{assert(!effects.length&&media.heavy===0);assert(!media.sounds.some(x=>[9024,7423].includes(x[0])));}
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({toushirouChain:!missing,route,retired:true}));
 }
}finally{await b.close();}
