import test from "node:test";
import assert from "node:assert/strict";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {groundedNarutoGroundUTarget} from "../core/stock-ichigo-ground-u-hit.mjs";
import {enterLocalIchigoGroundU,isStockIchigoGroundUAction} from "../core/stock-ichigo-ground-u.mjs";
import {hasTrainingIchigoGroundU} from "../core/stock-training-world.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";

test("training admits the exact original U lane on the Xianshi floor, not unsupported directional or aerial actions",()=>{
  const actor=createLocalStockActor("ichigo",{x:400,y:570,facing:1,slot:"p1"});
  const context={mode:40,stage,actionEnabled:true,animation:false};
  const skill=enterLocalIchigoGroundU(actor,{skill:true},context);
  assert(isStockIchigoGroundUAction(skill));
  assert.equal(skill.frame,274);
  for(const key of ["up","down","left","right","attack","jump","assist"]){
    assert.equal(enterLocalIchigoGroundU(actor,{skill:true,[key]:true},context),null);
  }
  assert.equal(enterLocalIchigoGroundU({...actor,x:150,y:470},{skill:true},context),null);
  assert.equal(enterLocalIchigoGroundU(actor,{skill:true},{...context,mode:21}),null);
  assert.equal(enterLocalIchigoGroundU(actor,{skill:true},{...context,stage:{id:"liuhunjie"}}),null);
  assert(!hasTrainingIchigoGroundU({mode:40,p1:{ichigoGroundU:{}},map:{stage}}));
});

test("only training accepts the source target with full Qi while other collision boundaries remain",()=>{
  const a={...createLocalStockActor("naruto",{x:600,y:570,facing:-1,slot:"p2"}),qi:300,hpMax:1000};
  assert(groundedNarutoGroundUTarget(a,stage,true,true,true));
  assert.equal(groundedNarutoGroundUTarget(a,stage,true,true,false),null);
  for(const patch of [{hp:80},{inAir:true},{actionState:10},{canBeHit:false},{hitGap:1},{qi:NaN},{qi:301}]){
    assert.equal(groundedNarutoGroundUTarget({...a,...patch},stage,true,true,true),null);
  }
});
