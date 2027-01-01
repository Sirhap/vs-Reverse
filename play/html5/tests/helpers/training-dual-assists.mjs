import assert from "node:assert/strict";
export async function verifyDualAssists({p,cdp,waitFight}){
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  await p.evaluate(()=>{
    const draws={},audio=[],paint=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
    CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
      if(this.canvas.id==="duel"){
        const key=img.width+"x"+img.height;
        if(["187x1989","62x1513","108x802"].includes(key))draws[key]=(draws[key]??0)+1;
      }
      return paint.call(this,img,...args);
    };
    AudioBufferSourceNode.prototype.start=function(...args){
      if(!this.loop&&this.buffer)audio.push(this.buffer.length);
      return start.apply(this,args);
    };
    window.dualMedia={draws,audio};
  });
  await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r.p2.x-r.p1.x<=103.001,"P2 walks into Kon range");
  await p.keyboard.up("ArrowLeft");
  const ready=(await waitFight(r=>r.p2.frame===1&&r.p1.frame===1,"both standing")).last;
  assert.deepEqual([ready.p1.fzqi,ready.p2.fzqi],[100,100]);
  await p.keyboard.down("o");await p.keyboard.down("Numpad6");
  const start=(await waitFight(r=>r.tick>ready.tick&&r.worldRan,"same callback summon")).last;
  await p.keyboard.up("Numpad6");await p.keyboard.up("o");
  const summons=r=>["kon","garra"].flatMap(id=>r[id]?.events.filter(e=>e.type===id+"-summon")??[]);
  assert.deepEqual(summons(start).map(e=>[e.owner,e.fzqiBefore,e.fzqiAfter]),[["p1",100,0],["p2",100,0]]);
  await p.keyboard.down("o");await p.keyboard.down("Numpad6");
  await waitFight(r=>r.garra.child?.frame===7,"first detached hit and low FZ hold");
  await p.keyboard.up("o");await p.keyboard.up("Numpad6");
  await waitFight(r=>r.kon.frame===101&&!r.kon.visible&&r.garra.frame===84&&!r.garra.visible,"both retired");
  const trace=(await rows()).filter(r=>r.tick>=start.tick);
  assert.equal(trace.flatMap(summons).length,2);
  assert.deepEqual(trace.flatMap(r=>r.contacts.map(c=>[c.attacker,c.sourceFrame,c.hpAfter])),[["garra",7,950],["kon",63,990]]);
  assert(trace.some(r=>r.garra.child?.frame===7&&r.kon.visible));
  assert(trace.some(r=>!r.garra.visible&&r.kon.visible&&r.kon.buff?.attackRate===1.3));
  const restored=trace.flatMap(r=>r.restore.patches.filter(q=>q.key==="fzqi").map(q=>[q.seat,r.world-start.world,q.after]));
  assert.deepEqual(restored,[["p1",120,100],["p2",120,100]]);
  const media=await p.evaluate(()=>dualMedia);
  assert.equal(Object.keys(media.draws).length,3);
  for(const pcm of [17952,35210,8992,11520])assert(media.audio.includes(pcm),JSON.stringify(media));
  console.log(JSON.stringify({media,restored}));
  await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.hp===1000&&r.p2.hp===1000,"both recover");
  const touch=async key=>{
    const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:b.x+b.width/2,y:b.y+b.height/2}]});
  };
  const release=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await touch("Numpad6");
  const second=(await waitFight(r=>r.garra.frame===3,"P2 summon by touch")).last;
  await release();await touch("KeyO");
  await waitFight(r=>r.kon.visible,"P1 summon by touch");await release();
  await waitFight(r=>r.garra.frame>=39,"last cinematic releases");
  const overlap=(await rows()).filter(r=>r.tick>=second.tick);
  assert.equal(overlap.flatMap(summons).length,2);
  assert(overlap.some(r=>r.kon.mapHidden&&r.garra.mapHidden));
  const tail=overlap.filter(r=>r.kon.frame===30&&r.garra.mapHidden);
  assert(tail.length&&tail.every(r=>!r.worldRan));
  assert.equal(new Set(tail.map(r=>[r.world,r.p1.fzqi,r.p2.fzqi].join("/"))).size,1);
  await p.keyboard.down("u");
  await waitFight(r=>r.p1.frame===281&&r.groundUShots?.length,"U during both assists");
  await p.keyboard.up("u");
  const live=(await rows()).filter(r=>r.tick>=second.tick);
  assert(live.some(r=>r.groundUShots?.length&&r.kon.visible&&r.garra.child?.visible));
  console.log(JSON.stringify({dualFreeze:tail.length,projectileWithBoth:true}));
}
