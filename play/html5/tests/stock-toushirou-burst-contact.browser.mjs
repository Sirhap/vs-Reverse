import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs");
  const D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),E=await import("./stock-energy-burst.mjs");
  const {readStockFirstJFrame}=await import("./stock-first-j.mjs"),{stockSecondJWorldRect}=await import("./stock-second-j.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"toushirou",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry);
  const runs=[];
  for(const facing of [-1,1]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,createActor:(id,pos)=>({
    ...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"toushirou",{...pos,x:500+(pos.slot==="p2"?40*facing:0),facing:pos.slot==="p1"?facing:-facing}),
    hpMax:1000,qi:300,fzqi:100,energyMax:100
   })});
   const idle={...w.p1,x:700};
   for(let i=0;i<30&&w.p2.active!=="candidate-hurt";i++)w=D.stepLocalDuel(w,[{attack:true},{}],hooks);
   const a=w.p2,ctx={...w,animation:true,actionEnabled:true};
   const poll=(diff={},input={assist:true},context={})=>hooks.stepActor({...a,...diff},w.p1,input,{...ctx,...context}).energyBurst;
   const rejected=[poll({qi:99}),poll({energy:49}),poll({actorSymbol:894}),poll({candidateLightHurt:{...a.candidateLightHurt}}),
    poll({},{}),poll({},undefined,{actionEnabled:false})].map(v=>!v);
   let s=poll({qi:100,energy:50,x:700,vecX:0});
   if(!s)throw Error("missing #612 boundary burst at F"+a.frame);
   const paid=[s.paidQi,s.paidEnergy,s.overload],hits=[];
   const sample=(target,state=s)=>hooks.resolveContacts(target,{...a,active:"move",frame:1,cachedBodyFrame:1,actionState:0,energyBurst:state},ctx).contacts.filter(h=>h.energyBurst);
   while(s.hold)s=E.stepStockEnergyBurst(entry.energyBurst,s);
   let edge;
   for(let i=1;i<=10;i++){
    s=E.stepStockEnergyBurst(entry.energyBurst,s,{fighterAnimation:true});
    const hit=sample(idle)[0];
    if(!hit)continue;
    hits.push(i);
    if(i===3){
     // Construct exact touches from the source body, never infer the local
     // offsets by subtracting large rounded intersection coordinates.
     const body=x=>stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,{...idle,x});
     const left=s.area.x-body(0).right,right=s.area.x+s.area.width-body(0).left;
     if(body(left).right!==s.area.x||body(right).left!==s.area.x+s.area.width)throw Error("inexact fixture");
     edge=[left-.01,left,left+.01,right-.01,right,right+.01].map(x=>sample({...idle,x}).length);
     rejected.push(!sample(idle,{...s}).length,!sample({...idle,hitGap:1}).length,!sample({...idle,cachedBodyFrame:null}).length);
    }
   }
   runs.push({facing,hp:a.hp,frame:a.frame,rejected,paid,hits,edge});
  }
  entry.dispose();return runs;
 });
 console.log(JSON.stringify(proof));
 for(const run of proof){
  assert.equal(run.hp,960);assert.equal(run.frame,873);assert.deepEqual(run.paid,[0,0,true]);
  assert.deepEqual(run.hits,[3,4,5,6,7,8,9]);assert.deepEqual(run.edge,[0,0,1,1,0,0]);assert.deepEqual(run.rejected,Array(9).fill(true));
 }
}finally{await browser.close();}
