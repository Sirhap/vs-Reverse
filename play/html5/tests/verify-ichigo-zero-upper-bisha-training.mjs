import assert from "node:assert/strict";
export async function verifyIchigoZeroUpperBishaTraining({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000,trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.zeroBishaInk=0;m.zeroBishaScreen=0;m.zeroBishaFace=0;m.zeroBishaStrip=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===233&&i.height===3613){m.zeroBishaInk++;if(this.globalCompositeOperation==="screen")m.zeroBishaScreen++;}if(i.width===170&&i.height===120)m.zeroBishaFace++;if(i.width===800&&i.height===669)m.zeroBishaStrip++;}return old.call(this,i,...a);};return m.formats.length;});
 await wait(idle,"both recover");let a=(await read()).f,dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<75,"actual upper super range");await p.keyboard.up(dir);await wait(idle,"near stand");
 async function cast(touch=false){
  if(touch){const u=await p.locator('#local-duel-controls [data-key="ArrowUp"]').boundingBox(),i=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(u&&i);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:u.x+u.width/2,y:u.y+u.height/2},{id:8,x:i.x+i.width/2,y:i.y+i.height/2}]});}
  else{await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");}
  await wait(w=>w.f.p2.active==="zero-upper-bisha"&&w.f.p2.frame>=496&&w.f.p2.frame<499,"actual original upper Bisha");if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");}
 }
 const start=(await read()).f.tick;await cast();
 await wait(w=>w.hitRows.some(r=>r.tick>=start&&r.contacts.some(h=>h.id==="sbs"&&h.hpAfter===780)),"actual upper Bisha 220");await wait(idle,"native fly and recovery");
 const rows=await trace(start),held=rows.filter(r=>r.p2.zeroUpperBisha?.only),h=rows.flatMap(r=>r.contacts).find(h=>h.id==="sbs");assert([518,519,520,521].includes(h.sourceFrame)&&h.hitVO.hurtType===1&&h.hurtVelocity.y===-14);assert.equal(rows.filter(r=>r.contacts.some(h=>h.id==="sbs")).length,1);assert(rows.some(r=>r.p2.qi===200&&r.p2.active==="zero-upper-bisha"));
 assert(held.length>=25&&held.every(r=>!r.p2.zeroUpperBisha.body&&r.p1.x===held[0].p1.x&&r.p1.y===held[0].p1.y&&r.p1.hp===1000)&&held.filter(r=>!r.worldRan).length>=24);assert(rows.some(r=>r.p1.actionState===22));
 const obs=await p.evaluate(n=>({heard:rooftopObserved.formats.slice(n),ink:rooftopObserved.zeroBishaInk,screen:rooftopObserved.zeroBishaScreen,face:rooftopObserved.zeroBishaFace,strip:rooftopObserved.zeroBishaStrip}),ix);
 assert(obs.ink>0&&obs.screen>0&&obs.face>0&&obs.strip>0);for(const n of [13248,14390,9216,11635])assert(obs.heard.some(f=>f[2]===n),"missing "+n+JSON.stringify(obs));
 console.log(JSON.stringify({zeroBisha:true,hit:h,held:held.length,world:held[0].world,obs}));
 a=(await read()).f;const away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>145&&w.f.p2.facing===(away==="ArrowRight"?1:-1),"actual reverse stance");await p.keyboard.up(away);await wait(idle,"remote stand");
 const reverse=(await read()).f.tick;await cast(true);await wait(idle,"reverse upper returns");assert(!(await trace(reverse)).some(r=>r.contacts.length));console.log(JSON.stringify({zeroBisha:true,reverseTouch:true,empty:true}));
 for(const [first,key,grant] of [["ArrowUp","Numpad1",211],["ArrowDown","Numpad4",279]]){
  await p.keyboard.down(first);await p.keyboard.down(key);await wait(w=>w.f.p2.active===(grant===211?"zero-direction-j":"zero-down-u"),"native grant source");await p.keyboard.up(key);await p.keyboard.up(first);await wait(w=>w.f.p2.frame===grant,"native source grant frame");
  const change=(await read()).f.tick;await cast();await wait(idle,"source upper cancel returns");assert((await trace(change)).some(r=>r.p2.frame===496));console.log(JSON.stringify({zeroBisha:true,grant:[grant,496]}));
 }
}
