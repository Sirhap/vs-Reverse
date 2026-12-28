import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateEntry}=await import("./original-arcade-candidate-entry.mjs"),{createTrainingCandidateHooks}=await import(location.href);
  const {isOriginalStockNarutoReplacement}=await import("./original-stock-naruto-replacement.mjs"),{createTrainingGarraLane,beginTrainingGarraWall}=await import("./stock-training-garra-lane.mjs");
  const {createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{createBattleCamera}=await import("./game-camera.mjs");
  const e=await loadOriginalArcadeCandidateEntry({id:"sasuke",seat:2,combat:true,groundChain:true,training:true}),h=createTrainingCandidateHooks(e);
  if(!isOriginalStockNarutoReplacement(e?.narutoReplacement)||e.energyBurst)throw Error("wrong comic pack");
  const mk=(id,x,facing,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100});
  const rows=[],camera={...createBattleCamera({stageWidth:1000,stageHeight:600,playerBottom:570}),zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
  const start=(a,b)=>{const lane=beginTrainingGarraWall(createTrainingGarraLane(),{input:{assist:true},renji:true}),n=lane.beforeActor(a,b,{assist:true});return {n,spawned:lane.spawned};};
  for(const d of [-1,1]){
   const a=mk("sasuke",500,d,"p2"),enemy=mk("ichigo",500+d*40,-d,"p1");
   const idle=start(a,enemy);if(!idle.spawned||idle.n.fzqi!==0||idle.n.qi!==300)throw Error("native stand O");
   let g=a;for(let i=1;i<20;i++){g=h.stepActor(g,enemy,{down:true},{stage,mode:40,tick:i,outerTick:i,animation:i%2===0,actionEnabled:true,camera});if(g.frame===783&&g.defenseActive)break;}
   let w=a;for(let i=1;i<12;i++){w=h.stepActor(w,enemy,d===1?{right:true}:{left:true},{stage,mode:40,tick:i,outerTick:i,animation:i%2===0,actionEnabled:true,camera});if(w.pose==="walk")break;}
   const walking=start(w,enemy);if(w.pose!=="walk"||w.actionState!==0||!walking.spawned||walking.n.fzqi!==0||walking.n.qi!==300)throw Error("native walking O");
   const pending=beginTrainingGarraWall(createTrainingGarraLane(),{input:{assist:true},renji:true});
   pending.beforeActor({...a,active:"attack",actionState:10},enemy,{assist:true});if(pending.spawned)throw Error("attack O unexpectedly summoned");
   const stillHeld=beginTrainingGarraWall(pending.finish().state,{input:{assist:true},renji:true}),eligible=stillHeld.beforeActor(a,enemy,{assist:true});if(!stillHeld.spawned||eligible.fzqi!==0)throw Error("held O lost on subsequent native state0");
   const guard=start(g,enemy);if(!guard.spawned||guard.n.fzqi!==0||guard.n.qi!==300||g.frame!==783)throw Error("native guard O");
   for(const forged of [{...g,ownGuardGrant:{}},{...a,active:"candidate-hurt",actionState:21},{...a,fzqi:99.999}])if(start(forged,enemy).spawned)throw Error("invalid O summoned assist");
   rows.push({d,stand:[idle.n.fzqi,idle.n.qi],walk:[walking.n.fzqi,walking.n.qi],guard:[guard.n.fzqi,guard.n.qi],frame:g.frame});
  }
  e.dispose();return rows;
 });
 assert.equal(out.length,2);console.log(JSON.stringify(out));
}finally{await b.close();}
