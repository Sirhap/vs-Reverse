import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),E=await import("./stock-energy-burst.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"yin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  if(!e?.energyBurst||!h)throw Error("missing signed Yin energy owner");
  for(const face of [-1,1])for(const [energy,qi] of [[49,300],[50,300],[100,95],[100,300]]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"yin",{...pos,x:500+(pos.slot==="p1"?24*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:pos.slot==="p2"?qi:0,energy:pos.slot==="p2"?energy:100,energyMax:100,energyCooldown:pos.slot==="p2"?24:0,fzqi:100})});
   let got=null;
   for(let i=0;i<90;i++){
    w=D.stepLocalDuel(w,[{attack:i===0},{}],h);
    const hit=w.contacts.find(z=>z.attacker==="p1"&&z.kind==="hit"&&z.sourceFrame===131);
    if(hit){got=hit;break;}
   }
   if(!got||w.p2.active!=="candidate-hurt")throw Error("expected true P1 J hurt");
   const before={energy:w.p2.energy,qi:w.p2.qi,frame:w.p2.frame,hp:w.p2.hp};
   for(let i=0;i<7;i++){w=D.stepLocalDuel(w,[{},{assist:true}],h);if(w.p2.energyBurst)break;}
   out.push({face,energy,qi,before,after:{energy:w.p2.energy,qi:w.p2.qi,fzqi:w.p2.fzqi,over:w.p2.energyOverLoad,burst:w.p2.energyBurst??null,owned:E.ownsStockEnergyBurst(e.energyBurst,w.p2.energyBurst)}});
  }
  e.dispose();return out;
 });
 for(const r of out){
  console.log(JSON.stringify(r));assert.equal(r.before.hp,960);assert.equal(r.before.energy,r.energy);
  const accepted=r.energy>=50&&r.before.qi>=100;assert.equal(r.after.owned,accepted);assert.equal(r.after.fzqi,100);
  if(accepted){assert.equal(r.after.burst.hold,42);assert.equal(r.after.energy,0);assert.equal(r.after.qi,r.before.qi-100);assert.equal(r.after.over,r.energy<100);assert.equal(r.after.burst.vo.hitx,15*r.face);}
  else {assert.equal(r.after.burst,null);assert.equal(r.after.energy,r.energy);assert.equal(r.after.qi,r.before.qi);}
 }
}finally{await b.close();}
