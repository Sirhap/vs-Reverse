import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-juggo-up-u.mjs",base).href);
 const r=await page.evaluate(async()=>{
  const M=await import("./original-stock-juggo.mjs"),J=await import("./stock-juggo-first-j.mjs"),U=await import("./stock-juggo-up-u.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [p,chain,wrong]=await Promise.all([M.loadOriginalJuggoUpU(),M.loadOriginalJuggoChain(),M.loadOriginalJuggoNeutralU()]),cfg={stage},out=[],denied=[],i={up:true,skill:true};
  for(const face of [-1,1])for(const phase of [false,true]){
   const a={id:"juggo",actorSymbol:505,slot:"p2",active:"move",pose:"idle",frame:1,actionState:0,x:500,y:570,facing:face,vecX:0,vecY:0,alive:true,grounded:true};
   const tick=(s,animation)=>U.tickJuggoUpU(p,s?{...a,...s,active:"juggo-up-u",juggoUpU:s}:a,i,{...cfg,animation});
   let s=tick(null,phase),gain=0,cues=[],active=[],min=570,from,first,states=[];
   for(let k=0;k<75&&s.phase==="acting";k++){
    gain+=s.qiDelta;if(s.soundFrame)cues.push(s.soundFrame);const h=U.readJuggoUpUHitVO(p,s);if(h)active.push([s.frame,h]);
    if(s.frame===467)from=[s.x,s.y,s.vecX,s.vecY];states.push([s.frame,s.actionState,s.shadow]);min=Math.min(min,s.y);
    const half=tick(s,false);if(half.qiDelta||half.soundFrame)throw Error("cue replay");
    if(s.frame===467)first=[half.x-s.x,half.y-s.y,half.vecX,half.vecY];s=tick(half,true);
   }
   if(s.frame!==59||s.phase!=="fall"||s.jumpTimes!==2||s.actionState!==0||s.vecX!==0||!s.inAir)throw Error("no native F487 → fall "+JSON.stringify(s));out.push({face,phase,gain,cues,active,min,from,first,states,end:[s.x,s.y]});
   const js=(s,opt={})=>J.stepJuggoFirstJ(s,{animation:true,chainPack:chain,...opt}),seek=(s,f)=>{for(let n=0;s.frame!==f&&n<65;n++)s=js(s);return s;},as=s=>({...a,...s,active:"candidate-j",candidateJ:s});
   const j=J.enterJuggoFirstJ(a,{attack:true},{alive:true,grounded:true}),j1=seek(j,126),j2=seek(js(j1,{input:{attack:true}}),147),j3=js(j2,{input:{attack:true}}),early=seek(j3,173),grant=seek(j3,174),late=seek(grant,179);
   const yes=U.tickJuggoUpU(p,as(grant),i,cfg),walk=U.tickJuggoUpU(p,{...a,pose:"walk",frame:10,vecX:7*face},i,cfg);
   if(yes?.from!=="砍3"||Math.abs(yes.x-grant.x-grant.vecX*.5)>1e-9||walk?.x!==500+3.5*face)throw Error("real grants");
   const actual=tick(null,false),standing={...a,...actual,active:"juggo-up-u",juggoUpU:actual};
   denied.push(...[j1,j2,early,late].map(q=>!U.tickJuggoUpU(p,as(q),i,cfg)),!U.tickJuggoUpU(p,{...as(grant),candidateJ:{...grant}},i,cfg),
    ...[{actorSymbol:425},{slot:"p1"},{grounded:false},{inAir:true},{alive:false},{active:"hurt"}].map(v=>!U.tickJuggoUpU(p,{...a,...v},i,cfg)),
    ...[{skill:true},{up:true},{...i,down:true},{...i,attack:true}].map(v=>!U.tickJuggoUpU(p,a,v,cfg)),!U.tickJuggoUpU(wrong,a,i,cfg),
    U.tickJuggoUpU(p,standing,i,{...cfg,worldRan:false})===actual,!U.readJuggoUpUHitVO(p,{...actual}));
  }
  p.dispose();chain.dispose();wrong.dispose();return {out,denied};
 });
 assert(r.denied.every(Boolean));for(const q of r.out){
  assert.equal(q.gain,5);assert.deepEqual(q.cues,[467,471]);assert.deepEqual(q.from,[500,570,10*q.face,-13]);assert.deepEqual(q.first,[5*q.face,-6.5,9.5*q.face,-12.5]);
  assert(q.min<490&&q.end[1]<570);assert(q.states.every(([f,state,shadow])=>state===(f<480?11:40)&&shadow===(f>=467&&f<480)));
  assert.deepEqual(q.active.map(x=>x[0]),[470,471,472,475,476,477]);
  for(const [f,vo] of q.active){const first=f<475;assert.deepEqual(vo,{id:first?"zh3":"zh32",power:first?100:80,hitType:first?3:0,hitx:first?10:-15,hity:first?-10:10,hurtTime:first?500:0,hurtType:first?0:1,isBreakDef:false});}
 }console.log(JSON.stringify({routes:r.out.length,denied:r.denied.length,paths:r.out.map(q=>[q.face,q.phase,q.first,q.min,q.end])}));
}finally{await b.close();}
