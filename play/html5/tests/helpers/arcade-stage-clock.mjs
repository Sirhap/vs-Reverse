// Browser acceptance helper only: it checks read-only projections of an actual
// F26 exit and actual new stage. It neither issues nor claims a clock receipt,
// advances a battle, injects a clock, nor proves ownership by itself.
import assert from "node:assert/strict";

const divider=s=>s.renderTimeFrame;
export function createArcadeStageClockProbe({sourceIndex,destinationIndex,receipt,exitClock,handoff,fightTime}){
 assert([1,2].includes(receipt.winner));
 assert.equal(receipt.cause,"ko","this witness requires a real KO with nonzero timer residue");
 assert.equal(receipt.winner===1?receipt.p1Wins:receipt.p2Wins,2);
 assert.equal(destinationIndex,sourceIndex+(receipt.winner===1?1:0),"Winner advances once, Continue retries same index");
 assert.equal(exitClock.round,receipt.completedRound+1,"actual F26 clock nextRound");
 assert(Number.isInteger(divider(exitClock))&&divider(exitClock)>0&&divider(exitClock)<31,"nonzero original source residue");
 assert.equal(exitClock.renderAnimateGap,1,"this fixture proves the real ordinary 60/30 FPS source only");
 assert.equal(handoff.sameClock,true);
 assert.deepEqual(handoff.before,exitClock,"new stage must consume the exact observed F26 snapshot");
 assert.deepEqual(handoff.after,{...exitClock,round:1,gameTime:fightTime,gameTimeMax:fightTime,displayTime:fightTime,isTimerOver:false},
  "original new run resets round/time and preserves BOTH dividers");
 let previous=handoff.after,animations=0,done=false,lastWorldTick=0;
 const start=divider(previous),trace=[];
 return {
   // Sample the actual clock at <=8ms intervals, ensuring no live world callback
   // is skipped. Countdown increments once
   // per ordinary animation callback; intro/freeze/hidden callbacks may not
   // move it. The probe observes the first actual displayed decrement.
   observe(snapshot,{active,worldTick,animation}){
     assert.equal(done,false,"stop after the first actual countdown");
     assert.equal(snapshot.round,1);
     assert.equal(snapshot.renderAnimateGap,1);
     const old=divider(previous),r=divider(snapshot);
     assert(Number.isInteger(r)&&r>=0&&r<31);
     assert.equal(snapshot.gameTime,snapshot.displayTime);
     assert.equal(snapshot.gameTimeMax,fightTime);
     let animated=false;
     if(active){
       assert(Number.isSafeInteger(worldTick)&&worldTick>=lastWorldTick&&worldTick-lastWorldTick<=1,"missing actual world callback");
       assert.equal(typeof animation,"boolean");
       animated=worldTick!==lastWorldTick&&animation;
       lastWorldTick=worldTick;
     }
     const unchanged=snapshot.displayTime===fightTime;
     assert.equal(!unchanged||r!==old,animated,"countdown must agree with observed live animation callback");
     if(unchanged){
       assert(r===old||r===old+1,"unexpected skipped/reset countdown callback");
       if(!active)assert.equal(r,old,"countdown advanced with action disabled");
       if(r!==old)animations++;
     }else{
       assert(active,"first countdown before the actual live battle");
       assert.equal(snapshot.displayTime,fightTime-1);
       assert.deepEqual([old,r],[30,0],"exact original >30 callback");
       animations++;
       assert.equal(animations,31-start,"first countdown did not retain original source residue");
       done=true;
     }
     if(r!==old||!unchanged)trace.push([r,snapshot.displayTime]);
     previous={...snapshot};
     return done;
   },
   result(){assert(done,"actual first countdown was not observed");return {sourceIndex,destinationIndex,start,firstCountdownAnimations:animations,trace:trace.slice()};},
 };
}
