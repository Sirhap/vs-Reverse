// Default Mode22, actual keyboard, natural CPU RNG. No diagnostics, seed, or
// state/actor writes. The optional mirror uses normal horizontal jump input to
// move P1 across the CPU first, then applies the same source proof.
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const mirror=process.env.BVN_CPU_PURSUIT_MIRROR==="1";
const direction=mirror?1:-1,key=mirror?"d":"a",command=mirror?"right":"left";
let preheld=false;
await withDefaultCpuFight(async({p,errors})=>{
  let after=-1,all=[],held=new Set(preheld?["a"]:[]);
  async function press(k){if(!held.has(k)){await p.keyboard.down(k);held.add(k);}}
  async function release(k){if(held.delete(k))await p.keyboard.up(k);}
  async function advance(ms=16){
    await p.clock.runFor(ms);
    const rows=await p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),after);
    if(rows.length){all.push(...rows);after=rows.at(-1).tick;}
    assert.deepEqual(errors,[]);
    return all.at(-1);
  }
  const ordinary=a=>a.actionState===0&&!a.inAir&&a.y===570&&["walk","idle"].includes(a.pose);
  function sameFacing(r){return r.sourceActionOpen&&r.animation&&ordinary(r.p1)&&ordinary(r.p2)&&r.p1.pose==="walk"&&
    r.p1.facing===direction&&r.p2.facing===direction&&Math.sign(r.p1.x-r.p2.x)===direction&&r.p1[command]&&!r.p2HumanInput;}
  function qualified(r){
    const d=r.cpu?.lastDecision;
    return sameFacing(r)&&r.cpu.phase==="neutral"&&d?.tick===r.tick&&d.commands[command]&&!d.commands.dash&&d.dash?.threshold===0;
  }
  const frames=()=>all.filter(qualified);
  const fullRun=()=>{const hits=frames();return hits.length>=3&&hits.some((r,i)=>i>0&&
    direction*(r.p2.x-hits[i-1].p2.x)>0&&r.p2.pose==="walk");};
  await advance(1);
  if(!mirror){
    // Even if the CPU has already sampled an opposite-facing opening dash,
    // wait through that genuine action; qualify only later ordinary callbacks.
    await press("a");
    for(let i=0;i<100&&!fullRun();i++)await advance();
  }else{
    // Cross using source actions, not injected positions. Approach until normal
    // melee spacing; jump toward the other side, with a released K so landing
    // remains ordinary. Retry only a genuine interrupted crossing.
    for(let attempt=0;attempt<4&&!fullRun();attempt++){
      let r=all.at(-1);
      if(r.p1.x<r.p2.x){
        await press("d");
        for(let i=0;i<220;i++){
          r=await advance();
          if(r.p1.x>=r.p2.x||r.p2.x-r.p1.x<=85&&ordinary(r.p1))break;
        }
        if(r.p1.x<r.p2.x){
          await press("k");await advance(68);await release("k");
        }
      }else await press("d");
      for(let i=0;i<145&&!fullRun();i++)await advance();
      if(fullRun())break;
      await release("d");
      for(let i=0;i<22;i++)await advance();
    }
  }
  await release("k");await release(key);
  const hits=frames();
  console.log(JSON.stringify({mode:22,direction,totalWorlds:all.length,sameFacing:all.filter(sameFacing).length,
    qualified:hits.map(r=>({tick:r.tick,p1:r.p1.x,p2:r.p2.x,frame:r.p2.frame,p2input:r.p2[command],dash:r.cpu.lastDecision.dash}))}));
  assert(fullRun(),"CPU must actually walk toward a retained same-facing retreat on source callbacks");
  assert(hits.every(r=>r.cpu.lastDecision.dash.passed===false&&r.p1.energy>=0&&r.p2.energy>=0));
  assert(all.every(r=>!r.p2HumanInput));
  const proof=await p.evaluate(()=>window.__sameFacingMedia);
  assert(proof.walk.some(x=>x[4]===direction),"actual Naruto signed walk atlas drawn in pursuit direction");
  assert(proof.audio.some(a=>a.loop&&a.running&&a.frames===770688&&a.rate===16000&&a.channels===2),"actual original fight music started");
  if(process.env.BVN_CPU_PURSUIT_SHOT)await writeFile(process.env.BVN_CPU_PURSUIT_SHOT,await p.screenshot(),{flag:"wx"});
  await advance(240);
  const latest=all.at(-1);
  assert(!latest.p1.left&&!latest.p1.right&&!latest.p1.k,"release must clear P1 physical keys");
  console.log(JSON.stringify({walkCells:proof.walk,audio:proof.audio,releaseTick:latest.tick,humanP2:false}));
},{
  beforeLive:mirror?null:async({p,until})=>{
    // At the original FIGHT→open boundary the keyboard receiver is active;
    // press before the first normal CPU animation callback, without changing
    // opening state or relying on how many worlds the outer helper advances.
    await until(s=>s.fight?.mode===22&&s.fight.active,"Mode22 source action open",{step:16,limit:3100});
    await p.keyboard.down("a");preheld=true;
  },
  configurePage:({p})=>p.addInitScript(()=>{
    const walk=new Map(),audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
      const result=Reflect.apply(draw,this,[image,...a]);
      if(this.canvas.id==="duel"&&image.width===44&&image.height===578&&a.length===8&&a[1]>=221){
        const cell=[...a.slice(0,4),Math.sign(this.getTransform().a)];
        walk.set(cell.join("/"),cell);
      }
      return result;
    };
    AudioBufferSourceNode.prototype.start=function(...a){
      const b=this.buffer;if(b)audio.push({frames:b.length,rate:b.sampleRate,channels:b.numberOfChannels,loop:this.loop,running:this.context.state==="running"});
      return Reflect.apply(start,this,a);
    };
    Object.defineProperty(window,"__sameFacingMedia",{get:()=>({walk:[...walk.values()],audio:audio.slice()})});
  }),
});
