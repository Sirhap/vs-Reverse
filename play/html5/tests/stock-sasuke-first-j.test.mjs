import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJCancel,readSasukeFirstJGeometry,sampleSasukeFirstJContact} from "../core/stock-sasuke-first-j.mjs";
const options={grounded:true,alive:true};
const walk=(f=1)=>createStockWalk("sasuke",{x:0,y:0,facing:f});
const start=(f=1)=>enterSasukeFirstJ(walk(f),{attack:true},options);
function frames(f=1){
  let s=start(f);const a=[s];
  while(s.pose==="attack"){s=stepSasukeFirstJ(s);s=stepSasukeFirstJ(s,{animation:true});a.push(s);}
  return a;
}
test("base idle only, canonical timeline, normalized controls and two independent StartSound events",()=>{
  for(const args of [[walk(),{attack:true,jump:true},options],[walk(),{attack:true},{...options,grounded:false}],
    [{...walk(),actorSymbol:966},{attack:true},options],[{...walk(),id:"naruto"},{attack:true},options]])assert.equal(enterSasukeFirstJ(...args),null);
  const a=frames(),b=frames(-1);
  assert.deepEqual(a.map(v=>v.frame),[...Array.from({length:17},(_,i)=>161+i),1]);
  assert.deepEqual(a.filter(v=>v.soundId).map(v=>[v.frame,v.soundId]),[[164,50],[165,53]]);
  assert.deepEqual(a.filter(v=>readSasukeFirstJGeometry(v)?.attack).map(v=>v.frame),[167,168,169]);
  assert.deepEqual(a.filter(v=>v.actionState===40).map(v=>v.frame),[175,176,177]);
  assert.equal(a[4].vecX,9.6);assert.equal(a[4].dampingX,.96);
  assert.equal(stepSasukeFirstJ(a[4]).x,4.8);assert.equal(stepSasukeFirstJ(a[4]).soundId,null);
  assert.equal(stepSasukeFirstJ(a[4],{animation:true,worldRan:false}),a[4]);
  assert(Math.abs(a.at(-1).x-26.4)<1e-10);assert.equal(b.at(-1).x,-a.at(-1).x);
  assert.equal(a.at(-1).pose,"idle");assert.equal(a.at(-1).vecX,0);
  assert.throws(()=>stepSasukeFirstJ(a.at(-1)),TypeError);
});
test("F169 grants first sampled on next world poll, F175 clears. Eligible I before J only with 100 qi",()=>{
  const a=frames(),both={attack:true,super:true};
  for(const s of a){
    for(const qi of [99,100]){
      const f=readSasukeFirstJCancel(s,both,qi);
      if(s.frame<169||s.frame>=175){assert.equal(f,null);continue;}
      assert.equal(f.frame,qi===100?538:187);assert.equal(f.qiCost,qi===100?100:0);
      assert.equal(readSasukeFirstJCancel(s,{attack:true,jump:true}),null);
      assert.equal(readSasukeFirstJCancel(s,{...both,up:true},qi),null);
      assert.equal(stepSasukeFirstJ(s,{input:both,qi}).pose,"handoff");
    }
  }
  const s=stepSasukeFirstJ(a[7],{input:both,qi:150,animation:true});
  assert.equal(s.frame,169);assert.equal(stepSasukeFirstJ(s,{input:both,qi:150}).actionLabel,"必杀");
  assert.equal(stepSasukeFirstJ(a[13],{input:{attack:true},animation:true}).frame,187);
  assert.equal(stepSasukeFirstJ(a[14],{input:{attack:true},animation:true}).frame,176);
});
test("exact mirror, cold/foreign sample denied; edge contact has zero area and cannot hit",()=>{
  const a=frames()[6],b=frames(-1)[6],ga=readSasukeFirstJGeometry(a),gb=readSasukeFirstJGeometry(b);
  assert.equal(a.frame,167);assert.equal(ga.attack.top,(-454-243*65582/65536)/20);
  assert(Math.abs(ga.attack.left+gb.attack.right)<1e-12);assert(Math.abs(ga.attack.right+gb.attack.left)<1e-12);
  assert.equal(ga.body.top,(-454-638*65582/65536)/20);
  const target={fighterId:"ichigo",actorSymbol:642,grounded:true,alive:true,frame:1,cachedBodyFrame:1,actionState:0,
    actionLabel:"站立",x:ga.attack.right+(231-20)/20,y:0,facing:1}, opt={animationTick:true,opposingPair:true};
  const sample=(s,t,o)=>sampleSasukeFirstJContact(s,t,o);
  assert.equal(sample(a,target,opt),null);
  const t={...target,x:target.x-.125};
  const hit=sample(a,t,opt);
  assert.equal(hit.rect.width,.125);assert(hit.rect.height>0);
  assert.deepEqual(hit.hitVO,{id:"k1",power:20,hitType:2,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
  for(const v of [{...t,cachedBodyFrame:0},{...t,actorSymbol:966},{...t,alive:false},{...t,y:300}])assert.equal(sample(a,v,opt),null);
  for(const o of [{...opt,animationTick:false},{...opt,opposingPair:false}])assert.equal(sample(a,t,o),null);
  assert.equal(sample({...a},t,opt),null);assert.equal(sample(frames()[9],t,opt),null);
});
