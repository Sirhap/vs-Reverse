import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

// Normal 30-second Mode22, actual P1 controls only. Do not seed random draws,
// change HP/energy or manually trigger the round. Capture rows before the
// public 900-row receipt buffer rolls over.
await withDefaultCpuFight(async({p,errors,url})=>{
  const rows=[];
  let after=-1;
  async function advance(ms=35){
    await p.clock.runFor(ms);
    const fresh=await p.evaluate(t=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),after);
    rows.push(...fresh);if(fresh.length)after=fresh.at(-1).tick;
    assert.deepEqual(errors,[]);
    return rows.at(-1);
  }
  const event=(r,who,type)=>r?.[who]?.events?.find(e=>e.type===type);
  const find=(fn)=>rows.find(fn);
  let axis="",hold=false,garra,kon,reset,round2;
  const move=async next=>{if(axis===next)return;if(axis)await p.keyboard.up(axis);axis=next;if(axis)await p.keyboard.down(axis);};
  const guard=async next=>{if(hold===next)return;hold=next;if(hold)await p.keyboard.down("s");else await p.keyboard.up("s");};
  try{
    for(let i=0;i<6000;i++){
      const r=await advance();
      if(!r)continue;
      if(r.round===2){if(!reset)reset=r;if(r.sourceActionOpen){round2=r;break;}continue;}
      garra??=find(v=>event(v,"garra","garra-summon"));
      kon??=find(v=>event(v,"kon","kon-summon"));
      if(r.gamePhase!=="battle"){await move("");await guard(false);continue;}
      const gap=r.p2.x-r.p1.x,dist=Math.abs(gap);
      if(!garra&&r.clockTime>7){
        // Frontal warm guard admits the original independent .5/10 request.
        if(i%17===0&&dist<80&&(gap>0?r.p1.x>260:r.p1.x<740)){
          await guard(false);await move(gap>0?"a":"d");await advance(280);await move("");
          const at=rows.at(-1);await guard(true);await move(at.p2.x>at.p1.x?"d":"a");await advance(50);await move("");
        }else{await move("");await guard(true);}
      }else{
        await move("");await guard(false);
        // Optional P1 late assist request. Observe independent
        // FZ across handoff; a depleted FZ requires a separate actual sample.
        if(!kon&&r.clockTime<=1&&["idle","walk"].includes(r.p1.pose)){await p.keyboard.press("o");}
        if(r.p1.hp<=160&&r.clockTime>1){await move(gap>0?"a":"d");await advance(200);await move("");}
      }
    }
  }finally{await move("");await guard(false);}
  assert(garra,"natural CPU Garra request did not occur in this sample");
  assert(reset&&round2,"normal world did not start round 2");
  const end=rows.findLast(r=>r.round===1);
  const before=end;
  const slim=r=>({tick:r.tick,round:r.round,time:r.clockTime,phase:r.gamePhase,open:r.sourceActionOpen,hp:[r.p1.hp,r.p2.hp],
     qi:[r.p1.qi,r.p2.qi],energy:[r.p1.energy,r.p2.energy],fz:[r.kon.fzqi,r.garra.fzqi],cpu:r.cpu,shots:r.narutoGroundUShots,kon:[r.kon.visible,r.kon.frame],garra:[r.garra.visible,r.garra.frame,r.garra.child]});
  console.log(JSON.stringify({firstGarra:slim(garra),lateKon:kon&&slim(kon),end:slim(end),reset:slim(reset),release:slim(round2)}));
  assert.equal(end.result.outcome.cause,"time-over");
  assert(end.result.p1Wins+end.result.p2Wins===1);
  assert(rows.some(r=>r.round===1&&r.contacts.some(h=>h.attacker==="p2"&&h.hpAfter<h.hpBefore)));
  assert.deepEqual([reset.p1.hp,reset.p2.hp],[1000,1000]);
  assert.deepEqual([reset.p1.qi,reset.p2.qi],[before.p1.qi,before.p2.qi]);
  assert.deepEqual([reset.p1.energy,reset.p2.energy],[before.p1.energy,before.p2.energy]);
  assert.deepEqual([reset.kon.fzqi,reset.garra.fzqi],[before.kon.fzqi,before.garra.fzqi]);
  const closed=rows.filter(r=>r.round===2&&!r.sourceActionOpen&&r.tick>reset.tick);
  assert(closed.length>0&&closed.every(r=>!Object.values(r.cpu.commandsUsed).some(Boolean)&&r.cpu.lastDecision===null&&r.cpu.contacts===0&&!r.contacts.length));
  assert(closed.every(r=>!r.garra.visible&&!r.garra.child&&!r.kon.visible&&!r.narutoGroundUShots?.length&&!r.groundUShots?.length));
  assert.equal(round2.cpu.contacts,0);
  assert(!round2.p2.j&&!round2.p2.o);
  for(let i=0;i<950;i++){
    const r=await advance(35);
    if(r.round===2&&r.contacts.some(h=>h.attacker==="p2"&&h.target==="p1"&&h.hpAfter<h.hpBefore))break;
    const gap=r.p2.x-r.p1.x;
    if(i%10===0&&Math.abs(gap)>90){await move(gap>0?"d":"a");await advance(100);await move("");}
  }
  const hit=rows.find(r=>r.round===2&&r.contacts.some(h=>h.attacker==="p2"&&h.target==="p1"&&h.hpAfter<h.hpBefore));
  assert(hit,"round 2 first real CPU contact missing");
  assert(rows.every(r=>r.p2HumanInput===false&&r.cpu.controlledTape===false));
  assert.equal(p.url(),url.href);
  console.log(JSON.stringify({round1Assist:garra.tick,lateKon:kon?.tick??null,reset:reset.tick,closed:closed.length,round2FirstContact:hit.contacts,firstContactTick:hit.tick,firstDecision:rows.find(r=>r.round===2&&r.cpu.lastDecision)?.cpu.lastDecision?.tick}));
},{beforeSelection:async({p,menuRow,tap,until})=>{
 await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);
 for(let i=0;i<5;i++)await p.keyboard.press("s");await p.keyboard.press("a");
 assert.equal(await p.evaluate(()=>bvnStockTitleEvidence.settings.values.fightTime),30);
 for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("j");
 await until(s=>s.menu?.titleInput,"30s apply");await tap(390,300);await until(s=>s.menu?.menuInput,"menu");
}});
