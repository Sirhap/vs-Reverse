import test from 'node:test';import assert from 'node:assert/strict';
import {enterIchigoDownJ,advanceIchigoDownJ,readIchigoDownJAttack,resolveIchigoDownJHit,resolveIchigoDownJCounter,readIchigoDownJHitVO,ownsIchigoDownJState,readIchigoDownJSourceMarker} from '../core/stock-ichigo-down-j.mjs';
import {beginStockNarutoIchigoDownJFly} from '../core/stock-naruto-ground-u-fly.mjs';
import {stockSecondJWorldRect,stockSecondJIntersection} from '../core/stock-second-j.mjs';
import {startStockArcadeIchigoDownJFly,advanceArcadeGroundUFly} from '../core/stock-arcade-ground-u-fly.mjs';
const p={id:'ichigo',fighterId:'ichigo',slot:'p1',actorSymbol:642,frame:1,actionLabel:'站立',actionState:0,active:'move',pose:'idle',x:250,y:570,facing:1,grounded:true,alive:true,hp:1000,hpMax:1000,defenseRate:1,flatDefense:0,energy:100,hitGap:0,canBeHit:true,allowLoseHP:true,qi:50,powerRate:1};
const n={id:'naruto',fighterId:'naruto',slot:'p2',actorSymbol:737,frame:1,cachedBodyFrame:1,actionLabel:'站立',actionState:0,active:'move',x:300,y:570,facing:-1,grounded:true,alive:true,hp:1000,hpMax:1000,hitGap:0,canBeHit:true,allowLoseHP:true,energy:100,defenseRate:1,flatDefense:0,powerRate:1};
test('Source #642 砍技1 neutral/J3 grant, steel 190–198, original two cues and end state40',()=>{
 const mode={enabled:true},press={attack:true,down:true};assert(!enterIchigoDownJ(p,{attack:true},mode));assert(!enterIchigoDownJ(p,press,{enabled:false}));
 const chain={...p,active:'attack',frame:173,actionLabel:'砍3',actionState:10,actionGrants:{skill1:'砍技1'}};assert(enterIchigoDownJ(chain,press,mode));assert(!enterIchigoDownJ({...chain,frame:172},press,mode));
 let a=enterIchigoDownJ(p,press,mode),cues=[];while(a.frame!==1){if(a.downJCue)cues.push([a.frame,a.downJCue]);if(a.frame>=190&&a.frame<=198)assert(a.steelBody);else assert(!a.steelBody);if(a.frame===200)assert(a.downJShake);if(a.frame===212)assert.equal(a.actionState,40);a=advanceIchigoDownJ(a,{animation:true});}assert.deepEqual(cues,[[195,84],[196,172]]);assert.equal(a.qi,60);
});
test('source small and wide marker windows, exact target geometry, ordinary living fly and guard cost',()=>{
 assert(!readIchigoDownJAttack(196));assert(!readIchigoDownJAttack(199));assert(!readIchigoDownJAttack(203));assert.equal(readIchigoDownJAttack(197),readIchigoDownJAttack(198));assert.equal(readIchigoDownJAttack(201),readIchigoDownJAttack(202));
 const a={...p,active:'ichigo-down-j',actionLabel:'砍技1',actionState:11,frame:197,cachedBodyFrame:197};assert(!resolveIchigoDownJHit(a,n));
 let b={...n,x:270,hp:60};const close=resolveIchigoDownJHit(a,b);assert(close);assert.equal(close.hpAfter,0);assert.deepEqual(close.hurtVelocity,{x:8,y:0});const fly=beginStockNarutoIchigoDownJFly(b,close);assert.equal(fly.state.actionState,22);assert.equal(fly.state.alive,true);assert(!beginStockNarutoIchigoDownJFly(b,close));
 const wide={...a,frame:201,cachedBodyFrame:201};assert(resolveIchigoDownJHit(wide,n));assert(!resolveIchigoDownJHit(wide,{...n,x:380}));assert(!resolveIchigoDownJHit(wide,{...n,hitGap:1}));
 b={...n,active:'guard',actionLabel:'防御',actionState:20,frame:1018,cachedBodyFrame:1018,defenseType:1,defenseActive:true};const guard=resolveIchigoDownJHit(wide,b);assert.deepEqual([guard.kind,guard.hpAfter,guard.energyAfter,guard.hitGap,guard.holdAnimation],['block',996,10,8,10]);const broken=resolveIchigoDownJHit(wide,{...b,energy:89});assert.deepEqual([broken.kind,broken.hpAfter,broken.energyAfter,broken.hitGap,broken.holdAnimation],['break',988,0,10,42]);
 const rear=resolveIchigoDownJHit(wide,{...b,facing:1});assert.equal(rear.kind,'hit');
});
test('Naruto physical counter during source steel is reduced without interruption, outside is ordinary hit',()=>{
 const a={...n,x:274,frame:132,cachedBodyFrame:132,actionLabel:'砍1',actionState:10};
 const b={...p,active:'ichigo-down-j',actionLabel:'砍技1',actionState:11,frame:190,cachedBodyFrame:190,steelBody:true};
 const c=resolveIchigoDownJCounter(a,b);assert(c);assert.deepEqual([c.kind,c.hpAfter,c.energyAfter],['steel',987,92]);
 assert.equal(resolveIchigoDownJCounter(a,{...b,frame:199,cachedBodyFrame:199,steelBody:false}).kind,'hit');
});


