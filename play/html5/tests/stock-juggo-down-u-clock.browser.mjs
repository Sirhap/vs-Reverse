import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-juggo-down-u.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-juggo.mjs"),S=await import("./stock-juggo-down-u.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const pack=await M.loadOriginalJuggoDownU(),wrong=await M.loadOriginalJuggoNeutralU(),out=[],denied=[],range=[];const i={down:true,skill:true};
  const W={stage,worldRan:true,animation:true},t={id:"ichigo",slot:"p1",alive:true,frame:1,cachedBodyFrame:1,hitGap:0,canBeHit:true,isAllowBeHit:true,x:500,y:570};
  for(const face of [-1,1])for(const mode of ["miss","blocked","stale","no-owner","hit"]){
   const a={id:"juggo",slot:"p2",actorSymbol:505,alive:true,active:"move",actionState:0,pose:"idle",frame:1,x:500,y:570,grounded:true,vecX:0,vecY:0,facing:face};
   let z=S.enterJuggoDownU(pack,a,i),gain=0,cues=[],token=null,tu=null;
   function step(opts={}){z=S.stepJuggoDownU(pack,z,{...W,...opts});if(z.cue)cues.push(z.cue);gain+=z.qiDelta;return z;}
   const actor=()=>({...a,...z});const seek=f=>{let k=100;while(z.frame!==f&&k--)step();if(z.frame!==f)throw Error("cannot reach "+f);};
   seek(378);tu=S.spawnJuggoAttacker(pack,z,actor(),{...t,x:500+face*125},101);
   if(S.spawnJuggoAttacker(pack,z,actor(),t,102))throw Error("duplicate original spawn");
   const pos0=[tu.x,tu.y];const marks=[],damages=[],raw=(q)=>pack.attackerMark(q.symbol,q.frame,q.x,q.y,q.facing);
   let m0={};
   for(let k=0;k<15;k++){
    const prior=tu;if(!tu)throw Error("early retire");if(tu.frame===15)m0={xy:[tu.x,tu.y],f:tu.frame};tu=S.advanceJuggoAttacker(pack,tu,{...W,targetHurt:mode==="stale"?null:token,ownerAvailable:mode!=="no-owner"});step();
    if(tu.rename){if(mode!=="hit")throw Error("unearned F415");step({animation:false,branch:tu.rename});}
    const b=raw(tu);
    if(!b)continue;marks.push([tu.frame,b.name]);const body={x:b.x+b.width-.125,y:b.y+.1,width:2,height:2};
    if(S.sampleJuggoAttacker(pack,tu,t,{...body,x:b.x+b.width},W))throw Error("edge-only contact");
    const sample=S.sampleJuggoAttacker(pack,tu,t,body,W);if(!sample)throw Error("exact overlap did not sample");
    if(Math.abs(sample.rect.width-.125)>1e-6)throw Error("wrong intersection");
    damages.push([sample.hitVO.id,sample.hitVO.power,sample.hitVO.hitType]);
    if(sample.hitVO.id==="zh2"){
     const event={kind:mode==="blocked"?"block":"hit",attacker:"p2",target:"p1",id:"zh2",detachedSymbol:213};
     if(mode!=="miss")token=S.recordJuggoTuHurt(pack,sample,event);
     denied.push(!S.recordJuggoTuHurt(pack,{...sample},event),!S.recordJuggoTuHurt(wrong,sample,event),!S.recordJuggoTuHurt(pack,sample,{...event,target:"p2"}));
    }
    if(S.advanceJuggoAttacker(pack,prior,{...W,worldRan:false})!==prior)throw Error("frozen child advanced");
   }
   if(mode!=="hit"){if(tu.frame!==49||z.frame===415)throw Error("no true miss");let retired;for(let f=50;f<=56;f++){tu=S.advanceJuggoAttacker(pack,tu,W);if(!tu)retired=f;}seek(407-1);step();out.push({face,mode,pos0,marks,damages,m0,cues,gain,retired,end:z.frame});continue;}
   if(z.frame!==415)throw Error("confirmed original did not branch");seek(425);
   let shot=S.spawnJuggoAttacker(pack,z,actor(),t,200);const born=[shot.x,shot.y];const tick=(s,o={})=>S.advanceJuggoAttacker(pack,s,{...W,...o});
   shot=tick(shot);const first=[shot.frame,shot.vecX,shot.allowCrossMapXY];for(let f=3;f<=5;f++)shot=tick(shot);
   for(let k=0;k<6;k++)shot=tick(shot);const held=[shot.frame,shot.stopped,shot.childAge,shot.x,shot.y];
   const geom=raw(shot),ahead=shot.vecX*.5;const next={x:geom.x+ahead+geom.width-.125,y:geom.y+.1,width:2,height:2};
   const empty=tick(shot,{animation:false,targetBody:{...next,x:geom.x+ahead+geom.width}});if(empty.frame!==5)throw Error("edge activated original checker");
   shot=tick(shot,{animation:false,targetBody:next});const hit=[shot.frame,shot.vecX,shot.cue,shot.rename];
   tu=tick(tu,{animation:false,bow:shot});if(tu.frame!==70)throw Error("tu bow not resumed");shot=tick(shot);const box=raw(shot),sample=S.sampleJuggoAttacker(pack,shot,t,box,W);
   if(sample?.hitVO.id!=="zh22"||!sample.hitVO.isBreakDef)throw Error("real kuwu hit required");
   let retired;for(let f=8;f<=18;f++){shot=tick(shot);if(!shot)retired=f;}
   const resume=step({animation:false,branch:{label:"招22"}});if(resume.frame!==425)throw Error("forged follow");seek(463);step();
   out.push({face,mode,pos0,marks,damages,m0,cues,gain,retired,end:z.frame,born,first,held,hit,last:[sample.hitVO.power,sample.hitVO.hitType]});
   for(const dx of [-80,0,49,50,250,500,501,800]){let s=S.enterJuggoDownU(pack,a,i);while(s.frame!==378)s=S.stepJuggoDownU(pack,s,W);
    const child=S.spawnJuggoAttacker(pack,s,{...a,...s},{...t,x:a.x+face*dx},300+dx);range.push([face,dx,child.x]);}
   denied.push(...[{slot:"p1"},{actorSymbol:425},{grounded:false},{pose:"walk",vecX:face*7,frame:10},{inAir:true},{active:"candidate-j",frame:147},{alive:false}].map(q=>!S.enterJuggoDownU(pack,{...a,...q},i)),!S.enterJuggoDownU(wrong,a,i),
    !S.enterJuggoDownU(pack,a,{...i,attack:true}),!S.enterJuggoDownU(pack,a,{...i,up:true}),!S.enterJuggoDownU(pack,a,i,{enabled:false}),!S.stepJuggoDownU(pack,{...z},W));
  }
  pack.dispose();wrong.dispose();return {out,denied,range};
 });
 assert(result.denied.every(Boolean));for(const r of result.out){
  assert.deepEqual(r.pos0,[500+r.face*125,568.6]);assert.deepEqual(r.m0,{xy:[500+r.face*125,570],f:15});assert.equal(r.gain,10);assert.equal(r.end,1);
  assert.deepEqual(r.marks.map(v=>v[0]),[2,3,4,5,6,7,8,9,13,14,15]);assert(r.damages.slice(0,8).every(v=>v.join()==="zh21,10,2")&&r.damages.slice(8).every(v=>v.join()==="zh2,50,3"));
  if(r.mode!=="hit"){assert.equal(r.retired,56);assert.deepEqual(r.cues,[365,375,378]);continue;}
  assert.deepEqual(r.cues,[365,375,378,424]);assert.equal(r.retired,18);assert(Math.abs(r.born[0]-(500+r.face*45.45-.65))<1e-7&&Math.abs(r.born[1]-493.4)<1e-7);
  assert.deepEqual(r.first,[2,30*r.face,true]);assert.equal(r.held[0],5);assert.equal(r.held[1],true);assert(r.held[2]>=10);assert.deepEqual(r.hit,[6,0,160,"bow"]);assert.deepEqual(r.last,[120,7]);
 }
 for(const [d,delta,x] of result.range)assert.equal(x,500+d*Math.min(500,Math.max(50,delta)));
 console.log(JSON.stringify({routes:result.out.length,denied:result.denied.length,ranges:result.range.length,summary:result.out.map(q=>[q.face,q.mode,q.cues,q.first,q.hit,q.retired])}));
}finally{await browser.close();}
