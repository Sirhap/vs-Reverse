import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-juggo.mjs",base).href);
 const r=await page.evaluate(async()=>{
  const M=await import("./original-stock-juggo.mjs"),U=await import("./stock-juggo-neutral-u.mjs"),J=await import("./stock-juggo-first-j.mjs"),D=await import("./stock-juggo-direction-j.mjs");
  const [p,chain,direction]=await Promise.all([M.loadOriginalJuggoNeutralU(),M.loadOriginalJuggoChain(),M.loadOriginalJuggoDirectionJ()]);if(!p||!chain||!direction)throw Error("missing signed group");
  const stage={left:-3000,right:3000,bottom:600,playerBottom:570},rows=[],denied=[],derivations=[];
  const actor=face=>({id:"juggo",actorSymbol:505,active:"move",pose:"idle",frame:1,actionState:0,slot:"p2",alive:true,grounded:true,x:400,y:570,vecX:0,vecY:0,facing:face});
  for(const face of [-1,1])for(const phase of [false,true]){
   const a=actor(face),i={skill:true},start=U.enterJuggoU(p,a,i),c0={stage,animation:phase,tick:0};
   let state=start,active=[],born=[],hitRows=[],gain=0;const retire={};
   for(let tick=0;tick<200;tick++){
    const c={stage,tick,animation:Boolean((tick+Number(phase))%2)};
    if(state.pose==="attack"){state=U.stepJuggoU(p,state,c);gain+=state.qiDelta;}
    active=U.advanceJuggoShots(p,active,state,c);
    for(const q of active){if(q.ttl===119){
     born.push([q.profile.sourceFrame,q.x,q.y,q.velocity,q.ttl,q.frame]);
     const b=q.profile.rect,left=q.x+(face===1?b.x:-b.x-b.width),right=left+b.width,t=q.y+b.y;
     const target=dx=>({slot:"p1",canBeHit:true,body:{left:right+dx,right:right+10,top:t,bottom:t+b.height}});
     const impact=U.collideJuggoShot(p,q,target(-.125),c),edge=U.collideJuggoShot(p,q,{...target(-.125),isTouchSide:true},c);
     if(!impact||!edge)throw Error("no component contact "+JSON.stringify(q));
     hitRows.push([q.profile.sourceFrame,impact.hit.hitVO,impact.hit.rect.width,impact.gain,impact.shot.frame,impact.shot.velocity,edge.shot.velocity]);
     let hit=impact.shot;const fade=[];for(let k=0;k<13&&hit;k++){fade.push([hit.frame,hit.x]);hit=U.advanceJuggoShots(p,[hit],null,{...c,tick:tick+k+1,animation:true})[0];}
     if(fade.map(q=>q[0]).join()!=="6,7,8,9,10,11,12,13,14,15"||fade.some(s=>s[1]!==q.x))throw Error("impact tail");
     denied.push(!U.collideJuggoShot(p,q,target(0),c),!U.collideJuggoShot(p,q,target(.001),c),!U.collideJuggoShot(p,q,target(-.125),{...c,animation:false}),
       !U.collideJuggoShot(p,{...q},target(-.125),c),!U.collideJuggoShot(p,impact.shot,target(-.125),c),!U.collideJuggoShot(p,q,{...target(-.125),canBeHit:false},c),
       U.advanceJuggoShots(p,[],state,c).length===0,U.advanceJuggoShots(p,active,null,{worldRan:false})===active);
    }
    (retire[q.profile.sourceFrame]??=[]).push(q.frame);
    }
   }
   rows.push({face,phase,gain,born,hitRows,retire,end:[state.frame,state.pose]});
  }
  const a=actor(1),i={skill:true},opts={direction},enter=(v,o={})=>U.enterJuggoU(p,v,i,{...opts,...o});
  const j=J.enterJuggoFirstJ(a,{attack:true},{grounded:true,alive:true}),js=s=>J.stepJuggoFirstJ(s,{animation:true,chainPack:chain}),seek=(s,f)=>{for(let k=0;s.frame!==f&&k<80;k++)s=js(s);return s;};
  const j1=seek(j,126),j2=J.stepJuggoFirstJ(j1,{animation:false,input:{attack:true},chainPack:chain}),ready=seek(j2,147);
  const ja=s=>({...a,...s,active:"candidate-j",candidateJ:s}),walk={...a,pose:"walk",frame:15,vecX:7};
  const d=D.enterJuggoDirectionJ(direction,a,{attack:true,down:true}),dr=(s,o)=>D.stepJuggoDirectionJ(direction,s,o);let ds=dr(d,{animation:false});
  ds=dr(ds,{targetBody:direction.checkerArea(ds.frame,ds.x+ds.vecX*.5,ds.y,ds.facing),animation:false});
  for(let k=0;ds.frame!==232&&k<15;k++)ds=dr(ds,{animation:true});
  const da={...a,...ds,active:"juggo-direction-j",juggoDirectionJ:ds};
  for(const v of [walk,ja(ready),da]){const old={...v,vec2X:3,damping2X:.3},n=enter(old);if(!n)throw Error("missing legal transition "+v.frame);const s=U.stepJuggoU(p,n,{animation:true}),s2=U.stepJuggoU(p,s,{animation:false});derivations.push([n.from,v.vecX,s.x-v.x,s.vecX,s.vec2X,s2.x-s.x,s2.vec2X]);}
  const start=enter(a);
  denied.push(!enter({...a,actorSymbol:425}),!enter({...a,slot:"p1"}),!enter({...a,grounded:false}),!enter({...a,active:"hurt"}),!enter({...walk,vecX:6}),
   !enter(ja(j1)),!enter(ja(seek(j2,146))),!enter(ja(seek(j2,152))),!enter({...ja(ready),candidateJ:{...ready}}),!enter({...da,juggoDirectionJ:{...ds}}),
   !enter(da,{direction:chain}),!U.enterJuggoU(chain,a,i),!U.enterJuggoU(p,a,{skill:true,up:true}),!U.enterJuggoU(p,a,{skill:true,down:true}),
   !U.enterJuggoU(p,a,{skill:true,attack:true}),!U.enterJuggoU(p,a,{}),!U.stepJuggoU(p,{...start}),U.stepJuggoU(p,start,{worldRan:false})===start,
   !enter(a,{enabled:false}));
  p.dispose();denied.push(!U.stepJuggoU(p,start));chain.dispose();direction.dispose();return {rows,denied,derivations};
 });
 for(const {face,phase,gain,born,hitRows,retire,end} of r.rows){
  assert.deepEqual(end,[1,"idle"]);assert.equal(gain,5);
  for(const [i,frame] of [314,322].entries()){
   const [f,x,y,v,ttl,child]=born[i];assert.equal(f,frame);assert(Math.abs(x-(400+face*(45.45+10)-.65))<1e-8);assert(Math.abs(y-(i?486.9:491.9))<1e-8);assert.deepEqual([v,ttl,child],[face*20,119,2]);
   const [hf,vo,w,g,impact,velocity,side]=hitRows[i];assert.equal(hf,f);assert.deepEqual(vo,{id:i?"zh11":"zh1",power:50,hitType:i?7:4,hitx:8,hity:0,hurtTime:500,hurtType:i,isBreakDef:false});
   assert(Math.abs(w-.125)<1e-9);assert.deepEqual([g,impact,velocity,side],[5,6,20*face,10*face]);assert.equal(retire[f].length,119);assert.deepEqual(retire[f].slice(0,8),[2,2,3,3,4,4,1,1]);
  }assert.equal(born.length,2);assert.equal(hitRows.length,2);
 }
 assert(r.denied.every(Boolean));assert.deepEqual(r.derivations.map(v=>v[0]),["walk","砍2","砍技12"]);
 for(const [,old,dx,v,v2,nx,n2] of r.derivations){assert(Math.abs(dx-(old+3)*.5)<1e-8);assert.equal(v,0);assert.equal(v2,2.7);assert(Math.abs(nx-1.35)<1e-8);assert(Math.abs(n2-2.4)<1e-8);}
 console.log(JSON.stringify({paths:r.rows.length,born:r.rows.map(v=>v.born),denied:r.denied.length,derivations:r.derivations}));
}finally{await browser.close();}
