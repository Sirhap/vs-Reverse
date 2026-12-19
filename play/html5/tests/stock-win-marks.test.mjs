import test from "node:test";
import assert from "node:assert/strict";
import {createStockWinMarks,stepStockWinMarks} from "../core/stock-win-marks.mjs";

const step=(state,events=[])=>stepStockWinMarks(state,{events,p1:{id:"ichigo"},p2:{id:"naruto"}});
const show=(seat,wins)=>({type:"show-win-marks",seat,wins});

test("score callbacks do not spawn marks; showWins enters its first native frame",()=>{
  const empty=createStockWinMarks();
  assert.deepEqual(step(empty,[{type:"round-end",winner:1},{type:"show-winner",seat:1}]),[]);
  const a=step(empty,[show(1,1)]);
  assert.deepEqual(a,[{seat:1,win:1,start:10,frame:10,x:333.5,y:71.9}]);
  assert(Object.isFrozen(a[0]));
});

test("child playback advances at stage speed and never rewinds an earned slot",()=>{
  let marks=step(createStockWinMarks(),[show(1,1),show(2,1)]);
  assert.equal(marks[1].x,435.5);
  for(let i=1;i<=14;i++){
    marks=step(marks,[show(1,1)]);
    assert.deepEqual(marks.map(m=>m.frame),[10+Math.min(i,10),30+Math.min(i,10)]);
  }
  marks=step(marks,[{type:"start-next-round"},{type:"show-draw"}]);
  assert.deepEqual(marks.map(m=>m.frame),[20,40]);
  marks=step(marks,[show(2,2),show(1,2)]);
  assert.deepEqual(marks.map(m=>[m.frame,m.x]),[[20,333.5],[40,435.5],[30,465.5],[10,303.5]]);
  assert.deepEqual(step(marks,[{type:"return-select"}]),[]);
});

test("comic selection depends on actors, not the seat and rejects unsupported actors",()=>{
  const marks=stepStockWinMarks(createStockWinMarks(),{events:[show(1,1),show(2,1),show(1,3)],
    p1:{id:"naruto"},p2:{id:"sasuke"}});
  assert.deepEqual(marks,[{seat:1,win:1,start:30,frame:30,x:333.5,y:71.9}]);
});
