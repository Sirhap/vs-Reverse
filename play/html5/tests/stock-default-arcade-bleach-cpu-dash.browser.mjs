// Real cold menu, selected original difficulty, natural AI RNG. Only choose roster
// deterministically; no AI random tape, fake frame, player teleport, or forced action.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash);
const level=Number(process.env.BVN_BLEACH_CPU_LEVEL??6);assert([1,6].includes(level));
const rival=process.env.BVN_BLEACH_RIVAL??"chad",spec={uryuu:{pick:.1,frames:[30,31,38,43],speed:30,size:[61,156]},chad:{pick:.5,frames:[32,33,44,47],speed:18,size:[82,567]},ichigo_zero:{pick:.9,frames:[28,29,38,43],speed:17.5,size:[78,92]}}[rival];assert(spec);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage(),errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await c.addInitScript(({pick,size})=>{
  const real=Math.random;
  Math.random=function(){if(Error().stack.includes("initSingle"))return pick;return real();};
  const m=window.dashObserved={actor:0,shadow:0,dust:0,audio:[]},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   if(this.canvas.id==="duel"){if(im.width===size[0]&&im.height===size[1])this.globalAlpha<1?m.shadow++:m.actor++;if(im.width===110&&im.height===538)m.dust++;}
   return draw.call(this,im,...a);
  };
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.audio.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);return start.apply(this,a);};
 },spec);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,a:window.bvnStockArcadeEvidence,s:window.bvnCharacterSelectEvidence,g:window.bvnStockBleachFirstIntro,notice:document.querySelector("#asset-status").textContent}));
 async function wait(f,why){for(let i=0;i<1100;i++){const r=await read();if(errors.length)throw Error(errors.join(";"));if(f(r))return r;await p.clock.runFor(20);await sleep(4);}throw Error(why+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 let w=await wait(r=>r.t?.boot?.button&&Math.abs(r.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");await wait(r=>r.t.titleInput&&r.t.boot.phase==="title","title");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"menu");
 const enter=async()=>{await mid((await read()).t.rows.find(x=>x.key==="option"));await p.clock.runFor(220);await mid((await read()).t.rows.find(x=>x.key==="option"));await p.clock.runFor(1150);};
 await enter();await wait(r=>r.t.settings?.values.AI_level===1,"original option");
 await p.keyboard.press("s");await p.keyboard.press("s");if(level===6)await p.keyboard.press("a");await p.clock.runFor(32);
 assert.equal((await read()).t.settings.values.AI_level,level);
 for(let i=0;i<7;i++)await p.keyboard.press("s");await p.keyboard.press("j");await wait(r=>r.t.titleInput,"applied option");await tap(396,300);
 w=await wait(r=>r.t.menuInput,"reopened menu");assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),String(level));
 await mid(w.t.rows.find(r=>r.key==="single"));w=await wait(r=>r.t.section==="single"&&r.t.rows.some(t=>t.key==="arcade"),"single");
 async function arcade(){await p.clock.runFor(260);await mid((await read()).t.rows.find(r=>r.key==="arcade"));await p.clock.runFor(230);if((await read()).t.phase==="ready")await mid((await read()).t.rows.find(r=>r.key==="arcade"));}
 await arcade();w=await wait(r=>r.a?.phase==="tutorial"||r.t.phase==="ready"&&r.notice.includes("再选一次"),"tutorial");
 if(!w.a){await arcade();await wait(r=>r.a?.phase==="tutorial","retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);await wait(r=>r.s?.mode===20&&r.s.stage==="fighter"&&r.s.inputReady,"original fighter selection");
 await tap(750,125);await tap(750,125);await wait(r=>r.s?.stage==="assist"&&r.s.inputReady,"Naruto selection");await tap(40,125);
 w=await wait(r=>r.a?.mission,"true opposite faction");assert.deepEqual([w.a.mission.p1.fighter,w.a.mission.p2.fighter,w.a.mission.map,w.a.mission.aiLevel],["naruto",rival,"jianchang",level]);
 w=await wait(r=>["bleach-first-active","bleach-first-combat-boundary","bleach-first-loaded","loading-failed"].includes(r.a.phase),"actual source intro+round");
 assert.equal(w.a.phase,"bleach-first-active",JSON.stringify(w.a));assert.equal(w.a.loaded.jobs,6);
 if(process.env.BVN_BLEACH_DIFFICULTY_ONLY==="1"){
  // Observe the first natural eligible sample even if the roll fails. No
  // forced dash, no script steering or waiting for a lucky successful draw.
  await wait(r=>r.g?.ground?.decisions?.length,"first natural source decision");
  const d=(await read()).g.ground.decisions[0];
  assert(d.gap>200&&d.energy>=40&&d.dashDraw,"eligible source dash draw must be retained even on rejection");
  assert.equal(d.dashDraw.threshold,level===6?9:.5);
  assert.equal(d.dashDraw.pass,d.dashDraw.roll*10<d.dashDraw.threshold);
  assert.equal((await read()).a.mission.aiLevel,level);
  assert.deepEqual(errors,[]);console.log(JSON.stringify({rival,level,sample:d}));
 }else{
 const rows=[],decisions=new Map();let initial=null,recovered=null;
 // Neutral natural AI from the real stage spawn; no tape. P1 retreats only
 // if necessary after the original initial gap narrows before a dash request.
 let key=null;
 for(let i=0;i<1000;i++){
  w=await read();const g=w.g.ground;if(!g||g.reason)throw Error(JSON.stringify({phase:w.a.phase,g}));
  for(const d of g.decisions)if(d.dashDraw)decisions.set(d.tick,d);
  const a=g.p2;
  if(a.active==="dash"||a.pose==="dash"){initial??={x:a.x,y:a.y,hp:a.hp,energy:a.energy,face:a.facing};rows.push({frame:a.frame,x:a.x,y:a.y,vx:a.vecX,energy:a.energy,cooldown:a.energyCooldown,cross:a.isCross,hittable:a.isAllowBeHit,canBeHit:a.canBeHit,actionState:a.actionState});}
  else if(initial&&g.cpuDash.events.some(e=>e.type==="dash-idle")){recovered=a;break;}
  if(!initial){const dir=g.p1.x<g.p2.x?"a":"d";if(Math.abs(g.p1.x-g.p2.x)<220&&key!==dir){if(key)await p.keyboard.up(key);key=dir;await p.keyboard.down(key);}}
  else if(key){await p.keyboard.up(key);key=null;}
  await p.clock.runFor(8);
 }
 if(key)await p.keyboard.up(key);
 const g=w.g.ground,obs=await p.evaluate(()=>dashObserved),events=g.cpuDash.events;
 console.log(JSON.stringify({rival,level:w.a.mission.aiLevel,initial,recovered:recovered&&{frame:recovered.frame,x:recovered.x,y:recovered.y,energy:recovered.energy,energyCooldown:recovered.energyCooldown,hp:recovered.hp},events,decisions:[...decisions.values()],rows,obs}));
 assert(initial&&recovered&&recovered.frame===1&&recovered.hp===initial.hp);assert.equal(g.cpuDash.launches,1);
 const d=[...decisions.values()].find(d=>d.action==="dash");assert(d&&d.gap>200&&d.dashDraw.threshold===(level===6?9:.5)&&d.dashDraw.pass&&d.dashDraw.roll*10<d.dashDraw.threshold);
 assert.deepEqual(events.map(e=>[e.type,e.frame]),[["dash-enter",spec.frames[0]],["dash-launch",spec.frames[1]],["dash-stop",spec.frames[2]],["dash-idle",spec.frames[3]]]);
 const launch=events[1],brake=events[2];assert(Math.abs((brake.x-launch.x)*initial.face-spec.speed*(spec.frames[2]-spec.frames[1]))<1e-7,"source cross-world displacement");
 assert(rows.some(r=>r.frame===spec.frames[1]&&r.vx===initial.face*spec.speed&&r.cross&&!r.hittable&&!r.canBeHit));
 assert(rows.some(r=>r.frame===spec.frames[2]&&!r.cross&&r.hittable&&r.canBeHit&&r.actionState===0));
 assert(rows.every(r=>r.y===initial.y&&r.energy<=initial.energy+1));
 assert.equal(initial.energy, rival==="uryuu"?130:80);
 assert(obs.actor>0&&obs.shadow>0&&obs.dust>0&&obs.audio.filter(a=>a.join()==="17952,22050,1").length===1);
 // Optional follow-on real natural ordinary J proof on the same authored
 // high difficulty; do not manufacture a higher-priority unsupported skill.
 if(process.env.BVN_BLEACH_DASH_FOLLOW_J==="1"){
  let hit=null,pressed=null;
  for(let i=0;i<700&&!hit;i++){
   const now=await read(),g=now.g.ground;if(g.reason)throw Error("After dash awaiting ordinary J: "+g.reason);
   hit=g.contacts.find(h=>h.attacker==="p2"&&h.kind==="hit");
   if(!hit){const dx=g.p2.x-g.p1.x,dir=Math.abs(dx)>35?(dx>0?"d":"a"):null;
    if(dir!==pressed){if(pressed)await p.keyboard.up(pressed);if(dir)await p.keyboard.down(dir);pressed=dir;}
    await p.clock.runFor(8);
   }
  }
  if(pressed)await p.keyboard.up(pressed);
  assert(hit&&hit.hpAfter<hit.hpBefore&&hit.hitType===2,"No real ordinary CPU melee after dash");
  console.log("high-level-follow-J",JSON.stringify(hit));
 }
 assert.deepEqual(errors,[]);
 }
}finally{await b.close();}
