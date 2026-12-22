import assert from "node:assert/strict";
export async function verifyRukiaJ3({p,until,down,up,approach}){
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({world:r.world,mode:r.p1Mode,frame:r.p1.frame,
    facing:r.p1.facing,hp:r.p2.hp,stamina:r.p1.energy,freeze:r.freeze,hit:r.contact,heavy:r.heavyFx,sounds:r.events.filter(x=>x.type==="swing").map(x=>x.soundId)})));
  const audio=()=>p.evaluate(()=>window.__rukiaHeavyVoices?.slice()??[]);
  for(const near of [false,true]){
    if(near)await approach();
    else {
      await down("a");await until(w=>w.g.r.held.left&&w.g.r.p1.facing===-1,"turn away");
      await up("a");await until(w=>w.g.r.p1.frame===1&&w.g.r.p1.facing===-1,"settle facing away",{step:4});
    }
    const since=(await rows()).at(-1).world, audioAtStart=(await audio()).length;
    await down("j");await until(w=>w.g.r.p1Mode==="j3"&&w.g.r.p1.frame>=204,"J2 hold must reach original third attack");
    await up("j");
    if(near&&process.env.BVN_RUKIA_J3_SHOT){
      await until(w=>w.g.r.freeze>0&&w.g.r.heavyFx?.source===651,"visible heavy impact");
      await p.screenshot({path:process.env.BVN_RUKIA_J3_SHOT});
    }
    await until(w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze,"Finisher and victim must recover");
    const history=(await rows()).filter(r=>r.world>since),last=history.filter(r=>r.hit?.chain==="j3");
    assert(history.some(r=>r.mode==="j3"&&r.frame===204&&r.facing===(near?1:-1)));assert(history.some(r=>r.mode==="j3"&&r.frame===239));
    assert.deepEqual(history.filter(r=>r.frame===211).flatMap(r=>r.sounds),[142,143]);
    const voices=(await audio()).slice(audioAtStart);
    assert(voices.includes(142)&&voices.includes(143),"Original stereo StartSound pair must reach the actual output");
    if(near){
      assert.equal(last.length,1);const hit=last[0];
      assert([211,212,213].includes(hit.frame));assert.equal(hit.hp,860);
      assert.equal(hit.freeze,24);assert.equal(hit.heavy?.source,651);assert(voices.includes(9),"Heavy audio missing");
      assert(hit.hit.hitRect.width>0&&hit.hit.hitRect.height>0);
      console.log(JSON.stringify({sourceFrame:hit.frame,damage:80,freeze:24,visibleFx:651,heavySound:9}));
    }else { assert.equal(last.length,0);assert(history.every(r=>!r.heavy&&r.hp===1000));assert(!voices.includes(9)); }
  }
}
