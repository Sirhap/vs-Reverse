import assert from "node:assert/strict";
export async function verifyNeixuThrows({p,cdp,wait,read,fighter}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const tickRows=t=>p.evaluate(n=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=n),t);
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.throwDraws=[0,0];const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===129&&i.height===1306)m.throwDraws[0]++;if(i.width===134&&i.height===630)m.throwDraws[1]++;}return old.call(this,i,...a);};return m.formats.length;});
 for(const kind of [1,2]){
  await wait(idle,"native recovery");let a=(await read()).f;
  if(a.p1.y!==570){const k=a.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.y===570,"leave rooftop");await p.keyboard.up(k);await wait(idle,"same stage floor");a=(await read()).f;}
  const dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<26&&w.f.p2.y===w.f.p1.y,"same floor catch range");
  const key=kind===1?"Numpad1":"Numpad4",start=(await read()).f.tick;
  if(kind===1)await p.keyboard.down(key);else{
   const a=await p.locator('#local-duel-controls [data-key="'+dir+'"]').boundingBox(),b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:a.x+a.width/2,y:a.y+a.height/2},{id:8,x:b.x+b.width/2,y:b.y+b.height/2}]});
  }
  await wait(w=>w.f.p2.active==="neixu-throw"&&w.f.p2.frame>=(kind===1?623:649),"genuine inner throw "+kind);
  if(kind===1)await p.keyboard.up(key);else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.keyboard.up(dir);
  await wait(idle,"native throw recovered");const rows=await tickRows(start),h=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),ids=kind===1?["sh1","sh12"]:["sh2","sh22"];console.log(JSON.stringify({innerThrow:kind,h,owner:fighter}));
  assert.deepEqual(h.map(k=>k.id),ids);assert.equal(h[0].hpAfter,1000);assert.equal(h[1].hpAfter,kind===1?950:850);const a1=rows.findIndex(r=>r.contacts.some(h=>h.id===ids[0])),a2=rows.findIndex(r=>r.contacts.some(h=>h.id===ids[1]));assert(rows.slice(a1,a2).every(r=>r.p1.frame===777));
  assert.equal(rows.slice(a1+1).findIndex(r=>r.worldRan),23);assert.equal(rows.slice(a2+1).findIndex(r=>r.worldRan),23);assert(rows.some(r=>r.p2.frame===(kind===1?628:656)&&Math.abs(r.p2.vecX)===9));assert(rows.some(r=>r.p1.actionState===(kind===1?21:22)));
 }
 const a=(await read()).f,away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>150,"reverse out of range");await p.keyboard.up(away);await wait(idle,"genuine far stand");const t=(await read()).f.tick;
 for(const k of ["Numpad1","Numpad4"]){await p.keyboard.down(away);await p.keyboard.down(k);await p.clock.runFor(88);await p.keyboard.up(k);await p.keyboard.up(away);await wait(idle,"far input recovery");}
 const rs=await tickRows(t);assert(!rs.some(r=>r.p2.active==="neixu-throw"||r.contacts.some(h=>["sh1","sh2","sh12","sh22"].includes(h.id))));
 const media=await p.evaluate(n=>({draws:rooftopObserved.throwDraws,heard:rooftopObserved.formats.slice(n)}),ix);assert(media.draws.every(v=>v>0));assert.equal(media.heard.filter(f=>f.join()==="22050,1,5344").length,2,"one catch PCM per genuine throw, never replay base-form media");for(const n of [8261,8440,5344,9024,9216])assert(media.heard.some(f=>f[2]===n),"missing source PCM "+n);console.log(JSON.stringify({innerThrowMedia:media}));
}
