import assert from "node:assert/strict";
import test from "node:test";
import {createLocalStockActor,makeLocalStockStep,localStockDrawable} from "../core/local-duel-actors.mjs";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

const roof=XIANSHI_STAGE.floors[1];
function fixture({mode=40,air=true,main=false}={}){
  let state=createLocalDuel({mode,fightTime:-1,createActor:(id,p)=>createLocalStockActor(id,p.slot==="p2"?
    {...p,x:(roof.xFrom+roof.xTo)/2,y:main?570:roof.y}:p)});
  const stepActor=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:["walk","jump","guard"]}});
  const hooks={stepActor,pushBodies:(p1,p2)=>({p1,p2}),resolveContacts:(p1,p2)=>({p1,p2}),narutoAirJump:air};
  return {get p2(){return state.p2;},step:(sample={},options={})=>{
    state=stepLocalDuel(state,[{},sample],{...hooks,...options});return state.p2;}};
}
function hold(f){
  for(let i=0;i<10;i++)f.step({down:true});
  assert.deepEqual([f.p2.frame,f.p2.actionState,f.p2.defenseActive],[1018,20,true]);
}
test("stable original Naruto guard S+K exits defense and retains the source actionState until land idle",()=>{
  const f=fixture();hold(f);
  const before=f.p2;const first=f.step({down:true,jump:true});
  assert.deepEqual([first.active,first.frame,first.move.evidence.event,first.move.evidence.jumpTimes],["move",69,"drop",0]);
  assert.deepEqual([first.y,first.vecY,first.actionState,first.defenseActive,first.isDefensing],[before.y+1,5,20,false,false]);
  assert.equal(localStockDrawable(first).timeline,"jump");
  const events=[first.move.evidence.event];
  const ys=[first.y];
  for(let i=0;i<100&&f.p2.frame!==1;i++){
    const n=f.step();events.push(n.move.evidence.event);ys.push(n.y);
    if(n.frame!==1)assert.equal(n.actionState,20);
  }
  assert.equal(f.p2.y,570);
  assert.equal(f.p2.frame,1);
  assert.equal(f.p2.actionState,0);
  assert(ys.every(y=>y>=before.y));
  assert.deepEqual(events.filter(x=>["launch","air-launch","land"].includes(x)),["land"]);
});
test("guard S+K cannot synthesize a drop without the signed lane, outside Mode40, or on the main floor",()=>{
  for(const opts of [{air:false},{mode:21},{main:true}]){
    const f=fixture(opts);hold(f);
    const n=f.step({down:true,jump:true});
    assert.equal(n.frame,1018);
    assert.equal(n.defenseActive,true);
    assert.equal(n.move.evidence.event,null);
  }
});
