import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();
 await p.goto(new URL("core/stock-kenshin-air.mjs",process.env.BVN_PREVIEW_URL).href);
 const r=await p.evaluate(async()=>{
  const {loadKenshinTrainingExtras}=await import("./original-stock-kenshin.mjs");
  const {stepKenshinAir}=await import("./stock-kenshin-air.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs");
  const {createJumpPreviewState,stepJumpPreview}=await import("./jump-preview-state.mjs");
  const pack=await loadKenshinTrainingExtras();
  if(!pack.ready)throw Error("unsigned");
  let move=createJumpPreviewState(createStockWalk("kenshin",{x:500,y:570,facing:1}));
  for(let world=1;world<=32;world++)move=stepJumpPreview(move,{jump:world===1},{world,animation:world%2===0,airJumpEnabled:true});
  let a={...move.actor,active:"move",move,alive:true,actorSymbol:618,slot:"p2",qi:201};
  const events=[];
  for(let tick=33;tick<166;tick++){
   a=stepKenshinAir(pack.fields.kenshinAir,a,{skill:tick===33},{tick,animation:tick%2===0});
   if(!a)break;
   if(a.frame!==events.at(-1)?.[0])events.push([a.frame,a.qi,a.y,a.kenshinAir?.soundFrame]);
   if(a.active==="idle")break;
  }
  pack.dispose();return events;
 });
 assert.equal(r[0]?.[0],105);assert.equal(r.at(-1)?.[0],1);
 assert.equal(r[0][1],201);assert(r.slice(1).every(e=>e[1]===206));
 assert.deepEqual(r.flatMap(e=>e[3]==null?[]:[e[3]]),[106,109,128]);
 assert(r.some(e=>e[0]===110&&e[2]<500));
 assert(r.some(e=>e[0]===128&&e[2]>=570));
 console.log(JSON.stringify({jumpSkill:r.length,qi:[r[0][1],r.at(-1)[1]],cues:[106,109,128]}));
}finally{await b.close();}
