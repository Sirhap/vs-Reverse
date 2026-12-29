import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
const all=await p.evaluate(async()=>{
 const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),E=await import("./stock-energy-burst.mjs");
 const entry=await R.loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),cases=[];
 for(const facing of [-1,1])for(const [energy,qi,admit] of [[100,300,true],[60,300,true],[50,300,true],[49.9,300,false],[100,96.8,true],[100,96.7,false]]){
 let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:500+(pos.slot==="p2"?40*facing:0),facing:pos.slot==="p1"?facing:-facing}),hp:1000,hpMax:1000,qi:pos.slot==="p2"?qi:0,fzqi:100,energy:pos.slot==="p2"?energy:100,energyMax:100,energyCooldown:pos.slot==="p2"&&energy<100?120:0})});
 let started=false,hold=[],hits=[],final=null,paid=null;
 for(let wall=0;wall<270;wall++){
  if(w.p2.energyBurst?.hold>0){const prior=w.p2.energyBurst,next=E.stepStockEnergyBurst(entry.energyBurst,prior,{effectAnimation:wall%2===0});hold.push(prior.hold);w={...w,outerTick:w.outerTick+1,animation:false,contacts:[],p2:{...w.p2,energyBurst:next}};continue;}
  const hurt=w.p2.active==="candidate-hurt";if(hurt)started=true;
  w=D.stepLocalDuel(w,[{attack:!started&&wall<20},{assist:started}],hooks);hits.push(...w.contacts);
  if(!paid&&w.p2.energyBurst)paid={qi:w.p2.qi,energy:w.p2.energy,over:w.p2.energyOverLoad,hold:w.p2.energyBurst.hold};
  if(started&&!w.p2.energyBurst&&w.p2.active==="move"&&wall>50){final=w.p2.hp;break;}
 }
 cases.push({facing,energy,qi,admit,started,paid,hold,hits:hits.map(x=>[x.attacker,x.hitVO.power,x.hpBefore,x.hpAfter]),final});
 }entry.dispose();return cases;
});
for(const x of all){assert(x.started);assert.equal(x.hits[0][0],"p1");assert.equal(x.hits[0][3],960);if(x.admit){assert(x.paid);assert.equal(x.paid.energy,Math.max(0,x.energy-100));assert.equal(x.paid.qi,Math.min(300,x.qi+3.2)-100);assert.equal(x.paid.over,x.energy<100);assert.equal(x.hold.length,42);assert(x.hits.some(q=>q[0]==="p2"&&q[1]===50&&q[3]===950));}else{assert.equal(x.paid,null);assert(!x.hits.some(q=>q[0]==="p2"));}}
console.log(JSON.stringify(all.map(x=>({facing:x.facing,energy:x.energy,qi:x.qi,paid:x.paid,hold:x.hold.length,hits:x.hits}))));
}finally{await b.close()}
