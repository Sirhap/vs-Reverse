import assert from "node:assert/strict";
export async function verifyIchigoZeroThrowsTraining({p,cdp,wait,read}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000,
 rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.zeroThrowInk=0;m.zeroCatchInk=0;m.zeroThrowHeavyInk=0;m.zeroThrowType6Ink=0;m.zeroThrowStarts=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.zeroThrowStarts.push([this.buffer.length,this.context.currentTime]);return start.apply(this,a);};const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===92&&i.height===361)m.zeroThrowInk++;if(this.canvas.id==="duel"&&i.width===134&&i.height===630)m.zeroCatchInk++;if(this.canvas.id==="duel"&&i.width===197&&i.height===1773&&this.globalCompositeOperation==="lighter")m.zeroThrowHeavyInk++;if(this.canvas.id==="duel"&&i.width===283&&i.height===2547)m.zeroThrowType6Ink++;return old.call(this,i,...a);};return m.formats.length;});
 async function close(){await wait(idle,"both recovered");let a=(await read()).f;
  if(a.p1.y!==570){const k=a.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.y===570,"actual roof descent");await p.keyboard.up(k);await wait(idle,"same floor");a=(await read()).f;}
  const dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<26,"actual catch-range movement");return dir;
 }
 for(const kind of [1,2]){
  const dir=await close(),key=kind===1?"Numpad1":"Numpad4",start=(await read()).f.tick;
  if(kind===2){const d=await p.locator('#local-duel-controls [data-key="'+dir+'"]').boundingBox(),k=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(d&&k);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:d.x+d.width/2,y:d.y+d.height/2},{id:8,x:k.x+k.width/2,y:k.y+k.height/2}]});}
  else await p.keyboard.down(key);
  await wait(w=>w.f.p2.active==="zero-throw"&&w.f.p2.zeroThrow.kind===kind,"native catch "+kind);
  if(kind===2)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up(key);await p.keyboard.up(dir);
  await wait(w=>w.hitRows.some(r=>r.tick>=start&&r.contacts.some(h=>h.id===(kind===1?"sh12":"sh22")&&h.hpAfter===(kind===1?950:850))),"native finish "+kind);
  await wait(idle,"original throw recovered");
  const rows=await rowsSince(start),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),expected=kind===1?["sh1","sh12"]:["sh2","sh22"];
  assert.deepEqual(hits.map(h=>h.id),expected);assert.equal(hits[0].hpAfter,1000);const a=rows.findIndex(r=>r.contacts.some(h=>h.id===expected[0])),b=rows.findIndex(r=>r.contacts.some(h=>h.id===expected[1]));assert(rows.slice(a,b).every(r=>r.p1.frame===777));
  assert.equal(rows.slice(a+1).findIndex(r=>r.worldRan),23);assert.equal(rows.slice(b+1).findIndex(r=>r.worldRan),23);
  if(kind===1){assert(rows.some(r=>r.p2.frame===350&&Math.abs(r.p2.zeroThrow.raw)===7));assert(!rows.some(r=>r.p1.actionState===22));}else assert(rows.some(r=>r.p1.actionState===22));
  console.log(JSON.stringify({zeroThrow:kind,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hurtVelocity]),hold:rows[b-1].p1.frame}));
 }
 const a=(await read()).f,away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>135,"real far reverse");await p.keyboard.up(away);await wait(idle,"far stand");
 for(const key of ["Numpad1","Numpad4"]){const tick=(await read()).f.tick;await p.keyboard.down(away);await p.keyboard.down(key);await p.clock.runFor(80);await p.keyboard.up(key);await p.keyboard.up(away);await wait(w=>idle(w)&&!w.f.p2.zeroShots?.length,"far throw refused");const rs=await rowsSince(tick);assert(!rs.some(r=>r.p2.active==="zero-throw"||r.contacts.some(h=>["sh1","sh2","sh12","sh22"].includes(h.id))));}
 const obs=await p.evaluate(n=>({heard:rooftopObserved.formats.slice(n),ink:rooftopObserved.zeroThrowInk,catch:rooftopObserved.zeroCatchInk,heavy:rooftopObserved.zeroThrowHeavyInk,type6:rooftopObserved.zeroThrowType6Ink,starts:rooftopObserved.zeroThrowStarts}),ix);assert(obs.ink>0&&obs.catch>0&&obs.heavy>0&&obs.type6>0);for(const n of [8257,8261,14390,5344,8064,9024])assert(obs.heard.some(f=>f[2]===n),"missing "+n+" "+JSON.stringify(obs));for(const n of [8257,14390]){const i=obs.starts.findIndex(r=>r[0]===n);assert(i>=0&&obs.starts[i+1][0]===8261&&Math.abs(obs.starts[i][1]-obs.starts[i+1][1])<.02);}console.log(JSON.stringify({zeroThrowReverse:true,...obs}));
}
