import test from 'node:test';import assert from 'node:assert/strict';
import {hasIchigoUpJJumpGrant,enterIchigoUpJ,advanceIchigoUpJ,readIchigoUpJAttack,resolveIchigoUpJHit,beginIchigoUpJAirHurt} from '../core/stock-ichigo-up-j.mjs';
const a={id:'ichigo',fighterId:'ichigo',slot:'p1',actorSymbol:642,frame:1,active:'move',pose:'idle',actionLabel:'站立',actionState:0,x:250,y:570,grounded:true,alive:true,facing:1,powerRate:1,qi:30};
const b={id:'naruto',fighterId:'naruto',slot:'p2',actorSymbol:737,frame:1,cachedBodyFrame:1,active:'move',actionLabel:'站立',actionState:0,x:290,y:570,grounded:true,alive:true,facing:-1,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,hitGap:0,canBeHit:true,allowLoseHP:true,energy:100};
test('F238 neutral/J2 F152 grant, exact source cues and shine/EndAct/idle',()=>{
 const press={up:true,attack:true},on={enabled:true};assert(!enterIchigoUpJ(a,{attack:true},on));assert(!enterIchigoUpJ(a,press,{enabled:false}));
 const j2={...a,frame:152,active:'attack',actionLabel:'砍2',actionState:10,actionGrants:{skill2:'砍技2'}};assert(enterIchigoUpJ(j2,press,on));assert(!enterIchigoUpJ({...j2,frame:151},press,on));
 let n=enterIchigoUpJ(a,press,on),cues=[];while(n.frame!==1){if(n.upJCue)cues.push([n.frame,n.upJCue]);if(n.frame===250)assert(n.upJShine);if(n.frame===254)assert.equal(n.actionState,40);if(n.frame===259)assert.deepEqual(n.actionGrants,{bishaUP:'上必杀',bishaUPQi:100,jump:'跳'});n=advanceIchigoUpJ(n,{animation:true});}assert.deepEqual(cues,[[239,221],[244,230]]);assert.equal(n.qi,40);
});
test('strict original two windows, true type4 launch and warm hit-gap rejection',()=>{
 const enter={...a,active:'ichigo-up-j',actionLabel:'砍技2',actionState:11};
 for(const f of [242,253])assert(!readIchigoUpJAttack(f));assert(readIchigoUpJAttack(243)===readIchigoUpJAttack(248));assert(readIchigoUpJAttack(249)===readIchigoUpJAttack(252));
 const h=resolveIchigoUpJHit({...enter,frame:243,cachedBodyFrame:243},b);assert.deepEqual([h.id,h.hitType,h.hpAfter,h.hitVO.hurtTime],['kj21',1,980,100]);assert(!resolveIchigoUpJHit({...enter,frame:249,cachedBodyFrame:249},{...b,hitGap:1}));
 const low={...b,hp:20},h2=resolveIchigoUpJHit({...enter,frame:249,cachedBodyFrame:249},low);assert.deepEqual([h2.id,h2.hitType,h2.hpAfter,h2.hurtVelocity.y],['kj2',4,0,-16]);
 const hurt=beginIchigoUpJAirHurt(low,h2);assert.deepEqual([hurt.actionState,hurt.active,hurt.hurtHold,hurt.isAlive],[21,'ichigo-up-j-hurt',18,true]);
 assert(!resolveIchigoUpJHit({...enter,frame:249,cachedBodyFrame:249},{...b,x:420}));
});
test('original guard remap and stamina cost 4/12, no false heavy knockdown',()=>{
 const g={...b,active:'guard',actionLabel:'防御',actionState:20,frame:1018,cachedBodyFrame:1018,defenseType:1,defenseActive:true};
 for(const [f,cost,chip] of [[243,4,1],[249,12,3]]){
  const h=resolveIchigoUpJHit({...a,active:'ichigo-up-j',actionLabel:'砍技2',actionState:11,frame:f,cachedBodyFrame:f},g);assert.deepEqual([h.kind,h.energyAfter,h.hpAfter,h.holdAnimation],['block',100-cost,1000-chip,5]);
 }
});

test('F259 source jump only through F264; fabricated and expired grants rejected',()=>{
 let s=enterIchigoUpJ(a,{up:true,attack:true},{enabled:true});
 while(s.frame!==259){assert(!hasIchigoUpJJumpGrant(s));s=advanceIchigoUpJ(s,{animation:true});}
 assert(!hasIchigoUpJJumpGrant({...a,frame:259,actionState:40,active:s.active,actionLabel:s.actionLabel,actionGrants:s.actionGrants}));
 while(s.frame!==1){assert(hasIchigoUpJJumpGrant(s));s=advanceIchigoUpJ(s,{animation:true});}
 assert(!hasIchigoUpJJumpGrant(s));
});
