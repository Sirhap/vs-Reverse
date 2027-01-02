import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),K=await import("./stock-konan-first-j.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),mk=(id,slot,x,facing)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),actorSymbol:id==="konan"?561:642,energy:100,energyMax:100,qi:0,fzqi:100}),ctx=w=>({stage,mode:40,tick:w,outerTick:w,actionEnabled:true,animation:w%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}}),J={up:true,attack:true},Kinput={jump:true};
  const b=mk("ichigo","p1",700,-1);
  const state=(f,d=1,budget=2)=>{const a=mk("konan","p2",500,d);let s=K.enterKonanFirstJ(a,J,{alive:true,grounded:true,upPack:e.konanUpJ});while(s.frame<f)s=K.stepKonanFirstJ(s,{animation:true});return {...a,...s,active:"candidate-j",candidateJ:s,move:{...a.move,evidence:{...a.move.evidence,jumpTimes:budget}}};};
  const windows=[354,355,363,364].map(f=>[f,h.stepActor(state(f),b,Kinput,ctx(1)).frame]);
  const budget=[0,1,2].map(n=>{const a=h.stepActor(state(355,1,n),b,Kinput,ctx(1)),launch=a.move?.jumpState?h.stepActor(h.stepActor(h.stepActor(a,b,{},ctx(2)),b,{},ctx(3)),b,{},ctx(4)):null;return [n,a.frame,a.move?.jumpState?.jumpTimes??null,launch?.frame??null,launch?.move?.jumpState?.jumpTimes??null];});
  const st=state(355),negative=[!K.hasKonanUpJJumpGrant(e.konanJ2,st.candidateJ),!K.hasKonanUpJJumpGrant(e.konanUpJ,{...st.candidateJ}),!K.hasKonanUpJJumpGrant({...e.konanUpJ},st.candidateJ),h.stepActor(st,b,Kinput,{...ctx(1),actionEnabled:false}).frame===355,h.stepActor(st,b,{jump:true,attack:true},ctx(1)).frame===355,h.stepActor({...st,qi:100},b,{jump:true,super:true},ctx(1)).frame===355];
  const priorities=[h.stepActor(state(355),b,{jump:true,skill:true},ctx(1)).frame,h.stepActor(state(355),b,{jump:true,up:true,skill:true},ctx(1)).frame,h.stepActor(state(355),b,{jump:true,down:true},ctx(1)).frame];
  const paths=[];
  for(const d of [-1,1])for(const at of [355,363]){
   let a=state(at,d),rows=[];
   for(let w=1;w<=190;w++){a=h.stepActor(a,b,w===1?Kinput:{},ctx(w));rows.push({f:a.frame,x:a.x,y:a.y,dy:a.vecY,jump:a.move?.evidence.jumpTimes,ev:a.move?.evidence.event,phase:a.move?.jumpState?.phase,delay:a.move?.jumpState?.jumpDelay,qi:a.qi,energy:a.energy,state:a.actionState,active:a.active});}
   const event=rows.filter(r=>r.ev),launch=event.find(r=>r.ev==="launch"),land=event.find(r=>r.ev==="land"),last=event.find(r=>r.ev==="idle");
   paths.push({d,at,first:rows[0],launch,land,last,frames:[...new Set(rows.map(r=>r.f))],minY:Math.min(...rows.map(r=>r.y)),event:event.map(r=>r.ev),allX:rows.every(r=>r.x===500),stable:rows.every(r=>r.qi===0&&r.energy===100)});
  }
  e.dispose();return {windows,budget,negative,priorities,paths};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.windows,[[354,354],[355,53],[363,53],[364,364]]);
 assert.deepEqual(proof.budget,[[0,355,null,null,null],[1,53,1,58,0],[2,53,2,58,1]]);
 assert(proof.negative.every(Boolean));assert.deepEqual(proof.priorities,[390,53,53]);
 for(const r of proof.paths){
  assert.equal(r.first.f,53);assert.equal(r.first.state,14);assert.equal(r.first.delay,2);assert.equal(r.first.jump,2);
  assert.equal(r.launch.f,58);assert.equal(r.launch.dy,-16);assert.equal(r.launch.jump,1);assert.equal(r.land.f,73);assert.equal(r.land.jump,2);assert.equal(r.last.f,1);
  assert(r.frames.includes(63)&&r.frames.includes(77)&&r.minY<500&&r.stable&&r.allX);assert.deepEqual(r.event,["admit","launch","land","idle"]);
 }
}finally{await browser.close();}
