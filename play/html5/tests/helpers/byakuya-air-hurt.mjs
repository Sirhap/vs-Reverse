import assert from "node:assert/strict";

export async function verifyByakuyaAirHurt({p,wait,rows,cdp,ready,air}){
 const high=air==="hurt-high",K="Numpad2",U="Numpad4";
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const to=async(fn,msg)=>(await wait(w=>fn(w.f),msg,8)).f;
 const walk=async(k,fn)=>{await down(k);await to(fn,k);await up(k);await wait(ready,"settle");};
 const jump=async key=>{await down(key);await to(f=>key===K?f.p2.frame===51:f.p1.y<530,"jump");await up(key);};
 await wait(ready,"actors");
 if(high){
  // Stand Ichigo at the lip of the right ledge, facing out over open air.
  await walk("ArrowRight",f=>f.p2.x>880);await walk("KeyD",f=>f.p1.x>735);
  await jump("KeyK");await wait(w=>ready(w)&&w.f.p1.y<500,"ledge");
  await walk("KeyA",f=>f.p1.x<=733&&f.p1.facing===-1);await walk("ArrowLeft",f=>f.p2.x<690);
 }else await walk("ArrowLeft",f=>f.p2.x-f.p1.x<36);
 const mark=await p.evaluate(()=>{
  const m=byakuyaObserved,draw=CanvasRenderingContext2D.prototype.drawImage;m.hurt=[];
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"&&image.width===129&&image.height===2181)m.hurt.push(args[1]);
   return draw.call(this,image,...args);
  };
  return m.formats.length;
 });
 await jump(K);
 const before=await to(f=>f.p2.frame===56&&f.p2.vecY>=0&&f.p2.y>=(high?453:545),"descending");
 if(!high){
  const r=await p.locator('#local-duel-controls [data-key="'+U+'"]').boundingBox();
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:3,x:r.x+r.width/2,y:r.y+r.height/2}]});
  await to(f=>f.p2.active==="byakuya-air"&&f.p2.frame<=102,"pre-fire U");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 }
 await down("KeyJ");await to(f=>f.p1.active==="attack","Ichigo J");await up("KeyJ");
 const contact=await to(f=>f.p2.active==="candidate-hurt"||f.p1.pose==="idle","did J interrupt?");
 console.log(JSON.stringify({air,positions:[before.p1.x,before.p1.y,before.p2.x,before.p2.y],actor:contact.p2,hits:contact.contacts}));
 assert.equal(contact.p2.frame,878);assert.equal(contact.p2.hp,960);
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 if(high){
  const resume=await to(f=>f.p2.active==="move","fall after hurt");
  assert.equal(resume.p2.frame,61);assert.equal(resume.narutoJump.jumpTimes,1);
  await down(K);await to(f=>f.narutoJump.event==="air-launch","retained jump");await up(K);
 }
 await wait(ready,"training resets after actual recovery");
 const h=await rows(before.tick),hits=h.flatMap(r=>r.contacts),hurt=h.filter(r=>r.p2.active==="candidate-hurt");
 const media=await p.evaluate(n=>({cells:[...new Set(byakuyaObserved.hurt)],pcm:byakuyaObserved.formats.slice(n),touch:byakuyaObserved.directionTouches}),mark);
 console.log(JSON.stringify({air,media,hurt:hurt.filter(r=>r.worldRan).map(r=>[r.p2.frame,r.p2.y]),end:h.at(-1).p2.y}));
 assert.equal(hits.length,1);const hit=hits[0];
 assert.equal(hurt.filter(r=>r.worldRan).length,26);
 assert.equal(hurt.filter(r=>!r.worldRan).length,2);
 const prior=h[h.indexOf(hurt[0])-1].p2;
 assert(high?prior.frame===56:prior.active==="byakuya-air"&&prior.frame<110);
 assert(h.every(r=>r.p1.hp===1000&&r.p2.energy===100&&r.p2.qi===300));
 assert([131,132].includes(hit.sourceFrame)&&hit.hitRect.width>0&&hit.hitRect.height>0);
 assert.deepEqual([hit.attacker,hit.target,hit.hitType,hit.hpBefore,hit.hpAfter,hit.hurtVelocity],["p1","p2",1,1000,960,{x:high?-3:3,y:-3}]);
 assert.deepEqual([...new Set(hurt.map(r=>r.p2.frame))],[878,879,880,881,882,883,884,885]);
 assert(hurt.some(r=>r.p2.y<contact.p2.y));
 assert.deepEqual(media.cells,[673,751,831]);
 assert.equal(media.pcm.filter(x=>x[0]===7423).length,1);
 assert(h.every(r=>r.byakuyaChainFx.children.length===0&&!r.contacts.some(q=>q.attacker==="p2")));
 if(!high){
  assert(media.touch.includes(U));assert(!media.pcm.some(x=>x[0]===22148));
  assert(hurt.some(r=>r.p2.y===570));assert(!h.some(r=>r.p2.frame===61));
 }else assert(hurt.every(r=>r.p2.y<570)&&h.some(r=>r.narutoJump.event==="air-launch"&&r.narutoJump.jumpTimes===0));
 assert.equal(h.at(-1).p2.y,570);
}
