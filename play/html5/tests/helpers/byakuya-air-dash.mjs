import assert from "node:assert/strict";
export async function verifyByakuyaAirDash({p,wait,read,rows,cdp,ready,mirror}){
 const K="Numpad2",L="Numpad3",way=mirror?1:-1;
 const start=(await wait(ready,"dash ready")).f;
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),to=async(fn,label)=>(await wait(w=>fn(w.f),label,8)).f;
 const key=way===1?"ArrowRight":"ArrowLeft";
 await down(key);await to(f=>f.p2.facing===way&&f.p2.pose==="walk","direction");await up(key);await wait(ready,"settle");
 const from=(await read()).f;
 const mark=await p.evaluate(()=>{
  const m=byakuyaObserved,draw=CanvasRenderingContext2D.prototype.drawImage;m.dashActor=[];m.dashFx=[];
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"&&image.width===54&&image.height===472)m.dashActor.push(args[1]);
   if(this.canvas.id==="duel"&&image.width===69&&image.height===1028)m.dashFx.push(args[1]);
   return draw.call(this,image,...args);
  };return m.formats.length;
 });
 await down(L);await p.clock.runFor(200);await up(L);
 assert((await rows(from.tick)).every(r=>r.p2.active!=="dash"&&r.p2.energy===100));
 await down(K);await to(f=>f.p2.frame===51,"single K");await up(K);
 await to(f=>f.p2.frame===56,"horizontal air grant");
 if(mirror){
  const r=await p.locator('#local-duel-controls [data-key="'+L+'"]').boundingBox();
  assert(r?.height);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:2,x:r.x+r.width/2,y:r.y+r.height/2}]});
 }else await down(L);
 const launched=await to(f=>f.p2.active==="dash"&&f.p2.frame===31,"ordinary air L");
 if(mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await up(L);
 assert.equal(launched.p2.energy,70);
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 await to(f=>f.p2.active==="dash"&&f.p2.frame===38,"brake");
 await to(f=>f.p2.active==="move"&&f.p2.frame===61,"fall after L");
 await down(L);await to(f=>f.p2.pose==="idle","no second L until land");await up(L);
 const history=await rows(from.tick),active=history.filter(r=>r.p2.active==="dash"),first=active.find(r=>r.p2.frame===31),brake=active.find(r=>r.p2.frame===38),media=await p.evaluate(i=>({actor:[...new Set(byakuyaObserved.dashActor)],fx:[...new Set(byakuyaObserved.dashFx)],pcm:byakuyaObserved.formats.slice(i),touch:byakuyaObserved.directionTouches}),mark);
 console.log(JSON.stringify({mirror,start:start.p2.x,launch:first.p2,brake:brake.p2,frames:[...new Set(active.map(r=>r.p2.frame))],end:history.at(-1).p2,media}));
 assert.deepEqual([first.p2.byakuyaDash.raw,first.p2.byakuyaDash.cross,first.p2.byakuyaDash.hurt,first.p2.byakuyaDash.jumps],[30*way,true,false,0]);
 assert.deepEqual([brake.p2.byakuyaDash.damper,brake.p2.byakuyaDash.cross,brake.p2.byakuyaDash.hurt],[15,false,true]);
 assert(active.filter(r=>r.p2.frame<38).every(r=>r.p2.byakuyaDash.hurt===false));
 assert(active.filter(r=>r.p2.frame>=38).every(r=>r.p2.byakuyaDash.hurt===true));
 assert(history.every(r=>!r.contacts.length&&r.p2.hp===1000&&r.p1.hp===1000));
 assert(Math.abs(history.at(-1).p2.y-(mirror?492.2:570))<1e-7);assert.equal(history.at(-1).narutoJump.jumpTimes,2);
 assert(media.actor.length>0&&media.fx.length>0);
 assert.equal(media.pcm.filter(q=>q[0]===17952&&q[1]===22050&&q[2]===1).length,1);
 if(mirror)assert(media.touch.includes(L));
}

export async function verifyByakuyaAirDashBrake({p,wait,read,rows,ready}){
 const K="Numpad2",L="Numpad3";
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),to=async(fn,msg)=>(await wait(w=>fn(w.f),msg,6)).f;
 await wait(ready,"dash ready");
 await down("ArrowLeft");await to(f=>f.p2.x-f.p1.x<=235,"place brake near target");await up("ArrowLeft");await wait(ready,"settle");
 await down(K);await to(f=>f.p2.frame===51,"single K");await up(K);
 const prior=await to(f=>[56,61].includes(f.p2.frame)&&f.p2.vecY>=0&&f.p2.y>=540&&f.p2.y<560,"low descent");
 await down(L);await to(f=>f.p2.active==="dash"&&f.p2.frame===31,"launch");await up(L);
 await to(f=>f.p2.active==="dash"&&f.p2.frame===35,"J windup before brake");
 await down("KeyJ");await to(f=>f.p1.active==="attack","Ichigo J");await up("KeyJ");
 const contact=await to(f=>f.p2.active==="candidate-hurt"||f.p2.active==="move","brake contact");
 console.log(JSON.stringify({prior:prior.p2,contact:contact.p2,hits:contact.contacts,history:(await rows(prior.tick)).filter(r=>r.p2.frame>=37&&r.p2.frame<=40||r.contacts.length).map(r=>[r.tick,r.p1.frame,r.p1.x,r.p2.frame,r.p2.x,r.p2.y,r.p2.byakuyaDash?.hurt,r.contacts])}));
 assert.equal(contact.p2.hp,960);assert.equal(contact.p2.frame,878);assert(!contact.p2.byakuyaDash);
 await wait(ready,"recovery after brake contact");
 const h=await rows(prior.tick),hits=h.flatMap(r=>r.contacts);
 assert.equal(hits.length,1);assert.equal(hits[0].hitType,1);
 assert.equal(h.at(-1).p2.y,570);
}
