import assert from "node:assert/strict";
import test from "node:test";
import { createStockWinnerPose, advanceStockWinnerPose } from "../core/stock-winner-pose.mjs";

test("first-form win animation, voice and nested hold stay on the actor's independent source cadence", () => {
  for(const [id,seat,start,stop,max,sound] of [["ichigo",1,941,963,24,535],["naruto",2,1198,1220,4,679]]){
    let p=createStockWinnerPose(id,seat); const events=[];
    assert.deepEqual([p.frame,p.child,p.actionState],[start,0,61]);
    for(let i=1;i<=stop-start;i++){
      p=advanceStockWinnerPose(p,true);
      if(p.soundId) events.push([i,p.soundId]);
      p=advanceStockWinnerPose(p,false);
    }
    assert.deepEqual(events,[[5,sound]]);
    assert.deepEqual([p.frame,p.child],[stop,2]);
    for(let child=3;child<=max;child++) {
      p=advanceStockWinnerPose(p,true);
      assert.equal(p.child,child);
    }
    p=advanceStockWinnerPose(p,true);
    assert.deepEqual([p.frame,p.child],[stop,1]);
  }
});
