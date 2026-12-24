// No diagnostic switches, forced RNG, CPU keys or injected battle state.
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

const dualCinema=process.env.BVN_CPU_DUAL_CINEMA==="1",konFilter=process.env.BVN_CPU_KON_TARGET==="1",overlap=process.env.BVN_CPU_GARRA_OVERLAP==="1",exit=process.env.BVN_CPU_GARRA_EXIT==="1",missing=process.env.BVN_CPU_GARRA_MISSING;
const required={actor:"garra-assist/actor.png",child:"garra-assist/attacker.png",audio:"garra-audio/garra-root-43.wav",hit:"garra-hit-audio/garra-type5-hit.wav"};
if(missing)assert(Object.hasOwn(required,missing));
const earlyGuard=!konFilter&&!dualCinema&&!overlap&&!exit&&!missing;
let blocked=0;
await withDefaultCpuFight(async({p,errors,until:untilScene})=>{
  const ev=(r,who,type)=>r[who]?.events?.find(e=>e.type===type);
  let after=-1,seen=[];
  async function advance(ms=33){
    await p.clock.runFor(ms);
    const rows=await p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),after);
    if(rows.length){seen.push(...rows);after=rows.at(-1).tick;}
    assert.deepEqual(errors,[]);
    return seen.at(-1);
  }
  async function until(fn,label,limit=500){
    for(let i=0;i<limit;i++){await advance();const r=seen.find(fn);if(r)return r;}
    throw Error(label+": "+JSON.stringify(seen.at(-1)).slice(-2400));
  }
  assert(await p.locator('#local-duel-controls [data-key="KeyO"]').isVisible());
  assert(await p.locator('#local-duel-controls [data-key="Numpad6"]').isHidden());
  await advance(70);
  if(!earlyGuard)await until(r=>r.cpu?.lastDecision?.assist?.threshold===0,"Native neutral must not request assistance",100);
  // Sustain the native ground S; restart the physical stance farther away if
  // the CPU approaches into a competing catch/ordinary-contact cohort.
  async function guardRequest(predicate,label,limit=650,stop=null){
    let holding=false;
    try{
      for(let i=0;i<limit;i++){
        const found=seen.find(predicate);if(found)return found;if(stop?.(seen.at(-1)))return null;
        if(!holding){await p.keyboard.down("s");holding=true;}
        await advance(33);
        const last=seen.at(-1),matched=seen.find(predicate);
        if(matched)return matched;if(stop?.(last))return null;
        // A distinct source guard trial after close combat or a low energy
        // interval, without moving an actor by modifying the model.
        if(!konFilter&&i%5===4&&last&&!last.garra?.visible&&last.p1.hp>50&&Math.abs(last.p2.x-last.p1.x)<80&&
           (last.p2.x>last.p1.x?last.p1.x>260:last.p1.x<740)){
          await p.keyboard.up("s");holding=false;
          const axis=last.p2.x>last.p1.x?"a":"d";
          await p.keyboard.down(axis);await advance(310);await p.keyboard.up(axis);
          await advance(70);
          // Retreat may leave the source fighter facing away for six idle
          // animation callbacks. Resume the intended *frontal* guard
          // by the original S + target-direction input, never alter facing.
          const at=seen.at(-1),toward=at.p2.x>at.p1.x?"d":"a";
          await p.keyboard.down("s");holding=true;
          await p.keyboard.down(toward);await advance(50);await p.keyboard.up(toward);
          await advance(160);
        }
      }
    }finally{if(holding)await p.keyboard.up("s");}
    const decisions=seen.filter(r=>r.cpu?.lastDecision?.tick===r.tick&&r.cpu.lastDecision.assist);
    throw Error(label+": "+JSON.stringify({last:seen.at(-1)?.tick,guardDecisions:decisions.filter(r=>r.cpu.lastDecision.assist.threshold===.5).length,
      passed:decisions.filter(r=>r.cpu.lastDecision.assist.passed).length,
      requested:decisions.filter(r=>r.cpu.lastDecision.assist.requested).map(r=>[r.tick,r.cpu.lastDecision.assist.fzqi,r.kon?.frame,r.kon?.visible,r.kon?.attacking]),
      lastP1:seen.at(-1)?.p1,lastP2:seen.at(-1)?.p2,lastCpu:seen.at(-1)?.cpu,positions:seen.slice(-5).map(r=>[r.p1.x,r.p2.x,r.p1.hp,r.garra?.fzqi])}));
  }
  if(dualCinema){
    // Genuine CPU request first, then the physical player selects O at the
    // one original animation-frame offset. Keep P1's already settled
    // guard: FighterMcCtrler.renderAssist accepts original state20.
    await p.keyboard.down("s");
    let garraBorn=null,garra3=null;
    for(let i=0;i<2500&&!garra3;i++){
      const r=await advance(8);
      if(!garraBorn&&r&&ev(r,"garra","garra-summon"))garraBorn=r;
      if(garraBorn&&r?.garra.frame===3)garra3=r;
    }
    assert(garraBorn&&garra3,"No natural CPU Garra spawn/F3 in time");
    const source=seen.filter(r=>r.tick<=garraBorn.tick&&r.cpu?.lastDecision?.assist?.requested&&r.cpu.lastDecision.assist.meterReady).at(-1);
    assert(source?.cpu.lastDecision.assist.threshold===.5&&source.cpu.lastDecision.assist.value<.05);
    assert(garra3.p1.guarding&&garra3.p1.actionState===20&&garra3.p1.frame===756);
    assert.equal(garraBorn.garra.fzqi<=.2,true);
    await p.keyboard.down("o");
    let konBorn=null;
    for(let i=0;i<8&&!konBorn;i++){
      const r=await advance(8);if(r&&ev(r,"kon","kon-summon"))konBorn=r;
    }
    await p.keyboard.up("o");
    assert(konBorn,"Settled source state20 rejected its legal O");
    assert(konBorn.p1.guarding&&konBorn.p1.actionState===20&&konBorn.kon.fzqi<=.2);
    assert.deepEqual([ev(konBorn,"kon","kon-summon").fzqiBefore,ev(konBorn,"kon","kon-summon").fzqiAfter],[100,0]);
    assert.equal(konBorn.garra.frame-konBorn.kon.frame,1);
    const both=await until(r=>r.tick>=konBorn.tick&&r.kon.paused&&r.garra.paused,"Both original movie registrations");
    assert.deepEqual([both.kon.frame,both.garra.frame],[15,16]);
    assert.deepEqual(both.assistPause,[1,2]);
    if(process.env.BVN_CPU_GARRA_SHOT)await writeFile(process.env.BVN_CPU_GARRA_SHOT,await p.screenshot(),{flag:"wx"});
    const world=r=>[r.clockTime,r.p1.x,r.p1.y,r.p1.frame,r.p1.hp,r.p2.x,r.p2.y,r.p2.frame,r.p2.hp,r.kon.fzqi,r.garra.fzqi];
    const frozen=world(both);
    // Real inputs during either effect-only period cannot advance the
    // fighter world or reload either depleted gauge.
    await p.keyboard.down("a");await p.keyboard.down("o");
    const first=await until(r=>r.tick>both.tick&&!r.kon.paused&&r.garra.paused,"First registration releases alone");
    assert.deepEqual([first.kon.frame,first.garra.frame],[30,31]);
    assert.deepEqual(first.assistPause,[2]);assert.deepEqual(world(first),frozen);
    const still=await until(r=>r.tick>first.tick&&r.garra.frame===35,"Other movie continues without world");
    assert.equal(still.kon.frame,30);assert.deepEqual(world(still),frozen);
    await p.keyboard.up("a");
    const thaw=await until(r=>r.tick>still.tick&&!r.kon.paused&&!r.garra.paused&&r.garra.frame>=38,"Last movie release resumes world");
    assert.deepEqual(thaw.assistPause,[]);
    const low=await until(r=>r.tick>=thaw.tick&&r.animation&&r.p1.o&&r.kon.fzqi<100&&r.kon.frame>30,
      "World resumed and depleted held O independently denied");
    assert(!ev(low,"kon","kon-summon"));
    assert.equal(seen.filter(r=>r.tick>=konBorn.tick&&ev(r,"kon","kon-summon")).length,1);
    assert.equal(seen.filter(r=>r.tick>=garraBorn.tick&&ev(r,"garra","garra-summon")).length,1);
    await p.keyboard.up("o");await p.keyboard.up("s");
    const done=await until(r=>r.tick>thaw.tick&&!r.kon.visible&&!r.garra.visible,"Both original roots independently retire");
    assert.deepEqual([done.kon.frame,done.garra.frame],[101,84]);
    assert(seen.some(r=>r.tick>thaw.tick&&!r.garra.visible&&r.kon.visible));
    const proof=await p.evaluate(()=>window.__cpuGarraProof);
    assert(proof.cells.some(c=>c.startsWith("187/"))&&proof.cells.some(c=>c.startsWith("62/")));
    assert(proof.cues.filter(c=>c[0]===8&&c[1]==="running").length>=2);
    assert(proof.cues.some(c=>c[0]===62&&c[1]==="running")&&proof.cues.some(c=>c[0]===27&&c[1]==="running"));
    assert(seen.every(r=>!r.p2HumanInput));
    console.log(JSON.stringify({mode:22,defaultEntry:true,realCpu:true,guardSummon:true,sourceRoll:source.cpu.lastDecision.assist.value,
      registration:[both.kon.frame,both.garra.frame],firstRelease:[first.kon.frame,first.garra.frame],
      finalRelease:thaw.garra.frame,heldWorldFrozen:true,depletedHeldORejected:true,konRemoved:101,garraRemoved:84,drawnCells:proof.cells.length}));return;
  }
  if(konFilter){
    // Physical P1 Kon first. The visible Assister is not an alive member
    // of TeamVO.getAliveChildren, so source AI still targets only Ichigo.
    const decisionAt=r=>r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null;
    await p.keyboard.down("o");
    const konBorn=await until(r=>ev(r,"kon","kon-summon"),"Kon real player summon");
    await p.keyboard.up("o");
    assert(konBorn.kon.visible&&!konBorn.kon.sourceAlive);
    const filtered=r=>r.tick>=konBorn.tick&&r.kon.visible&&
      decisionAt(r)?.targetFilter?.konVisibleButNotAlive===true;
    const neutral=await until(r=>filtered(r)&&r.kon.attacking&&decisionAt(r).assist?.threshold===0,"Attacking Kon absent from neutral CPU targets");
    const n=decisionAt(neutral);
    assert.deepEqual(n.targetFilter,{target:"ichigo",konVisibleButNotAlive:true,otherTargets:0});
    assert(!n.assist.passed&&!n.assist.requested&&!n.commands.down);
    const neutralDraws=n.jump.draws.filter(x=>x.id.includes("defense"));
    assert.deepEqual(neutralDraws.map(x=>[x.id,x.threshold,x.passed]),[["defense",0,false]]);
    assert(!neutral.p2.guarding);
    const spawned=await guardRequest(r=>r.tick>konBorn.tick&&r.kon.visible&&!!ev(r,"garra","garra-summon"),
      "Alive-filtered Kon must not block source guard-triggered Garra",300,r=>r?.tick>konBorn.tick&&!r.kon.visible);
    assert(spawned,"Natural CPU request did not occur in this one live Kon trial");
    const prior=seen.filter(r=>r.tick<=spawned.tick&&filtered(r)&&decisionAt(r).assist?.requested&&decisionAt(r).assist.meterReady).at(-1);
    assert(prior,"No source guard-target draw with the active nonalive Kon");
    const d=decisionAt(prior);
    assert.equal(d.targetFilter.otherTargets,0);assert.equal(d.assist.threshold,.5);
    assert(d.assist.value<.05&&d.assist.passed);
    assert.deepEqual(d.jump.draws.filter(x=>x.id.includes("defense")).map(x=>[x.id,x.threshold,x.passed]),[["defense",0,false]]);
    assert.deepEqual([ev(spawned,"garra","garra-summon").fzqiBefore,ev(spawned,"garra","garra-summon").fzqiAfter],[100,0]);
    assert(spawned.kon.visible&&spawned.garra.visible&&spawned.garra.fzqi<=.2);
    if(process.env.BVN_CPU_GARRA_SHOT)await writeFile(process.env.BVN_CPU_GARRA_SHOT,await p.screenshot(),{flag:"wx"});
    const done=await until(r=>r.tick>spawned.tick&&!r.kon.visible&&!r.garra.visible,"Both independently retired");
    assert.equal(done.kon.frame,101);assert.equal(done.garra.frame,84);
    const proof=await p.evaluate(()=>window.__cpuGarraProof);
    assert(proof.cells.some(c=>c.startsWith("187/"))&&proof.cells.some(c=>c.startsWith("62/")));
    assert(proof.cues.some(c=>c[0]===62&&c[1]==="running")&&proof.cues.some(c=>c[0]===27&&c[1]==="running"));
    assert(seen.every(r=>!r.p2HumanInput));
    console.log(JSON.stringify({mode:22,defaultEntry:true,konFirst:true,sourceAlive:false,otherTargets:0,
      neutralAssist:0,neutralDefense:0,guardAssist:d.assist.threshold,roll:d.assist.value,
      noExtraDefenseDraw:true,cpuGarraWithExistingKon:true,konFrame:spawned.kon.frame,konAttacking:spawned.kon.attacking,konExit:101,garraExit:84,drawnCells:proof.cells.length}));return;
  }
  const summon=await guardRequest(r=>!!ev(r,"garra","garra-summon"),"No native CPU Garra summon");
  const decision=seen.filter(r=>r.tick<=summon.tick&&r.cpu?.lastDecision?.assist?.requested&&r.cpu.lastDecision.assist.meterReady).at(-1);
  assert(decision,"Assistance did not originate in native decision controller");
  const d=decision.cpu.lastDecision.assist;
  assert.equal(d.threshold,.5);assert(d.value<.05&&d.passed&&d.fzqi>=100);
  assert.deepEqual([ev(summon,"garra","garra-summon").owner,ev(summon,"garra","garra-summon").fzqiBefore,ev(summon,"garra","garra-summon").fzqiAfter],["p2",100,0]);
  assert(summon.garra.fzqi<=.2&&summon.p1.guarding);
  const firstTick=summon.tick;
  if(exit){
    const read=()=>p.evaluate(()=>{const e=window.bvnLocalDuelEvidence;return {pause:e.pause,tick:e.rows.at(-1).tick,returned:e.returnedToTitle};});
    const wait=async(fn,label)=>{for(let i=0;i<160;i++){const e=await read();if(fn(e))return e;await p.clock.runFor(25);}throw Error(label);};
    const tap=async(row)=>{assert(row);const b=await p.locator("#duel").boundingBox();assert(b);
      await p.touchscreen.tap(b.x+(row.x+row.width/2)*b.width/800,b.y+(row.y+row.height/2)*b.height/600);await p.clock.runFor(110);};
    const row=(e,key)=>(e.pause.confirm??e.pause.paint).rows.find(r=>r.key===key||r.action===key);
    await p.keyboard.down("Escape");await p.clock.runFor(60);await p.keyboard.up("Escape");await p.clock.runFor(70);
    const paused=await wait(e=>e.pause.open&&e.pause.paint?.view==="pause","Active CPU assist pause");
    await tap(row(paused,"game-title"));await tap(row(await read(),"game-title"));
    await wait(e=>e.pause.titleConfirmOpen&&e.pause.confirm?.rows?.length,"Title confirmation");await p.clock.runFor(250);
    await tap(row(await read(),"yes"));await tap(row(await read(),"yes"));
    await untilScene(s=>s.menu?.titleInput,"Ordinary title returned");
    const retired=await read();assert(retired.returned);
    const count=await p.evaluate(()=>window.__cpuGarraProof.cues.length);await p.clock.runFor(3500);
    assert.equal((await read()).tick,retired.tick);assert.equal(await p.evaluate(()=>window.__cpuGarraProof.cues.length),count);
    assert(await p.locator("#local-duel-controls").isHidden());
    assert.deepEqual(errors,[]);console.log(JSON.stringify({mode:22,activeCpuGarra:true,returned:true,oldTickStopped:true,noOldAudio:true}));return;
  }
  if(overlap){
    // CPU has already requested Garra with no active opponent assist.
    // The human can now independently summon Kon while that Garra exists;
    // this does not assume the unported CPU extra-target defense draws.
    await p.keyboard.down("o");
    const kon=await until(r=>r.tick>firstTick&&ev(r,"kon","kon-summon"),"Physical P1 Kon was denied by active CPU Garra");
    await p.keyboard.up("o");
    assert(kon.kon.visible&&kon.garra.visible);
    assert.deepEqual([ev(kon,"kon","kon-summon").owner,ev(kon,"kon","kon-summon").fzqiBefore,ev(kon,"kon","kon-summon").fzqiAfter],["p1",100,0]);
    const both=await until(r=>r.tick>=kon.tick&&r.kon.visible&&r.garra.visible&&r.kon.frame>3,"No active shared field");
    if(process.env.BVN_CPU_GARRA_SHOT)await writeFile(process.env.BVN_CPU_GARRA_SHOT,await p.screenshot(),{flag:"wx"});
    const gone=await until(r=>r.tick>both.tick&&!r.kon.visible&&!r.garra.visible,"Both original roots did not retire");
    assert(seen.some(r=>r.tick>=both.tick&&!r.garra.visible&&r.kon.visible||r.tick>=both.tick&&r.garra.visible&&!r.kon.visible));
    assert(seen.some(r=>r.tick>=both.tick&&r.kon.buff?.attackRate===1.3));
    const proof=await p.evaluate(()=>window.__cpuGarraProof);
    assert(proof.cells.some(c=>c.startsWith("187/"))&&proof.cells.some(c=>c.startsWith("62/")));
    assert(proof.cues.some(c=>c[0]===62&&c[1]==="running")&&proof.cues.some(c=>c[0]===27&&c[1]==="running"));
    assert(!seen.some(r=>r.p2HumanInput));
    console.log(JSON.stringify({mode:22,realCpu:true,defaultEntry:true,cpuThenPhysicalP1:true,bothVisible:true,
      konRemoved:gone.kon.frame,garraRemoved:gone.garra.frame,drawnCells:proof.cells.length}));return;
  }
  // Remain in the actual guard until the movie releases the world.
  // Earlier close CPU strikes may occur before F16 now that CPU can dash.
  // Release S on F38, allowing the real source guard-recovery to settle
  // at the main-floor standing target before the child's F7 hit window.
  await p.keyboard.down("s");
  const dark=await until(r=>r.tick>=firstTick&&r.garra.frame===16&&r.garra.paused,"Garra source F16");
  const resume=await until(r=>r.tick>dark.tick&&r.garra.frame===38&&!r.garra.paused,"Garra source F38");
  await p.keyboard.up("s");
  const spawn=await until(r=>r.tick>resume.tick&&ev(r,"garra","garra-detach"),"Garra source F44 detachment");
  const child=ev(spawn,"garra","garra-detach");assert.equal(child.ownerId,"p2");assert.equal(child.frame,44);
  const hit=await until(r=>r.tick>=spawn.tick&&r.contacts.some(c=>c.attacker==="garra"),"No actual detached CPU Garra contact").catch(error=>{
    const windows=seen.filter(r=>r.tick>=spawn.tick&&[7,8,9].includes(r.garra?.child?.frame)).map(r=>[r.tick,r.p1.x,r.p1.y,r.p1.pose,r.p1.frame,r.p1.hp,r.p2.x,r.p2.pose,r.garra.child.x,r.contacts.map(c=>c.attacker)]);
    throw Error(error.message+" | actual child F7–9 "+JSON.stringify(windows));
  });
  const h=hit.contacts.find(c=>c.attacker==="garra");assert.equal(h.hitType,5);assert.equal(h.hpBefore-h.hpAfter,50);assert([7,8,9].includes(h.sourceFrame));
  if(process.env.BVN_CPU_GARRA_SHOT)await writeFile(process.env.BVN_CPU_GARRA_SHOT,await p.screenshot(),{flag:"wx"});
  const done=await until(r=>r.tick>hit.tick&&r.garra.frame===84&&!r.garra.visible,"Garra F84 removal");
  assert(seen.some(r=>r.tick>hit.tick&&r.garra.child?.frame===30&&!r.garra.child.visible));
  assert(done.garra.fzqi<100);
  const proof=await p.evaluate(()=>window.__cpuGarraProof);
  assert(proof.cells.includes("62/1/1/34/54")&&proof.cells.includes("108/1/296/80/93"));
  // CPU #18 ground dash and Kon portal share the 17952-sample
  // signature. Neither is part of Garra's six ordered source cues.
  assert.deepEqual(proof.cues.filter(([id])=>id!==37),[10,8,27,53,6,10].map(id=>[id,"running"]));
  // Repeat a genuine guard request while the gauge is depleted. The AI draw
  // still occurs; it is the fighter's own FZ gate, not the RNG, that denies it.
  const low=await guardRequest(r=>r.tick>done.tick&&r.cpu?.lastDecision?.tick===r.tick&&r.cpu.lastDecision.assist?.requested&&r.cpu.lastDecision.assist.fzqi<100,"No depleted CPU request");
  await advance(50);
  const refused=seen.find(r=>r.tick>low.tick&&r.p2.o);assert(refused);
  assert(refused.garra.fzqi>=low.cpu.lastDecision.assist.fzqi&&refused.garra.fzqi<100);
  assert(!seen.some(r=>r.tick>done.tick&&ev(r,"garra","garra-summon")));
  // P1 physical Kon input independent of CPU AI and gauge, no P2 human control.
  await p.keyboard.down("o");
  const kon=await until(r=>r.tick>low.tick&&ev(r,"kon","kon-summon"),"P1 normal selected Kon did not summon");
  await p.keyboard.up("o");
  assert.deepEqual([ev(kon,"kon","kon-summon").owner,ev(kon,"kon","kon-summon").fzqiBefore,ev(kon,"kon","kon-summon").fzqiAfter],["p1",100,0]);
  assert(seen.every(r=>!r.p2HumanInput));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({mode:22,defaultEntry:true,realCpu:true,guardThreshold:d.threshold,roll:d.value,fullMeter:d.fzqi,
    hitFrame:h.sourceFrame,damage:h.hpBefore-h.hpAfter,childRemoved:30,rootRemoved:84,lowMeter:low.cpu.lastDecision.assist.fzqi,rejectedLow:true,playerKon:true,noP2Human:true}));
},{
  configurePage:async({p,context})=>{
    if(missing)await context.route("**/assets/"+required[missing],r=>{blocked++;return r.abort();});
    await p.addInitScript(()=>{
      const cells=new Set(),cues=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
      CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
        const result=Reflect.apply(draw,this,[image,...a]);
        if(this.canvas.id==="duel"&&a.length===8&&((image.width===62&&image.height===1513)||(image.width===108&&image.height===802)||(image.width===187&&image.height===1989)))
          cells.add([image.width,...a.slice(0,4)].join("/"));
        return result;
      };
      AudioBufferSourceNode.prototype.start=function(...a){
        const b=this.buffer,id=b?.numberOfChannels===1?({"22050:8992":10,"11025:13248":8,"22050:11520":27,"11025:4130":53,"11025:9216":6,"22050:35210":62,"22050:17952":37})[b.sampleRate+":"+b.length]:null;
        if(id)cues.push([id,this.context.state]);return Reflect.apply(start,this,a);
      };
      Object.defineProperty(window,"__cpuGarraProof",{get:()=>({cells:[...cells],cues:cues.slice()})});
    });
  },
  beforeLive:earlyGuard?async({p,until})=>{
    // Select the original frontal standing guard at the initial 263px
    // vector, immediately after source F88 opens input and before the
    // next world callback. Locked key-down is deliberately not buffered.
    const opening=await until(s=>s.fight?.opening===88&&s.fight.active&&!s.fight.cpu,
      "Original F88 first real input boundary",{step:8,limit:2000});
    assert(opening.fight.active);await p.keyboard.down("s");
  }:null,
  expectLoadingFailure:missing?async({p,state,until,errors})=>{
    const rejected=await until(s=>s.board?.loading?.phase==="failed","Garra missing assets must block actual Mode22 loading");
    assert(blocked>0);assert.equal(rejected.board.loading.completed,3);
    assert.equal(rejected.board.failed.job.id,"garra");assert.equal(rejected.board.failed.job.seat,2);
    await p.clock.runFor(3500);assert(!(await state()).fight);
    assert.deepEqual(await p.evaluate(()=>window.__cpuGarraProof.cues),[]);
    assert.deepEqual(errors,[]);console.log(JSON.stringify({mode:22,missing,completed:3,admitted:false}));
  }:null,
});
