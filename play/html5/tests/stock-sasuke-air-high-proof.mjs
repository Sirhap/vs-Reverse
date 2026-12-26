import assert from "node:assert/strict";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

// Source F125 re-enters F114 while airborne; prove it in a real no-query training
// session, not by injecting a height or invoking the isolated clock by hand.
export async function proveSasukeAirHighLoop(p,read,wait){
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>748,"right platform approach");
 await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","stand below platform");
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<480,"first roof jump");await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===XIANSHI_STAGE.floors[1].y,"stand on source roof");
 const tick=(await read()).f.tick;
 const before=await p.evaluate(()=>({voices:window.sasukeObserved.sounds.length,air:window.sasukeObserved.airU??0,floor:window.sasukeObserved.floor??0}));
 await p.keyboard.down("ArrowLeft");
 await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.y<401,"first natural jump ascent");
 await wait(w=>w.f.narutoJump?.event==="air-launch"||w.f.narutoJump?.jumpTimes===0,"second natural air launch");
 await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.y<288,"double jump high above ground");
 await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("Numpad4");
 await wait(w=>w.f.p2.active==="sasuke-air-u","real diving air U");
 await p.keyboard.up("Numpad4");

 await wait(w=>w.f.p2.pose==="idle","land and end");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),tick);
 const moves=rows.filter(r=>r.p2.sasukeAirUSource);
 const frames=moves.map(r=>r.p2.frame).filter((x,i,a)=>!i||x!==a[i-1]);
 const media=await p.evaluate(before=>({voices:window.sasukeObserved.sounds.slice(before.voices),air:window.sasukeObserved.airU-before.air,floor:window.sasukeObserved.floor-before.floor}),before);
 assert(media.air>0&&media.floor>0);
 assert.deepEqual(media.voices,[8064,8064,31104,8064,8064,3990,9216]);
 assert(rows.some(r=>r.narutoJump?.fx.some(e=>e.key==="air"&&e.seat===2)));
 assert(moves.some(r=>r.p2.sasukeAirUSource.looped&&r.p2.frame===114&&r.p2.y<570));
 assert(frames.some((x,i)=>x===114&&frames[i-1]===124));
 assert.equal(rows.at(-1).sasukeDownJ.cues.filter(c=>c==="air-u-65").length,2);
 assert(!rows.some(r=>r.contacts?.length));
 assert(moves.some(r=>[126,127].includes(r.p2.frame)&&r.p2.sasukeAirUSource.enteredFloor));
 assert(moves.at(-1).p2.frame===146);
 console.log(JSON.stringify({highLoop:frames,media,minY:Math.min(...rows.map(r=>r.p2.y)),endY:rows.at(-1).p2.y}));
}
