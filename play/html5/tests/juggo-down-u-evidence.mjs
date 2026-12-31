import assert from "node:assert/strict";
export async function checkJuggoDownU({p,read,wait,ready,rows,touch,mirror,route}){
 await wait(ready,"both original actors");
 const before=(await read()).f,inward=before.p2.x>before.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowLeft"?"ArrowRight":"ArrowLeft",direction=route==="miss"?away:inward;
 const face=direction==="ArrowLeft"?-1:1;
 await p.keyboard.down(direction);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===face&&(route==="miss"?Math.abs(w.f.p2.x-w.f.p1.x)>260:Math.abs(w.f.p2.x-w.f.p1.x)<(route==="interrupt"?33:171)),"current face",4);
 if(route!=="walk-denied"){await p.keyboard.up(direction);await wait(ready,"original stand");}
 if(route==="interrupt"){await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing!==face,"caster turns away",4);await p.keyboard.up(away);await wait(ready,"real backwards actor");}
 const base=(await read()).f,mark=await p.evaluate(()=>({draw:juggoObserved.down,pcm:juggoObserved.formats.length}));
 await p.keyboard.down("ArrowDown");if(mirror)await touch(true,"Numpad4");else await p.keyboard.down("Numpad4");
 if(route==="walk-denied"){await p.clock.runFor(120);await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");await p.keyboard.up(direction);const h=await rows(base.tick);assert(!h.some(v=>v.juggoDownU||v.juggoAttackers?.length));return;}
 await wait(w=>!!w.f.juggoDownU,"genuine down U admitted",4);if(mirror)await touch(false);else await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
 if(route==="interrupt"){
  await wait(w=>w.f.juggoAttackers?.some(q=>q.symbol===213),"first real independent tu",4);await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.active==="attack","actual P1 hits caster",4);await p.keyboard.up("KeyJ");
 }
 await wait(w=>w.f.p2.active==="move"&&w.f.p2.pose==="idle","actual root exit");await p.clock.runFor(1050);
 const h=await rows(base.tick),cast=h.filter(s=>s.juggoDownU),frames=[...new Set(cast.map(s=>s.p2.frame))],all=h.flatMap(s=>s.juggoAttackers??[]),tu=all.filter(q=>q.symbol===213),ku=all.filter(q=>q.symbol===220),hits=h.flatMap(s=>s.contacts??[]).filter(c=>[213,220].includes(c.detachedSymbol)),media=await p.evaluate(b=>({draw:juggoObserved.down-b.draw,pcm:juggoObserved.formats.slice(b.pcm)}),mark);
 console.log(JSON.stringify({route,frameRange:[frames[0],frames.at(-1)],follow:frames.includes(415),tu:[tu[0],tu.at(-1)],ku:[ku[0],ku.at(-1)],bow:tu.some(q=>q.frame>=70),hits:hits.map(c=>[c.id,c.kind,c.hpBefore,c.hpAfter,c.sourceFrame,c.sourceQi?.gain]),media,fx:[...new Set(h.flatMap(s=>s.juggoChainFx?.effects??[]).map(o=>o.source))],late:h.at(-1).juggoAttackers}));
 assert(tu.length&&media.draw>15);const n=(size,ch=1)=>media.pcm.filter(q=>q.join()===[size,11025,ch].join()).length;assert.equal(n(3975,2),1);assert.equal(n(10131),1);assert.equal(n(9520),1);
 assert.equal(base.p2.energy,100);assert.equal(h.at(-1).p2.energy,100);
 if(route==="interrupt"){assert(h.some(v=>v.contacts.some(c=>c.attacker==="p1"&&c.target==="p2"&&c.kind==="hit"&&c.id==="k1"&&c.hpAfter===960)));assert(h.some(v=>v.p2.active==="candidate-hurt"&&v.juggoAttackers?.some(q=>q.symbol===213)));assert(!ku.length&&!frames.includes(415));assert(tu.some(q=>q.frame===49));return;}
 if(route==="miss"){assert.deepEqual(hits,[]);assert(!ku.length&&!frames.includes(415));assert(tu.some(q=>q.frame===49));assert.equal(n(6345),0);return;}
 assert.deepEqual(hits.map(q=>[q.id,q.hitType,q.hpBefore,q.hpAfter,q.sourceFrame]),[["zh21",2,1000,990,378],["zh21",2,990,980,378],["zh2",3,980,930,378],["zh22",7,930,810,425]]);
 for(const q of hits)assert(Math.abs(q.sourceQi.gain-q.hitVO.power*.13)<1e-8&&q.sourceQi.after===300);
 const delays=h.filter(z=>z.contacts.some(c=>[213,220].includes(c.detachedSymbol))).map(z=>{let n=0;while(h.some(v=>v.tick===z.tick+n+1&&!v.worldRan))n++;return n;});assert.deepEqual(delays,[2,2,23,23]);
 assert(tu[0].frame===2&&tu.at(-1).frame===77&&ku[0].frame===2&&ku.at(-1).frame===17&&!h.at(-1).juggoAttackers.length);assert.equal(ku[0].y,493.4);
 assert(h.some(v=>v.juggoChainFx?.attached));for(const id of [651,825,543,261])assert(h.some(v=>v.juggoChainFx.effects.some(e=>e.source===id)));
 assert(hits.some(c=>c.id==="zh21"&&c.hpBefore-c.hpAfter===10));assert(hits.some(c=>c.id==="zh2"&&c.hpBefore-c.hpAfter===50));assert(frames.includes(415));assert(ku.length&&ku.some(q=>q.frame>=6)&&tu.some(q=>q.frame===70));assert(hits.some(c=>c.id==="zh22"&&c.hpBefore-c.hpAfter===120));assert.equal(n(6345),1);assert.equal(n(11520),1);
}
