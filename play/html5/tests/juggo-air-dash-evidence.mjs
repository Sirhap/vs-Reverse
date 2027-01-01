import assert from "node:assert/strict";
export async function verifyJuggoAirDash({p,wait,read,rows,ready,mirror,route,touch}){
 const K="Numpad2",L="Numpad3",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),to=async(fn,msg)=>(await wait(w=>fn(w.f),msg,8)).f;
 const dashOn=()=>mirror?touch(true,L):down(L),dashOff=()=>mirror?touch(false,L):up(L);
 const brake=route==="brake",safe=route==="motion",probe=brake||safe,face=mirror?1:-1;
 await wait(ready,"dash ready");
 const walk=async(key,fn)=>{await down(key);await to(fn,key);await up(key);await wait(ready,"settle");};
 if(probe){await walk("ArrowLeft",f=>f.p2.x-f.p1.x<=(brake?190:130));if((await read()).f.p1.facing!==1)await walk("KeyD",f=>f.p1.facing===1&&f.p1.pose==="walk");}
 else await walk(face===1?"ArrowRight":"ArrowLeft",f=>f.p2.facing===face&&f.p2.pose==="walk");
 const from=(await read()).f,mark=await p.evaluate(()=>{const m=juggoObserved,draw=CanvasRenderingContext2D.prototype.drawImage;m.dashActor=[];m.dashFx=[];
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"&&im.width===53&&im.height===98)m.dashActor.push([args[1],this.globalAlpha]);if(this.canvas.id==="duel"&&im.width===69&&im.height===1028)m.dashFx.push(args[1]);return draw.call(this,im,...args);};return m.formats.length;});
 if(!probe){await dashOn();await p.clock.runFor(180);await dashOff();assert((await rows(from.tick)).every(r=>r.p2.active!=="dash"&&r.p2.energy===100));}
 await down(K);await to(f=>f.p2.frame===49,"single K");await up(K);
 if(probe){await to(f=>f.p2.frame===54&&f.p2.vecY===0,"apex");await to(f=>f.p2.frame===54&&f.p2.y>=540&&f.p2.y<560,"low descent");}
 else {await to(f=>f.p2.frame===54,"horizontal air grant");
  if(mirror)await down("ArrowUp");else {const before=(await read()).f;await down("ArrowDown");await dashOn();await p.clock.runFor(80);await dashOff();await up("ArrowDown");assert((await rows(before.tick)).every(r=>r.p2.active!=="dash"&&r.p2.energy===100));}
 }
 await dashOn();const launch=await to(f=>f.p2.active==="dash"&&f.p2.frame===27,"ordinary L");await dashOff();
 if(mirror)await up("ArrowUp");assert.equal(launch.p2.energy,70);assert.equal(launch.p2.juggoDash.airHits,1);
 if(probe){
  await to(f=>f.p2.active==="dash"&&f.p2.frame===(brake?33:30),"P1 windup");await down("KeyJ");await to(f=>f.p1.active==="attack","P1 J");await up("KeyJ");
  if(brake){const contact=await to(f=>f.p2.active==="candidate-hurt"||f.p2.active==="move","brake impact");console.log(JSON.stringify({contact:contact.p2,hits:contact.contacts,from:from.p2,probe:(await rows(from.tick)).filter(r=>[131,132].includes(r.p1.frame)||r.contacts.length).map(r=>[r.p1.frame,r.p1.x,r.p2.frame,r.p2.x,r.p2.y,r.p2.juggoDash?.phase])}));assert.equal(contact.p2.hp,960);assert.equal(contact.p2.frame,1085);assert.equal(contact.p2.juggoDash?.phase,"hurt");assert.deepEqual([contact.p2.juggoAirHurt?.jumpTimes,contact.p2.juggoAirHurt?.airHitTimes],[0,1]);}
  await wait(ready,"probe recovery");
 }else{
  await to(f=>f.p2.active==="dash"&&f.p2.frame===36,"native brake");
  await to(f=>f.p2.active==="move"&&f.p2.frame===59,"native fall");await dashOn();await to(f=>f.p2.pose==="idle","spent L refuses until floor");await dashOff();
 }
 const h=await rows(from.tick),active=h.filter(r=>r.p2.active==="dash"),stop=active.find(r=>r.p2.frame===36),events=h.flatMap(r=>r.juggoChainFx?.dashShadow?.events??[]),media=await p.evaluate(n=>({actor:juggoObserved.dashActor.length,shadows:juggoObserved.dashActor.filter(x=>x[1]<.99).length,fx:juggoObserved.dashFx.length,pcm:juggoObserved.formats.slice(n)}),mark),hits=h.flatMap(r=>r.contacts);
 console.log(JSON.stringify({route,mirror,frames:[...new Set(active.map(r=>r.p2.frame))],launch:launch.p2,stop:stop?.p2,end:h.at(-1).p2,events,media,hits}));
 assert.deepEqual([launch.p2.juggoDash.raw,launch.p2.juggoDash.damper,launch.p2.juggoDash.cross,launch.p2.juggoDash.hurt,launch.p2.juggoDash.jumps,launch.p2.actionState],[17.5*face,0,true,false,0,15]);
 assert(stop);assert.deepEqual([stop.p2.juggoDash.raw,stop.p2.juggoDash.damper,stop.p2.juggoDash.cross,stop.p2.juggoDash.hurt,stop.p2.actionState],[17.5*face,8.75,false,true,0]);
 assert(active.filter(r=>r.p2.frame<36).every(r=>r.p2.juggoDash.hurt===false&&r.p2.hp===1000&&r.p2.y===launch.p2.y));
 assert(media.actor>0&&media.shadows>0&&media.fx>0&&media.pcm.filter(x=>x.join()==="17952,22050,1").length===1);
 assert(events.some(e=>e.type==="shadow-start"&&e.frame===27&&e.rgbOffset.join()==="100,40,0"));
 assert(events.some(e=>e.type==="shadow-stop"&&(brake?e.frame>=36&&e.frame<40:e.frame===40)));
 assert.equal(h.at(-1).juggoChainFx.dashLaunches,1);
 if(brake){assert.deepEqual(hits.map(q=>[q.attacker,q.target,q.hitType,q.hpAfter,q.hurtVelocity]),[["p1","p2",1,960,{x:3,y:-3}]]);}
 else assert(!hits.length);
 if(safe){
  const probeRows=h.filter(r=>[131,132].includes(r.p1.frame)&&r.p2.active==="dash"&&r.p2.frame<36);
  const intersects=await p.evaluate(async ps=>{
   const {loadOriginalArcadeCandidateDash}=await import("./core/original-arcade-candidate-dash.mjs");
   const {readStockFirstJFrame}=await import("./core/stock-first-j.mjs");const {stockSecondJWorldRect,stockSecondJIntersection}=await import("./core/stock-second-j.mjs");
   const pack=await loadOriginalArcadeCandidateDash({id:"juggo"});try{return ps.map(({p1,p2})=>{const b=pack.body(p2),a=stockSecondJWorldRect(readStockFirstJFrame("ichigo",p1.frame).attack,p1);return b&&stockSecondJIntersection(a,{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});});}finally{pack.dispose();}
  },probeRows.map(r=>({p1:r.p1,p2:r.p2})));
  console.log(JSON.stringify({motionProbe:probeRows.map(r=>[r.p1.frame,r.p2.frame,r.p2.x,r.p2.y]),intersects}));assert(intersects.some(Boolean));
 }
}
