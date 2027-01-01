import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",q=>new URL(q.request().url()).origin===url.origin?q.continue():q.abort());
 await p.goto(new URL("core/stock-temari-up-j.mjs",url).href);
 const rows=await p.evaluate(async()=>{
  const T=await import("./original-stock-temari.mjs"),R=await import("./stock-rooftop-rival-first-j.mjs"),U=await import("./stock-temari-up-j.mjs");
  const [pack,down,chain]=await Promise.all([T.loadOriginalTemariUpJ(),T.loadOriginalTemariDownJ(),T.loadOriginalTemariChain()]),input={attack:true,up:true},out=[];
  for(const facing of [-1,1]){
   const a={id:"temari",slot:"p2",actorSymbol:505,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,frame:1,x:400,y:570,facing,vecX:0,vecY:0},enter=(actor=a,i=input,p=pack)=>U.enterTemariUpJ(p,actor,i);
   for(const patch of [{actorSymbol:999},{id:"juggo"},{slot:"p1"},{inAir:true,grounded:false},{pose:"walk",frame:15,vecX:8*facing}])if(enter({...a,...patch}))throw Error("wrong actor");
   for(const i of [{attack:true},{attack:true,down:true},{...input,left:true},{...input,right:true},{...input,jump:true},{...input,skill:true},{...input,super:true}])if(enter(a,i))throw Error("wrong input");
   if(enter(a,input,{...pack})||enter(a,input,down))throw Error("wrong source");
   let j=R.enterRooftopRivalFirstJ(a,{attack:true},{alive:true,grounded:true});
   while(j.frame<184)j=R.stepRooftopRivalFirstJ(j,{animation:true,chainPack:chain});
   j=R.stepRooftopRivalFirstJ(j,{input:{attack:true},chainPack:chain});while(j.frame<214)j=R.stepRooftopRivalFirstJ(j,{animation:true,chainPack:chain});
   if(enter({...a,...j,active:"candidate-j",candidateJ:j}))throw Error("J2 doesn't grant W+J");
   const walk=enter({...a,pose:"walk",frame:12,vecX:9*facing});
   if(!walk||walk.x!==400+4.5*facing||walk.vecX!==0)throw Error("walk source");
   for(const start of [enter(),walk]){
    const q={face:facing,from:start.from,qi:[],cues:[],launch:[],bodyless:[],hit:[],end:[]};
    for(let s=start;s.pose!=="idle";s=U.stepTemariUpJ(pack,s,{animation:true})){
     if(U.stepTemariUpJ(pack,s,{worldRan:false})!==s)throw Error("frozen clock");
     if(s.frame===285)q.launch.push([s.frame,s.vecX,s.dampingX]);
     if(s.frame<285&&s.vecX!==0)throw Error("premature movement");
     if(s.qiDelta)q.qi.push([s.frame,s.qiDelta]);if(s.soundFrame)q.cues.push(s.soundFrame);
     if(!pack.bodyArea(s.frame,s.x,s.y,s.facing))q.bodyless.push(s.frame);
     const hit=U.readTemariUpJHitVO(pack,s);if(hit){q.hit.push([s.frame,hit.power,hit.hitType,hit.hitx,hit.hity,hit.hurtType,hit.isBreakDef]);if(U.readTemariUpJHitVO(pack,{...s}))throw Error("unsigned hit");}
     if(s.frame===300||s.frame===309)q.end.push([s.frame,s.actionState]);
    }out.push(q);
   }
  }pack.dispose();down.dispose();chain.dispose();return out;
 });
 for(const r of rows){assert.deepEqual(r.qi,[[280,10]]);assert.deepEqual(r.cues,[280,285]);assert.deepEqual(r.launch,[[285,9*r.face,.9]]);assert.deepEqual(r.bodyless,[285,286,287,288,289,290]);assert.deepEqual(r.hit,[287,288,289].map(f=>[f,100,5,10,-10,0,true]));assert.deepEqual(r.end,[[300,40],[309,40]]);}
 assert.equal(rows.length,4);console.log(JSON.stringify(rows));
}finally{await b.close();}
