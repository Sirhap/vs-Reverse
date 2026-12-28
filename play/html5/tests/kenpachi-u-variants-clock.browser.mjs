import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-kenpachi.mjs"),v=await import("./stock-kenpachi-u-variants.mjs"),j=await import("./stock-first-j.mjs"),stage=(await import("./xianshi-stage.mjs")).XIANSHI_STAGE;
  const groups=["down-u","down-u-21","up-u"],packs=Object.fromEntries(await Promise.all(groups.map(async g=>[g,await m.loadOriginalKenpachiGround(g)]))),out=[];
  const camera={zoom:1,autoZoomMin:1,screenRect:{x:0,y:0,width:800,height:600}};
  for(const face of [-1,1]){
   const a={id:"kenpachi",actorSymbol:503,slot:"p2",active:"move",pose:"idle",frame:1,actionState:0,alive:true,grounded:true,inAir:false,x:400,y:570,facing:face,vecX:0,vecY:0};
   let s=v.enterKenpachiVariant(packs,a,{down:true,skill:true}),rows=[];
   const advance=(q,animation=true)=>v.stepKenpachiVariant(packs[q.group],q,{animation,stage,camera});
   while(s.frame!==374){if(v.hasKenpachiCounterGrant(packs["down-u"],s))throw Error("early guard");s=advance(s);}
   const actor={...a,...s,kenpachiVariant:s};
   const forged=v.triggerKenpachiCounter(packs,s,actor,{...j.readStockFirstJHitVO("ichigo")});
   const real=v.triggerKenpachiCounter(packs,s,actor,j.readStockFirstJHitVO("ichigo"));
   if(forged||real?.frame!==407||real.actionState!==16||real.bodyWarm)throw Error("counter transition");
   let r=real;while(r.frame!==1){r=advance(r);rows.push([r.frame,r.actionState,r.qiDelta,r.soundFrame,r.counterGrant,r.bodyWarm]);}
   const empty=[];while(s.frame!==1){s=advance(s);empty.push([s.frame,s.actionState,s.counterGrant]);}
   let u=v.enterKenpachiVariant(packs,a,{up:true,skill:true}),motion=[],hit=[],landReceipts=0;
   for(let i=0;i<200&&u.phase!=="idle";i++){
    u=advance(u,i%2===0);if(v.isKenpachiVariantFloorReceipt(u))landReceipts++;if(u.phase==="land"&&v.hasKenpachiVariantLandingAttackGrant(u)!==(u.frame>=64&&u.frame<68))throw Error("native landing grant");
    if(motion.at(-1)?.frame!==u.frame){motion.push({frame:u.frame,y:u.y,x:u.x,raw:[u.vecX,u.vecY],damping:[u.dampingX,u.dampingY],phase:u.phase,shadow:u.shadow,body:u.bodyWarm,qi:u.qiDelta,cue:u.soundFrame});const box=packs["up-u"].attackArea(u.frame,u.x,u.y,u.facing);if(box){const h=v.sampleKenpachiVariant(packs["up-u"],u,u,{x:box.x,y:box.y,width:box.width,height:box.height});if(h)hit.push([u.frame,h.hitVO.power,h.hitVO.hitType,h.hitVO.hity]);}}
   }
   out.push({face,rows,empty,motion,hit,landReceipts,final:u});
  }
  return out;
 });
 for(const q of proof){
  assert.deepEqual(q.rows.filter(x=>x[2]).map(x=>[x[0],x[2]]),[[408,5]]);assert(q.rows.filter(x=>x[0]!==1).every(x=>!x[5]&&x[1]===16));assert.equal(q.rows.find(x=>x[0]===409)[3],409);assert(!q.empty.find(x=>x[0]===392)[2]&&q.empty.at(-1)[0]===1);
  const launch=q.motion.find(x=>x.frame===462);assert.deepEqual(launch.raw,[5*q.face,-20]);assert.deepEqual(launch.damping,[.2,1]);assert(q.motion.some(x=>x.y<500));assert.equal(q.motion.find(x=>x.frame===461).body,false);assert.deepEqual(q.hit.map(x=>x[0]),[462,463,464]);assert.deepEqual(q.hit[0].slice(1),[130,9,-6]);assert(q.motion.some(x=>x.frame===477&&!x.shadow));assert.equal(q.landReceipts,1);assert.equal(q.final.frame,1);assert.equal(q.final.y,570);
 }
 console.log(JSON.stringify(proof.map(q=>({face:q.face,motion:q.motion,hit:q.hit,empty:q.empty.map(x=>x[0]),counter:q.rows.map(x=>x[0])}))));
}finally{await b.close()}
