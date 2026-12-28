import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e);if(!e?.zyUpU||!h)throw Error("native upper U");
  const rows=[];
  for(const d of [-1,1])for(const route of ["wu-wj","wu-jump","j3-jump"])for(const edge of route==="j3-jump"?[192,193,200,201]:[438,439,452]){
   const mk=(id,x,dir,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
   let a=mk("ichigo",500+d*160,-d,"p1"),s=mk("sasuke_zy",500,d,"p2"),hold=0,world=0,issued=false,accepted=null,stageFrames=[];
   for(let wall=1;wall<300;wall++){
    if(hold>0&&--hold>0)continue;world++;
    const c={stage,mode:40,tick:world,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    let input=route==="j3-jump"?{attack:world===3||s.frame>=139&&s.frame<144||s.frame>=160&&s.frame<167}:{up:world===3,skill:world===3};
    const request=!issued&&s.frame===edge;if(request){issued=true;input=route==="wu-wj"?{up:true,attack:true}:{jump:true};}
    const p1=h.stepActor(a,s,{},c),p2=h.stepActor(s,p1,input,c);
    if(request)accepted={frame:p2.frame,pose:p2.pose,active:p2.active,state:p2.actionState,old:s.frame,x:p2.x,qi:p2.qi};
    const pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;if(r.contacts.length)hold=r.freeze;
    if(issued)stageFrames.push(s.frame);
   }
   if(!accepted)throw Error("not issued "+route+" "+edge);
   rows.push({d,route,edge,accepted,frames:[...new Set(stageFrames)]});
  }
  e.dispose();return rows;
 });console.log(JSON.stringify(out));
 for(const r of out){const accepted=r.route==="j3-jump"?r.edge>=193&&r.edge<201:r.edge>=439;assert.equal(r.route==="wu-wj"?r.accepted.active==="zy-up-j":r.accepted.pose==="jump",accepted,JSON.stringify(r));}
}finally{await b.close();}
