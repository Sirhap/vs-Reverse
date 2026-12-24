import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-waterfall-movement.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const {advanceArcadeWaterfallMovement:advance}=await import("./stock-arcade-waterfall-movement.mjs");
  const {sampleArcadeWaterfallNeutral:sample}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40PubuPack}=await import("./original-mode40-pubu-resources.mjs");
  const {resolveStagePosition}=await import("./xianshi-stage.mjs"),{createStockWalk,stepStockWalk,advanceStockWalkPosition}=await import("./stock-walk.mjs");
  const map=await loadOriginalMode40PubuPack({id:"pubu"}),stage=map.stage;
  const create=(id,x,y,facing,symbol)=>resolveStagePosition({...createStockWalk(id,{x,y,facing}),actorSymbol:symbol,
    alive:true,grounded:true,actionState:0,cachedBodyFrame:1,gravity:4,isApplyG:true,energy:100,qi:0,isAllowBeHit:true},{stage});
  let cpu=create("karin",stage.p2pos.x,stage.p2pos.y,-1,425),target=create("ichigo",stage.p1pos.x,stage.p1pos.y,1,642);
  const arg=()=>({map,level:1,cpu,target,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95});
  const update=(a,input,t,targetX)=>advance(a,input,{map,targetX,world:t,animation:t%2===0})??
   {...a,...stepStockWalk(advanceStockWalkPosition(resolveStagePosition(a,{stage})),{left:input.left,right:input.right,animate:t%2===0,targetX}),platformProbeX:a.x,platformProbeFloor:resolveStagePosition(a,{stage}).platformContact,cachedBodyFrame:t%2===0?undefined:a.cachedBodyFrame};
  const events=[],actions=new Set(),frames=new Set(),failures=[];let before=null,landings=0;
  for(let t=1;t<=250;t++){
   const choice=sample(arg());if(!choice){failures.push([t,cpu.pose,cpu.frame,cpu.x,cpu.y,target.pose,target.x,target.y]);break;}
   actions.add(choice.action);
   // Same actual source walk directions, not forced teleport. Both leave
   // their respective original platforms, then descend across real floors.
   cpu=update(cpu,{left:choice.left,right:choice.right},t,target.x);target=update(target,{right:true},t,cpu.x);
   for(const a of [cpu,target])if(a.cachedBodyFrame===undefined)a.cachedBodyFrame=a.frame;
   frames.add(cpu.frame);
   const event=cpu.jumpTrack?.evidence?.event;if(event&&cpu.jumpTrack.evidence.tick===t){events.push([t,event,cpu.x,cpu.y,cpu.frame]);if(event==="land")landings++;}
   if(cpu.jumpTrack?.jumpState&&!before&&cpu.inAir){
     before={x:cpu.x,y:cpu.y,frame:cpu.frame,gravity:cpu.gravity,draws:choice.draws.map(z=>z.key)};
   }
   if(landings&&cpu.pose==="idle"&&cpu.isTouchBottom)break;
  }
  // Confirm airborne frame grant is exact and signature failures never sample RNG.
  const air=create("karin",610,460,-1,425);
  air.inAir=true;air.isTouchBottom=false;air.platformContact=null;
  const bad=sample({...arg(),cpu:air,rng:()=>{throw Error("unowned air drew");}});
  const near=create("karin",550,547,-1,425),swingCpu=advance(near,{}, {map,targetX:530,world:1,animation:false});
  const swingTarget=create("ichigo",530,571,1,642);
  const airDraw=(roll)=>{let n=0;return sample({map,level:1,cpu:swingCpu,target:swingTarget,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>n++===1?roll:.95});};
  const low=airDraw(.04999),exact=airDraw(.05);
  const aim=[low?.action,low?.inRange.attackAIR,low?.draws.filter(z=>["attack","skillAIR"].includes(z.key)).map(z=>z.key),exact?.action];
  map.dispose();return {aim,events,actions:[...actions],frames:[...frames],failures,before,landings,final:[cpu.x,cpu.y,cpu.pose,cpu.isTouchBottom],bad:bad===null};
 });
 assert.deepEqual(result.failures,[]);assert(result.before&&result.before.frame===64);assert.equal(result.before.gravity,4.6);assert(result.actions.includes("jump-motion")); assert(result.frames.includes(64)&&result.frames.some(f=>f>=69&&f<74));assert(result.landings>0&&result.bad);assert.deepEqual(result.aim,["attackAIR",true,["attack","skillAIR"],"jump-motion"]);
 console.log(JSON.stringify(result));
}finally{await browser.close();}
