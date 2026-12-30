import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_CHAIN_MISSING,parts={manifest:"stock-yin-chain/manifest.json",atlas:"stock-yin-chain/actor.png",voice:"stock-yin-chain/sound-93.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.yinObserved={sounds:[],formats:[],actor:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"&&image.width===94&&image.height===1999)m.actor++;return orig.call(this,image,...args);};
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
 const directions={"down-j":[300,["ArrowDown","Numpad1"]],"up-j":[353,["ArrowUp","Numpad1"]],u:[402,["Numpad4"]],"down-u":[449,["ArrowDown","Numpad4"]],"up-u":[500,["ArrowUp","Numpad4"]]};
 async function held(keys,frame,label){for(const k of keys)await p.keyboard.down(k);await wait(z=>z.f.p2.frame===frame,label,4);for(const k of [...keys].reverse())await p.keyboard.up(k);}
 const walkMode=process.env.BVN_YIN_DERIVATION==="walk",altNear=process.env.BVN_YIN_DERIVATION==="alt-near";
 if(walkMode){
  for(const route of ["down-j","down-u","u","up-u","up-j"]){
   await wait(ready,"real walk start");const w=(await read()).f,away=w.p2.x>w.p1.x?"ArrowRight":"ArrowLeft",inward=away==="ArrowRight"?"ArrowLeft":"ArrowRight",axis=w.p2.x>800||w.p2.x<200?inward:away;
   const [start,keys]=directions[route],legal=!["down-j","down-u"].includes(route),t=w.tick;
   await p.keyboard.down(axis);await wait(z=>z.f.p2.pose==="walk","actual active walk",4);
   for(const k of keys)await p.keyboard.down(k);
   if(legal)await wait(z=>z.f.p2.frame===start,"actual walk grant "+route,4);else await p.clock.runFor(110);
   for(const k of [...keys].reverse())await p.keyboard.up(k);await p.keyboard.up(axis);
   await wait(ready,"walk route reset");
   const h=await rows(t),i=h.findIndex(r=>r.p2.active==="yin-ground"&&r.p2.frame===start);
   if(legal)assert(i>0&&h[i-1].p2.pose==="walk",JSON.stringify({route,prev:h[i-1]?.p2,next:h[i]?.p2}));
   else assert(i<0&&h.some(z=>z.p2.pose==="walk"&&z.p2.frame>=10&&z.p2.frame<23));
   console.log(JSON.stringify({route,legal,actual:legal?[h[i-1].p2.frame,h[i].p2.frame]:null,walking:true}));
  }
 }
 const scenarios=walkMode?[]:altNear?[[333,"down-u"]]:process.env.BVN_YIN_DERIVATION==="j"?[[214,"down-j"],[214,"up-j"],[245,"down-j"],[245,"up-j"]]:[[333,"down-u"],[421,"j1"],[516,"j1"]];
 for(const [grant,follow] of scenarios){
  await wait(ready,"ready");let w=await read();
  const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
  if(altNear){
   const inward=away==="ArrowRight"?"ArrowLeft":"ArrowRight";
   await p.keyboard.down(inward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=160&&z.f.p2.facing===(inward==="ArrowRight"?1:-1),"actual direct alt starting range",4);await p.keyboard.up(inward);
  }else{await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowLeft"?-1:1),"remote real reversal",4);await p.keyboard.up(away);}
  await wait(ready,"stand");
  const t=(await read()).f.tick;
  if(grant===333)await held(directions["down-j"][1],300,"enter native down J");
  else if(grant===421||grant===516){const [start,keys]=directions[grant===421?"u":"up-u"];await held(keys,start,"enter U");}
  else{
   await held(["Numpad1"],151,"enter J1");
   for(const [g,f] of [[156,180],[188,206],...(grant===245?[[214,232]]:[])]){await wait(z=>z.f.p2.frame===g,"chain prepare",4);await held(["Numpad1"],f,"chain source "+f);}
  }
  await wait(z=>z.f.p2.frame===grant,"native grant "+grant,4);
  const [start,keys]=follow==="j1"?[151,["Numpad1"]]:follow==="down-u"?[456,directions[follow][1]]:directions[follow];
  await held(keys,start,"real direct grant "+start);
  await wait(ready,"ready after grant");
  const h=await rows(t),first=h.findIndex(z=>z.p2.frame===grant),next=h.findIndex((z,n)=>n>first&&z.p2.frame===start);
  assert(next>0&&h[next-1].p2.frame>=grant&&h[next-1].p2.frame<=grant+1,JSON.stringify({grant,follow,nearFrames:h.slice(first,first+12).map(q=>q.p2.frame)}));
  if(start===456){assert(!h.slice(first,next+1).some(z=>z.p2.frame===449));assert.equal(h[next].yinClock.group,"down-u-alt");assert.equal(h[next].yinClock.qiDelta,0);}
  if(start===151)assert.equal(h[next].p2.active,"candidate-j");else assert.equal(h[next].p2.active,"yin-ground");
  const hit=h.flatMap(q=>q.contacts).filter(q=>q.attacker==="p2");
  if(altNear){assert.equal(hit.filter(q=>q.id==="zh2").length,1);assert(hit.some(q=>q.id==="zh2"&&q.sourceFrame===465&&q.hitVO.power===130));}
  console.log(JSON.stringify({grant,follow,altNear,actual:[h[next-1].p2.frame,h[next].p2.frame],source:h[next].yinClock?.group??h[next].p2.active,contacts:h.flatMap(z=>z.contacts).map(q=>[q.id,q.sourceFrame,q.hitVO.power]),direct:true}));
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({yinChain:!missing,retired:true}));
 }
}finally{await b.close();}
