import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
const chainGoal=process.env.BVN_MODE22_SASUKE_CHAIN_KO??"",p1Win=!!chainGoal||process.env.BVN_MODE22_SASUKE_KO_WIN==="1",seat=p1Win?2:1,winner=3-seat;
await withDefaultCpuFight(async({p,errors,state,until})=>{
 const read=()=>p.evaluate(()=>({r:bvnLocalDuelEvidence.rows.at(-1),sounds:window.__sasukeKoAudio}));
 const seen=new Map();let observed=-1;async function sample(ms){await p.clock.runFor(ms);const o=await p.evaluate(t=>({r:bvnLocalDuelEvidence.rows.at(-1),rows:bvnLocalDuelEvidence.rows.filter(x=>x.stage==="active"&&x.tick>t)}),observed);for(const r of o.rows){seen.set(r.tick,r);observed=r.tick;}assert.deepEqual(errors,[]);return o.r;}
 let key=null;const set=async n=>{if(n===key)return;if(key)await p.keyboard.up(key);key=n;if(key)await p.keyboard.down(key);};
 let fatal=null,last,combo=false;
 try{for(let i=0;i<1250&&!fatal;i++){
  last=await sample(70);
  if(p1Win){
   const d=last.p2.x-last.p1.x;
   if(last.p1.pose==="attack")await set(combo&&last.p1.frame<218?"j":null);
   else if(Math.abs(d)>65)await set(d>0?"d":"a");
   else{const hp=last.p2.hp;combo=!!chainGoal&&(hp>240||(chainGoal==="k3"?hp>80&&hp<=160:hp>20&&hp<=80));await set("j");}
  }
  fatal=[...seen.values()].flatMap(r=>r.contacts??[]).find(h=>h.kind==="ko");
  if(last.gamePhase==="time-over"||last.cpu?.boundary)break;
 }}finally{await set(null);}
 assert(fatal&&fatal.target==="p"+seat&&fatal.attacker==="p"+winner,"real intended fatal contact "+JSON.stringify({fatal,last,contacts:[...seen.values()].flatMap(r=>r.contacts??[]).slice(-3)}));
 assert.equal(fatal.hpAfter,0);
 if(chainGoal){assert.equal(fatal.id,chainGoal);assert.equal(fatal.hitVO.power,chainGoal==="k3"?80:30);assert(fatal.hpBefore>0&&fatal.hpBefore<=fatal.hitVO.power);}
 else{assert.equal(fatal.hpBefore,20);assert.equal(fatal.hitVO.power,20);}
 let captured=null;
 for(let i=0;i<300;i++){last=await sample(35);if(last.result?.ko?.phase==="dead"&&last.result?.card?.kind==="winner"){captured=last;break;}}
 assert(captured&&captured.result.outcome.cause==="ko"&&captured.result.outcome.winner===winner);
 const rows=[...seen.values()],deaths=rows.filter(r=>r.result?.ko?.seat===seat).map(r=>r.result.ko);
 assert(deaths.some(k=>k.sourceFrame===145&&k.uiPhase==="card"));assert(deaths.some(k=>k.sourceFrame===190&&k.uiPhase==="complete"));
 const frames=[...new Set(deaths.map(k=>k.actorFrame))];
 assert(frames.includes(p1Win?1061:826)&&frames.includes(p1Win?1070:835));
 const loser=seat===1?captured.p1:captured.p2;assert.equal(loser.hp,0);assert.equal(loser.alive,false);assert.equal(loser.actionState,30);
 const proof=await read();
 if(chainGoal==="k3"){
  assert(rows.some(r=>r.effects?.mode22Chain.effects.some(e=>e.source===507)),"fatal original Type6 impact");
  const i=proof.sounds.lastIndexOf(57152);assert(i>=0&&proof.sounds.indexOf(9024,i)>i,"original KO impact before Type6 #29 "+JSON.stringify(proof.sounds.slice(-30)));
 }
 if(!p1Win)assert(proof.sounds.includes(23040),JSON.stringify(proof.sounds.slice(-40)));
 assert(rows.every(r=>r.p2HumanInput===false&&r.cpu.controlledTape===false));
 const round2=await until(s=>s.fight?.round===2&&s.fight.active&&s.fight.hp.every(x=>x===500),"actual second round reset",{step:150,limit:260});
 console.log(JSON.stringify({winner,loser:seat,hit:[fatal.id,fatal.sourceFrame,fatal.hpBefore,fatal.hpAfter],frames,koUi:deaths.map(k=>k.uiPhase).filter((v,i,a)=>i===0||v!==a[i-1]),dead:loser.actionState,next:round2.fight.hp,audio:proof.sounds.slice(-20)}));
},{expectedHp:500,expectedFirstFighter:"sasuke",confirmSeat:async({tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},beforeSelection:async({p,menuRow,until,tap})=>{
 await menuRow("option");await p.clock.runFor(220);await menuRow("option");await p.clock.runFor(1150);
 for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("a");
 assert.equal(await p.evaluate(()=>bvnStockTitleEvidence.settings.events.filter(e=>e.key==="fighterHP"&&e.type==="settings-value").at(-1)?.value),.5);
 await p.keyboard.press("s");await p.keyboard.press("d");await p.keyboard.press("d");
 assert.equal(await p.evaluate(()=>bvnStockTitleEvidence.settings.values.fightTime),-1);
 for(let i=0;i<4;i++)await p.keyboard.press("s");await p.keyboard.press("j");
 await until(s=>s.menu?.titleInput,"LIFE APPLY");await tap(390,300);await until(s=>s.menu?.menuInput,"menu");
},configurePage:async({p})=>p.addInitScript(()=>{const sounds=[],proto=AudioBufferSourceNode.prototype,start=proto.start;proto.start=function(...a){if(this.buffer&&!this.loop)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};Object.defineProperty(window,"__sasukeKoAudio",{get:()=>sounds.slice()});})});
