import test from "node:test";
import assert from "node:assert/strict";
import {createStockGarraDetached,advanceStockGarraDetached} from "../core/stock-garra-assist-state.mjs";
import {readStockGarraDetachedRect,resolveStockGarraStandingContact} from "../core/stock-garra-assist-contact.mjs";

test("Original Gaara detached root snapshot and marker F7–9 are independent of target follow",()=>{
  let a=createStockGarraDetached({type:"garra-detach",symbolId:50,frame:44,x:374.1,y:480.85,direct:-1,applyG:false});
  for(let i=1;i<30;i++){
    assert.deepEqual([a.frame,a.x,a.y],[i,374.1,480.85]);
    assert.equal(!!readStockGarraDetachedRect(a),[7,8,9].includes(i));
    a=advanceStockGarraDetached(a,{animation:true});
  }
  assert.deepEqual([a.frame,a.active,a.visible],[30,false,false]);
});

test("True opposing first form standing source rectangle and native type5 receipt",()=>{
  const a={active:true,hitActive:true,frame:7,x:374.1,y:480.85,direct:-1};
  const b={id:"ichigo",frame:1,cachedBodyFrame:1,pose:"idle",active:"move",grounded:true,alive:true,
    hp:1000,x:374.1,y:570,facing:1};
  const hit=resolveStockGarraStandingContact(a,b,{animation:true});
  assert.deepEqual([hit.hpAfter,hit.hitType,hit.freeze,hit.ownerQiDelta,hit.targetQiDelta],[950,5,24,7.5,4]);
  assert(Math.abs(hit.hitCenter.x-373.5210933685303)<1e-9);
  assert(Math.abs(hit.hitCenter.y-548.1073150634766)<1e-9);
  assert.equal(resolveStockGarraStandingContact(a,{...b,hitGap:4},{animation:true}),null);
  assert.equal(resolveStockGarraStandingContact(a,{...b,hp:50},{animation:true}),null);
});
