// True no-parameter homepage. Two independent cold pages, real keyboard / touch,
// real authored choices and draws read only after P2 has taken control.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const results=[];
for(const configured of [1,6]){
  await withDefaultCpuFight(async({p,errors})=>{
    const gains=await p.evaluate(()=>window.playedVolumes);
    for(const [n,level] of [[929088,.5],[991872,.5],[770688,.5],[6341,.3]]){
      assert(gains.some(row=>row.n===n&&Math.abs(row.g-level)<1e-6),"Missing inherited gain for sound "+n+": "+JSON.stringify(gains));
    }
    let neutral=null;
    for(let i=0;i<250&&!neutral;i++){
      await p.clock.runFor(32);
      neutral=await p.evaluate(()=>{
        const r=window.bvnLocalDuelEvidence.rows.find(r=>r.stage==="active"&&r.p1.pose==="idle"&&r.p2.pose==="idle"&&
          r.cpu?.lastDecision?.tick===r.tick&&r.cpu.lastDecision.jump?.draws?.some(d=>d.id==="zhao3"));
        if(!r)return null;
        const d=r.cpu.lastDecision.jump.draws,find=id=>d.find(v=>v.id===id);
        return {level:r.cpu.sourceLevel,tick:r.tick,range:Math.abs(r.p1.x-r.p2.x),p1:r.p1.id,p2:r.p2.id,
          j:find("attack")?.threshold,zhao3:find("zhao3")?.threshold,real:!r.cpu.controlledTape,mode:window.bvnLocalDuelEvidence.mode};
      });
    }
    assert.deepEqual(errors,[]);assert(neutral,"No ordinary grounded P2 observation");
    assert.deepEqual([neutral.mode,neutral.level,neutral.p1,neutral.p2,neutral.j,neutral.zhao3,neutral.real],
      [22,6,"ichigo","naruto",10,.2,true]);
    let melee=null,axis="";
    for(let i=0;i<850&&!melee;i++){
      const o=await p.evaluate(()=>{
        const rows=window.bvnLocalDuelEvidence.rows,last=rows.at(-1);
        const row=rows.find(r=>r.stage==="active"&&r.cpu?.lastDecision?.tick===r.tick&&
          r.cpu.lastDecision.commands?.attack===true&&Math.abs(r.p1.x-r.p2.x)<=65&&r.p1.actionState===0&&
          r.cpu.lastDecision.jump?.draws.find(d=>d.id==="attack")?.passed===true);
        return {dx:last.p2.x-last.p1.x,melee:row?{tick:row.tick,range:Math.abs(row.p1.x-row.p2.x),
          level:row.cpu.sourceLevel,j:row.cpu.lastDecision.jump.draws.find(d=>d.id==="attack").threshold}:null};
      });
      melee=o.melee;
      if(!melee){const dir=Math.abs(o.dx)>34?(o.dx>0?"d":"a"):"";
        if(dir!==axis){if(axis)await p.keyboard.up(axis);if(dir)await p.keyboard.down(dir);axis=dir;}
        await p.clock.runFor(33);}
    }
    if(axis)await p.keyboard.up(axis);
    assert(melee&&melee.level===6&&melee.j===10,"No live within-range ordinary J decision");
    assert.deepEqual(errors,[]);results.push({configured,...neutral,melee});
  },{beforeSelection:async({p,until,menuRow,tap})=>{
    await p.evaluate(()=>{
      const records=window.playedVolumes=[],links=new WeakMap();
      const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start;
      AudioNode.prototype.connect=function(target,...rest){
        if(this instanceof AudioBufferSourceNode&&target instanceof GainNode)links.set(this,target);
        return connect.call(this,target,...rest);
      };
      AudioBufferSourceNode.prototype.start=function(...args){
        const n=this.buffer?.length,g=links.get(this)?.gain.value;
        if(g!==undefined)records.push({n,g});
        return start.apply(this,args);
      };
    });
    const enter=async()=>{await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);};
    await enter();
    const settings=()=>p.evaluate(()=>window.bvnStockTitleEvidence.settings);
    assert.equal((await settings())?.rows[2].key,"AI_level");
    assert.equal((await settings()).values.AI_level,1);
    await p.keyboard.press("s");await p.keyboard.press("s");
    for(const k of configured===6?["a"]:["d","a"])await p.keyboard.press(k);
    await p.clock.runFor(32);
    assert.equal((await settings()).values.AI_level,configured);
    assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),null);
    for(let i=0;i<4;i++)await p.keyboard.press("s");
    await p.keyboard.press("a");await p.keyboard.press("a");
    await p.keyboard.press("s");await p.keyboard.press("a");
    assert.deepEqual((await settings()).values,{AI_level:configured,sound:.3,bgm:.5,fightTime:60,quality:"medium"});
    await p.keyboard.press("s");await p.keyboard.press("s");
    await p.keyboard.press("j");await p.clock.runFor(32);
    assert.equal(await p.evaluate(()=>localStorage.getItem("bvn33-native-com-level")),String(configured));
    await until(s=>s.menu?.titleInput,"APPLY returned to title");
    await tap(390,300);await until(s=>s.menu?.menuInput,"Reopened title");
    // Re-enter using the normal menu rather than calling a settings method.
    await enter();assert.deepEqual((await settings()).values,{AI_level:configured,sound:.3,bgm:.5,fightTime:60,quality:"medium"});
    await p.keyboard.press("w");await p.keyboard.press("j");
    await until(s=>s.menu?.titleInput,"Second APPLY returned to title");await tap(390,300);
    await until(s=>s.menu?.menuInput,"Returned from persisted OPTION");
  }});
}
assert.equal(results[0].range,results[1].range);console.log(JSON.stringify(results));
