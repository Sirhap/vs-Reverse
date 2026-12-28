import assert from "node:assert/strict";
export async function verifyIchigoNeixuChainTraining({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000,trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.neixuChain=0;m.neixuImpact=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"){if(i.width===99&&i.height===1595)m.neixuChain++;if(i.width===283&&i.height===2547)m.neixuImpact++;}return old.call(this,i,...a);};return m.formats.length;});
 await wait(idle,"native inner-hollow recovery");let a=(await read()).f,dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<44,"native inner-hollow melee");await p.keyboard.up(dir);await wait(idle,"near stand");
 const at=(await read()).f.tick;await p.keyboard.down("Numpad1");
 await wait(w=>w.hitRows.some(r=>r.tick>=at&&r.contacts.some(h=>h.id==="k3"&&h.hpAfter===850)),"original J1/2/3 complete real 30+40+80");await p.keyboard.up("Numpad1");await wait(idle,"original three slash recovery");
 const rows=await trace(at),hits=rows.flatMap(r=>r.contacts);assert.deepEqual(hits.map(h=>[h.id,h.hpAfter,h.hitVO.hurtType]),[["k1",970,0],["k2",930,0],["k3",850,0]]);
 assert(hits[2].hitVO.hitType===6&&hits[2].hurtVelocity.y===-13&&rows.some(r=>r.p1.actionState===21&&r.p1.y<570)&&!rows.some(r=>r.p1.actionState===22));
 assert(rows.some(r=>r.p2.frame===202&&Math.abs(r.p2.vecX)===2.25)&&rows.some(r=>[220,221].includes(r.p2.frame)&&Math.abs(r.p2.vecX)===13.5));
 const obs=await p.evaluate(n=>({heard:rooftopObserved.formats.slice(n),draws:rooftopObserved.neixuChain,impact:rooftopObserved.neixuImpact}),ix);
 console.log(JSON.stringify({neixuChain:true,hits,obs}));assert(obs.draws>0&&obs.impact>0&&obs.heard.some(f=>f.join()==="11025,1,9792")&&obs.heard.some(f=>f.join()==="22050,2,8261")&&obs.heard.some(f=>f.join()==="22050,1,9024"));
 a=(await read()).f;const away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>145&&w.f.p2.facing===(away==="ArrowRight"?1:-1),"reverse standing source");await p.keyboard.up(away);await wait(idle,"reverse idle");
 const tick=(await read()).f.tick,j=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(j);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:j.x+j.width/2,y:j.y+j.height/2}]});
 await wait(w=>w.f.p2.frame===224,"trusted reverse native third slash");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(idle,"reverse chain returns");const rev=await trace(tick);
 assert(!rev.some(r=>r.contacts.length)&&rev.some(r=>r.p2.frame===203)&&rev.some(r=>r.p2.frame===224));console.log(JSON.stringify({neixuChainReverseTouch:true,empty:true}));
}
