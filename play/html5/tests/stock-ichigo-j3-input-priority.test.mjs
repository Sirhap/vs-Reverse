import test from 'node:test';
import assert from 'node:assert/strict';
import {createLocalDuel} from '../core/local-duel-state.mjs';
import {createLocalStockActor,makeLocalStockStep} from '../core/local-duel-actors.mjs';
import * as narutoJ from '../core/stock-naruto-j.mjs';

const step=makeLocalStockStep({narutoJ,capabilities:{p1:['walk','jump','ground-j1','ground-j2','ichigo-ground-u'],p2:['walk','jump','ground-j1']}});
const world=createLocalDuel({createActor:createLocalStockActor,mode:40});
const context={mode:40,animation:true,stage:world.stage,camera:world.camera,speedPlus:.5,actionEnabled:true,
  ichigoThirdJ:true,ichigoDownJ:true,ichigoUpJ:true,ichigoDownU:true,ichigoUpU:true};
const neutral={left:false,right:false,up:false,down:false,jump:false,attack:false,skill:false,super:false,assist:false,dash:false};

// Drive the existing source control adapter from a genuine birth state. Do
// not synthesize F152, its grants, or an action by assigning actor fields.
function setup(facing,frame=152){
  let a=createLocalStockActor('ichigo',{...world.stage.p1pos,facing,slot:'p1'}),tick=0;
  const next=(s,input={})=>step(s,world.p2,{...neutral,...input},{...context,tick:++tick});
  function until(f){for(let i=0;i<45&&a.frame!==f;i++)a=next(a);assert.equal(a.frame,f);}
  a=next(a,{attack:true});assert.equal(a.actionLabel,'砍1');until(135);
  a=next(a,{attack:true});assert.equal(a.actionLabel,'砍2');until(frame);
  if(frame>=152&&frame<160)assert.deepEqual(a.actionGrants,{skill2:'砍技2',attack:'砍3',bishaSUPER:'超必杀',bishaSUPERQi:300,zhao2:'招2'});
  else assert.deepEqual(a.actionGrants,{});
  return {a,next};
}
for(const facing of [1,-1]){
  // FighterKeyCtrl.attack excludes only W/S/K; source F152 has no neutral
  // U or I grant. Both are ordinary held inputs, not overlapping hitboxes.
  for(const [name,input] of Object.entries({JU:{attack:true,skill:true},JI:{attack:true,super:true}})){
    test(`F152 ${name} does not veto neutral J (facing ${facing})`,()=>{
      const {a,next}=setup(facing),n=next(a,input);
      assert.deepEqual([n.frame,n.actionLabel,n.actionState,n.attackEvent,n.actionGrants],[165,'砍3',10,164,{}]);
    });
  }
  test(`F152 legal and illegal directions keep source ordering (facing ${facing})`,()=>{
    const {a,next}=setup(facing);
    const result=input=>{const n=next(a,input);return [n.frame,n.actionLabel];};
    assert.deepEqual(result({attack:true}),[165,'砍3']);
    assert.deepEqual(result({skill:true}),[153,'砍2']);
    assert.deepEqual(result({super:true}),[153,'砍2']);
    assert.deepEqual(result({attack:true,jump:true,skill:true}),[153,'砍2']);
    assert.deepEqual(result({down:true,attack:true}),[153,'砍2']);
    assert.deepEqual(result({up:true,attack:true}),[239,'砍技2']);
    assert.deepEqual(result({up:true,attack:true,skill:true}),[239,'砍技2']);
    assert.deepEqual(result({down:true,skill:true}),[307,'招2']);
  });
  for(const frame of [151,160])test(`F${frame} still denies neutral JU/JI (facing ${facing})`,()=>{
    const {a,next}=setup(facing,frame);
    for(const input of [{attack:true,skill:true},{attack:true,super:true}]){
      const n=next(a,input);assert.deepEqual([n.frame,n.actionLabel,n.attackEvent],[frame+1,'砍2',null]);
    }
  });
}
