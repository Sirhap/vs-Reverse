import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaJump,stepStockRukiaJump} from "../core/stock-rukia-jump.mjs";
import {enterStockRukiaAirU,stepStockRukiaAirU} from "../core/stock-rukia-air-u.mjs";
import {readStockRukiaAirUMarker,readStockRukiaAirUOverlap} from "../core/stock-rukia-air-u-overlap.mjs";

function source(facing){
  let k=createStockRukiaJump({x:530,y:570,facing});
  let t=0;
  for(;k.y>520&&t<60;t++)k=stepStockRukiaJump(k,{jump:t===0},{animation:t%2===0}).state;
  let a=enterStockRukiaAirU(k,{skill:true},{animation:t%2===0});
  assert.ok(a,"expected actual airborne grant");
  const rows=new Map();
  for(let n=0;n<22;n++){
    rows.set(a.state.frame,a);
    a=stepStockRukiaAirU(a.state,{animation:++t%2===0});
  }
  return rows;
}
const victim=(x,facing,y=570)=>({fighterId:"naruto",actorSymbol:737,x,y,facing,alive:true,
  grounded:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",
  hitGap:0,canBeHit:true,defending:false,steel:false,hurtOverride:false});
const sample=(pass,v,opt={})=>readStockRukiaAirUOverlap({attacker:pass.state,receipt:pass.receipt,
  animationTick:true,opposingPair:true,counterContact:false,victim:v,...opt});
test("authored tzatm is absent outside F116–119 and has exact early plus late extents",()=>{
  const k=readStockRukiaAirUMarker;
  assert.deepEqual(k(116),{x:16.6,y:-23.75,width:99.53583450317383,height:98.33992767333984});
  assert.equal(k(116),k(117));
  assert.deepEqual(k(118),{x:16.85,y:-23.75,width:116.80725555419922,height:116.79345703125});
  assert.equal(k(118),k(119));
  for(const f of [111,115,120,133,"116",116.5])assert.equal(k(f),null);
});
test("real owned Air U exposes strict early and expanded late overlaps on warm Naruto",()=>{
  const rows=source(1),early=rows.get(116),late=rows.get(118);
  const near=victim(early.state.x+101,-1),wide=victim(early.state.x+135,-1);
  const hit=sample(early,near);
  assert(hit?.hitRect.width>0&&hit.hitRect.height>0);
  assert.deepEqual([hit.type,hit.sourceFrame,hit.victimFrame],["stock-rukia-air-u-overlap",116,1]);
  assert.equal(sample(early,wide),null);
  assert(sample(late,wide)?.hitRect.width>0);
  assert.equal(sample(rows.get(115),near),null);
  assert.equal(sample(rows.get(120),near),null);
  assert.equal(Object.hasOwn(hit,"rawDamage"),false);
});
test("strict vertical tangency and mirror near/beyond boundaries",()=>{
  for(const facing of [-1,1]){
    const a=source(facing).get(116);
    const near=sample(a,victim(a.state.x+facing*100,-facing));
    assert(near);
    // Find an exact shared vertical edge by composing the actual authenticated
    // world rectangles. Around it +.001 is a miss, -.001 is a positive area.
    const edgeY=570+near.attackRect.bottom-near.bodyRect.top;
    const at=victim(a.state.x+facing*100,-facing,edgeY);
    assert.equal(sample(a,at),null);
    assert.equal(sample(a,{...at,y:edgeY+.001}),null);
    assert(sample(a,{...at,y:edgeY-.001})?.hitRect.height>0);
    const displacement=facing===1?near.attackRect.right-near.bodyRect.left:
      near.attackRect.left-near.bodyRect.right;
    const edgeX=a.state.x+facing*100+displacement;
    assert.equal(sample(a,victim(edgeX,-facing)),null);
    assert.equal(sample(a,victim(edgeX+facing*.001,-facing)),null);
    assert(sample(a,victim(edgeX-facing*.001,-facing))?.hitRect.width>0);
  }
});
test("stale or cloned state/receipt, blocked world and unsupported victim fail closed",()=>{
  const rows=source(1),a=rows.get(116),n=victim(a.state.x+101,-1);
  assert.equal(sample(a,n,{attacker:{...a.state}}),null);
  assert.equal(sample(a,n,{receipt:{...a.receipt}}),null);
  assert.equal(sample(a,n,{receipt:rows.get(117).receipt}),null);
  for(const opt of [{animationTick:false},{opposingPair:false},{counterContact:true}]){
    assert.equal(sample(a,n,opt),null);
  }
  for(const patch of [{cachedBodyFrame:null},{cachedBodyFrame:1033},{hitGap:1},{canBeHit:false},
      {frame:1034},{actorSymbol:966},{defending:true},{steel:true},{hurtOverride:true},{grounded:false}]){
    assert.equal(sample(a,{...n,...patch}),null);
  }
});
