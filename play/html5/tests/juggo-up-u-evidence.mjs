import assert from "node:assert/strict";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
export async function checkJuggoUpU({p,read,wait,ready,rows,touch,mirror,route}){
 const controls=p.locator('#local-duel-controls [data-key="Numpad4"]');assert(await controls.isVisible());
 const j=async(label)=>{await p.keyboard.down("Numpad1");await wait(w=>({"砍1":[120,121],"砍2":[138,139],"砍3":[162,163]}[label]).includes(w.f.p2.frame),"P2 "+label,4);await p.keyboard.up("Numpad1");};
 if(route==="startup-void"||route==="air-interrupt"){
  await wait(ready,"original fighters ready");
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<=37&&w.f.p2.facing===-1,"near and facing",4);
  await p.keyboard.up("ArrowLeft");await wait(ready,"real stand");
  const pre=(await read()).f;await p.keyboard.down("KeyJ");
  // Source P1 #642 F131-132 is the probe; offset input against genuine P2 frames.
  await wait(w=>w.f.p1.frame===(route==="startup-void"?130:127)||route==="air-interrupt"&&w.f.p1.frame===128,"signed P1 strike startup",3);
  await p.keyboard.up("KeyJ");await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");
  await wait(w=>w.f.juggoUpU,"real W+U admission",4);await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
  await wait(w=>ready(w),"real interruption/resume and training recovery");const h=await rows(pre.tick),probe=h.filter(s=>[131,132].includes(s.p1.frame)),hit=h.flatMap(s=>s.contacts??[]).filter(c=>c.attacker==="p1"&&c.target==="p2");
  const fall=h.filter(s=>s.p2.active==="candidate-hurt"||s.p2.pose==="jump").map(s=>[s.p2.active,s.p2.frame,s.p2.y]);
  console.log(JSON.stringify({route,probe:probe.map(s=>[s.p1.frame,s.p2.frame,s.juggoUpU?.body??null]),hit:hit.map(c=>[c.id,c.hpAfter]),fall,nativeEnd:[h.at(-1).p2.frame,h.at(-1).p2.y]}));
  assert(probe.length);if(route==="startup-void"){
   assert(probe.some(z=>z.juggoUpU&&z.p2.frame<=468&&!z.juggoUpU.body));assert.deepEqual(hit,[]);assert(h.some(z=>z.juggoUpU?.frame===475));
  }else{assert(hit.some(c=>c.kind==="hit"&&c.id==="k1"&&c.hpAfter===960));assert(!h.some(z=>z.juggoUpU?.frame===475));assert(fall.some(v=>v[0]==="candidate-hurt"&&v[2]<570));const first=h.find(z=>z.p2.active==="candidate-hurt"),resume=h.find(z=>z.tick>first.tick&&z.p2.active==="move");assert(resume);assert.equal(resume.p2.actionState,0,"first true hurtResume restores native actionState");
   assert(h.some(z=>z.tick>first.tick&&z.p2.active==="candidate-hurt"&&z.p2.y<first.p2.y),"airborne normal hurt keeps its original upward velocity");
   assert(resume.p2.y===570?resume.p2.frame===1:resume.p2.pose==="jump"&&resume.p2.frame===59,"no ground pose suspended above the floor");}
  assert.equal(h.at(-1).p2.y,570);return;
 }
 for(const near of route==="stock"?[false,true]:[true]){
  await wait(ready,"both native fighters ready");const r=(await read()).f,dir=r.p2.x>r.p1.x?"ArrowLeft":"ArrowRight",away=dir==="ArrowLeft"?"ArrowRight":"ArrowLeft",key=near?dir:away,face=key==="ArrowLeft"?-1:1;
  await p.keyboard.down(key);await wait(w=>(near?Math.abs(w.f.p1.x-w.f.p2.x)<=40:Math.abs(w.f.p1.x-w.f.p2.x)>230)&&w.f.p2.facing===face,"true spacing",4);
  if(route!=="walk"){await p.keyboard.up(key);await wait(ready,"natural stand");}
  const pre=(await read()).f,{tick:t}=pre,start=await p.evaluate(()=>({draw:juggoObserved.up,pcm:juggoObserved.formats.length}));
  if(route==="chain"){await j("砍1");await wait(w=>w.f.p2.frame===126,"F126");await j("砍2");await wait(w=>w.f.p2.frame===147,"F147");await j("砍3");await wait(w=>w.f.p2.frame===174,"J3 WU grant",4);}
  await p.keyboard.down("ArrowUp");if(mirror)await touch(true,"Numpad4");else await p.keyboard.down("Numpad4");
  await wait(w=>w.f.juggoUpU,"native upper",4);if(mirror)await touch(false);else await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");if(route==="walk")await p.keyboard.up(key);
  await wait(w=>w.f.p2.active==="move"&&w.f.p2.pose==="jump","native fall resume",6);
  await wait(w=>ready(w),"natural return, including real landing");
  const h=await rows(t),u=h.filter(z=>z.juggoUpU),h1=h.flatMap(s=>s.contacts??[]).filter(q=>q.attacker==="p2"&&["zh3","zh32"].includes(q.id)),m=await p.evaluate(b=>({draw:juggoObserved.up-b.draw,pcm:juggoObserved.formats.slice(b.pcm)}),start);
  const shapes=[...new Set(h.flatMap(s=>(s.juggoChainFx?.effects??[]).map(o=>o.source)))],fall=h.find(s=>s.p2.pose==="jump"&&s.p2.active==="move"&&s.tick>u.at(-1).tick),settled=h.at(-1).p2,land=h.find(s=>s.p2.y===settled.y&&s.tick>fall?.tick&&s.p2.frame>=64&&s.p2.frame<=65);
  console.log(JSON.stringify({route,near,from:u[0]?.juggoUpU.from,range:[u[0]?.p2.frame,u.at(-1)?.p2.frame],ys:[u[0]?.p2.y,Math.min(...u.map(z=>z.p2.y)),u.at(-1)?.p2.y],fall:fall?.p2,land:land?.p2.frame,landingPhase:land?.juggoAnimation,draw:m.draw,contacts:h1,shapes,pcm:m.pcm}));
  assert(m.draw>14&&u.length>10);assert.equal(u[0].juggoUpU.from,route==="walk"?"walk":route==="chain"?"砍3":"idle");
  assert(u.some(z=>z.p2.frame===467&&!z.juggoUpU.body));assert(u.filter(z=>z.p2.frame<=468).every(z=>!z.juggoUpU.body));assert(u.filter(z=>z.p2.frame>=469).every(z=>z.juggoUpU.body));assert(u.some(z=>z.p2.frame===478&&z.juggoUpU.shadow)&&u.some(z=>z.p2.frame===480&&!z.juggoUpU.shadow));
  assert(Math.min(...u.map(z=>z.p2.y))<505);assert.equal(fall?.p2.frame,59);assert(land);assert(settled.y===stage.playerBottom||stage.floors.some(q=>q.y===settled.y&&settled.x>q.xFrom&&settled.x<q.xTo));assert.equal(land.p2.frame,64+Number(land.juggoAnimation));assert(h.some(z=>z.juggoChainFx.captures>0));
  for(const n of [8096,4130])assert(m.pcm.some(x=>x.join()===[n,11025,1].join()));
  if(!near){assert.deepEqual(h1,[]);assert(!shapes.includes(651));continue;}
  if(route==="chain")assert(h.some(z=>z.contacts.some(c=>c.id==="k3"&&c.hpAfter===840)));
  assert.deepEqual(h1.map(q=>[q.id,q.hitType,q.hpBefore-q.hpAfter]),[["zh3",3,100],["zh32",0,80]]);assert.equal(h1[1].hpAfter,route==="chain"?660:820);
  const pauses=h.filter(z=>z.contacts.some(q=>q.attacker==="p2"&&["zh3","zh32"].includes(q.id))).map(z=>{let n=0;while(h.some(v=>v.tick===z.tick+n+1&&!v.worldRan))n++;return n;});assert.deepEqual(pauses,[23,0]);
  assert(shapes.includes(651)&&shapes.includes(280)&&shapes.includes(246));assert.deepEqual(h1.map(q=>q.hurtVelocity),[{x:10*face,y:route==="chain"?-13:-16},{x:-15*face,y:10}]);
 }
}
