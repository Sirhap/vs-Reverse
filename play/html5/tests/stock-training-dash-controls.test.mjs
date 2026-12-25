import test from "node:test";
import assert from "node:assert/strict";
import {bindLocalDuelInput} from "../core/local-duel-input.mjs";
import {installStockTrainingDashControls} from "../core/stock-training-dash-controls.mjs";

const keyboard=(target,code,type="keydown")=>{
  const event=Object.assign(new Event(type,{cancelable:true}),{code});
  target.dispatchEvent(event);
  return event.defaultPrevented;
};
test("stock input adds only one configured dash seat and retains cancel/disable safety",()=>{
  for(const [seat,code,other,index] of [["p1","KeyL","Numpad3",0],["p2","Numpad3","KeyL",1]]){
    const root=new EventTarget(),virtual=new Set([code,other]);
    let enabled=true;
    const input=bindLocalDuelInput(root,{enabled:()=>enabled,dashSeat:seat,
      touch:{sample:()=>virtual,releaseAll(){virtual.clear();}}});
    assert.equal(input.sample()[index].dash,true);
    assert(!Object.hasOwn(input.sample()[1-index],"dash"));
    assert.equal(keyboard(root,code),false,"Untrusted DOM events cannot hold training dash");
    root.dispatchEvent(new Event("blur"));
    assert.equal(input.sample()[index].dash,false);
    virtual.add(code);enabled=false;
    assert.equal(input.sample()[index].dash,false);
    enabled=true;
    assert.equal(input.sample()[index].dash,false);
    input.teardown();
  }
  const root=new EventTarget();
  const cpu=bindLocalDuelInput(root,{allowP2:false,dashSeat:"p2"});
  assert.deepEqual(cpu.sample()[1],{});
  cpu.teardown();
});

test("control owner only shows selected button; rejects synthetic pointer and restores hidden/disabled on dispose",()=>{
  const button=()=>Object.assign(new EventTarget(),{hidden:true,disabled:true});
  const p1=button(),p2=button();
  const controls={querySelector:s=>s.includes('="p1"')?p1:p2};
  assert.equal(installStockTrainingDashControls(controls,null),null);
  const installed=installStockTrainingDashControls(controls,"p2");
  assert.deepEqual([p1.hidden,p1.disabled,p2.hidden,p2.disabled],[true,true,false,false]);
  assert.throws(()=>installStockTrainingDashControls(controls,"p1"),TypeError);
  const injected=new Event("pointerdown",{cancelable:true});
  assert.equal(p2.dispatchEvent(injected),false);
  installed.dispose();installed.dispose();
  assert.deepEqual([p1.hidden,p1.disabled,p2.hidden,p2.disabled],[true,true,true,true]);
  installStockTrainingDashControls(controls,"p1").dispose();
});

test("signed normal training admits independent trusted touch mappings for both air dash seats",()=>{
 const root=new EventTarget(),held=new Set(["KeyL","Numpad3"]),input=bindLocalDuelInput(root,{dashSeat:"both",touch:{sample:()=>held,releaseAll(){held.clear();}}});
 assert(input.sample().every(s=>s.dash));held.delete("KeyL");assert.equal(input.sample()[0].dash,false);assert.equal(input.sample()[1].dash,true);
 assert.equal(keyboard(root,"KeyL"),false);assert.equal(keyboard(root,"Numpad3"),false);
 root.dispatchEvent(new Event("blur"));assert(input.sample().every(s=>!s.dash));input.teardown();
 const button=(label)=>{let aria=label;return Object.assign(new EventTarget(),{hidden:true,disabled:true,textContent:"冲",getAttribute:()=>aria,setAttribute:(_k,v)=>{aria=v;}});};
 const p1=button("一号冲刺"),p2=button("二号冲刺"),controls={querySelector:s=>s.includes('="p1"')?p1:p2};
 const owned=installStockTrainingDashControls(controls,"both",{airOnly:true});assert(!p1.hidden&&!p2.hidden);assert.deepEqual([p1.getAttribute(),p2.getAttribute()],["一号空中冲刺","二号空中冲刺"]);
 assert.equal(p1.dispatchEvent(new Event("pointerdown",{cancelable:true})),false);owned.dispose();assert(p1.hidden&&p2.hidden&&p1.disabled&&p2.disabled);assert.deepEqual([p1.getAttribute(),p2.getAttribute()],["一号冲刺","二号冲刺"]);
});
