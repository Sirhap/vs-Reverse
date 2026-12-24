import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const {sampleArcadeUchihaNeutral:sample,readArcadeUchihaNeutralGrant:grant,sampleArcadeWaterfallNeutral:water}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40YuzhibocunPack}=await import("./original-mode40-yuzhibocun-resources.mjs");
  const {resolveStagePosition}=await import("./xianshi-stage.mjs"),{createStockWalk}=await import("./stock-walk.mjs"),{advanceArcadeTieredMovement}=await import("./stock-arcade-tiered-movement.mjs");
  const map=await loadOriginalMode40YuzhibocunPack({id:"yuzhibocun"}),stage=map.stage;
  const actor=(id,x,y,facing,symbol)=>resolveStagePosition({...createStockWalk(id,{x,y,facing}),actorSymbol:symbol,
    alive:true,grounded:true,actionState:0,cachedBodyFrame:1,gravity:4,isApplyG:true,energy:100,qi:0,isAllowBeHit:true},{stage});
  const cpu=(x,y)=>actor("itachi",x,y,-1,566),target=(x,y)=>actor("ichigo",x,y,1,642);
  const seed=(a=cpu(550,570),b=target(530,570))=>({map,level:1,cpu:a,target:b,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95});
  const init=seed(cpu(stage.p2pos.x,stage.p2pos.y),target(stage.p1pos.x,stage.p1pos.y)),opening=sample(init);
  const roll=(q,rate)=>{let n=0;q.rng=()=>n++===1?rate:.95;return sample(q);};
  const pick=roll(seed(),.04999),exact=roll(seed(),.05);
  const seq=frame=>{const q=seed();Object.assign(q.cpu,{pose:"j1",frame,actionState:frame>=148?40:10,qi:300});return sample(q).draws.filter(z=>["attack","skill1","zhao2"].includes(z.key)).map(z=>z.key);};
  const dash=frame=>{const q=seed();Object.assign(q.cpu,{pose:"dash",frame,actionState:frame>=34?0:15,qi:300});return sample(q).draws.filter(z=>z.key.startsWith("bisha")).map(z=>z.key);};
  const air=advanceArcadeTieredMovement(cpu(550,547),{}, {map,targetX:530,world:1,animation:false}),a=roll(seed(air,target(530,570)),.04999),b=roll(seed(air,target(530,570)),.05);
  const invalid=seed();invalid.map={...map};invalid.rng=()=>{throw Error("forged signed map consumed roll");};
  const noFloor=seed();noFloor.cpu.isTouchBottom=false;noFloor.cpu.platformContact={...stage.floors[0]};noFloor.rng=invalid.rng;
  const wrong=seed();wrong.cpu.id="karin";wrong.rng=invalid.rng;
  const out={opening:[opening.action,init.cpu.y,init.target.y,opening.inRange.attack],pick:[pick.action,pick.frame,exact.action],
    attack:grant("itachi","attack"),follow:[seq(136),seq(144),seq(148)],dash:[dash(27),dash(34)],air:[a.action,a.frame,a.inRange.attackAIR,b.action,air.frame],
    assist:pick.draws.find(z=>z.key==="assist"),bad:sample(invalid)===null&&sample(noFloor)===null&&sample(wrong)===null&&water(seed())===null};
  map.dispose();return out;
 });
 assert.deepEqual(result.opening,["walk",570,570,false]);assert.equal(result.pick[0],"attack");assert.equal(result.pick[1],136);assert.notEqual(result.pick[2],"attack");
 assert.deepEqual(result.follow,[[],["attack","skill1","zhao2"],[]]);assert.deepEqual(result.dash,[["bisha","bishaUp","bishaSuper"],[]]);
 assert.deepEqual(result.air,["attackAIR",80,true,"jump-motion",56]);assert.equal(result.assist.threshold,0);assert.equal(result.assist.pass,false);assert(result.bad);
 console.log(JSON.stringify(result));
}finally{await browser.close();}
