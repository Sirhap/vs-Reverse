// OPT-1: drive the real default OPTION, persist, reload, then play a real Mode22.
// The probe only observes actual WebAudio routing. No injected preferences, input or AI.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
function watchAudio(){
  const edges=new WeakMap(),nodes=[],wall=[];
  const oldConnect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(to,...args){
    const r=oldConnect.call(this,to,...args);
    if(to instanceof AudioNode)edges.set(this,[...(edges.get(this)??[]),to]);
    return r;
  };
  function gain(node,seen=new Set(),level=1){
    if(seen.has(node))return [];
    if(node instanceof AudioDestinationNode)return [level];
    if(node instanceof GainNode)level*=node.gain.value;
    return (edges.get(node)??[]).flatMap(n=>gain(n,new Set(seen).add(node),level));
  }
  const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
  proto.start=function(...args){const result=start.apply(this,args);
    if(this.buffer){nodes.push(this);wall.push({kind:"start",id:nodes.length-1,n:this.buffer.length,hz:this.buffer.sampleRate,
      loop:this.loop,ch:this.buffer.numberOfChannels,tick:(window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??-1)+1,running:this.context.state==="running",gain:gain(this)});}return result;};
  proto.stop=function(...args){const i=nodes.indexOf(this);if(i>=0)wall.push({kind:"stop",id:i});return stop.apply(this,args);};
  Object.defineProperty(window,"actualVolumeProbe",{value:{read:()=>wall.slice(),live:id=>gain(nodes[id])}});
}
const close=(a,b)=>Math.abs(a-b)<1e-6;
const checks=[];
for(const [sfx,bgm] of [[0,.5],[.3,0]]){
  await withDefaultCpuFight(async({p,errors})=>{
    // A genuine grounded J swing is identifiable even if no victim is in reach.
    // Facing + physical J in the opening still have no preloaded/forged receipt.
    await p.keyboard.down("j");await p.clock.runFor(100);await p.keyboard.up("j");await p.clock.runFor(420);
    const actual=await p.evaluate(()=>window.actualVolumeProbe.read());
    for(const [n,want,loop] of [[893952,bgm,true],[929088,bgm,true],[991872,bgm,true],[770688,bgm,true],[6341,sfx,false],[13750,sfx,false]]){
      const starts=actual.filter(e=>e.kind==="start"&&e.n===n&&e.loop===loop);
      assert(starts.length&&starts.every(e=>e.running&&e.gain.length===1&&close(e.gain[0],want)),"Invalid actual audio "+JSON.stringify({n,want,starts}));
    }
    const swing=await p.evaluate(()=>{
      const r=window.bvnLocalDuelEvidence.rows;
      return {frame:r.find(x=>x.p1.frame===131&&x.p1.pose==="attack")?.tick,audio:window.actualVolumeProbe.read().filter(e=>e.kind==="start"&&!e.loop)};
    });
    assert(swing.frame);const gameSwing=swing.audio.filter(e=>e.n===8064&&e.hz===44100&&e.ch===1&&e.tick===swing.frame);
    assert(gameSwing.some(e=>e.gain.length===1&&close(e.gain[0],sfx)),"Missing physical J swing: "+JSON.stringify(swing.audio.map(e=>[e.n,e.gain])));
    assert.deepEqual(errors,[]);checks.push({sfx,bgm,across:["title","select","loading","battle"],fight:gameSwing.map(e=>[e.n,e.gain[0]])});
  },{beforeSelection:async({p,menuRow,tap,middle,state,until})=>{
    await p.addInitScript(watchAudio);await p.evaluate(watchAudio);
    const settings=()=>p.evaluate(()=>window.bvnStockTitleEvidence.settings);
    const enter=async()=>{await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);assert(await settings());};
    const press=async(k,n=1)=>{for(let i=0;i<n;i++)await p.keyboard.press(k);};
    await enter();
    const start=await p.evaluate(()=>window.actualVolumeProbe.read().filter(e=>e.kind==="start"&&e.loop).at(-1));
    assert(start?.running);assert(close(start.gain[0],.7));
    const assertBack=async volume=>{
      const r=await p.evaluate(id=>({live:window.actualVolumeProbe.live(id),events:window.actualVolumeProbe.read()}),start.id);
      assert.deepEqual(r.events.filter(e=>e.kind==="stop"&&e.id===start.id),[]);
      assert.equal(r.events.filter(e=>e.kind==="start"&&e.loop).length,1);
      assert(r.live.length===1&&close(r.live[0],volume));
    };
    await press("s",6);await press("a",sfx===0?4:2);
    assert.equal((await settings()).values.sound,sfx);
    await assertBack(.7);
    await press("s");await press("a",bgm===0?4:1);
    assert.equal((await settings()).values.bgm,bgm);
    await assertBack(bgm);
    const cue=await p.evaluate(()=>window.actualVolumeProbe.read().filter(e=>e.kind==="start"&&!e.loop).at(-1));
    assert(cue?.gain.length===1&&close(cue.gain[0],sfx));
    await press("s",2);await press("j");
    assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("bvn33-native-private-volumes"))),{soundVolume:sfx,bgmVolume:bgm});
    // A new document must read the saved state, not the previous controller object.
    await p.reload({waitUntil:"domcontentloaded"});
    const boot=await until(s=>s.menu?.boot?.button&&s.menu.frame===50&&Math.abs(s.menu.boot.panelY-100)<.01,"new document UPDATE");
    await middle(boot.menu.boot.button);await until(s=>s.menu?.titleInput,"new title");
    await tap(390,300);await until(s=>s.menu?.menuInput,"new menu");await enter();
    assert.deepEqual((await settings()).values,{AI_level:1,sound:sfx,bgm,fightTime:60,quality:"medium"});
    await press("w");await press("j");await until(s=>s.menu?.titleInput,"APPLY returned");
    await tap(390,300);await until(s=>s.menu?.menuInput,"return menu");assert((await state()).menu.menuInput);
  }});
}
console.log(JSON.stringify(checks));
