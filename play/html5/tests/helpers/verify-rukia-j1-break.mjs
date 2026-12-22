import assert from "node:assert/strict";
export function recordBreakVoices(){
  const ids={"44100/1/8064":72,"22050/1/13824":14,"11025/1/9216":6,"22050/1/16128":3},heard=[],start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,k=b&&!this.loop&&ids[[b.sampleRate,b.numberOfChannels,b.length].join("/")];
    if(k&&this.context.state==="running")heard.push(k);return Reflect.apply(start,this,args);};
  Object.defineProperty(window,"__breakVoices",{get:()=>heard.slice()});
}
export async function verifyRukiaJ1Break({p,down,up,until,approach}){
  const latest=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.at(-1));
  const seenSince=stamp=>p.evaluate(stamp=>window.bvnStockTrainingFightEvidence.rows.find(r=>r.world>stamp&&r.j1GuardContact),stamp);
  const audio=()=>p.evaluate(()=>window.__breakVoices);
  await approach();await p.keyboard.down("ArrowDown");await until(w=>w.g.r.p2.frame===1018&&w.g.r.p2.defenseActive,"P2 planted fresh original guard");
  const exact=process.env.BVN_RUKIA_J1_BREAK_EXACT==="1";let prior=null;
  for(let i=1;i<=(exact?19:17);i++){
    await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.frame===1,"fresh original jab "+i,{step:12});
    if(exact&&(i===17||i===18)){
      // After an impact: 2 held walls, then 24 no-regen animation callbacks.
      // Eight genuine +.8 callbacks before #17 and two before #18 give 6 *exactly*.
      const at=prior.world+(i===17?62:50);await until(w=>w.g.r.world===at,"natural recovery before jab "+i,{step:4,n:500});
    }
    const stamp=(await latest()).world,idx=(await audio()).length;
    await down("j");await until(w=>w.g.r.p1Mode==="j1","request fresh single J "+i,{step:5});await up("j");
    await until(w=>w.g.r.p1.frame>=152,"past first active J frame",{step:5,n:300});
    const row=await seenSince(stamp);
    assert(row,"J1 "+i+" did not receive an actual guard interaction");
    const hit=row.j1GuardContact;prior=row;
    if(i<=(exact?18:16)){
      assert.equal(hit.kind,"block");assert.equal(hit.energyAfter,hit.energyBefore-6);assert.equal(hit.hpBefore-hit.hpAfter,1.5);
      if(i<=16)assert.equal(hit.energyBefore,100-(i-1)*6);
      else console.log(JSON.stringify({tuningJ:i,energy:hit.energyBefore,world:row.world}));
      if(i===18){assert.equal(hit.energyBefore,6);assert.equal(hit.energyAfter,0);}
      continue;
    }
    assert.equal(hit.kind,"break");assert.equal(hit.energyBefore,exact?0:4);assert.equal(hit.energyAfter,0);
    assert.equal(hit.hpBefore-hit.hpAfter,4.5);assert.equal(row.freeze,30);assert.equal(row.p2.frame,1033);
    assert.equal(row.fx.source,571);assert.equal(row.j1GuardBreakFx.source,679);
    assert.deepEqual(row.fx.center,row.j1GuardBreakFx.center);assert.equal(row.fx.facing,1);assert.equal(row.j1GuardBreakFx.facing,-1);
    await p.keyboard.up("ArrowDown");
    const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
    await until(w=>idle(w)&&w.g.r.p2.hp===1000,"recover from genuine break",{step:22});
    assert.deepEqual((await audio()).slice(idx),[14,6,72]);
    const late=await p.evaluate(w=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=w).map(r=>[r.p2.frame,r.j1BreakShakeX,r.p2.energy]),row.world);
    assert(late.some(r=>r[0]===1040));assert.deepEqual([...new Set(late.map(r=>r[1]).filter(Boolean))].slice(0,10),[6,-5,5,-4,4,-3,3,-2,2,-1]);
    console.log(JSON.stringify({naturalBlocks:i-1,lastCost:hit.energyBefore,hpLost:4.5,freeze:30,guardFx:571,breakFx:679,pcm:[14,6,72],recovered:true}));
  }
}
