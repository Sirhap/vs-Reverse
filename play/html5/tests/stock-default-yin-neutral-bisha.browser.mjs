import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const kind=process.env.BVN_YIN_BISHA_KIND??"neutral",upper=kind==="upper",superMove=kind==="super",missing=process.env.BVN_YIN_BISHA_MISSING,parts=superMove?{manifest:"stock-yin-super-bisha/manifest.json",atlas:"stock-yin-super-bisha/actor.png",face:"stock-yin-super-bisha/face.png",voice:"stock-yin-super-bisha/sound-393.wav",flash:"stock-rukia-super-effects/manifest.json"}:upper?{manifest:"stock-yin-upper-bisha/manifest.json",atlas:"stock-yin-upper-bisha/actor.png",voice:"stock-yin-upper-bisha/sound-293.wav"}:{manifest:"stock-yin-neutral-bisha/manifest.json",atlas:"stock-yin-neutral-bisha/actor.png",face:"stock-yin-neutral-bisha/face.png",voice:"stock-yin-neutral-bisha/sound-230.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(({upper,superMove})=>{
  const m=window.yinObserved={sounds:[],formats:[],actor:0,screen:0,face:0,flash:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(superMove?image.width===306&&image.height===5569:upper?image.width===252&&image.height===8813:image.width===517&&image.height===3183){m.actor++;if(this.globalCompositeOperation==="screen")m.screen++;}if(image.width===169&&image.height===120)m.face++;if(image.width===941&&image.height===1166&&this.globalCompositeOperation==="lighter")m.flash++;}return orig.call(this,image,...args);};
 },{upper,superMove});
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
 await tap(180,198);await wait(w=>w.s.seats[1].slot===12,"P2 original Yin focus");
 if(!(await read()).s.seats[1].frame)await tap(180,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","yin"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Yin asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="yin"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.yinObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function touch(down){if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(q?.width);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});}
 const press=async(keys,pred,touch=false)=>{
  if(touch){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));assert(boxes.every(x=>x?.width));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:boxes.map((z,id)=>({id,x:z.x+z.width/2,y:z.y+z.height/2}))});try{return await wait(pred,keys.join("+"),4);}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}}
  for(const k of keys)await p.keyboard.down(k);try{return await wait(pred,keys.join("+"),4);}finally{for(const k of [...keys].reverse())await p.keyboard.up(k);}
 };
 const scenario=process.env.BVN_YIN_I_GRANT,low=process.env.BVN_YIN_I_LOW,interrupt=process.env.BVN_YIN_I_INTERRUPT,roof=process.env.BVN_YIN_BISHA_ROOF,mirror=process.env.BVN_YIN_BISHA_MIRROR;
 if(scenario){assert(["chain","direction","walk","denied-direction","denied-walk"].includes(scenario));}
 if(roof){
  await press(["ArrowLeft"],z=>z.f.p2.x<465);await wait(ready,"centered");
  await press(["KeyA"],z=>z.f.p1.x<235);await wait(ready,"under roof");
  await press(["KeyK"],z=>z.f.p1.pose==="jump"&&z.f.p1.y<525);await wait(z=>ready(z)&&Math.abs(z.f.p1.y-493.2)<.01,"actual roof landing");
 }else if(mirror){
  await press(["KeyD"],z=>z.f.p2.x-z.f.p1.x<60&&z.f.p2.x>z.f.p1.x);
  await p.keyboard.down("KeyD");await press(["KeyK"],z=>z.f.p1.x>z.f.p2.x+45&&z.f.p1.pose==="jump");await p.keyboard.up("KeyD");await wait(ready,"mirrored landing");
  await press(["KeyA"],z=>z.f.p1.facing===-1&&z.f.p1.pose==="walk");await wait(ready,"mirrored stand");
 }
 for(const near of interrupt||low?[]:roof||mirror?[true]:scenario?[false]:[false,true]){
  const before=(await wait(ready,"ready")).f,away=before.p2.x>before.p1.x?"ArrowRight":"ArrowLeft",inward=away==="ArrowRight"?"ArrowLeft":"ArrowRight";
  if(near)await press([inward],z=>Math.abs(z.f.p2.x-z.f.p1.x)<=(upper?30:180)&&z.f.p2.facing===(inward==="ArrowRight"?1:-1));
  else await press([away],z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowRight"?1:-1));
  await wait(ready,"actual stand");
  const t=(await read()).f.tick,pcm0=await p.evaluate(()=>({draws:yinObserved.actor,screen:yinObserved.screen,face:yinObserved.face,flash:yinObserved.flash,sounds:yinObserved.formats.length}));
  let grant=null;
  if(scenario==="chain"){
   await press(["Numpad1"],z=>[151,152].includes(z.f.p2.frame));for(const [g,f] of [[156,180],[188,206],[214,232]]){
    await wait(z=>z.f.p2.frame===g,"source grant "+g,4);await press(["Numpad1"],z=>[f,f+1].includes(z.f.p2.frame));}
   await wait(z=>z.f.p2.frame===245,"native J4 Bisha permission",4);grant=245;
  }else if(scenario==="direction"||scenario==="denied-direction"){
   await press(["ArrowDown","Numpad1"],z=>z.f.yinClock?.frame===300);await wait(z=>z.f.yinClock?.frame===333,"native downJ Bisha permission",4);grant=333;
   if(scenario==="denied-direction"){
    const arrow=superMove?"ArrowDown":"ArrowUp";await p.keyboard.down(arrow);await p.keyboard.down("Numpad5");await p.clock.runFor(55);await p.keyboard.up("Numpad5");await p.keyboard.up(arrow);await wait(ready,"denied source recovery");
    const tr=await rows(t),i=tr.findIndex(z=>z.yinClock?.frame===333);assert(i>=0&&tr.slice(i).some(z=>z.p2.super&&(superMove?z.p2.down:z.p2.up))&&tr.every(z=>!z.yinBishaClock));console.log(JSON.stringify({denied:superMove?"down-j to SI":"down-j to WI",grant:333,real:true}));continue;
   }
  }else if(scenario==="walk"||scenario==="denied-walk"){
   await p.keyboard.down(away);await wait(z=>z.f.p2.pose==="walk","actual Bisha walk",4);grant=(await read()).f.p2.frame;
   if(scenario==="denied-walk"){
    const before=(await read()).f;await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await wait(z=>z.f.tick>before.tick,"one native walk poll",4);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");await p.keyboard.up(away);
    const tr=await rows(before.tick);const actual=tr.find(z=>z.p2.super&&z.p2.down);assert(actual&&!actual.yinBishaClock&&actual.p2.qi===before.p2.qi);console.log(JSON.stringify({denied:"walk to SI",grant,before:before.p2.pose,actual:actual.p2.pose,qi:actual.p2.qi}));await wait(ready,"after walk denial");continue;
   }
  }
  await press(superMove?["ArrowDown","Numpad5"]:upper?["ArrowUp","Numpad5"]:["Numpad5"],z=>z.f.yinBishaClock?.frame===(superMove?786:upper?671:596),near);
  if(scenario==="walk")await p.keyboard.up(away);
  await wait(ready,"source I and target recover");
  const h=await rows(t),q=h.flatMap(z=>z.contacts).filter(k=>k.attacker==="p2"),media=await p.evaluate(m=>({draws:yinObserved.actor-m.draws,screen:yinObserved.screen-m.screen,face:yinObserved.face-m.face,flash:yinObserved.flash-m.flash,sounds:yinObserved.formats.slice(m.sounds)}),pcm0);
  const frames=[...new Set(h.filter(z=>z.yinBishaClock).map(z=>z.yinBishaClock.frame))],first=h.findIndex(z=>z.yinBishaClock?.frame===(superMove?786:upper?671:596));
  assert.deepEqual(frames,Array.from({length:superMove?130:upper?92:66},(_,i)=>(superMove?786:upper?671:596)+i));assert(first>=0);
  if(scenario)assert(first>0&&(scenario==="walk"?h[first-1].p2.pose==="walk":h[first-1].p2.frame===grant),JSON.stringify({scenario,grant,prev:h[first-1]?.p2}));
  assert(first>0&&h[first].p2.qi===h[first-1].p2.qi-(superMove?300:100)&&h[first].yinBishaClock.qi===h[first].p2.qi,JSON.stringify({before:h[first-1]?.p2.qi,after:h[first].p2.qi,clock:h[first].yinBishaClock.qi}));
  let paid=h[first].p2.qi;for(const z of h.slice(first+1)){const restore=z.restore?.patches?.find(p=>p.seat==="p2"&&p.key==="qi"&&p.reason==="training-restore");if(restore){assert.equal(restore.before,paid);paid=restore.after;}assert.equal(z.p2.qi,paid,"Bisha contacts must not refill attacker qi");}
  const absent=[...new Set(h.filter(z=>z.yinBishaClock&&!z.yinBishaClock.bodyWarm).map(z=>z.yinBishaClock.frame))];assert.deepEqual(absent,Array.from({length:superMove?37:upper?25:24},(_,i)=>(superMove?786:upper?671:599)+i));
  const held=h.filter(z=>z.yinBishaClock?.casterOnly);assert(held.length>30&&held.filter(z=>!z.worldRan).length>=held.length-1);
  assert(held.some(z=>z.yinBishaMedia?.cut===2)&&held.every(z=>z.yinBishaMedia?.cut!=null));
  if(superMove){for(const f of [823,885])assert(h.some(z=>z.yinBishaClock?.frame===f&&z.yinBishaMedia.shine>=.3));assert(held.every(z=>z.yinBishaMedia.zoom===3.5),JSON.stringify(held.map(z=>[z.yinBishaClock.frame,z.yinBishaMedia.zoom])));const i=h.indexOf(held[0]);assert(Math.abs(held[0].yinBishaMedia.cutY-(100+100/h[i-1].yinBishaMedia.zoom))<1e-8);assert(h.at(-1).yinBishaMedia.zoom<=2.5);}else if(!upper)assert(h.some(z=>z.yinBishaClock?.frame===626&&z.yinBishaMedia.shine>=.3));
  const effects=[...new Set(h.flatMap(z=>z.yinGround.effects.map(x=>x.source)))],contacts=q.map(z=>[z.id,z.sourceFrame,z.hitType,z.hpAfter,z.hurtVelocity]);
  assert(media.draws>100&&media.face>20&&(superMove?media.flash>0:upper?true:media.screen>=16));
  for(const cue of superMove?[[29952,22050,1],[15859,22050,1],[12832,22050,1],[71805,22050,1]]:upper?[[13248,11025,1],[12832,22050,1],[23040,22050,1]]:[[13248,11025,1],[13976,22050,1],[32982,22050,1]])assert.equal(media.sounds.filter(n=>n.join()===cue.join()).length,1,JSON.stringify({cue,media}));
  console.log(JSON.stringify({near,scenario,grant,roof:!!roof,mirror:!!mirror,heights:[held[0].p1.y,held[0].p2.y],contacts,effects,held:held.length,camera:superMove?[held[0].yinBishaMedia.zoom,held.at(-1).yinBishaMedia.zoom,h.at(-1).yinBishaMedia.zoom,held[0].yinBishaMedia.cutY]:null,sourceBodyAbsent:absent,media,cues:h.filter(z=>z.yinBishaClock?.soundFrame!=null).map(z=>z.yinBishaClock.soundFrame)}));
  if(near){if(superMove){
    if(roof){assert(Math.abs(held[0].p1.y-493.2)<.01&&held[0].p2.y===570);assert.deepEqual(q,[]);}
    else {assert.deepEqual(q.map(z=>[z.id,z.sourceFrame,z.hitType,z.hpAfter,z.hurtVelocity.x,z.hurtVelocity.y]),[...Array.from({length:15},(_,i)=>["cbs1",823+4*i,4,980-20*i,mirror?5:-5,0]),["cbs",885,5,400,mirror?20:-20,0]]);assert.equal(q.at(-1).hitVO.isBreakDef,true);assert.equal(media.sounds.filter(n=>n.join()==="16128,22050,1").length,15);assert(effects.includes(690)&&effects.includes(679)&&h.some(z=>z.p1.active==="zhao3-fly"));}
   }else if(upper){
    assert(effects.includes(519)&&h.some(z=>z.p1.active==="zhao3-fly"));assert.equal(media.sounds.filter(n=>n.join()==="7423,22050,1").length,q.length);
    if(roof)assert(Math.abs(held[0].p1.y-493.2)<.01&&held[0].p2.y===570);
    assert.deepEqual(q.map(z=>[z.id,z.sourceFrame,z.hitType,z.hpAfter,z.hurtVelocity.y]),[...Array.from({length:10},(_,i)=>["sbs",698+4*i,1,970-30*i,i?-4:-7]),["sbs1",738,1,650,-11]]);assert.equal(q.at(-1).hurtVelocity.x,mirror?8:-8);
   }else{assert.deepEqual(q.map(z=>[z.id,z.sourceFrame,z.hitType,z.hpAfter]),[["bs",627,5,700]]);assert(effects.includes(679)&&h.some(z=>z.p1.active==="zhao3-fly"));}}
  else assert.deepEqual(q,[]);
 }
 if(interrupt||low){
  const idle=z=>z.f.p1.pose==="idle"&&z.f.p2.pose==="idle"&&!z.f.freeze;
  let w=await wait(ready,"initial interrupt ready");for(let i=0;i<(low&&!superMove?3:1);i++){w=await wait(idle,"interrupt idle");const dir=w.f.p1.x<w.f.p2.x?"d":"a";
  await press([dir],z=>z.f.p1.facing===(dir==="d"?1:-1)&&Math.abs(z.f.p2.x-z.f.p1.x)<=29);w=await wait(idle,"actual melee");
  const t=w.f.tick,qi=w.f.p2.qi,hp=w.f.p2.hp;await press(["j"],z=>z.f.p1.active==="attack"&&z.f.p1.frame===130);
  const middle=(await read()).f.world;await wait(z=>z.f.p1.frame===130&&z.f.world===middle+1,"actual between callbacks",4);
  await press(["Numpad5"],z=>z.f.p2.active==="candidate-hurt");await wait(idle,"interrupt recovery");
  const h=await rows(t),hits=h.flatMap(z=>z.contacts).filter(z=>z.attacker==="p1"),hurt=h.find(z=>z.p2.active==="candidate-hurt");
  assert.deepEqual(hits.map(z=>[z.id,z.sourceFrame,z.hpAfter]),[["k1",131,hp-40]]);assert(Math.abs(hurt.p2.qi-(qi-100+3.2))<1e-7);assert(h.every(z=>!z.yinBishaMedia?.cut));
  console.log(JSON.stringify({interrupt:true,frame:131,damage:40,before:qi,after:hurt.p2.qi,cut:false}));}
 }
 if(low){
  const before=(await read()).f;assert(before.p2.qi<(superMove?300:100));
  if(upper||superMove)await p.keyboard.down(superMove?"ArrowDown":"ArrowUp");await p.keyboard.down("Numpad5");await p.clock.runFor(55);await p.keyboard.up("Numpad5");if(upper||superMove)await p.keyboard.up(superMove?"ArrowDown":"ArrowUp");await p.clock.runFor(18);
  const refused=await rows(before.tick);const held=refused.filter(z=>z.p2.super&&(superMove?z.p2.down:!upper||z.p2.up));assert(held.length>0&&held.every(z=>!z.yinBishaClock&&z.p2.qi===before.p2.qi&&z.p1.hp===before.p1.hp&&!z.contacts.length));
  console.log(JSON.stringify({lowQi:before.p2.qi,refused:true,realInput:true}));
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({yinChain:!missing,retired:true}));
 }
}finally{await b.close();}
