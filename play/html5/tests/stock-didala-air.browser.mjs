import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),out=[];
  for(const face of [-1,1])for(const delay of [2,4,8,20,45,52,57,60]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"didala",{...pos,x:500+(pos.slot==="p1"?35*face:0),facing:pos.slot==="p1"?-face:face}),facing:pos.slot==="p1"?-face:face,hp:1000,hpMax:1000,qi:0,energy:100,fzqi:100})});
   const hits=[],frames=[];
   for(let i=0;i<150;i++){
    const keys={jump:i===18,attack:i===18+delay||w.p2.frame===87};
    if(delay===20&&w.p2.frame===85)keys[face===1?"right":"left"]=true;
    w=D.stepLocalDuel(w,[{},keys],hooks);
    if(i>17&&w.p2.frame!==frames.at(-1)?.[0])frames.push([w.p2.frame,w.p2.y,w.p2.active,w.p2.grounded]);
    for(const h of w.contacts)hits.push([h.id,h.hpAfter,h.sourceFrame,h.hurtVelocity]);
   }
   out.push({face,delay,frames,hits,final:[w.p1.hp,w.p2.hp,w.p1.qi,w.p2.qi,w.p2.energy]});
  }
  entry.dispose();return out;
 });
 for(const {face,delay,frames,hits,final} of result){
  const roots=frames.map(f=>f[0]);
  assert.equal(roots.at(-1),1);
  assert.equal(final[4],100);
  if(delay<5){
   assert(!roots.includes(82));
   assert.deepEqual(hits,[]);
   continue;
  }
  assert.equal(roots.filter(f=>f===82).length,1);
  assert.deepEqual(roots.slice(roots.indexOf(87)),[87,88,89,90,91,60,65,66,67,68,69,1]);
  const hit=[8,57,60].includes(delay);
  assert.deepEqual(hits,hit?[["tk",960,delay===57?83:82,{x:0*face,y:12}]]:[],JSON.stringify({face,delay}));
  assert.deepEqual(final.map(x=>+x.toFixed(2)),hit?[960,1000,3.2,6.8,100]:[1000,1000,0,0,100]);
 }
 console.log(result.length,"Didala jump J cases passed");
}finally{await b.close();}
