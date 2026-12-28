import assert from "node:assert/strict";
export function recordRukiaNeutralAirHurt(){
 const draws={gigai:0,shikai:0,hit:0,shield:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){const key={"47/142":"gigai","54/124":"shikai","59/184":"hit","52/462":"shield"}[im.width+"/"+im.height];if(key)draws[key]++;}
  return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,args);};
 window.__rukiaNeutralAirHurt={draws,sounds};
}
export async function verifyRukiaNeutralAirHurt({p,until,down,up,touchCombat,actorSymbol}){
 const wait=(f,label,step=4)=>until(f,label,{step,n:1500}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),media=()=>p.evaluate(()=>__rukiaNeutralAirHurt);
 const idle=w=>w.g.r.p1.frame===1&&w.g.r.p2.frame===1&&!w.g.r.freeze;
 await wait(idle,"original neutral");await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<=35,"real melee gap");await up("d");await wait(idle,"settled melee gap");
 for(const high of [true,false]){
  await down("k");await wait(w=>w.g.r.p1.y<465,"real single K near apex");await up("k");
  await wait(w=>w.g.r.p1.y<=462.8,"real apex");
  const a=(await wait(w=>w.g.r.p1.y>=(high?462.75:499.65)-1e-7,"original descent",1)).g.r,stamp=a.world,old=await media();
  await down("s");await p.keyboard.down("Numpad1");await wait(w=>w.g.r.p2.frame>=127&&w.g.r.p2.pose==="attack","Naruto first J actually starts",2);await p.keyboard.up("Numpad1");
  await wait(w=>w.g.r.p2.frame>=132&&w.g.r.p2.pose==="attack","original F132",2);await up("s");
  await wait(w=>idle(w)&&w.g.r.p1.hp===1000,"original recovered",12);
  const rr=(await rows()).filter(r=>r.world>=stamp),hits=rr.filter(r=>r.contact?.attackerSeat===2),native=await media(),sounds=native.sounds.slice(old.sounds.length);
  const delta=Object.fromEntries(Object.keys(native.draws).map(k=>[k,native.draws[k]-old.draws[k]]));
  console.log(JSON.stringify({actorSymbol,high,input:touchCombat?"trusted-touch":"keyboard",height:a.p1.y,hits:hits.map(r=>[r.contact.sourceFrame,r.contact.victimFrame,r.contact.hpBefore,r.contact.hpAfter,r.contact.hurtVelocity]),delta,sounds}));
  assert(rr.every(r=>!r.p1.defenseActive&&r.p1.energy===100));assert.equal(delta.shield,0);assert(sounds.includes(8064));
  if(high){assert.equal(hits.length,0);assert(sounds.includes(3990));}
  else{
   assert.equal(hits.length,1);const {contact:c,freeze,p1}=hits[0];assert.deepEqual([c.sourceFrame,c.victimFrame,c.hpAfter,c.hurtVelocity.x,c.hurtVelocity.y,freeze,p1.frame],[132,actorSymbol===952?63:58,980,-2,-3,3,actorSymbol===952?950:854]);
   assert(rr.some(r=>r.p1.pose==="hurt"&&r.p1.y===570));assert(delta[actorSymbol===952?"shikai":"gigai"]>0&&delta.hit>0);assert(sounds.includes(16128));assert(!sounds.includes(3990));
  }
 }
}
