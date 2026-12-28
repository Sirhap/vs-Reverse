import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"ulquiorra",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),input=K.bindLocalDuelInput(window,{p2Skill:true});let w;
  let log;
  window.reset=(d,g=300,energy=100,back=false)=>{log=[];w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"ulquiorra",{...pos,x:pos.slot==="p1"?500+g*d:500,facing:pos.slot==="p2"?(back?-d:d):-d}),hp:1000,hpMax:1000,qi:0,fzqi:100,energy,energyCooldown:320})});};
  window.run=(n,until)=>{for(let i=0;i<n;i++){w=D.stepLocalDuel(w,input.sample(),hooks);log.push({phase:w.p2.active,frame:w.p2.frame,world:w.tick,x:w.p2.x,vx:w.p2.vecX,face:w.p2.facing,guard:w.p2.defenseActive,hit:w.p2.defenseHiting,energy:w.p2.energy,hp:w.p2.hp,freeze:w.freeze,h:w.contacts.map(({id,kind,sourceFrame,hpAfter,energyBefore,energyAfter,holdAnimation,effectType})=>[id,kind,sourceFrame,hpAfter,energyBefore,energyAfter,holdAnimation,effectType])});if(until!=null&&w.p2.frame===until)break;}return log;};
 });
 const rows=[];
 for(const d of [1,-1]){
  for(const [keys,phase,f] of [[["Numpad1"],"ulquiorra-ground",183],[["Numpad4"],"ulquiorra-ground",307],[["Numpad4","Numpad1"],"ulquiorra-ground",183]]){
   await p.evaluate(a=>window.reset(...a),[d]);await p.keyboard.down("ArrowDown");const g=await p.evaluate(()=>window.run(14));assert.equal(g.at(-1).frame,819);assert(g.at(-1).guard);
   for(const k of keys)await p.keyboard.down(k);const a=(await p.evaluate(()=>window.run(1))).at(-1);for(const k of [...keys].reverse())await p.keyboard.up(k);await p.keyboard.up("ArrowDown");console.log("granted",a);assert.equal(a.phase,phase);assert([f,f+1].includes(a.frame));rows.push([d,phase]);
  }
  // Released guard still owns its lower action grants on F822 until idle().
  for(const key of ["Numpad1","Numpad4"]){
   await p.evaluate(a=>window.reset(...a),[d]);await p.keyboard.down("ArrowDown");await p.evaluate(()=>window.run(14));await p.keyboard.up("ArrowDown");const release=await p.evaluate(()=>window.run(24,822));assert.equal(release.at(-1).frame,822);
   await p.keyboard.down("ArrowDown");await p.keyboard.down(key);const got=(await p.evaluate(()=>window.run(1))).at(-1);await p.keyboard.up(key);await p.keyboard.up("ArrowDown");assert.equal(got.phase,"ulquiorra-ground");assert([key==="Numpad1"?183:307,key==="Numpad1"?184:308].includes(got.frame));
  }
  // A genuinely fresh idle() owns six raw polls, not a permanent insta-block.
  for(const [wait,active] of [[0,true],[4,true],[5,false],[9,false]]){
   await p.evaluate(a=>window.reset(...a),[d]);await p.keyboard.down("ArrowDown");await p.evaluate(()=>window.run(16));await p.keyboard.up("ArrowDown");await p.evaluate(()=>window.run(30,1));await p.evaluate(n=>window.run(n),wait);
   await p.keyboard.down("ArrowDown");const next=(await p.evaluate(()=>window.run(1))).at(-1);await p.keyboard.up("ArrowDown");assert.equal(next.guard,active,JSON.stringify([d,wait,next]));
  }
  for(const [energy,back,g,expected] of [[100,false,31,"block"],[8,false,31,"block"],[7.999,false,31,"break"],[100,true,31,"hit"],[100,false,320,"none"]]){
   await p.evaluate(a=>window.reset(...a),[d,g,energy,back]);await p.keyboard.down("ArrowDown");await p.evaluate(()=>window.run(17));await p.keyboard.down("KeyJ");const r=await p.evaluate(()=>window.run(135));await p.keyboard.up("KeyJ");await p.keyboard.up("ArrowDown");const h=r.find(q=>q.h.length);console.log("contact",d,expected,JSON.stringify(h));if(expected==="none"){assert(!h);continue;}assert.equal(h.h[0][1],expected);assert.equal(h.hp,expected==="break"?994:expected==="block"?998:960);
   if(expected==="break"){assert.equal(h.freeze,30);assert.equal(h.energy,0);assert.equal(h.h[0][6],42);assert.deepEqual([...new Set(r.filter(v=>v.phase==="ulquiorra-guard-break").map(v=>v.frame))],[831,832,833,834,835,836,837,838]);}
   if(expected==="block"){assert.equal(h.freeze,3);assert.equal(h.h[0][5],energy-8);assert.equal(h.h[0][7],2);}
  }
  await p.evaluate(a=>window.reset(...a),[d,30]);await p.keyboard.down("ArrowDown");await p.evaluate(()=>window.run(16));await p.keyboard.down("KeyJ");let old;for(let i=0;i<18;i++){old=(await p.evaluate(()=>window.run(1))).at(-1);if(old.h.length)break;}assert.equal(old.h[0][1],"block");await p.keyboard.up("KeyJ");await p.keyboard.down("Numpad4");const timed=await p.evaluate(()=>window.run(28));await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
  const at=timed.findIndex(q=>q.phase==="ulquiorra-ground");assert(at>=0&&timed[at-1].phase==="ulquiorra-guard"&&!timed[at-1].hit);assert(timed.filter(q=>q.hit).every(q=>q.phase==="ulquiorra-guard"));assert(timed.slice(0,at).filter(q=>q.hit).length>=10);
  await p.evaluate(a=>window.reset(...a),[d,300]);await p.keyboard.down("ArrowDown");await p.evaluate(()=>window.run(15));const turn=d===1?"ArrowLeft":"ArrowRight";await p.keyboard.down(turn);const g=(await p.evaluate(()=>window.run(1))).at(-1);await p.keyboard.up(turn);assert.equal(g.face,-d);await p.keyboard.up("ArrowDown");const end=await p.evaluate(()=>window.run(35));assert(end.some(q=>q.frame===822));assert.equal(end.at(-1).frame,1);
 }
 console.log(JSON.stringify({frontBack:[1,-1],grants:rows.length,minEnergy:8,breakFrames:[831,838]}));
}finally{await b.close();}
