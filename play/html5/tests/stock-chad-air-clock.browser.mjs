import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("assets/stock-chad-air/manifest.json",url).href);
 const result=await p.evaluate(async root=>{
  const api=await import(root+"original-stock-chad.mjs"),m=await import(root+"stock-chad-air.mjs"),{createStockJump}=await import(root+"stock-jump.mjs");
  const pack=await api.loadOriginalChadAir(),runs=[];
  const actor=(face,y=200)=>({id:"chad",actorSymbol:541,x:450,y,facing:face,alive:true,active:"move",move:{jumpState:createStockJump("chad",{x:450,y,facing:face,phase:"midair",inAir:true,controllerOnFloor:false,jumpTimes:1,airHitTimes:1})}});
  for(const face of [-1,1])for(const kind of ["j","u","chain","early"]){
   const a=actor(face),isU=kind==="u",s0=m.enterChadAir(pack,a,isU?{skill:true}:{attack:true,right:true});let s=s0;
   const cues=[],hits=[],motions=[],timeline=[];let held=0;
   for(let i=0;i<260&&!["fall","idle"].includes(s.phase);i++){
    const old=s,animation=i%2===1;
    s=m.stepChadAir(pack,s,{right:true,skill:kind==="chain"&&s.skillGrant||kind==="early"&&s.frame===89},{animation});
    if(s.soundFrame)cues.push(s.soundFrame);
    if(s.frame!==old.frame||s.event)timeline.push([s.frame,s.x,s.y,s.phase,s.inAir,s.event]);
    if(s.frame===119&&old.frame===119&&animation)held++;
    if(s.frame!==old.frame&&[81,84,90,108,109,113,114,119,121,129].includes(s.frame))motions.push([s.frame,s.vecX,s.vecY,s.dampingX,s.dampingY,s.qiDelta,s.skillGrant,s.shadow]);
    if(animation){const h=m.readChadAirHitVO(pack,s);if(h&&!hits.some(x=>x[0]===s.frame))hits.push([s.frame,h.id,h.power,h.hitType,h.hity,h.hurtType]);}
    if(m.readChadAirHitVO(pack,{...s}))throw Error("unsigned air hit");
    if(m.stepChadAir(pack,old,{}, {worldRan:false})!==old)throw Error("frozen clock moved");
   }
   runs.push({face,kind,start:[s0.frame,s0.vecY,s0.x,s0.jumpTimes,s0.airHitTimes],end:[s.phase,s.frame,s.y],cues,hits,motions,held,timeline});
  }
  const a=actor(1),neg=[
   m.enterChadAir({...pack},a,{attack:true}),m.enterChadAir(pack,{...a,actorSymbol:999},{attack:true}),
   m.enterChadAir(pack,{...a,y:570},{attack:true}),m.enterChadAir(pack,{...a,chadAirSpent:true},{attack:true}),
   m.enterChadAir(pack,{...a,move:{jumpState:{...a.move.jumpState,airHitTimes:0}}},{skill:true}),m.enterChadAir(pack,a,{super:true})];
  const priority=m.enterChadAir(pack,a,{attack:true,skill:true,super:true});
  // Input during F98 is no longer authorized after idle().
  pack.dispose();return {runs,neg,priority:priority.frame};
 },new URL("core/",url).href);
 assert(result.neg.every(x=>x===null));assert.equal(result.priority,80);
 for(const r of result.runs){
  const jOnly=["j","early"].includes(r.kind),direct=r.kind==="u";
  assert.deepEqual(r.start,direct?[108,-2,450,0,0]:[80,0,450,0,0]);
  assert.equal(r.end[0],jOnly?"fall":"idle");assert.equal(r.end[1],jOnly?67:1);
  assert.deepEqual(r.cues,direct?[112,113,122]:jOnly?[82,83]:[82,83,112,113,122]);
  if(!direct)assert(r.motions.some(([f,x,y,dx,dy])=>f===84&&x===-6*r.face&&y===-6&&dx===.3&&dy===.3));
  if(!jOnly){
   assert(r.motions.some(([f,x,y,dx,dy])=>f===114&&x===12*r.face&&y===12&&dx===0&&dy===0));
   assert(r.held>0);const impact=r.timeline.find(x=>x[0]===121);
   assert(impact&&impact[2]===576&&impact[4]===false&&impact[5]==="floor-impact",JSON.stringify(impact));
   assert(!r.timeline.some(x=>x[0]===120));
   assert(r.hits.some(h=>h[0]===113&&h[1]==="tz1"&&h[2]===20&&h[3]===4));
   assert(r.hits.some(h=>h[0]===123&&h[1]==="tz"&&h[2]===80&&h[3]===5&&h[5]===1));
  }
  if(!direct)assert.deepEqual(r.hits.slice(0,2),[[86,"tk",70,3,3,0],[87,"tk",70,3,3,0]]);
 }
 console.log(JSON.stringify(result.runs.map(({face,kind,start,end,cues,held,hits,motions})=>({face,kind,start,end,cues,held,hits,motions}))));
}finally{await b.close();}
