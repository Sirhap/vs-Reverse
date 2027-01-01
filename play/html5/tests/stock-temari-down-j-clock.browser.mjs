import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await p.goto(new URL("core/stock-temari-down-j.mjs",url).href);
 const rows=await p.evaluate(async()=>{
  const T=await import("./original-stock-temari.mjs"),R=await import("./stock-rooftop-rival-first-j.mjs"),D=await import("./stock-temari-down-j.mjs");
  const [down,chain]=await Promise.all([T.loadOriginalTemariDownJ(),T.loadOriginalTemariChain()]),input={attack:true,down:true},out=[];
  for(const facing of [-1,1]){
   const a={id:"temari",slot:"p2",actorSymbol:505,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,frame:1,x:400,y:570,facing,vecX:0,vecY:0},enter=(actor=a,i=input,pack=down,c=chain)=>D.enterTemariDownJ(pack,c,actor,i);
   for(const patch of [{actorSymbol:999},{id:"juggo"},{slot:"p1"},{inAir:true,grounded:false},{pose:"walk",frame:15,vecX:9*facing}])if(enter({...a,...patch}))throw Error("ungranted actor");
   for(const i of [{attack:true},{attack:true,up:true},{...input,left:true},{...input,right:true},{...input,jump:true},{...input,skill:true},{...input,super:true}])if(enter(a,i))throw Error("wrong input");
   if(enter(a,input,{...down})||enter(a,input,chain))throw Error("wrong source");
   let j=R.enterRooftopRivalFirstJ(a,{attack:true},{alive:true,grounded:true});
   while(j.frame<184)j=R.stepRooftopRivalFirstJ(j,{animation:true,chainPack:chain});
   const jActor=clock=>({...a,...clock,active:"candidate-j",candidateJ:clock});
   if(enter(jActor(j)))throw Error("J1 has no S+J grant");
   j=R.stepRooftopRivalFirstJ(j,{input:{attack:true},chainPack:chain});
   while(j.frame<213)j=R.stepRooftopRivalFirstJ(j,{animation:true,chainPack:chain});
   if(enter(jActor(j)))throw Error("early");
   j=R.stepRooftopRivalFirstJ(j,{animation:true,chainPack:chain});
   const linked=enter(jActor(j));
   if(!linked||linked.from!=="砍2"||linked.vecX!==0||linked.x!==j.x+j.vecX*.5||
      enter(jActor({...j}))||enter({...jActor(j),frame:213})||enter(jActor(j),input,down,{...chain}))throw Error("unsigned chain");
   while(j.frame<221)j=R.stepRooftopRivalFirstJ(j,{animation:true,chainPack:chain});
   if(enter(jActor(j)))throw Error("late");
   for(const route of [enter(),linked]){
    const q={face:facing,from:route.from,qi:[],cues:[],hit:[],end:[],x:route.x};
    for(let s=route;s.pose!=="idle";s=D.stepTemariDownJ(down,s,{animation:true})){
     if(D.stepTemariDownJ(down,s,{worldRan:false})!==s||s.x!==q.x||s.vecX!==0)throw Error("static frame clock");
     if(s.qiDelta)q.qi.push([s.frame,s.qiDelta]);if(s.soundFrame)q.cues.push(s.soundFrame);
     const hit=D.readTemariDownJHitVO(down,s);if(hit){q.hit.push([s.frame,hit.power,hit.hitType,hit.hitx,hit.hity,hit.hurtType]);if(D.readTemariDownJHitVO(down,{...s}))throw Error("unsigned hit");}
     if(s.frame===357||s.frame===362)q.end.push([s.frame,s.actionState]);
    }out.push(q);
   }
  }down.dispose();chain.dispose();return out;
 });
 for(const r of rows){assert.deepEqual(r.qi,[[329,10]]);assert.deepEqual(r.cues,[330,334]);assert.deepEqual(r.hit,Array.from({length:19},(_,i)=>[334+i,120,3,15,0,1]));assert.deepEqual(r.end,[[357,40],[362,40]]);}
 assert.equal(rows.length,4);console.log(JSON.stringify(rows));
}finally{await b.close();}
