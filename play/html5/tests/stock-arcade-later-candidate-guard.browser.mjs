import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-guard.mjs",url).href);
 const rows=await p.evaluate(async()=>{
  const {ARCADE_ENEMY_GUARD_PROFILES:profiles,readStockGuardBody,isStockArcadeEnemyGuard}=await import("./stock-guard.mjs");
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs");
  const {loadOriginalNarutoGuardPack}=await import("./original-naruto-guard-pack.mjs");
  const {createArcadeEnemyGuard}=await import("./stock-arcade-player-guard.mjs");
  const {sampleArcadeRooftopNeutral,sampleArcadeWaterfallNeutral,sampleArcadeUchihaNeutral}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40LoudingPack}=await import("./original-mode40-louding-resources.mjs");
  const {loadOriginalMode40PubuPack}=await import("./original-mode40-pubu-resources.mjs");
  const {loadOriginalMode40YuzhibocunPack}=await import("./original-mode40-yuzhibocun-resources.mjs");
  const {resolveStagePosition}=await import("./xianshi-stage.mjs");
  const guard=await loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b"}),out={};
  const [roof,pubu,uchiha]=await Promise.all([loadOriginalMode40LoudingPack({id:"louding"}),loadOriginalMode40PubuPack({id:"pubu"}),loadOriginalMode40YuzhibocunPack({id:"yuzhibocun"})]);
  for(const [id,map,sample,baseX,baseY] of [
   ["gaara",roof,sampleArcadeRooftopNeutral,500,roof.stage.p1pos.y],["temari",roof,sampleArcadeRooftopNeutral,500,roof.stage.p1pos.y],
   ["juggo",pubu,sampleArcadeWaterfallNeutral,550,pubu.stage.playerBottom],["karin",pubu,sampleArcadeWaterfallNeutral,550,pubu.stage.playerBottom],
   ["itachi",uchiha,sampleArcadeUchihaNeutral,550,uchiha.stage.playerBottom]]){

   const entry=await loadOriginalArcadeSecondFighter({id,seat:2}),profile=profiles[id],g=createArcadeEnemyGuard({p1:{guard}},entry,()=>{throw Error("guard entered without contact");});
   if(!g||createArcadeEnemyGuard({p1:{guard}},{...entry},()=>{}))throw Error("unverified encounter");
   const mk=(id,symbol,x,facing)=>({...resolveStagePosition({x,y:baseY,facing,alive:true,isFighter:true,vecX:0,vecY:0,energy:100,qi:0,isAllowBeHit:true,cachedBodyFrame:1},{stage:map.stage}),id,actorSymbol:symbol,grounded:true,frame:1,pose:"idle",active:"move",actionState:0,actionLabel:"站立"});
   let a=mk(id,profile.actorSymbol,baseX,-1);const target=mk("ichigo",642,baseX-20,1),bodyFrames=[],dots=[],animation={animation:true,actionEnabled:true},held={action:"defense",defense:true};
   for(let f=profile.start;f<=profile.hold;f++){
    const actual=entry.reactions.bodyArea(f,0,0,1),expected=readStockGuardBody(f,profile);
    if(actual===null!== (expected===null))throw Error("source absent body changed");
    if(actual&&Object.keys(expected).some(k=>Math.abs(actual[k]-expected[k])>1e-10))throw Error("source BDMN changed");
    bodyFrames.push(actual===null?null:f);
   }
   const canvas=new OffscreenCanvas(200,160),ctx=canvas.getContext("2d");
   a=g.step(a,held,{animation:false,actionEnabled:true});if(a.frame!==profile.start||!isStockArcadeEnemyGuard(a)||a.defenseActive)throw Error("startup gate");
   for(let i=0;i<5;i++){
    ctx.clearRect(0,0,200,160);
    if(!g.draw(ctx,a,100,110))throw Error("missing signed guard image");
    dots.push(ctx.getImageData(0,0,200,160).data.filter((v,i)=>i%4===3&&v>0).length);
    a=g.step(a,held,animation);
   }
   if(a.frame!==profile.hold||!a.defenseActive||!dots.every(v=>v>0))throw Error("source guarded hold");
   const sampleArgs={map,level:1,cpu:a,target,moveFrame:35,otherTargets:0,defenseWasHeld:true,rng:()=>.95};
   const draw=sample(sampleArgs).draws.map(x=>x.key);let drawIdx=0;const kept=sample({...sampleArgs,rng:()=>["guardTurn","heldDefense"].includes(draw[drawIdx++])?.09:.95});
   if(kept.action!=="guard"||!kept.left||kept.right)throw Error("source guarded turn");
   let recover=false;
   for(let i=0;i<15&&a.pose!=="idle";i++){
    a=g.step(a,{action:"guard",defense:false},animation);
    if(a.pose==="guard-recovery"){recover=true;if(a.frame!==profile.recovery)throw Error("source recovery frame");}
   }
   out[id]={bodyFrames,dots,hold:profile.hold,recover,frame:a.frame,pose:a.pose,turn:[kept.action,kept.left,kept.right,kept.nextMoveFrame],draw};
   entry.dispose();
  }
  for(const p of [roof,pubu,uchiha])p.dispose();return out;
 });
 for(const [id,[frames,hold]] of Object.entries({gaara:[[981,982,983,984],984],temari:[[954,955,956,957],957],juggo:[[1061,1062,1063,1064],1064],karin:[[965,966,967,968],968],itachi:[[950,951,952,953],953]})){
  const r=rows[id];assert.deepEqual(r.bodyFrames,frames);assert.equal(r.hold,hold);assert(r.recover&&r.dots.every(v=>v>0));assert.deepEqual([r.frame,r.pose],[1,"idle"]);
  assert.deepEqual(r.turn,["guard",true,false,35]);
 }
 console.log(JSON.stringify(rows));
}finally{await b.close();}
