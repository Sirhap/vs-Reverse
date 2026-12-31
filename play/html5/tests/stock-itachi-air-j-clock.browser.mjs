// Independent original #566 J. No actor-frame injection: start with a native
// jump poll and carry its spent allowance through the public landing clock.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await page.goto(new URL("core/stock-itachi-air-j.mjs",url).href);
 const results=await page.evaluate(async()=>{
  const {loadOriginalItachiAirJ}=await import("./original-stock-itachi.mjs"),A=await import("./stock-itachi-air-j.mjs");
  const {createJumpPreviewState,stepJumpPreview}=await import("./jump-preview-state.mjs"),{createStockWalk}=await import("./stock-walk.mjs");
  const {XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),p=await loadOriginalItachiAirJ(),results=[];
  for(const face of [-1,1])for(const phase of [false,true]){
   const cfg=t=>({tick:t,world:t,worldRan:true,animation:(t%2===0)===phase,stage,targetX:face===1?800:100});
   let t=0,m=createJumpPreviewState(createStockWalk("itachi",{x:520,y:570,facing:face}));
   const actor=move=>({...move.actor,move,id:"itachi",actorSymbol:566,active:"move",slot:"p2",alive:true});
   if(A.enterItachiAirJ(p,actor(m),{attack:true},cfg(1)))throw Error("ground");
   while(++t<100){m=stepJumpPreview(m,{jump:t===2},cfg(t));if(m.jumpState?.phase==="rise"&&m.actor.y<470)break;}
   const a=actor(m);if(t===100||a.move.jumpState.airHitTimes!==1||a.move.jumpState.jumpTimes!==1)throw Error("native jump");
   const c=cfg(++t);
   if(A.enterItachiAirJ({...p},a,{attack:true},c)||A.enterItachiAirJ(p,{...a,move:{...m}},{attack:true},c)||
      A.enterItachiAirJ(p,a,{skill:true},c)||A.enterItachiAirJ(p,a,{attack:true},{...c,actionEnabled:false}))throw Error("false entry");
   let s=A.enterItachiAirJ(p,a,{attack:true},c),list=[],cues=[],fire=[],grants=new Set(),first,firstHit;
   if(!s||s.frame!==80+Number(c.animation)||s.airHitTimes!==0||s.jumpTimes!==0||s.isApplyG)throw Error("clock entry");
   const origin=[s.x,s.y],snap=(s,c)=>{
    if(s.soundFrame)cues.push(s.soundFrame);
    if(s.skillGrant)grants.add(s.frame);
    if(s.frame===83&&s.soundFrame==null&&c.animation&&(s.vecX!==-face||s.vecY!==-3||s.dampingX!==.2||s.dampingY!==.2))throw Error("raw motion");
    list=A.advanceItachiAirShots(p,list,s,c);
    if(s.fireFrame){const q=list.at(-1);
     fire.push([s.fireFrame,q.profile.hitVO.id,q.x-s.x,q.y-s.y,q.velocity*face,q.velocityY,q.ttl]);
     if(A.advanceItachiAirShots(p,[],s,c).length)throw Error("same callback refired");
     if(!first)first=q;
     const r=q.profile.rect,left=q.x+(face===1?r.x:-r.x-r.width),right=left+r.width,top=q.y+r.y;
     const target=gap=>({slot:"p1",canBeHit:true,body:{left:right+gap,right:right+gap+20,top,bottom:top+r.height}});
     if(A.collideItachiAirShot(p,q,target(0),c)||A.collideItachiAirShot(p,q,target(.001),c)||
        A.collideItachiAirShot(p,q,{...target(-.001),slot:"p2"},c)||A.collideItachiAirShot(p,{...q},target(-.001),c))throw Error("edge/source");
     const h=A.collideItachiAirShot(p,q,target(-.001),c);
     if(!h||h.gain!==3||h.shot.frame!==8||h.hit.hitVO.hurtTime!==500||h.hit.hitVO.power!==30||h.hit.hitVO.hitType!==1||
        A.collideItachiAirShot(p,h.shot,target(-.001),c))throw Error("contact");
     firstHit??=h.shot;
    }
   };
   while(s.phase==="air-j"&&t<220){const c=cfg(t);
    if(A.stepItachiAirJ(p,s,{...c,worldRan:false})!==s||A.stepItachiAirJ(p,{...s},c))throw Error("pause/clone");
    snap(s,c);s=A.stepItachiAirJ(p,s,cfg(++t));
   }
   if(s.phase!=="return"||s.move.actor.frame!==56||s.move.jumpState.airHitTimes!==0)throw Error("F94 idle/fall");
   const end=[s.move.actor.x,s.move.actor.y];let move=s.move;
   if(A.enterItachiAirJ(p,actor(move),{attack:true},cfg(t+1)))throw Error("spent");
   while(++t<300&&move.actor.pose!=="idle")move=stepJumpPreview(move,{},cfg(t));
   if(move.actor.pose!=="idle"||move.actor.y!==570)throw Error("natural landing");
   let one=[first],peak=[0,0],travel=[];
   for(let i=1;i<90&&one.length;i++){
    one=A.advanceItachiAirShots(p,one,null,cfg(++t));if(!one.length)break;const q=one[0];
    if(q.phase==="flight"){peak=[Math.max(peak[0],face*q.velocity),Math.max(peak[1],q.velocityY)];if(i===39)travel=[face*(q.x-first.x),q.y-first.y];}
   }
   let hit=[firstHit],tails=[];while(hit.length&&tails.length<20){tails.push(hit[0].frame);hit=A.advanceItachiAirShots(p,hit,null,{...cfg(++t),animation:true});}
   if(tails.join()!=="8,9,10,11,12")throw Error("hit removal");
   results.push({face,phase,cues,fire,grants:[...grants],origin,end,peak,travel});
  }return results;
 });
 for(const r of results){
  assert.deepEqual(r.cues,[84,88,91]);assert.deepEqual(r.grants,[91,92,93]);assert.deepEqual(r.peak,[20,10]);
  for(const [i,[f,id,x,y,vx,vy,ttl]] of r.fire.entries()){
   assert.equal(f,i===0?84:87);assert.equal(id,i===0?"tk":"tk2");
   assert(Math.abs(x-(.4+r.face*((i===0?3.05:5.55)+.5)))<1e-8&&Math.abs(y-((i===0?-16.25:-11.55)-23.25+.5))<1e-8);
   assert.deepEqual([vx,vy,ttl],[1.5,1.5,299]);
  }
  assert.equal(r.fire.length,2);assert(r.end[1]<r.origin[1]);assert(Math.abs(r.end[0]-r.origin[0]+1.5*r.face)<1e-8);
 }
 console.log(JSON.stringify(results));
}finally{await b.close();}
