import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/stock-didala-air-dash.mjs",process.env.BVN_PREVIEW_URL).href);
 const result=await p.evaluate(async()=>{
  const {stepDidalaAirDash:step}=await import("./stock-didala-air-dash.mjs");
  const {loadOriginalArcadeCandidateDash}=await import("./original-arcade-candidate-dash.mjs");
  const {createJumpPreviewState,stepJumpPreview}=await import("./jump-preview-state.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs");
  const dash=await loadOriginalArcadeCandidateDash({id:"didala"}),entry={dash};
  function jump(facing,ticks=20,second=false,x=500){
   let move=createJumpPreviewState(createStockWalk("didala",{x,y:570,facing}));
   for(let t=1;t<=ticks;t++)move=stepJumpPreview(move,{jump:t===1||second&&t===40},{airJumpEnabled:true,animation:t%2===0});
   return {...move.actor,move,alive:true,slot:"p2",energy:100,active:"move",grounded:!move.actor.inAir};
  }
  const start=jump(1),ctx={mode:40,animation:false,tick:21};
  const enter=(a,input={},c={})=>step(entry,a,{dash:true,...input},{...ctx,...c});
  const rejected=[
   enter({...start,move:{...start.move}}),enter({...start,energy:29,energyOverLoad:true}),enter({...start,slot:"p1"}),
   enter({...start,didalaAirSpent:true}),enter({...start,dashUsed:true}),enter(jump(1,3)),enter(jump(1,42,true)),
   enter(start,{down:true}),enter(start,{attack:true}),enter(start,{skill:true}),enter(jump(1,40),{jump:true}),
   enter(start,{},{mode:22}),enter(start,{},{actionEnabled:false}),step({dash:{...dash}},start,{dash:true},ctx)
  ].map(a=>a===null);
  const spend=[0,29,30,100].map(energy=>{
   const a=enter({...start,energy},{up:true});
   return [a.energy,a.energyOverLoad,a.energyCooldown];
  });
  const traces=[];
  for(const facing of [-1,1]){
   const input={dash:true,left:facing===1,right:facing===-1};
   let a=jump(facing);
   const rows=[];
   for(let tick=21;tick<=50;tick++){
    a=step(entry,a,input,{mode:40,tick,animation:tick%2===0});
    rows.push({x:a.x,y:a.y,frame:a.frame,facing:a.facing,vecX:a.vecX,gravity:a.isApplyG,hit:a.isAllowBeHit,
     cross:a.isCross,sound:a.didalaDash?.soundFrame,state:a.actionState});
   }
   const retry=enter({...a,dashUsed:false});
   let move=a.move;
   for(let t=51;t<110;t++)move=stepJumpPreview(move,{jump:t===54},{airJumpEnabled:true,animation:t%2===0});
   traces.push({rows,facing,retry:retry===null,remaining:a.move.jumpState.jumpTimes,landing:[move.actor.frame,move.actor.y]});
  }
  const edges=[];
  for(const [x,ticks] of [[970,20],[690,15]]){
   let a=jump(1,ticks,false,x);
   for(let tick=ticks+1;tick<=ticks+30;tick++){
    a=step(entry,a,{dash:tick===ticks+1},{mode:40,tick,animation:(tick-ticks)%2===0});
   }
   const next=stepJumpPreview(a.move,{jump:true},{airJumpEnabled:true});
   edges.push([a.x,+a.y.toFixed(2),a.frame,next.actor.frame]);
  }
  const forged=enter(start);
  let tamper=false;
  try{enter({...forged,didalaDash:{...forged.didalaDash}});}catch(e){tamper=e instanceof TypeError;}
  dash.dispose();
  return {traces,edges,rejected,spend,tamper,released:enter(start)===null};
 });
 assert.deepEqual(result.edges,[[990,468,60,60],[870,492.2,60,65]]);
 assert(result.rejected.every(Boolean)&&result.tamper&&result.released,JSON.stringify(result.rejected));
 assert.deepEqual(result.spend,[[0,true,24],[0,true,24],[0,false,24],[70,false,24]]);
 for(const {rows,facing,retry,remaining,landing} of result.traces){
  assert(retry&&remaining===0);
  assert.deepEqual(landing,[1,570]);
  assert(rows.every(r=>r.facing===facing&&r.y===468&&!r.cross));
  assert(rows.slice(0,-1).every(r=>!r.gravity&&!r.hit&&r.state===15));
  assert.deepEqual(rows.filter(r=>r.sound).map(r=>r.sound),[30]);
  assert.deepEqual(rows.filter(r=>r.vecX).map(r=>[r.frame,r.vecX]),[33,33,34,34,35,35].map(f=>[f,60*facing]));
  const end=rows.at(-1);
  assert.equal(end.x,500+180*facing);
  assert(end.frame===60&&end.gravity&&end.hit&&end.state===0);
 }
 console.log("Didala air dash grants, spend, both facings, F30 sound, F33–36 movement and F44 fall passed");
}finally{await browser.close();}
