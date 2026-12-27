import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-ground-dash.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const C=await import("./stock-chad-air.mjs"),R=await import("./original-arcade-second-stage.mjs"),G=await import("./stock-ground-dash.mjs"),J=await import("./jump-preview-state.mjs"),A=await import("./local-duel-actors.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true});if(!entry?.chadAirDashClip)throw Error("missing signed air dash");
  const c={camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},stage:S.XIANSHI_STAGE,mode:40,animation:false,actionEnabled:true,tick:1},input={dash:true};
  function source(facing){
   let a=A.createLocalStockActor("chad",{slot:"p2",x:450,y:570,facing}),move=a.move;
   for(let i=1;i<80;i++){
    move=J.stepJumpPreview(move,{jump:i===1},{world:i,animation:i%2===0,airJumpEnabled:true});
    if(J.hasChadAirDashGrant(move)&&move.actor.y<470)break;
   }
   if(!J.hasChadAirDashGrant(move))throw Error("no signed jump");
   return {...a,...move.actor,active:"move",actorSymbol:541,grounded:false,energy:100,energyMax:100,energyCooldown:0,move};
  }
  const runs=[],counter=[];
  for(const facing of [-1,1]){
   let a=source(facing),events=[],rows=[];
   for(let i=0;i<50;i++){
    a=G.stepChadGroundDash(entry,a,{},i?{}:{dash:true,right:facing===-1,left:facing===1},{...c,animation:i%2===1,tick:100+i});
    if(!a)break;
    rows.push([a.frame,a.x,a.y,a.vecX,a.actionState,a.energy,a.move.jumpState?.jumpTimes,a.isAllowBeHit,a.dampingX,a.isCross]);
    events.push(...a.chadDash.events.map(e=>[e.type,e.frame,e.airborne===true]));
    if(a.frame===33&&C.isChadAirCounterTarget(entry.chadAir,a))throw Error("invulnerable dash accepted");
    if(a.frame===44&&!counter.some(x=>x[0]===facing)){
     if(!C.isChadAirCounterTarget(entry.chadAir,a))throw Error("braking dash rejected");
     const n=C.beginChadAirCounter(entry.chadAir,a,{attacker:"p1",sourceFrame:131,hpAfter:960,hurtVelocity:{x:3,y:-3},hitVO:{id:"k1",hurtType:0,hurtTime:300}});
     counter.push([facing,n.frame,n.hp,n.chadDash.phase,n.airDash,n.isCross,n.gravityEnabled,n.energy]);
    }
    if(a.active!=="dash")break;
   }
   runs.push({facing,rows,events});
  }
  const a=source(1),rejects=[
   G.stepChadGroundDash({...entry,chadAirDashClip:{}},a,{},input,c),G.stepChadGroundDash(entry,{...a,move:{...a.move}}, {},input,c),
   G.stepChadGroundDash(entry,{...a,energy:29.999,energyOverLoad:true},{},input,c),G.stepChadGroundDash(entry,a,{},input,{...c,mode:12}),
   G.stepChadGroundDash(entry,a,{},input,{...c,stage:{...S.XIANSHI_STAGE}}),G.stepChadGroundDash(entry,a,{}, {...input,down:true},c)];
  const exact=G.stepChadGroundDash(entry,{...a,energy:30,energyOverLoad:false},{},input,c),over=G.stepChadGroundDash(entry,{...a,energy:29.999,energyOverLoad:false},{},input,c);
  entry.dispose();return {runs,counter,rejects,exact:[exact.energy,exact.energyOverLoad],over:[over.energy,over.energyOverLoad]};
 });
 assert.deepEqual(r.counter,[[-1,859,960,"hurt",false,false,true,70],[1,859,960,"hurt",false,false,true,70]]);assert(r.rejects.every(x=>x===null));assert.deepEqual(r.exact,[0,false]);assert.deepEqual(r.over,[0,true]);
 for(const {facing,events,rows} of r.runs){
  assert.deepEqual(events,[["dash-enter",32,true],["dash-launch",33,true],["dash-stop",44,true],["dash-idle",47,true]]);
  assert.equal(rows[0][5],70);assert.equal(rows[0][6],0);assert(rows.every(x=>x[2]===rows[0][2]));assert(rows.some(([f,,,vx,,,,hit,,cross])=>f===33&&vx===facing*18&&hit===false&&cross));
  assert(rows.some(([f,,,,state,,,hit,dx,cross])=>f===44&&state===0&&hit===true&&dx===9&&!cross));
  assert.equal(rows.at(-1)[0],67);assert.equal(rows.at(-1)[6],0);assert(Math.abs(rows.at(-1)[1]-rows[0][1]-facing*211.5)<1e-7);
 }
 console.log(JSON.stringify(r.runs.map(({facing,events,rows})=>({facing,events,dx:rows.at(-1)[1]-rows[0][1],y:rows[0][2],last:rows.at(-1)}))));
}finally{await b.close();}
