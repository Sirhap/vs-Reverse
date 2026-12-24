// Actual default Mode22, no patched random source, diagnostics, artificial
// arena state or human P2 input. Witness the CPU decision and signed action.
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

await withDefaultCpuFight(async({p,errors})=>{
  let after=-1,all=[];
  async function advance(ms=16){
    await p.clock.runFor(ms);
    const rows=await p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),after);
    if(rows.length){all.push(...rows);after=rows.at(-1).tick;}
    assert.deepEqual(errors,[]);
  }
  async function until(fn,label,limit=500){
    for(let i=0;i<limit;i++){await advance();const r=all.find(fn);if(r)return r;}
    throw Error(label+" "+JSON.stringify(all.at(-1)).slice(-2000));
  }
  const ev=(r,type)=>r.cpuDash?.receipt?.events.find(e=>e.type===type);
  const enter=await until(r=>ev(r,"dash-enter"),"Original CPU Naruto ground dash not admitted");
  const decision=all.filter(r=>r.tick<=enter.tick&&r.cpu?.lastDecision?.dash?.requested).at(-1);
  assert(decision,"No original decision drove actual dash");
  const d=decision.cpu.lastDecision.dash;
  assert.equal(d.threshold,9);assert(d.passed&&d.value<.9&&d.distance>200&&d.energy>=40);
  assert.equal(enter.p2.energy,d.energy-20);
  assert.equal(enter.p2.actionState,15);assert.equal(enter.cpuDashState.canBeHit,false);
  assert.equal(ev(enter,"dash-enter").frame,34);assert(enter.cpuDashState.energyCooldown===24||enter.cpuDashState.energyCooldown===23);
  const launch=await until(r=>r.tick>=enter.tick&&ev(r,"dash-launch"),"F35 launch and dust");
  assert.equal(ev(launch,"dash-launch").frame,35);
  assert.equal(launch.cpuDashState.vecX,-20);assert(launch.cpuDashState.isCross&&!launch.cpuDashState.canBeHit);
  assert(launch.cpuDash.fx.some(x=>x.symbol===386&&x.sourceFrame===1));
  assert(launch.cpuDash.shadow.active);
  const trail=await until(r=>r.tick>launch.tick&&r.cpuDash.shadow.paintOrder.length>0,"Actual signed red shadow emitted");
  assert(trail.cpuDash.shadow.paintOrder.every(s=>s.fighterId==="naruto"&&s.rgbOffset.join(",")==="255,0,0"&&s.alpha>0&&s.alpha<=.8));
  if(process.env.BVN_CPU_DASH_SHOT)await writeFile(process.env.BVN_CPU_DASH_SHOT,await p.screenshot(),{flag:"wx"});
  const brake=await until(r=>r.tick>launch.tick&&ev(r,"dash-stop"),"F44 source brake");
  assert.equal(ev(brake,"dash-stop").frame,44);assert.equal(brake.p2.actionState,0);
  assert(brake.cpuDashState.canBeHit&&!brake.cpuDashState.isCross);
  assert(brake.p2.x<launch.p2.x-120);
  const idle=await until(r=>r.tick>brake.tick&&ev(r,"dash-idle"),"F49 original return");
  assert.equal(ev(idle,"dash-idle").frame,49);assert.equal(idle.p2.frame,1);
  assert.equal(idle.p2.energy,80);assert.equal(idle.p1.hp,enter.p1.hp);assert(!idle.cpuDash.shadow.active);
  const paid=await until(r=>r.tick>idle.tick&&r.p2.energy>idle.p2.energy&&r.cpuDashState.energyCooldown===0,"Source stamina recovery after dash");
  assert(paid.p2.energy<=100);
  const cooldownEnd=all.findIndex(r=>r.tick>enter.tick&&r.cpuDashState.energyCooldown===0);
  const start=all.findIndex(r=>r.tick===enter.tick);
  assert(start>=0&&cooldownEnd>start);
  assert.equal(all.slice(start+1,cooldownEnd+1).filter(r=>r.animation).length,enter.cpuDashState.energyCooldown);
  const proof=await p.evaluate(()=>window.__cpuDashProof);
  assert(proof.actorCells.length>=2);assert(proof.audio.some(x=>x=== "running"));
  assert(all.every(r=>!r.p2HumanInput));
  console.log(JSON.stringify({mode:22,defaultEntry:true,naturalRoll:d.value,threshold:d.threshold,gap:d.distance,
    spent:[d.energy,enter.p2.energy],launch:35,stop:44,returnFrame:49,startX:launch.p2.x,stopX:brake.p2.x,
    staminaRecovered:paid.p2.energy,cooldownAnimations:enter.cpuDashState.energyCooldown+Number(enter.animation),redShadow:true,actorCells:proof.actorCells.length,originalAudioStarts:proof.audio.length}));
},{
  configurePage:({p})=>p.addInitScript(()=>{
    const cells=new Set(),audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
      const result=Reflect.apply(draw,this,[image,...a]);
      if(this.canvas.id==="duel"&&image.width===54&&image.height===203&&a.length===8)cells.add(a.slice(0,4).join("/"));
      return result;
    };
    AudioBufferSourceNode.prototype.start=function(...a){
      const b=this.buffer;if(b?.numberOfChannels===1&&b.sampleRate===22050&&b.length===17952)audio.push(this.context.state);
      return Reflect.apply(start,this,a);
    };
    Object.defineProperty(window,"__cpuDashProof",{get:()=>({actorCells:[...cells],audio:audio.slice()})});
  }),
});
