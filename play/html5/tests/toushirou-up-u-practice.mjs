import assert from "node:assert/strict";

export async function practiceUpU({p,rows,wait,read,mirror,near,walk}){
 const t=(await read()).f.tick,media0=await p.evaluate(()=>({actor:toushirouObserved.upU,shadow:toushirouObserved.shadowUpU,magic:toushirouObserved.lightMagic,sounds:toushirouObserved.formats.length}));
 const frame=f=>wait(w=>w.f.p2.frame===f,"native frame "+f,4);
 let away=null;
 if(walk){
  const a=(await read()).f.p2;away=a.facing===1?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);
  await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-a.x)>4,"moving source grant",4);
 }else if(!near){
  async function strike(start){await p.keyboard.down("Numpad1");await wait(w=>[start,start+1].includes(w.f.p2.frame),"source J "+start,4);await p.keyboard.up("Numpad1");}
  await strike(148);await frame(156);await strike(168);await frame(176);await strike(193);await frame(200);
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await frame(201);
  assert(![432,433].includes((await read()).f.p2.frame));await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
 }
 await p.keyboard.down("ArrowUp");
 const ready=w=>[432,433].includes(w.f.p2.frame);
 if(mirror){
  const q=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox(),cdp=await p.context().newCDPSession(p);assert(q?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:9,x:q.x+q.width/2,y:q.y+q.height/2}]});
  await wait(ready,"W+U trusted touch",4);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 }else{await p.keyboard.down("Numpad4");await wait(ready,"W+U actual keyboard",4);await p.keyboard.up("Numpad4");}
 await p.keyboard.up("ArrowUp");if(away)await p.keyboard.up(away);
 await frame(440);await frame(455);await frame(68);await wait(w=>w.f.p2.toushirouJump?.phase==="landing"&&w.f.p2.frame>=73&&w.f.p2.frame<=77,"native landing callbacks 73–77",4);
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,"native fall and landing recovery");
 const h=await rows(t),hits=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"&&q.kind==="hit"),start=h.findIndex(q=>[432,433].includes(q.p2.frame));
 const media=await p.evaluate(m=>({actor:toushirouObserved.upU-m.actor,shadow:toushirouObserved.shadowUpU-m.shadow,magic:toushirouObserved.lightMagic-m.magic,sounds:toushirouObserved.formats.slice(m.sounds)}),media0);
 const qi=h.filter(q=>q.worldRan&&q.p2.qiDelta).map(q=>[q.p2.frame,q.p2.qiDelta]),launch=h.find(q=>q.p2.frame===440&&q.p2.toushirouUpU?.rawY===-16);
 console.log(JSON.stringify({near,mirror,walk,hits,media,qi,launch:launch?.p2,minimumY:Math.min(...h.map(q=>q.p2.y)),frames:[...new Set(h.map(q=>q.p2.frame))],victim:[...new Set(h.map(q=>q.p1.frame))],captures:h.at(-1).toushirouHeavy.shadowCaptures,landing:h.filter(q=>[68,73].includes(q.p2.frame)).slice(0,1).map(q=>q.p2)}));
 assert(start>0);
 if(walk)assert.equal(h[start-1].p2.pose,"walk");
 else if(!near)assert.equal(h[start-1].p2.frame,201);
 assert.deepEqual(qi,[[433,5]]);
 assert(launch&&Math.abs(launch.p2.toushirouUpU.rawX)===12&&launch.p2.toushirouUpU.dampingX===.4&&launch.p2.toushirouUpU.dampingY===.4);
 assert.equal(launch.p2.toushirouUpU.rawX,launch.p2.facing*12);
 assert(h.some(q=>q.p2.toushirouUpU?.inAir&&q.p2.y<520));
 assert(h.some(q=>q.p2.frame===68&&q.p2.toushirouJump?.jumpTimes===2)&&h.some(q=>q.p2.toushirouJump?.phase==="landing"&&q.p2.frame>=73&&q.p2.frame<=77));
 assert(media.actor>30&&media.shadow>0&&h.at(-1).toushirouHeavy.shadowCaptures>=1);
 assert(h.every(q=>q.p2.qi===300&&q.p2.energy===100));
 for(const spec of [[13248,22050,2],[16222,11025,1]])assert.equal(media.sounds.filter(a=>a.join()===spec.join()).length,1);
 if(near){
  assert.equal(hits.length,4);assert(hits.every(q=>q.id==="zh3"&&q.hitType===4&&q.hitVO.power===40&&q.hitVO.hurtType===0&&q.hitRect.width>0&&q.hitRect.height>0));
  assert.deepEqual(hits.map(q=>q.sourceFrame),[440,444,448,452]);
  assert.deepEqual(hits.map(q=>q.hurtVelocity),[-13,-10,-10,-10].map(y=>({x:mirror?6:-6,y})));
  assert.equal(hits[0].hpBefore,1000);
  assert(hits.every((q,i)=>q.hpAfter===1000-(i+1)*40));
  assert.equal(media.sounds.filter(a=>a[0]===16128).length,hits.length);assert(media.magic>0);
  assert(h.some(q=>q.p1.active==="hurt"&&q.p1.y<570));
 }else{assert.equal(hits.length,0);assert.equal(media.magic,0);assert.equal(h.at(-1).p1.hp,1000);}
}
