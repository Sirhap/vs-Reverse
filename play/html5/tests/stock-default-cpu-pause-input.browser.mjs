// Default Mode22, physical inputs only. No seeded RNG, action/state injection,
// or synthetic click. Select natural pending samples from the public witness.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

const requested=process.env.BVN_CPU_PAUSE_ACTION??"all";
const cases=requested==="all"?["move","J","S"]:[requested];
assert(cases.every(a=>["move","J","S"].includes(a)));
const selectedResume=process.env.BVN_CPU_PAUSE_RESUME;
assert(!selectedResume||["escape","continue"].includes(selectedResume));
const idle={left:false,right:false,attack:false};
const shots=process.env.BVN_CPU_PAUSE_SHOT_DIR;
const wanted=(row,action)=>{
  const decision=row?.cpu?.lastDecision;
  if(!row?.sourceActionOpen||row.frozen||decision?.tick!==row.tick||!decision.commands||decision.boundary)return false;
  const k=decision.commands;
  if(action==="move")return (k.left||k.right)&&!k.attack&&!k.down&&!k.jump&&!k.dash&&!k.zhao3&&!k.assist;
  if(action==="J")return k.attack===true&&!k.down&&!k.dash;
  return k.down===true;
};
const frameInfo=r=>({tick:r.tick,round:r.round,clock:r.clockTime,animation:r.animation,
  p1:{x:r.p1.x,y:r.p1.y,hp:r.p1.hp,frame:r.p1.frame,pose:r.p1.pose,energy:r.p1.energy,qi:r.p1.qi},
  p2:{x:r.p2.x,y:r.p2.y,hp:r.p2.hp,frame:r.p2.frame,pose:r.p2.pose,energy:r.p2.energy,qi:r.p2.qi},
  frozen:r.frozen});

for(const action of cases)await withDefaultCpuFight(async({p,errors})=>{
  const resume=selectedResume??(action==="J"?"continue":"escape");
  const read=()=>p.evaluate(()=>{
    const e=window.bvnLocalDuelEvidence;
    return {row:e?.rows.at(-1),pause:e?.pause};
  });
  const after=t=>p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.tick>t&&r.stage==="active"),t);
  const advance=async(ms=8)=>{await p.clock.runFor(ms);assert.deepEqual(errors,[]);};
  let axis="",uDown=false,uSince=0,observed=null;
  async function steer(next){
    if(next===axis)return;
    if(axis)await p.keyboard.up(axis);
    if(next)await p.keyboard.down(next);
    axis=next;
  }
  for(let i=0;i<1400&&!observed;i++){
    const {row}=await read();
    if(wanted(row,action)){observed=row;break;}
    if(row?.stage==="active"&&action!=="move"){
      const gap=row.p2.x-row.p1.x,abs=Math.abs(gap);
      const neutral=["idle","walk"].includes(row.p1.pose)&&!row.frozen&&!row.p1.inAir;
      // S is the existing signed guard-on-ground-U lane, not a debug guard.
      if(uDown&&(row.p1.pose==="ground-u"||row.tick-uSince>6)){
        await p.keyboard.up("u");uDown=false;
      }
      const stop=action==="S"?90:34;
      const steerToward=neutral&&abs>stop&&(gap>0?"d":"a");
      await steer(steerToward||"");
      if(action==="S"&&neutral&&abs>=65&&abs<=105&&!uDown){
        await p.keyboard.down("u");uDown=true;uSince=row.tick;
      }
    }
    await advance();
  }
  await steer("");
  if(uDown){await p.keyboard.up("u");uDown=false;}
  assert(observed,"natural pending "+action+" source decision was not observed");
  const pending=observed.cpu.lastDecision,baseline=frameInfo(observed);
  assert.equal(observed.p2HumanInput,false);
  console.log(JSON.stringify({phase:"pre-pause",action,resume,pending,baseline}));
  // Clock is frozen between virtual wall advances; input is delivered before
  // the next combat callback. Pause must leave the same witness row intact.
  await p.keyboard.down("Escape");
  for(let i=0;i<30&&!(await read()).pause?.open;i++)await advance(4);
  await p.keyboard.up("Escape");
  const paused=await read();assert(paused.pause?.open);
  assert.deepEqual(frameInfo(paused.row),baseline);
  assert.deepEqual(paused.row.cpu,observed.cpu);
  await advance(240);
  const held=await read();assert(held.pause.open);
  assert.deepEqual(frameInfo(held.row),baseline);
  assert.deepEqual(held.row.cpu,observed.cpu);
  if(shots)await p.screenshot({path:`${shots}/pause-${action}-held.png`});
  if(resume==="escape"){
    await p.keyboard.down("Escape");
    for(let i=0;i<30&&(await read()).pause?.open;i++)await advance(4);
    await p.keyboard.up("Escape");
  }else{
    for(let i=0;i<3&&(await read()).pause?.open;i++){
      let menu=(await read()).pause;
      for(let j=0;j<30&&!menu.paint?.rows?.length;j++){await advance(4);menu=(await read()).pause;}
      const row=menu.paint?.rows?.find(r=>r.key==="continue"||r.action==="continue");
      assert(row,"true CONTINUE row");
      const box=await p.locator("#duel").boundingBox();assert(box);
      await p.touchscreen.tap(box.x+(row.x+row.width/2)*box.width/800,box.y+(row.y+row.height/2)*box.height/600);
      for(let j=0;j<30&&(await read()).pause?.open;j++)await advance(4);
    }
  }
  assert.equal((await read()).pause.open,false);
  let fresh=await after(baseline.tick);
  for(let i=0;i<40&&!fresh.length;i++){await advance(4);fresh=await after(baseline.tick);}
  assert(fresh.length,"first resumed combat wall");
  const first=fresh[0];
  console.log(JSON.stringify({phase:"first-resumed",action,resume,first:frameInfo(first),commandsUsed:first.cpu?.commandsUsed}));
  assert.deepEqual(first.cpu?.commandsUsed,idle,"old AI sample must not be the first resumed CPU input");
  assert.equal(first.p2HumanInput,false);
  assert.equal(first.round,baseline.round);
  const accepted=rows=>rows.map((r,i)=>{
    const d=r.cpu?.lastDecision;
    if(d?.tick!==r.tick||d.boundary||!Object.values(d.commands??{}).some(Boolean))return null;
    const next=rows[i+1];
    if(!next||next.tick!==r.tick+1||!Object.keys(d.commands).every(k=>next.cpu?.commandsUsed?.[k]===d.commands[k]))return null;
    return {decision:r,used:next};
  }).find(Boolean);
  for(let i=0;i<240&&!accepted(fresh);i++){await advance(16);fresh=await after(baseline.tick);}
  const redecision=accepted(fresh);
  assert(redecision,"a fresh legal non-idle CPU sample must be consumed after resuming");
  console.log(JSON.stringify({phase:"fresh-decision",action,resume,tick:redecision.decision.tick,decision:redecision.decision.cpu.lastDecision,
    usedTick:redecision.used.tick,used:redecision.used.cpu.commandsUsed}));
  if(shots)await p.screenshot({path:`${shots}/pause-${action}-resumed.png`});
  assert.deepEqual(errors,[]);
});
