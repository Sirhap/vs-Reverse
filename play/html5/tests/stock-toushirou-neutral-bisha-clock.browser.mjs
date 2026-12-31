import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const up=process.env.BVN_TOUSHIROU_UPPER_CLOCK==="1";
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-toushirou-neutral-bisha.mjs",url).href);
 const results=await page.evaluate(async up=>{
  const M=await import("./stock-toushirou-neutral-bisha.mjs"),O=await import("./original-stock-toushirou.mjs"),J=await import("./stock-toushirou-first-j.mjs");
  const p=await (up?O.loadOriginalToushirouUpperBisha():O.loadOriginalToushirouNeutralBisha()),chain=await O.loadOriginalToushirouJ23(),results=[];
  for(const facing of [-1,1]){
   const a={id:"toushirou",slot:"p2",actorSymbol:612,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",frame:1,
    actionState:0,x:410,y:570,facing,vecX:0,vecY:0,qi:100};
   const enter=(actor={},key={},opts={})=>M.enterToushirouBisha(p,{...a,...actor},{super:true,up,...key},opts);
   const denied=[{qi:99},{qi:NaN},{slot:"p1"},{id:"toushirou_wanjie"},{actorSymbol:894},{alive:false},{grounded:false},{inAir:true},{active:"hurt"},{actionState:21},{pose:"jump"}].map(o=>enter(o));
   denied.push(enter({},{up:!up}),enter({},{down:true}),enter({},{super:false}),enter({},{},{enabled:false}),M.enterToushirouBisha({...p},a,{super:true,up}));
   if(denied.some(Boolean))throw Error("unauthorized Bisha");
   const walk=enter({pose:"walk",frame:12,vecX:8*facing,qi:300});
   if(walk.x!==410+4*facing||walk.vecX!==0||walk.qi!==200)throw Error("old walk movement");
   let j=J.enterToushirouFirstJ(a,{attack:true},a);const grants=[];
   while(j.frame<(up?209:162)){
    const from=x=>enter({...x,active:"candidate-j",candidateJ:x});
    if(from(j))grants.push(j.frame);
    if(from({...j}))throw Error("cloned grant");
    j=J.stepToushirouFirstJ(j,{animation:true,chainPack:chain,input:{attack:up&&[156,176].includes(j.frame)}});
   }
   let s=enter(),forged=false;
   try{M.stepToushirouBisha(p,{...s},{animation:true});}catch{forged=true;}
   if(!forged)throw Error("forged clock");
   const hits=[],events=[],bodyless=[],caster=[];
   for(let f=up?581:517;f<=(up?645:573);f++){
    if(s.frame!==f||s.qi!==0||s.actionState!==(up||f<562?12:40)||M.stepToushirouBisha(p,s,{paused:true,animation:true})!==s)throw Error("clock "+f);
    if(s.casterOnly)caster.push(f);
    else if(M.stepToushirouBisha(p,s,{worldRan:false,animation:true})!==s)throw Error("world hold");
    if(!s.bodyWarm)bodyless.push(f);
    if(s.cutInStart||s.cutInEnd||s.shine||s.soundFrame)events.push([f,s.cutInStart,s.cutInEnd,s.shine,s.soundFrame]);
    const actor={...a,...s,cachedBodyFrame:f},mark=p.attackArea(f,s.x,s.y,facing);
    if(mark){
     const sample=(t=mark,n=actor,animation=true)=>M.sampleToushirouBisha(p,s,n,t,{animation});
     const v=sample()?.hitVO;
     if(!v?.isBisha||sample({...mark,x:mark.x+mark.width+1})||sample(mark,{...actor,cachedBodyFrame:null})||sample(mark,actor,false))throw Error("contact "+f);
     hits.push([f,v.id,v.power,v.hitType,v.hitx,v.hity,v.hurtTime,v.hurtType]);
    }
    const half=M.stepToushirouBisha(p,s,{worldRan:!s.casterOnly});
    if(half.frame!==f||half.cutInStart||half.cutInEnd||half.shine||half.soundFrame)throw Error("replay");
    s=M.stepToushirouBisha(p,half,{worldRan:!half.casterOnly,animation:true,x:half.casterOnly?0:half.x});
    if(s.x!==410)throw Error("caster moved");
   }
   if(s.pose!=="idle"||s.frame!==1||s.actionState!==0||s.bodyWarm)throw Error("idle callback");
   results.push({facing,denied:denied.length,grants,hits,events,bodyless,caster});
  }
  p.dispose();chain.dispose();return results;
 },up);
 for(const r of results){
  if(up){
   assert.deepEqual(r.grants,[201,202,203,204,205,206,207]);
   assert.deepEqual(r.caster,Array.from({length:16},(_,i)=>583+i));
   assert.deepEqual(r.bodyless,Array.from({length:19},(_,i)=>582+i));
   assert.deepEqual(r.events,[[583,true,false,null,null],[597,false,false,null,597],[599,false,true,null,null],[600,false,false,6867176,null],[601,false,false,null,601]]);
   assert.deepEqual(r.hits,[604,605,608,609,612,613,616,617,620,621].map(f=>[f,f<608?"sbs1":f<620?"sbs2":"sbs",50,f<608?6:1,10,-3,f<620?500:0,f<620?0:1]));
   continue;
  }
  assert.deepEqual(r.grants,[156,157,158,159,160]);
  assert.deepEqual(r.caster,Array.from({length:13},(_,i)=>521+i));
  assert.deepEqual(r.bodyless,Array.from({length:15},(_,i)=>520+i));
  assert.deepEqual(r.events,[[521,true,false,null,null],[534,false,true,null,null],[536,false,false,null,536],[537,false,false,6867176,null]]);
  assert.deepEqual(r.hits,Array.from({length:25},(_,i)=>i<14?[537+i,"bs",50,4,15,0,400,0]:[537+i,"bs2",100,5,20,0,0,1]));
 }
 console.log(JSON.stringify(results));
}finally{await b.close();}
