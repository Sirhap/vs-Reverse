import assert from "node:assert/strict";

export async function practiceDirection({p,rows,touch,wait,read,mirror,near,route}){
 const down=route==="down",branch=route==="branch",start=down?215:249,key=down?"ArrowDown":"ArrowUp";
 const t=(await read()).f.tick;
 const media0=await p.evaluate(()=>({...toushirouObserved,formats:toushirouObserved.formats.length,sounds:null}));
 async function strike(dir,entry,useTouch=false){
  if(dir)await p.keyboard.down(dir);
  if(useTouch)await touch(true);else await p.keyboard.down("Numpad1");
  await wait(w=>[entry,entry+1].includes(w.f.p2.frame),"direction input "+entry,4);
  if(useTouch)await touch(false);else await p.keyboard.up("Numpad1");
  if(dir)await p.keyboard.up(dir);
 }
 const frame=f=>wait(w=>w.f.p2.frame===f,"original frame "+f,4);
 if(!near){
  await strike(null,148);await frame(156);await strike(null,168);
  if(down){await frame(176);await strike(null,193);await frame(201);}
  else await frame(176);
 }
 await strike(key,start);
 if(branch){
  await frame(262);await strike("ArrowUp",282,true);
 }else if(!down){
  await frame(261);await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
  await frame(262);await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
  await frame(269);await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
  await frame(270);await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
 }
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,"original recover");
 const h=await rows(t),hits=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2");
 const media=await p.evaluate(m=>({draws:toushirouObserved.direction-m.direction,ice:toushirouObserved.ice-m.ice,
   loop:toushirouObserved.loop-m.loop,magic:toushirouObserved.magic-m.magic,sounds:toushirouObserved.formats.slice(m.formats)}),media0);
 const effects=[...new Set(h.flatMap(z=>z.toushirouHeavy.effects.map(e=>e.source)))];
 const flashes=[...new Set(h.flatMap(z=>z.toushirouHeavy.flashes.map(f=>f.color)))];
 const contacts=hits.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter,q.hurtVelocity]);
 const qi=h.filter(z=>z.worldRan&&z.p2.qiDelta).map(z=>[z.p2.frame,z.p2.qiDelta]);
 const freeze=h.flatMap((z,i)=>z.contacts.length?[h.findIndex((r,k)=>k>i&&r.worldRan)-i]:[]);
 console.log(JSON.stringify({route,near,mirror,contacts,effects,flashes,media,qi,freeze,energy:[h[0].p2.energy,h.at(-1).p2.energy],
  frames:[...new Set(h.map(z=>z.p2.frame))],victim:[...new Set(h.map(z=>z.p1.frame))]}));
 assert(media.draws>15);
 for(const [len,ch] of down?[[4007,1],[8116,2]]:[[4507,1],[4130,2],...(branch?[[6765,1],[16029,2]]:[])]){
  assert.equal(media.sounds.filter(x=>x.join()===[len,11025,ch].join()).length,1);
 }
 assert.deepEqual(qi,down?[[216,10]]:branch?[[250,10],[283,10]]:[[250,10]]);
 assert(h.every(z=>z.p2.qi===300&&z.p2.energy===100));
 if(down)assert(flashes.includes(4312815));
 if(branch){
  const i=h.findIndex(z=>[282,283].includes(z.p2.frame));
  assert(i>0&&h[i-1].p2.frame===262&&!h.some(z=>z.p2.frame===265));
  assert.equal(h[i].p2.vecX,16*h[i].p2.facing);
 }else if(!down)assert(h.some(z=>z.p2.frame===270)&&!h.some(z=>z.p2.frame>=282));
 if(!near){
  assert.equal(hits.length,0);assert(!effects.length);assert.equal(h.at(-1).p1.hp,1000);
  assert.equal(media.magic+media.loop+media.ice,0);
  assert(!media.sounds.some(q=>[7423,9216,32128,11635,26262,15296].includes(q[0])));
  const i=h.findIndex(z=>[start,start+1].includes(z.p2.frame));assert(i>0&&h[i-1].p2.frame===(down?201:176));
  return;
 }
 const expected=down?[["kj1",222,5,900]]:branch?[["kj21",260,1,950],["kj21",286,1,900],["kj2",292,8,830]]:[["kj21",260,1,950],["kj2",265,8,880]];
 assert.deepEqual(contacts.map(q=>q.slice(0,4)),expected);
 assert.deepEqual(freeze,expected.map(q=>q[2]===1?3:24));
 for(const n of [11635,26262,15296])assert.equal(media.sounds.filter(q=>q[0]===n).length,1);
 if(down)assert(media.magic>0);
 assert(hits.every(q=>q.hitRect.width>0&&q.hitRect.height>0&&q.hurtVelocity.x===(mirror?1:-1)*({kj1:8,kj21:3,kj2:5})[q.id]));
 assert.equal(hits.at(-1).hurtVelocity.y,down?-10:0);
 assert(effects.includes(down?679:765)&&effects.includes(543)&&effects.includes(261));
 assert.equal(media.sounds.filter(q=>q[0]===(down?9216:32128)).length,1);
 assert.equal(media.sounds.filter(q=>q[0]===7423).length,expected.length-1);
 assert(h.some(z=>z.p1.frame===790)&&h.some(z=>z.p1.frame===814));
 if(!down)assert(media.ice&&media.loop&&flashes.includes(10741237)&&h.some(z=>z.toushirouHeavy.attached?.finished));
}
