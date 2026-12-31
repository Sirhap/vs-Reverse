import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await page.goto(new URL("core/stock-itachi-air-u.mjs",url).href);
 const results=await page.evaluate(async()=>{
  const M=await import("./original-stock-itachi.mjs"),U=await import("./stock-itachi-air-u.mjs"),J=await import("./stock-itachi-air-j.mjs");
  const {createJumpPreviewState,stepJumpPreview}=await import("./jump-preview-state.mjs"),{createStockWalk}=await import("./stock-walk.mjs");
  const {XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),p=await M.loadOriginalItachiAirU(),j=await M.loadOriginalItachiAirJ(),out=[];
  for(const face of [-1,1])for(const route of ["low","high","chain"]){
   const cfg=(t,animation=t%2===0)=>({tick:t,world:t,worldRan:true,animation,airJumpEnabled:true,stage,targetX:face===1?950:0});
   let t=0,m=createJumpPreviewState(createStockWalk("itachi",{x:520,y:570,facing:face})),twice=false;
   const actor=move=>({...move.actor,move,id:"itachi",actorSymbol:566,active:"move",slot:"p2",alive:true});
   if(U.enterItachiAirU(p,actor(m),{skill:true},cfg(1),j))throw Error("floor");
   while(++t<130){
    const again=route==="high"&&!twice&&m.jumpState?.phase==="descent"&&m.jumpState.jumpGranted;twice||=again;
    m=stepJumpPreview(m,{jump:t===2||again},cfg(t));
    if(route==="high"?twice&&m.actor.y<315:m.jumpState?.phase==="rise"&&m.actor.y<(route==="low"?530:475))break;
   }
   if(t===130)throw Error("failed native takeoff "+route+" "+m.actor.y);
   let a=actor(m),grants=[];
   if(route==="chain"){
    let jstate=J.enterItachiAirJ(j,a,{attack:true},cfg(++t));
    while(jstate.frame<91){const actor={...a,frame:jstate.frame,itachiAirJ:jstate,active:"itachi-air-j",x:jstate.x,y:jstate.y};
     if(U.enterItachiAirU(p,actor,{skill:true},cfg(t),j))throw Error("ungranted at "+jstate.frame);
     jstate=J.stepItachiAirJ(j,jstate,cfg(++t));
    }
    a={...a,frame:jstate.frame,itachiAirJ:jstate,active:"itachi-air-j",x:jstate.x,y:jstate.y};
    if(U.enterItachiAirU(p,{...a,itachiAirJ:{...jstate}},{skill:true},cfg(t),j)||U.enterItachiAirU(p,a,{skill:true},cfg(t),{...j}))throw Error("forged combo");
    grants=[jstate.frame,jstate.airHitTimes];
   }
   if(U.enterItachiAirU({...p},a,{skill:true},cfg(t),j)||U.enterItachiAirU(p,a,{skill:true},{...cfg(t),actionEnabled:false},j)||U.enterItachiAirU(p,a,{attack:true},cfg(t),j))throw Error("bad admission");
   if(route!=="chain"&&U.enterItachiAirU(p,a,{skill:true,attack:true},cfg(t),j))throw Error("free J priority");
   const start=++t;let s=U.enterItachiAirU(p,a,{skill:true},cfg(t,false),j);
   if(!s||s.frame!==98||!s.slowStart||s.vecX!==-face||s.vecY!==-5||s.dampingY!==.5||s.jumpTimes||s.airHitTimes)throw Error("F98");
   const evidence={route,face,grants,at:[s.x,s.y],land:[],cues:[],qi:[],frames:[],hold:[],states:[]};let prev=s;
   while(s.phase!=="idle"&&t-start<220){
    ++t;const age=t-start,anim=age<=30?age%3===0:(age-30)%2===0,c={...cfg(t,anim),speedPlus:age<30?1/3:.5};
    if(U.stepItachiAirU(p,s,{...c,worldRan:false})!==s||U.stepItachiAirU(p,{...s},c))throw Error("untrusted tick");
    prev=s;s=U.stepItachiAirU(p,s,c);
    if(s.slowStart)throw Error("slow reissued");
    if(s.soundFrame)evidence.cues.push(s.soundFrame);
    if(s.qiDelta){evidence.qi.push([s.frame,s.qiDelta]);if(s.vecX!==25*face||s.vecY!==10||s.dampingX||s.dampingY||s.touchFloor!=="跳招3"||!s.shadow)throw Error("F104");}
    if(s.frame>=104&&s.frame<=114){const vo=U.readItachiAirUHit(p,s);if(!vo||vo.id!=="tz"||vo.power!==120||vo.hitType!==6||vo.hurtType!==1||vo.hurtTime!==0||vo.isBreakDef)throw Error("source tz");}
    else if(U.readItachiAirUHit(p,s))throw Error("stale tz "+s.frame);
    if(s.frame===114&&prev.frame===114)evidence.hold.push([s.childTick,s.y]);
    if(s.landNow){if(s.inAir||s.shadow||s.vecX||s.vecY||s.airHitTimes!==1||s.jumpTimes!==2||s.frame<116||s.frame>117)throw Error("real floor");evidence.land.push([s.frame,s.x,s.y,prev.frame]);}
    if(!evidence.frames.includes(s.frame))evidence.frames.push(s.frame);
   }
   if(s.phase!=="idle"||!s.controllerOnFloor||s.frame!==1||s.actionState!==0||evidence.land.length!==1)throw Error("no landing "+JSON.stringify(evidence));
   out.push(evidence);
  }return out;
 });
 for(const r of results){assert.deepEqual(r.cues,[99]);assert.deepEqual(r.qi,[[104,5]]);assert(r.frames.includes(103)&&r.frames.at(-1)===1);assert(r.land[0][2]>r.at[1]);if(r.route==="chain")assert.deepEqual(r.grants,[91,0]);}
 assert(results.some(r=>r.hold.length>=3&&new Set(r.hold.map(([child])=>child)).size>=2),"root stop versus child animation");
 assert(results.some(r=>r.land[0][3]<114),"actual ground before root stop");
 console.log(JSON.stringify(results));
}finally{await b.close();}
