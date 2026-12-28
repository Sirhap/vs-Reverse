import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e);if(!e?.zyDownU||!h)throw Error("native source");
  const rows=[];
  for(const d of [-1,1])for(const route of ["wj","su","sj",...(e.zyGroundU?["u"]:[]),...(e.zyUpU?["wu"]:[])])for(const guarded of route==="wj"||route==="su"?[false,true]:[false]){
   const mk=(id,x,dir,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
   let a=mk("ichigo",500+d*(route==="u"?100:route==="wu"?160:29),-d,"p1"),s=mk("sasuke_zy",500,d,"p2"),hold=0,world=0,hitRows=[];
   for(let wall=1;wall<340;wall++){
    if(hold>0&&--hold>0)continue;world++;
    const c={stage,mode:40,tick:world,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}},press=world===(guarded?21:3);
    const input={attack:press&&["wj","sj"].includes(route),skill:press&&["su","u","wu"].includes(route),up:press&&["wj","wu"].includes(route),down:press&&["sj","su"].includes(route)};
    const p1=h.stepActor(a,s,{down:guarded&&hitRows.length===0},c),p2=h.stepActor(s,p1,input,c),pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);
    a=r.p1;s=r.p2;if(r.contacts.length){hold=r.freeze;hitRows.push(...r.contacts);}
   }
   rows.push({d,route,guarded,qi:s.qi,targetQi:a.qi,targetHp:a.hp,contacts:hitRows.map(q=>[q.id,q.kind,q.hitVO.power,q.hpAfter])});
  }
  e.dispose();return rows;
 });console.log(JSON.stringify(out));
 for(const r of out){const expect=r.route==="wj"||r.route==="su"?25:r.route==="sj"?23.6:r.route==="u"?13:18;assert(Math.abs(r.qi-expect)<1e-8,JSON.stringify(r));assert(r.contacts.length>0);}
}finally{await b.close();}
