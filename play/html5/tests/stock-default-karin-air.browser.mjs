import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const missing=process.env.BVN_KARIN_AIR_MISSING;let blocked=0;
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 if(missing)await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinAirObserved={pcm:[],actor:0,projectile:0,motion:0},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.pcm.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);return start.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"){if(image.width===69&&image.height===723){if(a[1]>=625)m.projectile++;else m.actor++;}if(image.width===70&&image.height===1588)m.motion++;}return draw.call(this,image,...a);};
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
 await tap(690,198);await wait(w=>w.s.seats[1].slot===18,"P2 Karin focus");
 if(!(await read()).s.seats[1].frame)await tap(690,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","karin"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  w=await wait(w=>w.s?.loading?.phase==="failed","missing signed air pack");assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="karin"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal(await p.evaluate(()=>karinAirObserved.actor),0);console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle",trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const ready=()=>wait(idle,"idle");
 const state=w=>({tick:w.tick,p1:[w.p1.x,w.p1.y,w.p1.frame,w.p1.hp],p2:[w.p2.x,w.p2.y,w.p2.frame,w.p2.facing,w.p2.active,w.p2.vecX,w.p2.vecY],air:w.karinAir&&[w.karinAir.frame,w.karinAir.skillGrant,w.karinAir.phase],shot:w.karinAirShots?.map(q=>[q.x,q.y,q.frame,q.hitsLeft,q.floorShake])});
 const group=process.env.BVN_KARIN_AIR_GROUP??"j",isU=group.startsWith("u"),isJ=group.startsWith("j");
 let r=(await ready()).f;const observed=()=>p.evaluate(()=>window.karinAirObserved);const baseline=await observed();console.log(JSON.stringify({start:state(r)}));
 const wanted=isJ?37:group==="u-whiff"?260:140;
 const toward=r.p2.x<r.p1.x?"ArrowRight":"ArrowLeft",away=toward==="ArrowRight"?"ArrowLeft":"ArrowRight";
 if(Math.abs(r.p2.x-r.p1.x)>wanted){await p.keyboard.down(toward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=wanted,"approach",4);await p.keyboard.up(toward);}
 else if(Math.abs(r.p2.x-r.p1.x)<wanted-8){await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>=wanted,"separate",4);await p.keyboard.up(away);await p.keyboard.down(toward);await p.clock.runFor(18);await p.keyboard.up(toward);}
 r=(await ready()).f;console.log(JSON.stringify({approach:state(r)}));
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame>=54,"launch",4);await p.keyboard.up("Numpad2");
 r=(await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame>=59&&w.f.p2.frame<69&&w.f.p2.vecY>=0&&w.f.p2.y>=(group==="j"?550:group==="j-whiff"?510:isU?480:440)&&w.f.p2.y<570,"fall",4)).f;console.log(JSON.stringify({source:state(r)}));
 if(group==="cancel"){
  const begin=r.tick;await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.super&&w.f.p2.pose==="jump", "native midair I sampled",4);await p.keyboard.up("Numpad5");
  assert((await trace()).filter(q=>q.tick>=begin).every(q=>!q.karinNeutralClock&&!q.karinUpperClock&&!q.karinSuperClock&&q.p2.qi===300));
 }
 const tick=(await read()).f.tick,key=isU?"Numpad4":"Numpad1";
 await p.keyboard.down(key);r=(await wait(w=>w.f.karinAir?.phase===(isU?"air-u":"air-j"),"air entry",4)).f;await p.keyboard.up(key);console.log(JSON.stringify({entry:state(r)}));
 if(group==="cancel"){
  r=(await wait(w=>w.f.karinAir?.frame>=96&&w.f.karinAir.frame<100,"pre-grant J",4)).f;
  await p.keyboard.down("Numpad4");await p.clock.runFor(24);await p.keyboard.up("Numpad4");const denied=(await read()).f;assert(denied.tick>r.tick&&denied.karinAir?.phase==="air-j");
  r=(await wait(w=>w.f.karinAir?.skillGrant&&w.f.karinAir.frame>=108,"J grant",4)).f;console.log(JSON.stringify({grant:state(r)}));await p.keyboard.down("Numpad4");r=(await wait(w=>w.f.karinAir?.phase==="air-u","ju",4)).f;await p.keyboard.up("Numpad4");console.log(JSON.stringify({cancel:state(r)}));
 }
 r=(await ready()).f;await wait(w=>idle(w)&&!w.f.karinAirShots?.length,"settled");const rows=(await trace()).filter(q=>q.tick>=tick),media=await observed(),contacts=rows.flatMap(q=>q.contacts??[]).filter(h=>h.attacker==="p2"),jHits=contacts.filter(h=>h.id==="tk"),uHits=contacts.filter(h=>h.id==="tz"),airRows=rows.filter(q=>q.karinAir),shot=rows.find(q=>q.karinAirShots?.length);
 assert(airRows.length&&rows.some(q=>q.p2.frame===64&&q.p2.active==="move")&&rows.some(q=>q.p2.frame>=69&&q.p2.frame<74)&&rows.at(-1).p2.pose==="idle"&&!rows.at(-1).karinAirSpent);
 assert(media.actor>baseline.actor&&media.motion>baseline.motion);
 const sounds=media.pcm.slice(baseline.pcm.length).map(f=>f[0]);
 if(isJ||group==="cancel"){assert(airRows.some(q=>[90,91].includes(q.karinAir.frame)));assert(airRows.some(q=>q.karinAir.frame===108&&q.karinAir.skillGrant));assert.equal(sounds.filter(n=>n===8064).length,4);}
 if(isU||group==="cancel"){assert(airRows.some(q=>[124,125].includes(q.karinAir.frame)));assert(shot&&shot.karinAirShots[0].symbol===68&&shot.karinAirShots[0].hitsLeft===3);assert(media.projectile>baseline.projectile&&sounds.includes(9744)&&sounds.includes(8261));}
 assert(jHits.every(h=>[92,93,96,97,100,101,104,105].includes(h.sourceFrame)&&h.hitType===2&&h.hpBefore-h.hpAfter===20));
 assert(uHits.every(h=>h.sourceFrame===132&&h.hitType===6&&h.detachedSymbol===68&&h.hpBefore-h.hpAfter===120&&h.hurtVelocity.y===5));
 console.log(JSON.stringify({group,contacts,media:{...media,pcm:sounds},launch:shot?.karinAirShots[0],floorCosts:rows.flatMap(q=>q.karinAirShots??[]).filter(q=>q.floorShake).map(q=>q.hitsLeft),frames:rows.filter((q,i)=>i===0||q.p2.frame!==rows[i-1].p2.frame).map(state),final:state((await read()).f)}));
 if(group==="j")assert.deepEqual(jHits.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]),[[92,1000,980],[96,980,960],[100,960,940],[104,940,920]]);
 if(group==="u"||group==="cancel"){
  assert.deepEqual(uHits.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter,h.sourceQi]),[[132,1000,880,{before:300,gain:12,after:300}]]);
  assert(rows.some(q=>q.p1.frame===790)&&rows.some(q=>q.p1.frame===795)&&rows.at(-1).p1.pose==="idle");
  assert.deepEqual(rows.flatMap(q=>q.karinAirShots??[]).filter(q=>q.floorShake).map(q=>q.hitsLeft),[1,0]);
 }
 if(group==="cancel"){
  const at=rows.findIndex(q=>[124,125].includes(q.karinAir?.frame));assert(at>0&&rows.slice(Math.max(0,at-2),at).some(q=>q.karinAir?.frame>=108&&q.karinAir?.frame<114&&q.karinAir?.skillGrant));
 }
 if(group.endsWith("whiff")){assert.equal(contacts.length,0);if(isU)assert.deepEqual(rows.flatMap(q=>q.karinAirShots??[]).filter(q=>q.floorShake).map(q=>q.hitsLeft),[2,1,0]);}
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
