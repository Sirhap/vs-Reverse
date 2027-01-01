// Real default SINGLE/CPU route. No seeded RNG, synthetic meter, shortened clock or P2 keys.
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

const configurePage=async({p})=>p.addInitScript(()=>{
  const media={draws:[],audio:[]},tick=()=>window.bvnLocalDuelEvidence?.rows?.at(-1)?.tick??-1;
  const draw=CanvasRenderingContext2D.prototype.drawImage, start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
    const value=Reflect.apply(draw,this,[im,...a]);
    if(this.canvas.id==="duel"&&im.width===59&&im.height===184&&a.length===8&&a[0]===1)
      media.draws.push({t:tick(),src:a.slice(0,4)});
    return value;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const value=Reflect.apply(start,this,args),b=this.buffer;
    if(!this.loop&&this.context.state==="running"&&b?.numberOfChannels===1&&
      ((b.length===8064&&b.sampleRate===44100)||(b.length===16128&&b.sampleRate===22050)))
      media.audio.push({t:tick(),samples:b.length,rate:b.sampleRate});
    return value;
  };
  Object.defineProperty(window,"__cpuHighQiMedia",{get:()=>media});
});

await withDefaultCpuFight(async({p,live,state,until,errors})=>{
  assert.deepEqual(live.fight.hp,[1000,1000]);
  let last=-1,prev=null,held=null,crossing=null,decision=null,contact=null,nNeutral=0,
    phaseChanges=[],latest=null,earned=[],inconclusive=null,early=[],steers=[],movement=null;
  const probe=async()=>p.evaluate(()=>{
    const e=window.bvnLocalDuelEvidence,r=e?.rows.at(-1);
    return r&&{tick:r.tick,stage:r.stage,open:r.sourceActionOpen,animation:r.animation,
      p1:r.p1,p2:r.p2,cpu:r.cpu,contacts:r.contacts,scope:e.scope};
  });
  async function steer(key){if(key!==held){if(held)await p.keyboard.up(held);held=key;if(held)await p.keyboard.down(held);
    if(steers.length<60)steers.push({t:latest?.tick??-1,key,x:latest?[latest.p1.x,latest.p2.x]:null});}}
  try{
    const before=await probe();
    assert(before?.open&&before.p1.id==="ichigo"&&before.p2.id==="naruto"&&before.p2.qi===0);
    // Match the existing known-good public series fixture's initial physical key.
    await steer("d");
    try{
      await until(s=>s.fight.p1x>live.fight.p1x,"Initial P1 D must move", {step:35,limit:60});
    }catch(e){
      const failed={source:"Mode22 initial physical D",before,after:await probe(),error:e.message,steers};
      if(process.env.BVN_CPU_HIGH_QI_REPORT)await writeFile(process.env.BVN_CPU_HIGH_QI_REPORT,JSON.stringify(failed,null,2)+"\n");
      console.log(JSON.stringify(failed,null,2));throw e;
    }finally{await steer(null);}
    movement={before:before.p1.x,after:(await probe()).p1.x};
    // Let the real CPU close the initial gap and land its first blow while P1 is idle,
    // just as the known-good stock-default-cpu-series fixture does. Don't race its
    // pursuit by immediately driving P1 through the active frame's intended target.
    try{
      await until(s=>s.fight?.hp[0]<1000&&s.fight.cpuHit&&s.fight.cpu,
        "CPU first real hit", {step:120,limit:100});
    }catch(e){
      const failed={source:"Mode22 initial physical D and stationary first contact",before,movement,after:await probe(),error:e.message,steers};
      if(process.env.BVN_CPU_HIGH_QI_REPORT)await writeFile(process.env.BVN_CPU_HIGH_QI_REPORT,JSON.stringify(failed,null,2)+"\n");
      console.log(JSON.stringify(failed,null,2));throw e;
    }
    for(let i=0;i<1250&&!contact;i++){
      const rows=await p.evaluate(t=>(window.bvnLocalDuelEvidence?.rows??[])
        .filter(r=>r.stage==="active"&&r.tick>t)
        .map(r=>({tick:r.tick,round:r.round,stage:r.gamePhase,open:r.sourceActionOpen,animated:r.animation,frozen:r.frozen,
          p1:r.p1,p2:r.p2,human:r.p2HumanInput,decision:r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null,
          phase:r.cpu?.phase,scope:r.cpu?.scope,
          used:r.cpu?.commandsUsed,contacts:r.contacts})),last);
      for(const r of rows){
        last=r.tick;
        if(r.round!==1){inconclusive="first round ended";break;}
        latest=r;
        assert(!r.human,"P2 was human controlled");
        if(!prev)assert.equal(r.p2.qi,0,"retained evidence must cover initial 0 Qi");
        if(early.length<50&&(early.length<10||r.tick%16===0||r.phase!==prev?.phase)){
          early.push({t:r.tick,open:r.open,animated:r.animated,frozen:r.frozen,scope:r.scope,phase:r.phase,
            position:[r.p1.x,r.p2.x],y:[r.p1.y,r.p2.y],facing:[r.p1.facing,r.p2.facing],pose:[r.p1.pose,r.p2.pose],
            action:[r.p1.actionState,r.p2.actionState],frames:[r.p1.frame,r.p2.frame],
            keys:[r.p1.left,r.p1.right,r.p2.left,r.p2.right,r.p2.j],used:r.used,
            boundary:r.decision?.boundary,dec:r.decision?.commands,contact:r.contacts.map(c=>c.id)});
        }
        if(prev&&r.p2.qi>prev.p2.qi&&earned.length<100)
          earned.push({t:r.tick,before:prev.p2.qi,after:r.p2.qi,frame:r.p2.frame,hit:r.contacts.map(c=>c.id)});
        if(!crossing&&prev&&r.p2.qi>=100&&prev.p2.qi<100)crossing={t:r.tick,before:prev.p2.qi,after:r.p2.qi,hp:r.p1.hp};
        if(crossing&&r.tick>crossing.t){
          if(r.p2.qi>=100&&r.open&&!r.frozen&&r.animated&&r.p1.y===570&&r.p2.y===570&&
             r.p1.actionState===0&&r.p2.actionState===0&&Math.abs(r.p1.x-r.p2.x)<=55&&
             r.p2.facing===Math.sign(r.p1.x-r.p2.x))nNeutral++;
          if(phaseChanges.at(-1)?.p!==r.phase&&phaseChanges.length<60)phaseChanges.push({t:r.tick,p:r.phase});
          if(r.p2.qi>=100&&r.open&&r.animated&&!r.frozen&&r.p1.y===570&&r.p2.y===570&&
             r.p1.actionState===0&&r.p2.actionState===0&&["idle","walk"].includes(r.p1.pose)&&
             ["idle","walk"].includes(r.p2.pose)&&r.p2.facing===-r.p1.facing&&
             r.p2.facing===Math.sign(r.p1.x-r.p2.x)&&r.decision?.commands?.attack&&
             !r.decision.boundary&&Array.isArray(r.decision.supers)&&
             r.decision.supers.every(s=>!(s.inRange&&s.passed))&&
             (!r.decision.attack||r.decision.attack.accepted&&r.decision.attack.inRange&&r.decision.attack.rollPassed))
            decision={t:r.tick,qi:r.p2.qi,phase:r.phase,attack:r.decision.attack??null,supers:r.decision.supers};
          const hit=r.contacts.find(c=>c.attacker==="p2"&&c.target==="p1"&&c.id==="k1"&&
            (c.sourceFrame===132||c.sourceFrame===133)&&c.hpBefore-c.hpAfter===20);
          if(decision&&hit&&r.tick>decision.t&&r.tick-decision.t<35){contact={t:r.tick,...hit};break;}
        }
        prev=r;
      }
      if(!crossing&&!earned.length&&last>600){inconclusive="no CPU Qi gain during first 600 callbacks";break;}
      if(inconclusive||contact||crossing&&!decision&&last-crossing.t>200&&nNeutral>=10)break;
      if(latest){
        const dx=latest.p2.x-latest.p1.x;
        // Ordinary CPU moves toward a stationary target. Only close a large
        // idle gap; keep the target still while CPU commits its signed action.
        const canP1Move=["idle","walk"].includes(latest.p1.pose)&&
          ["idle","walk"].includes(latest.p2.pose)&&latest.p1.actionState===0&&latest.p2.actionState===0;
        const move=canP1Move&&(Math.abs(dx)>(held?55:90)||latest.p1.facing!==Math.sign(dx)&&Math.abs(dx)>55);
        await steer(move?(dx>0?"d":"a"):null);
      }
      await p.clock.runFor(66);assert.deepEqual(errors,[]);
    }
  }finally{await steer(null);}
  let media=null;
  if(contact){
    await p.clock.runFor(210);
    media=await p.evaluate(({from,to})=>Object.fromEntries(Object.entries(window.__cpuHighQiMedia).map(([k,v])=>
      [k,v.filter(e=>e.t>=from&&e.t<=to)])),{from:decision.t-2,to:contact.t+12});
    if(process.env.BVN_CPU_HIGH_QI_SHOT)await p.locator("#duel").screenshot({path:process.env.BVN_CPU_HIGH_QI_SHOT});
  }
  const result={source:"Mode22, default fighters and full life, natural AI, physical P1 movement only",earned,crossing,
    movement,steers,early,final:await probe(),nNeutral,phaseChanges,decision,contact,media,inconclusive,last,hp:latest&&[latest.p1.hp,latest.p2.hp]};
  const report=JSON.stringify(result,null,2);
  if(process.env.BVN_CPU_HIGH_QI_REPORT)await writeFile(process.env.BVN_CPU_HIGH_QI_REPORT,report+"\n");
  console.log(report);
  assert(crossing,"INCONCLUSIVE: no natural 100-Qi crossing before first round ended");
  assert(decision,"INCONCLUSIVE: no fully witnessed natural high-Qi CPU J admission; source-world RED remains authoritative");
  assert(contact,"No signed #737 J1 contact after the high-Qi decision");
  assert(media.draws.some(d=>d.src.join(",")==="1,1,37,30"),"no signed first J1 impact atlas cell drawn");
  for(const samples of [8064,16128])assert(media.audio.some(a=>a.samples===samples),"missing actual #737 sound "+samples);
  assert.deepEqual(errors,[]);
},{configurePage});
