// Actual Mode22 input only. Use ordinary enemy jabs to reach low HP, then guard
// jabs (not 招3) while walking within its source range. No seed or state editing.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
let passed=false;
for(let bout=1;bout<=4&&!passed;bout++)await withDefaultCpuFight(async({p,errors})=>{
  await p.evaluate(()=>{
    const start=AudioBufferSourceNode.prototype.start;window.z3KoAudio=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer)window.z3KoAudio.push([window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??0,this.buffer.sampleRate,this.buffer.length]);
      return start.apply(this,args);
    };
  });
  let after=-1,latest,move=null,s=false,hit=null,minimum=1000,selectedAgain=false;
  const phases=new Set(),cards=new Set(),frames=new Set(),rounds=new Set(),fx=new Set(),cues=new Set(),skills=[];
  for(let n=0;n<4400;n++){
    const rows=await p.evaluate(after=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>after).map(r=>({
      t:r.tick,r:r.round,a:r.p1,b:r.p2,ko:r.zhao3Ko,human:r.p2HumanInput,c:r.contacts.filter(h=>h.sourceAction==="naruto-zhao3"),
      wins:[r.result?.p1Wins,r.result?.p2Wins],parked:!!r.result?.parked,ending:r.result?.card?.kind})),after);
    for(const r of rows){
      latest=r;after=r.t;minimum=Math.min(minimum,r.a.hp);assert.equal(r.human,false);
      if(r.c.length)skills.push([r.t,r.c[0].id,r.c[0].kind,r.a.hp]);
      if(!hit&&r.c.some(c=>c.kind==="ko")){hit=r;console.log("terminal-hit",JSON.stringify([r.t,r.r,r.a.hp,r.b.frame,r.c[0].hpBefore]));}
      if(hit){if(r.ko){phases.add(r.ko.phase);cards.add(r.ko.uiPhase);frames.add(r.a.frame);for(const f of r.ko.zhaoFx?.effects??[])fx.add(f.source);for(const c of r.ko.zhaoFx?.cues??[])cues.add(c);}rounds.add(r.r);}
    }
    if(hit&&latest.r>hit.r)break;
    if(hit&&latest.wins[1]===2&&latest.parked){
      selectedAgain=await p.evaluate(()=>window.bvnCharacterSelectEvidence?.mode===22&&
        ["enter","fighter"].some(v=>[window.bvnCharacterSelectEvidence.phase,window.bvnCharacterSelectEvidence.stage].includes(v)));
      if(selectedAgain)break;
    }
    if(latest&&latest.r===2&&!hit&&latest.a.hp===0)break;
    let down=false,key=null;
    if(latest&&!hit){
      const {a,b}=latest,dx=b.x-a.x;
      down=a.hp<=90&&b.frame>=128&&b.frame<=135;
      if(!down&&Math.abs(dx)>(a.hp<=90?42:30))key=dx>0?"d":"a";
    }
    if(key!==move){if(move)await p.keyboard.up(move);if(key)await p.keyboard.down(key);move=key;}
    if(down!==s){if(down)await p.keyboard.down("s");else await p.keyboard.up("s");s=down;}
    await p.clock.runFor(hit?120:55);assert.deepEqual(errors,[]);
  }
  if(move)await p.keyboard.up(move);if(s)await p.keyboard.up("s");
  if(!hit){console.log("No actual terminal KO",JSON.stringify({bout,minimum,last:latest&&[latest.t,latest.r,latest.a.hp,latest.a.x,latest.b.x],skills:skills.slice(-11)}));return;}
  assert(hit.a.hp===0&&hit.a.alive===false&&hit.c[0].id==="zh32"&&hit.c[0].hpBefore>0);
  for(const phase of ["beaten","fly","fly-land","bounce","down","dead"])assert(phases.has(phase),phase);
  for(const frame of [777,790,795,805,814])assert(frames.has(frame),frame);
  assert(cards.has("delay")&&cards.has("card")&&cards.has("complete"));
  assert((latest.r>hit.r&&latest.a.hp===1000)||selectedAgain,"Expected the next round or final return to Mode22 selector");
  for(const id of [651,217,543,261])assert(fx.has(id),"missing original art "+id);
  for(const id of [9,2218,16,22])assert(cues.has(id),"missing presentation cue "+id);
  const live=await p.evaluate(t=>window.z3KoAudio.filter(a=>a[0]>=t-2),hit.t);
  for(const samples of [8064,57152,26262,15296])assert(live.some(a=>a[2]===samples),"missing real playback "+samples);
  if(cues.has(4))assert(live.some(a=>a[2]===70905));
  console.log(JSON.stringify({bout,tick:hit.t,before:hit.c[0].hpBefore,rounds:[...rounds],cards:[...cards],phases:[...phases],fx:[...fx],cues:[...cues],selectedAgain,winner:hit.b.id}));passed=true;
});
assert(passed,"No naturally selected terminal KO in the sampled actual fights");
