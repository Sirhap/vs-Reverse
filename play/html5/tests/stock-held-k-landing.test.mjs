import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {bindLocalDuelInput} from "../core/local-duel-input.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";

function fixture(id,seat,flags={}){
  const inputTarget=new EventTarget(),doc=new EventTarget();doc.hidden=false;
  Object.defineProperty(inputTarget,"document",{value:doc});
  const input=bindLocalDuelInput(inputTarget,{});
  const code=seat===1?"KeyK":"Numpad2",attack=seat===1?"KeyJ":"Numpad1";
  const dispatch=(type,code,repeat=false)=>{
    const event=new Event(type,{cancelable:true});
    Object.assign(event,{code,keyCode:0,repeat});
    inputTarget.dispatchEvent(event);
  };
  let world=0;
  let s=createJumpPreviewState(createStockWalk(id,{...stage["p"+seat+"pos"],facing:seat===1?1:-1}));
  const rows=[];
  const tick=(options={})=>{
    s=stepJumpPreview(s,input.sample()[seat-1],{world:++world,animation:world%2===0,jumpEnabled:true,airJumpEnabled:true,...flags,...options});
    rows.push(s.evidence);return s;
  };
  const until=(predicate,options={})=>{
    for(let n=0;n<260;n++){const next=tick(options);if(predicate(next))return next;}
    assert.fail("expected movement transition not reached");
  };
  const begin=()=>dispatch("keydown",code);
  return {input,inputTarget,doc,code,attack,dispatch,begin,until,tick,rows,get state(){return s;}};
}
for(const [id,seat] of [["ichigo",1],["naruto",2]]){
  function completeHeldCycle(f){
    f.begin();
    // First K is real held input from the current input owner; same snapshot
    // is then sampled on every world with no synthetic extra keydown.
    const idle=f.until(s=>s.evidence.event==="idle");
    const jumps=f.rows.filter(r=>r.event==="launch"||r.event==="air-launch");
    assert.deepEqual(jumps.map(r=>[r.event,r.frame,r.jumpTimes]),[["launch",59,1],["air-launch",59,0]]);
    assert.equal(idle.evidence.frame,1);assert.equal(idle.evidence.y,570);assert.equal(idle.evidence.jumpTimes,2);
    assert.equal(f.rows.find(r=>r.event==="land").jumpTimes,2);
    const regrant=f.rows.findIndex(r=>r.event==="air-launch");
    assert(regrant>0&&f.rows.slice(regrant+1).every(r=>r.event!=="air-launch"),"no third air jump before actual landing");
    return idle;
  }
  test(id+": classic held K must initiate a fresh ground jump immediately after real F79 idle",()=>{
    const f=fixture(id,seat);try{
      const idle=completeHeldCycle(f),next=f.tick();
      console.log(JSON.stringify({id,firstCycle:f.rows.filter(r=>["launch","air-launch","land","idle"].includes(r.event)),next:next.evidence,latch:next.releaseRequired}));
      assert.equal(next.evidence.tick,idle.evidence.tick+1);
      assert.equal(next.evidence.jump,true);
      assert.equal(next.evidence.event,"admit","classic held K is still down after idle granted the ground jump");
      assert.equal(next.evidence.frame,54);
      const relaunched=f.until(s=>s.evidence.event==="launch");
      assert.equal(relaunched.evidence.jumpTimes,1);
    }finally{f.input.teardown();}
  });
  test(id+": release at idle stops the next cycle; one fresh K starts normally",()=>{
    const f=fixture(id,seat);try{
      completeHeldCycle(f);f.dispatch("keyup",f.code);
      const next=f.tick();assert.equal(next.evidence.frame,1);assert.equal(next.evidence.jump,false);
      f.begin();assert.equal(f.tick().evidence.event,"admit");
    }finally{f.input.teardown();}
  });
  test(id+": J+K while ground idle and action lock remain vetoes, not extra jump",()=>{
    const f=fixture(id,seat);try{
      completeHeldCycle(f);
      f.dispatch("keydown",f.attack);
      const both=f.tick();assert.equal(both.evidence.frame,1);assert(!both.jumpState);
      f.dispatch("keyup",f.attack);
      const locked=f.tick({enabled:false});assert.equal(locked.evidence.frame,1);assert(!locked.jumpState);
    }finally{f.input.teardown();}
  });
  test(id+": limited ordinary preview stays one jump, requires release to repeat",()=>{
    const f=fixture(id,seat,{airJumpEnabled:false});try{
      f.begin();const idle=f.until(s=>s.evidence.event==="idle");
      assert.deepEqual(f.rows.filter(r=>["launch","air-launch","land"].includes(r.event)).map(r=>r.event),["launch","land"]);
      assert(idle.releaseRequired);
      const next=f.tick();assert.equal(next.evidence.frame,1);assert.equal(next.evidence.jump,true);
      f.dispatch("keyup",f.code);f.tick();f.begin();assert.equal(f.tick().evidence.event,"admit");
    }finally{f.input.teardown();}
  });
  test(id+": missing ground jump admission cannot start a jump even with held K",()=>{
    const f=fixture(id,seat,{jumpEnabled:false});try{
      f.begin();for(let i=0;i<5;i++){assert.equal(f.tick().evidence.frame,1);assert.equal(f.state.jumpState,null);}
    }finally{f.input.teardown();}
  });
  test(id+": prior bounded preview latch remains protective when authorization later changes",()=>{
    const f=fixture(id,seat,{airJumpEnabled:false});try{
      f.begin();const idle=f.until(s=>s.evidence.event==="idle");assert(idle.releaseRequired);
      // Authorization switch while the original press is still held is a
      // different case from a clean signed classic jump cycle throughout.
      const next=f.tick({airJumpEnabled:true});
      assert.equal(next.evidence.frame,1);assert(next.releaseRequired);
      f.dispatch("keyup",f.code);f.tick({airJumpEnabled:true});f.begin();
      assert.equal(f.tick({airJumpEnabled:true}).evidence.event,"admit");
    }finally{f.input.teardown();}
  });
  for(const signal of ["blur","pagehide","orientationchange","visibilitychange","reset","teardown"]){
    test(id+": "+signal+" clears held K at idle, including a stale repeat keydown",()=>{
      const f=fixture(id,seat);
      try{
        completeHeldCycle(f);
        if(signal==="visibilitychange"){f.doc.hidden=true;f.doc.dispatchEvent(new Event(signal));}
        else if(signal==="reset")f.input.reset();
        else if(signal==="teardown")f.input.teardown();
        else f.inputTarget.dispatchEvent(new Event(signal));
        const next=f.tick();assert.equal(next.evidence.jump,false);assert.equal(next.evidence.frame,1);
        f.dispatch("keydown",f.code,true);
        const stale=f.tick();assert.equal(stale.evidence.jump,false);assert.equal(stale.evidence.frame,1);
      }finally{f.input.teardown();}
    });
  }
}
