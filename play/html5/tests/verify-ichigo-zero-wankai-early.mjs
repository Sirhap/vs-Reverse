import assert from "node:assert/strict";
export async function verifyIchigoZeroWanKaiEarly({p,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000,trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function upU(){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="zero-ground-projectile","native upward skill");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");}
 await wait(idle,"native zero idle");let a=(await read()).f,away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>120&&w.f.p2.facing===(away==="ArrowRight"?1:-1),"reverse projectile clear space");await p.keyboard.up(away);await wait(idle,"reverse native idle");const tick=(await read()).f.tick;await upU();await wait(w=>w.f.p2.frame===323&&w.f.p2.zeroShots?.some(x=>x.symbol===129),"native jump grant F323 with original detached projectile");
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame===48,"original F323 to F48 windup");await p.keyboard.up("Numpad2");
 await wait(w=>idle(w)&&!w.f.p2.zeroShots?.length,"native jump/child recovery");
 const rows=await trace(tick),jump=rows.find(r=>r.p2.frame===48&&r.p2.pose==="jump");

 assert(rows.some(r=>r.p2.frame===323)&&jump&&rows.some(r=>r.p2.frame===53&&r.p2.vecY===-15)&&rows.some(r=>r.tick>=jump.tick&&r.p2.zeroShots?.some(x=>x.symbol===129)));
 console.log(JSON.stringify({zeroWUJump:true,source:323,entry:48,launch:53,detached:129}));
 const late=(await read()).f.tick;await upU();await wait(w=>w.f.p2.frame===327,"original endAct closes jump grant");await p.keyboard.down("Numpad2");await p.clock.runFor(20);await p.keyboard.up("Numpad2");await wait(w=>idle(w)&&!w.f.p2.zeroShots?.length,"late grant returns");assert(!(await trace(late)).some(r=>r.p2.pose==="jump"));
 console.log(JSON.stringify({zeroWULateJumpRejected:327}));
 await wait(w=>idle(w)&&w.f.p2.qi===300,"full transform charge");
 const no=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===100,"real J1 beyond transform grant");await p.keyboard.down("Numpad2");await p.clock.runFor(20);await p.keyboard.up("Numpad2");await p.keyboard.up("Numpad1");await wait(idle,"late transform request continues original sword");assert(!(await trace(no)).some(r=>r.p2.active==="zero-wankai"));
 console.log(JSON.stringify({zeroLateJWanKaiRejected:100}));
 const yes=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(w=>[98,99].includes(w.f.p2.frame)&&w.f.p2.active==="candidate-j","native early J1 transform grant");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.active==="zero-wankai","native early J+K transformation");await p.keyboard.up("Numpad2");await p.keyboard.up("Numpad1");await wait(w=>idle(w)&&w.f.p2.zeroForm===729,"native early transform to #729");
 const yy=await trace(yes);assert(yy.some(r=>r.p2.zeroWanKai?.from==="j1"&&r.p2.qi===0)&&yy.some(r=>r.p2.zeroForm===729&&r.p2.frame===1121)&&yy.every(r=>r.p2.id==="ichigo_zero"));
 console.log(JSON.stringify({zeroEarlyJWanKai:true,from:yy.find(r=>r.p2.zeroWanKai)?.p2.zeroWanKai.from,actor:729,owner:"ichigo_zero"}));
}
