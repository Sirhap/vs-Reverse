import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e);if(!e?.zyUpU||!h)throw Error("native upper U");
  const rows=[];
  for(const d of [-1,1])for(const [route,lo,hi] of [["j2-dash",160,166],["j3-dash",193,200],["wj-dash",230,238],["sj-dash",266,270],["u-dash",331,342]])for(const edge of [lo-1,lo,hi,...(route==="u-dash"?[]:[hi+1])]){
   const mk=(id,x,dir,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
   let a=mk("ichigo",500+d*160,-d,"p1"),s=mk("sasuke_zy",500,d,"p2"),hold=0,world=0,issued=false,accepted=null,stageFrames=[],liveShotQi=[],rollbacks=[];
   for(let wall=1;wall<300;wall++){
    if(hold>0&&--hold>0)continue;world++;
    const c={stage,mode:40,tick:world,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    let input=route.startsWith("j")?{attack:world===3||s.frame>=139&&s.frame<144||route==="j3-dash"&&s.frame>=160&&s.frame<167}:route==="wj-dash"?{up:world===3,attack:world===3}:route==="sj-dash"?{down:world===3,attack:world===3}:{skill:world===3};
    const request=!issued&&s.frame===edge;if(request){issued=true;input={dash:true};}
    const beforeQi=s.qi,p1=h.stepActor(a,s,{},c),p2=h.stepActor(s,p1,input,c);
    if(request)accepted={frame:p2.frame,pose:p2.pose,active:p2.active,state:p2.actionState,old:s.frame,x:p2.x,qi:p2.qi};
    const pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;if(r.contacts.length)hold=r.freeze;
    if(issued){stageFrames.push(s.frame);if(p2.qi+1e-9<beforeQi)rollbacks.push([beforeQi,p2.qi,s.frame]);if(r.contacts.some(h=>h.detachedSymbol===615))liveShotQi.push([s.frame,p2.qi,s.qi]);}
   }
   if(!accepted)throw Error("not issued "+route+" "+edge);
   rows.push({d,route,edge,accepted,liveShotQi,rollbacks,frames:[...new Set(stageFrames)]});
  }
  e.dispose();return rows;
 });console.log(JSON.stringify(out));
 const edges={"j2-dash":[160,166],"j3-dash":[193,200],"wj-dash":[230,238],"sj-dash":[266,270],"u-dash":[331,342]};
 for(const r of out){const [lo,hi]=edges[r.route],ok=r.edge>=lo&&r.edge<=hi;assert.deepEqual(r.rollbacks,[],"detached bullet Qi lost "+r.route);assert.equal(r.accepted.active==="dash",ok,JSON.stringify(r));if(r.route==="u-dash"&&r.edge===331)assert(r.liveShotQi.some(([f,pre,post])=>f>=18&&f<30&&post===pre+2),"true detached hit during native dash");if(ok){assert.equal(r.accepted.state,15);assert(r.frames.includes(22)&&r.frames.includes(25)&&r.frames.includes(1));}}
}finally{await b.close();}
