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

test("only the real F135–138 zhao1 grant can cancel J1, never without the held U level",()=>{
  const root=createLocalStockActor("ichigo",{x:400,y:570,facing:1,slot:"p1"});
  const actor={...root,active:"attack",pose:"attack",actionLabel:"砍1",actionState:10,
    actionGrants:{attack:"砍2",zhao1:"招1"},frame:135};
  const context={mode:40,stage,actionEnabled:true,animation:false};
  for(const frame of [135,136,137,138]){
    const next=enterLocalIchigoGroundU({...actor,frame},{skill:true},context);
    assert(isStockIchigoGroundUAction(next));assert.equal(next.frame,274);
    assert.deepEqual(next.actionGrants,{});
  }
  for(const frame of [127,134,139,152]){
    assert.equal(enterLocalIchigoGroundU({...actor,frame},{skill:true},context),null);
  }
  assert.equal(enterLocalIchigoGroundU({...actor,actionGrants:{}},{skill:true},context),null);
  for(const sample of [{},{attack:true,skill:true},{up:true,skill:true},{down:true,skill:true},{skill:true,super:true}]){
    assert.equal(enterLocalIchigoGroundU(actor,sample,context),null);
  }
  // No catch or movement grant at F135, and J+K vetoes the neutral J branch.
  for(const sample of [{skill:true,left:true},{skill:true,right:true},{skill:true,attack:true,jump:true}]){
    assert(isStockIchigoGroundUAction(enterLocalIchigoGroundU(actor,sample,context)));
  }
  assert.equal(enterLocalIchigoGroundU(actor,{skill:true},{...context,mode:22}),null);
});

test("the detached training hit may consume a warmed standing hurt body, not cold or locked targets",()=>{
  const a={...createLocalStockActor("naruto",{x:600,y:570,facing:-1,slot:"p2"}),qi:300,hpMax:1000,hp:960,
    active:"hurt",pose:"hurt",frame:1040,cachedBodyFrame:1040,actionState:21,actionLabel:"被打",hitGap:0};
  const hurt=groundedNarutoGroundUTarget(a,stage,true,true,true);
  assert(hurt);
  assert.equal(groundedNarutoGroundUTarget({...a,frame:1033,cachedBodyFrame:1033},stage,true,true,true),null);
  assert.equal(groundedNarutoGroundUTarget({...a,cachedBodyFrame:null},stage,true,true,true),null);
  assert.equal(groundedNarutoGroundUTarget({...a,hitGap:1},stage,true,true,true),null);
  assert.equal(groundedNarutoGroundUTarget({...a,qi:0},stage,true,true,false),null);
});
