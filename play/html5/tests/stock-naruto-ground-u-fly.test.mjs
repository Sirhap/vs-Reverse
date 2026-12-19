import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk,stepStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaGroundUFromSpawn,stepStockRukiaGroundU} from "../core/stock-rukia-ground-u.mjs";
import {readStockRukiaGroundUContact} from "../core/stock-rukia-ground-u-contact.mjs";
import {beginStockNarutoGroundUFly,stepStockNarutoGroundUFly,isStockNarutoGroundUFlyState,
  isStockNarutoGroundUFlyReceipt} from "../core/stock-naruto-ground-u-fly.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";

function liveContact(){
  const y=stage.playerBottom;
  const warm=stepStockRukiaWalk(createStockRukiaWalk({x:stage.p1pos.x,y,facing:1}),{
    animate:true,targetX:stage.p2pos.x,
  }).state;
  let u=enterStockRukiaGroundUFromSpawn(warm,{skill:true});
  while(u.state.frame<345)u=stepStockRukiaGroundU(u.state,{animation:true});
  const target={fighterId:"naruto",actorSymbol:737,x:stage.p2pos.x,y,facing:-1,
    grounded:true,alive:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",
    hitGap:0,canBeHit:true,defending:false,steel:false,hurtOverride:false,allowLoseHP:true,
    defenseRate:1,flatDefense:0,hp:1000,hpMax:1000};
  const contact=readStockRukiaGroundUContact({attacker:u.state,receipt:u.receipt,victim:target,
    animationTick:true,opposingPair:true,counterContact:false});
  assert(contact);
  return {contact,target};
}

test("owned Ground U damage starts static Naruto F1033; attacker freeze parks physics",()=>{
  const {contact,target}=liveContact();
  assert.equal(beginStockNarutoGroundUFly({...target,x:target.x+1},contact),null);
  assert.equal(beginStockNarutoGroundUFly(target,{...contact}),null);
  let {state,receipt}=beginStockNarutoGroundUFly(target,contact);
  assert(isStockNarutoGroundUFlyState(state));
  assert(isStockNarutoGroundUFlyReceipt(receipt));assert(!isStockNarutoGroundUFlyReceipt({...receipt}));
  assert.equal(beginStockNarutoGroundUFly(target,contact),null);
  assert.throws(()=>stepStockNarutoGroundUFly({...state}),TypeError);
  assert.deepEqual([state.frame,state.actionState,state.hp,state.vecX,state.vecY,state.canBeHit],[1033,22,900,10,0,false]);
  assert.deepEqual(receipt.events.map(e=>[e.type,e.soundId]),[["hurt-fly-voice",1]]);
  for(let i=0;i<23;i++)assert.deepEqual(stepStockNarutoGroundUFly(state,{animation:true,worldRan:false}),{state,receipt:null});
  const moved=stepStockNarutoGroundUFly(state,{animation:false});
  assert.equal(moved.state.x,state.x+5);
  assert.deepEqual([moved.state.y,moved.state.frame,moved.state.hitGap],[stage.playerBottom,1033,4]);
});

test("ordinary fly observes real floor, bounce arc, low down and living recovery",()=>{
  const {contact,target}=liveContact();
  let {state}=beginStockNarutoGroundUFly(target,contact);
  const anim=[];
  const all=[];
  for(let tick=0;tick<200&&!(state.phase==="idle"&&state.canBeHit);tick++){
    const animation=tick%2===0;
    const next=stepStockNarutoGroundUFly(state,{animation});
    state=next.state;all.push(next.receipt);
    if(animation)anim.push(next.receipt);
  }
  assert.equal(anim[0].frame,1033);
  assert(anim.slice(1,14).every(r=>r.frame===1046));
  assert.deepEqual(anim.slice(0,15).map(r=>r.childFrame),[null,2,3,4,5,6,7,8,9,10,1,2,3,4,null]);
  for(let i=1;i<all.length;i++){
    const old=all[i-1],row=all[i];
    if(i%2===1)assert.equal(row.childFrame,old.childFrame);
  }
  assert.deepEqual(anim.slice(14,17).map(r=>[r.frame,r.actionState]),[[1051,22],[1052,22],[1061,24]]);
  assert.deepEqual(anim.slice(0,4).map(r=>r.hitGap),[3,2,1,0]);
  assert.equal(anim[16].vecY,-3);
  const down=anim.findIndex(r=>r.frame===1070);
  assert(down>17);
  assert(all.some(r=>r.frame===1061&&r.inAir&&r.y<stage.playerBottom),"expected genuine bounce displacement");
  assert.deepEqual([anim[down].inAir,anim[down].y,anim[down].actionState],[false,stage.playerBottom,23]);
  assert(anim.slice(down,down+15).every(r=>r.frame===1070));
  assert.deepEqual(anim.slice(down+15,down+23).map(r=>r.frame),[1079,1080,1081,1082,1083,1084,1085,1]);
  assert.equal(anim[down+17].vecX,-4);
  const floors=all.flatMap(r=>r.events.filter(e=>e.effects));
  assert.deepEqual(floors.map(e=>[e.type,e.shakeY,e.effects[0].symbol,e.effects[0].soundId]),
    [["normal-floor",3,543,16],["low-floor",1,261,22]]);
  assert(!all.some(r=>[1047,1053,1086].includes(r.frame)||r.events.some(e=>e.soundId===603)));
  assert(all.every(r=>r.hp===900&&r.actionState!==30));
  assert.deepEqual([state.phase,state.hp,state.alive,state.canBeHit,state.cachedBodyFrame],["idle",900,true,true,1]);
});
