import assert from "node:assert/strict";
export function observeIchigoLandingJ(){
 const draws=[],audio=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(img,...a){if(this.canvas.id==="duel"&&a.length===8){const id=({"102/291":"j1","72/881":"jump","333/17":"land","137/787":"airj","202/1611":"airu","76/193":"dash"})[img.width+"/"+img.height];if(id)draws.push([id,a[1],Math.sign(this.getTransform().a)]);}return Reflect.apply(draw,this,[img,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){const b=this.buffer,id=b&&!this.loop&&({"44100/1/8064":"j73","44100/1/2778":"air73","22050/1/7423":27,"22050/1/3990":17,"11025/1/8064":7,"22050/1/15868":84,"22050/1/12691":87,"22050/1/17952":18})[[b.sampleRate,b.numberOfChannels,b.length].join("/")];if(id)audio.push(id);return Reflect.apply(start,this,a);};
 Object.defineProperty(window,"__landingJ",{get:()=>({draws:draws.slice(),audio:audio.slice()})});
}
export async function verifyIchigoLandingJ({p,cdp,waitFight}){
 const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=()=>waitFight(r=>r.p1.frame===1&&r.p2.frame===1&&r.p2.hp===1000&&(r.airUShots?.length??0)===0,"original recovered");
 const jump=async(y=550)=>{await p.keyboard.down("k");await waitFight(r=>r.p1.y<y&&r.p1.actionState===14,"real natural launch");await p.keyboard.up("k");};
 const proof=[];
 async function early(from,{touch=false,hit=false}={}){
  const start=await waitFight(r=>r.p1.frame>=74&&r.p1.frame<=75,"source first landing root");
  let point;if(touch){const b=await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox();assert(b);point={id:41,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[point]});}else await p.keyboard.down("j");
  const picked=await waitFight(r=>r.p1.admitted===127,"actual early landing ordinary J");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("j");
  const trace=(await rows()).filter(r=>r.tick>=start.last.tick&&r.tick<=picked.last.tick);
  assert(trace.some(r=>r.p1.frame===76));assert(!trace.some(r=>r.p1.frame===1));assert.equal(trace.findLast(r=>r.worldRan&&r.tick<picked.last.tick).p1.frame,76);
  if(hit){const h=await waitFight(r=>r.contacts.some(c=>c.id==="k1"&&c.hpAfter===960),"actual landing normal J1 contact");assert.equal(h.last.contacts.find(c=>c.id==="k1").sourceFrame,131);}
  await idle();proof.push({from,landing:start.last.p1.frame,prior:76,entry:picked.last.p1.frame,sourceContact:hit?40:null});
 }
 await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");await waitFight(r=>r.p2.x-r.p1.x<41&&r.p1.facing===1,"real close approach");await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await idle();
 await jump();await early("K",{touch:true,hit:true});
 // Move away, so the remaining routes isolate the grant rather than the target reaction.
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<300&&r.p1.facing===-1,"real far reverse");await p.keyboard.up("a");await idle();
 await jump(530);await p.keyboard.down("j");await waitFight(r=>r.p1.admitted===87,"source air J");await p.keyboard.up("j");await early("airJ");
 await jump(510);await p.keyboard.down("u");await waitFight(r=>r.p1.admitted===103,"source air U");await p.keyboard.up("u");await early("airU",{touch:true});
 // Face right and stay clear of the roof on the dash.
 await p.keyboard.down("d");await waitFight(r=>r.p1.x>340&&r.p1.facing===1,"real dash approach");await p.keyboard.up("d");await idle();
 await jump(535);await p.keyboard.down("l");await waitFight(r=>r.p1.frame===35,"original air L");await p.keyboard.up("l");await early("airL");
 // Move back near the west roof, then real double K and drop.
 await p.keyboard.down("a");await waitFight(r=>r.p1.x<360&&r.p1.facing===-1,"actual west approach");await p.keyboard.up("a");await idle();
 await p.keyboard.down("k");await waitFight(r=>r.p1.y<550,"roof launch");await p.keyboard.down("a");
 await waitFight(r=>r.ichigoJump?.event==="air-launch","roof real double K");await p.keyboard.up("k");await waitFight(r=>r.p1.x<260,"roof real position");await p.keyboard.up("a");await waitFight(r=>r.p1.frame===1&&r.p1.y===493.20000000000005,"original west roof");
 await p.keyboard.down("s");await p.keyboard.down("k");await waitFight(r=>r.p1.frame===69&&r.ichigoJump?.event==="drop","original roof S+K");await p.keyboard.up("k");await p.keyboard.up("s");await early("S+K",{touch:true});
 // At the same source F75, hold W+J. Original only setAttack, and neutral attack vetoes up.
 await jump();const start=await waitFight(r=>r.p1.frame>=74&&r.p1.frame<=75,"negative landing");await p.keyboard.down("w");await p.keyboard.down("j");
 await waitFight(r=>r.p1.frame===78,"negative landing F78");await p.keyboard.up("w");await p.keyboard.up("j");await idle();
 assert(!(await rows()).filter(r=>r.tick>=start.last.tick).some(r=>r.p1.admitted===127));
 const observed=await p.evaluate(()=>__landingJ);assert.equal(observed.audio.filter(x=>x==="j73").length,5);assert(observed.draws.some(x=>x[0]==="j1"&&x[1]===97));assert(observed.draws.some(x=>x[0]==="airj")&&observed.draws.some(x=>x[0]==="airu")&&observed.draws.some(x=>x[0]==="dash")&&observed.draws.some(x=>x[0]==="land"));
 console.log(JSON.stringify({landingJ:proof,negativeUpJ:true,draws:observed.draws.length,audio:observed.audio}));
}
