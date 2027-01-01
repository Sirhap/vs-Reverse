import test from 'node:test';import assert from 'node:assert/strict';
import {hasIchigoUpUJumpGrant,enterIchigoUpU,advanceIchigoUpU,createIchigoUpUProjectile,advanceIchigoUpUProjectile,resolveIchigoUpUProjectile,STOCK_ICHIGO_UP_U_PROJECTILE} from '../core/stock-ichigo-up-u.mjs';
import {beginStockNarutoIchigoUpUFly} from '../core/stock-naruto-ground-u-fly.mjs';
import {XIANSHI_STAGE} from '../core/xianshi-stage.mjs';
const a={id:'ichigo',slot:'p1',active:'move',pose:'idle',frame:1,actionState:0,actionLabel:'站立',x:300,y:570,facing:1,grounded:true,alive:true,qi:40};
const b={id:'naruto',slot:'p2',active:'move',pose:'idle',frame:1,cachedBodyFrame:1,actionLabel:'站立',actionState:0,x:345,y:570,facing:-1,grounded:true,inAir:false,alive:true,hp:1000,canBeHit:true,hitGap:0,energy:100};
const press={up:true,skill:true};
test('F368 original entry and F173 grant, F375 source fire, capped Qt source, F383 grants/F391 idle',()=>{
 assert(!enterIchigoUpU(a,{skill:true},{enabled:true}));assert(!enterIchigoUpU(a,press,{enabled:false}));assert(enterIchigoUpU({...a,active:'attack',frame:173,actionLabel:'砍3',actionState:10,actionGrants:{zhao3:'招3'}},press,{enabled:true}));
 let s=enterIchigoUpU(a,press,{enabled:true}),cues=[];while(s.frame!==1){if(s.upUCue)cues.push([s.frame,s.upUCue]);if(s.upUFire)assert.equal(s.frame,375);if(s.frame===373)assert(s.upUShine);if(s.frame===383)assert.deepEqual(s.actionGrants,{dash:'瞬步',jump:'跳'});s=advanceIchigoUpU(s,{animation:true});}
 assert.equal(s.qi,45);assert.deepEqual(cues,[[372,84],[373,87]]);
});
test('rotated source AABB, literal negative maximum clamp and no top-bound invention',()=>{
 const m=STOCK_ICHIGO_UP_U_PROJECTILE;assert.equal(m.rotation,-55);assert(Math.abs(m.rect.x+57.130167046096176)<1e-9);assert(Math.abs(m.rect.height-(59.16883087158203+25.313522204523906))<1e-9);
 for(const facing of [1,-1]){
  const owner={...a,x:500,active:'ichigo-up-u',frame:375,upUFire:true,facing};let s=createIchigoUpUProjectile(owner,1);assert.equal(s.x,owner.x+55.25*facing+1);assert.equal(s.y,480.95);
  s=advanceIchigoUpUProjectile(s,{stage:XIANSHI_STAGE,animation:true});assert.deepEqual([s.x,s.y,s.vx,s.vy,s.frame],[owner.x+1+57.75*facing,479.95,6*facing,-15,2]);
  s=advanceIchigoUpUProjectile(s,{stage:XIANSHI_STAGE});assert.equal(s.vy,-15.5);assert.equal(s.y,472.45);
  let seenAbove=false;while(s){if(s.y<0)seenAbove=true;s=advanceIchigoUpUProjectile(s,{stage:XIANSHI_STAGE,animation:true});}assert(seenAbove);
 }
});
test('actual source projectile strict warm body, ground -11 / air -8, living zero and one detached contact',()=>{
 const owner={...a,active:'ichigo-up-u',frame:375,upUFire:true};const s=advanceIchigoUpUProjectile(createIchigoUpUProjectile(owner,1),{stage:XIANSHI_STAGE,animation:true});
 const v={...b,hp:60};const c=resolveIchigoUpUProjectile(s,v,owner,{animation:true});assert(c);assert.deepEqual([c.hit.id,c.hit.hpAfter,c.hit.hurtVelocity.y,c.shot.frame,c.shot.phase],['zh3',0,-11,5,'hit']);
 const fly=beginStockNarutoIchigoUpUFly(v,c.hit);assert.deepEqual([fly.state.actionState,fly.state.hp,fly.state.alive,fly.state.vecY],[22,0,true,-11]);assert(!resolveIchigoUpUProjectile(c.shot,v,owner,{animation:true}));assert(!beginStockNarutoIchigoUpUFly(v,c.hit));
 const air={...b,frame:64,cachedBodyFrame:64,actionState:14,grounded:false,inAir:true,y:520,move:{jumpState:{}}};const h=resolveIchigoUpUProjectile(s,air,owner,{animation:true});assert(h);assert.equal(h.hit.hurtVelocity.y,-8);
 assert(!resolveIchigoUpUProjectile(s,{...air,cachedBodyFrame:null},owner,{animation:true}));assert(!resolveIchigoUpUProjectile(s,{...b,x:450},owner,{animation:true}));
});

test('F383 source jump only through F390; fabricated and expired grants rejected',()=>{
 let s=enterIchigoUpU(a,{up:true,skill:true},{enabled:true});
 while(s.frame!==383){assert(!hasIchigoUpUJumpGrant(s));s=advanceIchigoUpU(s,{animation:true});}
 assert(!hasIchigoUpUJumpGrant({...a,frame:383,actionState:40,active:s.active,actionLabel:s.actionLabel,actionGrants:s.actionGrants}));
 while(s.frame!==1){assert(hasIchigoUpUJumpGrant(s));s=advanceIchigoUpU(s,{animation:true});}
 assert(!hasIchigoUpUJumpGrant(s));
});
