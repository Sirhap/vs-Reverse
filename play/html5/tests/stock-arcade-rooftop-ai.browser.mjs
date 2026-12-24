import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const {sampleArcadeRooftopNeutral:sample,readArcadeRooftopNeutralGrant:grant,sampleArcadeForestNeutral:forest}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40LoudingPack}=await import("./original-mode40-louding-resources.mjs"),{resolveStagePosition}=await import("./xianshi-stage.mjs");
  const map=await loadOriginalMode40LoudingPack({id:"louding"}),out={};
  for(const [id,symbol,first,follow,end,dash] of [["gaara",500,126,132,137,28],["temari",505,178,184,191,32],["killerbee",759,146,150,156,24]]){
   const actor=(x,facing)=>resolveStagePosition({x,y:115.85,facing,alive:true,frame:1,isAllowBeHit:true,actionState:0,pose:"idle",energy:100,qi:0,isFighter:true,vecX:0,vecY:0},{stage:map.stage});
   const make=()=>({map,level:1,cpu:{...actor(550,-1),id,actorSymbol:symbol},target:{...actor(526,1),id:"ichigo",actorSymbol:642},moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95});
   const f=make();let n=0;f.rng=()=>n++===1?.04999:.95;
   const pick=sample(f),near=pick.inRange.attack;
   const g=make();let m=0;g.rng=()=>m++===1?.05:.95;
   const exact=sample(g);
   const seq=frame=>{const x=make();Object.assign(x.cpu,{pose:"j1",frame,actionState:frame>=end?40:10,qi:300});return sample(x)?.draws.filter(z=>["attack","zhao1","bisha","bishaUp","bishaSuper"].includes(z.key)).map(z=>z.key)??null;};
   const d=make();Object.assign(d.cpu,{pose:"dash",frame:dash,actionState:15,qi:300});
   const dr=sample(d),bad=make();bad.map={...map};bad.rng=()=>{throw Error("external map consumed roll");};
   out[id]={near,action:pick.action,frame:pick.frame,exact:exact.action,assist:pick.draws.find(z=>z.key==="assist"),seq:[seq(first),seq(follow),seq(end)],dashSupers:dr.draws.filter(z=>z.key.startsWith("bisha")).map(z=>z.key),bad:sample(bad)===null,forest:forest(f)===null,
     geometry:grant(id,"attack").body};
  }
  map.dispose();return out;
 });
 for(const [id,frame,follow,supers] of [["gaara",126,["attack"],["bisha","bishaUp","bishaSuper"]],["temari",178,["attack","zhao1"],[]],["killerbee",146,["attack","zhao1","bisha"],["bisha","bishaUp","bishaSuper"]]]){
  const r=result[id];assert.equal(r.near,true);assert.equal(r.action,"attack");assert.equal(r.frame,frame);assert.notEqual(r.exact,"attack");assert.equal(r.assist.threshold,0);assert.equal(r.assist.pass,false);
  assert.deepEqual(r.seq,[[],follow,id==="killerbee"?null:[]]);assert.deepEqual(r.dashSupers,supers);assert(r.bad&&r.forest);
 }
 console.log(JSON.stringify(result));
}finally{await browser.close();}
