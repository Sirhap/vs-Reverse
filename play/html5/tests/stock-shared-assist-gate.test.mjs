import assert from "node:assert/strict";
import test from "node:test";
import {
  createStockSharedAssistWall,stockSharedAssistPauseRegistry,pollStockSharedAssistBeforeWorld,gateStockSharedAssistInput,
} from "../core/stock-shared-assist-gate.mjs";
import {createStockKonAssist,advanceStockKonAssist} from "../core/stock-kon-assist-state.mjs";
import {createStockGarraAssist,advanceStockGarraAssist} from "../core/stock-garra-assist-state.mjs";

const input=Object.freeze({assist:true,left:true,attack:false});
const clear=Object.freeze({verified:true,visible:false,paused:false});
const kon=Object.freeze({verified:true,visible:true,paused:false,frame:37});
const garra=Object.freeze({verified:true,visible:true,paused:false,frame:50});
const gate=(wall,seat,peerNow)=>gateStockSharedAssistInput(wall,{seat,input,peerNow});

test("both complete their independent effect prepasses in seat order even when first result is true or false",()=>{
  const world=Object.freeze({animation:true}),state=Object.freeze({tick:1});
  for(const values of [[true,false],[false,true],[true,true],[false,false]]){
    const order=[];
    const runtime=seat=>({
      witness(){order.push("capture:"+seat);return clear;},
      beforeWorld(w,s){assert.equal(w,world);assert.equal(s,state);order.push("effect:"+seat);return values[seat-1];},
    });
    const result=pollStockSharedAssistBeforeWorld({konRuntime:runtime(1),garraRuntime:runtime(2)},world,state);
    assert.deepEqual(order,["capture:1","capture:2","effect:1","effect:2"]);
    assert.deepEqual(result.registered,[1,2].filter(seat=>values[seat-1]));
    assert.equal(result.pauseWorld,values.some(Boolean));
    assert.equal(result.mapVisible,!result.pauseWorld);
  }
});

test("both fixture-held pauses require both releases; no truthy approximation counts as a real pause",()=>{
  const a=stockSharedAssistPauseRegistry({konPaused:true,garraPaused:true});
  const b=stockSharedAssistPauseRegistry({konPaused:false,garraPaused:true});
  const c=stockSharedAssistPauseRegistry({konPaused:1,garraPaused:false});
  assert.deepEqual([a.registered,a.pauseWorld,a.mapVisible],[[1,2],true,false]);
  assert.deepEqual([b.registered,b.pauseWorld,b.mapVisible],[[2],true,false]);
  assert.deepEqual([c.registered,c.pauseWorld,c.mapVisible],[[],false,true]);
});

const frameTick=(advance,s,source)=>advance(s,{source,animation:true});
function runTo(advance,s,f){
  while(s.frame<f)s=frameTick(advance,s,s.cinematic?"effect":"world");
  return s;
}
function laneAt({create,advance,stop,id}){
  let state=runTo(advance,create({ownerId:id,x:500,y:570,direct:id==="p1"?1:-1}),stop);
  return {witness:()=>state,beforeWorld(world){
      state=advance(state,{source:"effect",animation:world.animation});
      return state.cinematic;
    },advanceWorld(){
      state=frameTick(advance,state,"world");
      return state;
    }};
}

test("Kon F30 and Garra F38 resume the same eligible world wall without faking its next frame",()=>{
  for(const side of [{key:"konRuntime",seat:1,stop:29,create:createStockKonAssist,advance:advanceStockKonAssist},
    {key:"garraRuntime",seat:2,stop:37,create:createStockGarraAssist,advance:advanceStockGarraAssist}]){
    const runtime=laneAt({...side,id:"p"+side.seat});
    const idle={witness:()=>clear,beforeWorld:()=>false};
    const context={konRuntime:idle,garraRuntime:idle,[side.key]:runtime};
    assert.equal(pollStockSharedAssistBeforeWorld(context,{animation:false},{}).pauseWorld,true);
    assert.equal(runtime.witness().frame,side.stop);
    const release=pollStockSharedAssistBeforeWorld(context,{animation:true},{});
    assert.equal(release.pauseWorld,false);
    assert.equal(runtime.witness().frame,side.stop+1);
    assert.equal(runtime.advanceWorld().frame,side.stop+2);
  }
});

test("peer at wall entry blocks only a new summon even after its terminal callback, no stale mask next wall",()=>{
  const first=createStockSharedAssistWall({kon,garra:clear});
  assert.equal(gate(first,1,clear),input);
  assert.deepEqual(gate(first,2,clear),{assist:false,left:true,attack:false});
  const reverse=createStockSharedAssistWall({kon:clear,garra});
  assert.deepEqual(gate(reverse,1,clear),{assist:false,left:true,attack:false});
  assert.equal(gate(reverse,2,clear),input);
  assert.equal(gate(createStockSharedAssistWall({kon:clear,garra:clear}),2,clear),input);
  assert.equal(input.assist,true);
});

test("a live successful P1 claim wins a same-wall conflict, but a requested yet unauthenticated summon does not",()=>{
  const wall=createStockSharedAssistWall({kon:clear,garra:clear});
  assert.equal(gate(wall,1,clear),input);
  assert.equal(gate(wall,2,clear),input); // P1 was ineligible.
  assert.deepEqual(gate(wall,2,kon),{assist:false,left:true,attack:false});
  assert.throws(()=>gate({shared:true,konBusy:false},2,kon),TypeError);
});

test("a detached Garra child reserves the lane; expired portal and independent Kon buff do not",()=>{
  const detached={...clear,child:{active:true,frame:9}};
  const spent={...clear,child:{active:false,frame:30},visualEffects:[{kind:"portal"}]};
  const powerOnly={...clear,buff:{remaining:271},powerEffects:[{kind:"sustain"}]};
  assert.equal(gate(createStockSharedAssistWall({kon:clear,garra:detached}),1).assist,false);
  assert.equal(gate(createStockSharedAssistWall({kon:powerOnly,garra:spent}),1),input);
  assert.equal(gate(createStockSharedAssistWall({kon:powerOnly,garra:spent}),2),input);
  const solo=createStockSharedAssistWall({kon});
  assert.equal(gate(solo,1),input);
  assert.equal(gateStockSharedAssistInput(solo,{seat:1,input:null}),null);
});
