import test from 'node:test';
import assert from 'node:assert/strict';
import {enterIchigoThirdJ,stepIchigoThirdJ,readIchigoThirdJAttack,resolveIchigoThirdJHit,beginIchigoThirdJHurt,isIchigoThirdJHit} from '../core/stock-ichigo-third-j.mjs';
import {readStockFirstJFrame} from '../core/stock-first-j.mjs';
const a={id:'ichigo',fighterId:'ichigo',actorSymbol:642,frame:152,actionLabel:'砍2',actionGrants:{attack:'砍3'},actionState:10,x:250,y:570,facing:1,grounded:true,alive:true,vecX:0,vecY:0,powerRate:1};
const b={id:'naruto',fighterId:'naruto',actorSymbol:737,frame:1,cachedBodyFrame:1,actionLabel:'站立',actionState:0,x:290,y:570,grounded:true,alive:true,canBeHit:true,isAllowBeHit:true,facing:-1,hp:1000,hpMax:1000,hitGap:0,defenseRate:1,flatDefense:0};
test('F152 grant to source 164, exact F166 speed3/.3, source F173 grants F184 idle',()=>{
 assert(!enterIchigoThirdJ({...a,frame:151},{attack:true},{enabled:true}));
 assert(!enterIchigoThirdJ(a,{attack:true,up:true},{enabled:true}));
 assert(!enterIchigoThirdJ(a,{attack:true,down:true},{enabled:true}));
 assert(!enterIchigoThirdJ(a,{attack:true},{enabled:false}));
 let n=enterIchigoThirdJ(a,{attack:true},{enabled:true});
 assert.deepEqual([n.frame,n.vecX,n.actionLabel],[164,0,'砍3']);
 n=stepIchigoThirdJ(n,{animation:true});assert.equal(n.j3Sound,null);
 n=stepIchigoThirdJ(n,{animation:true});assert.deepEqual([n.frame,n.vecX,n.dampingX,n.j3Sound],[166,3,.3,149]);
 n=stepIchigoThirdJ(n,{animation:false});assert.deepEqual([n.vecX,n.j3Sound],[2.7,null]);
 while(n.frame<173)n=stepIchigoThirdJ(n,{animation:true});
 assert.deepEqual(n.actionGrants,{skill1:'砍技1',zhao3:'招3',zhao2:'招2',dash:'瞬步'});
 while(n.frame<183)n=stepIchigoThirdJ(n,{animation:true});
 n=stepIchigoThirdJ(n,{animation:true});assert.deepEqual([n.frame,n.actionLabel,n.actionState,n.vecX],[1,'站立',0,0]);
});
test('J3 two source matrices and strict warm mirrored rectangles, including alive zero HP',()=>{
 assert(!readIchigoThirdJAttack(166));assert(!readIchigoThirdJAttack(170));assert.deepEqual(readIchigoThirdJAttack(168),readIchigoThirdJAttack(169));assert.notEqual(readIchigoThirdJAttack(167),readIchigoThirdJAttack(168));
 for(const facing of [1,-1]){
  const actor={...a,frame:167,cachedBodyFrame:167,actionLabel:'砍3',facing};
  const attack=readIchigoThirdJAttack(167),body=readStockFirstJFrame('naruto',1).body;
  const edge=facing===1?actor.x+attack.x+attack.width-body.x:actor.x-attack.x-attack.width-(body.x+body.width);
  const hit=resolveIchigoThirdJHit(actor,{...b,facing:1,x:edge-facing*.125,hp:20});
  assert(hit&&isIchigoThirdJHit(hit));assert(Math.abs(hit.hitRect.width-.125)<1e-8);assert.equal(hit.hpAfter,0);assert.equal(hit.hitVO.hurtType,0);assert.deepEqual(hit.hurtVelocity,{x:7*facing,y:-13});
  assert.equal(resolveIchigoThirdJHit(actor,{...b,facing:1,x:edge+facing*.001}),null);
  assert.equal(resolveIchigoThirdJHit(actor,{...b,facing:1,x:edge-facing*.125,hitGap:1}),null);
  const victim=beginIchigoThirdJHurt(b,hit);assert.deepEqual([victim.hp,victim.actionState,victim.hurtHold,victim.vecY],[0,21,21,-13]);assert.equal(victim.cachedBodyFrame,null);
 }
});
