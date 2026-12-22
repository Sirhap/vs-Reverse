import assert from "node:assert/strict";

// The browser must actually start the six original PCM buffers, not just emit cue IDs.
export function recordNeutralUVoices(){
  const voices=[],start=AudioBufferSourceNode.prototype.start;
  const ids={"44100/2/25344":77,"22050/1/11291":82,"22050/1/10944":1,
    "11025/1/9216":6,"22050/1/26262":16,"22050/1/15296":22};
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer,id=b&&!this.loop&&ids[[b.sampleRate,b.numberOfChannels,b.length].join("/")];
    if(id&&this.context.state==="running")voices.push(id);
    return Reflect.apply(start,this,args);
  };
  Object.defineProperty(window,"__neutralUVoices",{get:()=>voices.slice()});
}
export async function verifyRukiaGroundU({p,until,down,up}){
  const rows=()=>p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.map(r=>({world:r.world,f:r.p1.frame,
    facing:r.p1.facing,mode:r.p1Mode,hp:r.p2.hp,target:r.p2.frame,freeze:r.freeze,events:r.events,
    groundHit:r.groundUContact,impact:r.groundImpactFx?.source,floors:r.groundFloorFx?.map(x=>x.source)??[]})));
  const audio=()=>p.evaluate(()=>window.__neutralUVoices);
  for(const near of [false,true]){
    const dir=near?"d":"a";await down(dir);
    await until(w=>{const a=w.g.r;return near?a.held.right&&a.p2.x-a.p1.x<=185:a.held.left&&a.p2.x-a.p1.x>=305;},"move before neutral U");
    await up(dir);await until(w=>w.g.r.p1.frame===1&&w.g.r.p1.facing===(near?1:-1),"settled facing for neutral U",{step:4});
    const start=(await rows()).at(-1).world,cueStart=(await audio()).length;
    await down("u");await until(w=>w.g.r.p1Mode==="ground-u"&&w.g.r.p1.frame>=337,"physical U not admitted");await up("u");
    if(near){
      await until(w=>w.g.r.p2.frame===1033&&w.g.r.freeze>0,"actual hit response");
      if(process.env.BVN_RUKIA_GROUND_U_SHOT)await p.screenshot({path:process.env.BVN_RUKIA_GROUND_U_SHOT});
    }
    await until(w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze,"U did not return control");
    const run=(await rows()).filter(r=>r.world>start),contacts=run.filter(r=>r.groundHit),voices=(await audio()).slice(cueStart);
    const swings=run.flatMap(r=>r.events).filter(e=>e.type==="swing");
    assert.deepEqual(swings.map(e=>[e.frame,e.soundId]),[[339,77],[341,82]]);
    // If entry and source animation share a world callback, F337's request is
    // emitted before animation advances the painted pose to F338 that same callback.
    const entry=run.find(r=>r.events.some(e=>e.type==="ground-u-request"&&e.frame===337));
    assert(entry&&[337,338].includes(entry.f)&&entry.facing===(near?1:-1));
    assert(run.some(r=>r.f===367));
    assert(run.flatMap(r=>r.events).some(e=>e.type==="ground-u-shine"&&e.color===0x2ab3fb));
    if(near){
      assert.equal(contacts.length,1);const hit=contacts[0];assert(hit.f>=341&&hit.f<=345);
      assert.equal(hit.hp,900);assert.equal(hit.freeze,24);assert.equal(hit.impact,679);
      assert.deepEqual([...new Set(run.flatMap(r=>r.floors))],[543,261]);
      for(const frame of [1033,1046,1051,1061,1070,1079])assert(run.some(r=>r.target===frame),"missing victim frame "+frame);
      assert.deepEqual(voices,[77,82,1,6,16,22]);
      console.log(JSON.stringify({neutralU:true,afterWalking:true,contactFrame:hit.f,damage:100,
        victimRecovered:true,contactFx:679,floorFx:[543,261],audio:voices}));
    }else{
      assert.equal(contacts.length,0);assert(run.every(r=>r.hp===1000&&!r.impact&&r.floors.length===0));
      assert.deepEqual(voices,[77,82]);
    }
  }
}
