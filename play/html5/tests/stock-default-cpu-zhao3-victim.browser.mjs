// Actual single-player homepage fight. Input controls only P1; no seeded AI, synthetic hits or actor injection.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
  await p.evaluate(()=>{
    // Observation only; all draw and playback calls still go to Chromium.
    window.z3Observed={audio:[],hurtDraws:0};
    const start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
    AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer)window.z3Observed.audio.push(this.buffer.length);
      return start.apply(this,args);};
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
      if(image.width===101&&image.height===649)window.z3Observed.hurtDraws++;
      return draw.call(this,image,...args);
    };
  });
  let after=-1,dir=null,done=false,latest;
  const contacts=[],effects=new Set(),poses=new Set(),floors=new Set(),starts=[];
  for(let n=0;n<1200&&!done;n++){
    const rows=await p.evaluate(after=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>after)
      .map(r=>({tick:r.tick,p1:r.p1,p2:r.p2,human:r.p2HumanInput,contacts:r.contacts.filter(h=>h.sourceAction==="naruto-zhao3"),
        hits:r.effects?.zhao3?.hits??[],floor:r.effects?.zhao3Floor?.effects??[]})),after);
    for(const r of rows){
      after=r.tick;latest=r;assert.equal(r.human,false);
      if(r.p2.frame===490||r.p2.frame===491){if(!starts.length||r.tick-starts.at(-1)>4)starts.push(r.tick);}
      for(const c of r.contacts)if(c.kind==="hit"&&!contacts.some(h=>h.tick===r.tick&&h.id===c.id)){
        assert.equal(c.hpAfter,r.p1.hp);assert.equal(c.hpBefore-c.hpAfter,c.id==="zh3"?30:60);
        assert(c.hitRect.width>0&&c.hitRect.height>0);
        contacts.push({id:c.id,tick:r.tick,from:c.sourceFrame,hp:c.hpAfter});}
      for(const f of r.hits)effects.add(f.symbol);
      for(const f of r.floor)floors.add(f.source);
      if(contacts.some(c=>c.id==="zh32"))poses.add(r.p1.frame);
      if(poses.has(790)&&poses.has(823)&&r.p1.frame===1&&r.p1.pose==="idle"){done=true;break;}
    }
    if(done)break;
    // Approach on foot to the CPU's authentic melee decision range. Once the attack
    // starts, stay with its forward motion until hit; do not manipulate the CPU.
    let wanted=null;
    if(latest&&latest.p1.actionState===0){
      const dx=latest.p2.x-latest.p1.x,limit=latest.p2.pose==="zhao3"?24:70;
      if(Math.abs(dx)>limit)wanted=dx>0?"d":"a";
    }
    if(wanted!==dir){if(dir)await p.keyboard.up(dir);if(wanted)await p.keyboard.down(wanted);dir=wanted;}
    await p.clock.runFor(80);
    assert.deepEqual(errors,[]);
  }
  if(dir)await p.keyboard.up(dir);
  const {audio,hurtDraws}=await p.evaluate(()=>window.z3Observed);
  console.log(JSON.stringify({contacts,effects:[...effects],floors:[...floors],poses:[...poses],starts:starts.length,hurtDraws,
    audio:[...new Set(audio)],last:latest&&[latest.p1.hp,latest.p1.x,latest.p2.x,latest.p2.frame]}));
  assert(done,"Did not witness a real finisher, sliding bounce and return to control");
  assert(contacts.some(c=>c.id==="zh32")&&effects.has(651));assert(hurtDraws>0);
  for(const f of [777,790,795,805,814,823])assert(poses.has(f),"Missing victim frame "+f);
  for(const f of [543,261])assert(floors.has(f),"Missing floor effect "+f);
  for(const s of [11635,26262,15296])assert(audio.includes(s),"Missing actual AudioBufferSourceNode "+s);
});
