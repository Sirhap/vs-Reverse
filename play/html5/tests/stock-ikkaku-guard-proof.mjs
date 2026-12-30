import assert from "node:assert/strict";
export async function proveIkkakuGuard(p,c,read,wait){
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze&&w.f.p2.qi===300,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const guard=()=>wait(w=>w.f.p2.active==="ikkaku-guard"&&w.f.p2.frame===838&&w.f.p2.ikkakuDefense.active&&w.f.p2.ikkakuDefense.grant&&!w.f.p2.ikkakuDefense.hiting,"authored guard F838");
 async function melee(){
  let w=await wait(ready,"idle");const dir=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
  await p.keyboard.down(dir);await wait(q=>q.f.p1.facing===(dir==="KeyD"?1:-1)&&Math.abs(q.f.p2.x-q.f.p1.x)<=30,"P1 actual melee");await p.keyboard.up(dir);await wait(ready,"melee idle");
 }
 async function swing(){
  await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.active==="attack"&&[129,130].includes(w.f.p1.frame),"P1 true J start",4);await p.keyboard.up("KeyJ");
  return wait(w=>w.f.contacts?.some(h=>h.attacker==="p1"&&h.target==="p2"),"native contact");
 }
 await melee();
 await p.keyboard.down("ArrowDown");let w=await guard();
 const frontTick=w.f.tick,energy=w.f.p2.energy,pcmMark=await p.evaluate(()=>chadObserved.formats.length);
 assert(w.f.p2.facing===(w.f.p1.x<w.f.p2.x?-1:1));
 w=await swing();
 const block=w.f.contacts.find(h=>h.attacker==="p1"&&h.target==="p2");
 assert.deepEqual([block.kind,block.hpBefore,block.hpAfter,block.energyCost,block.effectType],["block",1000,998,8,1]);assert.equal(w.f.p2.energy,energy-8);
 assert(w.f.ikkakuGround.effects.some(e=>e.source===603));
 await wait(z=>!z.f.p2.ikkakuDefense.hiting,"guard hit hold completed");
 await p.keyboard.up("ArrowDown");await wait(z=>z.f.p2.frame===842,"source guard recovery");await wait(ready,"recover front");
 const front=await rows(frontTick),pcm=await p.evaluate(i=>chadObserved.formats.slice(i),pcmMark);
 assert(pcm.some(f=>f.join()==="13750,22050,1"));assert(front.some(r=>r.p2.frame===842));
 const impact=front.findIndex(r=>r.contacts?.some(h=>h.kind==="block"&&h.target==="p2")),cd=front.slice(impact).filter(r=>r.p2.active==="ikkaku-guard").map(r=>r.p2.energyCooldown);
 assert(cd.length>4&&cd[0]===24);assert(cd.slice(1).every((v,i)=>cd[i]-v>=0&&cd[i]-v<=1),JSON.stringify(cd));
 console.log(JSON.stringify({front:[block.hpBefore,block.hpAfter,block.energyBefore,block.energyAfter],guardPCM:pcm.filter(x=>x[0]===13750),cooldown:[...new Set(cd)],recovery:842}));
 await melee();await p.keyboard.down("ArrowDown");w=await guard();
 const turn=w.f.p1.x<w.f.p2.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(turn);await wait(z=>z.f.p2.facing===(turn==="ArrowRight"?1:-1)&&z.f.p2.ikkakuDefense.active,"true guard rear facing");await p.keyboard.up(turn);
 w=await guard();const rearTick=w.f.tick;w=await swing();
 const rear=w.f.contacts.find(h=>h.attacker==="p1"&&h.target==="p2");
 assert.deepEqual([rear.kind,rear.hpBefore,rear.hpAfter],["hit",1000,960]);await p.keyboard.up("ArrowDown");
 await wait(ready,"real rear hurt recovery");console.log(JSON.stringify({rear:[rear.hpBefore,rear.hpAfter],kind:rear.kind,source:rear.sourceFrame}));
 w=await read();const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>300&&z.f.p2.facing===(away==="ArrowRight"?1:-1),"guard cancel remote");await p.keyboard.up(away);await wait(ready,"remote idle");
 for(const [button,first,last] of [["Numpad1",302,362],["Numpad4",408,438]]){
  await p.keyboard.down("ArrowDown");w=await guard();const t=w.f.tick;
  await p.keyboard.down(button);await wait(z=>z.f.p2.active==="ikkaku-direction"&&z.f.p2.frame>=first&&z.f.p2.frame<=first+2,"guard directly to "+button);
  await p.keyboard.up(button);await p.keyboard.up("ArrowDown");await wait(ready,"directions restored");
  const h=await rows(t),i=h.findIndex(r=>r.p2.active==="ikkaku-direction");
  assert(i>0&&h[i-1].p2.active==="ikkaku-guard");assert(!h.some(r=>r.contacts?.some(x=>x.attacker==="p2")));
  console.log(JSON.stringify({guardCancel:button,source:[h[i-1].p2.frame,h[i].p2.frame],end:last,whiff:true}));
 }
 await p.keyboard.down("ArrowDown");w=await guard();const t=w.f.tick;
 await p.keyboard.down("Numpad5");w=await wait(z=>[727,728].includes(z.f.ikkakuBishaClock?.frame),"guard directly to SI");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 assert.equal(w.f.p2.qi,0);assert.equal(w.f.ikkakuBishaClock.from,"防御");
 await wait(z=>z.f.ikkakuBishaClock?.frame===771,"guard SI end cut-in");await wait(z=>z.f.p2.pose==="idle"&&!z.f.freeze,"guard SI end");
 const h=await rows(t),i=h.findIndex(r=>r.ikkakuBishaClock?.frame===727);
 assert(i>0&&h[i-1].p2.active==="ikkaku-guard");assert(!h.some(r=>r.contacts?.some(x=>x.attacker==="p2")));
 console.log(JSON.stringify({guardSI:[h[i-1].p2.frame,h[i].p2.frame],whiff:true}));
}
