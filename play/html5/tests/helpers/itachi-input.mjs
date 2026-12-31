import assert from "node:assert/strict";
export async function exerciseItachiInput({p,c,route}){
 const last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const after=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 const media=()=>p.evaluate(()=>itachiGroundObserved);
 async function wait(ok,label,step=22){
  for(let i=0;i<380;i++){const r=await last();if(ok(r))return r;await p.clock.runFor(step);}
  throw Error(label+" "+JSON.stringify((await last()).p2));
 }
 const idle=()=>wait(r=>r.p2.pose==="idle"&&!r.itachiShots.length&&!r.itachiUpUShots.length&&!r.itachiClones.length&&!r.itachiDownUClones.length,"recover");
 const keys={l:"ArrowLeft",r:"ArrowRight",w:"ArrowUp",s:"ArrowDown",j:"Numpad1",u:"Numpad4",k:"Numpad2"};
 async function press(cmd){for(const key of cmd)await p.keyboard.down(keys[key]);}
 async function release(cmd){for(const key of cmd)await p.keyboard.up(keys[key]);}
 const walk=async dir=>{await press(dir);return wait(r=>r.p2.pose==="walk"&&r.p2.frame===11,"walk F11");};
 async function cast(cmd,frame,samples,dir){
  await idle();const base=await media();
  if(dir){await walk(dir);await release(dir);}
  const before=await last();
  await press(cmd);const polled=await wait(r=>r.tick>before.tick,"key poll",4);assert.equal(polled.tick,before.tick+1);await release(cmd);
  await idle();
  const rows=await after(before.tick),first=rows[0].p2,m=await media();
  const pcm=m.pcm.slice(base.pcm.length).map(a=>a[2]),hits=rows.flatMap(r=>r.contacts);
  console.log(JSON.stringify({cmd,dir,before:[before.p2.frame,before.p2.x],entry:[first.frame,first.x],pcm,hits:hits.map(h=>h.id)}));
  assert(rows.every(r=>r.p2.qi===300&&r.p2.energy===100));
  if(frame){
   assert([frame,frame+1].includes(first.frame),cmd+" starts in first poll");
   if(dir)assert(Math.abs(first.x-before.p2.x-(dir==="l"?-5:5))<.001,"spend old walk speed once");
   for(const n of samples)assert.equal(pcm.filter(x=>x===n).length,1);
  }else{
   assert(rows.every(r=>r.p2.active==="move")&&!hits.length);
   assert(!pcm.some(n=>[12701,10656,16632].includes(n)));
  }
  return {m,base,rows};
 }
 if(route==="walk"){
  // Drop the horizontal key and attack on the very next walking poll.
  await cast("j",136,[8064],"l");
  const u=await cast("u",372,[10080,2932],"r");
  assert(u.m.u>u.base.u&&u.m.fire>u.base.fire);
  const wj=await cast("wj",412,[12672],"l");assert(wj.m.stance>wj.base.stance);
  const wu=await cast("wu",300,[7200,4130],"r");assert(wu.m.upUShot>wu.base.upUShot);
  await cast("sj",0,[],"l");await cast("su",0,[],"r");
  // Holding across the next, now-idle poll legally starts the downward move.
  await walk("r");await release("r");const before=await last();
  await press("sj");const held=await wait(r=>r.tick>=before.tick+2,"two polls",4);
  await release("sj");assert.equal(held.tick,before.tick+2);await idle();
  const [walking,standing]=await after(before.tick);
  assert.equal(walking.p2.frame,1);assert.equal(standing.p2.active,"itachi-down-j");
  assert([247,248].includes(standing.p2.frame));
 }else if(route==="priority"){
  await cast("wsju",412,[12672]);
  await cast("wsu",300,[7200,4130]);
  await cast("sju",247,[12701,16632]);
  await cast("ju",136,[8064]);
  await cast("wsju",412,[12672],"l");
 }else if(route==="horizontal"){
  await cast("lrj",136,[8064]);
  await cast("rwu",300,[7200,4130],"r");
  await cast("lwj",412,[12672],"l");
  await cast("rj",136,[8064],"r");
  await cast("lu",372,[10080,2932],"l");
 }else if(route==="catch-priority"){
  for(const cmd of ["lj","lu","lwj","lwu"]){
   await press("l");
   const before=await wait(r=>r.p2.pose==="walk"&&r.p2.cachedBodyFrame===r.p2.frame&&r.p1.cachedBodyFrame===r.p1.frame&&r.p2.x-r.p1.x<=26,"walk into catch range with both current bodies",4);
   const base=await media();
   await press(cmd.slice(1));await wait(r=>r.tick>=before.tick+3,"held catch poll");await release(cmd);
   await idle();
   const rows=await after(before.tick),first=rows[0],m=await media();
   console.log(JSON.stringify({cmd,gap:before.p2.x-before.p1.x,entry:first.p2.frame,priority:first.p2.itachiCatchPriority}));
   assert.equal(first.p2.itachiCatchPriority,cmd.endsWith("j")?"摔1":"摔2");
   assert(rows.every(r=>r.p2.active==="move"&&!r.contacts.length));
   assert(!m.pcm.slice(base.pcm.length).some(a=>[8064,10080,12672,7200].includes(a[2])));
   await p.clock.runFor(140);
  }
 }else throw Error("unknown route "+route);
}
