import assert from "node:assert/strict";import {createRequire} from "node:module";
const url=new URL(process.env.BVN_PREVIEW_URL),{chromium}=createRequire(import.meta.url)("playwright"),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});assert(["127.0.0.1","localhost"].includes(url.hostname));
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-chad-first-j.mjs",url).href);
 const r=await p.evaluate(async()=>{
 const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
 const entry=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true});if(!entry?.chadChain)throw Error("not admitted");
 const hooks=H.createTrainingCandidateHooks(entry),input=K.bindLocalDuelInput(window,{p2Skill:true}),c=document.createElement("canvas");c.width=800;c.height=600;document.body.replaceChildren(c);return window.fixture={entry,hooks,input,D,A,S,ctx:c.getContext("2d")},true;
 });
 assert(r);
 await p.evaluate(()=>{const f=window.fixture;window.go=(gap,side)=>{const x=400;let w=f.D.createLocalDuel({mode:40,fightTime:-1,stage:f.S.XIANSHI_STAGE,createActor:(id,pos)=>({...f.A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:pos.slot==="p1"?x:x+gap*side,facing:pos.slot==="p1"?side:-side}),hp:1000,hpMax:1000,qi:0,fzqi:100})});const hits=[],frames=[];for(let i=0;i<240;i++){const k=f.input.sample(),prior=w;w=f.D.stepLocalDuel(w,k,f.hooks);if(w.p2.active==="chad-down-u")frames.push(w.p2.frame);hits.push(...w.contacts);if(frames.length&&w.p2.active==="move")break;}
 return {hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),frames:[...new Set(frames)],hp:w.p1.hp,qi:[w.p1.qi,w.p2.qi]};};});
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");const results=await p.evaluate(()=>[31,54,110,128,160,220,450].map(g=>[g,window.go(g,1),window.go(g,-1)]));await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
 console.log(JSON.stringify(results.map(row=>[row[0],...row.slice(1).map(a=>({hits:a.hits,hp:a.hp,frames:a.frames}))])));
 assert(results[3].slice(1).every(a=>a.frames.includes(369)&&a.frames.includes(372)&&a.hits.length===1&&a.hp===920&&a.qi[0]===6.4&&Math.abs(a.qi[1]-28.6)<1e-9));assert(results.at(-1).slice(1).every(a=>a.frames.includes(369)&&a.frames.includes(372)&&a.hits.length===0&&a.hp===1000&&a.qi[0]===0&&a.qi[1]===15));
}finally{await b.close();}
