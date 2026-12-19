import test from "node:test";
import assert from "node:assert/strict";
import {createStockTitleMenu,readStockTitleMenu,stepStockTitleMenu} from "../core/stock-title-menu.mjs";
const cmd=(type,index)=>({type,index});
const run=(touch=false,allowSettings=false,allowLocal2P=false)=>{
  let s=createStockTitleMenu({touch,allowSettings,allowLocal2P});
  return {step:(now,command)=>{const r=stepStockTitleMenu(s,{now,command});s=r.state;return r;},
    read:()=>readStockTitleMenu(s)};
};

test("optional original main Training leaf emits true Mode40 once after its 1-second flash",()=>{
  const drive=options=>{
    let s=createStockTitleMenu(options);
    return (now,type,index)=>{const r=stepStockTitleMenu(s,{now,command:cmd(type,index)});s=r.state;return r;};
  };
  const training=drive({allowTraining:true,allowCpu:false});
  training(500,"open");training(900,"focus",3);
  assert.deepEqual(training(921,"confirm").events,[{type:"menu-confirm",soundId:224,id:"training"}]);
  assert.deepEqual(training(1920,"confirm").events,[]);
  assert.deepEqual(training(1921).events,[{type:"open-character-select",mode:40}]);
  assert.deepEqual(training(1922,"confirm").events,[]);
  for(const options of [{},{allowCpu:false}]){
    const step=drive(options);step(500,"open");step(900,"focus",3);
    assert.deepEqual(step(901,"confirm").events,[{type:"scope-boundary",id:"training"}]);
  }
  const cpuOff=drive({allowTraining:true,allowCpu:false});
  cpuOff(500,"open");cpuOff(900,"click",1);cpuOff(902,"focus",2);
  assert.deepEqual(cpuOff(903,"confirm").events,[{type:"scope-boundary",id:"cpu"}]);
});

test("acknowledged original title can open before its ambient F50 and preserves both input gates",()=>{
  const a=run();
  assert.equal(a.read().rootFrame,2);
  assert.deepEqual(a.step(499,cmd("open")).events,[]);
  assert.equal(a.read().titleInput,false);
  assert.deepEqual(a.step(500,cmd("open")).events.map(e=>e.type),["menu-open","menu-focus"]);
  assert.equal(a.read().rootFrame,65);
  assert.equal(a.step(899,cmd("down")).state.focus,0);
  assert.equal(a.read().rootFrame,75);
  assert.deepEqual(a.step(900,cmd("down")).events.map(e=>e.type),["menu-ready","menu-focus"]);
  assert.equal(a.read().focus,1);
});

test("Single CPU confirms once after its authored lock, never dispatches the adjacent people mode",()=>{
  const a=run();a.step(1300);assert(a.read().rootFrame<50);a.step(1600);assert.equal(a.read().rootFrame,50);
  a.step(1700,cmd("open"));a.step(2100,cmd("down"));a.step(2111,cmd("confirm"));
  assert.equal(a.read().section,"single");
  a.step(2120,cmd("down"));
  assert.equal(a.step(2129,cmd("confirm")).events[0].id,"people");
  a.step(2130,cmd("down"));
  assert.equal(a.step(2140,cmd("confirm")).state.phase,"confirm");
  assert.deepEqual(a.step(3139,cmd("confirm")).events,[]);
  assert.deepEqual(a.step(3140).events,[{type:"open-character-select",mode:22}]);
  assert.deepEqual(a.step(3180,cmd("confirm")).events,[]);
});

test("touch explicitly opens parent and a different leaf first focuses then confirms",()=>{
  const a=run(true);
  assert.equal(a.step(500,cmd("open")).events.length,1);
  a.step(920,cmd("tap",1));assert.equal(a.read().section,"single");
  assert.equal(a.step(950,cmd("tap",2)).state.phase,"ready");
  assert.equal(a.step(970,cmd("tap",2)).state.phase,"confirm");
  assert.equal(a.step(1970).events[0].mode,22);
});

test("OPTION stays browse-only by default",()=>{
  const a=run();a.step(500,cmd("open"));
  assert.deepEqual(a.step(900,cmd("click",2)).events.at(-1),{type:"scope-boundary",id:"option"});
  assert.equal(a.read().phase,"ready");
});

test("enabled OPTION locks focus for one second before handing off only to Settings",()=>{
  const a=run(false,true);a.step(500,cmd("open"));a.step(900,cmd("focus",2));
  const accepted=a.step(901,cmd("confirm"));
  assert.deepEqual(accepted.events,[{type:"menu-confirm",soundId:224,id:"option"}]);
  assert(Object.isFrozen(accepted.state));
  assert.equal(a.step(1900,cmd("back")).state.focus,2);
  assert.deepEqual(a.step(1901,cmd("click",1)).events,[{type:"open-settings"}]);
  assert.equal(a.read().phase,"settings");
  assert.deepEqual(a.step(1902,cmd("confirm")).events,[]);
});

test("enabled touch OPTION requires focus and a separate confirmation",()=>{
  const a=run(true,true);a.step(500,cmd("open"));
  assert.equal(a.step(900,cmd("tap",2)).state.phase,"ready");
  assert.equal(a.step(901,cmd("tap",2)).state.phase,"confirm");
  assert.deepEqual(a.step(1901).events,[{type:"open-settings"}]);
});

test("enabled 2P versus locks on its own leaf and dispatches Mode 21 alone",()=>{
  const a=run(false,true,true);a.step(500,cmd("open"));a.step(900,cmd("click",1));
  assert.deepEqual(a.step(901,cmd("focus",1)).events,[{type:"menu-focus",soundId:223,section:"single",index:1}]);
  assert.deepEqual(a.step(902,cmd("confirm")).events,[{type:"menu-confirm",soundId:224,id:"people"}]);
  assert.equal(a.step(1901,cmd("down")).state.focus,1);
  assert.deepEqual(a.step(1902,cmd("click",2)).events,[{type:"open-character-select",mode:21}]);
  assert.deepEqual(a.step(1903,cmd("confirm")).events,[]);
});

test("enabled 2P versus on touch takes independent focus and confirm gestures",()=>{
  const a=run(true,false,true);a.step(500,cmd("open"));a.step(900,cmd("tap",1));
  assert.equal(a.step(901,cmd("tap",1)).state.phase,"ready");
  assert.equal(a.step(902,cmd("tap",1)).state.phase,"confirm");
  assert.deepEqual(a.step(1902).events,[{type:"open-character-select",mode:21}]);
});

test("enabling 2P versus does not redirect the CPU leaf",()=>{
  const a=run(false,false,true);a.step(500,cmd("open"));a.step(900,cmd("click",1));
  assert.equal(a.step(901,cmd("click",2)).state.confirmTarget,"cpu");
  assert.deepEqual(a.step(1901).events,[{type:"open-character-select",mode:22}]);
});
