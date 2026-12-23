import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterStockSakuraJ1 as enter,stepStockSakuraJ1 as step,readStockSakuraJ1Hit as contact} from "../core/stock-sakura-j1.mjs";
const eligible={enabled:true,alive:true,grounded:true,preempted:false},j={attack:true},opts={animationTick:true,opposed:true,previousContact:false,hitGap:0};
const walk=facing=>createStockWalk("sakura",{x:0,y:0,facing}),run=(s,to)=>{while(s.frame<to)s=step(s,{}, {animation:true});return s;};
test("only grounded neutral classic J from base idle",()=>{
  const w=walk(1);
  for(const key of Object.keys(eligible))assert.equal(enter(w,j,{...eligible,[key]:!eligible[key]}),null);
  for(const key of ["up","down","left","right","jump","skill","dash","super","assist","guard","catch"])assert.equal(enter(w,{...j,[key]:true},eligible),null);
  for(const fields of [{id:"sakura_g"},{pose:"walk"},{frame:158},{vecY:1},{x:Infinity},{facing:0}])assert.equal(enter({...w,...fields},j,eligible),null);
});
test("source callbacks, pause, directional travel and paid grant handoffs",()=>{
  for(const dir of [-1,1]){
    const start=enter(walk(dir),j,eligible),f160=run(start,160);assert.equal(f160.x,0);assert.equal(f160.cue,45);
    const tick=step(f160);assert.equal(tick.frame,160);assert(Math.abs(tick.x-dir*2.4)<1e-10);assert.equal(tick.cue,null);
    assert.equal(step(tick,j,{worldRan:false}),tick);
    const f163=run(tick,163);assert.equal(step(f163,j).pose,"j1");
    const f164=step(f163,j,{animation:true});assert(f164.cancelOpen);
    for(const [input,frame,name] of [[j,182,"砍2"],[{skill:true},358,"招1"],[{...j,skill:true},182,"砍2"]]){
      const out=step(f164,input);assert.equal(out.frame,frame);assert.equal(out.next,name);assert.equal(out.pose,"handoff");assert.equal(step(out),null);
    }
    const f169=run(f164,169);assert.equal(step(f169,j).frame,182);
    const f170=step(f169,{}, {animation:true});assert.equal(f170.actionState,40);assert(!f170.cancelOpen);assert.equal(step(f170,j).frame,170);
    const idle=step(run(f170,172),{}, {animation:true});assert.deepEqual([idle.frame,idle.pose,idle.vecX],[1,"idle",0]);
  }
});
test("active/strict positive intersection only, side, duplicate, pause and edge checks",()=>{
  const s0=enter(walk(1),j,eligible),victim={x:0,y:-32,width:1,height:2};
  assert.equal(contact(s0,victim,opts),null);const s=run(s0,162);
  const rect=contact(s,{x:-100,y:-100,width:300,height:300},opts).rect;
  assert.equal(rect.x,s.x-.1);assert.equal(rect.y,-33.25705413818359);
  for(const [x,y] of [[rect.x+rect.width,rect.y],[rect.x-1,rect.y],[rect.x,rect.y+rect.height],[rect.x,rect.y-1]]){
    assert.equal(contact(s,{x,y,width:1,height:1},opts),null);
  }
  const edge={x:rect.x+rect.width-.125,y:rect.y,width:1,height:1};
  const c=contact(s,edge,opts);assert.equal(c.rect.width,.125);assert.deepEqual(c.hit,{id:"k1",power:30,hitType:2,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
  for(const key of ["animationTick","opposed","previousContact","hitGap"])assert.equal(contact(s,edge,{...opts,[key]:key==="hitGap"?1:!opts[key]}),null);
  assert.equal(contact({...s},edge,opts),null);assert.equal(contact(run(s,164),edge,opts),null);
});
