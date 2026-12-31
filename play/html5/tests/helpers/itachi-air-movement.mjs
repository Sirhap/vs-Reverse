import assert from "node:assert/strict";
import {XIANSHI_STAGE as stage} from "../../core/xianshi-stage.mjs";
export async function exerciseItachiAirMovement({p,route}){
 const row=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),media=()=>p.evaluate(()=>itachiGroundObserved);
 async function wait(fn,label){for(let i=0;i<250;i++){const r=await row();if(fn(r))return r;await p.clock.runFor(12);}throw Error(label+" "+JSON.stringify(await row()));}
 async function press(){await p.keyboard.down("Numpad2");await p.clock.runFor(25);await p.keyboard.up("Numpad2");await p.clock.runFor(16);}
 const trace=async tick=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),tick);
 const before=await row(),m0=await media();let end;
 if(route==="double"){
  await press();await wait(r=>r.p2.frame===46&&r.p2.vecY<0,"launch");await press(); // early: classic jump not yet regranted
  await wait(r=>r.p2.frame===51&&r.p2.vecY>=0&&r.p2.y<460,"first apex");
  await press();await wait(r=>r.narutoJump?.event==="air-launch"||r.narutoJump?.fx.some(e=>e.key==="air"),"real second launch");
  await wait(r=>r.p2.frame===51&&r.p2.vecY>=0&&r.p2.y<335,"second apex");
  await press();end=await wait(r=>r.p2.pose==="idle"&&r.p2.y===570,"land");
  const rows=await trace(before.tick),air=rows.filter(r=>r.narutoJump?.event==="air-launch"),land=rows.filter(r=>r.narutoJump?.event==="land");
  assert.equal(air.length,1);assert.equal(air[0].narutoJump.jumpTimes,0);assert.equal(land.length,1);
  const alt=Math.min(...rows.map(r=>r.p2.y));assert(alt<335);
  const m=await media(),pcm=m.pcm.slice(m0.pcm.length).map(z=>z[2]);assert.equal(pcm.filter(n=>n===8064).length,2);assert.equal(pcm.filter(n=>n===3990).length,1);
  console.log(JSON.stringify({route,alt,air:air.map(r=>[r.p2.frame,r.p2.y,r.narutoJump]),pcm}));
 }else if(route==="land-j"){
  await press();await wait(r=>[61,62].includes(r.p2.frame)&&r.p2.pose==="jump"&&r.narutoJump?.event==="land","actual street landing");
  await p.keyboard.down("Numpad1");await p.clock.runFor(16);await p.keyboard.up("Numpad1");
  await wait(r=>r.p2.frame===63&&r.p2.pose==="jump","delayed landing setAttack");
  await p.keyboard.down("Numpad1");await wait(r=>r.p2.active==="candidate-j"&&[136,137].includes(r.p2.frame),"landing to first strike");await p.keyboard.up("Numpad1");
  end=await wait(r=>r.p2.pose==="idle"&&r.p2.frame===1,"first strike ended");
  const rows=await trace(before.tick),n=rows.findIndex(r=>r.p2.active==="candidate-j");
  assert(n>0&&[63,64,65].includes(rows[n-1].p2.frame));assert(rows.slice(0,n).some(r=>[61,62].includes(r.p2.frame)&&r.narutoJump?.event==="land"));
  assert(!rows.some(r=>r.p2.active==="itachi-air-j"));assert.equal(rows.filter(r=>r.narutoJump?.event==="land").length,1);
  const pcm=(await media()).pcm.slice(m0.pcm.length);for(const fmt of [[11025,1,8064],[22050,1,3990],[44100,1,8064]])assert.equal(pcm.filter(v=>v.join()===fmt.join()).length,1);
  console.log(JSON.stringify({route,from:rows[n-1].p2.frame,to:rows[n].p2.frame,pcm}));
 }else{
  const roof=stage.floors[1];await p.keyboard.down("ArrowRight");await wait(r=>r.p2.x>roof.xFrom+21,"under right roof");await p.keyboard.up("ArrowRight");await wait(r=>r.p2.pose==="idle","idle under roof");
  await press();await wait(r=>r.p2.y<roof.y-4,"above roof");await wait(r=>r.p2.pose==="idle"&&Math.abs(r.p2.y-roof.y)<.01,"real roof");
  const roofTick=(await row()).tick;await p.keyboard.down("ArrowDown");await press();await p.keyboard.up("ArrowDown");
  end=await wait(r=>r.p2.pose==="idle"&&r.p2.y===570,"drop to main floor");const rows=await trace(roofTick);
  assert(rows.some(r=>r.narutoJump?.event==="drop")&&rows.every(r=>r.narutoJump?.event!=="air-launch"));
  const m=await media(),pcm=m.pcm.slice(m0.pcm.length).map(z=>z[2]);assert.equal(pcm.filter(n=>n===8064).length,1);assert.equal(pcm.filter(n=>n===3990).length,2);
  console.log(JSON.stringify({route,roof:roof.y,frames:[...new Set(rows.map(r=>r.p2.frame))],pcm}));
 }
 const m=await media(),draws=m.jumpDraws.map((n,i)=>n-m0.jumpDraws[i]);assert(draws[0]>0&&draws[2]>0);assert.equal(draws[1]>0,route==="double");console.log("original #181/#172/#196 canvas draws",draws);
 assert.equal(end.p2.energy,100);assert.equal(end.p1.hp,1000);
}
