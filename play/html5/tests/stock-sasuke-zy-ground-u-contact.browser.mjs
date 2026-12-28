import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e);if(!e?.zyGroundU||!h)throw Error("native U source");
  const rows=[];
  for(const d of [-1,1])for(const route of ["stand","j1","j2"]){
   const mk=(id,x,dir,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
   let a=mk("ichigo",500+d*(route==="stand"?100:30),-d,"p1"),s=mk("sasuke_zy",500,d,"p2"),hold=0,world=0,fired=false,launch=null,rootFrames=[],hrows=[];
   for(let wall=1;wall<400;wall++){
    if(hold>0&&--hold>0)continue;world++;
    const c={stage,mode:40,tick:world,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    const input=route==="stand"?{skill:!fired&&world===3}:route==="j1"?{attack:!fired&&world===3,skill:!fired&&s.frame===139}:{attack:!fired&&(world===3||s.frame>=139&&s.frame<144),skill:!fired&&s.frame===160};
    const p1=h.stepActor(a,s,{},c),p2=h.stepActor(s,p1,input,c);if(p2.active==="zy-ground-u")fired=true;
    const pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;
    if(s.zyBullets?.length&&!launch)launch=s.zyBullets[0];
    if(r.contacts.length){hrows.push(...r.contacts);hold=r.freeze;}
    rootFrames.push(s.frame);
   }
   rows.push({d,route,launch,hits:hrows.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.detachedSymbol??null,h.sourceQi??null]),qi:s.qi,targetQi:a.qi,targetHp:a.hp,frames:[...new Set(rootFrames)],bullets:s.zyBullets?.length??0});
  }
  e.dispose();return rows;
 });console.log(JSON.stringify(out));
 for(const r of out){assert(r.launch&&r.launch.symbol===615&&r.launch.frame===2);assert.equal(r.bullets,0);const bullets=r.hits.filter(h=>h[3]===615);assert(bullets.length>0&&bullets.length<=4);assert(bullets.every(h=>h[4]?.gain===2));const j=r.hits.filter(h=>h[0]==="k1"||h[0]==="k2").reduce((n,h)=>n+(h[0]==="k1"?30:40),0);assert(Math.abs(r.qi-(5+bullets.length*2+j*.17))<1e-6);}
}finally{await b.close();}
