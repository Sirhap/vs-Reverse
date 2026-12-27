// Test a real signed first-stage source map and Naruto actor with original AI
// probability tables at difficulties 1–6. This is a source component test;
// unsupported actions and the default high-level battle host remain gated.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const load=n=>import("./"+n+".mjs");
  const [ai,m,pl,mapApi]=await Promise.all(["stock-arcade-candidate-ai","stock-arcade-mission","stock-arcade-naruto-player","original-mode40-jianchang-resources"].map(load));
  const catalog=await m.loadOriginalArcadeMission(),map=await mapApi.loadOriginalMode40JianchangPack({id:"jianchang"}),y=map.stage.playerBottom;
  const rows=[];
  for(const [id,symbol,pick,gap] of [["uryuu",387,.1,113],["chad",541,.5,30],["ichigo_zero",270,.9,30]])for(const level of [1,2,3,4,5,6]){
   const mission=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon",aiLevel:level},()=>pick);
   const cpu={id,actorSymbol:symbol,x:1000,y,facing:-1,pose:"idle",frame:1,actionState:0,alive:true,inAir:false,isTouchBottom:true,qi:0,energy:100,canBeHit:true};
   const target=pl.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000-gap,y,facing:1});
   const args={mission,map,level,cpu,target,moveFrame:60,otherTargets:0,defenseWasHeld:false};
   const r=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>.4});
   const far=ai.sampleArcadeBleachFirstNeutral({...args,target:pl.beginArcadeNarutoPlayer(mission,{slot:"p1",x:750,y,facing:1}),rng:()=>.4});
   if(!r||!far||ai.sampleArcadeBleachFirstNeutral({...args,level:level===6?1:6,rng:()=>.4})||
     ai.sampleArcadeBleachFirstNeutral({...args,target:{...target},rng:()=>.4})||ai.sampleArcadeBleachFirstNeutral({...args,mission:{...mission},rng:()=>.4}))throw Error("signed difficulty ownership");
   const draw=r.draws.find(d=>d.key==="attack");
   rows.push({id,level,threshold:draw.threshold,pass:draw.pass,action:r.action,far:far.action});
  }map.dispose();return rows;
 });
 assert.equal(out.length,18);
 for(let i=0;i<out.length;i++){const r=out[i],threshold=[.5,1,4,6,8,10][i%6];assert.equal(r.threshold,threshold);assert.equal(r.pass,4<threshold);assert.equal(r.action==="attack",4<threshold);assert.notEqual(r.far,"attack");}
 console.log(JSON.stringify(out));
}finally{await b.close();}
