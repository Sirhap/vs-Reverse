// Actual Mode22 input only. Use ordinary enemy jabs to reach low HP, then guard
// jabs (not 招3) while walking within its source range. No seed or state editing.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./default-cpu-fight.mjs";
export async function verifyDefaultZhao3Ko({mid=false,pressBreakfall=false}={}){
const wanted=mid?"zh3":"zh32";
let passed=false;
for(let bout=1;bout<=(mid?6:4)&&!passed;bout++)await withDefaultCpuFight(async({p,errors,boardAt})=>{
  await p.evaluate(()=>{
    const start=AudioBufferSourceNode.prototype.start;window.z3KoAudio=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer)window.z3KoAudio.push([window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??0,this.buffer.sampleRate,this.buffer.length]);
      return start.apply(this,args);
    };
  });
  let after=-1,latest,move=null,s=false,hit=null,minimum=1000,selectedAgain=false,hurtCallbacks=0,branchCallback=0;
  let pressed=false,heldDeadDown=false;
  const phases=new Set(),cards=new Set(),frames=new Set(),rounds=new Set(),fx=new Set(),cues=new Set(),skills=[];
  for(let n=0;n<(mid?3500:4400);n++){
    const rows=await p.evaluate(after=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>after).map(r=>({
      t:r.tick,anim:r.animation,r:r.round,a:r.p1,b:r.p2,ko:r.zhao3Ko,human:r.p2HumanInput,c:r.contacts.filter(h=>h.sourceAction==="naruto-zhao3"),
      wins:[r.result?.p1Wins,r.result?.p2Wins],parked:!!r.result?.parked,ending:r.result?.card?.kind})),after);
    for(const r of rows){
      latest=r;after=r.t;minimum=Math.min(minimum,r.a.hp);assert.equal(r.human,false);
      if(r.c.length)skills.push([r.t,r.c[0].id,r.c[0].kind,r.a.hp]);
      if(!hit&&r.c.some(c=>c.kind==="ko"&&c.id===wanted)){hit=r;console.log(wanted+"-hit",JSON.stringify([r.t,r.r,r.a.hp,r.b.frame,r.c[0].hpBefore]));}
      if(hit){if(r.ko){
        if(pressBreakfall&&r.a.hp===0){assert.equal(r.a.alive,false);
          assert(!(r.a.frame>=823&&r.a.frame<=852),"dead actor entered a living recovery");
          if(r.a.l===true&&r.ko.phase==="dead"&&r.a.frame===814)heldDeadDown=true;
        }
        if(mid&&r.anim&&r.ko.uiPhase==="complete"&&!branchCallback){
          if(r.ko.phase==="hurt")hurtCallbacks++;
          else if(["fly","direct-down"].includes(r.ko.phase))branchCallback=hurtCallbacks+1;
        }
        phases.add(r.ko.phase);cards.add(r.ko.uiPhase);frames.add(r.a.frame);for(const f of r.ko.zhaoFx?.effects??[])fx.add(f.source);for(const c of r.ko.zhaoFx?.cues??[])cues.add(c);}rounds.add(r.r);}
    }
    if(hit&&pressBreakfall&&!pressed){await p.keyboard.down("l");pressed=true;}
    if(hit&&latest.r>hit.r&&latest.a.hp===1000)break;
    // The source increments gameTime.round to 3 while the F26 wipe still
    // covers the old zero-HP actors. That is a selector handoff, not round 3.
    if(hit&&latest.wins[1]===2&&latest.parked&&phases.has("dead")){
      const returned=await boardAt("fighter");
      assert.deepEqual(returned.board.seats.map(a=>[a.id,a.frame]),[[null,null],[null,null]]);
      selectedAgain=true;break;
    }
    if(latest&&latest.r===2&&!hit&&latest.a.hp===0)break;
    let down=false,key=null;
    if(latest&&!hit){
      const {a,b}=latest,dx=b.x-a.x;
      down=(a.hp<=(mid?30:90)&&b.frame>=128&&b.frame<=135)||(mid&&a.hp>30&&a.hp<=90&&b.pose==="zhao3");
      const spacing=mid?(a.hp<=30?45:30):(a.hp<=90?42:30);
      if(!down&&Math.abs(dx)>spacing)key=dx>0?"d":"a";
      // During a jab's recovery, a short backstep lets Naruto re-enter the
      // skill's 93-unit range before the 36-unit jab. P1 must face him again.
      if(mid&&a.hp<=30&&b.frame>=135&&b.frame<=138&&Math.abs(dx)<68){down=false;key=dx>0?"a":"d";}
    }
    if(key!==move){if(move)await p.keyboard.up(move);if(key)await p.keyboard.down(key);move=key;}
    if(down!==s){if(down)await p.keyboard.down("s");else await p.keyboard.up("s");s=down;}
    await p.clock.runFor(hit?120:mid&&latest?.a.hp<=90?33:55);assert.deepEqual(errors,[]);
  }
  if(pressed)await p.keyboard.up("l");
  if(hit&&pressBreakfall)assert(heldDeadDown,"physical L held on dead F814, with no recovery");
  if(move)await p.keyboard.up(move);if(s)await p.keyboard.up("s");
  if(!hit){console.log("No qualifying KO",JSON.stringify({bout,minimum,last:latest&&[latest.t,latest.r,latest.a.hp,latest.a.x,latest.b.x],skills:skills.slice(-11)}));return;}
  assert(hit.a.hp===0&&hit.a.alive===false&&hit.c[0].id===wanted&&hit.c[0].hpBefore>0);
  if(mid)assert.equal(branchCallback,19,"source postdecrement hurt hold");
  for(const phase of (mid?["hurt","down","dead"]:["beaten","fly","fly-land","bounce","down","dead"]))assert(phases.has(phase),phase);
  assert(phases.has("direct-down")||phases.has("fly"));
  for(const frame of (mid?[777,778,783,784,805,814]:[777,790,795,805,814]))assert(frames.has(frame),frame);
  assert(cards.has("delay")&&cards.has("card")&&cards.has("complete"));
  if(!(latest.r>hit.r&&latest.a.hp===1000)&&!selectedAgain){
    const e=await p.evaluate(()=>{const s=window.bvnCharacterSelectEvidence,b=window.bvnLocalDuelEvidence,r=b?.rows.at(-1);
      return {board:s&&[s.mode,s.stage,s.phase],last:r&&[r.tick,r.stage,r.round,r.result?.phase,r.result?.p1Wins,r.result?.p2Wins,r.result?.parked,r.result?.transitionFrame],
        notice:document.querySelector("#status")?.textContent};});
    assert.fail("No observed round/selector handoff: "+JSON.stringify({stage:wanted,bout,observed:hit.r,latest:latest.r,wins:latest.wins,e}));}
  for(const id of [mid?519:651,217,...(phases.has("fly")?[543]:[]),261])assert(fx.has(id),"missing original art "+id);
  for(const id of [mid?27:9,2218,...(phases.has("fly")?[16]:[]),22])assert(cues.has(id),"missing presentation cue "+id);
  const live=await p.evaluate(t=>window.z3KoAudio.filter(a=>a[0]>=t-2),hit.t);
  for(const samples of [...(mid?[]:[8064]),57152,...(phases.has("fly")?[26262]:[]),15296])assert(live.some(a=>a[2]===samples),"missing real playback "+samples);
  if(cues.has(4)){
    const deathVoice=live.find(a=>a[2]===70905),startKo=live.find(a=>a[2]===57152);
    assert(deathVoice&&startKo);if(mid)assert(deathVoice[0]>startKo[0],"mid death voice must follow KO impact");
  }
  console.log(JSON.stringify({bout,tick:hit.t,before:hit.c[0].hpBefore,rounds:[...rounds],cards:[...cards],phases:[...phases],fx:[...fx],cues:[...cues],selectedAgain,branchCallback,heldDeadDown,winner:hit.b.id}));passed=true;
});
assert(passed,"No naturally selected target KO in the sampled actual fights");
}
