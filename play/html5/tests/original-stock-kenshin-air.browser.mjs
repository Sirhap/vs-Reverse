import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();
 await p.goto(new URL("core/stock-kenshin-air.mjs",process.env.BVN_PREVIEW_URL).href);
 const {events:r,refuse,cost,dash}=await p.evaluate(async()=>{
  const {loadKenshinTrainingExtras}=await import("./original-stock-kenshin.mjs");
  const {stepKenshinAir}=await import("./stock-kenshin-air.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs");
  const {createJumpPreviewState,stepJumpPreview}=await import("./jump-preview-state.mjs");
  const pack=await loadKenshinTrainingExtras();
  if(!pack.ready)throw Error("unsigned");
  let move=createJumpPreviewState(createStockWalk("kenshin",{x:500,y:570,facing:1}));
  for(let world=1;world<=32;world++)move=stepJumpPreview(move,{jump:world===1},{world,animation:world%2===0,airJumpEnabled:true});
  let a={...move.actor,active:"move",move,alive:true,actorSymbol:618,slot:"p2",qi:201};
  const {loadOriginalArcadeCandidateDash}=await import("./original-arcade-candidate-dash.mjs");
  const {stepKenshinAirDash}=await import("./stock-ground-dash.mjs");
  const {XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const entry={...pack.fields,dash:await loadOriginalArcadeCandidateDash({id:"kenshin"})};
  const camera={zoom:1,targetRect:{x:100,y:0,width:800,height:600}};
  const air={...a,energy:30,energyMax:100,energyCooldown:0,energyOverLoad:false};
  const run=(actor,tick=33,input={dash:true})=>stepKenshinAirDash(entry,actor,null,input,{tick,mode:40,stage,camera,animation:tick%2===0});
  const refuse=[{actorSymbol:1411},{move:{...move}},{energy:29,energyOverLoad:true}].every(p=>!run({...air,...p}));
  const cost=[30,29].map(energy=>{const d=run({...air,energy});return [d?.energy,d?.energyOverLoad];});
  const dash=[];
  for(let d=run(air),tick=34;d&&tick<=65;d=run(d,tick++,{})){
   if(dash.at(-1)?.[0]!==d.frame)dash.push([d.frame,d.vecX,!!entry.dash.body(d),d.move.jumpState.jumpTimes]);
   if(d.active==="move")break;
  }
  entry.dash.dispose();
  const events=[];
  for(let tick=33;tick<166;tick++){
   a=stepKenshinAir(pack.fields.kenshinAir,a,{skill:tick===33},{tick,animation:tick%2===0});
   if(!a)break;
   if(a.frame!==events.at(-1)?.[0])events.push([a.frame,a.qi,a.y,a.kenshinAir?.soundFrame]);
   if(a.active==="idle")break;
  }
  pack.dispose();return {events,refuse,cost,dash};
 });
 assert(refuse);
 assert.deepEqual(cost,[[0,false],[0,true]]);
 assert.deepEqual(dash.map(d=>d[0]),[27,28,29,30,31,32,33,34,35,36,37,58]);
 assert.equal(dash[2][1],54);
 assert(dash.every(([frame,,,jumps])=>jumps===0));
 assert(dash.every(([frame,,body])=>body===(frame>=34&&frame<=37)));
 assert.equal(r[0]?.[0],105);assert.equal(r.at(-1)?.[0],1);
 assert.equal(r[0][1],201);assert(r.slice(1).every(e=>e[1]===206));
 assert.deepEqual(r.flatMap(e=>e[3]==null?[]:[e[3]]),[106,109,128]);
 assert(r.some(e=>e[0]===110&&e[2]<500));
 assert(r.some(e=>e[0]===128&&e[2]>=570));
 console.log(JSON.stringify({cost,dash,jumpSkill:r.length,qi:[r[0][1],r.at(-1)[1]],cues:[106,109,128]}));
}finally{await b.close();}
