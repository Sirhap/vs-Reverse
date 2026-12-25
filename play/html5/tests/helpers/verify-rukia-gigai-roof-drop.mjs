import assert from "node:assert/strict";
import {XIANSHI_STAGE as stage} from "../../core/xianshi-stage.mjs";
export async function verifyGigaiRoofDrop({p,c,down,up,until,touchCombat}){
 const w=(f,why,step=8)=>until(s=>f(s.g.r),why,{step,n:850}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const cd=touchCombat?await c.newCDPSession(p):null,pts=cd?await Promise.all(["s","k"].map(async(k,i)=>{const r=await p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox();assert(r?.width);return {id:i+1,x:r.x+r.width/2,y:r.y+r.height/2};})):null;
 const chord=async n=>{if(cd)await cd.send("Input.dispatchTouchEvent",{type:n?"touchStart":"touchEnd",touchPoints:pts.slice(0,n)});
 else if(n===1)await p.keyboard.down("s");else if(n===2){await p.keyboard.down("s");await p.keyboard.down("k");}else{await p.keyboard.up("s");await p.keyboard.up("k");}};
 const start=await rows();await down("k");await w(r=>r.p1.y<550,"native K");await up("k");await down("a");await w(r=>r.p1.x<285,"native air steering");await up("a");
 const roof=await w(r=>r.p1.y===stage.floors[0].y&&r.p1Mode==="walk","west roof");
 const pre=await p.evaluate(()=>__shikaiJumpMedia.sounds.length);
 if(process.env.BVN_RUKIA_GUARD_DROP){await chord(1);await w(r=>r.p1.frame===833&&r.p1.defenseActive,"held original guard");if(process.env.BVN_RUKIA_GUARD_DROP==="recovery"){await chord(0);await w(r=>r.p1.frame===836&&r.p1Mode==="guard","original released guard recovery drop grant",2);}}
 await chord(2);await w(r=>r.p1Mode==="jump"&&r.p1.frame===63&&r.held.k&&r.held.s,"actual drop F63");await chord(0);
 const end=await w(r=>r.p1.y===570&&r.p1Mode==="walk","actual main-floor landing");
 assert.equal(end.g.r.p1.energy,100);
 const a=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w).map(r=>({y:r.p1.y,events:r.events})),roof.g.r.world);
 const events=a.flatMap(r=>r.events);assert(events.some(e=>e.type==="jump-drop"&&e.frame===63));assert.deepEqual(events.filter(e=>e.effectId).map(e=>e.effectId),[196]);
 assert(a.every(r=>r.y>=start.p1.y-77));
 assert.deepEqual((await p.evaluate(()=>__shikaiJumpMedia.sounds)).slice(pre),[17]);
 await chord(2);await w(r=>r.p1.frame===833&&r.p1Mode==="guard","S+K on main floor stays guard");
 await p.clock.runFor(200);assert.equal((await rows()).p1.y,570);await chord(0);
 await w(r=>r.p1Mode==="walk","guard released");
 console.log(JSON.stringify({gigaiRoofDrop:true,guard:process.env.BVN_RUKIA_GUARD_DROP==="recovery"?"recovery":process.env.BVN_RUKIA_GUARD_DROP==="1",input:touchCombat?"touch":"keyboard",from:roof.g.r.p1.y,to:end.g.r.p1.y,frame:63,onlyLandingSound:17}));
}
