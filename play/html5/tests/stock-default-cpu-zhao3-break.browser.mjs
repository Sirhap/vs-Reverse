// Actual Mode22 title → character selection → Xianshi. Walk and time P1's S
// against Naruto's real jabs to spend stamina. No AI, HP, energy or RNG overrides.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
// A low-stamina interval does not guarantee the 2% CPU draw. Retry a fresh
// natural match only when it never chose the skill; asserted regressions fail immediately.
let witnessed=false;
for(let bout=1;bout<=4&&!witnessed;bout++)await withDefaultCpuFight(async({p,errors})=>{
  await p.evaluate(()=>{
    const start=AudioBufferSourceNode.prototype.start;
    window.z3BreakAudio=[];
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer)window.z3BreakAudio.push([window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??0,
        this.buffer.sampleRate,this.buffer.length]);
      return start.apply(this,args);
    };
  });
  let after=-1,latest,move=null,hold=false,found=null,minEnergy=100;
  const post=[];
  for(let n=0;n<3440;n++){
    const rows=await p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t)
      .map(r=>({tick:r.tick,p1:r.p1,p2:r.p2,human:r.p2HumanInput,
        broken:r.contacts.find(c=>c.sourceAction==="naruto-zhao3"&&c.kind==="break"),fx:r.effects?.zhao3?.hits??[]})),after);
    for(const r of rows){
      after=r.tick;latest=r;assert.equal(r.human,false);minEnergy=Math.min(minEnergy,r.p1.energy);
      if(!found&&r.broken)found=r;
      if(found&&r.tick>=found.tick)post.push(r);
    }
    if(found&&after-found.tick>=38)break;
    // A held S makes the CPU's normal J roll 1/10. Release it on recovery,
    // letting the real CPU resume pressure against the ordinary standing player.
    let key=null,down=false;
    if(latest&&!found){
      const dx=latest.p2.x-latest.p1.x,f=latest.p2.frame;
      down=(f>=128&&f<=135)||(latest.p2.pose==="zhao3"&&f<=505);
      if(!down&&Math.abs(dx)>30)key=dx>0?"d":"a";
    }
    if(move!==key){if(move)await p.keyboard.up(move);if(key)await p.keyboard.down(key);move=key;}
    if(hold!==down){if(down)await p.keyboard.down("s");else await p.keyboard.up("s");hold=down;}
    await p.clock.runFor(40);assert.deepEqual(errors,[]);
  }
  if(move)await p.keyboard.up(move);if(hold)await p.keyboard.up("s");
  if(!found){console.info("No low-stamina skill in natural bout "+bout+" (min "+minEnergy+")");return;}
  witnessed=true;
  const {broken:c,p1}=found,mid=c.id==="zh3",symbols=found.fx.map(v=>v.symbol);
  assert(c.energyBefore<c.energyCost&&c.hpAfter>0);
  assert.deepEqual([p1.hp,c.hpBefore-p1.hp,p1.energy,p1.frame,p1.actionState,c.hitGap],[c.hpAfter,mid?4.5:9,0,777,21,mid?4:10]);
  assert.deepEqual(symbols.slice(-2),[mid?603:554,679]);
  const audio=await p.evaluate(t=>window.z3BreakAudio.filter(a=>a[0]>=t-2&&a[0]<=t+1).map(a=>a.slice(1)),found.tick);
  assert.deepEqual(audio.slice(-2),[[22050,mid?13750:14842],[11025,9216]],"guard sound must precede break sound");
  const thaw=post.find(r=>r.p1.frame!==777);
  assert(thaw&&thaw.tick-found.tick>=30&&thaw.tick-found.tick<=33,"normal 500ms break with 30Hz animation resumption");
  console.log(JSON.stringify({bout,tick:found.tick,source:c.sourceFrame,hp:[c.hpBefore,c.hpAfter],energy:[c.energyBefore,p1.energy],
    frames:[p1.frame,thaw.p1.frame],nextAnimationAfter:thaw.tick-found.tick,symbols:symbols.slice(-2),audio}));
});
assert(witnessed,"The unseeded CPU never chose a 招3 into a low-energy guard in four bouts");
