import test from 'node:test';
import assert from 'node:assert/strict';
import {enterStockSakuraJ1,stepStockSakuraJ1} from '../core/stock-sakura-j1.mjs';
import {enterIchigoDownJ,advanceIchigoDownJ} from '../core/stock-ichigo-down-j.mjs';
import {readArcadeSakuraJ1Steel} from '../core/stock-arcade-candidate-strike.mjs';

function source(dir=1){
 let s=enterStockSakuraJ1({id:'sakura',pose:'idle',x:400,y:570,frame:1,vecX:0,vecY:0,facing:dir},{attack:true},{grounded:true,alive:true,enabled:true,preempted:false});
 let a=enterIchigoDownJ({id:'ichigo',slot:'p1',actorSymbol:642,x:400+dir*22,y:570,alive:true,grounded:true,inAir:false,facing:-dir,active:'move',pose:'idle',actionState:0},{attack:true,down:true},{enabled:true});
 for(let i=0;i<4;i++){s=stepStockSakuraJ1(s,{},{animation:true});a=advanceIchigoDownJ(a,{animation:true});}
 const v={...a,steel:true,defending:false,isTouchSide:false,isTouchBottom:true,hitGap:0,isAllowBeHit:true,hurtOverride:false,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000,qi:10,energy:100,energyOverLoad:false};
 const o={...s,slot:'p2',pose:'j1',cachedBodyFrame:s.frame,grounded:true,inAir:false,isTouchSide:false,isTouchBottom:true,alive:true,attackRate:1,qi:0};
 return {s,v,o};
}
test('actual mirrored #629 F162 k1 meets #642 F190 normal steel: pays once, preserves action, original secondary speed',()=>{
 for(const dir of [1,-1]){const {s,v,o}=source(dir);const r=readArcadeSakuraJ1Steel(s,v,o);
 assert.equal(r.actor.hp,980.5);assert.equal(r.actor.energy,88);assert.equal(r.actor.qi,12.4);assert.equal(r.actor.energyCooldown,24);assert.equal(r.actor.frame,190);assert.equal(r.actor.steelContactFlash,true);assert.equal(v.steelContactFlash,undefined);assert.equal(r.actor.active,'ichigo-down-j');assert.equal(r.actor.actionState,11);
 assert.equal(r.actor.hitGap,4);assert.equal(r.actor.isAllowBeHit,false);assert.equal(r.actor.vec2X,dir*3);assert(Math.abs(r.actor.damping2X-.9)<1e-8);assert.equal(r.hit.hitType,2);assert.equal(r.hit.hitVO.id,'k1');assert.equal(r.hit.frame,162);assert.equal(r.hit.actionFrame,190);
 assert.equal(readArcadeSakuraJ1Steel(s,r.actor,o),null);}
});
test('ordinary steel does not authorize out-of-window, stale, KO, wall, different / fake owner or absent overlap',()=>{
 const {s,v,o}=source();for(const p of [{frame:189,cachedBodyFrame:189},{frame:199,cachedBodyFrame:199},{steel:false},{cachedBodyFrame:189},{slot:'p2'},{actorSymbol:1168},{active:'guard'},{defending:true},{hp:19.5},{energy:0},{energyOverLoad:true},{isTouchSide:true},{inAir:true},{hurtOverride:true},{isAllowBeHit:false},{hitGap:1},{x:800}])assert.equal(readArcadeSakuraJ1Steel(s,{...v,...p},o),null,JSON.stringify(p));
 for(const p of [{slot:'p1'},{frame:163},{cachedBodyFrame:160},{attackRate:2},{actorSymbol:642},{isTouchSide:true},{pose:'j2'},{grounded:false}])assert.equal(readArcadeSakuraJ1Steel(s,v,{...o,...p}),null,JSON.stringify(p));
 assert.equal(readArcadeSakuraJ1Steel({...s},v,o),null);
 assert.equal(readArcadeSakuraJ1Steel(s,{...v,energy:12},o).actor.energyOverLoad,false);
});
