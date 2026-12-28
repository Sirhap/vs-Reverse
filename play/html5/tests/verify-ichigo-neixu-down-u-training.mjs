import assert from "node:assert/strict";
export async function verifyIchigoNeixuDownUTraining({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000,trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.neixuDownUInk=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===271&&i.height===4501)m.neixuDownUInk++;return old.call(this,i,...a);};return m.formats.length;});
 await wait(idle,"native recovery");let a=(await read()).f;const dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<36,"native near facing");await p.keyboard.up(dir);await wait(idle,"native near idle");
 const start=(await read()).f.tick,skill=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox(),down=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox();assert(skill&&down);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:skill.x+skill.width/2,y:skill.y+skill.height/2},{id:8,x:down.x+down.width/2,y:down.y+down.height/2}]});await wait(w=>w.f.p2.active==="neixu-down-u"&&w.f.p2.frame>=548&&w.f.p2.frame<552,"trusted original S+U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(idle,"native down-U returns");let rows=await trace(start),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(n=>({heard:rooftopObserved.formats.slice(n),draws:rooftopObserved.neixuDownUInk}),ix);
 console.log(JSON.stringify({neixuSU:hits,obs,magic:rows.filter(r=>r.neixuDirection?.effects?.some(e=>e.source===690)).length,heavy:rows.filter(r=>r.neixuDirection?.effects?.some(e=>e.source===679)).length}));
 assert.deepEqual(hits.map(h=>[h.sourceFrame,h.id,h.hpAfter,h.hitVO.hurtType]),[[558,"zh2",980,0],[562,"zh2",960,0],[566,"zh2",940,0],[570,"zh2",920,0],[574,"zh2",900,0],[578,"zh21",850,0]]);assert(rows.some(r=>r.p1.actionState===21)&&!rows.some(r=>r.p1.actionState===22));
 assert(rows.some(r=>r.neixuDirection?.effects?.some(e=>e.source===690))&&rows.some(r=>r.neixuDirection?.effects?.some(e=>e.source===679)));
 assert(obs.draws>0&&obs.heard.some(f=>f.join()==="22050,1,21785")&&obs.heard.some(f=>f.join()==="22050,1,12691"));
}
