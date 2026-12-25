import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("assets/stock-renji-ground-u/manifest.json",url).href);
 const proof=await p.evaluate(async root=>{
  const src=await import(root+"original-stock-renji.mjs"),j=await import(root+"stock-renji-first-j.mjs"),m=await import(root+"stock-renji-ground-u.mjs");
  const first=await src.loadOriginalRenjiFirstJ(),chain=await src.loadOriginalRenjiJ23({firstJ:first}),pack=await src.loadOriginalRenjiGroundU({j23:chain});
  const a={id:"renji",actorSymbol:696,x:300,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0},opt={alive:true,grounded:true},traces=[];
  for(const facing of [1,-1])for(const direction of ["neutral","up"]){
   let s=m.enterRenjiGroundU(pack,{...a,facing},{skill:true,up:direction==="up"},opt),events=[],hits=[],grants=[];
   for(let i=0;i<90&&s.pose!=="idle";i++){
    const animated=i%2===1;s=m.stepRenjiGroundU(pack,s,{animation:animated});
    if(!animated)continue;
    if(s.soundFrame||s.qiDelta)events.push([s.frame,s.qiDelta,s.soundFrame]);
    const hit=m.readRenjiGroundUHitVO(pack,s);if(hit)hits.push([s.frame,hit]);
    if([309,313,314,401,410,411,413,418].includes(s.frame))grants.push([s.frame,s.actionState,s.upFollowGrant,s.bishaGrant,s.dashGrant,s.jumpGrant]);
   }
   traces.push({direction,facing,events,hits,grants,final:[s.frame,s.pose,s.x],copy:m.readRenjiGroundUHitVO(pack,{...s})});
  }
  const route=frame=>{
   let s=m.enterRenjiGroundU(pack,a,{skill:true},opt);
   while(s.frame<frame)s=m.stepRenjiGroundU(pack,s,{animation:true});
   return m.stepRenjiGroundU(pack,s,{animation:true,input:{skill:true,up:true}});
  };
  const switched=route(309),late=route(314),grants=[];
  for(const frame of [137,156,162,185]){
   let s=j.enterRenjiFirstJ(a,{attack:true},opt);
   while(s.frame!==frame)s=j.stepRenjiFirstJ(s,{animation:true,chainPack:chain,input:frame>143&&s.frame===137||frame>=185&&s.frame===156?{attack:true}:{}});
   grants.push([frame,...[false,true].map(up=>!!m.enterRenjiGroundU(pack,s,{skill:true,up},{...opt,chain:s})),!!m.enterRenjiGroundU(pack,s,{skill:true},{...opt,chain:{...s}})]);
  }
  const walk={...a,pose:"walk",frame:12,vecX:8};
  const walkGrant=[false,true].map(up=>!!m.enterRenjiGroundU(pack,walk,{skill:true,up},opt));
  const rejected=[m.enterRenjiGroundU(pack,a,{skill:true,down:true},opt),m.enterRenjiGroundU(pack,a,{skill:true,attack:true},opt),m.enterRenjiGroundU({},a,{skill:true},opt)];
  pack.dispose();chain.dispose();first.dispose();return {traces,switched:[switched.direction,switched.frame,switched.qiDelta,switched.soundFrame],late:[late.direction,late.frame],grants,walkGrant,rejected};
 },root);
 for(const t of proof.traces){
  assert.deepEqual(t.final,[1,"idle",300]);assert.equal(t.copy,null);
  if(t.direction==="neutral"){
   assert.deepEqual(t.events,[[295,5,null],[297,0,297],[299,0,299]]);
   assert.deepEqual(t.hits.map(x=>x[0]),[301,302]);
   assert.deepEqual(t.hits[0][1],{id:"zh1",power:80,hitType:6,hitx:2,hity:2,hurtTime:400,hurtType:0,isBreakDef:false});
   assert.deepEqual(t.grants,[[309,11,true,false,false,false],[313,11,true,false,false,false],[314,40,false,false,false,false]]);
  }else{
   assert.deepEqual(t.events,[[381,5,381],[383,0,383],[391,0,391],[397,0,397],[405,0,405]]);
   assert.deepEqual(t.hits.map(x=>x[0]),Array.from({length:28},(_,i)=>383+i));
   assert.deepEqual(t.hits[0][1],{id:"zh3",power:20,hitType:1,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
   assert.deepEqual(t.grants,[[401,11,false,true,false,false],[410,11,false,true,false,false],[411,40,false,false,false,false],[413,40,false,false,true,true],[418,40,false,false,true,true]]);
  }
 }
 assert.deepEqual(proof.switched,["up",381,5,381]);assert.deepEqual(proof.late,["neutral",315]);
 assert.deepEqual(proof.grants,[[137,false,false,false],[156,true,true,false],[162,false,false,false],[185,false,false,false]]);
 assert.deepEqual(proof.walkGrant,[true,true]);assert.deepEqual(proof.rejected,[null,null,null]);
 console.log(JSON.stringify({traces:proof.traces.map(t=>({...t,hits:t.hits.map(([f,h])=>[f,h.id,h.power])})),...Object.fromEntries(Object.entries(proof).filter(([k])=>k!=="traces"))}));
}finally{await browser.close();}
