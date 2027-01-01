// Real default Mode22: ordinary CPU earns >=100 Qi, then physical P1 S requests
// a source-independent CPU assister draw and actual FZ/programmed actor clock.
// No RNG override, actor/meter injection, P2 controls, or synthetic mission.
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

const configurePage=async({p})=>p.addInitScript(()=>{
  const draws=[],cues=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const tick=()=>window.bvnLocalDuelEvidence?.rows?.at(-1)?.tick??-1;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
    const ret=Reflect.apply(draw,this,[im,...a]);
    if(this.canvas.id==="duel"&&a.length===8&&((im.width===62&&im.height===1513)||(im.width===108&&im.height===802)))
      draws.push({tick:tick(),cell:[im.width,...a.slice(0,4)].join("/")});
    return ret;
  };
  AudioBufferSourceNode.prototype.start=function(...a){
    const b=this.buffer,id=b?.numberOfChannels===1?({"22050:8992":10,"11025:13248":8,"22050:11520":27,
       "11025:4130":53,"11025:9216":6})[b.sampleRate+":"+b.length]:null;
    const ret=Reflect.apply(start,this,a);
    if(id)cues.push({tick:tick(),id,running:this.context.state==="running"});
    return ret;
  };
  Object.defineProperty(window,"__highQiGarraMedia",{get:()=>({draws,cues})});
});

