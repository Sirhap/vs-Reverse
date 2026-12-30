import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  // #524 bdmn uses #5/#4 (1319 by 810 twips) through the outer F2 transform.
  for(const [pack,first,end] of [[entry.didalaAirJ,80,92],[entry.didalaAirU,97,116]]){
   for(let frame=first;frame<end;frame++){
    const body=pack.bodyArea(frame,0,0,1),mirror=pack.bodyArea(frame,0,0,-1);
    if(Math.abs(body.x+8)>1e-6||Math.abs(body.y+54.77165)>.001||
       Math.abs(body.width-14.729)>.01||Math.abs(body.height-53.94)>.01||
       Math.abs(body.x+body.width+mirror.x)>1e-6)throw Error("Unexpected body at "+frame);
    if(!!pack.attackArea(frame,0,0,1)!==(frame>=82&&frame<=84))throw Error("Unexpected melee marker at "+frame);
   }
  }
  for(const face of [-1,1])for(const [gap,delay,chain] of [[35,2],[35,8],[35,20],[35,42],[90,20],[35,58],[35,86,1],[35,87,1],[35,91,1],[35,60,1]]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"didala",{...pos,x:500+(pos.slot==="p1"?gap*face:0),facing:pos.slot==="p1"?-face:face}),facing:pos.slot==="p1"?-face:face,hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})});
   let frames=[],shots=[],hits=[],sent=false;
   for(let i=0;i<190;i++){
    let skill=chain?!sent&&w.p2.frame===delay:i===18+delay;
    if(skill)sent=true;
    w=D.stepLocalDuel(w,[{},{jump:i===18,attack:chain&&i===26,skill:skill||w.p2.frame===105}],hooks);
    const a=w.p2,q=a.didalaShots?.[0];
    if(a.frame!==frames.at(-1)?.[0])frames.push([a.frame,a.y]);
    if(q)shots.push([i,q.frame,q.x,q.y,q.playSound,a.frame,a.x,a.y,a.didalaShots.length]);
    for(const h of w.contacts)hits.push([h.id,h.hpAfter,h.sourceFrame,h.hurtVelocity]);
   }
   out.push({face,gap,delay,frames,shots,hits,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy]});
  }
  entry.dispose();return out;
 });
 for(const {face,gap,delay,frames,shots,hits,final} of result){
  const roots=frames.map(f=>f[0]);
  const chain=delay>=60,cast=chain?[87,91].includes(delay):delay>2,hit=cast&&gap===35;
  assert.equal(roots.at(-1),1);
  assert.equal(roots.includes(99),cast);
  const expected=chain?[["tk",960,82,{x:0*face,y:12}]]:[];
  if(hit)expected.push(["tz",chain?800:840,99,{x:6*face,y:0}]);
  assert.deepEqual(hits,expected);
  assert.deepEqual(final.map(x=>+x.toFixed(2)),[1000-40*chain-160*hit,1000,3.2*chain+12.8*hit,6.8*chain+16*hit,100]);
  if(!cast){assert.equal(shots.length,0);continue;}
  const start=roots.indexOf(99);
  assert.deepEqual(roots.slice(start,start+18),[99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,60]);
  const [,frame,x,y,,source,ax,ay]=shots[0];
  assert.deepEqual([frame,source],[chain?5:1,99]);
  assert(Math.abs(x-ax-16.1*face+.65)<1e-6&&Math.abs(y-ay+17.1)<1e-6);
  const explosion=shots.findIndex(s=>s[1]===5);
  assert(explosion>=0&&shots.every(s=>s[2]===x&&s[8]===1));
  assert.equal(shots[explosion][3]<=570,hit);
  for(const [i,s] of shots.entries())assert(Math.abs(s[3]-y-7.5*Math.min(i,explosion))<1e-6);
  assert.equal(shots.at(-1)[1],17);
 }
 console.log(result.length,"Didala air U cases passed");
}finally{await b.close();}
