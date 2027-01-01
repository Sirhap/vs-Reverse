import assert from "node:assert/strict";
export function observeIchigoSuper(){
 const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start,audio=[];let ink=0,fx=0;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){if(this.canvas.id==="duel"&&img.width===252&&img.height===3264)ink++;if(this.canvas.id==="duel"&&img.width===941&&img.height===1166&&this.globalCompositeOperation==="lighter")fx++;return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"22050/29952":4,"22050/48289":410,"22050/31186":432,"22050/10944":1,"11025/9216":6,"22050/26262":16,"22050/15296":22})[[b.sampleRate,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__ichigoSuper",{get:()=>({ink,fx,audio:audio.slice()})});
}
export async function verifyIchigoSuper({p,cdp,waitFight,born,missing=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&r.p1.qi===300,"both original stand and capped qi");
 const release=async()=>{await p.keyboard.up("s");await p.keyboard.up("i");};
 if(missing){await p.keyboard.down("s");await p.keyboard.down("i");await p.clock.runFor(350);await release();assert(!(await rows()).some(r=>r.p1.admitted===671));await p.keyboard.down("i");await waitFight(r=>r.p1.admitted===486,"ground I retained");await p.keyboard.up("i");console.log("missing super face only disables S+I");return;}
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<born.p1.x-25&&r.p1.facing===-1,"turn away");await p.keyboard.up("a");await idle();
 const prior=(await rows()).at(-1);
 await p.keyboard.down("s");await p.keyboard.down("u");await p.keyboard.down("i");
 const start=await waitFight(r=>r.tick>prior.tick&&r.worldRan,"S+U+I");
 await release();await p.keyboard.up("u");
 assert.equal(start.last.p1.admitted,671);assert.equal(start.last.p1.qi,0);
 await waitFight(r=>r.p1.frame===727,"source end");const spent=await waitFight(r=>r.p1.frame===1,"super recovery");
 assert.equal(spent.last.p1.qi,0);
 await p.keyboard.down("i");await p.keyboard.down("u");
 const follow=await waitFight(r=>r.worldRan&&r.tick>spent.last.tick,"next input");
 await p.keyboard.up("u");await p.keyboard.up("i");

 assert([274,275].includes(follow.last.p1.frame),"I denied at low qi must still allow neutral U");
 const shot=await waitFight(r=>r.p1.frame===281&&r.groundUShots?.length,"real U projectile after rejected I");
 assert.equal(shot.last.p1.qi,5);
 const restored=await waitFight(r=>r.p1.qi===300,"training qi restoration");await idle();
 assert.equal(restored.last.world-start.last.world,120,"training restores qi after 120 world steps");
 console.log(JSON.stringify({lowQi:spent.last.p1.qi,follow:follow.last.p1.frame,shot:shot.last.p1.frame,qi:shot.last.p1.qi,restore:restored.last.p1.qi}));
 const first=(await rows()).filter(r=>r.tick>=start.last.tick),freeze=first.filter(r=>r.groundBisha?.casterOnly);
 assert(freeze.length>=30);assert.equal(new Set(freeze.map(r=>r.world)).size,1);assert(freeze.every(r=>r.groundBisha.zoom===3.5));assert(freeze.at(-1).groundBisha.scale>3.45);assert(!first.some(r=>r.contacts.length||r.groundBisha.shots.length));
 const empty=await p.evaluate(()=>__ichigoSuper);assert.deepEqual(empty.audio,[4,410,432]);assert(empty.fx>0);
 await p.keyboard.down("d");await waitFight(r=>r.p1.facing===1&&r.p2.x-r.p1.x<=305,"aim from real distance");await p.keyboard.up("d");await idle();
 const pts=await Promise.all(["KeyS","KeyI"].map(async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(b);return{id:40+i,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};}));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:pts});await waitFight(r=>r.p1.admitted===671,"trusted S+I");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const hit=await waitFight(r=>r.contacts.some(c=>c.id==="cbs"),"native travelling bound");const h=hit.last.contacts.find(c=>c.id==="cbs");assert(h.sourceFrame>=695&&h.sourceFrame<=716);assert.deepEqual([h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,hit.last.p2.actionState],[1000,550,40,0,22]);
 await waitFight(r=>r.p2.frame===1051,"real fly landing");await idle();const proof=await p.evaluate(()=>__ichigoSuper);assert(proof.ink>150);assert.deepEqual(proof.audio,[4,410,432,4,410,432,1,6,16,22]);console.log(JSON.stringify({...proof,private:freeze.length,zoom:freeze.at(-1).groundBisha.scale,damage:[h.sourceFrame,h.hpAfter,h.hurtVelocity]}));
}
