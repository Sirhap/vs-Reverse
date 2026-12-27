import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage();await p.goto(new URL("core/stock-chad-defense.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true});if(!e?.chadAir)throw Error("no signed Chad air");
  const hooks={...H.createTrainingCandidateHooks(e),narutoAirJump:true},input=K.bindLocalDuelInput(window,{p2Skill:true});window.f={e,hooks,input,D,A,S};
  window.start=(x,y)=>{window.w=f.D.createLocalDuel({mode:40,fightTime:-1,stage:f.S.XIANSHI_STAGE,createActor:(id,pos)=>({...f.A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:pos.slot==="p1"?450:x,y:pos.slot==="p1"?570:y,facing:pos.slot==="p1"?1:-1}),hp:1000,hpMax:1000,qi:0,fzqi:100})});};
  window.run=(n)=>{const rows=[];for(let i=0;i<n;i++){window.w=f.D.stepLocalDuel(window.w,f.input.sample(),f.hooks);const a=w.p2;rows.push({f:a.frame,y:a.y,vy:a.vecY,active:a.active,pose:a.pose,state:a.actionState,jumps:a.move?.jumpState?.jumpTimes,event:a.move?.evidence?.tick===w.tick?a.move?.evidence?.event:null});}return rows;};
 });
 const out=[];
 for(const [x,y] of [[150,493.2],[800,492.2],[500,570]])for(const mode of ["stand","guard","guard-start","guard-recovery"]){
  await p.evaluate(([x,y])=>window.start(x,y),[x,y]);await p.evaluate(()=>window.run(10));
  if(mode!=="stand"){
   await p.keyboard.down("ArrowDown");
   if(mode==="guard-start"){const first=await p.evaluate(()=>window.run(1));assert.equal(first.at(-1).f,835);}
   else{const guard=await p.evaluate(()=>window.run(20));assert.equal(guard.at(-1).f,838);}
   if(mode==="guard-recovery"){
    await p.keyboard.up("ArrowDown");const recovery=await p.evaluate(()=>{for(let i=0;i<10;i++){const last=run(1)[0];if(last.f===841)return last;}throw Error("missing recovery");});
    assert.equal(recovery.pose,"guard-recovery");
   }
  }
  await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");const first=await p.evaluate(()=>window.run(4));await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
  const rows=first.concat(await p.evaluate(()=>window.run(90)));const d=rows.find(r=>r.event==="drop");
  if(y===570)assert(!d&&rows.every(r=>r.y===570));
  else {assert(d&&d.f===67&&d.vy===5&&Math.abs(d.y-y-1)<1e-8&&d.jumps===0);assert.equal(d.state,mode==="stand"?0:20);assert(rows.some(r=>r.event==="land")&&rows.at(-1).y===570&&rows.at(-1).state===0);}
  out.push({x,y,mode,drop:d??null,end:rows.at(-1)});
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
