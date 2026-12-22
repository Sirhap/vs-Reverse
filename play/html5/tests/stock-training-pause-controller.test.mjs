import test from "node:test";
import assert from "node:assert/strict";
import {createStockTrainingPauseController} from "../core/stock-training-pause-controller.mjs";

function emitter(){
  const listeners=new Map();
  return {
    addEventListener(type,fn,{signal}={}){
      const list=listeners.get(type)??[];
      list.push({fn,signal});listeners.set(type,list);
    },
    fire(type,init={}){
      const event={type,isTrusted:true,defaultPrevented:false,consumed:false,
        preventDefault(){this.defaultPrevented=true;},stopImmediatePropagation(){this.consumed=true;},...init};
      for(const {fn,signal} of listeners.get(type)??[]){
        if(signal?.aborted)continue;
        fn(event);
        if(event.consumed)break;
      }
      return event;
    },
  };
}

function host(options={}){
  const windowTarget=emitter(),toggleButton=emitter(),canvas=emitter(),log=[];
  canvas.getBoundingClientRect=()=>({left:55,top:25,width:400,height:300});
  const combat=[new Set(["KeyJ"]),new Set(["Numpad1"])];
  const controller=createStockTrainingPauseController({windowTarget,canvas,toggleButton,
    resetCombatInput(){combat.forEach(seat=>seat.clear());log.push("reset");},
    onPaused(value){log.push(value?"opened":"closed");},
    unlockAudio(e){log.push(["unlock",e.type]);},
    playCue(id){log.push(id);},...options});
  const key=(code,down=true,init={})=>windowTarget.fire(down?"keydown":"keyup",{code,...init});
  const pointer=(type,x,y,pointerType="touch",id=1)=>canvas.fire(type,{clientX:55+x/2,clientY:25+y/2,pointerType,button:0,pointerId:id});
  const tap=(x,y,pointerType="touch")=>{pointer("pointerdown",x,y,pointerType);return pointer("pointerup",x,y,pointerType);};
  let nowMs=0;
  const tick=(params={})=>controller.tick({nowMs:nowMs+=1000/60,...params});
  return {controller,key,tap,pointer,tick,log,canvas,windowTarget,toggleButton,combat};
}
const cues=log=>log.filter(x=>typeof x==="number");

test("trusted Escape opens once, clears both seats; independent UI clock continues and Escape resumes silently",()=>{
  const {controller,key,tick,log,combat}=host();
  assert.equal(key("Escape",true,{isTrusted:false}).consumed,false);
  assert.equal(tick().receipt.opened,false);
  assert.equal(key("Escape").consumed,true);
  const open=tick();
  assert(open.receipt.opened&&open.receipt.blockWorld);
  assert.equal(open.state.focus,2);
  assert.deepEqual(combat.map(s=>s.size),[0,0]);
  assert.deepEqual(log,[["unlock","keydown"],"reset","opened",223]);
  assert.equal(key("Escape",true,{repeat:true}).consumed,true);
  assert.equal(tick({animation:true}).state.arrowFrame,2);
  assert(tick().receipt.blockWorld);
  key("Escape",false);tick();
  key("Escape");
  const resumed=tick();
  assert.deepEqual([resumed.receipt.resumeVia,resumed.receipt.blockWorld],["escape",false]);
  assert.deepEqual(cues(log),[223]);
  key("Escape",false);tick();key("Escape");
  assert(tick().receipt.opened);
  assert.deepEqual(cues(log),[223],"reopening same focus is silent");
  controller.dispose();
  assert.equal(key("Escape").consumed,false);
  assert.throws(()=>tick());
});

test("MENU select is captured, confirmation consumes its own wall, and ordinary keypad stays outside P1 menu",()=>{
  const {key,tick,log}=host();
  key("Escape");tick();key("Escape",false);tick();
  assert.equal(key("Numpad1").consumed,false);
  assert(tick().state.visible);
  assert.equal(key("KeyJ").consumed,true);
  const resumed=tick();
  assert.deepEqual([resumed.receipt.resumeVia,resumed.receipt.blockWorld],["continue",true]);
  assert.equal(key("KeyJ",true,{repeat:true}).consumed,false);
  assert.equal(key("KeyJ",false).consumed,true);
  assert(!tick().receipt.blockWorld);
  assert.deepEqual(cues(log),[223,224]);
});

test("pointer uses last signed rows in scaled canvas; touch first focuses then confirms, child BACK uses new rows",()=>{
  const {controller,tap,tick,log,toggleButton}=host();
  toggleButton.fire("click");assert(tick().state.visible);
  controller.setPaintedRows([{index:1,x:100,y:125,width:120,height:44},{index:2,x:100,y:200,width:120,height:44}]);
  tap(120,130);
  assert.equal(tick().state.focus,1);
  tap(120,130);
  assert.equal(tick().state.moveListVisible,true);
  assert.deepEqual(cues(log),[223,223,223,224]);
  tap(120,130);assert(tick().state.moveListVisible,"stale outer rows may not click into child");
  controller.setPaintedRows([{index:0,x:350,y:520,width:80,height:44,enabled:false}]);
  tap(360,530);assert(tick().state.moveListVisible);
  controller.setPaintedRows([{index:0,x:350,y:520,width:80,height:44}]);
  tap(360,530);
  assert.equal(tick().state.moveListVisible,false);
  assert.deepEqual(cues(log),[223,223,223,224,224]);
});

test("optional return-title confirms exactly once and only after native YES dispatch",()=>{
  const order=[];
  const {controller,key,tick}=host({onReturnTitle(){order.push("title");},playCue(id){order.push(id);}});
  const press=(code)=>{key(code);const result=tick();key(code,false);tick();return result;};
  press("Escape");press("KeyS");press("KeyJ");
  assert.equal(controller.read().titleConfirmFocus,1);
  press("KeyA");
  const yes=press("KeyJ");
  assert(yes.receipt.returnTitle&&yes.receipt.blockWorld);
  assert.deepEqual(order,[223,223,223,224,223,"title",224]);
  assert(!press("Escape").receipt.opened);
  assert.equal(order.filter(x=>x==="title").length,1);
});

test("a release without a matching pause-menu press or after rotation cannot activate a row",()=>{
  const {controller,key,pointer,tick,windowTarget}=host();
  key("Escape");tick();key("Escape",false);tick();
  controller.setPaintedRows([{index:2,x:100,y:200,width:120,height:44}]);
  pointer("pointerup",120,220);assert(tick().state.visible,"stale combat release must not continue");
  pointer("pointerdown",120,220);windowTarget.fire("orientationchange");pointer("pointerup",120,220);
  assert(tick().state.visible,"rotated press must not continue");
  pointer("pointerdown",120,220);pointer("pointerup",120,220);
  assert.equal(tick().state.visible,false);
});