test("source S+J markers use exact steel window, close F197 and wide F201, plus source Type3 hurtType1",()=>{
 const press={down:true,attack:true},flags={enabled:true},body={x:-11.35,y:-44.014599609375,width:21.665001678466798,height:44.74601551797241};
 for(const facing of [-1,1]){
  const frames=[],cues=[],steel=[];let a=enterIchigoDownJ({...p,facing},press,flags),shake=false;
  assert(ownsIchigoDownJState(a));assert(!ownsIchigoDownJState({...p,active:a.active,actionLabel:a.actionLabel,actionState:11,frame:197,cachedBodyFrame:197}));
  while(a.frame!==1){if(a.downJCue)cues.push(a.downJCue);if(a.steelBody)steel.push(a.frame);shake||=a.downJShake;
   const marker=readIchigoDownJSourceMarker(a);if(marker){
    frames.push(a.frame);assert.equal(marker.hitVO,readIchigoDownJHitVO(a.frame));
    for(const gap of [20,55]){const b={x:a.x+facing*gap,y:a.y,facing:-facing};
      const overlap=stockSecondJIntersection(stockSecondJWorldRect(marker.attack,a),stockSecondJWorldRect(body,b));
      assert.equal(!!overlap,gap===20||a.frame>=201);
    }
   }
   if(a.frame===197)assert.equal(readIchigoDownJSourceMarker({...a,cachedBodyFrame:196}),null);
   a=advanceIchigoDownJ(a,{animation:true});
  }
  assert.deepEqual(frames,[197,198,201,202]);assert.deepEqual(cues,[84,172]);assert.deepEqual(steel,[190,191,192,193,194,195,196,197,198]);assert(shake);assert.equal(a.qi,60);assert(!ownsIchigoDownJState(a));
 }
 assert.deepEqual(readIchigoDownJHitVO(197),{id:"kj1",power:80,hitType:3,hitx:8,hity:0,hurtTime:0,hurtType:1,isBreakDef:true,checkDirect:true});
 assert.equal(readIchigoDownJHitVO(199),null);assert.equal(readIchigoDownJHitVO(203),null);
 const j3={...p,active:"attack",actionLabel:"砍3",actionState:10,actionGrants:{skill1:"砍技1"}};
 assert(!enterIchigoDownJ({...j3,frame:172},press,flags));assert(ownsIchigoDownJState(enterIchigoDownJ({...j3,frame:173},press,flags)));assert(!enterIchigoDownJ({...j3,frame:184},press,flags));
});

test("Sakura source Type3 80/±8 uses common ordinary fly/down/up lifecycle, not Type5 or ordinary hurt",()=>{
 const stage={left:0,right:1000,playerBottom:570,bottom:600,floors:[]};
 for(const facing of [-1,1]){
  const v={id:"sakura",actorSymbol:629,slot:"p2",x:500,y:570,facing:-facing,active:"move",pose:"idle",frame:1,cachedBodyFrame:1,alive:true,grounded:true,inAir:false,isTouchBottom:true,isTouchSide:false,hp:1000,qi:0,hitGap:0,isAllowBeHit:true,energy:100,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  const hit={sourceAction:"ichigo-down-j",attacker:"ichigo",target:"sakura",frame:197,power:80,pushX:facing*8,hpBefore:1000,hpAfter:920,wall:false,recoil:null,hitVO:readIchigoDownJHitVO(197)};
  let s=startStockArcadeIchigoDownJFly(v,hit);assert(s);assert.deepEqual([s.hp,s.qi,s.vecX,s.vecY,s.frame,s.actionState,s.flyLeft,s.hitGap],[920,6.4,8*facing,0,932,22,15,4]);
  assert(!startStockArcadeIchigoDownJFly(v,{...hit,hitVO:{...hit.hitVO,hitType:5}}));assert(!startStockArcadeIchigoDownJFly({...v,hp:80},{...hit,hpBefore:80,hpAfter:0}));
  const frames=new Set([932]),states=new Set([22]),events=[];let max=0;
  for(let t=1;t<220&&s.active!=="move";t++){s=advanceArcadeGroundUFly(s,{camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},animation:t%2===0},stage,(kind,a,sound)=>events.push([kind,sound]));frames.add(s.frame);states.add(s.actionState);max=Math.max(max,570-s.y);}
  assert([932,945,952,961,968,976,1].every(f=>frames.has(f)),[...frames]);assert([22,24,23,0].every(x=>states.has(x)));assert.deepEqual(events,[[543,16],[261,22]]);assert(max>0);assert.equal(s.hp,920);assert(s.isAllowBeHit);
 }
});
