import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-toushirou-neutral-bisha.mjs",url).href);
 const rows=await page.evaluate(async()=>{
  const O=await import("./original-stock-toushirou.mjs"),B=await import("./stock-toushirou-neutral-bisha.mjs"),
   A=await import("./stock-toushirou-super-attacker.mjs"),J=await import("./stock-toushirou-first-j.mjs");
  const [p,chain]=await Promise.all([O.loadOriginalToushirouSuperBisha(),O.loadOriginalToushirouJ23()]);
  const out=[];
  for(const facing of [-1,1]){
   const owner={id:"toushirou",slot:"p2",actorSymbol:612,alive:true,grounded:true,active:"move",pose:"idle",frame:1,
    actionState:0,x:410,y:570,facing,vecX:0,vecY:0,qi:300};
   const enter=(a={},key={},opts={})=>B.enterToushirouBisha(p,{...owner,...a},{super:true,down:true,...key},opts);
   const denied=[{qi:299.999},{qi:NaN},{slot:"p1"},{id:"toushirou_wanjie"},{actorSymbol:894},{alive:false},{grounded:false},
    {inAir:true},{active:"hurt"},{actionState:21},{pose:"jump"}].map(o=>enter(o));
   denied.push(enter({},{down:false}),enter({},{super:false}),enter({},{},{enabled:false}),B.enterToushirouBisha({...p},owner,{super:true,down:true}));
   if(denied.some(Boolean))throw Error("bad entry");
   for(const actor of [{pose:"walk",frame:12,vecX:facing*8},{pose:"idle"}]){const w=enter(actor);if(w.qi!==0||w.x!==owner.x+(actor.vecX??0)*.5||w.frame!==653||w.actionState!==13)throw Error("entry");}
   let j=J.enterToushirouFirstJ(owner,{attack:true},owner),grants=[];
   while(j.frame<182){
    const from=x=>enter({...x,active:"candidate-j",candidateJ:x});
    if(from(j))grants.push(j.frame);
    if(from({...j}))throw Error("clone J");
    j=J.stepToushirouFirstJ(j,{animation:true,chainPack:chain,input:{attack:j.frame===156}});
   }
   let s=enter(),attacker=null;
   const events=[],warm=[],caster=[];
   for(let f=653;f<=833;f++){
    if(s.frame!==f||s.qi!==0||s.actionState!==(f<794?13:40)||B.stepToushirouBisha(p,s,{paused:true,animation:true})!==s)throw Error("root "+f);
    if(s.bodyWarm)warm.push(f);
    if(s.casterOnly)caster.push(f);
    else if(B.stepToushirouBisha(p,s,{animation:true,worldRan:false})!==s)throw Error("world hold");
    if(s.cutInStart||s.cutInEnd||s.shine||s.soundFrame||s.slow||s.fireFrame)events.push([f,s.cutInStart,s.cutInEnd,s.shine,s.soundFrame,s.slow?.durationMs??null,s.fireFrame]);
    if(B.readToushirouBishaHit(p,s))throw Error("root attacks");
    if(f===704){
     const a={...owner,...s},target={id:"ichigo",slot:"p1",alive:true,x:410+facing*100,y:570};
     if(A.fireToushirouSuperAttacker(p,{...s},a,target)||A.fireToushirouSuperAttacker(p,s,{...a,actorSymbol:894},target))throw Error("forged");
     attacker=A.fireToushirouSuperAttacker(p,s,a,target);
     if(!attacker||attacker.x!==410+facing*110||attacker.y!==540||A.fireToushirouSuperAttacker(p,s,a,target))throw Error("fire once");
    }
    const half=B.stepToushirouBisha(p,s,{worldRan:!s.casterOnly});
    if(half.frame!==f||half.cutInStart||half.cutInEnd||half.shine||half.soundFrame||half.slow||half.fireFrame)throw Error("replay");
    s=B.stepToushirouBisha(p,half,{animation:true,worldRan:!half.casterOnly});
   }
   if(s.frame!==1||s.pose!=="idle"||s.actionState!==0||s.bodyWarm||!attacker)throw Error("idle");
   const hits=[],shines=[];
   const target={id:"ichigo",slot:"p1",alive:true,frame:1,cachedBodyFrame:1,canBeHit:true,isAllowBeHit:true};
   for(let f=1;f<=89;f++){
    if(attacker.frame!==f||attacker.x!==410+facing*110||attacker.y!==540||A.stepToushirouSuperAttacker(p,attacker,{paused:true,animation:true})!==attacker||
       A.stepToushirouSuperAttacker(p,attacker,{worldRan:false,animation:true})!==attacker||A.stepToushirouSuperAttacker(p,{...attacker},{animation:true}))throw Error("independent clock "+f);
    if(attacker.shine)shines.push(f);
    const box=p.attackerArea(f,attacker.x,attacker.y,facing),sample=(t=target,b=box,animation=true)=>A.sampleToushirouSuperAttacker(p,attacker,t,b,{animation});
    if(box){
     const h=sample(),v=h?.hitVO;if(!v||sample({...target,hitGap:1})||sample({...target,cachedBodyFrame:2})||sample({...target,isAllowBeHit:false})||
       sample(target,{...box,x:box.x+box.width+1})||sample(target,box,false))throw Error("contact "+f);
     hits.push([f,v.id,v.power,v.hitType,v.hitx,v.hity,v.hurtTime,v.hurtType,v.isBreakDef,h.ownerQiGain]);
    }else if(sample())throw Error("blank "+f);
    attacker=A.stepToushirouSuperAttacker(p,attacker,{animation:true});
   }
   if(attacker)throw Error("retire");
   // Re-enter and fire at both X limits and the original asymmetric Y clamp.
   const clamp=[];
   for(const [dx,dy] of [[900,900],[-900,-900]]){
    let z=enter();while(z.frame<704)z=B.stepToushirouBisha(p,z,{animation:true,worldRan:!z.casterOnly});
    const t={id:"ichigo",slot:"p1",alive:true,x:410+facing*dx,y:570+dy};
    const a=A.fireToushirouSuperAttacker(p,z,{...owner,...z},t);clamp.push([a.x,a.y]);
   }
   out.push({facing,grants,events,warm,caster,hits,shines,clamp});
  }
  p.dispose();chain.dispose();return out;
 });
 for(const z of rows){
  assert.deepEqual(z.grants,[176,177,178,179,180,181]);
  assert.deepEqual(z.events,[[656,true,false,null,null,null,null],[665,false,false,null,665,null,null],[701,false,true,null,null,null,null],
   [702,false,false,null,null,500,null],[703,false,false,null,703,null,null],[704,false,false,16777215,null,null,704],[705,false,false,6867176,705,null,null]]);
  assert.deepEqual(z.caster,Array.from({length:45},(_,i)=>656+i));
  assert.deepEqual(z.warm,[653,654,...Array.from({length:28},(_,i)=>700+i)]);
  assert.deepEqual(z.hits,[...Array.from({length:62},(_,i)=>[5+i,"cbs1",10,4,0,0,1000,0,false,1.3]),
    ...Array.from({length:4},(_,i)=>[85+i,"cbs",300,5,0,-10,0,1,true,39])]);
  assert.deepEqual(z.shines,[87]);assert.deepEqual(z.clamp,[[410+400*z.facing,1670],[410,-530]]);
 }
 console.log(JSON.stringify(rows));
}finally{await browser.close();}
