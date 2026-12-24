import assert from "node:assert/strict";
export function observeTrainingIchigoDirectionalJ(){
  const sounds=[],painted=new Set(),draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const r=Reflect.apply(draw,this,[im,...args]),name={"102/291":"first","116/605":"impact","52/160":"hurt","171/161":"throw","134/630":"catch","197/1773":"heavy"}[im.width+"/"+im.height];
    if(this.canvas.id==="duel"&&name&&args.length===8)painted.add(name+"/"+args[1]);return r;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
    const r=Reflect.apply(start,this,args),b=this.buffer;
    if(!this.loop&&this.context.state==="running"&&b?.numberOfChannels>0){
      const n={"44100/8064":73,"22050/7423":27,"22050/12750":84,"22050/8261":319,"22050/5344":25,"11025/8064":9,"22050/10944":1}[b.sampleRate+"/"+b.length];if(n)sounds.push(n);
    }
    return r;
  };
  Object.defineProperty(window,"__ichigoDirectionJ",{get:()=>({sounds:sounds.slice(),painted:[...painted]})});
}
export async function verifyTrainingIchigoDirectionalJ({p,cdp,waitFight,born,missingThrow=false}){
  const w=async(f,label)=>(await waitFight(f,label)).last;
  const media=()=>p.evaluate(()=>__ichigoDirectionJ);
  const idle=r=>r.p1.frame===1&&r.p2.frame===1&&!r.p1.j&&!r.p2.j;
  const trace=async tick=>(await p.evaluate(()=>bvnStockTrainingFightEvidence.rows)).filter(r=>r.tick>=tick);
  // The original walk already owes one 3px displacement before the input
  // poll; the far buffered catch must fail, admitting the ordinary J1.
  const before=await media();
  await p.keyboard.down("d");
  const walk=await w(r=>r.p1.x>born.p1.x+20&&r.p1.frame>=10&&r.p1.frame<=25,"Ichigo original walking");
  await p.keyboard.down("j");
  const far=await w(r=>r.p1.admitted===127&&r.p1.j&&r.p1.right,"Real far directional J fallback");
  assert.equal(far.p1.x,walk.p1.x+3);assert.equal(far.p1.trainingCatch,"failed");
  await p.keyboard.up("j");await p.keyboard.up("d");await w(idle,"Far J1 returns to idle");
  assert(!(await trace(far.tick)).some(r=>r.contacts.length));
  assert.deepEqual((await media()).sounds.slice(before.sounds.length),[73]);
  // Real two-touch direction+J in sword range outside the earlier throw.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await w(r=>r.p2.x-r.p1.x<=43,"Both approach outside catch");
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  await w(idle,"Both original stand poses");await p.clock.runFor(70);
  const ready=await w(idle,"Both real standing caches warmed");
  assert(ready.p2.x-ready.p1.x>25&&ready.p2.x-ready.p1.x<50);
  const point=async(code,id)=>{
    const b=await p.locator('#local-duel-controls [data-key="'+code+'"]').boundingBox();assert(b?.height>0);
    return {id,x:b.x+b.width/2,y:b.y+b.height/2};
  };
  const nearMedia=await media();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point("KeyD",18),await point("KeyJ",19)]});
  const near=await w(r=>r.p1.admitted===127&&r.p1.j&&r.p1.right,"Two native touches did not resolve directional J");
  assert.equal(near.p1.trainingCatch,"failed");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const hit=await w(r=>r.p2.hp===960,"Actual source directional J1 did not hit");
  const h=hit.contacts.find(c=>c.id==="k1");assert.deepEqual([h.sourceFrame,h.hpBefore,h.hpAfter,h.rawDamage],[131,1000,960,40]);
  // State21 rejects catch before body evaluation. Obtain that live original
  // hurt state, rather than fabricate its geometry or substitute a throw.
  await w(r=>r.p1.frame===1&&r.p2.actionState===21,"Target still in actual ordinary hurt");
  await p.keyboard.down("d");await p.keyboard.down("j");
  const hurt=await w(r=>r.p1.admitted===127&&r.p2.actionState===21,"Recovering target did not authorize failed-catch J");
  assert.equal(hurt.p1.trainingCatch,"failed");
  await p.keyboard.up("j");await p.keyboard.up("d");
  await w(r=>idle(r)&&r.p2.hp===1000,"Actual training recovery after directional actions");
  const nearTrace=(await trace(near.tick)).flatMap(r=>r.contacts).filter(c=>c.id==="k1"&&c.attacker==="p1");
  const expected=[73,27,73,...(nearTrace.length===2?[27]:[])];
  assert.deepEqual((await media()).sounds.slice(nearMedia.sounds.length),expected);
  const drawn=(await media()).painted;
  assert(drawn.includes("first/97")&&drawn.some(k=>k.startsWith("hurt/"))&&drawn.some(k=>k.startsWith("impact/")));
  // Actual near pre-push catch geometry from ongoing movement.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await w(r=>r.p2.x-r.p1.x<=27.5,"No true near approach before catch poll");
  const closeMedia=await media();
  await p.keyboard.down("j");
  if(missingThrow){
    const close=await w(r=>r.p1.trainingCatch==="eligible"&&r.p1.j&&r.p1.right,"Missing signed catch should remain withheld");
    assert.equal(close.p1.admitted,null);assert.equal(close.p2.hp,1000);
    await p.keyboard.up("ArrowLeft");await p.keyboard.down("ArrowRight");await p.clock.runFor(150);
    await w(r=>r.p1.trainingCatch==="eligible"&&r.p2.x-r.p1.x>40,"No substitute hit during same press");
    assert(!(await trace(close.tick)).some(r=>r.contacts.length||r.p1.admitted===127||r.p1.admitted===144));
    assert.deepEqual((await media()).sounds.slice(closeMedia.sounds.length),[]);
    await p.keyboard.up("j");await p.keyboard.up("d");await p.keyboard.up("ArrowRight");
    await w(r=>idle(r)&&r.p1.trainingCatch===null,"Release restores neutral control");
    console.log(JSON.stringify({missingThrow:true,heldWithheld:true,baseJ:true}));return;
  }
  const close=await w(r=>r.p1.admitted===405&&r.p1.trainingCatch==="spent","Near valid source catch failed");
  await p.keyboard.up("j");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  const hold=await w(r=>r.contacts.some(c=>c.id==="sh1"),"No real opening marker hit");
  assert.equal(hold.p2.frame,1033);assert.equal(hold.p2.hp,1000);
  const finish=await w(r=>r.contacts.some(c=>c.id==="sh12"),"No real finish marker hit");
  assert.equal(finish.p2.hp,950);
  const hits=(await trace(close.tick)).flatMap(r=>r.contacts).filter(c=>["sh1","sh12"].includes(c.id));
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.effect.symbolId]),[
    ["sh1",406,1000,1000,11,397],["sh12",411,1000,950,3,651]]);
  await w(r=>idle(r)&&r.p2.hp===1000,"Throw recovers and training restores");
  const actual=await media();assert.deepEqual(actual.sounds.slice(closeMedia.sounds.length).filter(i=>i!==1),[25,84,319,9]);
  assert(actual.painted.includes("throw/1")&&actual.painted.includes("throw/81")&&actual.painted.some(x=>x.startsWith("catch/"))&&actual.painted.some(x=>x.startsWith("heavy/")));
  // P2 original steady guard still admits the Type11 bypass; P1 real touch.
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  await w(r=>r.p2.x-r.p1.x<=27.5,"Second real near approach");
  await p.keyboard.up("ArrowLeft");await p.keyboard.down("ArrowDown");
  await w(r=>r.p2.frame===1018&&r.p2.guarding,"Original living guard");
  await p.keyboard.up("d");
  await p.clock.runFor(70);
  const guardBefore=await media();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point("KeyD",20),await point("KeyJ",21)]});
  const second=await w(r=>r.p1.admitted===405&&r.p1.trainingCatch==="spent","Guarded real two-touch throw");
  const bypass=await w(r=>r.contacts.some(c=>c.id==="sh1"),"Guard escape opener missing");
  assert.equal(bypass.contacts.find(c=>c.id==="sh1").bypassedGuard,true);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.keyboard.up("ArrowDown");
  await w(r=>r.contacts.some(c=>c.id==="sh12")&&r.p2.hp===950,"Guarded target receives independent second hit");
  await w(r=>idle(r)&&r.p2.hp===1000,"Real touch throw recovery");
  assert.deepEqual((await media()).sounds.slice(guardBefore.sounds.length).filter(i=>i!==1),[25,84,319,9]);
  console.log(JSON.stringify({ichigoThrow:true,touchGuardBypass:true,secondFrame:second.p1.frame,opening:[406,1000,1000],finish:[411,1000,950],sounds:actual.sounds.slice(closeMedia.sounds.length),painted:actual.painted,throwFrames:[close.p1.frame,hold.p2.frame,finish.p2.frame]}));
}
