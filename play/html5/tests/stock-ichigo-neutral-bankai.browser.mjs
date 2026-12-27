import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH,args:["--disable-gpu","--disable-dev-shm-usage"]});
try{
 const p=await b.newPage();await p.goto(new URL("index.html",url).href);const r=await p.evaluate(async()=>{
  const A=await import("./core/original-stock-ichigo-bankai-transform.mjs"),M=await import("./core/stock-ichigo-neutral-bankai.mjs"),
   next=await(await import("./core/original-stock-ichigo-wanjie.mjs")).loadOriginalIchigoWanjieMotion(),pack=await A.loadOriginalStockIchigoBankaiTransform(next);
  const input={attack:true,jump:true},stand={id:"ichigo",slot:"p1",actorSymbol:642,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",frame:1,actionState:0,qi:300,x:230,y:570,facing:-1,vecX:-6,vec2X:2},early={...stand,active:"attack",pose:"attack",frame:127,actionState:10,actionLabel:"砍1"};
  const ask=(a=stand,h=input,settings={})=>M.pollIchigoNeutralBankai(pack,a,h,{enabled:true,...settings});
  const denied=[ask({...stand,alive:false}),ask({...stand,grounded:false}),ask({...stand,inAir:true}),ask({...stand,actorSymbol:1168}),ask({...stand,pose:"walk",frame:10}),ask({...early,frame:129}),ask({...stand,active:"guard"}),ask({...stand,active:"attack"}),ask(stand,{attack:true}),ask(stand,{jump:true}),ask(stand,{...input,up:true}),ask(stand,{...input,down:true}),ask(stand,input,{paused:true}),ask(stand,input,{worldRan:false})].every(v=>v===null);
  const accepted=[ask({...early,frame:127}),ask({...early,frame:128})].map(v=>v.state.events[0].from);
  const failed=[ask({...stand,qi:299.999}),ask({...early,qi:0}),ask(early,{...input,up:true})].map(q=>[q.consumed,q.state,q.reason]);
  const start=ask(),s0=start.state;if(!M.isIchigoNeutralBankai(s0,pack))throw Error("initial provenance");
  let s=s0,worldBefore=0,privateWall=0,transfer=null,freezeAt=null,end=null;const events=[],voices=[];
  let wall=0;while(s.pose!=="idle"&&wall++<380){
   const was=s.casterOnly,run=!was;
   if(was)privateWall++;else worldBefore++;
   if(M.stepIchigoNeutralBankai(pack,s,{paused:true,worldRan:false,animation:true})!==s)throw Error("pause moved owner");
   const prior=s;s=M.stepIchigoNeutralBankai(pack,s,{worldRan:run,animation:wall%2===0});
   if(was&&s.x!==prior.x)throw Error("private velocity moved");
   for(const e of s.events){
    events.push([s.actor,s.frame,e.type]);if(e.type==="voice")voices.push([e.id,e.pcm.length]);
    if(e.type==="cut-in")freezeAt=[e.face,e.effect,e.sound,s.allowBeHit,s.casterOnly];
    if(e.type==="handoff")transfer=[e.fromFrame,s.outer,s.actor,s.frame,s.actionState,s.qi,s.x];
    if(e.type==="resume")end=[s.frame,s.allowBeHit,s.actionState,s.casterOnly];
   }
  }
  const forged=M.stepIchigoNeutralBankai(pack,{...s0},{animation:true})===null&&M.stepIchigoNeutralBankai({...pack},s0)===null;
  const invalid=M.stepIchigoNeutralBankai(pack,s,{animation:true})===null;next.dispose();const revoked=M.stepIchigoNeutralBankai(pack,s0,{animation:true})===null;pack.dispose();
  return {denied,accepted,failed,entered:[s0.x,s0.vec2X,s0.qi],events,voices,transfer,end,freezeAt,privateWall,worldBefore,final:[s.outer,s.actor,s.pose,s.frame,s.actionState,s.allowBeHit],forged,invalid,revoked};
 });
 assert(r.denied&&r.forged&&r.invalid&&r.revoked);assert.deepEqual(r.accepted,["early-j1","early-j1"]);assert.deepEqual(r.failed,[[true,null,"insufficient-qi"],[true,null,"insufficient-qi"],[true,null,"missing-label"]]);assert.deepEqual(r.entered,[228,1.1,0]);assert.deepEqual(r.voices,[[601,81489],[1134,34919]]);
 assert.deepEqual(r.freezeAt,[11,841,4,false,true]);assert.deepEqual(r.transfer.slice(0,6),[1091,3,1168,912,50,0]);assert.deepEqual(r.end,[959,false,50,false]);assert.deepEqual(r.final,[3,1168,"idle",1,0,true]);assert.equal(r.privateWall,264);
 assert.deepEqual(r.events.map(e=>e[2]),["cut-in","voice","shine","shake","handoff","shake","voice","end-shake","resume","stand"]);console.log(JSON.stringify(r));
}finally{await b.close();}
