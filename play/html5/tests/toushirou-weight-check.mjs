import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
export async function checkWeight(id,weight,symbol){
const base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-body-push.mjs",base).href);
 const {left,right,noWrongWeight,zeroOverlap}=await p.evaluate(async({id,weight,symbol})=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs");
  const {resolveStockForestBodyPush}=await import("./stock-body-push.mjs"),{readStockFirstJFrame}=await import("./stock-first-j.mjs");
  const fighter=await loadOriginalArcadeSecondFighter({id,seat:2});if(!fighter)throw Error("source receipt");
  const raw=readStockFirstJFrame("ichigo",1).body;
  const actor={fighterId:"ichigo",actorSymbol:642,x:100,vecX:6,heavy:3,speedPlus:.5,isTouchSide:false,isCross:false,destroyed:false,body:{...raw,x:raw.x+100,y:raw.y+550}};
  const opposing={...actor,x:101,vecX:0,heavy:weight,actorSymbol:symbol,fighterId:id,body:fighter.movement.bodyArea(1,101,550,-1)};
  const push=(v)=>resolveStockForestBodyPush(actor,v,{renderHit:true,gameSpeedPlus:.5},fighter);
  const hit=push(opposing);if(!hit)throw Error("source boxes should overlap");
  const out={left:hit.dxA,right:hit.dxB,noWrongWeight:!push({...opposing,heavy:weight===3?2:3}),zeroOverlap:!push({...opposing,body:{...opposing.body,x:actor.body.x+actor.body.width}})};
  fighter.dispose();return out;
 },{id,weight,symbol});
 assert(Math.abs(left-(-8.5*(weight/3*.5)*.5))<1e-10);assert(Math.abs(right-8.5*(1-weight/3*.5)*.5)<1e-10);assert(noWrongWeight&&zeroOverlap);
 console.log(JSON.stringify({left,right,noWrongWeight,zeroOverlap}));
}finally{await b.close();}
}
