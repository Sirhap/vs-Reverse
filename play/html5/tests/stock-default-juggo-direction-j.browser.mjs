import {verifyJuggoHorizontalJ} from "./juggo-floor-input-evidence.mjs";
import {checkJuggoDownU} from "./juggo-down-u-evidence.mjs";
import {checkJuggoUpU} from "./juggo-up-u-evidence.mjs";
import {checkJuggoNeutralU} from "./juggo-neutral-u-evidence.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const downU=process.env.BVN_JUGGO_DOWN_U,up=process.env.BVN_JUGGO_UP_U,neutral=process.env.BVN_JUGGO_U,missing=process.env.BVN_JUGGO_DIRECTION_J_MISSING,parts=downU?{manifest:"stock-juggo-down-u/manifest.json",atlas:"stock-juggo-down-u/actor.png",envelope:"stock-juggo-down-u/sound-187.wav",kuwu:"stock-juggo-neutral-u/actor.png"}:up?{manifest:"stock-juggo-up-u/manifest.json",atlas:"stock-juggo-up-u/actor.png",sound:"stock-juggo-direction-j/sound-143.wav"}:neutral?{manifest:"stock-juggo-neutral-u/manifest.json",atlas:"stock-juggo-neutral-u/actor.png",cast:"stock-juggo-neutral-u/sound-172.wav",impact:"stock-juggo-neutral-u/sound-160.wav"}:{manifest:"stock-juggo-direction-j/manifest.json",atlas:"stock-juggo-direction-j/actor.png",voice:"stock-juggo-direction-j/sound-119.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.juggoObserved={sounds:[],formats:[],actor:0,up:0,down:0,neutral:0,tint:0,shadow:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"&&image.width===137&&image.height===1594)m.down++;if(this.canvas.id==="duel"&&image.width===158&&image.height===1767)m.up++;if(this.canvas.id==="duel"&&image.width===102&&image.height===775)m.neutral++;if(this.canvas.id==="duel"&&image.width===332&&image.height===2205){m.actor++;const t=this.getTransform();if(this.globalAlpha<1)m.tint++;}if(this.canvas.id==="duel"&&image.width===512&&image.height===512&&this.globalAlpha<1)m.shadow++;return orig.call(this,image,...args);};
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
 await tap(617,194);await wait(w=>w.s.seats[1].slot===17,"P2 original Juggo focus");
 if(!(await read()).s.seats[1].frame)await tap(617,194);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","juggo"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Juggo asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="juggo"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.juggoObserved);assert.equal(paints.actor,0);assert.equal(paints.neutral,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function touch(down,key="Numpad1"){if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(q?.width);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});}
 const mirror=process.env.BVN_JUGGO_DIRECTION_J_MIRROR==="1";
 const route=process.env.BVN_JUGGO_DIRECTION_J??"down",touchJ=route==="up"&&mirror,special=!["down","up"].includes(route);
 if(mirror){
  await wait(ready,"mirror birth");
  await p.keyboard.down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60&&w.f.p2.x>w.f.p1.x,"approach target by P1 real walk",4);
  await p.keyboard.down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","P1 real cross jump",4);await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");
  await wait(ready,"actual opposite-side landing");
  await p.keyboard.down("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","P1 face back",4);await p.keyboard.up("KeyA");await wait(ready,"mirrored stand");
  const now=(await read()).f;assert(now.p1.x>now.p2.x&&now.p1.facing===-1&&now.p1.y===now.p2.y);
 }
 if(process.env.BVN_JUGGO_FLOOR_INPUT)await verifyJuggoHorizontalJ({p,read,wait,ready,rows});
 else if(downU)await checkJuggoDownU({p,read,wait,ready,rows,touch,mirror,route:downU});
 else if(up)await checkJuggoUpU({p,read,wait,ready,rows,touch,mirror,route:up});
 else if(neutral)await checkJuggoNeutralU({p,read,wait,ready,rows,touch,mirror,route:neutral});
 else for(const near of mirror||special?[true]:[false,true]){
  await wait(ready,"ready");let w=await read(),inward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowLeft"?"ArrowRight":"ArrowLeft",gap=Math.abs(w.f.p2.x-w.f.p1.x);
  if(near){await p.keyboard.down(inward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=(route==="steel"?107:29)&&z.f.p2.facing===(inward==="ArrowLeft"?-1:1),"near actual walk",4);await p.keyboard.up(inward);}
  else {await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowLeft"?-1:1),"remote reverse",4);await p.keyboard.up(away);}
  await wait(ready,"real stand");
  const down=["down","grant-down","walk-down-denied","steel"].includes(route),direction=down?"ArrowDown":"ArrowUp",pre=(await read()).f,t=pre.tick;
  const media0=await p.evaluate(()=>({draws:juggoObserved.actor,shadow:juggoObserved.shadow,sounds:juggoObserved.formats.length}));
  if(route.startsWith("grant-")){
   await p.keyboard.down("Numpad1");await wait(z=>[120,121].includes(z.f.p2.frame),"ordinary J1",4);await p.keyboard.up("Numpad1");
   await wait(z=>z.f.p2.frame===126,"original J1 grant",4);
   if(route==="grant-down"){await p.keyboard.down("Numpad1");await wait(z=>[138,139].includes(z.f.p2.frame),"ordinary J2",4);await p.keyboard.up("Numpad1");await wait(z=>z.f.p2.frame===147,"original J2 grant",4);}
  }
  const walking=route.startsWith("walk-");if(walking){await p.keyboard.down(inward);await wait(z=>z.f.p2.pose==="walk"&&z.f.p2.frame<23,"actual walking source permission",4);}
  await p.keyboard.down(direction);if(touchJ)await touch(true);else await p.keyboard.down("Numpad1");
  if(route==="walk-down-denied"){await p.clock.runFor(110);}
  else await wait(z=>z.f.p2.active==="juggo-direction-j","actual source directional J",4);
  if(touchJ)await touch(false);else await p.keyboard.up("Numpad1");await p.keyboard.up(direction);if(walking)await p.keyboard.up(inward);
  if(route==="steel"){await wait(z=>z.f.p2.frame===196&&z.f.juggoDirectionJ?.steelBody,"actual source steel body",4);await p.keyboard.down("KeyJ");await wait(z=>z.f.p1.active==="attack","actual Ichigo J startup in source steel",4);await p.keyboard.up("KeyJ");}
  await wait(ready,"source direction J and target settle");
  const h=await rows(t),hit=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"),q=h.filter(z=>z.juggoDirectionJ),branch=q.find(z=>z.juggoDirectionJ.event==="target-branch");
  const media=await p.evaluate(m=>({draws:juggoObserved.actor-m.draws,shadow:juggoObserved.shadow-m.shadow,sounds:juggoObserved.formats.slice(m.sounds)}),media0);
  const effects=[...new Set(h.flatMap(z=>z.juggoChainFx?.effects?.map(e=>e.source)??[]))],stopped=h.filter(z=>z.contacts.some(q=>q.attacker==="p2")).map(z=>{let n=0;while(h.some(r=>r.tick===z.tick+n+1&&!r.worldRan))n++;return n;});
  const contacts=hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter,q.hurtVelocity]);
  console.log(JSON.stringify({route,near,mirror,face:pre.p2.facing,branch:branch&&[branch.p2.frame,branch.p2.x,branch.p1.x,branch.juggoDirectionJ.steelBody],contacts,effects,stopped,media,source:q.filter(z=>z.worldRan).map(z=>[z.p2.frame,z.p2.x,z.p2.y,z.p1.x,z.p1.y,z.juggoDirectionJ.steelBody,z.juggoDirectionJ.qiDelta,z.juggoDirectionJ.event])}));
  if(route==="walk-down-denied"){assert(q.length===0&&media.draws===0&&h.some(z=>z.p2.pose==="walk"));console.log(JSON.stringify({walking:route,denied:true}));continue;}
  if(route==="steel"){
   const row=h.find(z=>z.contacts.some(c=>c.attacker==="p1"&&c.target==="p2"&&c.kind==="steel"));
   assert(row&&row.juggoDirectionJ?.steelBody,JSON.stringify({steel:h.flatMap(z=>z.contacts),source:q.map(z=>[z.p2.frame,z.juggoDirectionJ.steelBody])}));
   const contact=row.contacts.find(c=>c.attacker==="p1"&&c.kind==="steel");assert.equal(contact.hpAfter,974);assert.equal(row.p2.energy,84);
   let hold=0;while(h.some(z=>z.tick===row.tick+hold+1&&!z.worldRan))hold++;assert.equal(hold,23);
   assert(h.some(z=>z.juggoDirectionJ?.vec2X>0&&z.juggoDirectionJ.vec2X<3));assert(h.some(z=>z.juggoChainFx?.effects?.some(e=>e.source===519)));assert(h.some(z=>z.juggoChainFx?.cues?.includes(31)));
   console.log(JSON.stringify({steel:contact,frame:row.p2.frame,energy:row.p2.energy,hold,residual:h.filter(z=>z.juggoDirectionJ?.vec2X>0&&z.worldRan).map(z=>[z.p2.frame,z.juggoDirectionJ.vec2X,z.p2.x]).slice(0,10)}));continue;
  }
  assert(q.length&&media.draws>10);
  assert(q.every(z=>z.p2.energy===pre.p2.energy&&z.p2.qi===pre.p2.qi));
  if(special){const from=route==="grant-up"?"砍1":route==="grant-down"?"砍2":"walk";assert.equal(q[0].juggoDirectionJ.from,from);assert([down?195:258,down?196:259].includes(q[0].p2.frame));assert.deepEqual(hit.map(h=>[h.id,h.hpAfter]),route==="grant-up"?[["k1",960],["kj2",940],["kj21",890]]:route==="grant-down"?[["k1",960],["k2",920],["kj1",820]]:[["kj2",980],["kj21",930]]);console.log(JSON.stringify({route,from,frame:q[0].p2.frame,branch:!!branch}));continue;}
  if(near){
   assert(branch&&branch.p2.frame===(down?221:277));const i=q.indexOf(branch);assert(i>0&&(down?[...Array.from({length:14},(_,i)=>195+i)]:[264,265,266,267]).includes(q[i-1].p2.frame));
   assert.deepEqual(hit.map(q=>[q.id,q.hitType,q.hpAfter]),down?[["kj1",3,900]]:[["kj2",11,980],["kj21",0,930]]);
   if(down){assert.equal(hit[0].hurtVelocity.x,10*pre.p2.facing);assert.deepEqual(stopped,[23]);assert(effects.includes(651));}
   else{assert.equal(Math.abs(hit[0].hurtVelocity.x),0);assert.equal(hit[1].hurtVelocity.x,-15*pre.p2.facing);assert.deepEqual(stopped,[23,0]);assert(effects.includes(397)&&effects.includes(543)&&effects.includes(261));assert(h.some(z=>z.p1.active==="zhao3-fly"));for(const len of [5344,11635,26262,15296])assert(media.sounds.some(x=>x.join()===[len,22050,1].join()));assert(h.filter(z=>z.juggoCatchHold!=null&&z.worldRan).every(z=>z.p1.frame===777));}
  }else{
   assert(!branch&&hit.length===0);assert(q.some(z=>z.p2.frame===(down?208:275)));
   if(down){assert(q.some(z=>z.juggoDirectionJ.steelBody)&&h.some(z=>z.juggoChainFx?.dustCues>0));assert(media.shadow>0);}
  }
  const sound=(n,rate)=>media.sounds.filter(x=>x.join()===[n,rate,1].join()).length;
  if(down){assert.equal(sound(8944,11025),near?1:0);if(!near)assert.equal(sound(8295,11025),1);}
  else{assert.equal(sound(8064,44100),1);assert.equal(sound(8096,11025),near?1:0);assert.equal(sound(4130,11025),near?1:0);}

 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({juggoDirectionJ:!missing,retired:true}));
 }
}finally{await b.close();}
