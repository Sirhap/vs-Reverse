import assert from "node:assert/strict";
export async function verifyIchigoNeixuDirectionTraining({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000,trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.neixuDirectionInk=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===204&&i.height===2160)m.neixuDirectionInk++;return old.call(this,i,...a);};return m.formats.length;});
 async function near(){await wait(idle,"native recovery");const a=(await read()).f,dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<42,"native near facing");await p.keyboard.up(dir);await wait(idle,"native near idle");}
 await near();const start=(await read()).f.tick,j=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox(),down=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox();assert(j&&down);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:j.x+j.width/2,y:j.y+j.height/2},{id:8,x:down.x+down.width/2,y:down.y+down.height/2}]});await wait(w=>w.f.p2.active==="neixu-direction-j"&&w.f.p2.frame>=250&&w.f.p2.frame<254,"trusted original S+J");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(idle,"native down sword returns");let rows=await trace(start),hits=rows.flatMap(r=>r.contacts);console.log(JSON.stringify({neixuSJ:hits}));assert.deepEqual(hits.map(h=>[h.id,h.hpAfter,h.hitVO.hurtType]),[["kj1",970,0],["kj12",940,0]]);
 await near();const at=(await read()).f.tick;await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
 await wait(w=>w.f.p2.active==="neixu-direction-j"&&w.f.p2.frame===374,"true original WJ follow through F359");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
 await wait(idle,"native upper sword and final fly return");rows=await trace(at);hits=rows.flatMap(r=>r.contacts);
 const obs=await p.evaluate(n=>({heard:rooftopObserved.formats.slice(n),draws:rooftopObserved.neixuDirectionInk}),ix);console.log(JSON.stringify({neixuWJ:hits,obs,fire:rows.filter(r=>r.neixuDirection?.effects?.some(e=>e.source===825)).length,attach:rows.filter(r=>r.neixuDirection?.attached!==null&&r.neixuDirection?.attached!==undefined).length}));
 assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),[["kj2",349,980],["kj2",353,960],["kj2",357,940],["kj22",376,920],["kj22",380,900],["kj22",384,880],["kj22",388,860],["kj22",392,840],["kj22",396,820],["kj21",402,790]]);assert(hits.at(-1).hitVO.hurtType===1&&rows.some(r=>r.p1.actionState===22));
 assert(rows.some(r=>r.neixuDirection?.effects?.some(e=>e.source===825))&&rows.some(r=>r.neixuDirection?.attached!=null));
 assert(rows.some(r=>r.p2.frame===347&&Math.abs(r.p2.vecX)===9)&&rows.some(r=>r.p2.frame===374&&r.p2.neixuDirectionJ.label==="砍技21"));
 assert(obs.draws>0&&obs.heard.some(f=>f.join()==="11025,1,15980")&&obs.heard.some(f=>f.join()==="22050,1,16482")&&obs.heard.some(f=>f.join()==="22050,2,8261")&&obs.heard.some(f=>f.join()==="22050,1,11635"));
}
