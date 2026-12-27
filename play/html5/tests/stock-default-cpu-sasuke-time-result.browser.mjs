import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const p1Win=process.env.BVN_SASUKE_MODE22_WIN==="1",winner=p1Win?1:2;
await withDefaultCpuFight(async({p,url,state,until,boardAt,errors})=>{
 const read=()=>p.evaluate(()=>({e:bvnLocalDuelEvidence,r:bvnLocalDuelEvidence.rows.at(-1),sounds:window.__mode22WinAudio}));
 async function parkOnRoof(){
  // Real escape after one earned HP lead. The bounded CPU only has
  // main-floor neutral decisions, so no claim of native roof pursuit.
  const r=(await read()).r,axis=r.p1.x>r.p2.x?"d":"a";
  await p.keyboard.down(axis);
  for(let i=0;i<75;i++){await p.clock.runFor(30);const q=(await read()).r;if(axis==="a"?q.p1.x<255:q.p1.x>780)break;}
  await p.keyboard.up(axis);await p.clock.runFor(250);
  const stand=(await read()).r;assert(axis==="a"?stand.p1.x<297:stand.p1.x>713,"actual roof X "+JSON.stringify(stand.p1));
  await p.keyboard.down("k");
  for(let i=0;i<80;i++){await p.clock.runFor(30);if((await read()).r.p1.y<485)break;}
  await p.keyboard.up("k");
  for(let i=0;i<90;i++){await p.clock.runFor(30);const q=(await read()).r;if(q.p1.pose==="idle"&&q.p1.y<570)break;}
  const q=(await read()).r;assert(q.p1.y<570&&q.p1.pose==="idle","actual rooftop landing "+JSON.stringify(q.p1));
 }
 async function establishLead(round){
  if(!p1Win)await until(s=>s.fight?.round===round&&s.fight.hp[0]<s.fight.hp[1],"CPU earned real HP lead",{step:40,limit:300});
  else{
   await p.keyboard.down("d");for(let i=0;i<120;i++){await p.clock.runFor(24);const r=(await read()).r;if(Math.abs(r.p2.x-r.p1.x)<80)break;}await p.keyboard.up("d");
   for(let i=0;i<28;i++){let r=(await read()).r;if(r.p1.hp>r.p2.hp)break;const d=r.p2.x-r.p1.x;if(Math.abs(d)>80){const dir=d>0?"d":"a";await p.keyboard.down(dir);await p.clock.runFor(120);await p.keyboard.up(dir);}
     await p.keyboard.down("j");await p.clock.runFor(90);await p.keyboard.up("j");await p.clock.runFor(420);}
   const r=(await read()).r;assert(r.p1.hp>r.p2.hp,"P1 must earn actual HP lead");
  }
  const earned=(await read()).r;await parkOnRoof();const parked=(await read()).r;assert.deepEqual([parked.p1.hp,parked.p2.hp],[earned.p1.hp,earned.p2.hp]);
  return [earned.p1.hp,earned.p2.hp];
 }
 const leads=[],rounds=[],marks=[];
 for(const round of [1,2]){
   if(round===2)await until(s=>s.fight?.round===2&&s.fight.active&&s.fight.hp.every(x=>x===1000),"original round2 release",{step:450,limit:140});
   leads.push(await establishLead(round));
   const won=await until(s=>s.fight?.round===round&&s.fight?.card==="winner"&&s.fight.wins[winner-1]===round,"actual timeout win",{step:300,limit:250});
   const o=await read();const outcome=o.r.result.outcome;assert.equal(outcome.winner,winner);assert.equal(outcome.cause,"time-over");assert.equal(o.r.clockTime,0);
   const mark=o.r.result.winMarks.map(m=>[m.seat,m.win,m.start]);assert(mark.some(m=>m[0]===winner&&m[1]===round&&m[2]===30));marks.push(mark);rounds.push(won.fight.wins);
 }
 const o=await read(),pose=o.r.result.pose;
 assert.equal(pose?.id,p1Win?"sasuke":"naruto");assert(p1Win?[969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,990,991].includes(pose.frame):pose.frame>=1198);
 await p.clock.runFor(900);
 const audio=await read();if(p1Win)assert(audio.sounds.includes(87552));
 const returned=await boardAt("fighter");assert.deepEqual(returned.board.seats.map(s=>[s.id,s.frame]),[[null,null],[null,null]]);
 assert.equal(p.url(),url.href);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({winner,leads,rounds,marks,pose:pose.frame,audio:audio.sounds,returnedToSelection:true}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke slot");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},beforeSelection:async({p,menuRow,tap,until})=>{
 await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);
 for(let i=0;i<5;i++)await p.keyboard.press("s");await p.keyboard.press("a");for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("j");
 await until(s=>s.menu?.titleInput,"30s APPLY");await tap(390,300);await until(s=>s.menu?.menuInput,"Menu");
},configurePage:async({p})=>p.addInitScript(()=>{const sounds=[],proto=AudioBufferSourceNode.prototype,start=proto.start;proto.start=function(...a){if(this.buffer&&!this.loop)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};Object.defineProperty(window,"__mode22WinAudio",{get:()=>sounds.slice()});})});
