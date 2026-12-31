import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-toushirou-wankai.mjs",url).href);
 const rows=await page.evaluate(async()=>{
  const O=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs"),M=await import("./stock-toushirou-wankai.mjs"),J=await import("./stock-toushirou-first-j.mjs");
  const [root,first,form,wrong]=await Promise.all([O.loadOriginalToushirouWankai(),O.loadOriginalToushirouFirstJ(),W.loadOriginalToushirouWanjieMotion(),O.loadOriginalToushirouMotion()]);
  const results=[];
  for(const facing of [-1,1]){
   const base={id:"toushirou",actorSymbol:612,slot:"p2",alive:true,grounded:true,inAir:false,active:"move",actionState:0,pose:"idle",frame:1,x:410,y:570,qi:300,vecX:0,vecY:0,facing};
   const enter=(a={},i={},opts={})=>M.enterToushirouWankai(root,first,{...base,...a},{attack:true,jump:true,...i},opts);
   const denied=[{qi:299.999},{qi:NaN},{slot:"p1"},{actorSymbol:894},{id:"toushirou_wanjie"},{alive:false},{grounded:false},{inAir:true},{pose:"walk",frame:13},{active:"hurt"},{active:"toushirou-guard"}].map(a=>enter(a));
   denied.push(enter({},{attack:false}),enter({},{jump:false}),enter({},{up:true}),enter({},{down:true}),enter({},{},{enabled:false}),M.enterToushirouWankai({...root},first,base,{attack:true,jump:true}),M.enterToushirouWankai(root,{...first},base,{attack:true,jump:true}));
   if(denied.some(Boolean))throw Error("denied source");
   let j=J.enterToushirouFirstJ(base,{attack:true},base);const grants=[];
   while(j.frame<=151){
    const a={...j,active:"candidate-j",candidateJ:j};
    if(enter(a))grants.push(j.frame);
    if(enter({...a,candidateJ:{...j}}))throw Error("clone strike");
    j=J.stepToushirouFirstJ(j,{animation:true});
   }
   let s=enter(),events=[],only=[];
   for(let f=1144;f<=1206;f++){
    if(s.frame!==f||s.qi!==0||s.allowBeHit||s.actionState!==50||s.actorSymbol!==612||M.stepToushirouWankai(root,s,{animation:true,paused:true})!==s)throw Error("normal "+f);
    if(s.casterOnly)only.push(f);
    else if(M.stepToushirouWankai(root,s,{animation:true,worldRan:false})!==s)throw Error("root hold");
    if(s.event)events.push([f,s.event]);
    const half=M.stepToushirouWankai(root,s,{worldRan:!s.casterOnly});
    if(half.frame!==f||half.event)throw Error("root repetition");
    s=M.stepToushirouWankai(root,half,{animation:true,worldRan:!half.casterOnly});
   }
   if(s.frame!==1207||s.pose!=="transfer-boundary"||!s.casterOnly||s.event?.actorSymbol!==894||M.enterToushirouWankaiIntro(root,wrong,s)||M.enterToushirouWankaiIntro(root,form,{...s}))throw Error("handoff");
   let t=M.enterToushirouWankaiIntro(root,form,s);if(!t||M.enterToushirouWankaiIntro(root,form,s))throw Error("single handoff");
   const introEvents=[],introOnly=[],bodies=[];
   for(let f=1120;f<=1186;f++){
    if(t.frame!==f||t.qi!==0||t.allowBeHit||t.actionState!==50||t.actorSymbol!==894||t.id!=="toushirou_wanjie"||M.stepToushirouWankaiIntro(form,t,{animation:true,paused:true})!==t)throw Error("intro "+f);
    if(t.casterOnly)introOnly.push(f);
    else if(M.stepToushirouWankaiIntro(form,t,{animation:true,worldRan:false})!==t)throw Error("intro hold");
    if(form.bodyArea(f,t.x,t.y,t.facing))bodies.push(f);
    if(t.event)introEvents.push([f,t.event]);
    const half=M.stepToushirouWankaiIntro(form,t,{worldRan:!t.casterOnly});if(half.frame!==f||half.event)throw Error("intro repetition");
    t=M.stepToushirouWankaiIntro(form,half,{animation:true,worldRan:!half.casterOnly});
   }
   if(t.frame!==1||t.pose!=="idle"||t.actionState!==0||!t.allowBeHit||t.casterOnly)throw Error("idle");
   results.push({facing,grants,events,only,introEvents,introOnly,bodies,contact:{x:t.x,y:t.y,facing:t.facing,qi:t.qi}});
  }
  root.dispose();first.dispose();form.dispose();wrong.dispose();return results;
 });
 for(const r of rows){
  assert.deepEqual(r.grants,[148,149]);
  assert.deepEqual(r.events,[[1147,{type:"start-wankai",face:null}],[1150,{type:"sound",id:610}],[1179,{type:"sound-shake",id:611,x:0,y:3}]]);
  assert.deepEqual(r.only,Array.from({length:60},(_,i)=>1147+i));
  assert.deepEqual(r.introEvents,[[1120,{type:"shine-end-shake",color:16777215}],[1122,{type:"sound",id:666}],[1123,{type:"sound",id:827}],[1166,{type:"sound",id:828}],[1168,{type:"end-wankai"}]]);
  assert.deepEqual(r.introOnly,Array.from({length:48},(_,i)=>1120+i));assert.deepEqual(r.bodies,[]);
  assert.deepEqual(r.contact,{x:410,y:570,facing:r.facing,qi:0});
 }
 console.log(JSON.stringify(rows));
}finally{await browser.close();}
