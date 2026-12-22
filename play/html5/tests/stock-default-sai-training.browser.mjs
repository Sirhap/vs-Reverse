import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await c.addInitScript(()=>{
  const m=window.saiObserved={sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===520&&image.height===1200&&this.canvas.id==="duel"){if(a[3]===400)m.ink++;if(a[3]===52)m.actor++;}return orig.call(this,image,...a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading?.phase,notice:w.notice,t:w.t?.phase,f:w.f?.tick}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 await wait(w=>w.t.titleInput,"title");await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");await tap(750,125);
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(689,299);
 await wait(w=>w.s.seats[0].slot===28,"sai focus");
 if(!(await read()).s.seats[0].frame)await tap(689,299);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Sai selection");assert.equal(w.s.seats[0].id,"sai");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["sai","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"six original loads and training");
 await p.keyboard.down("o");w=await wait(w=>w.f?.sai?.actor?.active,"P1 O");await p.keyboard.up("o");
 await wait(w=>w.f?.sai?.actor?.frame===54&&w.f?.sai?.ink?.frame===27,"source endAct and child removal");
 const holdMove=async(ms)=>{await p.keyboard.down("d");await p.clock.runFor(ms);await p.keyboard.up("d");await p.clock.runFor(35);};
 await holdMove(150);await wait(w=>w.f?.sai?.buff?.remaining===0,"five seconds of owner callbacks");await holdMove(150);
 await wait(w=>w.f?.p2.hp===1000&&w.f.p1.fzqi>=100,"training refill");
 const data=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence,rows=f.rows.filter(r=>r.sai);return {events:rows.flatMap(r=>(r.sai.events??[]).map(e=>[e.type,e.frame])),hits:rows.filter(r=>r.sai.contact).map(r=>({f:r.sai.contact.sourceFrame,hp:r.sai.contact.hpAfter,v:r.sai.contact.hurtVelocity.y})),end:rows.at(-1).p2,speeds:[...new Set(rows.filter(r=>r.p1.right&&r.p1.pose==="walk").map(r=>r.p1.vecX))],observed:window.saiObserved,hud:f.hud};});
 assert.deepEqual(data.hits.map(h=>h.f),[5,9,13,17]);assert.deepEqual(data.hits.map(h=>h.hp),[990,980,970,960]);
 assert.deepEqual(data.speeds,[11,6]);assert.equal(data.end.frame,1);assert.equal(data.end.y,570);assert.deepEqual(data.hud.assists.map(a=>a.id),["sai","garra"]);assert.deepEqual([data.hits[0].f,data.hits[0].hp,data.hits[0].v],[5,990,-11]);
 assert(data.observed.ink>0&&data.observed.actor>0);assert(data.observed.sounds.includes(16632));assert(data.observed.sounds.includes(16128));assert(!external.length);
 console.log(JSON.stringify({hits:data.hits,events:data.events,walkRaw:data.speeds,inkPaints:data.observed.ink,actorPaints:data.observed.actor,nativeSounds:[16632,16128],settled:[data.end.pose,data.end.y]}));
}finally{await b.close();}
