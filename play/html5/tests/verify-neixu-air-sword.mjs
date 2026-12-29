import assert from "node:assert/strict";
export async function verifyNeixuAirSword({p,read,wait,fighter}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.p2.neixuShots?.length;
 const ix=await p.evaluate(()=>rooftopObserved.formats.length);
 for(const hit of [true,false]){
  await wait(idle,"native recovery");let a=(await read()).f;
  const toward=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight",away=toward==="ArrowLeft"?"ArrowRight":"ArrowLeft";
  if(hit&&Math.abs(a.p2.x-a.p1.x)<135){await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>150,"radius for projectile");await p.keyboard.up(away);await wait(idle,"source stand");}
  const dir=hit?toward:away;await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(dir==="ArrowLeft"?-1:1)&&(hit?Math.abs(w.f.p2.x-w.f.p1.x)<114&&w.f.p2.y===w.f.p1.y:Math.abs(w.f.p2.x-w.f.p1.x)>180),"align native shot");await p.keyboard.up(dir);await wait(idle,"source launch stand");
  const at=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<=w.f.p1.y-25,"native jump");await p.keyboard.up("Numpad2");await p.keyboard.down("Numpad1");
  await wait(w=>w.f.p2.active==="neixu-air"&&w.f.p2.frame>=114&&w.f.p2.frame<=116,"air sword");await p.keyboard.up("Numpad1");
  if(!hit){await wait(w=>w.f.p2.frame===123,"signed F123 air-skill grant");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.frame>=80&&w.f.p2.frame<=82,"sword-to-dive");await p.keyboard.up("Numpad4");}
  await wait(idle,"projectile retired");
  const r=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),at),h=r.flatMap(x=>x.contacts),shots=r.flatMap(x=>x.p2.neixuShots??[]);
  console.log(JSON.stringify({owner:fighter,hit,h,shot:shots.slice(0,15),poses:r.filter(x=>x.p2.frame===119||x.p2.frame===123).map(x=>[x.p1.x,x.p1.y,x.p2.x,x.p2.y,x.p2.frame])}));
  assert(shots.some(s=>s.kind==="tk"&&s.symbol===340&&Math.abs(s.vx)===10&&s.vy===10));assert(shots.some(s=>Math.abs(s.vx)===11&&s.vy===11));assert(r.every(x=>x.p2.id===fighter));
  if(hit)assert.deepEqual(h.map(k=>[k.id,k.detachedSymbol,k.hpAfter,k.hitVO.hurtType]),[["tk",340,950,0]]);
  else {assert.deepEqual(h,[]);const i=r.findIndex(x=>x.p2.frame===80||x.p2.frame===81);assert(i>0&&r[i-1].p2.frame>=123&&r[i-1].p2.frame<128);}
 }
 assert(await p.evaluate(n=>rooftopObserved.formats.slice(n).some(a=>a.join()==="22050,1,11291"),ix));
}
