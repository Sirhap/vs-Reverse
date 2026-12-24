// Original Level1 AImain named regions for the opposite-faction first
// encounter. The target is the signed Naruto player body, never #642.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const load=n=>import("./"+n+".mjs"),[ai,m,pl,mapApi]=await Promise.all(["stock-arcade-candidate-ai","stock-arcade-mission","stock-arcade-naruto-player","original-mode40-jianchang-resources"].map(load));
  const catalog=await m.loadOriginalArcadeMission(),map=await mapApi.loadOriginalMode40JianchangPack({id:"jianchang"}),y=map.stage.playerBottom;
  const rows=[];
  for(const [id,symbol,pick,gap] of [["uryuu",387,.1,113],["chad",541,.5,30],["ichigo_zero",270,.9,30]]){
   const mission=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>pick),cpu={id,actorSymbol:symbol,x:1000,y,facing:-1,pose:"idle",frame:1,actionState:0,alive:true,inAir:false,isTouchBottom:true,qi:0,energy:id==="uryuu"?150:100};
   const target=pl.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000-gap,y,facing:1}),args={mission,map,level:1,cpu,target,moveFrame:60,otherTargets:0,defenseWasHeld:false};
   const hit=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>.0499}),edge=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>.05});
   const miss=ai.sampleArcadeBleachFirstNeutral({...args,target:pl.beginArcadeNarutoPlayer(mission,{slot:"p1",x:750,y,facing:1}),rng:()=>.0499});
   if(!hit||!edge||!miss||ai.sampleArcadeBleachFirstNeutral({...args,target:{...target},rng:()=>0})||ai.sampleArcadeBleachFirstNeutral({...args,mission:{...mission},rng:()=>0}))throw Error("source ownership");
   rows.push({id,action:hit.action,frame:hit.frame,edge:edge.action,far:miss.action,region:ai.readArcadeBleachFirstNeutralGrant(id,"attack").body,draw:hit.draws.find(d=>d.key==="attack")});
  }map.dispose();return rows;
 });
 assert.deepEqual(out.map(x=>[x.id,x.action,x.frame]),[["uryuu","attack",144],["chad","attack",162],["ichigo_zero","attack",98]]);assert(out.every(x=>x.edge!=="attack"&&x.far!=="attack"&&x.draw.threshold===.5&&x.draw.pass));
 assert(Math.abs(out[0].region.x-11.95)<1e-9);assert(Math.abs(out[0].region.width-127.205531)<1e-4);
 console.log(JSON.stringify(out));
}finally{await b.close();}
