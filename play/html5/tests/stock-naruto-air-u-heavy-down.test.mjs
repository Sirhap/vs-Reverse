import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaJump,stepStockRukiaJump} from "../core/stock-rukia-jump.mjs";
import {enterStockRukiaAirU,stepStockRukiaAirU} from "../core/stock-rukia-air-u.mjs";
import {readStockRukiaAirUContact} from "../core/stock-rukia-air-u-contact.mjs";
import {beginStockNarutoAirUHeavyDown,stepStockNarutoAirUHeavyDown,isStockNarutoAirUHeavyDownState,
  isStockNarutoAirUHeavyDownReceipt} from "../core/stock-naruto-air-u-heavy-down.mjs";

function liveContact(facing=1){
  let k=createStockRukiaJump({x:530,y:570,facing}),tick=0;
  for(;k.y>520&&tick<60;tick++)k=stepStockRukiaJump(k,{jump:tick===0},{animation:tick%2===0}).state;
  let u=enterStockRukiaAirU(k,{skill:true},{animation:tick%2===0});
  assert(u);
  while(u.state.frame<116)u=stepStockRukiaAirU(u.state,{animation:++tick%2===0});
  const target={fighterId:"naruto",actorSymbol:737,x:u.state.x+100*facing,y:570,facing:-facing,
    grounded:true,alive:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hitGap:0,canBeHit:true,
    defending:false,steel:false,hurtOverride:false,allowLoseHP:true,defenseRate:1,flatDefense:0,hp:1000,hpMax:1000};
  const contact=readStockRukiaAirUContact({attacker:u.state,receipt:u.receipt,victim:target,
    animationTick:true,opposingPair:true,counterContact:false});
  assert(contact);
  return {contact,target};
}

for(const facing of [1,-1])test(`actual branded Air U → living direct heavy-down cadence, facing ${facing}`,()=>{
  const {contact,target}=liveContact(facing);
  assert.equal(beginStockNarutoAirUHeavyDown({...target,x:target.x+.05},contact),null);
  assert.equal(beginStockNarutoAirUHeavyDown(target,{...contact}),null);
  let {state,receipt}=beginStockNarutoAirUHeavyDown(target,contact);
  assert(isStockNarutoAirUHeavyDownState(state));
  assert(isStockNarutoAirUHeavyDownReceipt(receipt));assert(!isStockNarutoAirUHeavyDownReceipt({...receipt}));
  assert.equal(beginStockNarutoAirUHeavyDown(target,contact),null);
  assert.deepEqual([state.frame,state.actionState,state.hp,state.vecX,state.vecY,state.facing,state.canBeHit],
    [1033,22,880,facing*6,6,-facing,false]);
  assert.deepEqual(receipt.events.map(e=>[e.type,e.soundId]),[["hurt-fly-voice",1]]);
  assert.throws(()=>stepStockNarutoAirUHeavyDown({...state}),TypeError);
  for(let tick=0;tick<23;tick++)assert.deepEqual(stepStockNarutoAirUHeavyDown(state,{animation:true,worldRan:false}),{state,receipt:null});
  const rows=[];
  for(let tick=0;tick<43;tick++){
    const next=stepStockNarutoAirUHeavyDown(state,{animation:true});
    state=next.state;rows.push(next.receipt);
  }
  assert.deepEqual(rows.slice(0,3).map(r=>[r.frame,r.actionState,r.y]),[[1051,22,573],[1052,22,572.75],[1070,23,572.5]]);
  assert.deepEqual(rows.slice(0,4).map(r=>r.hitGap),[3,2,1,0]);
  assert(rows.slice(0,39).every(r=>r.cachedBodyFrame===null));
  assert.equal(rows[2].events.find(e=>e.type==="heavy-floor").shakeY,2);
  assert.deepEqual(rows[2].events.find(e=>e.type==="heavy-floor").effects.map(e=>e.symbol),[280,246]);
  assert(rows.slice(2,32).every(r=>r.frame===1070));
  assert.deepEqual(rows.slice(32,40).map(r=>r.frame),[1079,1080,1081,1082,1083,1084,1085,1]);
  assert.equal(rows[34].vecX,-facing*4);
  assert.equal(rows[35].x-rows[34].x,-facing*2);
  assert.deepEqual([rows[39].canBeHit,rows[39].acceptsInput,rows[40].canBeHit],[false,true,true]);
  assert(!rows.some(r=>[1046,1053,1061,1086].includes(r.frame)));
  assert.equal(state.y,570);
  assert.equal(state.hp,880);
  assert.equal(state.actionState,0);
  assert.equal(state.alive,true);
});
