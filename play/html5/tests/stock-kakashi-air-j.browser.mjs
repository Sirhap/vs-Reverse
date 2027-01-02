// Check the same signed hooks as Mode40, including worlds between animation callbacks.
// Physical input, rendering and audio are verified by BVN_KAKASHI_AIR_J=1.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const A=await import("./stock-kakashi-air-j.mjs");
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs");
  const {createTrainingCandidateHooks}=await import(location.href);
  const {createLocalStockActor}=await import("./local-duel-actors.mjs");
  const {XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const entry=await loadOriginalArcadeSecondFighter({id:"kakashi",seat:2,training:true});
  const pack=entry.kakashiAirJ,hook=createTrainingCandidateHooks(entry);
  const check=(v,m)=>{if(!v)throw Error(m)};
  const out=[],camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
  const context=t=>({mode:40,stage,camera,tick:t,outerTick:t,animation:t%2===0,actionEnabled:true});
  const near=(x,y)=>Math.abs(x-y)<1e-8;
  for(let f=81;f<=92;f++){
   const [sx,sy,tx,ty]=f===81?[28581,65253,-235,-325]:[27110,75951,-185,-576];
   const expected={x:(tx-11)/20,y:(ty-464)/20,width:1319*sx/1310720,height:810*sy/1310720};
   for(const face of [-1,1]){
    const r=pack.bodyArea(f,0,0,face);
    check(near(r.x,face===1?expected.x:-expected.x-expected.width)&&near(r.y,expected.y)&&
     near(r.width,expected.width)&&near(r.height,expected.height),"body F"+f);
   }
   const right=pack.attackArea(f,0,0,1),left=pack.attackArea(f,0,0,-1);
   if(right)check(near(right.x+right.width,-left.x)&&right.y===left.y&&
    right.height===left.height&&right.width===left.width,"tk mirror F"+f);
  }
  let disposed;
  try{
   for(const facing of [-1,1])for(const start of [5,7]){
    let a={...createLocalStockActor("kakashi",{slot:"p2",x:600,y:570,facing}),qi:0,actorSymbol:642};
    const b={...createLocalStockActor("ichigo",{slot:"p1",x:600+32*facing,y:570,facing:-facing}),qi:0,actorSymbol:642};
    for(let t=1;t<start;t++){
     const old=a;
     a=hook.stepActor(a,b,{jump:t===1},context(t));
     check(!A.stepKakashiAirJ(pack,old,{attack:true},context(t)),"stale movement");
    }
    const move=a,input={attack:true,[facing===1?"right":"left"]:true},c=context(start);
    const enter=(actor=a,world=c,media=pack)=>A.stepKakashiAirJ(media,actor,input,world);
    for(const bad of [{id:"kakashi_sw"},{actorSymbol:551},{slot:"p1"},{alive:false},{move:{...a.move}},{frame:54},{facing:-facing}])
     check(!enter({...a,...bad}),"invalid actor "+Object.keys(bad));
    for(const bad of [{mode:22},{stage:{...stage}},{actionEnabled:false},{worldRan:false}])
     check(!enter(a,{...c,...bad}),"invalid context");
    check(!enter(a,c,{...pack}),"unsigned pack");
    a=hook.stepActor(a,b,input,c);
    check(a.frame===81&&a.active==="kakashi-air-j","expected F81 at world "+start+" got "+a.frame);
    check(a.x===600+5*facing&&a.vecY===0&&a.jumpTimes===0&&a.airHitTimes===0&&!enter(move),"entry budget");
    const frames=[],grants=[],cues=[];
    for(let t=start;t<start+48;t++){
     const world=context(t);
     if(t>start){
      const old=a.kakashiAirJ;
      a=hook.stepActor(a,b,{attack:!!old},world);
      check(!A.isKakashiAirJ(pack,old),"stale state");
     }
     const s=a.kakashiAirJ;
     if(!s){
      if(a.frame===1)break;
      continue;
     }
     if(frames.at(-1)!==s.frame)frames.push(s.frame);
     if(s.soundFrame)cues.push(s.soundFrame);
     check(A.isKakashiAirJ(pack,s)&&!A.isKakashiAirJ(pack,{...s}),"copied state");
     check(A.stepKakashiAirJ(pack,a,{}, {...world,worldRan:false})===a,"stopped world");
     const hit=pack.attackArea(s.frame,a.x,a.y,facing);
     check(!!hit===(a.frame>=85&&a.frame<=88),"marker");
     if(s.frame===85&&world.animation){
      const body={x:hit.x+hit.width,y:hit.y,width:1,height:1};
      const sample=(target=b,rect=hit)=>A.sampleKakashiAirJ(pack,a,target,rect,world);
      check(!sample(b,body)&&sample(b,{...body,x:body.x-.001}),"edge");
      for(const bad of [{actorSymbol:551},{cachedBodyFrame:0},{hitGap:1},{isTouchSide:true},{hp:30},{grounded:false}])
       check(!sample({...b,...bad}),"unsupported victim");
      const r=hook.resolveContacts(b,a,world);
      check(r.contacts.length===1&&r.p1.hp===970&&Math.abs(r.p2.qi-5.1)<1e-6&&r.p1.qi===2.4,"contact "+JSON.stringify([r.contacts,r.p2.qi,r.p1.qi]));
     }
     if(hit)check(!A.sampleKakashiAirJ(pack,a,b,hit,world),"repeated contact");
     if(A.hasKakashiAirUSkillGrant(pack,s)){
      if(grants.at(-1)!==s.frame)grants.push(s.frame);
      check(!A.consumeKakashiAirUSkillGrant(pack,{...s}),"copied grant");
      if(start===5){
       check(A.consumeKakashiAirUSkillGrant(pack,s)&&!A.consumeKakashiAirUSkillGrant(pack,s),"single-use F89");
       break;
      }
     }else check(!A.consumeKakashiAirUSkillGrant(pack,s),"early grant");
    }
    out.push({facing,start,frames,grants,cues,end:[a.frame,a.y]});
   }
   let actor=createLocalStockActor("kakashi",{slot:"p2",x:600,y:570,facing:1});
   const target=createLocalStockActor("ichigo",{slot:"p1",x:700,y:570,facing:-1});
   for(let t=1;t<=20;t++)actor=hook.stepActor(actor,target,{jump:t===1,attack:t===5},context(t));
   disposed=actor.kakashiAirJ;
   check(A.hasKakashiAirUSkillGrant(pack,disposed),"live grant before disposal");
  }finally{entry.dispose();}
  check(!A.isKakashiAirJ(pack,disposed),"disposed");
  return out;
 });
 console.log(JSON.stringify(proof));
 for(const r of proof){
  assert.deepEqual(r.frames,Array.from({length:r.start===5?9:12},(_,i)=>81+i));
  assert.deepEqual(r.grants,r.start===5?[89]:[89,90,91,92]);
  assert.deepEqual(r.cues,[83]);
  if(r.start===7)assert.deepEqual(r.end,[1,570]);
 }
 for(const file of ["manifest.json","actor.png"]){
  const path="**/stock-kakashi-air-j/"+file;
  await page.route(path,async route=>{
   const response=await route.fetch(),body=await response.body();
   body[body.length-1]^=1;
   await route.fulfill({response,body});
  });
  assert.equal(await page.evaluate(async()=>{
   const {loadKakashiTrainingExtras}=await import("./original-stock-kakashi.mjs");
   const result=await loadKakashiTrainingExtras();result.dispose();return result.ready;
  }),false,file);
  await page.unroute(path);
 }
}finally{await browser.close();}
