import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const rows=await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import(location.href),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e=await R.loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),h=H.createTrainingCandidateHooks(e),out=[];
  for(const face of [-1,1])for(const kind of ["pure","post-air","too-early","floor","roof"]){
   const roof=kind==="roof",x=roof?(face===1?180:835):500;
   let w=D.createLocalDuel({mode:40,fightTime:-1,stage,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"kenpachi",{...pos,x:pos.slot==="p2"?x:x+(roof?90:30)*face,facing:pos.slot==="p2"?face:-face}),hp:1000,hpMax:1000,energy:100,energyMax:100,qi:0,fzqi:100})});
   let air=false,landing=false,follow=[],events=[],hits=[],second=false,drop=false,min=570,early=false;
   for(let n=0;n<480;n++){
    const a=w.p2,m=a.move?.evidence,i={};
    if(kind==="floor"){if(n===18){i.down=true;i.jump=true;}if(n>42)break;}
    else{
     if(n===18)i.jump=true;
     if(kind==="post-air"&&!air&&a.inAir&&a.y<550&&a.move?.jumpState?.phase==="rise"){i.attack=true;air=true;}
     if((kind==="pure"||kind==="post-air")&&!landing&&a.move?.jumpState?.landingAttackGranted&&a.frame===65){i.attack=true;landing=true;}
     if(kind==="too-early"&&!early&&a.move?.jumpState?.phase==="landing"&&!a.move.jumpState.landingAttackGranted){i.attack=true;early=true;}
     if(roof&&a.pose==="idle"&&!second&&Math.abs(a.y-stage.floors[face===1?0:1].y)<1e-8){second=true;}
     if(roof&&second&&!drop){i.jump=true;if(m?.event==="air-launch")drop=true;}
     if(roof&&drop&&!landing&&a.pose==="idle"&&a.y<550){i.down=true;i.jump=true;landing=true;}
    }
    const prev=a;w=D.stepLocalDuel(w,[{},i],h);const cur=w.p2;min=Math.min(min,cur.y);
    if(cur.move?.evidence?.event&&cur.move!==prev.move)events.push([cur.move.evidence.event,cur.frame,cur.move.evidence.jumpTimes,+cur.y.toFixed(1)]);
    if(cur.active==="candidate-j"&&cur.active!==prev.active)follow.push([prev.frame,cur.frame,prev.pose,cur.pose]);
    for(const c of w.contacts)hits.push([c.id,c.sourceFrame,c.hpAfter]);
   }
   out.push({face,kind,air,landing,early,second,drop,events,follow,hits,min:Math.round(min*10)/10,y:w.p2.y});
  }
  e.dispose();return out;
 });
 for(const r of rows){console.log(JSON.stringify(r));if(r.kind==="floor"){assert(!r.events.some(e=>e[0]==="drop"));assert.equal(r.y,570);continue;}
  if(r.kind==="roof"){assert(r.second&&r.drop&&r.landing);const ids=r.events.map(x=>x[0]);assert(ids.includes("air-launch")&&ids.includes("drop"));assert.equal(r.y,570);assert(r.min<320);continue;}
  if(r.kind==="too-early"){assert(r.early);assert(!r.follow.length);assert(!r.hits.length);continue;}
  assert(r.landing);assert.equal(r.follow.length,1);assert.equal(r.follow[0][0],65);assert([136,137].includes(r.follow[0][1]));assert.equal(r.follow[0][2],"jump");
  if(r.kind==="pure"){assert.deepEqual(r.hits,[["k1",137,960]]);}else{assert(r.air);assert(r.hits.some(x=>x[0]==="tk"));assert(r.hits.some(x=>x[0]==="k1"));}
 }
}finally{await b.close();}
