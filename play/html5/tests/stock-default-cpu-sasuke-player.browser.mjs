import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 const read=()=>p.evaluate(()=>({e:bvnLocalDuelEvidence,r:bvnLocalDuelEvidence.rows.at(-1),audio:window.__sasukeCpuAudio,draws:window.__sasukeCpuDraws}));
 let o=await read();assert.deepEqual(o.e.player,{seat:1,id:"sasuke"});assert.equal(o.e.cpu.level,6);
 const intro=o.e.rows.flatMap(r=>r.events??[]).filter(e=>e.type==="actor-intro"||e.type==="intro-idle");
 assert(intro.some(e=>e.type==="actor-intro"&&e.seat===1&&e.startFrame===889&&e.idleFrame===950));assert(intro.some(e=>e.type==="actor-intro"&&e.seat===2&&e.startFrame===1118));
 assert(o.draws.encounter>0&&o.draws.movement>0);
 const seen=new Map(),take=async()=>{let q=await read();for(const r of q.e.rows)if(r.stage==="active")seen.set(r.tick,r);assert.deepEqual(errors,[]);return q.r;};
 await p.keyboard.down("d");
 for(let i=0;i<130;i++){await p.clock.runFor(24);const r=await take();if(Math.abs(r.p1.x-r.p2.x)<85)break;}
 await p.keyboard.up("d");
 // Actual player J input and unseeded CPU autonomous movement; adapt to real
 // spacing without writing game state or forcing the random source.
 for(let i=0;i<20;i++){
   const prev=await take(),gap=prev.p2.x-prev.p1.x;
   if(Math.abs(gap)>80){const key=gap>0?"d":"a";await p.keyboard.down(key);await p.clock.runFor(150);await p.keyboard.up(key);}
   await p.keyboard.down("j");await p.clock.runFor(100);await p.keyboard.up("j");await p.clock.runFor(370);
   await take();const hits=[...seen.values()].flatMap(r=>r.contacts);
   if(hits.some(h=>h.attacker==="p1")&&hits.some(h=>h.attacker==="p2")&&[...seen.values()].some(r=>r.p1.frame===805))break;
 }
 o=await read();const rows=[...seen.values()],hits=rows.flatMap(r=>r.contacts);
 assert(hits.some(h=>h.attacker==="p1"&&h.hitVO.power===20&&h.sourceFrame>=167&&h.sourceFrame<=169));
 assert(hits.some(h=>h.attacker==="p2"&&h.hitVO.power===20&&[132,133].includes(h.sourceFrame)));
 assert(rows.some(r=>r.p1.frame===805));assert(rows.some(r=>r.cpu?.lastDecision?.draws.some(d=>d.id==="attack"&&d.threshold===10)));
 assert(rows.every(r=>r.p2HumanInput===false));assert(rows.every(r=>r.cpu?.controlledTape===false));
 assert(o.draws.firstJ>0&&o.audio.includes(11520)&&o.audio.includes(8064)&&o.audio.includes(23040));
 assert(await p.locator('#local-duel-controls [data-key="Numpad1"]').isHidden());
 const proof={ids:[o.r.p1.id,o.r.p2.id],hits:hits.map(h=>[h.attacker,h.sourceFrame,h.hpAfter]),draws:o.draws,audio:o.audio,level:6};
 const oldGen=await p.evaluate(()=>bvnStockTitleEvidence.generation);
 await p.keyboard.down("Escape");await p.clock.runFor(100);await p.keyboard.up("Escape");
 const middle=async r=>{assert(r);const b=await p.locator("#duel").boundingBox();await p.touchscreen.tap(b.x+(r.x+r.width/2)*b.width/800,b.y+(r.y+r.height/2)*b.height/600);await p.clock.runFor(110);};
 const wait=async pred=>{for(let i=0;i<240;i++){let x=await p.evaluate(()=>({p:bvnLocalDuelEvidence.pause,t:bvnStockTitleEvidence}));if(pred(x))return x;await p.clock.runFor(30);}throw Error("pause/title did not settle");};
 const row=(w,key)=>(w.p.confirm??w.p.paint)?.rows.find(r=>r.key===key||r.action===key);
 let w=await wait(x=>x.p?.open&&x.p.paint?.view==="pause");await middle(row(w,"game-title"));await middle(row(await wait(x=>x.p?.paint?.focus==="game-title"),"game-title"));
 w=await wait(x=>x.p?.titleConfirmOpen&&x.p.confirm?.rows?.length);await p.clock.runFor(250);w=await wait(x=>x.p?.confirm?.rows?.length);await middle(row(w,"yes"));await middle(row(await wait(x=>x.p?.confirm?.rows?.length),"yes"));
 await wait(x=>x.t?.generation>oldGen&&x.t.titleInput);assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);
 console.log(JSON.stringify({...proof,returnedToTitle:true}));
},{expectedFirstFighter:"sasuke",confirmSeat:async({p,tap,state,until,stage,seat})=>{
 const x=stage==="fighter"&&seat===1?620:seat===1?40:750;
 await tap(x,125);
 if(stage==="fighter"&&seat===1){await until(s=>s.board?.seats[0].slot===7,"Sasuke original slot");if(!(await state()).board.seats[0].frame)await tap(x,125);}
},configurePage:async({p})=>{
 await p.addInitScript(()=>{
  const draws={encounter:0,movement:0,firstJ:0};const sounds=[],ctx=CanvasRenderingContext2D.prototype,paint=ctx.drawImage;
  ctx.drawImage=function(i,...args){if(this.canvas.id==="duel"){const id=({ "122:3474":"encounter","59:1110":"movement","72:356":"firstJ"})[i.width+":"+i.height];if(id)draws[id]++;}return Reflect.apply(paint,this,[i,...args]);};
  const proto=AudioBufferSourceNode.prototype,start=proto.start;proto.start=function(...a){if(this.buffer&&!this.loop)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
  Object.defineProperty(window,"__sasukeCpuDraws",{get:()=>({...draws})});Object.defineProperty(window,"__sasukeCpuAudio",{get:()=>sounds.slice()});
 });
}});
