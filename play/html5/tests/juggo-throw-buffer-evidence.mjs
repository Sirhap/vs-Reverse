import assert from "node:assert/strict";

export async function verifyJuggoThrowBuffer({p,wait,read,rows,ready,age}){
  assert([5,6].includes(age));
  await wait(ready,"buffer ready");
  if((await read()).f.p2.x-(await read()).f.p1.x>22.5){
    await p.keyboard.down("ArrowLeft");
    try{await wait(w=>w.f.p2.x-w.f.p1.x<=22.5,"real source body-edge approach",4);}
    finally{await p.keyboard.up("ArrowLeft");}
  }
  await wait(ready,"warm signed bodies");await p.clock.runFor(100);
  await p.evaluate(()=>{
    const mark={draws:[],audio:[]},draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
      const r=Reflect.apply(draw,this,[image,...a]),kind={"82/959":"throw","134/630":"capture","197/1773":"heavy"}[image.width+"/"+image.height];
      if(this.canvas.id==="duel"&&kind&&a.length===8)mark.draws.push(kind);
      return r;
    };
    AudioBufferSourceNode.prototype.start=function(...a){
      const r=Reflect.apply(start,this,a),b=this.buffer;
      if(b&&!this.loop)mark.audio.push([b.length,b.sampleRate,b.numberOfChannels,this.context.state]);
      return r;
    };
    Object.defineProperty(window,"__juggoBufferMedia",{get:()=>({draws:mark.draws.slice(),audio:mark.audio.slice()})});
  });
  const media=()=>p.evaluate(()=>__juggoBufferMedia);
  const pre=(await read()).f;
  assert(pre.p2.x>pre.p1.x&&pre.p2.x-pre.p1.x<=22.5&&pre.p2.facing===-1&&pre.p1.y===pre.p2.y);
  const neutral=r=>r.p2.active==="move"&&r.p2.frame===1&&r.p2.pose==="idle"&&r.p2.actionState===0&&r.p2.y===pre.p2.y&&!r.p2.juggoThrow&&!r.contacts.length;
  assert(neutral(pre)&&!pre.p2.j&&!pre.p2.k&&!pre.p2.left&&!pre.p2.right);
  // Original #505 has no wankai label. J+K mutually veto ordinary J and
  // jumping, while catch1's genuine justDownDelay sees the J edge.
  await p.keyboard.down("Numpad1");await p.keyboard.down("Numpad2");
  let edge;
  try{edge=(await wait(w=>w.f.worldRan&&w.f.world>pre.world&&w.f.p2.j&&w.f.p2.k,"physical neutral J+K edge",4)).f;}
  finally{await p.keyboard.up("Numpad1");await p.keyboard.up("Numpad2");}
  assert.equal(edge.world,pre.world+1);assert(neutral(edge)&&!edge.p2.left&&!edge.p2.right);
  const beforeDir=(await wait(w=>w.f.worldRan&&w.f.world===edge.world+age-1,"adjacent original 0.1s boundary",4)).f;
  assert.equal(beforeDir.tick,edge.tick+age-1);
  const delay=(await rows(edge.tick)).filter(r=>r.tick>edge.tick&&r.tick<=beforeDir.tick);
  assert.equal(delay.length,age-1);
  assert(delay.every((r,i)=>r.worldRan&&r.world===edge.world+i+1&&neutral(r)&&!r.p2.j&&!r.p2.k&&!r.p2.left&&!r.p2.right));
  await p.keyboard.down("ArrowLeft");
  let direction;
  try{direction=(await wait(w=>w.f.worldRan&&w.f.world>beforeDir.world&&w.f.p2.left,"direction only on exact W+"+age,4)).f;}
  finally{await p.keyboard.up("ArrowLeft");}
  assert.deepEqual([direction.world,direction.tick],[edge.world+age,edge.tick+age]);
  assert(!direction.p2.j&&!direction.p2.k&&!direction.p2.right);
  if(age===5){
    assert(direction.p2.active==="juggo-throw"&&[495,496].includes(direction.p2.frame)&&direction.p2.juggoThrow?.kind===1,
      "one remaining buffered J did not start authenticated source throw");
    const cap=(await wait(w=>w.f.contacts.some(h=>h.id==="sh1"&&h.attacker==="p2"&&h.target==="p1"),"actual Type11 buffered capture",4)).f;
    const h=cap.contacts.find(h=>h.id==="sh1");
    assert.deepEqual([h.sourceFrame,h.hitType,h.hpBefore,h.hpAfter],[496,11,1000,1000]);
    assert(h.hitRect?.width>0&&h.hitRect?.height>0);assert(h.hurtVelocity.x===0&&h.hurtVelocity.y===0);
    assert(cap.p1.frame===777&&cap.p1.juggoThrowHold!=null);
    await wait(w=>w.f.world>=cap.world+20&&ready(w),"original release and actual recovery",4);
    const trace=await rows(edge.tick),hits=trace.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
    assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hitType,h.hpAfter]),[["sh1",496,11,1000],["sh12",501,3,950]]);
    assert(trace.some(r=>r.juggoChainFx?.effects?.some(e=>e.source===397)));
    assert(trace.some(r=>r.restore?.patches?.some(q=>q.seat==="p1"&&q.key==="hp"&&q.after===1000)));
    const art=await media();assert(art.draws.includes("throw")&&art.draws.includes("capture"));
    for(const key of ["5344/22050/1","5787/11025/1","4130/11025/1","8064/11025/1"])
      assert.deepEqual(art.audio.filter(a=>a.slice(0,3).join("/")===key).map(a=>a[3]),["running"],"actual source cue "+key);
    console.log(JSON.stringify({bufferAge:age,edgeWorld:edge.world,directionWorld:direction.world,entered:direction.p2.frame,
      hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),draws:[...new Set(art.draws)],audio:art.audio,physicalDirectionOnly:true,recovered:true}));
  }else{
    assert(direction.p2.active==="move"&&!direction.p2.juggoThrow&&!direction.contacts.length,
      "expired J incorrectly started a capture");
    await wait(w=>w.f.world>=direction.world+35&&ready(w),"expired edge stays ordinary after actual neutral",4);
    const trace=await rows(edge.tick),art=await media();
    assert(trace.every(r=>!r.contacts.length&&!r.p1.juggoThrowHold&&!r.p2.juggoThrow&&r.p2.active==="move"&&r.p1.hp===1000&&r.p2.hp===1000));
    assert(!art.draws.includes("throw")&&!art.draws.includes("capture"));
    assert(!art.audio.some(a=>["5344/22050/1","5787/11025/1","4130/11025/1","8064/11025/1"].includes(a.slice(0,3).join("/"))));
    console.log(JSON.stringify({bufferAge:age,edgeWorld:edge.world,directionWorld:direction.world,entered:null,
      physicalDirectionOnly:true,contacts:0,draws:art.draws,audio:art.audio,recovered:true}));
  }
}
