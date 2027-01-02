import assert from "node:assert/strict";
export async function verifyKenshinAir({p,hold,read,wait}){
 const idle=()=>wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p2.pose==="idle","recovered before jump");
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 const start=(await idle()).f.tick;
 await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.frame===53,"Kenshin midair");
 await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.frame===64,"first land callback",5);
 await hold("Numpad1",100);
 await p.clock.runFor(650);
 const land=await rows(start),frames=[...new Set(land.map(r=>r.p2.frame))];
 console.log(JSON.stringify({land:frames}));
 assert(frames.includes(65)&&frames.includes(158)&&!frames.includes(67),"delayed landing grant should accept real J before F68");
 const jump=(await idle()).f.tick;
 await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.frame===53,"first jump");await p.keyboard.up("Numpad2");
 await p.clock.runFor(200);await hold("Numpad2",250);
 await p.clock.runFor(1400);const ticks=await rows(jump);
 const launches=ticks.filter((r,i)=>r.p2.frame===48&&ticks[i-1]?.p2.frame!==48);
 console.log(JSON.stringify({jumps:launches.map(r=>[r.p2.y,r.p2.vecY])}));
 assert.equal(launches.length,2);assert(launches[1].p2.y<440);
 await idle();
}
