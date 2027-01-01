import assert from "node:assert/strict";
export async function verifyJuggoAirHurt({p,read,wait,ready,rows,route,touch}){
 const k="Numpad2",u="Numpad4",j="Numpad1",down=x=>p.keyboard.down(x),up=x=>p.keyboard.up(x);
 const to=async(fn,msg)=>(await wait(w=>fn(w.f),msg,8)).f;
 const walk=async(key,fn)=>{await down(key);await to(fn,key);await up(key);await wait(ready,"settle");};
 const high=route==="natural-high",miss=route==="u-high-miss",dive=route==="u-interrupt"||miss,strike=route==="j-interrupt";
 await wait(ready,"actors");
 if(high){
  await walk("ArrowRight",f=>f.p2.x>880);await walk("KeyD",f=>f.p1.x>735);
  await down("KeyK");await to(f=>f.p1.y<530,"P1 climbs");await up("KeyK");await wait(w=>ready(w)&&w.f.p1.y<510,"P1 ledge");
  await walk("KeyA",f=>f.p1.x<=733&&f.p1.facing===-1);await walk("ArrowLeft",f=>f.p2.x<690);
 }else {await walk("ArrowLeft",f=>f.p2.x-f.p1.x<34);if((await read()).f.p1.facing!==1)await walk("KeyD",f=>f.p1.facing===1&&f.p1.pose==="walk");}
 const start=(await read()).f,old=await p.evaluate(()=>{juggoObserved.hurt=[];const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"&&im.width===81&&im.height===1100)juggoObserved.hurt.push(args[1]);return draw.call(this,im,...args);};return juggoObserved.formats.length;});
 await down(k);await to(f=>f.p2.frame===49,"P2 jump");await up(k);
 const apex=await to(f=>f.p2.frame===54&&f.p2.vecY===0,"physical apex");
 const before=high?apex:await to(f=>f.tick>apex.tick&&f.p2.frame===54&&f.p2.y>=(dive&&!miss?526:512)&&f.p2.y<570,"descending");
 if(strike){await down("KeyJ");await to(f=>f.p1.frame===130,"P1 before hit");await up("KeyJ");await down(j);await to(f=>f.p2.active==="juggo-air-j"||f.p2.active==="candidate-hurt","J or impact");await up(j);}
 if(dive){await down("KeyJ");await to(f=>f.p1.frame===129,"P1 pre-hit U");await up("KeyJ");await touch(true,u);await to(f=>f.p2.active==="juggo-air-u"||f.p2.active==="candidate-hurt","U or impact");await touch(false,u);}
 if(!strike&&!dive){await down("KeyJ");await to(f=>f.p1.active==="attack","P1 attack");await up("KeyJ");}
 const contact=await to(f=>f.p2.active==="candidate-hurt"||f.p1.pose==="idle","hit or miss");
 console.log(JSON.stringify({route,before:[before.p1.x,before.p1.y,before.p1.facing,before.p2.x,before.p2.y],actor:contact.p2,hits:contact.contacts,windows:(await rows(start.tick)).filter(r=>[131,132].includes(r.p1.frame)).map(r=>[r.p1.frame,r.p1.x,r.p1.y,r.p1.facing,r.p2.frame,r.p2.x,r.p2.y,r.p2.active,r.p2.cachedBodyFrame])}));
 if(miss){
  await wait(ready,"physical miss recovery");
  const h=await rows(start.tick),probes=h.filter(r=>[131,132].includes(r.p1.frame)&&r.p2.active==="juggo-air-u");
  const result=await p.evaluate(async probes=>{
   const {loadOriginalJuggoAir}=await import("./core/original-stock-juggo.mjs");
   const {readStockFirstJFrame}=await import("./core/stock-first-j.mjs");
   const {stockSecondJWorldRect,stockSecondJIntersection}=await import("./core/stock-second-j.mjs");
   const pack=await loadOriginalJuggoAir();try{return probes.map(({p1,p2})=>{
    const cut=stockSecondJWorldRect(readStockFirstJFrame("ichigo",p1.frame).attack,p1),body=pack.bodyArea(p2.frame,p2.x,p2.y,p2.facing);
    return {frame:p2.frame,body,overlap:body&&stockSecondJIntersection(cut,{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height})};
   });}finally{pack.dispose();}
  },probes.map(r=>({p1:r.p1,p2:r.p2})));
  console.log(JSON.stringify({miss:result,contacts:h.flatMap(r=>r.contacts)}));
  assert(result.length&&result.every(q=>q.body&&!q.overlap));assert(!h.some(r=>r.contacts.some(q=>q.attacker==="p1")||r.p2.active==="candidate-hurt"));return;
 }
 assert.equal(contact.p2.frame,1085);assert.equal(contact.p2.hp,960);
 assert.equal(contact.p2.juggoAirHurt?.from,dive?"juggo-air-u":strike?"juggo-air-j":"jump");
 if(high){
  const resume=await to(f=>f.p2.active==="move","high recovery");
  console.log(JSON.stringify({highResume:resume.p2,trace:resume.narutoJump}));
  assert(resume.p2.frame===59&&resume.p2.juggoJump?.inAir&&resume.p2.juggoJump.jumpTimes===1&&resume.p2.juggoJump.airHitTimes===1);
  await down(k);await to(f=>f.p2.juggoJump?.event==="air-launch"&&f.p2.juggoJump.jumpTimes===0,"retained air jump");await up(k);
 }
 await wait(ready,"actual recovery");const h=await rows(start.tick),hits=h.flatMap(r=>r.contacts),hurt=h.filter(r=>r.p2.active==="candidate-hurt"),media=await p.evaluate(n=>({cells:[...new Set(juggoObserved.hurt)],pcm:juggoObserved.formats.slice(n)}),old);
 console.log(JSON.stringify({route,hurt:hurt.filter(r=>r.worldRan).map(r=>[r.p2.frame,r.p2.y,r.p2.juggoAirHurt]),hits,media,end:h.at(-1).p2,resumes:h.filter(r=>r.p2.juggoAirHurtResume).map(r=>[r.p2.frame,r.p2.y,r.narutoJump])}));
 const incoming=hits.filter(q=>q.attacker==="p1");assert.equal(incoming.length,1);const hit=incoming[0];assert([131,132].includes(hit.sourceFrame)&&hit.hitRect.width>0&&hit.hitRect.height>0);assert.deepEqual([hit.attacker,hit.target,hit.hitType,hit.hpBefore,hit.hpAfter,hit.hurtVelocity],["p1","p2",1,1000,960,{x:high?-3:3,y:-3}]);
 assert(hurt.some(r=>r.p2.y<hurt[0].p2.y));assert(hurt.some(r=>r.p2.juggoAirHurt?.gap===4)&&hurt.some(r=>r.p2.juggoAirHurt?.gap===0));
 assert(hurt.every(r=>r.p2.juggoAirHurt?.jumpTimes===(dive||strike?0:1)&&r.p2.juggoAirHurt?.airHitTimes===(dive||strike?0:1)));
 assert(h.some(r=>r.p2.juggoAirHurtResume));assert.deepEqual([...new Set(hurt.map(r=>r.p2.frame))],[1085,1086,1087,1088,1089,1090,1091,1092]);
 assert(media.cells.includes(105)&&media.cells.includes(152));assert.equal(media.pcm.filter(q=>q[0]===7423).length,1);assert.equal(h.at(-1).p2.y,570);
 assert(h.every(r=>(strike||r.p1.hp===1000)&&r.p2.qi===300&&r.p2.energy===100));
 if(high){assert(h.some(r=>r.narutoJump?.fx?.some(e=>e.key==="air")));assert.equal(media.pcm.filter(q=>q.join()==="8064,11025,1").length,2);}
 if(strike){assert.deepEqual(hits.filter(q=>q.attacker==="p2").map(q=>[q.id,q.sourceFrame,q.hpAfter]),[["tk",80,970]]);assert.equal(media.pcm.filter(q=>q.join()==="5286,44100,1").length,1);}
 if(dive){assert(!hits.some(q=>q.id==="tz"));assert.equal(media.pcm.filter(q=>q.join()==="5787,11025,1").length,1);assert(!media.pcm.some(q=>q.join()==="4130,11025,1"));}
}
