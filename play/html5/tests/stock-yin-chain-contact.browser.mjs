import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"yin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  if(!e?.yinChain||!h)throw Error("missing signed Yin chain owner");
  for(const face of [-1,1]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"yin",{...pos,x:500+(pos.slot==="p1"?28*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:100,energyMax:100,fzqi:100})});
   const hits=[],seq=[];let before=null;
   for(let i=0;i<420;i++){
    const a=w.p2,input={};if(i===20||[156,188,214,245].includes(a.frame))input.attack=true;
    w=D.stepLocalDuel(w,[{},input],h);const n=w.p2;
    if(n.actionLabel!==before){seq.push([a.frame,n.frame,n.actionLabel]);before=n.actionLabel;}
    for(const z of w.contacts)hits.push([z.id,z.sourceFrame,z.hitType,z.hpAfter,w.p2.qi,w.p1.qi,z.hurtVelocity.x,z.hurtVelocity.y]);
    if(i>180&&n.pose==="idle"&&w.p1.pose==="idle")break;
   }
   out.push({face,hits,seq,final:[w.p1.hp,w.p2.hp,w.p2.qi,w.p1.qi,w.p2.energy,w.p1.energy,w.p2.frame]});
  }
  e.dispose();return out;
 });
 for(const v of out){
  console.log(JSON.stringify(v));assert.deepEqual(v.hits.map(x=>[x[0],x[1],x[2],x[3]]),[["k1",153,2,980],["k2",182,2,960],["k3",208,1,910],["k4",236,1,860],["k5",270,6,780]]);
  assert.deepEqual(v.hits.map(x=>[x[6],x[7]]),[[5*v.face,0],[3*v.face,0],[5*v.face,0],[5*v.face,-11],[10*v.face,-3]]);
  assert(Math.abs(v.final[2]-37.4)<1e-8&&Math.abs(v.final[3]-17.6)<1e-8);assert.deepEqual(v.final.slice(4),[100,100,1]);
 }
}finally{await b.close();}
