import assert from "node:assert/strict";
export function observeIchigoZeroJ(){
  const sounds=[],painted=new Set(),draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const r=Reflect.apply(draw,this,[im,...args]);
    const name={"102/291":"first","132/499":"second","116/605":"impact","52/160":"hurt"}[im.width+"/"+im.height];
    if(this.canvas.id==="duel"&&name&&args.length===8)painted.add(name+"/"+args[1]);
    return r;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const r=Reflect.apply(start,this,args),b=this.buffer;
    if(!this.loop&&this.context.state==="running"&&b?.numberOfChannels===1){
      const id={"44100/8064":73,"22050/7423":27}[b.sampleRate+"/"+b.length];if(id)sounds.push(id);
    }
    return r;
  };
  Object.defineProperty(window,"__ichigoZeroJ",{get:()=>({sounds:sounds.slice(),painted:[...painted]})});
}

export async function verifyIchigoZeroJ({p,waitFight}){
  const w=async(f,why)=>(await waitFight(f,why)).last;
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
  const idle=()=>w(r=>r.p1.frame===1&&r.p2.frame===1,"Both genuine stand poses");
  const gap=r=>r.p2.x-r.p1.x;
  async function prepareWest(){
    await p.keyboard.down("a");await p.keyboard.down("ArrowLeft");
    await w(r=>r.p1.x<=309,"Original west main floor start");
    await p.keyboard.up("a");await p.keyboard.up("ArrowLeft");await idle();
    await p.keyboard.down("d");await w(r=>r.p1.facing===1&&r.p1.right,"Face right");await p.keyboard.up("d");let r=await idle();
    if(gap(r)<43){
      await p.keyboard.down("ArrowRight");await w(r=>gap(r)>=50,"Restore source spacing");
      await p.keyboard.up("ArrowRight");r=await idle();
    }
    if(gap(r)>43){
      await p.keyboard.down("ArrowLeft");await w(r=>gap(r)<=43,"Opposing body spacing");
      await p.keyboard.up("ArrowLeft");r=await idle();
    }
    assert(r.p1.x>297&&r.p1.x<320&&gap(r)>25&&gap(r)<48&&r.p1.facing===1&&r.p2.facing===-1);
    return r;
  }
  const batch=async tick=>p.evaluate(t=>{
    const rows=bvnStockTrainingFightEvidence.rows;
    return {tick:rows.at(-1).tick,contacts:rows.filter(r=>r.tick>t).flatMap(r=>r.contacts.map(c=>({
      id:c.id,seat:c.attacker,frame:c.sourceFrame,before:c.hpBefore,after:c.hpAfter,lost:c.hpLost,raw:c.rawDamage,hitType:c.hitType,tick:r.tick,
      targetFrame:c.target==="p2"?r.p2.frame:r.p1.frame,state:c.target==="p2"?r.p2.actionState:r.p1.actionState})))};
  },tick);
  async function chain(count,initialHp){
    let cursor=(await read()).tick,hits=[];
    // J3 is now a native held continuation. Explicitly release at J2 and
    // re-press only after F160 clears grants to keep this J1/J2-only proof.
    for(let i=0;i<count/2;i++){
      await p.keyboard.down("j");
      await w(r=>r.p1.admitted===127,"Original J1 entry");
      await w(r=>r.p1.admitted===144,"Original J2 entry");
      await p.keyboard.up("j");
      await w(r=>r.p1.frame===161,"Original J2 tail");
      const next=await batch(cursor);cursor=next.tick;hits.push(...next.contacts);
    }
    assert.equal(hits.length,count);
    for(const [i,c] of hits.entries()){
      const damage=i%2?50:40,after=Math.max(0,initialHp-damage);
      assert.deepEqual([c.seat,c.id,c.frame,c.before,c.after,c.lost,c.raw,c.hitType,c.targetFrame,c.state],
        ["p1",i%2?"k2":"k1",i%2?148:131,initialHp,after,initialHp-after,damage,1,1033,21]);
      initialHp=after;
    }
    return hits;
  }
  await prepareWest();
  const first=await chain(24,1000);
  assert.deepEqual(first.slice(-2).map(c=>[c.id,c.before,c.after,c.lost]),[["k1",10,0,10],["k2",0,0,0]]);
  const after=await idle();assert.equal(after.p2.hp,0);
  // Same 30 Hz wall: two real button downs while the clock is paused.
  // Approach and release before the original 60-world restoration deadline.
  if(gap(after)>43){
    await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await w(r=>gap(r)<=43,"Close for two real attacks");
    await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
  }
  const paired=await read();assert.equal(paired.p2.hp,0);assert(gap(paired)>20&&gap(paired)<=46);
  await p.keyboard.down("j");await p.keyboard.down("Numpad1");
  await w(r=>r.contacts.length===2,"Same-wall original opposing J1 contacts");
  await p.keyboard.up("j");await p.keyboard.up("Numpad1");
  const both=(await batch(paired.tick)).contacts;
  assert.deepEqual(both.map(c=>[c.seat,c.frame,c.before,c.after,c.lost]),
    [["p1",131,0,0,0],["p2",132,1000,980,20]]);
  assert.equal(both[0].tick,both[1].tick);
  await w(r=>r.p1.hp===1000&&r.p2.hp===1000&&r.p1.frame===1&&r.p2.frame===1,"Normal recovery after two-sided zero-HP trade");
  // Reset only real movement, never HP. A single J1 offsets the cycle so
  // the second chain reaches 20 HP just before its F148 contact.
  const next=await prepareWest();
  await p.keyboard.down("j");await w(r=>r.p1.admitted===127,"First actual single J1");await p.keyboard.up("j");
  await w(r=>r.p2.hp===960,"Single J1 offset absent");await idle();
  if(gap(await read())>43){
    await p.keyboard.down("d");await w(r=>gap(r)<=43,"Reapproach after actual knockback");await p.keyboard.up("d");await idle();
  }
  assert.equal((await read()).p2.hp,960);
  const second=await chain(22,960);
  assert.deepEqual(second.slice(-1).map(c=>[c.id,c.before,c.after,c.lost,c.raw]),[["k2",20,0,20,50]]);
  const restored=await w(r=>r.p2.frame===1&&r.p2.hp===1000&&r.p1.frame===1,"Second slash zero-HP living restoration");
  const timing=await p.evaluate(()=>{
    const rr=bvnStockTrainingFightEvidence.rows;
    const end=rr.findLastIndex(r=>r.restore.patches.some(x=>x.seat==="p2"&&x.key==="hp"&&x.before===0&&x.after===1000));
    const hurt=rr.findLastIndex((r,i)=>i<end&&r.worldRan&&r.p2.actionState===21);
    return {elapsed:rr.slice(hurt+1,end+1).filter(r=>r.worldRan).length,ko:rr.some(r=>r.contacts.some(c=>c.kind==="ko"))};
  });
  assert.deepEqual(timing,{elapsed:60,ko:false});
  assert(restored.p2.hp===1000);
  const media=await p.evaluate(()=>__ichigoZeroJ);
  assert.equal(media.sounds.filter(id=>id===27).length,24+1+1+22);
  assert(media.painted.includes("first/97"));assert(media.painted.includes("second/167"));
  assert(media.painted.some(k=>k.startsWith("hurt/")));assert(media.painted.some(k=>k.startsWith("impact/")));
  console.log(JSON.stringify({ichigoZeroJ:true,first:last(first,2),sameWall:both.map(c=>[c.seat,c.before,c.after]),second:last(second,1),
    restoreTicks:timing.elapsed,hitSounds:media.sounds.filter(id=>id===27).length}));
}
const last=(rows,n)=>rows.slice(-n).map(c=>[c.id,c.before,c.after,c.lost,c.raw]);
