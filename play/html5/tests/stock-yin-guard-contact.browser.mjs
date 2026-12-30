import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs"),G=await import("./stock-guard.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"yin",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  if(!e?.yinGuardFx||!h)throw Error("missing signed Yin guard host");
  for(const f of [923,924,925,926,929])for(const face of [-1,1]){
   const source=e.reactions.bodyArea(f,500,570,face),local=G.readStockGuardBody(f,G.YIN_GUARD_PROFILE);
   const x=500+(face===1?local.x:-local.x-local.width);
   if([source.x-x,source.y-570-local.y,source.width-local.width,source.height-local.height].some(d=>Math.abs(d)>1e-8))throw Error("signed guard geometry diverged at "+f);
  }
  if(G.readStockGuardBody(928,G.YIN_GUARD_PROFILE))throw Error("noncontrolled guard frame admitted");
  for(const face of [-1,1])for(const energy of [100,7]){
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"yin",{...pos,x:500+(pos.slot==="p1"?20*face:0),facing:pos.slot==="p1"?-face:face}),hp:1000,hpMax:1000,qi:0,energy:pos.slot==="p2"?energy:100,energyMax:100,energyCooldown:pos.slot==="p2"&&energy===7?24:0,fzqi:100})});
   const hits=[],trace=[];let launched=false,hitAt=null;
   for(let i=0;i<300;i++){
    const ready=w.p2.active==="yin-guard"&&w.p2.defenseActive&&w.p2.frame===926;
    const j=ready&&!launched;if(j)launched=true;
    const prior=w.tick;w=D.stepLocalDuel(w,[{attack:j},{down:hitAt===null}],h);
    for(const z of w.contacts){hits.push({...z,freeze:w.freeze,actualQi:w.p2.qi,actualEnergy:w.p2.energy});hitAt=i;}
    trace.push({i,world:w.tick,worldRan:w.tick>prior,frame:w.p2.frame,pose:w.p2.pose,active:w.p2.active,energy:w.p2.energy,hold:w.p2.defenseHold,hitGap:w.p2.hitGap});
    if(hitAt!==null&&i>hitAt+30&&w.p2.pose==="idle"&&w.p1.pose==="idle")break;
   }
   out.push({face,energy,hits,trace,final:[w.p1.hp,w.p2.hp,w.p2.qi,w.p1.qi,w.p2.energy,w.p2.frame]});
  }
  e.dispose();return out;
 });
 for(const v of out){
  const [z]=v.hits;assert.equal(v.hits.length,1);assert.deepEqual([z.id,z.sourceFrame,z.hitType,z.kind,z.effectType,z.hpBefore,z.hpAfter,z.energyBefore,z.energyAfter,z.freeze],["k1",131,1,v.energy===7?"break":"block",1,1000,v.energy===7?994:998,v.energy,v.energy===7?0:92,v.energy===7?30:3]);
  assert.equal(z.actualQi,3.2);assert.equal(z.actualEnergy,z.energyAfter);assert.equal(v.final[5],1);
  const f=v.trace.findIndex(q=>q.hold>0||q.active==="yin-guard-break");
  assert(f>=0);if(v.energy===7){assert(v.trace.some(q=>q.frame===938&&q.active==="yin-guard-break"));assert(v.trace.some(q=>q.frame===945));assert(v.trace.slice(f+1,f+30).every(q=>!q.worldRan)&&v.trace[f+30]?.worldRan);}
  console.log(JSON.stringify({face:v.face,energy:v.energy,hit:z,final:v.final,frames:[...new Set(v.trace.map(q=>q.frame))]}));
 }
}finally{await b.close();}
