import assert from "node:assert/strict";
import {createRequire} from "node:module";
const url=new URL(process.env.BVN_PREVIEW_URL),{chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});assert(["127.0.0.1","localhost"].includes(url.hostname));
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-chad-air.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true});if(!entry?.chadAir)throw Error("not admitted");
  const hooks=H.createTrainingCandidateHooks(entry),input=K.bindLocalDuelInput(window,{p2Skill:true}),c=document.createElement("canvas");c.width=800;c.height=600;document.body.replaceChildren(c);window.fixture={entry,hooks,input,D,A,S,ctx:c.getContext("2d")};
 });
 const results=[];
 for(const side of [-1,1])for(const gap of [25,450])for(const move of ["j","u"]){
  await p.evaluate(([gap,side])=>{const f=window.fixture;window.w=f.D.createLocalDuel({mode:40,fightTime:-1,stage:f.S.XIANSHI_STAGE,createActor:(id,pos)=>({...f.A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:pos.slot==="p1"?400:400+gap*side,facing:pos.slot==="p1"?side:-side}),hp:1000,hpMax:1000,qi:0,fzqi:100})});},[gap,side]);
  await p.keyboard.down("Numpad2");await p.evaluate(()=>{const f=window.fixture;for(let i=0;i<80;i++){window.w=f.D.stepLocalDuel(window.w,f.input.sample(),f.hooks);if(w.p2.frame===57)return;}throw Error("no source jump");});await p.keyboard.up("Numpad2");
  const key=move==="j"?"Numpad1":"Numpad4";await p.keyboard.down(key);
  await p.evaluate(move=>{const f=window.fixture;for(let i=0;i<80;i++){window.w=f.D.stepLocalDuel(window.w,f.input.sample(),f.hooks);if(w.p2.frame===(move==="j"?83:110))return;}throw Error("source setup");},move);
  await p.keyboard.down("KeyK");
  const out=await p.evaluate(()=>{const f=window.fixture,hits=[],frames=[],events=[];for(let i=0;i<300;i++){window.w=f.D.stepLocalDuel(window.w,f.input.sample(),f.hooks);const a=w.p2;hits.push(...w.contacts.map(h=>({...h,victimY:w.p1.y,victimFrame:w.p1.frame,victimState:w.p1.actionState})));frames.push([a.frame,a.x,a.y,a.active]);if(a.chadAir?.event)events.push([a.chadAir.event,a.frame,a.y]);if(frames.length>3&&a.pose==="idle")break;}return {hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.victimY,h.victimState]),frames:[...new Set(frames.map(r=>r[0]))],events,hp:w.p1.hp,qi:[w.p1.qi,w.p2.qi]};});
  await p.keyboard.up("KeyK");await p.keyboard.up(key);results.push({side,gap,move,...out});
 }
 console.log(JSON.stringify(results));for(const r of results){
  if(r.gap===450){assert(!r.hits.length);continue;}
  assert(r.hits.some(h=>h[0]===(r.move==="j"?"tk":"tz1")&&h[5]<570&&h[6]===21));
 }
}finally{await b.close();}