await withDefaultCpuFight(async({p,live,state,until,errors})=>{
  const reportPath=process.env.BVN_CPU_HIGH_QI_GARRA_REPORT;
  assert.deepEqual(live.fight.hp,[1000,1000]);
  const initial=await p.evaluate(()=>bvnLocalDuelEvidence.rows.at(-1));
  assert.deepEqual([initial.p1.qi,initial.p2.qi,initial.garra.fzqi],[0,0,100]);
  assert.equal(initial.cpu.controlledTape,false);
  let last=initial.tick-1,prev=null,latest=null,roundEnded=false,held=null,guard=false,crossing=null,nWarm=0,
    earned=[],decisions=[],summon=null,source=null,paused=null,resumed=null,detach=null,hit=null,done=null,low=null,
    events=[];
  const fresh=r=>r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null;
  const event=(r,k)=>r.garra?.events?.find(e=>e.type===k);
  async function axis(k){if(held===k)return;if(held)await p.keyboard.up(held);held=k;if(k)await p.keyboard.down(k);}
  async function setGuard(on){if(on===guard)return;guard=on;if(on)await p.keyboard.down("s");else await p.keyboard.up("s");}
  async function advance(ms=66){
    await p.clock.runFor(ms);
    const rows=await p.evaluate(t=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),last);
    for(const r of rows){
      last=r.tick;
      if(r.round!==1){roundEnded=true;break;}
      latest=r;
      assert.equal(r.cpu.scope,"bounded-live-neutral");assert.equal(r.cpu.controlledTape,false);assert.equal(r.p2HumanInput,false);
      if(prev&&r.p2.qi>prev.p2.qi)earned.push({tick:r.tick,before:prev.p2.qi,after:r.p2.qi,hp:r.p1.hp,contact:r.contacts.map(c=>c.id)});
      if(!crossing&&prev&&prev.p2.qi<100&&r.p2.qi>=100)
        crossing={tick:r.tick,before:prev.p2.qi,after:r.p2.qi,hp:r.p1.hp};
      if(crossing&&r.tick>crossing.tick){
        const d=fresh(r),warm=r.sourceActionOpen&&r.animation&&!r.frozen&&r.p2.qi>=100&&
          r.p1.guarding&&r.p1.frame===756&&r.p1.actionState===20&&r.p2.actionState===0&&
          r.p1.y===570&&r.p2.y===570&&r.p1.facing===-r.p2.facing;
        if(warm)nWarm++;
        if(warm&&d?.assist){
          const row={tick:r.tick,qi:r.p2.qi,assist:d.assist,boundary:d.boundary,commands:d.commands,supers:d.supers??null};
          decisions.push(row);
          if(d.assist.requested&&d.assist.meterReady&&d.commands?.assist===true)source=row;
          if(done&&d.assist.requested&&d.assist.fzqi<100&&d.commands?.assist===true)low??=row;
        }
        for(const e of r.garra?.events??[])events.push({tick:r.tick,...e});
        if(event(r,"garra-summon")&&!summon){
          summon={tick:r.tick,qi:r.p2.qi,guarding:r.p1.guarding,event:event(r,"garra-summon"),fzqi:r.garra.fzqi,source};
        }
        if(summon){
          if(r.garra?.paused&&r.garra.frame===16)paused??={tick:r.tick,frame:r.garra.frame,clock:r.clockTime,fzqi:r.garra.fzqi};
          if(paused&&!r.garra?.paused&&r.garra.frame===38)resumed??={tick:r.tick,frame:r.garra.frame,clock:r.clockTime,fzqi:r.garra.fzqi};
          if(event(r,"garra-detach"))detach??={tick:r.tick,event:event(r,"garra-detach")};
          const h=r.contacts.find(c=>c.attacker==="garra");if(h)hit??={tick:r.tick,...h};
          if(r.garra?.frame===84&&!r.garra.visible)done??={tick:r.tick,fzqi:r.garra.fzqi,frame:r.garra.frame};
        }
      }
      prev=r;
    }
    assert.deepEqual(errors,[]);
  }
  let failure=null;
  try{
    await axis("d");
    try{await until(s=>s.fight.p1x>live.fight.p1x,"Real P1 movement",{step:35,limit:60});}
    finally{await axis(null);}
    // Identical initial public pursuit receipt as A; no setup attack or synthetic debit.
    await until(s=>s.fight?.hp[0]<1000&&s.fight.cpuHit&&s.fight.cpu,"Real first CPU hit",{step:120,limit:100});
    for(let i=0;i<1000&&!crossing&&!roundEnded;i++){
      await advance(66);
      if(latest&&!crossing){
        const dx=latest.p2.x-latest.p1.x,neutral=[latest.p1,latest.p2].every(a=>a.actionState===0&&["idle","walk"].includes(a.pose));
        await axis(neutral&&(Math.abs(dx)>(held?55:90)||latest.p1.facing!==Math.sign(dx)&&Math.abs(dx)>55)?dx>0?"d":"a":null);
      }
    }
    await axis(null);
    if(crossing&&!roundEnded){
      await setGuard(true);
      // Sustained physical S; reposition only from a warm close trial without
      // a live assist. This is the regular guard-request strategy, not actor writes.
      for(let i=0;i<600&&!summon&&!roundEnded;i++){
        await advance(33);
        if(i%5===4&&!summon&&latest&&latest.p1.hp>50&&Math.abs(latest.p1.x-latest.p2.x)<80&&
           (latest.p2.x>latest.p1.x?latest.p1.x>260:latest.p1.x<740)){
          await setGuard(false);await axis(latest.p2.x>latest.p1.x?"a":"d");
          await advance(310);await axis(null);await advance(70);
          if(!summon&&!roundEnded){await setGuard(true);await axis(latest.p2.x>latest.p1.x?"d":"a");await advance(50);await axis(null);}
        }
      }
      if(summon){
        await setGuard(true);
        for(let i=0;i<450&&!resumed&&!roundEnded;i++)await advance(16);
        if(resumed){
          if(process.env.BVN_CPU_HIGH_QI_GARRA_SHOT)await p.locator("#duel").screenshot({path:process.env.BVN_CPU_HIGH_QI_GARRA_SHOT});
          await setGuard(false);
        }
        for(let i=0;i<400&&!done&&!roundEnded;i++)await advance(24);
        // Optionally record a genuinely sampled depleted request. Its absence
        // with random AI is not itself a gate defect; source/unit test supplies
        // exact FZ99/100 coverage.
        if(done&&!roundEnded){
          await setGuard(true);
          for(let i=0;i<220&&!low&&!roundEnded;i++){await advance(33);if(latest?.garra.fzqi>=100)break;}
          if(low)await advance(50);
        }
      }
    }
  }catch(e){failure=String(e);}
  finally{await axis(null);await setGuard(false);}
  const media=await p.evaluate(t=>{
    const all=window.__highQiGarraMedia;
    if(!all)return {cells:[],cues:[],available:false};
    return {available:true,cells:[...new Set(all.draws.filter(x=>x.tick>=t-2).map(x=>x.cell))],
      cues:all.cues.filter(x=>x.tick>=t-2)};
  },summon?.tick??Number.MAX_SAFE_INTEGER);
  const report={mode:22,defaultEntry:true,naturalRng:true,earned,crossing,nWarm,decisions,summon,
    paused,resumed,detach,hit,done,low,events,media,roundEnded,failure,last,latest:latest&&{
      p1:latest.p1,p2:latest.p2,garra:latest.garra}};
  const json=JSON.stringify(report,null,2);
  if(reportPath)await writeFile(reportPath,json+"\n");console.log(json);
  assert(!failure,failure??"");
  assert(crossing,"INCONCLUSIVE: no natural 100-Qi crossing");
  assert(summon,"INCONCLUSIVE: no actual high-Qi assist summon; inspect warm guard/rolls");
  assert(summon.source&&summon.source.tick<=summon.tick&&summon.tick-summon.source.tick<=2&&summon.source.qi>=100);
  const d=summon.source;
  assert.equal(d.assist.threshold,.5);
  assert(d.assist.passed&&d.assist.value<.05&&d.assist.fzqi>=100&&d.commands.assist);
  assert(Array.isArray(d.supers),"Missing actual high-Qi super receipts on an assist decision");
  assert.deepEqual([summon.event.owner,summon.event.fzqiBefore,summon.event.fzqiAfter],["p2",100,0]);
  assert(summon.fzqi<=.2&&summon.guarding&&summon.qi>=100);
  assert(paused&&resumed&&resumed.tick>paused.tick,"Original Garra F16→F38 movie");
  assert.equal(resumed.clock,paused.clock,"Displayed battle time must not advance across the original movie");
  assert(detach&&detach.event.ownerId==="p2"&&detach.event.frame===44,"Original Garra F44 child");
  assert(done&&done.frame===84&&done.fzqi<100,"Original Garra F84 retirement");
  if(hit){assert.equal(hit.hitType,5);assert.equal(hit.hpBefore-hit.hpAfter,50);assert([7,8,9].includes(hit.sourceFrame));}
  assert(media.cells.includes("62/1/1/34/54")&&media.cells.some(c=>c.startsWith("108/")));
  const cues=media.cues.filter(x=>x.running).map(x=>x.id);
  assert([10,8,27,53].every(id=>cues.includes(id))&&cues.filter(id=>id===10).length>=2,"Original call/cinema/root/exit audio");
  if(hit)assert(cues.includes(6),"Actual type5 contact SFX");
  if(low)assert(!events.some(e=>e.type==="garra-summon"&&e.tick>low.tick),"Depleted actual assist draw was admitted");
  assert.deepEqual(errors,[]);
},{configurePage});
