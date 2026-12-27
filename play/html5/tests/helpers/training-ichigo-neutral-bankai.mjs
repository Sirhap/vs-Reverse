import assert from "node:assert/strict";
export function observe(){
 const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 let source=0,form=0,effect=0;const sounds=[];
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==="duel"&&img.width===306&&img.height===397)source++;if(this.canvas.id==="duel"&&img.width===941&&img.height===1166&&this.globalCompositeOperation==="lighter")effect++;if(this.canvas.id==="duel"&&img.width===306&&img.height===3641)form++;return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"22050/29952":4,"22050/81489":601,"22050/34919":1134,"44100/8064":703})[[b.sampleRate,b.length].join("/")];if(id)sounds.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__bankaiProof",{get:()=>({source,form,effect,sounds:sounds.slice()})});
}
export async function verify({p,cdp,waitFight,born,missing=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),form=r=>r.groundBisha?.form;
 if(missing){await p.keyboard.down("j");await p.keyboard.down("k");await p.clock.runFor(300);await p.keyboard.up("j");await p.keyboard.up("k");assert(!(await rows()).some(r=>form(r)));await waitFight(r=>r.p1.frame===1,"basic timeline released");await p.keyboard.down("i");await waitFight(r=>r.p1.admitted===486,"ordinary I still plays");await p.keyboard.up("i");return;}
 await p.keyboard.down("j");await p.keyboard.down("k");const enter=await waitFight(r=>r.groundBisha?.form?.[0]===2,"original neutral JK #642");await p.keyboard.up("k");await p.keyboard.up("j");assert.equal(enter.last.p1.qi,0);
 await waitFight(r=>r.groundBisha?.form?.[1]===1168&&r.p1.frame===912,"next shape opening, not idle");await waitFight(r=>r.groundBisha?.form?.[5]==="ichigo_wanjie"&&r.p1.frame===1,"real new #1168 standing");
 const all=await rows(),old=all.filter(r=>r.groundBisha?.form?.[3]),opening=all.find(r=>r.groundBisha?.form?.[1]===1168);
 assert(old.length>=260);assert.equal(new Set(old.map(r=>r.world)).size,1);assert.equal(opening.p1.frame,912);assert.equal(opening.p1.hp,born.p1.hp);assert(old.every(r=>r.groundBisha.zoom===3.5));
 await p.keyboard.down("d");await waitFight(r=>r.groundBisha?.form?.[5]==="ichigo_wanjie"&&r.p2.x-r.p1.x<55&&r.p1.facing===1,"move toward real opponent after transformation");await p.keyboard.up("d");await waitFight(r=>r.p1.frame===1,"new form returns to stand");
 const key=p.locator('#local-duel-controls [data-key="KeyJ"]'),box=await key.boundingBox();assert(box);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:53,x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)}]});await waitFight(r=>r.groundBisha?.form?.[4]==="bankai-j","trusted touch original new form attack");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const hit=await waitFight(r=>r.contacts.some(h=>h.attacker==="p1"&&h.rawDamage===30),"new F145 normal 30 damage");await waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000,"both return to original training");
 await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.facing===-1&&r.p2.x-r.p1.x<47,"approach new form with actual P2");await p.keyboard.up("ArrowLeft");await waitFight(r=>r.p2.frame===1,"P2 standing");await p.keyboard.down("Numpad1");
 const counter=await waitFight(r=>r.contacts.some(h=>h.attacker==="p2"&&h.rawDamage===20),"original P2 hits transformed body");await p.keyboard.up("Numpad1");assert.equal(counter.last.p1.hp,980);assert.equal(counter.last.p1.frame,826);await waitFight(r=>r.p1.frame===1&&r.p1.hp===1000,"form-specific hurt recovery");
 const proof=await p.evaluate(()=>__bankaiProof);assert(proof.source>0&&proof.form>0&&proof.effect>0);assert(proof.sounds.includes(4)&&proof.sounds.includes(601)&&proof.sounds.includes(1134)&&proof.sounds.includes(703));
 console.log(JSON.stringify({...proof,freeze:old.length,entry:enter.last.p1.frame,hit:hit.last.contacts,counter:[counter.last.p1.hp,counter.last.p1.frame],opening:opening.p1.frame}));
}
