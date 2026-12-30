import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 page.on("pageerror",e=>errors.push(e.message));await page.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await page.goto(new URL("core/stock-toushirou-air.mjs",base).href);
 const result=await page.evaluate(async()=>{
  const S=await import("./original-stock-toushirou.mjs"),A=await import("./stock-toushirou-air.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs"),{createJumpPreviewState,stepJumpPreview,resumeJumpFromAction}=await import("./jump-preview-state.mjs");
  const {XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),pack=await S.loadOriginalToushirouAir(),wrong=await S.loadOriginalToushirouUpU();
  if(!S.isOriginalToushirouAir(pack))throw Error("source");
  const expect=(v,why)=>{if(!v)throw Error(why);};
  const equal=(a,b)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-8);
  function nativeJump(face){
   let m=createJumpPreviewState(createStockWalk("toushirou",{x:520,y:570,facing:face}));
   for(let t=1;t<100;t++){
    m=stepJumpPreview(m,{jump:t===2},{world:t,animation:t%2===0,stage,targetX:face===1?850:200});
    if(m.jumpState?.inAir&&m.actor.y<480&&m.jumpState.phase==="rise")return m;
   }
   throw Error("native launch not reached");
  }
  const cfg={stage,speedPlus:.5},out=[];
  for(const facing of [1,-1])for(const animation of [false,true]){
   const move=nativeJump(facing),a={...move.actor,actorSymbol:612,slot:"p2",alive:true,active:"move",move};
   const owner=s=>({...a,...s,frame:s.frame,facing:s.facing});
   for(const wrongPack of [wrong,{...pack}])expect(!A.enterToushirouAir(wrongPack,a,{attack:true},cfg),"wrong brand");
   for(const patch of [{actorSymbol:894},{slot:"p1"},{alive:false},{frame:1},{active:"candidate-j"},{move:{jumpState:{...move.jumpState,airHitTimes:0}}}]){
    expect(!A.enterToushirouAir(pack,{...a,...patch},{attack:true},cfg),"wrong/expended grant");
   }
   for(const i of [{},{super:true},{jump:true}])expect(!A.enterToushirouAir(pack,a,i,cfg),"unsupported start");
   expect(!A.enterToushirouAir(pack,a,{attack:true},{...cfg,enabled:false}),"disabled");
   let s=A.enterToushirouAir(pack,a,{attack:true,skill:true},{...cfg,animation}),cues=[],attached=[],gain=0,moves=[],pause=true;
   expect(s.frame===87+Number(animation)&&s.phase==="air-j"&&s.jumpTimes===0&&s.airHitTimes===0,"actual air attack quota/priority");
   function record(q){
    if(q.soundFrame)cues.push([q.soundFrame,pack.sound(q.soundFrame).length]);
    gain+=q.qiDelta;
    if([89,109,127].includes(q.frame))moves.push([q.frame,q.vecX,q.vecY,q.dampingX,q.dampingY]);
    const area=pack.attackArea(q.frame,q.x,q.y,q.facing),h=area&&A.sampleToushirouAirContact(pack,q,owner(q),area);
    if(h){attached.push([q.frame,h.hitVO]);expect(!A.sampleToushirouAirContact(pack,q,owner(q),{...area,x:area.x+area.width+1}),"attached whiff");}
    if(area&&q.bodyWarm)expect(h&&h.rect.width>0,"signed tk contact");
    expect(!A.readToushirouAirHitVO(pack,{...q}),"forged air state");
   }
   while(s.frame<94){
    record(s);expect(!s.skillGrant,"early U grant");
    pause&&=A.stepToushirouAir(pack,s,{skill:true},{...cfg,animation:true,worldRan:false})===s;
    const half=A.stepToushirouAir(pack,s,{skill:true},cfg);
    expect(half.phase==="air-j"&&!half.soundFrame&&!half.qiDelta&&!half.fireFrame,"early/nonanimation U");
    if(s.frame===89)expect(equal([half.x-s.x,half.y-s.y],[6*facing,Math.min(12,s.gravity+.6)*.5]),"raw J movement and source gravity");
    s=A.stepToushirouAir(pack,half,{skill:true},{...cfg,animation:true});
   }
   expect(s.skillGrant&&s.frame===94,"native F94 grant");
   const direct=A.enterToushirouAir(pack,a,{skill:true},{...cfg,animation:false});
   expect(equal([direct.frame,direct.vecX,direct.vecY,direct.airHitTimes,direct.jumpTimes],[103,0,-1,0,0]),"direct Air U");
   const near= A.stepToushirouAir(pack,s,{skill:true},{...cfg,y:stage.playerBottom,animation:false});
   expect(near.phase==="air-u"&&near.frame===103&&!near.inAir,"original floor-action attacking U grant");
   let endJ=s;
   while(endJ.phase==="air-j")endJ=A.stepToushirouAir(pack,endJ,{}, {...cfg,animation:true});
   expect(endJ.frame===68&&endJ.fromFrame===98&&endJ.airHitTimes===0,"J idle native fall");
   const returned=resumeJumpFromAction(move,endJ,200,{fromFrame:endJ.fromFrame,jumpTimes:0,deferLanding:true});
   expect(!A.enterToushirouAir(pack,{...a,...returned.actor,move:returned},{attack:true},cfg),"exhausted post-J air quota");
   s=A.stepToushirouAir(pack,s,{skill:true},cfg);
   expect(equal([s.frame,s.vecX,s.vecY,s.airHitTimes,s.jumpTimes],[103,0,-1,0,0]),"F94 immediate U");
   let bullets=Object.freeze([]),births=[],firstSteps=[],tick=0;
   while(s.phase==="air-u"){
    record(s);tick++;
    const raw=A.fireToushirouShot(pack,s,owner(s),tick);
    if(raw){
     births.push(raw);const spec=pack.shotSpec(raw.sourceFrame);
     expect(equal([raw.x,raw.y],[s.x+facing*spec.matrix[4]/20-.5,s.y+spec.matrix[5]/20-23.45]),"native anchor");
     expect(!A.fireToushirouShot(pack,s,owner(s),tick+1),"duplicate shot");
    }
    bullets=A.advanceToushirouShots(pack,bullets,raw,{...cfg,animation:true,tick});
    if(raw){const q=bullets.find(b=>b.id===raw.id);expect(q,"same-world new shot");firstSteps.push([raw.sourceFrame,q.frame,q.ttl,q.x-raw.x,q.y-raw.y]);}
    const non=A.stepToushirouAir(pack,s,{},cfg);expect(!non.soundFrame&&!non.fireFrame&&!non.qiDelta,"one fire/cue per callback");
    bullets=A.advanceToushirouShots(pack,bullets,null,{...cfg,tick:tick+.5});
    s=A.stepToushirouAir(pack,non,{}, {...cfg,animation:true});
   }
   expect(s.frame===68&&s.fromFrame===142&&s.airHitTimes===0&&s.jumpTimes===0&&s.vecX===0,"U idle native fall");
   expect(births.length===3&&pause,"exact source fire count/pause");
   const wide={x:-10000,y:-10000,width:20000,height:20000},target={id:"ichigo",slot:"p1",alive:true,frame:1,cachedBodyFrame:1};
   const projectileHits=[],loop=[],floor=[],timeouts=[];
   const roomy={...stage,left:-1e6,right:1e6,bottom:1e6,playerBottom:1e6};
   for(const raw of births){
    const m=pack.shotSpec(raw.sourceFrame),q=A.stepToushirouShot(pack,raw,{...cfg,animation:true});
    expect(A.stepToushirouShot(pack,raw,{...cfg,worldRan:false})===raw,"projectile pause");
    expect(!A.sampleToushirouShot(pack,q,target,wide)&&!A.sampleToushirouShot(pack,q,{...target,hitGap:1},wide,{animation:true}),"collision gate");
    expect(!A.sampleToushirouShot(pack,q,target,{x:-1e8,y:-1e8,width:1,height:1},{animation:true}),"projectile whiff");
    const h=A.sampleToushirouShot(pack,q,{...target,isTouchSide:true},wide,{animation:true});
    expect(h&&!A.hitToushirouShot(pack,q,{...h}),"signed detached hit");
    let hit=A.hitToushirouShot(pack,q,h);
    expect(hit.phase==="hit"&&hit.frame===11&&hit.hitsLeft===0&&!A.hitToushirouShot(pack,q,h),"single spent hit");
    expect(!A.sampleToushirouShot(pack,hit,target,wide,{animation:true}),"hit art is not attack");
    projectileHits.push([raw.sourceFrame,h.hitVO,h.ownerQiGain,hit.vx,hit.vy]);
    for(let i=0;i<10;i++)hit=A.stepToushirouShot(pack,hit,{...cfg,animation:true});
    expect(hit===null,"original F21 removal");
    let k=raw;const timeline=[];for(let i=0;i<9;i++){k=A.stepToushirouShot(pack,k,{stage:roomy,animation:true});timeline.push(k.frame);}
    loop.push(timeline);
    let close=raw;for(let i=0;i<100&&close.y+close.vy*.5<=stage.playerBottom;i++)close=A.stepToushirouShot(pack,close,{...cfg});
    expect(close&&close.phase==="flight","before floor");
    const non=A.stepToushirouShot(pack,close,{...cfg,tick:91}),ani=A.stepToushirouShot(pack,close,{...cfg,animation:true,tick:92});
    expect(non.phase==="hit"&&non.frame===11&&non.floorEvent===91&&ani.frame===12&&ani.floorEvent===92,"native floor render before animation");
    floor.push([raw.sourceFrame,non.frame,ani.frame]);
    let expiry=raw;for(let i=0;i<119;i++)expiry=A.stepToushirouShot(pack,expiry,{stage:roomy});
    expect(expiry.ttl===1&&!A.stepToushirouShot(pack,expiry,{stage:roomy}),"original hold 120");
    timeouts.push(expiry);
   }
   const skipped=A.advanceToushirouShots(pack,[timeouts[0],births[1]],null,{stage:roomy,animation:true});
   expect(skipped.length===1&&skipped[0]===births[1],"original live-vector splice skips next callback");
   out.push({facing,animation,cues,attached,gain,moves,firstSteps,projectileHits,loop,floor,births:births.map(q=>[q.sourceFrame,q.vx,q.vy,q.ttl,q.frame]),end:[s.fromFrame,s.frame]});
  }
  pack.dispose();wrong.dispose();return out;
 });
 assert.equal(result.length,4);
 for(const r of result){
  assert.equal(r.gain,5);assert.deepEqual(r.cues,[[89,2778],[104,20160],[106,16256]]);
  assert.deepEqual(r.attached.map(([f])=>f),[91,92,109,110]);
  for(const [,vo] of r.attached)assert.deepEqual(vo,{id:"tk",power:40,hitType:1,hitx:5,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
  assert.deepEqual(r.moves[0],[89,12*r.facing,0,1.2,0]);assert.deepEqual(r.moves[1],[109,-r.facing,-1,0,0]);assert.equal(r.moves[2][0],127);
  assert.deepEqual(r.moves[2].slice(-2),[.1,.1]);
  assert.deepEqual(r.births,[[116,13*r.facing,7,120,1],[118,10*r.facing,10,120,1],[120,7*r.facing,13,120,1]]);
  for(const [f,frame,ttl,dx,dy] of r.firstSteps){assert.equal(frame,2);assert.equal(ttl,119);const birth=r.births.find(q=>q[0]===f);assert(Math.abs(dx-birth[1]*.5)<1e-8&&Math.abs(dy-birth[2]*.5)<1e-8);}
  assert.deepEqual(r.projectileHits.map(([f,vo,qi])=>[f,vo.id,vo.power,vo.hitType,vo.hurtTime,vo.hurtType,qi]),[[116,"tz",100,8,500,1,10],[118,"tz1",100,8,500,1,10],[120,"tz2",100,8,0,1,10]]);
  assert.deepEqual(r.loop,Array(3).fill([2,3,4,5,6,7,8,9,4]));assert.deepEqual(r.floor,[[116,11,12],[118,11,12],[120,11,12]]);assert.deepEqual(r.end,[142,68]);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify(result));
}finally{await b.close();}
