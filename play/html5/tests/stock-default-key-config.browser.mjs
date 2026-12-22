// Real cold OPTION -> P1/P2 KEY SET -> selector -> default Mode22. No localStorage injection.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const sequence=["w","s","g","h","f","k","l","u","i","i"], key="bvn33-native-player-bindings";
const receipt={};
function observe(){
  window.keyCastDraws={};window.keyCastBuffers=[];
  const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
  proto.drawImage=function(src,...a){const v=draw.call(this,src,...a);if(src instanceof ImageBitmap){
    const id=src.width+"x"+src.height+":"+a.length;window.keyCastDraws[id]=(window.keyCastDraws[id]??0)+1;
  }return v;};
  const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){
    const r=start.apply(this,args);if(this.buffer)window.keyCastBuffers.push(this.buffer.length);return r;
  };
}
await withDefaultCpuFight(async({p,errors})=>{
  const rows=()=>p.evaluate(()=>window.bvnLocalDuelEvidence.rows.map(r=>({tick:r.tick,x:r.p1.x,frame:r.p1.frame,pose:r.p1.pose})));
  const press=async k=>{await p.keyboard.down(k);await p.clock.runFor(100);await p.keyboard.up(k);await p.clock.runFor(35);};
  let start=(await rows()).at(-1);await press("j");let r=(await rows()).filter(x=>x.tick>start.tick);
  assert(!r.some(x=>x.pose==="attack"),"The original select J started a fighter attack after remap");
  start=r.at(-1);await press("f");await p.clock.runFor(420);r=(await rows()).filter(x=>x.tick>start.tick);
  const swing=r.find(x=>x.frame===131&&x.pose==="attack");assert(swing,"Remapped F did not produce source J1 F131");
  const sound=await p.evaluate(()=>window.keyCastBuffers.includes(8064));assert(sound,"Remapped F failed to unlock the actual sword audio");
  start=r.at(-1);await press("h");r=(await rows()).filter(x=>x.tick>start.tick);
  assert(r.some(x=>x.pose==="walk"&&x.x>start.x),"Remapped right H did not walk");
  assert.deepEqual(errors,[]);Object.assign(receipt,{fight:"Mode22",walk:r.at(-1).x-start.x,swing:swing.tick,soundSamples:8064});
},{
  beforeSelection:async({p,menuRow,tap,middle,until})=>{
    await p.addInitScript(observe);await p.evaluate(observe);
    const settings=()=>p.evaluate(()=>window.bvnStockTitleEvidence.settings),inner=async()=>(await settings())?.keys;
    const open=async()=>{await p.keyboard.press("j");
      for(let i=0;i<160&&!(await inner());i++){await p.clock.runFor(32);await new Promise(r=>setTimeout(r,7));}
      assert(await inner(),"No real key editor at OPTION");await p.clock.runFor(340);};
    const stored=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const enter=async()=>{await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);};
    const capture=async()=>{
      await p.keyboard.press("j");assert.equal((await inner()).capture,0);
      await p.keyboard.press("Space");await p.keyboard.press("Escape");assert.equal((await inner()).capture,0);
      for(const [i,k] of sequence.entries()){
        await p.keyboard.press(k);assert.equal((await inner()).capture,i===9?null:i+1);
        await p.clock.runFor(35);
      }
      assert.deepEqual([(await inner()).draft.attack,(await inner()).draft.superKill,(await inner()).draft.beckons],[70,73,73]);
    };
    const exitInner=async button=>{for(let i=0;i<button;i++)await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(360);assert(!(await inner()));};
    await enter();await open();assert.equal((await inner()).seat,1);
    await capture();await exitInner(3);assert.equal(await stored(),null); // inner CANCEL
    await open();assert.equal((await inner()).draft.attack,74);await capture();await exitInner(2);
    assert.equal(await stored(),null); // inner APPLY changes memory only
    await p.keyboard.press("s");await open();assert.equal((await inner()).seat,2);
    assert.equal((await inner()).draft.attack,97);await capture();await exitInner(2);
    await p.keyboard.press("w");await open();assert.equal((await inner()).draft.attack,70);
    await p.keyboard.press("s");await p.keyboard.press("j");assert.equal((await inner()).draft.attack,74); // SET DEFAULT only draft
    await p.keyboard.press("s");await p.keyboard.press("s");await p.keyboard.press("j");await p.clock.runFor(360); // CANCEL default
    await p.keyboard.press("w");await p.keyboard.press("j");
    const cfg=await stored();assert.equal(cfg[1].attack,70);assert.equal(cfg[2].attack,70);assert.equal(cfg[1].right,72);
    const draws=await p.evaluate(()=>window.keyCastDraws);assert(draws["800x387:2"]>10,"Source #38 was never drawn");receipt.keysetDraws=draws["800x387:2"];
    await p.reload({waitUntil:"domcontentloaded"});
    const b=await until(s=>s.menu?.boot?.button&&s.menu.frame===50&&Math.abs(s.menu.boot.panelY-100)<.01,"reloaded notice");
    await middle(b.menu.boot.button);await until(s=>s.menu?.titleInput,"reloaded title");await tap(390,300);await until(s=>s.menu?.menuInput,"reloaded menu");
    await p.keyboard.down("h"); // previous scene owns this physical press, not the selector
  },
  confirmFirstFighter:async({p,state})=>{
    const step=async k=>{await p.keyboard.down(k);await p.clock.runFor(70);await p.keyboard.up(k);await p.clock.runFor(50);};
    const board=async()=>(await state()).board;
    await p.keyboard.down("h");await p.clock.runFor(100);await p.keyboard.up("h");
    assert.equal((await board()).focus[0],0,"Held/repeated mapped direction leaked into the selector");await step("d");assert.equal((await board()).focus[0],0);
    await step("h");assert.equal((await board()).focus[0],1);await step("g");assert.equal((await board()).focus[0],0);
    await step("f");assert.equal((await board()).seats[0].frame,null);await step("j");assert((await board()).seats[0].frame>=5);
    receipt.select={right:"H",left:"G",confirm:"J",attackNotConfirm:"F"};
  }
});
console.log(JSON.stringify(receipt));
