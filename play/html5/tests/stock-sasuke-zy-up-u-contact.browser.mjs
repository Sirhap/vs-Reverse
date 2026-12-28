import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e);if(!e?.zyUpU||!h)throw Error("native upper U source");
  const rows=[];
  for(const d of [-1,1])for(const route of ["stand","wj","wj-empty","j3"]){
   const mk=(id,x,dir,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
   let a=mk("ichigo",500+d*(["stand","wj-empty"].includes(route)?160:30),-d,"p1"),s=mk("sasuke_zy",500,d,"p2"),hold=0,world=0,fired=false,launch=null,rootFrames=[],hrows=[];
   for(let wall=1;wall<400;wall++){
    if(hold>0&&--hold>0)continue;world++;
    const c={stage,mode:40,tick:world,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    const input=route==="stand"?{up:!fired&&world===3,skill:!fired&&world===3}:route.startsWith("wj")?{up:!fired&&(world===3||s.frame===230),attack:!fired&&world===3,skill:!fired&&s.frame===230}:{up:!fired&&s.frame===193,attack:!fired&&(world===3||s.frame>=139&&s.frame<144||s.frame>=160&&s.frame<167),skill:!fired&&s.frame===193};
    const p1=h.stepActor(a,s,{},c),p2=h.stepActor(s,p1,input,c);if(p2.active==="zy-up-u")fired=true;
    const pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;
    if(s.zyUpUChildren?.length&&!launch)launch=s.zyUpUChildren[0];
    if(r.contacts.length){hrows.push(...r.contacts);hold=r.freeze;}
    rootFrames.push(s.frame);
   }
   rows.push({d,route,launch,hits:hrows.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.detachedSymbol??null,h.sourceQi??null]),qi:s.qi,targetQi:a.qi,targetHp:a.hp,frames:[...new Set(rootFrames)],bullets:s.zyUpUChildren?.length??0});
  }
  e.dispose();return rows;
 });console.log(JSON.stringify(out));
 for(const r of out){assert(r.launch&&r.launch.symbol===764&&r.launch.frame===2);assert.equal(r.bullets,0);const hits=r.hits.filter(h=>h[3]===764);assert.equal(hits.length,r.route==="wj"?0:1);if(hits.length)assert.equal(hits[0][4]?.gain,13);assert(r.frames.includes(424)||r.frames.includes(425));assert(r.frames.includes(452));}
}finally{await b.close();}
