import test from "node:test";
import assert from "node:assert/strict";
import {createStockGarraAssist,advanceStockGarraAssist,STOCK_GARRA_ASSIST_MARKER} from "../core/stock-garra-assist-state.mjs";

test("Authentic Gaara assist F2–84, with separate animation under F16–37 pause",()=>{
  let s=createStockGarraAssist({ownerId:"p2",x:637.1,y:570,direct:-1});
  assert.deepEqual([s.frame,s.x,s.y,s.events[0].symbolId,s.events[0].soundId],[2,667.1,570,776,10]);
  const byFrame={};
  while(s.active){
    const source=s.cinematic?"effect":"world";
    if(s.cinematic)assert.equal(advanceStockGarraAssist(s,{source:"world",animation:true}).frame,s.frame);
    s=advanceStockGarraAssist(s,{source,animation:true,target:{x:410,y:411}});
    if(s.events.length)byFrame[s.frame]=s.events;
  }
  assert.deepEqual(Object.keys(byFrame),["16","38","43","44","47","84"]);
  assert.deepEqual([byFrame[16][0].symbolId,byFrame[16][0].soundId,byFrame[16][0].cameraFocus],[842,8,false]);
  assert.deepEqual([byFrame[38][0].mapVisible,byFrame[38][0].pauseWorld],[true,false]);
  assert.deepEqual([byFrame[43][0].soundId,byFrame[47][0].soundId],[27,53]);
  const [shine,detached]=byFrame[44];
  assert.equal(shine.color,9461816);
  assert.deepEqual([detached.symbolId,detached.x,detached.y,detached.direct,detached.applyG],[50,410,480.85,-1,false]);
  assert.deepEqual([s.frame,s.visible,s.parkedFrame],[84,false,1]);
  assert.equal(byFrame[84][0].symbolId,776);
});

test("Detached Gaara marker does not borrow Kon or the playable fighter's power",()=>{
  assert.deepEqual(STOCK_GARRA_ASSIST_MARKER,{id:"atm1",power:50,hitType:5,hitx:0,hity:0,hurtTime:2000,hurtType:0,isBreakDef:false});
});
