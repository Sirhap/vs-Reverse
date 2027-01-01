import test from "node:test";
import assert from "node:assert/strict";
import {STOCK_ICHIGO_AIR_U_PROJECTILE,createIchigoAirUProjectile,advanceIchigoAirUProjectile,isIchigoAirUProjectile,resolveIchigoAirUProjectile,ichigoAirUHitStage,enterIchigoAirU,advanceIchigoAirU} from "../core/stock-ichigo-air-u.mjs";
import {createStockJump} from "../core/stock-jump.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
const ctx={mode:40,ichigoAirU:true,animation:false,actionEnabled:true,tick:5,stage:XIANSHI_STAGE,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
test("air U marker rotation, first exact source acceleration, one true floor event",()=>{
 assert.equal(STOCK_ICHIGO_AIR_U_PROJECTILE.rotation,45);for(const facing of [-1,1]){
  const a={id:"ichigo",active:"ichigo-air-u",frame:110,airUFire:true,facing,x:400,y:500};
  let p=createIchigoAirUProjectile(a,7);assert(isIchigoAirUProjectile(p));assert.equal(p.x,401+633/20*facing);assert.equal(p.y,509.7);
  p=advanceIchigoAirUProjectile(p,{stage:XIANSHI_STAGE,animation:true});assert.deepEqual([p.vx,p.vy,p.frame],[6*facing,6,2]);assert.equal(p.x,401+633/20*facing+2.5*facing);assert.equal(p.y,512.2);let floors=0;
  for(let i=0;p&&i<30;i++){p=advanceIchigoAirUProjectile(p,{stage:XIANSHI_STAGE,animation:true});if(p?.floorImpact){floors++;assert.equal(p.phase,"hit");assert(p.y>XIANSHI_STAGE.playerBottom);}}assert.equal(floors,1);assert.equal(p,null);
 }
});
test("air U source first qi, original move/air budget and F94 follow",()=>{
 const s=createStockJump("ichigo",{x:410,y:520,facing:1,inAir:true,phase:"rise",frame:59,vecY:-11,dampingY:.5,controllerOnFloor:false,jumping:true});
 const a={...s,id:"ichigo",slot:"p1",alive:true,active:"move",pose:"jump",move:{jumpState:s},grounded:false,qi:0};
 const n=enterIchigoAirU(a,{skill:true},ctx);assert(n);assert.deepEqual([n.frame,n.vecY,n.dampingY,n.airHitTimes,n.jumpTimes,n.qi],[103,-5,.5,0,0,5]);assert.equal(enterIchigoAirU({...a,airJSpent:true},{skill:true},ctx),null);
 const both={skill:true,super:true};
 assert.equal(enterIchigoAirU({...a,qi:298},both,ctx)?.qi,300,"U precedes air I and caps its own +5");
 assert.equal(enterIchigoAirU({...a,airJSpent:true},both,ctx),null);
 assert.equal(enterIchigoAirU(a,{...both,attack:true},ctx),null);
 assert.equal(enterIchigoAirU(a,{super:true},ctx),null);
 const chain={...a,active:"ichigo-air-j",frame:94,airJSkill:true,airJSpent:true,vecX:0,vecY:0};assert.equal(enterIchigoAirU(chain,{skill:true},ctx).frame,103);
 assert.equal(enterIchigoAirU(chain,both,ctx)?.frame,103);
 assert.equal(enterIchigoAirU({...chain,frame:93},{skill:true},ctx),null);
 let cur=n;const cues=[];for(let i=0;i<7;i++){cur=advanceIchigoAirU(cur,{...ctx,animation:true});if(cur.airUCue)cues.push(cur.airUCue);}
 assert.deepEqual(cues,[84,87]);assert.equal(cur.airUFire,true);assert.equal(cur.frame,110);
});

test("signed projectile contact binds its exact stage and refuses a foreign stage",()=>{
 const owner={id:"ichigo",slot:"p1",active:"ichigo-air-u",frame:110,airUFire:true,facing:1,x:400,y:250};
 const target={id:"naruto",slot:"p2",active:"move",pose:"idle",actionState:0,alive:true,grounded:true,inAir:false,facing:-1,x:450,y:305,frame:1,cachedBodyFrame:1,hp:1000,hitGap:0,canBeHit:true};
 const stage={...XIANSHI_STAGE,id:"senlin",playerBottom:556};
 const shot=advanceIchigoAirUProjectile(createIchigoAirUProjectile(owner,12),{stage,animation:true});
 const found=resolveIchigoAirUProjectile(shot,target,owner,{stage,animation:true});assert(found);assert.equal(found.hit.hpAfter,920);
 assert.equal(ichigoAirUHitStage(found.hit,target),stage);assert.equal(ichigoAirUHitStage(found.hit,{...target}),undefined);
 assert.equal(resolveIchigoAirUProjectile(shot,target,owner,{stage:{...stage,id:"not-admitted"},animation:true}),null);
});
test("only an actual stable signed Sword Tomb wall guard admits the original heavy bullet",()=>{
 const stage={...XIANSHI_STAGE,id:"jianchang",left:0,right:2047,playerBottom:554};
 const owner={id:"ichigo",slot:"p1",active:"ichigo-air-u",frame:110,airUFire:true,facing:1,x:1987,y:499};
 const target={id:"naruto",slot:"p2",active:"guard",pose:"guard",actionState:20,defenseType:1,defenseActive:true,alive:true,grounded:true,inAir:false,facing:-1,x:2037,y:554,frame:1018,cachedBodyFrame:1018,hp:1000,energy:100,hitGap:0,canBeHit:true,isTouchSide:true,vecX:0,vecY:0};
 const shot=advanceIchigoAirUProjectile(createIchigoAirUProjectile(owner,12),{stage,animation:true});const h=resolveIchigoAirUProjectile(shot,target,owner,{stage,animation:true})?.hit;
 assert.deepEqual([h.kind,h.hpAfter,h.energyAfter,h.stableWall,h.wallRecoil],["block",996,84,true,undefined]);
 assert.equal(resolveIchigoAirUProjectile(shot,{...target,vecX:.001},owner,{stage,animation:true}),null);
 assert.equal(resolveIchigoAirUProjectile(shot,{...target,x:2036.9},owner,{stage,animation:true}),null);
 assert.equal(resolveIchigoAirUProjectile(shot,{...target,cachedBodyFrame:1017},owner,{stage,animation:true}),null);
});
