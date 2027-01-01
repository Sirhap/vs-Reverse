import assert from "node:assert/strict";

// A held K must not spend jump #2 at the early quick-jump callback in
// classic mode. The reusable K grant arrives five animations after F56.
export async function verifyByakuyaJump({p,wait,read,rows,cdp,ready}){
 const K="Numpad2",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const tap=async(t,keys=[])=>{
  const touchPoints=await Promise.all(keys.map(async(k,i)=>{
   const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(r?.height);
   return {id:i+1,x:r.x+r.width/2,y:r.y+r.height/2};
  }));
  await cdp.send("Input.dispatchTouchEvent",{type:t,touchPoints});
 };
 const start=(await wait(ready,"ready for two jumps")).f;
 const mark=await p.evaluate(()=>{
  const m=byakuyaObserved;m.air172=0;
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"&&image.width===111&&image.height===101&&this.globalCompositeOperation==="lighter")m.air172++;
   return draw.call(this,image,...args);
  };
  return m.formats.length;
 });
 await down(K);
 await wait(w=>w.f.p2.frame===56,"first apex",8);
 await wait(w=>w.f.p2.pose==="idle","held through landing",12);await up(K);
 const h=await rows(start.tick),events=h.filter(r=>r.narutoJump.event);
 const peak=Math.min(...h.map(r=>r.p2.y));
 const media=await p.evaluate(n=>({draws:byakuyaObserved.air172,pcm:byakuyaObserved.formats.slice(n)}),mark);
 console.log(JSON.stringify({jump:events.map(r=>[r.narutoJump.event,r.p2.frame,r.narutoJump.jumpTimes,r.p2.y]),peak,media}));
 const launches=events.filter(r=>r.narutoJump.event.endsWith("launch"));
 assert.deepEqual(launches.map(r=>[r.narutoJump.event,r.narutoJump.jumpTimes,r.p2.frame,r.p2.vecY]),[["launch",1,51,-15],["air-launch",0,51,-15]]);
 const second=launches[1];
 assert.equal(second.tick-h.find(r=>r.p2.frame===56).tick,12);
 assert(second.narutoJump.fx.some(q=>q.key==="air"&&q.seat===2));
 assert(Math.abs(peak-338.4)<1e-6&&media.draws>0);
 assert.deepEqual(media.pcm,[[8064,11025,1],[8064,11025,1],[3990,22050,1]]);
 assert.equal(events.find(r=>r.narutoJump.event==="land").narutoJump.jumpTimes,2);
 // Down+K on main floor has no effect. Then reach the actual right roof and drop.
 const drop=()=>tap("touchStart",["ArrowDown",K]),release=()=>tap("touchEnd");
 await p.clock.runFor(65);await drop();await p.clock.runFor(175);await release();
 assert((await rows(h.at(-1).tick)).every(r=>r.p2.pose==="idle"&&r.p2.y===570));
 await down("ArrowRight");await wait(w=>w.f.p2.x>760,"right roof",8);await up("ArrowRight");await wait(ready,"below roof");
 await tap("touchStart",[K]);await wait(w=>w.f.p2.frame===51,"single jump",6);await release();
 const roof=(await wait(w=>ready(w)&&w.f.p2.y<500,"stand on roof",10)).f;
 await drop();await wait(w=>w.f.p2.frame===61&&w.f.p2.y>roof.p2.y,"roof drop",6);await release();
 await wait(ready,"bottom",8);
 const fall=await rows(roof.tick);
 assert(Math.abs(roof.p2.y-492.2)<1e-6);
 assert(fall.some(r=>r.p2.frame===61&&Math.abs(r.p2.y-493.2)<1e-6));
 const history=await rows(start.tick);
 assert(history.every(r=>r.p2.hp===1000&&r.p1.hp===1000&&r.p2.qi===300&&r.p2.energy===100&&!r.contacts.length));
 const touches=await p.evaluate(()=>byakuyaObserved.directionTouches);
 assert(touches.includes(K)&&touches.includes("ArrowDown"));
 assert(fall.some(r=>r.narutoJump.event==="drop"&&r.p2.vecY===5&&r.narutoJump.jumpTimes===0));
 assert(!fall.some(r=>r.narutoJump.event?.endsWith("launch")));
 assert.equal(fall.at(-1).p2.y,570);
 console.log(JSON.stringify({roof:roof.p2.y,drop:fall.filter(r=>r.narutoJump.event).map(r=>[r.narutoJump.event,r.p2.frame,r.p2.y])}));
}
