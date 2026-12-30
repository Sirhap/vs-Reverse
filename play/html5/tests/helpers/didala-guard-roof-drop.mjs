import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
export async function exerciseDidalaGuardRoofDrop(p){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const span=(a,b)=>p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[a,b]);
 const advance=async(ms=8)=>{await p.clock.runFor(ms);await sleep(1);};
 const wait=async(fn,label,max=800)=>{for(let i=0;i<max;i++){const r=await read();if(fn(r))return r;await advance();}throw Error(label+" "+JSON.stringify(await read()));};
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p2.frame===1,"native idle");
 const press=async(keys,fn,label)=>{for(const k of keys)await p.keyboard.down(k);const r=await wait(fn,label);for(const k of [...keys].reverse())await p.keyboard.up(k);return r;};
 const guard=async()=>{await p.keyboard.down("ArrowDown");return wait(r=>r.p2.active==="didala-guard"&&r.p2.guarding&&r.p2.frame===886,"actual F886 defend");};
 let g=await guard();assert.equal(g.p2.y,570);await p.keyboard.down("Numpad2");
 const sample=await wait(r=>r.tick>g.tick&&r.p2.k&&r.p2.down,"real floor S+K sampled");await p.clock.runFor(100);await p.keyboard.up("Numpad2");
 const floor=await read(),fs=await span(g.tick,floor.tick);assert(fs.every(r=>r.p2.y===570&&r.p2.active==="didala-guard"&&r.narutoJump.event!=="drop"));assert.equal(floor.p2.energy,g.p2.energy);await p.keyboard.up("ArrowDown");await idle();
 console.log(JSON.stringify({floor:[g.p2.frame,sample.p2.frame,floor.p2.frame],y:floor.p2.y,denied:true,rows:fs.length}));
 await press(["ArrowRight"],r=>r.p2.x>750,"under right original roof");await idle();
 for(const recovered of [false,true]){
  await press(["Numpad2"],r=>r.p2.frame===50,"authentic jump");const roof=await idle();assert(Math.abs(roof.p2.y-492.2)<.01);
  g=await guard();assert.equal(g.p2.y,roof.p2.y);
  if(recovered){await p.keyboard.up("ArrowDown");g=await wait(r=>r.p2.active==="didala-guard"&&r.p2.pose==="guard-recovery"&&r.p2.frame===890,"source F890 retains defense actions until idle");await p.keyboard.down("ArrowDown");}
  assert.equal(g.p2.actionState,20);
  const sound=await p.evaluate(()=>didalaObserved.pcm.length);await p.keyboard.down("Numpad2");
  const drop=await wait(r=>r.narutoJump.event==="drop"&&r.p2.frame===60,"guard-authored S+K must consume native roof drop",250);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");const end=await idle();
  const rs=await span(g.tick,end.tick),i=rs.findIndex(r=>r.narutoJump.event==="drop");assert(i>0&&rs[i-1].p2.active==="didala-guard"&&rs[i-1].p2.frame===(recovered?890:886)&&rs[i-1].tick+1===drop.tick);assert(drop.p2.k&&drop.p2.down&&drop.p2.active==="move"&&!drop.p2.guarding);assert(drop.narutoJump.jumpTimes===0&&Math.abs(drop.p2.y-g.p2.y-1)<1e-8&&drop.p2.vecY===5&&drop.p2.actionState===20);assert.equal(end.p2.y,570);
  const land=rs.slice(i).find(r=>r.narutoJump.event==="land");assert(land&&[65,66].includes(land.p2.frame)&&land.p2.y===570&&land.narutoJump.jumpTimes===2,"F65 enters then may advance on the same animation callback");assert([67,68,69].every(f=>rs.slice(i).some(r=>r.p2.frame===f)));assert(rs.slice(i).every(r=>![45,50,55].includes(r.p2.frame)&&r.p2.energy===g.p2.energy));assert(rs.every(r=>r.contacts.length===0));
  const pcm=await p.evaluate(n=>didalaObserved.pcm.slice(n),sound);assert.equal(pcm.filter(a=>a.join()==="22050,1,3990").length,1);assert.equal(pcm.filter(a=>a[2]===8064).length,0);
  console.log(JSON.stringify({recovered,roof:[g.p2.x,g.p2.y,g.p2.frame],drop:[drop.p2.y,drop.p2.frame,drop.p2.vecY,drop.narutoJump.jumpTimes],adjacent:[rs[i-1].tick,drop.tick],frames:[...new Set(rs.slice(i).map(r=>r.p2.frame))],end:[end.p2.y,end.p2.frame],pcm}));
 }
}
