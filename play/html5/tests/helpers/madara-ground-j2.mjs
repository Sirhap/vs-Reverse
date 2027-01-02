import assert from "node:assert/strict";
const trace=p=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),countAudio=p=>p.evaluate(()=>rooftopObserved.formats.filter(v=>v.join()==="44100,1,8064").length);
export async function verifyMadaraJ2({p,wait,read,hold,reverse=false}){
 const first=await read(),begin=first.f.tick,audio=await countAudio(p);
 assert.equal(first.f.p2.pose,"idle");
 if(!reverse){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","Madara physical J1");await p.keyboard.up("Numpad1");}
 else {await hold("Numpad1",85);await wait(w=>w.f.p2.active==="candidate-j","Madara trusted reverse J1");}
 await wait(w=>w.f.p2.frame===121,"Madara F121 opens ordinary chained J2");
 if(!reverse){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===132&&w.f.p2.active==="candidate-j","Madara physical independent J2 root");await p.keyboard.up("Numpad1");}
 else {await hold("Numpad1",85);await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame>=132&&w.f.p2.frame<=149,"Madara trusted reverse J2");}
 await wait(w=>w.f.p2.pose==="idle","Madara J2 F150 returns original idle");
 const rows=(await trace(p)).filter(r=>r.tick>=begin);
 const at=f=>rows.find(r=>r.p2.frame===f)?.p2;
 const hits=rows.flatMap(r=>r.contacts.filter(c=>c.attacker==="p2"));
 assert.equal(at(132)?.vecX,7*first.f.p2.facing);assert.equal(at(135)?.actionState,10);assert.equal(at(147)?.actionState,40);assert(at(149));
 assert.equal(await countAudio(p)-audio,2,"same signed #113 exactly two source events");
 if(reverse){assert.equal(hits.length,0,"real reverse whiff");}else {
  assert.equal(hits.length,2,JSON.stringify(hits));assert.deepEqual(hits.map(c=>[c.hitVO.id,c.hitVO.power,c.hitVO.hitType]),[["k1",30,2],["k2",30,2]]);assert([117,118].includes(hits[0].sourceFrame));assert([135,136].includes(hits[1].sourceFrame));assert.deepEqual(hits.map(c=>[c.hpBefore,c.hpAfter]),[[first.f.p1.hp,first.f.p1.hp-30],[first.f.p1.hp-30,first.f.p1.hp-60]]);
 }
 const end=(await read()).f;assert(Number.isFinite(first.f.p2.energy)&&Number.isFinite(end.p2.energy)&&Number.isFinite(first.f.p2.qi)&&Number.isFinite(end.p2.qi));assert.equal(end.p2.energy,first.f.p2.energy,"ordinary J1/J2 has no direct energy debit");assert(end.p2.qi>=first.f.p2.qi,"ordinary J1/J2 cannot consume qi");
 const art=await p.evaluate(()=>rooftopObserved.madaraJ2Paint??[]);assert(art.some(x=>Math.sign(x)===first.f.p2.facing),"actual J2 signed atlas Canvas draw mirrored");
 console.log(JSON.stringify({madaraJ2:reverse?"trusted-reverse-whiff":"keyboard-chain",facing:first.f.p2.facing,hits:hits.map(c=>[c.hitVO.id,c.sourceFrame,c.hpBefore,c.hpAfter]),qi:[first.f.p2.qi,end.p2.qi],energy:[first.f.p2.energy,end.p2.energy],source:[132,135,147,149].map(f=>[f,at(f)?.vecX,at(f)?.actionState]),audio:2,art:art.length}));
}
