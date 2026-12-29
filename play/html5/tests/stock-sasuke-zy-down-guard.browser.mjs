import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e);if(!e?.zyUpU||!h)throw Error("native upper U");
  const rows=[],G=await import("./stock-sasuke-xz-guard.mjs");
  for(const facing of [-1,1])for(const key of ["attack","skill"]){
   const mk=(id,x,d,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:d}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
   let a=mk("ichigo",500+facing*30,-facing,"p1"),s=mk("sasuke_zy",500,facing,"p2"),hit=null,derived=null,fake=null,world=0,hold=0,triedHold=false,issued=false,breakState=null,peak=0;
   for(let wall=1;wall<320;wall++){
    if(hold>0&&--hold>0)continue;world++;
    const c={stage,mode:40,tick:world,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    let i={down:true};if(hit&&s.defenseHiting){i[key]=true;triedHold=true;}else if(hit&&!issued){i[key]=true;issued=true;}
    if(s.frame===796&&!fake)fake=G.hasSasukeXzGuardGrant(e,{...s,xzGuardGrant:{...s.xzGuardGrant}});
    const p1=h.stepActor(a,s,{attack:world===20},c),p2=h.stepActor(s,p1,i,c);
    if(hit&&s.defenseHiting&&p2.active!=="guard")breakState=[s.frame,p2.active];
    if(hit&&issued&&!derived)derived=[p2.active,p2.frame,s.frame,p2.defenseHiting];
    const pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;
    for(const v of r.contacts){if(v.kind==="block")hit=[v.hpAfter,v.energyAfter,v.sourceFrame];}
    if(r.contacts.length)hold=r.freeze;peak=Math.max(peak,s.frame);
   }
   rows.push({facing,key,hit,derived,fake,triedHold,breakState,peak});
  }e.dispose();return rows;
 });console.log(JSON.stringify(out));
 for(const r of out){assert.deepEqual(r.hit,[998,92,131]);assert.equal(r.derived?.[0],r.key==="attack"?"zy-down-j":"zy-down-u");assert.equal(r.breakState,null);assert(r.triedHold);assert.equal(r.fake,false);}
}finally{await b.close();}
