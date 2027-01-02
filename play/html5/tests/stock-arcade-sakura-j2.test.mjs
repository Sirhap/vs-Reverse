import test from "node:test";
import assert from "node:assert/strict";
import * as source from "../core/stock-sakura-j1.mjs";
const eligible={enabled:true,alive:true,grounded:true,preempted:false};
const attack={attack:true},opts={animationTick:true,opposed:true,previousContact:false,hitGap:0};
const body={x:-1000,y:400,width:3000,height:400};
test("original Sakura J2 is admitted only from an actual once-consumed J1 grant, both faces",()=>{
  assert.equal(typeof source.enterStockSakuraJ2,"function");
  for(const facing of [-1,1]){
    let s=source.enterStockSakuraJ1({id:"sakura",pose:"idle",frame:1,vecX:0,vecY:0,x:100,y:570,facing},attack,eligible);
    while(s.frame<164)s=source.stepStockSakuraJ1(s,{}, {animation:true});
    const hand=source.stepStockSakuraJ1(s,attack);assert.equal(hand.frame,182);
    assert.equal(source.enterStockSakuraJ2({...hand}),null);
    let j=source.enterStockSakuraJ2(hand);
    assert(j); assert.equal(source.enterStockSakuraJ2(hand),null);
    assert.equal(j.frame,182); assert(Math.abs(j.vecX-7.2*facing)<1e-10);assert(Math.abs(j.dampingX-.6)<1e-10);
    assert.equal(source.stepStockSakuraJ2(j,{worldRan:false}),j);
    while(j.frame<186)j=source.stepStockSakuraJ2(j,{animation:true});
    assert.equal(j.cue,45);
    assert.equal(source.readStockSakuraJ1Hit(j,body,opts),null);
    assert.deepEqual(source.readStockSakuraJ2Hit(j,body,opts)?.hit,{id:"k2",power:40,hitType:2,hitx:5,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
    assert.equal(source.readStockSakuraJ2Hit({...j},body,opts),null);
    assert.equal(source.readStockSakuraJ2Hit(j,body,{...opts,previousContact:true}),null);
    j=source.stepStockSakuraJ2(j);assert.equal(j.frame,186);assert.equal(j.cue,null);
    j=source.stepStockSakuraJ2(j,{animation:true});assert(source.readStockSakuraJ2Hit(j,body,opts));
    j=source.stepStockSakuraJ2(j,{animation:true});assert(j.cancelOpen);assert.equal(source.readStockSakuraJ2Hit(j,body,opts),null);
    while(j.frame<194)j=source.stepStockSakuraJ2(j,{animation:true});
    assert.equal(j.actionState,40);assert.equal(j.cancelOpen,false);
    for(let i=0;i<4;i++)j=source.stepStockSakuraJ2(j,{animation:true});
    assert.equal(j.frame,1);assert.equal(j.pose,"idle");assert.equal(j.vecX,0);
  }
});

test("Sakura J2 source COM1 may select follow only in F188–193; forged live strike is not ownership",async()=>{
 const {sampleArcadeCandidateNeutral:sample}=await import("../core/stock-arcade-candidate-ai.mjs");
 const {ownsArcadeSakuraJ2Strike:owns}=await import("../core/stock-arcade-candidate-strike.mjs");
 assert.equal(owns({read:()=>({pose:"j2",frame:188})},{},188),false);
 for(const f of [182,187,188,193,194,197,198]){
  let n=0;
  const result=sample({cpu:{y:570,alive:true,inAir:false,actionState:f<194?10:40,pose:"j2",frame:f,id:"sakura",actorSymbol:629,x:25,facing:-1,energy:100,qi:0,isTouchBottom:true},
   target:{y:570,alive:true,inAir:false,pose:"idle",frame:1,actionState:0,id:"ichigo",actorSymbol:642,x:0,facing:1,hitGap:0,isAllowBeHit:true},
   level:1,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>++n===2?.005:.999});
  if(f===198){assert.equal(result,null);continue;}
  assert(result);assert.equal(result.action,f>=188&&f<194?"follow-j":"j1");
 }
});
