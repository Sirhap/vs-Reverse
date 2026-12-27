import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{const p=await b.newPage();await p.goto(new URL("index.html",url).href);
 const r=await p.evaluate(async()=>{
  const S=await import("./core/stock-ichigo-down-transform.mjs"),A=await import("./core/original-stock-ichigo-half-transform.mjs"),M=await import("./core/original-stock-ichigo-xuhua-half.mjs"),next=await M.loadOriginalIchigoXuhuaHalfMotion(),q=await A.loadOriginalStockIchigoHalfTransform(next);
  const held={down:true,attack:true,jump:true},base={id:"ichigo",slot:"p1",actorSymbol:642,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",frame:1,actionState:0,qi:300,x:460,y:570,facing:1,vecX:0,vec2X:0},jk=(a=base,i=held)=>S.pollIchigoDownTransform(q,a,i,{enabled:true});
  const early={...base,active:"attack",pose:"attack",actionState:10,actionLabel:"砍1",frame:128};
  const rejected=[jk({...base,pose:"walk",frame:10}),jk({...early,frame:129}),jk({...base,actorSymbol:1168}),jk({...base,inAir:true}),jk(base,{...held,down:false}),jk(base,{...held,up:true}),jk(base,{...held,jump:false})].every(x=>x===null);
  let s=jk().state,s0=s,events=[],privateWall=0,t=0;while(s.pose!=="idle"&&t++<220){
   if(s.casterOnly)privateWall++;if(S.stepIchigoDownTransform(q,s,{paused:true,animation:true})!==s)throw Error("pause mutated");
   s=S.stepIchigoDownTransform(q,s,{worldRan:!s.casterOnly,animation:t%2===0});
   for(const e of s.events)events.push([s.actor,s.frame,e.type,e.id??e.face??e.y??e.color??null,e.pcm?.length??null,s.casterOnly,s.allowBeHit]);
  }
  const failure=jk({...base,qi:299.999}),earlyOK=jk(early).state.events[0].from;next.dispose();const revoked=S.stepIchigoDownTransform(q,s0,{animation:true})===null;q.dispose();
  return {rejected,earlyOK,failure:[failure.consumed,failure.reason],events,privateWall,initial:[s0.frame,s0.qi,s0.actionState],end:[s.outer,s.actor,s.frame,s.actionState,s.allowBeHit],revoked};
 });assert(r.rejected&&r.revoked);assert.equal(r.earlyOK,"early-j1");assert.deepEqual(r.failure,[true,"insufficient-qi"]);assert.deepEqual(r.initial,[1101,0,50]);assert.equal(r.privateWall,100);assert.deepEqual(r.end,[4,1855,1,0,true]);
 assert.deepEqual(r.events.map(e=>e.slice(0,5)),[[642,1102,"cut-in",11,null],[642,1103,"voice",613,29372],[1855,1048,"handoff",null,null],[1855,1049,"voice",613,29372],[1855,1049,"shake",4,null],[1855,1049,"shine",16711680,null],[1855,1074,"end-shake",null,null],[1855,1075,"resume",null,null],[1855,1,"stand",null,null]]);
 console.log(JSON.stringify(r));
}finally{await b.close();}
