import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/stock-yin-air.mjs",base).href);
 const v=await p.evaluate(async()=>{
  const {loadOriginalYinAir}=await import("./original-stock-yin.mjs"),{createStockJump}=await import("./stock-jump.mjs"),{XIANSHI_STAGE}=await import("./xianshi-stage.mjs");
  const {isYinAirClock,enterYinAir,stepYinAir,sampleYinAir}=await import("./stock-yin-air.mjs");
  const art=await loadOriginalYinAir(),world={animation:false,stage:XIANSHI_STAGE,speedPlus:.5};
  const yes=(v,msg)=>{if(!v)throw Error(msg);},near=(a,b)=>Math.abs(a-b)<1e-7;
  const actor=(f,o={})=>({id:"yin",slot:"p2",actorSymbol:435,alive:true,x:400,y:370,facing:f,active:"move",grounded:false,inAir:true,...o,
   move:{jumpState:createStockJump("yin",{phase:"midair",frame:60,jumpTimes:1,airHitTimes:1,inAir:true,controllerOnFloor:false,vecX:4*f,vecY:-4,facing:f,x:400,y:370,...o})}});
  const tests=[],deny=[];
  for(const face of [-1,1]){
   const A=actor(face),J=enterYinAir(art,A,{attack:true},world);
   yes(isYinAirClock(art,J)&&J.frame===85&&J.jumpTimes===0&&J.airHitTimes===0&&J.actionState===10&&J.vecX===0&&J.vecY===0&&near(J.x,400+2*face)&&near(J.y,368),"J source entry");
   const paused=stepYinAir(art,J,{right:true},{...world,worldRan:false});yes(paused===J,"freeze");
   let q=stepYinAir(art,J,{right:true},world);yes(near(q.x,J.x+5)&&q.facing===face&&q.frame===85,"native absolute steer");
   const Jframes=[],Jhits=[],Jcues=[];
   while(q.phase!=="fall"){
    q=stepYinAir(art,q,{skill:q.frame<93},{...world,animation:true});Jframes.push(q.frame);
    if(q.soundFrame)Jcues.push(q.soundFrame);
    if(q.phase==="air-j"){
     const ar=art.attackArea(q.frame,q.x,q.y,face);
     if(ar){
      const owner={...A,frame:q.frame,cachedBodyFrame:q.frame,x:q.x,y:q.y},h=sampleYinAir(art,q,owner,ar,{animation:true});
      yes(h&&h.hitVO.id==="tk"&&h.hitVO.power===40&&h.hitVO.hitType===4&&h.hitVO.hitx===4&&h.hitVO.hity===8&&h.hitVO.hurtTime===600&&h.hitVO.hurtType===0&&!h.hitVO.isBreakDef,"J signed VO");
      yes(!sampleYinAir(art,q,{...owner,cachedBodyFrame:null},ar,{animation:true})&&!sampleYinAir(art,q,owner,ar,{animation:false})&&!sampleYinAir(art,q,owner,{...ar,x:ar.x+1000},{animation:true}),"contact negative");
      Jhits.push(q.frame);
     }
    }
   }
   yes(q.fromFrame===96&&q.frame===65&&q.vecX===0&&q.actionState===0&&q.falling,"J native fall");
   yes(Jhits.join()==="89,90"&&Jcues.join()==="89","J native frames");
   let chain=J;while(chain.frame<93)chain=stepYinAir(art,chain,{},{...world,animation:true});
   const chained=stepYinAir(art,chain,{skill:true},world);
   yes(chained.frame===105&&chained.phase==="air-u"&&chained.vecY===-2,"native F93 authorized U");
   let u=enterYinAir(art,A,{skill:true},world);yes(u.frame===105&&u.actionState===11&&u.vecY===-2&&u.jumpTimes===0&&u.airHitTimes===0,"U entry");
   const Uframes=[],Uhits=[],Ucues=[],qi=[];let motion=null;
   while(u.phase!=="fall"){
    u=stepYinAir(art,u,{attack:true},{...world,animation:true});Uframes.push(u.frame);
    if(u.qiDelta)qi.push([u.frame,u.qiDelta]);if(u.soundFrame)Ucues.push(u.soundFrame);
    if(u.frame===109)motion=[u.vecX,u.vecY,u.dampingX,u.dampingY];
    if(u.frame===116)yes(u.actionState===40&&!u.skillGrant,"original endAct");
    if(u.phase==="air-u"){
     const ar=art.attackArea(u.frame,u.x,u.y,face);
     if(ar){
      const owner={...A,frame:u.frame,cachedBodyFrame:u.frame,x:u.x,y:u.y},h=sampleYinAir(art,u,owner,ar,{animation:true});
      yes(h&&h.hitVO.id==="tz"&&h.hitVO.power===100&&h.hitVO.hitType===6&&h.hitVO.hitx===10&&h.hitVO.hity===10&&h.hitVO.hurtTime===0&&h.hitVO.hurtType===1&&!h.hitVO.isBreakDef,"U signed VO");Uhits.push(u.frame);
     }
    }
   }
   yes(u.fromFrame===128&&u.frame===65&&u.actionState===0&&u.falling,"U native fall");
   yes(Uhits.join()==="109,110,111,112,113,114"&&Ucues.join()==="109,110"&&JSON.stringify(qi)==="[[106,5]]"&&motion.join()===[-10*face,-10,.5,.5].join(),"U source frame effects");
   // Physical floor reached while air action remains native _doingAirAction; F93 still authorizes U.
   let floor=enterYinAir(art,actor(face,{y:555,vecX:0,vecY:0,gravity:12}),{attack:true},world);
   yes(floor,"near floor valid starting jump");
   while(floor.frame<93)floor=stepYinAir(art,floor,{},{...world,animation:true});
   yes(!floor.inAir&&floor.skillGrant,"physical floor but source still doing J");
   const landChain=stepYinAir(art,floor,{skill:true},world);yes(landChain.frame===105&&landChain.vecY===-2,"original allowed non-idle floor continuation");
   tests.push({face,j:Jframes,hitJ:Jhits,cueJ:Jcues,u:Uframes,hitU:Uhits,cueU:Ucues,qi,motion,floor:floor.y,grant93:chained.frame,landChain:landChain.frame});
   const bad=[enterYinAir(art,{...A,grounded:true,inAir:false},{attack:true},world),enterYinAir(art,{...A,actorSymbol:245},{attack:true},world),
    enterYinAir(art,{...A,yinAirSpent:true},{attack:true},world),enterYinAir(art,actor(face,{airHitTimes:0}),{attack:true},world),
    enterYinAir(art,A,{super:true},world),enterYinAir(art,A,{attack:true},{...world,enabled:false}),enterYinAir(art,A,{attack:true},{...world,worldRan:false}),
    enterYinAir({...art},A,{attack:true},world),sampleYinAir(art,{...J},{...A,frame:85,cachedBodyFrame:85},{x:400,y:370,width:400,height:400},{animation:true})];
   yes(bad.every(x=>x===null),"reject fake/cold/wrong states");deny.push(bad.length);
  }
  art.dispose();return {tests,deny};
 });
 assert.equal(v.tests.length,2);assert.deepEqual(v.deny,[9,9]);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(v));
}finally{await b.close();}
