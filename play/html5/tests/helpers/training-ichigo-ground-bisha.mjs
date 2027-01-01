import assert from "node:assert/strict";
export function observeIchigoBisha(){
 const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 const shapes=[],audio=[];
 CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
  if(this.canvas.id==="duel"&&img.width===304&&img.height===4303){const m=this.getTransform();shapes.push([args[0],args[1],Math.sign(m.a),Math.sign(m.d)]);}
  return Reflect.apply(draw,this,[img,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer,id=b&&!this.loop&&({"11025/13248":8,"22050/12647":320,"22050/12750":84,"22050/11291":87,"22050/22219":329,"22050/21629":341,"22050/10944":1,"11025/9216":6,"22050/26262":16,"22050/15296":22})[[b.sampleRate,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,args);};
 Object.defineProperty(window,"__ichigoBishaObserved",{get:()=>({shapes:shapes.slice(),audio:audio.slice()})});
}
export async function verifyIchigoGroundBisha({p,cdp,waitFight,born,missing=false}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),button=p.locator('#local-duel-controls [data-key="KeyI"]');
 if(missing){assert(!(await button.count()));await p.keyboard.down("i");await p.clock.runFor(380);await p.keyboard.up("i");assert(!(await rows()).some(r=>r.p1.admitted===486||r.groundBisha));await p.keyboard.down("u");await waitFight(r=>[274,275].includes(r.p1.frame),"original U survives");await p.keyboard.up("u");console.log("damaged ordinary I refused; original U remains");return;}
 assert(await button.isVisible(),"real ordinary super button");
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&!r.groundBisha?.shots.length,"both return to stand");
 await p.keyboard.down("a");await waitFight(r=>r.p1.facing===-1&&r.p1.x<born.p1.x-25,"reverse");await p.keyboard.up("a");const stand=(await idle()).last;
 // With no direction held and no throw grant, renderFloorAction checks 必杀 before 招1.
 await p.keyboard.down("u");await p.keyboard.down("i");
 const empty=await waitFight(r=>r.worldRan&&r.tick>stand.tick,"same-callback U+I from idle");
 await p.keyboard.up("i");await p.keyboard.up("u");
 assert.equal(empty.last.p1.admitted,486,"neutral I must beat the lower-priority U");
 assert.equal(empty.last.p1.qi,200);
 await waitFight(r=>r.p1.frame>=590&&r.p1.frame<600,"whiff terminal");await idle();
 const a=(await rows()).filter(r=>r.tick>=empty.last.tick),frozen=a.filter(r=>r.groundBisha?.casterOnly);assert(frozen.length>=50);assert.equal(new Set(frozen.map(r=>r.world)).size,1);assert(!a.some(r=>r.contacts.length));
 assert.deepEqual([...new Set(a.flatMap(r=>r.groundBisha.shots.map(s=>s[0])))],[519,530,551]);
 const first=await p.evaluate(()=>__ichigoBishaObserved);assert.deepEqual(first.audio,[8,320,84,87,84,87,329,341]);assert(first.shapes.length>70);assert(first.shapes.some(s=>s[3]<0),"reversed second projectile did not draw");
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<105&&r.p1.facing===1&&r.p2.facing===-1,"real facing approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 const box=await button.boundingBox(),points=[{id:22,x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2)}];await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});const live=await waitFight(r=>r.p1.admitted===486,"trusted touch I");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await waitFight(r=>r.p1.frame>=593&&r.p1.frame<=599,"positive normal I held till recovery");let recent=(await rows()).filter(r=>r.tick>=live.last.tick);const hs=recent.flatMap(r=>r.contacts),proof=await p.evaluate(()=>__ichigoBishaObserved);
 assert.deepEqual(hs.map(c=>[c.issuedAt,c.hpAfter]),[[519,920],[530,840],[551,600]]);
 assert(recent.some(r=>r.p2.frame===1051));await idle();
 const last=await p.evaluate(()=>__ichigoBishaObserved);for(const i of [1,6,16,22])assert(last.audio.slice(first.audio.length).includes(i));
 console.log(JSON.stringify({whiffAudio:first.audio,frozenWalls:frozen.length,hits:hs.map(c=>[c.issuedAt,c.hpAfter,c.hurtVelocity]),draw:last.shapes.length,audio:last.audio}));
}
